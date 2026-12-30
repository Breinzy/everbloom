'use strict';
// The tea garden on the Long Acre: a hut with a teapot on its roof, three tables, and half the
// village wanting something. She makes what they've asked for, and one of her animals takes it over.
//
//   Tea       hold the right pot over the cup, and let go at the line
//   A bake    tap it, then tap what goes on top. The bubble's a picture of what they're after
//   The usual somebody who's been already wants the same again, and doesn't say what it was
//   Waiters   any of her animals, in its hat. They like cake: tap one that's stopped to look at it
//
// Nobody storms off. They've three hearts each, and a long wait wears them down to one. Tips go in
// the jar, and the jar only holds so much a day: every nice thing she buys for the garden makes it
// bigger. The neighbours have recipes to swap, once she's looked after enough of them.
//
// save.acre.tea: {cups: [best in each, out of 3], best: [hearts], n: guests so far, own: {thing: 1}, set, menu: {recipe: 1},
//                 tips: {day, n}, who, tier, said}
// Loaded after acrering.js (it borrows the runners) and before projects.js; shares the page's globals.

const TG_CU = {w: 132, h: 184, place: 'The Tea Garden', panel: 100, trim: 1};
const TG_X = [22, 66, 110], TG_TOP = 98, TG_WAIT = 44;                        // the tables, where the counter starts, and where the waiter stands
const TG_CUP = [3, 3, 3, 3, 4, 4, 5, 6, 7], TG_LINE = [6, 8];                  // how far in the tea goes, row by row from the brim; and how many rows of it is just right
const TG_TIERS = [
  {t: 'Elevenses', n: 12, seats: 2, wait: 16, gap: [4, 1.6], pour: 5.6, tip: 3, tops: [0, 1], sniff: 1},
  {t: 'Four o’clock', n: 15, seats: 3, wait: 17, gap: [2.8, 1.2], pour: 6.4, tip: 4, tops: [1, 2], sniff: 3, again: 3},
  {t: 'Garden party', n: 20, seats: 3, wait: 18, gap: [2, .6], pour: 7.2, tip: 5, tops: [2, 3], sniff: 4, again: 6, dusk: 1},
];
const TG_TEA = {breakfast: ['breakfast tea', '#ce7634'], mint: ['mint tea', '#96ce6e'], berry: ['berry tea', '#e84e6e'], dewberry: ['dewberry tea', '#7e62ce']};
const TG_BAKE = {tart: 'a tart', cupcake: 'a cupcake', scone: 'a scone', pancakes: 'pancakes'}, TG_BY = {tart: 6, cupcake: 4, scone: 5, pancakes: 5};      // (how far down the picture its top is)
const TG_TOPS = {strawberry: 'strawberries', cream: 'cream', dewberry: 'dewberries', cherry: 'cherries'};
const TG_BASE = ['t:breakfast', 't:mint', 'b:tart', 'b:cupcake', 'o:strawberry', 'o:cream'];
// what the neighbours will swap for a recipe, once she's looked after so many guests
const TG_SWAP = [
  {k: 'o:dewberry', at: 8, who: 'ada', needs: {dewberry: 3}, t: 'Dewberries', say: 'Ada says a tart’s only half a tart without them.'},
  {k: 't:berry', at: 18, who: 'june', needs: {berries: 6}, t: 'Berry tea', say: 'June makes it in a bucket. You needn’t.'},
  {k: 'b:scone', at: 30, who: 'rosie', needs: {honey: 2}, t: 'Scones', say: 'Rosie’s gran’s. She’d like it known that the jam goes on first.'},
  {k: 'o:cherry', at: 44, who: 'theo', needs: {plum: 4}, t: 'Cherries', say: 'Theo knows where there’s a tree, and he’s not saying.'},
  {k: 'b:pancakes', at: 60, who: 'basil', needs: {honey: 2, apple: 4}, t: 'Pancakes', say: 'Basil’s tossed nine and dropped seven.'},
  {k: 't:dewberry', at: 80, who: 'bram', needs: {dewberry: 5}, t: 'Dewberry tea', say: 'Bram says it’s the best thing he’s ever found in a flask.'},
];
const TG_SETS = {rose: ['Pink parasols', 0], sky: ['Blue parasols', 500], lemon: ['Yellow parasols', 500], mint: ['Green parasols', 500], berry: ['Red parasols', 650]};
const TG_MORE = {
  gram: ['A gramophone', 800, 'It knows four tunes.', 'tea_gram'], lights: ['Paper lanterns', 950, 'Right along the back, over the hut.', 'tea_lights'],
  clip: ['A bunny and a cat', 1200, 'Clipped out of box. They want a haircut twice a year.', 'tea_bunny'], fount: ['A fountain', 1800, 'It goes all day. Somebody’ll put a duck in it.', 'tea_fount0'],
};
const TG_JAR = 400, TG_JARUP = 100, TG_CUPPAY = [20, 40, 80];                 // what the jar holds, what each nice thing adds to it, and what a cup's worth the first time
const TG = {s: null, j: null, img: null, tops: {}, pals: null};
artSheet('tea', ['wild/tea.png', 'wild/tea.json'], (i, j) => { TG.img = i; TG.j = j; });
const teaS = () => { const a = acreS(), s = a.tea || (a.tea = {}); s.cups = s.cups || [0, 0, 0]; s.best = s.best || [0, 0, 0]; s.n = s.n || 0; s.own = s.own || {}; s.menu = s.menu || {}; return s; };
const teaOf = () => (save && save.acre && save.acre.tea) || null;
const teaCups = () => { const s = teaOf(); return s && s.cups ? s.cups.reduce((a, b) => a + b, 0) : 0; }, teaGuests = () => { const s = teaOf(); return (s && s.n) || 0; };
const teaNice = () => Object.keys(teaS().own).length, teaJar = () => TG_JAR + TG_JARUP * teaNice();
const teaTips = () => { const s = teaS(); if (!s.tips || s.tips.day !== dayKey()) s.tips = {day: dayKey(), n: 0}; return s.tips; };
const teaMenu = c => TG_BASE.concat(TG_SWAP.filter(r => teaS().menu[r.k]).map(r => r.k)).filter(k => k[0] === c).map(k => k.slice(2));      // c: t for the teas, b the bakes, o what goes on
const teaSwap = () => TG_SWAP.find(r => !teaS().menu[r.k]), teaCan = r => !!r && teaS().n >= r.at && Object.entries(r.needs).every(([i, n]) => has(i, n));
const teaTier = i => !i || teaS().cups[i - 1] >= 2;
const teaSet = () => { const s = teaOf(); return s && TG_SETS[s.set] ? s.set : 'rose'; };

// ------------------------------------------------------------------ the garden itself, with what she's bought for it
const _acreLayerTG = acreLayer;
acreLayer = function () {
  _acreLayerTG();
  const zs = zones.longacre;
  if (!zs || !zs.first || !plotMine('tea')) return;
  const own = teaS().own, set = teaSet(), key = Object.keys(own).join() + set;
  if (zs.teaOn === key && zs.props.tea) return;
  zs.props = zs.props.filter(p => !p.teaBit);
  for (const p of zs.props) { if (p.sprite === 'tea_hut') p.glow = [[346, 422, 30, .4]]; if (p.table) p.sprite = 'tea_t_' + set; if (p.middle) p.alpha = 1; }
  if (own.fount) zs.props = zs.props.filter(p => !p.middle);
  const add = (sprite, x, foot, glow) => { const r = zs.Z.sprites[sprite]; if (r) zs.props.push({sprite, x: x - (r[2] >> 1), y: foot - r[3] + 1, base: foot, alpha: 1, plot: 'tea', teaBit: 1, ...(glow ? {glow} : {})}); };
  if (own.lights) add('tea_lights', 346, 435, Array.from({length: 8}, (_, i) => { const x = 17 + i * 19; return [263 + x, 402 + Math.round(9 * (1 - ((x - 83) / 83) ** 2)), 20, .34]; }));      // (lit, of an evening)
  if (own.gram) add('tea_gram', 413, 508);
  if (own.clip) { add('tea_bunny', 277, 540); add('tea_cat', 352, 480); }
  if (own.fount) add('tea_fount0', 386, 548);
  zs.props.tea = 1; zs.teaOn = key; AC.pics.tea = null;
};
const _packItemsTG = packItems;
packItems = function (items, t) {
  _packItemsTG(items, t);
  if (!inAcre() || !save || !plotMine('tea')) return;
  if (teaS().own.fount) for (const p of props) if (p.teaBit && /fount/.test(p.sprite)) p.sprite = 'tea_fount' + Math.floor(t * 4) % 2;
  if (teaS().own.gram && inView(413, 490, 40)) items.push([1e6, () => {                 // it's playing, very quietly, to itself
    for (let i = 0; i < 3; i++) { const k = (t * .42 + i / 3) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * .9; ctx.fillStyle = '#6a3f6e'; const x = q(415 + Math.sin(k * 6 + i * 2) * 5 + i * 2), y = q(474 - k * 24); ctx.fillRect(x, y, 2, 2); ctx.fillRect(x + 2, y - 5, 1, 6); ctx.fillRect(x + 3, y - 5, 2, 1); }
    ctx.globalAlpha = 1;
  }]);
  for (const p of teaPals()) items.push([p.y + 6, () => teaPalDraw(p, t)]);
};
// a few of hers have a table of their own, a different few each day
function teaPals() {
  if (!AC.j || !DR.j) return [];
  if (TG.pals && TG.pals.day === dayKey()) return TG.pals;
  const ids = dressFolk().filter(id => !PETS[id] && Z.sprites[dressPic(id)] && !/stag|dragon/.test(id)), r = famRng(hashStr('tea:' + dayKey())), out = [];
  if (!ids.length) return [];
  for (const [i, side] of [[0, -1], [1, 1], [2, 1]]) if (ids.length) { const [x, y] = Z.tables[i]; out.push({id: ids.splice(Math.floor(r() * ids.length), 1)[0], x: x + side * 19, y: y - 8, flip: side > 0, ph: r() * 6}); }
  out.day = dayKey();
  return (TG.pals = out);
}
function teaPalDraw(p, t) {
  if (!inView(p.x, p.y, 30)) return;
  const joy = (t + p.ph) % 9 < 1.1, name = dressPic(p.id).replace(/open$/, joy ? 'joy' : (t + p.ph) % 3.7 < .14 ? 'closed' : 'open');
  ctx.save(); ctx.translate(q(p.x), q(p.y - (joy ? Math.abs(Math.sin(t * 7)) * 2 : 0))); wearer(p.id, () => feetFlip(Z.sprites[name] ? name : dressPic(p.id), 0, 0, p.flip)); ctx.restore();
}
AC.enter.push(() => { if (!plotMine('tea')) return; TG.pals = null; if (DR.j) { fieldArt(Z); mfArt(Z); ringArt(); } });
AC.taps.tea = (x, y) => {
  const p = teaPals().find(p => Math.abs(x - p.x) < 11 && y > p.y - 24 && y < p.y + 4);
  if (p) return acreGo([[p.x, p.y + 14], [p.x - 16, p.y + 12], [p.x + 16, p.y + 12]], [p.x, p.y], () => { p.ph = 9 - G.t % 9; hearts.push({x: p.x, y: p.y - 22, t: G.t}); lfFx('chime', {k: .5}); say(teaPalSays(p.id)); });
  if (x > 262 && x < 432 && y > 384 && y < 470) return acreGo([[346, 459], [330, 459], [362, 459], [346, 466]], [346, 440], () => openTea());
  return Z.tables.some(([X, Y]) => Math.abs(x - X) < 15 && y > Y - 16 && y < Y + 2) ? acreGo([[346, 459], [330, 459], [346, 466]], [346, 440], () => openTea()) : false;
};
function teaPalSays(id) {
  const n = dressCalled(id), l = [`${n}’s having a scone. It was a whole one a minute ago.`, `${n}’s saving that seat for somebody.`, `${n}’s been here since you opened.`, `${n}’s got cream on its nose, and doesn’t know.`, `${n} would like the bill, and then not to pay it.`];
  return l[hashStr(id + dayKey()) % l.length];
}

// ------------------------------------------------------------------ the hut: who's waiting on, and what she's got in
const teaImg = (n, k = 1) => { const [x, y, w, h] = TG.j[n]; return `<i class="tgi" style="width: ${w * k}px; height: ${h * k}px; background-position: ${-x * k}px ${-y * k}px; background-size: ${TG.img.width * k}px"></i>`; };
const teaPic = k => k[0] === 't' ? 'pot_' + k.slice(2) : k[0] === 'b' ? 'bk_' + k.slice(2) : 'bowl_' + k.slice(2);
const teaCupRow = (n, k = 2) => `<div class="tgcups">${[0, 1, 2].map(i => `<span class="${i < n ? '' : 'off'}">${teaImg('or_berry', k)}</span>`).join('')}</div>`;
function teaReady(go) {
  if (TG.j && AC.j && DR.j && fieldArt(Z) && mfArt(Z) && ringArt()) return true;
  artWait('tea', go, () => true);
  return false;
}
function openTea(tier) {
  if (!teaReady(() => openTea(tier))) return;
  const S = teaS(), ids = dressFolk(), jar = teaTips(), full = jar.n >= teaJar(), r = teaSwap();
  if (tier === undefined) tier = S.tier || 0;
  if (!teaTier(tier)) tier = 0;
  S.tier = tier;
  const T = TG_TIERS[tier];
  openSheet('tea', PLOTS.tea.t, 'plot_tea', `<div class="tabs">${TG_TIERS.map((t, i) => `<button class="tabbtn${i === tier ? ' on' : ''}" data-tier="${i}"${teaTier(i) ? '' : ' disabled'}>${teaTier(i) ? t.t : '???'}</button>`).join('')}</div>` +
    `${teaCupRow(S.cups[tier])}<p class="uses tgjar">${full ? 'The tip jar’s full till tomorrow. They’ll still come for the cake.' : `${img('coin', .4)} ${jar.n} of ${teaJar()} in the tip jar today`}</p>` +
    `<div class="orrow"><button type="button" class="btn ghost" data-menu>The menu${teaCan(r) ? '<u class="tgdot"></u>' : ''}</button><button type="button" class="btn ghost" data-shop>Do it up</button></div>` +
    `<p class="lede" style="margin-top: 12px">${cap(NUM[T.n] || String(T.n))} guests. Who’s waiting on?${tier < 2 && !teaTier(tier + 1) ? ' Two cups here opens the next one.' : ''}</p>` +
    `<div class="sr-grid">${ids.map(id => `<button type="button" data-who="${id}" aria-label="${dressCalled(id)}"><span></span><b>${dressCalled(id)}</b></button>`).join('')}</div>`);
  const b = $('#sheet-body');
  b.querySelectorAll('[data-who]').forEach(el => { el.querySelector('span').appendChild(ringFace(el.dataset.who)); el.addEventListener('click', () => { closeSheet(); teaStart(el.dataset.who, tier); }); });
  b.querySelectorAll('[data-tier]').forEach(el => el.addEventListener('click', () => { if (!el.disabled) openTea(+el.dataset.tier); }));
  b.querySelector('[data-menu]').addEventListener('click', () => openTeaMenu());
  b.querySelector('[data-shop]').addEventListener('click', () => openTeaShop());
}
function openTeaMenu() {
  if (!teaReady(openTeaMenu)) return;
  const S = teaS(), r = teaSwap(), row = (c, t) => `<h4 class="tgh">${t}</h4><div class="tgrow">${teaMenu(c).map(k => `<span>${teaImg(teaPic(c + ':' + k), 2)}<small>${cap(c === 't' ? TG_TEA[k][0] : c === 'b' ? TG_BAKE[k].replace(/^an? /, '') : TG_TOPS[k])}</small></span>`).join('')}</div>`;
  openSheet('tea', 'The menu', 'plot_tea', row('t', 'In the pot') + row('b', 'On the plate') + row('o', 'On top') +
    (r ? `<div class="need tgswap"><span class="ics">${S.n >= r.at ? teaImg(teaPic(r.k), 2) : '<b class="tgq">?</b>'}</span><div style="flex: 1">${S.n >= r.at ? `<b>${r.t}</b><small>${r.say}</small><small>${FOLK[r.who].name} wants ${listAnd(Object.entries(r.needs).map(([i, n]) => `${lc(NUM[n])} ${lc(n > 1 ? ITEMS[i].plural : ITEMS[i].name)}`))} for it.${teaCan(r) ? '' : ` You’ve ${listAnd(Object.keys(r.needs).map(i => String(countOf(i))))}.`}</small>` : `<b>${FOLK[r.who].name}’s got a recipe for you</b><small>${cap(NUM[r.at - S.n] || String(r.at - S.n))} more guest${r.at - S.n > 1 ? 's' : ''} first.</small>`}</div></div>` : '<p class="uses">That’s every recipe there is.</p>') +
    `<div class="orrow"><button type="button" class="btn ghost" data-back>Back</button>${r && S.n >= r.at ? `<button type="button" class="btn" data-swap${teaCan(r) ? '' : ' disabled'}>Swap</button>` : ''}</div>`);
  const b = $('#sheet-body'), sw = b.querySelector('[data-swap]');
  b.querySelector('[data-back]').addEventListener('click', () => openTea());
  if (sw) sw.addEventListener('click', () => { if (!teaCan(r)) return; together(() => { for (const i in r.needs) take(i, r.needs[i]); teaS().menu[r.k] = 1; }); persist(); if (sfxOn()) FX.jingle('item'); openTeaMenu(); toast(`${r.t}, on the menu`, 'They’ll be asking for it from now on.', 'plot_tea'); });
}
function openTeaShop() {
  if (!teaReady(openTeaShop)) return;
  const S = teaS(), have = save.coins || 0, set = teaSet();
  const card = (k, t, c, pic, kk, note, own, on) => `<button type="button" class="tgcard${on ? ' on' : ''}" data-buy="${k}"${!own && have < c ? ' data-poor="1"' : ''}><span>${teaImg(pic, kk)}</span><b>${t}</b>${note ? `<small>${note}</small>` : ''}<em>${own ? on ? 'Out now' : k in TG_SETS ? 'Put these out' : 'Yours' : `${img('coin', .4)} ${c.toLocaleString('en-GB')}`}</em></button>`;
  openSheet('tea', 'Do it up', 'plot_tea', `<p class="lede">The tip jar holds ${teaJar()} coins a day just now, and ${TG_JARUP} more for each of these you buy.</p><div class="tggrid">` +
    Object.entries(TG_SETS).map(([k, [t, c]]) => card(k, t, c, 'tea_t_' + k, 1.5, '', !c || S.own[k], set === k)).join('') + Object.entries(TG_MORE).map(([k, [t, c, note, pic]]) => card(k, t, c, pic, pic === 'tea_lights' ? 1.4 : 1.6, note, S.own[k], !!S.own[k])).join('') +
    '</div><div class="orrow"><button type="button" class="btn" data-back>Back</button></div>');
  const b = $('#sheet-body');
  b.querySelector('[data-back]').addEventListener('click', () => openTea());
  b.querySelectorAll('[data-buy]').forEach(el => el.addEventListener('click', () => {
    const k = el.dataset.buy, S = teaS(), c = (TG_SETS[k] || TG_MORE[k])[1], top = b.scrollTop;
    if (!(!c || S.own[k])) {
      if ((save.coins || 0) < c) { toast('Not just yet', `${(c - (save.coins || 0)).toLocaleString('en-GB')} more coins, and it’s yours.`, 'coin'); return; }
      together(() => { coins(-c); S.own[k] = 1; if (TG_SETS[k]) S.set = k; });
      if (sfxOn()) FX.jingle('item');
    } else if (TG_SETS[k] && teaSet() !== k) { S.set = k; rxSound('pop', {k: .7}); } else return;
    persist(); if (inAcre()) acreAgain();
    openTeaShop(); $('#sheet-body').scrollTop = top;
  }));
}

// ------------------------------------------------------------------ a round: who comes, and what they want
function teaOrder(i, T, last) {                                              // {t: a tea, b: a bake, o: [what's on top]}
  const pick = c => { const l = teaMenu(c); let k; do k = oneOf(l); while (l.length > 1 && k === last[c]); last[c] = k; return k; };
  const easy = T === TG_TIERS[0], tops = n => Array.from({length: n}, () => oneOf(teaMenu('o'))).sort();
  if (easy && i < 2) return {t: pick('t')};
  if (easy && i < 4) return {b: pick('b'), o: tops(i - 2)};
  const both = Math.random() < (easy ? .75 : .85), o = {};
  if (both || Math.random() < .4) o.t = pick('t');
  if (both || !o.t) { o.b = pick('b'); o.o = tops(T.tops[0] + Math.floor(Math.random() * (T.tops[1] - T.tops[0] + 1))); }
  return o;
}
function teaGuestList(T, waiter) {                                           // the neighbours, and now and then one of hers
  const folk = Object.keys(PE.folk).sort(() => Math.random() - .5), pals = dressFolk().filter(id => id !== waiter && !/stag|dragon/.test(id)).sort(() => Math.random() - .5), out = [], last = {};
  for (let i = 0; i < T.n; i++) { const pal = i % 4 === 3 && pals.length, id = pal ? pals.shift() : folk.shift(); if (!pal) folk.push(id); out.push({id, pal: !!pal, o: teaOrder(i, T, last)}); }
  // somebody who's been already, wanting the same again: a few places after they were last in
  for (let n = T.again || 0, go = 0; n && go < 80; go++) {
    const i = 5 + Math.floor(Math.random() * (T.n - 5)), j = i - 3 - Math.floor(Math.random() * 2), a = out[j], b = out[i];
    if (a.pal || a.again || a.kept || b.again || b.kept || out.some((g, m) => m !== j && m !== i && g.id === a.id && Math.abs(m - i) < 6)) continue;
    a.kept = 1; out[i] = {id: a.id, o: a.o, again: 1}; n--;
  }
  return out;
}
function teaStart(who, tier) {
  if (MG) return;
  if (!teaReady(() => teaStart(who, tier)) || !peopleImg) return;
  const T = TG_TIERS[tier], S = teaS();
  S.who = who; S.tier = tier;
  TG.s = {tier, T, who, t: 0, line: teaGuestList(T, who), seats: [null, null, null], next: 0, at: 1.2, done: 0, hearts: 0, tips: 0, right: 0, tray: null, queue: [], bits: [], pops: [], fly: [], over: 0, jolt: {}, sniffs: T.sniff, streak: 0,
    pot: null, w: {id: who, S: {gait: ringGait(who), run: 0}, x: TG_WAIT, face: 1, st: 'wait', y: 0, load: null}};
  mgStart({k: 'tea', cu: TG_CU, how: S.said ? 'Look in the bubble, and make it.' : 'Hold the teapot over the cup. Let go at the line.', tap: teaTap, drag: () => {}, tick: teaTick, under: teaUnder, items: teaItems, fx: teaFx, abort: () => { TG.s = null; }});
  teaMeter();
}
const teaMeter = () => { const s = TG.s; acMeter('coin', s.tips, s.done / s.T.n, `${s.done} of ${s.T.n}`); };
const teaMood = g => g.pat > .55 ? 3 : g.pat > .2 ? 2 : 1;
const teaTopOf = id => { if (TG.tops[id]) return TG.tops[id]; const px = roomPix(id).getContext('2d', {willReadFrequently: true}).getImageData(0, 0, 64, 64).data; let y = 0; while (y < 60 && !Array.from({length: 64}, (_, x) => px[(y * 64 + x) * 4 + 3]).some(a => a > 128)) y++; return y < 58 ? (TG.tops[id] = 58 - y) : 20; };       // how tall somebody is

// who she's making it for: whoever's waited longest, of those nobody's on the way to
function teaNext(s) {
  if (s.tray || s.over) return;
  const g = s.seats.filter(g => g && g.st === 'wait' && !g.made).sort((a, b) => a.since - b.since)[0];
  if (!g) return;
  if (g.o.b && !teaS().n && !s.cakes) { s.cakes = 1; cuHow('Tap the cake they want, then whatever goes on top.'); }
  s.tray = {g, t: s.t, tea: g.o.t ? 0 : null, teaOk: !g.o.t, cake: false, on: [], bad: 0};
}
const teaDone = tr => tr.teaOk && (!tr.g.o.b || tr.cake && tr.on.length === (tr.g.o.o || []).length);
const teaCupAt = tr => tr.g.o.b ? [27, 130] : [54, 130], teaBakeAt = tr => tr.g.o.t ? [72, 130] : [54, 130];      // (where they go on the tray)
const teaRow = s => s.tray && s.tray.g.o.b && s.tray.cake ? 'o' : 'b', teaCols = l => l.map((k, i) => [k, 66 + (i - (l.length - 1) / 2) * (l.length > 3 ? 32 : 36)]);

function teaTap(x, y) {
  const s = TG.s;
  if (!s || s.over) return;
  const w = s.w;
  if (w.st === 'sniff' && Math.abs(x - w.x) < 17 && y > 56 && y < 99) { w.st = 'go'; w.sn = 0; igPop(s, oneOf(['Ahem.', 'Go on, then.', 'Not for you!']), w.x, 58); if (sfxOn()) FX.pop({k: .7}); return; }
  const tr = s.tray;
  if (y > 98 && y < 127) {                                                   // the pots
    const p = teaCols(teaMenu('t')).find(([, X]) => Math.abs(x - X) < 16);
    if (!p) return;
    if (!tr || tr.g.o.t !== p[0] || tr.teaOk) { teaNo(s, 'pot_' + p[0], !!tr && !tr.teaOk); return; }
    s.pot = {k: p[0], t: s.t, x: p[1]}; if (sfxOn()) FX.pop({k: .4});
    return;
  }
  if (y > 156) {                                                             // whatever's along the front
    const c = teaRow(s), p = teaCols(teaMenu(c)).find(([, X]) => Math.abs(x - X) < 17);
    if (!p) return;
    if (c === 'b') {
      if (!tr || tr.cake || tr.g.o.b !== p[0]) { teaNo(s, 'bk_' + p[0], !!tr && !!tr.g.o.b && !tr.cake); return; }
      const [bx, by] = teaBakeAt(tr); tr.cake = true;
      s.fly.push({n: 'bk_' + p[0], from: [p[1], 170], to: [bx + 11, by + 8], t: s.t, d: .26, cake: tr}); if (sfxOn()) FX.pop({k: .6});
      if (!(tr.g.o.o || []).length) teaCheck(s);
      return;
    }
    const want = (tr.g.o.o || []).slice(); for (const k of tr.on) want.splice(want.indexOf(k), 1);
    if (!want.includes(p[0])) { teaNo(s, 'bowl_' + p[0], want.length > 0); return; }
    const used = tr.on.length, slot = (tr.g.o.o || []).findIndex((k, i) => k === p[0] && !(tr.at || []).includes(i));
    tr.on.push(p[0]); (tr.at = tr.at || []).push(slot);
    const [bx, by] = teaBakeAt(tr), n = tr.g.o.o.length;
    s.fly.push({n: 'tp_' + p[0], from: [p[1], 166], to: [bx + 11 + (slot - (n - 1) / 2) * 6, by + TG_BY[tr.g.o.b] + 1], t: s.t, d: .3, top: tr}); if (sfxOn()) FX.chime({note: 74 + used * 3, k: .4});
    teaCheck(s);
    return;
  }
  // a tap on somebody who's waiting: that's who she'll do next, if she's not started on this one
  const g = s.seats.find(g => g && g.st === 'wait' && !g.made && Math.abs(x - g.x) < 21);
  if (g && tr && tr.g !== g && !tr.tea && !tr.cake) { s.tray = null; g.since = -1; teaNext(s); if (sfxOn()) FX.pop({k: .4}); }
}
function teaNo(s, n, wrong) {                                                // not that one: it shakes its head
  s.jolt[n] = s.t; if (sfxOn()) FX.pop({k: .3}); rxSound('boop', {k: .5});
  if (!wrong) return;
  s.streak = 0; s.tray.g.pat = Math.max(.05, s.tray.g.pat - .08); mgMiss();
  if (s.tray.g.again && s.tray.g.hide) { s.tray.g.hide = 0; igPop(s, 'It was this!', s.tray.g.x, 42); }
}
function teaCheck(s) {
  const tr = s.tray;
  if (!tr || !teaDone(tr)) return;
  tr.g.made = 1; tr.ready = s.t; s.queue.push(tr); s.tray = null;
  tr.g.right = !tr.bad;
}

// ------------------------------------------------------------------ and round it goes
function teaSeat(s) {
  const T = s.T, i = [0, 1, 2].filter(i => !s.seats[i] && (T.seats === 3 || i !== 1)).sort(() => Math.random() - .5)[0], d = s.line[s.next];
  if (i === undefined || !d) return;
  const from = i === 0 || i === 1 && s.next % 2 ? -14 : 146;
  s.seats[i] = {...d, i, x: from, to: TG_X[i], st: 'in', pat: 1, since: s.t, hide: d.again ? 1 : 0, ph: Math.random() * 5};
  s.next++; s.at = s.t + T.gap[0] + (T.gap[1] - T.gap[0]) * s.next / T.n;
}
function teaTick(dt) {
  const s = TG.s;
  if (!s) return;
  dt = Math.min(dt, .1);
  s.t += dt; igTick(s, dt);
  if (s.next < s.T.n && (s.t > s.at || s.t > 2 && !s.seats.some(g => g && g.st !== 'out'))) teaSeat(s);
  s.seats.forEach((g, i) => {
    if (!g) return;
    const to = g.st === 'out' ? (g.i === 0 || g.i === 1 && g.ph > 2.5 ? -16 : 148) : g.to;
    if (g.st === 'in' || g.st === 'out') {
      const d = to - g.x; g.x += Math.sign(d) * Math.min(Math.abs(d), 52 * dt); g.dir = Math.sign(d);
      if (Math.abs(d) < 1) { if (g.st === 'in') { g.st = 'wait'; g.since = s.t; g.sat = s.t; if (sfxOn()) FX.chime({note: 79, k: .35}); if (g.again && !s.told) { s.told = 1; cuHint('They want the same as last time. Can you remember?', 4); } } else s.seats[i] = null; }
    } else if (g.st === 'wait') { if (!(g.sat > s.t - 1.4)) g.pat = Math.max(.02, g.pat - dt / s.T.wait * (g.made ? .35 : 1)); if (g.hide && s.t - g.sat > 15) g.hide = 0; }
    else if (g.st === 'eat' && s.t - g.ate > 2) g.st = 'out';
  });
  s.fly = s.fly.filter(f => s.t - f.t < f.d);
  teaNext(s);
  // the pot: it pours for as long as she's got her finger down
  const tr = s.tray;
  if (s.pot) {
    const held = !!MGP && tr && !tr.teaOk && tr.g.o.t === s.pot.k;
    if (!held) {
      s.pot.off = s.pot.off || s.t;
      if (tr && !tr.teaOk && tr.tea >= TG_LINE[0] - .15) {
        const good = tr.tea <= TG_LINE[1] + .1;
        tr.teaOk = true;
        if (good) { s.right++; s.streak++; igPop(s, s.streak > 2 && s.streak % 3 === 0 ? 'Lovely!' : 'Just right!', teaCupAt(tr)[0] + 11, 125, '#ffe27a'); if (sfxOn()) FX.chime({note: 84, k: .6}); teaTip(s, 2); if (!teaS().said) { teaS().said = 1; persist(); cuHow('Look in the bubble, and make it.'); } }
        else { s.streak = 0; igPop(s, 'Nice and full', teaCupAt(tr)[0] + 11, 125); }
        teaCheck(s);
      } else if (tr && !tr.teaOk && tr.tea > 0 && !s.more) { s.more = 1; igHow('more', 'A bit more. Up to the line.'); }
      if (s.t - s.pot.off > .16) s.pot = null;
    } else if (s.t - s.pot.t > .2) {
      if (Math.random() < dt * 14 && sfxOn()) FX.pop({k: .12});
      tr.tea += s.T.pour * dt;
      if (tr.tea > 9.4) {                                                    // over the top
        tr.tea = 9; tr.teaOk = true; tr.bad = 1; s.streak = 0; s.pot.off = s.t; mgMiss();
        const [x, y] = teaCupAt(tr); igPop(s, 'Whoops!', x + 11, y - 6, '#ffb0c4'); for (let i = 0; i < 16; i++) igBit(s, {x: x + 4 + Math.random() * 14, y: y + 2, vx: rr(-26, 26), vy: rr(-40, -8), g: 180, life: .7, c: TG_TEA[tr.g.o.t][1]});
        if (sfxOn()) FX.splash({k: .4}); tr.g.pat = Math.min(tr.g.pat, .45);
        teaCheck(s);
      }
    }
  }
  teaWaiter(s, dt);
  if (!s.over && s.done >= s.T.n && !s.seats.some(g => g && g.st === 'wait') && s.w.st === 'wait') teaOver(s);
}
function teaTip(s, n) { s.tips += n; teaMeter(); }
function teaWaiter(s, dt) {
  const w = s.w, go = (to, v) => { const d = to - w.x, m = Math.min(Math.abs(d), v * dt); if (Math.abs(d) > .5) w.face = Math.sign(d); w.x += Math.sign(d) * m; w.S.run += m; return Math.abs(d) - m < .5; };
  if (w.st === 'wait') {
    const tr = s.queue[0];
    if (tr && s.t - tr.ready > .42) {
      s.queue.shift(); w.load = tr; w.st = 'go'; w.goT = s.t; if (sfxOn()) FX.swish({k: .4});
      w.sn = tr.g.o.b && s.sniffs > 0 && Math.abs(tr.g.to - w.x) > 14 && s.done > 1 && Math.random() < .5 ? 1 : 0;
      if (w.sn) { s.sniffs--; w.snAt = w.x + (tr.g.to - w.x) * .55; }
    } else if (!go(TG_WAIT, 60)) return; else w.face = 1;
  } else if (w.st === 'go') {
    if (w.sn && go(w.snAt, 74)) { w.st = 'sniff'; w.snT = s.t; igPop(s, '…', w.x, 56); igHow('sniff', `${cap(dressCalled(w.id))}’s looking at the cake. A tap gets things moving.`); return; }
    if (!w.sn && go(w.load.g.to, 74)) teaServe(s);
  } else if (w.st === 'sniff') {
    if (s.t - w.snT > 4.2) { w.st = 'go'; w.sn = 0; w.load.lick = 1; w.load.g.pat = Math.max(.05, w.load.g.pat - .3); igPop(s, 'Just a lick.', w.x, 56, '#ffb0c4'); if (sfxOn()) FX.pop({k: .8}); }
  } else if (w.st === 'back') { if (s.queue.length || go(TG_WAIT, 86)) w.st = 'wait'; }
}
function teaServe(s) {
  const w = s.w, tr = w.load, g = tr.g, h = Math.max(1, teaMood(g) - (tr.bad ? 1 : 0));
  w.load = null; w.st = 'back'; w.hop = s.t;
  g.st = 'eat'; g.ate = s.t; g.got = h; g.tr = tr; g.hide = 0;
  s.done++; s.hearts += h; teaTip(s, h * s.T.tip);
  igPop(s, h === 3 ? oneOf(['Lovely!', 'Perfect!', 'Ooh!', 'Yum!']) : h === 2 ? oneOf(['Ah, tea.', 'Thank you!']) : 'At last!', g.to, 40, h === 3 ? '#ffe27a' : '#fff4d0');
  for (let i = 0; i < h; i++) hearts.push({x: g.to - 8 + i * 8, y: 44, t: G.t + i * .1});
  if (sfxOn()) { FX.chime({note: 72 + h * 4, k: .6}); if (g.pal) FX.pop({k: .5}); }
}
function teaOver(s) {
  s.over = s.t; s.w.joy = 1;
  const top = s.T.n * 3, f = s.hearts / top, S = teaS(), cups = f >= .88 ? 3 : f >= .6 ? 2 : 1, had = S.cups[s.tier], was = S.best[s.tier], jar = teaTips(), room = Math.max(0, teaJar() - jar.n), tips = Math.min(room, s.tips);
  const out = {cups, had, was, n: s.hearts, top, tips, cut: tips < s.tips, pay: Math.max(0, cups - had) * TG_CUPPAY[s.tier], opened: s.tier < 2 && had < 2 && cups >= 2, tier: s.tier, who: s.who, right: s.right, swap: null};
  const r0 = teaSwap(), n0 = S.n;
  together(() => { S.n += s.T.n; S.cups[s.tier] = Math.max(had, cups); S.best[s.tier] = Math.max(was, s.hearts); jar.n += tips; if (tips + out.pay) coins(tips + out.pay); did('tea'); });
  if (r0 && n0 < r0.at && S.n >= r0.at) out.swap = r0;
  persist();
  cuHow('That’s everybody!'); igConfetti(s, 0, 20); if (sfxOn()) FX.hearts({});
  setTimeoutGame(() => teaShow(s, out), 2.4);
}
function teaShow(s, o) {
  if (!mgOn('tea') || TG.s !== s) return;
  mgEnd(); TG.s = null;
  openSheet('teawon', o.cups === 3 ? 'All three cups!' : o.was && o.n > o.was ? 'A new best!' : 'Cups down', 'plot_tea', teaCupRow(o.cups, 3) +
    `<p style="text-align: center"><b>${o.n}</b> hearts out of ${o.top}${o.was && o.n > o.was ? ', and that’s your best yet.' : o.was > o.n ? `. Your best is ${o.was}.` : '.'}${o.right > 3 ? `<br>${cap(NUM[o.right] || String(o.right))} cups poured just right.` : ''}</p>` +
    (o.tips + o.pay ? `<div class="orwho"><span>${img('coin', .5)} ${o.tips + o.pay}</span></div>` : '') + (o.cut ? '<p class="uses" style="text-align: center">That’s the tip jar full, till tomorrow.</p>' : '') +
    (o.opened ? `<p style="text-align: center"><b>${TG_TIERS[o.tier + 1].t}</b> is open now.</p>` : '') + (o.swap ? `<p style="text-align: center">${FOLK[o.swap.who].name}’s got a recipe for you. It’s in the menu.</p>` : '') +
    `<div class="orrow"><button type="button" class="btn ghost" data-no>That’ll do</button><button type="button" class="btn" data-again>${o.opened ? 'Next one!' : 'Again!'}</button></div>`);
  if (sfxOn()) FX.jingle(o.cups === 3 ? 'legend' : 'fish');
  $('#sheet-body [data-no]').addEventListener('click', () => o.swap ? openTeaMenu() : closeSheet());
  $('#sheet-body [data-again]').addEventListener('click', () => { closeSheet(); teaStart(o.who, o.opened ? o.tier + 1 : o.tier); });
}

// ------------------------------------------------------------------ what it looks like
const tgArt = (n, x, y, a = 1) => { const r = TG.j[n]; if (!r) return; if (a !== 1) ctx.globalAlpha = a; ctx.drawImage(TG.img, r[0], r[1], r[2], r[3], q(x), q(y), r[2], r[3]); if (a !== 1) ctx.globalAlpha = 1; };
const tgMid = (n, x, y, a) => { const r = TG.j[n]; tgArt(n, x - r[2] / 2, y - r[3] / 2, a); };
function teaUnder(t) {
  const s = TG.s, own = teaS().own;
  if (!s) return;
  ctx.fillStyle = s.T.dusk ? '#625ca4' : '#b8e0f6'; ctx.fillRect(-132, -140, 396, 141);                       // it goes on past the edges, whatever shape the phone is
  for (const x of [-132, 132, 0]) tgArt(s.T.dusk ? 'dusk' : 'back', x, 0);
  if (own.lights) { for (const x of [-132, 0, 132]) tgArt('lamps', x, -7); }
  if (own.clip) { tgArt('tea_bunny', 32, 32); tgArt('tea_cat', 76, 32); }
  if (own.fount) tgArt('tea_fount0', -8, 30);
  if (own.gram) tgArt('tea_gram', 110, 36);
  if (s.T.dusk) for (const x of [6, 44, 88, 126]) { ctx.globalAlpha = .16 + .03 * Math.sin(t * 3 + x); ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x, 48, 24, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
}
function teaBake(o, on, x, y, at) {                                          // a bake with so many on it, by its top left corner; at: which places they've got, or in order
  tgArt('bk_' + o.b, x, y);
  const n = (o.o || []).length;
  on.map((k, i) => [k, at ? at[i] : i]).sort((a, b) => a[1] - b[1]).forEach(([k, i]) => tgMid('tp_' + k, x + 11 + (i - (n - 1) / 2) * 6, y + TG_BY[o.b] + 1 - 3));
}
function teaSmall(o, x, y, on = o.o || []) {                                 // the whole order, middle at x, foot at y: in the bubble, on the waiter, on the table
  const w = (o.t ? 15 : 0) + (o.b ? 22 : 0) + (o.t && o.b ? 1 : 0); let X = x - w / 2;
  if (o.t) { tgArt('or_' + o.t, X, y - 13); X += 16; }
  if (o.b) teaBake(o, on, X, y - 14);
}
function teaGuest(s, g, t) {
  const move = g.st === 'in' || g.st === 'out', joy = g.st === 'eat', hop = joy ? Math.abs(Math.sin((s.t - g.ate) * 8)) * Math.max(0, 1 - (s.t - g.ate) / 1.2) * 4 : 0;
  if (g.pal) {
    const y = 64 + clamp((teaTopOf(g.id) - 14) * .6, 2, 14) - hop - (move ? Math.abs(Math.sin(s.t * 9)) * 4 : 0), c = roomPix(g.id, joy ? 'joy' : (t + g.ph) % 3.6 < .14 ? 'closed' : 'open', 0);
    ctx.drawImage(c, q(g.x - 32), q(y - 58));
    return;
  }
  const A = PE.folk[g.id].anims[move ? 'side_walk' : 'down_idle'], [cw, ch] = PE.cell, [ax, ay] = PE.feet, f = A.frames[move ? Math.floor(s.t * 7) % A.frames.length : poseFrame(A, t + g.ph) % A.frames.length];
  ctx.save(); ctx.translate(q(g.x), q(84 - hop)); if (move && g.dir > 0) ctx.scale(-1, 1); ctx.drawImage(peopleImg, f[0], f[1], cw, ch, -ax, -ay, cw, ch); ctx.restore();
}
function teaItems(items, t) {
  const s = TG.s;
  if (!s) return;
  const set = teaSet();
  s.seats.forEach((g, i) => { if (g) items.push([10 + (g.st === 'out' || g.st === 'in' ? 0 : 1), () => teaGuest(s, g, t)]); });
  TG_X.forEach((x, i) => { if (i === 1 && s.T.seats < 3) return; items.push([20 + i, () => {
    const g = s.seats[i];
    tgArt('tb_' + set, x - 20, 64);
    if (g && g.st === 'eat') teaSmall(g.o, x, 74, s.t - g.ate > 1.2 ? [] : g.o.o);
    else if (g && g.st === 'wait') { const m = teaMood(g); for (let k = 0; k < 3; k++) teaHeart(x - 9 + k * 7, 79 + (k === m - 1 && g.pat < .65 && m > 1 ? Math.round(Math.sin(s.t * 5) * .6) : 0), k < m); }
  }]); });
  items.push([40, () => {                                                    // the waiter, with it all on its head
    const w = s.w, x = w.x, joy = w.joy, air = w.hop && s.t - w.hop < .3 ? Math.sin((s.t - w.hop) / .3 * Math.PI) * 6 : 0, moving = w.st === 'go' && !w.load ? false : w.st === 'go' || w.st === 'back' || Math.abs(x - TG_WAIT) > 1 && w.st === 'wait';
    ctx.save(); if (w.face < 0) { ctx.translate(q(x) * 2, 0); ctx.scale(-1, 1); }
    ringBeast(w.id, w.S, x, 99, t, {air, still: !moving, joy: !!joy});
    ctx.restore();
    if (w.load) { const y = 99 - teaTopOf(w.id) - 1 - (moving ? Math.abs(Math.sin(w.S.run / 5)) * 2 : 0); ctx.fillStyle = '#7078a0'; ctx.fillRect(q(x) - 15, q(y), 31, 3); ctx.fillStyle = '#eef4ff'; ctx.fillRect(q(x) - 14, q(y), 29, 2); teaSmall(w.load.g.o, x, y, w.load.lick ? (w.load.g.o.o || []).slice(1) : w.load.g.o.o); }
  }]);
  items.push([50, () => teaCounter(s, t)]);
  items.push([60, () => { for (const g of s.seats) if (g && g.st === 'wait') teaBubble(s, g, t); }]);
}
function teaHeart(x, y, on) { ctx.fillStyle = on ? '#8a2f55' : '#b9a4b4'; for (const [a, b, w] of [[1, 0, 1], [3, 0, 1], [0, 1, 5], [0, 2, 5], [1, 3, 3], [2, 4, 1]]) ctx.fillRect(q(x) + a, q(y) + b, w, 1); if (on) { ctx.fillStyle = '#ff6f96'; ctx.fillRect(q(x) + 1, q(y) + 1, 3, 1); ctx.fillRect(q(x) + 1, q(y) + 2, 3, 1); ctx.fillRect(q(x) + 2, q(y) + 3, 1, 1); ctx.fillStyle = '#ffc4d4'; ctx.fillRect(q(x) + 1, q(y) + 1, 1, 1); } }
function teaBubble(s, g, t) {
  const k = clamp((s.t - g.sat) / .22, 0, 1), x = g.to, y = 36 + Math.round((1 - k) * 4), mine = s.tray && s.tray.g === g;
  if (k < .3) return;
  tgArt('bubble', x - 21, y - 26);
  if (g.hide) { ctx.textAlign = 'center'; ctx.font = "10px 'Pixelify Sans'"; ctx.fillStyle = '#7a4a52'; ctx.fillText('Same', x + 1, y - 17); ctx.fillText('again?', x + 1, y - 8); ctx.textAlign = 'left'; }
  else teaSmall(g.o, x + 1, y - 7);
  if (g.made) { ctx.globalAlpha = .5; ctx.fillStyle = '#fffaee'; ctx.fillRect(q(x) - 20, y - 25, 41, 19); ctx.globalAlpha = 1; ctx.fillStyle = '#5ea85e'; for (const [a, b] of [[-3, 0], [-2, 1], [-1, 2], [0, 1], [1, 0], [2, -1], [3, -2]]) ctx.fillRect(q(x) + a, y - 16 + b, 2, 2); }
  else if (mine) { ctx.fillStyle = '#e8598a'; ctx.fillRect(q(x) - 19, y - 26, 39, 1); ctx.fillRect(q(x) - 19, y - 6, 16, 1); ctx.fillRect(q(x) + 4, y - 6, 16, 1); ctx.fillRect(q(x) - 21, y - 24, 1, 17); ctx.fillRect(q(x) + 21, y - 24, 1, 17); }
}
function teaCounter(s, t) {
  const [kx, ky, kw, kh] = TG.j.counter;
  for (const x of [-132, 0, 132]) { tgArt('counter', x, TG_TOP); for (let y = TG_TOP + kh; y < 320; y += 66) ctx.drawImage(TG.img, kx, ky + kh - 66, kw, 66, x, y, kw, 66); }
  const tr = s.tray, shake = n => s.t - (s.jolt[n] || -9) < .35 ? Math.round(Math.sin((s.t - s.jolt[n]) * 50) * 2) : 0, want = tr && !tr.teaOk ? tr.g.o.t : null;
  for (const [k, x] of teaCols(teaMenu('t'))) { ctx.globalAlpha = .18; ctx.fillStyle = '#5a3440'; ctx.fillRect(q(x) - 9, 121, 18, 2); ctx.globalAlpha = 1; if (!(s.pot && s.pot.k === k)) tgMid('pot_' + k, x + shake('pot_' + k), 113); }
  // the tray
  tgArt('tray', 20, 125);
  const jobs = [...s.queue.filter(q0 => s.t - q0.ready < .42), tr].filter(Boolean);
  for (const J of jobs) {
    const o = J.g.o, off = J.ready ? (s.t - J.ready) / .42 : 0, dy = off * -26, a = J.ready ? 1 - off * .9 : clamp((s.t - J.t) / .2, 0, 1), hide = J.g.hide;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(0, q(dy));
    if (o.t) {
      const [x, y] = teaCupAt(J);
      tgArt('cup', x, y);
      if (J.tea > 0) for (let i = 0; i < Math.min(9, Math.round(J.tea)); i++) { const r = 8 - i, m = TG_CUP[r]; ctx.fillStyle = i === Math.min(9, Math.round(J.tea)) - 1 ? '#fff4e0' : TG_TEA[o.t][1]; ctx.globalAlpha = a * (i === Math.min(9, Math.round(J.tea)) - 1 ? .75 : .92); ctx.fillRect(x + m, y + 2 + r, 21 - m * 2, 1); }
      ctx.globalAlpha = a;
      if (!J.teaOk) { const blink = .7 + .3 * Math.sin(s.t * 6); ctx.globalAlpha = a * blink; ctx.fillStyle = '#e8598a'; ctx.fillRect(x - 3, y + 2 + 9 - TG_LINE[1], 4, 1); ctx.fillRect(x - 3, y + 2 + 9 - TG_LINE[0], 4, 1); ctx.fillRect(x - 3, y + 2 + 9 - TG_LINE[1], 1, TG_LINE[1] - TG_LINE[0] + 1); for (let i = 0; i < 15; i += 3) ctx.fillRect(x + 3 + i, y + 2 + 9 - TG_LINE[0] - 1, 2, 1); ctx.globalAlpha = a; }
      else for (let i = 0; i < 2; i++) { const k = (t * .6 + i * .5) % 1; ctx.globalAlpha = a * .5 * (1 - k); ctx.fillStyle = '#fff'; ctx.fillRect(q(x + 8 + i * 4 + Math.sin(k * 7)), q(y - k * 9), 1, 3); }
      ctx.globalAlpha = a;
    }
    if (o.b) {
      const [x, y] = teaBakeAt(J);
      tgArt('plate', x - 2, y + 11);
      const flying = s.fly.some(f => f.cake === J), coming = s.fly.filter(f => f.top === J).length;
      if (J.cake && !flying) teaBake(o, J.on.slice(0, J.on.length - coming), x, y - 1, J.at);
      else if (!J.cake && !hide) { ctx.globalAlpha = a * (.26 + .06 * Math.sin(s.t * 5)); teaBake(o, [], x, y - 1); ctx.globalAlpha = a; }
    }
    ctx.restore();
  }
  // along the front: the bakes, and then what goes on them
  const c = teaRow(s), row = teaCols(teaMenu(c)), up = s.rowC === c ? clamp((s.t - s.rowT) / .16, 0, 1) : 0;
  if (s.rowC !== c) { s.rowC = c; s.rowT = s.t; }
  for (const [k, x] of row) { const n = (c === 'b' ? 'bk_' : 'bowl_') + k; ctx.globalAlpha = .18; ctx.fillStyle = '#5a3440'; ctx.fillRect(q(x) - 11, 179, 22, 2); ctx.globalAlpha = 1; if (c === 'b') tgMid('plate', x, 178); tgMid(n, x + shake(n), 170 + (1 - up) * 14); }
  for (const f of s.fly) { const k = clamp((s.t - f.t) / f.d, 0, 1), x = f.from[0] + (f.to[0] - f.from[0]) * k, y = f.from[1] + (f.to[1] - f.from[1]) * k - Math.sin(k * Math.PI) * 14; tgMid(f.n, x, y); }
  // the pot, over the cup
  if (s.pot && tr && tr.g.o.t) {
    const [cx, cy] = teaCupAt(tr), k = clamp((s.t - s.pot.t) / .2, 0, 1), b = s.pot.off ? 1 - clamp((s.t - s.pot.off) / .16, 0, 1) : 1, e = k * b;
    if (e < .6) tgMid('pot_' + s.pot.k, s.pot.x + (cx + 24 - s.pot.x) * e, 113 + (cy - 14 - 113) * e);
    else {
      tgArt('pour_' + s.pot.k, cx + 9, cy - 27);
      if (!s.pot.off && k === 1 && !tr.teaOk) { ctx.fillStyle = TG_TEA[s.pot.k][1]; ctx.fillRect(cx + 10, cy - 9, 2, 20 - Math.min(9, tr.tea)); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(cx + 10, cy - 9 + Math.floor(s.t * 40) % 8, 1, 3); }
    }
  } else if (s.pot) s.pot = null;
  // the first time: a finger, showing how
  if (!teaS().said && want && !s.pot && tr.tea < 1) { const p = teaCols(teaMenu('t')).find(([k]) => k === want); if (p) igHand(p[1] + 1, 114 + Math.abs(Math.sin(s.t * 3)) * 3); }
  else if (!teaS().n && tr && tr.teaOk && !tr.cake && tr.g.o.b) { const p = row.find(([k]) => k === tr.g.o.b); if (p) igHand(p[1] + 1, 171 + Math.abs(Math.sin(s.t * 3)) * 3); }
}
function teaFx() { const s = TG.s; if (s) igFx(s); }
document.head.insertAdjacentHTML('beforeend', `<style>
.tgi { display: inline-block; background-image: url(wild/tea.png); image-rendering: pixelated; background-repeat: no-repeat; vertical-align: middle; }
.tgcups { display: flex; justify-content: center; gap: 12px; margin: 4px 0 10px; } .tgcups .off { filter: grayscale(1) opacity(.28); }
.tgh { margin: 10px 0 6px; font: 600 15px Nunito, sans-serif; color: var(--ink); } .tgrow { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; } .tgrow span { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; min-height: 58px; } .tgrow small { font-size: 12.5px; line-height: 15px; text-align: center; color: var(--ink); }
.tgswap { margin-top: 14px; align-items: center; } .tgswap .ics { min-width: 56px; display: flex; justify-content: center; } .tgswap small { display: block; margin-top: 2px; } .tgq { font: 600 30px 'Pixelify Sans'; color: var(--hair); }
.tggrid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin: 8px 0 12px; } .tgcard { display: flex; flex-direction: column; align-items: center; min-width: 0; padding: 9px 7px; border: 2px solid var(--hair); border-radius: 13px; background: var(--well); color: var(--ink); cursor: pointer; } .tgcard.on { background: var(--blush); } .tgcard[data-poor] { opacity: .62; }
.tgcard span { display: flex; align-items: flex-end; justify-content: center; height: 84px; margin-bottom: 6px; max-width: 100%; overflow: hidden; } .tgcard b { font: 600 14.5px/18px Nunito, sans-serif; } .tgcard small { font: 500 12.5px/16px Nunito, sans-serif; text-align: center; margin: 2px 0; } .tgcard em { display: flex; align-items: center; gap: 5px; margin-top: auto; padding-top: 4px; font: 600 14px Nunito, sans-serif; color: var(--rose); }
.tgjar { display: flex; align-items: center; justify-content: center; gap: 5px; } .tgdot { display: inline-block; width: 9px; height: 9px; margin-left: 7px; border-radius: 50%; background: var(--rose); }
</style>`);
