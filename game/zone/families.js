'use strict';
// Families and coats. A friend who feels at home (3 hearts) is ready for a family,
// and the rest happens by itself, or close up (supper.js): a nest turns up by its
// home, and a wild one of its kind waits at the ranch arch, any time of day, in its
// own coat. She holds out her hand, it comes to her, and she names it. That night or
// any other, supper for two: she shares something out of her bag with the pair, and
// at sunrise there are babies under the straw. A baby peeks out of the nest for a
// day, toddles about for two, and then it's grown (a day sooner for every best day
// she gives it, cuddle.js): it can stay (in the barn), go to a home in Bramblebrook,
// or go back to the wild. There's nothing to buy, fetch or wait up for.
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
const LITTER = {fox: [1, 3], bunny: [2, 3], hedgehog: [2, 3], redpanda: [1, 2], fawn: [1, 2], owl: [1, 2], otter: [1, 2]};
const FAM_ROOM = 2;                                   // little ones a home holds, beside the pair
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
const familyReady = k => FAM_KINDS.includes(k) && rescued(k) && heartsOfTrust(trustOf(k).pts) >= 3;
const famOn = () => !!save && !!save.rescued && (famS().told > 0 || FAM_KINDS.some(familyReady));
const kidWord = (k, n) => n > 1 ? KIT_WORDS[k] : KIT_WORD[k];
const kinWord = k => KIN_WORD[k];
// once somebody's come to the arch to meet it, a kit's a fox, a pup's an otter, and a fawn's a deer
const _friendNameFam = friendName;
friendName = k => save && save.fam && save.fam.homes[k] && KIN_WORD[k] ? cap(KIN_WORD[k]) : _friendNameFam(k);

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

// ------------------------------------------------------------------ straw and baskets, from before families needed nothing: a fair price back for them
ITEMS.straw = {name: 'Straw', plural: 'Straw', kind: 'found', icon: 'straw', note: 'Soft, sweet straw.'};
ITEMS.nest = {name: 'Nest basket', plural: 'Nest baskets', kind: 'keep', icon: 'nest', note: 'A deep woven basket.'};
function strawBack() {
  const n = (save.bag.nest || 0) * 400 + (save.bag.straw || 0) * 3;
  if (!save.bag.nest && !save.bag.straw) return;
  delete save.bag.nest; delete save.bag.straw;
  coins(n); persist();
  setTimeoutGame(() => toast('Felix sent some coins', `Your friends line their own nests now. ${n} coins back, for the baskets and the straw.`, 'coin'), 2);
}

// ------------------------------------------------------------------ the visitor at the arch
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
  return FAM_KINDS.filter(k => waiting(k) && rescued(k)).map(k => ({k, v: visitorOf(k)})).filter(o => o.v && !o.v.gone)
    .slice(0, ARCH_WAIT.length).map((o, i) => Object.assign(o, {at: ARCH_WAIT[i]}));                       // two at a time; the others hang back
}
const hiddenGene = v => v.genes[1];
function sniffLine(k, v) {
  const g = hiddenGene(v);
  if (g === v.coat) return `Pika sniffs it, nose to nose, and sneezes. ${coatOf(k, v.coat).name}, through and through.`;
  return `It likes you! And Pika has a sniff: there’s a ${tierOf(k, g) === 'rare' ? 'rare ' : ''}${coatOf(k, g).name.toLowerCase()} coat hiding in there, for its babies.`;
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
function bindNames(root = $('#fam-extra')) { root.querySelectorAll('[data-name]').forEach(el => el.addEventListener('click', () => { $('#fam-input').value = el.dataset.name; })); }
function nameFrom() {
  const v = ($('#fam-input').value || '').trim().replace(/\s+/g, ' ').slice(0, 12);
  if (!v) { $('#fam-input').focus(); $('#fam-input').placeholder = 'Tap a name, or type one'; return null; }
  $('#fam-input').blur();
  return v[0].toUpperCase() + v.slice(1);
}

// she said yes: it's ours from now on, even if the game's closed before it has a name
function moveIn(k, v) {
  const S = famS(), H = famHome(k), id = 'k' + (++S.n);
  S.kin[id] = {id, kind: k, name: '', coat: v.coat, genes: v.genes.slice(), role: 'mate', home: k, day: dayNum()};
  H.mate = id; v.gone = true;
  S.coats[k + ':' + v.coat] = S.coats[k + ':' + v.coat] || dayNum();
  persist();
  return S.kin[id];
}

// ------------------------------------------------------------------ the nest, the straw, the babies
const kidsAt = k => (famHome(k) ? famHome(k).kits : []).map(kinOf).filter(Boolean);
const ageOf = K => dayNum() - K.born;
const oldAs = K => ageOf(K) + (K.grew || 0);                     // every best day she gives it (cuddle.js) counts for one more
const stageOf = K => K.role !== 'kit' ? 'grown' : oldAs(K) < 1 ? 'baby' : oldAs(K) < 3 ? 'young' : 'grown';
const mateSettled = k => { const H = famHome(k); return !!(H && H.mate && kinOf(H.mate) && kinOf(H.mate).name); };
const canNest = k => { const H = famHome(k); return mateSettled(k) && !H.brood && !H.hatch && kidsAt(k).length < FAM_ROOM && kidsAt(k).every(K => stageOf(K) === 'grown'); };
function makeNest(k) {                                            // all by itself: she comes home, and there it is
  famS().homes[k] = {nest: true, mate: null, brood: null, kits: [], visits: 0};
  friendGenes(k);
  persist();
}
// sunrise: the babies, their coats decided now
function hatch(k) {
  const S = famS(), H = famHome(k), M = kinOf(H.mate), fg = friendGenes(k);
  const night = H.brood.at - 3 * 3600e3, sky = skyOf(night);
  const [lo, hi] = LITTER[k], room = FAM_ROOM - kidsAt(k).length;
  let n = Math.max(1, Math.min(room, lo + Math.floor(Math.random() * (hi - lo + 1))));
  if (H.brood.fav && hi > 1 && Math.random() < .75) n = Math.min(room, Math.max(2, n));                      // a favourite supper: twins, more often than not
  const ids = [];
  for (let i = 0; i < n; i++) {
    let genes = [pickOf(fg), pickOf(M.genes)];
    if (H.brood.dish && Math.random() < .5) genes = [fg, M.genes].map(g => g.find(c => tierOf(k, c) === 'rare') || pickOf(g));   // one she cooked: what's hidden comes out more often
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
// she watches: the camera turns to the nest, it wriggles, and she's kneeling down beside it (supper.js)
function birthScene(k) {
  const [x, y] = FAM_AT[k].nest;
  FAM_.scene = {k, t: G.t};
  G.busy = true; G.calm = G.t + 6;
  G.camFocus = [x, y + 30];
  rxSound('squeak', {k: .5});
  setTimeoutGame(() => { for (let i = 0; i < 4; i++) hearts.push({x: x - 9 + i * 6, y: y - 14 - (i % 2) * 7, t: G.t + i * .14}); }, .8);
  setTimeoutGame(() => { G.busy = false; FAM_.scene = null; G.camFocus = null; nestScene(k); }, 1.7);
}
function birthDone(k) {
  const H = famHome(k), kids = H.hatch.ids.map(kinOf);
  H.hatch = null; persist();
  const bloom = kids.find(K => K.coat === 'bloom');
  setTimeoutGame(() => toast(bloom ? 'An Everbloom coat!' : `Welcome, ${listAnd(kids.map(K => K.name))}`,
    bloom ? `${bloom.name} wears the ranch's own blossoms. Look in your journal under Families.` : 'Tap the nest to cuddle, feed and play. Its best days make it grow a little faster.', bloom ? `kit_${k}_bloom` : 'heart'), .6);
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
// what a little one's like, from what the two of them did most
const LIKES = {pet: 'the cuddliest', fed: 'the hungriest', brush: 'the best groomed', play: 'the most playful'};
const natureOf = K => { const l = Object.entries(K.likes || {}).sort((a, b) => b[1] - a[1])[0]; return l ? LIKES[l[0]] : null; };
function grownCard(K) {
  const k = K.kind, folk = adopterNext(), F = FOLK[folk];
  famCard({icon: `coat_${k}_${K.coat}`, kicker: 'ALL GROWN UP', title: `${K.name} is grown!`,
    text: `${natureOf(K) ? `All those days with you, and ${K.name} is ${natureOf(K)} ${kinWord(k)} in the valley.` : `${K.name} is a fine young ${kinWord(k)} now.`} Where will ${K.name} live?`,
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
  strawBack();
  // she'll hear about it one at a time, when nothing else is going on
  const next = FAM_.coats && !modal() && !MG && FAM_KINDS.find(k => familyReady(k) && !famHome(k));
  if (next) {
    makeNest(next); S.told = S.told || 1; persist();
    toast('Somebody at the arch!', `Look who’s all grown up! A wild ${kinWord(next)} has come to meet your ${kinWord(next)}. It’s waiting by the ranch arch.`, `coat_${next}_${visitorOf(next).coat}`);
  }
  for (const [k, H] of Object.entries(S.homes)) {
    if (H.brood && clockNow() >= H.brood.at) hatch(k);
    // a name still to give, from a game closed halfway through
    const home = G.zone === 'home' && !modal() && !MG && !G.busy && !G.fade && !FAM_.card && !FAM_.scene && G.t > (FAM_.nap || 0);
    if (H.mate && !kinOf(H.mate).name && home && bigReady()) { mateName(k); continue; }
    if (H.hatch && H.hatch.seen && !FAM_.scene && !FAM_.card && !MG) {
      if (H.hatch.ids.every(id => !kinOf(id) || kinOf(id).name)) { H.hatch = null; persist(); }
      else if (home && bigReady()) { nestScene(k, true); continue; }
    }
    if (H.hatch && !H.hatch.seen) {
      if (home && famArt(Z) && bigReady()) birthScene(k);
      else if (G.zone === 'cabin' && H.hatch.told && !modal() && !MG && G.t > (FAM_.squeak || 0) && bigReady()) nestScene(k);      // woken by squeaks: straight out in her slippers
     
      else if (!H.hatch.told && G.zone !== 'home' && !modal()) { H.hatch.told = true; FAM_.squeak = G.t + 2.2; persist(); toast('Tiny squeaks!', `Something’s stirring in the ${kinWord(k)}’s nest.${G.zone === 'cabin' ? '' : ' Go home and see!'}`, 'nest'); }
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
    walkTo(o.at[0] + (o.at[0] > 489 ? -20 : 20), o.at[1] + 4, () => { faceToward(witch, o.at[0] - witch.x, 0); setTimeoutGame(() => meetVisitor(o.k, o.v, o.at), .2); });
    return true;
  }
  for (const K of kinAll()) {
    if (!rescued(K.kind) || K.where === 'town' || K.where === 'wild' || (K.where === 'barn' && night())) continue;
    const H = famHome(K.kind);
    if (H && H.hatch && !H.hatch.seen && H.hatch.ids.includes(K.id)) continue;
    const p = inNest(K) ? FAM_AT[K.kind].nest : kinPos(K);
    if (!near(p)) continue;
    const go = () => { FAM_.nap = 0; if (K.role === 'kit' && stageOf(K) === 'grown' && K.name) grownCard(K); else if (K.name) openKin(K.id); };       // no name yet: famTick asks again
    walkTo(...famBeside(p), () => { faceToward(witch, p[0] - witch.x, 0); setTimeoutGame(go, .2); });
    return true;
  }
  for (const [k, H] of Object.entries(famS().homes)) {
    if (!H.nest || !rescued(k) || !near(FAM_AT[k].nest, 12)) continue;
    walkTo(...famBeside(FAM_AT[k].nest), () => {
      faceToward(witch, FAM_AT[k].nest[0] - witch.x, 0);
      setTimeoutGame(() => { const kid = kidsAt(k).find(inNest); if (kid && kid.name) openKin(kid.id); else openCare(k); }, .2);
    });
    return true;
  }
  return false;
}
const _wildTapFam = wildTap;
wildTap = function (x, y) { return famTap(x, y) || _wildTapFam(x, y); };

// ------------------------------------------------------------------ caring for them: a pet and a meal a day, and little ones love her twice as fast
const kinIcon = K => K.role === 'kit' && stageOf(K) !== 'grown' ? `kit_${K.kind}_${K.coat}` : `coat_${K.kind}_${K.coat}`;
const openKin = id => sitWith(id);
// what's going on in the family, for the first line on a friend's own screen (cuddle.js)
function famNews(w) {
  const k = w.kin ? w.kind : w.id, H = FAM_KINDS.includes(k) && famHome(k), K = w.kin;
  if (K && w.baby) return `${coatOf(k, K.coat).name} coat, and ${oldAs(K) < 1 ? 'brand new' : 'into everything'}. A best day makes it grow a little faster.`;
  if (K && K.where) return natureOf(K) ? `Grew up here, and still ${natureOf(K)} ${kinWord(k)} in the valley.` : 'Grew up here, and never forgot your lap.';
  if (!H) return null;
  if (!H.mate) { const v = visitorOf(k); return v && !v.gone ? `A wild ${kinWord(k)} is waiting at the arch to meet it!` : null; }
  const M = kinOf(H.mate), F = K ? theFriend(k) : M.name;
  if (H.brood) return 'All snuggled in tonight. Something wonderful by sunrise…';
  if (canNest(k)) return `${w.name.startsWith('The') || K ? w.name : 'The ' + w.name.toLowerCase()} and ${F} only have eyes for each other. Supper for two?`;
  return null;
}
const theFriend = k => 'the ' + kinWord(k);

// ------------------------------------------------------------------ the journal: families, and the coats found so far
function famLog(sel) {
  const S = famS(), kinds = FAM_KINDS.filter(rescued);
  const all = kinds.reduce((a, k) => a + coatsOf(k).length, 0), found = kinds.reduce((a, k) => a + coatsOf(k).filter(c => coatFound(k, c.id)).length, 0);
  const fams = Object.entries(S.homes).filter(([k]) => rescued(k)).map(([k, H]) => {
    const M = H.mate && kinOf(H.mate), kids = kidsAt(k);
    const chip = K => `<span class="kin">${img(kinIcon(K), .3)}${K.name || '…'}</span>`;
    return `<div class="friend"><div class="tile sm">${img(friendIcon(k), .75)}</div><div><b>${friendName(k)}${M ? ` &amp; ${M.name}` : ''}</b>` +
      `<small>${!M ? `Somebody’s waiting at the arch to meet it.` : H.brood ? 'Snuggled in the nest tonight.' : kids.length ? '' : 'Just the two of them, for now.'}</small>` +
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
    (fams ? `<h4>Families</h4>${fams}` : '<p class="lede">A friend at 3 hearts is ready for a family. Somebody will come to the arch to meet it.</p>') +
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
const _readyIdeasFam = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasFam();
  if (!save || !zones.home || !famOn() || !FAM_.coats) return out;
  const add = o => { if (o && nxReach(o.zone)) out.push(o); }, S = famS(), today = dayKey(), first = [];
  for (const k of FAM_KINDS) {
    const H = famHome(k);
    if (!rescued(k)) continue;
    if (H && waiting(k)) {
      const v = visitorOf(k);
      if (v && !v.gone) first.push({key: 'fam:visit:' + k, icon: `coat_${k}_${v.coat}`, text: `A wild ${kinWord(k)} is waiting by the arch`, zone: 'home', at: ARCH_WAIT[0],
        plain: `It's come to meet your ${friendName(k).toLowerCase()}. Tap it, hold out your hand, and keep still.`});
    }
    if (H && H.hatch && !H.hatch.seen) first.push({key: 'fam:born:' + k, icon: 'nest', text: `Tiny squeaks from the ${friendName(k).toLowerCase()}'s nest`, zone: 'home', at: FAM_AT[k].nest,
      plain: 'Something happened at sunrise. Go and see!'});
    if (H && canNest(k)) add({key: 'fam:supper:' + k, icon: 'ck_supper', text: `Supper for two: ${theFriend(k)} and ${kinOf(H.mate).name}`, zone: 'home', at: nxWhere(k),
      plain: `Tap ${theFriend(k)} at home, then Supper. Share anything from your bag, and there'll be babies by sunrise.`});
    for (const K of kidsAt(k)) if (K.name && stageOf(K) === 'grown') add({key: 'fam:grown:' + K.id, icon: kinIcon(K), text: `${K.name} is all grown up`, zone: 'home', at: kinPos(K),
      plain: `Tap ${K.name} at home to choose: stay at the ranch, a home in Bramblebrook, or the wild.`});
  }
  const kid = kinAll().find(K => K.role === 'kit' && K.name && stageOf(K) !== 'grown' && rescued(K.kind) && trustOf(K.id).best !== today);
  if (kid) add({key: 'fam:pet:' + kid.id, icon: kinIcon(kid), text: `Cuddle little ${kid.name}`, zone: 'home', at: inNest(kid) ? FAM_AT[kid.kind].nest : kinPos(kid),
    plain: 'Tap it at home: a rub, a snack, a brush and a game. A best day makes it grow a little faster.'});
  return first.concat(out);
};

// ------------------------------------------------------------------ the newsletter
MAIL.family = {from: 'Nora', icon: 'nest', after: () => famS().told > 0,
  text: 'Nora here. I hear somebody’s turned up at your arch! You know the look: hopeful, a bit shy, twigs in its fur.\n\n' +
        'When an animal feels at home, word gets round the woods. Hold out your hand, keep still, and let it come to you. ' +
        'Then give the pair of them a nice supper, just the two of them, and see what the sunrise brings.\n\n' +
        'Babies take after their parents, mostly. Mostly! Hazel kept a book of every coat she ever saw. Start one of your own.',
  ps: 'P.S. A favourite supper often means twins. Hazel swore by something home cooked for the rare coats.',
  gifts: {honey: 2}};
