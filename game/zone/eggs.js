'use strict';
// The Everbloom's eggs, close up. Three little scenes, and nothing to buy or fetch:
//   the treat   dusk under the tree, a blanket, and one friend. She shares anything
//               from her bag (a favourite hatches sooner; something she cooked, a
//               rarer coat), and then the friend's heart and the tree's drift down in
//               halves, and she puts them back together. Every whole one lights a
//               lantern, and when they're all lit there's an egg in the roots
//   the egg     while it's warming she can sit with it: rub it warm, or knock on the
//               shell and count what comes back
//   hatching    she brushes the petals off, helps it with a tap or two, and out it
//               comes with a bit of shell on its head. Then she names it
// Nothing here can fail, and leaving halfway keeps whatever's already happened.
// families.js keeps who's who; cuddle.js draws the animals. Loaded after cuddle.js.

// ------------------------------------------------------------------ a name, in the panel under the animal
function ckNameForm(k, ph, label, done) {
  ckPanel({form: nameBox(k, ph) + `<button class="btn" id="ck-named">${label}</button>`});
  bindNames($('#cu-extra'));
  $('#ck-named').addEventListener('click', () => { const n = nameFrom(); if (n) done(n); });
}
const ckBtns = bs => `<div class="row2">${bs.map(([id, label, ghost]) => `<button class="btn${ghost ? ' ghost' : ''}" id="${id}">${label}</button>`).join('')}</div>`;

// ------------------------------------------------------------------ a treat for two, under the tree
let TS = null;
const SUP_AT = [46, 117], SUP_ROUND = [2, 3, 4], SUP_COL = ['pink', 'gold', 'blue', 'mint', 'lilac'], SUP_LIGHTS = 9, HOLLOW = [117, 104];
const SUP_SLOT = [[13, 44], [40, 42], [28, 64], [56, 60]];
const supBulb = i => { const u = (i + .5) / SUP_LIGHTS, x = 5 + u * 149; return [x, 20 + 9 * 4 * u * (1 - u) * .8]; };
function treat(k) {
  if (!canTreat(k) || eggOf() || MG) return;
  if (!bigReady()) { artWait('big', () => treat(k), () => true); return; }
  PART.length = GLINTS.length = 0;
  TS = {k, a: bigWho(k), A: bigPose(), s: 'choose', food: null, lit: 0, litAt: [], round: -1, halves: [], whole: [], grab: null, sel: null, t: G.t, glow: .3};
  mgStart({k: 'treat', cu: {w: 160, h: 132, place: 'Under the Everbloom', panel: 196}, how: '',
    under: treatUnder, items: treatItems, fx: treatFx, tick: treatTick, tap: supTap, drag: supDrag, drop: supDrop, abort: treatLeave});
  treatChoose();
}
function treatChoose() {
  const S = TS, list = [{i: 'biscuit'}].concat(foodsInBag(S.a)), i = S.food, fav = i && loves(S.k, i), dish = i && isDish(i), first = !famS().eggs;      // (the very first egg's a quick one, whatever they share)
  const top = $('#cu-tray').scrollLeft;
  ckPanel({tray: list.map(o => foodChip(o, o.i === i)).join(''), form: `<button class="btn" id="sp-serve"${i ? '' : ' disabled'}>${i ? 'Share it' : 'Tap something tasty'}</button>`});
  $('#cu-card').classList.add('both');
  $('#cu-tray').scrollLeft = top;
  cuHow(!i ? `What will you share? Anything will do. ${first ? 'H' : 'A favourite hatches sooner, and h'}ome cooking helps with rare coats.`
    : fav && dish ? `You cooked it, and it’s a favourite! ${first ? 'Your first egg takes about ten minutes, and it might be a rare one.' : 'A quick egg, and maybe a rare one.'}` : dish ? 'You cooked it yourself! A rare coat is likelier.'
    : fav ? first ? 'A favourite! Your first egg takes about ten minutes.' : 'Oh, look at that face. A favourite! This one will hatch sooner.' : i === 'biscuit' ? 'Simple, sweet, and just enough for two.' : `${cap(itemName(i, 1))} for two. That’ll do very nicely.`);
  $('#cu-tray').querySelectorAll('[data-food]').forEach(el => el.addEventListener('click', () => {
    if (!TS || TS.s !== 'choose') return;
    S.food = el.dataset.food; giftImg(foodIcon(S.food)); rxSound('pop', {k: .6});
    feel(S.A, loves(S.k, S.food) ? 'wow' : 'joy', .8); S.A.nod = 2;
    treatChoose();
  }));
  $('#sp-serve').addEventListener('click', treatServe);
}
function treatServe() {
  const S = TS;
  if (!S || S.s !== 'choose' || !S.food) return;
  const i = S.food;
  if (i !== 'biscuit') {
    take(i, 1);
    if (loves(S.k, i)) { const T = trustOf(S.k); (T.fav = T.fav || {})[FOOD_FISH.includes(i) && favOf(S.k).includes('anyfish') ? 'anyfish' : i] = 1; }
  }
  S.first = !famS().eggs; S.egg = layEgg(S.k, i);                          // it's settled now, whatever happens next
  S.s = 'eat'; S.eat = G.t + .3; S.bites = 0;
  ckPanel({}); cuHow('A bite for you, a bite for me…');
}
function supRound() {
  const S = TS;
  S.round++;
  const n = SUP_ROUND[S.round], cols = SUP_COL.slice().sort(() => Math.random() - .5).slice(0, n), order = cols.slice().sort(() => Math.random() - .5);
  const mk = (c, i, side) => { const [sx, sy] = SUP_SLOT[i], l = side === 'l'; return {c, side, at: [l ? sx : 160 - sx, sy], from: l ? [SUP_AT[0], SUP_AT[1] - 44] : [92 + i * 17, 14], t: G.t + i * .18, x: 0, y: 0, ph: Math.random() * 6, shake: -9}; };
  S.halves = cols.map((c, i) => mk(c, i, 'l')).concat(order.map((c, i) => mk(c, i, 'r')));
  if (S.round === 1) cuHow('That’s it. The tree’s humming! Three more…');
  if (S.round === 2) cuHow('Oh, listen to it. Four!');
  rxSound('pop', {k: .5}); setTimeoutGame(() => rxSound('pop', {k: .5}), .2);
  setTimeoutGame(() => rxSound('rustle', {k: .5}), .1);
}
const supHalf = (x, y, skip) => { let b = null, d = 15; for (const h of TS.halves) { if (h === skip || G.t < h.t + .3) continue; const e = Math.hypot(x - h.x, y - h.y); if (e < d) { d = e; b = h; } } return b; };
function supTap(x, y) {
  const S = TS;
  if (!S || S.s !== 'hearts') return;
  const h = supHalf(x, y);
  if (!h) { S.sel = null; return; }
  if (S.sel && S.sel !== h && S.sel.side !== h.side) { supTry(h, S.sel); return; }
  S.sel = S.grab = h; h.gx = x - h.x; h.gy = y - h.y; h.bumped = null;
  rxSound('tick', {k: .7});
}
function supDrag(x, y) {
  const S = TS, h = S && S.grab;
  if (!h || !S.halves.includes(h)) return;
  h.held = true; h.x = x - h.gx; h.y = y - h.gy - 3;
  const o = supHalf(h.x, h.y, h);
  if (o && o.side !== h.side && Math.hypot(o.x - h.x, o.y - h.y) < 13) { if (o !== h.bumped) supTry(h, o); } else h.bumped = null;
}
function supDrop() { const S = TS; if (S && S.grab) { S.grab.held = false; S.grab.back = G.t; S.grab.bx = S.grab.x; S.grab.by = S.grab.y; S.grab = null; } }
function supTry(a, b) {
  const S = TS;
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
  feel(S.A, 'joy', 1); jump(S.A);
  if (S.lit % 3 === 0) S.a.voice();
  if (!S.halves.length) { if (S.round < SUP_ROUND.length - 1) setTimeoutGame(() => { if (TS === S) supRound(); }, 1); else setTimeoutGame(() => { if (TS === S) supFinale(); }, 1.1); }
}
// every lantern's lit: the light runs down into the roots, and there it is
function supFinale() {
  const S = TS;
  S.s = 'love'; S.loveT = G.t;
  feel(S.A, 'love', 1.6); feel(S.A, 'busy', 99); jump(S.A, 2);
  $('#cu-place').textContent = 'Shh… look at the roots';
  cuHow('All that light is running down into the roots…');
  rxSound('shimmer', {k: .7});
  setTimeoutGame(() => {
    if (TS !== S) return;
    S.s = 'egg'; S.eggT = G.t;
    ckJingle('done'); feel(S.A, 'wow', 1.4); S.A.lookTill = 0; jump(S.A, 2);
    glints(HOLLOW[0], HOLLOW[1] - 6, 14, 24); heartsAt(HOLLOW[0], 78, 5);
    setTimeoutGame(() => { if (TS === S) { S.a.voice(); feel(S.A, 'love', 99); } }, .9);
    $('#cu-place').textContent = 'An egg!';
    cuHow(`An egg! ${S.first ? 'Right there in the roots. It’ll hatch in about ten minutes, all by itself.' : `It’ll hatch in about ${aboutH(S.egg.need)}, all by itself.`}`);
    ckPanel({form: ckBtns([['sp-done', 'Leave it to dream', 1], ['sp-egg', 'Take a closer look']])});
    $('#sp-done').addEventListener('click', () => { mgEnd(); TS = null; });
    $('#sp-egg').addEventListener('click', () => { mgEnd(); TS = null; eggSit(); });
  }, 2);
}
function treatLeave() {
  const S = TS;
  TS = null; PART.length = GLINTS.length = 0;
  if (S && S.s !== 'choose' && S.s !== 'egg') setTimeoutGame(() => toast('An egg!', `It’s tucked in the roots of the Everbloom. Ready in about ${aboutH(eggLeft())}.`, `egg_${S.k}_${S.egg.coat}`), .5);
}
function treatTick(dt) {
  const S = TS;
  if (!S) return;
  if (S.s === 'love' || S.s === 'egg') { S.A.leanTo = 3; if (S.s === 'egg') { S.A.look = 'right'; S.A.lookTill = G.t + .3; } }
  poseTick(S.A, dt, S.a);
  const want = S.s === 'egg' ? .5 : S.s === 'love' ? .9 : .25 + .4 * S.lit / SUP_LIGHTS;
  S.glow += (want - S.glow) * Math.min(1, dt * 3);
  if (S.s === 'eat' && G.t > S.eat) {
    const k = (G.t - S.eat) / .55, n = Math.floor(k) + 1;
    if (n > S.bites && n <= 4) {
      S.bites = n;
      if (n % 2) { feel(S.A, 'bite', .15); S.A.nod = 4; setTimeoutGame(() => feel(S.A, 'chew', .5), .15); }
      rxSound('munch', {k: n % 2 ? .5 : .35});
      for (let i = 0; i < 4; i++) toss({x: 80 + (Math.random() - .5) * 10, y: 106, vx: (Math.random() - .5) * 40, vy: -22, g: 130, life: .6, c: i % 2 ? '#e8b060' : '#c9853f'});
    }
    if (k > 4.6) {
      S.s = 'hearts'; feel(S.A, 'love', 1.6); jump(S.A, 2); S.a.voice();
      cuHow('Its heart and the tree’s, in halves! Drag each half to the one that matches.');
      supRound();
    }
  }
  for (const h of S.halves) {
    if (h.held) continue;
    const k = Math.max(0, Math.min(1, (G.t - h.t) / .7)), sway = S.round > 1 ? 5 : 2;
    let [x, y] = arc(h.from, h.at, ease(k), h.side === 'l' ? 8 : -4);
    x += Math.sin(G.t * .9 + h.ph) * sway * k; y += Math.sin(G.t * 1.7 + h.ph) * 2 * k;
    if (h.back) { const b = Math.min(1, (G.t - h.back) / .25); x = h.bx + (x - h.bx) * b; y = h.by + (y - h.by) * b; if (b >= 1) h.back = 0; }
    h.x = x; h.y = y;
  }
  S.petals = S.petals || [];
  if (S.s !== 'choose' && Math.random() < dt * (S.s === 'love' ? 9 : 1.6) && S.petals.length < 30) S.petals.push({x: 70 + Math.random() * 90, y: 14, ph: Math.random() * 6, v: 9 + Math.random() * 8, c: ['#ffe8f0', '#fccde0', '#f0a8c8'][Math.floor(Math.random() * 3)]});
  for (const q of S.petals) q.y += q.v * dt;
  S.petals = S.petals.filter(q => q.y < 128);
}
function treatUnder() {
  const S = TS, done = S.s === 'love' || S.s === 'egg';
  bigScene('everbloom');
  cuGlow(HOLLOW[0], HOLLOW[1] - 4, 26, S.glow * (.8 + .12 * Math.sin(G.t * 2.6)), '255,190,120');
  let lx = 5, ly = 19;                                                   // the string, and its lights
  for (let x = 5; x <= 154; x++) { const u = (x - 5) / 149, y = Math.round(19 + 9 * 4 * u * (1 - u) * .8); dot(x, y, '#4a3550'); if (Math.abs(y - ly) > 1) dot(lx, y, '#4a3550'); lx = x; ly = y; }
  for (let i = 0; i < SUP_LIGHTS; i++) {
    const [x, y] = supBulb(i), on = S.litAt[i] && G.t > S.litAt[i];
    if (on) cuGlow(x, y + 5, done ? 19 : 15, (done ? .34 : .4) + .06 * Math.sin(G.t * 3 + i), '255,206,96');
    bigSprite(on ? 'ck_bulb_on' : 'ck_bulb', Math.round(x) - 2, Math.round(y));
  }
  bigShadow(SUP_AT[0], SUP_AT[1], 26);
}
const aboutH = s => s > 5400 ? `${Math.round(s / 3600)} hours` : `${Math.max(1, Math.round(s / 60))} minutes`;
const easeOutBack = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
function treatItems(items) {
  const S = TS;
  items.push([112, () => {
    bigSprite('ck_rootm_back', 93, 98);
    if (S.s === 'egg') {                                                   // up it comes, out of the petals
      const k = Math.min(1, (G.t - S.eggT) / .55), up = Math.round(22 * (1 - easeOutBack(k))), [w, h] = bigSize(`eggm_${S.k}_${S.egg.coat}`), rock = G.t - S.eggT > 1.5 && (G.t % 3) < .5 ? Math.round(Math.sin(G.t * 26)) : 0;
      ctx.save(); ctx.beginPath(); ctx.rect(80, 60, 80, 56); ctx.clip();
      bigSprite(`eggm_${S.k}_${S.egg.coat}`, HOLLOW[0] - w / 2 + rock, 117 - h + up);
      ctx.restore();
    }
    bigSprite('ck_rootm_front', 93, 104);
  }]);
  items.push([SUP_AT[1], () => bigDraw(S.a, SUP_AT[0], SUP_AT[1], Object.assign(poseOf(S.A, S.a), {flip: true}))]);
  if (S.food && (S.s === 'choose' || S.s === 'eat')) items.push([SUP_AT[1] + 5, () => {
    const im = giftImg(foodIcon(S.food));
    if (!im) return;
    const w = im.width, h = im.height, left = 1 - Math.min(1, S.bites / 4 || 0), top = Math.round(h * (1 - left));
    bigShadow(80, 123, 10, .16);
    if (left > 0) ctx.drawImage(im, 0, top, w, h - top, Math.round(80 - w / 2), 123 - h + top, w, h - top);
  }]);
}
function treatFx(t) {
  const S = TS;
  for (const q of S.petals || []) { const x = Math.round(q.x + Math.sin(t * 1.4 + q.ph) * 5), y = Math.round(q.y); dot(x, y, q.c); dot(x + 1, y, q.c); }
  drawParts();
  if (S.s === 'love') for (let i = 0; i < SUP_LIGHTS; i++) {              // the light, bead by bead, down into the hollow
    const k = (t - S.loveT - i * .1) / 1; if (k < 0 || k > 1) continue;
    const [x, y] = arc(supBulb(i), HOLLOW, ease(k), 6); cuGlow(x, y, 9, .7, '255,224,140'); dot(Math.round(x), Math.round(y), '#fff8dc');
  }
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

// ------------------------------------------------------------------ the egg, big, in its nest
const EGG_X = 48, EGG_Y = 102, WARM_EVERY = 3 * 3600e3, WARM_BY = 45 * 60;      // where its foot is; a good cuddle every three hours hatches it 45 minutes sooner
function drawEgg(e, dx = 0, o = {}) {
  const id = `egg_${e.k}_${e.coat}`, [w, h] = bigSize(id);
  const x = EGG_X - w / 2, y = EGG_Y - h - (o.hop || 0);
  ctx.save();
  if (dx) { const a = dx * .022; ctx.translate(EGG_X, EGG_Y); ctx.transform(1, 0, -a, 1, 0, 0); ctx.translate(-EGG_X, -EGG_Y); }                      // rocking: leaning from its foot
  bigSprite(id, x, y);
  if (o.crack) bigSprite('ck_crack' + o.crack, x, y);
  ctx.restore();
}
function rootsUnder(glow) {
  bigScene('roots');
  cuGlow(48, 84, 44, glow, '255,196,120');
  bigSprite('ck_root_back', 8, 77);
}
const shellLine = e => {
  const C = coatOf(e.k, e.coat), was = coatFound(e.k, e.coat);
  return C.tier === 'bloom' ? 'The tree’s own flowers, on the shell. Oh! You know what that means.' : C.tier === 'sky' ? `It was laid under ${SKY_WORD[C.sky] || 'an odd sky'}, and it shows.`
    : C.tier === 'rare' ? 'Little gold glints. There’s something rare in there!' : was ? 'The colours of the shell say who’s inside. Can you guess?' : 'You’ve never seen a shell like that. Who could it be?';
};
let ES = null;
function eggSit() {
  const e = eggOf();
  if (!e || !e.coat || MG) return;
  if (!bigReady()) { artWait('big', eggSit, () => true); return; }
  PART.length = GLINTS.length = 0;
  ES = {e, heat: 0, rock: 0, knocks: 0, knockT: 0, back: [], t: G.t, said: 0};
  mgStart({k: 'egg', cu: {w: 96, h: 124, place: '', panel: 178}, how: `${shellLine(e)} Rub it warm, or knock and listen.`,
    under: () => rootsUnder(.3 + .1 * Math.sin(G.t * 1.8) + ES.heat * .4), items: eggItems, fx: eggFx, tick: eggSitTick,
    tap(x, y) { ES.down = [x, y, G.t]; ES.lx = x; ES.ly = y; ES.moved = 0; },
    drag(x, y) { const d = Math.hypot(x - ES.lx, y - ES.ly); ES.lx = x; ES.ly = y; ES.moved += d; if (onEgg(x, y)) eggRub(x, y, Math.min(10, d)); },
    drop() { if (ES && ES.down && ES.moved < 5 && onEgg(ES.down[0], ES.down[1])) eggKnock(); if (ES) ES.down = null; },
    abort() { ES = null; }});
  eggPanel();
}
const onEgg = (x, y) => ((x - EGG_X) / 24) ** 2 + ((y - 77) / 29) ** 2 < 1;
function eggPanel() {
  $('#cu-place').textContent = eggReady() ? 'Any moment now!' : `Hatches in ${span(eggLeft())}`;
  ckPanel({hearts: ''});
}
function eggRub(x, y, d) {
  const S = ES;
  S.heat = Math.min(1, S.heat + d / 260); S.rock = Math.max(-1, Math.min(1, (x - EGG_X) / 20)) * 2;
  if (Math.random() < d * .02) { hearts.push({x, y: y - 6, t: G.t}); rxSound('purr', {k: .35}); }
  if (S.heat >= 1 && !S.warm) {
    S.warm = 1;
    const e = S.e, again = realNow() - (e.warm || 0) > WARM_EVERY;
    glints(48, 74, 10, 26); heartsAt(48, 44, 5); ckJingle('item'); S.jig = G.t;
    if (again && e.need - e.g > WARM_BY) { e.warm = realNow(); e.g += WARM_BY; persist(); cuHow('Toasty! It gave a happy little wriggle. It’ll be out a bit sooner now.'); }
    else cuHow('Toasty! It gave a happy little wriggle.');
    eggPanel();
  }
}
// knock on the shell, and count what comes back
function eggKnock() {
  const S = ES;
  S.knocks = Math.min(5, S.knocks + 1); S.knockT = G.t; S.back = []; S.jig = G.t;
  rxSound('tick', {k: .9});
}
function eggSitTick(dt) {
  const S = ES;
  if (!S) return;
  if (eggReady()) { const e = S.e; ES = null; mgEnd(); hatchScene(); return; }                       // it's time!
  if (!MGP) { S.heat = Math.max(0, S.heat - dt * .05); S.rock *= .9; }
  if (S.knocks && G.t - S.knockT > .8) { const n = S.knocks; S.knocks = 0; S.back = Array.from({length: n}, (_, i) => G.t + .15 + i * .3); S.n = n; S.reply = 1; }
  if (S.back.length && G.t > S.back[0]) {
    S.back.shift(); S.jig = G.t; rxSound('tick', {k: .7}); rxSound('squeak', {k: .15}); toss({x: 48 + (Math.random() - .5) * 26, y: 60, vx: 0, vy: -14, g: 0, life: .7, c: '#fff3c4'});
    if (!S.back.length) cuHow(S.n > 1 ? `${cap(NUMS[S.n])} knocks, and ${NUMS[S.n]} back! Somebody’s listening.` : 'Tap… Something in there tapped right back!');
  }
  if (Math.floor(G.t) !== S.sec) { S.sec = Math.floor(G.t); $('#cu-place').textContent = `Hatches in ${span(eggLeft())}`; }
}
const NUMS = ['no', 'one', 'two', 'three', 'four', 'five'];
function eggItems(items) {
  const S = ES;
  items.push([EGG_Y, () => {
    const j = S.jig && G.t - S.jig < .4 ? Math.sin((G.t - S.jig) * 34) * 4 * (1 - (G.t - S.jig) / .4) : 0, idle = (G.t % 5) < .5 ? Math.sin(G.t * 24) * 2 : 0;
    drawEgg(S.e, j + S.rock + idle);
    bigSprite('ck_root_front', 8, 86);
  }]);
}
function eggFx() {
  const S = ES;
  if (S.heat > 0) cuGlow(48, 76, 34, S.heat * .35, '255,170,120');
  drawParts(); drawGlints();
  if (!S.warm && !MGP && G.t - S.t > 3 && !S.knocks && !S.back.length && !S.reply) { const k = (G.t - S.t) % 3.4; bigSprite('ck_hand', Math.round(46 + Math.sin(k * 4) * 13), 74, Math.min(1, k * 3, (3.4 - k) * 3) * .95); }
}

// ------------------------------------------------------------------ out it comes
let HS = null;
const PETAL_AT = [[24, 88], [44, 92], [66, 89], [32, 74], [56, 76], [44, 60]];
function hatchScene(named) {                                             // named: a little one already out, still waiting for its name
  const e = eggOf();
  if ((!named && (!e || !e.coat)) || MG) return;
  if (!bigReady()) { artWait('big', () => hatchScene(named), () => true); return; }
  PART.length = GLINTS.length = 0;
  HS = {e, t: G.t, s: named ? 'name' : 'petals', petals: named ? [] : PETAL_AT.map(([x, y], i) => ({x, y, hp: 11, pic: 'ck_petals' + i % 4, shake: 0})), crack: 0, rock: 0, nextRock: G.t + 1};
  if (named) { HS.K = named; HS.w = bigWho(named.id); HS.P = bigPose(); }
  mgStart({k: 'hatch', cu: {w: 96, h: 124, place: named ? 'The little one' : 'It’s time!', panel: 192}, how: 'Something’s wriggling in there! Brush the petals away.',
    under: () => { rootsUnder(HS.s === 'petals' || HS.s === 'crack' ? .4 + .12 * Math.sin(G.t * 5) : .3); }, items: hatchItems, fx: hatchFx, tick: hatchTick,
    tap(x, y) { HS.lx = x; HS.ly = y; hatchTouch(x, y, 7, true); }, drag(x, y) { hatchTouch(x, y, Math.min(14, Math.hypot(x - (HS.lx ?? x), y - (HS.ly ?? y)))); HS.lx = x; HS.ly = y; }, drop() {},
    abort() { HS = null; FAM_.nap = G.t + 60; }});
  ckPanel({hearts: ''});
  if (named) hatchName();
}
function hatchTouch(x, y, d, tap) {
  const S = HS;
  if (!S) return;
  S.moved = G.t;
  if (S.s === 'petals') {
    for (const s of S.petals.slice().reverse()) {
      if (Math.abs(x - s.x) > 17 || Math.abs(y - s.y) > 11) continue;
      s.hp -= d; s.shake = G.t + .12;
      if (s.hp > 0) return;
      S.petals.splice(S.petals.indexOf(s), 1);
      toss({pic: s.pic, x: s.x, y: s.y, vx: (x < s.x ? 1 : -1) * (26 + Math.random() * 24), vy: -44 - Math.random() * 20, g: 150, life: .8});
      rxSound('rustle', {k: .7}); S.rock = 1; S.rockT = G.t;
      if (!S.petals.length) { S.s = 'crack'; cuHow('It’s pushing! Tap the egg to help it along.'); }
      return;
    }
    return;
  }
  if (S.s !== 'crack' || !tap || !onEgg(x, y) || G.t - (S.crackT || 0) < .4) return;
  S.crackT = G.t; S.rock = 1.6; S.rockT = G.t; S.crack++;
  for (let i = 0; i < 5; i++) toss({x: x + (Math.random() - .5) * 8, y, vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 20, g: 190, life: .7, c: i % 2 ? '#fff6e2' : '#e8cebe'});
  rxSound('crack', {k: .5 + S.crack * .12}); ckNote(S.crack * 2 - 1);
  if (S.crack < 4) cuHow(['', 'Tap… crack!', 'There’s a light in there. Again!', 'Nearly… One more!'][S.crack]);
  else hatchPop();
}
function hatchPop() {
  const S = HS, e = S.e, K = S.K = hatchEgg(), C = coatOf(K.kind, K.coat);
  S.s = 'pop'; S.popT = G.t; S.w = bigWho(K.id); S.P = bigPose(); S.cap = {on: true, x: 0, y: 0};
  FAM_.nap = G.t + 60;
  for (let i = 0; i < 12; i++) toss({x: 48 + (Math.random() - .5) * 30, y: 74, vx: (Math.random() - .5) * 110, vy: -70 - Math.random() * 40, g: 210, life: .9, c: ['#fff6e2', '#e8cebe', '#ffd9a0'][i % 3]});
  feel(S.P, 'wow', 1.2); feel(S.P, 'busy', 2.6); glints(48, 74, C.tier === 'common' ? 8 : 16, 28); heartsAt(48, 40, 4);
  ckJingle(C.tier === 'common' ? 'done' : 'rescue');
  setTimeoutGame(() => S.w.voice(), .35);
  cuHow(`Oh! Hello, you. It’s ${/^[AEIOU]/.test(C.name) ? 'an' : 'a'} ${C.name.toLowerCase()} ${KIT_WORD[K.kind]}!`);
  setTimeoutGame(() => {                                                   // the bit of shell on its head: a shake, and off it goes
    if (HS !== S) return;
    S.P.hopT = G.t; feel(S.P, 'joy', 2); jump(S.P, 2); S.cap.on = false; rxSound('boop', {k: .7});
    toss({pic: `egg_${K.kind}_${K.coat}_t`, x: 48, y: 101 + BIG.j.face[S.w.face].top - 2, vx: 46, vy: -58, g: 190, life: 1.1});
    if (K.isNew || C.tier !== 'common') cuHow(`${C.tier === 'bloom' ? 'It has the Everbloom’s own blossoms!' : K.sky ? `It’s the colour of ${SKY_WORD[K.sky]}.` : C.tier === 'rare' ? 'A rare coat!' : ''}${K.isNew ? ' You’ve never seen that coat before.' : ''}`.trim());
  }, 1.9);
  setTimeoutGame(() => { if (HS === S) { S.s = 'name'; hatchName(); } }, 4.6);
}
function hatchName() {
  const S = HS, K = S.K, C = coatOf(K.kind, K.coat);
  jump(S.P, 2); feel(S.P, 'joy', 1.5);
  $('#cu-place').textContent = `${C.name} ${KIT_WORD[K.kind]}`;
  CU.hintUntil = 0; cuHow('What will you call it?');
  ckNameForm(K.kind, 'Its name', 'That’s its name', name => {
    K.name = name; persist();
    feel(S.P, 'love', 1.6); jump(S.P, 2); S.w.voice(); heartsAt(48, 44, 5);
    ckPanel({hearts: `<span class="stamp ${C.tier}">${TIER_NAME[C.tier]}</span>`}); cuHow(`${name}. Yes, that’s just right.`);
    S.s = 'done';
    setTimeoutGame(() => {
      if (HS !== S) return;
      HS = null; mgEnd();
      setTimeoutGame(() => toast(`Welcome, ${name}!`, famS().n > 1 ? `Playing by the tree till it’s big. ${foundLine(K.kind)}` : 'It’ll play by the tree for three days, till it’s big. Tap it for a cuddle.', `kit_${K.kind}_${K.coat}`), .5);
    }, 1.8);
  });
}
const foundLine = k => { const n = coatsOf(k).length - coatsLeft(k); return n === coatsOf(k).length ? `That’s every ${kinWord(k)} coat there is!` : `${n} of ${coatsOf(k).length} ${kinWord(k)} coats found.`; };
function hatchTick(dt) {
  const S = HS;
  if (!S) return;
  if (S.P) poseTick(S.P, dt, S.w);
  if ((S.s === 'petals' || S.s === 'crack') && G.t > S.nextRock) { S.nextRock = G.t + 1.1 + Math.random() * .8; S.rock = 1.2; S.rockT = G.t; if (Math.random() < .6) rxSound('squeak', {k: .3}); }
}
function hatchItems(items) {
  const S = HS;
  items.push([EGG_Y, () => {
    if (S.s === 'petals' || S.s === 'crack') {
      const k = G.t - (S.rockT || -9), r = k < .5 ? Math.sin(k * 30) * 5 * S.rock * (1 - k / .5) : 0;
      drawEgg(S.e, r, {crack: Math.min(3, S.crack), hop: k < .2 && S.s === 'crack' ? Math.round(Math.sin(k / .2 * Math.PI) * 2) : 0});
    } else {
      const up = Math.min(1, (G.t - (S.popT ?? -9)) / .4), p = poseOf(S.P, S.w), y = 101 + Math.round((1 - easeOutBack(up)) * 16);
      bigDraw(S.w, 48, y, p);
      if (S.cap && S.cap.on) { const id = `egg_${S.K.kind}_${S.K.coat}_t`, [w] = bigSize(id); bigSprite(id, 48 - w / 2 + S.P.lean, y + BIG.j.face[S.w.face].top - 21 - p.hop + Math.round(Math.sin(G.t * 5))); }
      if (S.popT && G.t - S.popT < .25) { ctx.globalAlpha = 1 - (G.t - S.popT) / .25; cuGlow(48, 74, 60, .9, '255,244,210'); ctx.globalAlpha = 1; }
    }
    bigSprite('ck_root_front', 8, 86);
    for (const s of S.petals) { const [w, h] = bigSize(s.pic), k = s.shake > G.t ? Math.round(Math.sin(G.t * 50)) : 0; bigSprite(s.pic, s.x - w / 2 + k, s.y - h / 2 - (k ? 1 : 0)); }
  }]);
}
function hatchFx() {
  drawParts(); drawGlints();
  const S = HS, idle = G.t - (S.moved || S.t + .4) - 1.6;
  if (idle <= 0 || MGP) return;
  const k = idle % 2.8, a = Math.min(1, k * 3, (2.8 - k) * 3) * .95;
  if (S.s === 'petals' && S.petals.length) { const s = S.petals[S.petals.length - 1]; bigSprite('ck_hand', Math.round(s.x + Math.sin(k * 5) * 12 - 4), Math.round(s.y), a); }
  if (S.s === 'crack') bigSprite('ck_hand', 46, 76 + Math.round(Math.abs(Math.sin(k * 5)) * -4), a);
}
