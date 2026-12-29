'use strict';
// Fishing. Bram lends her his old rod; after that, tapping any water casts
// a line into it. Which fish bite depends on the water (river, pond, lake, sea
// or the warm water round Coconut Island), the time of day (morning, afternoon or night) and the weather. Six
// specials only come out in one water, at one time, in one weather.
//
// A cast: she walks to the bank and casts where you tapped. The float bobs,
// gets a nibble or two, then dips under with a "!": tap to hook it. Missed
// it? It swims off and another comes along; no need to cast again. Then tap,
// tap, tap to reel it in. Nothing ever snaps and nothing ever gets away once
// it's hooked. Keep it (to sell, cook, give, or put in the aquarium) or
// let it go. Every kind she lands goes in the journal's fish log.
// Loaded after weather.js.

const WATERS = {r: 'river', p: 'pond', l: 'lake', s: 'sea'};
const WATER_NAMES = {river: 'the river', pond: 'a pond', lake: 'the lake', sea: 'the sea', isle: 'Coconut Island'};      // (it's the same warm water all round the island, and in the lagoon: coconut.js)
const RARITY = {common: {w: 10, taps: 6, stars: 1}, uncommon: {w: 4, taps: 8, stars: 2}, rare: {w: 1.6, taps: 11, stars: 3},
                legendary: {w: 3, taps: 15, stars: 4}};
// times: m morning, a afternoon, n night; weather: null for any
const FISH = {
  // the river: the Whisperwood stream and the brook through town
  minnow:       {name: 'Minnow', water: 'river', times: 'man', rarity: 'common', size: [3, 7], price: 4, note: 'Tiny, quick and never alone.'},
  brooktrout:   {name: 'Brook trout', water: 'river', times: 'ma', rarity: 'common', size: [18, 35], price: 22, note: 'Speckled like a robin\'s egg.'},
  chub:         {name: 'Chub', water: 'river', times: 'an', rarity: 'common', size: [20, 45], price: 16, note: 'Will eat anything. Even cheese.'},
  bullhead:     {name: 'Bullhead', water: 'river', times: 'n', rarity: 'common', size: [7, 14], price: 12, note: 'Mostly head. Sulks under the same stone every day.'},
  loach:        {name: 'Pebble loach', water: 'river', times: 'n', weather: ['rain', 'storm'], rarity: 'uncommon', size: [8, 15], price: 34, note: 'Hides under the stones until the rain comes.'},
  rainbowtrout: {name: 'Rainbow trout', water: 'river', times: 'm', weather: ['sunny', 'cloudy'], rarity: 'uncommon', size: [30, 60], price: 48, note: 'A little rainbow, right there in the water.'},
  salmon:       {name: 'Salmon', water: 'river', times: 'a', weather: ['rain', 'storm', 'cloudy'], rarity: 'uncommon', size: [55, 100], price: 62, note: 'On its way home. It knows exactly where that is.'},
  crayfish:     {name: 'Crayfish', water: 'river', times: 'n', rarity: 'uncommon', size: [6, 12], price: 28, note: 'Not a fish. Nobody has told it.'},
  grayling:     {name: 'Grayling', water: 'river', times: 'm', weather: ['fog', 'cloudy'], rarity: 'rare', size: [25, 50], price: 95, note: 'Puts its fin up like a sail when anybody’s looking.'},
  stormeel:     {name: 'Stormscale eel', water: 'river', times: 'n', weather: ['storm'], rarity: 'legendary', size: [80, 140], price: 400, special: true,
                 note: 'Its scales crackle like the sky.', hint: 'Bram says it only stirs in the river on a stormy night.'},
  // ponds: at home, in Whisperwood, the mill pond in town
  goldfish:     {name: 'Goldfish', water: 'pond', times: 'man', rarity: 'common', size: [6, 15], price: 10, note: 'Somebody\'s pet, once. Happy to be free.'},
  bluegill:     {name: 'Bluegill', water: 'pond', times: 'ma', rarity: 'common', size: [10, 20], price: 14, note: 'A little sunfish with a blue cheek.'},
  carp:         {name: 'Mud carp', water: 'pond', times: 'an', rarity: 'common', size: [30, 70], price: 20, note: 'Old, slow and very wise. Probably.'},
  stickleback:  {name: 'Stickleback', water: 'pond', times: 'ma', rarity: 'common', size: [4, 7], price: 12, note: 'The dad builds the nest, and stays in with the kids.'},
  shiner:       {name: 'Lily shiner', water: 'pond', times: 'm', weather: ['sunny'], rarity: 'uncommon', size: [5, 9], price: 36, note: 'Glitters like a dewdrop on a lily pad.'},
  catfish:      {name: 'Whisker catfish', water: 'pond', times: 'n', weather: ['rain', 'storm', 'cloudy'], rarity: 'uncommon', size: [40, 80], price: 55, note: 'Feels its way about with its whiskers.'},
  tench:        {name: 'Tench', water: 'pond', times: 'a', weather: ['cloudy', 'rain', 'fog'], rarity: 'uncommon', size: [25, 50], price: 40, note: 'Green as a lily pad, and twice as slippery.'},
  newt:         {name: 'Crested newt', water: 'pond', times: 'n', weather: ['rain', 'storm', 'fog'], rarity: 'uncommon', size: [10, 16], price: 38, note: 'It’s got a crest like a dragon’s. It’s the size of a pencil.'},
  moonkoi:      {name: 'Moon koi', water: 'pond', times: 'n', weather: ['sunny'], rarity: 'rare', size: [35, 65], price: 125, note: 'White as milk. It only comes up to have a look at the moon.'},
  rainbowkoi:   {name: 'Rainbow koi', water: 'pond', times: 'a', weather: ['rain'], rarity: 'legendary', size: [40, 70], price: 380, special: true,
                 note: 'Every colour of a rain-washed sky.', hint: 'June swears she saw one rise in a pond, one rainy afternoon.'},
  // the lake, north of Whisperwood
  perch:        {name: 'Perch', water: 'lake', times: 'ma', rarity: 'common', size: [15, 35], price: 20, note: 'Stripy and bold. Bram\'s favourite.'},
  smelt:        {name: 'Smelt', water: 'lake', times: 'mn', rarity: 'common', size: [8, 15], price: 9, note: 'Smells like cucumbers. Really.'},
  bass:         {name: 'Lake bass', water: 'lake', times: 'a', weather: ['sunny', 'cloudy'], rarity: 'common', size: [25, 50], price: 32, note: 'A big mouth and a bigger appetite.'},
  kokanee:      {name: 'Red salmon', water: 'lake', times: 'm', weather: ['sunny'], rarity: 'uncommon', size: [35, 55], price: 58, note: 'It was silver all year. Then it got dressed up.'},
  pike:         {name: 'Pike', water: 'lake', times: 'an', rarity: 'uncommon', size: [50, 110], price: 70, note: 'All teeth and bad manners.'},
  glasschar:    {name: 'Glass char', water: 'lake', times: 'm', weather: ['fog', 'cloudy'], rarity: 'rare', size: [20, 40], price: 90, note: 'So clear you can see its little heart.'},
  paddlefish:   {name: 'Paddlefish', water: 'lake', times: 'a', weather: ['rain', 'storm', 'cloudy'], rarity: 'rare', size: [90, 170], price: 135, note: 'Yes, that’s its nose. It’s very proud of it.'},
  sturgeon:     {name: 'Sturgeon', water: 'lake', times: 'n', rarity: 'rare', size: [100, 200], price: 150, note: 'Older than the oak. Older than the town.'},
  mistwhisker:  {name: 'Mistwhisker', water: 'lake', times: 'm', weather: ['fog'], rarity: 'legendary', size: [60, 100], price: 420, special: true,
                 note: 'A ghost of a catfish, with whiskers like morning mist.', hint: 'Bram says it only rises from the lake on a foggy morning.'},
  frostfin:     {name: 'Frostfin', water: 'lake', times: 'n', weather: ['snow'], rarity: 'legendary', size: [30, 50], price: 450, special: true,
                 note: 'Its fins are feathers of frost.', hint: 'Nora read that it comes up to the lake on snowy nights. Only in winter.'},
  // the sea, at Gull Cove
  sardine:      {name: 'Sardine', water: 'sea', times: 'man', rarity: 'common', size: [10, 20], price: 6, note: 'Never goes anywhere without the family.'},
  mackerel:     {name: 'Mackerel', water: 'sea', times: 'ma', rarity: 'common', size: [25, 40], price: 24, note: 'Tiger stripes and a silver tummy.'},
  flounder:     {name: 'Flounder', water: 'sea', times: 'an', rarity: 'uncommon', size: [20, 45], price: 40, note: 'Both eyes on one side. Sees twice the sky.'},
  puffer:       {name: 'Pufferfish', water: 'sea', times: 'a', weather: ['sunny'], rarity: 'uncommon', size: [10, 25], price: 60, note: 'Puffs up when it\'s surprised. It\'s always surprised.'},
  clownfish:    {name: 'Clownfish', water: 'sea', times: 'ma', weather: ['sunny'], rarity: 'uncommon', size: [6, 11], price: 64, note: 'Lives in a flower that stings everybody else.'},
  squid:        {name: 'Squid', water: 'sea', times: 'n', rarity: 'uncommon', size: [20, 45], price: 44, note: 'Ten arms, three hearts, and very shy.'},
  jelly:        {name: 'Moon jelly', water: 'sea', times: 'an', weather: ['cloudy', 'fog'], rarity: 'uncommon', size: [15, 35], price: 48, note: 'It hasn’t got a brain. It’s doing fine.'},
  seahorse:     {name: 'Seahorse', water: 'sea', times: 'm', weather: ['sunny', 'cloudy'], rarity: 'rare', size: [8, 16], price: 110, note: 'Holds on with its tail and never lets go.'},
  crab:         {name: 'Shore crab', water: 'sea', times: 'n', rarity: 'common', size: [6, 14], price: 18, note: 'Walks sideways. Waves hello with a claw.'},
  octopus:      {name: 'Octopus', water: 'sea', times: 'n', weather: ['rain', 'storm', 'fog'], rarity: 'rare', size: [40, 90], price: 145, note: 'It let go of the line twice, just to see what you’d do.'},
  starray:      {name: 'Starlight ray', water: 'sea', times: 'n', weather: ['sunny'], rarity: 'legendary', size: [90, 160], price: 480, special: true,
                 note: 'Freckled with stars, like a little piece of the night.', hint: 'Felix heard it glides up at the cove on clear, starry nights.'},
  sunmola:      {name: 'Dawn sunfish', water: 'sea', times: 'm', weather: ['sunny'], rarity: 'legendary', size: [120, 240], price: 500, special: true,
                 note: 'A big, round, gentle sun of a fish.', hint: 'Bram says it basks at the cove on sunny mornings.'},
  // the warm water round Coconut Island, and the lagoon in the middle of it
  damsel:       {name: 'Damselfish', water: 'isle', times: 'man', rarity: 'common', size: [5, 10], price: 14, note: 'Two inches long, and it chased you off.'},
  angelfish:    {name: 'Angelfish', water: 'isle', times: 'ma', rarity: 'common', size: [12, 28], price: 34, note: 'All stripes and streamers. It’s thin as a biscuit from the front.'},
  flyingfish:   {name: 'Flying fish', water: 'isle', times: 'an', rarity: 'common', size: [18, 32], price: 30, note: 'It was in the air when you caught it. It counts.'},
  parrotfish:   {name: 'Parrotfish', water: 'isle', times: 'm', weather: ['sunny', 'cloudy'], rarity: 'uncommon', size: [30, 60], price: 66, note: 'It eats rocks and it poos sand. That’s this whole beach, that is.'},
  bluetang:     {name: 'Blue tang', water: 'isle', times: 'ma', weather: ['sunny'], rarity: 'uncommon', size: [12, 25], price: 72, note: 'It can’t remember what it came in here for.'},
  lionfish:     {name: 'Lionfish', water: 'isle', times: 'n', rarity: 'uncommon', size: [20, 38], price: 88, note: 'Look, don’t touch. It knows it’s fabulous.'},
  nautilus:     {name: 'Nautilus', water: 'isle', times: 'n', weather: ['cloudy', 'rain', 'fog'], rarity: 'rare', size: [12, 25], price: 160, note: 'It’s been making the same shell for five hundred million years. Why change?'},
  marlin:       {name: 'Blue marlin', water: 'isle', times: 'a', weather: ['sunny'], rarity: 'legendary', size: [180, 360], price: 550, special: true,
                 note: 'It’s longer than the Dumpling. Nobody’s going to believe you.', hint: 'Bram lost his best hat to one, off Coconut Island, one sunny afternoon.'},
};
const FISH_IDS = Object.keys(FISH);
for (const [id, f] of Object.entries(FISH)) {
  ITEMS[id] = {name: f.name, plural: f.name === 'Minnow' ? 'Minnows' : f.name === 'Shore crab' ? 'Shore crabs' : f.name, kind: 'fish', icon: 'f_' + id, note: f.note};
}
ITEMS.rod = {name: 'Old fishing rod', plural: 'Old fishing rod', kind: 'keep', icon: 'rod', note: 'Bram\'s old rod. Tap any water to cast.'};
KINDS.splice(2, 0, ['fish', 'Fish']);
const TIMES = {m: 'morning', a: 'afternoon', n: 'night'};

function fishSave() {
  save.fish = save.fish || {log: {}, tank: [], decor: []};
  save.coins = save.coins || 0;
  return save.fish;
}
const caught = id => !!(save.fish && save.fish.log[id]);
function whenLine(f) {
  const t = f.times === 'man' ? 'any time' : [...f.times].map(c => TIMES[c]).join(' or ');
  const w = f.weather ? f.weather.map(x => x === 'sunny' && f.times === 'n' ? 'clear skies' : WEATHERS[x].name.toLowerCase()).join(' or ') : 'any weather';
  return `${WATER_NAMES[f.water][0].toUpperCase() + WATER_NAMES[f.water].slice(1)} · ${t} · ${w}`;
}

// ------------------------------------------------------------------ which fish bites
function biteable(water, ms = clockNow()) {
  const part = 'man'[partOf(ms)], w = weatherNow();
  return FISH_IDS.filter(id => { const f = FISH[id]; return f.water === water && f.times.includes(part) && (!f.weather || f.weather.includes(w)); });
}
// the fish that only bite in weather like this one, and can right now: the six legends, and the ones that
// never come out in the sun. Up next points at them (upnext.js); the neighbours tip her off (tales.js).
function weatherFishNow() {
  const part = 'man'[partOf()], w = weatherNow();
  return FISH_IDS.filter(id => { const f = FISH[id]; return f.weather && (f.special || !f.weather.includes('sunny')) && f.times.includes(part) && f.weather.includes(w); });
}
// where each water is, nearest the ranch first
const WATER_ZONES = {river: ['whisperwood', 'town', 'ridge'], pond: ['home', 'whisperwood', 'town', 'meadow', 'wanderfield'], lake: ['lake', 'ridge'], sea: ['cove'], isle: ['island']};
const WATER_AT = {river: 'at the river', pond: 'at the ponds', lake: 'at the lake', sea: 'at the cove', isle: 'at Coconut Island'};
function pickFish(water) {
  const list = biteable(water);
  let r = rand() * list.reduce((a, id) => a + RARITY[FISH[id].rarity].w, 0);
  for (const id of list) if ((r -= RARITY[FISH[id].rarity].w) < 0) return id;
  return list[0];
}

// ------------------------------------------------------------------ the water
const waterAt = (x, y) => {
  if (!Z.water) return null;
  const row = Z.water[Math.floor(y / C)], ch = row && row[Math.floor(x / C)];
  return !ch || ch === '.' ? null : Z.id === 'island' ? 'isle' : WATERS[ch];
};
// the water under a tap, if it's water she can't walk on (not the dock or the bridge)
const fishable = (x, y) => !free(x, y) && waterAt(x, y);

// ------------------------------------------------------------------ casting, waiting, the bite
let CAST = null;     // the cast in progress: {state, x, y, water, ...}
const CAST_REACH = 64;
function fishTap(x, y) {
  if (CAST && CAST.state === 'walk') CAST = null;         // she was on her way: a new tap changes her mind
  if (CAST) {
    if (CAST.state === 'bite') { hook(); return true; }
    if (CAST.state === 'reel') { reelTap(); return true; }
    if (CAST.state === 'wait' || CAST.state === 'away') {
      if (fishable(x, y)) { reelIn(true); startCast(x, y); return true; }
      reelIn(); return false;                           // a tap on land: put the rod away and walk
    }
    return true;                                       // casting, landing it, the card: wait
  }
  const water = fishable(x, y);
  if (!water) return false;
  // the boats sit on the water: a tap on one is for the boat, not a cast
  // so do the ducks: a tap on them is to say hello
  if (Z.spots.some(s => (s.id === 'boat' || s.id === 'dumpling' || s.id === 'ducks') && Math.hypot((x - s.at[0]) / 18, (y - s.at[1]) / 9) < 1)) return false;
  if (Z.pond && Z.pond.frog && !G.frogGone && Math.hypot(x - Z.pond.frog[0] - 3, y - Z.pond.frog[1] + 2) < 10) return false;
  if (!has('rod')) {
    if (!G.rodHint) { G.rodHint = true; setTimeoutGame(() => bubble('Fish! If only I had a rod… Bram the fisherman might lend one.', witch.x, witch.y - 60, 3.6), .1); }
    return false;
  }
  startCast(x, y);
  return true;
}
function startCast(x, y) {
  const stand = nearestFree(x, y);
  if (!stand) return;
  let [bx, by] = [x, y];
  const d = Math.hypot(bx - stand[0], by - stand[1]);
  if (d > CAST_REACH) {                                 // too far to reach: as far as she can, on water
    let k = CAST_REACH / d;
    for (; k < 1; k += .05) { const px = stand[0] + (x - stand[0]) * k, py = stand[1] + (y - stand[1]) * k; if (fishable(px, py)) { bx = px; by = py; break; } }
  }
  CAST = {state: 'walk', x: bx, y: by, water: fishable(bx, by) || fishable(x, y)};
  const go = () => {
    if (!CAST || CAST.state !== 'walk') return;
    faceToward(witch, bx - witch.x, by - witch.y);
    witch.anim = `${witch.dir}_idle`;
    CAST.state = 'cast'; CAST.t0 = G.t;
    CAST.from = rodTip();
  };
  if (Math.hypot(witch.x - stand[0], witch.y - stand[1]) < 4) go();
  else if (!walkTo(stand[0], stand[1], () => setTimeoutGame(go, .1))) CAST = null;
  if (!save.tut.fish) { save.tut.fish = 1; persist(); setTimeoutGame(() => toast('Gone fishing', 'Wait for the float to dip under, then tap!', 'rod'), 1.4); }
}
function plop() {
  CAST.state = 'wait';
  CAST.t0 = G.t;
  rings.push({x: CAST.x, y: CAST.y, t: G.t});
  const quick = raining() ? .75 : 1;
  CAST.biteAt = G.t + (2.2 + rand() * 4.5) * quick;
  CAST.nibbles = [];
  const n = rand() < .5 ? 1 : 2;
  for (let i = 0; i < n; i++) CAST.nibbles.push(G.t + .8 + rand() * (CAST.biteAt - G.t - 1.2));
}
function fishTick(dt) {
  if (!CAST) return;
  if (CAST.state === 'cast' && G.t - CAST.t0 > .55) plop();
  if (CAST.state === 'wait') {
    for (const n of CAST.nibbles) if (n <= G.t && n > G.t - dt) rings.push({x: CAST.x, y: CAST.y, t: G.t});
    if (G.t >= CAST.biteAt) {
      CAST.state = 'bite'; CAST.t0 = G.t;
      CAST.fish = pickFish(CAST.water);
      rings.push({x: CAST.x, y: CAST.y, t: G.t}); rings.push({x: CAST.x, y: CAST.y, t: G.t + .2});
    }
  }
  if (CAST.state === 'bite' && G.t - CAST.t0 > 1.5) {          // missed: it swims off, another will come
    CAST.state = 'away'; CAST.t0 = G.t;
    bubble(['It got away! Another will come.', 'Too slow! Wait for the next one.', 'Missed it! Keep watching the float.'][Math.floor(rand() * 3)], witch.x, witch.y - 60, 2.2);
  }
  if (CAST.state === 'away' && G.t - CAST.t0 > 1.2) plop();
  if (CAST.state === 'reel') {
    CAST.prog = Math.max(0, CAST.prog - dt * CAST.pull);
    const bar = $('#reel-bar');
    if (bar) bar.style.width = `${Math.round(CAST.prog * 100)}%`;
  }
  if (CAST.state === 'land' && G.t - CAST.t0 > .9) { CAST.state = 'card'; openCatch(); }
}
function hook() {
  CAST.state = 'reel'; CAST.t0 = G.t; CAST.prog = .08;
  const R = RARITY[FISH[CAST.fish].rarity];
  CAST.need = R.taps; CAST.pull = .06 + R.stars * .02;
  CAST.from0 = [CAST.x, CAST.y];
  $('#reel-name').textContent = FISH[CAST.fish].special ? 'Something enormous!' : R.stars >= 3 ? 'Something big!' : 'Fish on!';
  $('#reel-bar').style.width = '8%';
  show('#reel', true);
  show('#bubble', false);
  G.bangUntil = 0;
}
function reelTap() {
  CAST.prog = Math.min(1, CAST.prog + 1 / CAST.need);
  CAST.tug = G.t;
  rings.push({x: CAST.x, y: CAST.y, t: G.t});
  // the float comes in toward the bank as she reels
  const [x0, y0] = CAST.from0, near = nearWater();
  CAST.x = x0 + (near[0] - x0) * CAST.prog * .8; CAST.y = y0 + (near[1] - y0) * CAST.prog * .8;
  if (CAST.prog >= .999) land();
}
function nearWater() {      // the water's edge right in front of her
  const [tx, ty] = CAST.from0, d = Math.hypot(tx - witch.x, ty - witch.y) || 1;
  for (let k = 4; k < d; k += 2) { const x = witch.x + (tx - witch.x) * k / d, y = witch.y + (ty - witch.y) * k / d; if (fishable(x, y)) return [x, y]; }
  return [tx, ty];
}
function land() {
  CAST.state = 'land'; CAST.t0 = G.t;
  show('#reel', false);
  const [hx, hy] = handAt();
  CAST.leap = {x0: CAST.x, y0: CAST.y, x1: hx, y1: hy - 6};
  rings.push({x: CAST.x, y: CAST.y, t: G.t}); rings.push({x: CAST.x, y: CAST.y, t: G.t + .15});
  const f = FISH[CAST.fish], [a, b] = f.size;
  CAST.size = Math.round(a + (b - a) * (rand() + rand()) / 2);
}
function reelIn(quiet) {
  if (!CAST) return;
  if (!quiet && CAST.state !== 'walk') rings.push({x: CAST.x, y: CAST.y, t: G.t});
  CAST = null;
  show('#reel', false);
}

// ------------------------------------------------------------------ the catch card
function openCatch() {
  const id = CAST.fish, f = FISH[id], log = fishSave().log, first = !log[id];
  const best = !first && CAST.size > log[id].big;
  together(() => {                                                        // it's in the bag while she looks at it; letting it go takes it out again
    log[id] = {n: (log[id] ? log[id].n : 0) + 1, big: Math.max(CAST.size, log[id] ? log[id].big : 0)};
    gain(id, 1); did('fish');
  });
  const stars = RARITY[f.rarity].stars;
  $('#catch-icon').innerHTML = img('f_' + id, Math.min(1.25, 150 / iconSize('f_' + id)[0]));
  $('#catch-kicker').innerHTML = (first ? '<span class="tag new">New!</span> ' : '') + (f.special ? 'Legendary' : cap(f.rarity)) +
    ` <span class="stars">${'★'.repeat(stars)}${'☆'.repeat(4 - stars)}</span>`;
  $('#catch-title').textContent = f.name;
  $('#catch-size').textContent = `${CAST.size} cm${best ? ' · your biggest yet!' : first ? '' : ` · best ${log[id].big} cm`}`;
  $('#catch-text').textContent = f.note;
  $('#catch-when').textContent = whenLine(f);
  $('#catch-price').innerHTML = `${img('coin', .5)} ${f.price}`;
  show('#catch', true);
  show('#toast', false);
  hearts.push({x: witch.x, y: witch.y - 58, t: G.t});
  pup.happy = 1.2;
  if (first && f.special) setTimeoutGame(() => { for (let k = 0; k < 5; k++) hearts.push({x: witch.x - 8 + k * 4, y: witch.y - 60, t: G.t + k * .12}); }, .2);
}
function closeCatch(keep) {
  if (!CAST || CAST.state !== 'card') return;
  const id = CAST.fish;
  show('#catch', false);
  if (keep) {
    flyToBag(ITEMS[id].icon, witch.x, witch.y - 30);
    toast(`+1 ${FISH[id].name}`, keepLine(id), 'f_' + id);
  } else {
    take(id, 1);
    rings.push({x: CAST.from0[0], y: CAST.from0[1], t: G.t});
    hearts.push({x: CAST.from0[0], y: CAST.from0[1] - 8, t: G.t});
    bubble(['Back you go!', 'Off you swim!', 'See you again, little one.'][Math.floor(rand() * 3)], witch.x, witch.y - 60, 2.2);
  }
  CAST = null;
}
function keepLine(id) {
  const tank = fishSave().tank.length;
  if (FISH[id].special) return 'A legend! It would look wonderful in your aquarium at home.';
  if (!save.tut.sell) { save.tut.sell = 1; persist(); return 'Sell fish at Felix\'s store, cook them at the cauldron, or keep them in your aquarium.'; }
  return tank < 3 ? 'Into your bag. Your aquarium at home has room for it!' : 'Into your bag.';
}
$('#catch-keep').addEventListener('click', () => closeCatch(true));
$('#catch-free').addEventListener('click', () => closeCatch(false));

// ------------------------------------------------------------------ drawing the rod, the line and the float
const ROD = {   // hand and rod tip, from her feet, by which way she faces
  down: [[6, -17], [12, -34]], up: [[-5, -19], [-9, -42]], side: [[5, -17], [16, -36]],
};
function handAt() {
  const [h] = ROD[witch.dir] || ROD.down, s = witch.dir === 'side' && witch.flip ? -1 : 1;
  return [witch.x + h[0] * s, witch.y + h[1]];
}
function rodTip() {
  const [, t] = ROD[witch.dir] || ROD.down, s = witch.dir === 'side' && witch.flip ? -1 : 1;
  let bend = 0;
  if (CAST && CAST.state === 'reel') bend = 3 + Math.sin(G.t * 14) * 1.2;
  if (CAST && CAST.state === 'bite') bend = 2;
  if (CAST && CAST.state === 'cast') { const k = (G.t - CAST.t0) / .55; bend = -Math.sin(Math.min(1, k * 1.8) * Math.PI) * 6; }
  return [witch.x + (t[0] + (witch.dir === 'side' ? -bend * .4 : 0)) * s, witch.y + t[1] + bend];
}
const fishing = () => !!CAST && CAST.state !== 'walk';
function drawRod() {           // with her, in the y-sort
  if (!fishing()) return;
  const [hx, hy] = handAt(), [tx, ty] = rodTip(), n = Math.max(Math.abs(tx - hx), Math.abs(ty - hy));
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    dot(hx + (tx - hx) * k, hy + (ty - hy) * k, k < .25 ? '#d9b07a' : k < .3 ? '#8a90a6' : '#8b5a3c');
  }
}
function drawLine(t) {         // over everything, so it reads against the water
  if (!fishing() || CAST.state === 'land' || CAST.state === 'card') { drawLeap(t); return; }
  const [tx, ty] = rodTip();
  let bx = CAST.x, by = CAST.y;
  if (CAST.state === 'cast') {
    const k = Math.min(1, (G.t - CAST.t0) / .55);
    bx = CAST.from[0] + (CAST.x - CAST.from[0]) * k; by = CAST.from[1] + (CAST.y - CAST.from[1]) * k - Math.sin(k * Math.PI) * 18;
  }
  const taut = CAST.state === 'reel' || CAST.state === 'bite', sag = taut ? 1 : 6;
  const mx = (tx + bx) / 2, my = Math.max(ty, by) + sag;
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  const n = Math.ceil(Math.hypot(bx - tx, by - ty) / 1.2);
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = (1 - k) * (1 - k) * tx + 2 * (1 - k) * k * mx + k * k * bx, y = (1 - k) * (1 - k) * ty + 2 * (1 - k) * k * my + k * k * by;
    ctx.fillRect(q(x), q(y), 1 / S * 2, 1 / S * 2);
  }
  drawFloat(t, bx, by);
}
function drawFloat(t, x, y) {
  let dip = 0;
  if (CAST.state === 'wait') {
    dip = Math.sin(t * 2.6) * .5;
    for (const n of CAST.nibbles) if (t - n > 0 && t - n < .22) dip = 1.5;
  }
  if (CAST.state === 'away') dip = Math.sin(t * 2.6) * .5;
  if (CAST.state === 'bite') dip = 3 + Math.sin(t * 20);
  if (CAST.state === 'reel') dip = 2 + Math.sin(t * 16) * .8;
  const fx = Math.round(x), fy = Math.round(y + dip);
  if (CAST.state !== 'cast') { pix(x - 2, y + 1, '#def4f8'); pix(x + 2, y + 1, '#def4f8'); }
  const rows = dip >= 2.5 ? ['.k.', 'krk'] : ['.k.', 'krk', 'kwk', '.k.'];
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') pix(fx - 1 + i, fy - 3 + j, ch === 'k' ? '#3b1d3a' : ch === 'r' ? '#e84858' : '#fff8f0'); }));
  if (CAST.state === 'bite') drawBang(Math.round(witch.x), Math.round(witch.y) - 57);
}
let fishImg = null, fishRects = null;
function drawLeap(t) {         // the fish jumping out of the water into her arms
  if (!CAST || CAST.state !== 'land' || !fishImg) return;
  const k = Math.min(1, (G.t - CAST.t0) / .75), {x0, y0, x1, y1} = CAST.leap, r = fishRects[CAST.fish];
  if (!r) return;
  const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 26;
  ctx.save();
  ctx.translate(q(x), q(y));
  if (x1 < x0) ctx.scale(-1, 1);
  ctx.rotate((k - .5) * (x1 < x0 ? -1.2 : 1.2) * .6);
  ctx.drawImage(fishImg, r[0], r[1], r[2], r[3], -Math.round(r[2] / 2), -Math.round(r[3] / 2), r[2], r[3]);
  ctx.restore();
  if (k < .2) for (let i = 0; i < 5; i++) dot(x0 - 4 + i * 2, y0 - k * 30 - (i % 2) * 3, '#def4f8');
}
artSheet('fish', ['icons/fish.png', 'icons/fish.json'], (i, j) => { fishImg = i; fishRects = j; });

// ------------------------------------------------------------------ Bram's rod, and the boat to the cove
function bramRod(n) {
  if (has('rod')) return null;
  const f = friend('bram');
  gain('rod', 1, n.x, n.y - 30);
  fishSave(); persist();
  setTimeoutGame(() => toast('Bram lent you his old rod!', 'Tap any water to cast. Ponds, the river, and the lake up past Whisperwood.', 'rod'), .6);
  return f.met ? "Here. My old rod. It's caught more fish than I have. Go on, the lake north of Whisperwood's open, I cut the trail back."
               : "Hm. Bram. I fish. You look like you could use a rod. Take my old one. Lake's up north past Whisperwood, I cut the trail back.";
}

// ------------------------------------------------------------------ the fish log, in the journal
function fishLog(sel) {
  const log = fishSave().log, n = FISH_IDS.filter(caught).length;
  sel = sel && FISH[sel] ? sel : null;
  let detail = '';
  if (sel) {
    const f = FISH[sel], L = log[sel];
    detail = `<div class="detail">${img('f_' + sel, Math.min(1, 96 / iconSize('f_' + sel)[0]), L ? '' : 'sil')}<div><b>${L ? f.name : '???'}</b>` +
      `<p>${L ? `${f.note} Caught ${L.n}, biggest ${L.big} cm.` : f.special ? f.hint : 'Not caught yet.'}</p><p class="uses">${whenLine(f)}</p></div></div>`;
  }
  const groups = ['river', 'pond', 'lake', 'sea', 'isle'].map(w => {
    const ids = FISH_IDS.filter(id => FISH[id].water === w);
    return `<h4>${w === 'isle' ? WATER_NAMES.isle : cap(w)} <small>${ids.filter(caught).length} of ${ids.length}</small></h4><div class="slots">` +
      ids.map(id => `<button class="slot${id === sel ? ' on' : ''}${FISH[id].special ? ' gold' : ''}" data-fish="${id}">${img('f_' + id, Math.min(.75, 50 / iconSize('f_' + id)[0]), caught(id) ? '' : 'sil')}</button>`).join('') + '</div>';
  }).join('');
  return `<p class="lede">${n} of ${FISH_IDS.length} kinds caught. ${has('rod') ? 'Different fish bite in different water, at different times and in different weather.' : 'Bram the fisherman might lend you a rod.'}</p>${detail}${groups}`;
}

// the Dumpling: Bram lets her row it out to Gull Cove once she has his rod, and, later on, as far as
// Coconut Island. Once there's more than one place to go, the boat asks (coconut.js)
const BOAT_AT = {town: 'boat', cove: 'dumpling', island: 'dumpling'}, BOAT_SAY = {town: 'Back to Bramblebrook.', cove: 'Off to Gull Cove!', island: 'Off to Coconut Island!'};
function boatTrip(s) {
  if (s.id !== BOAT_AT[G.zone] || G.zone === 'town' && !has('rod') || !zones.cove) return false;
  if (isleOpen()) boatSheet(); else rowTo(G.zone === 'town' ? 'cove' : 'town');
  return true;
}
function rowTo(z) {
  const first = z === 'cove' && !visitedOf().cove;
  bubble(first ? 'Bram says I can borrow the Dumpling. Off to Gull Cove!' : BOAT_SAY[z], witch.x, witch.y - 60, first ? 2.2 : 1.6);
  setTimeoutGame(() => travel({to: z, entry: 'boat'}), first ? 1.4 : 1);
}
