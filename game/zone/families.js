'use strict';
// Families and coats. A friend who adores her (5 hearts) is ready for a family.
// She buys a nest basket from Felix and lines it with 5 straw by its home
// (straw is free every day, from the haystack by the barn and the hay cart in
// Clover Meadow). From then on a wild one of the same kind waits by the ranch
// arch each day at its own time of day, wearing its own coat; Pika can sniff
// out the coat it carries hidden. She welcomes it with the friend's rescue
// treat and names it, and it moves in; once it trusts her (3 hearts) the pair
// can nest. She tucks in 3 straw, and at sunrise there are babies. She names
// each one. A baby peeks out of the nest for a day, toddles about for two,
// and on the fourth morning it's grown: it can stay (in the barn), go to a home
// in Bramblebrook, or go back to the wild.
//
// Coats: every animal carries two coat genes, one from each parent, and a
// common coat hides a rare one. Every rescued friend carries a secret rare;
// half of visitors do. A snowy, foggy or stormy night, or a full moon on a
// clear one, can give a baby the sky's own coat. And once in a long while the
// ranch gives one the Everbloom coat, sure to come by the twentieth baby of a kind.
// Nesting never fails, nobody gets ill, every visitor is a good one.
// save.fam: {told, homes, kin, genes, coats, born, miss, n, adopt}. Loaded after stag.js.

// ------------------------------------------------------------------ the art: coats and babies (tools/art/world/families.py)
const FAM_ = {rects: null, sheet: -1, coats: null, card: null, scene: null, walk: {}, bye: null, acc: 0, sel: null};
Promise.all([loadImage('wild/fam.png'), fetch('wild/fam.json').then(r => r.json()), fetch('wild/coats.json').then(r => r.json())])
  .then(([i, j, c]) => { FAM_.rects = j; FAM_.sheet = SHEETS.push(i) - 1; FAM_.coats = c; })
  .catch(e => console.error(e));
function famArt(zone) {
  if (!FAM_.rects || !zone) return false;
  if (!zone.sprites.nest_back) for (const [n, r] of Object.entries(FAM_.rects)) zone.sprites[n] = r.concat(FAM_.sheet);
  return true;
}

// ------------------------------------------------------------------ the kinds
const FAM_KINDS = ['fox', 'bunny', 'hedgehog', 'redpanda', 'fawn', 'owl', 'otter'];
const KIN_WORD = {fox: 'fox', bunny: 'bunny', hedgehog: 'hedgehog', redpanda: 'red panda', fawn: 'deer', owl: 'owl', otter: 'otter'};
const KIN_PLURAL = {fox: 'Foxes', bunny: 'Bunnies', hedgehog: 'Hedgehogs', redpanda: 'Red pandas', fawn: 'Deer', owl: 'Owls', otter: 'Otters'};
const KIT_WORD = {fox: 'kit', bunny: 'kit', hedgehog: 'hoglet', redpanda: 'cub', fawn: 'fawn', owl: 'owlet', otter: 'pup'};
const KIT_WORDS = {fox: 'kits', bunny: 'kits', hedgehog: 'hoglets', redpanda: 'cubs', fawn: 'fawns', owl: 'owlets', otter: 'pups'};
// when each kind's visitor waits at the arch (hours; past 24 is the small hours)
const FAM_TIME = {otter: [5, 8, 'at dawn'], bunny: [8, 11, 'in the morning'], redpanda: [11, 14, 'around midday'], fawn: [14, 17, 'in the afternoon'],
                  fox: [17, 20, 'at dusk'], hedgehog: [20, 23, 'after dark'], owl: [23, 27, 'in the small hours']};
// the welcome: each kind's own rescue treat
const FAM_TREAT = {fox: ['tart', 1], bunny: ['crunch', 1], hedgehog: ['pie', 1], redpanda: ['parfait', 1], owl: ['moontea', 1], fawn: ['lavender', 2], otter: ['anyfish', 2]};
const LITTER = {fox: [1, 3], bunny: [2, 3], hedgehog: [2, 3], redpanda: [1, 2], fawn: [1, 1], owl: [1, 2], otter: [1, 2]};
const FAM_ROOM = 2;                                   // little ones a home holds, beside the pair
const NEST_PRICE = 400, NEST_STRAW = 5, TUCK_STRAW = 3;
// where they live at the ranch: the nest by each home, the partner's spot, and where the little ones play
const FAM_AT = {                                     // clear of the homes, the paths and each friend's gift spot (gifts.js)
  fox: {nest: [358, 494], mate: [282, 496]},
  bunny: {nest: [418, 542], mate: [336, 566]},
  hedgehog: {nest: [656, 550], mate: [584, 560]},
  redpanda: {nest: [672, 408], mate: [700, 418]},
  fawn: {nest: [670, 330], mate: [712, 342], play: [[-16, -8], [14, -12], [2, -22]]},
  owl: {nest: [580, 472], mate: [526, 490]},
  otter: {nest: [748, 484], mate: [774, 506]},
};
const PLAY = [[-18, 9], [17, 7], [0, 15]];                      // round the nest, for little ones toddling about
const NIGHT_OWLS = new Set(['owl', 'hedgehog']);                // up all night, asleep all day
const famAsleep = k => NIGHT_OWLS.has(k) ? !night() : night();
const ARCH_WAIT = [[500, 642], [478, 642]];                    // on the lane just outside the arch, hoping to be asked in
const BARNYARD = [[652, 258], [694, 252], [738, 256], [628, 272], [670, 282], [712, 278], [648, 310], [690, 304], [620, 332], [752, 284], [606, 252], [640, 336]];
const KIN_NAMES = {
  fox: ['Ember', 'Maple', 'Saffron', 'Cinder', 'Juniper', 'Biscuit', 'Paprika', 'Fennel', 'Rusty', 'Marigold'],
  bunny: ['Clover', 'Thimble', 'Daisy', 'Pudding', 'Button', 'Mallow', 'Nutmeg', 'Willow', 'Bean', 'Dandelion'],
  hedgehog: ['Prickles', 'Acorn', 'Conker', 'Sprout', 'Tumble', 'Fig', 'Pebble', 'Bristle', 'Chestnut', 'Teasel'],
  redpanda: ['Momo', 'Ginger', 'Mochi', 'Sumi', 'Yuzu', 'Hoshi', 'Poppy', 'Tofu', 'Kumo', 'Tansy'],
  fawn: ['Fern', 'Dapple', 'Bluebell', 'Briar', 'Sorrel', 'Linden', 'Wren', 'Sage', 'Hollis', 'Primrose'],
  owl: ['Luna', 'Moth', 'Mabel', 'Twig', 'Dusk', 'Olive', 'Cosmo', 'Puff', 'Hoot', 'Wisp'],
  otter: ['Ripple', 'Splash', 'Brook', 'Kelp', 'Minnow', 'Otis', 'Skipper', 'Marlo', 'Bubbles', 'Pebbles'],
};
const PEEK_EYE = {fox: 6, bunny: 6, hedgehog: 6, redpanda: 6, fawn: 5, owl: 4, otter: 5};   // the eyes' row in a baby's sprite

// ------------------------------------------------------------------ the save
const famS = () => save.fam || (save.fam = {told: 0, homes: {}, kin: {}, genes: {}, coats: {}, born: {}, miss: {}, n: 0, adopt: 0});
const famHome = k => famS().homes[k] || null;
const kinOf = id => famS().kin[id];
const kinAll = () => Object.values(famS().kin);
const familyReady = k => FAM_KINDS.includes(k) && rescued(k) && heartsOfTrust(trustOf(k).pts) >= 5;
const famOn = () => !!save && !!save.rescued && (famS().told > 0 || FAM_KINDS.some(familyReady));
const kidWord = (k, n) => n > 1 ? KIT_WORDS[k] : KIT_WORD[k];
const kinWord = k => KIN_WORD[k];

// ------------------------------------------------------------------ coats
const coatsOf = k => (FAM_.coats && FAM_.coats[k]) || [];
const coatOf = (k, id) => coatsOf(k).find(c => c.id === id) || {id, name: id, tier: 'common', hint: ''};
const tierOf = (k, id) => coatOf(k, id).tier;
const commonsOf = k => coatsOf(k).filter(c => c.tier === 'common').map(c => c.id);
const raresOf = k => coatsOf(k).filter(c => c.tier === 'rare').map(c => c.id);
const firstCoat = k => (coatsOf(k)[0] || {}).id;
const coatFound = (k, id) => (id === firstCoat(k) && rescued(k)) || !!famS().coats[k + ':' + id];
const TIER_NAME = {common: 'Common', rare: 'Rare', sky: 'Sky', bloom: 'Everbloom'};
function famRng(seed) {                                         // a little seeded random, so a day's visitor is the same all day
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pickOf = (a, r = Math.random) => a[Math.floor(r() * a.length)];
// the rescued friend's own genes: its coat, and a rare it keeps secret
function friendGenes(k) {
  const g = famS().genes;
  if (!g[k]) { g[k] = [firstCoat(k), pickOf(raresOf(k))]; persist(); }
  return g[k];
}
// what two genes look like: a common coat wins over a rare one
function coatShown(k, genes) {
  const c = genes.find(id => tierOf(k, id) === 'common');
  return c || genes[0];
}
// the sky the babies were born under: the night before their sunrise
function moonFull(ms) {
  const days = (ms - Date.UTC(2000, 0, 6, 18, 14)) / 864e5, P = 29.530588853;
  const age = ((days % P) + P) % P;
  return Math.abs(age - P / 2) < 1.1;
}
function skyOf(ms) {                                            // ms: a moment in that night
  const w = wxFixed || weatherOf(spellOf(ms));
  if (w === 'snow' || w === 'fog' || w === 'storm') return w;
  return w === 'sunny' && moonFull(ms) ? 'moon' : null;
}
const skyCoat = (k, sky) => sky && (coatsOf(k).find(c => c.tier === 'sky' && c.sky === sky) || {}).id;
const SKY_WORD = {snow: 'a snowy night', fog: 'a foggy night', storm: 'a stormy night', moon: 'a full moon'};
// a baby's coat: the Everbloom now and then (sure by the 20th), then the sky, then its genes
function babyCoat(k, genes, sky, parents) {
  const S = famS(), miss = S.miss[k] || 0, first = !coatFound(k, 'bloom');      // the first is sure by the 20th; after that, 1 in 50
  const p = !first || miss < 10 ? 1 / 50 : 1 / 50 + (miss - 9) / 10 * (1 - 1 / 50);
  if (Math.random() < p) { S.miss[k] = 0; return 'bloom'; }
  S.miss[k] = miss + 1;
  const sc = skyCoat(k, sky);
  if (sc && Math.random() < (parents.includes(sc) ? 1 / 2 : 1 / 3)) return sc;
  return coatShown(k, genes);
}

// ------------------------------------------------------------------ straw: the haystack by the barn, the hay cart in the meadow
ITEMS.straw = {name: 'Straw', plural: 'Straw', kind: 'found', icon: 'straw',
  note: 'Soft, sweet straw. Five line a nest; three tuck a pair in for the night. Free every day from the haystack by the barn and the hay cart in Clover Meadow.'};
ITEMS.nest = {name: 'Nest basket', plural: 'Nest baskets', kind: 'keep', icon: 'nest',
  note: 'A deep woven basket from Felix. Line it with 5 straw by the home of a friend who adores you, and someone may come calling.'};
const STRAW_AT = {
  haystack: {text: 'You pull an armful of sweet straw from the stack. Just right for a nest.', after: 'You\'ve had your armful today. The stack will be fluffed up by tomorrow.'},
  haycart: {text: 'The farmer waves from the field: "Help yourself to an armful!"', after: 'You\'ve had your armful today. More tomorrow, the farmer says.'},
};
const _lookAtFam = lookAt;
lookAt = function (s) {
  if (STRAW_AT[s.id] && famOn()) { _lookAtFam(Object.assign({}, s, {daily: true, give: ['straw', 2]}, STRAW_AT[s.id])); return; }
  _lookAtFam(s);
};

// ------------------------------------------------------------------ Felix's nest baskets
const _openShopFam = openShop;
openShop = function (tab = 'sell', keep, honest = shopHonest) {
  _openShopFam(tab, keep, honest);
  if (tab !== 'buy' || honest || !famOn()) return;
  const n = save.bag.nest || 0;
  const row = `<h4>For the ranch</h4><div class="picks"><div class="pick row-sell">${img('nest', .75)}<div><b>Nest basket</b>` +
    `<small>${img('coin', .4)} ${NEST_PRICE} · for a friend ready for a family${n ? ` · you have ${n}` : ''}</small></div>` +
    `<button class="btn sm" data-nestbuy="1"${(save.coins || 0) >= NEST_PRICE ? '' : ' disabled'}>Buy</button></div></div>`;
  const b = $('#sheet-body'), h = [...b.querySelectorAll('h4')].find(e => e.textContent === 'For your aquarium');
  if (h) h.insertAdjacentHTML('beforebegin', row); else b.insertAdjacentHTML('beforeend', row);
  const el = b.querySelector('[data-nestbuy]');
  if (el) el.addEventListener('click', buyNest);
};
function buyNest() {
  if ((save.coins || 0) < NEST_PRICE) return;
  save.coins -= NEST_PRICE;
  gain('nest', 1);
  purse(true);
  openShop('buy', true);
  toast('A nest basket', 'Line it with 5 straw beside a friend who adores you. Tap the friend at home.', 'nest');
}

// ------------------------------------------------------------------ the visitor at the arch
const inWindow = (k, ms = clockNow()) => { const h = new Date(ms).getHours(), [a, b] = FAM_TIME[k]; return (h >= a && h < b) || (h + 24 >= a && h + 24 < b); };
const waiting = k => { const H = famHome(k); return !!(H && H.nest && !H.mate); };
// today's visitor for a home, the same all day: a different one tomorrow if she doesn't welcome it
function visitorOf(k) {
  const H = famHome(k);
  if (!H || !H.nest || H.mate || !FAM_.coats) return null;
  const day = dayKey();
  if (H.vis && H.vis.day === day) return H.vis;
  const r = famRng(hashStr(`${day}:${k}:visitor:${H.visits || 0}`)), C = commonsOf(k), R = raresOf(k);
  const sky = skyOf(clockNow()) || skyOf(new Date(clockNow()).setHours(22, 0, 0, 0));
  let coat, genes;
  const sc = skyCoat(k, sky);
  if (sc && r() < 1 / 4) { coat = sc; genes = [pickOf(C, r), r() < .5 ? pickOf(R, r) : pickOf(C, r)]; }
  else if (r() < .7) { coat = pickOf(C, r); genes = [coat, r() < .5 ? pickOf(R, r) : pickOf(C, r)]; }
  else { coat = pickOf(R, r); genes = [coat, pickOf(R, r)]; }
  H.vis = {day, coat, genes, sniffed: false, gone: false};
  return H.vis;
}
// who's waiting by the arch right now
function archVisitors() {
  if (!save || Z.id !== 'home' || G.intro) return [];
  return FAM_KINDS.filter(k => waiting(k) && inWindow(k)).map(k => ({k, v: visitorOf(k)})).filter(o => o.v && !o.v.gone)
    .map((o, i) => Object.assign(o, {at: ARCH_WAIT[i % ARCH_WAIT.length]}));
}
const hiddenGene = v => v.genes[1];
function sniffLine(k, v) {
  const g = hiddenGene(v);
  if (g === v.coat) return `Pika sniffs it, nose to nose, and sneezes. "${coatOf(k, v.coat).name}, through and through," says her tail.`;
  return `Pika sniffs it all over, very thorough. Hidden under that coat it carries ${tierOf(k, g) === 'rare' ? 'a rare' : 'a'} ${coatOf(k, g).name.toLowerCase()} coat!`;
}

// ------------------------------------------------------------------ a card of our own, low on the screen so the ranch shows above
document.body.insertAdjacentHTML('beforeend',
  '<div id="famcard" class="panel hide" role="dialog" aria-labelledby="fam-title"><div class="head"><div id="fam-icon" class="tile" style="width: 70px; height: 64px; background: var(--paper)"></div>' +
  '<div style="flex: 1; min-width: 0"><div id="fam-kicker" class="kicker"></div><div id="fam-title" class="title" style="font-size: 22px; line-height: 25px"></div></div></div>' +
  '<p id="fam-text" class="body"></p><div id="fam-extra"></div><div id="fam-btns" class="row"></div></div>');
document.head.insertAdjacentHTML('beforeend', '<style>' +
  '#famcard { position: absolute; left: max(12px, calc(50% - 200px)); right: max(12px, calc(50% - 200px)); bottom: 92px; padding: 14px 16px 16px; border-radius: 18px; box-shadow: 0 5px 0 var(--ink); }' +
  '#famcard .tile img { image-rendering: pixelated; }' +
  '#fam-text { margin-top: 10px; font-size: 16px; line-height: 21px; }' +
  '#fam-btns { flex-wrap: wrap; gap: 8px; margin-top: 12px; }' +
  '#fam-btns .btn { flex: 1 1 auto; padding: 10px 12px; }' +
  '#fam-extra .kids { display: flex; gap: 10px; justify-content: center; margin-top: 8px; }' +
  '#fam-extra .kids > div { text-align: center; font: 400 13px/16px "Pixelify Sans", sans-serif; }' +
  '.stamp { display: inline-block; padding: 1px 7px; border-radius: 9px; font: 400 12px/16px "Pixelify Sans", sans-serif; border: 2px solid currentColor; }' +
  '.stamp.common { color: #6b7a5a; } .stamp.rare { color: #8a4fb3; } .stamp.sky { color: #3f7fb8; } .stamp.bloom { color: #c0487c; background: #fde7f0; }' +
  '.stamp.new { color: #b8761f; background: #fff1c9; }' +
  '.famrow { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-top: 4px; }' +
  '.famrow .kin { display: inline-flex; align-items: center; gap: 3px; font: 400 13px/16px "Pixelify Sans", sans-serif; }' +
  '.slot.sky { background: #e3eefa; } .slot.bloom { background: #fde7f0; }' +
  '</style>');
function famCard({icon, kicker, title, text = '', extra = '', btns, stay}) {
  $('#fam-icon').innerHTML = icon ? fitImg(icon, 62, 56) : '';
  $('#fam-kicker').textContent = kicker;
  $('#fam-title').textContent = title;
  $('#fam-text').textContent = text;
  $('#fam-text').style.display = text ? '' : 'none';
  $('#fam-extra').innerHTML = extra;
  const row = $('#fam-btns');
  row.innerHTML = btns.map((b, i) => `<button class="btn${b.ghost ? ' ghost' : ''}" data-i="${i}"${b.off ? ' disabled' : ''}>${b.label}</button>`).join('');
  row.querySelectorAll('button').forEach(el => el.addEventListener('click', () => btns[+el.dataset.i].on()));
  FAM_.card = {stay: !!stay};
  G.busy = true;
  show('#toast', false); show('#bubble', false);
  show('#famcard', true);
}
function famClose() {
  if (!FAM_.card) return;
  show('#famcard', false);
  $('#fam-btns').innerHTML = ''; $('#fam-extra').innerHTML = '';
  FAM_.card = null; G.busy = false;
  if (!FAM_.scene) G.camFocus = null;
}
const _tapWorldFam = tapWorld;
tapWorld = function (x, y) {
  if (FAM_.card) { if (!FAM_.card.stay) famClose(); return; }
  _tapWorldFam(x, y);
};
// a name, with a few ideas to tap
function nameBox(k, ph) {
  const used = new Set(kinAll().map(K => K.name));
  const ideas = KIN_NAMES[k].filter(n => !used.has(n));
  const r = famRng(hashStr(dayKey() + k + kinAll().length));
  const pick = [];
  while (pick.length < Math.min(5, ideas.length)) { const n = pickOf(ideas, r); if (!pick.includes(n)) pick.push(n); }
  return `<div class="namebox"><input id="fam-input" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="${ph}">` +
    `<div class="chips">${pick.map(n => `<button class="chip" data-name="${n}">${n}</button>`).join('')}</div></div>`;
}
function bindNames() { $('#fam-extra').querySelectorAll('[data-name]').forEach(el => el.addEventListener('click', () => { $('#fam-input').value = el.dataset.name; })); }
function nameFrom() {
  const v = ($('#fam-input').value || '').trim().replace(/\s+/g, ' ').slice(0, 12);
  if (!v) { $('#fam-input').focus(); $('#fam-input').placeholder = 'Tap a name, or type one'; return null; }
  $('#fam-input').blur();
  return v[0].toUpperCase() + v.slice(1);
}

function visitorCard(k, v) {
  const [item, n] = FAM_TREAT[k], ok = countOf(item) >= n, F = friendName(k).toLowerCase(), C = coatOf(k, v.coat);
  const want = item === 'anyfish' ? `${n} fish` : itemName(item, n).toLowerCase();
  famCard({icon: `coat_${k}_${v.coat}`, kicker: 'A VISITOR AT THE ARCH', title: `A wild ${kinWord(k)}`,
    text: `${C.name} coat${C.tier !== 'common' ? ` (${TIER_NAME[C.tier].toLowerCase()})` : ''}. It's come to meet your ${F}, and it's peeking past you at the nest. ` +
      (ok ? `It would love ${n > 1 ? want : 'a ' + want}.` : `Welcome it with ${n > 1 ? want : 'a ' + want}: you haven't any with you.`),
    extra: v.sniffed ? `<p class="lede" style="margin-top: 8px">${sniffLine(k, v)}</p>` : '',
    btns: [
      ...(v.sniffed ? [] : [{label: 'Pika, sniff', ghost: true, on: () => { v.sniffed = true; persist(); visitorCard(k, v); }}]),
      {label: 'Not today', ghost: true, on: () => { famClose(); say(`It's alright. Another ${kinWord(k)} might come by tomorrow.`, 3); }},
      {label: `Welcome it`, off: !ok, on: () => welcome(k, v)},
    ]});
}
function welcome(k, v) {
  const [item, n] = FAM_TREAT[k];
  if (countOf(item) < n) return;
  takeFood(item, n);
  const S = famS(), H = famHome(k), id = 'k' + (++S.n), w = archVisitors().find(o => o.k === k);
  S.kin[id] = {id, kind: k, name: '', coat: v.coat, genes: v.genes.slice(), role: 'mate', home: k, day: dayNum()};
  H.mate = id; v.gone = true;                                   // it's ours now, even if the game's closed before it has a name
  S.coats[k + ':' + v.coat] = S.coats[k + ':' + v.coat] || dayNum();
  persist();
  FAM_.from = (w && w.at) || ARCH_WAIT[0];
  mateName(k, 'It gobbles up the treat and looks up at you, hopeful.');
}
function mateName(k, text) {
  const K = kinOf(famHome(k).mate);
  famCard({icon: `coat_${k}_${K.coat}`, kicker: 'WELCOME HOME', title: `Name your ${friendName(k).toLowerCase()}'s partner`, stay: true, text,
    extra: nameBox(k, 'Its name'),
    btns: [{label: 'That\'s its name', on: () => { const name = nameFrom(); if (name) movedIn(k, name); }}]});
  bindNames();
}
function movedIn(k, name) {
  const K = kinOf(famHome(k).mate), from = FAM_.from;
  K.name = name;
  persist();
  famClose();
  FAM_.from = null;
  if (from) {
    FAM_.walk[K.id] = {from, to: FAM_AT[k].mate, t0: G.t, d: 3.2};
    hearts.push({x: from[0], y: from[1] - 22, t: G.t});
  }
  setTimeoutGame(() => toast(`${name} moved in!`, `A cuddle and a snack a day. At 3 hearts ${name} stays for good, and they can nest.`, `coat_${k}_${K.coat}`), 1);
}

// ------------------------------------------------------------------ the nest, the straw, the babies
const kidsAt = k => (famHome(k) ? famHome(k).kits : []).map(kinOf).filter(Boolean);
const ageOf = K => dayNum() - K.born;
const stageOf = K => K.role !== 'kit' ? 'grown' : ageOf(K) < 1 ? 'baby' : ageOf(K) < 3 ? 'young' : 'grown';
const mateSettled = k => { const H = famHome(k); return !!(H && H.mate && heartsOfTrust(trustOf(H.mate).pts) >= 3); };
const canNest = k => { const H = famHome(k); return mateSettled(k) && !H.brood && !H.hatch && kidsAt(k).length < FAM_ROOM && kidsAt(k).every(K => stageOf(K) === 'grown'); };
function makeNest(k) {
  if (!familyReady(k) || famHome(k) || !has('nest') || !has('straw', NEST_STRAW)) return;
  take('nest', 1); take('straw', NEST_STRAW);
  famS().homes[k] = {nest: true, mate: null, brood: null, kits: [], visits: 0};
  friendGenes(k);
  persist();
  closeSheet();
  const [x, y] = FAM_AT[k].nest;
  for (let i = 0; i < 4; i++) hearts.push({x: x - 9 + i * 6, y: y - 16 - (i % 2) * 6, t: G.t + i * .15});
  setTimeoutGame(() => toast('A cosy nest', `Every day ${FAM_TIME[k][2]}, a wild ${kinWord(k)} may wait by the arch to meet your ${friendName(k).toLowerCase()}. Bring a treat to welcome it.`, 'nest'), .8);
}
function famTuck(k) {
  if (!canNest(k) || !has('straw', TUCK_STRAW)) return;
  take('straw', TUCK_STRAW);
  const H = famHome(k);
  H.brood = {at: sixAm(), from: clockNow()};
  persist();
  closeSheet();
  const [x, y] = FAM_AT[k].nest;
  for (let i = 0; i < 3; i++) hearts.push({x: x - 6 + i * 6, y: y - 14, t: G.t + i * .2});
  setTimeoutGame(() => toast('Snug in the straw', `${friendName(k)} and ${kinOf(H.mate).name} curl up in the nest. Something wonderful by sunrise…`, 'straw'), .8);
}
// sunrise: the babies, their coats decided now
function hatch(k) {
  const S = famS(), H = famHome(k), M = kinOf(H.mate), fg = friendGenes(k);
  const night = H.brood.at - 3 * 3600e3, sky = skyOf(night);
  const [lo, hi] = LITTER[k], room = FAM_ROOM - kidsAt(k).length;
  const n = Math.max(1, Math.min(room, lo + Math.floor(Math.random() * (hi - lo + 1))));
  const ids = [];
  for (let i = 0; i < n; i++) {
    const genes = [pickOf(fg), pickOf(M.genes)];
    if (Math.random() < .5) genes.reverse();
    const coat = babyCoat(k, genes, sky, [firstCoat(k), M.coat]), id = 'k' + (++S.n);
    S.kin[id] = {id, kind: k, name: '', coat, genes, role: 'kit', home: k, born: dayNum(), sky: coat === skyCoat(k, sky) ? sky : null, isNew: !coatFound(k, coat)};
    S.coats[k + ':' + coat] = S.coats[k + ':' + coat] || dayNum();
    S.born[k] = (S.born[k] || 0) + 1;
    H.kits.push(id); ids.push(id);
  }
  H.brood = null; H.hatch = {ids, seen: false, told: false};
  persist();
}
// she watches: the camera turns to the nest, it wriggles, and there they are
function birthScene(k) {
  const H = famHome(k), [x, y] = FAM_AT[k].nest;
  FAM_.scene = {k, t: G.t};
  G.busy = true; G.calm = G.t + 12;
  G.camFocus = [x, y + 30];
  setTimeoutGame(() => { for (let i = 0; i < 6; i++) hearts.push({x: x - 14 + i * 6, y: y - 14 - (i % 2) * 7, t: G.t + i * .14}); }, 1.4);
  setTimeoutGame(() => { H.hatch.seen = true; persist(); }, 1.2);
  setTimeoutGame(() => {
    G.busy = false;
    const kids = H.hatch.ids.map(kinOf), n = kids.length, M = kinOf(H.mate);
    const NUM = ['', 'A little', 'Two little', 'Three little'];
    famCard({icon: `kit_${k}_${kids[0].coat}`, kicker: 'BORN AT SUNRISE', stay: true,
      title: `${NUM[n]} ${kidWord(k, n)}!`,
      text: `${friendName(k)} and ${M.name} are so proud.${kids.some(K => K.sky) ? ` Born under ${SKY_WORD[kids.find(K => K.sky).sky]}…` : ''}`,
      extra: `<div class="kids">${kids.map(K => `<div>${img('kit_' + k + '_' + K.coat, .8)}<br>${coatOf(k, K.coat).name}` +
        `${K.isNew ? '<br><span class="stamp new">New coat!</span>' : ''}</div>`).join('')}</div>`,
      btns: [{label: n > 1 ? 'Name them' : 'Name it', on: () => nameKid(k, 0)}]});
  }, 2.6);
}
function nameKid(k, i) {
  const H = famHome(k), ids = H.hatch.ids, K = kinOf(ids[i]);
  if (!K) { birthDone(k); return; }
  const C = coatOf(k, K.coat);
  famCard({icon: `kit_${k}_${K.coat}`, kicker: ids.length > 1 ? `LITTLE ONE ${i + 1} OF ${ids.length}` : 'THE LITTLE ONE', stay: true,
    title: `The ${C.name.toLowerCase()} ${KIT_WORD[k]}`,
    text: K.coat === 'bloom' ? 'Its coat is flecked with tiny blossoms. The Everbloom\'s own!' : C.tier === 'sky' ? 'Its coat is the colour of the night it was born.' : C.tier === 'rare' ? 'A rare coat, from both sides of the family.' : 'Tiny, warm and very sleepy.',
    extra: nameBox(k, 'Its name'),
    btns: [{label: 'That\'s its name', on: () => { const name = nameFrom(); if (!name) return; K.name = name; persist(); nameKid(k, i + 1); }}]});
  bindNames();
}
function birthDone(k) {
  const H = famHome(k), kids = H.hatch.ids.map(kinOf);
  H.hatch = null; persist();
  FAM_.scene = null;
  famClose();
  G.camFocus = null;
  const bloom = kids.find(K => K.coat === 'bloom');
  setTimeoutGame(() => toast(bloom ? 'An Everbloom coat!' : `Welcome, ${listAnd(kids.map(K => K.name))}`,
    bloom ? `${bloom.name} wears the ranch's own blossoms. Look in your journal under Families.` : 'Babies for a day, toddlers for two, grown on the fourth morning. A cuddle a day counts double.', bloom ? `kit_${k}_bloom` : 'heart'), .6);
}

// ------------------------------------------------------------------ grown up: stay, a home in town, or the wild
const ADOPTERS = ['theo', 'pearl', 'june', 'ada', 'rosie', 'basil', 'bram', 'felix', 'mari'];
const THANKS = {theo: ['shiny', 1], pearl: ['honey', 2], june: ['seed_starlily', 1], ada: ['apple', 3], rosie: ['pie', 1], basil: [null, 120], bram: ['minnow', 3], felix: [null, 150], mari: ['seed_moonbloom', 2]};
const THANK_LINE = {
  theo: 'Theo hugs it so hard it squeaks. He gives you a shiny marble from his treasure tin.',
  pearl: 'Pearl knits it a tiny scarf on the spot. She presses two jars of honey into your hands.',
  june: 'June tucks it into her flower cart. She gives you a star lily seed, her rarest.',
  ada: 'Ada laughs: "Theo will be jealous." A bag of apples, for your trouble.',
  rosie: 'Rosie names it the bakery\'s official taster. A warm pie for you, fresh from the oven.',
  basil: 'Basil wants to paint it at once. He pays you for the first sitting.',
  bram: 'Bram grunts, but his eyes go soft. A few minnows, wrapped in newspaper.',
  felix: 'Felix says it can help mind the store. "Within reason." He insists on paying you.',
  mari: 'Nora gives it a check-up, then a cuddle. Moonbloom seeds, from her clinic garden.',
};
const adopterNext = () => ADOPTERS[famS().adopt % ADOPTERS.length];
function grownCard(K) {
  const k = K.kind, folk = adopterNext(), F = FOLK[folk];
  famCard({icon: `coat_${k}_${K.coat}`, kicker: 'ALL GROWN UP', title: `${K.name} is grown!`,
    text: `${K.name} is a fine young ${kinWord(k)} with a ${coatOf(k, K.coat).name.toLowerCase()} coat. Where will ${K.name} live?`,
    btns: [
      {label: 'Stay at the ranch', on: () => growUp(K, 'barn')},
      ...(zones.town && F ? [{label: `A home with ${F.name}`, ghost: true, on: () => growUp(K, 'town')}] : []),
      {label: 'Back to the wild', ghost: true, on: () => growUp(K, 'wild')},
      {label: 'Not yet', ghost: true, on: famClose},
    ]});
}
function growUp(K, where) {
  const S = famS(), H = famHome(K.kind), pos = kinPos(K);
  if (H) H.kits = H.kits.filter(id => id !== K.id);
  K.role = 'grown'; K.where = where; K.left = dayNum();
  famClose();
  if (where === 'barn') {
    persist();
    hearts.push({x: pos[0], y: pos[1] - 22, t: G.t});
    toast(`${K.name} moves into the barn`, 'In the barnyard by day, snug in the hay at night. Pop by for a cuddle.', `coat_${K.kind}_${K.coat}`);
  } else if (where === 'town') {
    const folk = adopterNext(), [item, n] = THANKS[folk], f = friend(folk);
    S.adopt++; K.folk = folk;
    f.pts += 6;
    if (item) gain(item, n); else coins(n);
    persist();
    hearts.push({x: pos[0], y: pos[1] - 22, t: G.t});
    toast(`${K.name} goes home with ${FOLK[folk].name}`, THANK_LINE[folk], `coat_${K.kind}_${K.coat}`);
  } else {
    persist();
    FAM_.bye = {id: K.id, from: pos, t0: G.t};
    setTimeoutGame(() => toast(`Goodbye, ${K.name}`, 'Off into the wild, strong and healthy. It turned back once, at the arch, to look at you.', `coat_${K.kind}_${K.coat}`), 4.6);
  }
}

// ------------------------------------------------------------------ the morning: babies, growing up
function famTick(dt) {
  if (!save || !zones.home || G.intro) return;
  if ((FAM_.acc -= dt) > 0) return;
  FAM_.acc = .5;
  const S = famS();
  if (!S.told && FAM_KINDS.some(familyReady)) {
    S.told = 1; persist();
    const k = FAM_KINDS.find(familyReady);
    toast('Ready for a family', `The ${friendName(k).toLowerCase()} adores you, and feels safe enough to start a family. Tap it at home to see.`, 'nest');
  }
  for (const [k, H] of Object.entries(S.homes)) {
    if (H.brood && clockNow() >= H.brood.at) hatch(k);
    // a name still to give, from a game closed halfway through
    const home = G.zone === 'home' && !modal() && !G.fade && !FAM_.card && !FAM_.scene;
    if (H.mate && !kinOf(H.mate).name && home) { mateName(k, 'It\'s still waiting for a name.'); continue; }
    if (H.hatch && H.hatch.seen && !FAM_.scene && !FAM_.card) {
      const i = H.hatch.ids.findIndex(id => kinOf(id) && !kinOf(id).name);
      if (i < 0) { H.hatch = null; persist(); }
      else if (home) { FAM_.scene = {k, t: G.t - 9}; nameKid(k, i); continue; }
    }
    if (H.hatch && !H.hatch.seen) {
      if (G.zone === 'home' && !modal() && !G.fade && !FAM_.scene && famArt(Z)) birthScene(k);
      else if (!H.hatch.told && G.zone !== 'home' && !modal()) { H.hatch.told = true; persist(); toast('Tiny squeaks!', `Something's stirring in the ${friendName(k).toLowerCase()}'s nest. Go home and see!`, 'nest'); }
    }
  }
  if (!modal()) for (const K of kinAll()) {
    if (K.role === 'kit' && K.name && stageOf(K) === 'grown' && !K.toldGrown) {
      K.toldGrown = 1; persist();
      toast(`${K.name} is all grown up!`, 'Tap it at home to choose where it lives now.', `coat_${K.kind}_${K.coat}`);
      break;
    }
  }
}
const _ranchTickFam = ranchTick;
ranchTick = function (dt) { _ranchTickFam(dt); famTick(dt); };

// ------------------------------------------------------------------ drawing them at the ranch
function famCropTop(name, x, top, rows, flip) {             // just the top rows of a sprite: a baby peeking over the rim
  const r = Z.sprites[name];
  if (!r) return;
  const [sx, sy, w, h] = r, vh = Math.min(h, rows), X = Math.round(x - w / 2);
  ctx.save();
  if (flip) { ctx.translate(X + w, top); ctx.scale(-1, 1); ctx.drawImage(sheetOf(r), sx, sy, w, vh, 0, 0, w, vh); }
  else ctx.drawImage(sheetOf(r), sx, sy, w, vh, X, top, w, vh);
  ctx.restore();
}
const famLerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
// where a little one is now: in the nest as a baby or at night, toddling round it by day
function kinPos(K, t = G.t) {
  const k = K.kind, A = FAM_AT[k];
  if (K.role === 'mate') {
    const w = FAM_.walk[K.id];
    if (w) { const f = Math.min(1, (G.t - w.t0) / w.d); if (f >= 1) delete FAM_.walk[K.id]; else return famLerp(w.from, w.to, ease(f)); }
    return A.mate;
  }
  if (K.where === 'barn') {
    const i = kinAll().filter(o => o.where === 'barn').indexOf(K), [bx, by] = BARNYARD[i % BARNYARD.length];
    return [bx + Math.round(Math.sin(t * .23 + i * 2) * 5), by];
  }
  const st = stageOf(K), [nx, ny] = A.nest, i = Math.max(0, famHome(k) ? famHome(k).kits.indexOf(K.id) : 0);
  if (st === 'baby' || famAsleep(k)) return [nx + (i ? 5 : -5), ny];
  const P = A.play || PLAY;
  if (st === 'grown') return [nx + P[i % P.length][0], ny + P[i % P.length][1]];
  const seg = 5.5, ph = (t / seg + i * 1.7) % P.length, j = Math.floor(ph), f = Math.min(1, (ph - j) * 2.2);
  const p0 = P[(j + i) % P.length], p1 = P[(j + i + 1) % P.length];
  return [nx + p0[0] + (p1[0] - p0[0]) * ease(f), ny + p0[1] + (p1[1] - p0[1]) * ease(f)];
}
const inNest = K => K.role === 'kit' && (stageOf(K) === 'baby' || (famAsleep(K.kind) && stageOf(K) === 'young'));
function famItems(items, t) {
  if (Z.id !== 'home' || !famArt(Z)) return;
  const S = famS(), dark = night();
  for (const [k, H] of Object.entries(S.homes)) {
    if (!H.nest || !rescued(k)) continue;
    const [x, y] = FAM_AT[k].nest, sc = FAM_.scene && FAM_.scene.k === k ? G.t - FAM_.scene.t : -1;
    const wob = (H.brood || (sc >= 0 && sc < 1.3)) ? Math.round(Math.sin(t * (sc >= 0 ? 14 : 3)) * (sc >= 0 ? 1 : .6)) : 0;
    const peek = (H.kits || []).map(kinOf).filter(K => K && inNest(K) && !(H.hatch && !H.hatch.seen && H.hatch.ids.includes(K.id)));
    items.push([y, () => {
      sprite('nest_back', x - 11 + wob, y - 9);
      peek.forEach((K, i) => {
        const nm = `kit_${k}_${K.coat}_${famAsleep(k) || (t * .7 + i * 1.3) % 5 > 1.2 ? 'closed' : 'open'}`, r = Z.sprites[nm];
        if (!r) return;
        const top = y - 5 - PEEK_EYE[k] - 4 + (famAsleep(k) ? 1 : 0);
        famCropTop(nm, x + (peek.length > 1 ? (i ? 5 : -5) : 0), top, y - 3 - top, i === 1);
      });
      sprite('nest_front', x - 11 + wob, y - 5);
    }]);
  }
  for (const K of kinAll()) {
    if (!rescued(K.kind)) continue;
    if (K.where === 'town' || K.where === 'wild') {
      if (FAM_.bye && FAM_.bye.id === K.id) byeItem(items, t, K);
      continue;
    }
    if (K.where === 'barn' && dark) continue;                   // in the barn, asleep in the hay
    if (inNest(K)) continue;
    const H = famHome(K.kind);
    if (K.role === 'kit' && H && H.hatch && !H.hatch.seen) continue;
    const [x, y] = kinPos(K, t), blink = (t + K.id.length * .7) % 3.8 < .15;
    const grown = K.role !== 'kit' || stageOf(K) === 'grown', walking = !!FAM_.walk[K.id];
    const joy = K.joy > G.t, flip = K.role === 'mate' ? FAM_AT[K.kind].mate[0] < FAM_AT[K.kind].nest[0] === false : (Math.floor(t / 5.5 + K.id.length) % 2 === 0);
    let name;
    const sleepy = K.where !== 'barn' && famAsleep(K.kind) && !walking;
    if (grown) name = `coat_${K.kind}_${K.coat}_${sleepy ? 'sleep' : blink ? 'closed' : joy ? 'joy' : 'open'}`;
    else name = `kit_${K.kind}_${K.coat}_${blink ? 'closed' : joy ? 'joy' : 'open'}`;
    const hop = joy || (!grown && (t * 1.6 + K.id.length) % 1 < .5 && !sleepy) ? Math.round(Math.abs(Math.sin(t * 9)) * (joy ? 2 : 1)) : 0;
    items.push([y, () => feetFlip(name, x, y - hop, flip)]);
  }
  for (const o of archVisitors()) {
    const {k, v, at} = o, blink = (t % 3.3) < .15;
    items.push([at[1], () => feetFlip(`coat_${k}_${v.coat}_${blink ? 'closed' : 'open'}`, at[0], at[1], at[0] > 489)]);
  }
}
// off to the wild: down the lane to the arch, a look back, and gone
function byeItem(items, t, K) {
  const b = FAM_.bye, e = G.t - b.t0, gate = [489, 640];
  if (e > 6) { FAM_.bye = null; return; }
  const f = Math.min(1, e / 3.4), [x, y] = famLerp(b.from, gate, ease(f));
  const back = e > 3.4 && e < 4.6, a = e < 4.6 ? 1 : 1 - (e - 4.6) / 1.2;
  const y2 = y + (e > 4.6 ? (e - 4.6) * 14 : 0);
  if (back && e < 3.5) hearts.push({x, y: y - 24, t: G.t});
  items.push([y2, () => feetFlip(`coat_${K.kind}_${K.coat}_${back ? 'joy' : 'open'}`, x, y2, back ? false : x > 489)]);
}
const _wildItemsFam = wildItems;
wildItems = function (items, t) { _wildItemsFam(items, t); if (save) famItems(items, t); };

// ------------------------------------------------------------------ taps
const famBeside = p => beside({x: p[0], base: p[1], stand: [p[0], p[1] + 16]});
function famTap(x, y) {
  if (!save || Z.id !== 'home' || !famArt(Z)) return false;
  const near = (p, r = 13) => Math.hypot(x - p[0], y - (p[1] - 7)) < r;
  for (const o of archVisitors()) {
    if (!near(o.at, 15)) continue;
    walkTo(o.at[0] + (o.at[0] > 489 ? -20 : 20), o.at[1] + 4, () => { faceToward(witch, o.at[0] - witch.x, 0); setTimeoutGame(() => visitorCard(o.k, o.v), .2); });
    return true;
  }
  for (const K of kinAll()) {
    if (!rescued(K.kind) || K.where === 'town' || K.where === 'wild' || (K.where === 'barn' && night())) continue;
    const H = famHome(K.kind);
    if (H && H.hatch && !H.hatch.seen && H.hatch.ids.includes(K.id)) continue;
    const p = inNest(K) ? FAM_AT[K.kind].nest : kinPos(K);
    if (!near(p)) continue;
    const go = () => (K.role === 'kit' && stageOf(K) === 'grown' && K.name) ? grownCard(K) : openKin(K.id);
    walkTo(...famBeside(p), () => { faceToward(witch, p[0] - witch.x, 0); setTimeoutGame(go, .2); });
    return true;
  }
  for (const [k, H] of Object.entries(famS().homes)) {
    if (!H.nest || !rescued(k) || !near(FAM_AT[k].nest, 12)) continue;
    walkTo(...famBeside(FAM_AT[k].nest), () => {
      faceToward(witch, FAM_AT[k].nest[0] - witch.x, 0);
      setTimeoutGame(() => openCare(k), .2);
    });
    return true;
  }
  return false;
}
const _wildTapFam = wildTap;
wildTap = function (x, y) { return famTap(x, y) || _wildTapFam(x, y); };

// ------------------------------------------------------------------ caring for them: a pet and a meal a day, and little ones love her twice as fast
const kinIcon = K => K.role === 'kit' && stageOf(K) !== 'grown' ? `kit_${K.kind}_${K.coat}` : `coat_${K.kind}_${K.coat}`;
const STAGE_LINE = {baby: 'A day old, and mostly asleep.', young: 'Toddling about, into everything.', grown: 'All grown up.'};
function kinLine(K) {
  const k = K.kind, F = friendName(k).toLowerCase();
  if (K.role === 'mate') return mateSettled(k) ? `Your ${F}'s partner. Here for good.` : `Your ${F}'s partner, still settling in. At 3 hearts it stays for good.`;
  if (K.where === 'barn') return `Grew up at the ranch. Lives in the barn now.`;
  return `${STAGE_LINE[stageOf(K)]} Little ones love you twice as fast.`;
}
function openKin(id) {
  const K = kinOf(id), k = K.kind, tr = trustOf(id), today = dayKey(), n = heartsOfTrust(tr.pts);
  const petted = tr.pet === today, fed = tr.fed === today, C = coatOf(k, K.coat);
  const foods = Object.keys(save.bag).filter(i => save.bag[i] > 0 && isFood(i)).sort((a, b) => (loves(k, b) - loves(k, a)) || (priceOf(a) - priceOf(b)));
  const rows = foods.slice(0, 12).map(i => `<button class="pick" data-feed="${i}">${img(ITEMS[i] ? ITEMS[i].icon : 'f_' + i, .6)}` +
    `<div><b>${itemName(i, 1)}</b>${loves(k, i) && (trustOf(k).fav || {})[i] ? `<small class="love">${img('heart', .3)} A favourite</small>` : ''}</div><span class="count">×${save.bag[i]}</span></button>`).join('');
  const next = TRUST[n], prev = n ? TRUST[n - 1] : 0, pct = next ? Math.round(100 * (tr.pts - prev) / (next - prev)) : 100;
  openSheet('care', K.name, kinIcon(K),
    `<div class="detail">${fitImg(kinIcon(K), 72, 64)}<div><div class="hearts">${trustRow(tr.pts)}</div>` +
    `<p>${C.name} coat <span class="stamp ${C.tier}">${TIER_NAME[C.tier]}</span></p><p>${kinLine(K)}</p>` +
    `<div class="trustbar"><i style="width:${pct}%"></i></div></div></div>` +
    `<div class="devrow" style="margin-top: 10px">${petted ? '<button class="btn sm" disabled>Petted today ✓</button>' : '<button class="btn sm" data-pet="1">Pet</button>'}</div>` +
    `<h4>Something to eat</h4>` +
    (fed ? '<p class="lede">Full and happy. Come back tomorrow for another meal.</p>' :
     foods.length ? `<p class="lede">It loves what your ${friendName(k).toLowerCase()} loves.</p><div class="picks">${rows}</div>` :
     '<p class="lede">Nothing in your bag to eat. Crops, berries, honey, fish and dishes all work.</p>'));
  const body = $('#sheet-body');
  const pet = body.querySelector('[data-pet]');
  if (pet) pet.addEventListener('click', () => kinCare(id, 'pet'));
  body.querySelectorAll('[data-feed]').forEach(el => el.addEventListener('click', () => kinCare(id, 'feed', el.dataset.feed)));
}
function kinCare(id, how, item) {
  const K = kinOf(id), k = K.kind, tr = trustOf(id), today = dayKey(), before = heartsOfTrust(tr.pts), wasSettled = mateSettled(k);
  const twice = K.role === 'kit' && stageOf(K) !== 'grown' ? 2 : 1;
  let line;
  if (how === 'pet') {
    if (tr.pet === today) return;
    tr.pet = today; tr.pts += twice;
    line = K.role === 'kit' && stageOf(K) === 'baby' ? `${K.name} yawns a tiny yawn and falls asleep on your hand.` : `${K.name} leans into your hand, eyes half shut.`;
  } else {
    if (tr.fed === today || countOf(item) < 1) return;
    const fav = loves(k, item), treat = ['dish', 'lure'].includes(ITEMS[item] && ITEMS[item].kind);
    take(item, 1);
    tr.fed = today;
    tr.pts += (treat ? 3 : fav ? 2 : 1) * twice;
    line = fav ? 'Its favourite! Gone in a flash.' : treat ? 'A treat! It eats every crumb.' : 'It nibbles it up, happy.';
  }
  K.joy = G.t + 1.6;
  persist();
  closeSheet();
  const [x, y] = inNest(K) ? FAM_AT[k].nest : kinPos(K);
  hearts.push({x, y: y - 20, t: G.t});
  say(line, 3);
  const after = heartsOfTrust(tr.pts);
  if (K.role === 'mate' && !wasSettled && mateSettled(k)) setTimeoutGame(() => toast(`${K.name} is here for good`, `Now they can nest. Tap the ${friendName(k).toLowerCase()} and tuck in ${TUCK_STRAW} straw, any time of day.`, 'straw'), 1.2);
  else if (after > before) setTimeoutGame(() => toast(`${K.name} ♥ ${after}`, TRUST_LINES[after], kinIcon(K)), 1.2);
}

// ------------------------------------------------------------------ the family, on the friend's own card
const _openCareFam = openCare;
openCare = function (k) {
  _openCareFam(k);
  if (FAM_KINDS.includes(k) && famOn()) famSection(k);
};
function famSection(k) {
  const H = famHome(k), F = friendName(k).toLowerCase(), b = $('#sheet-body');
  let html = '';
  const btn = (act, label, off) => `<button class="btn sm" data-famact="${act}"${off ? ' disabled' : ''}>${label}</button>`;
  if (!H) {
    if (!familyReady(k)) html = `<p class="lede">At 5 hearts, it might feel safe enough to start a family.</p>`;
    else {
      const ok = has('nest') && has('straw', NEST_STRAW);
      html = `<p class="lede">Ready for a family! A nest basket from Felix, lined with ${NEST_STRAW} straw, and someone may come calling.` +
        ` You have ${save.bag.nest || 0} nest basket${(save.bag.nest || 0) === 1 ? '' : 's'} and ${save.bag.straw || 0} straw.</p><div class="devrow">${btn('nest', 'Make a nest', !ok)}</div>`;
    }
  } else if (!H.mate) {
    const v = visitorOf(k);
    html = `<p class="lede">The nest is ready. Every day ${FAM_TIME[k][2]}, a wild ${kinWord(k)} may wait by the ranch arch.` +
      (v && !v.gone && inWindow(k) ? ' <b>One is there now!</b>' : '') + ` Welcome it with ${FAM_TREAT[k][1] > 1 ? FAM_TREAT[k][1] + ' ' : 'a '}${FAM_TREAT[k][0] === 'anyfish' ? 'fish' : itemName(...FAM_TREAT[k]).toLowerCase()}.</p>`;
  } else {
    const M = kinOf(H.mate), kids = kidsAt(k);
    const row = [M, ...kids].map(K => `<button class="pick" data-kin="${K.id}">${fitImg(kinIcon(K), 40, 34)}<div><b>${K.name || 'Little one'}</b>` +
      `<small>${K.role === 'mate' ? 'Partner' : stageOf(K) === 'grown' ? 'Grown up!' : stageOf(K) === 'baby' ? 'Baby' : 'Little one'} · ${coatOf(k, K.coat).name}</small></div>` +
      `<div class="hearts">${trustRow(trustOf(K.id).pts)}</div></button>`).join('');
    let note;
    if (!mateSettled(k)) note = `${M.name} is settling in. At 3 hearts, ${M.name} stays for good.`;
    else if (H.brood) note = 'Snuggled down in the straw. Something wonderful by sunrise…';
    else if (canNest(k)) note = `Tuck ${TUCK_STRAW} straw into the nest, any time of day, and there may be babies by sunrise. You have ${save.bag.straw || 0}.`;
    else if (kids.some(K => stageOf(K) !== 'grown')) note = 'The little ones keep them busy. Once they\'re grown, they can nest again.';
    else note = 'A full house! Once a grown one finds its home, there\'s room to nest again.';
    html = `<div class="picks">${row}</div><p class="lede">${note}</p>` + (canNest(k) ? `<div class="devrow">${btn('tuck', `Tuck in ${TUCK_STRAW} straw`, !has('straw', TUCK_STRAW))}</div>` : '');
  }
  const eat = [...b.querySelectorAll('h4')].find(h => h.textContent === 'Something to eat');      // high on the card, where she'll see it
  if (eat) eat.insertAdjacentHTML('beforebegin', `<h4>Family</h4>${html}`); else b.insertAdjacentHTML('beforeend', `<h4>Family</h4>${html}`);
  b.querySelectorAll('[data-famact]').forEach(el => el.addEventListener('click', () => (el.dataset.famact === 'nest' ? makeNest : famTuck)(k)));
  b.querySelectorAll('[data-kin]').forEach(el => el.addEventListener('click', () => {
    const K = kinOf(el.dataset.kin);
    closeSheet();
    if (K.role === 'kit' && stageOf(K) === 'grown') grownCard(K); else openKin(K.id);
  }));
}

// ------------------------------------------------------------------ the journal: families, and the coats found so far
function famLog(sel) {
  const S = famS(), kinds = FAM_KINDS.filter(rescued);
  const all = kinds.reduce((a, k) => a + coatsOf(k).length, 0), found = kinds.reduce((a, k) => a + coatsOf(k).filter(c => coatFound(k, c.id)).length, 0);
  const fams = Object.entries(S.homes).filter(([k]) => rescued(k)).map(([k, H]) => {
    const M = H.mate && kinOf(H.mate), kids = kidsAt(k);
    const chip = K => `<span class="kin">${img(kinIcon(K), .3)}${K.name || '…'}</span>`;
    return `<div class="friend"><div class="tile sm">${img(friendIcon(k), .75)}</div><div><b>${friendName(k)}${M ? ` &amp; ${M.name}` : ''}</b>` +
      `<small>${!M ? `A nest, and a visitor at the arch ${FAM_TIME[k][2]}.` : H.brood ? 'Snuggled in the nest tonight.' : kids.length ? '' : 'Just the two of them, for now.'}</small>` +
      (kids.length ? `<div class="famrow">${kids.map(chip).join('')}</div>` : '') + '</div></div>';
  }).join('');
  const away = kinAll().filter(K => K.where && rescued(K.kind)).map(K => `<div class="friend"><div class="tile sm">${fitImg(`coat_${K.kind}_${K.coat}`, 50, 44)}</div><div><b>${K.name}</b>` +
    `<small>${K.where === 'barn' ? 'Lives in the barn at the ranch.' : K.where === 'town' ? `Lives with ${FOLK[K.folk].name} in Bramblebrook.` : 'Back in the wild, strong and free.'}</small></div></div>`).join('');
  let detail = '';
  const [sk, sid] = (sel || '').split(':');
  if (sk && coatsOf(sk).some(c => c.id === sid)) {
    const C = coatOf(sk, sid), got = coatFound(sk, sid);
    detail = `<div class="detail">${fitImg(`coat_${sk}_${sid}`, 76, 66).replace('class=""', got ? 'class=""' : 'class="sil"')}<div><b>${got ? `${C.name} ${kinWord(sk)}` : '???'}</b>` +
      ` <span class="stamp ${C.tier}">${TIER_NAME[C.tier]}</span><p>${got ? (sid === firstCoat(sk) ? `Your ${friendName(sk).toLowerCase()}'s own coat.` : C.hint || 'Found at your ranch.') : C.hint || 'Common, but not seen yet. A visitor might wear it.'}</p></div></div>`;
  }
  const rows = kinds.map(k => `<h4>${KIN_PLURAL[k]} <small>${coatsOf(k).filter(c => coatFound(k, c.id)).length} of ${coatsOf(k).length}</small></h4><div class="slots">` +
    coatsOf(k).map(c => `<button class="slot${k + ':' + c.id === sel ? ' on' : ''}${c.tier === 'sky' ? ' sky' : c.tier === 'bloom' ? ' bloom' : c.tier === 'rare' ? ' gold' : ''}" data-coat="${k}:${c.id}">` +
      `${fitImg(`coat_${k}_${c.id}`, 46, 40).replace('class=""', coatFound(k, c.id) ? 'class=""' : 'class="sil"')}</button>`).join('') + '</div>').join('');
  return `<p class="lede">${found} of ${all} coats found. Babies take after their parents, now and then after the sky, and once in a long while after the ranch itself.</p>` +
    (fams ? `<h4>Families</h4>${fams}` : '<p class="lede">A friend at 5 hearts is ready for a family. Felix sells nest baskets.</p>') +
    (away ? `<h4>Grown up</h4>${away}` : '') + detail + rows;
}
const _openJournalFam = openJournal;
openJournal = function (tab = 'next', sel) {
  if (tab !== 'family') { _openJournalFam(tab, sel); addFamTab(); return; }
  _openJournalFam('fish');
  G.journalTab = 'family';
  const b = $('#sheet-body'), tabs = b.querySelector('.tabs');
  [...b.children].forEach(el => { if (el !== tabs) el.remove(); });
  tabs.querySelectorAll('.tabbtn').forEach(el => el.classList.remove('on'));
  addFamTab(true);
  b.insertAdjacentHTML('beforeend', famLog(sel));
  b.querySelectorAll('[data-coat]').forEach(el => el.addEventListener('click', () => { const top = b.scrollTop; openJournal('family', el.dataset.coat); $('#sheet-body').scrollTop = top; }));
};
function addFamTab(on) {
  if (!famOn() || sheetOpen() !== 'journal') return;
  const tabs = $('#sheet-body .tabs');
  if (!tabs || tabs.querySelector('[data-jtab="family"]')) return;
  const fish = tabs.querySelector('[data-jtab="fish"]');
  const html = `<button class="tabbtn${on ? ' on' : ''}" data-jtab="family">Families</button>`;
  if (fish) fish.insertAdjacentHTML('afterend', html); else tabs.insertAdjacentHTML('beforeend', html);
  tabs.querySelector('[data-jtab="family"]').addEventListener('click', () => openJournal('family'));
}

// ------------------------------------------------------------------ Up next
const HAYSTACK = [619, 252];
const _readyIdeasFam = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasFam();
  if (!save || !zones.home || !famOn() || !FAM_.coats) return out;
  const add = o => { if (o && nxReach(o.zone)) out.push(o); }, S = famS(), today = dayKey(), first = [];
  for (const k of FAM_KINDS) {
    const H = famHome(k);
    if (!rescued(k)) continue;
    if (H && waiting(k) && inWindow(k)) {
      const v = visitorOf(k);
      if (v && !v.gone) first.push({key: 'fam:visit:' + k, icon: `coat_${k}_${v.coat}`, text: `A wild ${kinWord(k)} is waiting by the arch`, zone: 'home', at: ARCH_WAIT[0],
        plain: `It's come to meet your ${friendName(k).toLowerCase()}. Tap it to say hello. Pika can sniff out its hidden coat.`});
    }
    if (H && H.hatch && !H.hatch.seen) first.push({key: 'fam:born:' + k, icon: 'nest', text: `Tiny squeaks from the ${friendName(k).toLowerCase()}'s nest`, zone: 'home', at: FAM_AT[k].nest,
      plain: 'Something happened at sunrise. Go and see!'});
    if (!H && familyReady(k) && has('nest') && has('straw', NEST_STRAW)) add({key: 'fam:nest:' + k, icon: 'nest', text: `Make a nest for the ${friendName(k).toLowerCase()}`, zone: 'home', at: nxWhere(k),
      plain: `Tap it at home, then Make a nest. It takes the basket and ${NEST_STRAW} straw.`});
    if (H && canNest(k) && has('straw', TUCK_STRAW)) add({key: 'fam:tuck:' + k, icon: 'straw', text: `Tuck in straw for the ${friendName(k).toLowerCase()}`, zone: 'home', at: nxWhere(k),
      plain: `${friendName(k)} and ${kinOf(H.mate).name} are ready to nest. Tap the ${friendName(k).toLowerCase()} and tuck in ${TUCK_STRAW} straw.`});
    for (const K of kidsAt(k)) if (K.name && stageOf(K) === 'grown') add({key: 'fam:grown:' + K.id, icon: kinIcon(K), text: `${K.name} is all grown up`, zone: 'home', at: kinPos(K),
      plain: `Tap ${K.name} at home to choose: stay at the ranch, a home in Bramblebrook, or the wild.`});
  }
  const kid = kinAll().find(K => K.role === 'kit' && K.name && stageOf(K) !== 'grown' && rescued(K.kind) && trustOf(K.id).pet !== today);
  if (kid) add({key: 'fam:pet:' + kid.id, icon: kinIcon(kid), text: `Cuddle little ${kid.name}`, zone: 'home', at: inNest(kid) ? FAM_AT[kid.kind].nest : kinPos(kid),
    plain: 'Tap it at home, then Pet. Little ones love you twice as fast.'});
  const needStraw = Object.keys(S.homes).some(k => canNest(k)) || FAM_KINDS.some(k => familyReady(k) && !famHome(k) && has('nest'));
  if (needStraw && !has('straw', NEST_STRAW) && save.daily['home:haystack'] !== today)
    add({key: 'fam:straw', icon: 'straw', text: 'Gather straw by the barn', zone: 'home', at: HAYSTACK, plain: 'Tap the haystack by the barn for an armful. The hay cart in Clover Meadow has more.'});
  if (FAM_KINDS.some(k => familyReady(k) && !famHome(k)) && !has('nest') && (save.coins || 0) >= NEST_PRICE)
    add({key: 'fam:buy', icon: 'nest', text: 'Buy a nest basket from Felix', zone: 'town', at: FELIX_DOOR, plain: `${NEST_PRICE} coins, at the General Store in Bramblebrook. For a friend ready for a family.`});
  return first.concat(out);
};

// ------------------------------------------------------------------ the newsletter
MAIL.family = {from: 'Nora', icon: 'straw', after: () => famS().told > 0,
  text: 'Nora here. Felix tells me one of your friends has that look. You know the one: settled, safe, a bit broody.\n\n' +
        'When an animal feels that at home, it starts thinking about a family. Hazel used to put out a nest basket and some straw, ' +
        'and before long a wild one would turn up at the arch, hoping to be asked in. Felix still sells her baskets.\n\n' +
        'Babies take after their parents, mostly. Mostly! Hazel kept a book of every coat she ever saw. Start one of your own.',
  ps: 'P.S. Straw is free. Help yourself to the stack by your barn, and the hay cart in Clover Meadow.',
  gifts: {straw: 5}};
