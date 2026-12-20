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
// lower, and a fidget sends it back up a step. On the blanket it eats, and comes
// home in her hood. By day it sleeps upside down in the grotto's hollow; at night
// it flits about. Its gift is seeds from its midnight feasts; its help, the fruit
// in the garden grows a little faster.
//
// The mole (floor 17, the Old Workings): it tunnels round and round under a ring of
// molehills, popping up for a frightened peek. She watches the ridge in the earth and
// sets a worm by the hill it's heading for; three found, and it follows a trail of
// worms to her boots. It lives in the grotto's molehills (or the moving boxes in the
// cabin); its gift is whatever it pushes up (a geode, mostly), and its help, softer
// soil for the radishes and carrots. Loaded after mineart.js; shares the page's globals.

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
    todo: () => mfS().paid.batpup ? 'Its blanket is ready. Go back down to floor 7, turn your lantern down, and keep still.'
      : BAT_SWEET.some(i => has(i)) ? 'You have something sweet for it. Go back down to floor 7.' : 'Too scared to come down. Something sweet might coax it: a plum, a peach, berries…'},
  mole: {floor: 17, name: 'Mole', icon: 'a_mole', where: 'the mine, floor 17',
    fav: ['truffle', 'carrot', 'radish'], pet: 'It sniffs your hand all over with its pink nose, then leans its whole weight on your thumb.',
    home: 'Lives in the grotto’s molehills, and pops up to say hello.',
    wait: 'Has made a nest in the moving boxes, waiting for a grotto of its own.',
    cabin: {x: 150, base: 356}, likes: 'Carrots and radishes are its favourites, and a truffle is a feast.',
    todo: () => 'Tunnelling round and round under floor 17. Watch the ridge in the earth, and set a worm by the molehill it’s heading for.'},
};
for (const [k, F] of Object.entries(MF)) {
  ANIMALS[k] = {name: F.name, where: F.where, icon: F.icon};
  CARE[k] = {fav: F.fav, pet: F.pet};
}
VOICE.batpup = VOICE.mole = 'squeak';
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
  const fruit = paid || BAT_SWEET.find(i => has(i));
  walkTo(BAT.lay[0], BAT.lay[1], () => {
    witch.dir = 'up';
    if (first) tracked('batpup', 'A bat pup on floor 7 of the mine, too scared to come down off its root.');
    if (!fruit) {
      say(first ? 'A bat pup! All alone, hanging on by its toes, and shaking like a leaf. Its tummy rumbles. Something sweet might coax it down: a plum, a peach, some berries…'
                : 'The bat pup’s tummy rumbles. Something sweet might coax it down: a plum, a peach, some berries…', 4.6);
      return;
    }
    if (!paid) { take(fruit, 1); mfS().paid.batpup = fruit; persist(); }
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
  mgStart({k: 'batpup', need: 4, how: 'Your lantern is too bright for it. Tap yourself to turn it down.',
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
  mgStart({k: 'mole', need: 3, how: 'Watch the ridge in the earth. Tap the molehill it’s heading for, to set a worm by it.',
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
  return _mineSniffMF();
};
// and in the mole's soft earth, at last, Yuuki has somewhere to dig
const _mineDigMF = mineDig;
mineDig = function () {
  const m = mm();
  if (m && m.den === 'mole') { pawSay(rescued('mole') ? 'Yuuki digs a very proud hole in the soft earth. Nobody’s home.' : 'Yuuki digs in the soft earth and turns up a worm. She is enormously proud of it.', 3); mnFX('dig', {x: pup.x, y: pup.y}); return true; }
  return _mineDigMF();
};

// ------------------------------------------------------------------ at home: in its habitat, or waiting in the cabin
function mfDraw(k, s, items, t, cabin) {
  if (k === 'mole') { moleDraw(s, items, t, cabin); return; }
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
// where to tap it: its body, hanging, or wherever it's flying
function mfHit(k, s, x, y, cabin) {
  if (k === 'mole') return Math.abs(x - s.x) < 12 && y > s.base - 18 && y < s.base + 4;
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
    walkTo(s.stand[0], s.stand[1], () => { faceToward(witch, s.x - witch.x, s.base - witch.y); setTimeoutGame(() => openCare(k), .2); });
    return true;
  }
  return _ranchTapMF(x, y);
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
    const [sx, sy] = nearestFree(s.x + 6, s.base + 12);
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
const BAT_SEEDS = ['strawberry', 'dewberry', 'honeymelon'], MOLE_ROOTS = ['radish', 'carrot'];
const MF_PERKS = {
  batpup: {gift: 'Seeds, from its midnight feasts', help: 'Visits the garden at night: your fruit grows a little faster'},
  mole: {gift: 'Whatever it pushes up out of a fresh molehill', help: 'Tunnels under the garden: radishes and carrots grow a little faster'},
};
const MF_GIFT_DX = {batpup: [17, 7], mole: [16, 4]};
for (const k in MF_PERKS) {
  Object.defineProperty(PERKS, k, {enumerable: true, get: () => save && rescued(k) && mfSlot(k) ? MF_PERKS[k] : undefined});
  Object.defineProperty(GIFT_AT, k, {enumerable: true, get: () => { const s = save && mfSlot(k); return s ? [s.stand[0] + MF_GIFT_DX[k][0] * (s.flip ? -1 : 1), s.stand[1] + MF_GIFT_DX[k][1]] : [-99, -99]; }});
}
BAT_SEEDS.forEach(c => giftImg('seed_' + c));
['m_geode', 'm_copper', 'm_iron'].forEach(giftImg);
const _giftForMF = giftFor;
giftFor = function (k) {
  if (k === 'batpup') return {['seed_' + BAT_SEEDS[hashStr(dayKey() + ':batpup') % BAT_SEEDS.length]]: 2};
  if (k === 'mole') { const h = hashStr(dayKey() + ':mole') % 6; return h < 3 ? {geode: 1} : h < 5 ? {copper: 3} : {iron: 2}; }
  return _giftForMF(k);
};
const _giftLineMF = giftLine;
giftLine = function (k, g) {
  if (k === 'batpup') return `Two ${lc(itemName(Object.keys(g)[0], 2))}, dropped by the grotto. Someone had a midnight feast.`;
  if (k === 'mole') return g.geode ? 'A geode, pushed up out of a fresh molehill. It rattles!' : `${g.copper ? 'Three lumps of copper ore' : 'Two lumps of iron ore'}, pushed up out of a fresh molehill. Somebody’s been tunnelling deep.`;
  return _giftLineMF(k, g);
};
const _drawGiftMF = drawGift;
drawGift = function (k, t) {
  if (!MF_PERKS[k]) return _drawGiftMF(k, t);
  const g = giftFor(k), [x, y] = GIFT_AT[k], item = Object.keys(g)[0], s = ITEMS[item].icon;
  giftShadow(x, y - 1, 14);
  if (k === 'mole') {                                  // on a little heap of fresh earth
    ctx.fillStyle = '#6e5040'; ctx.fillRect(Math.round(x) - 6, Math.round(y) - 1, 12, 2); ctx.fillStyle = '#8e6a50'; ctx.fillRect(Math.round(x) - 4, Math.round(y) - 2, 8, 1);
    giftIcon(s, x, y - 1);
  } else { giftIcon(s, x - 3, y); giftIcon(s, x + 4, y + 1); }
  const ph = (t + (hashStr(k) % 10) * .31) % 2.8;
  if (ph < .85) drawSparkle(x + 5, y - 12, ph, true);
};
const _perkLineMF = perkLine;
perkLine = (k, n) => n === 3 && MF_PERKS[k] && PERKS[k]
  ? (giftsOf(), k === 'batpup' ? ' Now it helps out: it visits the garden at night, so your fruit grows a little faster.' : ' Now it helps out: it tunnels under the garden, so your radishes and carrots grow a little faster.')
  : _perkLineMF(k, n);
const _growBoostMF = growBoost;
growBoost = crop => _growBoostMF(crop) * (save && save.rescued ? (BAT_SEEDS.includes(crop) && save.rescued.includes('batpup') && helps('batpup') ? 1.15 : 1) * (MOLE_ROOTS.includes(crop) && save.rescued.includes('mole') && helps('mole') ? 1.2 : 1) : 1);
