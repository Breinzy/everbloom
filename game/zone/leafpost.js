'use strict';
// The leaf post: who needs her next, from Hazel's dormouse.
//
// Down in the Everbloom's roots he can hear the whole valley, and he's the one who
// sends her to every friend. The first morning he wakes, runs up to her and tells her
// about the fox kit. From then on, some while after one friend's home (roam.js), he tells
// her about the next: he scurries over if she's nearby, and if she's anywhere else a leaf
// comes drifting down with a word from him on it. So she never has to go back and ask,
// but she can: "Who's next?" is on the leaf whenever nobody's calling.
//
// Each card says who, where, and what he's heard, with a button that puts the marker up;
// under it are three little things to do in that part of the valley while she's about
// (fish, fruit, a find in the grass, the pups' treasure), new every day. The number on
// the leaf counts the ones where she is, so that's the list it opens, by name, under
// whoever needs her; his first word about somebody is only about them. They're never
// needed for anything, but every one's ten coins, and all three is a present, tied under
// a leaf (presents.js): the card shows what's in it before she starts.
//
// Pika (pika.js), the journal (upnext.js) and the marker all go by what he's asked. A
// friend she comes across by herself first is still hers to rescue there and then.
//
// save.leaf: {now: who he's asked for, got: {who: day}, log: {day, z: {place: {what: n}}},
//             lists: {place: {day, ids}}, paid: {place: day}, said: {place: day}, tree, all,
//             box, keep, big: the presents (presents.js), cave: he's told her who's down the mine}
// The five down Hazel's mine (path.js) are never his next: they're a row in the journal and
// on his card, and one leaf of their own once everyone in the valley's home. A game from
// when they were on the path, still sent down there, just gets the next one up here.
// Loaded after lessons.js; shares the page's globals.

const LEAF = {fall: null, due: 0, run: null, note: null, notes: [], acc: 0, badge: null};
const leafS = () => save.leaf || (save.leaf = {now: null, got: {}, log: {day: '', z: {}}, lists: {}, paid: {}, said: {}, tree: dmAwake() && rescued('fox') ? 1 : 0});
['leaf_f0', 'leaf_f1', 'leaf_f2', 'parcel_s'].forEach(giftImg);
ITEMS.leaf = {name: 'Leaf', plural: 'Leaves', kind: 'keep', icon: 'leaf', note: ''};
JINGLES.leaf = [[76, 0, 1.2, .5], [83, .13, 1.2, .55], [88, .28, 2, .65]];

// ------------------------------------------------------------------ what he's heard: t, the card's title; say, in his own words
const HEARD = {
  fox: {t: 'The fox in the hollow log', say: 'There’s a fox kit in the hollow log, up in Whisperwood. It’s been in there all night, holding its breath. Would you go and see?'},
  bunny: {t: 'The bunny in the brambles', say: 'Thump, thump, thump. That’s coming from Clover Meadow, down past the town. It’s a bunny, I should think, all tangled up in old rope.'},
  hedgehog: {t: 'Somebody shivering', say: 'Somebody’s shivering in Clover Meadow, by the leaf pile. A hedgehog, I should think. They go ever so quiet when they’re cold.'},
  otter: {t: 'Stuck on the mill pond', say: 'Squeaking, and a great deal of splashing, from the mill pond in Bramblebrook. The old logs have jammed, and there’s an otter pup on the wrong side of them.'},
  fawn: {t: 'Hoofprints at the lake', say: 'Four tiny hooves, tip-toeing into the reeds up at Lakeside. It’s only a fawn, and it’s shy. But do you know, I think it wants to play.'},
  redpanda: {t: 'Up the old pine', say: 'Claws on bark, a long way up, and a small worried squeak. There’s a red panda at the top of the old pine on Mistpine Ridge, and it daren’t come down.'},
  goat: {t: 'The goat who hopped up', say: 'Hop, hop, hop, and then no more hops. A goat kid’s got itself up on the rocks on Mistpine Ridge, and now it’s bleating for somebody.'},
  owl: {t: 'A wobbly hoot', say: 'That wasn’t a proper hoot last night. That was an owl with a sore wing, by the Old Oak in Whisperwood. Go gently, won’t you?'},
  stag: {t: 'The white stag', say: 'The mist’s parting between the star stones, above the Old Oak. He’s waiting for you, in the Moonlit Glade. The oldest friend of all.'},
  dragon: {t: 'Somebody under the bridge', say: 'Theo says there’s a dragon under the stone bridge in Bramblebrook, and everybody laughed. I didn’t. I can hear it sniffling.'},
  'dog:biscuit': {t: 'Biscuit’s down a hole', say: 'Rosie’s corgi hasn’t come home. I can hear her, though: a muffled sort of woof, down a rabbit hole in Clover Meadow. She’s rather round, you know.'},
  batpup: {t: 'A flutter in the dark', say: 'There’s a flutter in Hazel’s old mine, up on Mistpine Ridge. Seven floors down. A bat pup, holding on with both feet, much too scared to let go.'},
  'dog:clementine': {t: 'Clementine’s nose', say: 'June’s beagle went after a smell, and forgot to come back. She’s somewhere in the ferns in Whisperwood. June’s sent you her lead. Pika could follow that anywhere.'},
  mole: {t: 'Round and round', say: 'Dig, dig, bump. Dig, dig, bump. There’s a mole on floor 17 of the mine, going round in circles. I think it’s lost.'},
  'dog:juniper': {t: 'The snowdrift that breathes', say: 'Bram won’t say so, but he’s worried. His old husky’s up on Mistpine Ridge, under the snow by the snowman. Listen out with Yuuki. She’ll hear her.'},
  axolotl: {t: 'The pool that’s nearly dry', say: 'Drip… drip… and then nothing. There’s an axolotl on floor 27 of the mine, in a pool that’s almost run dry. It’s smiling. I don’t think it means it.'},
  'dog:domino': {t: 'Spots at the seaside', say: 'Felix’s dalmatian went to Gull Cove without him! I can hear a tail thumping, under an old boat. Felix has sent you her lead, so Pika can sniff her out.'},
  tortoise: {t: 'Behind the warm stones', say: 'Somebody very small has hatched on floor 37 of the mine, behind a heap of warm stones. A tortoise! It hasn’t met anyone yet. You’d be the first.'},
  snowleopard: {t: 'A very long tail', say: 'I’ve kept the deepest till last. Floor 47, where it’s all ice: a snow leopard cub, hiding. I think it wants to be found. They usually do.'},
};
const isDog = k => k.startsWith('dog:');
const callZone = k => k === 'eve' ? 'home' : isDog(k) ? DOGS[k.slice(4)].zone : MF[k] ? MF[k].isle ? 'island' : 'mine' : k === 'otter' || k === 'dragon' ? 'town' : k === 'fox' || k === 'stag' || k === 'owl' ? 'whisperwood' : rescueZone(k);
const callPlace = k => MF[k] && !MF[k].isle ? `Hazel’s mine, floor ${MF[k].floor}` : nxPlace(callZone(k));
const callArt = (k, w, h) => fitImg(k === 'eve' ? 'campfire' : isDog(k) ? `dog_${k.slice(4)}_teary` : ITEMS[ANIMALS[k].icon] ? ITEMS[ANIMALS[k].icon].icon : ANIMALS[k].icon, w, h);

// ------------------------------------------------------------------ who he's asked for, and who's next
const callNow = () => { const k = save && leafS().now; return k && HEARD[k] && !CAVERS.includes(k) && !pathDone(k) ? k : null; };
function callNext() {
  if (!save || G.intro || !dmAwake()) return null;
  if (eveDue()) return 'eve';                                             // three more home: a fire first (evenings.js)
  const o = pathIdea();
  return o && o.who && !o.sleep && HEARD[o.who] && !pathDone(o.who) ? o.who : null;
}
// (the journal leaves the other rescues out till he asks for them, so there's only ever one to go to)
const isRescue = o => o.cat === 'rescue' || /^(meet:|mf:|dog:|dogcall:|stag:|fox:|play:fawn|back:owl|otter$|bridgepup$|goat$)/.test(o.key);
const allHome = () => PATH.every(pathDone);
// what's next, for Pika and the journal: the next step for whoever he's asked for
rescueIdea = function () {
  if (!save || !zones.home) return null;
  if (!dmAwake()) return {key: 'wake', icon: 'dm_curl', text: 'Somebody’s snoring in the old stump', zone: 'home', at: [507, 470], who: null,
    plain: 'At the ranch, in the roots of the big old stump. Go and have a look.'};
  const k = callNow();
  if (resting()) return null;                                             // nobody's calling just now (roam.js)
  if (k === 'eve' || !k && eveDue()) return eveIdea();
  if (k) {
    const o = k === 'fox' ? pathIdea() : pathStep(k);
    if (o && o.wait) return Object.assign(bedIdea(o.wait) || {}, {who: k});
    if (o && nxReach(o.zone)) return Object.assign(o, {who: k});
  }
  return pathIdea();
};
function giveCall(k) {
  const L = leafS();
  L.now = k; L.got[k] = dayKey(); delete L.rest;
  if (isDog(k) && !dogStage(k.slice(4))) {                              // the owner's sent word by him, and the lead
    const D = DOGS[k.slice(4)];
    dogsOf()[k.slice(4)] = 'asked';
    if (D.lead && !has(D.lead)) gain(D.lead, 1, witch.x, witch.y - 30);
  }
  persist();
}
function callGoal() {
  const o = rescueIdea();
  if (!o) return null;
  goalSet(o);
  return o;
}

// ------------------------------------------------------------------ his card
function openCall(k, how) {
  if (k === 'eve') { openEveCall(how); return; }
  const fresh = !leafS().got[k];
  if (k === 'stag' && !stagS().legend) { stagLegend(how); return; }      // that one's a story (stag.js): it ends in callTake
  if (fresh || leafS().now !== k) giveCall(k);
  const C = HEARD[k], o = rescueIdea();
  let line = C.say;
  if (o && o.key === 'rod') line += ' The trail’s all brambles, but Bram knows a way through. See him first!';
  if (o && o.sleep) line = `${o.sleep}’s fast asleep, so this one’ll have to wait for the morning. Bed’s a good idea. I’m for it myself.`;
  const ps = fresh && DOG_KEYS.find(d => dogStage(d) === 'found');
  if (ps) line += ` Oh, and ${DOGS[ps].name}’s home! ${FOLK[DOGS[ps].owner].name} would love to see you, when you’re passing.`;
  dmCard({face: fresh ? 'talk' : 'open', job: how === 'leaf' ? `A leaf from ${dmName()}` : how === 'him' ? undefined : 'On your leaf', line, extra: callHtml(k, how || fresh ? null : G.zone, fresh) + (!how && !fresh && treeIdea() ? ideaRow(treeIdea()) : ''),
    btns: [...laterBtn(fresh ? 'In a bit' : 'Close'),
           {label: o && o.sleep ? 'Off to bed' : 'Show me the way', way: 1, on: () => { dmClose(); callTake(k); }}]});
  if (sfxOn()) FX.jingle('leaf');
}
// off she goes: the marker's up, and it's a walk, with things to find on the way
function callTake(k) {
  if (k === 'eve') { eveStart(); return; }
  if (leafS().now !== k) giveCall(k);
  const o = callGoal();
  if (!o) return;
  const p = goalPlace(o);
  if (p && (o.sleep || placeLock(p))) goalCard(o, 6);
  else if (k === 'fox' && !save.tut.marked) { save.tut.marked = 1; persist(); goalCard(o, 9, 'Follow the marker', 'Tap the fox’s picture, and you’ll walk there.'); }      // the first one she's ever had
}
// place: whose little things go under it: where she is (the ones the leaf counts), or if it's not said, where she'd be going
const IN_PLACE = {home: 'at the ranch', town: 'in Bramblebrook', whisperwood: 'in Whisperwood', meadow: 'in Clover Meadow', lake: 'at Lakeside', cove: 'at Gull Cove', island: 'on Coconut Island', ridge: 'on Mistpine Ridge', moonglade: 'in the Moonlit Glade', mine: 'in the mine'};
const hereHtml = z => LITTLE[z] ? littleHtml(z, `While you’re ${IN_PLACE[z]}`) : '';
// brief: his first word about somebody. That's all it is: the little things can wait till she opens the leaf
function callHtml(k, place, brief) {
  const z = callZone(k), here = G.zone === z;
  return `<div class="call"><span class="cring">${callArt(k, 46, 42)}</span><div><b>${HEARD[k].t}</b><small>${callPlace(k)}</small></div></div>` + (brief ? '' : place && hereHtml(place) || littleHtml(z, here ? 'While you’re here' : 'While you’re there'));
}
// ------------------------------------------------------------------ the five down the mine, only if she fancies it
// a row of them: who's home, and who's still down there, by the floor
function caveHtml(title) {
  if (!caveNext()) return '';
  return `<div class="lth">${title}<small>only if you fancy it</small></div><button type="button" class="need tap callrow caves" data-cave="1" aria-label="Hazel’s mine">` + CAVERS.map(k => {
    const on = rescued(k), seen = on || save.met.includes(k);
    return `<span class="${on ? 'on' : seen ? '' : 'sil'}">${fitImg(ANIMALS[k].icon, 38, 34)}<small>${on ? 'Home' : 'Floor ' + MF[k].floor}</small></span>`;
  }).join('') + '<span class="go">›</span></button>';
}
function openCave(how) {
  const k = caveNext(), o = caveIdea();
  if (!k) return;
  if (how) { leafS().cave = 1; persist(); }                              // he's brought it up himself, the once
  dmCard({face: how ? 'open' : 'talk', job: how === 'leaf' ? `A leaf from ${dmName()}` : how === 'him' ? undefined : 'On your leaf',
    line: (how ? 'It’s so quiet up here now that I can hear all the way down. ' : '') + HEARD[k].say + (how ? ' There’s no hurry. Only if you fancy it.' : ''), extra: callHtml(k),
    btns: [{label: how ? 'Maybe later' : 'Close', ghost: true, on: dmClose}].concat(o ? [{label: 'Show me the way', on: () => { dmClose(); goalSet(o); goalCard(o, 6); }}] : [])});
  if (how && sfxOn()) FX.jingle('leaf');
}
document.addEventListener('click', e => { if (e.target.closest('[data-cave]')) { if (sheetOpen()) { closeSheet(); setTimeoutGame(openCave, .15); } else openCave(); } });
// everyone's home
function openAllHome(how) {
  leafS().all = 1; persist();
  const next = (face, line, label, on) => dmCard({face, line, intro: true, job: how === 'leaf' ? `A leaf from ${dmName()}` : undefined, btns: [{label, on}]});
  next('open', 'Shh. Listen.', 'I’m listening', () =>
    next('closed', 'Nothing! Nobody crying, nobody cold, nobody lost. Not anywhere, not in the whole valley.', 'Nobody?', () =>
      next('joy', 'Not one. You’ve brought every last one of them home. I’ve waited forty years to hear it this quiet.', 'Me too', dmClose)));
  if (sfxOn()) FX.jingle('leaf');
}

// ------------------------------------------------------------------ word comes: he runs over, or a leaf drifts down
const stillHidden = sel => $(sel).classList.contains('hide');
const quiet = () => !modal() && !MG && !CU.on && !CAST && !VS.on && !HC.k && !HC.next && !G.dmCard && !G.dmScene && !LEAF.fall && !LEAF.run && !lootOpen() && !G.bloomFx && !G.camFocus &&
  G.t > (G.calm || 0) && G.t - (G.enteredAt || 0) > 2 && !uiOn('#toast') && !uiOn('#bubble') && !uiOn('#tip') && stillHidden('#title') && !(typeof PV !== 'undefined' && PV.t0);
const idleNow = () => !STICK.p && !witch.path.length && !witch.moving && G.t - (LEAF.moved || 0) > 1;       // stood a moment, so it's not in the middle of something she's tapped
afterHome = () => { LEAF.due = G.t + 6; restCheck(); };                                    // (homecoming.js: there she is, at home)
const leafCard = (k, how) => k === 'town' ? openTown(how) : k === 'all' ? openAllHome(how) : k === 'cave' ? openCave(how) : openCall(k, how);
function leafTick(dt) {
  if (witch.path.length || witch.moving) LEAF.moved = G.t;
  if (LEAF.fall) {
    if (G.t - LEAF.fall.t > LEAF_FALL && !modal() && !MG && idleNow()) { const f = LEAF.fall; LEAF.fall = null; f.then(); }
    return;
  }
  if (LEAF.run) {
    const k = LEAF.run.k;
    if (G.zone !== 'home' || G.t - LEAF.run.t > 9) { LEAF.run = null; return; }
    if (dm.mode === 'wait' && !modal() && idleNow()) { LEAF.run = null; faceToward(witch, dm.x - witch.x, dm.y - witch.y); leafCard(k, 'him'); }
    return;
  }
  if ((LEAF.acc -= dt) > 0) return;
  LEAF.acc = .3;
  restCheck();
  if (!dmAwake() || !quiet()) return;
  noteTick();
  if (DC.j && prOwed() && !LEAF.notes.length && (!LEAF.note || LEAF.note.done && G.t - LEAF.note.t > 1.4) && idleNow()) {      // all three done: his present, before anything else
    LEAF.fall = {t: G.t, x: witch.x, y: witch.y - 30, side: rand() < .5 ? -1 : 1, box: true, then: presOpen};
    LEAF.due = Math.max(LEAF.due, G.t + 6);
    if (sfxOn()) FX.jingle('leaf');
    return;
  }
  if (G.t < LEAF.due || callNow() || LEAF.note || LEAF.notes.length || DC.j && prOwed()) return;      // (what she's just done comes first, and what it's earned her)
  const k = resting() ? restWord() : callNext() || (!allHome() ? null : !leafS().all ? 'all' : !leafS().cave && caveNext() ? 'cave' : null);
  if (!k || !idleNow()) return;
  LEAF.due = G.t + 6;
  if (G.zone === 'home' && dm.mode === 'home' && !dmBed() && Math.hypot(dm.x - witch.x, dm.y - witch.y) < 240 && dmRunTo()) { LEAF.run = {k, t: G.t}; return; }
  LEAF.fall = {t: G.t, x: witch.x, y: witch.y - 30, side: rand() < .5 ? -1 : 1, then: () => leafCard(k, 'leaf')};
  if (sfxOn()) FX.jingle('leaf');
}
// up to her, on open ground, where nobody's fluffier in front of him
function dmRunTo() {
  const s = witch.x < dm.x ? 1 : -1, pups = [pup].concat(tag.on ? [tag] : []);
  let best = null, bd = 1e9;
  for (const [dx, dy] of [[26 * s, 12], [18 * s, 24], [0, 28], [-18 * s, 24], [-26 * s, 12], [40 * s, 8], [36 * s, 26], [-40 * s, 8]]) {
    const to = nearestFree(witch.x + dx, witch.y + dy);
    if (!to) continue;
    const crowd = pups.reduce((a, p) => a + Math.max(0, 34 - Math.hypot(p.x - to[0], (p.y - to[1]) * 1.3)), 0), d = crowd * 6 + Math.abs(Math.hypot(to[0] - witch.x, to[1] - witch.y) - 28);
    if (d < bd) { bd = d; best = to; }
  }
  const path = best && findPath([dm.x, dm.y], best);
  if (!path || !path.length) return false;
  dm.path = path; dm.mode = 'go'; dm.speed = 130; G.dmCam = false;
  return true;
}
// the leaf: down from the treetops, rocking from side to side, and into her hands
const LEAF_FALL = 2.3;
function drawLeafFall() {
  const f = LEAF.fall;
  if (!f || G.intro) return;
  const k = Math.min(1, (G.t - f.t) / LEAF_FALL), ty = witch.y - 34, top = Math.max(cam.y + 30, ty - 150);
  const a = k * Math.PI * 3.2, sway = (1 - k) * 26 + 2, x = witch.x + 7 + Math.sin(a) * sway * f.side + (1 - k) * 18 * f.side, y = top + (ty - top) * (k * k * .35 + k * .65);
  const v = Math.cos(a) * f.side, c = giftImg(k === 1 ? 'leaf_f0' : v > .35 ? 'leaf_f2' : v < -.35 ? 'leaf_f0' : 'leaf_f1');
  const by = Math.round(y - (c ? c.height : 0) / 2 + (k === 1 ? Math.sin(G.t * 4) : 0)), box = f.box && giftImg('parcel_s');
  if (box) {                                                             // a present, on two threads, swinging a beat behind the leaf
    const bx = Math.round(x - v * 5 - box.width / 2), top = by + (c ? c.height : 0) + 5;
    ctx.fillStyle = '#a8705a';
    for (let i = 0; i < 6; i++) { ctx.fillRect(Math.round(x - 4 + (bx + 3 - x + 4) * i / 5), top - 6 + i, 1, 1); ctx.fillRect(Math.round(x + 4 + (bx + box.width - 4 - x - 4) * i / 5), top - 6 + i, 1, 1); }
    ctx.drawImage(box, bx, top - 1);
  }
  if (c) ctx.drawImage(c, Math.round(x - c.width / 2), by);
  if (Math.floor(G.t * 14) !== f.mote) {                                 // a few gold motes left behind it
    f.mote = Math.floor(G.t * 14);
    if (k < 1) glimmers.push({x: x + (rand() - .5) * 6, y: y + 2, t: 0, life: .7 + rand() * .4, vx: (rand() - .5) * 5, vy: 5, ph: rand() * 6, c: rand() < .5 ? '#fff6cf' : '#d9f2a0'});
  }
}
const _drawQuirkFxLeaf = drawQuirkFx;
drawQuirkFx = function (t) { _drawQuirkFxLeaf(t); drawLeafFall(); };
const _ranchTickLeaf = ranchTick;
ranchTick = function (dt) { _ranchTickLeaf(dt); if (save && !G.intro) { foxNear(); leafTick(dt); leafBar(); } };

// ------------------------------------------------------------------ the little things: three a day in every part of the valley
// c: how many so far today, out of n. fish comes first once she has a rod; then something
// to pick, and something to find or see, by turns.
const LITTLE = {
  whisperwood: {
    fish: ['anyfish', 'Catch a fish in the stream'],
    pick: [['plum', 'Pick some plums', 'plum'], ['berries', 'Pick some wild berries', 'berries'], ['honey', 'Borrow a little honey from the hive', 'honey']],
    find: [['bluebell', 'Find two things in the grass', 'find', 2], ['bone', 'Ask the pups for today’s treasure', 'pup'], ['acorn', 'Peek in the Old Oak’s hollow', 'look:oak']],
  },
  meadow: {
    fish: ['anyfish', 'Catch a fish in the duck pond'],
    pick: [['apple', 'Pick some apples or pears', 'fruit'], ['honey', 'Borrow a little honey from the skeps', 'honey'], ['berries', 'See what’s in the picnic basket', 'berries']],
    find: [['poppy', 'Find two things in the grass', 'find', 2], ['bone', 'Ask the pups for today’s treasure', 'pup'], ['daisy', 'Have a go on the swing', 'look:swing']],
  },
  town: {
    fish: ['anyfish', 'Catch a fish in the brook'],
    pick: [['peach', 'Pick some fruit in town', 'fruit']],
    find: [['heart', 'Say hello to two neighbours', 'chat', 2], ['book', 'Read the notice board', 'look:board'], ['daisy', 'Find something in the grass', 'find']],
  },
  lake: {
    fish: ['anyfish', 'Catch a fish in the lake'],
    pick: [['peach', 'Pick some peaches or plums', 'fruit']],
    find: [['mint', 'Find two things in the grass', 'find', 2], ['bone', 'Ask the pups for today’s treasure', 'pup'], ['heart', 'Sit on the bench a while', 'look:bench']],
  },
  ridge: {
    fish: ['anyfish', 'Catch a fish by the falls'],
    pick: [['dewberry', 'Pick some dewberries', 'dewberry'], ['honey', 'Borrow a little honey', 'honey']],
    find: [['snowdrop', 'Find two things in the grass', 'find', 2], ['bone', 'Ask the pups for today’s treasure', 'pup'], ['moon', 'Look through the telescope', 'look:telescope']],
  },
  cove: {
    fish: ['anyfish', 'Catch a fish in the sea'],
    pick: [['seashell', 'Find two things in the sand', 'find', 2]],
    find: [['bone', 'Ask the pups for today’s treasure', 'pup'], ['sun', 'Visit the lighthouse', 'look:lighthouse'], ['seaglass', 'Admire the sandcastle', 'look:sandcastle']],
  },
  island: {
    fish: ['anyfish', 'Catch a fish off the island'],
    pick: [['mango', 'Pick some fruit', 'fruit'], ['hibiscus', 'Find two things on the ground', 'find', 2]],
    find: [['bone', 'Ask the pups for today’s treasure', 'pup'], ['sun', 'Have a word with the big stone face', 'look:ci_face'], ['heart', 'Lie in the hammock', 'look:ci_hammock'], ['coconut', 'Shake three palm trees', 'tree', 3], ['crab', 'Say hello to a crab', 'crab'], ['net', 'Have a look at two bugs', 'bug', 2]],
  },
  mine: {
    fish: null,
    pick: [['pickaxe', 'Break ten rocks', 'rock', 10]],
    find: [['broom', 'Sweep the gloom off three critters', 'sweep', 3], ['geode', 'Find something shiny', 'shiny']],
  },
};
function littleList(z) {
  const D = LITTLE[z];
  if (!D || !save || !dmAwake() || howFar() < 2) return [];             // (not till the fox kit's home: calm.js)
  if (z === 'town' && welOn()) return welList();                         // her first look round Bramblebrook (roam.js)
  const L = leafS(), day = dayKey(), at = L.lists[z];
  const all = {f: D.fish && [D.fish[0], D.fish[1], 'fish']};
  D.pick.forEach((e, i) => { all['p' + i] = e; }); D.find.forEach((e, i) => { all['d' + i] = e; });
  if (!at || at.day !== day || at.ids.some(i => !all[i])) {
    const h = hashStr(day + z + 'little'), p = D.pick.length, d = D.find.length, ids = [];
    if (D.fish && has('rod')) ids.push('f');
    ids.push('p' + h % p);
    for (let i = 0; ids.length < 3 && i < d; i++) ids.push('d' + ((h >>> 9) + i) % d);
    L.lists[z] = {day, ids};
  }
  const log = littleLog()[z] || {};
  return L.lists[z].ids.map(id => { const [icon, t, what, n = 1] = all[id]; return {id, icon, t, n, c: Math.min(n, log[what] || 0)}; });
}
function littleLog() {
  const L = leafS(), day = dayKey();
  if (L.log.day !== day) L.log = {day, z: {}};
  return L.log.z;
}
const littleLeft = z => littleList(z).filter(e => e.c < e.n).length;
// she's done something: onto today's tally, and a note if it was on the list (after: how long till she's seen it happen)
function did(what, z = G.zone, n = 1, after = 0) {
  if (!save || G.intro || !LITTLE[z] || !dmAwake()) return;
  const was = littleList(z), log = littleLog();
  (log[z] = log[z] || {})[what] = (log[z][what] || 0) + n;
  const left = littleLeft(z);
  littleList(z).forEach((e, i) => {
    if (e.c <= was[i].c || (e.c < e.n && e.n >= 5)) return;
    if (e.c < e.n) { leafNote(e.icon, e.t, `${e.c} of ${e.n}`, false, after); return; }
    coins(LITTLE_COINS, witch.x - 8, witch.y - 44, after);
    leafNote(e.icon, e.t, `${LITTLE_COINS} coins. ${left ? `${left === 1 ? 'One' : 'Two'} more, and there’s a present.` : 'That’s all three!'}`, true, after);
  });
  if (was.some(e => e.c < e.n) && !left && leafS().paid[z] !== dayKey()) {
    const L = leafS();
    L.paid[z] = dayKey(); L.box = (L.box || []).concat(z);                // his present: it's on its way (presents.js), and it'll keep
  }
  persist();
}
const LITTLE_COINS = 10;
function littleHtml(z, title) {
  const list = littleList(z);
  if (!list.length) return '';
  const paid = !littleLeft(z);
  return `<div class="lth">${title}<small>${paid ? 'all done for today!' : 'only if you fancy it'}</small></div><ul class="little">` +
    list.map(e => { const k = e.c >= e.n; return `<li class="${k ? 'done' : ''}"><span class="li">${fitImg(ITEMS[e.icon] ? ITEMS[e.icon].icon : e.icon, 26, 24)}</span><span class="lt2">${e.t}</span>` +
      `<i>${k ? '✓' : e.n > 1 ? `${e.c}/${e.n}` : ''}</i></li>`; }).join('') + '</ul>' + prizeHtml(z);
}

// the hooks: a fish, a find, a chat, a rock
const _closeLootLeaf = closeLoot;
closeLoot = function (take) {
  const o = LOOT;
  together(() => {
    _closeLootLeaf(take);
    if (!o || o.had || !take) return;                                     // (had: it was counted as it went in the bag)
    if (o.fruit) { did('fruit'); did(o.item); }
    else if (o.item && ITEMS[o.item].wild) did('find');
    else if (o.item) did(o.item);
  });
};
const _openTalkLeaf = openTalk;
openTalk = function (n, said, mood) {
  const first = !said && G.zone === 'town' && !(littleLog().town || {})['c:' + n.key];
  _openTalkLeaf(n, said, mood);
  if (first) { const t = littleLog(); (t.town = t.town || {})['c:' + n.key] = 1; did('chat'); }
};
const _lookAtLeaf = lookAt;
lookAt = function (s) { _lookAtLeaf(s); if (s && s.id) did('look:' + s.id); };
const _mnBreakLeaf = mnBreak;
mnBreak = function (m, r) { _mnBreakLeaf(m, r); did('rock', 'mine'); if (r.kind === 'ore' || r.kind === 'gem') did('shiny', 'mine'); };
const _glBrightenLeaf = glBrighten;
glBrighten = function (c) { _glBrightenLeaf(c); did('sweep', 'mine'); };

// ------------------------------------------------------------------ a note at the top: something ticked off, or what there is to do here
function leafNote(icon, t, s, done, after = 0) { LEAF.notes.push({icon, t, s, done, at: G.t + after}); }
function noteTick() {
  if (LEAF.note || uiOn('#goal') || uiOn('#toast')) return;
  if (LEAF.notes.length && G.t < LEAF.notes[0].at) return;
  let n = LEAF.notes.shift();
  if (!n) {
    // the first time she's somewhere each day: what else there is to do. Not till she's looked round.
    const z = G.zone, L = leafS();
    if (!LITTLE[z] || L.said[z] === dayKey() || !littleLeft(z) || G.t - G.enteredAt < 20 || !lull(8) || !idleFor(1.5) || !callNow() && !resting() && callNext() || callNow() && howFar() < 3) return;     // (while somebody needs her, or is about to, that comes first)
    L.said[z] = dayKey(); persist();
    n = {list: z};
  }
  LEAF.note = {t: G.t, secs: n.secs || (n.list ? 6 : n.s ? 3 : 2.4), z: G.zone};
  $('#leafnote').innerHTML = n.list ? `<span class="ln-i">${fitImg('leaf', 32, 30)}</span><div><b>While you’re here</b><span class="ln-l">${littleList(n.list).map(e => fitImg(ITEMS[e.icon] ? ITEMS[e.icon].icon : e.icon, 28, 24)).join('')}<em>=</em>${fitImg('parcel_s', 30, 28)}</span></div><i>›</i>`
    : `<span class="ln-i">${fitImg(ITEMS[n.icon] ? ITEMS[n.icon].icon : n.icon, 34, 32)}</span><div><b>${n.t}</b>${n.s ? `<small>${n.s}</small>` : ''}</div>${n.done ? '<i>✓</i>' : ''}`;
  show('#leafnote', true);
  if (n.done && sfxOn()) FX.chime();
}
function noteOff() { LEAF.note = null; show('#leafnote', false); }
$('#leafnote').addEventListener('click', () => { if (!LEAF.note) return; noteOff(); if (!modal() && !MG) leafOpen(); });

// ------------------------------------------------------------------ the leaf, down in the middle: what he said, any time
function leafOpen() {
  if (!save || G.busy || G.fade || G.intro || MG || G.dmCard) return;
  noteOff(); show('#goal', false);
  const k = callNow() || !resting() && callNext(), z = G.zone;
  if (k) { openCall(k); return; }
  if (resting() && callNext()) { openRest(); return; }
  const up = pjHtml();                                                    // (what she's working towards: projects.js)
  dmCard({face: 'joy', job: 'On your leaf', line: !allHome() ? 'Nobody needs you just this minute. Go and enjoy yourself!' : up ? 'Everyone in the valley’s home, and everyone’s happy. There’s still plenty on, mind.' : 'Everyone in the valley’s home, and everyone’s happy. The rest is just for fun.',
    extra: up + (hereHtml(z) || littleHtml('whisperwood', 'Up in Whisperwood')) + (allHome() ? caveHtml('Down in Hazel’s mine') : ''), btns: [{label: 'Lovely', on: dmClose}]});
}
$('#leaf').addEventListener('click', leafOpen);
function leafBar() {
  const R = resting() && save.leaf.rest;
  $('#leaf').classList.toggle('cue', !!R && !!R.cue && (R.seen ?? -1) < R.cue);              // it glints till she's had a look (roam.js)
  if (LEAF.note && (G.t - LEAF.note.t > LEAF.note.secs || LEAF.note.z !== G.zone || modal() || MG || uiOn('#toast') || uiOn('#goal'))) noteOff();
  const on = dmAwake() && Object.keys(leafS().got).length > 0, list = on ? littleList(G.zone) : [], d = list.filter(e => e.c >= e.n).length;
  const b = !on ? 'off' : !list.length || !d ? '' : d === list.length ? '✓' : `${d}/${list.length}`;     // (nothing till she's started: it isn't a list of chores)
  if (b === LEAF.badge) return;
  LEAF.badge = b;
  $('#leaf').classList.toggle('gone', !on);
  $('#leaf-n').textContent = b; $('#leaf-n').classList.toggle('hide', !on || !b);
}

// ------------------------------------------------------------------ tapping him: who needs her, then the swap
const _dmTalkLeaf = dmTalk;
dmTalk = function () {
  const L = leafS(), k = callNow() || callNext();
  if (!rescued('fox') && k) { openCall(k, 'him'); return; }
  if (rescued('fox') && !L.tree) {                                       // the first chat once the fox is home: what the old stump really is
    const next = (face, line, label, on) => dmCard({face, line, intro: true, btns: [{label, on}]});
    next('joy', 'Can you feel it humming? It heard that little fox come home! This old stump’s the Everbloom. It isn’t gone, only sleeping.', 'The Everbloom?', () =>
      next('open', 'Hazel used to bring it a little of everything the valley gives, and it grew and grew. Tap it any time to see what it’s hoping for, and I’ll tuck it into the roots for you.', 'I will', () => { L.tree = 1; persist(); dmClose(); _dmTalkLeaf(); }));
    return;
  }
  _dmTalkLeaf();
};
const _dmTradeHtmlLeaf = dmTradeHtml;
dmTradeHtml = function () {
  const k = callNow(), on = k ? null : callNext();
  return (on ? `<button type="button" class="need tap callrow" data-next="1"><span class="cring sm">${fitImg('leaf', 32, 30)}</span><div style="flex: 1">Is anybody calling?<small>If you’d like somebody to help</small></div><span class="go">›</span></button>` : '') + (k ? `<button type="button" class="need tap callrow" data-call="1"><span class="cring sm">${callArt(k, 32, 30)}</span><div style="flex: 1">${HEARD[k].t}<small>${callPlace(k)}</small></div><span class="go">›</span></button>` : '') + _dmTradeHtmlLeaf();
};
$('#dm-extra').addEventListener('click', e => { if (e.target.closest('[data-next]') && callNext()) openCall(askNext(), 'him'); else if (e.target.closest('[data-call]') && callNow()) openCall(callNow(), 'him'); });
dmRescueTip = () => null;                                               // (it's at the top of his card now)

// ------------------------------------------------------------------ the journal: his leaf comes first
const _upNextHtmlLeaf = upNextHtml;
upNextHtml = function () {
  const k = callNow() || !resting() && callNext(), z = G.zone;
  const row = !dmAwake() ? '' : k ? `<button type="button" class="need tap callrow" data-call="1"><span class="cring sm">${callArt(k, 32, 30)}</span><div style="flex: 1">${HEARD[k].t}<small>${callPlace(k)}</small></div><span class="go">›</span></button>` : '';
  const near = (dmAwake() ? hereHtml(z) : '') + (dmAwake() ? caveHtml('Down in Hazel’s mine') : '');
  return (row || near ? `<h4>From ${dmName()}</h4>${row}${near}<h4>And if you like</h4>` : '') + _upNextHtmlLeaf();
};
const _bindUpNextLeaf = bindUpNext;
bindUpNext = function () {
  _bindUpNextLeaf();
  const b = $('#sheet-body [data-call]');
  if (b) b.addEventListener('click', () => { closeSheet(); setTimeoutGame(leafOpen, .15); });
};
