'use strict';
// "Up next": the journal's first page. Up to three gentle ideas for what to
// do now: the rescue under way, something ready right now (a gift, ripe
// crops, a friend who'd like a cuddle), and something new to find. Tap one
// and the journal closes and a little pink arrow shows the way: over the
// spot when it's on screen, at the edge of the screen when it isn't, and
// towards the right path out when it's somewhere else entirely. Tap the same
// idea again another time for a plainer hint. Standing still a few seconds,
// the hint bar shows the top idea too; tap it to follow. Nothing is ever
// forced: the arrow goes away on arrival, when it's done, or on "Stop".
// Loaded after quirks.js; shares the page's globals.

// ------------------------------------------------------------------ getting about: which way out of here leads there
let pairOK = (a, b) => {
  const p = [a, b].sort().join('-');
  if (p === 'home-town') return save.rescued.includes('fox');       // the brambles on the south lane
  if (p === 'lake-whisperwood' || p === 'cove-town') return has('rod');
  if (p === 'home-wanderfield') return fieldOpen();                 // the old gate at the top of the ranch (field.js)
  if (p === 'island-town' || p === 'cove-island') return isleOpen();        // a longer row than the cove (coconut.js)
  if (p === 'home-longacre') return acreOpen();                     // the gate behind the farmhouse (acre.js)
  return true;
};
function nxLinks(id) {
  const Zs = zones[id] && zones[id].Z, out = [];
  if (!Zs) return out;
  for (const e of Zs.exits || []) out.push({to: e.to, exit: e, size: Zs.size});
  for (const s of Zs.spots) {
    if (s.go) out.push({to: s.go.to, spot: s});
    if (s.id === 'boat' && id === 'town') out.push({to: 'cove', spot: s}, {to: 'island', spot: s});
    if (s.id === 'dumpling') out.push({to: 'town', spot: s}, {to: id === 'cove' ? 'island' : 'cove', spot: s});
  }
  return out.filter(l => l.to !== 'flat' && zones[l.to] && pairOK(id, l.to));
}
// the first step from one area towards another, or null
function nxRoute(from, to) {
  if (from === to) return null;
  const prev = {[from]: null}, q = [from];
  while (q.length) {
    const a = q.shift();
    for (const l of nxLinks(a)) {
      if (l.to in prev) continue;
      prev[l.to] = {from: a, link: l};
      if (l.to === to) { let z = to; while (prev[z].from !== from) z = prev[z].from; return prev[z].link; }
      q.push(l.to);
    }
  }
  return null;
}
const nxReach = id => !!zones[id] && (id === Z.id || !!nxRoute(Z.id, id));
const nxPlace = id => zones[id] ? zones[id].Z.name : '';
const nxAt = s => typeof s.at === 'function' ? s.at() : s.at;

// ------------------------------------------------------------------ where things are, from anywhere
const ZH = () => zones.home.Z;
function nxWhere(k) {
  if (k === 'otter') return BRK.home || [676, 486];                // doing loops in the pond (brook.js)
  if (NC[k]) { const s = slotOf(k); return s ? [s.x, s.base] : null; }
  const spot = ZH().spots.find(s => s.friend === k);                // where a tap finds it
  if (spot) return spot.at;
  if (k === 'fox') return [ZH().basket[0] + 10, ZH().basket[1]];
  return ZH().homes[k] || null;
}
// a friend to visit: its zone, and where it is there (a friend from the mine waits in the cabin till it has a home)
const nxVisit = k => !NC[k] && !nxWhere(k) && MF[k] ? {zone: 'cabin', at: [MF[k].cabin.x, MF[k].cabin.base - 6]} : {zone: 'home', at: () => nxWhere(k)};
const rescueZone = k => ZONE_IDS.find(id => zones[id] && zones[id].Z.rescues && zones[id].Z.rescues[k]);
function folkSpot(k) {
  return () => {
    const n = npc(k);
    if (G.zone === 'town' && n && !n.inside) return [n.x, n.y];
    const st = zones.town.Z.stands[scheduled(k)];
    return st && !st.inside ? st.at : null;
  };
}
const FELIX_DOOR = [413, 540];
const anyBed = () => { const i = farmZ().order.find((i, n) => n < save.open && !save.beds[i]); return i === undefined ? null : bedXY(i); };
const lc = s => s.toLowerCase();
const listAnd = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];

// where to get some of an item: the garden first, then a bush or hive that still has some today, then Felix's
function nxGet(item) {
  const today = dayKey();
  if (CROPS[item]) {
    const C_ = CROPS[item], mine = save.beds.map((b, i) => [b, i]).filter(([b, i]) => b && b.crop === item && isOpen(i));
    const ripe = mine.find(([b]) => b.ripe), dry = mine.find(([b]) => !b.wet && !b.ripe);
    if (ripe) return {icon: item, text: `Pick your ${lc(C_.plural)}`, zone: 'home', at: bedXY(ripe[1]), plain: 'They\'re ripe in the garden. Tap the bed to pick them.'};
    if (dry) return {icon: item, text: `Water your ${lc(C_.plural)}`, zone: 'home', at: bedXY(dry[1]), plain: 'One drink, and it grows all by itself. Tap the bed to water it.'};
  }
  const wild = ZONE_IDS.filter(id => id !== 'flat' && zones[id] && nxReach(id)).flatMap(id => zones[id].Z.spots
    .filter(s => s.daily && s.give && s.give[0] === item && save.daily[id + ':' + s.id] !== today).map(s => ({id, s})))
    .sort((a, b) => (b.id === Z.id) - (a.id === Z.id) || (b.id === 'home') - (a.id === 'home'))[0];
  if (wild) return {icon: ITEMS[item].icon, text: `${ITEMS[item].plural} ${wild.id === 'home' ? 'at home' : 'in ' + nxPlace(wild.id)}`, zone: wild.id, at: wild.s.at,
                    plain: `There are ${lc(ITEMS[item].plural)} to pick ${wild.id === 'home' ? 'by the house' : 'in ' + nxPlace(wild.id)} today. Tap to pick them; they grow back every morning.`};
  if (CROPS[item]) {
    const C_ = CROPS[item], grow = save.beds.findIndex((b, i) => b && b.crop === item && isOpen(i));
    if (grow >= 0) return {icon: item, text: `Your ${lc(C_.plural)} are growing`, zone: 'home', at: bedXY(grow), plain: `${growLine(save.beds[grow])}. Plant more while you wait?`};
    if (has('seed_' + item)) return {icon: 'seed_' + item, text: `Plant ${lc(C_.name)} seeds`, zone: 'home', at: emptyBed() || anyBed(), plain: 'Tap an empty bed in the garden and pick the seeds.'};
    if (nxReach('town')) return {icon: 'seed_' + item, text: `${C_.name} seeds at Felix's`, zone: 'town', at: FELIX_DOOR,
                                 plain: 'Felix\'s store is in Bramblebrook, south of the ranch. Tap the door: he\'s in from 8 till 6, and there\'s an honesty box after hours.'};
  }
  if (item === 'berries' || item === 'honey') return {icon: ITEMS[item].icon, text: `More ${lc(ITEMS[item].plural)} tomorrow`, zone: 'home', at: null,
    plain: `The bushes and hives share a little every day. You've picked them all today. Tomorrow there'll be more.`};
  return null;
}

// ------------------------------------------------------------------ the ideas
const RESCUE_MEET = {
  bunny: 'Someone is caught in an old berry cage, in the bramble corner of Clover Meadow, south of town.',
  hedgehog: 'Something is curled up and shivering by the leaf pile in Clover Meadow. Tap the leaves.',
  fawn: 'Small hoofprints by the Misty Reeds at the lake, going into the reeds. Tap them.',
  redpanda: 'Look up in the old pine on Mistpine Ridge, east of the lake. Somebody\'s stuck!',
};
// how to help a friend she's met (there's nothing to fetch first)
const RESCUE_HOW = {
  bunny: 'Tap the bunny in Clover Meadow. Tap a knot, then the knot at the other end of the same rope. The rope on top has to come off first.',
  hedgehog: 'It’s by the leaf pile in Clover Meadow. Tap it, then fit the leaves into the gaps round it. Tap a leaf to pick it up, and again to turn it.',
  redpanda: 'Tap the red panda up the old pine on Mistpine Ridge. Pick three things that match to clear the branches, and it can climb down.',
};
function lureIdea(L, key) {
  const who = lc(ANIMALS[L.animal].name), lure = lc(L.name);
  const miss = Object.entries(L.needs).filter(([i, n]) => countOf(i) < n);
  if (!miss.length) return {key: key + ':brew', icon: L.id, text: `Brew a ${lure}`, zone: 'home', at: ZH().cauldron.at,
                            plain: `You have everything for the ${who}. Tap the cauldron by the house and pick the ${lure}.`};
  const need = listAnd(miss.map(([i, n]) => `${n - countOf(i)} more ${lc(itemName(i, n - countOf(i)))}`));
  for (const [i] of miss) {
    const g = nxGet(i);
    if (g && g.at !== null) return Object.assign({key: key + ':get:' + i}, g, {plain: `For a ${lure}, for the ${who}, you still need ${need}. ${g.plain}`});
  }
  const g = nxGet(miss[0][0]);
  return g && Object.assign({key: key + ':get:' + miss[0][0]}, g, {plain: `For a ${lure}, for the ${who}, you still need ${need}. ${g.plain}`});
}
// the moving box with her blanket in it, by the cabin door
function blanketBox() {
  const zs = zones.cabin, p = zs && zs.props.find(p => p.box === 2);
  if (!p) return null;
  const [, , w] = zs.Z.sprites[p.sprite];
  return [p.x + w / 2, p.base];
}
function rescueIdea() {
  if (!save.rescued.includes('fox')) {
    const W = zones.whisperwood.Z;
    return {key: 'fox:log', icon: 'fox', text: 'Help the fox kit in the hollow log', zone: 'whisperwood', at: [W.log[0] + 6, W.log[1] + 8],
      plain: 'It’s hiding in the hollow log in Whisperwood. Tap the log, then lay a trail of crumbs to the blanket. It dares two steps in the open before it needs a bush.'};
  }
  const left = SPINE.filter(k => !ANIMALS[k].soon && !rescued(k) && rescueZone(k));
  const k = nxReach(rescueZone(left[0])) ? left[0] : !has('rod') && scheduled('bram') ? null : left.find(k => nxReach(rescueZone(k)));
  // the next one is up a trail she can't take yet: whoever opens it is the way there
  if (k === null) return {key: 'rod', icon: 'rod', text: 'Ask Bram about the trail north', zone: 'town', at: folkSpot('bram'),
    plain: `Someone needs help by the lake, and brambles block the trail. Bram the fisherman goes up that way. Find him in Bramblebrook (${lc(whereNow('bram'))}).`};
  if (!k) return null;
  const zone = rescueZone(k);
  const A = ANIMALS[k], r = zones[zone].Z.rescues[k], who = lc(A.name);
  if (!save.met.includes(k)) return {key: 'meet:' + k, icon: 'paw', text: `Someone needs help in ${nxPlace(zone)}`, zone, at: r.at, plain: RESCUE_MEET[k]};
  if (k === 'fawn') return {key: 'play:fawn', icon: A.icon, text: 'Find the fawn in the reeds', zone, at: r.at,
    plain: 'Tap its hoofprints by the Misty Reeds. Look for its ears, its prints, and what the water can see. No hurry!'};
  return {key: 'help:' + k, icon: A.icon, text: `Help the ${who}`, zone, at: r.at, plain: RESCUE_HOW[k] || `It’s in ${nxPlace(zone)}. Tap it, and help it there and then.`};
}
// everything ready right now, most pressing first
function readyIdeas() {
  const out = [], today = dayKey(), add = o => { if (o && nxReach(o.zone)) out.push(o); };
  if (!zones.home || !save.rescued) return out;
  for (const k of giftsWaiting()) add({key: 'gift:' + k, icon: friendIcon(k), text: `A gift from ${theName(k)}`, zone: 'home', at: GIFT_AT[k],
    plain: 'It left something by its home this morning. Tap it to pick it up.'});
  const d = digSpot(true);
  if (d) add({key: 'dig', icon: 'dig', text: 'The fox kit dug something up', zone: 'home', at: d, plain: 'Look for a little hole on the green, with paw prints. Tap it!'});
  const nb = giftsOf().bed;
  if (nb && nb.day === today && !save.beds[nb.i] && isOpen(nb.i)) add({key: 'newbed', icon: 'a_bunny', text: 'Plant in the bunny\'s new bed', zone: 'home', at: bedXY(nb.i),
    plain: 'The bunny dug open an overgrown bed this morning. Tap it to plant something.'});
  const ripe = save.beds.findIndex((b, i) => b && b.ripe && isOpen(i));
  if (ripe >= 0) add({key: 'ripe', icon: save.beds[ripe].crop, text: `Pick your ${lc(CROPS[save.beds[ripe].crop].plural)}`, zone: 'home', at: bedXY(ripe), plain: 'Ripe and ready in the garden. Tap the bed to pick them.'});
  const dry = save.beds.findIndex((b, i) => b && !b.wet && !b.ripe && isOpen(i));
  if (dry >= 0) add({key: 'dry', icon: 'w_rain', text: 'Water the garden', zone: 'home', at: bedXY(dry), plain: 'One drink, and they grow all by themselves, even while you’re away. Tap a dry bed to water it.'});
  for (const w of save.ncOrder) {
    const n = save.nc[w], N = NC[w];
    if (n.stage !== 'shy') continue;
    add({key: 'shy:' + w, icon: 'a_' + w, text: `Say hello to the shy ${lc(N.name)}`, zone: 'home', at: nxWhere(w),
      plain: `It's in your ${lc(HAB[N.kind].name)}. Tap it and say hello, gently.`});
  }
  const lonely = ranchFriends().find(k => trustOf(k).pet !== today);
  if (lonely) add({key: 'pet:' + lonely, icon: friendIcon(lonely), text: `Give ${theName(lonely)} a cuddle`, ...nxVisit(lonely),
    plain: 'Tap it at home, then Pet. A cuddle a day grows its trust.'});
  const food = Object.keys(save.bag).some(i => save.bag[i] > 0 && isFood(i));
  const hungry = food && ranchFriends().find(k => trustOf(k).fed !== today);
  if (hungry) add({key: 'feed:' + hungry, icon: friendIcon(hungry), text: `A snack for ${theName(hungry)}`, ...nxVisit(hungry),
    plain: 'Tap it at home and pick something from your bag. Favourites grow its trust faster.'});
  if (Z.id === 'home') { const v = visitorToday(); if (v && !v.leaving) add({key: 'visitor', icon: 'paw', text: 'Someone\'s peeking out of the woods', zone: 'home', at: [v.x, v.y], plain: 'Go and look, quietly. It might come and live here one day.'}); }
  if (dmAwake() && !dmBed()) {
    const t = dmTrade();
    if (!t.done && countOf(t.want[0]) >= t.want[1]) add({key: 'swap', icon: 'dm_joy', text: `Swap with ${dmName()}`, zone: 'home', at: [dmHome().x, dmHome().base],
      plain: `He's craving ${lc(itemName(t.want[0], t.want[1]))}, and you have some. Tap him by the Everbloom.`});
  }
  for (const k of FOLK_KEYS) {
    const f = save.folk && save.folk[k];
    if (!f || !f.met || friend(k).wished) continue;
    const w = wishOf(k);
    if (w && has(w) && scheduled(k)) add({key: 'wish:' + k, icon: ITEMS[w].icon, text: `${FOLK[k].name} is hoping for ${lc(itemName(w, 2))}`, zone: 'town', at: folkSpot(k),
      plain: `You have some! Find ${FOLK[k].name} in Bramblebrook (${lc(whereNow(k))}) and give them one.`});
  }
  const seeds = Object.keys(save.bag).some(i => ITEMS[i] && ITEMS[i].kind === 'seeds');
  const bed = seeds && emptyBed();
  if (bed) add({key: 'plant', icon: 'seed_radish', text: 'Plant your seeds', zone: 'home', at: bed, plain: 'There\'s an empty bed in the garden. Tap it and pick some seeds.'});
  return out;
}
const AREA_IDEA = {
  whisperwood: ['Explore Whisperwood', 'The woods north of the ranch, up the road past the barn.'],
  town: ['Visit Bramblebrook', 'The town is south of the ranch, down the lane past the arch.'],
  meadow: ['Wander to Clover Meadow', 'Past Bramblebrook, out of the south side of town.'],
  lake: ['Find the lake', 'The trail past Whisperwood leads north to Lakeside.'],
  ridge: ['Climb Mistpine Ridge', 'Up the path east of the lake.'],
  cove: ['Row out to Gull Cove', 'Tap Bram\'s boat, the Dumpling, at the jetty in Bramblebrook.'],
  island: ['Row out to Coconut Island', 'It’s past Gull Cove. Tap Bram’s boat, the Dumpling, at the jetty in Bramblebrook.'],
};
function newIdeas() {
  const out = [], vis = visitedOf(), add = o => { if (o && nxReach(o.zone)) out.push(o); };
  for (const id of ['whisperwood', 'town', 'meadow', 'lake', 'ridge', 'cove', 'island']) {
    if (vis[id] || !nxReach(id)) continue;
    add({key: 'go:' + id, icon: 'arrow', text: AREA_IDEA[id][0], zone: id, at: null, plain: AREA_IDEA[id][1]});
  }
  if (vis.town) {
    const stranger = FOLK_KEYS.find(k => !(save.folk && save.folk[k] && save.folk[k].met) && scheduled(k) && folkSpot(k)());
    if (stranger) add({key: 'meetfolk', icon: 'heart', text: 'Say hello to someone new', zone: 'town', at: folkSpot(stranger), plain: 'There\'s someone in Bramblebrook you haven\'t met yet. Tap them to chat.'});
    if (!has('rod') && scheduled('bram')) add({key: 'rod', icon: 'rod', text: 'Ask Bram about his old rod', zone: 'town', at: folkSpot('bram'), plain: 'Bram the fisherman has a rod he never uses. Chat with him in Bramblebrook.'});
  }
  if (save.met.includes('goat') && !rescued('goat')) add({key: 'goat', icon: 'a_goat', text: 'Help the goat kid down', zone: 'ridge', at: zones.ridge.Z.rescues.goat.at,
    plain: 'Tap the goat kid on the rocks on Mistpine Ridge, then help it find a safe way down.'});
  // a fish she hasn't caught that only bites in this weather, at this time of day: a legend goes to the top
  const rare = has('rod') && weatherFishNow().filter(id => !caught(id)).sort((a, b) => !!FISH[b].special - !!FISH[a].special)[0];
  if (rare) {
    const f = FISH[rare], zs = WATER_ZONES[f.water].filter(z => z === Z.id || (vis[z] && nxReach(z)));
    const o = zs.length && {key: 'rare:' + rare, icon: 'rod', text: `${f.special ? 'Legend weather' : 'Rare fish'} ${WATER_AT[f.water]}`, zone: zs.includes(Z.id) ? Z.id : zs[0], at: null,
      plain: f.special ? `${f.hint} The weather's just right, right now. Cast there while it lasts!` : `Something ${WATER_AT[f.water]} only bites in weather like this, at this time of day. Cast there while it lasts!`};
    if (o && f.special) out.unshift(o); else add(o);
  }
  return out;
}
// every idea, best first: the rescue, then one ready now, then one new; the rest after
function nxAll() {
  if (!save || !zones.home || G.intro) return [];
  const r = rescueIdea(), ready = readyIdeas(), fresh = newIdeas().filter(o => !(r && o.key === 'go:' + r.zone));   // the rescue leads there anyway
  if (r) r.cat = 'rescue';
  ready.forEach(o => { o.cat = 'ready'; }); fresh.forEach(o => { o.cat = 'new'; });
  const out = [], seen = new Set(), push = o => { if (o && !seen.has(o.key) && (o.zone === Z.id || nxReach(o.zone))) { seen.add(o.key); out.push(o); } };
  push(r); push(ready[0]); push(fresh[0]);
  ready.slice(1).forEach(push); fresh.slice(1).forEach(push);
  return out;
}
const upNext = () => nxAll().slice(0, 3);

// ------------------------------------------------------------------ where she's been
function visitedOf() {
  if (save.visited) return save.visited;
  const v = save.visited = {home: 1, cabin: 1};                      // a game from before: what she must have seen
  if (G.done || save.rescued.length) v.whisperwood = 1;
  if (save.folk && Object.values(save.folk).some(f => f.met)) v.town = 1;
  if (['bunny', 'hedgehog'].some(k => save.met.includes(k))) v.meadow = 1;
  if (['goat', 'redpanda'].some(k => save.met.includes(k))) { v.ridge = 1; v.lake = 1; }
  for (const f of Object.keys((save.fish && save.fish.log) || {})) {
    const w = FISH[f] && FISH[f].water;
    if (w === 'lake') v.lake = 1;
    if (w === 'sea') v.cove = 1;
  }
  if (save.zone) v[save.zone] = 1;
  return v;
}
const _zoneEnteredNx = zoneEntered;
zoneEntered = function (id) { _zoneEnteredNx(id); if (save && !G.intro && id !== 'flat') { visitedOf()[id] = 1; persist(); } };

// ------------------------------------------------------------------ following an idea
function follow(s) {
  G.way = {key: s.key, zone: s.zone, at: s.at, text: s.text, plain: s.plain, since: G.t};
  (G.nxTapped = G.nxTapped || {})[s.key] = 1;
}
function stopWay(arrived) {
  const w = G.way;
  G.way = null;
  if (arrived && w) { const P = nxAt(w); if (P) for (let i = 0; i < 3; i++) hearts.push({x: P[0] - 5 + i * 5, y: P[1] - 24, t: G.t + i * .12}); }
}
let wayAcc = 0;
function wayTick(dt) {
  if (!G.way || G.fade || (wayAcc -= dt) > 0) return;
  wayAcc = .5;
  const w = G.way;
  if (G.t - w.since > 600) { stopWay(); return; }
  if (Z.id === w.zone) {
    const P = nxAt(w);
    if (!P) { if (w.at === null) stopWay(); return; }                // an area to find: here it is
    if (Math.hypot(witch.x - P[0], witch.y - P[1]) < 30) { stopWay(true); return; }
  }
  if (!w.map && Math.floor(G.t) % 2 === 0 && !nxAll().some(s => s.key === w.key)) stopWay();      // done already, or no longer to do
}
// The arrow: an 11 px pink arrow from the art, turned in quarter turns (so its pixels stay square).
const ROT = {right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2};
const STEP = {right: [1, 0], down: [0, 1], left: [-1, 0], up: [0, -1]};
giftImg('arrow');
function arrowAt(x, y, dir, t) {
  const c = giftImg('arrow');
  if (!c) return;
  const b = Math.round(Math.abs(Math.sin(t * 4.2)) * 3), [sx, sy] = STEP[dir];
  ctx.save();
  ctx.translate(Math.round(x - sx * b), Math.round(y - sy * b));
  ctx.rotate(ROT[dir]);
  ctx.drawImage(c, -5, -5);
  ctx.restore();
}
// what to point at in this area, and which way: the thing itself, or the way out towards it
function wayAnchor() {
  const w = G.way;
  if (Z.id === w.zone) { const P = nxAt(w); return P && {x: P[0], y: P[1] - 18, dir: 'down'}; }
  const l = nxRoute(Z.id, w.zone);
  if (!l) return null;
  if (l.spot) return {x: l.spot.at[0], y: l.spot.at[1] - 16, dir: 'down'};
  const [x0, y0, x1, y1] = l.exit.box, [W, H] = l.size, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  if (y0 <= 2) return {x: cx, y: y1 + 8, dir: 'up'};
  if (y1 >= H - 2) return {x: cx, y: y0 - 8, dir: 'down'};
  if (x0 <= 2) return {x: x1 + 8, y: cy, dir: 'left'};
  if (x1 >= W - 2) return {x: x0 - 8, y: cy, dir: 'right'};
  return {x: cx, y: y0 - 10, dir: 'down'};
}
// A tap on the arrow is a tap on what it points at, however far off: the thing
// itself, or on through the way out. It goes before whatever else is under it: a
// pup, a flower, the next garden bed.
let arrowing = false;
// is this tap on the arrow itself?
function onArrow(x, y) {
  const a = !arrowing && G.way && wayAnchor();
  if (!a) return false;
  const [ax, ay] = wayOnScreen(a);
  return Math.abs(x - ax) <= 14 && Math.abs(y - ay) <= 15;
}
function arrowTap(x, y) {
  if (!onArrow(x, y)) return false;
  const l = Z.id !== G.way.zone && nxRoute(Z.id, G.way.zone);
  if (l && l.exit) { const [x0, y0, x1, y1] = l.exit.box; if (walkTo((x0 + x1) / 2, (y0 + y1) / 2)) witch.run = true; return true; }     // (it's a way off: she'll run)
  const [tx, ty] = l && l.spot ? l.spot.at : nxAt(G.way);
  arrowing = true;
  try { tapWorld(tx, ty); } finally { arrowing = false; }
  return true;
}
// where the arrow is drawn: over the thing, or at the edge nearest it, clear of the buttons
let wayOnScreen = a => [clamp(a.x, cam.x + 10, cam.x + VW - 10), clamp(a.y, cam.y + 66, cam.y + VH - 60)];
function drawWay(t) {
  if (!G.way || G.intro || G.fade || sheetOpen() || G.talk) return;
  const a = wayAnchor();
  if (!a) return;
  const [x, y] = wayOnScreen(a), ox = a.x - x, oy = a.y - y;
  if (!ox && !oy) { arrowAt(x, y, a.dir, t); return; }
  arrowAt(x, y, Math.abs(ox) > Math.abs(oy) ? (ox > 0 ? 'right' : 'left') : (oy > 0 ? 'down' : 'up'), t);
}
const _drawQuirkFxNx = drawQuirkFx;
drawQuirkFx = function (t) { _drawQuirkFxNx(t); drawWay(t); };
const _ranchTickNx = ranchTick;
ranchTick = function (dt) { _ranchTickNx(dt); wayTick(dt); barTick(dt); };

// ------------------------------------------------------------------ the hint bar: standing still, the top idea
// Only when she's stood a good while with nothing to do, and not often: the
// journal's Up next page is where the ideas live. It goes as soon as she moves.
let barAcc = 0;
function barTick(dt) {
  if (!save || G.intro || (barAcc -= dt) > 0) return;
  barAcc = .5;
  const b = G.nxBar;
  if (b && (b.zone !== Z.id || !idleFor(.3) || !uiOn('#hintbar'))) { if (b.zone === Z.id && uiOn('#hintbar') && $('#hintbar').innerHTML === b.html) hideHint(); G.nxBar = null; }
  if (!idleFor(25) || modal() || G.fade || uiOn('#hintbar') || G.t - (G.nxBarAt ?? -1e9) < 300 ||
      G.t - (G.hintOffAt ?? -1e9) < 30 || G.t - (G.enteredAt || 0) < 30) return;
  const top = G.way ? {key: G.way.key, text: G.way.text} : upNext()[0];
  if (!top) return;
  setHint(G.way ? `Follow the arrow:<br>${top.text}` : `Up next: ${top.text}.<br>Tap here to be shown.`);
  G.nxBar = {zone: Z.id, key: top.key, html: $('#hintbar').innerHTML};
  G.nxBarAt = G.t;
}
$('#hintbar').addEventListener('click', () => {
  const b = G.nxBar;
  if (!b || G.intro || modal()) return;
  const s = nxAll().find(s => s.key === b.key);
  if (!s) return;
  if (G.way && G.way.key === s.key) { say(s.plain, 4.2); return; }
  follow(s);
  hideHint(); G.nxBar = null;
});

// ------------------------------------------------------------------ the journal page
const NX_CAT = {rescue: 'Rescue', ready: 'Ready now', new: 'Something new'}, NX_KICK = {xmas: 'Merry Christmas', eve: 'Tonight', rod: 'On the way'};
function upNextHtml() {
  const list = G.nxList = nxAll().filter(o => !(dmAwake() && isRescue(o))).slice(0, 3), w = G.way;   // (the rescue's at the top already, leafpost.js)
  const rows = list.map(s => {
    const open = G.nxOpen === s.key, on = w && w.key === s.key;
    return `<button class="pick nx${on ? ' on' : ''}" data-nx="${s.key}"><span class="nxi">${fitImg(ITEMS[s.icon] ? ITEMS[s.icon].icon : s.icon, 40, 40)}</span>` +
      `<div><span class="nxk">${NX_KICK[s.key] || NX_CAT[s.cat]}</span><b>${s.text}</b><small>${nxPlace(s.zone)}${on ? ' · the arrow is showing the way' : ''}</small>` +
      (open ? `<p class="nxplain">${s.plain}</p>` : '') + '</div></button>';
  }).join('');
  const stop = w && !learning() ? `<div class="need">${img('arrow', .6)}<div style="flex: 1">Following the arrow<small>${w.text}</small></div><button class="btn sm" data-nxstop="1">Stop</button></div>` : '';
  return `<p class="lede">A few ideas for what to do next. Tap one and a little arrow shows the way. Tap it again another time for a hint.</p>` +
    (rows ? `<div class="picks">${rows}</div>` : '<p class="lede">Nothing needs doing just now. Maybe sit with the animals a while?</p>') + stop;
}
function bindUpNext() {
  const body = $('#sheet-body');
  body.querySelectorAll('[data-nx]').forEach(el => el.addEventListener('click', () => {
    const s = (G.nxList || []).find(s => s.key === el.dataset.nx);
    if (!s) return;
    if ((G.nxTapped || {})[s.key] && G.nxOpen !== s.key) { G.nxOpen = s.key; const top = body.scrollTop; openJournal('next'); $('#sheet-body').scrollTop = top; return; }
    follow(s);
    G.nxOpen = null;
    closeSheet();
  }));
  const st = body.querySelector('[data-nxstop]');
  if (st) st.addEventListener('click', () => { stopWay(); openJournal('next'); });
}
