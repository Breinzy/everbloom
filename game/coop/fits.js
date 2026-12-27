'use strict';
// Where a piece of furniture may go. The same few rules for a phone (to show where it'll land),
// for the pretend ranch, and in the database, which has the last word (ranch.fits, in
// supabase/migrations): tests/coop/rooms.js puts the same questions to both.
//   on the floor: on bare floor, not on another piece, not in the way out or where somebody
//   stands to look at something, and never so that it shuts a bit of the room off
//   a rug: under everything, wherever there's mostly floor. A cushion or blanket: on bare floor
//   a picture: on a wall. A small thing: on a table or shelf if it's put there, or the floor
(() => {
  const DATA = typeof window !== 'undefined' ? window.EBRooms : require('./rooms.js'), {rooms, kinds} = DATA;
  const bare = {};                                                           // each room's floor, unpacked once: 1 where there's no standing
  const floorOf = room => bare[room] || (bare[room] = Uint8Array.from([...rooms[room].floor].map(c => parseInt(c, 16).toString(2).padStart(4, '0')).join('').slice(0, rooms[room].gw * rooms[room].gh), Number));
  function cells(R, [x0, y0, x1, y1], f) {
    for (let gy = Math.max(0, Math.floor(y0 / R.cell)); gy <= Math.min(R.gh - 1, Math.floor((y1 - .01) / R.cell)); gy++)
      for (let gx = Math.max(0, Math.floor(x0 / R.cell)); gx <= Math.min(R.gw - 1, Math.floor((x1 - .01) / R.cell)); gx++) f(gy * R.gw + gx);
  }
  const feet = (kind, x, y) => kinds[kind].foot.map(([a, b]) => [x + a, y - kinds[kind].d, x + b, y]);
  const stands = p => kinds[p.kind].k === 'stand' || (kinds[p.kind].k === 'small' && !p.m);
  function flood(R, solid, more) {                                           // how much floor can be walked to from the door, and which
    const seen = new Uint8Array(solid.length), todo = [], at = Math.floor(R.door[1] / R.cell) * R.gw + Math.floor(R.door[0] / R.cell), W = R.gw;
    if (more) for (const i of more) seen[i] = 2;
    let n = 0;
    if (!solid[at] && !seen[at]) { seen[at] = 1; todo.push(at); }
    while (todo.length) {
      const i = todo.pop(), x = i % W;
      n++;
      for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < solid.length && !seen[j] && !solid[j]) { seen[j] = 1; todo.push(j); }
    }
    return {n, seen};
  }
  // the room as it is. pieces: [{n, kind, room, x, y, m}]; opened: which moving boxes are gone; skip: the piece that's in somebody's hand
  function plan(room, opened, pieces, skip) {
    const R = rooms[room], floor = floorOf(room).slice(), here = pieces.filter(p => p.room === room && p.n !== skip);
    for (const b in R.boxes) if (!opened.includes(+b)) for (const i of R.boxes[b]) floor[i] = 1;
    const solid = floor.slice(), mats = new Uint8Array(floor.length), keep = new Uint8Array(floor.length);
    for (const p of here) if (stands(p)) for (const r of feet(p.kind, p.x, p.y)) cells(R, r, i => { solid[i] = 1; }); else if (kinds[p.kind].k === 'mat') for (const r of feet(p.kind, p.x, p.y)) cells(R, r, i => { mats[i] = 1; });
    for (const r of R.keep) cells(R, r, i => { keep[i] = 1; });
    return {R, floor, solid, mats, keep, here, reach: flood(R, solid)};
  }
  const full = (P, t) => t.full.concat(P.here.filter(p => p.m === t.m).map(p => { const n = kinds[p.kind].w / 2 - 2; return [p.x - n, p.x + n]; }));
  // may it go just there? null, or what's wrong: 'edge' (it's not somewhere for a thing like that), 'full' or 'walled'
  function fits(P, kind, {x, y, m = null}) {
    const d = kinds[kind], {R, floor, solid, mats, keep} = P, {k, w, h} = d;
    if (k === 'wall') {
      const q = R.walls.find(q => q.m === m);
      return !q || x - w / 2 < q.x0 || x + w / 2 > q.x1 || y < q.y0 + h || y > Math.max(q.y1, q.y0 + h) ? 'edge' : null;
    }
    if (m !== null) {
      const t = k === 'small' && R.tops.find(t => t.m === m);
      if (!t || x < t.x0 + w / 2 - 3 || x > Math.max(t.x0 + w / 2 - 3, t.x1 - w / 2 + 3) || y < t.y0 || y > t.y1) return 'edge';
      return full(P, t).some(([a, b]) => x + w / 2 - 2 > a && x - w / 2 + 2 < b) ? 'full' : null;
    }
    if (x - w / 2 < 6 || x + w / 2 > R.size[0] - 6 || y - h < 0 || y > R.size[1] - 4) return 'edge';
    let no = false, n = 0, all = 0;
    if (k === 'flat') {
      cells(R, [x - w / 2 + 2, y - h + 2, x + w / 2 - 2, y - 2], i => { all++; if (!floor[i]) n++; });
      return all && n / all > .62 ? null : 'edge';
    }
    const mine = [];
    for (const r of feet(kind, x, y)) cells(R, r, i => { if (solid[i] || mats[i] || (k !== 'mat' && keep[i])) no = true; mine.push(i); });
    if (no) return 'full';
    if (k === 'mat') return null;
    const own = mine.filter(i => P.reach.seen[i] === 1), after = flood(R, solid, own);
    if (P.reach.n - after.n - own.length > 12) return 'walled';
    return R.reach.some(([sx, sy]) => { const i = Math.floor(sy / R.cell) * R.gw + Math.floor(sx / R.cell); return P.reach.seen[i] === 1 && after.seen[i] !== 1; }) ? 'walled' : null;
  }
  const RINGS = (() => { const l = []; for (let y = -45; y <= 45; y++) for (let x = -45; x <= 45; x++) { const d = Math.hypot(x, y); if (d <= 45) l.push([x * 3, y * 3, d]); } return l.sort((a, b) => a[2] - b[2]); })();
  // the nearest place to x, y (the middle of its foot) that it'll go. ok: a last say of the phone's own (what's in view, nobody stood there)
  function near(P, kind, x, y, ok = () => true) {
    const {R} = P, {k, w, h} = kinds[kind];
    x = Math.round(x); y = Math.round(y);
    if (k === 'wall') {
      let best = null;
      for (const q of R.walls) {
        if (w > q.x1 - q.x0) continue;
        const nx = clip(x, Math.ceil(q.x0 + w / 2), Math.floor(q.x1 - w / 2)), ny = clip(y, q.y0 + h, Math.max(q.y1, q.y0 + h)), far = Math.hypot(nx - x, ny - y);
        if (!best || far < best.far) best = {x: nx, y: ny, m: q.m, far};
      }
      return best;
    }
    if (k === 'small') {
      let best = null;
      for (const t of R.tops) for (let nx = Math.ceil(t.x0 + w / 2 - 3); nx <= Math.max(t.x0 + w / 2 - 3, t.x1 - w / 2 + 3); nx++) {
        const ny = clip(y, t.y0, t.y1), far = Math.hypot(nx - x, (ny - y) * .8);
        if (far < 16 && (!best || far < best.far) && !fits(P, kind, {x: nx, y: ny, m: t.m})) best = {x: nx, y: ny, m: t.m, far};
      }
      if (best) return best;
    }
    let tries = 0;
    for (const [dx, dy, r] of RINGS) {
      const at = {x: x + dx, y: y + dy, m: null};
      if (!ok(at)) continue;
      const no = fits(P, kind, at);
      if (!no) return {...at, far: r * 3};
      if (no === 'walled' && ++tries > 14) return null;
    }
    return null;
  }
  const clip = (v, a, b) => Math.max(a, Math.min(b, v));
  const F = {plan, fits, near, feet, cells, stands, floorOf, data: DATA};
  if (typeof module !== 'undefined') module.exports = F;
  if (typeof window !== 'undefined') window.EBFits = F;
})();
