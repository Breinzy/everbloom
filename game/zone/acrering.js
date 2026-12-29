'use strict';
// The show ring on the Long Acre: a jumping round, for anybody she's got. Up they trot, she taps,
// and over they go, with the rest of them watching along the rail.
//
//   One tap      a jump. Take off at the right moment and it's a lovely one
//   In the air   another tap's a twirl. It takes a bit longer to come down from
//   A pole down  a stumble, and on they go. Everybody gets a rosette
//
// Three courses, each opened by a gold in the one before. A rosette pays once for each animal, and
// a better one pays the difference, so there's always somebody who hasn't been round yet.
// save.acre.ring: {won: {animal: [best in each course: 1 bronze, 2 silver, 3 gold]}, best: [points], last: who, tier}
// Loaded after acre.js, dress.js and field.js; shares the page's globals.

const SR_CU = {w: 132, h: 118, place: 'The Show Ring', panel: 100, trim: 1};
const SR_X = 31, SR_Y = 98, SR_H = 32, SR_T = .8, SR_TW = .17;                // where the jumper runs; how high, how long, and what a twirl adds
const SR_C = [
  {t: 'The Garden Party', n: 14, v: [70, 84], gap: [2.15, 1.75], pay: [10, 20, 40], give: .72},
  {t: 'The Village Fair', n: 20, v: [80, 100], gap: [1.8, 1.4], pay: [15, 35, 70], give: .86, dbl: .22},
  {t: 'The Midsummer Cup', n: 26, v: [92, 116], gap: [1.6, 1.18], pay: [25, 60, 120], give: 1, dbl: .32},
];
const SR_J = {red: [17, 4], blue: [17, 4], log: [12, 7], hay: [16, 7], bush: [16, 7], tall: [23, 3]}, SR_RAILS = {red: '#f0596a', blue: '#4f8ff0', tall: '#9a6cf0'};   // how high to clear, and how far either side
const SR_NAME = ['', 'Bronze', 'Silver', 'Gold'], SR_RO = ['', 'ro_bronze', 'ro_silver', 'ro_gold'];
const SR_FL = ['poppy', 'daisy', 'tulip', 'cornflower', 'marigold', 'allium', 'daffodil'];
const SR = {s: null, tier: null};
const ringS = () => { const a = acreS(), r = a.ring || (a.ring = {}); r.won = r.won || {}; r.best = r.best || [0, 0, 0]; return r; };
const ringWon = (id, k) => ((save && save.acre && save.acre.ring && save.acre.ring.won || {})[id] || [])[k] || 0;
const ringGolds = () => Object.values(save && save.acre && save.acre.ring && save.acre.ring.won || {}).reduce((a, w) => a + w.filter(v => v === 3).length, 0);
const ringOpen = k => k === 0 || Object.values(ringS().won).some(w => w[k - 1] === 3);

// ------------------------------------------------------------------ how each of them gets along
function ringArt() {                                                         // the lost dogs, and whoever's moved in by themselves, are on the ranch's own sheet
  if (Z.sprites.nf_corgi_open) return true;
  const H = zones.home, n = SHEETS.push(H.atlas) - 1;
  for (const k in H.Z.sprites) if (k.startsWith('nf_') && H.Z.sprites[k][4] === undefined) Z.sprites[k] = H.Z.sprites[k].slice(0, 4).concat(n);
  return true;
}
const ringName = id => PETS[id] ? PETS[id].name : isKin(id) ? kinOf(id).name : givenName(id) || theName(id);      // (in the middle of a sentence)
function ringGait(id) {                                                      // {pet, run: [pictures], fps, hop, fly, sit}
  if (PETS[id]) return {pet: id, anim: id === 'cat' ? 'side_zoom' : 'side_walk', fps: 11};
  const sit = dressPic(id).replace(/open$/, ''), K = isKin(id) ? kinOf(id) : null, k = K ? K.kind : id, coat = K ? K.coat : COAT_OWN.has(id) ? firstCoat(id) : null;
  if (coat && !/^kit_/.test(sit) && Z.sprites[`roam_${k}_${coat}_go0`]) { const go = `roam_${k}_${coat}_go`; return {sit, run: [go + 0, go + 1], fps: k === 'hedgehog' ? 7 : 9, fly: k === 'owl' ? 9 : 0, hop: k === 'bunny' ? 1 : 0}; }
  const H = HOMING[id];
  if (H && (H.run || H.fly && id === 'batpup')) return {sit, run: H.run || H.fly, fps: id === 'tortoise' ? 8 : 10, fly: H.fly ? 12 : 0};
  return {sit, hop: 2};                                                      // (nobody's drawn it from the side: it bounces along, looking at her)
}
function ringBeast(id, S, x, y, t, {air = 0, spin = 0, joy = false, still = false, daze = 0} = {}) {
  const A = S.gait;
  let lift = air, name = null, frame = null, f = 0;
  if (A.pet) { f = Math.floor(S.run * A.fps / 9) % P.pets[A.pet].anims[A.anim].frames.length; frame = still ? [joy ? 'down_happy' : 'down_idle', Math.floor(t * (joy ? 7 : 2)) % 4] : [A.anim, air > 3 ? 1 : f]; }
  else if (still) name = A.sit + (joy ? 'joy' : t % 3.4 < .14 ? 'closed' : 'open');
  else if (A.run) { const h = S.run / 15 % 1; name = A.run[air > 3 ? 1 : A.hop ? (h < .55 ? 1 : 0) : Math.floor(S.run * A.fps / 62) % A.run.length]; if (A.hop && !air && h < .55) lift = Math.sin(h / .55 * Math.PI) * 5; if (A.fly) lift += A.fly + Math.sin(t * 5) * 1.5; }
  else { const h = S.run / 17 % 1; name = A.sit + (daze > 0 ? 'closed' : air > 3 ? 'joy' : 'open'); if (!air) lift = Math.abs(Math.sin(h * Math.PI)) * 5; }
  if (joy && still) lift = Math.abs(Math.sin(t * 7)) * 5;
  footShadow(x, y, clamp(9 - lift * .12, 4, 9), 2, 0, .26);
  ctx.save();
  ctx.translate(q(x), q(y - lift));
  if (daze > 0) ctx.rotate(Math.sin(t * 34) * .09 * Math.min(1, daze * 3));
  if (spin) { ctx.translate(0, -9); ctx.rotate(spin); ctx.translate(0, 9); }
  if (frame) {
    if (!still) ctx.scale(-1, 1);                                            // (the side views look left)
    ctx.drawImage(petFrame(A.pet, ...frame), -P.feet[0], -P.feet[1]); petWear(ctx, A.pet, ...frame, -P.feet[0], -P.feet[1]);
  } else wearer(id, () => feetFlip(name, 0, 0, false));
  ctx.restore();
}

// ------------------------------------------------------------------ who's jumping
function openRing(tier) {
  const ids = dressFolk(), R = ringS();
  if (!AC.j || !fieldArt(Z) || !mfArt(Z) || !ringArt()) { artWait('acre', () => openRing(tier), () => true); return; }
  if (tier === undefined) tier = R.tier || 0;
  if (!ringOpen(tier)) tier = 0;
  R.tier = SR.tier = tier;
  const C = SR_C[tier], golds = ringGolds();
  openSheet('ring', PLOTS.ring.t, 'ro_gold', `<div class="tabs">${SR_C.map((c, i) => `<button class="tabbtn${i === tier ? ' on' : ''}" data-tier="${i}"${ringOpen(i) ? '' : ' disabled'}>${ringOpen(i) ? c.t.replace(/^The /, '') : '???'}</button>`).join('')}</div>` +
    `<p class="lede">${cap(NUM[C.n] || String(C.n))} jumps. Tap somebody, and in they go.${tier < 2 && !ringOpen(tier + 1) ? ' Win a gold here to open the next one.' : ''}</p>` +
    `<div class="sr-grid">${ids.map(id => `<button type="button" data-who="${id}" aria-label="${dressCalled(id)}"><span></span><b>${dressCalled(id)}</b><em>${[0, 1, 2].map(k => ringWon(id, k) ? img(SR_RO[ringWon(id, k)], .5) : '<i></i>').join('')}</em></button>`).join('')}</div>` +
    `<p class="uses">${golds ? `${golds} gold${golds > 1 ? 's' : ''} so far, and ${ids.length * 3} to win.` : 'Everybody gets a rosette. The gold’s for a clear round, or one down at the most.'}</p>`);
  const body = $('#sheet-body');
  body.querySelectorAll('[data-who]').forEach(b => {
    b.querySelector('span').appendChild(ringFace(b.dataset.who));
    b.addEventListener('click', () => { closeSheet(); startRing(b.dataset.who, tier); });
  });
  body.querySelectorAll('[data-tier]').forEach(b => b.addEventListener('click', () => { if (!b.disabled) openRing(+b.dataset.tier); }));
}
function ringFace(id) {                                                      // just the one of them, off the wardrobe's picture
  const from = dressCanvas(id, wearing(id)), c = document.createElement('canvas');
  c.width = 42; c.height = 38; c.getContext('2d').drawImage(from, 24, 6, 42, 38, 0, 0, 42, 38);
  return c;
}
document.head.insertAdjacentHTML('beforeend', `<style>
.sr-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin: 6px 0 10px; }
.sr-grid button { display: flex; flex-direction: column; align-items: center; min-width: 0; padding: 6px 4px 7px; border: 2px solid var(--hair); border-radius: 13px; background: var(--well); color: var(--ink); cursor: pointer; } .sr-grid button:active { background: var(--blush); }
.sr-grid canvas { display: block; width: 84px; height: 76px; border-radius: 10px; image-rendering: pixelated; } .sr-grid b { max-width: 100%; margin: 4px 0 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 600 14px/17px Nunito, sans-serif; }
.sr-grid em { display: flex; gap: 5px; height: 22px; align-items: center; } .sr-grid em i { width: 9px; height: 9px; border: 2px dashed var(--hair); border-radius: 50%; } .sr-grid em img { height: 22px; width: auto; }
.sr-won { display: flex; flex-direction: column; align-items: center; gap: 6px; margin: 2px 0 8px; } .sr-won img { image-rendering: pixelated; }
</style>`);

// ------------------------------------------------------------------ the course
function ringCourse(C) {
  const kinds = Object.keys(SR_J), js = [];
  let x = SR_X + C.v[0] * 3.1, last = null;
  for (let i = 0; i < C.n; i++) {
    const k = i / (C.n - 1), v = C.v[0] + (C.v[1] - C.v[0]) * k, dbl = i > 2 && C.dbl && Math.random() < C.dbl && !js[i - 1].dbl;
    if (i) x += v * (dbl ? 1.06 : C.gap[0] + (C.gap[1] - C.gap[0]) * k + (Math.random() - .3) * .35);
    const pool = kinds.filter(o => o !== last && (o !== 'tall' || i > C.n * .3) && !(dbl && (o === 'tall' || o === 'hay')));
    last = i ? oneOf(pool) : 'red';
    js.push({k: last, x, dbl, st: 'up'});
  }
  return js;
}
function startRing(id, tier) {
  if (MG) return;
  if (!AC.j || !fieldArt(Z) || !mfArt(Z) || !ringArt()) { artWait('acre', () => startRing(id, tier), () => true); return; }
  const C = SR_C[tier], js = ringCourse(C), R = ringS(), others = dressFolk().filter(o => o !== id), crowd = [];
  R.last = id; R.tier = tier;
  const end = js[js.length - 1].x + 150;
  for (let x = 30, i = 0; x < end + 120 && others.length; x += 46 + Math.random() * 34, i++) crowd.push({id: oneOf(others), x, ph: Math.random() * 6, joy: 0});
  for (let i = 1; i < crowd.length; i++) if (crowd[i].id === crowd[i - 1].id || i > 1 && crowd[i].id === crowd[i - 2].id) { const alt = others.filter(o => o !== crowd[i - 1].id && !(crowd[i - 2] && o === crowd[i - 2].id)); if (alt.length) crowd[i].id = oneOf(alt); }
  SR.s = {id, tier, C, js, end, crowd, gait: null, t: 0, d: 0, v: 0, run: 0, air: null, down: 0, clean: 0, neat: 0, twirl: 0, streak: 0, daze: 0, pops: [], bits: [], teach: !R.taught, q: 0, over: 0, name: ringName(id)};
  mgStart({k: 'ring', cu: SR_CU, how: SR.s.teach ? `Here comes ${SR.s.name}. Wait for it…` : 'Tap to jump. Tap again in the air for a twirl.', tap: ringTap, tick: ringTick, under: ringUnder, items: ringItems, fx: ringFx, abort: () => { SR.s = null; }});
  SR.s.gait = ringGait(id);
  if (sfxOn()) { FX.shopbell(); setTimeoutGame(() => FX.jingle('item'), .7); }
  ringMeter();
}
const ringRank = s => s.down <= 1 ? 3 : s.down <= Math.round(s.C.n * .25) ? 2 : 1;
const ringPts = s => s.clean * 10 + s.neat * 5 + s.twirl * 5;
const ringMeter = () => { const s = SR.s; acMeter(SR_RO[ringRank(s)], ringPts(s), clamp(s.d / (s.end - SR_X - 60), 0, 1), s.down ? `${s.down} down` : 'Clear!'); const im = $('#ac-meter span'), k = SR_RO[ringRank(s)]; if (im.dataset.k !== k) { im.dataset.k = k; im.innerHTML = fitImg(k, 26, 28); } };
const ringAir = a => { const k = a.k; return SR_H * 4 * k * (1 - k); };
function ringTap() {
  const s = SR.s;
  if (!s || s.over || s.t < .9) return;
  if (s.hold) { s.v = s.hold; s.hold = null; s.teach = false; ringS().taught = 1; cuHow('That’s it! Tap to jump.'); }
  if (!s.air) { if (s.daze > .25) { s.q = .3; return; } ringUp(); return; }
  if (!s.air.spin && s.air.k < .62) { s.air.spin = s.t; s.air.T += SR_TW; s.air.k *= (s.air.T - SR_TW) / s.air.T; if (sfxOn()) FX.swish({k: .5}); return; }
  if (s.air.k > .72) s.q = .22;                                              // a hair early: it'll go the moment it's down
}
function ringUp() {
  const s = SR.s;
  s.air = {k: 0, T: SR_T, x0: s.d, spin: 0}; s.q = 0;
  if (sfxOn()) FX.toss({k: .5});
  for (let i = 0; i < 4; i++) s.bits.push({x: SR_X + s.d - 6, y: SR_Y, vx: -14 - Math.random() * 22, vy: -14 - Math.random() * 20, t: s.t, c: '#e8cd9a'});
}
function ringTick(dt) {
  const s = SR.s;
  if (!s) return;
  s.t += dt;
  const k = clamp(s.d / s.end, 0, 1);
  let want = s.t < .9 ? 0 : s.C.v[0] + (s.C.v[1] - s.C.v[0]) * k;
  if (s.daze > 0) { s.daze -= dt; want *= .5; }
  if (s.over) want = Math.max(0, (s.end - 46 - s.d) * 2.6);
  const nx = s.js.find(j => j.st === 'up' && j.x > s.d + SR_X - 4);
  if (s.teach && nx && !s.air && nx.x - (s.d + SR_X) <= s.v * SR_T / 2 + 2) { if (!s.hold) { s.hold = s.v; cuHow('Now! Tap anywhere.'); } s.v = 0; return ringBits(dt); }        // the first one ever: everything waits for her
  s.v += (want - s.v) * Math.min(1, dt * (s.over ? 8 : 6));
  s.d += s.v * dt; s.run += s.v * dt;
  if (s.air) {
    s.air.k += dt / s.air.T;
    if (s.air.k >= 1) { const twirled = s.air.spin; s.air = null; if (twirled && !s.tripped) { s.twirl++; ringPop('Twirl!', 1); ringCheer(1); } s.tripped = false; if (sfxOn()) FX.bounce({k: .28}); for (let i = 0; i < 3; i++) s.bits.push({x: SR_X + s.d + (i - 1) * 5, y: SR_Y, vx: (i - 1) * 16, vy: -14, t: s.t, c: '#e8cd9a'}); }
  }
  if (s.q > 0) { s.q -= dt; if (!s.air && s.daze <= .25) ringUp(); }
  const h = s.air ? ringAir(s.air) : 0, me = s.d + SR_X;
  for (const j of s.js) {
    if (j.st !== 'up' || me < j.x - 14) continue;
    const [need, wide] = SR_J[j.k];
    if (Math.abs(me - j.x) < wide * s.C.give && h < need * s.C.give) { ringKnock(j); break; }
    if (me > j.x + wide) {
      j.st = 'clear'; s.clean++; s.streak++;
      const mid = s.air ? s.air.x0 + s.v * s.air.T / 2 + SR_X : me, neat = s.air && !s.air.spin && Math.abs(mid - j.x) < 5.5 || s.air && s.air.spin && Math.abs(mid - j.x) < 8;
      if (neat) { s.neat++; ringPop(oneOf(['Lovely!', 'Perfect!', 'Beautiful!']), 0); }
      if (sfxOn()) FX.chime({note: 72 + Math.min(12, s.streak) + (neat ? 4 : 0), k: neat ? .5 : .34});
      if (neat || s.streak % 5 === 0) ringCheer(neat ? .8 : 1);
      ringMeter();
    }
  }
  if (!s.over && s.d > s.js[s.js.length - 1].x - SR_X + 34) ringHome();
  if (!s.over && Math.random() < dt * 8) ringMeter();
  ringBits(dt);
}
function ringBits(dt) {
  const s = SR.s;
  for (const b of s.bits) { b.vy += (b.g ?? 90) * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (!b.g && b.y > SR_Y + 1) { b.y = SR_Y + 1; b.vx *= .8; b.vy = 0; } }
  s.bits = s.bits.filter(b => s.t - b.t < (b.g ? 3 : .5));
}
const ringPop = (text, up) => SR.s.pops.push({text, t: SR.s.t, up});
const ringCheer = p => { const s = SR.s; for (const c of s.crowd) if (Math.abs(c.x - s.d - 60) < 110 && Math.random() < p) c.joy = s.t + .5 + Math.random() * .6; };
function ringKnock(j) {
  const s = SR.s;
  j.st = 'down'; j.t = s.t; s.down++; s.streak = 0; s.daze = .75; s.tripped = true;
  if (s.air) { s.air.k = Math.max(s.air.k, .72); }
  if (sfxOn()) { FX.knock({k: .7}); setTimeoutGame(() => FX.clink({k: .4}), .12); }
  ringPop(oneOf(['Clonk!', 'Oops!', 'Whoops!']), 0);
  if (j.k === 'bush' || j.k === 'hay') for (let i = 0; i < 9; i++) s.bits.push({x: j.x + Math.random() * 20 - 10, y: SR_Y - 12, vx: Math.random() * 50 - 25, vy: -30 - Math.random() * 30, t: s.t, c: j.k === 'hay' ? '#ffd964' : i % 3 ? '#6cb95a' : '#ffb3d1'});
  ringMeter();
}
function ringHome() {                                                        // over the last one, and through the finish
  const s = SR.s, r = ringRank(s);
  s.over = s.t; s.rank = r;
  for (const c of s.crowd) if (Math.abs(c.x - s.end) < 170) c.joy = s.t + 6;
  cuHow(r === 3 ? s.down ? 'Just the one down. That’s a gold!' : 'A clear round! That’s a gold!' : r === 2 ? `Silver! Only ${lc(NUM[s.down] || String(s.down))} down.` : 'Round in one piece! A bronze.');
  setTimeoutGame(() => {
    if (SR.s !== s) return;
    if (sfxOn()) FX.jingle(r === 3 ? 'legend' : r === 2 ? 'fish' : 'item');
    s.pin = s.t;
    for (let i = 0; i < (r === 3 ? 46 : 24); i++) s.bits.push({x: s.d + Math.random() * 132, y: -20 - Math.random() * 60, vx: Math.random() * 16 - 8, vy: 20 + Math.random() * 20, g: 4, t: s.t, c: oneOf(['#ff8fb1', '#ffd964', '#8fd1ff', '#c6a2ff', '#a7e07a'])});
  }, .9);
  ringPay();
  setTimeoutGame(() => ringDone(s), 3.7);
}
function ringPay() {                                                         // saved the moment it's over the last one
  const s = SR.s, R = ringS(), had = ringWon(s.id, s.tier), r = s.rank, pay = r > had ? s.C.pay[r - 1] - (had ? s.C.pay[had - 1] : 0) : 0;
  s.had = had; s.pay = pay; s.was = R.best[s.tier] || 0; s.newTier = r === 3 && s.tier < 2 && !ringOpen(s.tier + 1);
  together(() => {
    const w = R.won[s.id] || (R.won[s.id] = [0, 0, 0]);
    w[s.tier] = Math.max(had, r); R.best[s.tier] = Math.max(s.was, ringPts(s)); R.taught = 1;
    if (pay) coins(pay);
    did('ring');
  });
}
function ringDone(s) {
  if (!mgOn('ring') || SR.s !== s) return;
  mgEnd(); SR.s = null;
  const pts = ringPts(s), r = s.rank;
  openSheet('ringwon', `${SR_NAME[r]} for ${s.name}`, SR_RO[r], `<div class="sr-won">${fitImg(SR_RO[r], 90, 110)}</div><p style="text-align: center"><b>${pts}</b> points${pts > s.was && s.was ? ', and that’s your best yet!' : s.was && pts < s.was ? `. Your best here is ${s.was}.` : '.'}<br>${s.down ? `${cap(NUM[s.down] || String(s.down))} down` : 'Nothing down'}, ${s.neat} just right, ${s.twirl} twirl${s.twirl === 1 ? '' : 's'}.</p>` +
    (s.pay ? `<div class="orwho"><span>${img('coin', .5)} ${s.pay}</span></div>` : '') + (s.newTier ? `<p style="text-align: center"><b>${SR_C[s.tier + 1].t}</b> is open now.</p>` : '') +
    '<div class="orrow"><button type="button" class="btn ghost" data-who>Somebody else</button><button type="button" class="btn" data-again>Again!</button></div>');
  $('#sheet-body [data-who]').addEventListener('click', () => { closeSheet(); openRing(s.newTier ? s.tier + 1 : s.tier); });
  $('#sheet-body [data-again]').addEventListener('click', () => { closeSheet(); startRing(s.id, s.tier); });
}

// ------------------------------------------------------------------ drawing it
const srMod = (a, n) => ((a % n) + n) % n;
function ringUnder() {
  const s = SR.s, L = -60, R = 200, F = AC.j.ac_far, far = 0;
  if (!s) return;
  ctx.fillStyle = '#95d9f8'; ctx.fillRect(L, -160, R - L, 170);
  const fx = srMod(s.d * .32, F[2]);
  for (let x = L - srMod(L + fx, F[2]); x < R; x += F[2]) ctx.drawImage(AC.img, F[0], F[1], F[2], F[3], q(x), -26, F[2], F[3]);
  ctx.fillStyle = '#9fd05c'; ctx.fillRect(L, 68, R - L, 240);
  for (let i = Math.floor((s.d + L) / 26); i * 26 - s.d < R; i++) if (i % 2 === 0) { const x = i * 26 - s.d; ctx.fillStyle = '#adda68'; for (let r = 0; r < 60; r++) ctx.fillRect(q(x - r * 1.1), 68 + r * 4, 26, 4); }
  // the track
  ctx.fillStyle = '#c79a62'; ctx.fillRect(L, 85, R - L, 24); ctx.fillStyle = '#dcb67e'; ctx.fillRect(L, 87, R - L, 20);
  for (let i = Math.floor((s.d + L) / 7); i * 7 - s.d < R; i++) { const x = q(i * 7 - s.d), h = (i * 7919 % 97 + 97) % 97; ctx.fillStyle = h % 3 ? '#cfa56b' : '#eccd9b'; ctx.fillRect(x, 88 + h % 18, 2, 1); ctx.fillStyle = '#9fd05c'; if (h % 4 === 0) { ctx.fillRect(x, 85, 3, 2); ctx.fillRect(x + 3, 107, 3, 2); } }
  // flowers in the grass, in front
  for (let i = Math.floor((s.d + L) / 23); i * 23 - s.d < R; i++) { const x = q(i * 23 - s.d), h = (i * 7919 % 101 + 101) % 101; for (let r = 0; r < 4; r++) { const y = 118 + (h * (r + 3) % 31) + r * 26; ctx.fillStyle = ['#fff8ea', '#ffb3d1', '#ffe27a', '#fff8ea'][(h + r) % 4]; ctx.fillRect(x + h * r % 19, y, 2, 2); ctx.fillStyle = '#86bb4a'; ctx.fillRect(x + (h * (r + 5)) % 21, y + 9, 1, 3); } }
}
function ringItems(items, t) {
  const s = SR.s;
  if (!s) return;
  const X = x => x - s.d, seen = x => x > -34 && x < 168;
  for (const c of s.crowd) if (seen(X(c.x))) items.push([70, () => ringWatch(c, X(c.x), s)]);
  items.push([80, () => { const w = AC.j.ac_rail[2], o = srMod(s.d, w); for (let x = -40 - srMod(-40 + o, w); x < 180; x += w) acSprite('ac_rail', x + 12, 85); }]);
  for (const j of s.js) if (seen(X(j.x))) {
    items.push([SR_Y - 4, () => ringJump(j, X(j.x), s)]);
    if (SR_RAILS[j.k]) items.push([SR_Y + 5, () => { const r = AC.j['ac_j_' + j.k]; ctx.drawImage(AC.img, r[0], r[1], 6, r[3], q(X(j.x)) - 13, SR_Y + 5 - r[3], 6, r[3]); }]);        // the near post goes in front
  }
  items.push([200, () => {                                                  // nearest of all: a bed of flowers, and the rail she's leaning on
    const d = s.d * 1.12, w = AC.j.ac_rail[2], o = srMod(d, w);
    for (let i = Math.floor((d - 50) / 13); i * 13 - d < 176; i++) { const h = (i * 7919 % 103 + 103) % 103; acSprite('fl_' + SR_FL[Math.floor(i / 5 + 1e4) % SR_FL.length], i * 13 - d, 143 + h % 5); }
    for (let x = -50 - srMod(-50 + o, w); x < 190; x += w) acSprite('ac_rail', x + 12, 156);
    for (let i = Math.floor((d - 50) / 15); i * 15 - d < 176; i++) { const h = (i * 6151 % 103 + 103) % 103; acSprite('fl_' + SR_FL[Math.floor(i / 6 + 1e4 + 2) % SR_FL.length], i * 15 - d + 5, 166 + h % 6); }
  }]);
  if (seen(X(s.end - 40))) { items.push([82, () => ringPost(X(s.end - 40), 84)]); items.push([SR_Y + 14, () => { ringPost(X(s.end - 40) - 7, 112); ringBunting(X(s.end - 40), s.t); }]); }
  items.push([SR_Y, () => {
    const a = s.air, air = a ? ringAir(a) : 0, spin = a && a.spin && !s.tripped ? clamp((s.t - a.spin) / .42, 0, 1) * Math.PI * 2 : 0, halt = s.over && s.v < 9;
    ringBeast(s.id, s, SR_X, SR_Y, t, {air, spin, still: s.t < .9 || halt, joy: !!halt, daze: s.daze});
  }]);
}
function ringWatch(c, x, s) {                                                // one of the others, at the rail
  const joy = c.joy > s.t, up = joy ? Math.abs(Math.sin(s.t * 8 + c.ph)) * 5 : 0, blink = (s.t + c.ph) % 3.7 < .14;
  if (PETS[c.id]) { const an = joy ? 'down_happy' : 'down_idle', f = Math.floor((s.t + c.ph) * (joy ? 7 : 2)) % 4, px = q(x) - P.feet[0], py = q(72 - up) - P.feet[1]; ctx.drawImage(petFrame(c.id, an, f), px, py); petWear(ctx, c.id, an, f, px, py); return; }
  const sit = dressPic(c.id).replace(/open$/, '');
  wearer(c.id, () => feetFlip(sit + (joy ? 'joy' : blink ? 'closed' : 'open'), x, 72 - up, false));
}
function ringJump(j, x, s) {
  const r = AC.j['ac_j_' + j.k], [sx, sy, w, h] = r, X = q(x) - (w >> 1), base = SR_Y + 5, k = j.st === 'down' ? clamp((s.t - j.t) / .4, 0, 1) : 0;
  if (!k) { ctx.drawImage(AC.img, sx, sy, w, h, X, base - h, w, h); return; }
  if (!SR_RAILS[j.k]) { ctx.save(); ctx.translate(q(x) + k * 5, base); ctx.rotate(Math.sin(k * Math.PI) * .16); ctx.drawImage(AC.img, sx, sy, w, h, -(w >> 1), -h, w, h); ctx.restore(); return; }
  ctx.drawImage(AC.img, sx, sy, 6, h, X, base - h, 6, h); ctx.drawImage(AC.img, sx + w - 7, sy, 7, h, X + w - 7, base - h, 7, h);                   // the posts stay up; the poles don't
  for (let i = 0; i < 2; i++) { const y = base - 1 - i * 4 - (1 - k) * (12 - i * 5), px = q(x) - 6 + i * 6 + Math.round(k * 7); for (let n = 0; n < 4; n++) { ctx.fillStyle = '#4a2c40'; ctx.fillRect(px + n * 4 - 1, y - n - 1, 5, 4); } for (let n = 0; n < 4; n++) { ctx.fillStyle = n % 2 ? '#fff8f4' : SR_RAILS[j.k]; ctx.fillRect(px + n * 4, y - n, 4, 2); } }
}
function ringPost(x, base) {
  const X = q(x); ctx.fillStyle = '#7d86a6'; ctx.fillRect(X - 2, base - 58, 5, 58); ctx.fillStyle = '#f4f6fc'; ctx.fillRect(X - 1, base - 57, 3, 56); ctx.fillStyle = '#ff8fb1'; for (let y = base - 54; y < base - 4; y += 10) ctx.fillRect(X - 1, y, 3, 4);
  ctx.fillStyle = '#4a2c40'; ctx.fillRect(X - 2, base - 61, 5, 4); ctx.fillStyle = '#ffd964'; ctx.fillRect(X - 1, base - 60, 3, 3);
}
function ringBunting(x, t) {                                                 // from the near post to the far one
  const a = [q(x) - 7, 56], b = [q(x), 28], cols = ['#ff8fb1', '#ffd964', '#8fd1ff', '#c6a2ff'];
  for (let i = 0; i <= 8; i++) { const k = i / 8, X = q(a[0] + (b[0] - a[0]) * k), Y = q(a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * 6); ctx.fillStyle = '#4a2c40'; ctx.fillRect(X, Y, 1, 1); if (i % 2) { ctx.fillStyle = cols[(i >> 1) % 4]; ctx.fillRect(X, Y + 1, 3, 2); ctx.fillRect(X, Y + 3, 2, 1); } }
}
function ringFx() {
  const s = SR.s;
  if (!s) return;
  for (const b of s.bits) { ctx.globalAlpha = clamp(((b.g ? 3 : .5) - (s.t - b.t)) * 3, 0, 1); ctx.fillStyle = b.c; ctx.fillRect(q(b.x - s.d), q(b.y), 2, b.g && Math.floor(s.t * 6 + b.x) % 2 ? 1 : 2); }
  ctx.globalAlpha = 1;
  if (s.pin) { const k = clamp((s.t - s.pin) / .5, 0, 1), up = 34 + Math.sin(k * Math.PI) * 8; cuGlow(SR_X, SR_Y - up - 8, 24, .5, '255,240,170'); acSprite(SR_RO[s.rank], SR_X, SR_Y - up, {k: 1 + (1 - k) * 2}); acSprite(SR_RO[s.rank], SR_X, SR_Y - up, {k: k < 1 ? 1 : 2}); }
  s.pops = s.pops.filter(p => s.t - p.t < .9);
  ctx.textAlign = 'center'; ctx.font = "11px 'Pixelify Sans'";
  for (const p of s.pops) { const k = (s.t - p.t) / .9, y = q(SR_Y - 44 - p.up * 10 - k * 9); ctx.globalAlpha = clamp((1 - k) * 2.5, 0, 1); ctx.fillStyle = '#4a2c40'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) ctx.fillText(p.text, SR_X + 8 + dx, y + dy); ctx.fillStyle = p.up ? '#c9f0ff' : '#fff3b0'; ctx.fillText(p.text, SR_X + 8, y); }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}

// ------------------------------------------------------------------ on the acre: the ring itself, the judges, or the board
AC.taps.ring = (x, y) => {
  const [cx, cy, rx, ry] = zones.longacre.Z.ring, T = Math.hypot((x - cx) / (rx + 6), (y - cy) / (ry + 8)) < 1 || y > 92 && y < 146 && x > 262 && x < 400;
  if (!T) return false;
  return acreGo([[cx - rx - 10, cy + 10], [cx - rx + 14, cy + ry + 6], [cx, cy + ry + 14], [300, 152]], [cx, cy], () => openRing());
};
