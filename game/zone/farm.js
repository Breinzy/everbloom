'use strict';
// Everbloom's farm: sixteen beds in the garden at home, ten crops that grow in
// real time, one big bag, and the cauldron that turns crops into treats.
// Every action is a tap, with no tools: tap an empty bed to plant, a dry one
// to water, a ripe one to harvest.
//
// Growing: a crop needs one watering and `grow` real seconds, and it grows
// whether the game's open or not: five minutes for a radish, overnight for a
// moonbloom, two days for a star lily. Until it's watered it waits. Nothing
// ever wilts or dies.
//
// Progress: each friend she rescues brings seeds she can't get any other way
// and digs two new beds. Rescues never need a crop: she finds a friend and
// helps it there and then. The crops go into Hazel's treats (each friend's
// favourite, brewed as often as she likes), dishes, gifts and the market.
// Every harvest gives a seed or two back, so she can never get stuck.
// Loaded after game.js; both share the page's globals.

const MIN = 60, HOUR = 3600;
const CROPS = {
  radish:     {name: 'Radish', plural: 'Radishes', grow: 5 * MIN, yield: 2, note: 'Up before the kettle’s boiled.'},
  carrot:     {name: 'Carrot', plural: 'Carrots', grow: 15 * MIN, yield: 2, note: 'Crunchy. Bunnies go wild for them.'},
  strawberry: {name: 'Strawberry', plural: 'Strawberries', grow: 1 * HOUR, yield: 3, note: 'Sweet, red and a little bit sun-warm.'},
  pumpkin:    {name: 'Pumpkin', plural: 'Pumpkins', grow: 4 * HOUR, yield: 1, note: 'Big, round and very proud of itself.'},
  lavender:   {name: 'Lavender', plural: 'Lavender', grow: 2 * HOUR, yield: 3, note: 'Smells like a nap in the sun.'},
  sunflower:  {name: 'Sunflower', plural: 'Sunflowers', grow: 6 * HOUR, yield: 2, note: 'Turns its face to watch you go by.'},
  dewberry:   {name: 'Dewberry', plural: 'Dewberries', grow: 8 * HOUR, yield: 3, note: 'Every berry holds a drop of morning.'},
  moonbloom:  {name: 'Moonbloom', plural: 'Moonblooms', grow: 8 * HOUR, yield: 2, moon: 1, note: 'Plant it before bed, and it’s in bloom by breakfast.'},
  honeymelon: {name: 'Honeymelon', plural: 'Honeymelons', grow: 24 * HOUR, yield: 1, note: 'Takes a whole day. Worth every minute.'},
  starlily:   {name: 'Star lily', plural: 'Star lilies', grow: 48 * HOUR, yield: 1, moon: 1, note: 'Two whole days, opening a little at a time. Legendary.'},
};
const ANIMALS = {
  fox:      {name: 'Fox kit', where: 'Whisperwood', icon: 'fox'},
  bunny:    {name: 'Bunny', where: 'Clover Meadow', icon: 'a_bunny'},
  hedgehog: {name: 'Hedgehog', where: 'Clover Meadow, by the leaf pile', icon: 'a_hedgehog'},
  fawn:     {name: 'Fawn', where: 'Lakeside', icon: 'a_fawn'},
  owl:      {name: 'Owl', where: 'the Old Oak', icon: 'a_owl', soon: true},
  redpanda: {name: 'Red panda', where: 'Mistpine Ridge', icon: 'a_redpanda'},
  stag:     {name: 'White stag', where: 'the Moonlit Glade', icon: 'a_stag', soon: true},
};
// friends whose rescue isn't built yet stay out of the cauldron and the journal, and so
// does the fawn's posy, which was never brewed (game: fawn.js)
const lureReady = l => !ANIMALS[l.animal].soon && !l.game;
// Each friend's favourite treat, and what the friend brings when it's rescued (gift, beds).
// The treats used to be lures, needed before a rescue; now they're just treats, brewed any time.
const LURES = [
  {id: 'tart', name: 'Honey-berry tart', animal: 'fox', needs: {strawberry: 3, honey: 1}, gift: {seed_strawberry: 3}, beds: 2},
  {id: 'crunch', name: 'Carrot crunch', animal: 'bunny', needs: {carrot: 3, radish: 2}, gift: {seed_pumpkin: 2}, beds: 2},
  {id: 'pie', name: 'Pumpkin pie', animal: 'hedgehog', needs: {pumpkin: 1, strawberry: 2}, gift: {seed_lavender: 2, seed_sunflower: 2}, beds: 2},
  {id: 'posy', name: 'Meadow posy', animal: 'fawn', needs: {}, game: true, gift: {seed_dewberry: 2, seed_moonbloom: 2}, beds: 2},   // hide-and-seek instead
  {id: 'moontea', name: 'Moon tea', animal: 'owl', needs: {moonbloom: 2, lavender: 1, honey: 1}, gift: {seed_honeymelon: 1}, beds: 2},
  {id: 'parfait', name: 'Melon parfait', animal: 'redpanda', needs: {honeymelon: 1, dewberry: 3}, gift: {seed_starlily: 1}, beds: 2},
  {id: 'wreath', name: 'Starlight wreath', animal: 'stag', needs: {starlily: 2, moonbloom: 2, sunflower: 2}, gift: {}, beds: 0},
];
const ITEMS = {};
for (const [id, c] of Object.entries(CROPS)) {
  ITEMS[id] = {name: c.name, plural: c.plural, kind: 'harvest', icon: id, note: c.note};
  ITEMS['seed_' + id] = {name: `${c.name} seed`, plural: `${c.name} seeds`, kind: 'seeds', icon: 'seed_' + id, crop: id};
}
Object.assign(ITEMS, {
  berries: {name: 'Wild berry', plural: 'Wild berries', kind: 'found', icon: 'berry', note: 'From the bushes at home and in Whisperwood. They grow back every day.'},
  honey: {name: 'Honey', plural: 'Honey', kind: 'found', icon: 'honey', note: 'The bees share a little every day.'},
  blanket: {name: 'Pink blanket', plural: 'Pink blanket', kind: 'keep', icon: 'blanket', note: 'Soft and warm. Lovely to curl up in, for you or a rescued friend.'},
});
for (const l of LURES) ITEMS[l.id] = {name: l.name, plural: l.name + 's', kind: 'lure', icon: l.id,
                                      note: `Hazel’s recipe. The ${ANIMALS[l.animal].name.toLowerCase()}’s favourite treat.`};
const KINDS = [['seeds', 'Seeds'], ['harvest', 'Harvest'], ['found', 'Found'], ['lure', 'Treats'], ['keep', 'Keepsakes']];
const iconSize = name => ICON_SIZES[name] || [40, 40];
const img = (name, k = .75, cls = '') => { const [w, h] = iconSize(name); return `<img class="${cls}" src="${icoURL(name)}" alt="" width="${w * k}" height="${h * k}">`; };

// ------------------------------------------------------------------ the save: the bag, the beds, who she's met
// (where it's kept, and how it's read and written: store.js)
let save = null;
const farmZ = () => zones.home.Z.farm;
const isOpen = i => farmZ().order.indexOf(i) < save.open;
const has = (item, n = 1) => (save.bag[item] || 0) >= n;
function freshSave() {
  const now = realNow(), f = farmZ();
  // an empty bag: the seeds come in the post (mail.js), and the blanket is packed in a box in the cabin
  const s = {v: 1, zone: 'home', bag: {}, beds: f.beds.map(() => null),
             open: f.open, met: [], rescued: [], daily: {}, lastSeed: 'radish', tut: {}, story: {done: false}, folk: {}};
  // Hazel's old strawberry patch is still growing: one bed ripe, one thirsty
  s.beds[f.order[0]] = {crop: 'strawberry', g: CROPS.strawberry.grow, wet: false, ripe: true, last: now, hazel: 1};
  s.beds[f.order[1]] = {crop: 'strawberry', g: CROPS.strawberry.grow / 2, wet: false, last: now, hazel: 1};
  return s;
}
function loadSave() {
  save = Store.found;                                                      // null: the phone's been asked, and there certainly isn't one
  G.fresh = !save;
  // the valley's clock (game.js): a new game wakes at 7 am on today's date; a game from the
  // days of the real clock carries on from now (and any time the playtest panel skipped)
  G.clock = save && save.clock || (save ? Date.now() + (save.skew || 0) * 1000 : new Date().setHours(7, 0, 0, 0));
  if (save && !save.clockV && new Date(G.clock).getHours() < 6) G.clock = new Date(G.clock).setHours(7, 0, 0, 0);   // not in the small hours
  if (save && (save.clockV || 0) < 2) clockMigrate(save);
  save = save || freshSave();
  save.clockV = 2; save.clock = G.clock; delete save.skew;
  // a game from before the tips: she knows her way round the garden already
  if (!G.fresh && !save.tut.tips) for (const k of ['walk', 'pick', 'plant', 'explore']) save.tut['tip_' + k] = 1;
  save.tut.tips = 1;
  fishSave();
  purse();
  // an old save opened box 2 and was closed before the blanket landed in the bag: it's there now
  if (save.cabin && (save.cabin.unpacked || []).includes(2) && !has('blanket')) save.bag.blanket = 1;
  G.done = save.story.done;                                                // she's found the fox kit
  for (const b of save.beds) tickBed(b);
}
// A game from before the two clocks (its garden grew in the valley's hours, or in the very
// first days in real minutes, always with a few waterings): a bed keeps the share it's
// grown, and one that's been watered is watered for good. The little ones' ages were
// counted in the valley's days (families.js).
const OLD_GROW = [{radish: 180, carrot: 900, strawberry: 2700, pumpkin: 10800, lavender: 7200, sunflower: 21600,
                   dewberry: 28800, moonbloom: 21600, honeymelon: 86400, starlily: 129600},
                  {radish: 10800, carrot: 28800, strawberry: 86400, pumpkin: 172800, lavender: 129600, sunflower: 86400,
                   dewberry: 216000, moonbloom: 86400, honeymelon: 259200, starlily: 129600}];
function clockMigrate(s) {
  const old = OLD_GROW[s.clockV || 0], now = Date.now();
  for (const b of s.beds) {
    if (!b || !old[b.crop]) continue;
    const full = CROPS[b.crop].grow;
    b.g = b.ripe ? full : Math.min(full * .98, b.g / old[b.crop] * full);
    delete b.wetTo; b.last = now;
  }
  const days = new Date(G.clock).setHours(12, 0, 0, 0) / 864e5 - new Date(now - DAWN).setHours(12, 0, 0, 0) / 864e5;
  for (const K of Object.values((s.fam || {}).kin || {})) if (K.born) K.born = Math.round(K.born - days);
}
// What a tap does to the save is worked out and written down there and then: the cost,
// that it's done, and everything she gets. Only the look of it (icons flying, a sound, a
// word) takes its time. So a phone that's put away in the middle never loses her a thing.
let dirty = 0, holding = 0;                                               // changes not on the phone yet; how many together()s deep
function persist() {
  if (!save) return;
  save.story = {done: G.done};
  if (RECORD) return;
  if (holding) { dirty++; return; }                                       // the middle of something: all of it goes in at the end, or none
  const how = Store.write(save);
  if (how === 'ok') saved();
  else if (how !== 'asleep') {                                            // the last good save's still there, whole
    dirty++;
    const n = dirty;
    if (how === 'late') Store.flush().then(ok => { if (!ok) saveFailed(); else if (dirty === n) saved(); });    // the second copy may have room for it
    else saveFailed();
  }
}
function saved() { dirty = 0; if (SAVING.tries) saveBack(); }
// one thing she's done, however many helpers it takes: one save, with all of it in
function together(f) {
  holding++;
  try { return f(); }
  finally { if (!--holding) persist(); }
}
// A save that wouldn't go in (the phone's full, or won't let us): nothing's forgotten, it's
// tried again by itself, and a small note stays up till it's worked.
const SAVING = {tries: 0, timer: 0};
function saveFailed() {
  clearTimeout(SAVING.timer);
  if (Store.asleep) return;
  SAVING.timer = setTimeout(() => persist(), Math.min(30, 2 ** SAVING.tries) * 1000);
  if (!SAVING.tries++) { document.body.classList.add('unsaved'); $('#unsaved-try').textContent = 'Try again'; show('#unsaved', true); }
}
function saveBack() {
  clearTimeout(SAVING.timer);
  SAVING.tries = 0;
  document.body.classList.remove('unsaved'); show('#unsaved', false);
  if (G.t) toast('All saved', 'Everything you’ve done is safe again.', 'heart');
}
$('#unsaved-try').addEventListener('click', () => {
  persist();
  if (!SAVING.tries) return;
  $('#unsaved-try').textContent = 'Not yet…';
  setTimeout(() => { $('#unsaved-try').textContent = 'Try again'; }, 1400);
});
addEventListener('visibilitychange', () => { if (document.hidden) { persist(); Store.flush(); } });
// after: how long till it's seen to land in the bag (it's in there from now)
function gain(item, n, wx, wy, after = 0) {
  save.bag[item] = (save.bag[item] || 0) + n;
  if (ITEMS[item].crop) (save.everSeed = save.everSeed || {})[ITEMS[item].crop] = 1;   // Felix stocks any seed she's ever had
  if (wx !== undefined) for (let k = 0; k < Math.min(n, 3); k++) flyToBag(ITEMS[item].icon, wx + k * 3, wy - k * 2, after + k * .12);
  persist();
}
function take(item, n) { save.bag[item] -= n; if (save.bag[item] <= 0) delete save.bag[item]; persist(); }
const itemName = (item, n) => n === 1 ? ITEMS[item].name : ITEMS[item].plural;
const bagLine = () => 'Into your bag.';
function meet(animal) { if (!save.met.includes(animal)) { save.met.push(animal); persist(); } }

// ------------------------------------------------------------------ which day is it?
// A real day, from 5 in the morning (so a late night is still today): the berries, the hives,
// gifts, digs, a cuddle's worth, the notes on the board. (The r keeps it apart from the
// valley's days, which old saves are full of.)
const DAWN = 5 * 3600e3;
const dayKey = () => 'r' + new Date(realNow() - DAWN).toDateString();
const dayNum = () => Math.floor(new Date(realNow() - DAWN).setHours(12, 0, 0, 0) / 864e5);
// one of the valley's own days, midnight to midnight
const valleyKey = () => new Date(clockNow()).toDateString();
const valleyNum = () => Math.floor(new Date(clockNow()).setHours(12, 0, 0, 0) / 864e5);
// what happens overnight (the tree grows, the post comes, somebody new turns up, a
// shy newcomer turns up): a night's sleep in the valley will do it, and so will a real one.
// Nothing in the story ever has to wait for tomorrow
const storyKey = () => new Date(clockNow() - 6 * 3600e3).toDateString() + '/' + dayKey();
const spotDone = s => s.daily ? save.daily[Z.id + ':' + s.id] === dayKey() : s.done;
function markSpot(s) { if (s.daily) save.daily[Z.id + ':' + s.id] = dayKey(); else s.done = true; persist(); }
function refreshDaily() {
  if (!save) return;
  for (const s of Z.spots) if (s.prop) for (const p of props) if (p.sprite === s.prop) p.bare = spotDone(s);
}

// ------------------------------------------------------------------ growing, by the real clock
// One drink and it grows till it's ripe, while she plays and while she's away.
let growBoost = crop => 1;               // a friend's help can speed the garden up, crop by crop (gifts.js, owl.js)
function tickBed(b, now = realNow()) {
  if (!b) return;
  if (b.wet && !b.ripe) {
    const full = CROPS[b.crop].grow;
    b.g += Math.max(0, now - b.last) / 1000 * growBoost(b.crop);       // (a phone's clock put back just waits)
    if (b.g >= full - 1e-6) { b.g = full; b.ripe = true; b.wet = false; }
  }
  b.last = now;
}
function bedStage(b) {
  if (!b) return -1;
  if (b.ripe) return 4;
  const f = b.g / CROPS[b.crop].grow;
  return f <= 0 ? 0 : f < 1 / 3 ? 1 : f < 2 / 3 ? 2 : 3;
}
const bedState = b => !b ? 'empty' : b.ripe ? 'ripe' : !b.wet ? 'thirsty' : 'growing';
function span(secs) {
  secs = Math.max(0, Math.round(secs));
  if (secs < 60) return 'under a minute';
  const d = Math.floor(secs / 86400), h = Math.floor(secs % 86400 / 3600), m = Math.floor(secs % 3600 / 60);
  if (d) return h ? `${d} day${d > 1 ? 's' : ''} ${h} h` : `${d} day${d > 1 ? 's' : ''}`;
  if (h) return m ? `${h} h ${m} min` : `${h} h`;
  return `${m} min`;
}
function growLine(b) {
  const c = CROPS[b.crop], left = c.grow - b.g;
  if (b.ripe) return `${c.name} · ready to pick!`;
  if (!b.wet) return `${c.name} · thirsty`;
  return `${c.name} · ready in ${span(left / growBoost(b.crop))}`;
}
let tickAcc = 0;
function farmTick(dt) {
  if (!save) return;
  tickAcc += dt;
  if (tickAcc < .2) return;
  tickAcc = 0;
  const now = realNow();
  save.beds.forEach((b, i) => {
    if (!b) return;
    const was = bedStage(b), ripe = b.ripe;
    tickBed(b, now);
    if (bedStage(b) !== was) { fx.grew[i] = G.t; dirty++; }
    if (b.ripe && !ripe && G.zone === 'home') hearts.push({x: bedXY(i)[0], y: bedXY(i)[1] - 18, t: G.t});
  });
  if (dirty && !SAVING.tries) persist();
}

// ------------------------------------------------------------------ the beds in the world
const fx = {grew: {}, clouds: [], puffs: [], brew: 0};
const soaking = i => fx.clouds.some(c => c.i === i && G.t - c.t < 1.1);   // it's had its drink, but the cloud's only just come over
const bedXY = i => { const f = Z.farm || farmZ(), [x, y] = f.beds[i].at; return [x + f.plant[0], y + f.plant[1]]; };
function drawBeds() {
  if (!Z.farm) return;
  Z.farm.beds.forEach((bd, i) => {
    const [x, y] = bd.at;
    if (!inView(x + 11, y + 7, 30)) return;
    const b = save.beds[i];
    sprite(!isOpen(i) ? 'bed_wild' : `bed_${b && b.wet && !soaking(i) ? 'wet' : 'dry'}${i % 3}`, x, y);
  });
}
function farmItems(items, t) {
  if (Z.farm) {
    Z.farm.beds.forEach((bd, i) => {
      const b = save.beds[i];
      if (!b || !isOpen(i)) return;
      const name = b.crop + bedStage(b), [, , w, h] = Z.sprites[name], [px, py] = bedXY(i);
      if (!inView(px, py - h / 2, 40)) return;
      const k = fx.grew[i] !== undefined ? (G.t - fx.grew[i]) / .35 : 1, hop = k < 1 ? Math.round(Math.sin(k * Math.PI) * 2) : 0;
      const p = {x: px - (w >> 1), y: py - h + 1 - hop, wind: [Math.max(1, h - 3), h > 12 ? .5 : .3, 2.6]};
      items.push([py, () => windy(p, name, t, 1)]);
    });
  }
  if (Z.id === 'home' && rescued('fox')) {                         // the fox kit, curled up in its basket
    const [bx, by] = Z.basket;
    items.push([by + 1, () => { sprite('basket', bx, by); sprite(night() ? 'fox_curl' : 'fox_open', bx + 1, by - (night() ? 5 : 14)); sprite('basket_rim', bx, by + 5); }]);
  }
  if (Z.id === 'whisperwood' && G.lure) {                         // the blanket by the log, if she's unpacked it
    const [lx, ly] = Z.logMouth;
    if (has('blanket')) items.push([ly + 10, () => sprite('blanket', lx - 30, ly + 2)]);
    if (G.foxOut) items.push([ly + 11, () => sprite(G.t - G.foxOut > 1.2 ? 'fox_joy' : 'fox_open', lx - 6, ly - 14)]);
  }
}
const DROP = ['..k..', '.kWk.', 'kWwBk', 'kwBBk', '.kkk.'];
const PAL = {k: '#3b4a7a', W: '#ffffff', w: '#bfe6ff', B: '#6fb8ec', M: '#fff3c4', Y: '#ffd24a', y: '#ffb84a'};
const grid = (rows, x, y, pal = PAL) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') dot(x + i, y + j, pal[ch]); }));
function drawFarmFx(t) {
  if (Z.farm) {
    Z.farm.beds.forEach((bd, i) => {
      const b = save.beds[i];
      if (!b || !isOpen(i)) return;
      const st = bedState(b), [px, py] = bedXY(i), h = Z.sprites[b.crop + bedStage(b)][3], top = py - h;
      if (fx.clouds.some(c => c.i === i)) return;
      if (st === 'thirsty') grid(DROP, px - 2, top - 7 + Math.round(Math.sin(t * 3 + i) * 1.2));
      else if (st === 'ripe') drawSparkle(px + 4, top - 1, t + i * .37, true);
    });
    for (const c of fx.clouds) {
      const k = (G.t - c.t) / 1.3, [px, py] = bedXY(c.i);
      if (k > 1) continue;
      const a = k < .15 ? k / .15 : k > .85 ? (1 - k) / .15 : 1, cy = py - 30 + Math.sin(G.t * 4) * .8;
      const [, , cw] = Z.sprites.cloud;
      ctx.globalAlpha = a;
      sprite('cloud', px - cw / 2, cy - 8);
      for (let d = 0; d < 7; d++) {                     // rain
        const ph = (G.t * 2.2 + d * .37) % 1, dx = px - 7 + ((d * 5) % 15), dy = cy + 2 + ph * 20;
        if (k > .1 && k < .9) { ctx.fillStyle = '#8fd0ff'; ctx.fillRect(q(dx), q(dy), 1, 2); }
      }
      ctx.globalAlpha = 1;
    }
    fx.clouds = fx.clouds.filter(c => G.t - c.t < 1.3);
    for (const p of fx.puffs) {
      const k = (G.t - p.t) / .5;
      if (k > 1) continue;
      ctx.globalAlpha = 1 - k;
      for (let d = 0; d < 6; d++) {
        const a = d / 6 * Math.PI * 2 + p.t, r = 2 + k * 7;
        dot(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .5 - k * 3, p.c || '#c49a6c');
      }
      ctx.globalAlpha = 1;
    }
    fx.puffs = fx.puffs.filter(p => G.t - p.t < .5);
  }
  if (Z.cauldron) {                                       // the cauldron simmers; it froths when she brews
    const [bx, by] = Z.cauldron.bubble, hot = G.t - fx.brew < 1.6;
    for (let k = 0; k < (hot ? 7 : 3); k++) {
      const ph = (t * (hot ? 1.4 : .6) + k * .37) % 1, x = bx - 5 + ((k * 7) % 11) + Math.sin(t * 3 + k) * 1.5;
      ctx.globalAlpha = 1 - ph;
      dot(x, by - ph * (hot ? 22 : 12), k % 2 ? '#eebaf8' : '#ffffff');
      ctx.globalAlpha = 1;
    }
    if (hot) for (let k = 0; k < 4; k++) drawSparkle(bx - 9 + k * 6, by - 8 - ((G.t * 9 + k * 5) % 12), G.t + k, true);
  }
}

// ------------------------------------------------------------------ tapping the garden
function bedAt(x, y) {
  if (!Z.farm) return -1;
  const [w, h] = Z.farm.size;
  let best = -1, bd = 1e9;
  Z.farm.beds.forEach((b, i) => {
    const [bx, by] = b.at;
    if (x >= bx - 3 && x <= bx + w + 3 && y >= by - 14 && y <= by + h + 3) {
      const d = Math.hypot(x - bx - w / 2, y - by - h / 2);
      if (d < bd) { bd = d; best = i; }
    }
  });
  return best;
}
function sayAt(i, text, secs = 2.8) { const [px, py] = bedXY(i); bubble(text, px, py - 22, secs); }
function farmTap(x, y) {
  if (foxHere() && !G.lure && onLog(x, y)) {
    walkTo(Z.logStand[0], Z.logStand[1], () => { witch.dir = 'side'; witch.flip = true; setTimeoutGame(peek, .2); });
    return true;
  }
  const c = Z.cauldron;
  if (c && Math.hypot(x - c.at[0], y - c.at[1]) < c.r) {
    walkTo(c.stand[0], c.stand[1], () => { witch.dir = 'up'; setTimeoutGame(openBrew, .15); });
    return true;
  }
  const i = bedAt(x, y);
  if (i < 0) return false;
  const b = save.beds[i], st = isOpen(i) ? bedState(b) : 'wild';
  if (st === 'growing') { sayAt(i, growLine(b)); return true; }   // just a look: no need to walk over
  const bd = Z.farm.beds[i];
  walkTo(bd.stand[0], bd.stand[1], () => { witch.dir = 'up'; setTimeoutGame(() => tend(i), .1); });
  return true;
}
function tend(i) {
  const b = save.beds[i], st = isOpen(i) ? bedState(b) : 'wild';
  if (st === 'wild') sayAt(i, 'Overgrown. A rescued friend could help dig this bed.', 3.2);
  else if (st === 'empty') openSeeds(i);
  else if (st === 'thirsty') water(i);
  else if (st === 'ripe') harvest(i);
  else sayAt(i, growLine(b));
}
function plant(i, crop) {
  closeSheet();
  if (save.beds[i] || !has('seed_' + crop)) return;
  together(() => {
    take('seed_' + crop, 1);
    save.beds[i] = {crop, g: 0, wet: false, last: realNow()};
    save.lastSeed = crop;
  });
  const [px, py] = bedXY(i);
  fx.puffs.push({x: px, y: py - 1, t: G.t});
  fx.grew[i] = G.t;
  if (!save.tut.water) { save.tut.water = 1; setTimeoutGame(() => sayAt(i, 'Planted! Tap it again to water it.', 3.2), .3); }
}
// a drink (her watering can, or the rain), and it's off
function soak(b) { b.wet = true; b.last = realNow(); }
function water(i) {
  const b = save.beds[i];
  G.acting = true;
  soak(b); persist();
  fx.clouds.push({i, t: G.t});
  setTimeoutGame(() => {
    G.acting = false;
    sayAt(i, growLine(b), 3);
  }, 1.1);
}
function harvest(i) {
  const b = save.beds[i], c = CROPS[b.crop], [px, py] = bedXY(i);
  const seeds = 1 + (rand() < .5 ? 1 : 0);
  G.pickedAt = G.t;
  together(() => {
    save.beds[i] = null; save.tut.picked = 1;
    gain(b.crop, c.yield, px - 4, py - 10);
    gain('seed_' + b.crop, seeds, px + 2, py - 6, .25);
  });
  fx.puffs.push({x: px, y: py - 2, t: G.t, c: '#ffffff'});
  hearts.push({x: witch.x, y: witch.y - 58, t: G.t});
  toast(`+${c.yield} ${itemName(b.crop, c.yield)}`, b.hazel ? `Hazel’s strawberries, still growing after all these years. And ${seeds === 1 ? 'a seed' : 'two seeds'} to plant again.`
    : `And ${seeds === 1 ? 'a seed' : 'two seeds'} to plant again. ${c.note}`, b.crop);
}
function pupFarmHint() {
  let best = -1, bd = 1e9;
  save.beds.forEach((b, i) => {
    if (!b || !isOpen(i) || !['ripe', 'thirsty'].includes(bedState(b))) return;
    const [x, y] = bedXY(i), d = Math.hypot(x - pup.x, y - pup.y);
    if (d < bd) { bd = d; best = i; }
  });
  if (best < 0) { pup.happy = 1.2; hearts.push({x: pup.x, y: pup.y - 26, t: G.t}); bubble('Everything is tended!', pup.x, pup.y - 30, 2.2, P.pets[pup.key].name); return; }
  const s = Z.farm.beds[best].stand, spot = nearestFree(s[0] + 9, s[1]), path = spot && findPath([pup.x, pup.y], spot);
  if (!path) return;
  pup.mode = 'hint'; pup.path = path;
  pup.arrive = () => { G.bangUntil = G.t + 1.6; setTimeoutGame(() => { pup.mode = 'follow'; }, 1.8); };
}

// later: it's saved (home, gifts, beds) right now, but the card waits for the
// rescue's own ending to play out (rescueCard)
function rescue(animal, later) {
  if (save.rescued.includes(animal)) return;
  const lure = LURES.find(l => l.animal === animal), before = save.open;
  save.rescued.push(animal); meet(animal);
  G.giftFor = animal;
  save.open = Math.min(farmZ().beds.length, save.open + lure.beds);
  for (const [item, n] of Object.entries(lure.gift)) gain(item, n);
  persist();
  const A = ANIMALS[animal], gifts = Object.entries(lure.gift).map(([item, n]) =>
    `<div class="need">${img(ITEMS[item].icon, .75)}<div style="flex: 1">${n} ${itemName(item, n)}<small>${CROPS[ITEMS[item].crop].note}</small></div></div>`).join('');
  $('#gift-icon').innerHTML = img(A.icon, 1.5);
  $('#gift-title').textContent = `The ${A.name.toLowerCase()} is coming home!`;
  $('#gift-text').textContent = 'It brought you a present, and it will help dig the garden.';
  $('#gift-list').innerHTML = gifts + (save.open > before ? `<div class="need">${img('bag', .75)}<div style="flex: 1">${save.open - before} new garden beds<small>Dug and ready at home.</small></div></div>` : '') +
    (animal === 'fox' ? `<div class="need">${img('paw', .75)}<div style="flex: 1">The path south is clear<small>The fox kit nibbled through the brambles. Bramblebrook is that way!</small></div></div>` : '');
  if (later) { G.giftLater = true; return; }
  show('#gift', true);
}
function rescueCard() { if (!G.giftLater) return; G.giftLater = false; show('#gift', true); }
$('#gift-ok').addEventListener('click', () => {
  show('#gift', false);
  G.busy = false; G.lure = false; G.foxOut = 0;
  areaHint();
  if (G.giftNC) { G.giftNC = null; return; }                       // a newcomer at the ranch (ranch.js) has its own card
  const k = G.giftFor || 'fox', A = ANIMALS[k];
  G.giftFor = null;
  if (k === 'goat') toast("Rescued: Nora's goat kid", "She lives in Nora's paddock in Bramblebrook now.", A.icon);
  else toast(`Rescued: ${A.name.toLowerCase()}`, 'It is waiting for you at the ranch. New seeds are in your bag!', A.icon);
});

// ------------------------------------------------------------------ sheets: the bag, the seed picker, the cauldron
function sheetOpen() { return G.sheet || null; }
function openSheet(kind, title, icon, html) {
  G.sheet = kind;
  show('#toast', false);
  $('#sheet-title').innerHTML = (icon ? img(icon, .5) : '') + title;
  $('#sheet-body').innerHTML = html;
  $('#sheet-body').scrollTop = 0;
  show('#sheet', true);
}
function closeSheet() {
  if (!G.sheet) return;
  const was = G.sheet;
  G.sheet = null; show('#sheet', false);
  if ((was === 'gift' || was === 'shop') && G.talk) show('#talk', true);      // back to the chat
  if ((was === 'journal' || was === 'bag') && G.talk && !uiOn('#talk')) closeTalk();   // she'd looked away: the chat's over
}
$('#sheet-x').addEventListener('click', () => closeSheet());
function openSeeds(i) {
  const seeds = Object.keys(CROPS).filter(c => has('seed_' + c));
  if (!seeds.length) { sayAt(i, 'No seeds left! Harvests give seeds back, and new friends bring new kinds.', 3.4); return; }
  seeds.sort((a, b) => (b === save.lastSeed) - (a === save.lastSeed));
  const rows = seeds.map(c => {
    const C = CROPS[c];
    return `<button class="pick" data-plant="${c}">${img('seed_' + c, .75)}<div><b>${C.name}</b><small>Ready in ${span(C.grow)}</small></div><span class="count">×${save.bag['seed_' + c]}</span></button>`;
  }).join('');
  openSheet('seeds', 'Plant a seed', 'seed_' + seeds[0], `<div class="picks">${rows}</div>`);
  $('#sheet-body').querySelectorAll('[data-plant]').forEach(el => el.addEventListener('click', () => plant(i, el.dataset.plant)));
  G.seedBed = i;
}
function usedIn(item) {
  return LURES.filter(l => lureReady(l) && l.needs[item]).map(l => l.name)
    .concat(DISHES.filter(d => d.needs[item] || (d.needs.anyfish && FOOD_FISH.includes(item))).map(d => d.name));
}
function itemDetail(item) {
  const I = ITEMS[item], n = save.bag[item] || 0;
  let line = I.note || '';
  if (I.kind === 'seeds') {
    const C = CROPS[I.crop];
    line = `Plant it, water it once, and it’s ready in ${span(C.grow)}. It grows while you’re away, too.`;
  }
  if (FISH[item]) line += ` ${whenLine(FISH[item])}.`;
  const uses = usedIn(I.crop || item), worth = priceOf(item);
  return `<div class="detail">${img(I.icon, Math.min(1, 96 / iconSize(I.icon)[0]))}<div><b>${itemName(item, n || 1)}${n > 1 ? ` ×${n}` : ''}</b><p>${line}</p>${uses.length ? `<p class="uses">Used in ${uses.join(', ')}</p>` : ''}` +
    `${worth ? `<p class="uses">${img('coin', .4)} ${worth} at Felix's store</p>` : ''}</div></div>`;
}
function openBag(sel) {
  const items = Object.keys(save.bag).filter(k => save.bag[k] > 0 && ITEMS[k]);
  const order = Object.keys(ITEMS);
  items.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  sel = sel || items[0];
  const sections = KINDS.map(([kind, label]) => {
    const here = items.filter(k => ITEMS[k].kind === kind);
    if (!here.length) return '';
    return `<h4>${label}</h4><div class="slots">${here.map(k => `<button class="slot${k === sel ? ' on' : ''}" data-item="${k}">${img(ITEMS[k].icon, k === 'blanket' ? .4 : Math.min(.75, 50 / iconSize(ITEMS[k].icon)[0]))}<span class="n">${save.bag[k]}</span></button>`).join('')}</div>`;
  }).join('');
  const count = items.reduce((a, k) => a + save.bag[k], 0);
  openSheet('bag', `Your bag <small>${count} things</small>`, 'bag', (sel ? itemDetail(sel) : '') + sections);
  $('#sheet-body').querySelectorAll('[data-item]').forEach(el => el.addEventListener('click', () => {
    const top = $('#sheet-body').scrollTop;
    openBag(el.dataset.item);
    $('#sheet-body').scrollTop = top;
  }));
}
function openBrew() {
  const rows = LURES.filter(lureReady).map(l => {
    const A = ANIMALS[l.animal], known = save.met.includes(l.animal) || save.rescued.includes(l.animal);
    const chips = Object.entries(l.needs).map(([item, n]) => {
      const have = save.bag[item] || 0, seen = ITEMS[item].kind !== 'harvest' || has('seed_' + item) || have || cropKnown(item);
      return `<span class="chip${have >= n ? ' ok' : ''}${seen ? '' : ' unknown'}" title="${ITEMS[item].plural}">${img(ITEMS[item].icon, .5)}${Math.min(have, n)}/${n}</span>`;
    }).join('');
    const can = Object.entries(l.needs).every(([item, n]) => has(item, n));
    return `<div class="recipe"><div class="tile sm">${img(l.id, Math.min(.75, 42 / iconSize(l.id)[0]))}</div>` +
      `<div class="rbody"><b>${l.name}</b><small>${known ? `The ${A.name.toLowerCase()}’s favourite` : 'Someone’s favourite'}${save.bag[l.id] ? ` · you have ${save.bag[l.id]}` : ''}</small><div class="chips">${chips}</div></div>` +
      `<button class="btn sm" data-brew="${l.id}"${can ? '' : ' disabled'}>Brew</button></div>`;
  }).join('');
  openSheet('brew', 'Cauldron', 'pot', `${kitchenHtml()}<h4>Treats</h4><p class="lede">Hazel's recipes. Every friend at the ranch has a favourite: it's the quickest way to its heart.</p>${rows}`);
  $('#sheet-body').querySelectorAll('[data-brew]').forEach(el => el.addEventListener('click', () => brew(el.dataset.brew)));
  $('#sheet-body').querySelectorAll('[data-cook]').forEach(el => el.addEventListener('click', () => cook(el.dataset.cook)));
}
const cropKnown = crop => save.beds.some(b => b && b.crop === crop) || has(crop);
// Something made at the cauldron is in the bag (and the save) the same moment its
// ingredients leave it: only the bubbling, the flight to the bag and the toast wait.
function cauldronMake(id, then) {
  save.bag[id] = (save.bag[id] || 0) + 1;
  persist();
  fx.brew = G.t;
  G.acting = true;
  const [bx, by] = Z.cauldron.bubble;
  setTimeoutGame(() => {
    flyToBag(ITEMS[id].icon, bx - 6, by - 10);
    G.acting = false;
    hearts.push({x: witch.x, y: witch.y - 58, t: G.t});
    then();
  }, 1.5);
}
function brew(id) {
  const l = LURES.find(x => x.id === id);
  if (!Object.entries(l.needs).every(([item, n]) => has(item, n))) return;
  closeSheet();
  together(() => { for (const [item, n] of Object.entries(l.needs)) take(item, n); cauldronMake(id, () => toast(`${l.name}, brewed!`, `The ${ANIMALS[l.animal].name.toLowerCase()}’s favourite. Any friend would love it.`, ITEMS[id].icon)); });
}

// ------------------------------------------------------------------ things flying into the bag
const flying = [];
function flyToBag(icon, wx, wy, delay = 0) {
  const el = document.createElement('img'), [w, h] = iconSize(icon);
  el.src = icoURL(icon); el.className = 'fly'; el.width = w * .5; el.height = h * .5; el.alt = '';
  el.style.opacity = 0;
  stage.appendChild(el);
  flying.push({el, t0: G.t + delay, from: [(wx - cam.x) * PXK(), (wy - cam.y) * PXK()], w: w * .5, h: h * .5});
}
function flyTick() {
  let tx = 350, ty = 40;                       // to the bag, wherever the screen's shape has put it
  if (flying.length) {
    const r = $('#bag').getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = sr.width / stage.offsetWidth || 1;
    if (r.width) { tx = (r.left + r.width / 2 - sr.left) / k; ty = (r.top + r.height / 2 - sr.top) / k; }
  }
  for (let i = flying.length - 1; i >= 0; i--) {
    const f = flying[i], k = (G.t - f.t0) / .75;
    if (k < 0) continue;
    if (k >= 1) {
      f.el.remove(); flying.splice(i, 1);
      G.bagBump = G.t;
      continue;
    }
    const e = k < .3 ? 0 : (k - .3) / .7, ease = e * e * (3 - 2 * e);
    const x = f.from[0] + (tx - f.from[0]) * ease, y = f.from[1] + (ty - f.from[1]) * ease - Math.sin(Math.min(1, k / .3) * Math.PI / 2) * 22 * (1 - ease);
    f.el.style.opacity = 1;
    f.el.style.transform = `translate(${x - f.w / 2}px, ${y - f.h / 2}px) scale(${1.4 - .5 * ease})`;
  }
  const b = (G.t - (G.bagBump || -9)) / .3;
  $('#bag').style.transform = b < 1 ? `scale(${1 + .12 * Math.sin(b * Math.PI)})` : '';
}

// ------------------------------------------------------------------ hints and first visits
// [what the bar says about this place, and whether it's the story's next step]
function hintFor() {
  if (Z.indoor) return ['Tap things to look closer.<br>The front door leads outside.'];
  if (Z.farm) return ['Tap a bed to tend it.<br>Tap the cauldron to cook.'];
  if (Z.id === 'whisperwood') {
    if (!save.rescued.includes('fox')) return ['The fox kit is in the hollow log.<br>Tap the log to help it out.', true];
    return ['Whisperwood is quiet. For now.'];
  }
  if (Z.id === 'town') return ['Tap someone to say hello.<br>Gifts make friends faster.'];
  if (Z.id === 'lake') return ['Tap the lake to cast.<br>Fog and snow bring rare fish.'];
  if (Z.id === 'cove') return ['Tap the sea to cast.<br>The Dumpling rows you home.'];
  if (Z.id === 'island') return ['Tap anybody who looks like they need you.<br>The Dumpling rows you home.'];
  return wildHint() || [''];
}
// A place's how-to shows the first two times she comes; the story's next step
// shows each time she comes (and when it changes), for a few seconds.
function areaHint(entering) {
  if (!save || G.intro || !Z) return;
  const [html, story] = hintFor();
  if (!html) return;
  if (story) { setHint(html); return; }
  if (!entering) return;
  const seen = save.hintSeen || (save.hintSeen = {});
  if ((seen[Z.id] || 0) >= 2) return;
  seen[Z.id] = (seen[Z.id] || 0) + 1; persist();
  setHint(html);
}
function zoneEntered(id) {
  if (pup.mode === 'sit' && pup.pose === 'sniff') { pup.mode = 'follow'; pup.pose = null; }   // she was waiting by the fox's log
  cabinEntered(id);
  ballEntered(id);
  quirkEntered(id);
  townEntered(id);
  wildEntered(id);
}

// ------------------------------------------------------------------ tips (game.js shows them): when each one's moment comes, and what it points at
// In order: the first one whose moment has come shows, once. A tip whose
// done() is already true is never shown: she worked it out by herself.
const idleFor = s => !STICK.p && !witch.moving && !witch.path.length && G.t - (G.movedAt || 0) > s;
const ripeBed = () => { const i = save.beds.findIndex((b, i) => b && b.ripe && isOpen(i)); return i < 0 ? null : bedXY(i); };
function emptyBed() {
  let best = null, bd = 1e9;
  save.beds.forEach((b, i) => {
    if (b || !isOpen(i)) return;
    const [x, y] = bedXY(i), d = Math.hypot(x - witch.x, y - witch.y);
    if (d < bd) { bd = d; best = [x, y]; }
  });
  return best;
}
const brewable = () => false;                                       // treats are never needed for a rescue now, so no nudge
const TIPS = [
  {key: 'walk', text: 'Tap anywhere to walk', at: () => (witch.y - 58 - cam.y) * PXK() < 122 + VIEW.st ? [witch.x, witch.y + 14, 'below'] : [witch.x, witch.y - 58], when: () => idleFor(1.5), done: () => G.walked, secs: 9},
  {key: 'pick', text: 'Ripe! Tap it to pick', at: () => { const p = ripeBed(); return p && [p[0], p[1] - 16]; }, when: () => Z.farm, done: () => save.tut.picked, secs: 9},
  {key: 'plant', text: 'Tap an empty bed to plant', at: () => { const p = emptyBed(); return p && [p[0], p[1] - 8]; },
   when: () => Z.farm && save.tut.picked && G.t - (G.pickedAt || 0) > 2.4 && idleFor(.5), done: () => save.tut.water, secs: 8},
  {key: 'journal', text: 'Ideas and rescues are kept in here', at: '#journal', when: () => G.done && !MG && !uiOn('#toast'), done: () => save.tut.journal},
  {key: 'brew', text: 'Brew a treat at the cauldron', at: () => Z.cauldron && [Z.cauldron.bubble[0], Z.cauldron.bubble[1] - 6],
   when: () => Z.farm && brewable(), done: () => save.rescued.length > 0},
  {key: 'forecast', text: 'Tap the sky for the forecast', at: '#sky', when: () => G.t > 240 && idleFor(3), done: () => save.tut.forecast},
];
