'use strict';
// The close-up: a rescue's puzzle on a screen of its own. Tap the animal, she
// goes to it, and the world steps back: a card with the place close up on top,
// and under it the place's name and what to do. Nothing else: no helpers, no
// buttons, no chatter, only the animal and the objective (and a small x in the
// corner, to come back to it later). After a mistake the objective gives way to
// a hint for a moment. The scene is drawn on the game's own canvas, in the card's
// window, at a whole number of screen pixels to an art pixel so it stays crisp;
// everything a puzzle draws there (its sprites, rings, hearts, puffs) is in the
// scene's own little coordinates, 0,0 at its top left.
// A game asks for it with mgStart({cu: {w, h, bg, place, tint}}) (games.js):
//   w, h    the scene's size in art pixels; bg: its backdrop (wild/closeup.png)
//   place   the panel's little heading ("CLOVER MEADOW")
//   tint    a colour the scene is multiplied by (a dim cave)
// and draws with its items(items, t) and fx(t) as ever. Its taps arrive in scene
// coordinates.
//
// Or the scene is the place itself, seen close: cu: {live: [x, y, w, h], place}
// (that much of the zone, in its own coordinates). The world's drawn there as it
// is, light, weather and all, without her, the pups or Queso in the way (cast:
// ['witch', 'pup'...] for whoever the puzzle needs), and the game's coordinates are
// the world's, so a puzzle plays the same way there. What a game says (mgSay) gives
// way to the objective for a moment, like a hint.
// Loaded after sfx.js; shares the page's globals.

const CU = {on: false, spec: null, k: 1, t0: 0, rects: null, sheet: -1, keep: null, how: '', hintUntil: 0};
artSheet('closeup', ['wild/closeup.png', 'wild/closeup.json'], (i, j) => { CU.rects = j; CU.sheet = SHEETS.push(i) - 1; });
function cuArt(zone) {
  if (!CU.rects || !zone) return false;
  if (!zone.sprites.cu_meadow) for (const [n, r] of Object.entries(CU.rects)) zone.sprites[n] = r.concat(CU.sheet);
  return true;
}
const cuReady = () => cuArt(Z);

// ------------------------------------------------------------------ when a picture isn't in yet
// artWait('rescue closeup', bunnyGame, still): it opens as soon as those sheets are here.
// She's free all the while. Anything longer than a moment has a small note at the top, and
// if a sheet really can't be had, a "Try again". If she walks away, goes somewhere else, or
// it's no longer wanted (still), it's forgotten, and a tap starts over. A card or a page
// open over it only holds it up.
let AWAIT = null;
function artWait(names, open, still) {
  names = names.split(' ');
  if (names.every(n => ART[n].state === 'ready')) { setTimeoutGame(() => { if (!MG && still()) open(); }, .3); return; }   // (it's something else that isn't ready)
  artAgain(names);
  AWAIT = {names, open, still, t: G.t, zone: G.zone, x: witch.x, y: witch.y, stuck: false, tried: 0};
}
function artGive() { AWAIT = null; show('#noart', false); }
function artTick() {
  const A = AWAIT;
  if (!A) return;
  if (sheetOpen() || G.talk || G.fade || G.dmCard || uiOn('#map') || uiOn('#gift') || uiOn('#loot') || uiOn('#catch') || uiOn('#bug')) { if (uiOn('#noart')) show('#noart', false); return; }
  if (MG || CU.on || G.zone !== A.zone || Math.hypot(witch.x - A.x, witch.y - A.y) > 26 || !A.still()) { artGive(); return; }
  if (A.names.every(n => ART[n].state === 'ready')) { artGive(); A.open(); return; }
  if (!A.stuck && A.names.some(n => ART[n].state === 'failed') && G.t - A.tried > .6) A.stuck = true;
  if (!A.stuck && !A.tried && G.t - A.t < .8) return;
  $('#noart').classList.toggle('stuck', A.stuck);
  const say = A.stuck ? 'That picture didn’t come through' : A.tried ? 'Asking again…' : 'Just a moment…', s = $('#noart span');
  if (s.textContent !== say) s.textContent = say;
  if (!uiOn('#noart')) show('#noart', true);
}
$('#noart-try').addEventListener('click', e => {
  e.stopPropagation();
  const A = AWAIT;
  if (!A) { artGive(); return; }
  A.stuck = false; A.tried = G.t; artAgain(A.names, true); artTick();
});

// ------------------------------------------------------------------ opening and closing
function cuOpen(spec) {
  cuArt(Z);
  CU.on = true; CU.spec = spec; CU.t0 = G.t; CU.hintUntil = 0;
  // what's drawn in the scene's own coordinates while it's open: kept apart from the world's
  if (spec.live) { [spec.x, spec.y, spec.w, spec.h] = spec.live; CU.keep = null; }
  else { CU.keep = {hearts, rings, puffs: fx.puffs}; hearts = []; rings = []; fx.puffs = []; }
  hideToast(); hideHint();
  if (uiOn('#bubble')) show('#bubble', false);
  stage.classList.add('cu');
  $('#cu-place').textContent = spec.place || '';
  cuLayout();
  show('#closeup', true);
}
function cuClose() {
  if (!CU.on) return;
  CU.on = false; CU.spec = null;
  if (CU.keep) { hearts = CU.keep.hearts; rings = CU.keep.rings; fx.puffs = CU.keep.puffs; CU.keep = null; }
  stage.classList.remove('cu');
  show('#closeup', false);
}
// The card's size: the scene as big as fits, at whole screen pixels to an art pixel
function cuLayout() {
  const sp = CU.spec;
  if (!sp) return;
  const per = VIEW.s / 2;                                          // canvas pixels to a stage pixel
  const maxW = Math.min(480, VIEW.w - 20) - 6, maxH = VIEW.h - VIEW.st - VIEW.sb - 40 - (sp.panel || 134);   // (the panel's 134 or so, unless the scene says)
  let k = Math.max(1, Math.floor(Math.min(maxW * per / sp.w, maxH * per / sp.h)));
  CU.k = k;
  const w = sp.w * k / per, h = sp.h * k / per;
  $('#cu-card').style.width = (w + 6) + 'px';
  $('#cu-window').style.height = (h + 3) + 'px';
}
addEventListener('resize', () => { if (CU.on) setTimeout(cuLayout, 0); });

// ------------------------------------------------------------------ the panel: what to do, and nothing else
function cuHow(how) {
  CU.how = how || '';
  if (!CU.hintUntil) $('#cu-how').textContent = CU.how;
}
// after a mistake: a hint in the objective's place, for a moment
function cuHint(text, secs = 3) {
  if (!CU.on) return;
  $('#cu-how').textContent = text;
  CU.hintUntil = G.t + secs;
}
// Taps that got her nowhere, and long pauses: a puzzle calls cuLost(st) for each such
// tap (with why, if there's something to say), cuFound(st) when one does something. After
// three, or a good while without any, cuStuck(st) says so, and the puzzle can show her one
// thing to try.
const CU_LOST = 3, CU_PAUSE = 14;
function cuLost(st) { st.lost = (st.lost || 0) + 1; st.foundAt = Math.max(st.foundAt ?? CU.t0, G.t - CU_PAUSE + 5); }   // (she's trying things: don't cut in this second)
function cuNo(st, text, secs = 2.6) { cuHint(text, secs); st.no = text; }
function cuFound(st) {
  st.lost = 0; st.foundAt = G.t;
  if (st.no && CU.hintUntil && $('#cu-how').textContent === st.no) { CU.hintUntil = 0; $('#cu-how').textContent = CU.how; }      // (she's got it: what it said is old news)
  st.no = null;
}
const cuStuck = st => (st.lost || 0) >= CU_LOST || G.t - (st.foundAt ?? CU.t0) > CU_PAUSE;
function cuTick() {
  if (CU.on && CU.hintUntil && G.t > CU.hintUntil) { CU.hintUntil = 0; $('#cu-how').textContent = CU.how; }
}
$('#cu-x').addEventListener('click', e => { e.stopPropagation(); if (CU.on) mgAbort(); });

// ------------------------------------------------------------------ where the scene is, on the canvas and under a finger
// is a tap on the scene, at all
function cuInside(x, y) {
  const sp = CU.spec, x0 = sp.live ? sp.x : 0, y0 = sp.live ? sp.y : 0;
  return x > x0 - 2 && y > y0 - 2 && x < x0 + sp.w + 2 && y < y0 + sp.h + 2;
}
function cuRect() {
  const cr = cv.getBoundingClientRect(), wr = $('#cu-window').getBoundingClientRect();
  const sx = cv.width / cr.width, per = VIEW.s / 2, b = 3 * per;
  return {x: Math.round((wr.left - cr.left) * sx + b), y: Math.round((wr.top - cr.top) * sx + b), k: CU.k, sx};
}
const _toWorldCU = toWorld;
toWorld = function (e) {
  if (!CU.on) return _toWorldCU(e);
  const cr = cv.getBoundingClientRect(), r = cuRect();
  const sp = CU.spec, x0 = sp && sp.live ? sp.x : 0, y0 = sp && sp.live ? sp.y : 0;
  return [x0 + ((e.clientX - cr.left) * r.sx - r.x) / r.k, y0 + ((e.clientY - cr.top) * r.sx - r.y) / r.k];
};
const _stickDownCU = stickDown;
stickDown = function (e, wx, wy) { return CU.on ? false : _stickDownCU(e, wx, wy); };
// sounds from the scene come from right in front of her
const _spotOfCU = spotOf;
spotOf = function (o = {}) { return CU.on ? {pan: 0, k: o.k ?? 1} : _spotOfCU(o); };

// ------------------------------------------------------------------ drawing it
const _drawCU = draw;
draw = function (t) {
  if (!CU.on) { _drawCU(t); return; }
  const open = Math.min(1, (G.t - CU.t0) / .25);
  if (open < 1) {                                                    // the world steps back… (drawn as it was, with its own hearts)
    const g = MG, mine = {hearts, rings, puffs: fx.puffs}, kept = CU.keep;
    MG = null; CU.on = false;
    if (kept) { hearts = kept.hearts; rings = kept.rings; fx.puffs = kept.puffs; }
    try { _drawCU(t); } finally {
      if (kept) { kept.hearts = hearts; kept.rings = rings; kept.puffs = fx.puffs; }
      hearts = mine.hearts; rings = mine.rings; fx.puffs = mine.puffs;
      MG = g; CU.on = true;
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = open < 1 ? open : 1;
  ctx.fillStyle = '#20141e'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.globalAlpha = 1;
  cuScene(t);
};
function cuScene(t) {
  const sp = CU.spec, g = MG;
  if (!sp || !g) return;
  const r = cuRect(), k = r.k, w = sp.w, h = sp.h, S0 = S;
  ctx.save();
  // the window's rounded top corners
  const rad = 19 * VIEW.s / 2;
  ctx.beginPath();
  ctx.moveTo(r.x, r.y + h * k); ctx.lineTo(r.x, r.y + rad); ctx.quadraticCurveTo(r.x, r.y, r.x + rad, r.y);
  ctx.lineTo(r.x + w * k - rad, r.y); ctx.quadraticCurveTo(r.x + w * k, r.y, r.x + w * k, r.y + rad); ctx.lineTo(r.x + w * k, r.y + h * k); ctx.closePath();
  ctx.clip();
  if (sp.live) { cuLive(t, sp, r); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); return; }
  ctx.setTransform(k, 0, 0, k, r.x, r.y);
  S = k;                                                             // so things snap to the screen's pixels in here
  if (sp.bg && Z.sprites[sp.bg]) sprite(sp.bg, 0, 0); else { ctx.fillStyle = '#5a8a4a'; ctx.fillRect(0, 0, w, h); }
  if (g.under) g.under(t);
  drawRings(t);
  const items = [];
  if (g.items) g.items(items, t);
  items.sort((a, b) => a[0] - b[0]);
  for (const [, f] of items) f();
  cuPuffs();
  if (sp.tint) cuTint(sp.tint, w, h);                                 // night, or a dim cave: the scene darkens, what glows doesn't
  if (g.fx) g.fx(t);
  cuHearts(t);
  ctx.restore();
  S = S0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
// the world itself, drawn into the window: the camera set down on the scene, at its
// scale, and everything the drawing places on the canvas moved over to the window
function cuLive(t, sp, r) {
  const keep = {S, VW, VH, x: cam.x, y: cam.y}, set = ctx.setTransform;
  S = r.k; VW = sp.w; VH = sp.h; cam.x = sp.x; cam.y = sp.y;
  ctx.setTransform = (a, b, c, d, e, f) => set.call(ctx, a, b, c, d, e + r.x, f + r.y);
  CU.live = true;
  try { _drawCU(t); } finally {
    CU.live = false;
    delete ctx.setTransform;
    S = keep.S; VW = keep.VW; VH = keep.VH; cam.x = keep.x; cam.y = keep.y;
  }
}
// who's in it: only the animal, unless the puzzle needs one of them
const cuOff = who => CU.live && !((CU.spec && CU.spec.cast) || []).includes(who);
const _drawWitchCU = drawWitch;
drawWitch = function () { if (!cuOff('witch')) _drawWitchCU(); };
const _drawRodCU = drawRod;
drawRod = function () { if (!cuOff('witch')) _drawRodCU(); };
const _drawPupCU = drawPup;
drawPup = function () { if (!cuOff('pup')) _drawPupCU(); };
const _packItemsCU = packItems;
packItems = function (items, t) { if (!cuOff('pups')) _packItemsCU(items, t); };
function cuTint(c, w, h) {
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = c; ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
}
function cuPuffs() {
  for (const p of fx.puffs) {
    const kk = (G.t - p.t) / .5;
    if (kk < 0 || kk > 1) continue;
    ctx.globalAlpha = 1 - kk;
    for (let d = 0; d < 6; d++) {
      const a = d / 6 * Math.PI * 2 + p.t, rr = 2 + kk * 7;
      dot(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr * .5 - kk * 3, p.c || '#c49a6c');
    }
    ctx.globalAlpha = 1;
  }
  fx.puffs = fx.puffs.filter(p => G.t - p.t < .5);
}
function cuHearts(t) {
  for (const hh of hearts) {
    const a = t - hh.t, x = Math.round(hh.x) - 2, y = Math.round(hh.y - a * 12);
    if (a < 0 || a > 1.2) continue;
    ctx.globalAlpha = Math.min(1, (1.2 - a) * 4);
    if (a > .16 && a < .84) {
      const dx = Math.round(3 + 5 * a), dy = Math.round(Math.sin((a - .16) * 4.6) * 3);
      dot(x - dx, y + 2 - dy, '#fff3b0'); dot(x + 4 + dx, y + dy, '#fff5d6');
    }
    HEART.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') dot(x + i, y + j, ch === 'L' ? '#ffd6e4' : '#f0709c'); }));
  }
  ctx.globalAlpha = 1;
  hearts = hearts.filter(hh => t - hh.t < 1.3);
}
// a soft glow in the scene (stag.js's glowAt checks the world's view; this doesn't)
function cuGlow(x, y, r, a, col) {
  if (a <= 0) return;
  ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalCompositeOperation = 'source-over';
}
// what she'd say out loud, and what the animals get up to, waits till she's back
const _asideCU = aside;
aside = function (...a) { return CU.on ? false : _asideCU(...a); };      // nothing idle while she's close up
const _bubbleCU = bubble;
bubble = function (text, x, y, secs, who) { if (CU.on) return; _bubbleCU(text, x, y, secs, who); };
const _frameCU = frame;
frame = function (dt) { _frameCU(dt); cuTick(); artTick(); };
