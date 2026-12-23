'use strict';
// A joystick that sets down under her finger. Out roaming, hold anywhere in the
// world (or start to drag) and a little stick appears right there: push it the
// way she should go, push it all the way to run, and let go to stop. The ring
// stays exactly where it was set down, however far the finger wanders: only the
// knob moves, and it stops at the rim. A quick tap still walks her to the
// spot, as before; so does a slow tap that never pushed the stick.
// Walking into the farmhouse door takes her in, as a tap on it would.
// In the story, on a card, in a little game or with the rod out, every touch is
// a tap, straight away. Loaded after pack.js; shares the page's globals.

const STICK = {
  HOLD: .2,                     // seconds held before it appears
  SLOP: 11,                     // CSS px of drag before it appears anyway
  R: 38,                        // CSS px the knob travels from the centre
  DEAD: .2,                     // of R: a nudge this small doesn't move her
  RUN_ON: .86, RUN_OFF: .72,    // of R: past this she runs; back under this, she walks
  LOOK: 14,                     // art px she looks ahead for a clear way
  p: null,                      // the press: {id, cx, cy, wx, wy, t0, live, kx, ky, bx, by, run, pushed}
};
const roamFree = () => !!save && !!Z && !modal() && !CAST && !G.dmCard;
function stagePoint(e) {
  const r = stage.getBoundingClientRect(), k = r.width / stage.offsetWidth || 1;
  return [(e.clientX - r.left) / k, (e.clientY - r.top) / k];
}
// pointerdown in the world (game.js): true if the press is ours to watch
function stickDown(e, wx, wy) {
  if (STICK.p && STICK.p.id === e.pointerId) stickDrop();   // its lift-off went missing: start afresh
  if (STICK.p) return true;                          // a second finger while steering: ignored
  if (!roamFree()) return false;
  const [cx, cy] = stagePoint(e);
  STICK.p = {id: e.pointerId, cx, cy, wx, wy, t0: G.t, live: false, kx: cx, ky: cy, bx: cx, by: cy, run: false, pushed: false};
  try { stage.setPointerCapture(e.pointerId); } catch (err) { /* a synthetic event: no capture, still fine */ }
  return true;
}
function stickLive(p) {
  p.live = true;
  witch.path = []; witch.arrive = null; witch.run = false;
  if (CAST && CAST.state === 'walk') CAST = null;
  releaseFolk();
  save.tut.stick = 1;
  stickKnob(p);
  stickShow(true);
}
// it pops in where the finger is and fades away when let go
function stickShow(on) {
  const el = $('#stick'), p = STICK.p;
  el.classList.remove('run', 'in');
  if (on && p) { el.style.left = p.bx + 'px'; el.style.top = p.by + 'px'; }
  if (on) { void el.offsetWidth; el.classList.add('in'); }
  el.classList.toggle('hide', !on);
}
// the knob goes with her finger as far as the rim; the ring never moves
function stickKnob(p) {
  const dx = p.kx - p.bx, dy = p.ky - p.by, k = Math.min(1, STICK.R / (Math.hypot(dx, dy) || 1));
  $('#stick .knob').style.transform = `translate(${dx * k}px, ${dy * k}px)`;
}
// let go: she glides to a stop over a step or two, unless something's in the way
function stickEnd(p) {
  stickShow(false);
  if (p.live && !G.fade && roamFree()) glide();
  else if (witch.steered) witch.path = [];              // a card came up: she stops where she is
  witch.steered = false; witch.top = 0;
}
function glide() {
  if (!witch.steered) return;
  const [hx, hy] = witch.heading || [0, 0], v = witch.v || 0;
  const to = v > 4 && clearAhead(hx, hy, v * v / (2 * BRAKE));
  witch.path = to ? [to] : [];
  witch.steered = false;
}
// the furthest she can go straight along (ux, uy), up to `most` art px
// (never squeezing between two blocked cells that only touch at a corner, like
// the steps of a shoreline)
function clearAhead(ux, uy, most) {
  let len = 0, gx = Math.floor(witch.x / C), gy = Math.floor(witch.y / C);
  for (let s = 1.5; s <= most; s += 1.5) {
    const nx = Math.floor((witch.x + ux * s) / C), ny = Math.floor((witch.y + uy * s) / C);
    if (!cellFree(nx, ny) || (nx !== gx && ny !== gy && !(cellFree(nx, gy) && cellFree(gx, ny)))) break;
    gx = nx; gy = ny; len = s;
  }
  return len >= 1.5 && [witch.x + ux * len, witch.y + uy * len];
}
// where to head this frame: straight on if it's open, else the nearest angle
// that is, so she slides along a fence instead of sticking to it
function stickWay(ux, uy) {
  const a0 = Math.atan2(uy, ux);
  for (const da of [0, .3, -.3, .6, -.6, .9, -.9, 1.2, -1.2]) {
    const a = a0 + da, to = clearAhead(Math.cos(a), Math.sin(a), STICK.LOOK);
    if (to && Math.hypot(to[0] - witch.x, to[1] - witch.y) >= (da ? 4.5 : 3)) return to;
  }
  return null;
}
// pushing against the farmhouse door (or any door): in she goes
function stickDoor(ux, uy) {
  for (const s of Z.spots || []) {
    if (!s.go || Math.hypot(witch.x - s.stand[0], witch.y - s.stand[1]) > 9) continue;
    const dx = s.at[0] - witch.x, dy = s.at[1] - witch.y, d = Math.hypot(dx, dy) || 1;
    if ((dx * ux + dy * uy) / d > .7) { STICK.p.live = false; stickEnd(STICK.p); STICK.p = null; lookAt(s); return true; }
  }
  return false;
}
function steer(p) {
  const dx = p.kx - p.bx, dy = p.ky - p.by, d = Math.hypot(dx, dy), m = d / STICK.R;
  if (m < STICK.DEAD) {                                    // resting the thumb: she slows and waits
    glide(); witch.top = 0;
    return;
  }
  p.pushed = true;
  const ux = dx / d, uy = dy / d;
  p.run = p.run ? m > STICK.RUN_OFF : m > STICK.RUN_ON;
  $('#stick').classList.toggle('run', p.run);
  if (p.run) save.tut.ran = 1;
  witch.run = p.run;
  witch.top = p.run ? RUN : SPEED * (.55 + .45 * Math.min(1, (m - STICK.DEAD) / (STICK.RUN_ON - STICK.DEAD)));
  witch.steered = true;
  const to = stickWay(ux, uy);
  if (to) { witch.path = [to]; return; }
  witch.path = [];
  if (stickDoor(ux, uy)) return;
  faceToward(witch, ux, uy);                              // nowhere to go: she looks that way
}
function stickTick() {
  const p = STICK.p;
  if (!p) return;
  if (!p.live) {
    if (!roamFree()) STICK.p = null;                      // something came up before it set down: forget the press
    else if (G.t - p.t0 >= STICK.HOLD) stickLive(p);
    return;
  }
  if (G.fade) { witch.path = []; return; }                // on her way to the next place: keep the stick, carry on there
  if (!roamFree()) { STICK.p = null; stickEnd(p); return; } // a card or a game came up: that's the end of it
  steer(p);
}
const _updateWitchST = updateWitch;
updateWitch = function (dt) {
  stickTick();
  _updateWitchST(dt);
};
stage.addEventListener('pointermove', e => {
  const p = STICK.p;
  if (!p || e.pointerId !== p.id) return;
  [p.kx, p.ky] = stagePoint(e);
  if (!p.live && Math.hypot(p.kx - p.cx, p.ky - p.cy) > STICK.SLOP && roamFree()) stickLive(p);
  if (p.live) stickKnob(p);
});
function stickUp(e) {
  const p = STICK.p;
  if (!p || e.pointerId !== p.id) return;
  STICK.p = null;
  stickEnd(p);
  // a tap after all: never held long enough, or held a moment without pushing
  if (e.type === 'pointerup' && (!p.live || (!p.pushed && G.t - p.t0 < .5))) tapWorld(p.wx, p.wy);
}
stage.addEventListener('pointerup', stickUp);
stage.addEventListener('pointercancel', stickUp);
stage.addEventListener('lostpointercapture', e => { if (STICK.p && STICK.p.id === e.pointerId) stickDrop(); });
// off to another app, or the screen locks, with a thumb still down: let go
function stickDrop() { const p = STICK.p; if (!p) return; STICK.p = null; stickEnd(p); }
window.addEventListener('blur', stickDrop);
document.addEventListener('visibilitychange', () => { if (document.hidden) stickDrop(); });
stage.addEventListener('touchmove', e => { if (STICK.p && e.cancelable) e.preventDefault(); }, {passive: false});     // and the page never slides about under it
stage.addEventListener('contextmenu', e => e.preventDefault());     // a long press is the stick, not a menu
TIPS.push({key: 'stick', text: 'Hold anywhere to steer', at: () => [witch.x, witch.y - 58],
  when: () => save.tut.walkFar && idleFor(2) && !Z.indoor, done: () => save.tut.stick, secs: 7});
