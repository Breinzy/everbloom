'use strict';
// The sanctuary grows. Everbloom Ranch sits in a clearing with eight patches
// of woods round it. Every friend at the ranch has a trust of 0 to 5 hearts,
// earned with a pet and a meal each day, and never lost. Her friends' hearts,
// added up, open the next clearing: she taps a patch, picks what it becomes,
// pays the neighbours, and by morning it's that habitat, with 20 wood to keep.
//
// Each habitat calls the friends who love it, one new friend a day at most:
// tracks in it first, then a shy newcomer the next morning. She says hello,
// very gently, and it's won over: nothing to bring.
//
// The game never says which habitat brings whom. It nudges:
//   - a visitor peeks out at the woods' edge most days: someone who'd come if
//     only there were a home it liked (too warm here, nowhere to run). Tap it
//     and it says so in its own way, and the journal remembers;
//   - the picker shows, on a habitat's card, the visitors she's seen who'd
//     love it, and who already lives in one;
//   - the neighbours mention odd things they've seen near the ranch;
//   - when every friend already adores her and the next clearing is still
//     out of reach, the sanctuary sign says new faces would help.
// Loaded after wild.js; shares the page's globals.

const HAB = {
  glade: {name: 'Woodland glade', line: 'Old trees, ferns and toadstools round a hollow log. Shady and snug.'},
  pond: {name: 'Lily pond', line: 'Lily pads, reeds to hide in, a little jetty and a warm spring.'},
  pups: {name: 'Pup yard', line: 'A fenced yard with kennels, a jump, a tunnel and toys. Room to run!'},
  paddock: {name: 'Paddock', line: 'A rail fence round sweet grass, hay, a shelter and a trough.'},
  frost: {name: 'Frost pool', line: 'Snow that never melts, an icy pool and an igloo. A snow charm from Hazel\'s book keeps it cold.'},
  sunny: {name: 'Sunny grove', line: 'Warm sand, palms and a hammock. A sun charm from Hazel\'s book keeps it summer all year.'},
  grotto: {name: 'Grotto', line: 'A mossy rock garden with a cool, dark hollow and a dripping pool. For friends from the mine.'},
};
const HAB_KINDS = Object.keys(HAB);
const ROOM = {glade: 3, pond: 2, pups: 4, paddock: 3, frost: 2, sunny: 1, grotto: 0};     // homes in one habitat, for newcomers
// the friends from the mine (minefriends.js), and the habitat each would love: each has its
// own place in that habitat's art, apart from the newcomers'. Till it has one, it waits in the cabin.
const MINE_HAB = {batpup: 'grotto', mole: 'grotto', axolotl: 'pond', tortoise: 'sunny', snowleopard: 'frost'};
const mineFriends = () => Object.keys(MINE_HAB).filter(k => save.rescued.includes(k));
const LADDER = [[4, 100], [10, 250], [18, 500], [26, 750], [35, 1000], [45, 1500], [55, 2000], [65, 2500]];   // hearts, coins
const TRUST = [2, 5, 9, 14, 20];                                              // care for each heart
const WOOD = 20;

// the friends who live at the ranch from a rescue, and what they love to eat
const CARE = {
  fox: {fav: ['berries', 'tart', 'honey'], pet: 'The fox kit rolls over for a tummy rub.'},
  bunny: {fav: ['carrot', 'radish', 'crunch'], pet: "The bunny's nose wiggles. It flops over, happy."},
  hedgehog: {fav: ['pumpkin', 'strawberry', 'pie'], pet: 'A gentle scratch on its nose. It sneezes, delighted.'},
  redpanda: {fav: ['honeymelon', 'dewberry', 'parfait'], pet: 'The red panda holds your finger with both paws.'},
};
// the friends a habitat calls. want: what wins a shy newcomer over; fav: what it loves after
const NC = {
  cottontail: {name: 'Cottontail', kind: 'glade', track: 'paw', want: ['lavender', 2], fav: ['lavender', 'carrot'],
    glimpse: 'A little brown cottontail! It sat up very tall in the bracken, twitched its nose at you, and was gone in a flash of white tail.',
    again: 'The cottontail again, nose twitching in the bracken. Flash of white tail, gone.',
    note: 'Sat up tall in the bracken. It wants somewhere shady and snug, with ferns to hide in.',
    tracks: 'Little paw prints by the hollow log, and someone has nibbled the clover…',
    shy: 'A cottontail, peeking out of the ferns! It sniffs your bag. Something that smells like a nap in the sun, maybe? Two sprigs?',
    welcome: 'It nibbled the lavender, sighed, and flopped over in the ferns. It\'s staying!',
    pet: 'Its fur is soft as dandelion fluff.'},
  hoglet: {name: 'Hoglet', kind: 'glade', track: 'claw', want: ['strawberry', 1], fav: ['strawberry', 'berries'],
    glimpse: 'A tiny hoglet, white as a snowflake, snuffled out of the trees, bumped into your boot, and hurried back under the ferns.',
    again: 'The little white hoglet again, snuffling round the roots. It squeaks and hurries away.',
    note: 'White as a snowflake. Snuffles under ferns and toadstools.',
    tracks: 'Teeny prints round the toadstools, and a little nest of leaves by the log…',
    shy: 'A hoglet, curled up by the toadstools! One eye peeks out at your bag. Something sweet and red?',
    welcome: 'It ate the strawberry, got juice all over its nose, and uncurled. It\'s staying!',
    pet: 'Its spines go soft when it\'s happy.'},
  duckling: {name: 'Duckling', kind: 'pond', track: 'webbed', want: ['berries', 2], fav: ['berries', 'radish'],
    glimpse: 'A duckling! It peeped at you from the long grass, then pattered off to look for a quiet pond of its own.',
    again: 'The duckling again, peeping from the grass. It shakes its tail and pitter-patters away.',
    note: 'Peeped at you, then went looking for a pond of its own.',
    tracks: 'Little webbed prints in the mud by the reeds. Someone has been paddling here in the night…',
    shy: 'A duckling, bobbing by the reeds! It peeps at your bag. Maybe a couple of berries?',
    welcome: 'It gobbled the berries, peeped very loudly, and paddled a happy circle. It\'s staying!',
    pet: 'It nibbles your finger and peeps.'},
  capybara: {name: 'Capybara', kind: 'pond', track: 'paw', want: ['pumpkin', 1], fav: ['pumpkin', 'honeymelon'],
    glimpse: 'A capybara wandered out of the trees, sniffed the air, sighed, and wandered back. It smelled of warm puddles.',
    again: 'The capybara peeks out again. It looks at the grass, then at the sky, and sighs a very long sigh.',
    note: 'Smelled of warm puddles. Loves a long soak.',
    tracks: 'Big round prints by the warm spring, and the water is still rippling…',
    shy: 'A capybara, up to its chin in the warm spring! It\'s shy, but it keeps sniffing your bag. A pumpkin, maybe?',
    welcome: 'It munched the pumpkin very slowly, closed its eyes and sank a little deeper. It\'s staying!',
    pet: 'It closes its eyes. It might be asleep.'},
  corgi: {name: 'Corgi pup', kind: 'pups', track: 'paw', want: ['carrot', 2], fav: ['carrot', 'skewer'],
    glimpse: 'A corgi pup! It dropped a stick at your feet, looked all round for somewhere to run, and bounded back into the trees.',
    again: 'The corgi pup again, with its stick. It wiggles all over, then darts off.',
    note: 'Dropped a stick at your feet. Looking for somewhere to run.',
    tracks: 'Little paw prints, round and round the kennels. Someone has been playing here in the night…',
    shy: 'A corgi pup, peeking round a kennel! It\'s shy, but it can\'t stop sniffing your bag. A carrot or two?',
    welcome: 'It crunched the carrots, wiggled its whole bottom and flopped down by the kennel. It\'s staying!',
    pet: 'Wiggles from its nose to its fluffy bottom.'},
  dalmatian: {name: 'Dalmatian pup', kind: 'pups', track: 'paw', want: ['skewer', 1], fav: ['skewer', 'stew'],
    glimpse: 'A dalmatian pup tumbled out of the bushes, chased its own tail, then spotted you and scampered off.',
    again: 'Spots in the undergrowth! The dalmatian pup peeks out, wags, and is gone again.',
    note: 'Chased its tail round and round. It needs a yard to zoom about in.',
    tracks: 'Paw prints everywhere, and a toy has been dragged under the jump…',
    shy: 'A dalmatian pup, hiding in the tunnel! It sniffs the air like it smells cooking. A fish skewer?',
    welcome: 'Gone in one gulp! It zoomed three laps of the yard and came back for a cuddle. It\'s staying!',
    pet: 'It leans on your legs until you nearly fall over.'},
  beagle: {name: 'Beagle pup', kind: 'pups', track: 'paw', want: ['anyfish', 1], fav: ['anyfish', 'chowder'],
    glimpse: 'A beagle pup, nose to the ground, followed a smell right up to your boots. It howled a tiny howl and ran.',
    again: 'The beagle pup is back, nose down, following something. It looks up, howls, and runs.',
    note: 'Followed its nose to you. It wants a fenced yard to sniff all over.',
    tracks: 'Nose smudges on the kennel and paw prints in the sandpit…',
    shy: 'A beagle pup, nose in the sandpit! It\'s shy, but it smells fish on you. Any fish would do.',
    welcome: 'It sniffed the fish for a long time, ate it, and howled a happy little howl. It\'s staying!',
    pet: 'Its ears are the softest thing you\'ve ever touched.'},
  husky: {name: 'Husky pup', kind: 'pups', track: 'paw', want: ['anyfish', 2], fav: ['anyfish', 'chowder'],
    glimpse: 'A husky pup! It raced a circle at the edge of the woods, howled at you, and raced away. So much running.',
    again: 'The husky pup again, racing circles in the shade. It howls hello and zooms off.',
    note: 'Raced in circles. It needs room to run.',
    tracks: 'A great big circle of paw prints all the way round the yard…',
    shy: 'A husky pup, by the fence! It\'s shy, but it howls softly at your bag. A couple of fish?',
    welcome: 'Two fish, gone! It howled a song about it and laid down on your feet. It\'s staying!',
    pet: 'It howls along with whatever you say.'},
  shiba: {name: 'Shiba pup', kind: 'pups', track: 'paw', want: ['radish', 3], fav: ['radish', 'pumpkin'],
    glimpse: 'A shiba pup peeked out of the trees, gave you a very serious look, and trotted off with its tail curled high.',
    again: 'The shiba pup again. Another serious look. Then it trots away, very dignified.',
    note: 'Gave you a serious look. It wants a yard of its very own.',
    tracks: 'Neat little paw prints, in a very straight line…',
    shy: 'A shiba pup, sitting very straight by a kennel. It eyes your bag. Three crunchy radishes might do it.',
    welcome: 'It ate the radishes very politely, then did a zoomie. It\'s staying!',
    pet: 'It pretends not to like it. It does.'},
  golden: {name: 'Golden pup', kind: 'pups', track: 'paw', want: ['strawberry', 2], fav: ['strawberry', 'berries'],
    glimpse: 'A golden pup bounded out, dropped a ball at your feet, and bounded off without it. Then came back for it.',
    again: 'The golden pup again, ball in its mouth. It drops it, picks it up, and runs off.',
    note: 'Dropped a ball at your feet. It wants a yard and someone to play with.',
    tracks: 'Paw prints, and every ball in the yard is in one happy pile…',
    shy: 'A golden pup, ball in its mouth, half hiding. It sniffs your bag. Strawberries?',
    welcome: 'It shared the strawberries with you (sort of). It\'s staying!',
    pet: 'Its whole body wags.'},
  alpaca: {name: 'Alpaca cria', kind: 'paddock', track: 'hoof', want: ['carrot', 3], fav: ['carrot', 'lavender'],
    glimpse: 'A fluffy alpaca cria peeked out of the woods and hummed at you. Hmmmm? Then it wandered off, nibbling, looking for hay.',
    again: 'The alpaca cria peeks out again, hums, and wanders off looking for hay.',
    note: 'Hummed at you, then went looking for hay and a fence to lean on.',
    tracks: 'Little hoof prints by the hay, and a tuft of soft fleece on the fence…',
    shy: 'An alpaca cria, half behind the shelter! It hums at your bag. Maybe three carrots?',
    welcome: 'It hummed all the way through the carrots and leaned its fluffy head on you. It\'s staying!',
    pet: 'Hmmmm. It hums when it\'s happy.'},
  kid: {name: 'Goat kid', kind: 'paddock', track: 'hoof', want: ['strawberry', 2], fav: ['strawberry', 'carrot'],
    glimpse: 'A goat kid! It tried to climb the signpost, fell off, bleated, and bounced back into the trees.',
    again: 'The goat kid is back, trying to climb a tree. It bleats at you and bounces off.',
    note: 'Tried to climb everything. It wants hay, a fence, and things to hop on.',
    tracks: 'Neat hoof prints by the trough, and someone has been nibbling the hay…',
    shy: 'A goat kid, standing on the hay bales! It bleats at your bag. A couple of strawberries?',
    welcome: 'It ate the strawberries, then tried to eat your sleeve. It\'s staying!',
    pet: 'It headbutts your knee, very gently.'},
  seal: {name: 'Seal pup', kind: 'frost', track: 'flipper', want: ['anyfish', 2], fav: ['anyfish', 'chowder'],
    glimpse: 'A seal pup?! It flopped out onto the warm grass, went "hff", and wriggled straight back into the cool shade.',
    again: 'The seal pup again, blinking at the sunshine from the shadows. It looks much too warm.',
    note: 'Flopped on the warm grass, then wriggled back to the cool shade.',
    tracks: 'Flipper marks in the snow, and a little slide down to the ice. Someone found the cold…',
    shy: 'A seal pup by the ice! It\'s shy, but its whiskers twitch at your bag. A couple of fish?',
    welcome: 'It gulped the fish, clapped its flippers and slid down to the pool. It\'s staying!',
    pet: 'It goes "hff" and closes its eyes.'},
  penguin: {name: 'Penguin chick', kind: 'frost', track: 'webbed', want: ['anyfish', 1], fav: ['anyfish'],
    glimpse: 'A penguin chick waddled out of the trees, took one look at the sun, and waddled very quickly back into the shade.',
    again: 'The penguin chick peeks out, squints at the sun, and waddles back. Nope.',
    note: 'Took one look at the sun and waddled back. It likes it cold.',
    tracks: 'Tiny webbed footprints in the snow, all round the pool…',
    shy: 'A penguin chick, by the igloo! It flaps its little wings at your bag. A fish?',
    welcome: 'It swallowed the fish whole and did a happy little waddle. It\'s staying!',
    pet: 'It leans against your leg, very fluffy.'},
  sloth: {name: 'Sloth', kind: 'sunny', track: 'claw', want: ['honey', 1], fav: ['honey', 'lavender'],
    glimpse: 'A sloth, hanging from a branch at the edge of the woods. It shivered, and stretched, very slowly, toward a patch of sun.',
    again: 'The sloth is still there. It has moved about this much. It looks cold.',
    note: 'Shivered in the shade. It wants warm sun all day long.',
    tracks: 'Someone has been sleeping in the hammock. It\'s still warm, and smells of sunshine…',
    shy: 'A sloth, in the hammock! It blinks at you, very slowly. It might like a little honey.',
    welcome: 'It licked the honey very, very slowly, and smiled. It\'s staying! It isn\'t going anywhere fast.',
    pet: 'It smiles at you. Slowly.'},
};
const NC_KEYS = Object.keys(NC);
const CALLS = {};
for (const k of HAB_KINDS) CALLS[k] = NC_KEYS.filter(w => NC[w].kind === k);
// what the neighbours say about the woods round the ranch, for habitats she doesn't have yet
const GOSSIP = {
  glade: 'Something small and brown keeps hopping out of the woods by your ranch. Back in it goes, every time. Shy little thing.',
  frost: 'I heard a little "hff!" from the woods behind your ranch. Like something too warm, looking for somewhere cold.',
  pups: 'There\'s a pup that keeps poking its nose out of the woods near you. All that running, and nowhere to run!',
  paddock: 'Hay keeps going missing from the field. Theo says it was something fluffy that hums. Hums!',
  sunny: 'Some creatures just can\'t get warm in our shady woods, you know. They need sunshine all day long.',
  pond: 'Something keeps paddling in the puddles down the lane. It looked so disappointed in them.',
};

ITEMS.wood = {name: 'Wood', plural: 'Wood', kind: 'found', icon: 'wood', note: 'From clearing the woods. For house upgrades one day; Felix pays a little for it too.'};
SELL.wood = 2;

// ------------------------------------------------------------------ the save
function ranchSave() {
  for (const [k, v] of Object.entries({trust: {}, habitats: {}, habOrder: [], nc: {}, ncOrder: [], glimpsed: {}})) if (!save[k]) save[k] = v;
}
const _loadSave = loadSave;
loadSave = function () { _loadSave(); ranchSave(); };
const friendName = k => (ANIMALS[k] || NC[k]).name;
const friendIcon = k => ANIMALS[k] ? ANIMALS[k].icon : 'a_' + k;
const ncHome = w => save.nc[w] && save.nc[w].stage === 'home';
// who lives at the ranch: the woodland friends rescued, and newcomers won over
const ranchFriends = () => ['fox', 'bunny', 'hedgehog', 'fawn', 'owl', 'redpanda', 'otter'].filter(k => save.rescued.includes(k)).concat(save.ncOrder.filter(ncHome), mineFriends());
const trustOf = k => save.trust[k] || (save.trust[k] = {pts: 0});
const heartsOfTrust = pts => TRUST.filter(t => pts >= t).length;
const totalHearts = () => ranchFriends().reduce((a, k) => a + heartsOfTrust(trustOf(k).pts), 0);
const trustRow = pts => { const n = heartsOfTrust(pts); return [0, 1, 2, 3, 4].map(i => img(i < n ? 'heart' : 'heart_empty', .5)).join(''); };
let hideHab = null;                                                  // a patch still under trees while its scene plays (homecoming.js)
const cleared = () => Object.keys(save.habitats).filter(k => !(save.auto && save.auto[k])).length + (save.clearing ? 1 : 0);   // the ones she's had cleared herself
// the next one: while there's a patch to spare (one's kept for each friend from the mine who'll need a place of its own)
const nextStep = () => freePatches().length > mineKindsLeft().length ? LADDER[cleared()] || null : null;
const openTo = k => Z_home().patches[k].touch.some(t => t === 'start' || save.habitats[t]);
const Z_home = () => zones.home.Z;
const builtKinds = () => new Set(Object.values(save.habitats));
const clearable = k => !save.habitats[k] && !save.clearing && openTo(k) && nextStep() && totalHearts() >= nextStep()[0];

// ------------------------------------------------------------------ habitat layers: loaded when she has one
const LAYERS = {}, SHEETS = [];
function loadLayer(kind) {
  if (LAYERS[kind]) return LAYERS[kind].p;
  const L = LAYERS[kind] = {};
  L.p = Promise.all([fetch(`zones/home/hab_${kind}.json`).then(r => r.json()), loadImage(`zones/home/hab_${kind}.png`)])
    .then(([d, im]) => { L.data = d; L.img = im; L.sheet = SHEETS.push(im) - 1; refreshHome(); return L; })
    .catch(e => { console.error(e); delete LAYERS[kind]; });
  return L.p;
}
try {                                               // fetch the ones a returning game needs straight away
  const s = JSON.parse(localStorage.getItem(SAVE_KEY));
  for (const kind of new Set(Object.values(s && s.habitats || {}).concat(s && s.clearing ? [s.clearing.kind] : []))) loadLayer(kind);
} catch (e) {}
// the home zone as it is now: the base map with every habitat she has laid over it
function homeLayers(zs) {
  const Zh = zs.Z;
  if (!zs.base) {
    const solid = new Uint8Array(zs.GW * zs.GH);
    Zh.grid.forEach((row, y) => { for (let x = 0; x < row.length; x++) solid[y * zs.GW + x] = row[x] === '1'; });
    zs.base = {ground: zs.ground, solid, boxes: Zh.areaBoxes.slice()};
    zs.canvas = document.createElement('canvas');
    zs.canvas.width = Zh.size[0]; zs.canvas.height = Zh.size[1];
  }
  const g = zs.canvas.getContext('2d');
  g.drawImage(zs.base.ground, 0, 0);
  const solid = zs.base.solid.slice(), drop = new Set(), add = [], boxes = [];
  for (const k of save ? save.habOrder : []) {
    if (k === hideHab) continue;
    const L = LAYERS[save.habitats[k]];
    if (!L || !L.data) { loadLayer(save.habitats[k]); continue; }
    const P = L.data.patches[k], [sx, sy, w, h] = P.overlay;
    for (const [n, r] of Object.entries(L.data.sprites)) if (!Zh.sprites[n]) Zh.sprites[n] = r.concat(L.sheet);
    g.drawImage(L.img, sx, sy, w, h, P.at[0], P.at[1], w, h);
    for (const i of P.drop) drop.add(i);
    for (const p of P.props) add.push({...p, alpha: 1});
    P.grid.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== '.') solid[(P.grid.y + j) * zs.GW + P.grid.x + i] = row[i] === '1';
    });
    const [x0, y0, x1, y1] = Zh.patches[k].box;
    boxes.push([x0, y0, x1, y1, HAB[save.habitats[k]].name]);
  }
  zs.ground = zs.canvas;
  const tree = Zh.everbloom && save ? Zh.props[Zh.everbloom.prop] : null;      // the Everbloom, as tall as it's grown
  zs.props = Zh.props.filter((p, i) => !drop.has(i)).map(p => p === tree ? bloomProp(Zh, bloomOf().shown) : {...p, alpha: 1}).concat(add);
  if (tree) bloomLayer(Zh, solid, zs.GW);
  zs.solid = solid;
  zs.opened = {};
  Zh.areaBoxes = boxes.concat(zs.base.boxes);
}
function refreshHome() {
  const zs = zones.home;
  if (!zs || !save) return;
  homeLayers(zs);
  applyGates(zs);
  if (G.zone !== 'home') return;
  ground = zs.ground; props = zs.props; solid = zs.solid;
  trees = props.filter(p => p.fade && !p.petals);
  blossoms = props.filter(p => p.petals);
  refreshDaily();
  G.area = null;
}
// where the friends of a habitat live: its slots, in every patch of that kind, in the order she cleared them
function slotOf(w) {
  const kind = NC[w].kind, i = save.ncOrder.filter(k => NC[k].kind === kind).indexOf(w);
  let n = 0;
  for (const k of save.habOrder) {
    if (save.habitats[k] !== kind) continue;
    const L = LAYERS[kind];
    if (!L || !L.data) return null;
    const slots = L.data.patches[k].slots.filter(s => !MINE_HAB[s.who]);
    if (i < n + slots.length) return Object.assign({patch: k}, slots[i - n]);
    n += slots.length;
  }
  return null;
}
const room = kind => Object.values(save.habitats).filter(v => v === kind).length * ROOM[kind];
const present = kind => save.ncOrder.filter(k => NC[k].kind === kind).length;
const canCome = w => !save.nc[w] && present(NC[w].kind) < room(NC[w].kind);

// ------------------------------------------------------------------ mornings: clearings finish, newcomers come
function sixAm() {
  const now = clockNow(), d = new Date(now);
  d.setHours(6, 0, 0, 0);
  if (d.getTime() <= now) d.setDate(d.getDate() + 1);
  return d.getTime();
}
function finishClearing() {
  const c = save.clearing;
  if (!c || clockNow() < c.ready) return;
  save.habitats[c.patch] = c.kind; save.habOrder.push(c.patch); save.clearing = null;
  gain('wood', WOOD);
  persist();
  G.revealNext = c;
  loadLayer(c.kind).then(() => { refreshHome(); startCaller(); if (G.zone === 'home') reveal(); });
}
function reveal() {
  const c = G.revealNext;
  if (!c || G.zone !== 'home' || G.intro) return;
  G.revealNext = null;
  G.calm = G.t + 7;                                 // the Everbloom waits its turn
  const [x, y] = Z.patches[c.patch].centre;
  G.camFocus = [x, y + 20];
  setTimeoutGame(() => { for (let i = 0; i < 6; i++) hearts.push({x: x - 20 + i * 8, y: y - 10 - (i % 2) * 8, t: G.t + i * .15}); }, 1.2);
  setTimeoutGame(() => { if (!G.intro) G.camFocus = null; }, 3.6);
  setTimeoutGame(() => toast(`Your ${HAB[c.kind].name.toLowerCase()}!`, `The neighbours cleared the woods overnight. ${WOOD} wood is in your bag.`, 'wood'), .8);
}
// one new friend a day at most: the habitat with the fewest newcomers so far goes first,
// and in it, a friend she's glimpsed at the woods' edge
function startCaller() {
  const today = dayKey();
  if (save.ncDay === today) return;
  let best = null;
  for (const kind of HAB_KINDS) {
    const w = CALLS[kind].filter(canCome).sort((a, b) => (save.glimpsed[b] || 0) - (save.glimpsed[a] || 0))[0];   // someone she's seen first
    if (!w) continue;
    const first = save.habOrder.findIndex(k => save.habitats[k] === kind);
    if (!best || present(kind) < best.n || (present(kind) === best.n && first < best.first)) best = {w, n: present(kind), first};
  }
  if (!best) return;
  save.nc[best.w] = {stage: 'tracks', day: today};
  save.ncOrder.push(best.w);
  save.ncDay = today;
  persist();
}
function ranchMorning() {
  const today = dayKey();
  if (save.ranchDay === today) return;
  save.ranchDay = today;
  for (const w of save.ncOrder) { const n = save.nc[w]; if (n.stage === 'tracks' && n.day !== today) { n.stage = 'shy'; n.day = today; } }
  startCaller();
  persist();
}
let ranchAcc = 0;
function ranchTick(dt) {
  if (!save || !zones.home) return;
  if ((ranchAcc -= dt) > 0) return;
  ranchAcc = 1;
  finishClearing();
  ranchMorning();
  if (G.revealNext && G.zone === 'home' && !G.fade && !modal()) reveal();
  if (zones.home.Z.everbloom) { bloomGrow(); if (G.zone === 'home') bloomReveal(); }
}

// ------------------------------------------------------------------ the visitor at the woods' edge
// Most days, someone peeks out of the trees: a friend who would come if
// there were a home here it liked. Never one whose habitat she has room in.
function visitorToday() {
  if (Z.id !== 'home' || !save.rescued.length) return null;
  const today = dayKey(), h = new Date(clockNow()).getHours();
  if (G.visitor && G.visitor.day === today) return G.visitor.gone ? null : G.visitor;
  if (save.glimpseDay === today || h < 7 || h >= 19) return null;
  const built = builtKinds();
  const who = NC_KEYS.filter(w => !save.nc[w] && !canCome(w))
    .sort((a, b) => (built.has(NC[a].kind) - built.has(NC[b].kind)) || ((save.glimpsed[a] || 0) - (save.glimpsed[b] || 0)));
  const woods = Object.keys(Z.patches).filter(k => !save.habitats[k] && !(save.clearing && save.clearing.patch === k));
  if (!who.length || !woods.length) return (G.visitor = {day: today, gone: true}) && null;
  const seed = hashStr(today);
  const w = who[seed % Math.min(3, who.length)], k = woods[(seed >>> 3) % woods.length], P = Z.patches[k];
  // at the edge of the trees, a step to one side of the trail, half hidden by the woods in front
  const dx = P.tag[0] - P.stand[0], dy = P.tag[1] - P.stand[1], L = Math.hypot(dx, dy) || 1;
  const side = (seed >>> 5) % 2 ? 1 : -1;
  const [x, y] = P.peek || [P.tag[0] - dy / L * 15 * side - dx / L * 2, P.tag[1] + dx / L * 15 * side - dy / L * 2];
  G.visitor = {who: w, patch: k, day: today, x, y, flip: x > P.stand[0], at: G.t};          // looking out at the ranch
  return G.visitor;
}
function glimpse(v) {
  const N = NC[v.who], n = save.glimpsed[v.who] || 0;
  v.leaving = G.t;
  save.glimpsed[v.who] = n + 1;
  save.glimpseDay = dayKey();
  persist();
  say(n ? N.again : N.glimpse, 5);
  if (!n) setTimeoutGame(() => toast('Noted in your journal', `${N.name}: ${N.note}`, 'book'), 5.2);
}

// ------------------------------------------------------------------ drawing
function feetFlip(name, x, base, flip, alpha = 1) {
  const r = Z.sprites[name];
  if (!r) return;
  const [sx, sy, w, h] = r, X = Math.round(x - w / 2), Y = Math.round(base - h + 1);
  if (!flip) { sprite(name, X, Y, alpha); return; }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(X + w, Y); ctx.scale(-1, 1);
  ctx.drawImage(r[4] !== undefined ? SHEETS[r[4]] : atlas, sx, sy, w, h, 0, 0, w, h);
  ctx.restore();
}
function ncSprite(w, slot, mood, t) {
  if (w === 'duckling') return `nf_duckling_${Math.floor(t * 1.4) % 2 ? 'closed' : 'open'}`;
  return slot.pose === 'bath' ? `nf_capybara_bath_${mood}` : `nf_${w}_${mood}`;
}
const TRACK_SPOTS = [[-16, 5], [8, 8], [-5, 14], [20, 15]];
function ranchItems(items, t) {
  if (Z.id !== 'home' || !save) return;
  bloomItems(items, t);
  const dark = night(), blink = (t % 3.6) < .15;
  for (const w of save.ncOrder) {
    const n = save.nc[w], s = slotOf(w);
    if (!s) continue;
    if (n.stage === 'tracks') {
      const tr = 'tracks_' + NC[w].track;
      items.push([s.base - 30, () => { for (const [dx, dy] of TRACK_SPOTS) feetFlip(tr, s.x + dx, s.base + dy, s.flip); }]);
      continue;
    }
    const mood = n.stage === 'shy' ? (blink ? 'closed' : 'teary') : dark ? 'closed' : blink ? 'closed' : n.joy > G.t ? 'joy' : 'open';
    const hop = n.joy > G.t ? Math.round(Math.abs(Math.sin((n.joy - G.t) * 9)) * 2) : 0;
    items.push([s.base, () => feetFlip(ncSprite(w, s, mood, t), s.x, s.base - hop, s.flip)]);
  }
  // pink tags on the woods she can clear, and a lantern-lit one on the patch being cleared tonight
  for (const [k, P] of Object.entries(Z.patches)) {
    const pend = save.clearing && save.clearing.patch === k;
    if (!pend && !clearable(k)) continue;
    const ph = (t + (hashStr(k) % 10) * .23) % 2.6, left = P.tag[0] < P.stand[0];
    items.push([P.tag[1], () => {
      feetFlip(pend ? 'tag_night' : 'tag', P.tag[0], P.tag[1], left);
      if (!pend && ph < .85) drawSparkle(P.tag[0] + (left ? 2 : -2), P.tag[1] - 13, ph, true);   // a twinkle now and then
    }]);
  }
  const v = visitorToday();
  if (v) {
    const k = v.leaving ? (G.t - v.leaving) : -1;
    if (k > 2.2) { v.gone = true; return; }
    let x = v.x, y = v.y, a = 1, mood = blink ? 'closed' : 'open';
    if (k >= 0) {
      mood = k < .6 ? 'joy' : 'open';
      const f = ease((k - .6) / 1.4);
      const ox = v.x - 489, oy = v.y - 470, L = Math.hypot(ox, oy) || 1;            // back into the trees, away from the ranch
      x += ox / L * 18 * f; y += oy / L * 18 * f; a = 1 - f;
    }
    const name = v.who === 'duckling' ? ncSprite('duckling', {}, mood, t) : `nf_${v.who}_${mood}`;
    items.push([y, () => feetFlip(name, x, y - (k >= 0 && k < .6 ? Math.round(Math.abs(Math.sin(k * 10)) * 2) : 0), !v.flip, a)]);
  }
}

// ------------------------------------------------------------------ taps
function ranchTap(x, y) {
  if (Z.id !== 'home' || !save) return false;
  const v = visitorToday();
  if (v && !v.leaving && Math.hypot(x - v.x, y - (v.y - 8)) < 16) {
    const [sx, sy] = nearVisitor(v);
    walkTo(sx, sy, () => { faceToward(witch, v.x - witch.x, v.y - witch.y); setTimeoutGame(() => glimpse(v), .2); });
    return true;
  }
  for (const w of save.ncOrder) {
    const s = slotOf(w);
    if (!s || Math.hypot(x - s.x, y - (s.base - 8)) > 15) continue;
    const [sx, sy] = beside(s);
    walkTo(sx, sy, () => { faceToward(witch, s.x - witch.x, 0); setTimeoutGame(() => meetNewcomer(w), .2); });
    return true;
  }
  for (const [k, P] of Object.entries(Z.patches)) {
    if (save.habitats[k]) continue;
    const [x0, y0, x1, y1] = P.box, onTag = Math.hypot(x - P.tag[0], y - P.tag[1] + 6) < 14;
    if (!onTag && !(x >= x0 && x <= x1 && y >= y0 && y <= y1 + 20 && !free(x, y))) continue;
    walkTo(P.stand[0], P.stand[1], () => { faceToward(witch, P.tag[0] - witch.x, P.tag[1] - witch.y); setTimeoutGame(() => woodsTap(k), .2); });
    return true;
  }
  return false;
}
// a spot a few steps from the visitor, on the ranch side, close enough to say hello without scaring it off
function nearVisitor(v) {
  const dx = 489 - v.x, dy = 470 - v.y, L = Math.hypot(dx, dy) || 1;
  for (const r of [24, 30, 18, 36]) for (const a of [0, .5, -.5, 1, -1, 1.5, -1.5]) {
    const ux = (dx * Math.cos(a) - dy * Math.sin(a)) / L, uy = (dx * Math.sin(a) + dy * Math.cos(a)) / L;
    if (free(v.x + ux * r, v.y + uy * r)) return [v.x + ux * r, v.y + uy * r];
  }
  return Z.patches[v.patch].stand;
}
// a spot just to one side of a friend, so she doesn't stand in front of it: her side first
function beside(s) {
  const d = witch.x < s.x ? -1 : 1;
  for (const [dx, dy] of [[16 * d, 2], [-16 * d, 2], [12 * d, 6], [-12 * d, 6]]) {
    if (free(s.x + dx, s.base + dy) && free(s.x + dx * 1.3, s.base + dy)) return [s.x + dx, s.base + dy];
  }
  return s.stand;
}
function woodsTap(k) {
  const pend = save.clearing, step = nextStep(), h = totalHearts();
  if (pend && pend.patch === k) return say(`The neighbours are coming tonight to clear it. By morning it'll be your ${HAB[pend.kind].name.toLowerCase()}!`);
  if (!openTo(k)) return say('These woods are too deep to reach yet. Clear a patch next to them first.');
  if (pend) return say(`One patch at a time! The neighbours are busy with your ${HAB[pend.kind].name.toLowerCase()} tonight.`);
  if (!save.rescued.length) return say('Thick, old woods all round the ranch. One day, when it\'s full of friends, the neighbours could help clear them.');
  if (!step) return say('Thick, old woods, and the last of them. Best leave these be: somebody you haven’t met yet might need them.');
  if (h < step[0]) return say(`Thick, old woods. When your friends' hearts add up to ${step[0]}, the neighbours will help you clear them. (${h} so far)`);
  openPicker(k);
}
function meetNewcomer(w) {
  const n = save.nc[w], N = NC[w];
  if (n.stage === 'tracks') { say(N.tracks, 4.4); return; }
  if (n.stage === 'home') { openCare(w); return; }
  n.stage = 'home'; n.joy = G.t + 2;
  const tr = trustOf(w);
  tr.pts += 2;
  persist();
  const s = slotOf(w);
  for (let i = 0; i < 3; i++) hearts.push({x: s.x - 4 + i * 4, y: s.base - 22, t: G.t + i * .2});
  say(`You crouch down and hold out your hand, very still. The ${N.name.toLowerCase()} creeps closer, sniffs… ${N.pet} It’s staying!`, 4.4);
  setTimeoutGame(() => {
    $('#gift .kicker').textContent = 'NEW FRIEND';
    $('#gift-icon').innerHTML = img(friendIcon(w), 1.2);
    $('#gift-title').textContent = `The ${N.name.toLowerCase()} has come to stay!`;
    $('#gift-text').textContent = `It lives in your ${HAB[N.kind].name.toLowerCase()} now.`;
    $('#gift-list').innerHTML = `<div class="need">${img('heart', .75)}<div style="flex: 1">${N.name} ♥ 1<small>Pet it and feed it each day and it'll trust you more. Every heart helps the ranch grow.</small></div></div>`;
    G.giftNC = w;
    show('#gift', true);
  }, 2.2);
}

// ------------------------------------------------------------------ the picker
function openPicker(k) {
  const [, cost] = nextStep(), built = builtKinds();
  const mine = kind => mineFriends().filter(m => MINE_HAB[m] === kind);
  const cards = HAB_KINDS.filter(kind => kind !== 'grotto' || mine(kind).length).map(kind => {     // the grotto, once someone from the mine needs it
    const home = save.ncOrder.filter(w => NC[w].kind === kind).concat(mine(kind)).map(w => img(friendIcon(w), .38)).join('');
    const seen = CALLS[kind].filter(w => save.glimpsed[w] && !save.nc[w]).map(w => img(friendIcon(w), .38, 'sil')).join('');
    const full = built.has(kind) && CALLS[kind].every(w => save.nc[w]) && Object.keys(MINE_HAB).every(m => MINE_HAB[m] !== kind || save.rescued.includes(m));
    const foot = home || seen ? `<span class="who">${home}${seen}</span>` : '';
    return `<button class="hab" data-hab="${kind}"><img src="icons/hab_${kind}.png" alt="" width="149" height="123">` +
      `<b>${HAB[kind].name}</b><small>${HAB[kind].line}</small>${foot}${full ? '<small class="full">Everyone who loves it lives here now.</small>' : ''}</button>`;
  }).join('');
  openSheet('clear', 'What should it become?', 'wood',
    `<p class="lede">The neighbours will clear this patch overnight. By morning it will be whatever you choose, with ${WOOD} wood to keep.</p>` +
    `<div class="habs">${cards}</div><div id="hab-go"></div>`);
  const body = $('#sheet-body');
  body.querySelectorAll('[data-hab]').forEach(el => el.addEventListener('click', () => {
    body.querySelectorAll('.hab').forEach(c => c.classList.toggle('on', c === el));
    const kind = el.dataset.hab, have = save.coins || 0;
    $('#hab-go').innerHTML = `<button class="btn" id="hab-ok"${have < cost ? ' disabled' : ''}>Clear it for ${img('coin', .45)} ${cost}</button>` +
      (have < cost ? `<p class="lede">You have ${have} coins. Selling crops and fish at Felix's will get you there.</p>` : '');
    $('#hab-ok').addEventListener('click', () => orderClearing(k, kind));
    $('#hab-go').scrollIntoView({behavior: 'smooth', block: 'nearest'});
  }));
}
function orderClearing(k, kind) {
  const [, cost] = nextStep();
  if ((save.coins || 0) < cost) return;
  coins(-cost);
  save.clearing = {patch: k, kind, ready: sixAm()};
  persist();
  closeSheet();
  loadLayer(kind);
  say(`It's settled! The neighbours will come tonight. By morning it'll be a ${HAB[kind].name.toLowerCase()}.`, 4);
}

// ------------------------------------------------------------------ care: a pet and a meal, once a day each
const TRUST_LINES = ['Still a little shy with you.', 'Happy to see you.', 'Comes running when it sees you.', 'Thinks you\'re wonderful.',
                     'Adores you.', 'Would follow you anywhere.'];
let perkLine = (k, n) => '';            // what a new heart brings (gifts.js)
const isFood = item => { const I = ITEMS[item]; return I && (['harvest', 'dish', 'lure'].includes(I.kind) || ['berries', 'honey', 'apple', 'pear', 'plum', 'peach', 'truffle'].includes(item) || FOOD_FISH.includes(item)); };
const favOf = k => (CARE[k] || NC[k]).fav;
const loves = (k, item) => favOf(k).includes(item) || (favOf(k).includes('anyfish') && FOOD_FISH.includes(item));
function takeFood(item, n) {
  if (item !== 'anyfish') { take(item, n); return; }
  for (const f of FOOD_FISH.filter(f => has(f)).sort((a, b) => FISH[a].price - FISH[b].price)) {
    const m = Math.min(n, save.bag[f]); take(f, m); n -= m;
    if (!n) return;
  }
}
function whereIs(k) {
  if (NC[k]) { const s = slotOf(k); return s ? [s.x, s.base] : [witch.x, witch.y]; }
  if (k === 'fox') return [Z.basket[0] + 10, Z.basket[1]];
  return Z.homes[k] || [witch.x, witch.y];
}
function openCare(k) {
  const tr = trustOf(k), today = dayKey(), n = heartsOfTrust(tr.pts);
  const petted = tr.pet === today, fed = tr.fed === today;
  const foods = Object.keys(save.bag).filter(i => save.bag[i] > 0 && isFood(i))
    .sort((a, b) => ((tr.fav || {})[b] ? 1 : 0) - ((tr.fav || {})[a] ? 1 : 0) || (priceOf(a) - priceOf(b)));
  const rows = foods.slice(0, 12).map(i => `<button class="pick" data-feed="${i}">${img(ITEMS[i] ? ITEMS[i].icon : 'f_' + i, .6)}` +
    `<div><b>${itemName(i, 1)}</b>${(tr.fav || {})[i] || ((tr.fav || {}).anyfish && FOOD_FISH.includes(i)) ? `<small class="love">${img('heart', .3)} A favourite</small>` : ''}</div><span class="count">×${save.bag[i]}</span></button>`).join('');
  const next = TRUST[n], prev = n ? TRUST[n - 1] : 0, pct = next ? Math.round(100 * (tr.pts - prev) / (next - prev)) : 100;
  openSheet('care', friendName(k), friendIcon(k),
    `<div class="detail">${img(friendIcon(k), NC[k] ? 1 : 1.2)}<div><div class="hearts">${trustRow(tr.pts)}</div><p>${TRUST_LINES[n]}</p>` +
    `<div class="trustbar"><i style="width:${pct}%"></i></div></div></div>` +
    `<div class="devrow" style="margin-top: 10px">${petted ? '<button class="btn sm" disabled>Petted today ✓</button>' : '<button class="btn sm" data-pet="1">Pet</button>'}</div>` +
    `<h4>Something to eat</h4>` +
    (fed ? '<p class="lede">Full and happy. Come back tomorrow for another meal.</p>' :
     foods.length ? `<p class="lede">Each friend has favourites. Find them and its trust grows faster.</p><div class="picks">${rows}</div>` :
     '<p class="lede">Nothing in your bag to eat. Crops, fruit, berries, honey, fish and dishes all work.</p>'));
  const body = $('#sheet-body');
  const pet = body.querySelector('[data-pet]');
  if (pet) pet.addEventListener('click', () => care(k, 'pet'));
  body.querySelectorAll('[data-feed]').forEach(el => el.addEventListener('click', () => care(k, 'feed', el.dataset.feed)));
}
function care(k, how, item) {
  const tr = trustOf(k), today = dayKey(), before = heartsOfTrust(tr.pts), total = totalHearts();
  let line;
  if (how === 'pet') {
    if (tr.pet === today) return;
    tr.pet = today; tr.pts += 1;
    line = (CARE[k] || NC[k]).pet;
  } else {
    if (tr.fed === today || !has(item)) return;
    const fav = loves(k, item), treat = ['dish', 'lure'].includes(ITEMS[item] && ITEMS[item].kind);
    take(item, 1);
    tr.fed = today;
    tr.pts += treat ? 3 : fav ? 2 : 1;
    const key = FOOD_FISH.includes(item) && favOf(k).includes('anyfish') ? 'anyfish' : item;
    const first = fav && !(tr.fav || {})[key];
    if (fav) (tr.fav = tr.fav || {})[key] = 1;
    line = first ? `It gobbles it up! ${itemName(item, 1)} must be a favourite.` : fav ? 'Its favourite! Gone in a flash.' :
      treat ? 'A treat! It eats every crumb.' : 'It nibbles it up, happy.';
  }
  persist();
  closeSheet();
  const [x, y] = whereIs(k);
  hearts.push({x, y: y - 22, t: G.t});
  if (NC[k]) save.nc[k].joy = G.t + 1.6;
  say(line, 3);
  const after = heartsOfTrust(tr.pts);
  if (after > before) setTimeoutGame(() => toast(`${friendName(k)} ♥ ${after}`, TRUST_LINES[after] + perkLine(k, after), 'heart'), 1.2);
  const step = nextStep();
  if (step && total < step[0] && totalHearts() >= step[0])
    setTimeoutGame(() => toast('The woods are ready', `Your friends' hearts add up to ${totalHearts()}! The neighbours will help clear a patch. Look for a pink tag.`, 'wood'), 3);
}

// ------------------------------------------------------------------ the sanctuary sign, the journal, the neighbours
function signLine() {
  const h = totalHearts(), step = nextStep(), friends = ranchFriends();
  if (!friends.length) return 'The sanctuary. Every friend you rescue gets a home here, made just for them.';
  if (!step) return `Your friends' hearts: ${h}. ${freePatches().length ? 'The last of the woods is waiting for somebody new.' : 'Every patch of woods is cleared.'} What a ranch!`;
  if (save.clearing) return `Your friends' hearts: ${h}. The neighbours are clearing the woods tonight.`;
  if (h >= step[0]) return `Your friends' hearts: ${h}! That's enough to clear more woods, for ${step[1]} coins. Look for a pink tag.`;
  if (friends.every(k => heartsOfTrust(trustOf(k).pts) >= 5))
    return `Your friends' hearts: ${h}. Every one of them adores you. A few new faces would warm the place up…`;
  return `Your friends' hearts: ${h}. At ${step[0]}, the neighbours will help you clear more of the woods.`;
}
const _friendsHtml = friendsHtml;
friendsHtml = function () {
  const row = (w, line, cls = '') => `<div class="friend${cls}"><div class="tile sm">${img(friendIcon(w), .75)}</div>` +
    `<div><b>${friendName(w)}</b>${line}</div></div>`;
  const here = save.ncOrder.map(w => {
    const n = save.nc[w], hab = HAB[NC[w].kind].name.toLowerCase();
    if (n.stage === 'home') return row(w, ` <span class="tag">Home</span><div class="hearts">${trustRow(trustOf(w).pts)}</div><small>Lives in your ${hab}.</small>`);
    if (n.stage === 'shy') return row(w, `<small>Shy, in your ${hab}. Go and say hello!</small>`);
    return `<div class="friend locked"><div class="tile sm">${img('paw', .75)}</div><div><b>Tracks!</b><small>Someone has been visiting your ${hab} at night…</small></div></div>`;
  }).join('');
  const seen = NC_KEYS.filter(w => save.glimpsed[w] && !save.nc[w]).map(w => row(w, `<small>Seen at the woods' edge. ${NC[w].note}</small>`, ' locked')).join('');
  return _friendsHtml() + (here ? `<h4>New at the ranch</h4>${here}` : '') + (seen ? `<h4>At the woods' edge</h4>${seen}` : '');
};
const _lineFor = lineFor;
lineFor = function (k, f) {
  const line = _lineFor(k, f);
  // one chat in three, shuffled: on the same count as the everyday lines it would always cover up the same one
  if (!f.met || !save.rescued.length || hashStr(`${k}:${dayNum()}:${f.n}`) % 3 !== 0) return line;
  const built = builtKinds(), kinds = HAB_KINDS.filter(kind => GOSSIP[kind] && !built.has(kind));
  return kinds.length ? GOSSIP[kinds[(dayNum() + hashStr(k)) % kinds.length]] : line;
};

// ------------------------------------------------------------------ tips
TIPS.push(
  {key: 'care', text: 'Tap a friend at home to pet and feed it', at: () => { const p = Z.homes && save.rescued.includes('fox') && Z.basket; return p && [p[0] + 10, p[1] - 14]; },
   when: () => Z.id === 'home' && save.rescued.includes('fox') && idleFor(2), done: () => Object.values(save.trust).some(t => t.pts > 0)},
  {key: 'clear', text: 'Tap the woods by the pink tag', at: () => { const k = Z.patches && Object.keys(Z.patches).find(clearable); return k && [Z.patches[k].tag[0], Z.patches[k].tag[1] - 14]; },
   when: () => Z.id === 'home' && Z.patches && Object.keys(Z.patches).some(clearable) && idleFor(2), done: () => cleared() > 0},
);

// ------------------------------------------------------------------ the Everbloom
// The old stump in the middle of the green was the Everbloom, the tree the
// ranch is named for. It went quiet when the ranch emptied, forty years ago.
// She wakes it with bundles of everything the valley gives, which Hazel's
// dormouse tucks into its roots (bundles.js): each part of the tree she fills,
// it grows back a stage overnight, one stage a morning at most, and only once she's seen the
// last: a sapling, a young tree, its first blossom, a grand tree taller than
// the barn, and the giant it once was. Each time, a neighbour remembers a
// little of its story, and the last stage leaves a letter in its hollow.
const BLOOM = [
  {look: ['An old stump with a faded ribbon round it. One tiny green shoot pokes out of the middle.',
          'Someone tied that ribbon on with a bow, a long time ago.']},
  {title: 'The stump is growing!', text: 'Overnight, the shoot in the old stump grew into a sapling, with one pink bud.',
   tale: '"That\'s the Everbloom!" June gasps, when she comes by with her flower cart. "The ranch is named after it. Mum said it hadn\'t put out a leaf in forty years. Whatever you\'re doing, love, keep doing it."',
   look: ['A sapling, growing right out of the old stump. One pink bud, not open yet.', 'The faded ribbon is still tied round the stump.']},
  {title: 'A young tree', text: 'The Everbloom is taller than you now, with buds all over.',
   tale: 'Felix brings round a photo from his grandma\'s album: the ranch, years ago, under a great pink tree, with animals everywhere. "Gran said it flowered all year round," he says, "as long as the ranch was full of friends."',
   look: ['A young tree now, taller than you, with buds all over.', 'Its bark is warm from the sun.']},
  {title: 'First blossom!', text: 'For the first time in forty years, the Everbloom is in flower.',
   tale: '"When I was a boy, its petals drifted all the way down to my jetty," Bram says. "I\'d scoop them out of the water and wonder where they came from." He looks away a moment. "Good to see them again."',
   look: ['Pink blossom! Petals drift across the green when the wind blows.', 'The bees have found it already.']},
  {title: 'Taller than the barn', text: 'The Everbloom is a grand tree again, with a cosy hollow in its trunk.',
   tale: '"Have you noticed?" Nora asks. "Every animal at your ranch is glossier and happier than any I see at the clinic. The old vet I trained under swore Hazel was a real hedge-witch, and that the Everbloom\'s magic rubs off on the friends who live under it. I used to think he was teasing."',
   look: ['A grand tree again, taller than the barn. There\'s a cosy hollow in its trunk.', 'Its roots hug the ground like it never wants to leave.']},
  {title: 'The Everbloom', text: 'The Everbloom stands as tall as it ever did. Its petals drift over the whole ranch.',
   tale: 'Theo comes running with a box of lanterns. "It\'s the biggest tree in the whole valley again! Can I hang these in it? Please?" Now they glow every night. And deep in the hollow, something glints…',
   look: ['The Everbloom, in full bloom. Its petals drift over the whole ranch.', 'You could sit in its shade all day.']},
];
const LETTER = 'Dear friend,\n\nIf you\'re reading this, the Everbloom is blooming again, and that means the ranch is full of love.\n\n' +
  'When I was young it flowered all year round. Every creature for miles knew there was a warm place here, a full bowl, and someone ' +
  'who\'d always come to say good morning. My grandmother said that\'s what the tree grew on: a little of everything the valley gives, ' +
  'shared. The first strawberries, a fish from the lake, a jar of honey. My dormouse used to help me tuck it all into the roots.\n\n' +
  'The valley called me its witch, on account of the cauldron. There was never much to it: good food, patience, and a little of the ' +
  'tree\'s magic in every pot. My recipes are yours now.\n\n' +
  'When I got too old to keep the ranch, the animals wandered off into the woods, and the tree went quiet. I tied my ribbon round it ' +
  'so it would remember us.\n\nThank you for remembering for me. Look after them all, and look after yourself, too.\n\n' +
  'P.S. If a sleepy little dormouse turns up in the roots, he was my dearest friend. Look after each other.';
const LETTER_FROM = 'With love,\nHazel, who kept Everbloom Ranch';
const bloomOf = () => save.bloom || (save.bloom = {stage: 0, shown: 0, day: null});
const bloomMerit = () => bundleParts();                       // the parts of the tree she's filled with bundles (bundles.js)
const _ranchSave = ranchSave;
ranchSave = function () {
  _ranchSave();
  // a new game's tree waits for a morning; one from before it was the Everbloom grows as soon as she's home
  if (!save.bloom) save.bloom = {stage: 0, shown: 0, day: G.fresh || !save.rescued.length ? dayKey() : null};
};
// the tree as it stands: its sprite, sway, petals, and lanterns that glow after dark
function bloomProp(Zh, n) {
  const st = Zh.everbloom.stages[n];
  const p = {sprite: st.sprite, x: st.x, y: st.y, base: st.base, alpha: 1};
  if (st.wind) p.wind = st.wind;
  if (st.fade) p.fade = true;
  if (st.petals) { p.petals = st.petals; p.rate = [0, 0, 0, 1.6, 3, 5][n]; }
  if (st.lanterns) p.glow = st.lanterns.flatMap(([x, y]) => [[x, y + 2, 15, .4], [x, y + 2, 3.5, .8]]);
  return p;
}
function bloomLayer(Zh, solid, GW) {
  const E = Zh.everbloom, n = bloomOf().shown;
  for (const st of E.stages) for (const [x, y] of st.cells) solid[y * GW + x] = 0;
  for (const [x, y] of E.stages[n].cells) solid[y * GW + x] = 1;
  const sp = Zh.spots.find(s => s.id === 'green_tree');          // the bigger it is, the more of it she can tap
  if (sp) { sp.at = n >= 4 ? [489, 436] : n >= 2 ? [489, 444] : [489, 460]; sp.r = n >= 4 ? 40 : n >= 2 ? 34 : 24; }   // right down to its roots
}
// a stage a morning, once she's seen the last one and the ranch has earned it
function bloomGrow() {
  const b = bloomOf(), today = dayKey();
  if (b.stage >= 5 || b.day === today || b.stage > b.shown) return;
  if (b.day && new Date(clockNow()).getHours() < 6) return;
  if (bloomMerit() <= b.stage) return;
  b.stage++; b.day = today;
  persist();
}
// she watches it grow: the camera turns to the tree, it shimmers, and it's bigger
function bloomReveal() {
  const b = bloomOf();
  if (b.shown >= b.stage || G.zone !== 'home' || modal() || uiOn('#toast') || G.revealNext || G.camFocus || G.t < (G.calm || 0)) return;
  const n = b.stage, st = Z.everbloom.stages[n], [, , w, h] = Z.sprites[st.sprite], cx = st.x + w / 2;
  G.busy = true;
  G.camFocus = [cx, st.base - Math.min(h, 150) / 2];
  G.bloomFx = {at: G.t + 1.1, x: cx, top: st.y + 6, base: st.base, w};
  setTimeoutGame(() => {
    b.shown = n; persist();
    refreshHome();
    if (!free(witch.x, witch.y)) { const sp = Z.spots.find(s => s.id === 'green_tree'); witch.x = sp.stand[0]; witch.y = sp.stand[1]; }
    for (let i = 0; i < 7; i++) hearts.push({x: cx - 24 + i * 8, y: st.y + 10 + (i % 2) * 8, t: G.t + .3 + i * .12});
    if (st.petals) for (let i = 0; i < 40; i++)
      petals.push({x: st.x + 8 + rand() * (w - 16), y: st.y + 8 + rand() * h * .5, y0: st.base - 4 + rand() * 20, t: 0, rest: 0,
                   ph: rand() * 6.28, vy: 6 + rand() * 6, c: st.petals[i % st.petals.length]});
  }, 2.1);
  setTimeoutGame(() => bloomCard(n), 4);
}
function bloomCard(n) {
  const B = BLOOM[n];
  $('#gift .kicker').textContent = 'THE EVERBLOOM';
  $('#gift-icon').innerHTML = fitImg('eb_' + n, 66, 60);
  $('#gift-title').textContent = B.title;
  $('#gift-text').textContent = B.text;
  $('#gift-list').innerHTML = `<p class="tale">${B.tale}</p>`;
  $('#gift-ok').textContent = 'How lovely';
  $('#gift').classList.add('low');
  const st = Z.everbloom.stages[n], [, , w, h] = Z.sprites[st.sprite];
  G.camFocus = [st.x + w / 2, st.base - h / 2 + 92];          // the tree slides up above the card
  G.giftNC = G.bloomCard = 'chapter';
  show('#gift', true);
}
function letterCard(first) {
  $('#gift .kicker').textContent = 'FOUND IN THE HOLLOW';
  $('#gift-icon').innerHTML = fitImg('eb_letter', 66, 60);
  $('#gift-title').textContent = 'A letter, in an old sweet tin';
  $('#gift-text').textContent = '';
  $('#gift-list').innerHTML = letterHtml();
  $('#gift-ok').textContent = 'Keep it safe';
  G.giftNC = G.bloomCard = first ? 'letter' : 'chapter';
  show('#gift', true);
}
const letterHtml = () => `<div class="letter">${LETTER}<div class="sig">${LETTER_FROM}</div></div>`;
const fitImg = (name, w, h) => { const [iw, ih] = iconSize(name); return img(name, Math.min(w / iw, h / ih)); };
$('#gift-ok').addEventListener('click', () => {                    // after farm.js's own handler: put the card back as it was
  $('#gift .kicker').textContent = 'RESCUED';
  $('#gift-ok').textContent = 'Yay!';
  $('#gift').classList.remove('low');
  const was = G.bloomCard;
  if (!was) return;
  G.bloomCard = null;
  G.camFocus = null;
  if (was === 'letter') setTimeoutGame(() => toast('Kept in your journal', 'Read Hazel\'s letter again any time, under Everbloom.', 'book'), .6);
});
// what she says when she taps it: what it looks like today, and now and then a hint of what it grows on
function bloomLook() {
  const b = bloomOf(), n = b.shown, i = G.bloomTaps = (G.bloomTaps || 0) + 1;
  witch.dir = 'up';
  if (n === 5 && !b.letter) {
    say('Something is tucked inside the hollow…', 2.4);
    b.letter = dayKey(); persist();
    G.busy = true;
    setTimeoutGame(() => letterCard(true), 2.2);
    return;
  }
  if (n === 5 && night() && i % 3 === 0) return say('Theo\'s lanterns glow in its branches. The petals look silver in the dark.');
  if (n < 5 && bloomMerit() > n && i % 2) return say('It looks like it wants to grow. Maybe tonight…');
  if (n < 5 && bloomMerit() <= n && i % 3 === 0) return say('Something tiny is snoring in the roots. Shh…');
  say(BLOOM[n].look[i % 2 ? 0 : 1]);
}
const _zoneTitle = zoneTitle;
zoneTitle = function (id) { _zoneTitle(id); G.calm = Math.max(G.calm || 0, G.t + 3.4); };   // it waits for the place's name to fade
const _lookAt = lookAt;
lookAt = function (s) { if (s.id === 'green_tree' && save && Z.everbloom) { bloomLook(); return; } _lookAt(s); };
// shimmering as it grows; at full size, the odd twinkle in its crown, and a glint in the hollow till she looks
function bloomItems(items, t) {
  if (!Z.everbloom || !save) return;
  const b = bloomOf(), st = Z.everbloom.stages[b.shown], fx = G.bloomFx;
  if (fx && G.t > fx.at - .2) {
    const k = G.t - fx.at;
    if (k > 2.6) G.bloomFx = null;
    else items.push([1e6, () => {
      for (let i = 0; i < 14; i++) {
        const ph = k * 1.3 - i * .09;
        if (ph < 0 || ph > 1) continue;
        const a = i * 2.4, rr = (fx.w * .42) * (.35 + .65 * ((i * 37) % 10) / 10);
        const x = fx.x + Math.cos(a) * rr, y = fx.base - 6 - (fx.base - fx.top) * (.15 + .7 * ((i * 53) % 10) / 10) - ph * 10;
        drawSparkle(x, y, (ph * 1.4 + i * .1) % .85, true);
      }
    }]);
  }
  if (b.shown === 5 && st.lanterns) {
    const spots = st.lanterns.concat([[st.x + 40, st.y + 30], [st.x + 150, st.y + 26], [st.x + 98, st.y + 12], [st.x + 70, st.y + 56], [st.x + 128, st.y + 60]]);
    const tick = Math.floor(t / 1.1), ph = (t % 1.1) / 1.1 * .85, [x, y] = spots[(tick * 7) % spots.length];
    items.push([st.base + .5, () => drawSparkle(x + (tick % 3) - 1, y - 4, ph, true)]);
  }
  if (st.hollow && b.shown === 5 && !b.letter) {
    const ph = t % 2.2;
    if (ph < .85) items.push([st.base + .6, () => drawSparkle(st.hollow[0], st.hollow[1], ph, true)]);
  }
}
// the journal's page for it: each chapter she's seen, and the letter once she's found it
function bloomLog() {
  const b = bloomOf();
  const rows = [];
  for (let n = 1; n <= b.shown; n++)
    rows.push(`<div class="chapter"><div class="pic">${fitImg('eb_' + n, 64, 58)}</div><div><b>${BLOOM[n].title}</b><small>${BLOOM[n].tale}</small></div></div>`);
  if (b.shown < 5) rows.push(`<div class="chapter"><div class="pic">${img('heart_empty', .9)}</div><div><b>What comes next?</b><small>${bundleNote()}</small></div></div>`);
  return `<p class="lede">The tree in the middle of the ranch, the one it's named for.</p>${rows.join('')}` +
    (b.letter ? `<h4>The letter in the hollow</h4>${letterHtml()}` : '');
}
