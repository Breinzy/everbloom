'use strict';
// The rescue puzzles of animal_rescue.md, and what they share: their art sheet,
// the pups given parts to play, and friends remembering it once they're home.
//   the bunny   follow the thread (Clover Meadow). Tap her and it's close up
//               (closeup.js): four stakes a side and four ropes between them,
//               crossing over her. Tap a stake and the first of its rope lights
//               up; tap the stake at its other end (or trace along it) and it
//               lets go, but only once nothing lies over it: the one on top
//               comes off first. An ear springs up, then a paw, then she hops
//               free. Tap a stake of another rope and that rope tugs, so she can
//               see where the two cross, and a little more of hers lights; a few
//               slips in, the one on top gleams. At home, now and then, she gets
//               into a gift ribbon
//               and wriggles out by herself.
// What's done is kept as it happens (save.rx, games.js): a reload finds the
// same ties gone. The rest (what's lit, what's tugging) is only for now.
// Loaded after stag.js; shares the page's globals.

// ------------------------------------------------------------------ the art (tools/art/world/rescues.py)
const RXA = {rects: null, sheet: -1};
Promise.all([loadImage('wild/rescue.png'), fetch('wild/rescue.json').then(r => r.json())])
  .then(([i, j]) => { RXA.rects = j; RXA.sheet = SHEETS.push(i) - 1; })
  .catch(e => console.error(e));
function rxArt() {
  if (!RXA.rects || !Z) return false;
  if (!Z.sprites.bunny_pinned) for (const [n, r] of Object.entries(RXA.rects)) Z.sprites[n] = r.concat(RXA.sheet);
  return true;
}
const rxSound = (name, o) => { if (typeof FX !== 'undefined' && FX[name] && sfxOn()) FX[name](o); };

// ------------------------------------------------------------------ the pups, with parts to play
// d.mg: walked somewhere (round what's in the way), then a pose held, till the game
// lets her go (dogsFree, when the game ends). {path, speed, pose, face: [x, y], then(d)}
const dogKey = key => pup.key === key ? pup : tag.on && tag.key === key ? tag : null;
function dogGo(d, to, o = {}) {
  if (!d) return;
  const end = free(to[0], to[1]) ? to : nearestFree(to[0], to[1]);
  d.mg = {path: findPath([d.x, d.y], end) || [end], speed: o.speed || 50, pose: o.pose || 'down_idle', face: o.face || null, then: o.then || null};
  d.act = null; d.actUntil = 0; d.happy = 0;
}
function dogPose(d, pose, face) { if (d && d.mg) { d.mg.pose = pose; if (face) { d.mg.face = face; faceToward(d, face[0] - d.x, face[1] - d.y); } } }
function dogsFree() { for (const d of [pup, tag]) if (d.mg) { d.mg = null; d.v = 0; d.path = []; d.arrive = null; } }
function dogTick(d, dt) {
  const m = d.mg;
  let moving = false;
  if (m.path.length) {
    const keep = d.path;
    d.path = m.path; moving = step(d, dt, m.speed); d.path = keep;
    if (!m.path.length) {
      if (m.face) faceToward(d, m.face[0] - d.x, m.face[1] - d.y);
      if (m.then) { const f = m.then; m.then = null; f(d); }
    }
  }
  d.moving = moving; d.v = moving ? m.speed : 0; d.still = moving ? 0 : (d.still || 0) + dt;
  const anims = P.pets[d.key].anims, anim = moving ? `${d.dir}_walk` : anims[m.pose] ? m.pose : 'down_idle', A = anims[anim];
  const pace = moving ? 52 / Math.max(26, m.speed) : 1;
  animate(d, anim, A.frames.length, i => (Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms) * pace, dt);
}
const _updatePupRX = updatePup;
updatePup = function (dt) { if (pup.mg) { dogTick(pup, dt); return; } _updatePupRX(dt); };
const _packTickRX = packTick;
packTick = function (dt) { if (tag.on && tag.mg && !G.intro) { runTick(dt); dogTick(tag, dt); return; } _packTickRX(dt); };

// ================================================================== the bunny: follow the thread
// Each tie: the knot it starts from on the left post, the one it ends at on the
// right, and its curve's two pulls (from the bunny's feet). Drawn in this order,
// so where two cross, the later one lies over the earlier with a dark edge, and
// a tie can't come away while one that lies over it is still tied: top ones
// first. Here: z first, then x and y in either order, then w.
// c: in the meadow (from her feet); cu: close up, the same ropes between the stakes.
const TIE_WAYS = [
  {id: 'w', l: 1, r: 3, c: [[-20, 1], [10, 1]], cu: [[-15, 14], [12, 11]]},       // round her middle and down to the far stake's foot (close up: a dip under her feet)
  {id: 'x', l: 3, r: 1, c: [[-12, 11], [12, 11]], cu: [[-18, 4], [15, -9]]},     // under her feet and up her far side
  {id: 'y', l: 2, r: 0, c: [[-14, -21], [8, -28]], cu: [[-15, -23], [12, -32]]}, // up over her head to the far stake's top (close up: an arch over her)
  {id: 'z', l: 0, r: 2, c: [[-12, -30], [10, -21]], cu: [[-15, -12], [11, -14]]}, // down over her head: crossed with y above her ears
];
const TIE_SORT = 6.5;              // drawn just in front of her (and the flowers at her feet)
// Close up: the meadow round her, her feet, and the stakes, four a side, a
// fingertip's width apart
const BN_CU = {w: 96, h: 100, bg: 'cu_meadow', place: 'Clover Meadow', at: [48, 66],
  posts: [[[11, 31], [11, 47], [11, 63], [11, 79]], [[85, 31], [85, 47], [85, 63], [85, 79]]]};
function ties() {
  const b = CU.on ? BN_CU : R('bunny');
  if (!b) return null;
  if (!CU.on && (!b.knots || !Array.isArray(b.knots[0][0]))) return null;
  if (b._ties) return b._ties;
  const [bx, by] = b.at, kn = CU.on ? b.posts : b.knots;
  b._ties = TIE_WAYS.map(w => {
    const c = CU.on ? w.cu : w.c;
    const p0 = kn[0][w.l], p3 = kn[1][w.r], c1 = [bx + c[0][0], by + c[0][1]], c2 = [bx + c[1][0], by + c[1][1]];
    const pts = [];
    for (let i = 0; i <= 240; i++) {
      const t = i / 240, u = 1 - t;
      const x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
      const y = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
      const px = Math.floor(x), py = Math.floor(y), last = pts[pts.length - 1];
      if (!last || last[0] !== px || last[1] !== py) pts.push([px, py]);
    }
    return {id: w.id, ends: [p0, p3], pts};
  });
  // where each lies under another: the later tie's line meets (or touches) its own
  const T_ = b._ties;
  T_.forEach((T, i) => {
    T.under = {};
    const near = new Set(T.pts.map(([x, y]) => x + ',' + y));
    for (const U of T_.slice(i + 1)) {
      const hit = U.pts.filter(([x, y]) => [-1, 0, 1].some(dx => [-1, 0, 1].some(dy => near.has((x + dx) + ',' + (y + dy)))));
      if (hit.length) T.under[U.id] = hit[hit.length >> 1];
    }
  });
  return T_;
}
const tieById = id => (ties() || []).find(T => T.id === id);
// the ties she's undone, from this layout (an old save's three are a fresh start)
const tiesGone = () => ((save && save.rx && save.rx.bunny && save.rx.bunny.gone) || []).filter(id => TIE_WAYS.some(w => w.id === id));
// what still lies over a tie and holds it down
const tieOver = T => { const gone = tiesGone(); return Object.keys(T.under).filter(id => !gone.includes(id)).map(tieById); };
// every knot still tied: {T, end: 0 left / 1 right, x, y}
function knots() {
  const out = [], gone = tiesGone();
  for (const T of ties() || []) if (!gone.includes(T.id)) T.ends.forEach(([x, y], end) => out.push({T, end, x, y}));
  return out;
}
// the stake under a fingertip: the nearest, if it's within reach (they're 16 apart
// close up, near 60 px on a phone)
function knotAt(x, y) {
  let best = null, bd = 10;
  for (const k of knots()) { const d = Math.hypot(x - k.x, (y - k.y) * 1.1); if (d < bd) { bd = d; best = k; } }
  return best;
}
const BN = () => W_.bunny || (W_.bunny = {lit: {}, sel: null, fall: {}, tug: null, ending: null, show: null, peek: 0});

// ------------------------------------------------------------------ drawing it
const TWINE = {out: '#5a3828', base: '#cfa46a', dark: '#a87c4c', hi: '#f2d8a2'};
const TWINE_LIT = {out: '#8a4e22', base: '#ffd98a', dark: '#f4b65e', hi: '#fffbe0'};
const TWINE_TUG = {out: '#5a3828', base: '#e8cfa0', dark: '#c4a070', hi: '#fff6e0'};
// one tie. lit: how far along it's lit (0..1) from end `from`; drop: 0..1 as it falls
// away; tug: 0..1 as it gives a shake
function drawTie(T, o = {}) {
  const n = T.pts.length, lit = o.lit || 0, drop = o.drop || 0, tug = o.tug || 0, lift = o.lift || 0;
  const litTo = Math.round(lit * (n - 1));
  const at = i => {
    const s = i / (n - 1), [x, y] = T.pts[i];
    let dx = 0, dy = 0;
    if (drop) dy += Math.round(drop * drop * 12 * Math.sin(Math.PI * s) + drop * 4);
    if (tug) dy += Math.round(Math.sin(G.t * 38 + s * 9) * 1.4 * tug * Math.sin(Math.PI * s));
    if (lift) dy -= Math.round(lift * 2 * Math.sin(Math.PI * s));
    return [x + dx, y + dy];
  };
  const isLit = i => lit > 0 && (o.from ? i >= n - 1 - litTo : i <= litTo);
  if (drop) ctx.globalAlpha = Math.max(0, 1 - drop);
  // a twine: one pixel thick with a dark edge all round, so where one lies over
  // another its edge shows the crossing; light and dark flecks for the twist. Close
  // up it's a rope (thick): two pixels, the light along its top
  const thick = o.thick ? 1 : 0;
  ctx.fillStyle = TWINE.out;
  for (let i = 0; i < n; i++) { const [x, y] = at(i); ctx.fillRect(x - 1, y - 1 - thick, 3, 3 + thick); }
  for (let i = 0; i < n; i++) {
    const [x, y] = at(i), P_ = isLit(i) ? TWINE_LIT : tug ? TWINE_TUG : TWINE, k = (x + 2 * y) % 4;
    ctx.fillStyle = k === 0 ? P_.hi : k === 2 && !thick ? P_.dark : P_.base; ctx.fillRect(x, y - thick, 1, 1);
    if (thick) { ctx.fillStyle = k === 1 ? P_.base : P_.dark; ctx.fillRect(x, y, 1, 1); }
  }
  ctx.globalAlpha = 1;
  // the lit end creeping along: a glint at its tip
  if (lit > 0 && lit < 1 && !drop) { const i = o.from ? n - 1 - litTo : litTo, [x, y] = at(i); drawSparkle(x, y, G.t * 1.3 + i, true); }
}
function drawKnot(x, y) { sprite('tie_knot', Math.round(x - 3.5), Math.round(y - 2)); }
// her look: pinned and teary, then an ear up, then a paw out; and where she's looking
function bunnyLook(st) {
  const n = tiesGone().length, base = n < 2 ? 'bunny_pinned' : n === 2 ? 'bunny_ear' : 'bunny_paw';
  if (st && st.sel) return base + (st.sel.end === 0 ? '_r' : '_l');       // following the light along her rope
  return base + (st && G.t < st.peek ? '_r' : '');                         // a glance at her
}
// the bunny and her ties in the meadow (wild.js draws through this)
function threadItems(items, t) {
  const b = R('bunny');
  if (!b || !rxArt() || !ties()) return false;
  if (!Z._posts) { for (const p of props) if (p.sprite === 'berry_net') { p.sprite = 'berry_posts'; p.x -= 10; p.y -= 13; } Z._posts = true; }
  const st = W_.bunny, [x, y] = b.at;
  if (st && st.ending) { threadEndingItems(items, st, t); return true; }
  if (rescued('bunny')) return true;
  const shiver = tiesGone().length === 0 && Math.floor(t * 5) % 7 === 0 ? 1 : 0;
  items.push([y, () => feet(bunnyLook(), x + shiver, y)]);
  items.push([y + TIE_SORT, () => {
    const gone = tiesGone();
    for (const T of ties()) if (!gone.includes(T.id)) drawTie(T);
    for (const k of knots()) drawKnot(k.x, k.y);
  }]);
  return true;
}

// ------------------------------------------------------------------ close up: drawing it
// the bunny, her ropes and the stakes, in the close-up's own coordinates
function threadScene(items, t) {
  const st = BN(), [x, y] = BN_CU.at, gone = tiesGone();
  let name, hop = 0, dx = 0;
  if (st.ending) {
    const e = G.t - st.ending.t;
    name = 'bunny_joy';
    if (e < .45) { name = 'bunny_paw'; dx = Math.round(Math.sin(e * 50)); }                  // a wriggle, and the last rope's off
    else if (e < 1.9) hop = Math.abs(Math.sin((e - .45) / 1.45 * Math.PI * 3)) * 7;           // three hops on the spot
    else if (Math.floor(e * 3) % 2) name = 'bunny_closed';                                    // and a happy blink
  } else {
    const shake = (st.tug && G.t - st.tug.t < .5) || (st.snag && G.t - st.snag.t < .5);
    name = bunnyLook(st);
    dx = shake ? Math.round(Math.sin(t * 40)) : gone.length === 0 && Math.floor(t * 5) % 7 === 0 ? 1 : 0;
  }
  items.push([y, () => {
    ctx.globalAlpha = .2; ctx.fillStyle = '#23401c';
    ctx.fillRect(x - 7, y - 1, 14, 2); ctx.fillRect(x - 5, y + 1, 10, 1);
    ctx.globalAlpha = 1;
    feet(name, x + dx, y - hop);
  }]);
  items.push([y + TIE_SORT, () => {
    for (const T of ties()) {
      const f = st.fall[T.id];
      if (gone.includes(T.id)) { if (f !== undefined && G.t - f < .8) drawTie(T, {thick: true, drop: (G.t - f) / .8}); continue; }
      const sel = st.sel && st.sel.T === T, tug = st.tug && st.tug.T === T && G.t > st.tug.t ? Math.max(0, 1 - (G.t - st.tug.t) / .6) : 0;
      const snag = st.snag && st.snag.T === T && G.t - st.snag.t < .7 ? Math.sin(Math.PI * (G.t - st.snag.t) / .7) : 0;
      drawTie(T, {thick: true, lit: sel ? st.litShow : 0, from: sel ? st.sel.end : 0, tug, lift: snag});
    }
    // the stakes, over the ropes' ends: lit when she's holding that end; and after a few
    // slips, both ends of the one that's on top give a slow gleam
    const tied = knots(), gleam = st.show && Math.floor(G.t * 2.2) % 2 === 0;
    BN_CU.posts.forEach((side, end) => side.forEach(([px, py]) => {
      const k = tied.find(k => k.end === end && k.x === px && k.y === py);
      const lit = k && ((st.sel && st.sel.T === k.T && st.sel.end === end) || (gleam && st.show === k.T));
      sprite(lit ? 'cu_stake_lit' : 'cu_stake', px - 5, py - 4);
    }));
  }]);
}
function threadFx(t) {
  const st = W_.bunny;
  if (st && st.snag && G.t - st.snag.t < 1.6) { const [x, y] = st.snag.at; drawSparkle(x + .5, y + .5, t * 2, false); }
}

// ------------------------------------------------------------------ playing it
const BN_HOW = 'Free the bunny! Tap both ends of a rope. The one on top comes off first.';
function threadGame() {
  if (!rxArt() || !ties() || !cuReady()) { setTimeoutGame(() => { if (!MG && Z.id === 'meadow' && !rescued('bunny')) threadGame(); }, .3); return; }
  const st = BN();
  Object.assign(st, {sel: null, tug: null, snag: null, show: null, litShow: 0, ending: null});
  mgStart({k: 'bunny', how: BN_HOW, pips: false, cu: BN_CU,
    tap: threadTap, drag: threadDrag, drop: threadDrop, items: threadScene, fx: threadFx,
    tick(dt) { st.litShow += ((st.sel ? st.lit[st.sel.T.id] || 0 : 0) - st.litShow) * Math.min(1, dt * 7); },
    abort() { const s = W_.bunny; if (s) { s.sel = null; s.snag = null; if (s.ending) { s.ending = null; rescueCard(); } } },
  });
}
function threadSelect(k) {
  const st = BN();
  if (st.sel && st.sel.T === k.T && st.sel.end === k.end) return;
  if (!st.sel || st.sel.T !== k.T) st.litShow = 0;
  st.sel = {T: k.T, end: k.end};
  st.lit[k.T.id] = Math.max(st.lit[k.T.id] || 0, .2);
  rxSound('tick', {k: .8});
}
function threadTap(x, y) {
  const st = BN();
  if (st.ending) return;
  const k = knotAt(x, y);
  if (!k) {
    const [bx, by] = BN_CU.at;
    if (Math.abs(x - bx) < 10 && y > by - 22 && y < by + 2) st.peek = G.t + 1.2;      // she looks up at her
    return;
  }
  if (!st.sel || k.end === st.sel.end) { threadSelect(k); return; }     // a first stake, or another on the same side: that one, then
  if (k.T === st.sel.T) { if (tieOver(k.T).length) threadSnag(k.T); else threadFree(k.T); return; }
  threadWrong(k);
}
// a few slips in, and the rope on top starts to gleam at both ends
function threadSlip() {
  const st = BN();
  if (mgMiss() < 3) return;
  const free = ties().filter(T => !tiesGone().includes(T.id) && !tieOver(T).length);
  st.show = free[free.length - 1] || null;
}
// the right two stakes, but another rope lies over this one: it lifts and catches
// where they cross, and the one on top gives a shake. It stays found: pick it
// again later and it lights all the way along
function threadSnag(T) {
  const st = BN(), top = tieOver(T).pop();
  st.snag = {T, at: T.under[top.id], t: G.t};
  st.tug = {T: top, t: G.t + .15};
  st.lit[T.id] = .96; st.sel = null; st.litShow = 0;
  rxSound('rustle', {k: .9}); setTimeoutGame(() => rxSound('tick', {k: .5}), .2);
  threadSlip();
  cuHint('Right rope, but it’s caught under another. Free the one on top first!', 3.6);
}
// the wrong stake on the far side: its own rope tugs, so she can see where the
// two cross, and a little more of hers lights up (still hers, still chosen)
function threadWrong(k) {
  const st = BN(), mine = st.sel.T;
  st.tug = {T: k.T, t: G.t};
  st.lit[mine.id] = Math.min(.9, (st.lit[mine.id] || .2) + .25);
  rxSound('rustle', {k: .7});
  threadSlip();
  cuHint('That end’s on a different rope. Follow the light along yours.', 3.2);
}
function threadDrag(x, y) {
  const st = BN();
  if (!st.sel || st.ending) return;
  const T = st.sel.T, n = T.pts.length;
  let bi = -1, bd = 6;
  T.pts.forEach(([px, py], i) => { const d = Math.hypot(x - px - 1, y - py - 1); if (d < bd) { bd = d; bi = i; } });
  if (bi < 0) return;
  const s = st.sel.end === 0 ? bi / (n - 1) : 1 - bi / (n - 1), was = st.lit[T.id] || 0;
  if (s > was && s < was + .3) st.lit[T.id] = Math.min(.95, s);       // traced along it, not jumped
}
function threadDrop(x, y) {
  const st = BN(), k = knotAt(x, y);
  if (!k || !st.sel || st.ending) return;
  if (k.end !== st.sel.end) threadTap(x, y);
}
// a rope lets go: it slackens and drops away, and she shows it
function threadFree(T) {
  const st = BN(), gone = tiesGone().concat(T.id);
  rxKeep('bunny', {gone});                                        // kept the moment it's done
  st.fall[T.id] = G.t; st.sel = null; st.tug = null; st.show = null; st.litShow = 0;
  for (const [x, y] of T.ends) fx.puffs.push({x, y, t: G.t, c: '#f2d8a2'});
  rxSound('snip'); rxSound('chime', {note: [84, 86, 88, 91][gone.length - 1]});
  if (gone.length >= ties().length) { threadEnd(); return; }
  const [bx, by] = BN_CU.at;
  heartsAt(bx, by - 20, 1);
  st.peek = G.t + 1.4;
}

// ------------------------------------------------------------------ free: the hop out
// Home is saved first (rescue, later). Close up, the last rope drops and she
// hops for joy; then the world comes back and she hops out to the boots, a
// nuzzle, and off she hops to the ranch while the card comes up.
function threadEnd() {
  const st = BN();
  st.ending = {t: G.t, cu: true};
  rescue('bunny', true);
  const [bx, by] = BN_CU.at;
  heartsAt(bx, by - 22, 3);
  cuHow('She’s free!'); cuHint('She’s free!', 9);
  setTimeoutGame(() => rxSound('squeak'), .5);
  setTimeoutGame(() => { if (mgOn('bunny')) heartsAt(bx, by - 24, 2); }, 1.3);
  setTimeoutGame(() => {
    if (!W_.bunny || !W_.bunny.ending || !mgOn('bunny')) return;     // left another way (abort has put the card up)
    W_.bunny.ending = {t: G.t};                                     // back in the meadow: out to her boots
    mgEnd(); G.busy = true;
    setTimeoutGame(() => { heartsAt(witch.x - 12, witch.y - 18, 2); rxSound('pat', {x: witch.x, y: witch.y}); }, 1.9);
    setTimeoutGame(() => { G.busy = false; rescueCard(); }, 3.3);
    setTimeoutGame(() => { if (W_.bunny && W_.bunny.ending) W_.bunny.ending = null; }, 5);
  }, 2.6);
}
function threadEndingItems(items, st, t) {
  const b = R('bunny'), [x0, y0] = b.at, e = st.ending.cu ? 0 : G.t - st.ending.t;
  const to = [witch.x - 13, witch.y + 2];
  let x, y, hop = 0, name = 'bunny_joy', a = 1;
  if (e < 1.4) {                                                   // three hops to her boots
    const f = ease(e / 1.4);
    x = x0 + (to[0] - x0) * f; y = y0 + (to[1] - y0) * f; hop = Math.abs(Math.sin(e / 1.4 * Math.PI * 3)) * 5;
  } else if (e < 3.2) {                                            // a nuzzle at her boot
    x = to[0] + (Math.floor(e * 4) % 2); y = to[1]; name = (e % 1) < .5 ? 'bunny_joy' : 'bunny_closed';
  } else {                                                         // and off home
    const f = (e - 3.2) / 1.6;
    x = to[0] - 4 + f * 30; y = to[1] + f * 10; hop = Math.abs(Math.sin(f * Math.PI * 3)) * 4; a = Math.max(0, 1 - f);
  }
  if (a > 0) items.push([y, () => feet(name, x, y - hop, a)]);
}

// ------------------------------------------------------------------ at home: the gift ribbon
// By day, now and then, she's got herself into a loose gift ribbon. She sits a
// moment, wriggles, and hops out by herself, and the ribbon's left on the grass.
const RIB = {t0: 0, next: 0};
function ribbonItems(items, x, y, t) {
  if (!rxArt() || night()) return false;
  if (!RIB.next) RIB.next = G.t + 20 + rand() * 20;
  if (!RIB.t0 && G.t > RIB.next && inView(x, y, -10) && !modal()) RIB.t0 = G.t;
  if (!RIB.t0) return false;
  const e = G.t - RIB.t0;
  if (e > 9) { RIB.t0 = 0; RIB.next = G.t + 150 + rand() * 150; return false; }
  if (e < 4.4) {                                                   // all wrapped up; a wriggle or two
    const wr = (e > 1.6 && e < 2.2) || e > 3.2;
    items.push([y, () => feet(wr ? 'bunny_ribbon_w' : 'bunny_ribbon', x + (wr ? Math.round(Math.sin(t * 30)) : 0), y)]);
    return true;
  }
  const k = e - 4.4, back = k > 2.6;                               // out! a hop clear, a look back, and home again
  const off = back ? Math.max(0, 14 - (k - 2.6) * 10) : Math.min(14, k * 18), hop = k < .8 || (back && off > 0) ? Math.abs(Math.sin(k * 12)) * 3 : 0;
  items.push([y - .5, () => sprite('ribbon_loose', x - 5, y - 5, Math.max(0, Math.min(1, 1 - (k - 2) / 2)))]);
  items.push([y, () => feet(k > .8 && !back ? 'bunny_joy' : 'bunny_open', x + off, y - hop)]);
  if (k > .1 && k < .15) heartsAt(x + 14, y - 20, 1);
  return true;
}
