// The Everbloom's bundles.
//
// The tree wakes on a little of everything the valley gives: things she
// grows, picks in the wild, catches, cooks, and the finds her friends and pups
// turn up. Hazel's dormouse (dormouse.js) knows what it needs, and tucks it
// into the roots for her. The tree has five parts (the roots, the trunk, the
// branches, the blossom and the crown), each a few bundles; when every bundle
// in a part is full, the tree grows a stage that night (ranch.js: the reveal,
// the neighbour's story, the letter at the end). One part is open at a time.
//
// save.bundles: {got: {bundleId: {item: n}}, done: {bundleId: day}, said: {partId: 1}, watered: day}

const FISH_RIVER = ['minnow', 'brooktrout', 'chub', 'crayfish', 'goldfish', 'bluegill', 'carp'];
const FISH_LAKE = ['perch', 'smelt', 'bass', 'pike'];
const FISH_SEA = ['sardine', 'mackerel', 'flounder', 'puffer', 'crab', 'seahorse'];
const FISH_WEATHER = ['loach', 'rainbowtrout', 'shiner', 'catfish', 'tench', 'glasschar'];
const FISH_LEGEND = ['stormeel', 'rainbowkoi', 'mistwhisker', 'frostfin', 'starray', 'sunmola'];
const BN_DISHES = ['skewer', 'glazed', 'chowder', 'trout_herb', 'stew', 'fishpie'];

// a bundle's slots: {item, n} for so many of one thing, or {any: [...], n} for n different things from a list
const TREE_PARTS = [
  {id: 'roots', name: 'The Roots',
   hello: 'The roots first. They remember the very first things that grew here: a bit from the garden, and a bit from the hedgerow. Hazel always started with those.',
   bundles: [
     {id: 'garden', name: 'Garden Patch', note: 'The first things you grew here.', slots: [{item: 'radish', n: 3}, {item: 'carrot', n: 2}], coins: 40, gift: {seed_strawberry: 2}},
     {id: 'hedgerow', name: 'Hedgerow', note: 'Picked from the bushes and the hives.', slots: [{item: 'berries', n: 5}, {item: 'honey', n: 2}], coins: 50},
   ]},
  {id: 'trunk', name: 'The Trunk',
   hello: 'Look at that sapling! Now the trunk. It wants proper food: something sweet, something from the stream, and something from the forest floor.',
   perk: 'the Everbloom\'s roots reach your garden, and water it every morning.',
   bundles: [
     {id: 'sweet', name: 'Sweet Things', note: 'From the garden, once it’s grown up a little.', slots: [{item: 'strawberry', n: 3}, {item: 'pumpkin', n: 1}], coins: 60},
     {id: 'stream', name: 'Stream and Pond', note: 'Any three different fish from the river or a pond.', slots: [{any: FISH_RIVER, n: 3}], coins: 80},
     {id: 'forest', name: 'Forest Floor', note: 'What snufflers find. The hedgehog and Pika are good at this.', slots: [{item: 'mushroom', n: 2}, {item: 'truffle', n: 1}], coins: 70},
   ]},
  {id: 'branches', name: 'The Branches',
   hello: 'The branches next. They like flowers, fish from the lake, something cooked, and good wood to grow strong on.',
   bundles: [
     {id: 'flowers', name: 'Flower Border', note: 'Grown in your garden.', slots: [{item: 'lavender', n: 3}, {item: 'sunflower', n: 2}], coins: 80},
     {id: 'lake', name: 'Lakeside', note: 'Any three different fish from the lake.', slots: [{any: FISH_LAKE, n: 3}], coins: 90},
     {id: 'kitchen', name: 'Kitchen', note: 'Any two different dishes from the cauldron.', slots: [{any: BN_DISHES, n: 2}], coins: 90},
     {id: 'woodpile', name: 'Woodpile', note: 'From clearing the woods round the ranch.', slots: [{item: 'wood', n: 6}], coins: 60},
   ]},
  {id: 'blossom', name: 'The Blossom',
   hello: 'Oh, the blossom! That wants the softest things. Dew and moonlight, honey, the sea… and every kind of weather.',
   bundles: [
     {id: 'dew', name: 'Dew and Moonlight', note: 'Grown at home. Moonbloom only grows by night.', slots: [{item: 'dewberry', n: 3}, {item: 'moonbloom', n: 2}], coins: 110},
     {id: 'sea', name: 'Seaside', note: 'Any three different fish from Gull Cove.', slots: [{any: FISH_SEA, n: 3}], coins: 120},
     {id: 'weather', name: 'All Weathers', note: 'Fish that only bite in rain, sun, cloud or fog. Any three.', slots: [{any: FISH_WEATHER, n: 3}], coins: 120},
     {id: 'honeypot', name: 'Honey Pot', note: 'Sweet as can be.', slots: [{item: 'honey', n: 4}, {item: 'honeymelon', n: 1}], coins: 100},
   ]},
  {id: 'crown', name: 'The Crown',
   hello: 'The crown is the last, and the hardest. Starlight, treasures… and one fish the valley only tells stories about.',
   bundles: [
     {id: 'starlit', name: 'Starlit', note: 'Starlilies open a little more each night.', slots: [{item: 'starlily', n: 1}, {item: 'moonbloom', n: 2}], coins: 150},
     {id: 'treasure', name: 'Treasures', note: 'Shinies from the fox and Yuuki, truffles from Pika, pine cones from the red panda.', slots: [{item: 'shiny', n: 2}, {item: 'truffle', n: 2}, {item: 'pinecone', n: 2}], coins: 150},
     {id: 'legend', name: 'Legend', note: 'Any one legendary fish. They bite only in their own weather.', slots: [{any: FISH_LEGEND, n: 1}], coins: 200},
   ]},
];
const BUNDLES = Object.fromEntries(TREE_PARTS.flatMap(p => p.bundles.map(b => [b.id, {...b, part: p}])));

giftImg('bundle');

// ------------------------------------------------------------------ in the save
function bundlesOf() {
  if (save.bundles) return save.bundles;
  const b = save.bundles = {got: {}, done: {}, said: {}};
  const had = save.bloom ? save.bloom.stage : 0;               // a game from before: the parts it already grew are done
  TREE_PARTS.slice(0, had).forEach(p => p.bundles.forEach(x => { b.done[x.id] = 'before'; }));
  return b;
}
const bundleDone = id => !!bundlesOf().done[id];
const partDone = p => p.bundles.every(x => bundleDone(x.id));
function bundleParts() { if (!save) return 0; let n = 0; while (n < TREE_PARTS.length && partDone(TREE_PARTS[n])) n++; return n; }
const partNow = () => TREE_PARTS[bundleParts()] || null;           // the part that's open now
const treeOpen = () => !!save && !G.intro && dmAwake();             // he's the one who knows what it needs
const fullCount = p => p.bundles.filter(x => bundleDone(x.id)).length;
const slotGot = (bid, item) => (bundlesOf().got[bid] || {})[item] || 0;
function slotsOf(B) {                                           // every slot, with how much is in it
  return B.slots.map(s => s.any ? {any: s.any, n: s.n, got: s.any.filter(i => slotGot(B.id, i)).length}
    : {item: s.item, n: s.n, got: Math.min(s.n, slotGot(B.id, s.item))});
}
const slotFull = s => s.got >= s.n;
const bundleFull = B => slotsOf(B).every(slotFull);
// what from the bag could go in now
function canGive(B, item) {
  if (bundleDone(B.id) || !has(item)) return false;
  return slotsOf(B).some(s => !slotFull(s) && (s.any ? s.any.includes(item) && !slotGot(B.id, item) : s.item === item));
}
function givable() {
  const p = partNow();
  if (!p || !treeOpen()) return [];
  const out = [];
  for (const B of p.bundles) for (const s of B.slots) for (const i of s.any || [s.item]) if (canGive(B, i) && !out.some(o => o.item === i)) out.push({B, item: i});
  return out;
}
// the journal's "What comes next?" under the tree (ranch.js)
function bundleNote() {
  const p = partNow(), b = bloomOf();
  if (!treeOpen()) return 'Something tiny is snoring in its roots.';
  if (bloomMerit() > b.shown) return 'It\'s ready to grow. Tonight, maybe!';
  return p ? `${p.name}: ${fullCount(p)} of ${p.bundles.length} bundles full. Tap the tree to see what it needs, and ${dmName()} will tuck it into the roots.` : '';
}

// ------------------------------------------------------------------ where things come from, for the empty slots
function whereFrom(item) {
  const I = ITEMS[item];
  if (!I) return '';
  if (I.kind === 'harvest') return 'Grow';
  if (I.kind === 'dish') return 'Cook';
  if (I.kind === 'fish') return {river: 'River', pond: 'Pond', lake: 'Lake', sea: 'Sea'}[FISH[item].water] || 'Fish';
  return {berries: 'Bushes', honey: 'Hives', mushroom: 'Hedgehog, Pika', truffle: 'Pika', wood: 'Clearing', pinecone: 'Red panda', shiny: 'Fox, Yuuki'}[item] || 'Find';
}

// ------------------------------------------------------------------ the bundle list, when she taps the tree
let bundleSaid = '';
function openBundles(keep) {
  const B_ = bundlesOf(), p = partNow(), top = keep ? $('#sheet-body').scrollTop : 0, n = bundleParts();
  let html = '';
  if (!p) html = `<div class="bhead">${fitImg('dm_joy', 56, 46)}<div><b>Every bundle is full!</b><small>“${bloomOf().shown < 5 ? 'That\'s everything. The tree will finish growing tonight, I just know it.' : 'Look at it. Hazel would be so proud of you.'}”</small></div></div>`;
  else {
    const first = !B_.said[p.id], g = givable().length;
    B_.said[p.id] = 1; persist();
    const line = bundleSaid || `“${first ? p.hello : `${fullCount(p)} of ${p.bundles.length} bundles full. ${g ? 'Oh, you\'ve got something for it!' : 'Bring me what you find, and I\'ll tuck it in.'}`}”`;
    html += `<div class="bhead">${fitImg(bundleSaid ? 'dm_joy' : 'dm_open', 56, 46)}<div><b>${p.name}</b><small>${line}</small></div></div>`;
    for (const B of p.bundles) html += bundleHtml(B);
    if (p.perk) html += `<p class="lede small">When ${p.name.toLowerCase()} is done, ${p.perk}</p>`;
  }
  const rows = TREE_PARTS.map((q, i) => {                       // the tree as each part will leave it
    const st = i < n ? 'done' : i === n ? 'now' : 'later';
    const e = 'eb_' + (i + 1), [w, h] = iconSize(e);
    return `<span class="bpart ${st}" title="${q.name}">${img(e, Math.min(34 / w, 36 / h), st === 'later' ? 'dim' : '')}</span>`;
  }).join('');
  openSheet('bundles', 'The Everbloom', 'bundle', `<div class="bparts">${rows}</div>${html}`);
  $('#sheet-body').scrollTop = top;
  $('#sheet-body').querySelectorAll('[data-give]').forEach(el => el.addEventListener('click', () => { const [bid, item] = el.dataset.give.split('|'); giveBundle(bid, item); }));
  bundleSaid = '';
}
function bundleHtml(B) {
  const done = bundleDone(B.id), S = slotsOf(B), got = S.reduce((a, s) => a + s.got, 0), need = S.reduce((a, s) => a + s.n, 0);
  const cells = S.flatMap(s => {
    const list = s.any || [s.item];
    return list.map(i => {
      const n = s.any ? (slotGot(B.id, i) ? 1 : 0) : s.got, full = s.any ? n > 0 : slotFull(s), give = !done && canGive(B, i);
      const left = s.any ? '' : `<span class="bn">${Math.min(n, s.n)}/${s.n}</span>`;
      const cls = full ? 'full' : s.any && slotFull(s) ? 'spare' : 'empty';
      return `<div class="bslot ${cls}"><div class="bi">${img(ITEMS[i].icon, Math.min(.5, 40 / iconSize(ITEMS[i].icon)[0]))}${left}</div>` +
        (give ? `<button class="btn sm" data-give="${B.id}|${i}">Give</button>` : `<small>${full ? '♥' : whereFrom(i)}</small>`) + '</div>';
    });
  }).join('');
  const any = S.find(s => s.any);
  return `<div class="bdl${done ? ' done' : ''}"><div class="bh"><b>${B.name}</b><span class="tag">${done ? 'Full!' : any ? `${got} of ${need}` : `${got}/${need}`}</span></div>` +
    `<small>${B.note}</small><div class="bslots">${cells}</div>` +
    `<small class="rw">${done ? 'Given' : 'Reward'}: ${img('coin', .4)} ${B.coins}${B.gift ? ', ' + giftList(B) : ''}</small></div>`;
}
const giftList = B => Object.entries(B.gift).map(([i, k]) => `${k} ${ITEMS[i].plural.toLowerCase()}`).join(', ');
function giveBundle(bid, item) {
  const B = BUNDLES[bid], B_ = bundlesOf(), p = B.part;
  if (!canGive(B, item) || p !== partNow()) return;
  const s = B.slots.find(s => s.any ? s.any.includes(item) : s.item === item);
  const n = s.any ? 1 : Math.min(save.bag[item], s.n - slotGot(bid, item));
  take(item, n);
  const g = B_.got[bid] = B_.got[bid] || {};
  g[item] = (g[item] || 0) + n;
  G.dmJoy = G.t + 1.2;
  bundleSaid = `${dmName()} tucks ${n > 1 ? `the ${ITEMS[item].plural.toLowerCase()}` : `the ${ITEMS[item].name.toLowerCase()}`} into the roots. ♥`;
  if (bundleFull(B)) {
    B_.done[bid] = dayKey();
    coins(B.coins);
    for (const [i, k] of Object.entries(B.gift || {})) gain(i, k);
    bundleSaid = `${B.name} is full! ${dmName()} digs out ${B.coins} old coins${B.gift ? ' and ' + giftList(B) : ''} for you. ♥`;
  }
  persist();
  if (partDone(p)) { bundleSaid = ''; closeSheet(); partFinished(p); return; }
  openBundles(true);
}
// a whole part: he's beside himself, and it'll grow tonight
function partFinished(p) {
  const n = TREE_PARTS.indexOf(p), next = TREE_PARTS[n + 1], tree = treeMid();
  G.busy = true;
  G.dmJoy = G.t + 3;
  G.camFocus = [tree[0], tree[1] - 20];
  for (let i = 0; i < 9; i++) hearts.push({x: tree[0] - 30 + i * 7, y: tree[1] - 10 - (i % 3) * 6, t: G.t + .2 + i * .15});
  const line = next ? `${p.name} ${p.id === 'roots' ? 'are' : 'is'} done! Can you feel that? The whole tree's humming. It'll grow tonight, I just know it.`
                    : 'That\'s everything. Every last bundle! Hazel would be so proud of you. Watch the tree in the morning.';
  setTimeoutGame(() => dmCard({face: 'joy', line, btns: [{label: 'Hooray!', on: () => {
    dmClose(); G.camFocus = null;
    setTimeoutGame(() => toast(`${p.name}: done!`, (p.perk ? p.perk.charAt(0).toUpperCase() + p.perk.slice(1) + ' ' : '') +
      (next ? `Next, ${next.name.toLowerCase()}. Tap the tree to see what it needs.` : 'Watch the tree tomorrow!'), 'bundle'), .4);
  }}]}), 1.8);
}
const treeMid = () => { const sp = Z.spots.find(s => s.id === 'green_tree'); return sp ? [sp.at[0], 470] : [489, 470]; };

// ------------------------------------------------------------------ a little bundle over him, when she has something for the tree
const _ranchItemsBN = ranchItems;
ranchItems = function (items, t) {
  _ranchItemsBN(items, t);
  if (G.zone !== 'home' || !save || !treeOpen() || dmBed() || G.dmCard || G.dmScene || !(dm.mode === 'home' || dm.mode === 'wait') || !givable().length) return;
  const c = giftImg('bundle');
  if (c) items.push([dm.y + .2, () => ctx.drawImage(c, Math.round(dm.x + 3 - c.width / 2), Math.round(dm.y - 36 + Math.sin(t * 2.4) * 1.5))]);
};
// a morning: once the trunk's done, the tree's roots water the garden
let bnWater = 0;
const _ranchTickBN = ranchTick;
ranchTick = function (dt) {
  _ranchTickBN(dt);
  if (save && !G.intro && G.t > bnWater) bundleMorning();
};
function bundleMorning() {
  bnWater = G.t + 2;
  const B_ = bundlesOf(), today = dayKey();
  if (bundleParts() < 2 || B_.watered === today || new Date(clockNow()).getHours() < 6) return;
  B_.watered = today;
  const now = clockNow();
  let n = 0;
  save.beds.forEach((b, i) => { if (b && !b.wet && !b.ripe && isOpen(i)) { tickBed(b, now); soak(b); n++; } });
  persist();
  if (n && G.zone === 'home') setTimeoutGame(() => toast('The Everbloom watered the garden', `${n} bed${n > 1 ? 's' : ''}. Its roots reach all the way there now.`, 'bundle'), 1);
}

// ------------------------------------------------------------------ tapping the tree: the bundle list, while there's work to do
const _bloomLookBN = bloomLook;
bloomLook = function () {
  const b = bloomOf();
  if (treeOpen() && !(b.shown === 5 && !b.letter) && (partNow() || b.shown < 5)) { witch.dir = 'up'; openBundles(); return; }
  _bloomLookBN();
};
// and on his card, a row for the tree
function treeRow() {
  const p = partNow();
  if (!p || !treeOpen()) return '';
  const g = givable().length;
  return `<div class="need tap" data-tree>${img('bundle', .5)}<div style="flex: 1">For the tree: ${p.name.toLowerCase()}` +
    `<small>${g ? 'You\'ve got something it needs!' : `${fullCount(p)} of ${p.bundles.length} bundles full. Tap to see what it needs.`}</small></div><b class="go">›</b></div>`;
}
const _dmTradeHtmlBN = dmTradeHtml;
dmTradeHtml = function () { return treeRow() + _dmTradeHtmlBN(); };
$('#dm-extra').addEventListener('click', e => { if (e.target.closest('[data-tree]')) { dmClose(); openBundles(); } });

// ------------------------------------------------------------------ the journal's Up next
const _readyIdeasBN = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasBN();
  if (!treeOpen()) return out;
  const g = givable(), p = partNow(), at = zones.home ? [zones.home.Z.spots.find(s => s.id === 'green_tree').at[0], 470] : null;
  if (g.length) {
    const names = g.slice(0, 3).map(o => lc(ITEMS[o.item].plural));
    out.unshift({key: 'bundle', icon: ITEMS[g[0].item].icon, text: `The Everbloom would love your ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]}`,
      zone: 'home', at, plain: `For ${lc(p.name)}. Tap the tree, and ${dmName()} will tuck them into its roots.`});
  } else if (p && !bundlesOf().said[p.id]) out.push({key: 'bundlemeet', icon: 'bundle', text: 'See what the Everbloom needs', zone: 'home', at,
    plain: `It's ready for ${lc(p.name)}. Tap the tree, and ${dmName()} will tell you.`});
  return out;
};
TIPS.push({key: 'bundles', text: 'Tap the tree to see what it needs', at: () => [489, 440],
  when: () => Z.id === 'home' && treeOpen() && !G.dmCard && idleFor(3), done: () => Object.keys(bundlesOf().got).length > 0 || bundleParts() > 0});

// ------------------------------------------------------------------ playtest tools (dev.js loads after this, so wait for it)
window.addEventListener('load', () => {
  if (typeof openDev !== 'function') return;
  const _openDevBN = openDev, _devDoBN = devDo;
  openDev = function () {
    _openDevBN();
    const h = [...document.querySelectorAll('#sheet-body h4')].find(e => e.textContent === 'Start over');
    if (!h) return;
    const p = partNow();
    const row = document.createElement('div');
    row.innerHTML = `<h4>Everbloom bundles</h4><div class="devrow"><button class="btn sm" data-dev="bnbag">Bag: what ${p ? lc(p.name) : 'it'} needs</button><button class="btn sm" data-dev="bnpart">Fill ${p ? lc(p.name) : 'the part'}</button><button class="btn sm" data-dev="bnreset">Empty all bundles</button></div>`;
    [...row.children].forEach(c => h.parentNode.insertBefore(c, h));
    document.querySelectorAll('#sheet-body [data-dev^="bn"]').forEach(el => el.addEventListener('click', () => devDo(el.dataset.dev, el)));
  };
  devDo = function (id, el) {
    const done = (title, text, icon) => { openDev(); toast(title, text, icon); };
    const p = partNow();
    if (id === 'bnbag') {
      if (!p) return done('All full', 'Every bundle is full.', 'bundle');
      for (const B of p.bundles) for (const s of slotsOf(B)) {
        if (s.any) s.any.filter(i => !slotGot(B.id, i)).slice(0, s.n - s.got).forEach(i => { if (!has(i)) gain(i, 1); });
        else if (!slotFull(s) && !has(s.item, s.n - s.got)) gain(s.item, s.n - s.got - (save.bag[s.item] || 0));
      }
      return done('Bag filled', `Everything for ${lc(p.name)} is in your bag.`, 'bundle');
    }
    if (id === 'bnpart') {
      if (!p) return done('All full', 'Every bundle is full.', 'bundle');
      p.bundles.forEach(B => { bundlesOf().done[B.id] = dayKey(); });
      persist(); return done(`${p.name}: done`, 'The tree grows next morning (or use Next morning).', 'bundle');
    }
    if (id === 'bnreset') { save.bundles = {got: {}, done: {}, said: {}}; persist(); return done('Bundles emptied', 'Every bundle is empty again (the tree stays as tall as it is).', 'bundle'); }
    return _devDoBN(id, el);
  };
});
