'use strict';
// Little rescue games: each friend is won round its own way, by playing, not by
// waiting. None can be lost: a miss just means another go, and if it's taking a
// while the game quietly makes it easier.
//   the fox kit   a trail of crumbs, from bush to bush: its own file (trail.js)
//   the bunny     follow the thread: its own file, with its art (rescues.js)
//   the hedgehog  a nest of leaves, each in its own gap: its own file (nest.js)
//   the goat kid  stones piled into steps down: its own file (steps.js)
//   the red panda clear the branches, three of a kind: its own file, with its art (panda.js)
//   the fawn      hide-and-seek in the reeds at the lake (fawn.js, with its art)
// Each one opens on a screen of its own (closeup.js): the animal and its puzzle, one
// line saying what to do, and an x to come back later. Nothing else, and nobody to
// ask: when she's stuck a while, the scene itself lets the right thing gleam.
//   cu            the scene: {w, h, bg, place, tint}, or {live: [x, y, w, h], place} for
//                 the place itself. Taps come in the scene's own coordinates
//   how           the one line
//   tap, tick, under, items, fx, abort   what the game does with taps, time and drawing
//   drag, drop    a finger that moves: drag(x, y) as it goes, drop(x, y) where it lifts.
//                 It's a tap first, where it went down, so a tap always works too
// Loaded after wild.js; shares the page's globals.

let MG = null;          // the game under way: {k, zone, need, n, how, tap(x, y), tick(dt), items(items, t), fx(t), abort()}
const mgOn = k => MG && MG.k === k;
function mgStart(game) {
  MG = Object.assign({t: G.t, n: 0, zone: Z.id, misses: 0, sayAt: 0}, game);
  G.busy = true;
  cuOpen(MG.cu);
  mgHint();
}
function mgHint() { if (MG) cuHow(MG.how); }
// a mistake: the scene shows her why (the game does that), and this keeps count
function mgMiss() { return MG ? ++MG.misses : 0; }
function mgEnd() {
  if (!MG) return;
  MG = null; MGP = null; G.busy = false; hideHint();
  cuClose();
  if (typeof dogsFree === 'function') dogsFree();
}
// A finger on the world while a game takes drags (game.js asks before the joystick
// does): a tap where it lands, then drag() as it moves, drop() where it lifts.
let MGP = null;
function mgPointer(e, x, y) {
  if (!MG || !MG.drag || Z.id !== MG.zone || G.fade || G.card || sheetOpen() || G.talk || uiOn('#gift') || uiOn('#loot')) return false;
  MGP = {id: e.pointerId, x0: x, y0: y, x, y, moved: false};
  try { stage.setPointerCapture(e.pointerId); } catch (err) { /* a finger already gone */ }
  tapWorld(x, y);
  return true;
}
stage.addEventListener('pointermove', e => {
  if (!MGP || e.pointerId !== MGP.id) return;
  if (!MG) { MGP = null; return; }
  const [x, y] = toWorld(e);
  if (!MGP.moved && Math.hypot(x - MGP.x0, y - MGP.y0) * PXK() < 9) return;     // a wobble is still a tap
  MGP.moved = true; MGP.x = x; MGP.y = y;
  MG.drag(x, y);
});
for (const ev of ['pointerup', 'pointercancel']) stage.addEventListener(ev, e => {
  if (!MGP || e.pointerId !== MGP.id) return;
  const p = MGP; MGP = null;
  if (MG && p.moved && MG.drop && ev === 'pointerup') MG.drop(p.x, p.y);
});
// What's done of a rescue, kept the moment it's done (save.rx[k]), so a reload picks
// up where she left off: only lasting things (which ropes are gone, what she chose),
// never timers. save.mem[k]: what a friend remembers of its rescue, for later.
const rxOf = k => { const r = save.rx || (save.rx = {}); return r[k] || (r[k] = {}); };
function rxKeep(k, patch) { Object.assign(rxOf(k), patch); persist(); }
const memOf = k => (save.mem || (save.mem = {}))[k];
function mgAbort() { const g = MG; if (!g) return; mgEnd(); if (g.abort) g.abort(); }
// a gentle word, not too often
function mgSay(text, secs = 2.2) {
  if (G.t < MG.sayAt) return;
  MG.sayAt = G.t + secs + .6;
  cuHint(text, secs + .4);                                           // in the objective's place for a moment
}
function mgTick(dt) {
  if (!MG) return;
  if (Z.id !== MG.zone || G.fade) { mgAbort(); return; }
  for (const d of [pup, tag]) if (d.act && d.actUntil && G.t > d.actUntil) { d.act = null; d.actUntil = 0; }   // a hush or a yip, over
  if (MG.tick) MG.tick(dt);
}
const _tapWorldMG = tapWorld;
tapWorld = function (x, y) {
  if (MG && Z.id === MG.zone && !G.fade && !G.card && !sheetOpen() && !G.talk && !G.dmCard && !uiOn('#gift') && !uiOn('#loot')) {
    if (MG.cu && !cuInside(x, y)) return;   // off the close-up's scene
    if (!MG.cu) taps.push({x, y, t: G.t});
    if (MG.tap) MG.tap(x, y);
    return;
  }
  _tapWorldMG(x, y);
};
// something tossed through the air: a, b points, k 0..1, h how high it goes
const arc = (a, b, k, h) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(Math.min(1, k) * Math.PI) * h];
const hand = () => [witch.x + (witch.dir === 'side' ? (witch.flip ? 6 : -6) : 3), witch.y - 22];
function heartsAt(x, y, n = 3) { for (let i = 0; i < n; i++) hearts.push({x: x - 4 + i * 4, y, t: G.t + i * .2}); }
// a crumb in flight: a little gold-brown fleck with a highlight
function drawCrumb(x, y) { dot(x, y, '#c9853f'); dot(x + 1, y, '#e8b060'); dot(x, y + 1, '#9a5a2a'); dot(x + 1, y + 1, '#c9853f'); }
