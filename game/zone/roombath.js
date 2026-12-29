'use strict';
// Bath time. Somebody's muddy every day: a couple of them, sat in the bathroom looking as if they
// don't know how it got there. In they go.
//
//   Scrub     the sponge goes where her finger does, and leaves bubbles where the mud was
//   Pull      twigs and weed come off with a tap
//   Rinse     hold the shower over the bubbles
//   Towel     rub them dry, and they go fluffy
//
// They don't sit still for it. Now and then one makes a break for it over the side: tap the duck,
// or them, and they stay. If they do get out, they're back in a moment, a bit muddier. Nobody
// loses anything by it. The muddy ones pay, everybody pays the first time, and anyone can have
// another whenever she likes. Bottles for the water are Pearl's, and once she's got one it's hers.
//
// save.rooms.bath: {day, done: [today's muddy ones, washed], all: {animal: baths}, n, own: {bottle: 1}, salt}
// Loaded after rooms.js; shares the page's globals.

const BT_CU = {w: 62, h: 94, place: 'Bath time', panel: 100, trim: 1};
const BT_WATER = 57, BT_TUB = 44;                                            // where the water comes up to, and the top of the bath
const BT_PAY = 45, BT_FIRST = 15;
const MUCK = {
  mud: {c: ['#7a5238', '#5c3b2a', '#96694a'], burrs: [2, 2], n: 8, tough: 1, say: n => `${n} has been in the pond. All the way in.`},
  hedge: {c: ['#8a6a48', '#6a4e38', '#a68560'], burrs: [0, 1, 0, 1], n: 5, tough: 1, say: n => `${n} went through a hedge. Twice.`},
  soot: {c: ['#4d4753', '#37323f', '#655e6e'], burrs: [], n: 10, tough: 1.15, say: n => `${n} has been up the chimney.`},
  jam: {c: ['#d2456a', '#a82e4e', '#ee7a94'], burrs: [], n: 7, tough: 1.5, say: n => `${n} found the jam.`},
  honey: {c: ['#e8a83a', '#c58126', '#ffd068'], burrs: [0], n: 7, tough: 1.5, say: n => `${n} has been to see the bees.`},
  paint: {c: ['#5aa6e6', '#3f7fc4', '#9fd0f6'], more: [['#e86a6a', '#b84854', '#f7a29a'], ['#f2c84a', '#cc9a30', '#ffe792'], ['#6cc07a', '#479660', '#a8e0a8']], burrs: [], n: 9, tough: 1.2, say: n => `${n} has been helping Basil paint.`},
};
const SALT = {
  plain: {t: 'Just water', c: 0, w: ['#9bdce0', '#6fc0cc', '#d8f6f6']}, rose: {t: 'Rose', c: 80, w: ['#f8b4cc', '#e88fb0', '#ffe2ec']}, mint: {t: 'Mint', c: 80, w: ['#b0e6a8', '#86cc8a', '#e2f8da']},
  honey: {t: 'Honey', c: 120, w: ['#ffdf86', '#f0bd54', '#fff4c8']}, lavender: {t: 'Lavender', c: 120, w: ['#ccb6f0', '#a98fdc', '#ece0ff']}, starry: {t: 'Starry night', c: 300, w: ['#4c56a4', '#373f86', '#ffe88a']},
};
const BT = {s: null, muck: new Map(), ovals: {}};
const bathS = () => {
  const r = roomS(), b = r.bath || (r.bath = {});
  b.all = b.all || {}; b.own = b.own || {}; b.n = b.n || 0; b.done = b.done || [];
  if (b.day !== dayKey()) { b.day = dayKey(); b.done = []; }
  return b;
};
const bathFolk = () => dressFolk().filter(id => id !== 'axolotl' && id !== 'stag');        // (one's never out of the water, and one won't fit)
const bathed = () => { const b = save && save.rooms && save.rooms.bath; return b && b.all ? Object.keys(b.all).length : 0; };
// today's, and what they've been in
function muddyToday() {
  const r = famRng(hashStr('muddy:' + dayKey())), ids = bathFolk().slice().sort(), out = [], kinds = Object.keys(MUCK), n = ids.length > 14 ? 3 : 2;
  while (out.length < Math.min(n, ids.length)) out.push([ids.splice(Math.floor(r() * ids.length), 1)[0], kinds.splice(Math.floor(r() * kinds.length), 1)[0]]);
  return out;
}
const muddyNow = () => { const done = bathS().done; return muddyToday().filter(([id]) => !done.includes(id)); };
const muckOf = id => { const m = muddyNow().find(m => m[0] === id); return m && m[1]; };

// ------------------------------------------------------------------ the mud: how thick it is, everywhere on them
function muckMake(id, kind, n, seed) {                                       // {a: how thick, 64 x 64, k: which colours, sum, left}
  const M = MUCK[kind], r = famRng(hashStr(seed || id + kind)), px = roomPix(id).getContext('2d', {willReadFrequently: true}).getImageData(0, 0, 64, 64).data;
  let top = 64;
  for (let i = 3; i < px.length && top === 64; i += 4) if (px[i] > 128) top = Math.floor(i / 256);
  const low = Math.max(top + 13, HY_ - 7), on = [];
  for (let y = top; y <= low; y++) for (let x = 0; x < 64; x++) if (px[(y * 64 + x) * 4 + 3] > 128) on.push([x, y]);
  const a = new Float32Array(4096), k = new Uint8Array(4096), spots = [];
  for (let i = 0, thick = 0; i < n && on.length && thick < on.length * .5; i++) {        // (never so much that you can't tell who it is)
    let best = null, bd = -1;
    for (let t = 0; t < 7; t++) { const p = on[Math.floor(r() * on.length)], d = Math.min(99, ...spots.map(s => Math.hypot(s[0] - p[0], s[1] - p[1]))); if (d > bd) { bd = d; best = p; } }
    spots.push(best);
    const R = 2 + r() * 1.9, ph = r() * 6, c = M.more && i % (M.more.length + 1);
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      const X = best[0] + x, Y = best[1] + y, w = R + Math.sin(Math.atan2(y, x) * 3 + ph) * .8;
      if (X < 0 || Y < 0 || X > 63 || Y > low || Math.hypot(x, y) > w || px[(Y * 64 + X) * 4 + 3] < 128) continue;
      if (!a[Y * 64 + X]) thick++;
      a[Y * 64 + X] = 1; k[Y * 64 + X] = c || 0;
    }
  }
  const skin = new Uint8Array(4096);
  for (const [x, y] of on) skin[y * 64 + x] = 1;
  const S = {id, kind, a, k, low, top, on, skin, sum: 0, left: 0, cv: null, stale: true};
  for (const v of a) S.sum += v;
  S.left = S.sum;
  return S;
}
function muckPaint(S) {                                                      // as a picture, to lay over them
  if (S.cv && !S.stale) return S.cv;
  const c = S.cv || (S.cv = document.createElement('canvas')), M = MUCK[S.kind];
  c.width = c.height = 64;
  const g = c.getContext('2d');
  for (let i = 0; i < 4096; i++) {
    const v = S.a[i];
    if (v < .12) continue;
    const C = S.k[i] ? M.more[S.k[i] - 1] : M.c, x = i % 64, y = i >> 6, h = (x * 7 + y * 13) % 11;
    if (v < .55 && (x + y) % 2) continue;                                    // (nearly gone: you can see through it)
    const edge = !(S.a[i + 64] > .12) || !(S.a[i + 1] > .12);
    g.fillStyle = edge ? C[1] : h < 2 ? C[2] : C[0]; g.fillRect(x, y, 1, 1);
  }
  S.stale = false;
  return c;
}
const BT_MIX = document.createElement('canvas'); BT_MIX.width = BT_MIX.height = 64;
function muckOver(id, look, i, S) {                                          // them, with it on
  const g = BT_MIX.getContext('2d');
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 64, 64); g.drawImage(roomPix(id, look, i), 0, 0);
  if (S) { g.globalCompositeOperation = 'source-atop'; g.drawImage(muckPaint(S), 0, 0); g.globalCompositeOperation = 'source-over'; }
  return BT_MIX;
}
const muckKept = (id, kind) => { const key = dayKey() + id + kind; let m = BT.muck.get(key); if (!m) { if (BT.muck.size > 12) BT.muck.clear(); BT.muck.set(key, m = muckMake(id, kind, MUCK[kind].n, key)); } return m; };

// ------------------------------------------------------------------ in the bathroom: the muddy ones come first, and wait
HSE.who.bath = () => muddyNow().map(m => m[0]);
HSE.pal.bath = p => { const k = muckOf(p.id); if (!k) return false; const n = nearestFree(p.x + (witch.x < p.x ? -16 : 16), p.y + 4), go = () => { faceToward(witch, p.x - witch.x, p.y - witch.y); openBath(p.id); }; if (!n || Math.hypot(witch.x - p.x, witch.y - p.y) < 34 || !walkTo(n[0], n[1], go)) go(); return true; };
HSE.pal.draw = (p, t) => {
  const k = G.zone === 'bath' && muckOf(p.id);
  if (!k) return false;
  const T = t + p.ph, m = muckKept(p.id, k), hop = Math.sin(T * 1.7) > .96 ? 1 : 0;
  footShadow(p.x, p.y, 9, 2, 0, .26);
  ctx.drawImage(muckOver(p.id, PETS[p.id] ? 'open' : T % 3.4 < .14 ? 'closed' : 'open', PETS[p.id] ? Math.floor(T * 2) % 4 : 0, m), q(p.x) - HX_, q(p.y) - HY_ - hop);
  if (T % 5 < 1.1) { const d = T % 5; ctx.fillStyle = MUCK[k].c[0]; ctx.fillRect(q(p.x + 6), q(p.y - 6 + d * 6), 1, 2); }                   // drip
  return true;
};
HSE.use.tub = () => openBath();
HSE.use.duck = () => { lfFx('squeak'); HSE.quack = G.t; bubble(oneOf(['Squeak.', 'It’s on duty.', 'It’s seen things, this duck.']), 128, 214, 2.4); };
HSE.idea.bath = () => { const m = muddyNow()[0]; return m && {text: `${cap(ringName(m[0]))} needs a bath`, at: [62, 128], plain: `${MUCK[m[1]].say(cap(ringName(m[0])))} The bath’s in the farmhouse.`}; };

function bathFace(id, S, look = 'open') {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 42; c.height = 38;
  g.fillStyle = '#dff5f4'; g.fillRect(0, 0, 42, 38); g.fillStyle = '#c4e8e8'; for (let y = 0; y < 38; y += 8) for (let x = (y / 8 % 2) * 8; x < 42; x += 16) g.fillRect(x, y, 8, 8);
  g.fillStyle = 'rgba(40,60,80,.18)'; g.fillRect(12, 33, 18, 2);
  g.drawImage(muckOver(id, look, 0, S), 21 - HX_, 34 - HY_);
  return c;
}
function openBath(first, salt) {
  if (!roomArt() || !HSE.j) { artWait('rooms', () => openBath(first), () => inRoom()); return; }
  const b = bathS(), muddy = muddyNow(), rest = bathFolk().filter(id => !muddy.some(m => m[0] === id));
  if (salt) b.salt = salt;
  const w = b.salt && (b.own[b.salt] || b.salt === 'plain') ? b.salt : 'plain', card = (id, m) => `<button type="button" data-who="${id}" aria-label="${dressCalled(id)}"><span></span><b>${dressCalled(id)}</b><em>${m ? img('coin', .4) + BT_PAY : b.all[id] ? '' : img('coin', .4) + BT_FIRST}</em></button>`;
  openSheet('bath', 'Bath time', 'room_bath', (muddy.length ? `<p class="lede">${MUCK[(muddy.find(m => m[0] === first) || muddy[0])[1]].say(cap(ringName((muddy.find(m => m[0] === first) || muddy[0])[0])))}</p><div class="sr-grid">${muddy.map(m => card(m[0], m)).join('')}</div>` : '<p class="lede">Nobody’s muddy just now. Give it till tomorrow.</p>') +
    `<h4 class="bt-h">In the water</h4><div class="bt-salts">${Object.entries(SALT).map(([k, v]) => `<button type="button" data-salt="${k}" class="${k === w ? 'on' : ''}" aria-label="${v.t}">${fitImg('salt_' + k, 26, 34)}<b>${v.t}</b>${v.c && !b.own[k] ? `<em>${img('coin', .35)}${v.c}</em>` : ''}</button>`).join('')}</div>` +
    `<h4 class="bt-h">Or anybody who fancies one</h4><div class="sr-grid">${rest.map(id => card(id)).join('')}</div><p class="uses">${bathed() ? `${cap(NUM[bathed()] || String(bathed()))} of ${bathFolk().length} have had one so far.` : 'Everybody’s first bath pays, too.'}</p>`);
  const body = $('#sheet-body');
  body.querySelectorAll('[data-who]').forEach(el => {
    const id = el.dataset.who, m = muddy.find(m => m[0] === id);
    el.querySelector('span').appendChild(bathFace(id, m && muckKept(id, m[1])));
    el.addEventListener('click', () => { closeSheet(); startBath(id); });
  });
  body.querySelectorAll('[data-salt]').forEach(el => el.addEventListener('click', () => saltTap(el.dataset.salt, first)));
}
function saltTap(k, first) {
  const b = bathS(), c = SALT[k].c, top = $('#sheet-body').scrollTop;
  if (c && !b.own[k]) {
    if ((save.coins || 0) < c) { lfFx('boop', {k: .4}); toast(SALT[k].t, `${(c - (save.coins || 0)).toLocaleString('en-GB')} more coins, and it’s yours to keep.`, 'salt_' + k); return; }
    together(() => { coins(-c); b.own[k] = 1; b.salt = k; }); lfFx('coins');
  } else { b.salt = k; persist(); lfFx('plip'); }
  openBath(first, k); $('#sheet-body').scrollTop = top;
}
document.head.insertAdjacentHTML('beforeend', `<style>
.bt-h { margin: 12px 0 6px; font: 700 15px Nunito, sans-serif; color: var(--ink); }
.bt-salts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .bt-salts button { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; min-height: 74px; padding: 7px 4px; border: 2px solid var(--hair); border-radius: 13px; background: var(--well); color: var(--ink); cursor: pointer; }
.bt-salts button.on { background: var(--blush); border-color: var(--line); } .bt-salts img { image-rendering: pixelated; } .bt-salts b { font: 600 13px/16px Nunito, sans-serif; } .bt-salts em, .sr-grid em:has(.pic) { font: 600 13px/18px Nunito, sans-serif; font-style: normal; display: inline-flex; align-items: center; gap: 3px; }
</style>`);

// ------------------------------------------------------------------ in they go
function startBath(id) {
  if (MG) return;
  if (!roomArt() || !HSE.j) { artWait('rooms', () => startBath(id), () => inRoom()); return; }
  if (!PETS[id] && !Z.sprites[dressPic(id)]) return;
  const b = bathS(), today = muckOf(id), kind = today || oneOf(['mud', 'soot', 'jam', 'honey', 'paint']), M = MUCK[kind], S = today ? muckMake(id, kind, M.n, dayKey() + id + kind) : muckMake(id, kind, Math.ceil(M.n * .7), String(Math.random()));
  const s = BT.s = {id, today: !!today, kind, M, S, salt: SALT[b.salt] && (b.own[b.salt] || b.salt === 'plain') ? b.salt : 'plain', step: 'in', t: 0, st: 0, lift: Math.max(0, 18 - (HY_ - S.top - 6)), x: 0, y: 0, foam: [], bubs: [], bits: [], burrs: [], at: null, tool: [31, 86], held: false, fx: 0,
    pops: 0, climb: null, next: 8 + Math.random() * 3, outs: 0, out: null, wet: 1, dry: 0, joy: 0, shake: 0, wear: wearing(id), name: ringName(id), quack: -9, teach: !b.n};
  for (const k of today ? M.burrs : M.burrs.slice(0, 1)) burrOn(s, k);
  s.burrN = s.burrs.length;
  mgStart({k: 'bath', cu: BT_CU, how: `In goes ${s.name}!`, tap: bathTap, drag: bathDrag, drop: () => { s.held = false; }, tick: bathTick, under: bathUnder, items: () => {}, fx: bathFx, abort: () => { BT.s = null; }});
  lfFx('splosh'); bathMeter();
}
function burrOn(s, k) { const p = oneOf(s.S.on.filter(p => p[1] > s.S.top + 2 && !s.burrs.some(b => Math.hypot(b.x - p[0], b.y - p[1]) < 7))) || s.S.on[0]; if (p) s.burrs.push({k, x: p[0], y: p[1]}); }
const BT_STEPS = {in: 1, scrub: 1, rinse: 2, dry: 3, done: 3}, BT_ICON = {in: 'bt_sponge', scrub: 'bt_sponge', rinse: 'bt_shower', dry: 'bt_towel', done: 'bt_towel'};
function bathFrac(s) { return s.step === 'rinse' ? 1 - s.foam.length / Math.max(1, s.foamN) : s.step === 'dry' ? s.dry : s.step === 'done' ? 1 : s.step === 'in' ? 0 : 1 - (s.S.left / s.S.sum * .9 + (s.burrN ? s.burrs.length / s.burrN : 0) * .1); }
const bathMeter = () => { const s = BT.s; roomMeter(BT_ICON[s.step], `${BT_STEPS[s.step]}/3`, bathFrac(s), s.pops ? `${s.pops} popped` : ''); };
const bathPic = (s, x, y) => [x - 31 - s.x + HX_, y - (64 - s.lift) - s.y + HY_];      // where that is on them
function bathStep(s, to) {
  s.step = to; s.st = s.t; s.climb = null; s.held = false;
  if (to === 'scrub') cuHow('Scrub! Rub the sponge over the mess.');
  if (to === 'rinse') { for (let i = 0; i < 160 && s.foam.length < 16; i++) { const p = oneOf(s.S.on); bathFoam(s, p[0], p[1]); } s.foamN = s.foam.length; cuHow('Now hold the shower over the bubbles.'); lfFx('sparkle'); s.next = s.t + 5; }
  if (to === 'dry') { s.foam = []; cuHow('And the towel. Rub them dry!'.replace('them', PETS[s.id] ? (s.id === 'cat' ? 'him' : 'her') : 'them')); lfFx('sparkle'); s.next = 1e9; }
  if (to === 'done') bathWon(s);
  bathMeter();
}
function bathTap(x, y) {
  const s = BT.s;
  if (!s || s.step === 'in' || s.step === 'done') return;
  s.held = true; s.at = [x, y]; s.last = null;
  const b = s.bubs.find(b => !b.pop && Math.hypot(b.x - x, b.y - y) < b.r + 4.5);
  if (b) { b.pop = s.t; s.pops++; lfFx('pop', {k: .5}); s.held = false; bathMeter(); return; }
  if (s.out) return;
  if (Math.hypot(x - 9, y - 52) < 10 && !(s.step === 'dry')) { s.quack = s.t; lfFx('squeak'); s.held = false; if (s.climb) bathStay(s); return; }
  const [px, py] = bathPic(s, x, y);
  if (s.climb && Math.hypot(px - HX_, py - HY_ + 10) < 17) { bathStay(s); return; }
  const w = s.burrs.find(b => Math.hypot(b.x - px, b.y - py) < 6.5);
  if (w) {
    s.burrs.splice(s.burrs.indexOf(w), 1); s.held = false;
    s.bits.push({pic: 'bt_burr' + w.k, x, y, vx: Math.random() * 40 - 20, vy: -60, g: 150, t: s.t, life: 1.1}); s.joy = s.t + .5;
    lfFx('snip', {k: .5}); bathMeter();
  }
}
function bathStay(s) { s.climb = null; s.next = s.t + 7 + Math.random() * 5; s.joy = s.t + .8; heartsAt(31 + s.x, 34, 1); cuHint(oneOf(['Back in. Sorry.', 'All right, all right.', 'It was worth a try.']), 1.8); }
function bathDrag(x, y) {
  const s = BT.s;
  if (!s || !s.held || s.out || s.climb) { if (s) { s.at = [x, y]; s.last = null; } return; }
  const was = s.last || s.at || [x, y], far = Math.hypot(x - was[0], y - was[1]);
  s.at = [x, y]; s.last = [x, y];
  if (s.step === 'scrub') for (let d = 0; d <= far; d += 1.4) bathScrub(s, was[0] + (x - was[0]) * d / Math.max(1, far), was[1] + (y - was[1]) * d / Math.max(1, far) - 3);
  if (s.step === 'dry') {
    const [px, py] = bathPic(s, x, y - 3);
    if (Math.hypot(px - HX_, (py - HY_ + 12) * .8) < 19) {
      s.dry += far / 560; s.rub = s.t; s.lean = clamp((x - was[0]) * .8, -4, 4);
      if (s.t > s.fx) { s.fx = s.t + .17; lfFx('rustle', {k: .35}); for (let i = 0; i < 2; i++) bathDrop(s, 31 + s.x + Math.random() * 20 - 10, 50); }
      if (s.dry >= 1) bathStep(s, 'done'); else bathMeter();
    }
  }
}
function bathFoam(s, x, y) {                                                 // bubbles on them where it's clean, so she can see where it isn't, and never over a face
  const S = s.S, X = Math.round(x), Y = Math.round(y);
  if (S.a[Y * 64 + X] > 0 || !S.skin[Y * 64 + X] || Math.hypot(x - HX_, (y - S.top - 11) * 1.1) < 5.2 || s.foam.some(f => Math.hypot(f.x - x, f.y - y) < 3)) return;
  s.foam.push({x, y, r: 1.5 + Math.random() * 1.3, t: s.t});
}
function bathScrub(s, x, y) {
  const [px, py] = bathPic(s, x, y), S = s.S, R = 4.2;
  let hit = 0;
  for (let Y = Math.max(0, Math.floor(py - R)); Y <= Math.min(63, py + R); Y++) for (let X = Math.max(0, Math.floor(px - R)); X <= Math.min(63, px + R); X++) {
    const i = Y * 64 + X, v = S.a[i];
    if (v <= 0 || Math.hypot(X - px, Y - py) > R) continue;
    const w = Math.max(0, v - .05 / s.M.tough); hit += v - w; S.a[i] = w < .12 ? 0 : w;
  }
  if (hit) { S.stale = true; S.left = S.a.reduce((a, v) => a + v, 0); }
  const near = Math.abs(px - HX_) < 17 && py > S.top - 2 && py < S.low + 4;
  if (near && s.foam.length < 20 && Math.random() < .6) bathFoam(s, px + Math.random() * 6 - 3, py + Math.random() * 6 - 3);
  if (near && s.t > s.fx) {
    s.fx = s.t + .13 + Math.random() * .07; lfFx('plip', {k: .3});
    if (Math.random() < .42 && s.bubs.length < 9) s.bubs.push({x: x + Math.random() * 10 - 5, y: y - 4, r: 2.8 + Math.random() * 2, ph: Math.random() * 6, t: s.t});
  }
  if (S.left < S.sum * .03) {
    S.a.fill(0); S.left = 0; S.stale = true;
    if (!s.burrs.length) bathStep(s, 'rinse'); else if (!s.told) { s.told = 1; cuHow(`Tap ${s.burrs.length > 1 ? 'the last bits' : 'that last bit'} to pull ${s.burrs.length > 1 ? 'them' : 'it'} out.`); }
  } else if (hit && Math.random() < .1) bathMeter();
}
const bathDrop = (s, x, y) => s.bits.push({x, y, vx: Math.random() * 44 - 22, vy: -20 - Math.random() * 34, g: 130, t: s.t, life: .7, c: oneOf(['#dff4ff', '#a9dcf2', '#ffffff'])});
function bathTick(dt) {
  const s = BT.s;
  if (!s) return;
  s.t += dt;
  if (s.step === 'in') { s.y = s.t < .5 ? -46 * (1 - s.t / .5) : 0; if (s.t > .5 && !s.sp) { s.sp = 1; for (let i = 0; i < 16; i++) bathDrop(s, 31 + Math.random() * 40 - 20, 56); } if (s.t > 1.3) bathStep(s, 'scrub'); }
  if (s.step === 'scrub' && !s.S.left && !s.burrs.length) bathStep(s, 'rinse');
  // over the side
  if ((s.step === 'scrub' || s.step === 'rinse') && !s.climb && !s.out && s.outs < 2 && s.t > s.next) {
    s.climb = {t: 0, side: Math.random() < .5 ? -1 : 1}; s.held = false; lfFx('splash', {k: .4});
    cuHint(s.outs || !s.teach ? oneOf(['Making a break for it!', 'Going somewhere?', 'Oi! Tap the duck!']) : 'Trying to get out! Tap the duck.', 3);
  }
  if (s.climb) { s.climb.t += dt; const k = clamp(s.climb.t / 2.4, 0, 1); s.x = s.climb.side * 13 * k; s.y = -8 * k - Math.abs(Math.sin(s.t * 9)) * 1.6; if (s.climb.t > 3.4) { s.out = {t: 0, side: s.climb.side}; s.climb = null; s.outs++; lfFx('toss'); cuHint('And off they go…', 2.4); } }
  else if (s.out) {
    const o = s.out; o.t += dt;
    if (o.t < .7) { const k = o.t / .7; s.x = o.side * (13 + 52 * k); s.y = -8 - Math.sin(k * Math.PI) * 22 + k * 30; }
    else if (o.t < 2) { s.x = 90; if (!o.splat) { o.splat = 1; setTimeoutGame(() => lfFx('splosh', {k: .7}), .4); setTimeoutGame(() => lfFx('splash', {k: .5}), .8); } }
    else {
      if (!o.back) { o.back = 1; const add = muckMake(s.id, s.kind, 3, String(Math.random())); for (let i = 0; i < 4096; i++) if (add.a[i] > s.S.a[i]) { s.S.a[i] = add.a[i]; s.S.k[i] = add.k[i]; } s.S.left = s.S.a.reduce((a, v) => a + v, 0); s.S.sum = Math.max(s.S.sum, s.S.left); s.S.stale = true; if (s.step === 'rinse') { s.step = 'scrub'; } cuHow(oneOf(['Found another puddle. Scrub!', 'Back again, and worse. Scrub!'])); }
      const k = clamp((o.t - 2) / .6, 0, 1); s.x = -o.side * 65 * (1 - k); s.y = -Math.sin(k * Math.PI) * 26 + (1 - k) * 20;
      if (k >= 1) { s.out = null; s.x = s.y = 0; s.next = s.t + 10 + Math.random() * 5; lfFx('splosh'); for (let i = 0; i < 14; i++) bathDrop(s, 31 + Math.random() * 36 - 18, 56); bathMeter(); }
    }
  } else if (s.step !== 'in') {
    const wig = s.step === 'scrub' || s.step === 'rinse' ? Math.sin(s.t * 1.3) * 3.2 * Math.max(0, Math.sin(s.t * .37 + 1)) : 0;                    // never quite still
    s.x += (wig + (s.step === 'dry' && s.t - (s.rub || -9) < .2 ? s.lean : 0) - s.x) * Math.min(1, dt * 7); s.y += (0 - s.y) * Math.min(1, dt * 9);
  }
  // the shower: whatever's under it, while her finger's down
  if (s.step === 'rinse' && s.held && s.at && !s.climb && !s.out) {
    const [px, py] = bathPic(s, s.at[0], s.at[1]), n = s.foam.length;
    for (const f of s.foam) if (Math.abs(f.x - px) < 7.5 && f.y > py - 5) f.r -= dt * 2.7 * clamp(1.2 - (f.y - py) / 60, .5, 1);
    s.foam = s.foam.filter(f => f.r > .9);
    for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) s.bits.push({x: s.at[0] - 6 + Math.random() * 12, y: s.at[1] + 1, vx: 0, vy: 60, g: 60, t: s.t, life: .5, c: '#c9ecfb', rain: 1});
    if (s.t > s.fx) { s.fx = s.t + .1 + Math.random() * .08; lfFx('drip', {k: .35}); if (Math.random() < .16 && s.bubs.length < 9) s.bubs.push({x: s.at[0], y: 48, r: 2.8 + Math.random() * 1.6, ph: Math.random() * 6, t: s.t}); }
    if (n !== s.foam.length) bathMeter();
    if (!s.foam.length) bathStep(s, 'dry');
  }
  if (s.step === 'done') { const k = s.t - s.st; if (k < .9) { s.x = Math.sin(k * 42) * 2.6 * (1 - k / .9); if (Math.random() < dt * 60) bathDrop(s, 31 + Math.random() * 24 - 12, 44 + Math.random() * 12); } }
  for (const b of s.bits) { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  s.bits = s.bits.filter(b => s.t - b.t < b.life);
  for (const b of s.bubs) { b.y -= dt * (5 + b.r); b.x += Math.sin(s.t * 1.6 + b.ph) * dt * 4; }
  s.bubs = s.bubs.filter(b => b.y > -24 && (!b.pop || s.t - b.pop < .22));
}
function bathWon(s) {                                                        // paid and saved before the shake
  const b = bathS(), first = !b.all[s.id], bub = Math.min(20, s.pops);
  s.pay = (s.today ? BT_PAY : first ? BT_FIRST : 0) + bub; s.first = first;
  together(() => { b.n++; b.all[s.id] = (b.all[s.id] || 0) + 1; if (s.today && !b.done.includes(s.id)) b.done.push(s.id); if (s.pay) coins(s.pay); did('bath'); });
  cuHow(oneOf(['Stand back…', 'Mind out…']));
  lfFx('rustle', {k: .8});
  setTimeoutGame(() => { if (BT.s === s) { s.joy = s.t + 9; if (sfxOn()) FX.jingle(s.today ? 'fish' : 'item'); heartsAt(31, 30, 5); cuHow(`${cap(s.name)} is ${oneOf(['squeaky clean', 'good as new', 'twice the size'])}!`); } }, .95);
  setTimeoutGame(() => bathDone(s), 3.4);
}
function bathDone(s) {
  if (!mgOn('bath') || BT.s !== s) return;
  mgEnd(); BT.s = null; HSE.pals.bath = null;
  const n = bathed(), all = bathFolk().length, more = muddyNow();
  openSheet('bathwon', `${cap(s.name)}, all clean`, 'room_bath', `<div class="sr-won bt-won"></div><p style="text-align: center">${s.outs ? `Only ran off ${s.outs > 1 ? 'twice' : 'once'}.` : 'Sat still for nearly all of it.'}${s.pops ? ` You popped ${s.pops} bubble${s.pops > 1 ? 's' : ''}.` : ''}${s.first ? `<br>That’s ${lc(NUM[n] || String(n))} of ${all} who’ve had a bath.` : ''}</p>` +
    (s.pay ? `<div class="orwho"><span>${img('coin', .5)} ${s.pay}</span></div>` : '') + `<div class="orrow"><button type="button" class="btn ghost" data-end>That’ll do</button><button type="button" class="btn" data-more>${more.length ? `${cap(ringName(more[0][0]))} next` : 'Somebody else'}</button></div>`);
  $('#sheet-body .bt-won').appendChild(bathFace(s.id, null, PETS[s.id] ? 'open' : 'joy'));
  $('#sheet-body [data-end]').addEventListener('click', () => closeSheet());
  $('#sheet-body [data-more]').addEventListener('click', () => { closeSheet(); if (more.length) startBath(more[0][0]); else openBath(); });
}
document.head.insertAdjacentHTML('beforeend', '<style>.bt-won canvas { width: 168px; height: 152px; border-radius: 14px; image-rendering: pixelated; }</style>');

// ------------------------------------------------------------------ drawing it
function btOval(r, out) {                                                    // a round blob, kept as a picture
  const k = Math.round(r * 2) + (out ? 'o' : ''), R = Math.round(r * 2) / 2 + (out ? 1 : 0);
  let c = BT.ovals[k];
  if (c) return c;
  c = BT.ovals[k] = document.createElement('canvas'); const n = Math.ceil(R) * 2 + 1, g = c.getContext('2d'); c.width = c.height = n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x - (n >> 1), Y = y - (n >> 1), d = Math.hypot(X, Y); if (d > R + .2) continue; g.fillStyle = out ? '#9dbfe2' : X + Y < -R * .5 ? '#ffffff' : X + Y > R * .7 ? '#cfe3f7' : '#eef6ff'; g.fillRect(x, y, 1, 1); }
  return c;
}
const btBlob = (x, y, r, out) => { const c = btOval(r, out); ctx.drawImage(c, q(x) - (c.width >> 1), q(y) - (c.width >> 1)); };
function bathUnder() {
  const s = BT.s;
  if (!s) return;
  ctx.fillStyle = '#c4ecec'; ctx.fillRect(-90, -80, 260, 118); ctx.fillStyle = '#f2fbfb'; ctx.fillRect(-90, 38, 260, 150);
  ctx.drawImage(ground, 6, 32, 182, 150, -60, -14, 182, 150);                                 // the room's own wall and floor
  sprite('rm_bottles', -3, -8); sprite('rm_win' + (night() ? '_n' : ''), 38, -12);
  ctx.fillStyle = 'rgba(60,90,120,.16)'; ctx.fillRect(5, 86, 52, 5);
  hsArt('bt_back', 0, BT_TUB);
  const w = SALT[s.salt].w, up = Math.sin(s.t * 1.4) * .4;
  const oval = (rx, ry, c, y0 = -9, y1 = 9) => { ctx.fillStyle = c; for (let y = Math.max(-ry, y0); y <= Math.min(ry, y1); y++) { const h = Math.sqrt(1 - (y / (ry + .5)) ** 2) * rx; ctx.fillRect(q(31 - h), 55 + y, q(h * 2), 1); } };
  oval(25, 4, w[1]); oval(23, 3, w[0]);
  // them
  const show = !(s.out && s.out.t > .7 && s.out.t < 2), rub = s.step === 'dry' && s.t - (s.rub || -9) < .2, look = s.joy > s.t ? 'joy' : rub || s.step === 'scrub' && s.held && s.at && Math.sin(s.t * 1.1) > -.2 || s.step === 'rinse' && s.held ? 'closed' : s.t % 3.4 < .14 ? 'closed' : 'open';
  if (show) {
    const fluff = s.step === 'done' ? 1 + .16 * clamp((s.t - s.st - .9) * 5, 0, 1) : 1, sq = rub ? 1 + Math.sin(s.t * 26) * .05 : 1, i = PETS[s.id] ? Math.floor(s.t * (look === 'joy' ? 7 : 2)) % 4 : 0, hop = s.joy > s.t && s.step === 'done' ? Math.abs(Math.sin(s.t * 7)) * 3 : 0;
    const pic = muckOver(s.id, look, i, s.S.left ? s.S : null);
    ctx.save(); ctx.translate(q(31 + s.x), q(64 - s.lift + s.y - hop)); ctx.scale(fluff * sq, fluff / sq); ctx.drawImage(pic, -HX_, -HY_);
    for (const b of s.burrs) hsArt('bt_burr' + b.k, b.x - HX_ - 4, b.y - HY_ - 4);
    ctx.restore();
    const fx = 31 + s.x - HX_, fy = 64 - s.lift + s.y - HY_;
    for (const f of s.foam) btBlob(f.x + fx, f.y + fy, f.r * clamp((s.t - f.t) * 6, .5, 1), true);
    for (const f of s.foam) btBlob(f.x + fx, f.y + fy, f.r * clamp((s.t - f.t) * 6, .5, 1), false);
  }
  // the water in front, what's floating on it, and the front of the bath
  if (!s.out && s.y > -14) { ctx.globalAlpha = .82; oval(25, 4, w[0], 1); ctx.globalAlpha = 1; }
  for (let i = 0; i < 9; i++) { const a = i * .7 + Math.sin(s.t * .5 + i) * .1, x = 31 + Math.cos(a) * 21, y = 56 + Math.sin(a) * 3; if (Math.sin(a) < -.3 && Math.abs(x - 31) < 14) continue; if (s.salt === 'rose' && i % 3 === 0) { ctx.fillStyle = '#e0567f'; ctx.fillRect(q(x), q(y), 2, 1); } else if (s.salt === 'starry') { ctx.fillStyle = Math.sin(s.t * 3 + i * 2) > 0 ? '#ffe88a' : '#8f9be0'; ctx.fillRect(q(x), q(y), 1, 1); } else { ctx.fillStyle = w[2]; ctx.fillRect(q(x + Math.sin(s.t + i)), q(y), 3, 1); } }
  const n = s.step === 'in' ? 5 : s.step === 'dry' || s.step === 'done' ? 3 : 9;
  for (const o of [true, false]) for (let i = 0; i < n; i++) btBlob(48 - i * 2.1 + (i % 3) * 3.4, 57.5 - (i % 2) * 2 + up, 1.6 + (i * 7 % 5) * .42, o);
  const dq = s.t - s.quack, hop = dq < .5 ? Math.sin(dq / .5 * Math.PI) * 7 : s.climb ? Math.abs(Math.sin(s.t * 8)) * 3 : 0, dx = 5 + Math.sin(s.t * .8), dy = 48.5 + up - hop;
  if (s.climb) cuGlow(dx + 6, dy + 6, 13, .55, '255,240,150');
  hsArt('rm_duck', dx, dy);
  if (s.wear && DR.j && DR.j.fit[s.wear.head]) wearDraw(ctx, s.wear, {h: [7.5, 2], s: 1}, q(dx), q(dy));               // (the duck looks after their hat)
  hsArt('bt_front', 0, BT_TUB);
}
function bathFx() {
  const s = BT.s;
  if (!s) return;
  for (const b of s.bits) { if (b.pic) { hsArt(b.pic, b.x - 4, b.y - 4); continue; } ctx.fillStyle = b.c; ctx.fillRect(q(b.x), q(b.y), 1, b.rain ? 4 : 2); }
  for (const b of s.bubs) {
    const x = q(b.x), y = q(b.y), r = b.r;
    if (b.pop) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const a = i * 1.05, d = r + (s.t - b.pop) * 26; ctx.fillRect(q(b.x + Math.cos(a) * d), q(b.y + Math.sin(a) * d), 1, 1); } continue; }
    ctx.globalAlpha = .35; ctx.drawImage(btOval(r), x - Math.ceil(r), y - Math.ceil(r)); ctx.globalAlpha = .95;
    ctx.fillStyle = '#8fc4ec'; const N = Math.ceil(r * 6); for (let i = 0; i < N; i++) { const a = i / N * 6.283; ctx.fillRect(Math.round(b.x + Math.cos(a) * r), Math.round(b.y + Math.sin(a) * r), 1, 1); }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(q(b.x - r * .5), q(b.y - r * .5), 1, 1); ctx.globalAlpha = 1;
  }
  // what she's got in her hand
  const to = s.held && s.at ? s.at : s.step === 'rinse' ? [50, 24] : [49, 82], k = s.held ? 1 : .16;
  s.tool[0] += (to[0] - s.tool[0]) * k; s.tool[1] += (to[1] - s.tool[1]) * k;
  const [x, y] = s.tool, bob = s.held || s.step === 'in' ? 0 : Math.sin(s.t * 3) * 1;
  if (s.step === 'scrub' || s.step === 'in') hsArt('bt_sponge', x - 7, y - 8 + bob);
  else if (s.step === 'rinse') { if (s.held) { ctx.globalAlpha = .4; ctx.fillStyle = '#d4f1ff'; for (let i = -2; i <= 2; i++) ctx.fillRect(q(x + i * 2.6), q(y), 1, Math.max(0, 57 - q(y))); ctx.globalAlpha = 1; } hsArt('bt_shower', x - 8, y - 19 + bob); }
  else if (s.step === 'dry') hsArt('bt_towel', x - 11, y - 11 + bob);
  if (s.step === 'done' && s.t - s.st > .95) for (let i = 0; i < 6; i++) { const a = i * 1.05 + s.t * .6, r = 21 + Math.sin(s.t * 3 + i) * 2; if (Math.sin(s.t * 5 + i * 2) > -.2) { const X = q(31 + Math.cos(a) * r), Y = q(47 + Math.sin(a) * r * .75); ctx.fillStyle = '#fff6c0'; ctx.fillRect(X - 1, Y, 3, 1); ctx.fillRect(X, Y - 1, 1, 3); } }
}
