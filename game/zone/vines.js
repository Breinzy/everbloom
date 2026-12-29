'use strict';
// The Vines: the monkey's game on Coconut Island. It's got one vine, a gorge to get over, and the
// rest of the family on the far side of it, eating.
//
//   A tap        it lets go. It takes hold of the next vine by itself, if it gets there
//   In the way   bananas, golden ones up where it's silly to go, big springy leaves, and vines
//                too old to hang about on
//   A splash     it's only water. Up it climbs, on to the last vine it had
//
// Three courses; the shells are for how dry it stays. Registered in ISLE_G (islanders.js).
// Pictures: tools/art/world/islegames.py (iv_…).

const IV_CU = {w: 132, h: 150, place: 'The Gorge', panel: 100, trim: 1};
const IV_TOP = -14, IV_SEA = 134, IV_PAD = 86, IV_END = 100, IV_A = .95, IV_W = 3, IV_GR = 250;       // where the vines hang from; the water; the springy leaves; the last bough; how far, how fast, how heavy
const IV_C = [
  {n: 26, dry: [1, 4], gap: [82, 90], len: [62, 66], pad: 0, sway: .1, old: 0, gold: 3},
  {n: 36, dry: [2, 6], gap: [84, 98], len: [58, 72], pad: .16, sway: .2, old: 0, gold: 5},
  {n: 44, dry: [3, 8], gap: [86, 103], len: [56, 74], pad: .16, sway: .34, old: .28, gold: 7},
];
const IV = {s: null};

function ivCourse(C) {
  const v = [], ban = [], pads = [], vine = (i, x) => ({x, L: i < 3 ? 64 : q(rr(...C.len)), ph: Math.random() * 6, sway: i < 3 ? .05 : C.sway * (Math.random() < .55 ? .3 : 1), old: i > 3 && Math.random() < C.old && !(v[i - 1] || {}).old, got: 0});
  v.push(vine(0, 34));
  for (let i = 0; i < C.n; i++) {
    const o = v[i], last = i === C.n - 1, pad = i > 3 && !last && Math.random() < C.pad && !pads.some(p => p.i === i - 1);
    let d = pad ? 152 : i < 2 ? 82 : C.gap[0] + (C.gap[1] - C.gap[0]) * clamp(i / C.n * .6 + Math.random() * .5, 0, 1);
    if (last) { v.end = o.x + d + 8; break; }
    const next = vine(i + 1, o.x + d), p = pad ? {x: o.x + 78, y: IV_PAD, i, dip: 0} : null;
    for (let go = 0; go < 12 && ivWindow(o, next, p) < 5; go++) { next.x -= 3; next.L += next.L < 64 ? 2 : 0; }      // nothing it couldn't do: brought nearer, till there's time to spare
    d = next.x - o.x; v.push(next);
    if (p) { pads.push(p); for (const [a, b] of [[78, 34], [106, 22]]) ban.push({x: o.x + a, y: b, i}); }
    else if (i) { const p = ivArc(o, .5, d); for (const f of Math.random() < .5 ? [.5] : [.3, .62]) ban.push({x: p.x + p.vx * p.T * f, y: p.y + p.vy * p.T * f + IV_GR / 2 * (p.T * f) ** 2 + 12, i}); }
  }
  // the golden ones: where it'd be if it hung on for a moment too long
  const at = [...v.keys()].slice(3, -1).filter(i => !pads.some(p => p.i === i));
  for (let n = 0; n < C.gold && at.length; n++) { const i = at.splice(Math.floor((n + Math.random() * .8) / C.gold * at.length) % at.length, 1)[0], p = ivArc(v[i], .72, 88), f = .42; ban.push({x: p.x + p.vx * p.T * f, y: p.y + p.vy * p.T * f + IV_GR / 2 * (p.T * f) ** 2 + 6, i, gold: true}); }
  return {v, ban, pads, end: v.end};
}
// would it get there? letting go of o at th, with the next one hanging at (or, later on, swinging by) lean(k) after k seconds, and a leaf, perhaps, on the way
function ivLands(o, n, th, lean, p) {
  const a = ivArc(o, th, 90);
  let {x, y, vx, vy} = a, hit = false;
  for (let k = 0; k < 3; k += 1 / 60) {
    vy += IV_GR / 60; x += vx / 60; y += vy / 60;
    if (p && vy > 0 && Math.abs(x - p.x) < 25 && y + 28 > p.y && y + 28 < p.y + 14) { vy = -142; vx = clamp(vx, 92, 118); y = p.y - 28; hit = true; }
    if (ivHand(n, x, y, lean(k))) return k + .001;
    if (y > IV_SEA - 12) return 0;
  }
  return 0;
}
const ivHand = (o, x, y, th) => { const dx = x - o.x, dy = y - IV_TOP, r = dx * Math.sin(th) + dy * Math.cos(th); return Math.abs(dx * Math.cos(th) - dy * Math.sin(th)) < 7 && r > o.L * .36 && r < o.L + 11 ? r : 0; };       // near enough to get hold of, and how far down
const ivWindow = (o, n, p) => { let c = 0; for (let th = .14; th < .92; th += .08) if (ivLands(o, n, th, () => 0, p)) c++; return c; };         // (out of ten)
// letting go of vine o at this angle: where from, how fast, and how long it takes to go d along
function ivArc(o, th, d) {
  const sp = o.L * IV_W * Math.sqrt(Math.max(0, IV_A * IV_A - th * th)), x = o.x + o.L * Math.sin(th), y = IV_TOP + o.L * Math.cos(th), vx = sp * Math.cos(th), vy = -sp * Math.sin(th);
  return {x, y, vx, vy, T: Math.min(1.2, Math.max(.1, (o.x + d - x) / Math.max(30, vx)))};
}
const ivRope = (o, t) => o.sway * Math.sin(t * 1.7 + o.ph);                   // a vine with nobody on it
function ivStart(tier) {
  const C = IV_C[tier], S = isleG('monkey');
  const s = IV.s = {tier, C, ...ivCourse(C), t: 0, n: 0, wet: 0, streak: 0, on: 0, ph: -1.1, r: 64, x: 0, y: 0, vx: 0, vy: 0, fly: false, cam: -14, teach: S.taught ? 0 : 2, bits: [], pops: [], over: 0, far: 0};
  s.max = s.ban.reduce((a, b) => a + (b.gold ? 5 : 1), 0);
  mgStart({k: 'vines', cu: IV_CU, how: s.teach ? 'Here it goes. Wait for it…' : 'Tap to let go. It’ll grab the next one by itself.', tap: ivTap, tick: ivTick, under: ivUnder, items: ivItems, fx: ivFx, abort: () => { IV.s = null; }});
  if (sfxOn()) FX.eek();
  ivMeter();
}
const ivShells = s => s.wet <= s.C.dry[0] ? 3 : s.wet <= s.C.dry[1] ? 2 : 1;
const ivMeter = () => { const s = IV.s; acMeter('banana', s.n, clamp(s.far / s.v.length, 0, 1), s.wet ? `${s.wet} splash${s.wet > 1 ? 'es' : ''}` : 'Dry!'); };

function ivTap() {
  const s = IV.s;
  if (!s || s.over || s.fly || s.climb) return;
  if (s.hold) { s.hold = false; s.teach--; cuHow(s.teach ? 'It’s got it! And again…' : 'Tap to let go. It’ll grab the next one by itself.'); ivGo(); return; }
  if (s.teach) return;                                                       // (it stops for her, the first two times)
  if (Math.cos(s.ph) <= 0 || Math.sin(s.ph) < -.72) { s.q = .5; return; }     // on its way back: it'll go when it's going the right way
  ivGo();
}
function ivGo() {
  const s = IV.s, o = s.v[s.on], a = ivArc(o, IV_A * Math.sin(s.ph), 90);
  s.fly = true; s.vx = a.vx; s.vy = a.vy; s.left = s.t; s.q = 0; o.ph = 0; o.free = s.t;
  if (sfxOn()) FX.swish({k: .6});
}
function ivGrab(i, r, th) {
  const s = IV.s, o = s.v[i];
  s.fly = false; s.climb = 0; s.on = i; s.r = r; s.ph = Math.asin(clamp(th / IV_A, -1, 1)); s.since = s.t;
  if (i >= s.far) {
    if (i > s.far) { s.streak++; if (s.streak % 5 === 0) igPop(s, oneOf(['Go on!', 'Look at it go!', 'Lovely!']), s.x, s.y - 12); }
    s.far = i;
  }
  if (sfxOn()) { FX.rustle({k: .5}); FX.chime({note: 67 + [0, 2, 4, 7, 9, 12, 14][Math.min(6, s.streak % 7)], k: .4}); }
  for (let n = 0; n < 4; n++) igBit(s, {x: o.x + rr(-6, 6), y: IV_TOP + rr(4, 16), vx: rr(-10, 10), vy: rr(-6, 6), g: 40, life: 1, c: n % 2 ? '#84c458' : '#58ae5c'});
  ivMeter();
}
function ivTick(dt) {
  const s = IV.s;
  if (!s) return;
  for (let left = Math.min(dt, .1); left > 1e-6; left -= 1 / 90) ivStep(Math.min(left, 1 / 90));
}
function ivStep(dt) {
  const s = IV.s;
  if (!s) return;
  s.t += dt;
  igTick(s, dt);
  const o = s.v[s.on];
  if (s.over) { if (s.fly) ivFly(dt); }
  else if (s.climb) {                                                        // out of the water, hand over hand
    s.climb -= dt;
    if (s.climb <= 0) { s.x = o.x; ivGrab(s.on, o.L, 0); s.ph = Math.PI; }
  } else if (!s.fly) {
    if (!s.hold) s.ph += IV_W * dt;
    s.r += (o.L - s.r) * Math.min(1, dt * 7);
    const th = IV_A * Math.sin(s.ph), fwd = Math.cos(s.ph) > 0;
    s.x = o.x + s.r * Math.sin(th); s.y = IV_TOP + s.r * Math.cos(th);
    if (s.teach && !s.hold && fwd && th > .45 && th < .7) { s.hold = true; cuHow(s.teach === 2 ? 'Now! Tap anywhere.' : 'Now!'); }
    if (s.q > 0) { s.q -= dt; if (fwd && th > .3) ivGo(); }
    if (o.old && s.t - s.since > 3.4 && !s.hold) { o.gone = s.t; s.fly = true; s.vx = 20; s.vy = 0; s.left = s.t; igPop(s, 'Snap!', s.x, s.y - 6); if (sfxOn()) FX.knock({k: .6}); setTimeoutGame(() => { o.gone = 0; }, 2.2); }
    else if (o.old && s.t - s.since > 2 && Math.random() < dt * 14) igBit(s, {x: o.x + rr(-3, 3), y: IV_TOP + 4, vx: rr(-8, 8), g: 70, c: '#b98a5a'});
  } else ivFly(dt);
  const want = s.over ? s.end - 58 : s.fly ? s.x - 46 : o.x - 46 + 8;
  s.cam += (want - s.cam) * Math.min(1, dt * (s.fly ? 4.5 : 3));
}
function ivFly(dt) {
  const s = IV.s;
  if (s.over && s.y >= IV_END - 28) return;
  s.vy += IV_GR * dt; s.x += s.vx * dt; s.y += s.vy * dt;
  for (const b of s.ban) if (!b.got && Math.hypot(b.x - s.x - 2, b.y - s.y - 13) < (b.gold ? 14 : 15)) {
    b.got = s.t; s.n += b.gold ? 5 : 1;
    if (b.gold) { igPop(s, '+5!', b.x, b.y - 6, '#ffe27a'); for (let i = 0; i < 10; i++) igBit(s, {x: b.x, y: b.y - 6, vx: rr(-40, 40), vy: rr(-50, 20), c: i % 2 ? '#ffe27a' : '#fff8dc'}); }
    if (sfxOn()) { FX.pop({k: b.gold ? 1 : .7}); if (b.gold) FX.chime({note: 88, k: .5}); }
    ivMeter();
  }
  for (const p of s.pads) if (s.vy > 0 && Math.abs(s.x - p.x) < 25 && s.y + 28 > p.y && s.y + 28 < p.y + 14) {
    s.vy = -142; s.vx = clamp(s.vx, 92, 118); s.y = p.y - 28; p.dip = s.t; s.left = s.t - 1;
    if (sfxOn()) FX.bounce({k: .8});
    igPop(s, 'Boing!', p.x, p.y - 26);
  }
  // the next vine, or any it can get a hand to but the one it's just let go of
  if (!s.over) for (let i = Math.max(0, s.on - 1); i <= Math.min(s.v.length - 1, s.on + 2); i++) {
    const o = s.v[i];
    if (o.gone || i === s.on && s.t - s.left < .55) continue;
    const r = ivHand(o, s.x, s.y, ivRope(o, s.t));
    if (r) { ivGrab(i, r, Math.atan2(s.x - o.x, s.y - IV_TOP)); return; }
  }
  if (s.x > s.end - 12 && s.y + 28 >= IV_END && s.y + 28 < IV_END + 22 && s.vy > 0) { ivHome(); return; }
  if (s.y > IV_SEA - 12) ivWet();
}
function ivWet() {
  const s = IV.s;
  s.wet++; s.streak = 0; s.fly = false; s.climb = 1.15; s.splashAt = [s.x, s.t]; s.vx = s.vy = 0;
  if (s.v[s.on].gone) s.v[s.on].gone = 0;
  igSplash(s, s.x + 2, IV_SEA, 22, 1.1);
  igPop(s, oneOf(['Splosh!', 'Splash!', 'Bloop!']), s.x, IV_SEA - 22, '#e8fbff');
  if (sfxOn()) FX.splash({k: .8});
  mgMiss();
  if (s.wet === 2) cuHow('Let go when it’s swinging forward, and on its way up.');
  ivMeter();
}
function ivHome() {                                                          // across!
  const s = IV.s;
  s.over = s.t; s.fly = false; s.y = IV_END - 28; s.x = clamp(s.x, s.end - 6, s.end - 1);
  const sh = ivShells(s);
  s.out = isleKeep('monkey', s.tier, {n: s.n, sh, bag: {banana: 3}, line: s.wet ? `${cap(NUM[s.wet] || String(s.wet))} splash${s.wet > 1 ? 'es' : ''} on the way.` : 'And it never got its feet wet.'});
  cuHow(s.out.fresh ? 'It’s over! And the whole family saw.' : s.wet ? 'Over it goes!' : 'Over, and bone dry!');
  if (sfxOn()) { FX.eek(); setTimeoutGame(() => FX.jingle('home'), .35); }
  setTimeoutGame(() => { if (IV.s === s) igConfetti(s, s.cam, -10); }, .4);
  setTimeoutGame(() => { if (IV.s !== s) return; IV.s = null; isleShow(s.out); }, 3.2);
}

// ------------------------------------------------------------------ drawing it
function ivUnder() {
  const s = IV.s;
  if (!s) return;
  const L = -60, W = 270;
  ctx.fillStyle = '#cdf0ea'; ctx.fillRect(L, -160, W, 130);
  igTile('iv_far', s.cam * .22, -52);
  ctx.fillStyle = '#63b494'; ctx.fillRect(L, 112, W, 20);
  igTile('iv_ferns', s.cam * .55, 104);
  // the river, a long way down
  ctx.fillStyle = '#3fa3bd'; ctx.fillRect(L, 124, W, 200); ctx.fillStyle = '#58bfd2'; ctx.fillRect(L, 127, W, 24); ctx.fillStyle = '#4bb1c8'; ctx.fillRect(L, 151, W, 26); ctx.fillStyle = '#d8f6f4'; ctx.fillRect(L, 125, W, 1);
  for (let r = 0; r < 9; r++) {
    const par = .62 + r * .07, y = 131 + r * 9 + r * r * .5, w = 5 + r * 1.4, gap = 34 + r * 5, off = s.cam * par + s.t * (6 + r);
    ctx.fillStyle = r % 3 === 1 ? '#a4e4ea' : '#7fd3df';
    for (let i = Math.floor((off + L) / gap); i * gap - off < 200; i++) { const h = (i * 7919 % 97 + 97) % 97; ctx.fillRect(q(i * gap - off + h % 13), q(y + h % 5), q(w * (.6 + h % 5 / 8)), 1); }
  }
}
function ivVine(o, th, r, s, held) {                                          // from where it's tied, r long, at th
  const X = o.x - s.cam;
  if (X < -70 || X > 200) return;
  const old = o.old, A = old ? '#c39a66' : '#7cc458', B = old ? '#8a6242' : '#3c8a58', n = Math.round(r), wob = held && old && s.t - s.since > 2 ? Math.sin(s.t * 40) : 0;
  const sn = Math.sin(th), cs = Math.cos(th), bend = held ? 0 : 1;
  for (let i = -4; i < n; i++) {
    const x = q(X + sn * i + bend * Math.sin(i / 11 + o.x) * 1.2 + (i > 8 ? wob : 0)), y = q(IV_TOP + cs * i);
    ctx.fillStyle = A; ctx.fillRect(x, y, 1, 1); ctx.fillStyle = B; ctx.fillRect(x + 1, y, 1, 1);
    if (i > 6 && (i + q(o.x)) % 9 === 0) { const d = (i / 9 + q(o.x)) & 1 ? 1 : -1; ctx.fillStyle = old ? '#b98f5c' : '#a8dc6c'; ctx.fillRect(x + (d > 0 ? 2 : -3), y - 1, 3, 1); ctx.fillStyle = old ? '#94703f' : '#58ae5c'; ctx.fillRect(x + (d > 0 ? 2 : -2), y, 2, 1); }
  }
  igSprite('iv_knot', X, IV_TOP + 6);
}
function ivItems(items, t) {
  const s = IV.s;
  if (!s) return;
  const seen = (x, m = 40) => x - s.cam > -m - 6 && x - s.cam < 138 + m, X = x => x - s.cam;
  const tree = (x, flip) => {
    const [sx, sy, w] = IGR.j.iv_tree, top = IV_END - 145, h = 236;
    ctx.save(); ctx.translate(q(X(x)), 0); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(IGR.img, sx, sy, w, h, -38, top, w, h); ctx.restore();
    ctx.fillStyle = '#d8f6f4'; for (let i = -14; i < 15; i += 4) ctx.fillRect(q(X(x) + (flip ? 10 : -10) + i * 1.5 + Math.sin(s.t * 3 + i)), top + h - 3 + (i & 1), 4, 2);
  };
  for (let i = Math.floor((s.cam * .8 - 60) / 171); i * 171 - s.cam * .8 < 190; i++) { const h = (i * 7919 % 97 + 97) % 97, x = i * 171 - s.cam * .8 + h; items.push([10, () => { igSprite('ir_rock' + h % 2, x, 156 + h % 9); ctx.fillStyle = '#d8f6f4'; for (const d of [-13, -4, 5]) ctx.fillRect(q(x + d + Math.sin(s.t * 2 + d)), 156 + h % 9, 7, 1); }]); }
  if (seen(-22, 60)) items.push([20, () => tree(-22, false)]);
  if (seen(s.end + 26, 60)) items.push([20, () => tree(s.end + 26, true)]);
  for (const p of s.pads) if (seen(p.x)) items.push([28, () => { const k = p.dip ? s.t - p.dip : 9, d = k < .13 || k > .3 && k < .42 ? 1 : 0; igSprite('iv_pad' + d, X(p.x), p.y + 28); ctx.fillStyle = '#48a868'; for (let y = p.y + 28; y < IV_SEA + 8; y++) ctx.fillRect(q(X(p.x) + Math.sin(y / 9) * 2) - 1, y, 3, 1); }]);
  items.push([30, () => {
    s.v.forEach((o, i) => {
      if (!seen(o.x, 70)) return;
      if (o.gone) { ivVine(o, 0, 14, s); return; }
      const held = !s.fly && !s.climb && !s.over && i === s.on, k = o.free ? s.t - o.free : 9;
      if (held) { const th = IV_A * Math.sin(s.ph); ivVine(o, th, s.r + 9, s, true); }
      else ivVine(o, ivRope(o, s.t) + (k < 3 ? Math.sin(k * IV_W + 1.2) * .5 * (1 - k / 3) : 0), o.L + 5, s);
    });
  }]);
  for (const b of s.ban) if (!b.got && seen(b.x, 10)) items.push([40, () => { const y = b.y + Math.sin(s.t * 3 + b.x) * 1.5; if (b.gold) cuGlow(X(b.x), y - 5, 15, .5, '255,232,130'); igSprite(b.gold ? 'iv_gold' : 'iv_ban', X(b.x), y + 4); }]);
  // the family, on the far side
  if (seen(s.end + 10, 50)) items.push([34, () => [['iv_kid', 17, 1.7], ['iv_mate', 0, 0]].forEach(([n, dx, ph]) => {
    const joy = s.over || s.far > s.v.length - 4, up = joy ? Math.abs(Math.sin(s.t * 7 + ph)) * 5 : 0, x = X(s.end + 23 + dx);
    footShadow(x, IV_END + 2, 8, 1.6, 0, .24); igSprite(`${n}_${joy ? 'joy' : (s.t + ph) % 3.3 < .14 ? 'closed' : 'open'}`, x, IV_END + 2 - up);
  })]);
  items.push([50, () => {
    const x = X(s.x);
    if (s.climb) {                                                            // a head in the water, and then hand over hand up the vine
      const k = 1.15 - s.climb, o = s.v[s.on];
      if (k < .5) { ctx.fillStyle = '#d8f6f4'; const r = 6 + k * 22; ctx.fillRect(q(X(s.splashAt[0]) - r), IV_SEA + 1, 5, 1); ctx.fillRect(q(X(s.splashAt[0]) + r - 4), IV_SEA + 1, 5, 1); return; }
      const u = clamp((k - .5) / .65, 0, 1), y = IV_SEA - 26 + (IV_TOP + o.L - IV_SEA + 26) * u;
      ctx.fillStyle = '#7cc458'; ctx.fillRect(q(X(o.x)), IV_TOP + o.L, 1, q(y - IV_TOP - o.L) + 6); ctx.fillStyle = '#3c8a58'; ctx.fillRect(q(X(o.x)) + 1, IV_TOP + o.L, 1, q(y - IV_TOP - o.L) + 6);
      wearer('monkey', () => feetFlip('il_monkey_hang_' + (Math.floor(k * 9) % 2 ? 0 : 2), X(o.x) + 9, y + 33, false)); return;
    }
    if (s.over) { const up = Math.abs(Math.sin(s.t * 7.6)) * 6; footShadow(x, IV_END + 3, 8, 1.6, 0, .26); wearer('monkey', () => feetFlip('il_monkey_joy', x, IV_END + 3 - up, false)); return; }
    if (s.fly) { wearer('monkey', () => feetFlip(s.vy > 40 && s.y > 70 ? 'il_monkey_leap' : 'il_monkey_leap_joy', x + 3, s.y + 28, false)); return; }
    const th = IV_A * Math.sin(s.ph);
    wearer('monkey', () => feetFlip('il_monkey_hang_' + (s.streak > 2 && Math.abs(th) < .3 ? 'joy' : th < -.3 ? 0 : th > .3 ? 2 : 1), x + 9, s.y + 33, false));
  }]);
  // overhead, and right up close
  items.push([90, () => { ctx.fillStyle = '#2f7d58'; ctx.fillRect(-60, -170, 270, 124); igTile('iv_over', s.cam, -50); igTile('iv_over', s.cam * 1.25 + 60, -78); igTile('iv_ferns', s.cam * 1.35, 206); ctx.fillStyle = '#4f9a5e'; ctx.fillRect(-60, 229, 270, 60); }]);
}
function ivFx() {
  const s = IV.s;
  if (!s) return;
  // where it'd go if she tapped now: only on the first course, and only for the first few
  if (!s.fly && !s.climb && !s.over && s.tier === 0 && s.on < 7 && Math.cos(s.ph) > 0 && Math.sin(s.ph) > -.15) {
    const o = s.v[s.on], n = s.v[s.on + 1], a = ivArc(o, IV_A * Math.sin(s.ph), 90);
    const good = n && ivLands(o, n, IV_A * Math.sin(s.ph), k => ivRope(n, s.t + k)), pts = [];
    for (let k = .05; k < (good || .75); k += .05) pts.push([a.x + a.vx * k, a.y + a.vy * k + IV_GR / 2 * k * k]);
    ctx.fillStyle = good ? '#fff6c0' : '#ffffff'; ctx.globalAlpha = good ? .95 : .45;
    for (const [x, y] of pts) ctx.fillRect(q(x - s.cam) + 2, q(y) + 10, good ? 2 : 1, good ? 2 : 1);
    ctx.globalAlpha = 1;
  }
  igFx(s, s.cam);
}
ISLE_G.monkey = {id: 'vines', t: 'The Vines', unit: 'bananas', go: ivStart,
  tiers: ['The Little Gorge', 'The Middle Gorge', 'The Long Way Over'],
  how: ['Twenty-six vines. Tap to let go, and it’ll grab the next one by itself.', 'Thirty-six vines, some springy leaves, and golden bananas up where it’s silly to go.', 'Forty-four vines. Don’t hang about on the brown ones.']};
