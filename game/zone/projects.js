'use strict';
// Things to work towards. Everything new at the ranch, and out past Gull Cove, has to be earned:
// the glasshouse, Pearl's basket, each room, each piece of the Long Acre, and the way to Coconut Island.
//
//   At home    one project at a time. A letter comes from whoever it belongs to, with something to
//              do; when that's done it opens (or she can buy it: the land's so many coins, and a room's
//              built of wood and stone and what's in the mine, with a few coins to Alec: materials.js). The next letter comes the next morning.
//   Bram's map alongside, once a few of them are home and she has the rod: three torn pieces, one
//              each from the river, the lake and the sea. When it's whole the Dumpling knows the way
//   On the island  they turn up one at a time: the next once the last is home, and she's won a few
//              golden shells with it (or the next day, if she'd rather not)
//
// Only what she does once the letter's come counts, so it's something to do however far along she is.
//
// save.proj: {done: {id: day}, last: the day she finished one, now: {k, n, h: {}, seen, told},
//             map: {n: {water: catches}, got: [waters], whole}, isle: {who: the day it came home}}
//   {all: 1} opens the lot, with nothing to do for any of it (for trying things out, and the tests)
// Pictures: tools/art/world/projects.py and glasshouse.py. Loaded after outfits.js; shares the page's globals.

const PJ = {at: 0, piece: null, show: false};
const pjS = () => save.proj || (save.proj = {done: {}});
const pjAll = () => !!(save && save.proj && save.proj.all);
const FLOWERS = ['daisy', 'poppy', 'bluebell', 'snowdrop', 'clover', 'hibiscus'], TREE_FRUIT = ['apple', 'pear', 'plum', 'peach', 'coconut', 'mango', 'banana'];
const wornKinds = () => Object.keys((save.dress && save.dress.own) || {}).length;

// n, unit: how many of what. on: what she does (pjOn), and ok: which of them count; kinds: a different one each time;
// best: as many as she can in one go; have: counted from what she's got. room, plot: what it opens, and it's bought there
const PROJ = {
  glass: {t: 'The old glasshouse', from: 'June', mail: 'glass', icon: () => 'glasshouse' + glassStage(), n: 9, unit: 'kinds of bug', what: 'Catch nine different kinds of bug', on: 'bug', kinds: 1,
    say: 'June’s putting the glass back in, a bit for every three kinds you catch.', done: 'That’s all nine!', next: 'Go home and see the glasshouse.'},
  basket: {t: 'Fluff for Pearl', from: 'Pearl', mail: 'wear', icon: () => 'fluff', n: 6, unit: 'brushed', what: 'Brush six different animals', on: 'brush', kinds: 1,
    say: 'Pearl’s knitting for your animals, and she’s out of wool. Sit with anybody and get the brush out.', done: 'That’s plenty of fluff!', next: 'Take it to Pearl, in Bramblebrook.'},
  bath: {room: 1, from: 'Alec', n: 10, unit: 'copper ore', what: 'Find ten copper ore for the pipes', item: 'copper', done: 'That’s enough copper!', next: 'Tap Alec’s plan, by the farmhouse wall.'},
  flowers: {plot: 1, from: 'Felix', mail: 'acre', n: 12, unit: 'wild flowers', what: 'Pick a dozen wild flowers, for seed', on: 'gain', ok: i => FLOWERS.includes(i), done: 'That’s a dozen!', next: 'Tap the signpost on the Long Acre.'},
  playroom: {room: 1, from: 'Alec', n: 8, unit: 'in a row', what: 'Get eight in a row at catch', on: 'rally', best: 1, done: 'Eight in a row!', next: 'Tap Alec’s plan, by the farmhouse wall.'},
  orchard: {plot: 1, from: 'Ada', n: 20, unit: 'pieces of fruit', what: 'Pick twenty pieces of fruit off the trees', on: 'gain', ok: i => TREE_FRUIT.includes(i), done: 'That’s twenty!', next: 'Tap the signpost on the Long Acre.'},
  dressing: {room: 1, from: 'Pearl', n: 8, unit: 'hats', what: 'Have eight hats of your own', have: wornKinds, done: 'That’s eight hats!', next: 'Tap Alec’s plan, by the farmhouse wall.'},
  tea: {plot: 1, from: 'Rosie', n: 3, unit: 'cooked', what: 'Cook three things in Hazel’s cauldron', on: 'cook', done: 'That’s three, and nothing burnt!', next: 'Tap the signpost on the Long Acre.'},
  attic: {room: 1, from: 'Theo', n: 10, unit: 'quartz', what: 'Find ten quartz, for the lens', item: 'quartz', done: 'That’s enough quartz!', next: 'Tap Alec’s plan, by the farmhouse wall.'},
  ring: {plot: 1, from: 'Nora', n: 8, unit: 'played with', what: 'Play with eight different animals', on: 'play', kinds: 1, done: 'That’s eight of them!', next: 'Tap the signpost on the Long Acre.'},
};
const PJ_IDS = Object.keys(PROJ);
const pjOf = k => PROJ[k].room ? ROOMS[k] : PROJ[k].plot ? PLOTS[k] : PROJ[k], pjCost = k => PROJ[k].room || PROJ[k].plot ? pjOf(k).c : 0;
// what it's built from, with whatever the job was to find in with the rest; and what's still wanted of it
const pjNeeds = k => ({...(pjOf(k).mat || {}), ...(PROJ[k].room && PROJ[k].item && pjNow() && pjNow().k === k ? {[PROJ[k].item]: PROJ[k].n} : {})});
const pjShort = k => matShort(pjNeeds(k), pjCost(k));
const pjIcon = k => PROJ[k].icon ? PROJ[k].icon() : (PROJ[k].room ? 'room_' : 'plot_') + k;
const pjMail = k => PROJ[k].mail || 'pj_' + k;

// ------------------------------------------------------------------ where she's got to
const PJ_OWN = {glass: () => !!(save.life && save.life.kept), basket: () => !!(save.dress && save.dress.from)};
const pjDone = k => !!save && (pjAll() || !!(save.proj && save.proj.done && save.proj.done[k]) || (PJ_OWN[k] ? PJ_OWN[k]() : PROJ[k].room ? roomMine(k) : plotMine(k)));
const pjNow = () => save && save.proj && !save.proj.all && save.proj.now || null;
const pjOffered = k => pjDone(k) || !!pjNow() && pjNow().k === k;         // it's hers, or it's what she's working on
const pjHave = k => { const N = pjNow(), P = PROJ[k]; return !N || N.k !== k ? 0 : Math.min(P.n, P.item ? countOf(P.item) : P.have ? P.have() : P.kinds ? Object.keys(N.h).length : N.n || 0); };
const pjCan = k => pjAll() || !!pjNow() && pjNow().k === k && pjHave(k) >= PROJ[k].n;        // everything it wanted, bar the coins
const pjRead = k => mailOf().read.includes(pjMail(k));
const glassOpen = () => !!save && pjDone('glass') && !PJ.show;
const glassStage = () => !save || glassOpen() ? 3 : PJ.show ? 2 : Math.min(2, Math.floor(pjHave('glass') / 3));

// she's done something: does it count?
function pjOn(what, id, n = 1) {
  const N = save && !G.intro && pjNow(), P = N && PROJ[N.k];
  if (!P || P.on !== what || P.ok && !P.ok(id) || pjHave(N.k) >= P.n) return;
  if (P.kinds) { if (N.h[id]) return; N.h[id] = 1; }
  else if (P.best) { if (n <= (N.n || 0)) return; N.n = n; }
  else N.n = (N.n || 0) + n;
  if (what === 'gain') { N.z = N.z || {}; N.z[G.zone] = (N.z[G.zone] || 0) + n; }
  persist();
}
function pjPost(id) { const m = mailOf(); if (!m.box.includes(id) && !m.read.includes(id)) m.box.push(id); }
function pjOffer(k) {
  const S = pjS();
  S.now = {k, n: 0, h: {}};
  S.now.seen = pjHave(k);
  pjPost(pjMail(k)); persist();
  if (PROJ[k].plot && G.zone === 'home') refreshHome();                    // (the gate, the first time)
}
function pjFinish(k) {                                                     // it's hers, and that's enough for one day
  const S = pjS();
  if (S.all) return;
  if (PROJ[k].item) take(PROJ[k].item, PROJ[k].n);
  (S.done = S.done || {})[k] = dayKey(); S.last = dayKey(); delete S.now;
  persist();
}
const pjPay = k => matSay({...(pjOf(k).mat || {}), coins: pjCost(k)});
function pjTick(dt) {
  if (!save || G.intro || !save.rescued || (PJ.at -= dt) > 0) return;
  PJ.at = 1;
  if (save.rescued.length < 3 || learning()) return;
  const S = pjS();
  if (S.all) { if (!dressS().from) pjHats(); return; }
  if (!S.now) { const k = PJ_IDS.find(k => !pjDone(k)); if (k && S.last !== dayKey()) pjOffer(k); }
  if (!S.map && has('rod') && save.rescued.length >= ISLE_FROM && !visitedOf().island) { S.map = {n: {}, got: []}; pjPost('isle'); persist(); }
  const N = S.now, k = N && N.k, P = k && PROJ[k];
  if (!P || !pjRead(k)) return;
  const h = pjHave(k);
  if (h >= P.n && !N.told) { N.told = 1; N.seen = h; persist(); leafNote(pjIcon(k), P.done, pjShort(k).length ? `${cap(matList(pjShort(k)))} to go, and it’s yours.` : P.next, true, .4); }
  else if (h !== N.seen) { const up = h > (N.seen || 0); N.seen = h; if (h < P.n) delete N.told; persist(); if (up && h < P.n) leafNote(pjIcon(k), pjTitle(k), `${h} of ${P.n} ${P.unit}`, false, .4); }
  if (k === 'glass' && h >= P.n && G.zone === 'home' && quiet() && idleNow() && lull(1.5)) glassShow();
}
const pjTitle = k => pjOf(k).t;

// ------------------------------------------------------------------ what counts, and where it happens
const _bugCardPJ = bugCard, _gainPJ = gain, _ckDonePJ = ckDone, _ckToyTickPJ = ckToyTick, _openCatchPJ = openCatch, _closeCatchPJ = closeCatch, _cauldronMakePJ = cauldronMake;
bugCard = function (b) { _bugCardPJ(b); pjOn('bug', b.id); };
gain = function (item, n = 1, ...at) { const r = _gainPJ(item, n, ...at); if (n > 0) pjOn('gain', item, n); return r; };
ckDone = function (what, ...a) { const w = CK.w; if (what === 'brush' || what === 'play') pjOn(what, w.kin ? 'kin' + w.id : w.id); return _ckDonePJ(what, ...a); };
ckToyTick = function () { const T = CK && CK.toy, was = T ? T.run : 0; _ckToyTickPJ(); if (T && T.run > was) pjOn('rally', '', T.run); };
openCatch = function () {
  const id = CAST.fish;
  _openCatchPJ();
  pjOn('fish', id); mapFish(FISH[id].water);
};
cauldronMake = function (id, then) { _cauldronMakePJ(id, then); pjOn('cook', id); };
closeCatch = function (keep) {
  _closeCatchPJ(keep);
  if (!PJ.piece || CAST) return;
  const w = PJ.piece;
  PJ.piece = null;
  const go = () => { if (CAST || MG || modal() && !(G.sheet === 'proj' && $('#sheet-body .pjmap'))) setTimeoutGame(go, .5); else openOldMap(w); };       // (it waits its turn, unless it's the map she's looking at)
  setTimeoutGame(go, .5);
};

// ------------------------------------------------------------------ Bram's map
const MAP_WATERS = ['river', 'lake', 'sea'], MAP_EACH = 3, MAP_IN = {river: 'The river', lake: 'The lake', sea: 'The sea'};
const mapS = () => save && save.proj && !save.proj.all && save.proj.map || null;
const mapOn = () => !!mapS() && !mapS().whole && mailOf().read.includes('isle');
const mapWhole = () => pjAll() ? save.rescued.length >= ISLE_FROM : !!(mapS() && mapS().whole);
function mapFish(w) {
  const M = mapS();
  if (!M || M.whole || !MAP_WATERS.includes(w) || M.got.includes(w)) return;
  M.n[w] = Math.min((M.n[w] || 0) + 1, mapOn() ? MAP_EACH : MAP_EACH - 1);    // (not before she's heard what it is)
  if (M.n[w] >= MAP_EACH) { M.got.push(w); if (M.got.length === 3) M.whole = 1; PJ.piece = w; }
  else if (mapOn()) leafNote('oldmap', 'Bram’s map', `${MAP_IN[w]}: ${M.n[w]} of ${MAP_EACH} fish`, false, .4);
  persist();
}
const mapPic = fresh => { const M = mapS(); return `<div class="pjmap">${MAP_WATERS.map((w, i) => `<img src="${icoURL('oldmap' + i)}" alt="" class="${M.got.includes(w) ? '' : 'no'}${fresh === w ? ' new' : ''}">`).join('')}</div>`; };
function openOldMap(fresh) {
  const M = mapS(), whole = M.whole;
  openSheet('proj', fresh ? whole ? 'That’s all of it!' : 'It’s a bit of the map!' : 'Bram’s map', null, mapPic(fresh) +
    `<p>${whole ? 'An island, a palm tree, and a big red cross. The Dumpling knows the way now. Next time you’re at the jetty, tell her where to.' : fresh ? 'There was something wrapped round its tail. Bram will be pleased.' : 'It’s in three bits, and the fish have got them. Catch three in each, and see what comes up.'}</p>` +
    (whole ? '' : `<div class="pjwater">${MAP_WATERS.map(w => `<div class="${M.got.includes(w) ? 'got' : ''}"><b>${MAP_IN[w]}</b><small>${M.got.includes(w) ? 'Got it' : `${M.n[w] || 0} of ${MAP_EACH} fish`}</small></div>`).join('')}</div>`) + PJ_ROW);
  if (fresh && sfxOn()) FX.jingle(whole ? 'legend' : 'item');
  pjWayOn(whole ? nxAll().find(o => o.key === 'go:island') : mapWay(), whole ? 'Coconut Island' : 'Bram’s map');
}
function mapWay() {
  if (!mapOn()) return null;
  const M = mapS(), zs = MAP_WATERS.filter(w => !M.got.includes(w)).flatMap(w => WATER_ZONES[w].map(z => [w, z])).filter(([, z]) => nxReach(z));
  if (!zs.length) return null;
  const [w, z] = zs.find(([, z]) => z === Z.id) || zs[0];
  return {key: 'pj:map', icon: 'oldmap', text: `Fish for Bram’s map ${WATER_AT[w]}`, zone: z, at: null, plain: `One bit’s in the river, one’s in the lake, and one’s in the sea. Catch three fish in each. ${cap(WATER_AT[w])} will do for now.`};
}

// ------------------------------------------------------------------ on the island, one at a time
const isleHere = k => {
  const i = ISLANDERS.indexOf(k), was = ISLANDERS[i - 1];
  return !i || rescued(k) || pjAll() || rescued(was) && (shellsOf(was) >= 3 || ((pjS().isle || {})[was] || '') !== dayKey());
};
const _isleKeepPJ = isleKeep;
isleKeep = function (k, tier, r) {
  const next = ISLANDERS[ISLANDERS.indexOf(k) + 1], was = next && isleHere(next);
  if (!rescued(k)) (pjS().isle = pjS().isle || {})[k] = dayKey();
  const o = _isleKeepPJ(k, tier, r);
  if (next && !was && isleHere(next)) PJ.next = next;                      // somebody else has turned up: a word, once this is all put away
  return o;
};
const ISLE_NEXT = {piglet: ['Oink. Splosh. Oink.', 'Something pink has just gone past the south beach.'], cockatoo: ['Step, step, hop.', 'Somebody’s dancing on the flat stone.'], turtle: ['Flip, flap, flip, flap.', 'There’s something going on down by the nest.']};

// ------------------------------------------------------------------ the glasshouse, on its way back
function glassShow() {
  const mid = [GH_DOOR[0], GH_DOOR[1] - 30], [x0, y0, x1] = GH_BOX;
  PJ.show = true; pjFinish('glass'); keptS(); persist();                    // (hers from this moment, whatever happens to the show)
  G.busy = true; G.camFocus = mid; witch.path = []; witch.arrive = null; faceToward(witch, mid[0] - witch.x, mid[1] - witch.y);
  for (let i = 0; i < 5; i++) setTimeoutGame(() => {
    lfFx(i % 2 ? 'chime' : 'knock', {k: .5, note: 76 + i * 3});
    for (let j = 0; j < 8; j++) acreDust(x0 + Math.random() * (x1 - x0), y0 + 12 + Math.random() * 44, j % 2 ? '#eefcff' : '#fff6e8');
    if (i === 3) { PJ.show = false; glassSpot(zones.home); glassLight(); }
  }, .9 + i * .34);
  setTimeoutGame(() => {
    if (sfxOn()) FX.jingle('home');
    for (let i = 0; i < 26; i++) petals.push({x: x0 + Math.random() * (x1 - x0), y: y0 - 16 + Math.random() * 40, y0: y0 + 50 + Math.random() * 24, t: 0, rest: 0, ph: Math.random() * 6.28, vy: 14 + Math.random() * 12, c: ['#ffd9e8', '#fff3b0', '#d8f0ff', '#ffffff'][i % 4]});
  }, 2.6);
  setTimeoutGame(() => {
    PJ.show = false; G.busy = false; G.camFocus = null;
    const n = keptAll();
    openSheet('proj', 'The Butterfly House is open!', null, `<div class="pjpic">${fitImg('glasshouse3', 230, 150)}</div><p>June’s put in one of everything you’ve ever caught${n > 3 ? `, so there are ${lc(NUM[n] || String(n))} of them in there already` : ''}. From now on, whatever you catch, you can keep.</p>` +
      '<div class="orrow"><button type="button" class="btn ghost" data-no>Later</button><button type="button" class="btn" data-in>Have a look</button></div>');
    $('#sheet-body [data-no]').addEventListener('click', () => closeSheet());
    $('#sheet-body [data-in]').addEventListener('click', () => { closeSheet(); tapWorld(GH_DOOR[0], GH_DOOR[1] - 14); });
  }, 4.4);
}

// ------------------------------------------------------------------ the fluff, and what Pearl makes of it
const PEARL_FIRST = ['beanie_mustard', 'party_blue'];
const pjFluff = () => pjNow() && pjNow().k === 'basket' && pjRead('basket') && pjCan('basket');
function pjHats() {
  together(() => {
    for (const id of PEARL_FIRST) dressGet(id);
    if (rescued('stag')) dressGet('antlers');
    fitGet('dungarees');
    if (!pjAll()) fitS().base = featNow();                                 // (the special ones are for what she does from here on: outfits.js)
  });
}
function pjPearl() {
  if (!pjFluff()) return;
  closeTalk();
  together(() => { pjHats(); pjFinish('basket'); });
  const hats = PEARL_FIRST.concat(rescued('stag') ? 'antlers' : []);
  openSheet('fluff', 'For them, and for you', 'fluff', `<div class="pjgift">${hats.map(id => wearImg(id, 58, 46)).join('')}${herPic('dungarees')}</div>` +
    `<p>“Lovely stuff, this. I’ve had a bit of a run at it.” ${hats.length > 2 ? 'Three hats' : 'Two hats'} for the animals, and dungarees for you.</p><p>Sit with any of them and there’s a button for dressing up. Your own things are on the hooks by the cabin door.</p>` +
    '<div class="orrow"><button type="button" class="btn ghost" data-no>Lovely</button><button type="button" class="btn" data-shop>See her basket</button></div>');
  if (sfxOn()) FX.jingle('item');
  $('#sheet-body [data-no]').addEventListener('click', () => closeSheet());
  $('#sheet-body [data-shop]').addEventListener('click', () => { closeSheet(); openBasket(); });
}

// ------------------------------------------------------------------ where to go for it
// somewhere she's been, that she can get to: where she is, if that'll do
const pjZones = zs => { const v = visitedOf(); return zs.filter(z => zones[z] && (z === Z.id || v[z] && nxReach(z))); };
function bugWay() {                                                        // wherever there are most about just now that she hasn't had for this
  const h = (pjNow() || {h: {}}).h, out = BUG_IDS.filter(id => !h[id] && bugAbout(id)), n = z => out.filter(id => BUGS[id].z[z]).length;
  const zs = pjZones([...new Set(out.flatMap(id => Object.keys(BUGS[id].z)))]).filter(z => !['glasshouse', 'cabin'].includes(z)).sort((a, b) => n(b) + 2 * (b === Z.id) - n(a) - 2 * (a === Z.id));
  return zs[0] ? {z: zs[0], out: out.filter(id => BUGS[id].z[zs[0]]).sort((a, b) => BUGS[b].z[zs[0]] - BUGS[a].z[zs[0]])} : null;
}
function flowerWay() {
  const z = pjNow().z || {}, left = id => GROUND[id].pool.filter(p => FLOWERS.includes(p[0])).reduce((a, p) => a + p[1], 0) / GROUND[id].pool.reduce((a, p) => a + p[1], 0) * GROUND[id].n[1] * 1.4 - (z[id] || 0);
  return pjZones(Object.keys(GROUND).filter(id => GROUND[id].pool.some(p => FLOWERS.includes(p[0])))).sort((a, b) => left(b) - left(a) + ((b === Z.id && left(b) > 1) - (a === Z.id && left(a) > 1)) * 9)[0];
}
function fruitWay() {
  for (const z of pjZones(Object.keys(FRUIT_TREES)).sort((a, b) => (b === Z.id) - (a === Z.id))) {
    const i = FRUIT_TREES[z].findIndex((t, i) => !foraged(`${z}:t${i}`)), t = FRUIT_TREES[z][i], p = t && zones[z].Z.props.find(p => (p.fruited || p.sprite) === t[0] && p.x === t[1]);
    if (p) return {zone: z, at: [p.x + 22, p.y + 30], fruit: t[2]};
  }
  return null;
}
const pjPal = ok => dressFolk().find(id => !PETS[id] && ok(id)) || null;
function pjWay(k) {
  const P = PROJ[k], got = pjCan(k), o = (text, zone, at, plain) => zone && zones[zone] && nxReach(zone) ? {key: 'pj:' + k, icon: pjIcon(k), text, zone, at, plain} : null;
  if ((P.room || P.plot) && got) return P.room ? matNext(pjNeeds(k), lc(pjTitle(k))) : null;      // (then there's a plan or a signpost to tap: rooms.js, acre.js)
  if (k === 'glass') {
    if (got) return o('Go and see the glasshouse', 'home', [GH_DOOR[0], GH_DOOR[1] - 22], 'It’s at the ranch, between the garden and the fox’s den.');
    const w = bugWay();
    return w && o('Catch some bugs for June’s glasshouse', w.z, null, `There’s ${listAnd(w.out.slice(0, 3).map(id => aThe(BUGS[id].n).toLowerCase()))} about just now. Tap a bug to go after it.`);
  }
  if (k === 'basket' && got) return scheduled('pearl') ? o('Take the fluff to Pearl', 'town', folkSpot('pearl'), `She’s in Bramblebrook, ${lc(whereNow('pearl'))}. Tap her for a chat.`) : null;
  if (k === 'basket' || k === 'ring' || k === 'playroom') {
    const h = pjNow().h, id = pjPal(id => k === 'playroom' || !h[isKin(id) ? 'kin' + kinOf(id).id : id]);
    const v = id && (isKin(id) ? null : nxVisit(id));
    return o(k === 'basket' ? 'Brush somebody, for Pearl' : k === 'ring' ? 'Play with somebody new' : 'Throw the ball for somebody', v ? v.zone : 'home', v ? v.at : null, k === 'basket' ? 'Tap an animal at the ranch to sit with it, then tap the brush.' : 'Tap an animal at the ranch to sit with it, then tap the ball.');
  }
  if (P.item) return o(k === 'bath' ? 'Dig some copper, for Alec’s pipes' : 'Dig some quartz, for the telescope', 'ridge', CAVE_AT(), `${k === 'bath' ? 'Copper’s' : 'Quartz is'} in the first ten floors of Hazel’s mine, up on Mistpine Ridge.`);
  if (k === 'flowers') return o('Pick some wild flowers, for seed', flowerWay(), null, 'Daisies, poppies, bluebells and snowdrops all count. They’re in the grass, somewhere new every day.');
  if (k === 'orchard') { const w = fruitWay(); return w ? o(`Pick some ${lc(itemName(w.fruit, 2))}, for Ada`, w.zone, w.at, 'Tap a tree with fruit on it. They’re all full again every morning.') : null; }
  if (k === 'dressing') return scheduled('pearl') ? o('See what hats Pearl’s got', 'town', folkSpot('pearl'), 'Tap Pearl, in Bramblebrook, and have a look in her basket.') : null;
  if (k === 'tea') return o('Cook something, for Rosie', 'home', [zones.home.Z.cauldron.bubble[0], zones.home.Z.cauldron.bubble[1] - 6], 'Tap the cauldron by the farmhouse. A dish or a treat, it all counts, and it says what each one needs.');
  return null;
}

// it's Pearl she wants, and Pearl's in bed
const pjAbed = k => (k === 'basket' && pjCan(k) || k === 'dressing' && !pjCan(k)) && !scheduled('pearl') ? `${k === 'dressing' ? 'Pearl’s got more hats in her basket, in Bramblebrook. ' : ''}She’s asleep just now. She’s up at seven.` : '';

// ------------------------------------------------------------------ on the leaf and in the journal: a row for each, and how far along
const pjRow = (id, icon, t, s, frac) => `<button type="button" class="need tap callrow" data-pj="${id}"><span class="cring sm">${fitImg(ITEMS[icon] ? ITEMS[icon].icon : icon, 34, 30)}</span><div style="flex: 1">${t}<small>${s}</small><div class="pjbar"><i style="width: ${Math.round(frac * 100)}%"></i></div></div><span class="go">›</span></button>`;
function pjSmall(k) {
  const P = PROJ[k], c = pjCost(k), short = c ? pjShort(k) : [];
  return !pjCan(k) ? `${pjHave(k)} of ${P.n} ${P.unit}` : !c ? k === 'glass' ? 'All nine! Go and see' : 'Take the fluff to Pearl' : !short.length ? P.room ? 'Ready to build' : `Ready, for ${pjPay(k)}` : `${cap(matList(short))} to go`;
}
function pjHtml() {
  if (!save || pjAll() || !save.proj) return '';
  const N = pjNow(), M = mapS(), rows = [];
  if (N && pjRead(N.k)) rows.push(pjRow(N.k, pjIcon(N.k), pjTitle(N.k), pjSmall(N.k), pjHave(N.k) / PROJ[N.k].n));
  if (mapOn()) rows.push(pjRow('map', 'oldmap', 'Bram’s map', `${M.got.length} of 3 pieces`, MAP_WATERS.reduce((a, w) => a + Math.min(MAP_EACH, M.n[w] || 0), 0) / 9));
  if (mailWaiting()) rows.push(`<button type="button" class="need tap callrow" data-pj="mail"><span class="cring sm">${fitImg('mail', 32, 28)}</span><div style="flex: 1">There’s a letter for you<small>In the mailbox, by the farmhouse steps</small></div><span class="go">›</span></button>`);
  if (!rows.length) return '';
  return `<div class="lth">What you’re up to<small>there’s no hurry</small></div><div class="pjrows">${rows.join('')}</div>`;
}
function pjTap(k) {
  const o = k === 'mail' && nxAll().find(o => o.key === 'mail');
  if (o) { goalSet(o); goalCard(o, 6, 'There’s a letter', 'It’s in the mailbox, by the farmhouse steps.'); } else if (k === 'map') openOldMap(); else if (PROJ[k]) openProj(k);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pj]');
  if (!b) return;
  const k = b.dataset.pj;
  if (G.dmCard) dmClose();
  if (sheetOpen()) closeSheet();
  setTimeoutGame(() => pjTap(k), .15);
});
const _upNextHtmlPJ = upNextHtml;
upNextHtml = function () { PJ.quiet = 1; try { return pjHtml() + _upNextHtmlPJ(); } finally { PJ.quiet = 0; } };        // (they've got rows of their own in there)
const _readyIdeasPJ = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasPJ(), N = pjNow();
  if (!save || !zones.home || G.intro || PJ.quiet) return out;
  return [N && pjRead(N.k) && pjWay(N.k), mapWay()].filter(Boolean).concat(out);
};

// ------------------------------------------------------------------ one of them, close to
const PJ_ROW = '<div class="orrow"><button type="button" class="btn ghost" data-no>Close</button><button type="button" class="btn" data-way>Show me the way</button></div>';
function pjWayOn(way, title) {                                              // its two buttons (the second only if there's anywhere to go)
  const B = $('#sheet-body'), b = B.querySelector('[data-way]');
  B.querySelector('[data-no]').addEventListener('click', () => closeSheet());
  if (!way || !way.at && way.zone === Z.id) { b.remove(); return; }
  b.addEventListener('click', () => { closeSheet(); goalSet(way); goalCard(way, 8, title, way.plain); });
}
// what it wants, and how much of it she's got (on the plans and the signposts, too)
function pjJob(k) {
  const P = PROJ[k], h = pjHave(k);
  return `<div class="pjjob${h >= P.n ? ' done' : ''}"><div><b>${P.what}</b><span>${h >= P.n ? 'Done!' : `${h} of ${P.n}`}</span></div><div class="pjbar"><i style="width: ${Math.round(h / P.n * 100)}%"></i></div></div>`;
}
function openProj(k) {
  const P = PROJ[k], N = pjNow();
  if (!N || N.k !== k) return;
  const can = pjCan(k), c = pjCost(k), short = c ? pjShort(k) : [];
  const buy = can && c && !short.length && nxAll().find(o => o.key === (P.room ? 'room:' : 'plot:') + k), way = buy || pjWay(k);
  const pic = P.room ? `<img class="plotpic pjroom" src="${roomPic(k)}" alt="">` : P.plot ? `<div class="pjpic">${fitImg('plot_' + k, 120, 90)}</div>` : `<div class="pjpic">${fitImg(pjIcon(k), 230, 150)}</div>`;
  let more = '';
  if (k === 'glass') {
    const w = bugWay(), got = Object.keys(N.h);
    more = `<div class="pjslots">${Array.from({length: 9}, (_, i) => `<span class="${got[i] ? 'on' : ''}">${got[i] ? fitImg('bug_' + got[i], 26, 24) : ''}</span>`).join('')}</div>` +
      (w && !can ? `<p class="uses">Out and about just now, ${w.z === Z.id ? 'right here' : 'in ' + nxPlace(w.z).replace(/^The /, 'the ')}: ${listAnd(w.out.slice(0, 3).map(id => bugSeen(id) ? lc(BUGS[id].n) : 'something new').filter((s, i, a) => a.indexOf(s) === i))}.</p>` : '');
  }
  const note = [k !== 'glass' && way && !can ? way.plain : '', c ? pjAbed(k) : '', !c ? can ? [P.next, pjAbed(k)].filter(Boolean).join(' ') : '' : !can ? P.room ? `And ${matN(c)} coins, for Alec’s trouble.` : `Then it’s ${pjPay(k)}.` : short.length ? `${cap(matList(short))} to go. ${way && way.key.startsWith('mat:') ? way.plain : ''}`.trim() : `That’s everything. ${P.next}`].filter(Boolean).join(' ');
  openSheet('proj', pjTitle(k), null, `${pic}<p>${pjOf(k).say}</p>${pjJob(k)}${P.room ? matTiles(pjOf(k).mat || {}) : ''}${more}${note ? `<p class="uses">${note}</p>` : ''}${PJ_ROW}`);
  matTap($('#sheet-body'));
  pjWayOn(way, pjTitle(k));
}
document.head.insertAdjacentHTML('beforeend', `<style>
.pjrows { margin-bottom: 14px; } .pjbar { height: 8px; margin-top: 5px; border: 2px solid var(--line); border-radius: 6px; background: var(--paper); overflow: hidden; } .pjbar i { display: block; height: 100%; background: var(--rose); border-radius: 3px; }
.pjjob { margin: 12px 0 8px; } .pjjob > div:first-child { display: flex; justify-content: space-between; gap: 10px; font: 500 15px/20px Nunito, system-ui, sans-serif; } .pjjob b { font-weight: 500; } .pjjob span { flex: none; color: var(--soft); } .pjjob .pjbar { height: 12px; }
.plotpic.pjroom { max-height: 22vh; object-position: 50% 20%; } .pjpic { display: flex; justify-content: center; align-items: flex-end; padding: 6px 0 12px; } .pjpic img, .pjmap img { image-rendering: pixelated; }
.pjslots { display: grid; grid-template-columns: repeat(9, 1fr); gap: 4px; margin: 10px 0; } .pjslots span { height: 34px; display: flex; align-items: center; justify-content: center; border: 2px dashed var(--hair); border-radius: 8px; } .pjslots .on { border: 2px solid var(--line); background: var(--well); }
.pjmap { position: relative; width: 230px; height: 170px; margin: 4px auto 12px; } .pjmap img { position: absolute; inset: 0; width: 100%; height: 100%; } .pjmap .no { opacity: .16; filter: grayscale(1); } .pjmap .new { animation: pjnew .9s ease-out; }
@keyframes pjnew { 0% { transform: translateY(-26px) rotate(-7deg); opacity: 0; } 60% { transform: translateY(3px); opacity: 1; } 100% { transform: none; } }
.pjwater { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; text-align: center; } .pjwater div { padding: 8px 4px; border: 2px solid var(--hair); border-radius: 12px; background: var(--well); font: 500 14px/18px Nunito, system-ui, sans-serif; } .pjwater b { font-weight: 500; display: block; } .pjwater small { color: var(--soft); font-size: 13px; } .pjwater .got { border-color: var(--rose); }
.pjgift { display: flex; align-items: flex-end; justify-content: center; gap: 14px; padding: 8px 0 14px; }
</style>`);

// ------------------------------------------------------------------ the letters
Object.assign(MAIL, {
  glass: {from: 'June', icon: 'bug_peacock', after: () => false,
    text: 'June here. You know that old glasshouse by your garden, the one that’s mostly holes? It was Hazel’s butterfly house.\n\nI’ve got the glass to mend it. What I haven’t got is anybody to live in it.\n\nCatch me nine different kinds of bug, and I’ll put a bit more back for every three.',
    ps: 'P.S. Snails count.'},
  wear: {from: 'Pearl', icon: 'fluff', after: () => false,
    text: 'Pearl here, dear. I’ve run out of people to knit for, so I’ve started on your animals. Now I’ve run out of wool.\n\nI expect yours are shedding all over the place. Give six of them a good brush, and bring me the fluff.',
    ps: 'P.S. There’ll be a hat in it.'},
  pj_bath: {from: 'Alec', icon: 'room_bath', after: () => false,
    text: 'It’s Alec. Yes, I know. I’m in the next room.\n\nThere’s space for a proper bathroom, with a bath big enough for a goat. I’ve chalked it on the wall inside.\n\nI need ten bits of copper ore for the pipes, and wood and stone for the rest of it. The plan says how much. Then it’s 400 coins, and I’ll get my drill out.',
    ps: 'P.S. The big bath was the goat’s idea.'},
  acre: {from: 'Felix', icon: 'plot_flowers', after: () => false,
    text: 'Felix here, of the General Store & Post, and also, it turns out, of the field behind your farmhouse.\n\nThe Long Acre was Hazel’s, once. It’s been on my books for years, growing brambles. Alec’s cut the lane clear: it’s the gate in the trees, right behind the house.\n\n' +
          'I’ll sell it back to you a piece at a time. The flower field’s first. Pick a dozen wild flowers for seed, and it’s yours for 1,500.',
    ps: 'P.S. The green in the middle comes free. Put whatever you like on it.'},
  pj_playroom: {from: 'Alec', icon: 'room_playroom', after: () => false,
    text: 'Alec again. I’ve been measuring.\n\nThere’s room on the right for a playroom: a tent, a ball pit, and a tower for Queso. I’d like to be sure they’ll use it, though.\n\nThrow the ball for one of them, and get eight in a row. Then bring me some wood and a bit of stone, and it’s 700 coins. Most of that’s balls.',
    ps: 'P.S. It’s on the wall, if you want to see.'},
  pj_orchard: {from: 'Ada', icon: 'plot_orchard', after: () => false,
    text: 'Ada here. There are six old fruit trees on your Long Acre, under all that bramble. They only want a prune, and I’ve got the ladder.\n\nPick me twenty pieces of fruit off the trees round here, so I can see what does well. Then it’s 2,500 to Felix, and they’re yours.',
    ps: 'P.S. Yuuki’s already asked if she can help.'},
  pj_dressing: {from: 'Pearl', icon: 'room_dressing', after: () => false,
    text: 'Pearl here, dear. Alec tells me there’s room for a dressing room. He wasn’t sure till I showed him where the mirrors go.\n\nThere’s no sense building one for a couple of hats, though. Get yourself up to eight and he’ll start. He wants wood and stone, and a bit of quartz for the mirrors. It’s 900 coins.',
    ps: 'P.S. I may know somebody who sells hats.'},
  pj_tea: {from: 'Rosie', icon: 'plot_tea', after: () => false,
    text: 'Rosie here, up to my elbows. Did you know there was a tea garden on your Long Acre? Hazel ran it on Sundays. The chairs are still in there, under the brambles.\n\nI’d come. So would everybody. Cook me three things in that cauldron first, so I know you won’t poison us. Then it’s 3,500 to Felix.',
    ps: 'P.S. You’ll want a waiter. You’ve got a whole ranch of them.'},
  pj_attic: {from: 'Theo', icon: 'room_attic', after: () => false,
    text: 'THERE IS A TELESCOPE IN YOUR LOFT. Alec let me look. It was under a sheet.\n\nIt hasn’t got any glass in the end. Mum says you can make one out of quartz, if you have ten. Can you get ten?\n\nAlec says he needs LOADS of wood for the floor, and stone, and 1,200 coins. I have got four.',
    ps: 'P.S. from Theo.'},
  pj_ring: {from: 'Nora', icon: 'plot_ring', after: () => false,
    text: 'Nora here. The far end of your Long Acre used to be a show ring. Hazel did the judging. Everybody won.\n\nHave a play with eight of yours, and see who’s got a jump in them. Then it’s 5,000 to Felix, and I’ll come and hold the clipboard.',
    ps: 'P.S. The hedgehog may surprise you.'},
  isle: {from: 'Bram', icon: 'oldmap', after: () => false,
    text: 'It’s Bram. I was out past the cove at first light, and there was an island. Palm trees and all. Then the fog came in, and I’ve not found it since.\n\nThere was a map. I was using it to wrap bait. It’s in three bits now: one went in the river, one in the lake, and one in the sea.\n\nFish about in all three, would you? Something’s sure to have it.',
    ps: 'P.S. I’m nearly certain a monkey threw a banana at me.'},
});

const _cabinTickPJ = cabinTick;
cabinTick = function (dt) {
  _cabinTickPJ(dt); pjTick(dt);
  if (PJ.next && onIsle() && !modal() && !MG && !HC.k && !uiOn('#toast') && !G.fade && lull(1.5)) { const [t, s] = ISLE_NEXT[PJ.next]; toast(t, s, ANIMALS[PJ.next].icon); PJ.next = null; }
};

// ------------------------------------------------------------------ the playtest page: done, on to the next, or all of it at once
addEventListener('load', () => {
  if (typeof openDev === 'function') {
    const _openDevPJ = openDev, _devDoPJ = devDo;
    openDev = function () {
      _openDevPJ();
      const h = [...document.querySelectorAll('#sheet-body h4')].find(e => e.textContent === 'Start over'); if (!h) return;
      const k = pjNow() && pjNow().k, row = document.createElement('div'), b = (id, label) => `<button class="btn sm" data-dev="${id}">${label}</button>`;
      row.innerHTML = `<h4>What she’s up to</h4><div class="devrow">${k ? b('pjdone', `Do the job: ${lc(pjTitle(k))}`) : ''}${b('pjnext', 'Next letter now')}${b('pjmap', 'All of Bram’s map')}${b('pjall', pjAll() ? 'Everything’s open: earn it again' : 'Open everything')}</div>`;
      [...row.children].forEach(c => h.parentNode.insertBefore(c, h));
      document.querySelectorAll('#sheet-body [data-dev^="pj"]').forEach(el => el.addEventListener('click', () => devDo(el.dataset.dev, el)));
    };
    devDo = function (id, el) {
      const done = (t, s, icon) => { persist(); refreshHome(); openDev(); toast(t, s, icon); }, N = save && pjNow(), S = save && pjS();
      if (id === 'pjdone' && N) {
        const P = PROJ[N.k]; mailOf().read.push(pjMail(N.k));
        if (P.item) gain(P.item, P.n); else if (P.have) WEAR_IDS.slice(0, P.n).forEach(dressGet);
        else if (P.kinds) (P.on === 'bug' ? BUG_IDS : dressFolk()).slice(0, P.n).forEach(i => { N.h[i] = 1; }); else N.n = P.n;
        return done('Done', P.next, pjIcon(N.k));
      }
      if (id === 'pjnext') { if (S.all) return done('Everything’s open', '', 'mail'); S.last = ''; PJ.at = 0; return done('In the post', pjNow() ? 'There’s one on already.' : 'It’ll be in the mailbox in a second.', 'mail'); }
      if (id === 'pjmap') { S.map = {n: {}, got: ['river', 'lake', 'sea'], whole: 1}; return done('Bram’s map', 'The Dumpling knows the way.', 'oldmap'); }
      if (id === 'pjall') { save.proj = pjAll() ? {} : {all: 1}; return done(pjAll() ? 'Everything’s open' : 'Back to earning it', '', 'glasshouse3'); }
      return _devDoPJ(id, el);
    };
  }
});
