'use strict';
// The close-up: a rescue's puzzle on a screen of its own. Tap the animal, she
// goes to it, and the place fills the whole screen, close to, with what to do in a
// speech bubble along the bottom. Nothing else: no helpers, no buttons, no chatter,
// only the animal and the objective (and a small x in the corner, to come back to it
// later). After a mistake the objective gives way to a hint for a moment.
// Everything a puzzle draws (its sprites, rings, hearts, puffs) is in the scene's own
// little coordinates, 0,0 at its top left, at a whole number of screen pixels to an art
// pixel so it stays crisp. The scene is as wide as the screen; above and below it, and a
// little to each side, its backdrop carries on to the edges (closeup_edges.py).
// A game asks for it with mgStart({cu: {w, h, bg, place, tint}}) (games.js):
//   w, h    the scene's size in art pixels; bg: its backdrop (wild/closeup.png)
//   place   the bubble's little heading ("CLOVER MEADOW")
//   panel   how tall the bubble gets, if it's more than a few lines
//   tint    a colour the scene is multiplied by (a dim cave)
// and draws with its items(items, t) and fx(t) as ever. Its taps arrive in scene
// coordinates.
//
// Or the scene is the world itself, zoomed right in: cu: {live: [x, y, w, h], place}
// (that much of the zone, in its own coordinates, is sure to be in view; the rest of
// the screen is whatever's round it). The world's drawn there as it is, light, weather
// and all, without her, the pups or Queso in the way (cast: ['witch', 'pup'...] for
// whoever's needed; hide: whoever the game draws itself), and the game's coordinates are the world's, so a puzzle plays the
// same way there. What a game says (mgSay) gives way to the objective for a moment,
// like a hint.
// Loaded after sfx.js; shares the page's globals.

const CU = {on: false, spec: null, k: 1, t0: 0, rects: null, sheet: -1, keep: null, how: '', hintUntil: 0, x: 0, y: 0, lift: 0, edges: {}, snap: null, out: null, view: null};
artSheet('closeup', ['wild/closeup.png', 'wild/closeup.json'], (i, j) => { CU.sheet = SHEETS.push(i) - 1; cuEdges(j, CU.sheet); CU.rects = j; });
// a sheet's backdrops that carry on past the scene: {name: [x, y, w, h, how far left, how far up]}
function cuEdges(j, sheet) { for (const [n, r] of Object.entries(j._edges || {})) CU.edges[n] = {r, sheet}; delete j._edges; }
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
  const was = CU.out;
  if (!spec.live) cuShot();                                          // the scene comes up over the world as it was
  CU.on = true; CU.spec = spec; CU.t0 = G.t; CU.hintUntil = 0; CU.lift = 0; CU.out = null;
  CU.from = spec.live && was ? CU.view : null;                       // (straight on from another one: from where that was looking)
  // what's drawn in the scene's own coordinates while it's open: kept apart from the world's
  if (spec.live) { [spec.x, spec.y, spec.w, spec.h] = spec.live; CU.keep = null; CU.dusk = spec.dusk || 0; }
  else { CU.keep = {hearts, rings, puffs: fx.puffs}; hearts = []; rings = []; fx.puffs = []; }
  hideToast(); hideHint();
  if (uiOn('#bubble')) show('#bubble', false);
  stage.classList.add('cu');
  $('#cu-place').textContent = spec.place || '';
  cuFine(spec);
  cuLayout();
  show('#closeup', true);
}
function cuClose() {
  if (!CU.on) return;
  if (CU.spec.live) CU.out = G.t; else cuShot();
  cuFine(null);
  CU.on = false; CU.spec = null;
  if (CU.keep) { hearts = CU.keep.hearts; rings = CU.keep.rings; fx.puffs = CU.keep.puffs; CU.keep = null; }
  stage.classList.remove('cu');
  show('#closeup', false);
}
// A scene of its own is as big as fits, at a whole number of the phone's pixels to one of the
// art's; how much bigger than the world that comes out (its share) is what it's painted at,
// two pixels to one of the art's (fit, game.js).
const cuFit = (cw, ch, per, sp) => Math.max(1, Math.floor(Math.min(cw / (sp.w - 2 * (sp.trim ?? 1)), (ch - (VIEW.sb + 22 + (sp.panel || 128)) * per - (VIEW.st + 8) * per) / sp.h)));
function cuFine(sp) {
  const share = sp && !sp.live && !RECORD ? cuFit(VIEW.w / 2 * VIEW.dev, VIEW.h / 2 * VIEW.dev, VIEW.dev / 2, sp) / VIEW.dev : 0;
  if ((VIEW.fine || 0) !== share) { VIEW.fine = share; fit(); }
}
// what's on the screen this moment, to fade away over whatever comes next
function cuShot() {
  const c = CU.snap || (CU.snap = document.createElement('canvas'));
  c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0);
  CU.snapT = G.t;
}
// The scene's size and place: as big as fits between the clock and the bubble, at whole
// screen pixels to an art pixel. (It may lose one at each side, if that makes it bigger.)
function cuLayout() {
  const sp = CU.spec;
  if (!sp) return;
  const per = VIEW.s / 2;                                            // canvas pixels to a stage pixel
  const top = (VIEW.st + 8) * per, bot = cv.height - (VIEW.sb + 22 + (sp.panel || 128)) * per;
  const k = CU.k = VIEW.fine ? 2 : cuFit(cv.width, cv.height, per, sp);
  let x = (cv.width - sp.w * k) / 2, y = top + (bot - top - sp.h * k) / 2;
  if (sp.live) {                                                     // a place near the edge of the map: no more of the dark than there has to be
    x = (sp.x - camSpan(sp.x - x / k, W, cv.width / k)) * k;
    const c = sp.y - y / k, want = camSpan(c, H, cv.height / k);
    y = (sp.y - Math.max(want, Math.min(c, sp.y - (bot / k - sp.h)))) * k;
  }
  CU.x = Math.round(x); CU.y = Math.round(y);
}
addEventListener('resize', () => { if (CU.on) setTimeout(() => { cuFine(CU.spec); cuLayout(); }, 0); });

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
  if (CU.on) {                                                       // her keys are up, and the bubble's gone up to make room: so does the scene
    const m = /-(\d+)px/.exec($('#cu-panel').style.translate), to = m ? +m[1] : 0;
    CU.lift += (to - CU.lift) * Math.min(1, G.dt * 9);
    if (Math.abs(to - CU.lift) < .5) CU.lift = to;
  }
  if (CU.on && CU.hintUntil && G.t > CU.hintUntil) { CU.hintUntil = 0; $('#cu-how').textContent = CU.how; }
}
$('#cu-x').addEventListener('click', e => { e.stopPropagation(); if (CU.on) mgAbort(); });
$('#cu-panel').addEventListener('pointerdown', e => e.stopPropagation());       // (the bubble's in front: a tap on it isn't one on what's behind)

// ------------------------------------------------------------------ where the scene is, on the canvas and under a finger
// is a tap on the scene, at all
function cuInside(x, y) {
  const sp = CU.spec;
  return !!sp.live || (x > -2 && y > -2 && x < sp.w + 2 && y < sp.h + 2);
}
function cuRect() { return {x: CU.x, y: CU.y - Math.round(CU.lift * VIEW.s / 4), k: CU.k, sx: cv.width / cv.getBoundingClientRect().width}; }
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
  if (CU.on && CU.spec && CU.spec.live) cuLive(t);
  else if (CU.on) cuScene(t);
  else if (CU.out !== null && (G.t - CU.out) < .3 && CU.view) cuZoom(t, 1 - smooth((G.t - CU.out) / .3));      // and back out again
  else { CU.out = null; _drawCU(t); }
};
function cuFadeOut() {
  if (!CU.snapT) return;
  const a = 1 - (G.t - CU.snapT) / .28;
  if (a > 0 && a <= 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.drawImage(CU.snap, 0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }
  else { CU.snapT = 0; CU.snap.width = CU.snap.height = 1; }
}
const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
function cuBackdrop(sp, r) {
  const E = CU.edges[sp.bg], k = r.k;
  if (!E) { if (sp.bg && Z.sprites[sp.bg]) sprite(sp.bg, 0, 0); else { ctx.fillStyle = '#5a8a4a'; ctx.fillRect(0, 0, sp.w, sp.h); } return; }
  let [sx, sy, w, h, ox, oy] = E.r, im = SHEETS[E.sheet];
  const white = snowBack(sp.bg, im, E.r);
  if (white) { im = white; sx = sy = 0; }
  const x0 = -Math.ceil(r.x / k), y0 = -Math.ceil(r.y / k), x1 = Math.ceil((cv.width - r.x) / k), y1 = Math.ceil((cv.height - r.y) / k);
  if (y0 < -oy) ctx.drawImage(im, sx, sy, w, 1, -ox, y0, w, -oy - y0);                                              // (a screen taller than any phone's)
  if (y1 > h - oy) ctx.drawImage(im, sx, sy + h - 1, w, 1, -ox, h - oy, w, y1 - h + oy);
  ctx.drawImage(im, sx, sy, w, h, -ox, -oy, w, h);
  for (const s of [-1, 1]) {                                          // and wider: more of the same, the other way round, falling away into shadow
    const n = s < 0 ? -ox - x0 : x1 - (w - ox);
    for (let i = 0; i * w < n; i++) {
      const X = s < 0 ? -ox - (i + 1) * w : w - ox + i * w, flip = i % 2 === 0;
      ctx.save();
      if (flip) { ctx.translate(2 * X + w, 0); ctx.scale(-1, 1); }
      ctx.drawImage(im, sx, sy, w, h, X, -oy, w, h);
      ctx.restore();
    }
    if (n > 24) {                                                     // (not for the sliver at each side of a small phone)
      const e = s < 0 ? -ox : w - ox, g = ctx.createLinearGradient(e + s * 12, 0, e + s * 90, 0);
      g.addColorStop(0, 'rgba(32,20,30,0)'); g.addColorStop(1, 'rgba(32,20,30,.5)');
      ctx.fillStyle = g; ctx.fillRect(s < 0 ? x0 : e, y0, n, y1 - y0);
    }
  }
}
function cuScene(t) {
  const sp = CU.spec, g = MG;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = '#20141e'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (!sp || !g) return;
  const r = cuRect(), k = r.k, w = sp.w, h = sp.h, S0 = S;
  ctx.save();
  ctx.setTransform(k, 0, 0, k, r.x, r.y);
  S = k;                                                             // so things snap to the screen's pixels in here
  cuBackdrop(sp, r);
  if (g.under) g.under(t);
  drawRings(t);
  const items = [];
  if (g.items) g.items(items, t);
  items.sort((a, b) => a[0] - b[0]);
  for (const [, f] of items) f();
  cuPuffs();
  if (sp.tint) cuTint(sp.tint);                                       // night, or a dim cave: the scene darkens, what glows doesn't
  if (g.fx) g.fx(t);
  cuHearts(t);
  ctx.restore();
  S = S0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
// The world itself, zoomed in: the camera goes in to the scene as it opens (e: how far
// in, 0 to 1), keeping what she's looking at steady on its way across the screen.
function cuLive(t) {
  const sp = CU.spec, r = cuRect(), from = CU.from || {S, x: cam.x, y: cam.y};
  const to = CU.to = {S: r.k, x: sp.x - r.x / r.k, y: sp.y - r.y / r.k, fx: sp.x + sp.w / 2, fy: sp.y + sp.h / 2};
  cuZoom(t, quietMotion.matches ? 1 : smooth((G.t - CU.t0) / .5), from, to);
}
function cuZoom(t, e, from = {S, x: cam.x, y: cam.y}, to = CU.to) {
  const s = e >= 1 ? to.S : from.S * Math.pow(to.S / from.S, e);
  const px = (to.fx - from.x) * from.S * (1 - e) + (to.fx - to.x) * to.S * e, py = (to.fy - from.y) * from.S * (1 - e) + (to.fy - to.y) * to.S * e;
  const keep = {S, VW, VH, x: cam.x, y: cam.y};
  CU.view = {S: s, x: to.fx - px / s, y: to.fy - py / s};
  S = s; VW = Math.ceil(cv.width / s) + 1; VH = Math.ceil(cv.height / s) + 1; cam.x = CU.view.x; cam.y = CU.view.y;
  CU.live = e; hiding = CU.on && CU.spec.hide || null;
  try { _drawCU(t); } finally {
    CU.live = 0; hiding = null;
    S = keep.S; VW = keep.VW; VH = keep.VH; cam.x = keep.x; cam.y = keep.y;
  }
}
// who's in it: only the animal, unless the puzzle needs one of them
const cuOff = who => CU.live > 0 && !((CU.spec && CU.spec.cast) || []).includes(who);
const cuFade = f => function (...a) {                                 // they step back as she leans in
  if (CU.live >= .7) return;
  const al = CanvasRenderingContext2D.prototype, d = Object.getOwnPropertyDescriptor(al, 'globalAlpha'), k = 1 - CU.live / .7;
  Object.defineProperty(ctx, 'globalAlpha', {configurable: true, get: () => 1, set: v => d.set.call(ctx, v * k)});
  ctx.globalAlpha = 1;
  try { f.apply(this, a); } finally { delete ctx.globalAlpha; ctx.globalAlpha = 1; }
};
const cuStep = (f, who) => { const g = cuFade(f); return function (...a) { return (cuOff(who) ? g : f).apply(this, a); }; };
drawWitch = cuStep(drawWitch, 'witch'); drawRod = cuStep(drawRod, 'witch'); drawPup = cuStep(drawPup, 'pup');
const _packItemsCU = packItems;
packItems = function (items, t) {
  if (!cuOff('pups')) { _packItemsCU(items, t); return; }
  const n = items.length; _packItemsCU(items, t);
  for (let i = n; i < items.length; i++) items[i] = [items[i][0], cuFade(items[i][1])];
};
const _cabinItemsCU = cabinItems;
cabinItems = function (items, t) { _cabinItemsCU(items, t); if (CU.live && MG && MG.cu && MG.cu.live && MG.items) MG.items(items, t); };
// The evening still falls round them, but whoever she's down beside has the light of her
// lantern; and what a game draws over the top (its hands, hearts, bubbles) isn't dimmed at all.
const _skyFillCU = skyFill;
skyFill = function (c) {
  if (!CU.live || !CU.to) return _skyFillCU(c);
  const x = CU.to.fx, y = CU.to.fy, mix = k => `rgb(${c.map(v => Math.round(v + (255 - v) * k * CU.live))})`, r = ctx.createRadialGradient(x, y, 8, x, y, 62);
  r.addColorStop(0, mix(.78)); r.addColorStop(.35, mix(.62)); r.addColorStop(1, mix(.12));
  return r;
};
// a scene that wants the evening (cu: {dusk}): it draws in as the view goes in, and lifts again after
const _skyNowCU = skyNow;
skyNow = function () {
  const n = _skyNowCU(), d = CU.live ? CU.dusk * CU.live : 0;
  return d > n.n ? Object.assign({}, n, {n: d}) : n;
};
const _drawGlimmersCU = drawGlimmers;
drawGlimmers = function () {
  _drawGlimmersCU();
  if (CU.live && CU.on && MG && MG.fx) { ctx.globalAlpha = 1; MG.fx(G.t); }
};
function cuTint(c) {                                                   // (over all of it, out to the edges)
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = c; ctx.fillRect(-400, -400, 1200, 1200);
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
function cuGlow(x, y, r, a, col, soft) {                              // (soft: laid on rather than added, so it stays warm on green grass)
  if (a <= 0) return;
  ctx.globalCompositeOperation = soft ? 'source-over' : 'lighter';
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
