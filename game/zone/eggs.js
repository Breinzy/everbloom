'use strict';
// The Everbloom's eggs, close up. Three little scenes at the tree itself, with the view zoomed
// right in (closeup.js), and nothing to buy or fetch:
//   the treat   dusk under the tree, a blanket, and one friend. She shares anything
//               from her bag (a favourite hatches sooner; something she cooked, a
//               rarer coat), and then the friend's heart and the tree's drift down in
//               halves, and she puts them back together. Every whole one lights a
//               lantern, and when they're all lit there's an egg in the roots
//   the egg     while it's warming she can sit with it: rub it warm, or knock on the
//               shell and count what comes back
//   hatching    she brushes the petals off, helps it with a tap or two, and out it
//               comes with a bit of shell on its head. Then she names it
// Nothing here can fail. Until the egg's there the treat hasn't happened: leave it halfway, or
// close the game, and the food's still in her bag and the hollow's still glowing. She only
// gets an egg by seeing it arrive.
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
const TR = {live: [426, 438, 74, 74], rug: [431, 476], food: [469, 491]};      // the patch of grass by the roots; the blanket; what they're sharing
const SUP_AT = [449, 488], SUP_ROUND = [2, 3, 4], SUP_COL = ['pink', 'gold', 'blue', 'mint', 'lilac'], SUP_LIGHTS = 9, HOLLOW = [EGG_AT[0], EGG_AT[1] - 9];
const SUP_SLOT = [[9, 21], [23, 19], [13, 34], [27, 33]];
const supLine = x => { const u = ((x - TR.live[0]) / TR.live[2] % 1 + 1) % 1; return TR.live[1] + 3 + 4 * 6 * u * (1 - u); };      // the string: from one side to the other, and on past the edges
const supBulb = i => { const x = TR.live[0] + (i + .5) / SUP_LIGHTS * TR.live[2]; return [x, supLine(x) + 1]; };
function treat(k, by) {                                                     // by: one of the grown ones of that kind, instead of the friend she rescued
  if (!(by ? canParent(by) : canTreat(k)) || eggOf() || MG) return;
  if (!nearReady()) { artWait(NEAR_ART, () => treat(k, by), () => true); return; }
  PART.length = GLINTS.length = 0;
  TS = {k, by, jar: null, a: nearWho(by || k), A: nearPose(), s: 'choose', food: null, lit: 0, litAt: [], round: -1, halves: [], whole: [], grab: null, sel: null, t: G.t, glow: .3};
  TS.A.flip = true;
  mgStart({k: 'treat', cu: {live: TR.live, hide: ['egg', 'stag', k, by], dusk: .7, place: 'Under the Everbloom', panel: 196}, how: '',
    items: treatItems, fx: treatFx, tick: treatTick, tap: supTap, drag: supDrag, drop: supDrop, abort: treatLeave});
  treatChoose();
}
function treatChoose() {
  const S = TS, list = [{i: 'biscuit'}].concat(foodsInBag(S.a)), i = S.food, fav = i && loves(S.k, i), dish = i && isDish(i), first = !famS().eggs;      // (the very first egg's a quick one, whatever they share)
  const top = $('#cu-tray').scrollLeft;
  ckPanel({tray: list.map(o => foodChip(o, o.i === i)).join(''), form: `${jarRow(S)}<button class="btn" id="sp-serve"${i ? '' : ' disabled'}>${i ? 'Share it' : 'Tap something tasty'}</button>`});
  $('#cu-card').classList.add('both');
  $('#cu-tray').scrollLeft = top;
  cuHow(S.jar && !(i && S.jarAt < S.foodAt) ? jarSay(S) : !i ? `What will you share? Anything will do. ${first ? 'H' : 'A favourite hatches sooner, and h'}ome cooking helps with rare coats.${skyHint(S)}`
    : fav && dish ? `You cooked it, and it’s a favourite! ${first ? 'Your first egg takes about ten minutes, and it might be a rare one.' : 'A quick egg, and maybe a rare one.'}` : dish ? 'You cooked it yourself! A rare coat is likelier.'
    : fav ? first ? 'A favourite! Your first egg takes about ten minutes.' : 'Oh, look at that face. A favourite! This one will hatch sooner.' : i === 'biscuit' ? 'Simple, sweet, and just enough for two.' : `${cap(itemName(i, 1))} for two. That’ll do very nicely.`);
  $('#cu-tray').querySelectorAll('[data-food]').forEach(el => el.addEventListener('click', () => {
    if (!TS || TS.s !== 'choose') return;
    S.food = el.dataset.food; S.foodAt = G.t; giftImg(foodIcon(S.food)); rxSound('pop', {k: .6});
    feel(S.A, loves(S.k, S.food) ? 'wow' : 'joy', .8); jump(S.A);
    treatChoose();
  }));
  jarTaps(S);
  $('#sp-serve').addEventListener('click', treatServe);
}
function treatServe() {
  const S = TS;
  if (!S || S.s !== 'choose' || !S.food) return;
  S.s = 'eat'; S.eat = G.t + .3; S.bites = 0;
  if (S.jar) { S.eat += 1.6; jarOpen(S); } else cuHow('A bite for you, a bite for me…');
  ckPanel({});
}
// every lantern's lit, so it's settled: the treat's gone from her bag, and there's an egg, all saved at once
function treatLay(S) {
  const i = S.food;
  S.first = !famS().eggs;
  together(() => {
    if (i !== 'biscuit') {
      take(i, 1);
      if (loves(S.k, i)) { const T = trustOf(S.k); (T.fav = T.fav || {})[FOOD_FISH.includes(i) && favOf(S.k).includes('anyfish') ? 'anyfish' : i] = 1; }
    }
    if (S.jar) take('jar_' + S.jar, 1);
    S.egg = layEgg(S.k, i, {jar: S.jar, by: S.by});
  });
}
function supRound() {
  const S = TS;
  S.round++;
  const n = SUP_ROUND[S.round], cols = SUP_COL.slice().sort(() => Math.random() - .5).slice(0, n), order = cols.slice().sort(() => Math.random() - .5);
  const mk = (c, i, side) => { const [sx, sy] = SUP_SLOT[i], l = side === 'l'; return {c, side, at: [TR.live[0] + (l ? sx : TR.live[2] - sx), TR.live[1] + sy], from: l ? [SUP_AT[0], SUP_AT[1] - 18] : [HOLLOW[0] - 8 + i * 8, TR.live[1] - 6], t: G.t + i * .18, x: 0, y: 0, ph: Math.random() * 6, shake: -9}; };
  S.halves = cols.map((c, i) => mk(c, i, 'l')).concat(order.map((c, i) => mk(c, i, 'r')));
  if (S.round === 1) cuHow('That’s it. The tree’s humming! Three more…');
  if (S.round === 2) cuHow('Oh, listen to it. Four!');
  rxSound('pop', {k: .5}); setTimeoutGame(() => rxSound('pop', {k: .5}), .2);
  setTimeoutGame(() => rxSound('rustle', {k: .5}), .1);
}
const supHalf = (x, y, skip) => { let b = null, d = 9; for (const h of TS.halves) { if (h === skip || G.t < h.t + .3) continue; const e = Math.hypot(x - h.x, y - h.y); if (e < d) { d = e; b = h; } } return b; };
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
  h.held = true; h.x = x - h.gx; h.y = y - h.gy - 2;
  const o = supHalf(h.x, h.y, h);
  if (o && o.side !== h.side && Math.hypot(o.x - h.x, o.y - h.y) < 7) { if (o !== h.bumped) supTry(h, o); } else h.bumped = null;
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
    treatLay(S);
    S.s = 'egg'; S.eggT = G.t;
    ckJingle('done'); feel(S.A, 'wow', 1.4); S.A.lookTill = 0; jump(S.A, 2);
    glints(HOLLOW[0], HOLLOW[1] - 5, 14, 13); heartsAt(HOLLOW[0], HOLLOW[1] - 16, 5);
    setTimeoutGame(() => { if (TS === S) { S.a.voice(); feel(S.A, 'love', 99); } }, .9);
    $('#cu-place').textContent = 'An egg!';
    cuHow(`An egg! ${S.first ? 'Right there in the roots. It’ll hatch in about ten minutes, all by itself.' : `It’ll hatch in about ${aboutH(S.egg.need)}, all by itself.`}`);
    ckPanel({form: ckBtns([['sp-done', 'Leave it to dream', 1], ['sp-egg', 'Take a closer look']])});
    $('#sp-done').addEventListener('click', () => { mgEnd(); TS = null; });
    $('#sp-egg').addEventListener('click', () => { mgEnd(); TS = null; eggSit(0); });
  }, 2);
}
function treatLeave() {
  const S = TS;
  TS = null; PART.length = GLINTS.length = 0;
  if (!S || S.s === 'egg' || S.lit < SUP_LIGHTS) return;                   // she's seen the egg already; or it wasn't finished, so it never happened
  treatLay(S);
  setTimeoutGame(() => toast('An egg!', `It’s tucked in the roots of the Everbloom. Ready in about ${aboutH(eggLeft(S.egg))}.`, `egg_${S.k}_${S.egg.coat}`), .5);
}
function treatTick(dt) {
  const S = TS;
  if (!S) return;
  if (S.s === 'love' || S.s === 'egg') S.A.leanTo = 2.6;
  poseTick(S.A, dt, S.a);
  const want = S.s === 'egg' ? .5 : S.s === 'love' ? .9 : .25 + .4 * S.lit / SUP_LIGHTS;
  S.glow += (want - S.glow) * Math.min(1, dt * 3);
  if (S.s === 'eat' && G.t > S.eat) {
    const k = (G.t - S.eat) / .55, n = Math.floor(k) + 1;
    if (n > S.bites && n <= 4) {
      S.bites = n;
      if (n % 2) { feel(S.A, 'bite', .15); S.A.leanTo = 3; setTimeoutGame(() => { feel(S.A, 'chew', .5); S.A.leanTo = 0; }, .15); }
      rxSound('munch', {k: n % 2 ? .5 : .35});
      for (let i = 0; i < 4; i++) toss({x: TR.food[0] + (Math.random() - .5) * 6, y: TR.food[1] - 7, vx: (Math.random() - .5) * 22, vy: -12, g: 70, life: .6, c: i % 2 ? '#e8b060' : '#c9853f'});
    }
    if (k > 4.6) {
      S.s = 'hearts'; feel(S.A, 'love', 1.6); jump(S.A, 2); S.a.voice();
      cuHow('Its heart and the tree’s, in halves! Tap two that match, or drag them together.');
      supRound();
    }
  }
  for (const h of S.halves) {
    if (h.held) continue;
    const k = Math.max(0, Math.min(1, (G.t - h.t) / .7)), sway = S.round > 1 ? 2.4 : 1;
    let [x, y] = arc(h.from, h.at, ease(k), h.side === 'l' ? 4 : -2);
    x += Math.sin(G.t * .9 + h.ph) * sway * k; y += Math.sin(G.t * 1.7 + h.ph) * k;
    if (h.back) { const b = Math.min(1, (G.t - h.back) / .25); x = h.bx + (x - h.bx) * b; y = h.by + (y - h.by) * b; if (b >= 1) h.back = 0; }
    h.x = x; h.y = y;
  }
  S.petals = S.petals || [];
  if (S.s !== 'choose' && Math.random() < dt * (S.s === 'love' ? 9 : 1.6) && S.petals.length < 30) S.petals.push({x: TR.live[0] + Math.random() * TR.live[2], y: TR.live[1] - 12, ph: Math.random() * 6, v: 5 + Math.random() * 5, c: ['#ffe8f0', '#fccde0', '#f0a8c8'][Math.floor(Math.random() * 3)]});
  for (const q of S.petals) q.y += q.v * dt;
  S.petals = S.petals.filter(q => q.y < TR.live[1] + 84);
}
const aboutH = s => s > 5400 ? `${Math.round(s / 3600)} hours` : `${Math.max(1, Math.round(s / 60))} minutes`;
const easeOutBack = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
function treatItems(items) {
  const S = TS, [ex, ey] = EGG_AT;
  if (!S) return;
  items.push([484.2, () => nb('nb_rug', TR.rug[0], TR.rug[1])]);
  if (S.s === 'egg') items.push([ey + .1, () => {                          // up it comes, out of the petals
    const k = Math.min(1, (G.t - S.eggT) / .55), up = Math.round(12 * (1 - easeOutBack(k))), rock = G.t - S.eggT > 1.5 && (G.t % 3) < .5 ? Math.round(Math.sin(G.t * 26)) : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(ex - 20, ey - 40, 40, 34); ctx.clip();
    sprite(`egg_${S.k}_${S.egg.coat}`, ex - 7 + rock, ey - 22 + up);
    ctx.restore();
    sprite('eggnest_front', ex - 13, ey - 12);
  }]);
  items.push([SUP_AT[1], () => { const p = poseOf(S.A, S.a); nearShadow(S.a, SUP_AT[0], SUP_AT[1], p); nearDraw(S.a, SUP_AT[0], SUP_AT[1], p); }]);
  if (S.food && (S.s === 'choose' || S.s === 'eat')) items.push([TR.food[1], () => {
    const im = giftImg(foodIcon(S.food));
    if (!im) return;
    const w = im.width, h = im.height, left = 1 - Math.min(1, S.bites / 4 || 0), top = Math.round(h * (1 - left));
    footShadow(TR.food[0], TR.food[1], w * .4, 1.4, 0, .2);
    if (left > 0) ctx.drawImage(im, 0, top, w, h - top, Math.round(TR.food[0] - w / 2), TR.food[1] - h + top, w, h - top);
  }]);
}
function treatFx(t) {
  const S = TS;
  if (!S) return;
  const done = S.s === 'love' || S.s === 'egg', [lx, , lw] = TR.live;
  cuGlow(HOLLOW[0], HOLLOW[1] - 2, 15, S.glow * (.8 + .12 * Math.sin(t * 2.6)), '255,206,150', true);
  for (let x = lx - lw, was = Math.round(supLine(x)); x <= lx + lw * 2; x++) {        // the string, and its lights
    const y = Math.round(supLine(x)); dot(x, y, '#4a3550'); if (Math.abs(y - was) > 1) dot(x, y + Math.sign(was - y), '#4a3550'); was = y;
  }
  for (let i = 0; i < SUP_LIGHTS; i++) {
    const [x, y] = supBulb(i), on = S.litAt[i] && t > S.litAt[i];
    if (on) cuGlow(x, y + 3, done ? 11 : 9, (done ? .34 : .38) + .06 * Math.sin(t * 3 + i), '255,206,130', true);
    nb(on ? 'nb_bulb_on' : 'nb_bulb', Math.round(x) - 2, Math.round(y));
  }
  if (S.jar && S.s !== 'choose') jarSky(S, t);
  for (const q of S.petals || []) dot(Math.round(q.x + Math.sin(t * 1.4 + q.ph) * 3), Math.round(q.y), q.c);
  drawParts();
  if (S.s === 'love') for (let i = 0; i < SUP_LIGHTS; i++) {              // the light, bead by bead, down into the hollow
    const k = (t - S.loveT - i * .1) / 1; if (k < 0 || k > 1) continue;
    const [x, y] = arc(supBulb(i), HOLLOW, ease(k), 3); cuGlow(x, y, 5, .7, '255,224,140', true); dot(Math.round(x), Math.round(y), '#fff8dc');
  }
  for (const h of S.halves) {
    if (t < h.t) continue;
    const s = t - h.shake < .3 ? Math.round(Math.sin(t * 50)) : 0, on = h.held || h === S.sel;
    if (on) cuGlow(h.x, h.y, 8, .5, '255,246,210', true);
    nbMid(`nb_h_${h.side}_${h.c}`, h.x + s, h.y - (on && !h.held ? Math.abs(Math.sin(t * 6)) : 0), Math.min(1, (t - h.t) * 4));
  }
  for (let i = S.whole.length - 1; i >= 0; i--) {                        // a whole heart, off to light the next lantern
    const w = S.whole[i], k = (t - w.t - .35) / .6;
    if (k >= 1) { S.litAt[w.i] = t; glints(w.to[0], w.to[1] + 3, 3, 4); rxSound('chime', {k: .6}); S.whole.splice(i, 1); continue; }
    const [x, y] = k <= 0 ? w.from : arc(w.from, w.to, ease(k), 6), pop = k <= 0 ? Math.sin((t - w.t) / .35 * Math.PI) * 1.4 : 0;
    nbMid('nb_h_w_' + w.c, x, y - pop, k > .7 ? 1 - (k - .7) / .3 : 1);
  }
  drawGlints();
  if (S.s === 'hearts' && S.round === 0 && !MGP && t - S.eat > 6) {       // the first time, a hand shows how
    const l = S.halves.find(h => h.side === 'l'), r = l && S.halves.find(h => h.side === 'r' && h.c === l.c), k = (t % 2.4) / 1.6;
    if (r && k < 1.3) { const f = ease(Math.min(1, k)); nb('nb_hand', l.x + (r.x - l.x) * f - 1, l.y + (r.y - l.y) * f + 1, Math.min(1, k * 5, (1.3 - k) * 5) * .95); }
  }
}

// ------------------------------------------------------------------ the egg, up close, in its nest
const WARM_EVERY = 3600e3, WARM_BY = 20 * 60;                            // a good cuddle every hour hatches it twenty minutes sooner
let EGG_X, EGG_Y, EGG_VIEW, PETAL_AT, KIT_Y, EGG_SPOT = 0;                // whichever of them she's at: the hollow, or one of the straw nests
function eggLook(i) {
  EGG_SPOT = i; [EGG_X, EGG_Y] = eggAtSpot(i);
  EGG_VIEW = [EGG_X - 24, EGG_Y - 41, 48, 56]; KIT_Y = EGG_Y - 8;           // (a little one stands in its nest, up to its middle)
  PETAL_AT = [[-10, -9], [-2, -7], [8, -9], [-6, -14], [5, -14], [-1, -20]].map(([x, y]) => [EGG_X + x, EGG_Y + y]);
}
eggLook(0);
const EGG_HIDE = ['egg', 'stag'];                                        // (and he can stand somewhere else for a minute)
// rocking: its top goes furthest, and its foot stays where it is
function drawEgg(e, dx = 0, o = {}) {
  const r = Z.sprites[`egg_${e.k}_${e.coat}`], c = o.crack && NB.j['nb_crack' + o.crack], lean = Math.max(-2, Math.min(2, Math.round(dx))), y = EGG_Y - 22 - (o.hop || 0);
  nearRows(sheetOf(r), r, EGG_X - 7, y, 5, 11, lean, 0);
  if (c) nearRows(SHEETS[NB.sheet], c, EGG_X - 7, y, 5, 11, lean, 0);
}
const nestFront = () => sprite(EGG_SPOT ? 'basket_front' : 'eggnest_front', EGG_X - 13, EGG_Y - 12);
const shellLine = e => {
  const C = coatOf(e.k, e.coat), was = coatFound(e.k, e.coat);
  return C.tier === 'bloom' ? 'The tree’s own flowers, on the shell. Oh! You know what that means.' : C.tier === 'sky' ? `It was laid under ${SKY_WORD[C.sky] || 'an odd sky'}, and it shows.`
    : C.tier === 'rare' ? 'Little gold glints. There’s something rare in there!' : was ? 'The colours of the shell say who’s inside. Can you guess?' : 'You’ve never seen a shell like that. Who could it be?';
};
let ES = null;
function eggSit(i = 0) {
  const e = eggIn(i);
  if (!e || !e.coat || MG) return;
  if (!nearReady()) { artWait(NEAR_ART, () => eggSit(i), () => true); return; }
  eggLook(i);
  PART.length = GLINTS.length = 0;
  ES = {e, heat: 0, rock: 0, knocks: 0, knockT: 0, back: [], t: G.t, said: 0};
  mgStart({k: 'egg', cu: {live: EGG_VIEW, hide: EGG_HIDE, dusk: .35, place: '', panel: 178}, how: `${shellLine(e)} Rub it warm, or knock and listen.`,
    items: eggItems, fx: eggFx, tick: eggSitTick,
    tap(x, y) { ES.down = [x, y, G.t]; ES.lx = x; ES.ly = y; ES.moved = 0; },
    drag(x, y) { const d = Math.hypot(x - ES.lx, y - ES.ly); ES.lx = x; ES.ly = y; ES.moved += d; if (onEgg(x, y)) eggRub(x, y, Math.min(6, d)); },
    drop() { if (ES && ES.down && ES.moved < 2.5 && onEgg(ES.down[0], ES.down[1])) eggKnock(); if (ES) ES.down = null; },
    abort() { ES = null; }});
  eggPanel();
}
const onEgg = (x, y) => ((x - EGG_X) / 11) ** 2 + ((y - EGG_Y + 14) / 12) ** 2 < 1;
function eggPanel() {
  $('#cu-place').textContent = eggDone(ES.e) ? 'Any moment now!' : `Hatches in ${span(eggLeft(ES.e))}`;
  ckPanel({hearts: ''});
}
function eggRub(x, y, d) {
  const S = ES;
  S.heat = Math.min(1, S.heat + d / 125); S.rock = Math.max(-1, Math.min(1, (x - EGG_X) / 7)) * 1.4;
  if (Math.random() < d * .04) { hearts.push({x, y: y - 4, t: G.t}); rxSound('purr', {k: .35}); }
  if (S.heat >= 1 && !S.warm) {
    S.warm = 1;
    const e = S.e, again = realNow() - (e.warm || 0) > WARM_EVERY;
    glints(EGG_X, EGG_Y - 14, 10, 13); heartsAt(EGG_X, EGG_Y - 24, 5); ckJingle('item'); S.jig = G.t;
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
  if (eggDone(S.e)) { const i = EGG_SPOT; ES = null; mgEnd(); hatchScene(null, i); return; }                       // it's time!
  if (!MGP) { S.heat = Math.max(0, S.heat - dt * .05); S.rock *= .9; }
  if (S.knocks && G.t - S.knockT > .8) { const n = S.knocks; S.knocks = 0; S.back = Array.from({length: n}, (_, i) => G.t + .15 + i * .3); S.n = n; S.reply = 1; }
  if (S.back.length && G.t > S.back[0]) {
    S.back.shift(); S.jig = G.t; rxSound('tick', {k: .7}); rxSound('squeak', {k: .15}); toss({x: EGG_X + (Math.random() - .5) * 13, y: EGG_Y - 22, vx: 0, vy: -8, g: 0, life: .7, c: '#fff3c4'});
    if (!S.back.length) cuHow(S.n > 1 ? `${cap(NUMS[S.n])} knocks, and ${NUMS[S.n]} back! Somebody’s listening.` : 'Tap… Something in there tapped right back!');
  }
  if (Math.floor(G.t) !== S.sec) { S.sec = Math.floor(G.t); $('#cu-place').textContent = `Hatches in ${span(eggLeft(S.e))}`; }
}
const NUMS = ['no', 'one', 'two', 'three', 'four', 'five'];
function eggItems(items) {
  const S = ES;
  if (S) items.push([EGG_Y + .1, () => {
    const j = S.jig && G.t - S.jig < .4 ? Math.sin((G.t - S.jig) * 34) * 2.2 * (1 - (G.t - S.jig) / .4) : 0, idle = (G.t % 5) < .5 ? Math.sin(G.t * 24) : 0;
    drawEgg(S.e, j + S.rock + idle);
    nestFront();
  }]);
}
function eggFx() {
  const S = ES;
  if (!S) return;
  cuGlow(EGG_X, EGG_Y - 12, 20, .22 + .06 * Math.sin(G.t * 1.8) + S.heat * .3, '255,206,150', true);
  drawParts(); drawGlints();
  if (!S.warm && !MGP && G.t - S.t > 3 && !S.knocks && !S.back.length && !S.reply) { const k = (G.t - S.t) % 3.4; nb('nb_hand', EGG_X - 1 + Math.sin(k * 4) * 5, EGG_Y - 15, Math.min(1, k * 3, (3.4 - k) * 3) * .95); }
}

// ------------------------------------------------------------------ out it comes
let HS = null;
function hatchScene(named, i = readySpot() || 0) {                       // named: a little one already out, still waiting for its name
  if (named) i = 0;
  const e = eggIn(i);
  if ((!named && (!e || !e.coat)) || MG) return;
  if (!nearReady()) { artWait(NEAR_ART, () => hatchScene(named, i), () => true); return; }
  eggLook(i);
  PART.length = GLINTS.length = 0;
  HS = {e, t: G.t, s: named ? 'name' : 'petals', petals: named ? [] : PETAL_AT.map(([x, y], i) => ({x, y, hp: 6, pic: 'nb_petals' + i % 4, shake: 0})), crack: 0, rock: 0, nextRock: G.t + 1};
  if (named) { HS.K = named; HS.w = nearWho(named.id); HS.P = nearPose(); }
  mgStart({k: 'hatch', cu: {live: EGG_VIEW, hide: EGG_HIDE, dusk: .35, place: named ? 'The little one' : 'It’s time!', panel: 192}, how: 'Something’s wriggling in there! Brush the petals away.',
    items: hatchItems, fx: hatchFx, tick: hatchTick,
    tap(x, y) { HS.lx = x; HS.ly = y; hatchTouch(x, y, 4, true); }, drag(x, y) { hatchTouch(x, y, Math.min(7, Math.hypot(x - (HS.lx ?? x), y - (HS.ly ?? y)))); HS.lx = x; HS.ly = y; }, drop() {},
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
      if (Math.abs(x - s.x) > 8 || Math.abs(y - s.y) > 6) continue;
      s.hp -= d; s.shake = G.t + .12;
      if (s.hp > 0) return;
      S.petals.splice(S.petals.indexOf(s), 1);
      toss({pic: s.pic, x: s.x, y: s.y, vx: (x < s.x ? 1 : -1) * (13 + Math.random() * 12), vy: -23 - Math.random() * 10, g: 80, life: .8});
      rxSound('rustle', {k: .7}); S.rock = 1; S.rockT = G.t;
      if (!S.petals.length) { S.s = 'crack'; cuHow('It’s pushing! Tap the egg to help it along.'); }
      return;
    }
    return;
  }
  if (S.s !== 'crack' || !tap || !onEgg(x, y) || G.t - (S.crackT || 0) < .4) return;
  S.crackT = G.t; S.rock = 1.6; S.rockT = G.t; S.crack++;
  for (let i = 0; i < 5; i++) toss({x: x + (Math.random() - .5) * 5, y, vx: (Math.random() - .5) * 32, vy: -22 - Math.random() * 10, g: 100, life: .7, c: i % 2 ? '#fff6e2' : '#e8cebe'});
  rxSound('crack', {k: .5 + S.crack * .12}); ckNote(S.crack * 2 - 1);
  if (S.crack < 4) cuHow(['', 'Tap… crack!', 'There’s a light in there. Again!', 'Nearly… One more!'][S.crack]);
  else hatchPop();
}
function hatchPop() {
  const S = HS, e = S.e, K = S.K = hatchEgg(EGG_SPOT), C = coatOf(K.kind, K.coat);
  S.s = 'pop'; S.popT = G.t; S.w = nearWho(K.id); S.P = nearPose(); S.cap = {on: true, x: 0, y: 0};
  FAM_.nap = G.t + 60;
  for (let i = 0; i < 12; i++) toss({x: EGG_X + (Math.random() - .5) * 14, y: EGG_Y - 14, vx: (Math.random() - .5) * 56, vy: -36 - Math.random() * 20, g: 110, life: .9, c: ['#fff6e2', '#e8cebe', '#ffd9a0'][i % 3]});
  feel(S.P, 'wow', 1.2); feel(S.P, 'busy', 2.6); glints(EGG_X, EGG_Y - 14, C.tier === 'common' ? 8 : 16, 14); heartsAt(EGG_X, EGG_Y - 26, 4);
  ckJingle(C.tier === 'common' ? 'done' : 'rescue');
  setTimeoutGame(() => S.w.voice(), .35);
  cuHow(`Oh! Hello, you. It’s ${/^[AEIOU]/.test(C.name) ? 'an' : 'a'} ${C.name.toLowerCase()} ${KIT_WORD[K.kind]}!`);
  setTimeoutGame(() => {                                                   // the bit of shell on its head: a shake, and off it goes
    if (HS !== S) return;
    S.P.hopT = G.t; feel(S.P, 'joy', 2); jump(S.P, 2); S.cap.on = false; rxSound('boop', {k: .7});
    toss({draw: shellCap(K), x: EGG_X, y: KIT_Y - S.w.h, vx: 24, vy: -30, g: 100, life: 1.1});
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
    feel(S.P, 'love', 1.6); jump(S.P, 2); S.w.voice(); heartsAt(EGG_X, EGG_Y - 26, 5);
    ckPanel({hearts: `<span class="stamp ${C.tier}">${TIER_NAME[C.tier]}</span>`}); cuHow(`${name}. Yes, that’s just right.`);
    S.s = 'done';
    setTimeoutGame(() => {
      if (HS !== S) return;
      HS = null; mgEnd();
      setTimeoutGame(() => toast(`Welcome, ${name}!`, famS().n > 1 ? `Playing by the tree till it’s big. ${foundLine(K.kind)}` : 'It’ll play by the tree till it’s big, this time tomorrow. Tap it for a cuddle.', `kit_${K.kind}_${K.coat}`), .5);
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
// a bit of its shell: the top of the egg, on its head like a hat
const shellCap = K => (x, y) => { const r = Z.sprites[`egg_${K.kind}_${K.coat}`]; if (r) ctx.drawImage(sheetOf(r), r[0], r[1], 14, 6, bq(x - 7), bq(y - 4), 14, 6); };
function hatchItems(items) {
  const S = HS;
  if (!S) return;
  items.push([EGG_Y + .1, () => {
    if (S.s === 'petals' || S.s === 'crack') {
      const k = G.t - (S.rockT || -9), r = k < .5 ? Math.sin(k * 30) * 2.4 * S.rock * (1 - k / .5) : 0;
      drawEgg(S.e, r, {crack: Math.min(3, S.crack), hop: k < .2 && S.s === 'crack' ? Math.round(Math.sin(k / .2 * Math.PI)) : 0});
    } else {
      const up = Math.min(1, (G.t - (S.popT ?? -9)) / .4), p = poseOf(S.P, S.w), y = KIT_Y + Math.round((1 - easeOutBack(up)) * 9);
      nearDraw(S.w, EGG_X, y, p);
      if (S.cap && S.cap.on) shellCap(S.K)(EGG_X + Math.round(S.P.lean / 1.7), y - S.w.h + 2 - p.hop + p.dip);
    }
    nestFront();
    for (const s of S.petals) nbMid(s.pic, s.x + (s.shake > G.t ? Math.round(Math.sin(G.t * 50)) : 0), s.y - (s.shake > G.t ? 1 : 0));
  }]);
}
function hatchFx() {
  const S = HS;
  if (!S) return;
  cuGlow(EGG_X, EGG_Y - 12, 20, S.s === 'petals' || S.s === 'crack' ? .3 + .1 * Math.sin(G.t * 5) : .2, '255,206,150', true);
  if (S.popT && G.t - S.popT < .25) cuGlow(EGG_X, EGG_Y - 14, 32, .9 * (1 - (G.t - S.popT) / .25), '255,244,210', true);
  drawParts(); drawGlints();
  const idle = G.t - (S.moved || S.t + .4) - 1.6;
  if (idle <= 0 || MGP) return;
  const k = idle % 2.8, a = Math.min(1, k * 3, (2.8 - k) * 3) * .95;
  if (S.s === 'petals' && S.petals.length) { const s = S.petals[S.petals.length - 1]; nb('nb_hand', s.x + Math.sin(k * 5) * 5 - 2, s.y, a); }
  if (S.s === 'crack') nb('nb_hand', EGG_X - 1, EGG_Y - 15 - Math.abs(Math.sin(k * 5)) * 2, a);
}
