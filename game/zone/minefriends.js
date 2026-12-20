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
// in the garden grows a little faster. Loaded after mineart.js; shares the page's globals.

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
    cabin: {x: 142, base: 229}},
};
for (const [k, F] of Object.entries(MF)) {
  ANIMALS[k] = {name: F.name, where: F.where, icon: F.icon};
  CARE[k] = {fav: F.fav, pet: F.pet};
}
VOICE.batpup = 'squeak';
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
    `<div class="need">${img('heart', .75)}<div style="flex: 1">${A.name} ♥<small>Pet it and feed it each day, like your friends at the ranch. ${k === 'batpup' ? 'Fruit is its favourite.' : ''}</small></div></div>`;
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
  return _mineSniffMF();
};

// ------------------------------------------------------------------ at home: in its habitat, or waiting in the cabin
function mfDraw(k, s, items, t, cabin) {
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
// where to tap it: its body, hanging, or wherever it's flying
function mfHit(k, s, x, y, cabin) {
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
    const line = done ? (mfSlot(k) ? MF[k].home : MF[k].wait)
      : mfS().paid[k] ? `Its blanket is ready. Go back down to ${A.where.replace('the mine, ', '')}, turn your lantern down, and keep still.`
      : BAT_SWEET.some(i => has(i)) ? `You have something sweet for it. Go back down to ${A.where.replace('the mine, ', '')}.` : 'Too scared to come down. Something sweet might coax it: a plum, a peach, berries…';
    return `<div class="friend"><div class="tile sm">${img(A.icon, .75)}</div><div><b>${A.name}</b>${done ? ` <span class="tag">Home</span><div class="hearts">${trustRow(trustOf(k).pts)}</div>` : ''}<small>${line}</small></div></div>`;
  }).join('');
  return _friendsHtmlMF() + (rows ? `<h4>From the mine</h4>${rows}` : '');
};

// ------------------------------------------------------------------ what it gives back: seeds at two hearts, faster fruit at three
const BAT_SEEDS = ['strawberry', 'dewberry', 'honeymelon'];
Object.defineProperty(PERKS, 'batpup', {enumerable: true, get: () => save && rescued('batpup') && mfSlot('batpup')
  ? {gift: 'Seeds, from its midnight feasts', help: 'Visits the garden at night: your fruit grows a little faster'} : undefined});
Object.defineProperty(GIFT_AT, 'batpup', {enumerable: true, get: () => { const s = save && mfSlot('batpup'); return s ? [s.stand[0] + 17, s.stand[1] + 7] : [-99, -99]; }});
BAT_SEEDS.forEach(c => giftImg('seed_' + c));
const _giftForMF = giftFor;
giftFor = function (k) {
  if (k !== 'batpup') return _giftForMF(k);
  return {['seed_' + BAT_SEEDS[hashStr(dayKey() + ':batpup') % BAT_SEEDS.length]]: 2};
};
const _giftLineMF = giftLine;
giftLine = function (k, g) {
  if (k !== 'batpup') return _giftLineMF(k, g);
  const s = Object.keys(g)[0];
  return `Two ${lc(itemName(s, 2))}, dropped by the grotto. Someone had a midnight feast.`;
};
const _drawGiftMF = drawGift;
drawGift = function (k, t) {
  if (k !== 'batpup') return _drawGiftMF(k, t);
  const g = giftFor(k), [x, y] = GIFT_AT[k], s = ITEMS[Object.keys(g)[0]].icon;
  giftShadow(x, y - 1, 14);
  giftIcon(s, x - 3, y); giftIcon(s, x + 4, y + 1);
  const ph = (t + (hashStr(k) % 10) * .31) % 2.8;
  if (ph < .85) drawSparkle(x + 5, y - 12, ph, true);
};
const _perkLineMF = perkLine;
perkLine = (k, n) => k === 'batpup' && n === 3 && PERKS.batpup ? (giftsOf(), ' Now it helps out: it visits the garden at night, so your fruit grows a little faster.') : _perkLineMF(k, n);
const _growBoostMF = growBoost;
growBoost = crop => _growBoostMF(crop) * (BAT_SEEDS.includes(crop) && save && save.rescued && save.rescued.includes('batpup') && helps('batpup') ? 1.15 : 1);
