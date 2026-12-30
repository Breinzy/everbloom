'use strict';
// The Everbloom's little ones, and coats. A friend who feels at home (3 hearts) can
// share a treat with her under the Everbloom (eggs.js), and by the end of it there's
// an egg among the roots. It keeps itself warm for four hours by the real clock; the very
// first hatches in ten minutes. She helps it out, sees its coat, and names it. A
// little one plays round the tree for a real day (sooner for a best day, cuddle.js),
// and then it's grown, and goes off to live in the field (field.js), or at the ranch if
// she calls it home. Nobody to pair up, nothing to wait up for, and nobody's ever gone.
// There's one warm hollow, and up to two straw nests beside it, for more at once (nests.js).
//
// Coats: 44 of them, over seven kinds. Every friend carries a secret rare one. A
// snowy, foggy or stormy night, or a full moon on a clear one, can give an egg the
// sky's own coat, and so can a jar of it (nests.js). And now and then the tree gives one its
// own blossoms, sure to come by the eighth egg of a kind. The tree likes to give her coats she's not seen.
// save.fam: {v, told, egg: the one in the hollow, nests: [{egg}], eggs, kin, genes, coats, born, miss, n, adopt}. Loaded after stag.js.

// ------------------------------------------------------------------ the art: coats, babies and eggs (tools/art/world/families.py)
const FAM_ = {rects: null, sheet: -1, coats: null, card: null, walk: {}, acc: 0, nap: 0};
artSheet('fam', ['wild/fam.png', 'wild/fam.json', 'wild/coats.json'], (i, j, c) => { FAM_.rects = j; FAM_.sheet = SHEETS.push(i) - 1; FAM_.coats = c; });
function famArt(zone) {
  if (!FAM_.rects || !zone) return false;
  if (!zone.sprites.eggnest_back) for (const [n, r] of Object.entries(FAM_.rects)) zone.sprites[n] = r.concat(FAM_.sheet);
  return true;
}

// ------------------------------------------------------------------ the kinds
const FAM_KINDS = ['fox', 'bunny', 'hedgehog', 'redpanda', 'fawn', 'owl', 'otter'];
const KIN_WORD = {fox: 'fox', bunny: 'bunny', hedgehog: 'hedgehog', redpanda: 'red panda', fawn: 'deer', owl: 'owl', otter: 'otter'};
const KIN_PLURAL = {fox: 'Foxes', bunny: 'Bunnies', hedgehog: 'Hedgehogs', redpanda: 'Red pandas', fawn: 'Deer', owl: 'Owls', otter: 'Otters'};
const KIT_WORD = {fox: 'kit', bunny: 'kit', hedgehog: 'hoglet', redpanda: 'cub', fawn: 'fawn', owl: 'owlet', otter: 'pup'};
const KIT_WORDS = {fox: 'kits', bunny: 'kits', hedgehog: 'hoglets', redpanda: 'cubs', fawn: 'fawns', owl: 'owlets', otter: 'pups'};
const EGG_AT = [477, 481];                                       // the nest, tucked against the Everbloom's roots
const NEST_AT = [[431, 488], [547, 489]];                        // the two straw ones, one either side
const KIT_AT = [[454, 502], [505, 499], [410, 504], [524, 507], [500, 516], [434, 506], [481, 503], [334, 506]];   // where the little ones play: in front of the tree, with nothing in front of them
const NIGHT_OWLS = new Set(['owl', 'hedgehog']);                // up all night, asleep all day
const famAsleep = k => NIGHT_OWLS.has(k) ? !night() : night();
const BARNYARD = [[652, 258], [694, 252], [738, 256], [628, 272], [670, 282], [712, 278], [648, 310], [690, 304], [620, 332], [752, 284], [606, 252], [640, 336]];
const KIN_NAMES = {
  fox: ['Ember', 'Maple', 'Saffron', 'Cinder', 'Juniper', 'Biscuit', 'Paprika', 'Fennel', 'Rusty', 'Marigold', 'Clementine', 'Brandy', 'Autumn', 'Sparky', 'Nectarine', 'Pumpkin', 'Tigerlily', 'Copper', 'Honeycomb', 'Butterscotch', 'Sunny', 'Truffle', 'Dahlia', 'Whisk'],
  bunny: ['Clover', 'Thimble', 'Daisy', 'Pudding', 'Button', 'Mallow', 'Nutmeg', 'Willow', 'Bean', 'Dandelion', 'Cotton', 'Marshmallow', 'Tulip', 'Pippin', 'Snowbell', 'Radish', 'Hopscotch', 'Petal', 'Oatmeal', 'Peaches', 'Lettuce', 'Bonnet', 'Binky', 'Crumpet'],
  hedgehog: ['Prickles', 'Acorn', 'Conker', 'Sprout', 'Tumble', 'Fig', 'Pebble', 'Bristle', 'Chestnut', 'Teasel', 'Thistle', 'Bramble', 'Burdock', 'Pinecone', 'Snuffles', 'Hazelnut', 'Pincushion', 'Truffles', 'Moss', 'Tuppence', 'Gorse', 'Pip', 'Scruff', 'Bumble'],
  redpanda: ['Momo', 'Ginger', 'Mochi', 'Sumi', 'Yuzu', 'Hoshi', 'Poppy', 'Tofu', 'Kumo', 'Tansy', 'Persimmon', 'Miso', 'Azuki', 'Peach', 'Ringo', 'Chai', 'Sesame', 'Dumpling', 'Bamboo', 'Hibiscus', 'Matcha', 'Suki', 'Maro', 'Cocoa'],
  fawn: ['Fern', 'Dapple', 'Bluebell', 'Briar', 'Sorrel', 'Linden', 'Wren', 'Sage', 'Hollis', 'Primrose', 'Aspen', 'Clover', 'Meadow', 'Rowan', 'Heather', 'Speckle', 'Bracken', 'Lark', 'Violet', 'Elm', 'Snowdrop', 'Tawny', 'Birch', 'Laurel'],
  owl: ['Luna', 'Moth', 'Mabel', 'Twig', 'Dusk', 'Olive', 'Cosmo', 'Puff', 'Hoot', 'Wisp', 'Nimbus', 'Comet', 'Juno', 'Barnaby', 'Thimble', 'Vesper', 'Echo', 'Muffin', 'Stella', 'Orion', 'Whisper', 'Pumpernickel', 'Quill', 'Merlin'],
  otter: ['Ripple', 'Splash', 'Brook', 'Kelp', 'Minnow', 'Otis', 'Skipper', 'Marlo', 'Bubbles', 'Pebbles', 'Puddle', 'Drizzle', 'Clam', 'River', 'Tadpole', 'Bobbin', 'Seashell', 'Reed', 'Dewdrop', 'Paddle', 'Mussel', 'Finn', 'Squiggle', 'Barnacle'],
};

// ------------------------------------------------------------------ the save
const famS = () => save.fam || (save.fam = {v: 2, told: 0, egg: null, eggs: 0, kin: {}, genes: {}, coats: {}, born: {}, miss: {}, n: 0, adopt: 0});
const kinOf = id => famS().kin[id];
const kinAll = () => Object.values(famS().kin);
const eggOf = () => famS().egg;                                  // the one in the hollow
// every place there's room for one: 0 the hollow, then the straw nests
const nestsOf = () => famS().nests || [];
const eggSpots = () => [0, ...nestsOf().map((n, i) => i + 1)];
const eggIn = i => i ? (nestsOf()[i - 1] || {}).egg || null : famS().egg;
const putEgg = (i, e) => { if (i) nestsOf()[i - 1].egg = e; else famS().egg = e; };
const eggAtSpot = i => i ? NEST_AT[i - 1] : EGG_AT;
const eggsWaiting = () => eggSpots().map(eggIn).filter(Boolean);
const theFriend = k => 'the ' + kinWord(k);
const kinWord = k => KIN_WORD[k];
// once there's been an egg, a kit's a fox, a pup's an otter, and a fawn's a deer
const _friendNameFam = friendName;
friendName = k => save && save.fam && KIN_WORD[k] && (famS().born[k] || eggsWaiting().some(e => e.k === k)) ? cap(KIN_WORD[k]) : _friendNameFam(k);
// a game from when there were partners and nests: everybody stays, and whoever went back to the wild is out in the field
const _ranchSaveFam = ranchSave;
ranchSave = function () {
  _ranchSaveFam();
  const S = save.fam;
  if (!S || S.v === 2) return;
  S.v = 2; S.eggs = Object.values(S.born || {}).reduce((a, b) => a + b, 0); S.egg = null;
  for (const [k, H] of Object.entries(S.homes || {})) {
    if (H.brood && !S.egg) S.egg = {k, by: k, coat: null, g: 0, need: 60, last: realNow()};        // tonight's litter: one egg, nearly there (its coat decided once the coats have loaded)
    if (H.mate) S.born[k] = S.born[k] || 1;
  }
  delete S.homes;
  const used = new Set(Object.values(S.kin).map(K => K.name));
  for (const K of Object.values(S.kin)) {
    if (!K.name) { K.name = KIN_NAMES[K.kind].find(n => !used.has(n)) || 'Pip'; used.add(K.name); }
    if (K.role === 'kit') K.at = realNow() - Math.max(0, dayNum() - (K.born || dayNum())) * 864e5;
    else { K.where = K.role === 'mate' || K.where === 'barn' ? 'barn' : K.where === 'town' ? 'town' : 'field'; K.role = 'grown'; }
    delete K.home; delete K.toldGrown;
  }
};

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
// the sky an egg's laid under: tonight's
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
const skyTonight = () => skyOf(night() ? clockNow() : new Date(clockNow()).setHours(22, 0, 0, 0));
// an egg's coat, settled as it's laid: the Everbloom now and then (the first of a kind is sure by its eighth egg), then
// the sky, then what the friend carries; and the tree likes to give her one she's not seen before.
// o.dish: something she cooked; o.jar: the sky came out of a jar, so it's sure; o.rare: whoever shared it has a rare coat itself
function eggCoat(k, sky, o = {}) {
  const S = famS(), miss = S.miss[k] || 0, first = !coatFound(k, 'bloom');
  if (o.jar && skyCoat(k, sky) && !coatFound(k, skyCoat(k, sky))) return skyCoat(k, sky);      // (out of a jar, the first one's sure)
  if (Math.random() < (first && miss >= 3 ? .05 + (miss - 2) * .19 : .05)) { S.miss[k] = 0; return 'bloom'; }
  S.miss[k] = miss + 1;
  const sc = skyCoat(k, sky);
  if (sc && Math.random() < (coatFound(k, sc) ? o.jar ? .6 : .3 : .65)) return sc;
  const done = commonsOf(k).every(id => coatFound(k, id)), rare = Math.random() < (o.dish && o.rare ? .85 : o.rare ? .75 : o.dish ? .65 : done ? .5 : .28), from = rare ? raresOf(k) : commonsOf(k), fresh = from.filter(id => !coatFound(k, id));
  if (rare && fresh.includes(friendGenes(k)[1])) return friendGenes(k)[1];
  return pickOf(fresh.length && Math.random() < .9 ? fresh : from);
}

// ------------------------------------------------------------------ straw and baskets, from before families needed nothing: a fair price back for them
ITEMS.straw = {name: 'Straw', plural: 'Straw', kind: 'found', icon: 'straw', note: 'Soft, sweet straw.'};
ITEMS.nest = {name: 'Nest basket', plural: 'Nest baskets', kind: 'keep', icon: 'nest', note: 'A deep woven basket.'};
function strawBack() {
  if (!save || !save.bag) return;
  const n = (save.bag.nest || 0) * 400 + (save.bag.straw || 0) * 3;
  if (!save.bag.nest && !save.bag.straw) return;
  delete save.bag.nest; delete save.bag.straw;
  coins(n); persist();
  setTimeoutGame(() => toast('Felix sent some coins', `The tree looks after its own nest now. ${n} coins back, for the baskets and the straw.`, 'coin'), 2);
}

// ------------------------------------------------------------------ a card of our own, low on the screen so what's behind shows above
document.body.insertAdjacentHTML('beforeend',
  '<div id="famcard" class="panel hide" role="dialog" aria-labelledby="fam-title"><div class="head"><div id="fam-icon" class="tile" style="width: 70px; height: 64px; background: var(--paper)"></div>' +
  '<div style="flex: 1; min-width: 0"><div id="fam-kicker" class="kicker"></div><div id="fam-title" class="title" style="font-size: 22px; line-height: 25px"></div></div></div>' +
  '<p id="fam-text" class="body"></p><div id="fam-extra"></div><div id="fam-btns" class="row"></div></div>');
document.head.insertAdjacentHTML('beforeend', '<style>' +
  '#famcard { position: absolute; left: max(12px, calc(50% - 200px)); right: max(12px, calc(50% - 200px)); bottom: calc(92px + var(--sb)); padding: 14px 16px 16px; border-radius: 16px; box-shadow: var(--lift); }' +
  '#famcard::after { content: ""; position: absolute; right: 15px; top: 14px; width: 13px; height: 10px; background: var(--beat) center / 100% no-repeat; pointer-events: none; }' +
  '#famcard .tile img { image-rendering: pixelated; }' +
  '#fam-text { margin-top: 10px; font-size: 16px; line-height: 21px; }' +
  '#fam-btns { flex-wrap: wrap; gap: 8px; margin-top: 12px; }' +
  '#fam-btns .btn { flex: 1 1 auto; padding: 10px 12px; }' +
  '#fam-extra .kids { display: flex; gap: 10px; justify-content: center; margin-top: 8px; }' +
  '#fam-extra .kids > div { text-align: center; font: 500 12.5px/16px Nunito, system-ui, sans-serif; }' +
  '.stamp { display: inline-block; padding: 1px 7px; border-radius: 9px; font: 500 11.5px/16px Nunito, system-ui, sans-serif; border: 2px solid currentColor; }' +
  '.stamp.common { color: #6b7a5a; } .stamp.rare { color: #8a4fb3; } .stamp.sky { color: #3f7fb8; } .stamp.bloom { color: #c0487c; background: #fde7f0; }' +
  '.stamp.new { color: #b8761f; background: #fff1c9; }' +
  '.famrow { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-top: 4px; }' +
  '.famrow .kin { display: inline-flex; align-items: center; gap: 3px; font: 500 12.5px/16px Nunito, system-ui, sans-serif; }' +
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
  G.camFocus = null;
}
const _tapWorldFam = tapWorld;
tapWorld = function (x, y) {
  if (FAM_.card) { if (!FAM_.card.stay) famClose(); return; }
  _tapWorldFam(x, y);
};
// a name, with a few ideas to tap
function nameBox(k, ph) {
  const used = new Set(kinAll().map(K => K.name));
  let ideas = KIN_NAMES[k].filter(n => !used.has(n));
  if (ideas.length < 5) ideas = KIN_NAMES[k];
  const r = famRng(hashStr(dayKey() + k + kinAll().length));
  const pick = [];
  while (pick.length < Math.min(5, ideas.length)) { const n = pickOf(ideas, r); if (!pick.includes(n)) pick.push(n); }
  return `<div class="namebox">${nameLine('fam-input', ph)}` +
    `<div class="chips">${pick.map(n => `<button class="chip" data-name="${n}">${n}</button>`).join('')}</div></div>`;
}
function bindNames(root = $('#fam-extra')) { root.querySelectorAll('[data-name]').forEach(el => el.addEventListener('click', () => { $('#fam-input').value = el.dataset.name; })); }
function nameFrom() {
  const v = ($('#fam-input').value || '').replace(/[<>&"]/g, '').trim().replace(/\s+/g, ' ').slice(0, 12);
  if (!v) { nameAsk($('#fam-input')); return null; }
  $('#fam-input').blur(); keysClose();
  return v[0].toUpperCase() + v.slice(1);
}

// ------------------------------------------------------------------ the egg: laid under the tree, warm for four hours, and never in a hurry
const EGG_SECS = 4 * 3600, EGG_FIRST = 600, KIT_DAYS = 1, KIT_MAX = 8;
const eggDone = e => !!(e && e.coat && e.g >= e.need);
const eggReady = () => eggsWaiting().some(eggDone);
const readySpot = () => eggSpots().find(i => eggDone(eggIn(i)));
const eggLeft = (e = eggOf()) => e ? Math.max(0, e.need - e.g) : 0;
// who could share a treat under the tree: a friend with 3 hearts; for the very first egg, whoever's home
// (and none of it till somebody's told her what the tree does: Pearl, in Bramblebrook, treetale.js)
const taleHeard = () => { const S = famS(); return !!S.tale || S.eggs > 0 || !!S.egg || Object.keys(S.kin).length > 0; };
const canTreat = k => taleHeard() && FAM_KINDS.includes(k) && rescued(k) && (!famS().eggs || heartsOfTrust(trustOf(k).pts) >= 3);
const treatFriends = () => FAM_KINDS.filter(k => canTreat(k) || kinAll().some(K => K.kind === k && canParent(K.id))).sort((a, b) => coatsLeft(b) - coatsLeft(a));
const coatsLeft = k => coatsOf(k).filter(c => !coatFound(k, c.id)).length;
const treeGlows = () => !!save && !!FAM_.coats && !eggOf() && treatFriends().length > 0;
const famOn = () => !!save && !!save.rescued && !!save.fam && (famS().told > 0 || famS().eggs > 0);
function layEgg(k, food, o = {}) {                                          // o: {jar: a sky out of a jar, by: the grown one who shared it}
  const S = famS(), dish = isDish(food), fav = loves(k, food), sky = o.jar || skyTonight(), coat = eggCoat(k, sky, {dish, jar: !!o.jar, rare: !!(o.by && kinOf(o.by) && tierOf(k, kinOf(o.by).coat) !== 'common')});
  S.egg = {k, coat, sky: coat === skyCoat(k, sky) ? sky : null, g: 0, need: Math.round((S.eggs ? EGG_SECS : EGG_FIRST) * (fav && S.eggs ? .75 : 1)), last: realNow(), warm: 0};
  S.eggs++; S.told = 1;
  persist();
  return S.egg;
}
function eggTick(now = realNow()) {
  for (const e of eggsWaiting()) {
    if (!e.coat && FAM_.coats) { e.coat = eggCoat(e.k, skyTonight()); persist(); }
    if (e.need > EGG_SECS) e.need = EGG_SECS;                              // (from when they took most of a day)
    const d = now - e.last;
    e.last = now;                                                        // a clock put back just starts again from here
    if (d > 0) e.g = Math.min(e.need, e.g + d / 1000);
  }
}
// out it comes: the egg's gone, and here's somebody new, still to be named
function hatchEgg(i = 0) {
  const S = famS(), e = eggIn(i), id = 'k' + (++S.n);
  const K = S.kin[id] = {id, kind: e.k, name: '', coat: e.coat, role: 'kit', at: realNow(), sky: e.sky, isNew: !coatFound(e.k, e.coat)};
  S.coats[e.k + ':' + e.coat] = S.coats[e.k + ':' + e.coat] || dayNum();
  S.born[e.k] = (S.born[e.k] || 0) + 1;
  putEgg(i, null);
  persist();
  return K;
}
const daysOld = K => Math.max(0, (realNow() - K.at) / 864e5) + (K.grew || 0);          // a best day (cuddle.js) counts for a bit more
const stageOf = K => K.role !== 'kit' ? 'grown' : daysOld(K) < KIT_DAYS * .4 ? 'baby' : daysOld(K) < KIT_DAYS ? 'young' : 'grown';
const littleOnes = () => kinAll().filter(K => K.role === 'kit');
const atRanch = () => kinAll().filter(K => K.where === 'barn');
const inField = () => kinAll().filter(K => K.where === 'field');

// ------------------------------------------------------------------ grown up: off to the field, by itself
// what a little one's like, from what the two of them did most
const LIKES = {pet: 'the cuddliest', fed: 'the hungriest', brush: 'the best groomed', play: 'the most playful'};
const natureOf = K => { const l = Object.entries(K.likes || {}).sort((a, b) => b[1] - a[1])[0]; return l ? LIKES[l[0]] : null; };
function growUp(K, quiet) {
  const p = kinPos(K);
  K.role = 'grown'; K.where = 'field'; K.left = dayNum();
  persist();
  if (quiet || !fieldOpen()) return;                                      // the very first of them opens the gate (field.js)
  if (Z.id === 'home' && !night()) famWalk(K, p, FIELD_GATE);
  toast(`${K.name} is all grown up!`, `${natureOf(K) ? `And ${natureOf(K)} ${kinWord(K.kind)} in the valley. ` : ''}Off to Wanderfield, to run about with the others.`, `coat_${K.kind}_${K.coat}`);
}

// ------------------------------------------------------------------ now and then: something's glowing, an egg's wobbling, somebody's grown
function famTick(dt) {
  if (!save || !zones.home || G.intro) return;
  if ((FAM_.acc -= dt) > 0) return;
  FAM_.acc = .5;
  strawBack(); eggTick();
  const S = famS(), quiet = !modal() && !MG && !G.busy && !G.fade && !uiOn('#toast') && !G.camFocus && G.t > (G.calm || 0) && nearReady();
  if (!quiet || !FAM_.coats || AW.since !== null) return;                 // (away.js says what she missed, first)
  if (!S.told && treeGlows() && dmAwake() && G.zone === 'home' && lull(4)) { S.told = 1; persist(); toast('The roots are glowing!', 'Pearl was right! There’s a warm little hollow under the Everbloom.', 'egg'); return; }
  const out = eggsWaiting().filter(e => eggDone(e) && !e.told);
  if (out.length) { for (const e of out) e.told = 1; persist(); toast('Tap, tap, tap…', out.length > 1 ? `Somebody wants to come out. ${cap(NUMS[out.length] || 'More')} of them do! The eggs under the Everbloom are wobbling.` : `Something wants to come out! The ${kinWord(out[0].k)} egg under the Everbloom is wobbling.`, `egg_${out[0].k}_${out[0].coat}`); return; }
  if (G.zone === 'home' && G.t > FAM_.nap) { const K = littleOnes().find(K => !K.name); if (K) { hatchScene(K); return; } }        // a name still to give, from a game closed halfway through
  const lit = littleOnes().filter(K => K.name), K = lit.find(K => stageOf(K) === 'grown') || (lit.length > KIT_MAX ? lit.sort((a, b) => daysOld(b) - daysOld(a))[0] : null);      // (there's only so much grass by the tree)
  if (K) growUp(K);
}
const _ranchTickFam = ranchTick;
ranchTick = function (dt) { _ranchTickFam(dt); famTick(dt); };

// ------------------------------------------------------------------ drawing them at the ranch
const FIELD_GATE = [639, 24];                                      // the gate to Wanderfield (field.js)
// off across the ranch by the paths, round whatever's in the way. o: {home, delay, speed}
function famWalk(K, from, to, o = {}) {
  const a = nearestFree(from[0], from[1]) || from, b = nearestFree(to[0], to[1]) || to, pts = [from, a].concat(findPath(a, b) || [b], [to]);
  let len = 0;
  const at = pts.map((p, i) => i ? (len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])) : 0);
  FAM_.walk[K.id] = {pts, at, len, t0: G.t + (o.delay || 0), d: Math.max(.1, len / (o.speed || 58)), home: o.home};
}
function famAlong(go, f) {
  const s = Math.max(0, f) * go.len, i = Math.max(1, go.at.findIndex(d => d >= s)), a = go.pts[i - 1], b = go.pts[i], n = go.at[i] - go.at[i - 1];
  return {p: famLerp(a, b, n ? (s - go.at[i - 1]) / n : 1), left: b[0] < a[0] - .5 || (Math.abs(b[0] - a[0]) <= .5 && go.pts[go.pts.length - 1][0] < go.pts[0][0])};
}
const famLerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
// past the twelve in the barnyard: the grass round the paddock, once there is one
const PADDOCK_ROOM = 8;
let PAD = null;
function padSpots() {
  const patch = save.habOrder.find(k => save.habitats[k] === 'paddock'), L = LAYERS.paddock;
  if (!patch || Z.id !== 'home' || !L || !L.data || hideHab === patch) return PAD ? PAD.at : [];
  if (PAD && PAD.patch === patch) return PAD.at;
  const [x0, y0, x1, y1] = Z.patches[patch].box, [cx, cy] = Z.patches[patch].centre, {slots, props: PP} = L.data.patches[patch], at = [], c = [];
  const behind = (x, y) => PP.some(p => { const r = L.data.sprites[p.sprite]; return r && r[3] > 9 && p.base > y - 5 && p.base - r[3] < y - 2 && x > p.x - 9 && x < p.x + r[2] + 9; });
  for (let y = y0 + 20; y < y1 - 8; y += 5) for (let x = x0 + 16; x < x1 - 12; x += 5) if ([-9, 0, 9].every(d => free(x + d, y) && free(x + d, y - 6)) && !behind(x, y)) c.push([x, y, Math.hypot(x - cx, y - cy)]);
  c.sort((a, b) => a[2] - b[2]);
  for (const [x, y] of c) if (at.length < PADDOCK_ROOM && slots.every(s => Math.hypot(s.x - x, s.base - y) > 24) && at.every(p => Math.hypot(p[0] - x, (p[1] - y) * 1.3) > 27)) at.push([x, y]);
  if (at.length) PAD = {patch, at};
  return at;
}
// where a little one is now: toddling round the tree by day, still by night
function kinPos(K, t = G.t) {
  if (K.where === 'barn') {
    const i = Math.max(0, atRanch().indexOf(K)), [bx, by] = i >= BARNYARD.length && padSpots()[i - BARNYARD.length] || BARNYARD[i % BARNYARD.length];
    return [bx + Math.round(Math.sin(t * .23 + i * 2) * 5), by];
  }
  const i = Math.max(0, littleOnes().indexOf(K)), n = KIT_AT.length, [x, y] = KIT_AT[i % n];
  if (famAsleep(K.kind)) return [x, y];
  const seg = stageOf(K) === 'baby' ? 9 : 5.5, ph = t / seg + i * 1.7, j = Math.floor(ph), f = ease(Math.min(1, (ph - j) * 2.2)), r = stageOf(K) === 'baby' ? 6 : 15;
  const at = q => { const a = famRng(q * 7919 + i * 131)() * 6.28; return [x + Math.cos(a) * r, y + Math.sin(a) * r * .5]; };
  return famLerp(at(j), at(j + 1), f);
}
function famItems(items, t) {
  if (Z.id !== 'home' || !famArt(Z)) return;
  const dark = night();
  if (taleHeard() && FAM_KINDS.some(rescued)) for (const n of eggSpots()) {
    const e = hidden('egg') ? null : eggIn(n), [x, y] = eggAtSpot(n), pic = n ? 'basket' : 'eggnest';
    if (!Z.sprites[pic + '_back'] || n && TS) continue;
    const ready = eggDone(e), glows = !n && treeGlows(), r = ((t + n * .7) % (ready ? 2.2 : 6)), wob = e && r < .7 ? Math.round(Math.sin(r * 24) * (ready ? 1.5 : 1)) : 0;
    items.push([y, () => {
      if (glows || ready || (e && dark)) cuGlow(x, y - 9, ready ? 26 : 22, (ready ? .5 : .34) + .1 * Math.sin(t * 2.4), '255,196,130');
      sprite(pic + '_back', x - 13, y - 15);
      if (e && e.coat && !(NS.hop && NS.hop.n === n)) sprite(`egg_${e.k}_${e.coat}`, x - 7 + wob, y - 22 - (wob && ready ? 1 : 0));
      sprite(pic + '_front', x - 13, y - 12);
    }]);
    if (e && NS.hop && NS.hop.n === n) { const [hx, hy] = eggSeat(n); items.push([y + 1, () => sprite(`egg_${e.k}_${e.coat}`, Math.round(hx) - 7, Math.round(hy) - 22)]); }      // (on its way over: nests.js)
    if (glows || ready) for (let i = 0; i < 3; i++) {                  // motes, drifting up
      const k = (t * .35 + i / 3) % 1; items.push([y + 1, () => { ctx.globalAlpha = Math.sin(k * Math.PI); dot(Math.round(x - 8 + i * 8 + Math.sin(t + i * 2) * 3), Math.round(y - 12 - k * 24), i % 2 ? '#ffe9a8' : '#ffc4da'); ctx.globalAlpha = 1; }]);
    }
  }
  for (const K of kinAll()) {
    if (!rescued(K.kind) || K.id === save.squeeze || hidden(K.id) || hidden('egg') || homing === 'kin:' + K.id) continue;
    const go = FAM_.walk[K.id];
    if (go) {                                                               // on its way through the gate, or home from it
      const f = Math.min(1, (t - go.t0) / go.d);
      if (f >= 1) delete FAM_.walk[K.id];
      if (f < 0) continue;
      const {p, left} = famAlong(go, f);
      items.push([p[1], () => { wearer(K.id, () => { if (go.wait) feetFlip(`coat_${K.kind}_${K.coat}_joy`, p[0], p[1], false); else roamStep(K.kind, K.coat, p[0], p[1], left, t, true); }); }]);
      continue;
    }
    if (K.role !== 'kit' && (K.where !== 'barn' || dark)) continue;          // out in the field, in town, or in the barn, asleep in the hay
    const [px, py] = kinPos(K, t), kit = K.role === 'kit', sleepy = famAsleep(K.kind), blink = (t + K.id.length * .7) % 3.8 < .15, joy = K.joy > G.t;
    const flip = Math.floor(t / 5.5 + K.id.length) % 2 === 0, name = `${kit ? 'kit' : 'coat'}_${K.kind}_${K.coat}_${sleepy && kit || blink ? 'closed' : joy ? 'joy' : 'open'}`;
    const hop = joy || (kit && !sleepy && (t * 1.6 + K.id.length) % 1 < .5) ? Math.round(Math.abs(Math.sin(t * 9)) * (joy ? 2 : 1)) : 0;
    items.push([py, () => wearer(K.id, () => feetFlip(name, px, py - hop, flip))]);
  }
}
const _wildItemsFam = wildItems;
wildItems = function (items, t) { _wildItemsFam(items, t); if (save) famItems(items, t); };

// ------------------------------------------------------------------ taps
const famBeside = p => beside({x: p[0], base: p[1], stand: [p[0], p[1] + 16]});
function famTap(x, y) {
  if (!save || Z.id !== 'home' || !famArt(Z)) return false;
  const near = (p, r = 13) => Math.hypot(x - p[0], y - (p[1] - 7)) < r;
  for (const K of kinAll()) {
    if (!rescued(K.kind) || FAM_.walk[K.id] || (K.role !== 'kit' && (K.where !== 'barn' || night()))) continue;
    const p = kinPos(K);
    if (!near(p)) continue;
    walkTo(...famBeside(p), () => { faceToward(witch, p[0] - witch.x, 0); setTimeoutGame(() => { FAM_.nap = 0; if (K.name && !modal()) sitWith(K.id); }, .2); });       // no name yet: famTick asks again
    return true;
  }
  if (taleHeard() && FAM_KINDS.some(rescued)) for (const i of eggSpots()) {
    const [ex, ey] = eggAtSpot(i);
    if (!near([ex, ey - 3], 15)) continue;
    walkTo(ex - 1, ey + 15, () => { witch.dir = 'up'; setTimeoutGame(() => nestTap(i), .2); });
    return true;
  }
  return false;
}
// a nest: an egg to sit with, or an empty one, and somebody to share a treat with (nests.js asks who)
function nestTap(i = 0) {
  if (modal()) return;
  if (!nearReady() || !FAM_.coats) { artWait(NEAR_ART, () => nestTap(i), () => true); return; }
  const e = eggIn(i);
  if (e) { if (eggDone(e)) hatchScene(null, i); else eggSit(i); return; }
  if (eggOf()) { say('Room for one more in there.', 3); return; }           // (the one in the hollow's on its way over)
  const fr = treatFriends();
  if (!fr.length) {
    const k = FAM_KINDS.filter(rescued).sort((a, b) => trustOf(b).pts - trustOf(a).pts)[0], n = 3 - heartsOfTrust(trustOf(k).pts);
    say(`It’s warm, and full of petals. ${cap(theName(k))} needs ${n} more heart${n > 1 ? 's' : ''}, and then the two of us could share a treat here.`, 4.4);
    return;
  }
  treatWho(fr);
}
const _wildTapFam = wildTap;
wildTap = function (x, y) { return famTap(x, y) || _wildTapFam(x, y); };

// what's going on, for the first line on an animal's own screen (cuddle.js)
const kinIcon = K => K.role === 'kit' ? `kit_${K.kind}_${K.coat}` : `coat_${K.kind}_${K.coat}`;
function famNews(w) {
  const K = w.kin;
  if (K && w.baby) return `${coatOf(K.kind, K.coat).name} coat, and ${stageOf(K) === 'baby' ? 'brand new' : 'into everything'}. A best day makes it grow a little faster.`;
  if (K) return natureOf(K) ? `Hatched right here, and ${natureOf(K)} ${kinWord(K.kind)} in the valley.` : 'Hatched right here, and never forgot your lap.';
  if (eggsWaiting().some(e => e.k === w.id)) return 'It keeps looking over at the tree. There’s an egg in there!';
  if (!eggOf() && canTreat(w.id)) return 'The hollow under the Everbloom is glowing. A treat there, just the two of you?';
  return null;
}

// ------------------------------------------------------------------ the journal: the egg, the little ones, and the coats found so far
function famLog(sel) {
  const kinds = FAM_KINDS.filter(rescued);
  const all = kinds.reduce((a, k) => a + coatsOf(k).length, 0), found = kinds.reduce((a, k) => a + coatsOf(k).filter(c => coatFound(k, c.id)).length, 0);
  const row = (icon, b, small) => `<div class="friend"><div class="tile sm">${fitImg(icon, 50, 44)}</div><div><b>${b}</b><small>${small}</small></div></div>`;
  const egg = eggsWaiting().filter(e => e.coat).map(e => row(`egg_${e.k}_${e.coat}`, `${/^[aeiou]/.test(kinWord(e.k)) ? 'An' : 'A'} ${kinWord(e.k)} egg`, eggDone(e) ? 'It’s wobbling! Somebody wants to come out.' : `Under the Everbloom. Ready in ${span(eggLeft(e))}.`)).join('') +
    (treeGlows() ? row('egg', 'The hollow’s glowing', 'Share a treat under the tree with a friend, and there’ll be an egg.') : '');
  const kits = littleOnes().map(K => row(kinIcon(K), K.name || 'Not named yet', `${coatOf(K.kind, K.coat).name} ${KIT_WORD[K.kind]}. ${stageOf(K) === 'baby' ? 'Brand new!' : 'Playing by the tree.'}`)).join('');
  const grown = kinAll().filter(K => K.role === 'grown' && K.where !== 'field' && rescued(K.kind)).map(K => row(kinIcon(K), K.name, K.where === 'town' ? `Lives with ${FOLK[K.folk].name} in Bramblebrook.` : 'Lives at the ranch, with you.')).join('');
  let detail = '';
  const [sk, sid] = (sel || '').split(':');
  if (sk && coatsOf(sk).some(c => c.id === sid)) {
    const C = coatOf(sk, sid), got = coatFound(sk, sid);
    detail = `<div class="detail">${fitImg(`coat_${sk}_${sid}`, 76, 66).replace('class=""', got ? 'class=""' : 'class="sil"')}<div><b>${got ? `${C.name} ${kinWord(sk)}` : '???'}</b>` +
      ` <span class="stamp ${C.tier}">${TIER_NAME[C.tier]}</span><p>${got && sid === firstCoat(sk) ? `${givenName(sk) || 'Your ' + lc(kindName(sk))}’s own coat.` : COAT_HOW[C.tier === 'sky' ? C.sky : C.tier]}</p></div></div>`;
  }
  const rows = kinds.map(k => `<h4>${KIN_PLURAL[k]} <small>${coatsOf(k).length - coatsLeft(k)} of ${coatsOf(k).length}</small></h4><div class="slots">` +
    coatsOf(k).map(c => `<button class="slot${k + ':' + c.id === sel ? ' on' : ''}${c.tier === 'sky' ? ' sky' : c.tier === 'bloom' ? ' bloom' : c.tier === 'rare' ? ' gold' : ''}" data-coat="${k}:${c.id}">` +
      `${fitImg(`coat_${k}_${c.id}`, 46, 40).replace('class=""', coatFound(k, c.id) ? 'class=""' : 'class="sil"')}</button>`).join('') + '</div>').join('');
  return `<p class="lede">${found} of ${all} coats found. Tap one to see how it comes about.</p>` + detail + egg + kits + rows + (grown ? `<h4>Close to home</h4>${grown}` : '');
}
const COAT_HOW = {common: 'Turns up in any egg.', rare: 'A rare one. Something home cooked makes it likelier, and so does sharing it with somebody whose own coat’s rare.', snow: 'Share a treat under the tree on a day with snow, or bring some in a jar.', fog: 'Share a treat under the tree on a foggy day, or bring some in a jar.',
  storm: 'Share a treat under the tree on a stormy day, or bring one in a jar.', moon: 'Share a treat under the tree when the moon’s full, or bring the moonlight in a jar.', bloom: 'The tree’s own blossoms. It comes when it comes, by the eighth egg at the latest.'};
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
  const html = `<button class="tabbtn${on ? ' on' : ''}" data-jtab="family">Eggs</button>`;
  if (fish) fish.insertAdjacentHTML('afterend', html); else tabs.insertAdjacentHTML('beforeend', html);
  tabs.querySelector('[data-jtab="family"]').addEventListener('click', () => openJournal('family'));
}

// ------------------------------------------------------------------ Up next
const _readyIdeasFam = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasFam();
  if (!save || !zones.home || !FAM_.coats || !save.rescued || !nxReach('home')) return out;
  const first = [], i = readySpot(), e = i === undefined ? null : eggIn(i), today = dayKey();
  if (e) first.push({key: 'fam:hatch', icon: `egg_${e.k}_${e.coat}`, text: 'The egg’s wobbling!', zone: 'home', at: eggAtSpot(i), plain: 'Something wants to come out. Tap the nest under the Everbloom.'});
  else if (treeGlows()) first.push({key: 'fam:treat', icon: 'egg', text: famS().eggs ? 'Share a treat under the tree' : 'The roots are glowing', zone: 'home', at: EGG_AT,
    plain: 'Tap the nest under the Everbloom, and share something tasty with a friend. There’ll be an egg!'});
  const kid = littleOnes().find(K => K.name && rescued(K.kind) && trustOf(K.id).best !== today);
  if (kid) out.push({key: 'fam:pet:' + kid.id, icon: kinIcon(kid), text: `Cuddle little ${kid.name}`, zone: 'home', at: () => kinPos(kid),
    plain: 'Tap it by the tree: a rub, a snack, a brush and a game. A best day makes it grow a little faster.'});
  return first.concat(out);
};

// ------------------------------------------------------------------ the newsletter
MAIL.family = {from: 'Nora', icon: 'egg', after: () => famS().eggs > 0,
  text: 'Nora here. So it’s true! There’s an egg under the Everbloom!\n\n' +
        'I thought Hazel and Pearl were pulling my leg. They always said the tree gives back whatever you share under it. Share a treat with a friend who feels at home, and there it’d be, ' +
        'tucked in the roots. Foxes, bunnies, owls. Yes, eggs. I’m a vet, and I’ve stopped asking.\n\n' +
        'Hazel kept a book of every coat she ever saw. The shell’s a clue. Start a book of your own.',
  ps: 'P.S. After the first one, a favourite treat hatches them sooner. She swore by something home cooked for the rare coats.',
  gifts: {honey: 2}};
