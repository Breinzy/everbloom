// Everbloom: things to pick up out in the wild. Fruit hangs on a few of the
// trees, and flowers, shells, feathers and mushrooms turn up in the grass, in
// new places every day. Whatever she finds (these, a berry bush, the hives,
// the pups' finds) comes up on a little card, to take or to leave be.

// ------------------------------------------------------------------ what there is to find
Object.assign(ITEMS, {
  apple: {name: 'Apple', plural: 'Apples', kind: 'found', icon: 'apple', wild: 1, note: 'Crisp and red. Apple trees grow at home, in town and in the meadow.'},
  pear: {name: 'Pear', plural: 'Pears', kind: 'found', icon: 'pear', wild: 1, note: 'Soft and sweet. There are pear trees in town and in the meadow.'},
  plum: {name: 'Plum', plural: 'Plums', kind: 'found', icon: 'plum', wild: 1, note: 'Dusky purple plums, from Whisperwood and Lakeside.'},
  peach: {name: 'Peach', plural: 'Peaches', kind: 'found', icon: 'peach', wild: 1, note: 'Fuzzy and warm from the sun. Peach trees grow in town and by the lake.'},
  daisy: {name: 'Daisy', plural: 'Daisies', kind: 'found', icon: 'daisy', wild: 1, note: 'A little white daisy. They pop up in the grass all over.'},
  poppy: {name: 'Poppy', plural: 'Poppies', kind: 'found', icon: 'poppy', wild: 1, note: 'A bright red poppy, from the fields at home and in the meadow.'},
  bluebell: {name: 'Bluebell', plural: 'Bluebells', kind: 'found', icon: 'bluebell', wild: 1, note: 'Nodding blue bells from shady Whisperwood and the lakeside.'},
  snowdrop: {name: 'Snowdrop', plural: 'Snowdrops', kind: 'found', icon: 'snowdrop', wild: 1, note: 'A brave little flower from up on Mistpine Ridge.'},
  clover: {name: 'Four-leaf clover', plural: 'Four-leaf clovers', kind: 'found', icon: 'clover', wild: 1, note: 'Lucky! They hide in the grass, and they\'re rare.'},
  mint: {name: 'Wild mint', plural: 'Wild mint', kind: 'found', icon: 'mint', wild: 1, note: 'It smells wonderful. It likes the damp by the lake and in the woods.'},
  seashell: {name: 'Seashell', plural: 'Seashells', kind: 'found', icon: 'seashell', wild: 1, note: 'Washed up on the sand at the cove.'},
  seaglass: {name: 'Sea glass', plural: 'Sea glass', kind: 'found', icon: 'seaglass', wild: 1, note: 'Frosty green and worn smooth by the waves. A cove treasure.'},
  acorn: {name: 'Acorn', plural: 'Acorns', kind: 'found', icon: 'acorn', wild: 1, note: 'The squirrels missed a few. In the meadow and the woods.'},
  feather: {name: 'Feather', plural: 'Feathers', kind: 'found', icon: 'feather', wild: 1, note: 'Some bird left it behind. You never know where one will turn up.'},
  porcini: {name: 'Porcini', plural: 'Porcini', kind: 'found', icon: 'porcini', wild: 1, note: 'A fat brown mushroom, from the woods and the ridge. A cook\'s treasure.'},
  coconut: {name: 'Coconut', plural: 'Coconuts', kind: 'found', icon: 'coconut', wild: 1, note: 'From the palms on Coconut Island. Mind your head.'},
  mango: {name: 'Mango', plural: 'Mangoes', kind: 'found', icon: 'mango', wild: 1, note: 'Warm from the sun, and very drippy. They grow on Coconut Island.'},
  banana: {name: 'Banana', plural: 'Bananas', kind: 'found', icon: 'banana', wild: 1, note: 'Picked on Coconut Island, before the monkeys got to them.'},
  hibiscus: {name: 'Hibiscus', plural: 'Hibiscus', kind: 'found', icon: 'hibiscus', wild: 1, note: 'A big pink flower from Coconut Island. It goes behind your ear.'},
});
ITEMS.pinecone.note = 'Fallen from the pines at Lakeside and on the ridge. The red panda\'s favourite toy.';
Object.assign(SELL, {apple: 10, pear: 12, plum: 12, peach: 14, daisy: 6, poppy: 8, bluebell: 9, snowdrop: 12, clover: 40,
                     mint: 7, seashell: 10, seaglass: 35, acorn: 4, feather: 25, porcini: 14, coconut: 22, mango: 26, banana: 18, hibiscus: 16});
// what the folk make of them
Object.entries({
  rosie: [['apple', 'mango'], ['pear', 'plum', 'peach', 'banana']], bram: [['seaglass', 'coconut'], ['seashell', 'feather']],
  june: [['poppy', 'bluebell', 'snowdrop', 'hibiscus'], ['daisy', 'clover']], theo: [['feather', 'clover', 'banana'], ['acorn', 'seashell', 'apple', 'coconut']],
  mari: [[], ['mint', 'porcini', 'daisy', 'hibiscus']], felix: [[], ['pear', 'plum', 'porcini', 'pinecone', 'coconut', 'mango']],
}).forEach(([k, [loves, likes]]) => { FOLK[k].loves.push(...loves); FOLK[k].likes.push(...likes); });

// the first look at each
const FIND_LINE = {
  apple: 'Ripe red apples, low enough to reach.', pear: 'Soft golden pears, just right for picking.',
  plum: 'Dusky plums, warm from the sun.', peach: 'Fuzzy peaches, blushing pink. They smell like summer.',
  daisy: 'A little clump of daisies, nodding in the grass.', poppy: 'A bright red poppy, all on its own.',
  bluebell: 'Bluebells, nodding in the shade.', snowdrop: 'A snowdrop, braving the cold.',
  clover: 'Wait... four leaves! A lucky clover.', mint: 'Wild mint. It smells wonderful when you brush past.',
  seashell: 'A pretty shell, half buried in the sand.', seaglass: 'A piece of sea glass, frosty green and smooth as a pebble.',
  acorn: 'Acorns in the grass. The squirrels missed these.', feather: 'A soft feather, dropped by some passing bird.',
  porcini: 'A fat porcini, hiding by the roots.', pinecone: 'A perfect pine cone, fresh from the branches.',
  coconut: 'Two big coconuts, hanging right over your head. Best get them down before they come down.', mango: 'Mangoes! Soft and warm, and there’s no tidy way to eat one.',
  banana: 'A bunch of little bananas, just the right yellow.', hibiscus: 'A pink flower as big as your hand.',
};
const LEAVE_LINE = ['Leaving it be.', 'Maybe later.', 'It looks happy where it is.'];

// the trees that fruit, by their place in each map, and where the fruit hangs on them
const FRUIT_TREES = {
  home: [['tree815', 196, 'apple', [[19, 25], [9, 11], [31, 14], [37, 28]]], ['tree807', 231, 'apple', [[9, 19], [42, 31], [31, 15], [20, 33], [18, 12]]]],
  meadow: [['tree9', 222, 'apple', [[17, 13], [6, 20], [8, 8]]], ['tree12', 346, 'pear', [[12, 8], [20, 18], [4, 17]]]],
  town: [['tree1205', 505, 'apple', [[22, 28], [44, 33], [35, 15], [6, 19], [18, 14]]], ['tree1209', 397, 'pear', [[10, 21], [44, 33], [32, 14], [21, 35], [30, 28]]],
         ['tree1212', 537, 'peach', [[30, 18], [12, 32], [40, 30], [14, 12], [4, 21]]]],
  whisperwood: [['tree315', 203, 'plum', [[28, 19], [45, 34], [6, 28], [13, 13], [21, 34]]], ['tree332', 140, 'plum', [[37, 19], [6, 30], [27, 36], [16, 14], [48, 31]]]],
  island: [['ci_palm0', 90, 'coconut', [[22, 13], [28, 15], [18, 17]]], ['ci_palm2', 308, 'coconut', [[21, 13], [27, 15], [17, 17]]], ['ci_palm1', 160, 'coconut', [[22, 13], [28, 15], [18, 17]]],
           ['ci_big2', 342, 'mango', [[8, 22], [20, 28], [32, 20], [26, 10]]], ['ci_nana0', 152, 'banana', [[0, 0], [0, 0], [0, 0]]], ['ci_nana1', 280, 'banana', [[0, 0], [0, 0], [0, 0]]], ['ci_nana0', 42, 'banana', [[0, 0], [0, 0], [0, 0]]]],
  lake: [['tree12', 188, 'plum', [[24, 32], [5, 17], [43, 22], [29, 13], [16, 23]]], ['tree13', 315, 'peach', [[26, 30], [8, 15], [35, 18], [13, 34], [23, 13]]]],
};
// what turns up on the ground where, how many a day, and how many in a find
const GROUND = {
  home: {n: [3, 5], pool: [['daisy', 5, 2], ['poppy', 4, 1], ['clover', 1, 1], ['feather', 1, 1]]},
  meadow: {n: [4, 6], pool: [['daisy', 5, 2], ['poppy', 5, 1], ['acorn', 3, 2], ['clover', 1, 1], ['feather', 1, 1]]},
  wanderfield: {n: [4, 6], pool: [['daisy', 5, 2], ['poppy', 4, 1], ['bluebell', 2, 1], ['acorn', 3, 2], ['clover', 1, 1], ['feather', 2, 1]]},
  longacre: {n: [2, 4], pool: [['daisy', 5, 2], ['poppy', 4, 1], ['clover', 1, 1], ['feather', 1, 1]]},
  town: {n: [2, 3], pool: [['daisy', 5, 2], ['feather', 2, 1], ['clover', 1, 1]]},
  whisperwood: {n: [4, 6], pool: [['bluebell', 5, 2], ['porcini', 3, 1], ['acorn', 3, 2], ['mint', 3, 2], ['feather', 1, 1]]},
  lake: {n: [3, 5], pool: [['mint', 4, 2], ['bluebell', 3, 2], ['daisy', 3, 2], ['pinecone', 2, 1], ['feather', 1, 1]]},
  ridge: {n: [3, 5], pool: [['snowdrop', 4, 1], ['pinecone', 4, 1], ['porcini', 2, 1], ['mint', 2, 2]]},
  cove: {n: [3, 5], sand: true, pool: [['seashell', 6, 1], ['seaglass', 2, 1], ['feather', 1, 1]]},
  island: {n: [4, 6], pool: [['hibiscus', 5, 1], ['seashell', 4, 1], ['coconut', 3, 1], ['feather', 1, 1]]},
};

// the art, a little sheet of its own
const FG = {img: null, rects: null, cache: {}, pops: []};
artSheet('forage', ['wild/forage.png', 'wild/forage.json'], (i, j) => { FG.img = i; FG.rects = j; });
function forageSprite(name, x, y, alpha = 1) {
  const r = FG.rects && FG.rects[name];
  if (!r) return;
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(FG.img, r[0], r[1], r[2], r[3], q(x), q(y), r[2], r[3]);
  ctx.globalAlpha = 1;
}

// what's been taken today
function forageSave() {
  const f = save.forage || (save.forage = {day: '', got: [], ever: {}});
  if (f.day !== dayKey()) { f.day = dayKey(); f.got = []; }
  return f;
}
const foraged = key => forageSave().got.includes(key);

// ------------------------------------------------------------------ fruit on the trees
function fruitTrees() {
  const list = FRUIT_TREES[Z.id];
  if (!list || !save) return [];
  if (FG.treesOf !== props) {                       // the props change when a gate opens or a habitat goes in
    FG.treesOf = props;
    FG.trees = list.map(([sprite, x, fruit, at], i) => {
      const p = props.find(p => (p.fruited || p.sprite) === sprite && p.x === x);
      return p && {p, fruit, at, key: `${Z.id}:t${i}`, w: Z.sprites[sprite][2]};
    }).filter(Boolean);
  }
  return FG.trees;
}
// the fruit moves with the leaves (the same sway the tree's own top rows get)
function swayAt(p, fy, t) {
  if (!p.wind) return 0;
  const [bend, amp, period] = p.wind;
  if (fy >= bend) return 0;
  const gust = .6 + .4 * Math.sin(t * .55 - p.x * .018 + p.y * .006);
  const a = amp * G.wind * gust * Math.sin(t * 6.2832 / period + p.x * .071 + p.y * .043);
  const band = bend > 24 ? 3 : bend > 10 ? 2 : 1, r = Math.floor(fy / band) * band, n = Math.min(band, bend - r), k = 1 - (r + n / 2) / bend;
  return q(a * k * k);
}
function drawFruit(tr, t) {
  for (const [ax, ay] of tr.at) forageSprite(tr.fruit + '_f', tr.p.x + ax + swayAt(tr.p, ay + 2, t), tr.p.y + ay, tr.p.alpha);
}
let fruitMore = () => 0;                                                       // the monkey goes up after the awkward one (islanders.js)
function fruitTap(x, y) {
  for (const tr of fruitTrees()) {
    const p = tr.p;
    if (x < p.x + 3 || x > p.x + tr.w - 3 || y < p.y + 2 || y > p.base - 8) continue;
    if (foraged(tr.key)) return false;                                         // picked clean till tomorrow: only a tree now, to shake (wildlife.js)
    const stand = nearestFree(p.x + tr.w / 2, p.base + 6);
    if (!stand) return false;
    return walkTo(stand[0], stand[1], () => {
      witch.dir = 'up';
      setTimeoutGame(() => {
        if (foraged(tr.key)) { bubble('Picked clean. There\'ll be more tomorrow.', witch.x, witch.y - 60, 2.6); return; }
        const n = Math.min(3, tr.at.length) + fruitMore();
        openLoot({item: tr.fruit, n, at: [p.x + tr.w / 2, p.y + 24], text: FIND_LINE[tr.fruit], fruit: true,
          take() { forageSave().got.push(tr.key); persist(); }});
      }, .25);
    }) || false;
  }
  return false;
}

// ------------------------------------------------------------------ finds in the grass
// The same all day and different every day, like the pups' finds: a handful
// of spots on open grass (or sand at the cove) she can walk right up to.
function reachable() {
  if (FG.reachOf === solid && FG.reachZone === G.zone) return FG.reach;
  FG.reachOf = solid; FG.reachZone = G.zone; FG.reach = reachMap(zones[G.zone]) || new Uint8Array(GW * GH).fill(1);
  return FG.reach;
}
function groundPixels() {
  const under = typeof groundPlain === 'function' ? groundPlain() : ground;     // (snow or no snow, things grow where the grass is: snow.js)
  if (FG.groundOf === under) return FG.pixels;
  FG.groundOf = under; FG.pixels = null;
  try {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', {willReadFrequently: true});
    g.drawImage(under, 0, 0);
    const d = g.getImageData(0, 0, W, H).data;
    if (d.some(v => v)) FG.pixels = plainly(d);                   // (a phone that hands it back empty hasn't really let us look)
  } catch (e) { /* no peeking: then anywhere open will do */ }
  return FG.pixels;
}
const grassy = (r, g, b) => Math.abs(r - 150) <= 6 && Math.abs(g - 197) <= 6 && b >= 92 && b <= 122;
const sandy = (r, g, b) => r >= 220 && g >= 195 && b >= 145 && b <= 210 && r - b >= 40;
function openGround(x, y, sand) {
  const px = groundPixels();
  if (!px) return true;
  let ok = 0, n = 0;
  for (let dy = -12; dy <= 2; dy += 2) for (let dx = -6; dx <= 6; dx += 2) {
    const i = ((Math.round(y) + dy) * W + Math.round(x) + dx) * 4;
    n++;
    if (i >= 0 && i < px.length && (sand ? sandy : grassy)(px[i], px[i + 1], px[i + 2])) ok++;
  }
  return ok >= n - 2;
}
function groundFinds() {
  const conf = GROUND[Z.id];
  if (!conf || !save) return [];
  const id = Z.id, day = dayKey(), ck = id + ':' + day;
  if (FG.cache[ck]) return FG.cache[ck];
  const reach = reachable(), out = [], keep = [];
  if (id === 'home') {
    for (const p of DIG_SPOTS) keep.push(p);
    for (const k in GIFT_AT) keep.push(GIFT_AT[k]);
    if (Z.farm) for (const b of Z.farm.beds) keep.push(b.stand);
    if (Z.cauldron) keep.push(Z.cauldron.stand);
  }
  for (const k of ['bury', 'hide']) { const s = pupSpot(k, id); if (s) keep.push(s); }
  for (const tr of fruitTrees()) keep.push([tr.p.x + tr.w / 2, tr.p.base + 6]);
  const boxes = id === 'home' ? Object.values(Z.patches || {}).map(p => p.box) : [];
  const want = conf.n[0] + hashStr(`fn:${ck}`) % (conf.n[1] - conf.n[0] + 1);
  const total = conf.pool.reduce((a, e) => a + e[1], 0), sure = conf.sure || [];          // (sure: what there always is, before anything else: materials.js)
  for (let k = 0; k < 1500 && out.length < want + sure.length; k++) {
    const h = hashStr(`fp:${ck}:${k}`), gx = 3 + h % (GW - 6), gy = 5 + (h >>> 12) % (GH - 8);
    let ok = true;
    for (let dy = -2; dy <= 1 && ok; dy++) for (let dx = -3; dx <= 3; dx++) if (solid[(gy + dy) * GW + gx + dx]) { ok = false; break; }
    if (!ok || !reach[gy * GW + gx]) continue;
    const x = Math.round((gx + .5) * C), y = Math.round((gy + .5) * C);
    if ((Z.exits || []).some(e => x > e.box[0] - 30 && x < e.box[2] + 30 && y > e.box[1] - 30 && y < e.box[3] + 30)) continue;
    if (Z.spots.some(s => Math.hypot(s.at[0] - x, s.at[1] - y) < 26 || Math.hypot(s.stand[0] - x, s.stand[1] - y) < 16)) continue;
    if (keep.some(p => p && Math.hypot(p[0] - x, p[1] - y) < 28)) continue;
    if (out.some(f => Math.hypot(f.x - x, f.y - y) < 60)) continue;
    if (boxes.some(b => x > b[0] - 8 && x < b[2] + 8 && y > b[1] - 8 && y < b[3] + 8)) continue;
    if (props.some(p => {                              // out in the open, not tucked behind something
      const r = Z.sprites[p.sprite], w = r ? r[2] : 0;
      return x > p.x - 8 && x < p.x + w + 8 && y < p.base + 8 && y > p.y - 4;
    })) continue;
    if (!openGround(x, y, conf.sand)) continue;
    const first = sure[out.length];
    if (first) { out.push({item: first[0], n: first[1], x, y, key: `${id}:w${gx},${gy}`, ph: (h >>> 7) % 97 / 97 * 5}); continue; }
    let r = hashStr(`fi:${ck}:${k}`) % total, pick = conf.pool[0];
    for (const e of conf.pool) { if (r < e[1]) { pick = e; break; } r -= e[1]; }
    out.push({item: pick[0], n: pick[2], x, y, key: `${id}:g${gx},${gy}`, ph: (h >>> 7) % 97 / 97 * 5});
  }
  return (FG.cache[ck] = out);
}
function drawFind(f, t) {
  const r = FG.rects && FG.rects[f.item];
  if (!r) return;
  ctx.fillStyle = GROUND[Z.id] && GROUND[Z.id].sand ? 'rgba(120,90,40,.22)' : 'rgba(30,60,20,.26)';   // sitting on the ground
  ctx.fillRect(f.x - 4, f.y + 1, 9, 1); ctx.fillRect(f.x - 2, f.y + 2, 5, 1);
  forageSprite(f.item, f.x - Math.floor(r[2] / 2), f.y - r[3] + 1);
  const k = (t + f.ph) % 5;                         // now and then, a little glint
  if (k < .3) {
    const gx = f.x + Math.floor(r[2] / 2) - 1, gy = f.y - r[3] - 1, c = k < .15 ? '#fffbe8' : '#fff2c0';
    dot(gx, gy, c); if (k > .07 && k < .23) { dot(gx - 1, gy, c); dot(gx + 1, gy, c); dot(gx, gy - 1, c); dot(gx, gy + 1, c); }
  }
}
function findTap(x, y) {
  for (const f of groundFinds()) {
    if (foraged(f.key)) continue;
    const r = FG.rects && FG.rects[f.item], h = r ? r[3] : 6;
    if (Math.abs(x - f.x) > 10 || y < f.y - h - 6 || y > f.y + 6) continue;
    const side = witch.x < f.x ? -1 : 1, stand = nearestFree(f.x + side * 9, f.y + 1);
    if (!stand) return false;
    return walkTo(stand[0], stand[1], () => {
      faceToward(witch, f.x - witch.x, f.y - witch.y);
      setTimeoutGame(() => {
        if (foraged(f.key)) return;
        openLoot({item: f.item, n: f.n, at: [f.x, f.y - 3], text: FIND_LINE[f.item],
          take() { forageSave().got.push(f.key); persist(); }});
      }, .2);
    }) || false;
  }
  return false;
}

// ------------------------------------------------------------------ in the world
const _packItemsF = packItems;
packItems = function (items, t) {
  _packItemsF(items, t);
  if (!save || G.intro || !FG.img) return;
  for (const tr of fruitTrees()) {
    const p = tr.p;
    if (foraged(tr.key) || p.x > cam.x + VW + 2 || p.x + tr.w < cam.x - 2 || p.base < cam.y - 2 || p.y > cam.y + VH + 2) continue;
    items.push([p.base + .01, () => drawFruit(tr, t)]);
  }
  for (const f of groundFinds()) if (!foraged(f.key) && inView(f.x, f.y, 12)) items.push([f.y, () => drawFind(f, t)]);
  if (FG.pops.length) items.push([1e9, () => drawPops(t)]);
};
// taken: a little burst of sparkles where it was
function drawPops(t) {
  FG.pops = FG.pops.filter(p => G.t - p.t < .6);
  for (const p of FG.pops) {
    const k = (G.t - p.t) / .6;
    ctx.globalAlpha = 1 - k;
    for (let d = 0; d < 6; d++) {
      const a = d / 6 * Math.PI * 2, r = 2 + k * 8;
      dot(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .6 - k * 4, d % 2 ? '#fffbe8' : '#ffe08a');
    }
    ctx.globalAlpha = 1;
  }
}
const _wildTapF = wildTap;
wildTap = function (x, y) {
  if (_wildTapF(x, y)) return true;
  if (!save || G.intro) return false;
  return findTap(x, y) || fruitTap(x, y);
};

// ------------------------------------------------------------------ the card: take it, or leave it be
// o: {item, n} or {coins}; at: where it is in the world; text; take(), leave() as well as the bag;
// pup: a pup brought it (no leaving that on the ground); had: it's in the bag already, and the
// card's only for looking at it (first: she'd never seen one before it went in)
let LOOT = null, LOOT_NEXT = [];
function openLoot(o) {
  if (LOOT) { LOOT_NEXT.push(o); return; }        // one at a time: the next waits its turn
  LOOT = o;
  const fs = forageSave(), first = o.had ? o.first : o.item && ITEMS[o.item].wild && !fs.ever[o.item];
  const icon = o.coins ? 'coin' : ITEMS[o.item].icon, n = o.coins || o.n;
  const [iw] = iconSize(icon);
  $('#loot-icon').innerHTML = img(icon, Math.min(1.25, 60 / iw)) + (n > 1 && !o.coins ? `<span class="n">×${n}</span>` : '');
  const where = G.area || Z.name || '';
  $('#loot-kicker').textContent = o.pup ? `${o.pup}’s find` : `Found${where ? ' · ' + where : ''}`;
  $('#loot-title').innerHTML = (o.coins ? `${o.coins} coins` : n > 1 ? ITEMS[o.item].plural : ITEMS[o.item].name) + (first ? ' <span class="tag new">New!</span>' : '');
  $('#loot-text').textContent = o.text || ITEMS[o.item].note;
  const worth = o.coins ? 0 : (SELL[o.item] || 0) * n;
  $('#loot-worth').innerHTML = worth ? `${img('coin', .5)} ${worth}` : '';
  $('#loot-leave').classList.toggle('gone', !!(o.pup || o.had));
  $('#loot-take').textContent = o.pup ? (o.pup === 'Pika' ? 'Good girl, Pika!' : 'Good girl, Yuuki!') : 'Take it';
  show('#loot', true);
  show('#toast', false);
  pup.happy = 1.2;
}
function closeLoot(take) {
  const o = LOOT;
  if (!o) return;
  LOOT = null;
  show('#loot', false);
  if (take || o.pup || o.had) {
    if (o.had) for (let k = 0; k < Math.min(3, o.n || 1); k++) flyToBag(o.coins ? 'coin' : ITEMS[o.item].icon, o.at[0] + k * 3, o.at[1] - k * 2, k * .12);
    together(() => {
      if (o.had) { /* hers already */ }
      else if (o.item) { gain(o.item, o.n, o.at[0], o.at[1]); if (ITEMS[o.item].wild) forageSave().ever[o.item] = 1; }
      else if (o.coins) coins(o.coins, o.at[0], o.at[1]);
      if (o.take) o.take();
    });
    if (!o.pup) {
      FG.pops.push({x: o.at[0], y: o.at[1], t: G.t});
      hearts.push({x: witch.x, y: witch.y - 58, t: G.t});
    }
  } else {
    if (o.leave) o.leave();
    bubble(o.fruit ? 'Leaving them for the birds.' : LEAVE_LINE[Math.floor(rand() * LEAVE_LINE.length)], witch.x, witch.y - 60, 2.2);
  }
  if (LOOT_NEXT.length) setTimeoutGame(() => { if (!LOOT && LOOT_NEXT.length) openLoot(LOOT_NEXT.shift()); }, .6);
}
$('#loot-take').addEventListener('click', () => closeLoot(true));
$('#loot-leave').addEventListener('click', () => closeLoot(false));
const lootOpen = () => !!LOOT;

// the berry bushes, the hives, the picnic basket: the same card
const _lookAtF = lookAt;
lookAt = function (s) {
  if (!s.give || s.go || spotDone(s) || (s.id === 'green_tree' && Z.everbloom)) { _lookAtF(s); return; }
  if (s.face === 'up') witch.dir = 'up';
  else if (s.face === 'left' || s.face === 'right') { witch.dir = 'side'; witch.flip = s.face === 'right'; }
  const [item, n] = s.give, at = s.prop ? s.at : [s.at[0], s.at[1] - 4];
  openLoot({item, n, at, text: s.text, take() {
    markSpot(s);
    if (s.prop) for (const p of props) if (p.sprite === s.prop) p.bare = true;
  }});
};

// and what the pups turn up (a bone they keep for themselves)
const _giveFindF = giveFind;
giveFind = function (f, x, y, who, after = 0) {
  did('pup', G.zone, 1, after);
  if (f.bone || !save) { setTimeoutGame(() => _giveFindF(f, x, y, who), after); return; }
  const name = who && who.key === 'blonde' ? 'Pika' : 'Yuuki', fresh = f.item === 'truffle' && !pupsOf().truffle, first = !!f.item && !!ITEMS[f.item].wild && !forageSave().ever[f.item];
  if (fresh) pupsOf().truffle = 1;
  if (f.coins) coins(f.coins, undefined, undefined, after); else gain(f.item, f.n);
  if (f.item && ITEMS[f.item].wild) forageSave().ever[f.item] = 1;
  const at = {item: f.item, n: f.n, coins: f.coins, at: [x, y - 6], text: f.line, pup: name, had: true, first, take() {
    if (fresh) setTimeoutGame(() => toast('New: truffle', ITEMS.truffle.note, 'truffle'), 1.2);
    hearts.push({x: who.x, y: who.y - 26, t: G.t});
    who.happy = 1.4;
    bubble(name === 'Pika' ? 'Pika accepts your praise with great dignity.' : 'Yuuki wiggles all over. Best digger ever.', witch.x, witch.y - 60, 2.6);
  }};
  setTimeoutGame(() => openLoot(at), after);
};
