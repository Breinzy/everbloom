'use strict';
// Her own clothes, and the things that can't be bought.
//   Clothes   Pearl's basket has a page of them (dress.js), and so do the hooks by the cabin door
//             and a button in the bag. Bought once, hers for good; some come with a hat, which can
//             go with any of the others, or stay on its hook.
//   Specials  hats for the animals and outfits for her that Pearl only makes when they've been
//             earned: a good long list of bugs, a legendary fish, the bottom of the mine. They're
//             never for sale. The basket's third page has every one, with how far along she is.
//
// Every outfit's the same girl in the same walks, with other clothes on: tools/art/outfits.py
// draws them, and wild/fits.json has what goes where in every frame. Here it's put together
// with the rest of her (her hair, her face, her glasses), one frame at a time, as it's wanted.
//   save.fit: {own: {id: 1}, on: what she's wearing (nothing: her own dress), hat: an outfit whose hat
//              she's got on instead of its own, or '' for none, base: how far along she was with each
//              of the specials when the basket opened}
//   save.helped: how many notes on the board she's seen to
// Loaded after dress.js; shares the page's globals.

const FT = {j: null, pics: new Map(), pals: {}, shots: {}, turn: 0, had: null};
artSheet('fits', ['wild/fits.json'], j => { FT.j = j; });
// [what it's called, what Pearl asks for it, what she says about it]; in the order they turn up in her basket
const FITS = {
  sundress: ['Yellow sundress', 700, 'With a straw hat.'], slicker: ['Yellow raincoat', 900, 'With a sou’wester, and red wellies.'], jumper: ['Cosy jumper', 800, 'With a green skirt and a beret.'],
  coat: ['Red winter coat', 1200, 'Lined, with a bobble hat.'], pinafore: ['Gingham pinafore', 950, 'With a clean apron.'], pyjamas: ['Star pyjamas', 850, 'With a nightcap. Slippers, too.'],
  sailor: ['Sailor dress', 1000, 'With a very smart hat.'], dungarees_mustard: ['Mustard dungarees', 600, 'With green wellies.'], party: ['Pink party dress', 1600, 'Three layers. It swishes.'],
  sundress_sky: ['Blue sundress', 700, 'With a hat to match.'], jumper_rose: ['Pink jumper', 800, 'With a beret, and white tights.'], coat_forest: ['Green winter coat', 1200, 'Lined, with a bobble hat.'],
  party_lilac: ['Lilac party dress', 1600, 'Three layers. It swishes.'],
};
const FIT_WON = {dungarees: 'Dungarees', butterfly: 'Butterfly dress', captain: 'Captain’s coat', crystal: 'Crystal gown', moon: 'Moonlight robe', foxsuit: 'Fox suit', harvest: 'Harvest dress', blossom: 'Everbloom gown', rider: 'Show jacket', china: 'Tea dress', hibiscus: 'Hibiscus dress'};
const FIT_IDS = Object.keys(FITS), fitName = id => FIT_WON[id] || FITS[id][0], FIT_ALL = Object.keys(FIT_WON).concat(FIT_IDS);
const FIT_FIRST = 7, FIT_DAILY = 1;
const fitS = () => save.fit || (save.fit = {own: {}, on: null});
const hasFit = id => !!(save.fit && save.fit.own[id]);
const inWardrobe = () => FIT_IDS.slice(0, FIT_FIRST + FIT_DAILY * Math.max(0, dressDay() - (dressS().from || dressDay())));
function fitGet(id) { fitS().own[id] = 1; }
function fitPut(id) { const S = fitS(); S.on = id; delete S.hat; persist(); return !!id; }          // (with its own hat, whatever she had on before)
const fitNow = () => save && save.fit && save.fit.on || null;
const hatOf = id => FT.j && FT.j.fits[id] && FT.j.fits[id].hat ? id : '';                             // an outfit's hat goes by the outfit's name
const hatNow = () => { const S = save && save.fit; return !S ? '' : S.hat !== undefined ? S.hat : hatOf(S.on); };

// ------------------------------------------------------------------ putting her together
function ftPic(i) {                                                         // one little picture: {w, d: its keys}
  let p = FT.pics.get(i);
  if (!p) {
    const [w, s] = FT.j.grids[i].split('|');
    let n = 0, num = '';
    for (const ch of s) if (ch >= '0' && ch <= '9') num += ch; else { n += num ? +num : 1; num = ''; }
    FT.pics.set(i, p = {w: +w, d: decode(s, n)});
  }
  return p;
}
function ftPal(id) {                                                        // everybody's colours, and this outfit's on top
  if (!id) return pal;
  if (!FT.pals[id]) { const c = FT.pals[id] = pal.slice(); for (const [k, v] of Object.entries(FT.j.fits[id].c)) c[k.charCodeAt(0)] = vivid(v); }
  return FT.pals[id];
}
function herFrame(fit, hat, anim, i) {
  const [w, h] = D.cell, out = new Array(w * h), F = fit && FT.j.fits[fit], H = hat && FT.j.fits[hat], hood = !!H && FT.j.hoods.includes(H.hat);
  const lay = (n, x, y, c) => { const p = ftPic(n); for (let k = 0; k < p.d.length; k++) if (p.d[k]) { const X = x + k % p.w, Y = y + (k / p.w | 0); if (X < w && Y < h) out[Y * w + X] = c[p.d[k]]; } };
  const mine = {};
  if (F) for (const [k, n, x, y] of FT.j.cuts[F.cut][anim][i]) mine[k] = [n, x, y];
  const wear = k => { if (mine[k]) lay(...mine[k], ftPal(fit)); }, top = () => { const a = H && FT.j.hats[H.hat][anim][i]; if (a) lay(...a, ftPal(hat)); };
  wear('under');
  for (const [name, d] of decoded[anim][i]) {
    if (!enabled(name) || name === 'hat' || (hood && name.startsWith('hairback'))) continue;
    if (F && name === 'body') wear('mid');
    if (F && (name === 'body' || name === 'arms')) { wear(name); continue; }
    for (let k = 0; k < d.length; k++) if (d[k]) out[k] = pal[d[k]];
  }
  if (hood && anim.startsWith('up')) { top(); wear('over'); } else { wear('over'); top(); }
  const c = document.createElement('canvas'), g = (c.width = w, c.height = h, c.getContext('2d')), im = g.createImageData(w, h);
  for (let k = 0; k < out.length; k++) if (out[k]) im.data.set([out[k][0], out[k][1], out[k][2], 255], k * 4);
  g.putImageData(im, 0, 0);
  return c;
}
const _witchFrameFT = witchFrame;
witchFrame = function (anim, i) {
  const fit = fitNow(), hat = hatNow();
  if (!FT.j || !(fit || hat) || (fit && !FT.j.fits[fit])) return _witchFrameFT(anim, i);
  const who = fit + ' ' + hat, key = 'fit ' + anim + i;
  if (FT.on !== who) { FT.on = who; for (const k of [...cache.keys()]) if (k.startsWith('fit ')) cache.delete(k); }
  if (!cache.has(key)) cache.set(key, herFrame(fit, hat, anim, i));
  return cache.get(key);
};

// ------------------------------------------------------------------ her at the top of the basket, and the little pictures of her
const TURNS = [['down_idle', 0], ['side_idle', 0], ['up_idle', 0], ['side_idle', 1]];
function herCanvas(fit, hat) {                                              // fit: one she's trying (with its hat); nothing: as she is
  if (hat !== undefined) { fit = fitNow(); hat = hatNow(); } else hat = hatOf(fit);
  const c = document.createElement('canvas'), g = c.getContext('2d'), [anim, flip] = TURNS[FT.turn];
  c.width = 120; c.height = 59; c.className = 'her';
  const step = () => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage((zones.home.base || zones.home).ground, 265, 603, 120, 59, 0, 0, 120, 59);
    g.fillStyle = 'rgba(40,60,30,.22)'; g.fillRect(50, 54, 20, 3); g.fillRect(53, 53, 14, 5);
    const n = Math.floor(performance.now() / 480) % D.anims[anim].frames.length;
    g.translate(60, 56 - D.feet[1]); g.scale(flip ? -1 : 1, 1);
    g.drawImage(herFrame(fit, hat, anim, n), -D.feet[0], 0);
  };
  step();
  const tick = setInterval(() => { if (c.isConnected) step(); else if (c.seen) clearInterval(tick); c.seen = c.seen || c.isConnected; }, 160);
  return c;
}
function herPic(fit, hat = hatOf(fit), k = 2) {                              // for a button
  if (!FT.j) return '';
  const id = fit + ' ' + hat;
  if (!FT.shots[id]) {
    const c = document.createElement('canvas');
    c.width = 34; c.height = 52;
    c.getContext('2d').drawImage(herFrame(fit, hat, 'down_idle', 0), -4, -3);
    FT.shots[id] = c.toDataURL();
  }
  return `<img src="${FT.shots[id]}" alt="" width="${34 * k}" height="${52 * k}" style="image-rendering: pixelated">`;
}
function hatPic(id) {                                                       // just the hat off one of them
  if (!FT.shots['hat ' + id]) {
    const [n] = FT.j.hats[FT.j.fits[id].hat].down_idle[0], p = ftPic(n), c = document.createElement('canvas'), h = p.d.length / p.w, g = (c.width = p.w, c.height = h, c.getContext('2d')), im = g.createImageData(p.w, h), P_ = ftPal(id);
    p.d.forEach((k, i) => { if (k) im.data.set([...P_[k], 255], i * 4); });
    g.putImageData(im, 0, 0);
    FT.shots['hat ' + id] = {src: c.toDataURL(), w: p.w, h};
  }
  const s = FT.shots['hat ' + id];
  return `<img src="${s.src}" alt="" width="${s.w * 2}" height="${s.h * 2}" style="image-rendering: pixelated">`;
}

// ------------------------------------------------------------------ the basket's page of clothes
function fitsPage(p, fits, neu, tag, purse) {
  const own = FIT_ALL.filter(hasFit), tops = own.filter(hatOf), on = fitNow(), top = hatNow();
  const cell = (id, cost) => `<button type="button" data-pick="f_${id}" class="${p === 'f_' + id || !p && on === id ? 'on' : ''}${hasFit(id) || purse >= cost ? '' : ' short'}" aria-label="${fitName(id)}">${neu('f_' + id)}${herPic(id)}${tag(id, hasFit(id), cost)}</button>`;
  return (tops.length ? `<div class="dr-tops"><span>On your head</span><button type="button" data-top="" class="${top ? '' : 'on'}">Nothing</button>${tops.map(id => `<button type="button" data-top="${id}" class="${top === id ? 'on' : ''}" aria-label="The hat from the ${lc(fitName(id))}">${hatPic(id)}</button>`).join('')}</div>` : '') +
    `<div class="dr-grid dr-fits"><button type="button" data-own class="${!p && !on ? 'on' : ''}" aria-label="Your own dress">${herPic(null, '')}<small>Your own</small></button>` +
    own.map(id => cell(id, 0)).join('') + fits.filter(id => !hasFit(id)).map(id => cell(id, FITS[id][1])).join('') + '</div>';
}

// ------------------------------------------------------------------ what can't be bought: what she has to do, how far along she is, and what it gets her
// t: what to do, for so many; d: what she did; steps: [how many, what for] (f_: an outfit, else a hat)
// All of it's counted from the day Pearl's basket opens (save.fit.base: how far she'd got by then), so there's
// something to do for every one of them however far along she is. of: as many as there are, which always does.
const featBase = k => (save.fit && save.fit.base && save.fit.base[k]) || 0, featNow = () => ({...Object.fromEntries(FEATS.map(f => [f.k, f.have()])), down: (save.mine && save.mine.down) || 0});
const newer = k => featBase(k) ? 'new ' : '', more = k => featBase(k) ? 'more ' : '';
const treeDone = () => featBase('tree') >= Object.keys(BUNDLES).length;     // (every bundle was in already: it's eggs, for her)
const deepOnce = () => featBase('mine') >= 12;                               // (she knows the way down: it's how many floors, not which)
const eggsOut = () => save.fam ? famS().eggs - eggsWaiting().length : 0;
const NIGHT_FISH = FISH_IDS.filter(f => FISH[f].times === 'n'), NIGHT_BUGS = BUG_IDS.filter(b => [NIGHTTIME, EVENING, LATE].includes(BUGS[b].h));
const FEATS = [
  {k: 'bugs', unit: 'kinds of bug', t: n => `Catch ${n} ${newer('bugs')}kinds of bug`, d: n => `catching ${n} ${newer('bugs')}kinds of bug`, have: () => bugKinds(), of: BUG_IDS.length, steps: [[8, 'flutter'], [18, 'f_butterfly']]},
  {k: 'fish', unit: 'kinds of fish', t: n => `Catch ${n} ${newer('fish')}kinds of fish`, d: n => `catching ${n} ${newer('fish')}kinds of fish`, have: () => FISH_IDS.filter(caught).length, of: FISH_IDS.length, steps: [[14, 'angler']]},
  {k: 'legend', unit: 'legendary fish', t: n => n > 1 ? `Catch ${n} ${newer('legend')}legendary fish` : `Catch a ${newer('legend')}legendary fish`, d: n => n > 1 ? `catching ${n} ${newer('legend')}legendary fish` : `catching a ${newer('legend')}legendary fish`, have: () => FISH_IDS.filter(f => FISH[f].special && caught(f)).length, of: FISH_IDS.filter(f => FISH[f].special).length, steps: [[1, 'koi'], [4, 'f_captain']]},
  {k: 'night', unit: 'found after dark', t: n => `Catch ${n} ${newer('night')}things that only come out after dark`, d: n => `catching ${n} things that only come out after dark`, have: () => NIGHT_FISH.filter(caught).length + NIGHT_BUGS.filter(bugSeen).length, of: NIGHT_FISH.length + NIGHT_BUGS.length, steps: [[4, 'starhat'], [8, 'f_moon']]},
  {k: 'mine', unit: 'floors down', t: n => deepOnce() ? `Go down ${n} more floors of the mine` : `Get down to floor ${n} of the mine`, d: n => deepOnce() ? `going down ${n} floors of the mine` : `getting down to floor ${n}`, have: () => (save.mine && save.mine.deepest) || 0, got: () => deepOnce() ? (save.mine.down || 0) - featBase('down') : save.mine ? save.mine.deepest : 0, steps: [[12, 'lamp'], [30, 'crystal'], [50, 'f_crystal']]},
  {k: 'eggs', unit: 'hatched', t: n => `Hatch ${n} ${more('eggs')}eggs at the Everbloom`, d: n => `hatching ${n} eggs`, have: eggsOut, steps: [[3, 'eggshell']]},
  {k: 'coats', unit: 'coats', t: n => `Find ${n} ${featBase('coats') ? 'new' : 'different'} coats, in the field or from an egg`, d: n => `finding ${n} ${featBase('coats') ? 'new' : 'different'} coats`, have: () => FAM_.coats ? Object.keys(FAM_.coats).reduce((a, k) => a + coatsOf(k).filter(c => coatFound(k, c.id)).length, 0) : 0, steps: [[14, 'f_foxsuit']]},
  {k: 'help', unit: 'favours', t: n => `Do ${n} ${more('help')}favours for the neighbours`, d: n => `${n} favours for the neighbours`, have: () => Object.values(save.quests || {}).reduce((a, q) => a + (q.i || 0), (save.helped || 0) + ((save.acre && save.acre.bunches) || 0)), steps: [[5, 'pumpkin'], [15, 'f_harvest']]},
  {k: 'tree', get unit() { return treeDone() ? 'hatched' : 'bundles'; }, t: n => treeDone() ? `Hatch ${n} more eggs at the Everbloom` : 'Fill every bundle at the Everbloom', d: n => treeDone() ? `hatching ${n} eggs at the Everbloom` : 'filling every bundle at the Everbloom',
    have: () => save.bundles || save.bloom ? Object.keys(BUNDLES).filter(bundleDone).length : 0, got: () => treeDone() ? eggsOut() - featBase('eggs') : FEATS.find(f => f.k === 'tree').have(), get steps() { return [[treeDone() ? 8 : Object.keys(BUNDLES).length, 'f_blossom']]; }},
  {k: 'ring', unit: 'golds', t: n => `Win ${n} gold rosettes at your own show ring`, d: n => `winning ${n} golds at the show ring`, have: () => ringGolds(), steps: [[3, 'rider'], [10, 'f_rider']]},
  {k: 'tea', unit: 'cups', t: n => `Win ${n === 9 ? 'all nine' : n} cups at your own tea garden`, d: n => `winning ${n === 9 ? 'all nine' : n} cups at the tea garden`, have: () => teaCups(), steps: [[4, 'teapot'], [9, 'f_china']]},
  {k: 'fruit', unit: 'caught', t: n => `Catch ${n} in one go in your own orchard`, d: n => `catching ${n} in one go in the orchard`, have: () => (save.acre && save.acre.fruit && save.acre.fruit.best) || 0, steps: [[60, 'goldapple']]},
  {k: 'field', unit: 'pictures', t: n => `Grow ${n} different pictures in your own flower field`, d: n => `growing ${n} pictures in the flower field`, have: () => Object.keys((save.acre && save.acre.pics) || {}).length, steps: [[8, 'sunflower']]},
  {k: 'bath', unit: 'bathed', t: n => `Give ${n} different animals a bath`, d: n => `giving ${n} animals a bath`, have: () => bathed(), steps: [[10, 'showercap']]},
  {k: 'balloons', unit: 'taps', t: n => `Get to ${n} with the balloons in the playroom`, d: n => `getting to ${n} with the balloons`, have: () => balloonBest(), steps: [[100, 'balloon']]},
  {k: 'snap', unit: 'photographs', t: n => `Take ${n} photographs with three stars`, d: n => `taking ${n} three-star photographs`, have: () => snapThree(), steps: [[12, 'camera']]},
  {k: 'sky', unit: 'in the stars', t: n => `Find ${n} friends through the telescope`, d: n => `finding ${n} friends in the stars`, have: () => skyCount(), steps: [[10, 'crescent']]},
  ...[['monkey', 'vines', 'bananapeel'], ['piglet', 'raft', 'sailor'], ['cockatoo', 'dance', 'crest'], ['turtle', 'hatch', 'seashell']].map(([a, k, hat]) => (   // Coconut Island's golden shells: a hat for each of its games
    {k, unit: 'golden shells', t: n => `Win ${n} golden shells ${rescued(a) ? ISLE_AT[a] : 'on Coconut Island'}`, d: n => `winning ${n} golden shells ${ISLE_AT[a]}`, have: () => shellsOf(a), steps: [[6, hat]]})),
  {k: 'shells', unit: 'golden shells', t: n => `Win ${n} of the 36 golden shells on Coconut Island`, d: n => `winning ${n} golden shells`, have: () => shellsAll(), steps: [[30, 'f_hibiscus']]},
  {k: 'stag', unit: '', t: () => rescued('stag') ? 'Bring the white stag home' : 'Find somebody with antlers like these', d: () => 'bringing the white stag home', have: () => rescued('stag') ? 1 : 0, steps: [[1, 'antlers']]},
];
const wonHas = p => p.startsWith('f_') ? hasFit(p.slice(2)) : hasWear(p), wonName = p => p.startsWith('f_') ? fitName(p.slice(2)) : wearName(p);
const wonOf = p => { for (const f of FEATS) for (const [n, id] of f.steps) if (id === p) return [f, n]; };
const featGot = f => f.got ? f.got() : f.of && f.have() >= f.of ? f.of : f.have() - featBase(f.k);            // how far along she is, since the basket opened
const wonHow = p => { const [f, n] = wonOf(p); return `${f.t(n)}.${n > 1 ? ` ${Math.min(n, featGot(f))} of ${n} so far.` : ''}`; };
function wonPage(p) {
  return `<div class="dr-won">${FEATS.map(f => {
    const have = featGot(f), last = f.steps[f.steps.length - 1][0], [n] = f.steps.find(([n]) => have < n) || [last];
    return `<section><h5>${f.t(n)}<span>${have >= last ? 'Done!' : n > 1 ? `${have} of ${n}` : ''}</span></h5>${n > 1 && have < last ? `<div class="bar"><i style="width: ${Math.round(have / n * 100)}%"></i></div>` : ''}<div class="steps">` +
      f.steps.map(([m, id]) => `<button type="button" data-pick="${id}" class="${id.startsWith('f_') ? 'fit' : ''}${p === id ? ' on' : ''}${wonHas(id) ? ' got' : ''}" aria-label="${wonName(id)}">${id.startsWith('f_') ? herPic(id.slice(2), undefined, 4 / 3) : wearImg(id, 58, 46)}<small>${wonHas(id) ? 'Yours' : m > 1 ? `At ${m}` : 'Not yet'}</small></button>`).join('') + '</div></section>';
  }).join('')}</div>`;
}

// ------------------------------------------------------------------ and when she's done it: hers there and then, and a card as soon as nothing else is going on
let wonAt = 0;
function wonTick(dt) {
  if (!save || G.intro || !FT.j || !DR.j || !dressS().from || (wonAt -= dt) > 0) return;
  wonAt = 1.2;
  const S = fitS(), had = FT.had, now = FT.had = {};
  let any = false;
  for (const f of FEATS) {
    const have = now[f.k] = featGot(f);
    for (const [n, p] of f.steps) if (have >= n && !wonHas(p)) { if (p.startsWith('f_')) fitGet(p.slice(2)); else dressGet(p); (S.news = S.news || []).push(p); any = true; }
    const next = f.steps.find(([n]) => have < n);                             // nearly there: worth a word
    if (had && next && have > had[f.k] && next[0] - have <= 2 && next[0] > 2) FT.near = [f, next[0], next[1]];
  }
  if (any) persist();
  if (modal() || speaking() || !lull(2.5) || (mm() && witch.path.length)) return;
  if (S.news && S.news.length) { openWon(S.news); return; }
  if (FT.near) {
    const [f, n, p] = FT.near, have = featGot(f); FT.near = null;
    if (have < n) toast(`${n - have === 1 ? 'One' : 'Two'} more for the ${lc(wonName(p)).replace(/^a /, '')}`, `${have} of ${n} ${f.unit}. It’s on the Special page of Pearl’s basket.`, 'ck_dress');
  }
}
function openWon(list) {
  const p = list[0], fit = p.startsWith('f_'), many = list.length > 1;
  const what = many ? `<div class="dr-grid${list.some(p => p.startsWith('f_')) ? ' dr-fits' : ''}" style="margin-bottom: 10px">${list.map(p => `<button type="button" data-see="${p}" aria-label="${wonName(p)}">${p.startsWith('f_') ? herPic(p.slice(2)) : wearImg(p, 58, 46)}<small>${wonName(p)}</small></button>`).join('')}</div>`
    : '<div class="dr-stage"></div>';
  openSheet('won', many ? 'Look what you’ve earned' : wonName(p), null, what +
    `<p class="body" style="margin: 0 0 12px">${many ? 'Pearl’s been busy. You can’t buy any of these: they’re for everything you’ve done already.' : `For ${wonOf(p)[0].d(wonOf(p)[1])}. Pearl made it up specially, and there isn’t another one anywhere.`}</p>` +
    `<div class="row" style="justify-content: flex-end; gap: 8px"><button class="btn ghost" data-later>Later</button><button class="btn" data-see="${p}">${many ? 'Try them on' : fit ? 'Put it on' : 'Try it on'}</button></div>`);
  const b = $('#sheet-body'), at = b.querySelector('.dr-stage');
  FT.turn = 0;
  if (at) at.append(fit ? herCanvas(p.slice(2)) : dressCanvas(PETS[DR.at] ? DR.at : 'grey', {head: p}, 'joy'));
  rxSound('sparkle', {k: 1});
  b.querySelector('[data-later]').addEventListener('click', () => closeSheet());
  b.querySelectorAll('[data-see]').forEach(el => el.addEventListener('click', () => {
    const w = el.dataset.see;
    closeSheet();
    if (!many && fit) { fitPut(p.slice(2)); rxSound('pop', {k: .8}); heartsAt(witch.x, witch.y - 58, 4); return; }
    if (!many && !fit) dressPut(DR.at = PETS[DR.at] ? DR.at : 'grey', p);
    openBasket(null, null, 'won'); DR.pick = w; openBasket(null, 'pick');
  }));
}
const _closeSheetFT = closeSheet;
closeSheet = function () {
  if (G.sheet === 'won' && save.fit && save.fit.news) { delete save.fit.news; persist(); }
  _closeSheetFT();
};
const _cabinTickFT = cabinTick;
cabinTick = function (dt) { _cabinTickFT(dt); wonTick(dt); };

// ------------------------------------------------------------------ where she gets changed: the hooks by the cabin door, and a button in the bag
const _lookAtFT = lookAt;
lookAt = function (s) {
  if (s.id === 'coats' && G.zone === 'cabin' && !G.deco && dressS().from) { witch.dir = 'up'; openBasket(null, null, 'fits'); return; }
  _lookAtFT(s);
};
const _openBagFT = openBag;
openBag = function (sel) {
  _openBagFT(sel);
  if (!save.dress || !save.dress.from || !FT.j) return;
  $('#sheet-body').insertAdjacentHTML('afterbegin', `<div class="bagfit"><span>You’re in ${fitNow() ? `the ${lc(fitName(fitNow()))}` : 'your own dress'}.</span><button type="button" class="btn sm ghost" data-clothes>Get changed</button></div>`);
  $('#sheet-body [data-clothes]').addEventListener('click', () => { closeSheet(); openBasket(null, null, 'fits'); });
};
