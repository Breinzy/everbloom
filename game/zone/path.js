'use strict';
// The path: the fourteen friends up in the valley who need help, one after another, so
// there's always a next one, and it's never far from the last. The valley's own come
// first, going round it once (the meadow, the town, the lake, the ridge, the old woods),
// then the lost dogs. That's the whole story: six evenings by the fire (evenings.js),
// and not one step of it is down the mine.
//
// CAVERS are the five down Hazel's mine: a list of their own, for whenever she fancies
// it. Nobody sends her down there; they're in the journal, he'll tell her about them if
// she asks, and once the valley's all home he can hear that far. Each one home has a
// place by the fire like everybody else (leafpost.js, evenings.js).
//
// pathIdea() is what's next on it: the rescue itself, or whoever opens the way to
// it. When the only one left just now is waiting on somebody who's asleep, that's
// said too, and the way is bed. Hazel's dormouse asks for them in this order, one at a
// time (leafpost.js), and Pika sees the next step when she's asked (pika.js).
// Loaded after hideseek.js; shares the page's globals.

const PATH = ['fox', 'bunny', 'hedgehog', 'otter', 'fawn', 'redpanda', 'goat', 'owl', 'stag', 'dragon',
  'dog:biscuit', 'dog:clementine', 'dog:juniper', 'dog:domino'];
const CAVERS = ['batpup', 'mole', 'axolotl', 'tortoise', 'snowleopard'];
const pathDone = k => k === 'eve' ? !eveDue()                           // (an evening by the fire: evenings.js)
  : k.startsWith('dog:') ? ['found', 'home'].includes(dogStage(k.slice(4)))   // (seeing its owner about it can wait till she's passing)
  : k === 'dragon' ? rescued('dragon') || pupStage() === 'home' : rescued(k);

// Once the valley's own are home, everyone knows who to ask: a friend with a lost
// dog says so the next time they talk, however well they know her.
const dogsCalling = () => rescued('stag');
const _lineForPath = lineFor;
lineFor = function (k, f) {
  const d = dogOf(k);
  if (d && save && !G.intro && f.met && !dogStage(d) && dogsCalling()) return dogAsk(d);
  return _lineForPath(k, f);
};

const CAVE_AT = () => { const s = zones.ridge && zones.ridge.Z.spots.find(s => s.id === 'cave'); return s ? s.at : null; };
// the idea for one of them, or null; {wait} when it's somebody asleep who's in the way
function pathStep(k) {
  const ready = (...keys) => readyIdeas().find(o => keys.includes(o.key));
  if (k.startsWith('dog:')) {
    const d = k.slice(4), D = DOGS[d];
    if (dogStage(d) === 'asked') { const o = ready('dog:' + d); return o && Object.assign(o, {at: () => dogAt(d)}); }
    if (!dogsCalling() || !nxReach(D.zone)) return null;
    return {key: 'dogcall:' + d, icon: `dog_${d}_teary`, text: `Find ${D.name}`, zone: D.zone, at: null, plain: D.lost};
  }
  if (MF[k] && MF[k].isle) return isleIdea(k);                           // (islanders.js)
  if (MF[k]) {
    const F = MF[k];
    if (!mineOpen()) return null;
    const lift = Math.max(0, ...mineS().landings.filter(n => n < F.floor));
    return {key: 'mf:' + k, icon: F.icon, text: `Someone’s on floor ${F.floor} of the mine`, zone: 'ridge', at: CAVE_AT(), mine: F.floor, sil: !save.met.includes(k),
      plain: `Down the mossy cave on Mistpine Ridge, on floor ${F.floor}.` + (lift ? ` The lift takes you down to floor ${lift}.` : '') +
        ' Tap rocks to break them till you find the ladder, or ask Pika down there: she can always sniff it out.'};
  }
  if (k === 'otter') return ready('otter', 'meet:otter');
  if (k === 'dragon') {
    const next = ready('bridgepup', 'pup:theo', 'pup:ada', 'pup:name');
    if (next) {
      const at = nxAt(next);
      return at ? next : {wait: next.key === 'pup:ada' ? 'ada' : 'theo'};
    }
    return nxReach('town') && !pupStage() ? {key: 'meet:dragon', icon: 'paw', text: 'Someone’s under the stone bridge', zone: 'town', at: BPUP.den, sil: 'a_dragon',
      plain: 'Two bright eyes, in the dark hollow under the stone bridge in Bramblebrook. Tap the hollow, then roll the ball so it bumps its way there.'} : null;
  }
  const zone = k === 'stag' ? 'whisperwood' : rescueZone(k);           // (the way to his glade is there)
  if (!zone) return null;
  if (!nxReach(zone)) {                                              // up a trail she can't take yet: whoever opens it is the way there
    if (has('rod')) return null;
    if (!scheduled('bram') || !folkSpot('bram')()) return {wait: 'bram'};
    return {key: 'rod', icon: 'rod', text: 'Ask Bram about the trail north', zone: 'town', at: folkSpot('bram'),
      plain: `Someone needs help up by the lake, and brambles block the trail. Bram the fisherman goes up that way. Find him in Bramblebrook (${lc(whereNow('bram'))}).`};
  }
  if (k === 'owl') return owlHere() ? owlIdea() : null;
  if (k === 'stag') return stagHere() ? stagIdea() : null;
  const A = ANIMALS[k], r = zones[zone].Z.rescues[k];
  if (!save.met.includes(k)) return {key: 'meet:' + k, icon: 'paw', text: `Someone needs help in ${nxPlace(zone)}`, zone, at: r.at, plain: RESCUE_MEET[k]};
  if (k === 'fawn') return {key: 'play:fawn', icon: A.icon, text: 'Find the fawn in the reeds', zone, at: r.at,
    plain: 'Tap its hoofprints by the Misty Reeds. Look for its ears, its prints, and what the water can see. No hurry!'};
  return {key: 'help:' + k, icon: A.icon, text: k === 'goat' ? 'Help the goat kid down' : `Help the ${lc(A.name)}`, zone, at: r.at, plain: RESCUE_HOW[k] || `It’s in ${nxPlace(zone)}. Tap it, and help it there and then.`};
}
RESCUE_MEET.goat = 'A sad little bleating, from the rocks up on Mistpine Ridge. Tap the goat kid.';
RESCUE_HOW.goat = 'Tap the goat kid on the rocks on Mistpine Ridge, then help it find a safe way down.';

function pathIdea() {
  if (!save || !zones.home) return null;
  if (!rescued('fox')) { const o = _rescueIdeaPath(); return o && Object.assign(o, {who: 'fox'}); }
  let wait = null;
  for (const k of PATH) {
    if (pathDone(k)) continue;
    const o = pathStep(k);
    if (!o) continue;
    if (o.wait) { wait = wait || {for: o.wait, who: k}; continue; }
    if (nxReach(o.zone)) return Object.assign(o, {who: k});
  }
  return wait && Object.assign(bedIdea(wait.for) || {}, {who: wait.who});
}
// the nearest one still down the mine, once the way in's open, and the way to it
const caveNext = () => save && !G.intro && mineOpen() ? CAVERS.find(k => !rescued(k)) || null : null;
function caveIdea(k = caveNext()) { const o = k && !rescued(k) && pathStep(k); return o && nxReach(o.zone) ? Object.assign(o, {who: k}) : null; }
// whoever's next is asleep: so it's bed
function bedIdea(who) {
  const b = bedSpot(), name = FOLK[who].name;
  return b && {key: 'sleep:' + who, icon: 'moon', text: `Bed. ${name} will be up in the morning`, zone: 'cabin', at: b.at, sleep: name,
    plain: `${name} is asleep, and so is most of Bramblebrook. Tap your bed in the cabin and sleep till morning.`};
}
const _rescueIdeaPath = rescueIdea;
rescueIdea = pathIdea;

// The tasks further along the path wait their turn: the journal needn't list the
// otter twice, or a dog under "ready now" as well as at the top.
const _nxAllPath = nxAll;
nxAll = function () {
  const all = _nxAllPath(), seen = new Set();
  return all.filter(o => !seen.has(o.key) && seen.add(o.key));
};

// ------------------------------------------------------------------ down the mine, everywhere else is still a walk away
// (the way out is the cave mouth on the ridge, so that's where every route starts)
const _nxRoutePath = nxRoute;
nxRoute = function (from, to) { return _nxRoutePath(from === 'mine' ? 'ridge' : from, to); };
