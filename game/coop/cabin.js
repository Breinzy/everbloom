'use strict';
// The farmhouse, for two. Each of them goes in and out when they like. There's one lot of
// furniture in it and one tray, and a piece is in one place or the other: whoever moves it, it's
// moved for both. What fits where is fits.js's to say on the phone and the ranch's to say for
// good (supabase/migrations/…_the_farmhouse.sql).
//
// And Queso, who lives in here. Where he is isn't kept anywhere: both phones work it out from the
// ranch's clock and where the furniture is, so he's on the same cushion on both of them.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people, B = E.parts.book, F = window.EBFits, K = E.parts.cabin = {hold: null, on: null, open: false, all: [], here: []};
  const ROOM = 'cabin', R = F.data, KIND = R.kinds, LOOK = R.looks, him = O.him, name = s => E.name(s), them = () => name(E.other);
  const inside = () => G.zone === ROOM, live = () => !!(W.snap && W.snap.pieces), opened = () => Object.keys(W.snap.boxes || {}).map(Number), piece = n => (W.snap.pieces || []).find(p => p.n === n);
  const sfx = (k, o) => { if (SND.ctx && sfxOn()) FX[k](o); }, low = k => LOOK[k].t.toLowerCase(), some = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];

  // ---------------------------------------------------------------- how it looks: each piece once, and once facing the other way
  const ART = {}, THUMB = {};
  function art(kind, frames) {                                               // frames: what draws each picture, onto a canvas with its top left corner at 0, 0
    const {w, h} = KIND[kind], c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = w * frames.length; c.height = h * 2; g.imageSmoothingEnabled = false;
    frames.forEach((f, i) => { g.save(); g.translate(i * w, 0); f(g); g.restore(); g.save(); g.translate(i * w + w, h); g.scale(-1, 1); f(g); g.restore(); });
    ART[kind] = {c, n: frames.length}; THUMB[kind] = first(c, w, h);
    if (K.open) tray();
  }
  const first = (c, w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').drawImage(c, 0, 0, w, h, 0, 0, w, h); return t.toDataURL(); };
  // a picture off the album's its own thing, and no two are alike: album.js says how each one looks, and what it's called
  const hung = p => p.kind === 'picture' && E.parts.album ? E.parts.album.look(p.n) : null, artOf = p => p.kind === 'picture' ? hung(p) : ART[p.kind], nameOf = p => (hung(p) || {}).name || LOOK[p.kind].t, key = p => p.kind === 'picture' ? 'picture' + p.n : p.kind, picOf = p => p.kind === 'picture' ? (hung(p) ? hung(p).pic : '') : pic(p.kind);
  const dots = (map, pal) => g => map.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') { g.fillStyle = pal[ch]; g.fillRect(i, j, 1, 1); } }));
  const WOOL = [{k: '#3b1d3a', P: '#a9c8ec', p: '#7d9fcf', w: '#fff8f0', f: '#f7b94f'}, {k: '#3b1d3a', P: '#cdb5ec', p: '#a487cc', w: '#fff8f0', f: '#f490b0'}];      // the two floor cushions: a blue one and a lilac one
  artSheet('decor', ['wild/decor.png', 'wild/decor.json'], (i, j) => {
    for (const k in KIND) { const n = LOOK[k].n, rects = n ? Array.from({length: n}, (_, f) => j[`d_${k}${f}`]) : [j['d_' + k]]; if (rects[0]) art(k, rects.map(([x, y, w, h]) => g => g.drawImage(i, x, y, w, h, 0, 0, w, h))); }
  });
  function own() {                                                           // the armchair's the farmhouse's own, the blanket's the one she takes on picnics, and the cushions are the pond's, in other wool
    const z = zones.cabin, r = z.Z.sprites.c_chair, im = new Image();
    art('chair', [g => g.drawImage(z.atlas, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3])]);
    art('cushion', WOOL.map(p => dots(E.parts.pond.cushionArt, p)));
    im.onload = () => art('blanket', [g => g.drawImage(im, 0, 0, KIND.blanket.w, KIND.blanket.h)]); im.src = icoURL('blanket');
  }
  K.art = art; K.paint = (p, x, y) => paint(p, x, y); K.base = p => base(p);
  function paint(p, x, y, a = 1) {
    const A = artOf(p), {w, h} = KIND[p.kind], L = LOOK[p.kind]; if (!A) return;
    const seq = L.seq || null, i = A.n < 2 ? 0 : p.kind === 'cushion' ? p.n % 2 : quietMotion.matches ? 0 : Math.floor(G.t / L.p) % (seq ? seq.length : A.n);
    if (a < 1) ctx.globalAlpha = a;
    ctx.drawImage(A.c, (seq ? seq[i] : i) * w, p.f ? h : 0, w, h, Math.round(x - w / 2), Math.round(y - h), w, h);
    ctx.globalAlpha = 1;
  }
  const pic = (kind, box = 64) => { const {w, h} = KIND[kind], k = Math.min(w * 2 <= box + 10 && h * 2 <= box + 10 ? 2 : 1, (box + 10) / Math.max(w, h)); return THUMB[kind] ? `<img src="${THUMB[kind]}" alt="" width="${Math.round(w * k)}" height="${Math.round(h * k)}">` : ''; };
  // what it's drawn over: rugs under everything, then blankets and cushions, a picture just in front of its wall
  const room = () => R.rooms[ROOM], base = p => { const k = KIND[p.kind].k; return k === 'flat' ? -900 + p.n : k === 'mat' ? -800 + p.y * .1 : k === 'wall' ? room().walls.find(q => q.m === p.m).b + p.n * .001 : p.m ? room().tops.find(t => t.m === p.m).b + (p.y - room().tops.find(t => t.m === p.m).y0) * .02 : p.y; };

  // ---------------------------------------------------------------- where it all is: as the ranch says, and what I've only just put down
  const want = new Map(), hop = new Map(), seen = new Map();                 // want: piece → where I've asked for it to go (null: the tray), till there's an answer
  let FL = null, made = false;
  function lay() {
    const z = zones.cabin; if (!z || !live()) return;
    if (!made) {
      made = true; own(); sweep(z); if (inside()) ground = z.ground;
      z.bare = z.props.filter(p => p.sprite !== 'c_chair');
      z.Z.spots = z.Z.spots.filter(s => s.id !== 'chair').concat({id: 'tank', at: [171, 304], r: 18, stand: z.Z.aquarium.stand, face: 'up', text: ''});
    }
    K.all = W.snap.pieces.map(p => want.has(p.n) ? {...p, ...(want.get(p.n) || {room: null, m: null})} : p);
    K.here = K.all.filter(p => p.room === ROOM && !(K.hold && K.hold.n === p.n));
    FL = K.plan = F.plan(ROOM, opened(), K.all, K.hold ? K.hold.n : 0);
    z.solid.set(FL.solid);
    z.props = z.bare.filter(p => (!p.box || !opened().includes(p.box)) && !(p.sprite === 'tank_home' && W.snap.works));        // (the tank's something they make: workshop.js)
    if (inside()) { props = z.props; clear(); }
  }
  // the armchair's shadow is painted on the floorboards where it's always stood: off they come, for when it's somewhere else
  function sweep(z) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), [x, y, w, h] = [120, 110, 25, 7], CLEAN = {0xbc8d69: [230, 177, 121], 0xad7e5d: [211, 158, 107], 0x996b51: [186, 135, 94]};
    c.width = z.ground.width; c.height = z.ground.height; g.drawImage(z.ground, 0, 0);
    const d = g.getImageData(x, y, w, h);
    for (let i = 0; i < d.data.length; i += 4) { const to = CLEAN[d.data[i] << 16 | d.data[i + 1] << 8 | d.data[i + 2]]; if (to) d.data.set(to, i); }
    g.putImageData(d, x, y); z.ground = c;
  }
  // nobody's left stood in the furniture: a step to the nearest bit of floor. (Each phone sees to its own, so nobody's moved by anybody else)
  const cell = (x, y) => Math.floor(y / FL.R.cell) * FL.R.gw + Math.floor(x / FL.R.cell);
  function clear() {
    if (FL.reach.seen[cell(witch.x, witch.y)] !== 1 && witch.y < 372) {
      let best = null; const c = FL.R.cell;
      for (let i = 0; i < FL.reach.seen.length; i++) if (FL.reach.seen[i] === 1) { const x = (i % FL.R.gw + .5) * c, y = (Math.floor(i / FL.R.gw) + .5) * c, d = Math.hypot(x - witch.x, y - witch.y); if (!best || d < best[2]) best = [x, y, d]; }
      if (best) { stand(); witch.path = []; [witch.x, witch.y] = best; puff(best[0], best[1], 2); O.say(true); }
    } else if (witch.path.length) {                                          // on her way somewhere, and there's a chair there now: round it
      let [x, y] = [witch.x, witch.y], shut = false;
      for (const [a, b] of witch.path) { const n = Math.ceil(Math.hypot(a - x, b - y) / 2); for (let i = 1; i <= n; i++) if (FL.solid[cell(x + (a - x) * i / n, y + (b - y) * i / n)]) shut = true; [x, y] = [a, b]; }
      if (shut) { const f = witch.arrive; witch.path = []; walkTo(x, y, f || undefined); }
    }
  }
  E.on('snap', (snap, first) => {
    if (!live() || !zones.cabin) return;
    for (const p of snap.pieces) {
      const was = seen.get(p.n);
      if (!first && was !== undefined && was < p.v && p.by !== E.seat && p.room === ROOM) { hop.set(p.n, G.t); if (inside() && inView(p.x, p.y, 20)) sfx('knock', {x: p.x, y: p.y, k: .5}); }
      seen.set(p.n, p.v);
    }
    const H = K.hold, h = H && piece(H.n);
    if (H && h && h.v !== H.v) { letGo(); info(`${h.by === E.seat ? 'That one’s' : `${name(h.by)} just`} moved ${h.by === E.seat ? 'already' : 'that one'}.`); }
    if (H && !h) letGo();
    if (K.sel && (!piece(K.sel) || piece(K.sel).room !== ROOM) && !want.has(K.sel)) K.sel = null;
    lay(); if (K.open) tray(); badge();
  });

  // asked for one at a time for each piece. Moved again before there's an answer: only where it's got to since is asked for next
  const sending = new Set();
  async function move(n, to) {
    want.set(n, to); hop.set(n, G.t); lay();
    if (sending.has(n)) return;
    sending.add(n);
    try {
      let again = false;
      while (want.has(n)) {
        const at = want.get(n), p = piece(n), r = await W.act(at ? 'place' : 'stow', at ? {n, v: p.v, room: ROOM, x: at.x, y: at.y, f: !!at.f, m: at.m || null} : {n, v: p.v});
        if (want.get(n) !== at) { again = false; continue; }
        if (!r.ok && ['full', 'walled', 'edge'].includes(r.code) && !again) {               // something's gone down there since: right beside it, then
          const near = F.near(F.plan(ROOM, opened(), W.snap.pieces, n), p.kind, at.x, at.y);
          if (near) { again = true; want.set(n, {...at, x: near.x, y: near.y, m: near.m}); lay(); continue; }
        }
        want.delete(n);
        if (r.ok) continue;
        hop.set(n, G.t);
        if (r.code === 'moved') info(`${r.by && r.by !== E.seat ? them() : 'Somebody'} just moved that one.`);
        else if (r.code === 'away' || r.code === 'unsure') info('Just getting back to the ranch. One moment.');
        else info('There’s something there now.');
      }
    } finally { sending.delete(n); lay(); if (K.open) tray(); badge(); }
  }

  // ---------------------------------------------------------------- drawing it
  const lift = n => { const t = hop.get(n); if (t === undefined) return 0; const k = (G.t - t) / .34; if (k >= 1 || k < 0) { hop.delete(n); return 0; } return Math.round(Math.sin(Math.min(1, k * 1.25) * Math.PI) * (k < .8 ? 8 : 2)); };
  const theirs = K.theirs = () => { const h = him.here && him.does && him.does.hold; return h && Number.isFinite(h.x) && Number.isFinite(h.y) && piece(h.n) ? h : null; };
  let T = null;                                                              // what they've got in their hands, smoothed
  S.things.in(ROOM, items => {
    if (!FL) return;
    for (const p of K.here) {
      const {w, k, foot} = KIND[p.kind]; if (!inView(p.x, p.y, w)) continue;
      const ghost = T && T.n === p.n;
      if (F.stands(p) && !ghost) items.push([p.y - .02, () => { for (const [a, b] of foot) footShadow(p.x + (a + b) / 2, p.y + .5, (b - a) / 2 + 2, 2.4, 0, .22); }]);
      items.push([base(p), () => paint(p, p.x, p.y - lift(p.n), ghost ? .35 : 1)]);
      if (K.open && K.sel === p.n) items.push([base(p) + .02, () => corners(p)]);
    }
    if (T) items.push([1e5, () => paint({...piece(T.n), f: T.f}, T.x, T.y - 3, .75)]);
    const H = K.hold;
    if (H && H.x !== undefined) items.push([1e6, () => {
      const p = {n: H.n, kind: H.kind, f: H.f}, L = H.land;
      if (L && !H.away) { if (Math.hypot(L.x - H.x, L.y - H.y) > 7) paint(p, L.x, L.y, .45); if (KIND[H.kind].k !== 'wall') footShadow(L.x, L.y, KIND[H.kind].w / 2, 3, 0, .3); }
      paint(p, H.x, H.y - 3, H.away ? .5 : 1);
    }]);
    for (const b of zones.cabin.props) if (b.box && !quietMotion.matches && Math.floor(G.t * .6 + b.box) % 4 === 0) items.push([b.base + .1, () => drawSparkle(b.x + Z.sprites[b.sprite][2] - 3, b.y + 1, G.t, true)]);
    items.push([Q.z || Q.y, drawQueso]);
  });
  function corners(p) {
    const {w, h} = KIND[p.kind], o = 2 + Math.round(Math.sin(G.t * 5) * .5 + .5), x = Math.round(p.x - w / 2), y = Math.round(p.y - h);
    for (const [cx, cy, sx, sy] of [[x - o, y - o, 1, 1], [x + w + o - 1, y - o, -1, 1], [x - o, y + h + o - 1, 1, -1], [x + w + o - 1, y + h + o - 1, -1, -1]]) {
      ctx.fillStyle = '#492c41'; for (let k = -1; k < 5; k++) { ctx.fillRect(cx + sx * k, cy - 1, 1, 3); ctx.fillRect(cx - 1, cy + sy * k, 3, 1); }
      ctx.fillStyle = '#fff8ec'; for (let k = 0; k < 4; k++) { ctx.fillRect(cx + sx * k, cy, 1, 1); ctx.fillRect(cx, cy + sy * k, 1, 1); }
    }
  }
  // the room's own light: the fire, the lamps, and a bit of the afternoon through the window
  indoorSky = () => {
    ctx.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, a, col = '255,190,110') => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
    const flick = quietMotion.matches ? .92 : .92 + .08 * Math.sin(G.t * 9.1) * Math.sin(G.t * 3.7), pn = Z.pane;
    for (const p of props) if (p.glow && p.anim && inView(p.x, p.y, 60)) for (const [x, y, r, a] of p.glow) glow(x, y, r, a * .42 * flick);
    for (const p of K.here) { const g = LOOK[p.kind].g, {w, h} = KIND[p.kind]; if (g && inView(p.x, p.y, 60)) for (const [gx, gy, r, a] of g) glow(p.x - w / 2 + (p.f ? w - gx : gx), p.y - h + gy, r, a * .26); }
    if (pn) glow((pn[0] + pn[2]) / 2, (pn[1] + pn[3]) / 2 + 6, 40, .1, '255,246,220');
    ctx.globalCompositeOperation = 'source-over';
  };

  // ---------------------------------------------------------------- Queso
  const Q = K.queso = {key: 'cat', x: 80, y: 86, path: [], dir: 'down', flip: false, fi: 0, ft: 0, anim: 'down_idle', happy: 0, purr: 0, v: 0, plan: [], spot: null, z: null, up: false};
  const SLOT = 6 * 60e3, HOUR = 3600e3;                                      // he changes his mind every six minutes, if he does
  const dice = E.parts.dogs.dice;                                            // (the same roll on both phones)
  const DOZE = ['down_sleep', 'down_sleep', 'down_sleep', 'down_idle'], LOAF = ['down_idle', 'down_sleep', 'down_groom', 'down_sleep'];
  // what he thinks of each of the furniture: how far up it he sits, how much he likes it, and what he does there
  const SPOT = {
    chair: p => ({at: [p.x - 1, p.y - 11], z: p.y + .3, w: Math.hypot(165 - p.x, 104 - p.y) < 56 ? 7 : 4, does: DOZE, say: ['Queso has the armchair. It’s Queso’s chair now.', 'Queso opens one eye, then closes it again. Not now.']}),
    cattree: p => ({at: [p.x + (p.f ? -4 : 4), p.y - 45], z: p.y + .3, w: 5, does: LOAF, say: ['Queso’s on the top deck. He can see everything from up there. Mostly you.', 'Queso looks down on you. Kindly, but down.']}),
    beanbag: p => ({at: [p.x, p.y - 8], z: p.y + .3, w: 3, does: DOZE, say: ['Queso has the beanbag. You could ask. It won’t help.']}),
    blanket: p => ({at: [p.x, p.y - 3], w: W.now() - p.t < 3 * HOUR ? 1e6 : by(p) ? 14 : 6, does: ['down_sleep', 'down_sleep', 'down_sleep', 'down_knead'], say: ['Queso’s asleep on the pink blanket. It’s his now, obviously.', 'Queso is making biscuits. The blanket’s never been so well kneaded.']}),
    rug_heart: p => ({at: [p.x, p.y - 16], w: 2, does: LOAF, say: ['Queso, in the very middle of the heart. He knows.']}),
    rug_cloud: p => ({at: [p.x, p.y - 8], w: 2, does: LOAF, say: ['Queso on a cloud. It suits him.']}),
  };
  const by = p => K.all.some(c => c.kind === 'chair' && c.room === ROOM && Math.hypot(c.x - p.x, c.y - p.y) < 48) || Math.hypot(165 - p.x, 104 - p.y) < 48;       // (a blanket by the armchair or the fire is a much better blanket)
  const HOME = [{id: 'sill', at: [80, 86], z: 94.5, w: 3, does: LOAF, say: ['Queso is watching the birds. Professionally.', 'Queso allows exactly one pat. Then two.']}, {id: 'bed', at: [27, 108], z: 118.5, w: 2, does: DOZE, say: ['Queso has claimed the foot of the bed. Again.']}];
  // who's sitting on the floor? Him or her, he'll come and sit by them: the first cushion that's got somebody on it
  let sat = 0;
  const sitter = () => { const l = [witch.sit ? K.on : null, him.here && him.does && him.does.on != null ? him.does.on : null].filter(n => n !== null && piece(n)); return l.length ? piece(Math.min(...l)) : null; };
  function beside(p) {
    for (const [dx, dy] of [[15, -1], [-15, -1], [0, 9]]) { const x = p.x + dx, y = p.y + dy, i = cell(x, y); if (!FL.solid[i] && !FL.mats[i]) return {id: 'by' + p.n, at: [x, y], w: 1, does: ['down_idle', 'down_love', 'down_sleep', 'down_knead'], say: ['Queso purrs so hard he squeaks.', 'A slow blink from Queso. That means I love you, in cat.']}; }
    return null;
  }
  function where() {
    const s = sat && G.t - sat > 1.6 && sitter(), b = s && beside(s); if (b) return b;
    const slot = Math.floor(W.now() / SLOT); let best = null;
    for (const s of HOME.concat(K.more ? K.more() : [], K.here.filter(p => SPOT[p.kind] && !(T && T.n === p.n)).map(p => ({...SPOT[p.kind](p), id: p.kind + p.n, n: p.n})))) {
      if (!s.z && FL.solid[cell(s.at[0], s.at[1])]) continue;                 // (the lamp's on that bit of rug)
      const v = -Math.log(dice(slot, s.id)) / (s.w * K.likes(s.id.replace(/\d+$/, ''))); if (!best || v < best.v) best = {...s, v};
    }
    return best;
  }
  K.napSpot = () => { const s = where(); return s && s.id; };
  const put = s => { Object.assign(Q, {x: s.at[0], y: s.at[1], z: s.z || null, up: !!s.z, spot: s, plan: [], path: [], hop: null, dir: 'down', moving: false}); };
  function off(s) {                                                          // down from where he is, across the floor, and up
    const plan = [], floor = nearestFree(s.at[0], s.z ? Math.max(s.z + 4, s.at[1] + 6) : s.at[1]) || s.at;
    if (Q.up) plan.push({hop: nearestFree(Q.x, (Q.z || Q.y) + 6) || [Q.x, Q.y], z: Q.z});
    plan.push({walk: floor}); if (s.z) plan.push({hop: s.at, z: s.z});
    Object.assign(Q, {plan, spot: s, path: [], up: false});
  }
  K.likes = () => 1;                                                         // (how much he's taken to a place: habits.js)
  let look = 0;
  function quesoTick(dt) {
    if (!FL) return;
    sat = sitter() ? sat || G.t : 0;
    if (Q.happy > 0) Q.happy -= dt;
    if ((look -= dt) <= 0 && !Q.hop) {
      look = .3; const s = where();
      if (s && (!Q.spot || s.id !== Q.spot.id || Math.hypot(s.at[0] - Q.spot.at[0], s.at[1] - Q.spot.at[1]) > 1)) { if (Q.spot && (inView(Q.x, Q.y, 30) || inView(s.at[0], s.at[1], 30))) off(s); else put(s); }
    }
    let moving = false;
    if (Q.hop) {
      const h = Q.hop; h.k = Math.min(1, h.k + dt / .32); moving = true;
      Q.x = h.from[0] + (h.to[0] - h.from[0]) * h.k; Q.y = h.from[1] + (h.to[1] - h.from[1]) * h.k - Math.sin(h.k * Math.PI) * 7;
      if (h.k >= 1) { [Q.x, Q.y] = h.to; Q.up = !!h.up; Q.z = h.up || null; Q.hop = null; }
    } else if (Q.path.length) moving = step(Q, dt, 28);
    else if (Q.plan.length) {
      const s = Q.plan.shift(); moving = true;
      if (s.hop) { faceToward(Q, s.hop[0] - Q.x, s.hop[1] - Q.y); const up = !Q.plan.length && s.z; Q.hop = {from: [Q.x, Q.y], to: s.hop, k: 0, up}; Q.z = Math.max(Q.y, s.hop[1], s.z || 0) + .3; }
      else { Q.z = null; Q.path = findPath([Q.x, Q.y], s.walk) || [s.walk]; }
    } else Q.dir = 'down';
    Q.moving = moving;
    const s = Q.spot, mood = s ? s.does[Math.floor(dice(Math.floor(W.now() / 40e3), 'mood' + s.id) * s.does.length)] : 'down_idle', anim = moving ? (Q.hop ? 'side_walk' : `${Q.dir}_walk`) : Q.happy > 0 ? 'down_happy' : Q.hello > G.t ? 'down_love' : mood, A = cat(anim);
    animate(Q, anim, A.frames.length, i => Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms, dt);
    if (Q.purr > G.t && (Q.pt = (Q.pt || 0) + dt) > .75) { Q.pt = 0; hearts.push({x: Q.x + (Math.random() - .5) * 8, y: Q.y - 22, t: G.t}); }
  }
  const cat = a => P.pets.cat.anims[a] || P.pets.cat.anims.down_idle;
  function drawQueso() {
    if (!Q.up && !Q.hop) footShadow(q(Q.x), q(Q.y) + 1, 9.5, 3, .5);
    drawActor(Q, petFrame('cat', Q.anim, Q.fi % cat(Q.anim).frames.length));
  }
  const asleep = () => !Q.moving && Q.anim === 'down_sleep';
  K.asleep = () => asleep() && Q.spot;
  K.pat = quiet => {
    if (!inside()) return;
    if (!asleep()) { Q.happy = 1.4; patBounce(Q); }
    Q.purr = G.t + 3.4; hearts.push({x: Q.x, y: Q.y - 24, t: G.t});
    if (!quiet) O.note({k: 'pat', dog: 'cat'});
  };
  S.tap(20, (x, y) => {
    if (Math.abs(x - Q.x) > 11 || y < Q.y - 20 || y > Q.y + 4) return false;
    const say = () => { faceToward(witch, Q.x - witch.x, Q.y - witch.y); if (!witch.sit) witch.anim = witch.dir + '_idle'; K.pat(); E.emit('patted', Q); const l = (Q.spot && Q.spot.say) || []; bubble(l[Math.floor(Math.random() * l.length)] || 'Queso purrs like a little engine.', witch.x, witch.y - 60, 3.2, 'Queso'); };
    const floor = Q.up ? Q.z + 6 : Q.y + 4;
    if (witch.sit || Math.hypot(witch.x - Q.x, witch.y - floor) < 22 || !walkTo(Q.x + (Q.x > witch.x ? -15 : 15), floor, () => { if (!Q.moving) say(); })) say();
    return true;
  }, ROOM);
  // (the purr itself, and going round him instead of through him, are the game's own: it looks for him here)
  window.mates = [];
  S.lively.in(ROOM, () => Q.moving || Q.purr > G.t || !!T || hop.size > 0);

  // ---------------------------------------------------------------- the floor cushions: sit by the fire, or wherever they've been put
  const seat = p => [p.x, p.y - 2], free = n => !(him.here && him.does && him.does.on === n);
  function stand() { if (!witch.sit || K.on === null) return; witch.sit = false; K.on = null; O.does.on = null; O.say(true); }
  // somebody's on that one: the nearest that's free, or stood beside them
  function other(p) {
    const o = K.here.filter(o => o.kind === 'cushion' && o.n !== p.n && free(o.n)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (o) { K.sit(o.n); return; }
    S.say(`${them()}’s got that one.`, 2); if (Math.hypot(witch.x - p.x, witch.y - p.y) < 13) walkTo(p.x + (p.x > 100 ? -17 : 17), p.y + 3);
  }
  K.sit = n => {
    const p = piece(n), go = () => { const p = piece(n); if (!p || p.room !== ROOM) return; if (!free(n)) { other(p); return; } witch.path = []; [witch.x, witch.y] = seat(p); witch.dir = 'up'; witch.flip = false; witch.sit = true; K.on = n; O.does.on = n; O.say(true); };
    if (!p) return;
    if (witch.sit) { if (K.on === n) return; stand(); }
    if (!free(n)) { other(p); return; }
    if (Math.hypot(witch.x - p.x, witch.y - p.y) < 6) go(); else walkTo(...seat(p), go);
  };
  S.ticks.in(ROOM, dt => {
    const p = K.on !== null && K.here.find(p => p.n === K.on);
    if (witch.sit && (witch.path.length || witch.moving || (STICK.p && witch.v > 4))) stand();
    else if (witch.sit && (!p || Math.hypot(witch.x - p.x, witch.y - p.y + 2) > 1)) stand();                  // (it's been moved out from under her)
    else if (witch.sit && !free(K.on) && E.seat === 'alec') { stand(); other(p); }                             // (both sat down on it at once: he shuffles over)
    const h = theirs();
    if (!h) T = null; else if (!T || T.n !== h.n) T = {n: h.n, x: h.x, y: h.y, f: !!h.f}; else { const k = 1 - Math.exp(-dt * 14); T.x += (h.x - T.x) * k; T.y += (h.y - T.y) * k; T.f = !!h.f; }
    quesoTick(dt);
  });

  // ---------------------------------------------------------------- the moving boxes
  const INSIDE = {1: 'A lamp, some books and the candles.', 2: 'The pink blanket! And the tea set, and flowers for the table.', 3: 'Two floor cushions, and the bunting.'};
  let busy = false;
  async function unbox(b) {
    if (busy) return; if (!W.live()) { S.away(); return; }
    busy = true; let r; try { r = await W.act('unbox', {box: b.box}); } finally { busy = false; }
    if (r.ok) { burst(b); S.say(INSIDE[b.box], 3.6); S.chip('unboxed', () => [b.x + 10, b.y - 6], [['Put them out', () => K.show()]], 9); }
    else if (r.code === 'empty') S.say(W.snap.boxes[b.box] === E.seat ? 'Empty. It’s all in the tray.' : `${them()} just opened that one. It’s all in the tray.`, 3); else S.away();
  }
  const burst = b => { const w = Z.sprites[b.sprite][2]; for (let i = 0; i < 3; i++) puff(b.x + w * (i + .5) / 3, b.base - 4, 2); sfx('box'); };
  S.tap(30, (x, y) => {
    const b = props.find(p => p.box && x >= p.x - 2 && x <= p.x + Z.sprites[p.sprite][2] + 2 && y >= p.y - 2 && y <= p.y + Z.sprites[p.sprite][3] + 2); if (!b) return false;
    const go = () => { witch.dir = 'up'; setTimeoutGame(() => { if (inside()) unbox(b); }, .15); }, s = nearestFree(b.x + Z.sprites[b.sprite][2] / 2, b.base + 7);
    if (Math.hypot(witch.x - s[0], witch.y - s[1]) < 5) go(); else walkTo(s[0], s[1], go);
    return true;
  }, ROOM);

  // ---------------------------------------------------------------- a tap on a piece, when she isn't moving things about
  const under = (x, y) => K.here.filter(p => { const {w, h} = KIND[p.kind], m = w < 20 ? 3 : 0; return x >= p.x - w / 2 - m && x <= p.x + w / 2 + m && y >= p.y - h - m && y <= p.y + m; }).sort((a, b) => base(b) - base(a));
  const knows = new Set();
  S.tap(40, (x, y) => {
    const p = under(x, y).find(p => KIND[p.kind].k !== 'flat'); if (!p) return false;
    if (p.kind === 'cushion') { if (witch.sit && K.on === p.n) return true; K.sit(p.n); return true; }
    const L = LOOK[p.kind], news = p.by && p.by !== E.seat && !knows.has(p.n + '.' + p.v), k = KIND[p.kind].k, t = room().walls.concat(room().tops).find(q => q.m === p.m);
    const go = () => {
      faceToward(witch, p.x - witch.x, Math.min(-1, p.y - witch.y)); witch.anim = witch.dir + '_idle';
      const H = hung(p); if (H) { knows.add(p.n + '.' + p.v); S.say(`${H.name}. ${H.small}`, 3.4); } else if (news) { knows.add(p.n + '.' + p.v); S.say(`${name(p.by)} put this here.`, 2.6); } else S.say(L.say[Math.floor(G.t) % L.say.length], 3);
      S.chip('piece' + p.n, () => { const now = K.here.find(o => o.n === p.n); return now && now.v === p.v && [p.x, p.y - KIND[p.kind].h - 8]; }, [...(H ? [['Look closer', () => E.parts.album.open(p.n)]] : []), ['Move it', () => K.show(p.n)]], 5);
    };
    S.unchip();
    const s = nearestFree(p.x, k === 'wall' || p.m ? t.b + 5 : p.y + 6);
    if (!s || Math.hypot(witch.x - s[0], witch.y - s[1]) < 16) go(); else if (!walkTo(s[0], s[1], go)) go();
    return true;
  }, ROOM);

  // ---------------------------------------------------------------- the tray: what's put away, and what Felix would swap
  // The world doesn't stop for the other one while it's up. What she's carrying, they can see her carrying
  const el = document.createElement('div'); el.id = 'eb-tray'; el.setAttribute('aria-label', 'The furniture');
  el.innerHTML = '<div class="eb-th"><button type="button" class="eb-tab" data-t="ours">Ours</button><button type="button" class="eb-tab" data-t="swap">Get more</button><button type="button" class="btn sm" data-t="done">Done</button></div><div class="eb-ti" role="status"></div><div class="eb-tr"></div>';
  const pop = document.createElement('div'); pop.id = 'eb-pop'; pop.className = 'hide'; pop.innerHTML = '<button type="button" data-p="turn">Turn it</button><button type="button" data-p="away">Put away</button>';
  stage.append(el, pop);
  const row = el.querySelector('.eb-tr'), says = el.querySelector('.eb-ti'), away = () => K.all.filter(p => p.room === null), top = () => VIEW.h - el.offsetHeight;
  let tab = 'ours', pick = null, V = null, tile = null, pan = null, told = 0;
  const price = k => Object.entries(KIND[k].cost).map(([c, n]) => `${n} ${itemName(c, n).toLowerCase()}`);
  const enough = k => Object.entries(KIND[k].cost).every(([c, n]) => (save.bag[c] || 0) >= n);
  function info(text) {
    if (text) { told = G.t + 3; if (K.open) says.innerHTML = `<p>${E.esc(text)}</p>`; else if (inside()) S.say(text, 2.6); return; }
    if (G.t < told) return;
    if (tab === 'swap' && pick) {
      const n = K.all.filter(p => p.kind === pick).length, full = n >= R.most || K.all.length >= R.all, have = Object.keys(KIND[pick].cost).map(c => `${save.bag[c] || 0} ${itemName(c, save.bag[c] || 0).toLowerCase()}`);
      says.innerHTML = `<p><b>${LOOK[pick].t}</b><br>${full ? 'That’s plenty of those.' : enough(pick) ? `For ${some(price(pick))}.` : `For ${some(price(pick))}. We’ve got ${some(have)}.`}</p><button type="button" class="btn sm" data-t="get"${full || !enough(pick) ? ' disabled' : ''}>Swap</button>`;
    } else says.innerHTML = `<p>${tab === 'swap' ? 'Felix swaps things for what we’ve grown.' : away().length ? 'Tap something to put it out, or drag it.' : opened().length < 3 ? 'There’s more in the moving boxes, by the door.' : K.here.length ? 'Everything’s out. Drag things about, or tap one.' : 'Nothing in here. Have a look at what Felix has.'}</p>`;
  }
  function tray(fresh) {
    const left = row.scrollLeft;
    el.querySelectorAll('.eb-tab').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    const html = tab === 'swap' ? Object.keys(KIND).filter(k => KIND[k].cost).sort((a, b) => enough(b) - enough(a)).map(k => `<button type="button" class="eb-tile${pick === k ? ' on' : ''}${enough(k) ? '' : ' short'}" data-swap="${k}" aria-label="${LOOK[k].t}, for ${some(price(k))}">${pic(k)}<small>${Object.entries(KIND[k].cost).map(([c, n]) => `${n}${img(ITEMS[c].icon, 16 / iconSize(ITEMS[c].icon)[1])}`).join(' ')}</small></button>`).join('')
      : [...new Set(away().map(key))].map(k => { const l = away().filter(p => key(p) === k), n = l.length, t = nameOf(l[0]); return `<button type="button" class="eb-tile" data-ours="${k}" aria-label="${E.esc(t)}">${picOf(l[0])}<small>${E.esc(t)}</small>${n > 1 ? `<span class="n">×${n}</span>` : ''}</button>`; }).join('');
    if (row.dataset.was !== html) { row.innerHTML = html; row.dataset.was = html; }
    row.style.minHeight = html ? '' : '0'; row.scrollLeft = fresh ? 0 : left; info();
  }
  K.show = n => {
    if (modal() || !inside() || !live()) return;
    if (!W.live()) { S.away(); return; }
    S.unchip(); show('#bubble', false); hideToast(); hideHint(); stand(); witch.path = []; witch.arrive = null;
    G.deco = K.open = true; stage.classList.add('eb-deco'); V = {x: cam.x, y: cam.y}; K.sel = n || null; tab = away().length || n || opened().length < 3 ? 'ours' : 'swap'; pick = null; told = 0; tray(true); sfx('page');
  };
  K.close = () => {
    if (!K.open) return;
    letGo(); G.deco = K.open = false; K.sel = null; pan = tile = null; stage.classList.remove('eb-deco'); show(pop, false); pop.classList.add('hide'); camV.x = camV.y = 0; lay(); badge(); sfx('card');
  };
  // out of the tray, onto the nearest bit of floor (or wall, or table) in view
  const HUNG = [[47, 35, 63, 56], [64, 36, 98, 74], [101, 35, 115, 55], [119, 38, 139, 56], [100, 50, 122, 90], [11, 198, 54, 217], [59, 198, 88, 262], [92, 206, 118, 262], [118, 198, 147, 214], [144, 40, 187, 60]];
  const folk = () => [witch, him.here ? him : null].filter(Boolean), onto = (kind, at) => folk().some(a => F.feet(kind, at.x, at.y).some(([x0, y0, x1, y1]) => a.x > x0 - 5 && a.x < x1 + 5 && a.y > y0 - 3 && a.y < y1 + 4));
  const land = (kind, x, y, n) => F.near(n === undefined ? FL : F.plan(ROOM, opened(), K.all, n), kind, x, y, at => KIND[kind].k !== 'stand' || !onto(kind, at));
  function bareWall(kind, tx, ty, low_) {                                    // the barest bit of wall in view: not over the window, the clock or a picture, if it can be helped
    const {w, h} = KIND[kind], full = HUNG.concat(K.here.filter(p => KIND[p.kind].k === 'wall').map(p => [p.x - KIND[p.kind].w / 2, p.y - KIND[p.kind].h, p.x + KIND[p.kind].w / 2, p.y])); let best = null;
    for (const q of room().walls) if (w <= q.x1 - q.x0) for (let y = q.y0 + h; y <= Math.max(q.y1, q.y0 + h); y += 3) for (let x = Math.ceil(q.x0 + w / 2); x <= q.x1 - w / 2; x += 3) {
      let over = 0; for (const [a, b, c, e] of full) over += Math.max(0, Math.min(c, x + w / 2) - Math.max(a, x - w / 2)) * Math.max(0, Math.min(e, y) - Math.max(b, y - h));
      const v = over + Math.hypot(x - tx, y - ty) * .3 + (y - h > V.y && y < V.y + low_ ? 0 : 400); if (!best || v < best.v) best = {x, y, m: q.m, v};
    }
    return best;
  }
  // straight up onto a bare bit of wall, from anywhere (a picture, out of the album): over the fire for choice, never on top of another one, or behind the dresser. Where it went, or null
  const BEHIND = [[64, 36, 98, 74], [59, 198, 88, 262], [92, 206, 118, 262]], under_ = (l, x, y, w, h) => l.reduce((s, [a, b, c, e]) => s + Math.max(0, Math.min(c, x + w / 2) - Math.max(a, x - w / 2)) * Math.max(0, Math.min(e, y) - Math.max(b, y - h)), 0);
  K.hang = async n => {
    if (!FL) lay(); const p = piece(n); if (!p || !FL) return null;
    const {w, h} = KIND[p.kind], full = BEHIND.concat(K.all.filter(o => o.n !== n && o.room === ROOM && (KIND[o.kind].k === 'wall' || o.y - KIND[o.kind].h < 65)).map(o => [o.x - KIND[o.kind].w / 2, o.y - KIND[o.kind].h, o.x + KIND[o.kind].w / 2, o.y])); let at = null;
    for (const q of room().walls) if (w <= q.x1 - q.x0) for (let y = q.y0 + h; y <= Math.max(q.y1, q.y0 + h); y += 2) for (let x = Math.ceil(q.x0 + w / 2); x <= q.x1 - w / 2; x += 2) {
      if (under_(full, x, y, w, h) > w * h * .06) continue; const v = under_(HUNG, x, y, w, h) * .1 + Math.hypot(x - 164, y - 57); if (!at || v < at.v) at = {x, y, m: q.m, v};
    }
    if (!at) return null; const r = await W.act('place', {n, v: p.v, room: ROOM, x: at.x, y: at.y, f: false, m: at.m}); return r.ok ? at : null;
  };
  function out(n) {
    const p = K.all.find(p => p.n === n), {k, h} = KIND[p.kind], low_ = VH - el.offsetHeight / PXK(), x = V.x + VW / 2, y = V.y + low_ / 2 + (k === 'wall' ? 0 : h / 2);
    const inn = at => at.y - h > V.y + 14 && at.y < V.y + low_ - 3, own_ = at => inn(at) && !onto(p.kind, at);
    const at = k === 'wall' ? bareWall(p.kind, x, y, low_) : (k === 'small' && ontop(p.kind, inn)) || F.near(FL, p.kind, x, y, at => own_(at) && roomy(p.kind, at)) || F.near(FL, p.kind, x, y, own_) || land(p.kind, x, y);
    if (!at) { info('There’s no room for that just here.'); sfx('boop'); return; }
    K.sel = n; move(n, {room: ROOM, x: at.x, y: at.y, m: at.m, f: false}); down(at, k); see(p, at); tray();
  }
  // a bit of room round it, and a small thing on a table if there's one free: so a boxful put out one after the other isn't a heap
  const roomy = (kind, at) => { const a = KIND[kind]; return K.here.every(p => { const b = KIND[p.kind]; return p.m || b.k === 'wall' || b.k === 'flat' || Math.abs(p.x - at.x) > (a.w + b.w) / 2 + 3 || at.y - a.h > p.y + 2 || p.y - b.h > at.y + 2; }); };
  function ontop(kind, inn) {
    for (const t of ['table', 'chest', 'mantel', 'dresser', 'counter'].map(m => room().tops.find(t => t.m === m))) { const at = t && inn({x: t.x0, y: t.y0}) && F.near(FL, kind, (t.x0 + t.x1) / 2, t.y0); if (at && at.m === t.m) return at; }
    return null;
  }
  const down = (at, k) => setTimeoutGame(() => { sfx('knock', {x: at.x, y: at.y, k: k === 'wall' ? .6 : .9}); if (k !== 'wall') puff(at.x, at.y, 3); }, .2);
  const see = (p, at) => { const {h} = KIND[p.kind], low_ = VH - el.offsetHeight / PXK(); if (at.y - h < V.y + 30) V.y = at.y - h - 50; else if (at.y > V.y + low_ - 6) V.y = at.y - low_ + 34; };

  // ---------------------------------------------------------------- the finger
  const inHand = () => { const H = K.hold; O.does.hold = H && H.x !== undefined && !H.away ? {n: H.n, x: Math.round(H.x), y: Math.round(H.y), f: H.f ? 1 : 0} : null; };
  function letGo() { K.hold = null; inHand(); el.classList.remove('low', 'away'); }
  function take(p, e, o) {
    K.hold = {n: p.n, kind: p.kind, v: (piece(p.n) || p).v, f: p.f, from: p.room, dx: o.dx, dy: o.dy, touch: o.touch, pid: e.pointerId, land: null, away: false};
    K.sel = null; lay(); el.classList.add('low'); sfx('pop', {k: .5}); drag(e);
  }
  function drag(e) {
    const H = K.hold, [x, y] = toWorld(e), [, cy] = stagePoint(e), {h} = KIND[H.kind];
    H.e = {clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId}; H.x = x + H.dx; H.y = y + H.dy - (H.touch ? Math.min(14, h * .4) : 0);
    const gone = cy > VIEW.h - el.offsetHeight * .54 + 4;
    if (gone !== H.away) { H.away = gone; el.classList.toggle('away', gone); told = 0; if (gone) says.innerHTML = '<p>Let go, and it’s put away.</p>'; else info(); }
    if (!gone) H.land = land(H.kind, H.x, H.y);
    inHand();
  }
  function drop(cancel) {
    const H = K.hold; if (!H) return; const L = H.land, k = KIND[H.kind].k; letGo();
    if (!cancel && H.away) { if (H.from) stow(H.n); else { lay(); tray(); } return; }
    if (cancel || !L) { lay(); if (!cancel) sfx('boop'); return; }
    K.sel = H.n; move(H.n, {room: ROOM, x: L.x, y: L.y, m: L.m, f: !!H.f}); down(L, k); see({kind: H.kind}, L); tray();
  }
  const stow = n => { if (K.sel === n) K.sel = null; tab = 'ours'; pick = null; move(n, null); sfx('bag'); tray(); };
  dcDown = e => {                                                            // (game.js gives this the finger whenever the tray's up)
    if (e.target.closest('#eb-tray') || e.target.closest('#eb-pop') || e.target.closest('button') || K.hold || pan) return;
    const [x, y] = toWorld(e), p = under(x, y)[0]; try { stage.setPointerCapture(e.pointerId); } catch (err) { /* a finger already gone */ }
    pan = {id: e.pointerId, sx: e.clientX, sy: e.clientY, x: V.x, y: V.y, p, dx: p ? p.x - x : 0, dy: p ? p.y - y : 0, touch: e.pointerType !== 'mouse', moved: false};
  };
  stage.addEventListener('pointermove', e => {
    if (!K.open) return;
    const k = stage.getBoundingClientRect().width / stage.offsetWidth || 1;
    if (tile && e.pointerId === tile.id && !K.hold) {                        // up out of the tray
      const dx = (e.clientX - tile.sx) / k, dy = (e.clientY - tile.sy) / k;
      if ((dy < -9 && -dy > Math.abs(dx)) || dy < -30) { const p = away().find(p => key(p) === tile.kind), t = tile; tile = null; t.el.dataset.gone = 1; if (!p) return; try { stage.setPointerCapture(e.pointerId); } catch (err) { /* gone */ } take(p, e, {dx: 0, dy: KIND[p.kind].h / 2, touch: t.touch}); }
      return;
    }
    if (K.hold && K.hold.pid === e.pointerId) { drag(e); return; }
    if (!pan || pan.id !== e.pointerId || (!pan.moved && Math.hypot(e.clientX - pan.sx, e.clientY - pan.sy) / k < 7)) return;
    pan.moved = true;
    if (pan.p) { const D = pan; pan = null; take(D.p, e, D); return; }
    V.x = pan.x - (e.clientX - pan.sx) / k / PXK(); V.y = pan.y - (e.clientY - pan.sy) / k / PXK();
  });
  for (const ev of ['pointerup', 'pointercancel']) stage.addEventListener(ev, e => {
    if (!K.open) return;
    if (tile && tile.id === e.pointerId) tile = null;
    if (K.hold && K.hold.pid === e.pointerId) { drop(ev === 'pointercancel'); return; }
    if (!pan || pan.id !== e.pointerId) return;
    const D = pan; pan = null; if (D.moved || ev === 'pointercancel') return;
    K.sel = D.p && D.p.n !== K.sel ? D.p.n : null; if (K.sel) sfx('tick');
  });
  row.addEventListener('pointerdown', e => { const t = e.target.closest('[data-ours]'); if (t) { delete t.dataset.gone; tile = {id: e.pointerId, kind: t.dataset.ours, el: t, sx: e.clientX, sy: e.clientY, touch: e.pointerType !== 'mouse'}; } });
  row.addEventListener('click', e => {
    const o = e.target.closest('[data-ours]'), s = e.target.closest('[data-swap]');
    if (o && !o.dataset.gone) { const p = away().find(p => key(p) === o.dataset.ours); if (p) out(p.n); }
    if (s) { pick = pick === s.dataset.swap ? null : s.dataset.swap; K.sel = null; told = 0; sfx('tick'); tray(); }
  });
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    if (b.dataset.t === 'done') { K.close(); return; }
    if (b.dataset.t !== 'get') { tab = b.dataset.t; pick = null; K.sel = null; told = 0; sfx('tick'); tray(true); return; }
    if (busy || !pick) return; busy = true; b.disabled = true; let r; const k = pick; try { r = await W.act('swap', {what: k}); } finally { busy = false; }
    if (r.ok) { sfx('bag'); pick = null; tab = 'ours'; if (K.open) out(r.n); } else if (r.code === 'short' || r.code === 'enough') tray(); else info('Just getting back to the ranch. One moment.');
  });
  pop.addEventListener('click', e => { const b = e.target.closest('[data-p]'), p = K.here.find(p => p.n === K.sel); if (!b || !p) return; if (b.dataset.p === 'away') stow(p.n); else if (hung(p)) E.parts.album.other(p.n); else { move(p.n, {room: ROOM, x: p.x, y: p.y, m: p.m, f: !p.f}); sfx('pop', {k: .5}); } });

  // the view, while the tray's up: hers to slide about
  const _camera = updateCamera;
  updateCamera = (dt, snap) => {
    if (!K.open) { _camera(dt, snap); return; }
    const H = K.hold, more = el.offsetHeight / PXK();
    if (H && H.e) { const [sx, sy] = stagePoint(H.e), low_ = VIEW.h - el.offsetHeight * .54, v = 95 * dt; if (sx < 30) V.x -= v; else if (sx > VIEW.w - 30) V.x += v; if (sy < 90) V.y -= v; else if (sy > low_ - 46 && sy < low_) V.y += v; }
    V.x = camSpan(V.x, Z.size[0], VW); V.y = Z.size[1] + more <= VH ? -(VH - more - Z.size[1]) / 2 : clamp(V.y, Math.min(0, (Z.size[1] - VH) / 2), Math.max(0, Z.size[1] - VH + more));
    const k = pan && pan.moved ? 1 : 1 - Math.exp(-dt * 12), x0 = cam.x, y0 = cam.y; cam.x += (V.x - cam.x) * k; cam.y += (V.y - cam.y) * k;
    if (H && H.e && Math.abs(cam.x - x0) + Math.abs(cam.y - y0) > .01) drag(H.e);
    const p = !H && K.here.find(p => p.n === K.sel); pop.classList.toggle('hide', !p); if (!p) return;
    const turn = pop.firstChild, says_ = hung(p) ? 'Another frame' : 'Turn it'; if (turn.textContent !== says_) turn.textContent = says_;
    const h = KIND[p.kind].h, up = (p.y - h - cam.y) * PXK() - 58; pop.style.left = clamp((p.x - cam.x) * PXK(), 100, VIEW.w - 100) + 'px'; pop.style.top = (up > 74 + VIEW.st ? up : Math.min((p.y - cam.y) * PXK() + 12, top() - 54)) + 'px';
  };

  // ---------------------------------------------------------------- coming in and going out
  const brush = document.createElement('button'); brush.id = 'eb-brush'; brush.type = 'button'; brush.className = 'round'; brush.setAttribute('aria-label', 'Move the furniture');
  const BRUSH = ['..........kkk.', '.........kYyok', '........kYyok.', '.......kYyok..', '......kYyok...', '.....kYyok....', '....kSsok.....', '...kSssk......', '..kPpkk.......', '.kPppk........', '.kPpdk........', 'kPpdk.........', 'kpdk..........', '.kk...........'], INK = {k: '#492c41', Y: '#ffe3a6', y: '#eebb6c', o: '#c98a48', S: '#e8e4f0', s: '#b9b0cc', P: '#ffb3c7', p: '#f47494', d: '#c94a78'};
  brush.innerHTML = `<svg viewBox="0 0 14 14" width="32" height="32" shape-rendering="crispEdges" aria-hidden="true">${BRUSH.map((r, y) => [...r].map((c, x) => INK[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${INK[c]}"/>` : '').join('')).join('')}</svg><span class="badge hide"></span>`;
  brush.addEventListener('click', () => { closeSheet(); K.show(); });
  function badge() { const n = away().length, b = brush.querySelector('.badge'); b.textContent = n; b.classList.toggle('hide', !n); }
  E.on('entered', id => {
    K.on = null; O.does.on = O.does.hold = null; T = null; Q.spot = null; look = 0; sat = 0; if (K.open) K.close();
    window.mates = id === ROOM ? [Q] : [];
    if (id !== ROOM) return;
    if (E.seat === 'alec') witch.x += 13;                                    // (one each end of the doormat, so coming in together isn't coming in on top of each other)
    lay();
  });
  E.on('opened', () => { if (live()) { $('#eb-call').insertAdjacentElement('afterend', brush); lay(); badge(); } });
  E.on('state', s => { if (s !== 'live' && K.open) { K.close(); S.away(); } });
  E.on('hidden', () => { if (K.hold) { letGo(); lay(); } });

  // ---------------------------------------------------------------- what the other one's been doing in here
  const AT = {zone: ROOM, at: [97, 330], label: 'The farmhouse'}, point = () => { if (inside()) K.show(); else O.point(...AT.at, AT.label, ROOM); };
  let news = -1e9;
  E.on('event', ev => {
    if (ev.seat === E.seat) return;
    if (ev.kind === 'unbox') { const b = inside() && zones.cabin.bare.find(p => p.box === ev.data.box); if (b && inView(b.x, b.y, 20)) burst(b); O.offer(`${name(ev.seat)} opened a moving box`, point, 9, null, false, inside() ? 'Have a look' : 'Show me'); }
    if (ev.kind === 'swap') O.offer(`${name(ev.seat)} got us ${a(ev.subject)}`, point, 9, null, false, inside() ? 'Have a look' : 'Show me');
    if (ev.kind === 'room' && ev.subject !== 'picture' && !inside() && G.t - news > 600) { news = G.t; O.offer(`${name(ev.seat)}’s moving things round indoors`, point); }
  });
  const MANY = new Set(['books', 'candles', 'fairy', 'bunting']), a = k => MANY.has(k) ? `some ${low(k)}` : `a ${low(k)}`;
  const napping = () => { const s = inside() ? Q.spot : live() && FL && where(); return s && s.id.startsWith('blanket') ? 'Queso’s asleep on the blanket' : s && s.id.startsWith('chair') ? 'Queso’s in the armchair' : 'In the farmhouse'; };
  B.lines.unbox = l => ({...AT, pic: pic('books', 34), text: `${name(l[0].seat)} opened ${l.length === 1 ? 'a moving box' : l.length === 2 ? 'two of the moving boxes' : 'all the moving boxes'}`, small: 'It’s all in the farmhouse, ready to put out', w: 7});
  B.lines.room = l => { const e = l[l.length - 1], n = l.reduce((s, e) => s + e.data.n, 0); if (e.subject === 'picture' && n < 2) return null; const it = `the ${low(e.subject)}`; return {...AT, pic: pic(e.subject, 34), text: `${name(e.seat)} ${n > 1 ? 'moved things round indoors' : e.data.how === 'out' ? `put out ${it}` : e.data.how === 'away' ? `put ${it} away` : `moved ${it}`}`, small: napping(), w: 6}; };
  B.lines.swap = l => { const e = l[l.length - 1]; return {...AT, pic: pic(e.subject, 34), text: `${name(e.seat)} got us ${l.length > 1 ? 'some new things' : a(e.subject)}`, small: 'For the farmhouse', w: 6}; };
  B.ideas.push(() => {
    if (!live()) return [];
    const n = 3 - opened().length, l = away(), go = l.length && inside() ? {do: () => K.show()} : {};
    return [...(n ? [{...AT, pic: pic('blanket', 34), text: 'There are moving boxes indoors', small: `${['', 'One', 'Two', 'Three'][n]} to unpack, by the farmhouse door`, label: 'The moving boxes', at: [97, 350]}] : []),
      ...(l.length ? [{...AT, ...go, pic: pic(l[0].kind, 34), text: 'There are things to put out', small: `${nameOf(l[0])}${l.length > 1 ? `, and ${l.length - 1} more` : ''}, in the farmhouse`}] : [])];
  });
})();
