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
// While a game is on, every tap in the world goes to it (she stays put), and
// the hint bar says what to do, with a pip for each step. Leaving the place
// puts it away; she can come back and start again whenever she likes.
//
// What the newer puzzles (animal_rescue.md) add, all optional per game:
//   zoom, focus   the camera leans in on the scene (zoomTo, game.js) and back out after
//   pips: false   no counter: the scene itself shows how far she's got
//   drag, drop    a finger that moves: drag(x, y) as it goes, drop(x, y) where it lifts.
//                 It's a tap first, where it went down, so a tap always works too
//   cu            the puzzle on a screen of its own, close up (closeup.js): {w, h, bg,
//                 place, tint}, or {live: [x, y, w, h], place} for the place itself.
//                 Its taps come in the scene's coordinates, the card
//                 shows how and nothing else, and it closes when the game ends
//   help, helper  a dog who can help (helper: her key), on a button in the hint bar
//                 any time; after a second mistake (mgMiss) the button nudges and the
//                 game's offer() has her say so. help() shows the way but leaves the
//                 last step to her, and helping changes nothing about the reward
// Loaded after wild.js; shares the page's globals.

let MG = null;          // the game under way: {k, zone, need, n, how, tap(x, y), tick(dt), items(items, t), fx(t), abort()}
const mgOn = k => MG && MG.k === k;
function mgStart(game) {
  MG = Object.assign({t: G.t, n: 0, zone: Z.id, sayAt: 0, misses: 0, helped: 0, offered: false}, game);
  G.busy = true;
  if (MG.cu) cuOpen(MG.cu);
  else {
    if (MG.zoom) zoomTo(MG.zoom);
    if (MG.focus) G.camFocus = MG.focus;
  }
  mgHint();
}
const PUP_NAME = key => (P.pets[key] && P.pets[key].name) || (key === 'grey' ? 'Yuuki' : 'Pika');
function mgHint() {
  if (!MG) return;
  if (MG.cu) { cuHow(MG.how); return; }                              // close up: the objective, alone
  const pips = MG.pips === false ? '' : `<span class="pips">${Array.from({length: MG.need}, (_, i) => `<i class="${i < MG.n ? 'on' : ''}"></i>`).join('')}</span>`;
  const help = MG.help ? `<button id="mg-help" class="${MG.offered ? 'nudge' : ''}"><img src="icons/paw.png" alt="" width="18" height="18">Ask ${PUP_NAME(MG.helper || 'blonde')}</button>` : '';
  // a game can offer to show its puzzle again ({label, fn}): beside the dog, if there's one
  const again = MG.again ? `<button id="mg-again">${MG.again.label}</button>` : '';
  // shown even with tips off (asks.js): it's how the game is played, not a tip
  $('#hintbar').innerHTML = `${MG.how}${pips}${again ? `<div class="mg-btns">${again}${help}</div>` : help}`;
  const b = $('#mg-help');
  if (b) b.addEventListener('click', mgHelp);
  const a = $('#mg-again');
  if (a) a.addEventListener('click', () => { if (MG && MG.again) MG.again.fn(); });
  G.hintUntil = Infinity;
  show('#hintbar', true);
}
function mgHelp() {
  if (!MG || !MG.help) return;
  MG.helped++; MG.offered = false;
  mgHint();
  MG.help();
}
// a mistake: the first, the scene shows her why (the game does that); the second, a dog offers
function mgMiss() {
  if (!MG) return 0;
  MG.misses++;
  if (MG.misses === 2 && MG.help && !MG.helped) { MG.offered = true; mgHint(); if (MG.offer) MG.offer(); }
  return MG.misses;
}
function mgEnd() {
  if (!MG) return;
  const g = MG;
  MG = null; MGP = null; G.busy = false; hideHint();
  if (g.cu) cuClose();
  if (g.zoom) zoomTo(1);
  if (g.focus) G.camFocus = null;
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
  if (MG.cu) cuHint(text, secs + .4); else say(text, secs);           // (close up, in the objective's place for a moment)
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
