'use strict';
// Making a family, close up. Three little scenes, one after another, over a couple
// of days, and nothing to buy or fetch for any of them:
//   the arch    a friend at 3 hearts feels at home, and a wild one of its kind turns
//               up at the ranch arch to meet it. She holds out her hand and keeps
//               still, and it creeps up, step by step, till it bumps her palm
//   supper      supper for two on a blanket at dusk: she picks anything from her bag
//               to share (a favourite may bring twins; something she cooked, a rare
//               coat), and then the halves of hearts drift up, and she puts them back
//               together. Every whole one lights a lantern on the string
//   the nest    at sunrise something's wriggling under the straw. She brushes it off,
//               and there's the baby, and its coat. Then she names it
// Nothing here can fail, and leaving halfway keeps whatever's already happened.
// families.js keeps who's who; cuddle.js draws the animals. Loaded after cuddle.js.

// ------------------------------------------------------------------ a name, in the panel under the animal
function ckNameForm(k, ph, label, done) {
  ckPanel({form: nameBox(k, ph) + `<button class="btn" id="ck-named">${label}</button>`});
  bindNames($('#cu-extra'));
  $('#ck-named').addEventListener('click', () => { const n = nameFrom(); if (n) done(n); });
}
const ckBtns = bs => `<div class="row2">${bs.map(([id, label, ghost]) => `<button class="btn${ghost ? ' ghost' : ''}" id="${id}">${label}</button>`).join('')}</div>`;

// ------------------------------------------------------------------ the arch: hold out a hand, and keep still
let AV = null;
const AV_X = [106, 92, 78, 63, 50];                                   // peeping in at the edge, and four shy hops closer
function meetVisitor(k, v, from) {
  if (!bigReady() || MG) return;
  const w = bigArt({id: 'visitor', kind: k, coat: v.coat, baby: false, name: `A wild ${kinWord(k)}`, scene: 'arch'});
  AV = {k, v, w, from, P: bigPose(), x: AV_X[0], step: 0, hopT: -9, held: 0, s: 'shy', hand: null};
  PART.length = GLINTS.length = 0;
  mgStart({k: 'meet', cu: {w: 96, h: 124, place: `Here to meet your ${friendName(k).toLowerCase()}`, panel: 192}, how: 'Hold out your hand and keep still. Let it come to you…',
    under: () => { bigScene('arch'); bigShadow(AV.x, 106, 27); }, items: archItems, fx: archFx, tick: archTick,
    tap(x, y) { AV.hand = [x, y]; AV.still = G.t; if (AV.s === 'shy' && G.t > AV.hopT + .8) archStep(); },
    drag(x, y) { if (AV.hand && Math.hypot(x - AV.hand[0], y - AV.hand[1]) > 7) AV.still = G.t; AV.hand = [x, y]; },
    drop() {}, abort() { if (AV && AV.s === 'name') FAM_.nap = G.t + 60; AV = null; }});    // left at the name: it asks again in a while, or when she taps it
  ckPanel({hearts: ''});
  rxSound('rustle', {k: .8});
}
function archStep() {
  const M = AV;
  M.step++; M.fx0 = M.x; M.hopT = G.t; M.still = G.t;
  jump(M.P); feel(M.P, 'perk', .5); feel(M.P, 'busy', .8);
  rxSound(M.step % 2 ? 'sniff' : 'boop', {k: .6}); ckNote(M.step - 1);
  if (M.step >= AV_X.length - 1) { M.s = 'there'; setTimeoutGame(archHello, .6); return; }
  cuHow([null, 'A nose. Then two eyes…', 'A little closer. Sniff, sniff…', 'It’s nearly brave enough…'][M.step] || '');
}
function archTick(dt) {
  const M = AV;
  if (!M) return;
  poseTick(M.P, dt, M.w);
  const k = Math.min(1, (G.t - M.hopT) / .34);
  if (M.step) M.x = M.fx0 + (AV_X[M.step] - M.fx0) * k;
  if (M.s === 'shy') {
    M.P.look = 'left'; M.P.lookTill = G.t + .2;
    if (!MGP) M.hand = null;
    else if (G.t - M.still > .95 && G.t > M.hopT + .9) archStep();
  }
}
function archHello() {                                                     // nose to palm
  const M = AV;
  if (!M) return;
  const C = coatOf(M.k, M.v.coat);
  M.v.sniffed = true; persist();
  M.w.voice(); ckJingle('item');
  feel(M.P, 'love', 1.8); feel(M.P, 'busy', 1.8); jump(M.P, 2); heartsAt(48, 34, 5); glints(48, 60, 6, 30);
  ckPanel({hearts: `<span class="stamp ${C.tier}">${TIER_NAME[C.tier]}</span>`, form: ckBtns([['mt-no', 'Not today', 1], ['mt-yes', 'Welcome!']])});
  $('#cu-place').textContent = `A wild ${kinWord(M.k)}, ${C.name.toLowerCase()} coat`;
  CU.hintUntil = 0; cuHow(sniffLine(M.k, M.v));
  M.s = 'ask';
  $('#mt-no').addEventListener('click', () => { const k = M.k; M.v.gone = true; persist(); mgAbort(); say(`It understands. Another ${kinWord(k)} will come by tomorrow.`, 3); });
  $('#mt-yes').addEventListener('click', archWelcome);
}
function archWelcome() {
  const M = AV;
  if (!M || M.s !== 'ask') return;
  M.s = 'name';
  const K = moveIn(M.k, M.v);
  jump(M.P, 3); feel(M.P, 'joy', 3); hearts.push({x: 48, y: 36, t: G.t}); M.w.voice();
  archName(K);
}
function archName(K) {
  const M = AV;
  $('#cu-place').textContent = 'Welcome home';
  cuHow(`What will you call your ${friendName(M.k).toLowerCase()}’s partner?`);
  ckNameForm(M.k, 'Its name', 'That’s its name', name => {
    K.name = name; persist();
    const k = M.k, from = M.from;
    feel(M.P, 'love', 1.4); jump(M.P, 2);
    mgEnd(); AV = null;
    if (from) { FAM_.walk[K.id] = {from, to: FAM_AT[k].mate, t0: G.t, d: 3.2}; hearts.push({x: from[0], y: from[1] - 22, t: G.t}); }
    setTimeoutGame(() => toast(`${name} moved in!`, `Whenever you like, sit down with the ${friendName(k).toLowerCase()} and tap Supper: supper for two, just for them.`, `coat_${k}_${K.coat}`), 1);
  });
}
// a game closed before it had a name: here it is again, still waiting
function mateName(k) {
  const K = kinOf(famHome(k).mate);
  if (!bigReady() || MG) return;
  meetVisitor(k, {coat: K.coat, genes: K.genes}, null);
  AV.x = AV_X[4]; AV.step = 0; AV.s = 'name';
  archName(K);
}
function archItems(items) {
  items.push([106, () => bigDraw(AV.w, AV.x, 106, poseOf(AV.P, AV.w))]);
}
function archFx(t) {
  drawParts(); drawGlints();
  const M = AV;
  if (M.s !== 'shy' && M.s !== 'there') return;
  if (M.hand) {                                                          // her hand, out in front of it, a ring filling while she keeps still
    const [x, y] = M.hand, k = Math.min(1, (t - Math.max(M.still, M.hopT)) / .95);
    if (MGP && M.s === 'shy') { ctx.globalAlpha = .8; ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), 12, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
    return;
  }
  const k = (t % 2.6); bigSprite('ck_hand', 34, 88 + Math.round(Math.sin(k * 2.4)), Math.min(1, k * 3, (2.6 - k) * 3) * .95);
}

// ------------------------------------------------------------------ supper for two
let SU = null;
const SUP_AT = [41, 119], SUP_Y = 117, SUP_ROUND = [2, 3, 4], SUP_COL = ['pink', 'gold', 'blue', 'mint', 'lilac'], SUP_LIGHTS = 9;
const SUP_SLOT = [[13, 44], [40, 42], [28, 64], [56, 60]];
const supBulb = i => { const u = (i + .5) / SUP_LIGHTS, x = 5 + u * 149; return [x, 20 + 9 * 4 * u * (1 - u) * .8]; };
function supper(k) {
  const H = famHome(k);
  if (!H || !canNest(k) || !bigReady() || MG) return;
  const a = bigWho(k), b = bigWho(H.mate);
  PART.length = GLINTS.length = 0;
  SU = {k, a, b, A: bigPose(), B: bigPose(), s: 'choose', food: null, lit: 0, litAt: [], round: -1, halves: [], whole: [], grab: null, sel: null, close: 0, t: G.t};
  mgStart({k: 'supper', cu: {w: 160, h: 132, place: 'Supper for two', panel: 196}, how: '',
    under: supUnder, items: supItems, fx: supFx, tick: supTick, tap: supTap, drag: supDrag, drop: supDrop, abort: supLeave});
  supChoose();
}
function supChoose() {
  const S = SU, list = [{i: 'biscuit'}].concat(foodsInBag(S.a)), i = S.food, fav = i && loves(S.k, i), dish = i && isDish(i);
  const top = $('#cu-tray').scrollLeft;
  ckPanel({tray: list.map(o => foodChip(o, o.i === i)).join(''), form: `<button class="btn" id="sp-serve"${i ? '' : ' disabled'}>${i ? 'Lay the table' : 'Tap something tasty'}</button>`});
  $('#cu-card').classList.add('both');
  $('#cu-tray').scrollLeft = top;
  cuHow(!i ? 'What shall they share? Favourites can bring twins. Home cooking, a rare coat.'
    : fav && dish ? 'You cooked it, and it’s a favourite! A rare coat, or twins, or both.' : dish ? 'You cooked it yourself! A rare coat is likelier tonight.'
    : fav ? 'Oh, look at their faces. A favourite! Twins are likelier tonight.' : i === 'biscuit' ? 'Simple, sweet, and just enough for two.' : `${cap(itemName(i, 1))} for two. That’ll do very nicely.`);
  $('#cu-tray').querySelectorAll('[data-food]').forEach(el => el.addEventListener('click', () => {
    if (!SU || SU.s !== 'choose') return;
    S.food = el.dataset.food; giftImg(foodIcon(S.food)); rxSound('pop', {k: .6});
    for (const P of [S.A, S.B]) { feel(P, loves(S.k, S.food) ? 'wow' : 'joy', .8); P.nod = 2; }
    supChoose();
  }));
  $('#sp-serve').addEventListener('click', supServe);
}
function supServe() {
  const S = SU;
  if (!S || S.s !== 'choose' || !S.food) return;
  const i = S.food;
  if (i !== 'biscuit') {
    take(i, 1);
    if (loves(S.k, i)) { const T = trustOf(S.k); (T.fav = T.fav || {})[FOOD_FISH.includes(i) && favOf(S.k).includes('anyfish') ? 'anyfish' : i] = 1; }
  }
  supNest(i);                                                             // it's settled now, whatever happens next
  S.s = 'eat'; S.eat = G.t + .3; S.bites = 0;
  ckPanel({}); cuHow('Nose to nose, sharing every bite…');
}
// tonight they'll nest (families.js: hatch, at sunrise)
function supNest(food) {
  famHome(SU.k).brood = {at: sixAm(), from: clockNow(), fav: loves(SU.k, food) ? 1 : 0, dish: isDish(food) ? 1 : 0};
  persist();
}
function supRound() {
  const S = SU;
  S.round++;
  const n = SUP_ROUND[S.round], cols = SUP_COL.slice().sort(() => Math.random() - .5).slice(0, n), order = cols.slice().sort(() => Math.random() - .5);
  const mk = (c, i, side) => { const [sx, sy] = SUP_SLOT[i]; return {c, side, at: [side === 'l' ? sx : 160 - sx, sy], from: [SUP_AT[side === 'l' ? 0 : 1], SUP_Y - 44], t: G.t + i * .18, x: 0, y: 0, ph: Math.random() * 6, shake: -9}; };
  S.halves = cols.map((c, i) => mk(c, i, 'l')).concat(order.map((c, i) => mk(c, i, 'r')));
  if (S.round === 1) cuHow('That’s it. Three more…');
  if (S.round === 2) cuHow('Oh, now they’re really in love. Four!');
  rxSound('pop', {k: .5}); setTimeoutGame(() => rxSound('pop', {k: .5}), .2);
}
const supHalf = (x, y, skip) => { let b = null, d = 15; for (const h of SU.halves) { if (h === skip || G.t < h.t + .3) continue; const e = Math.hypot(x - h.x, y - h.y); if (e < d) { d = e; b = h; } } return b; };
function supTap(x, y) {
  const S = SU;
  if (!S || S.s !== 'hearts') return;
  const h = supHalf(x, y);
  if (!h) { S.sel = null; return; }
  if (S.sel && S.sel !== h && S.sel.side !== h.side) { supTry(h, S.sel); return; }
  S.sel = S.grab = h; h.gx = x - h.x; h.gy = y - h.y; h.bumped = null;
  rxSound('tick', {k: .7});
}
function supDrag(x, y) {
  const S = SU, h = S && S.grab;
  if (!h || !S.halves.includes(h)) return;
  h.held = true; h.x = x - h.gx; h.y = y - h.gy - 3;
  const o = supHalf(h.x, h.y, h);
  if (o && o.side !== h.side && Math.hypot(o.x - h.x, o.y - h.y) < 13) { if (o !== h.bumped) supTry(h, o); } else h.bumped = null;
}
function supDrop() { const S = SU; if (S && S.grab) { S.grab.held = false; S.grab.back = G.t; S.grab.bx = S.grab.x; S.grab.by = S.grab.y; S.grab = null; } }
function supTry(a, b) {
  const S = SU;
  if (a.c !== b.c) {                                                      // not that one: a soft little bump
    a.shake = b.shake = G.t; a.bumped = b; S.sel = null; rxSound('boop', {k: .7});
    if (!save.tut.sp_col) { save.tut.sp_col = 1; cuHint('Two halves of the same colour make a whole.', 3); }
    return;
  }
  S.halves = S.halves.filter(h => h !== a && h !== b);
  S.sel = S.grab = null;
  const i = S.lit++;
  S.whole.push({c: a.c, from: [(a.x + b.x) / 2, (a.y + b.y) / 2], to: supBulb(i), i, t: G.t});
  ckNote(i % 8); rxSound('heart', {k: .7});
  for (const P of [S.A, S.B]) { feel(P, 'joy', 1); jump(P); }
  if (S.lit % 3 === 0) S.a.voice();
  S.close = S.lit / SUP_LIGHTS;
  if (!S.halves.length) { if (S.round < SUP_ROUND.length - 1) setTimeoutGame(() => { if (SU === S) supRound(); }, 1); else setTimeoutGame(() => { if (SU === S) supFinale(); }, 1.1); }
}
function supFinale() {
  const S = SU, M = kinOf(famHome(S.k).mate);
  S.s = 'love'; S.loveT = G.t;
  for (const P of [S.A, S.B]) { feel(P, 'love', 3); feel(P, 'busy', 99); P.nodTo = 2; jump(P, 2); }
  ckJingle('done');
  for (let i = 0; i < 12; i++) hearts.push({x: 56 + (i * 31) % 50, y: 64 + (i * 13) % 22, t: G.t + i * .16});
  glints(80, 50, 12, 60);
  $('#cu-place').textContent = 'Under the lights';
  cuHow(`${cap(theFriend(S.k))} and ${M.name} curl up together. Something wonderful by sunrise…`);
  ckPanel({form: ckBtns([['sp-stay', 'Stay up', 1], ['sp-sleep', 'Off to bed']])});
  $('#sp-stay').addEventListener('click', () => { mgEnd(); SU = null; });
  $('#sp-sleep').addEventListener('click', () => { mgEnd(); SU = null; sleepUntil(sixAm()); });
  S.s = 'done';
}
function supLeave() {
  const S = SU;
  SU = null; PART.length = GLINTS.length = 0;
  if (S && S.s !== 'choose') setTimeoutGame(() => toast('Snug for the night', `${cap(theFriend(S.k))} and ${kinOf(famHome(S.k).mate).name} curl up in the nest. Something wonderful by sunrise…`, 'nest'), .5);
}
function supTick(dt) {
  const S = SU;
  if (!S) return;
  S.A.leanTo = 1 + S.close * 1.6; S.B.leanTo = -1 - S.close * 1.6;
  for (const [P, w] of [[S.A, S.a], [S.B, S.b]]) poseTick(P, dt, w);
  if (S.s === 'eat' && G.t > S.eat) {
    const k = (G.t - S.eat) / .55, n = Math.floor(k) + 1;
    if (n > S.bites && n <= 4) {
      S.bites = n; const P = n % 2 ? S.A : S.B;
      feel(P, 'bite', .15); P.nod = 4; rxSound('munch', {k: .5});
      setTimeoutGame(() => feel(P, 'chew', .5), .15);
      for (let i = 0; i < 4; i++) toss({x: 80 + (Math.random() - .5) * 10, y: 104, vx: (Math.random() - .5) * 40, vy: -22, g: 130, life: .6, c: i % 2 ? '#e8b060' : '#c9853f'});
    }
    if (k > 4.6) {
      S.s = 'hearts'; for (const P of [S.A, S.B]) { feel(P, 'love', 1.6); jump(P, 2); }
      S.a.voice(); setTimeoutGame(() => { if (SU === S) S.b.voice(); }, .3);
      cuHow('Their hearts are in halves! Drag each half to the one that matches.');
      supRound();
    }
  }
  for (const h of S.halves) {
    if (h.held) continue;
    const k = Math.max(0, Math.min(1, (G.t - h.t) / .7)), sway = S.round > 1 ? 5 : 2;
    let [x, y] = arc(h.from, h.at, ease(k), 8);
    x += Math.sin(G.t * .9 + h.ph) * sway * k; y += Math.sin(G.t * 1.7 + h.ph) * 2 * k;
    if (h.back) { const b = Math.min(1, (G.t - h.back) / .25); x = h.bx + (x - h.bx) * b; y = h.by + (y - h.by) * b; if (b >= 1) h.back = 0; }
    h.x = x; h.y = y;
  }
}
function supUnder() {
  const S = SU;
  bigScene('supper');
  let lx = 5, ly = 19;                                                   // the string, and its lights
  for (let x = 5; x <= 154; x++) { const u = (x - 5) / 149, y = Math.round(19 + 9 * 4 * u * (1 - u) * .8); dot(x, y, '#4a3550'); if (Math.abs(y - ly) > 1) dot(lx, y, '#4a3550'); lx = x; ly = y; }
  for (let i = 0; i < SUP_LIGHTS; i++) {
    const [x, y] = supBulb(i), on = S.litAt[i] && G.t > S.litAt[i];
    if (on) cuGlow(x, y + 5, S.s === 'done' ? 19 : 15, (S.s === 'done' ? .34 : .4) + .06 * Math.sin(G.t * 3 + i), '255,206,96');
    bigSprite(on ? 'ck_bulb_on' : 'ck_bulb', Math.round(x) - 2, Math.round(y));
  }
  const c = Math.round(S.close * 7);
  bigShadow(SUP_AT[0] + c, SUP_Y, 26); bigShadow(SUP_AT[1] - c, SUP_Y, 26);
}
function supItems(items) {
  const S = SU, c = Math.round(S.close * 7);
  items.push([SUP_Y, () => { bigDraw(S.a, SUP_AT[0] + c, SUP_Y, Object.assign(poseOf(S.A, S.a), {flip: true})); bigDraw(S.b, SUP_AT[1] - c, SUP_Y, poseOf(S.B, S.b)); }]);
  if (S.food && (S.s === 'choose' || S.s === 'eat')) items.push([SUP_Y + 5, () => {
    const im = giftImg(foodIcon(S.food));
    if (!im) return;
    const w = im.width, h = im.height, left = 1 - Math.min(1, S.bites / 4 || 0), top = Math.round(h * (1 - left));
    bigShadow(80, 121, 10, .16);
    if (left > 0) ctx.drawImage(im, 0, top, w, h - top, Math.round(80 - w / 2), 121 - h + top, w, h - top);
  }]);
}
function supFx(t) {
  const S = SU;
  drawParts();
  for (const h of S.halves) {
    if (t < h.t) continue;
    const s = t - h.shake < .3 ? Math.round(Math.sin(t * 50) * 2) : 0, on = h.held || h === S.sel;
    if (on) cuGlow(h.x, h.y, 13, .5, '255,246,210');
    bigSprite(`ck_${h.side}_${h.c}`, Math.round(h.x - 8 + s), Math.round(h.y - 7 - (on && !h.held ? Math.abs(Math.sin(t * 6)) * 2 : 0)), Math.min(1, (t - h.t) * 4));
  }
  for (let i = S.whole.length - 1; i >= 0; i--) {                        // a whole heart, off to light the next lantern
    const w = S.whole[i], k = (t - w.t - .35) / .6;
    if (k >= 1) { S.litAt[w.i] = t; glints(w.to[0], w.to[1] + 5, 3, 7); rxSound('chime', {k: .6}); S.whole.splice(i, 1); continue; }
    const [x, y] = k <= 0 ? w.from : arc(w.from, w.to, ease(k), 12), pop = k <= 0 ? Math.round(Math.sin((t - w.t) / .35 * Math.PI) * 2) : 0;
    bigSprite('ck_w_' + w.c, Math.round(x - 8), Math.round(y - 7 - pop), k > .7 ? 1 - (k - .7) / .3 : 1);
  }
  drawGlints();
  if (S.s === 'hearts' && S.round === 0 && !MGP && t - S.eat > 6) {       // the first time, a hand shows how
    const l = S.halves.find(h => h.side === 'l'), r = l && S.halves.find(h => h.side === 'r' && h.c === l.c), k = (t % 2.4) / 1.6;
    if (r && k < 1.3) { const f = ease(Math.min(1, k)); bigSprite('ck_hand', Math.round(l.x + (r.x - l.x) * f - 2), Math.round(l.y + (r.y - l.y) * f + 3), Math.min(1, k * 5, (1.3 - k) * 5) * .95); }
  }
}

// ------------------------------------------------------------------ the nest at sunrise
let DN = null;
const DN_Y = 101;
function nestScene(k, named) {
  const H = famHome(k);
  if (!H || !H.hatch || !bigReady() || MG) return;
  const kids = H.hatch.ids.map(kinOf).filter(Boolean), n = kids.length, r = famRng(hashStr(kids[0].id + 'straw'));
  PART.length = GLINTS.length = 0;
  DN = {k, H, t: G.t, s: 'straw', straw: [], kids: kids.map((K, i) => {
    const w = bigWho(K.id, {baby: true}), P = bigPose();
    P.asleep = true;
    return {K, w, P, x: n > 1 ? 27 + i * 42 : 48, shown: !!named, i};
  })};
  if (named) { for (const b of DN.kids) b.P.asleep = false; DN.s = 'name'; }
  else {
    H.hatch.seen = true; persist();
    for (const b of DN.kids) for (const [dx, dy] of [[-9, -2], [9, -2], [0, -9], [-10, -17], [10, -18], [0, -27], [-2, -37]]) DN.straw.push({x: b.x + dx, y: DN_Y - 8 + dy, hp: 13, pic: 'ck_straw' + Math.floor(r() * 4), b, shake: 0});
  }
  mgStart({k: 'nest', cu: {w: 96, h: 124, place: 'At sunrise', panel: 192}, how: 'Shh… something’s wriggling. Brush the straw away!',
    under: dawnUnder, items: dawnItems, fx: dawnFx, tick: dawnTick,
    tap(x, y) { DN.lx = x; DN.ly = y; dawnBrush(x, y, 7); }, drag(x, y) { dawnBrush(x, y, Math.min(14, Math.hypot(x - (DN.lx ?? x), y - (DN.ly ?? y)))); DN.lx = x; DN.ly = y; }, drop() {},
    abort() { DN = null; FAM_.nap = G.t + 60; }});
  ckPanel({hearts: ''});
  if (named) dawnName();
}
function dawnBrush(x, y, d) {
  const S = DN;
  if (!S || S.s !== 'straw') return;
  S.moved = G.t;
  for (const s of S.straw.slice()) {
    if (Math.abs(x - s.x) > 16 || Math.abs(y - s.y) > 11) continue;
    s.hp -= d; s.shake = G.t + .12;
    if (s.hp > 0) continue;
    S.straw.splice(S.straw.indexOf(s), 1);
    toss({pic: s.pic, x: s.x, y: s.y, vx: (x < s.x ? 1 : -1) * (26 + Math.random() * 24) * (Math.random() < .3 ? -1 : 1), vy: -44 - Math.random() * 20, g: 150, life: .8});
    rxSound('rustle', {k: .7});
    if (!S.straw.some(o => o.b === s.b)) dawnShow(s.b);
    else if (Math.random() < .35) { s.b.P.hopT = G.t; rxSound('squeak', {k: .4}); }
    break;
  }
}
function dawnShow(b) {
  const S = DN, K = b.K, C = coatOf(S.k, K.coat);
  b.shown = true; b.P.asleep = false; b.T = G.t;
  feel(b.P, 'wow', .7); feel(b.P, 'busy', 2); setTimeoutGame(() => { if (DN === S) { feel(b.P, 'joy', 2); jump(b.P, 2); } }, .7);
  heartsAt(b.x, 48, 4); glints(b.x, DN_Y - 26, C.tier === 'common' ? 5 : 12, 22); ckJingle(C.tier === 'common' ? 'done' : 'rescue');
  setTimeoutGame(() => b.w.voice(), .3);
  const a = /^[AEIOU]/.test(C.name) ? 'An' : 'A';
  cuHint(`${a} ${C.name.toLowerCase()} ${KIT_WORD[S.k]}!${K.isNew ? ' You’ve never seen that coat before.' : ''}${K.sky ? ` It’s the colour of ${SKY_WORD[K.sky]}.` : ''}${K.coat === 'bloom' ? ' It has the Everbloom’s own blossoms!' : ''}`, 99);
  if (S.kids.every(o => o.shown)) { S.s = 'look'; setTimeoutGame(() => { if (DN === S) { S.s = 'name'; dawnName(); } }, 2.6); }
}
function dawnName() {
  const S = DN, b = S.kids.find(o => !o.K.name);
  if (!b) { dawnDone(); return; }
  const C = coatOf(S.k, b.K.coat), M = kinOf(S.H.mate);
  S.on = b; jump(b.P, 2); feel(b.P, 'joy', 1.5);
  $('#cu-place').textContent = S.kids.length > 1 ? `Little one ${b.i + 1} of ${S.kids.length}` : 'The little one';
  CU.hintUntil = 0; cuHow(b.i ? `And the ${C.name.toLowerCase()} one?` : `${cap(theFriend(S.k))} and ${M.name} are so proud. What will you call it?`);
  ckNameForm(S.k, 'Its name', 'That’s its name', name => { b.K.name = name; persist(); feel(b.P, 'love', 1.6); jump(b.P, 2); b.w.voice(); hearts.push({x: b.x, y: 46, t: G.t}); dawnName(); });
}
function dawnDone() {
  const S = DN, k = S.k;
  mgEnd(); DN = null;
  birthDone(k);
}
function dawnTick(dt) {
  const S = DN;
  if (!S) return;
  for (const b of S.kids) {
    poseTick(b.P, dt, b.w);
    if (!b.shown && G.t > (b.wrig || 0)) { b.wrig = G.t + 1.2 + Math.random(); b.P.hopT = G.t; for (const s of S.straw) if (s.b === b) s.shake = G.t + .3; if (Math.random() < .5) rxSound('squeak', {k: .35}); }
  }
}
function dawnUnder() {
  bigScene(KIND_SCENE[DN.k]);
  bigShadow(48, 113, 45, .2);
  bigSprite('ck_nest_back', 1, 70);
}
function dawnItems(items) {
  const S = DN;
  items.push([DN_Y, () => {
    for (const b of S.kids) if (b.shown || S.straw.filter(s => s.b === b).length < 6) bigDraw(b.w, b.x, DN_Y, poseOf(b.P, b.w));
    for (const s of S.straw) { const [w, h] = bigSize(s.pic), k = s.shake > G.t ? Math.round(Math.sin(G.t * 50)) : 0; bigSprite(s.pic, s.x - w / 2 + k, s.y - h / 2 - (k ? 1 : 0)); }
    bigSprite('ck_nest_front', 1, 79);
  }]);
}
function dawnFx(t) {
  drawParts(); drawGlints();
  const S = DN, idle = t - (S.moved || S.t + .4) - 1.6;
  if (S.s === 'straw' && idle > 0 && !MGP && S.straw.length) { const s = S.straw[S.straw.length - 1], k = idle % 2.8; bigSprite('ck_hand', Math.round(s.x + Math.sin(k * 5) * 12 - 4), Math.round(s.y), Math.min(1, k * 3, (2.8 - k) * 3) * .95); }
}
