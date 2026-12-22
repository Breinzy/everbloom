'use strict';
// The mine's lost friends: one on the seventh floor of each depth, in a den of
// its own (a floor laid by hand, mine.js), each won round with a little game of
// its own. Home, it lives in the habitat it loves (the bat pup and the mole in
// the grotto, ranch.js), or waits in the cabin till she has one; it's cared for
// like any friend at the ranch, and gives back the same way.
//
// The bat pup (floor 7, the Mossy Hollows): it hangs from a root, shaking, too
// scared to come down. She lays the blanket with something sweet on it, turns
// her lantern down low, and keeps still: each quiet moment it flutters a little
// lower, and a fidget sends it back up a step. (Nothing to bring: a handful of
// berries from her pocket will do.) On the blanket it eats, and comes
// home in her hood. By day it sleeps upside down in the grotto's hollow; at night
// it flits about. Its gift is seeds from its midnight feasts; its help, the fruit
// in the garden grows a little faster.
//
// The mole (floor 17, the Old Workings): it tunnels round and round under a ring of
// molehills, popping up for a frightened peek. She watches the ridge in the earth and
// sets a worm by the hill it's heading for; three found, and it follows a trail of
// worms to her boots. It lives in the grotto's molehills (or the moving boxes in the
// cabin); its gift is whatever it pushes up (a geode, mostly), and its help, softer
// soil for the radishes and carrots.
//
// The axolotl (floor 27, the Crystal Caves): lost in a pool lit from underneath, too
// shy to come near. She drops a bloodworm in the water just in front of its nose,
// where it's looking, and it swims to it; three, each a little nearer the bank, and
// it swims right into her jar. It bobs about in the lily pond with just its smile
// showing (or walks the sand in the kitchen aquarium); its gift is something pretty
// from the bottom of the pond, and its help, a livelier pond: rarer fish bite there.
//
// The tortoise hatchling (floor 37, the Ember Deep): it crept into a warm nook after
// the heat, and a fall of rocks shut it in. It pops its head in at the least thing.
// She kneels at the rocks and eases them aside one at a time, but only while its head
// is out and it can see she's helping; a rattle while it's tucked in only means a
// longer wait. Five, and it plods out to her boot. It basks on the sand in the sunny
// grove (or on the hearthstones by the fire); its gift is something warm it found
// pottering about, and its help, it nibbles the weeds round the sunniest crops.
//
// The snow leopard cub (floor 47, the Frost Vaults): playing hide-and-seek among five
// pillars of ice, all on its own. Its fat spotty tail gives it away: she taps the pillar
// it flicks out from, and it peeks out, thrilled, and dashes off to hide again (and,
// from the third, sneaks between pillars, with a puff of snow). Five, and it creeps out
// and pounces on her boots. It sits by the frost pool, pouncing at snowflakes (or curls
// up on the rug in the cabin); its gift is something it found, batting about in the
// snow, and its help, the frost wisps' breath can't chill her any more.
// Loaded after mineart.js; shares the page's globals.

// ------------------------------------------------------------------ the art (tools/art/world/minefriends.py)
const MFR = {rects: null, sheet: -1};
Promise.all([loadImage('wild/minefriends.png'), fetch('wild/minefriends.json').then(r => r.json())])
  .then(([i, j]) => { MFR.rects = j; MFR.sheet = SHEETS.push(i) - 1; })
  .catch(e => console.error(e));
// its sprites, in a zone's own list, once the sheet's in
function mfArt(zone) {
  if (!MFR.rects || !zone || !zone.sprites) return false;
  if (!zone.sprites.mf_blanket) for (const [n, r] of Object.entries(MFR.rects)) zone.sprites[n] = r.concat(MFR.sheet);
  return true;
}

// ------------------------------------------------------------------ who they are
const MF = {
  batpup: {floor: 7, name: 'Bat pup', icon: 'a_batpup', where: 'the mine, floor 7',
    fav: ['peach', 'plum', 'honeymelon'], pet: 'It wraps its wings round your finger and squeaks, very softly.',
    home: 'Sleeps upside down in the grotto’s hollow, and flits about at night.',
    wait: 'Hangs among the drying herbs in the kitchen, waiting for a grotto of its own.',
    cabin: {x: 142, base: 229}, likes: 'Fruit is its favourite.',
    todo: () => 'Too scared to come down off its root on floor 7. Lay the blanket, turn your lantern down, and keep still.'},
  mole: {floor: 17, name: 'Mole', icon: 'a_mole', where: 'the mine, floor 17',
    fav: ['truffle', 'carrot', 'radish'], pet: 'It sniffs your hand all over with its pink nose, then leans its whole weight on your thumb.',
    home: 'Lives in the grotto’s molehills, and pops up to say hello.',
    wait: 'Has made a nest in the moving boxes, waiting for a grotto of its own.',
    cabin: {x: 150, base: 356}, likes: 'Carrots and radishes are its favourites, and a truffle is a feast.',
    todo: () => 'Tunnelling round and round under floor 17. Watch the ridge in the earth, and set a worm by the molehill it’s heading for.'},
  axolotl: {floor: 27, name: 'Axolotl', icon: 'a_axolotl', where: 'the mine, floor 27',
    fav: ['anyfish'], pet: 'It noses your fingertip, frills fluttering, and smiles its enormous smile.',
    home: 'Bobs about in the lily pond with just its smile showing.',
    wait: 'Is staying in the kitchen aquarium, walking the sand, waiting for a lily pond of its own.',
    cabin: {x: 171, base: 307}, likes: 'Any little fish is its favourite.',
    todo: () => 'Lost in a crystal pool on floor 27. Drop a bloodworm in the water just in front of its nose, where it’s looking.'},
  tortoise: {floor: 37, name: 'Tortoise hatchling', icon: 'a_tortoise', where: 'the mine, floor 37',
    fav: ['strawberry', 'pumpkin', 'sunflower'], pet: 'It stretches its neck right out for a scratch under the chin, and shuts its eyes.',
    home: 'Basks on the warm sand in the sunny grove, and potters about after the sun.',
    wait: 'Basks on the warm hearthstones by the fire, waiting for a sunny grove of its own.',
    cabin: {x: 178, base: 101}, likes: 'Strawberries are its favourite, and it would do anything for a bite of pumpkin or a sunflower.',
    todo: () => 'Shut in a warm nook on floor 37. Ease the rocks aside one at a time, but only while its head is out, so it can see you’re helping.'},
  snowleopard: {floor: 47, name: 'Snow leopard cub', icon: 'a_snowleopard', where: 'the mine, floor 47',
    fav: ['skewer', 'stew', 'anyfish'], pet: 'It wraps its enormous tail round your wrist, and chews your sleeve, very gently.',
    home: 'Sits by the frost pool, pouncing at snowflakes, and curls up in its tail at night.',
    wait: 'Curls up on the rug upstairs in the cabin, waiting for a frost pool of its own.',
    cabin: {x: 92, base: 152}, likes: 'A skewer is its favourite, and it would never say no to a bowl of stew, or a fish.',
    todo: () => 'Playing hide-and-seek among the ice pillars on floor 47. Watch for its tail flicking out, and tap that pillar.'},
};
for (const [k, F] of Object.entries(MF)) {
  ANIMALS[k] = {name: F.name, where: F.where, icon: F.icon};
  CARE[k] = {fav: F.fav, pet: F.pet};
}
VOICE.batpup = VOICE.mole = VOICE.axolotl = 'squeak';
VOICE.tortoise = 'huff';
VOICE.snowleopard = 'mrrp';
const mfS = () => save.mf || (save.mf = {paid: {}});
// what a bat pup likes on its blanket: anything sweet, cheapest first
const BAT_SWEET = ['berries', 'apple', 'pear', 'strawberry', 'plum', 'peach', 'dewberry', 'honeymelon'];

// ------------------------------------------------------------------ where each lives
// its own place in the habitat it loves (the first patch of that kind she made), or null
function mfSlot(k) {
  const kind = MINE_HAB[k];
  for (const p of save.habOrder) {
    if (save.habitats[p] !== kind) continue;
    const L = LAYERS[kind];
    if (!L || !L.data) return null;
    const s = L.data.patches[p].slots.find(s => s.who === k);
    return s ? Object.assign({patch: p}, s) : null;
  }
  return null;
}
// where it is in the zone she's in, if it's here
function mfHere(k) {
  if (!save || !rescued(k)) return null;
  const s = mfSlot(k);
  if (s) return G.zone === 'home' ? s : null;
  return G.zone === 'cabin' ? MF[k].cabin : null;
}
const _whereIsMF = whereIs;
whereIs = function (k) { if (!MF[k]) return _whereIsMF(k); const s = mfHere(k); return s ? [s.x, s.base] : [witch.x, witch.y]; };
const _nxWhereMF = nxWhere;
nxWhere = function (k) { if (!MF[k]) return _nxWhereMF(k); const s = mfSlot(k); return s ? [s.x, s.base] : null; };

// ------------------------------------------------------------------ the bat pup's den: floor 7
// A cave in two rooms: the rope comes down into the top one; a root hangs from the
// rock between them, over the bottom one, and the bat pup hangs from its end.
const BAT = {root: [184, 160], hang: [184, 214], blanket: [184, 240], lay: [184, 256], wait: [150, 268],
  caps: [[168, 183], [173, 185], [199, 184]]};                 // glowcaps at the foot of the rock: enough light to see it by, lantern down
const MF_CAP = mnGrid(MN_MUSH, MN_MUSH_PAL, 5, 4);
// how it comes down: from the root, in smaller and lower loops, to the blanket
const BAT_LV = [null, {y: 214, h: 27, rx: 22, ry: 7}, {y: 226, h: 18, rx: 15, ry: 5}, {y: 234, h: 9, rx: 8, ry: 3}, {y: 240, h: 0, rx: 0, ry: 0}];
const MFB = {laid: null};                     // the blanket, once she's laid it, with what's on it
MN_DEN.batpup = {
  floor: 7, title: 'something squeaks in the dark',
  glows: [[186, 192, 44, .2, '190,250,170']],
  plan: [
    '################',
    '################',
    '#####..R..######',
    '###..........###',
    '##..o..........#',
    '##.......o.....#',
    '#..o...........#',
    '#..........o...#',
    '##.............#',
    '###..o...#######',
    '####....########',
    '###............#',
    '##.............#',
    '#..............#',
    '#..o...........#',
    '##.............#',
    '##..........o..#',
    '#...o..........#',
    '#.......>......#',
    '##..o.......o.##',
    '###..........###',
    '################',
    '################',
  ],
  hello(m) {
    if (mgOn('batpup')) return;
    bubble('Squeak?', BAT.hang[0], BAT.hang[1] - 28, 1.6);
    mnFX('squeak', {x: BAT.hang[0], y: BAT.hang[1], k: .7});
    if (!save.met.includes('batpup')) setTimeoutGame(() => { if (!mgOn('batpup')) say('Something squeaked. Up in the roots, down the bottom of the cave…', 3.2); }, 1.8);
  },
  tap(m, x, y) {
    if (rescued('batpup')) return false;
    const [rx, ry] = BAT.root;
    if (!(Math.abs(x - rx) < 12 && y > ry - 4 && y < BAT.hang[1] + 6) && !(MFB.laid && Math.hypot(x - BAT.blanket[0], y - BAT.blanket[1] + 3) < 14)) return false;
    batMeet();
    return true;
  },
  items(m, items, t) {
    if (!mfArt(Z)) return;
    const [rx, ry] = BAT.root;
    items.push([BAT.hang[1] - 30, () => feet('bat_root', rx, ry + 33)]);
    items.push([186, () => { for (const [x, y] of BAT.caps) ctx.drawImage(MF_CAP, x - 2, y - 3); }]);
    if (MFB.laid) items.push([BAT.blanket[1] - 6, () => {
      feet('mf_blanket', BAT.blanket[0], BAT.blanket[1]);
      const G_ = mgOn('batpup') && MG;
      if (!(G_ && G_.ate && G.t - G_.ate > 3.4)) giftIcon(ITEMS[MFB.laid] ? ITEMS[MFB.laid].icon : MFB.laid, BAT.blanket[0] + 6, BAT.blanket[1] - 2);
    }]);
    if (rescued('batpup')) return;
    if (mgOn('batpup')) { MG.items(items, t); return; }
    const blink = (t % 3.3) < .16, shiver = Math.round(Math.sin(t * 31) * .6);
    items.push([BAT.hang[1] - 29, () => feet(blink ? 'bat_hang_closed' : 'bat_hang_teary', BAT.hang[0] + shiver, BAT.hang[1])]);
  },
};
// she taps it, or its root: says hello, then (with something sweet) lays the blanket and steps back
function batMeet() {
  if (mgOn('batpup')) return;
  const first = !save.met.includes('batpup'), paid = mfS().paid.batpup;
  const fruit = paid || 'berries';                                 // a handful of berries from her pocket: nothing's spent
  walkTo(BAT.lay[0], BAT.lay[1], () => {
    witch.dir = 'up';
    if (first) tracked('batpup', 'A bat pup on floor 7 of the mine, too scared to come down off its root.');
    MFB.laid = fruit;
    mnFX('rustle', {x: BAT.blanket[0], y: BAT.blanket[1], k: .6});
    say(`${first ? 'A bat pup, hanging on by its toes! ' : ''}She spreads the blanket under it, with ${fruit === 'berries' ? 'a handful of berries' : (/^[aeiou]/.test(fruit) ? 'an ' : 'a ') + lc(itemName(fruit, 1))} in the middle. Then, quietly, a few steps back.`, 3.6);
    setTimeoutGame(() => walkTo(BAT.wait[0], BAT.wait[1], () => { faceToward(witch, BAT.hang[0] - witch.x, BAT.hang[1] - witch.y); batGame(); }), 2.2);
  });
}
// where the pup is in its flight at a level, at time t: [x, ground y, height]
function batAt(L, t, ph) {
  const a = t * 2.6 + ph;
  return [BAT.hang[0] + Math.cos(a) * L.rx, L.y + Math.sin(a) * L.ry, L.h + Math.sin(t * 5.1) * (L.h ? 1.5 : 0)];
}
function batGame() {
  const quiet = 2.3;
  mgStart({k: 'batpup', need: 4, how: 'Your lantern is too bright for it. Tap yourself to turn it down.', cu: {live: [124, 176, 96, 100], place: 'The Mossy Hollows', cast: ['witch']},
    lit: true, still: G.t, lv: 0, from: 0, at: G.t, ph: 0, ate: 0, nag: 0,
    tap(x, y) {
      const me = Math.abs(x - witch.x) < 12 && y > witch.y - 40 && y < witch.y + 4;
      if (this.ate) return;
      if (me && this.lit) {
        this.lit = false; this.still = G.t; MN_LAMP.to = .28;
        mnFX('tuck', {x: witch.x, y: witch.y});
        this.how = 'Keep very still, and let it come to you.'; mgHint();
        mgSay('Down low… there. Now, still as a stone.', 2.6);
        return;
      }
      if (me) { mgSay('Low and soft. It doesn’t like the light.', 2); return; }
      this.still = G.t;
      if (this.lit) { mgSay('It squints at your lantern and hides behind its wings.', 2.4); return; }
      if (this.lv > 1) {
        this.go(this.lv - 1);
        mnFX('flap', {x: BAT.hang[0], y: BAT.hang[1], k: .7});
        mgSay(pickOne(['She shifts her feet. Flap flap flap: back up it goes.', 'A pebble crunches underfoot. It flits back up.', 'Oops. Too fidgety: up it goes again.']), 2.4);
      } else mgSay('Shh. It’s watching you…', 1.8);
    },
    go(lv) {
      const now = this.pos(G.t);
      this.from = now; this.lv = lv; this.at = G.t; this.n = lv; mgHint();
    },
    // where it is now: on the root, easing between loops, or on the blanket
    pos(t) {
      if (this.lv === 0) return null;
      const L = BAT_LV[this.lv], to = batAt(L, t, this.ph), k = Math.min(1, (t - this.at) / 1.1), e = k * k * (3 - 2 * k);
      const from = this.from || [BAT.hang[0], BAT.hang[1] - 8, 12];
      return [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, from[2] + (to[2] - from[2]) * e];
    },
    tick() {
      if (this.ate) return;
      if (this.lit && !this.nag && G.t - this.t > 7) { this.nag = 1; mgSay('It squints at the light. Tap yourself to turn your lantern down.', 3); }
      if (this.lit || G.t - this.still < quiet || G.t - this.at < 1.2) return;
      this.still = G.t;
      if (this.lv === 0) mgSay('It lets go of the root!', 2);
      this.go(this.lv + 1);
      mnFX('flap', {x: BAT.hang[0], y: BAT.hang[1], k: .6});
      if (this.lv === 4) this.land();
    },
    land() {
      this.ate = G.t;
      setTimeoutGame(() => { mnFX('munch', {x: BAT.blanket[0], y: BAT.blanket[1]}); }, 1.2);
      setTimeoutGame(() => { mnFX('munch', {x: BAT.blanket[0], y: BAT.blanket[1], k: .8}); say('Nom, nom, nom. Its whole face is in it.', 2.6); }, 2.1);
      setTimeoutGame(() => { heartsAt(BAT.blanket[0], BAT.blanket[1] - 24); mnFX('squeak', {x: BAT.blanket[0], y: BAT.blanket[1]}); }, 3.6);
      setTimeoutGame(() => { MN_LAMP.to = 1; mgEnd(); mfRescue('batpup'); }, 5);
    },
    items(items, t) {
      if (this.lv === 0) {                                       // on the root, peeking out at her
        const look = this.lit ? ((t % 2.1) < .2 ? 'bat_hang_closed' : 'bat_hang_teary') : (t % 3.1) < .14 ? 'bat_hang_closed' : 'bat_hang_open';
        items.push([BAT.hang[1] - 29, () => feet(look, BAT.hang[0] + (this.lit ? Math.round(Math.sin(t * 31) * .6) : 0), BAT.hang[1])]);
        return;
      }
      const p = this.pos(G.t), eating = this.ate && G.t - this.ate > 1;
      if (eating || (this.lv === 4 && G.t - this.at > 1.1)) {      // down on the blanket, tucking in
        const munch = Math.floor(t * 5) % 2, k = G.t - this.ate;
        items.push([BAT.blanket[1] + 1, () => feet(k > 3.4 ? 'bat_joy' : munch ? 'bat_closed' : 'bat_joy', BAT.blanket[0] - 3, BAT.blanket[1] - 1 - (munch && k < 3.4 ? 1 : 0))]);
        return;
      }
      const [x, gy, h] = p, beat = ['up', 'mid', 'down', 'mid'][Math.floor(t * 11) % 4];
      items.push([gy, () => {
        footShadow(x, gy, 6, 1.6, 0, .18);
        feet(`bat_fly_${beat}${this.lv >= 3 ? '_joy' : ''}`, x, gy - h);
      }]);
    },
    abort() { MN_LAMP.to = 1; },
  });
}

// ------------------------------------------------------------------ the mole's den: floor 17
// A patch of soft earth in the old workings, five molehills round it in a ring, and
// a ridge in the ground going round and round between them: a mole pup, tunnelling
// in circles, too frightened to come up for more than a peek. She stands back with a
// handful of worms from the damp earth, and sets one by the molehill it's heading
// for, before it pops up. Three found and it trusts her: it follows a little trail of
// worms right up to her boots.
const MOLE = {c: [128, 164], rx: 46, ry: 28, stand: [128, 230]};
MOLE.hills = Array.from({length: 5}, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
  return [Math.round(MOLE.c[0] + Math.cos(a) * MOLE.rx), Math.round(MOLE.c[1] + Math.sin(a) * MOLE.ry)];
});
const moleAng = i => -Math.PI / 2 + ((i % 5) + 5) % 5 * Math.PI * 2 / 5;
// where the ridge is, going from one hill to another (a hop round the ring, or across it), k from 0 to 1
function moleWay(from, step, k) {
  const e = k * k * (3 - 2 * k), [ax, ay] = MOLE.hills[from], [bx, by] = MOLE.hills[(from + step + 10) % 5];
  if (Math.abs(step) !== 1) return [ax + (bx - ax) * e, ay + (by - ay) * e + Math.sin(e * Math.PI) * 6];
  const a = moleAng(from) + step * e * Math.PI * 2 / 5;
  return [MOLE.c[0] + Math.cos(a) * MOLE.rx, MOLE.c[1] + Math.sin(a) * MOLE.ry];
}
// the ridge in the earth: the tunnel it's pushing along, a raised line of fresh
// earth from the molehill it left, and loose crumbs flicked up at its nose
function moleRidge(items, from, step, k, dur, t) {
  const [x, y] = moleWay(from, step, k);
  items.push([y - 1, () => {
    const n = Math.max(2, Math.ceil(k * 30));
    for (let j = 0; j <= n; j++) {
      const kk = k * j / n;
      if (kk < .12) continue;                             // not up the side of the hill it left
      const [tx, ty] = moleWay(from, step, kk), X = Math.round(tx), Y = Math.round(ty);
      ctx.globalAlpha = .9;
      ctx.fillStyle = '#3e2c24'; ctx.fillRect(X - 2, Y + 1, 5, 1);
      ctx.fillStyle = '#7a5a44'; ctx.fillRect(X - 2, Y, 5, 1);
      ctx.fillStyle = '#a27c5c'; ctx.fillRect(X - 1, Y - 1, 3, 1);
    }
    ctx.globalAlpha = 1;
    const hop = Math.abs(Math.sin(t * 9)) > .7 ? 1 : 0;
    feet('mole_bump', x + Math.round(Math.sin(t * 40) * .6), y + 2 - hop);
    for (let j = 0; j < 4; j++) {                       // crumbs flicked up as it shoves through
      const p = (t * 2.4 + j / 4) % 1, side = j % 2 ? 1 : -1;
      const cx = x + side * (2 + p * 6), cy = y - 4 - Math.sin(p * Math.PI) * 8;
      dot(cx, cy, j % 2 ? '#c49a72' : '#9a7454'); dot(cx + 1, cy, j % 2 ? '#9a7454' : '#6e5040');
    }
  }]);
}
// a molehill, or the mole popped up out of it
function moleHill(items, i, look, t, shake) {
  const [x, y] = MOLE.hills[i];
  items.push([y, () => {
    const dx = shake ? Math.round(Math.sin(t * 55) * .9) : 0;
    feet(look || (i % 2 ? 'mole_hill_b' : 'mole_hill'), x + dx, y);
    if (shake && (t * 7) % 1 < .5) for (let j = 0; j < 3; j++) dot(x - 8 + ((j * 7 + Math.floor(t * 9)) % 17), y - 9 - ((j + Math.floor(t * 9)) % 3), j % 2 ? '#98705a' : '#6e5040');
  }]);
}
// before she's met it: round and round it goes, and every so often a frightened peek
function moleIdle(t) {
  const P = 9.4, k = Math.floor(t / P), ph = t % P, start = (k * 2) % 5;
  if (ph < 6.6) return {mode: 'way', from: (start + Math.floor(ph / 2.2)) % 5, k: (ph % 2.2) / 2.2};
  const at = (start + 3) % 5;
  return {mode: ph < 7.1 ? 'rise' : ph < 8.7 ? 'up' : 'gone', at};
}
MN_DEN.mole = {
  floor: 17, title: 'the ground is moving', tracks: 0,
  glows: [[128, 160, 78, .14, '255,214,160']],
  plan: [
    '################',
    '################',
    '######..R..#####',
    '####.........###',
    '###...........##',
    '##..o.......o..#',
    '##.............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '##.............#',
    '##.............#',
    '#..............#',
    '#..o........o..#',
    '##.............#',
    '##...o..>....o.#',
    '###..........###',
    '################',
    '################',
    '################',
  ],
  hello(m) {
    if (mgOn('mole')) return;
    mnFX('crumble', {x: MOLE.c[0], y: MOLE.c[1], k: .6});
    if (!save.met.includes('mole')) setTimeoutGame(() => { if (!mgOn('mole')) say('The ground over there is… moving? Round and round, in a ring of molehills.', 3.2); }, 1.2);
  },
  tap(m, x, y) {
    if (rescued('mole')) return false;
    if (Math.hypot((x - MOLE.c[0]) / 1.25, y - MOLE.c[1]) > 52) return false;
    moleMeet();
    return true;
  },
  items(m, items, t) {
    if (!mfArt(Z)) return;
    items.push([-1e4, () => feet('mole_patch', MOLE.c[0], MOLE.c[1] + 43)]);
    if (rescued('mole')) { MOLE.hills.forEach((h, i) => moleHill(items, i, null, t, false)); return; }
    if (mgOn('mole')) { MG.items(items, t); return; }
    const s = moleIdle(t);
    MOLE.hills.forEach((h, i) => {
      if (s.mode === 'up' && s.at === i) moleHill(items, i, (t % 1.7) < .15 ? 'mole_up_closed' : 'mole_up_teary', t, false);
      else moleHill(items, i, null, t, s.mode === 'rise' && s.at === i);
    });
    if (s.mode === 'way') moleRidge(items, s.from, 1, s.k, 2.2, t);
  },
};
// she taps the ring: walks round to the bottom of it, and (the first time) looks
function moleMeet() {
  if (mgOn('mole')) return;
  const first = !save.met.includes('mole');
  walkTo(MOLE.stand[0], MOLE.stand[1], () => {
    witch.dir = 'up';
    if (first) tracked('mole', 'A mole pup on floor 17 of the mine, tunnelling round and round, too frightened to come up.');
    mnFX('dig', {x: witch.x, y: witch.y, k: .6});
    say(first ? 'A mole pup! It pops up, sees her, and dives straight back down. She scoops a few worms out of the soft earth… maybe if one’s waiting for it?'
              : 'She scoops a few more worms out of the damp earth, and watches the ground.', first ? 4.2 : 2.6);
    setTimeoutGame(() => moleGame(), first ? 3.4 : 1.6);
  });
}
function moleGame() {
  const TUN = [2.9, 2.5, 2.2], RISE = 1, UP = 2.1, EAT = 2.6;
  [[pup, -20], [tag, 20]].forEach(([d, dx]) => {           // the pups sit by her, out of the ring
    if (!d || d.hidden) return;
    const at = nearestFree(witch.x + dx, witch.y + 4);
    if (at) { d.x = at[0]; d.y = at[1]; d.path = []; d.v = 0; d.dir = 'up'; }
  });
  mgStart({k: 'mole', need: 3, how: 'Watch the ridge in the earth. Tap the molehill it’s heading for, to set a worm by it.', cu: {live: [MOLE.c[0] - 61, MOLE.c[1] - 58, 122, 100], place: 'The Old Workings'},
    at: 0, step: 1, ph: 'way', t0: G.t, worm: null, ate: 0, nag: 0, done: 0,
    dur() { return {way: TUN[Math.min(this.n, 2)] * (Math.abs(this.step) > 1 ? .85 : 1), rise: RISE, up: UP, eat: EAT, down: .5}[this.ph]; },
    to() { return (this.at + this.step + 10) % 5; },
    next() {                                            // where it tunnels next: round the ring, then either way, then across too
      const opts = this.n === 0 ? [1] : this.n === 1 ? [1, -1] : [1, -1, 2, -2];
      this.step = opts[Math.floor(Math.random() * opts.length)];
      this.ph = 'way'; this.t0 = G.t;
      mnFX('crumble', {x: MOLE.hills[this.at][0], y: MOLE.hills[this.at][1], k: .4});
    },
    tap(x, y) {
      if (this.done) return;
      let best = -1, bd = 24;
      MOLE.hills.forEach(([hx, hy], i) => { const d = Math.hypot(x - hx, (y - hy + 5) * 1.3); if (d < bd) { bd = d; best = i; } });
      if (best < 0) { if (Math.hypot(x - MOLE.c[0], y - MOLE.c[1]) < 50) mgSay('Tap a molehill to set a worm by it.', 1.8); return; }
      const up = (this.ph === 'up' || this.ph === 'eat') && this.to() === best;
      if (up && this.ph === 'up') {                     // right on top of it: too much
        this.ph = 'down'; this.t0 = G.t; this.at = this.to();
        mnFX('crumble', {x: MOLE.hills[best][0], y: MOLE.hills[best][1], k: .5});
        mgSay('Too close! It ducks back down. Set the worm before it pops up.', 2.6);
        return;
      }
      if (up) return;
      if (this.worm && this.worm.at === best) return;
      const [hx, hy] = MOLE.hills[best];
      this.worm = {at: best, t: G.t, from: [witch.x + 4, witch.y - 18], x: hx + 11, y: hy + 3};
      faceToward(witch, hx - witch.x, hy - witch.y);
      mnFX('toss', {x: hx, y: hy, k: .7});
    },
    tick() {
      if (this.done) return;
      const k = (G.t - this.t0) / this.dur();
      if (!this.nag && !this.worm && G.t - this.t > 9) { this.nag = 1; mgSay('Watch where the ridge is going, and tap the molehill it’s heading for.', 3); }
      if (k < 1) return;
      const to = this.to();
      if (this.ph === 'way') { this.ph = 'rise'; this.t0 = G.t; mnFX('crumble', {x: MOLE.hills[to][0], y: MOLE.hills[to][1], k: .7}); return; }
      if (this.ph === 'rise') {
        this.t0 = G.t;
        const landed = this.worm && this.worm.at === to && G.t - this.worm.t > .45;
        mnFX('pop', {x: MOLE.hills[to][0], y: MOLE.hills[to][1], k: .5});
        if (landed) {
          this.ph = 'eat'; this.ate = G.t;
          setTimeoutGame(() => mnFX('munch', {x: MOLE.hills[to][0], y: MOLE.hills[to][1]}), .4);
          setTimeoutGame(() => mnFX('munch', {x: MOLE.hills[to][0], y: MOLE.hills[to][1], k: .8}), 1.2);
        } else {
          this.ph = 'up';
          mnFX('squeak', {x: MOLE.hills[to][0], y: MOLE.hills[to][1], k: .5});
          if (Math.random() < .5) mgSay(pickOne(['It peeks out, sniffs… no worm here. Down it goes.', 'A pink nose, a sniff, and gone again.', 'Nothing here for it. It dives.']), 2);
        }
        return;
      }
      if (this.ph === 'eat') {
        this.worm = null; this.n++; mgHint();
        heartsAt(MOLE.hills[to][0], MOLE.hills[to][1] - 18, 2);
        if (this.n >= this.need) { this.finale(to); return; }
        mgSay(['It gobbles it up, and looks at her for a moment before it dives. Again!', 'Another! It looks a little braver this time.'][this.n - 1], 2.6);
        this.ph = 'down'; this.t0 = G.t; this.at = to;
        return;
      }
      if (this.ph === 'up') { this.ph = 'down'; this.t0 = G.t; this.at = to; mnFX('dig', {x: MOLE.hills[to][0], y: MOLE.hills[to][1], k: .4}); return; }
      if (this.ph === 'down') this.next();
    },
    // three found: she lays a little trail of worms, and out it comes, all the way to her
    finale(at) {
      this.done = G.t; this.at = at; this.ph = 'out';
      const [hx, hy] = MOLE.hills[at], [sx, sy] = [witch.x, witch.y + 1];
      const ex = sx + (hx < sx ? -12 : 12);
      this.trail = [1, 2, 3].map(j => ({x: hx + (ex - hx) * j / 3.4, y: hy + 6 + (sy - hy - 6) * j / 3.4, gone: 0}));
      this.run = {from: [hx, hy + 6], t: G.t + 2.4};
      say('She lays a little trail of worms, from the molehill to her boots…', 2.6);
      this.trail.forEach((w, j) => setTimeoutGame(() => mnFX('toss', {x: w.x, y: w.y, k: .5}), .3 + j * .35));
      setTimeoutGame(() => { mnFX('crumble', {x: hx, y: hy}); mnFX('squeak', {x: hx, y: hy}); }, 2.2);
      setTimeoutGame(() => this.ending(ex, sy), 2.4 + 3 * 1.25 + .4);
    },
    // where it is, out on the floor: scurrying from worm to worm, a stop at each to eat
    runAt(t) {
      const R = this.run, pts = [R.from, ...this.trail.map(w => [w.x, w.y])], seg = 1.25, k = Math.max(0, t - R.t);
      const j = Math.min(pts.length - 2, Math.floor(k / seg)), f = Math.min(1, (k - j * seg) / (seg * .55));
      const [ax, ay] = pts[j], [bx, by] = pts[j + 1];
      const eating = f >= 1 && k < (pts.length - 1) * seg;
      if (eating && !this.trail[j].gone) { this.trail[j].gone = G.t; mnFX('munch', {x: bx, y: by, k: .6}); }
      return {x: ax + (bx - ax) * f, y: ay + (by - ay) * f, moving: f < 1, eating, flip: bx < ax};
    },
    ending(x, y) {
      this.home = {x, y, t: G.t};
      faceToward(witch, x - witch.x, y - witch.y);
      heartsAt(x, y - 20);
      mnFX('squeak', {x, y});
      say('It sniffs her boot, and sits right down on it. Found you.', 2.8);
      setTimeoutGame(() => { mgEnd(); mfRescue('mole'); }, 2.6);
    },
    items(items, t) {
      const to = this.to();
      MOLE.hills.forEach((h, i) => {
        if (this.ph === 'rise' && i === to) moleHill(items, i, null, t, true);
        else if (this.ph === 'up' && i === to) moleHill(items, i, (t % 1.3) < .14 ? 'mole_up_closed' : G.t - this.t0 < .5 ? 'mole_up_teary' : 'mole_up_open', t, false);
        else if (this.ph === 'eat' && i === to) moleHill(items, i, G.t - this.t0 > EAT - .8 ? 'mole_up_joy' : Math.floor(t * 5) % 2 ? 'mole_up_munch' : 'mole_up_closed', t, false);
        else moleHill(items, i, null, t, false);
      });
      if (this.ph === 'way') moleRidge(items, this.at, this.step, Math.min(1, (G.t - this.t0) / this.dur()), this.dur(), t);
      // the worm: in the air, or wriggling by its molehill
      const w = this.worm;
      if (w && !(this.ph === 'eat' && w.at === to && G.t - this.t0 > .3)) {
        const k = Math.min(1, (G.t - w.t) / .45), x = w.from[0] + (w.x - w.from[0]) * k, y = w.from[1] + (w.y - w.from[1]) * k - Math.sin(k * Math.PI) * 16;
        items.push([k < 1 ? 999 : w.y, () => feet('mf_worm_' + (Math.floor(t * 4) % 2), x, y)]);
      }
      if (this.trail) {
        for (const tw of this.trail) if (!tw.gone) items.push([tw.y, () => feet('mf_worm_' + (Math.floor(t * 4 + tw.x) % 2), tw.x, tw.y)]);
        if (this.home) { const h = this.home; items.push([h.y + 2, () => feet(G.t - h.t > 1 ? 'mole_joy' : 'mole_open', h.x, h.y + 2)]); return; }
        if (G.t < this.run.t) {                         // still down the hole, peeking
          if (G.t > this.run.t - 1.2) MOLE.hills.forEach((h, i) => { if (i === this.at) items.push([h[1] + .5, () => feet('mole_up_joy', h[0], h[1])]); });
          return;
        }
        const r = this.runAt(G.t);
        items.push([r.y + 1, () => {
          footShadow(r.x, r.y + 1, 7, 1.4, 0, .2);
          if (r.moving) feetFlip('mole_run_' + (Math.floor(t * 10) % 2), r.x, r.y + 1, r.flip);
          else feet(Math.floor(t * 5) % 2 ? 'mole_closed' : 'mole_joy', r.x, r.y + 1 - (Math.floor(t * 5) % 2));
        }]);
      }
    },
  });
}

// ------------------------------------------------------------------ the axolotl's den: floor 27
// A pool in the crystal caves, lit from underneath, and something small and pink lost
// in it: an axolotl pup, too shy to come near. She scoops a pinch of bloodworms out of
// the silt at the edge and drops one in the water just in front of its nose, where it's
// looking (a trail of tiny bubbles drifts the way it faces). It swims to each one, and
// each time it settles a little nearer the bank; three, and it swims into her jar.
// Too close and it darts off; behind it, or too far off, and it never sees the worm.
const AXP = {tx: 4, ty: 7, w: 8, h: 5};                       // the pool, in tiles
const AXO = {c: [AXP.tx * MN_T + AXP.w * 8, AXP.ty * MN_T + AXP.h * 8 + .5], rx: 44, ry: 22, stand: [128, 206], bank: [128, 183]};
const AXH = {x: 0, y: 0};                                    // where it is in the kitchen aquarium, for a tap
// in the water: is (x, y) in the pool, with room for a worm to sink?
const axoWet = (x, y) => ((x - AXO.c[0]) / 58) ** 2 + ((y - AXO.c[1]) / 33) ** 2 < 1;
// its mouth, and its middle: where it eats, and what's too close
const axoMouth = a => [a.x + a.dir * 13, a.y + 1];
// the axolotl under the water: a shadow on the bottom, the sprite a little faded,
// and a slow sheen of light across it
// under the water the pool's cyan light washes pink to lilac, so it's drawn a little pinker
const AXO_DEEP = {};
function axoDeep(name, x, base, flip, alpha) {
  const r = Z.sprites[name];
  if (!r) return;
  const [sx, sy, w, h] = r;
  let c = AXO_DEEP[name];
  if (!c) {
    c = AXO_DEEP[name] = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.drawImage(r[4] !== undefined ? SHEETS[r[4]] : atlas, sx, sy, w, h, 0, 0, w, h);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,72,140,.3)'; g.fillRect(0, 0, w, h);
  }
  const X = Math.round(x - w / 2), Y = Math.round(base - h + 1);
  ctx.save(); ctx.globalAlpha = alpha;
  if (flip) { ctx.translate(X + w, Y); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0); } else ctx.drawImage(c, X, Y);
  ctx.restore();
}
function axoUnder(items, a, look, t, alpha = .9) {
  items.push([a.y + 7, () => {
    footShadow(a.x, a.y + 12, 12, 2, 0, .18);
    axoDeep(look, a.x, a.y + 7, a.dir < 0, alpha);
    ctx.globalAlpha = .18; ctx.fillStyle = '#e6fdff';
    for (let j = 0; j < 2; j++) { const yy = Math.round(a.y - 6 + j * 7 + Math.sin(t * 1.3 + j) * 1.5); ctx.fillRect(Math.round(a.x - 12 + ((t * 5 + j * 9) % 8)), yy, 9, 1); }
    ctx.globalAlpha = 1;
  }]);
}
// its head up out of the water: a ripple round it, and the waterline across its chin
function axoUp(items, x, y, look, t) {
  items.push([y + .5, () => {
    const u = (t * .9) % 1;
    ctx.fillStyle = '#e2fdff';
    for (const [lag, al] of [[0, .55], [.5, .35]]) {
      const v = (u + lag) % 1, rx = 13 + v * 9, ry = rx * .32;
      ctx.globalAlpha = (1 - v) * al;
      for (let a = 0; a < Math.PI * 2; a += 1.4 / rx) { const px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; if (py > y - 1 || Math.abs(px - x) > 10) ctx.fillRect(Math.round(px), Math.round(py), 1, 1); }
    }
    ctx.globalAlpha = 1;
    feet(look, x, y);
    ctx.globalAlpha = .7; ctx.fillStyle = '#d4f8ff';
    ctx.fillRect(Math.round(x) - 8, Math.round(y) - 1, 6, 1); ctx.fillRect(Math.round(x) + 1, Math.round(y) - 1, 7, 1);
    ctx.globalAlpha = 1;
  }]);
}
// where it's looking: a few tiny bubbles drifting out ahead of its nose
function axoGaze(items, a, t) {
  const [mx, my] = axoMouth(a);
  items.push([a.y + 7.1, () => {
    for (let j = 0; j < 4; j++) {
      const p = (t * .55 + j / 4) % 1, x = mx + a.dir * (3 + p * 30), y = my - 1 - p * 2 + Math.sin(t * 3 + j * 2) * 1.2;
      ctx.globalAlpha = Math.sin(p * Math.PI) * .9;
      dot(x, y, '#f4feff');
      if (j % 2) dot(x + a.dir, y - 1, '#bdeff6');
    }
    ctx.globalAlpha = 1;
  }]);
}
// before she's met it: it drifts round and round the pool, and every so often comes up
// near the far side for a frightened peek at her
function axoIdle(t) {
  const P = 14, ph = t % P;
  if (ph > 10.2 && ph < 12.6) { const k = Math.floor(t / P); return {up: [AXO.c[0] + Math.sin(k * 2.1) * 30, AXO.c[1] - 16], look: ph - 10.2 < .9 ? 'axo_float_teary' : 'axo_float_open'}; }
  const w = t * .42;
  return {x: AXO.c[0] + Math.sin(w) * 40, y: AXO.c[1] - 4 + Math.sin(w * 2 + 1) * 13, dir: Math.cos(w) >= 0 ? 1 : -1, under: ph >= 12.6};
}
MN_DEN.axolotl = {
  floor: 27, title: 'something pink in the pool',
  plan: [
    '################',
    '################',
    '######..R..#####',
    '####.........###',
    '###...........##',
    '##..o.......o..#',
    '##.............#',
    '#...PPPPPPPP...#',
    '#...PPPPPPPP...#',
    '#...PPPPPPPP...#',
    '#...PPPPPPPP...#',
    '#...PPPPPPPP...#',
    '#..............#',
    '##.............#',
    '##.............#',
    '#..o........o..#',
    '#..............#',
    '##.............#',
    '##...o..>....o.#',
    '###..........###',
    '################',
    '################',
    '################',
  ],
  // the pool: one thing over all its tiles, drawn like the caves' own pools (mineart.js)
  mark(ch, i, x, y, things) {
    if (ch !== 'P' || x !== AXP.tx || y !== AXP.ty) return;
    const cells = [];
    for (let ty = AXP.ty; ty < AXP.ty + AXP.h; ty++) for (let tx = AXP.tx; tx < AXP.tx + AXP.w; tx++) cells.push(ty * this.plan[0].length + tx);
    const p = Object.assign({cells}, AXP);
    things.push({id: 'pool', flat: 1, tiles: cells, x: AXO.c[0], base: (AXP.ty + AXP.h) * MN_T - 2, hit: [AXP.w * MN_T, AXP.h * MN_T], pool: p});
  },
  hello(m) {
    if (mgOn('axolotl')) return;
    mnFX('plip', {x: AXO.c[0], y: AXO.c[1], k: .6});
    if (!save.met.includes('axolotl')) setTimeoutGame(() => { if (!mgOn('axolotl')) say('Something small and pink, drifting about in the pool… was that a smile?', 3.2); }, 1.4);
  },
  tap(m, x, y) {
    if (rescued('axolotl') || !axoWet(x, y)) return false;
    axoMeet();
    return true;
  },
  items(m, items, t) {
    if (!mfArt(Z) || rescued('axolotl')) return;
    if (mgOn('axolotl')) { MG.items(items, t); return; }
    const s = axoIdle(t);
    if (s.up) { axoUp(items, s.up[0], s.up[1], s.look, t); return; }
    if (!s.under) axoUnder(items, s, 'axo_swim_' + [0, 1, 0, 2][Math.floor(t * 5) % 4], t, .8);
  },
};
// she taps the pool: round to the near bank, kneels, and looks
function axoMeet() {
  if (mgOn('axolotl')) return;
  const first = !save.met.includes('axolotl');
  walkTo(AXO.stand[0], AXO.stand[1], () => {
    witch.dir = 'up';
    if (first) tracked('axolotl', 'An axolotl pup on floor 27 of the mine, lost in a crystal pool and too shy to come near.');
    mnFX('plip', {x: AXO.c[0], y: AXO.c[1]});
    say(first ? 'An axolotl pup! It flicks away from her and hangs in the deep end, frills trembling. She scoops a pinch of bloodworms out of the silt at the edge…'
              : 'She scoops a few more bloodworms out of the silt, and kneels by the water.', first ? 4.4 : 2.6);
    setTimeoutGame(() => axoGame(), first ? 3.6 : 1.6);
  });
}
function axoGame() {
  const SWIM = 20, CHASE = 34, DART = 72, EAT = 1.7;
  [[pup, -22], [tag, 22]].forEach(([d, dx]) => {            // the pups sit by her, out of the water
    if (!d || d.hidden) return;
    const at = nearestFree(witch.x + dx, witch.y + 4);
    if (at) { d.x = at[0]; d.y = at[1]; d.path = []; d.v = 0; d.dir = 'up'; }
  });
  mgStart({k: 'axolotl', need: 3, how: 'Drop a bloodworm in the water just in front of its nose, where it’s looking.', cu: {live: [AXO.c[0] - 66, Math.round(AXO.c[1]) - 48, 132, 96], place: 'The Crystal Caves'},
    a: {x: AXO.c[0] + 26, y: AXO.c[1] - 14, dir: -1, mode: 'look', t0: G.t, dur: 3, tx: 0, ty: 0, shy: 0, seen: -9},
    worm: null, done: 0, miss: 0, nag: 0,
    // somewhere new to drift to: a little nearer the bank with every worm
    spot() {
      const a = this.a, y0 = AXO.c[1] - AXO.ry + this.n * 7;
      for (let k = 0; k < 16; k++) {
        const x = AXO.c[0] + (Math.random() * 2 - 1) * AXO.rx, y = Math.min(AXO.c[1] + AXO.ry, y0 + Math.random() * 26);
        if (Math.abs(x - a.x) > 26) return [x, y];
      }
      return [AXO.c[0] - (a.x - AXO.c[0]) * .8, a.y];
    },
    go(mode, tx, ty) { const a = this.a; a.mode = mode; a.tx = tx; a.ty = ty; a.t0 = G.t; if (Math.abs(tx - a.x) > 2) a.dir = tx > a.x ? 1 : -1; },
    // it stops and looks: towards the open water, mostly
    look(secs) {
      const a = this.a;
      a.mode = 'look'; a.t0 = G.t; a.dur = secs || 3.2 + Math.random() * 1.6;
      a.dir = Math.abs(a.x - AXO.c[0]) > 14 ? (a.x < AXO.c[0] ? 1 : -1) : (Math.random() < .5 ? 1 : -1);
    },
    // does it see a worm here? In front of its nose, not too far, and the more she's
    // missed, the wider it looks
    sees(x, y) {
      const a = this.a, [mx, my] = axoMouth(a), dx = (x - mx) * a.dir, dy = Math.abs(y - my), w = 1 + Math.min(this.miss, 4) * .15;
      return dx > -2 && dx < 64 * w && dy < (9 + dx * .45) * w ? 'yes' : dx <= -2 ? 'behind' : 'far';
    },
    tooClose(x, y) { const a = this.a; return Math.hypot(x - (a.x + a.dir * 4), (y - a.y) * 1.3) < 11; },
    tap(x, y) {
      if (this.done) return;
      if (!axoWet(x, y)) { if (Math.hypot(x - AXO.c[0], y - AXO.c[1]) < 80) mgSay('Drop it in the water, just in front of its nose.', 2); return; }
      if (this.worm && !this.worm.sink) return;                // one at a time: it's after that one
      this.worm = {x, y, t: G.t, from: hand(), landed: 0, sink: 0};
      faceToward(witch, x - witch.x, y - witch.y);
      if (witch.dir === 'down') witch.dir = 'up';
      mnFX('toss', {x, y, k: .5});
    },
    tick(dt) {
      if (this.done) { this.finaleTick(dt); return; }
      const a = this.a, w = this.worm;
      if (!this.nag && !w && G.t - this.t > 10) { this.nag = 1; mgSay('See the little bubbles drifting off its nose? That’s the way it’s looking. Drop a worm there.', 3.4); }
      // a worm landing in the water
      if (w && !w.landed && G.t - w.t > .45) {
        w.landed = G.t;
        MA_RIPPLES.push({x: w.x, y: w.y, t: G.t, rx: 7});
        mnFX('plip', {x: w.x, y: w.y, k: .7});
        if (this.tooClose(w.x, w.y)) {
          w.sink = G.t; this.miss++;
          const [tx, ty] = this.spot();
          this.go('dart', tx, ty); a.shy = G.t;
          mnFX('splash', {x: a.x, y: a.y, k: .4});
          mgSay('Too close! It darts away. Drop it a little in front of its nose, not on top of it.', 2.8);
        } else if (a.mode === 'look' || a.mode === 'swim') {
          const s = this.sees(w.x, w.y);
          if (s === 'yes') {
            this.go('chase', w.x - a.dir * 13, w.y - 1);
            a.seen = G.t;                                                  // a little '!' over its head
            mnFX('squeak', {x: a.x, y: a.y, k: .4});
          } else {
            w.sink = G.t; this.miss++;
            mgSay(s === 'behind' ? 'It didn’t see that one: it fell behind it. Drop it where its nose is pointing.' : 'Too far off for it to notice. A little nearer its nose.', 2.8);
          }
        } else { w.sink = G.t; }
      }
      if (w && w.sink && G.t - w.sink > 2.2) this.worm = null;
      // and it moves
      const step = (sp, then) => {
        const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
        if (d <= sp * dt) { a.x = a.tx; a.y = a.ty; then(); return; }
        a.x += dx / d * sp * dt; a.y += dy / d * sp * dt;
      };
      if (a.mode === 'look' && G.t - a.t0 > a.dur) { const [tx, ty] = this.spot(); this.go('swim', tx, ty); }
      else if (a.mode === 'swim') step(SWIM, () => this.look());
      else if (a.mode === 'dart') step(DART, () => this.look(4.2));
      else if (a.mode === 'chase') step(CHASE, () => {
        a.mode = 'eat'; a.t0 = G.t;
        setTimeoutGame(() => { if (this.worm) this.worm = null; mnFX('munch', {x: a.x, y: a.y, k: .7}); }, .25);
        setTimeoutGame(() => mnFX('munch', {x: a.x, y: a.y, k: .5}), .8);
      });
      else if (a.mode === 'eat' && G.t - a.t0 > EAT) {
        this.n++; mgHint();
        heartsAt(a.x, a.y - 16, 2);
        if (this.n >= this.need) { this.finale(); return; }
        mgSay(['It gulps it down, and hangs there a moment, looking right at her. Again!', 'Another! It isn’t darting off any more. It’s nearly at the bank.'][this.n - 1], 2.8);
        this.look(3.6);
      }
    },
    // three: it swims to the shallows by her; she lowers her jar, and in it goes
    finale() {
      const a = this.a;
      this.done = G.t; this.worm = null;
      this.go('home', AXO.bank[0] - 34, AXO.bank[1] - 5);                     // round to the shallows at her left,
      this.jar = {x: AXO.bank[0] - 18, y: AXO.bank[1] + 3, t: G.t};            // where she can be seen doing it
      faceToward(witch, -1, 0);
      say('She kneels at the edge and lowers her jar into the shallows…', 2.8);
      mnFX('plop', {x: this.jar.x, y: this.jar.y, k: .5});
    },
    finaleTick(dt) {
      const a = this.a;
      if (a.mode === 'home') {
        const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
        if (d < 1 && G.t - this.done > 1.6) { a.mode = 'peek'; a.t0 = G.t; mnFX('plip', {x: a.x, y: a.y}); return; }
        if (d >= 1) { a.x += dx / d * Math.min(d, 26 * dt); a.y += dy / d * Math.min(d, 26 * dt); }
      } else if (a.mode === 'peek' && G.t - a.t0 > 1.4) {
        a.mode = 'in'; a.t0 = G.t;
        mnFX('splash', {x: this.jar.x, y: this.jar.y, k: .35});
        MA_RIPPLES.push({x: this.jar.x, y: this.jar.y, t: G.t, rx: 8});
      } else if (a.mode === 'in' && G.t - a.t0 > .9) {
        a.mode = 'held'; a.t0 = G.t;
        const [hx, hy] = hand();
        heartsAt(hx, hy - 12);
        mnFX('squeak', {x: hx, y: hy});
        say('It swims right into her jar, and smiles up at her through the glass. Found you.', 3);
        setTimeoutGame(() => { mgEnd(); mfRescue('axolotl'); }, 2.8);
      }
    },
    items(items, t) {
      const a = this.a, w = this.worm, frame = 'axo_swim_' + [0, 1, 0, 2][Math.floor(t * (a.mode === 'dart' ? 14 : 6)) % 4];
      // the worm: in the air, then wriggling as it sinks (or as it waits to be eaten)
      if (w) {
        if (!w.landed) { const [x, y] = arc(w.from, [w.x, w.y], Math.min(1, (G.t - w.t) / .45), 14); items.push([999, () => feet('mf_bloodworm_' + (Math.floor(t * 8) % 2), x, y)]); }
        else {
          const k = w.sink ? Math.min(1, (G.t - w.sink) / 2.2) : 0;
          items.push([w.y, () => feet('mf_bloodworm_' + (Math.floor(t * 5) % 2), w.x, w.y + 2 + k * 4, (1 - k) * .9)]);
        }
      }
      if (this.jar && a.mode !== 'held') items.push([this.jar.y + 1, () => {      // her jar, half in the water
        feet(a.mode === 'in' && G.t - a.t0 > .45 ? 'mf_jar_axo' : 'mf_jar', this.jar.x, this.jar.y + 1);
        ctx.globalAlpha = .55; ctx.fillStyle = '#9fe6f0'; ctx.fillRect(Math.round(this.jar.x) - 5, Math.round(this.jar.y) - 4, 10, 5); ctx.globalAlpha = 1;
      }]);
      if (a.mode === 'held') { const [hx, hy] = hand(); items.push([witch.y + 1, () => feet('mf_jar_axo', hx, hy + 6)]); return; }
      if (a.mode === 'peek') { axoUp(items, a.x, a.y + 3, G.t - a.t0 > .5 ? 'axo_float_joy' : 'axo_float_open', t); return; }
      if (a.mode === 'in') { if (G.t - a.t0 < .45) axoUnder(items, a, frame, t, .9 - (G.t - a.t0)); return; }
      let look = frame;
      if (a.mode === 'look') look = G.t - a.shy < 5 && G.t - a.t0 < 1.2 ? 'axo_look_teary' : (t % 3.1) < .14 ? 'axo_look_closed' : 'axo_look';
      if (a.mode === 'eat') look = G.t - a.t0 > EAT - .7 ? 'axo_look_joy' : Math.floor(t * 6) % 2 ? 'axo_look_closed' : 'axo_look';
      const bob = a.mode === 'look' || a.mode === 'eat' ? Math.round(Math.sin(t * 2.2) * .8) : 0;
      axoUnder(items, {x: a.x, y: a.y + bob, dir: a.dir}, look, t, this.n >= 2 ? .94 : .88);
      if (a.mode === 'look') axoGaze(items, a, t);
      if (G.t - a.seen < .8) {
        const k = G.t - a.seen, x = Math.round(a.x + a.dir * 4) - 1, y = Math.round(a.y - 14 - Math.min(1, k * 8) * 3);
        items.push([999, () => {
          ctx.globalAlpha = Math.min(1, (.8 - k) * 6);
          ctx.fillStyle = '#4a2838'; ctx.fillRect(x - 1, y - 1, 4, 7); ctx.fillRect(x - 1, y + 6, 4, 4);
          ctx.fillStyle = '#fff6f8'; ctx.fillRect(x, y, 2, 5); ctx.fillRect(x, y + 7, 2, 2);
          ctx.globalAlpha = 1;
        }]);
      }
    },
  });
}

// ------------------------------------------------------------------ the tortoise's den: floor 37
// A warm room in the Ember Deep round a great outcrop of rock, with a nook in its far
// side. A hatchling crept in after the warmth, and a fall of rocks shut it in: three
// across the mouth of the nook and two in front, with a gap between those. She kneels
// a little way back, in line with the gap, where it can see her and she hides none of
// the rocks (and, leaning in, she can reach them all). Rolled
// aside, each comes to rest a little way along (an ordinary rock again), and the way
// out is clear.
const TORT = {nook: [120, 145], stand: [120, 206], side: [158, 214], boot: [148, 230]};
const TORT_ROCKS = [150, 151, 152, 166, 168];                 // the tiles: across the mouth, then in front
// where each rolls to: away from the middle. The middle one can only go once one of
// its neighbours has, through the space it left
const TORT_ROLL = {150: 148, 166: 164, 152: 154, 168: 170};
// what she says goes under her here, not over her head: over her head is the nook
const tortSay = (text, secs) => bubble(text, witch.x, witch.y + 74, secs);
function tortMgSay(text, secs = 2.2) { if (MG.cu) { mgSay(text, secs); return; } if (G.t < MG.sayAt) return; MG.sayAt = G.t + secs + .6; tortSay(text, secs); }
const tortRock = (m, i) => TORT_ROCKS.includes(i) && m.rocks.has(i) && !m.rocks.get(i).moved ? m.rocks.get(i) : null;
// set a rock down on a tile, or lift it off one: the floor under it solid or open again
function tortSolid(m, i, on) {
  const zs = zones.mine, per = MN_T / MN_C, GWm = m.TW * per, tx = i % m.TW, ty = Math.floor(i / m.TW);
  if (!zs || zs.Z !== Z) return;
  for (let y = 0; y < per; y++) for (let x = 0; x < per; x++) {
    if ((x === 0 && m.tiles[i - 1] === MN_WALL) || (x === per - 1 && m.tiles[i + 1] === MN_WALL) || (y === per - 1 && m.tiles[i + m.TW] === MN_WALL)) continue;
    zs.solid[(ty * per + y) * GWm + tx * per + x] = on ? 1 : 0;
  }
}
// draw a rock somewhere other than its tile: as it rolls
function tortRockAt(items, m, r, x, y, sort) {
  const img = mnRockArt(m.depth, m.round, r);
  items.push([sort, () => {
    footShadow(x, y + 6, Math.min(7, img.width / 2 - 1), 1.6, 0, .22);
    ctx.drawImage(img, q(x - Math.floor(img.width / 2)), q(y + 8 - img.height - 1));
  }]);
}
// the hatchling, face on, at x, base; with a shiver when it's frightened
function tortSit(items, look, x, base, shake) {
  const sh = shake ? Math.round(Math.sin(G.t * 60) * .9) : 0;
  items.push([base, () => { footShadow(x, base, 9, 1.8, 0, .22); feet(look, x + sh, base); }]);
}
// while she isn't with it: tucked in, then a peek, then its head out to look about,
// and in again
function tortIdle(t) {
  const ph = t % 8;
  if (ph < 3.6) return 'tort_in';
  if (ph < 4.4) return 'tort_in_peek';
  if (ph < 7.2) return (t % 2.3) < .15 ? 'tort_closed' : 'tort_open';
  return 'tort_teary';
}
MN_DEN.tortoise = {
  floor: 37, title: 'a little shell, shut in',
  plan: [
    '################',
    '################',
    '#####...R...####',
    '###..........###',
    '##...######....#',
    '#...########...#',
    '#..#########...#',
    '#..#########..##',
    '#...##...####..#',
    '#.....ooo......#',
    '##....o.o.....##',
    '##............##',
    '#..o...........#',
    '#..............#',
    '##.........o...#',
    '###............#',
    '##...o.....>...#',
    '##.............#',
    '###.....o....###',
    '################',
    '################',
  ],
  glows: [[120, 130, 28, .15, '255,150,80'], [120, 150, 46, .07, '255,170,110']],
  hello(m) {
    if (mgOn('tortoise')) return;
    mnFX('rattle', {x: TORT.nook[0], y: TORT.nook[1], k: .5});
    if (!save.met.includes('tortoise')) setTimeoutGame(() => { if (!mgOn('tortoise')) tortSay('A rattle of pebbles, somewhere round the far side of that great rock… and a tiny, frightened huff.', 3.2); }, 1.4);
  },
  tap(m, x, y) {
    if (rescued('tortoise')) return false;
    if (!(Math.abs(x - TORT.nook[0]) < 30 && y > TORT.nook[1] - 22 && y < TORT.nook[1] + 33)) return false;
    tortMeet();
    return true;
  },
  items(m, items, t) {
    if (!mfArt(Z) || rescued('tortoise')) return;
    if (mgOn('tortoise')) { MG.items(items, t); return; }
    const look = tortIdle(t);
    tortSit(items, look, TORT.nook[0], TORT.nook[1], look === 'tort_teary');
  },
};
// she taps the nook: up to the gap in the rocks, and kneels
function tortMeet() {
  if (mgOn('tortoise')) return;
  const first = !save.met.includes('tortoise');
  walkTo(TORT.stand[0], TORT.stand[1], () => {
    witch.dir = 'up';
    if (first) tracked('tortoise', 'A tortoise hatchling on floor 37 of the mine, shut in a warm nook behind a fall of rocks.');
    mnFX('tuck', {x: TORT.nook[0], y: TORT.nook[1]});
    tortSay(first ? 'A tortoise hatchling! It pops its head in the moment it sees her. The rocks would roll, if she went gently… but it has to see that she’s helping.'
              : 'She kneels at the gap in the rocks again, very quietly.', first ? 4.6 : 2.4);
    setTimeoutGame(() => tortGame(), first ? 3.8 : 1.4);
  });
}
function tortGame() {
  const OUT = 2.5, WARN = .8, PEEK = .9, ROLL = .75, JOY = 1.1;
  [[pup, -24], [tag, 24]].forEach(([d, dx]) => {            // the pups sit back, out of the way of the rocks
    if (!d || d.hidden) return;
    const at = nearestFree(witch.x + dx, witch.y + 18);
    if (at) { d.x = at[0]; d.y = at[1]; d.path = []; d.v = 0; d.dir = 'up'; }
  });
  mgStart({k: 'tortoise', need: 5, how: 'When its head is all the way out, tap a rock to ease it aside.', cu: {live: [TORT.nook[0] - 48, TORT.nook[1] - 34, 96, 84], place: 'The Ember Deep'},
    a: {mode: 'in', t0: G.t, dur: 1.8, shake: -9},
    roll: null, done: 0, bad: 0, nag: 0,
    set(mode, dur) { const a = this.a; a.mode = mode; a.t0 = G.t; a.dur = dur; },
    // back in its shell: for a while, less as it gets braver, longer if she's rattled it
    hide(extra = 0) {
      this.set('in', Math.max(1.2, 2.6 - this.n * .3) + Math.random() * .8 + extra);
      mnFX('tuck', {x: TORT.nook[0], y: TORT.nook[1], k: .7});
    },
    tap(x, y) {
      if (this.done || this.roll) return;
      const m = mm(), a = this.a;
      let r = null, bd = 13;
      for (const i of TORT_ROCKS) { const q = tortRock(m, i); if (!q) continue; const d = Math.hypot(x - (q.tx * MN_T + 8), y - (q.ty * MN_T + 9)); if (d < bd) { bd = d; r = q; } }
      if (!r) { if (Math.abs(x - TORT.nook[0]) < 40 && y < TORT.stand[1] - 2) tortMgSay('Tap one of the rocks, when its head is out.', 2); return; }
      if (a.mode !== 'out') {                                // it can't see she's helping: the rattle frightens it
        a.shake = G.t; this.bad++;
        mnFX('wobble', {x: TORT.nook[0], y: TORT.nook[1], k: .6});
        const was = a.mode;
        this.hide(1.5);
        tortMgSay(was === 'peek' ? 'Nearly… wait till its whole head is out, so it can see what you’re doing.'
            : was === 'warn' ? 'Too late: it was just going back in. Wait for it to look out again.'
            : 'Shh… it’s tucked in tight. Wait till its head is out, so it can see you’re helping.', 3);
        return;
      }
      const dest = r.i !== 151 ? TORT_ROLL[r.i] : !m.rocks.has(150) ? 149 : !m.rocks.has(152) ? 153 : -1;
      if (dest < 0) { tortMgSay('That one’s wedged in by the rocks either side. Ease one of those away first.', 2.8); return; }
      // it rolls: off its tile, along the floor, and down on its new one
      m.rocks.delete(r.i); tortSolid(m, r.i, false);
      const tx = dest % m.TW, ty = Math.floor(dest / m.TW);
      this.roll = {r, from: [r.tx * MN_T + 8, r.ty * MN_T + 8], to: [tx * MN_T + 8, ty * MN_T + 8], dest, t: G.t};
      witch.patAt = G.t;
      faceToward(witch, r.tx * MN_T + 8 - witch.x, r.ty * MN_T + 8 - witch.y);
      if (witch.dir === 'down') witch.dir = 'up';
      this.set('watch', ROLL);
      mnFX('roll', {x: r.tx * MN_T + 8, y: r.ty * MN_T + 8, k: .8});
    },
    tick(dt) {
      if (this.done) { this.finaleTick(dt); return; }
      const a = this.a, m = mm(), age = G.t - a.t0;
      if (!this.nag && this.n === 0 && !this.bad && G.t - this.t > 12) { this.nag = 1; tortMgSay('Watch it: it peeks, and then its head comes all the way out. That’s when.', 3.2); }
      if (this.roll && G.t - this.roll.t > ROLL) {             // down it comes, an ordinary rock again
        const R = this.roll, r = R.r, d = R.dest;
        r.i = d; r.tx = d % m.TW; r.ty = Math.floor(d / m.TW); r.moved = true;
        m.rocks.set(d, r); tortSolid(m, d, true);
        mnFX('thump', {x: R.to[0], y: R.to[1], k: .6});
        this.roll = null;
        this.n++; mgHint();
        heartsAt(TORT.nook[0], TORT.nook[1] - 18, 1);
        this.set('joy', JOY);
        mnFX('squeak', {x: TORT.nook[0], y: TORT.nook[1], k: .35});
        if (this.n >= this.need) { setTimeoutGame(() => this.finale(), .7); return; }
        tortMgSay(['It watched the whole time. It looks a little less frightened.', 'Another! It cranes its neck to see where that one went.', 'It’s watching you now, not the rocks.', 'One more, and the way out is clear.'][this.n - 1], 2.6);
        return;
      }
      if (a.mode === 'in' && age > a.dur) { this.set('peek', PEEK); mnFX('tuck', {x: TORT.nook[0], y: TORT.nook[1], k: .35}); }
      else if (a.mode === 'peek' && age > a.dur) this.set('out', OUT + this.n * .3);
      else if (a.mode === 'out' && age > a.dur) this.set('warn', WARN);
      else if (a.mode === 'warn' && age > a.dur) this.hide();
      else if (a.mode === 'joy' && age > a.dur) this.hide(-.6);
    },
    // all clear: she backs off to one side, and out it comes, step by careful step
    finale() {
      if (this.done) return;
      this.done = G.t;
      this.a = {mode: 'wait', t0: G.t, x: TORT.nook[0], y: TORT.nook[1]};
      walkTo(TORT.side[0], TORT.side[1], () => { faceToward(witch, -1, 0); this.a.mode = 'down'; this.a.t0 = G.t; });
      tortSay('The way is clear. She shuffles back to give it room, and waits…', 3.4);
    },
    finaleTick(dt) {
      const a = this.a;
      if (a.mode === 'wait' && G.t - this.done > 4) { a.mode = 'down'; a.t0 = G.t; }        // in case she couldn't get there
      if (a.mode === 'down') {                               // out of the nook, face on, down past the pups
        a.y = Math.min(TORT.boot[1] - 2, a.y + 22 * dt);
        if (a.y >= TORT.boot[1] - 2) { a.mode = 'turn'; a.t0 = G.t; }
      } else if (a.mode === 'turn' && G.t - a.t0 > .6) { a.mode = 'plod'; a.t0 = G.t; }
      else if (a.mode === 'plod') {                          // and side on, plodding over to her boot
        const dx = TORT.boot[0] - a.x, dy = TORT.boot[1] - a.y, d = Math.hypot(dx, dy);
        if (d < .6) {
          a.mode = 'home'; a.t0 = G.t;
          witch.dir = 'down';
          heartsAt(a.x, a.y - 18, 2);
          mnFX('squeak', {x: a.x, y: a.y, k: .5});
          tortSay('It plods right up to her toes, and bumps its nose against her boot. Found you.', 3);
          setTimeoutGame(() => { mgEnd(); mfRescue('tortoise'); }, 2.8);
        } else { a.x += dx / d * Math.min(d, 11 * dt); a.y += dy / d * Math.min(d, 11 * dt); }
      }
    },
    items(items, t) {
      const a = this.a, m = mm();
      if (this.roll) {                                       // a rock on its way, with a little hop as it turns over
        const R = this.roll, k = Math.min(1, (G.t - R.t) / ROLL), e = k * k * (3 - 2 * k);
        const x = R.from[0] + (R.to[0] - R.from[0]) * e, y = R.from[1] + (R.to[1] - R.from[1]) * e - Math.abs(Math.sin(k * Math.PI * 2)) * 1.5;
        tortRockAt(items, m, R.r, x, y, Math.max(R.from[1], R.to[1]) + 6);
      }
      if (this.done) {
        if (a.mode === 'wait') { tortSit(items, 'tort_open', a.x, a.y); return; }
        if (a.mode === 'down') { tortSit(items, 'tort_open', a.x, a.y - Math.floor(t * 4) % 2); return; }
        if (a.mode === 'turn') { tortSit(items, 'tort_joy', a.x, a.y); return; }
        const step = a.mode === 'plod' ? Math.floor(t * 4) % 2 : 0, look = a.mode === 'home' ? 'tort_walk_joy' : 'tort_walk_' + step;
        items.push([a.y, () => { footShadow(a.x, a.y, 11, 1.8, 0, .22); feet(look, a.x, a.y); }]);
        return;
      }
      const age = G.t - a.t0, shake = G.t - a.shake < .5 || a.mode === 'warn';
      let look = 'tort_in';
      if (a.mode === 'peek') look = age > .2 ? 'tort_in_peek' : 'tort_in';
      else if (a.mode === 'out') look = (t % 2.6) < .14 ? 'tort_closed' : 'tort_open';
      else if (a.mode === 'warn') look = 'tort_teary';
      else if (a.mode === 'watch') look = 'tort_open';
      else if (a.mode === 'joy') look = age < JOY - .3 ? 'tort_joy' : 'tort_open';
      tortSit(items, look, TORT.nook[0], TORT.nook[1], shake);
    },
  });
}

// ------------------------------------------------------------------ the snow leopard cub's den: floor 47
// A hall in the Frost Vaults with five pillars of ice in it, three at the back and two
// in front. A cub has been playing hide-and-seek among them all on its own, for a long
// time. She crouches in front of the pillars; it hides, and now and then its fat spotty
// tail flicks out from behind one. Tap that pillar while the tail's out, and she's found
// it: it peeks out, thrilled, and dashes off to hide behind another. A tap on the right
// pillar too soon only sends it scampering off somewhere else; a wrong one, only snow.
// From the third find it sneaks about while it's hidden: a puff of snow at the pillar it
// leaves, and one at the pillar it comes to. Five, and it has had enough of hiding: it
// creeps out, wiggles, and pounces on her boots.
const LEO = {stand: [136, 233]};
const LEO_ICE = [0, 2, 1, 1, 0];                              // which pillar art: the back three, then the front two
const LEO_HW = [8, 8, 12];                                    // how far the ice reaches either side of the middle, at the bottom
const leoPillars = m => m.things.filter(t => t.id === 'icepillar');
// what she says goes under her here: over her head are the pillars
const leoSay = (text, secs) => bubble(text, witch.x, witch.y + 74, secs);
function leoMgSay(text, secs = 2.2, now) { if (MG.cu) { if (now) MG.sayAt = 0; mgSay(text, secs); return; } if (!now && G.t < MG.sayAt) return; MG.sayAt = G.t + secs + .6; leoSay(text, secs); }
// the pillar under a tap, if any
function leoPillarAt(m, x, y) {
  let best = null, bd = 99;
  for (const P of leoPillars(m)) {
    const d = Math.abs(x - P.x);
    if (d < LEO_HW[P.v] + 6 && y > P.base - 46 && y < P.base + 6 && d < bd) { bd = d; best = P; }
  }
  return best;
}
const leoTailX = (P, side) => P.x + side * (LEO_HW[P.v] + 6);
// the pillar, its little drift of snow, and its shadow
function leoIce(items, P) {
  items.push([P.base, () => { footShadow(P.x, P.base, LEO_HW[P.v] + 3, 2, 0, .2); feet('leo_ice_' + P.v, P.x, P.base + 1); }]);
}
// its tail, out from behind a pillar (the pillar hides its root): frames 0, 1, 2, 1
function leoTail(items, P, side, t) {
  const f = [0, 1, 2, 1][Math.floor(t * 7) % 4];
  items.push([P.base - 1, () => feetFlip('leo_tail_' + f, leoTailX(P, side), P.base - 2, side < 0)]);
}
// the cub sat peeking out round a pillar, half behind it
function leoPeek(items, P, side, look) {
  const x = P.x + side * 13;
  items.push([P.base - 1, () => { footShadow(x + side * 3, P.base - 1, 8, 1.6, 0, .2); feetFlip(look, x, P.base - 1, side < 0); }]);
}
// side on: running, crouched, leaping. It faces right as drawn
function leoSide(items, look, x, y, left, lift = 0) {
  items.push([y, () => { footShadow(x, y, lift ? 7 : 10, 1.6, 0, lift ? .14 : .2); feetFlip(look, x, y - lift, left); }]);
}
// a puff of snow where it slipped away, or a sprinkle off the top of a pillar
function leoPuffs(items, puffs) {
  for (const p of puffs) {
    const age = G.t - p.t, life = p.sift ? 1.1 : .9, n = p.small ? 6 : 13, r = p.small ? 11 : 22;
    if (age < 0 || age > life) continue;
    items.push([p.y + 2, () => {
      for (let k = 0; k < n; k++) {
        const a = k * 2.4 + p.x, fall = p.sift, x = fall ? p.x + (k - 6) * 1.6 + Math.sin(age * 6 + k) * 1.5 : p.x + Math.cos(a) * age * r * (.6 + (k % 3) * .25),
              y = fall ? p.y + age * (26 + (k % 4) * 6) + (k % 3) * 2 : p.y - 2 - age * 10 + Math.sin(a) * age * r * .35;
        ctx.globalAlpha = Math.max(0, 1 - age / life) * .95;
        ctx.fillStyle = k % 3 ? '#eef4fc' : '#b7c5e0';
        const big = k % 3 === 1 && age < life * .6;
        ctx.fillRect(q(x), q(y), big ? 2 : 1, big ? 2 : 1);
      }
      ctx.globalAlpha = 1;
    }]);
  }
}
// while she isn't playing yet: its tail flicks out from one pillar, then another
function leoIdle(m, items, t) {
  const Ps = leoPillars(m), k = Math.floor(t / 4.2), ph = t % 4.2;
  if (!Ps.length || ph < 2.8) return;
  const P = Ps[[1, 3, 0, 4, 2][k % 5] % Ps.length];
  leoTail(items, P, k % 2 ? 1 : -1, t);
}
MN_DEN.snowleopard = {
  floor: 47, title: 'a flick of a spotty tail',
  plan: [
    '################',
    '################',
    '######..R..#####',
    '####.........###',
    '###...........##',
    '##.............#',
    '#..............#',
    '#...I...I...I..#',
    '#..............#',
    '#..............#',
    '#.....I...I....#',
    '#..............#',
    '##.............#',
    '#..............#',
    '#..............#',
    '##.............#',
    '#...o..........#',
    '##.........>...#',
    '###..o......o.##',
    '################',
    '################',
  ],
  // a cold light in the hall, and in each pillar, so a tail shows against the ice
  glows: [[136, 150, 70, .08, '170,210,255'], ...[[72, 113], [136, 113], [200, 113], [104, 161], [168, 161]].map(([x, y]) => [x, y, 30, .13, '190,222,255'])],
  // the pillars: each a thing on its tile, drawn here
  mark(ch, i, x, y, things) {
    if (ch !== 'I') return;
    things.push({id: 'icepillar', flat: 1, tiles: [i], x: x * MN_T + 8, base: y * MN_T + 15, hit: [24, 44], v: LEO_ICE[things.filter(t => t.id === 'icepillar').length] || 0});
  },
  hello(m) {
    if (mgOn('snowleopard')) return;
    mnFX('mrrp', {x: 136, y: 140, k: .45});
    if (!save.met.includes('snowleopard')) setTimeoutGame(() => { if (!mgOn('snowleopard')) leoSay('Something flicked out from behind an ice pillar, and whisked back again. A tail? A very fat, very spotty tail?', 3.4); }, 1.4);
  },
  tap(m, x, y) {
    if (!leoPillarAt(m, x, y)) return false;
    if (rescued('snowleopard')) { bubble('Ice, all the way through. Nobody hiding behind it now.', witch.x, witch.y - 60, 2.2); return true; }
    leoMeet();
    return true;
  },
  items(m, items, t) {
    if (!mfArt(Z)) return;
    for (const P of leoPillars(m)) leoIce(items, P);
    if (rescued('snowleopard')) return;
    if (mgOn('snowleopard')) { MG.items(items, t); return; }
    leoIdle(m, items, t);
  },
};
// she taps a pillar: into the middle of the hall, and crouches down
function leoMeet() {
  if (mgOn('snowleopard')) return;
  const first = !save.met.includes('snowleopard');
  walkTo(LEO.stand[0], LEO.stand[1], () => {
    witch.dir = 'up';
    if (first) tracked('snowleopard', 'A snow leopard cub on floor 47 of the mine, playing hide-and-seek among the ice pillars all on its own.');
    mnFX('mrrp', {x: 136, y: 140, k: .6});
    leoSay(first ? 'A snow leopard cub! It ducks behind the ice the moment it sees her… then its tail pokes out the other side. It wants to play.'
             : 'She crouches down in front of the pillars again. Ready or not…', first ? 4.2 : 2.2);
    setTimeoutGame(() => leoGame(), first ? 3.4 : 1.4);
  });
}
// close up: all five pillars, and room for its dash between them
function leoView(Ps) {
  const xs = Ps.map(p => p.x), ys = Ps.map(p => p.base), x0 = Math.min(...xs) - 26, x1 = Math.max(...xs) + 26, y0 = Math.min(...ys) - 40, y1 = Math.max(...ys) + 12;
  return [Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0)];
}
function leoGame() {
  const RUN = 95, FOUND = 1.3, GRACE = .25;
  [[pup, -36], [tag, 36]].forEach(([d, dx]) => {            // the pups sit by her and watch, out of the way of a pounce
    if (!d || d.hidden) return;
    const at = nearestFree(witch.x + dx, witch.y + 16);
    if (at) { d.x = at[0]; d.y = at[1]; d.path = []; d.v = 0; d.dir = 'up'; }
  });
  const Ps = leoPillars(mm());
  mgStart({k: 'snowleopard', need: 5, how: 'When its tail flicks out from behind a pillar, tap that pillar.', cu: {live: leoView(Ps), place: 'The Frost Vaults'},
    a: {mode: 'hide', p: 1, side: 1, t0: G.t, dur: 1.6, sneak: 0},
    last: {p: -1, until: 0}, puffs: [], done: 0, miss: 0, nag: 0,
    // behind a pillar, for a little while; once it's grown bold, it may creep to another while it's out of sight
    hide(p) {
      const a = this.a;
      Object.assign(a, {mode: 'hide', p, t0: G.t, dur: 1.4 + Math.random() * 1.2, sneak: this.n >= 2 && Math.random() < .55 ? .35 + Math.random() * .3 : 0});
    },
    // off to hide behind another: from where it is, round to one side of that pillar
    dash(from, x, y) {
      const a = this.a, others = Ps.map((_, i) => i).filter(i => i !== a.p && i !== this.lastP);
      const p = others[Math.floor(Math.random() * others.length)], side = Math.random() < .5 ? -1 : 1, P = Ps[p];
      this.lastP = a.p;
      Object.assign(a, {mode: 'dash', p, side, x0: x, y0: y, x1: P.x + side * 19, y1: P.base + 2, t0: G.t});
      a.T = Math.hypot(a.x1 - x, a.y1 - y) / RUN;
      mnFX('skitter', {x, y, k: .8});
    },
    tap(x, y) {
      if (this.done) return;
      const a = this.a, m = mm();
      let P = leoPillarAt(m, x, y);
      if (!P && a.mode === 'flick' && Math.abs(x - leoTailX(Ps[a.p], a.side)) < 10 && y > Ps[a.p].base - 16 && y < Ps[a.p].base + 3) P = Ps[a.p];
      if (!P) { leoMgSay('Watch the pillars: its tail gives it away.', 2); return; }
      const i = Ps.indexOf(P);
      if (a.mode === 'found' || a.mode === 'dash' || a.mode === 'slip') return;     // it's in plain sight, off to hide
      faceToward(witch, P.x - witch.x, P.base - witch.y);
      if (witch.dir === 'down') witch.dir = 'up';
      if (i !== a.p) {                                              // only snow
        this.miss++;
        this.puffs.push({x: P.x, y: P.base - 34, t: G.t, sift: 1});
        mnFX('flump', {x: P.x, y: P.base, k: .3});
        leoMgSay(['Only snow behind that one.', 'Nobody there… just a little drift of snow.', 'Not that one. Somewhere, something sniggers.'][this.miss % 3], 2);
        return;
      }
      const flick = a.mode === 'flick' || (this.last.p === i && G.t < this.last.until);
      if (!flick) {                                                 // it heard her coming, and it's off
        this.puffs.push({x: P.x, y: P.base - 2, t: G.t});
        this.dash(i, P.x + (Math.random() < .5 ? -1 : 1) * 12, P.base);
        leoMgSay('It heard her coming, and it’s off! Wait for its tail to give it away.', 2.6);
        return;
      }
      // found it!
      const side = a.mode === 'flick' ? a.side : this.last.side;
      Object.assign(a, {mode: 'found', side, t0: G.t});
      this.last.until = 0;
      this.n++; mgHint();
      heartsAt(P.x + side * 13, P.base - 26, 1);
      mnFX('mrrp', {x: P.x, y: P.base, k: .8});
      if (this.n >= this.need) { setTimeoutGame(() => this.finale(), .9); leoMgSay('Found you again! It squirms all over with glee.', 2.2, 1); return; }
      leoMgSay(['Found you! It squeaks with delight, and dashes off to hide again.', 'Found it again! It’s getting sneaky now: watch for little puffs of snow.',
                'Found you! It wiggles all over, thrilled to bits.', 'One more! It can hardly keep still.'][this.n - 1], 2.6, 1);
    },
    tick(dt) {
      if (this.done) { this.finaleTick(dt); return; }
      const a = this.a, age = G.t - a.t0, P = Ps[a.p];
      if (!this.nag && this.n === 0 && !this.miss && G.t - this.t > 12) { this.nag = 1; leoMgSay('Look for a fat spotty tail, flicking out from the side of a pillar.', 3.2); }
      if (a.mode === 'hide') {
        if (a.sneak && age > a.dur * a.sneak) {                     // creeping to the next pillar along, out of sight
          a.sneak = 0;
          let b = -1, bd = 1e9;
          Ps.forEach((Q, i) => { const d = Math.hypot(Q.x - P.x, Q.base - P.base); if (i !== a.p && d < bd) { bd = d; b = i; } });
          if (Math.random() < .5) { const alt = Ps.map((_, i) => i).filter(i => i !== a.p && i !== b); b = alt[Math.floor(Math.random() * alt.length)]; }
          this.puffs.push({x: P.x + (Math.random() < .5 ? -9 : 9), y: P.base - 1, t: G.t}, {x: Ps[b].x + (Math.random() < .5 ? -9 : 9), y: Ps[b].base - 1, t: G.t + .45});
          mnFX('skitter', {x: P.x, y: P.base, k: .45});
          a.p = b; a.t0 = G.t; a.dur = Math.max(1.2, a.dur * .7);
        } else if (age > a.dur) {
          Object.assign(a, {mode: 'flick', side: Math.random() < .5 ? -1 : 1, t0: G.t, dur: Math.max(1, 1.9 - this.n * .18)});
          this.puffs.push({x: leoTailX(P, a.side) + a.side * 5, y: P.base - 2, t: G.t, small: 1});
          mnFX('flick', {x: leoTailX(P, a.side), y: P.base, k: .7});
        }
      } else if (a.mode === 'flick' && age > a.dur) {               // in again: a moment's grace for a tap that was on its way
        this.last = {p: a.p, side: a.side, until: G.t + GRACE};
        this.hide(a.p);
      } else if (a.mode === 'found' && age > FOUND) {
        this.dash(a.p, P.x + a.side * 13, P.base - 1);
      } else if (a.mode === 'dash' && age > a.T) {                // and round behind the pillar it goes
        a.mode = 'slip'; a.t0 = G.t;
      } else if (a.mode === 'slip' && age > .3) {
        this.puffs.push({x: P.x + a.side * 9, y: P.base - 1, t: G.t, small: 1});
        mnFX('flump', {x: P.x, y: P.base, k: .25});
        this.hide(a.p);
      }
      if (this.puffs.length > 12) this.puffs = this.puffs.filter(p => G.t - p.t < .8);
    },
    // five: out it creeps, low to the snow, wiggles, and pounces
    finale() {
      if (this.done) return;
      const P = Ps[this.a.p], x0 = P.x + this.a.side * 13, side = x0 < witch.x ? -1 : 1;
      this.done = G.t;
      this.a = {mode: 'out', x0, y0: P.base + 2, x1: witch.x + side * 42, y1: witch.y - 8, side, t0: G.t};
      this.a.T = Math.hypot(this.a.x1 - x0, this.a.y1 - this.a.y0) / 60;
      mnFX('skitter', {x: x0, y: P.base, k: .6});
      leoSay('It has had enough of hiding. Out it creeps, low to the snow, its eyes on her boots…', 3.2);
    },
    finaleTick(dt) {
      const a = this.a, age = G.t - a.t0;
      if (a.mode === 'out' && age > a.T) { a.mode = 'wiggle'; a.t0 = G.t; witch.dir = 'down'; }
      else if (a.mode === 'wiggle' && age > 1.4) { a.mode = 'leap'; a.t0 = G.t; mnFX('hop', {x: a.x1, y: a.y1, k: .6}); }
      else if (a.mode === 'leap' && age > .42) {
        a.mode = 'home'; a.t0 = G.t;
        mnFX('flump', {x: witch.x, y: witch.y, k: .6});
        mnFX('purr', {x: witch.x, y: witch.y, secs: 2.4});
        heartsAt(witch.x + a.side * 8, witch.y - 22, 2);
        this.puffs.push({x: witch.x + a.side * 8, y: witch.y + 3, t: G.t});
        leoSay('Pounce! It lands right on her boots, and hangs on tight, purring. Found you.', 3);
        setTimeoutGame(() => { mgEnd(); mfRescue('snowleopard'); }, 2.8);
      }
    },
    items(items, t) {
      const a = this.a;
      leoPuffs(items, this.puffs);
      if (this.done) {
        const left = a.side > 0;                                    // it faces her
        if (a.mode === 'out') {
          const k = Math.min(1, (G.t - a.t0) / a.T);
          leoSide(items, 'leo_run_' + Math.floor(t * 9) % 2, a.x0 + (a.x1 - a.x0) * k, a.y0 + (a.y1 - a.y0) * k, a.x1 < a.x0);
        } else if (a.mode === 'wiggle') leoSide(items, 'leo_crouch_' + Math.floor(t * 8) % 2, a.x1, a.y1, left);
        else if (a.mode === 'leap') {
          const k = Math.min(1, (G.t - a.t0) / .42), x = a.x1 + (witch.x + a.side * 8 - a.x1) * k, y = a.y1 + (witch.y + 3 - a.y1) * k;
          leoSide(items, 'leo_leap', x, y, left, Math.round(Math.sin(k * Math.PI) * 10));
        } else {
          // sat on her boots, its tail curled round her ankle
          const x = witch.x + a.side * 8, y = witch.y + 3, look = G.t - a.t0 < 2 ? 'leo_joy' : (t % 3) < .15 ? 'leo_closed' : 'leo_open';
          items.push([y, () => { footShadow(x, y, 9, 1.8, 0, .22); feetFlip(look, x, y, a.side > 0); }]);
        }
        return;
      }
      const P = Ps[a.p];
      if (a.mode === 'flick') leoTail(items, P, a.side, G.t - a.t0);
      else if (a.mode === 'found') leoPeek(items, P, a.side, G.t - a.t0 < FOUND - .35 ? 'leo_joy' : 'leo_open');
      else if (a.mode === 'dash') {
        const k = Math.min(1, (G.t - a.t0) / a.T);
        leoSide(items, 'leo_run_' + Math.floor(t * 10) % 2, a.x0 + (a.x1 - a.x0) * k, a.y0 + (a.y1 - a.y0) * k, a.x1 < a.x0);
      } else if (a.mode === 'slip') {                              // round the back of it, the pillar in front
        const k = Math.min(1, (G.t - a.t0) / .3), x = P.x + a.side * (19 - 15 * k);
        items.push([P.base - 1, () => { feetFlip('leo_run_' + Math.floor(t * 10) % 2, x, P.base + 2 - Math.round(5 * k), a.side > 0); }]);
      }
    },
  });
}
// its tail, flicked out from behind the ice: a soft "fft" of fur over snow, twice
FX.flick = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: 520, f2: 880, q: 1.4, a: .02, d: .09, peak: .028 * k, pan, send: .1});
  SND.hiss({kind: 'pink', t: t + .13, type: 'bandpass', f: 780, f2: 540, q: 1.4, a: .02, d: .08, peak: .02 * k, pan, send: .1});
};

// ------------------------------------------------------------------ a friend found: the card
const MFC = {card: null};
function mfRescue(k) {
  if (save.rescued.includes(k)) return;
  save.rescued.push(k); meet(k);
  delete mfS().paid[k];
  persist();
  if (sfxOn()) jingle('rescue');
  const A = ANIMALS[k], kind = MINE_HAB[k], H = HAB[kind], home = !!mfSlot(k);
  const first = kind === 'grotto' && !builtKinds().has('grotto') && mineFriends().filter(m => MINE_HAB[m] === 'grotto').length === 1;
  $('#gift .kicker').textContent = 'RESCUED';
  $('#gift-icon').innerHTML = img(A.icon, 1.5);
  $('#gift-title').textContent = `The ${lc(A.name)} is coming home!`;
  $('#gift-text').textContent = home ? `It will live in your ${lc(H.name)}.` : `Till it has a ${lc(H.name)} of its own, it will wait for you in the cabin.`;
  $('#gift-list').innerHTML =
    (first ? `<div class="need">${img('hab_grotto', .22)}<div style="flex: 1">A new habitat: the grotto<small>${H.line} Pick it next time you clear a patch of woods.</small></div></div>`
           : !home ? `<div class="need">${img('hab_' + kind, .22)}<div style="flex: 1">It would love a ${lc(H.name)}<small>Pick one next time you clear a patch of woods.</small></div></div>` : '') +
    `<div class="need">${img('heart', .75)}<div style="flex: 1">${A.name} ♥<small>Pet it and feed it each day, like your friends at the ranch. ${MF[k].likes}</small></div></div>`;
  $('#gift-ok').textContent = 'Yay!';
  G.giftNC = 'mine'; MFC.card = k;
  show('#gift', true);
}
$('#gift-ok').addEventListener('click', () => {
  const k = MFC.card;
  if (!k) return;
  MFC.card = null; MFB.laid = null;
  toast(`Rescued: ${lc(ANIMALS[k].name)}`, mfSlot(k) ? `It’s in your ${lc(HAB[MINE_HAB[k]].name)} at the ranch.` : 'It’s waiting for you in the cabin.', ANIMALS[k].icon);
});

// ------------------------------------------------------------------ the den: hooks into the mine
const _mineItemsMF = mineItems;
mineItems = function (items, t) {
  _mineItemsMF(items, t);
  const m = mm();
  if (m && m.den) MN_DEN[m.den].items(m, items, t);
};
const _mineTapMF = mineTap;
mineTap = function (x, y) {
  const m = mm();
  if (m && m.den && MN_DEN[m.den].tap(m, x, y)) return true;
  return _mineTapMF(x, y);
};
// the den's own little lights, with the rest of the floor's
const _mnGroundMF = mnGround;
mnGround = function (m) {
  const c = _mnGroundMF(m);
  if (m.den && MN_DEN[m.den].glows) m.glows.push(...MN_DEN[m.den].glows);
  return c;
};
const _mineTickMF = mineTick;
mineTick = function (dt) {
  _mineTickMF(dt);
  MN_LAMP.k += (MN_LAMP.to - MN_LAMP.k) * Math.min(1, dt * 2.2);
};
const _mineEnteredMF = mineEntered;
mineEntered = function (id) {
  _mineEnteredMF(id);
  MN_LAMP.k = MN_LAMP.to = 1; MFB.laid = null;
  const m = mm();
  if (!m || !m.den || rescued(m.den)) return;
  $('#title').innerHTML = `<b>Floor ${m.n}</b><span>${MN_DEPTHS[m.depth].name}<br>${MN_DEN[m.den].title}</span>`;
  setTimeoutGame(() => { if (mm() === m) MN_DEN[m.den].hello(m); }, 2.8);
};
// Pika knows where the little one is
const _mineSniffMF = mineSniff;
mineSniff = function () {
  const m = mm();
  if (m && m.den === 'batpup' && !rescued('batpup')) { pawSay('Pika points her nose at the roots, very still. Something up there smells of fluff and fright.', 3); return true; }
  if (m && m.den === 'mole' && !rescued('mole')) { pawSay('Pika follows the ridge round the ring with her nose to the ground, round and round, until she’s dizzy.', 3.2); return true; }
  if (m && m.den === 'tortoise' && !rescued('tortoise')) { pawSay('Pika puts her nose to the gap in the rocks and sniffs. Something in there sniffs back, very small.', 3.2); return true; }
  if (m && m.den === 'axolotl' && !rescued('axolotl')) { pawSay('Pika sniffs all along the edge of the pool, very carefully, and gets the tip of her nose wet. She is not impressed.', 3.2); return true; }
  if (m && m.den === 'snowleopard' && !rescued('snowleopard')) { pawSay('Pika sniffs her way from pillar to pillar, and sneezes at the snow. Behind one of them, something sneezes back.', 3.2); mnFX('sneeze', {x: pup.x, y: pup.y}); return true; }
  return _mineSniffMF();
};
// and in the mole's soft earth, at last, Yuuki has somewhere to dig
const _mineDigMF = mineDig;
mineDig = function () {
  const m = mm();
  if (m && m.den === 'snowleopard') { pawSay(rescued('snowleopard') ? 'Yuuki digs a snow hole between the pillars, and sits in it, extremely pleased.' : 'Yuuki digs in the snow by the pillars and flings it everywhere. A spotty tail pokes out to see what all the fuss is about.', 3.2); mnFX('dig', {x: pup.x, y: pup.y}); return true; }
  if (m && m.den === 'tortoise') { pawSay(rescued('tortoise') ? 'Yuuki digs in the warm grit where the nook was, and lies down in the hole. It’s lovely and warm.' : 'Yuuki tries to dig the rocks out for it, and sends a pebble rattling. Somebody pops its head in. Gently, Yuuki.', 3.2); mnFX('dig', {x: pup.x, y: pup.y}); return true; }
  if (m && m.den === 'axolotl') { pawSay('Yuuki dips one paw in the pool, thinks better of it, and digs a little hole in the grit instead.', 3); mnFX('dig', {x: pup.x, y: pup.y}); return true; }
  if (m && m.den === 'mole') { pawSay(rescued('mole') ? 'Yuuki digs a very proud hole in the soft earth. Nobody’s home.' : 'Yuuki digs in the soft earth and turns up a worm. She is enormously proud of it.', 3); mnFX('dig', {x: pup.x, y: pup.y}); return true; }
  return _mineDigMF();
};

// ------------------------------------------------------------------ at home: in its habitat, or waiting in the cabin
function mfDraw(k, s, items, t, cabin) {
  if (k === 'mole') { moleDraw(s, items, t, cabin); return; }
  if (k === 'axolotl') { axoDraw(s, items, t, cabin); return; }
  if (k === 'tortoise') { tortDraw(s, items, t, cabin); return; }
  if (k === 'snowleopard') { leoDraw(s, items, t, cabin); return; }
  if (k !== 'batpup') return;
  const blink = (t % 3.7) < .15, near = Math.hypot(witch.x - s.x, witch.y - s.base) < 46;
  if (!cabin && night()) {                                       // out and about: loops round the grotto
    const a = t * 1.9, x = s.x + Math.cos(a) * 24, gy = s.base + 22 + Math.sin(a) * 8, h = 22 + Math.sin(t * 4.3) * 3;
    const beat = ['up', 'mid', 'down', 'mid'][Math.floor(t * 10) % 4];
    items.push([gy, () => { footShadow(x, gy, 5, 1.4, 0, .14); feet(`bat_fly_${beat}`, x, gy - h); }]);
    return;
  }
  const look = near ? (blink ? 'bat_hang_closed' : 'bat_hang_open') : 'bat_hang_closed';     // asleep, unless she's close
  items.push([s.base + (cabin ? 2 : 34), () => feetFlip(look, s.x, s.base, s.flip)]);
}
// the mole: sat by its molehill, nose going; asleep at night, and asleep in the
// cabin's boxes unless she comes close
function moleDraw(s, items, t, cabin) {
  const near = Math.hypot(witch.x - s.x, witch.y - s.base) < 44, blink = (t % 3.3) < .15;
  let look = blink ? 'mole_closed' : 'mole_open', dy = 0;
  if ((!cabin && night()) || (cabin && !near)) look = 'mole_closed';
  else if (near && (t % 4.4) > 3.4) look = 'mole_joy';
  else if ((t % 5.2) < .5) dy = Math.floor(t * 8) % 2;          // a sniff: its nose going
  items.push([s.base, () => { footShadow(s.x, s.base, 8, 1.6, 0, .2); feetFlip(look, s.x, s.base - dy, s.flip); }]);
}
// the axolotl: in the lily pond, its head up out of the water, bobbing, and now and
// then a dip under; asleep with its eyes shut at night. In the kitchen aquarium, tiny,
// pottering up and down the sand (and still on it, asleep, at night)
function axoDraw(s, items, t, cabin) {
  if (cabin) {
    const a = Z.aquarium;
    if (!a) return;
    const [x0, y0, w, h] = a.water, still = night(), u = still ? .5 : (Math.sin(t * .23) + 1) / 2, left = !still && Math.cos(t * .23) < 0;
    AXH.x = x0 + 5 + u * (w - 10); AXH.y = y0 + h - 1;
    items.push([a.at[1] + 19, () => feetFlip('axo_mini_' + (still ? 0 : Math.floor(t * 3) % 2), AXH.x, AXH.y, left)]);
    return;
  }
  const near = Math.hypot(witch.x - s.x, witch.y - s.base) < 44, blink = (t % 3.4) < .15, ph = (t + s.x * .07) % 12;
  if (!night() && !near && ph > 9.8) {                           // a dip under, and a ring where it went
    if (ph < 10.4) items.push([s.base, () => { ctx.globalAlpha = .5; ctx.fillStyle = '#e2fdff'; const r = 6 + (ph - 9.8) * 20; for (let a = 0; a < Math.PI * 2; a += .35) ctx.fillRect(Math.round(s.x + Math.cos(a) * r), Math.round(s.base - 1 + Math.sin(a) * r * .32), 1, 1); ctx.globalAlpha = 1; }]);
    return;
  }
  let look = blink ? 'axo_float_closed' : 'axo_float_open';
  if (night()) look = 'axo_float_closed';
  else if (near && (t % 4.4) > 3.2) look = 'axo_float_joy';
  axoUp(items, s.x, s.base + Math.round(Math.sin(t * 1.6) * .7), look, t);
}
// the tortoise: basking on the warm sand with its eyes shut, and every so often off on
// a slow potter along the patch and back; tucked into its shell at night. By the fire
// in the cabin it only basks. When she comes close, it looks up, pleased.
const TORTH = {x: 0};
function tortDraw(s, items, t, cabin) {
  const near = Math.hypot(witch.x - TORTH.x, witch.y - s.base) < 40, blink = (t % 3.6) < .15;
  let x = s.x, look = 'tort_in', walk = 0, flip = false;
  if (!night()) {
    const ph = (t + s.x * .13) % 36, W = 18, d = s.flip ? -1 : 1;
    if (!cabin) {                                                // 0-14 basking; 14-20 off along the sand; 20-30 basking there; 30-36 back
      if (ph >= 14 && ph < 20) { x = s.x + d * W * (ph - 14) / 6; walk = 1; flip = d < 0; }
      else if (ph >= 20 && ph < 30) x = s.x + d * W;
      else if (ph >= 30) { x = s.x + d * W * (1 - (ph - 30) / 6); walk = 1; flip = d > 0; }
    }
    look = walk ? 'tort_walk_' + Math.floor(t * 3) % 2 : near ? ((t % 4.2) > 3.2 ? 'tort_joy' : blink ? 'tort_closed' : 'tort_open') : 'tort_closed';
  }
  TORTH.x = x = Math.round(x);
  items.push([s.base, () => { footShadow(x, s.base, walk ? 11 : 9, 1.8, 0, .22); feetFlip(look, x, s.base, flip); }]);
}
// the snow leopard cub: sat by the frost pool, watching the snow; every so often its eyes
// go wide, its bottom wiggles, and it pounces on a snowflake, sits a while where it
// landed, and trots back. At night, curled up in its tail. On the rug in the cabin it
// dozes, curled up, and sits up when she comes close.
const LEOH = {x: 0};
function leoDraw(s, items, t, cabin) {
  const near = Math.hypot(witch.x - LEOH.x, witch.y - s.base) < 42, blink = (t % 3.5) < .15;
  let x = s.x, lift = 0, look = 'leo_curl', flip = false;
  if (!night() && !(cabin && !near)) {
    const ph = cabin ? 0 : (t + s.x * .11) % 18, d = s.flip ? -1 : 1, J = 10;    // a short one, toward the pool
    look = near && (t % 4.6) > 3.6 ? 'leo_joy' : blink ? 'leo_closed' : 'leo_open';
    if (ph >= 10 && ph < 11.3) { look = 'leo_crouch_' + Math.floor(t * 8) % 2; flip = d < 0; }
    else if (ph >= 11.3 && ph < 11.72) { const k = (ph - 11.3) / .42; x = s.x + d * J * k; lift = Math.round(Math.sin(k * Math.PI) * 8); look = 'leo_leap'; flip = d < 0; }
    else if (ph >= 11.72 && ph < 14) { x = s.x + d * J; if (ph < 12.6) look = 'leo_joy'; }
    else if (ph >= 14 && ph < 15.1) { x = s.x + d * J * (1 - (ph - 14) / 1.1); look = 'leo_run_' + Math.floor(t * 9) % 2; flip = d > 0; }
  }
  LEOH.x = x = Math.round(x);
  items.push([s.base, () => { footShadow(x, s.base, lift ? 7 : 9, 1.7, 0, lift ? .14 : .2); feetFlip(look, x, s.base - lift, flip); }]);
}
// where she stands to see to it: the habitat's own spot, but beside the axolotl, which
// is only a face at the waterline and would be hidden behind her (and the tortoise,
// which is small, and wherever it's pottered off to)
const mfStand = (k, s) => k === 'axolotl' ? [s.x + (s.flip ? -24 : 24), s.stand[1]] : k === 'tortoise' ? [TORTH.x + (s.flip ? -22 : 22), s.base + 6]
  : k === 'snowleopard' ? [LEOH.x + (s.flip ? 22 : -22), s.base + 6] : s.stand;
// where to tap it: its body, hanging, or wherever it's flying
function mfHit(k, s, x, y, cabin) {
  if (k === 'mole') return Math.abs(x - s.x) < 12 && y > s.base - 18 && y < s.base + 4;
  if (k === 'tortoise') return Math.abs(x - TORTH.x) < 13 && y > s.base - 18 && y < s.base + 4;
  if (k === 'snowleopard') return Math.abs(x - LEOH.x) < 13 && y > s.base - 22 && y < s.base + 4;
  if (k === 'axolotl') return cabin ? Math.abs(x - AXH.x) < 9 && Math.abs(y - AXH.y + 2) < 7 : Math.abs(x - s.x) < 14 && y > s.base - 13 && y < s.base + 5;
  if (!cabin && night()) return Math.hypot(x - s.x, y - (s.base - 4)) < 34;
  return Math.abs(x - s.x) < 10 && y > s.base - 24 && y < s.base + 3;
}
const _ranchItemsMF = ranchItems;
ranchItems = function (items, t) {
  _ranchItemsMF(items, t);
  if (Z.id !== 'home' || !save || !mfArt(Z)) return;
  for (const k of mineFriends()) { const s = mfHere(k); if (s) mfDraw(k, s, items, t, false); }
};
const _ranchTapMF = ranchTap;
ranchTap = function (x, y) {
  if (Z.id === 'home' && save) for (const k of mineFriends()) {
    const s = mfHere(k);
    if (!s || !mfHit(k, s, x, y, false)) continue;
    const st = mfStand(k, s);
    walkTo(st[0], st[1], () => { faceToward(witch, s.x - witch.x, s.base - witch.y); setTimeoutGame(() => openCare(k), .2); });
    return true;
  }
  return _ranchTapMF(x, y);
};
// at home, a tap on the axolotl in the pond is for it, not a cast
const _fishTapMF = fishTap;
fishTap = function (x, y) {
  if (!CAST && G.zone === 'home' && save) { const s = mfHere('axolotl'); if (s && mfHit('axolotl', s, x, y, false)) return false; }
  return _fishTapMF(x, y);
};
// in the cabin it's in the aquarium: a tap on it is for it; anywhere else on the tank, the tank
const _aquariumTapMF = aquariumTap;
aquariumTap = function (x, y) {
  if (G.zone === 'cabin' && save && mfHere('axolotl') && mfHit('axolotl', null, x, y, true)) {
    const a = Z.aquarium;
    walkTo(a.stand[0], a.stand[1], () => { witch.dir = 'up'; setTimeoutGame(() => openCare('axolotl'), .2); });
    return true;
  }
  return _aquariumTapMF(x, y);
};
// and in the tank itself, big, walking the sand with the fish
const _drawTankMF = drawTank;
drawTank = function (c, t, k) {
  _drawTankMF(c, t, k);
  if (!save || !rescued('axolotl') || mfSlot('axolotl') || !MFR.rects) return;
  const g = c.getContext('2d'), img = SHEETS[MFR.sheet], still = night(), u = still ? .5 : (Math.sin(t * .23) + 1) / 2, left = !still && Math.cos(t * .23) < 0;
  const r = MFR.rects[still ? 'axo_look_closed' : (t % 3.3) < .15 ? 'axo_look_closed' : 'axo_look'], x = Math.round(14 + u * (TW - 28) - r[2] / 2), y = TH - 6 - r[3] + (still ? 0 : Math.round(Math.sin(t * 2.4) * .6));
  if (!img) return;
  g.save();
  if (left) { g.translate(x * 2 + r[2], 0); g.scale(-1, 1); }
  g.drawImage(img, r[0], r[1], r[2], r[3], x, y, r[2], r[3]);
  g.restore();
};
const _openAquariumMF = openAquarium;
openAquarium = function (sel) {
  _openAquariumMF(sel);
  if (!save || !rescued('axolotl') || mfSlot('axolotl')) return;
  const wrap = $('#sheet-body .tankwrap');
  if (wrap) wrap.insertAdjacentHTML('afterend', '<p class="lede">The axolotl is staying in here for now, walking the sand on its little legs, till it has a lily pond of its own.</p>');
};
const _cabinItemsMF = cabinItems;
cabinItems = function (items) {
  _cabinItemsMF(items);
  if (G.zone !== 'cabin' || !save || !mfArt(Z)) return;
  for (const k of mineFriends()) { const s = mfHere(k); if (s) mfDraw(k, s, items, G.t, true); }
};
const _cabinTapMF = cabinTap;
cabinTap = function (x, y) {
  if (G.zone === 'cabin' && save) for (const k of mineFriends()) {
    const s = mfHere(k);
    if (!s || !mfHit(k, s, x, y, true)) continue;
    const [sx, sy] = k === 'tortoise' || k === 'snowleopard' ? nearestFree(s.x - 20, s.base + 7) : nearestFree(s.x + 6, s.base + 12);   // the little ones: beside them, not over them
    walkTo(sx, sy, () => { faceToward(witch, s.x - witch.x, s.base - 10 - witch.y); if (witch.dir === 'down') witch.dir = 'up'; setTimeoutGame(() => openCare(k), .2); });
    return true;
  }
  return _cabinTapMF(x, y);
};

// ------------------------------------------------------------------ the journal
const _friendsHtmlMF = friendsHtml;
friendsHtml = function () {
  const rows = Object.keys(MF).filter(k => save.met.includes(k) || rescued(k)).map(k => {
    const A = ANIMALS[k], done = rescued(k);
    const line = done ? (mfSlot(k) ? MF[k].home : MF[k].wait) : MF[k].todo();
    return `<div class="friend"><div class="tile sm">${img(A.icon, .75)}</div><div><b>${A.name}</b>${done ? ` <span class="tag">Home</span><div class="hearts">${trustRow(trustOf(k).pts)}</div>` : ''}<small>${line}</small></div></div>`;
  }).join('');
  return _friendsHtmlMF() + (rows ? `<h4>From the mine</h4>${rows}` : '');
};

// ------------------------------------------------------------------ what each gives back, at two hearts and at three
// The bat pup: seeds from its midnight feasts; then the fruit grows a little faster.
// The mole: something it pushed up out of a fresh molehill (a geode, mostly); then its
// tunnels under the garden loosen the soil, and the radishes and carrots grow faster.
// The axolotl: something pretty it brought up from the bottom of the pond (a crystal,
// mostly); then the pond is livelier, and rarer fish bite there more often.
// The tortoise: something warm it found pottering about (sunflower seeds, mostly, or a
// bead of amber); then it nibbles the weeds round the sunniest crops, which grow faster.
// The snow leopard cub: something it found batting about in the snow (snowdrops, mostly,
// or a lump of moonsteel); then the frost wisps' breath can't chill her any more.
const BAT_SEEDS = ['strawberry', 'dewberry', 'honeymelon'], MOLE_ROOTS = ['radish', 'carrot'], TORT_SUN = ['sunflower', 'lavender', 'pumpkin'];
const MF_PERKS = {
  batpup: {gift: 'Seeds, from its midnight feasts', help: 'Visits the garden at night: your fruit grows a little faster'},
  mole: {gift: 'Whatever it pushes up out of a fresh molehill', help: 'Tunnels under the garden: radishes and carrots grow a little faster'},
  axolotl: {gift: 'Something pretty it brought up from the bottom of the pond', help: 'Keeps the pond lively: rarer fish bite at home more often'},
  tortoise: {gift: 'Something warm it found, pottering about', help: 'Nibbles the weeds in the garden: sunflowers, lavender and pumpkins grow a little faster'},
  snowleopard: {gift: 'Something it found, batting about in the snow', help: 'Keeps you cosy: the frost wisps’ breath can’t chill you any more'},
};
const MF_GIFT_DX = {batpup: [17, 7], mole: [16, 4], axolotl: [-14, 4], tortoise: [-22, -6], snowleopard: [6, 3]};       // the axolotl's and the tortoise's on the far side from her; the cub's at its paws
for (const k in MF_PERKS) {
  Object.defineProperty(PERKS, k, {enumerable: true, get: () => save && rescued(k) && mfSlot(k) ? MF_PERKS[k] : undefined});
  Object.defineProperty(GIFT_AT, k, {enumerable: true, get: () => { const s = save && mfSlot(k); return s ? [s.stand[0] + MF_GIFT_DX[k][0] * (s.flip ? -1 : 1), s.stand[1] + MF_GIFT_DX[k][1]] : [-99, -99]; }});
}
BAT_SEEDS.forEach(c => giftImg('seed_' + c));
['berry', 'm_geode', 'm_copper', 'm_iron', 'm_quartz', 'm_amethyst', 'm_shellfossil', 'seed_sunflower', 'm_amber', 'm_fireopal', 'snowdrop', 'm_moonsteel', 'm_frostpearl'].forEach(giftImg);
const _giftForMF = giftFor;
giftFor = function (k) {
  if (k === 'batpup') return {['seed_' + BAT_SEEDS[hashStr(dayKey() + ':batpup') % BAT_SEEDS.length]]: 2};
  if (k === 'mole') { const h = hashStr(dayKey() + ':mole') % 6; return h < 3 ? {geode: 1} : h < 5 ? {copper: 3} : {iron: 2}; }
  if (k === 'axolotl') { const h = hashStr(dayKey() + ':axolotl') % 6; return h < 3 ? {quartz: 2} : h < 5 ? {amethyst: 1} : {shellfossil: 1}; }
  if (k === 'tortoise') { const h = hashStr(dayKey() + ':tortoise') % 6; return h < 3 ? {seed_sunflower: 2} : h < 5 ? {amber: 1} : {fireopal: 1}; }
  if (k === 'snowleopard') { const h = hashStr(dayKey() + ':snowleopard') % 6; return h < 3 ? {snowdrop: 2} : h < 5 ? {moonsteel: 1} : {frostpearl: 1}; }
  return _giftForMF(k);
};
const _giftLineMF = giftLine;
giftLine = function (k, g) {
  if (k === 'batpup') return `Two ${lc(itemName(Object.keys(g)[0], 2))}, dropped by the grotto. Someone had a midnight feast.`;
  if (k === 'axolotl') return g.quartz ? 'Two little quartz crystals, left on the bank by the pond. It must have brought them up from the bottom.'
    : g.amethyst ? 'An amethyst, left on the bank by the pond, still wet. Where did it find that?' : 'A spiral shell turned to stone, left on the bank by the pond. A present from the bottom.';
  if (k === 'tortoise') return g.seed_sunflower ? 'Two sunflower seeds, set down on the warm sand by the grove. It must have saved them for you.'
    : g.amber ? 'A bead of amber, warm from the sun, left on the sand by the grove. Where does it find these?' : 'A fire opal, glowing like a coal on the warm sand by the grove. It looks very pleased with itself.';
  if (k === 'snowleopard') return g.snowdrop ? 'Two snowdrops, dropped in the snow by the frost pool. It must have carried them all the way down from the ridge.'
    : g.moonsteel ? 'A lump of moonsteel ore, batted about the snow by the frost pool until it shines.' : 'A frost pearl, half buried in the snow by the frost pool. Somebody has been playing with it all night.';
  if (k === 'mole') return g.geode ? 'A geode, pushed up out of a fresh molehill. It rattles!' : `${g.copper ? 'Three lumps of copper ore' : 'Two lumps of iron ore'}, pushed up out of a fresh molehill. Somebody’s been tunnelling deep.`;
  return _giftLineMF(k, g);
};
const _drawGiftMF = drawGift;
drawGift = function (k, t) {
  if (!MF_PERKS[k]) return _drawGiftMF(k, t);
  const g = giftFor(k), [x, y] = GIFT_AT[k], item = Object.keys(g)[0], s = ITEMS[item].icon;
  giftShadow(x, y - 1, 14);
  if (k === 'axolotl') {                               // on the bank, in a little wet patch
    ctx.fillStyle = 'rgba(120,190,210,.45)'; ctx.fillRect(Math.round(x) - 6, Math.round(y) - 1, 12, 2); ctx.fillRect(Math.round(x) - 4, Math.round(y) - 2, 8, 1);
    if (g.quartz) { giftIcon(s, x - 3, y); giftIcon(s, x + 4, y + 1); } else giftIcon(s, x, y - 1);
  } else if (k === 'tortoise') {                       // in a little scuff in the warm sand
    ctx.fillStyle = 'rgba(176,132,70,.5)'; ctx.fillRect(Math.round(x) - 6, Math.round(y) - 1, 12, 2); ctx.fillRect(Math.round(x) - 4, Math.round(y) - 2, 8, 1);
    if (g.seed_sunflower) { giftIcon(s, x - 3, y); giftIcon(s, x + 4, y + 1); } else giftIcon(s, x, y - 1);
  } else if (k === 'snowleopard') {                    // in a little scuff in the snow, where it was batted about
    ctx.fillStyle = 'rgba(120,150,200,.45)'; ctx.fillRect(Math.round(x) - 6, Math.round(y) - 1, 12, 2); ctx.fillRect(Math.round(x) - 4, Math.round(y) - 2, 8, 1);
    if (g.snowdrop) { giftIcon(s, x - 3, y); giftIcon(s, x + 4, y + 1); } else giftIcon(s, x, y - 1);
  } else if (k === 'mole') {                           // on a little heap of fresh earth
    ctx.fillStyle = '#6e5040'; ctx.fillRect(Math.round(x) - 6, Math.round(y) - 1, 12, 2); ctx.fillStyle = '#8e6a50'; ctx.fillRect(Math.round(x) - 4, Math.round(y) - 2, 8, 1);
    giftIcon(s, x, y - 1);
  } else { giftIcon(s, x - 3, y); giftIcon(s, x + 4, y + 1); }
  const ph = (t + (hashStr(k) % 10) * .31) % 2.8;
  if (ph < .85) drawSparkle(x + 5, y - 12, ph, true);
};
const _perkLineMF = perkLine;
perkLine = (k, n) => n === 3 && MF_PERKS[k] && PERKS[k]
  ? (giftsOf(), {batpup: ' Now it helps out: it visits the garden at night, so your fruit grows a little faster.',
                 mole: ' Now it helps out: it tunnels under the garden, so your radishes and carrots grow a little faster.',
                 axolotl: ' Now it helps out: it keeps the pond lively, so rarer fish bite at home more often.',
                 tortoise: ' Now it helps out: it potters round the garden nibbling the weeds, so your sunflowers, lavender and pumpkins grow a little faster.',
                 snowleopard: ' Now it helps out: it keeps you cosy, so the frost wisps’ breath can’t chill you any more.'}[k])
  : _perkLineMF(k, n);
const _growBoostMF = growBoost;
growBoost = crop => _growBoostMF(crop) * (save && save.rescued ? (BAT_SEEDS.includes(crop) && save.rescued.includes('batpup') && helps('batpup') ? 1.15 : 1) * (MOLE_ROOTS.includes(crop) && save.rescued.includes('mole') && helps('mole') ? 1.2 : 1)
  * (TORT_SUN.includes(crop) && save.rescued.includes('tortoise') && helps('tortoise') ? 1.2 : 1) : 1);
// the axolotl's pond: when it helps, the fish that aren't everyday ones bite at home twice as often
const _pickFishMF = pickFish;
pickFish = function (water) {
  if (!(water === 'pond' && G.zone === 'home' && save && rescued('axolotl') && mfSlot('axolotl') && helps('axolotl'))) return _pickFishMF(water);
  const list = biteable(water), wt = id => RARITY[FISH[id].rarity].w * (FISH[id].rarity === 'common' ? 1 : 2);
  let r = rand() * list.reduce((a, id) => a + wt(id), 0);
  for (const id of list) if ((r -= wt(id)) < 0) return id;
  return list[0];
};
// the cub's help: a frost wisp's breath can't chill her any more
const _glChillMF = glChill;
glChill = function (c) {
  if (!(save && rescued('snowleopard') && mfSlot('snowleopard') && helps('snowleopard'))) return _glChillMF(c);
  if (GL.faint || !mm()) return;
  mnFX('thaw', {x: witch.x, y: witch.y});
  const S = mineS();
  if (!S.leoWarm) { S.leoWarm = 1; persist(); bubble('Brrr… no, not cold at all. Cosy as a snow leopard’s tail round my toes.', witch.x, witch.y - 60, 3.2); }
};
