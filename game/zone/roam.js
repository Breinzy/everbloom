'use strict';
// Having a look round, in between rescues.
//
// When a friend's home nobody else calls for a good while. She's at the ranch, with the
// whole valley to wander about in, and there's always something to find in it: people to
// meet, places she's not been, a rustle in a bush, a fish, a garden gnome who ought to be
// at home (gnomes.js). Once she's had a proper look round, a leaf comes down with
// the next one on it. Before that the leaf glints, with a word about what it's for. If she'd
// sooner get on, "Who's next?" is one tap away all along: on the leaf, and on the dormouse. And
// anybody she comes across by herself is hers to help there and then.
//
//                       the leaf glints after    somebody calls after      (secs out and about)
//   a first look round the town      180                 420      (or 150 since the last one she did there)
//   Pearl's story, or the last one   +75                +150
//   still finding her feet            75                 150      (till her first fire: calm.js)
//   she's found five things           90                 200
//   she hasn't                       180                 300
//   a fire at the ranch                -                  50
// Neither, while there's a marker up (till she's got there). Having a look at the leaf never puts anybody off. She's asked "Who's next?", or a second friend's home: then the town's no reason to hold anybody
// up any more, and its little list just waits till she's passing.
//
// The first time, after the fox kit, there's somewhere to go: Bramblebrook. The dormouse says
// so himself. Dr. Nora wants to hear about the fox, Bram has a fishing rod he never uses (it
// opens the trail to the lake, too), Pearl has a story about the tree (treetale.js), and
// everybody has a little something for the new neighbour, the first time she says hello.
// Those four are on the leaf, like any other place's little things, and there's a present
// for doing them all (presents.js). "Show me the way" puts the marker up over Nora, and then
// over Bram, and then over Pearl.
//
// save.leaf.homes: how many were home the last time she'd had a rest
// save.leaf.rest: {s: seconds out and about since, n: things she's found, done or seen, wel: s when
//                  the town was done, tick: s when she last ticked something off there, cue: s when the
//                  leaf glinted, seen: s when she last opened it (so it stops)}, only while nobody's calling
// save.leaf.asked: she knows about "Who's next?", and would sooner get on
// save.leaf.led: she's asked the way round the town, so the marker goes on to whoever's next
// save.leaf.wel: her first look round the town: 1 he's told her about it, 2 done
// save.leaf.wels: {id: 1} which of them she's had her coins for
// Loaded after calm.js; shares the page's globals.

const RM = {acc: 0, at: -9, kept: 0, again: 0};
const resting = () => !!(save && save.leaf && save.leaf.rest) && !callNow();
const homesUp = () => PATH.filter(pathDone).length + CAVERS.filter(k => rescued(k)).length;

// somebody's just come home: that's the start of it
function restCheck() {
  if (!save || G.intro || HC.k) return;
  const L = leafS(), n = homesUp();
  if (L.homes === undefined) {                                           // a game from before
    L.homes = n;
    if (n && !L.wel) L.wel = FOLK_KEYS.filter(metFolk).length > 2 || n > 2 ? 2 : 0;
    return;
  }
  if (n === L.homes) return;
  if (n > L.homes) { L.rest = {s: 0, n: 0}; if (!allHome() && (L.wel || !restWord())) RM.quiet = G.t + 4; }     // (the first time he says so himself, unless the town's asleep)
  L.homes = n; persist();
}
// had a good look round? The next one can call.
function restOver(R) {
  const who = callNext();
  if (!who) return allHome() ? R.s > 20 : false;                         // (nobody's left who can be got to: he'll think of something)
  if (who === 'eve') return R.s > 50;                                    // a fire at the ranch: that isn't a rescue, it's supper
  if (offTo() && R.s < 900) return false;                                // (she's on her way somewhere)
  const at = touring() ? Math.max(420, (R.tick || 0) + 150) : (R.wel ?? R.tick) !== undefined ? (R.wel ?? R.tick) + 150 : learning() ? 150 : R.n > 4 ? 200 : 300;
  return R.s > at;
}
// on her way somewhere, with a marker up? (Not once she's stood at the tree, looking at it: treetale.js)
const offTo = () => !!G.way && !(G.way.key === 'fam:treat' && TT.there);
// her first look round the town: as far as Pearl's story, or till she's asked for somebody else instead
const touring = () => (leafS().wel === 1 || !!restWord()) && !leafS().asked && homesUp() < 2 && !taleHeard();
// time the leaf said what it's for? (Never while she's in the middle of something, or on her way somewhere)
function cueDue(R) {
  const who = callNext();
  if (R.cue || R.seen !== undefined && R.s - R.seen < 45 || !who || who === 'eve' || offTo() && R.s < 900) return false;      // (she's only just had a look)
  return R.s > (touring() ? Math.max(180, (R.tick || 0) + 60) : (R.wel ?? R.tick) !== undefined ? (R.wel ?? R.tick) + 75 : learning() ? 75 : R.n > 4 ? 90 : 180);
}
const leafSay = (t, s, secs) => LEAF.notes.push({icon: 'leaf', t, s, at: G.t, secs});
function askNext() {
  leafS().asked = 1; delete leafS().led; persist();
  return callNext();
}
// something found, or done, or seen (never two for the same thing)
function roamed(n = 1) {
  const R = resting() && save.leaf.rest;
  if (!R || G.t - RM.at < 3) return;
  RM.at = G.t; R.n += n;
}
const _didRM = did;
did = function (...a) { _didRM(...a); roamed(); };
const _gainRM = gain;
gain = function (...a) { const r = _gainRM(...a); if (save && !G.intro) roamed(); return r; };
const _zoneEnteredRM = zoneEntered;
zoneEntered = function (id) { const seen = save && !G.intro && visitedOf()[id]; _zoneEnteredRM(id); if (save && !G.intro && !seen) roamed(); };

const _ranchTickRM = ranchTick;
ranchTick = function (dt) {
  _ranchTickRM(dt);
  if (!save || G.intro) return;
  const R = save.leaf && save.leaf.rest;
  if (R && !modal() && !MG && !callNow()) R.s += dt;
  if ((RM.acc -= dt) > 0) return;
  RM.acc = .5;
  if (RM.quiet && G.t > RM.quiet && !modal() && !MG && !HC.k) {          // that's all anybody needs, for now
    RM.quiet = 0;
    if (R && !eveDue()) leafSay('All quiet', 'Have a wander, or tap your leaf and ask who’s next.', 5);
  }
  if (resting() && cueDue(R) && lull(6) && idleFor(G.way ? 5 : 1.2) && quiet()) { R.cue = Math.max(1, R.s); persist(); leafSay('Whenever you’re ready', 'Tap your leaf, and ask who’s next.', 6); }
  if (R && G.t - RM.kept > 20) { RM.kept = G.t; persist(); }
  if (resting() && restOver(R)) { delete save.leaf.rest; LEAF.due = Math.max(LEAF.due, G.t + 1); persist(); }
  welTick(); learnTick();
};
// while it's all new (calm.js), there's always a marker for whatever she's been asked to do
function learnTick() {
  if (!learning() || G.way || G.t < RM.again || save.pika && save.pika.on || G.fade || G.busy || G.sleeping || HC.k || !roamFree()) return;
  const k = callNow(), o = k === 'eve' ? eveIdea() : !k && leafS().led && welOn() ? welNext() : null;
  RM.again = G.t + 4;
  if (k && k !== 'eve') callGoal(); else if (o) goalSet(o);
}

// ------------------------------------------------------------------ Bramblebrook, the first time
const welOn = () => !!save && !!save.leaf && save.leaf.wel === 1;
const WEL_MORE = 3;
const WEL = [
  {id: 'nora', icon: () => faceIcon('mari'), t: 'Tell Dr. Nora about the fox kit', c: () => +metFolk('mari')},
  {id: 'rod', icon: () => 'rod', t: 'Ask Bram about his old fishing rod', c: () => +has('rod')},
  {id: 'tale', icon: () => faceIcon('pearl'), t: 'Ask Pearl about the old tree', c: () => +taleHeard()},
  {id: 'hello', icon: () => 'heart', t: n => `Say hello to ${lc(NUM[Math.max(1, n)])} more neighbour${n === 1 ? '' : 's'}`, n: WEL_MORE, c: () => Math.min(WEL_MORE, FOLK_KEYS.filter(k => k !== 'mari' && k !== 'bram' && metFolk(k)).length)},
];
const welList = () => WEL.map(w => { const c = w.c(), n = w.n || 1; return {id: w.id, icon: w.icon(), t: typeof w.t === 'function' ? w.t(c < n ? n - c : n) : w.t, n, c}; });      // (how many are left, so there's nothing to work out)
// a neighbour's face, as an icon like any other (once their picture's in)
function faceIcon(k) {
  const n = 'face_' + k;
  if (ICO_URL[n]) return n;
  if (!peopleImg || !PE) return 'heart';
  const [x0, y0, w0, h0] = PE.folk[k].portrait.open, w = Math.round(w0 * .62), h = Math.round(h0 * .66), x = x0 + Math.round((w0 - w) / 2), y = y0 + (k === 'pearl' || k === 'rosie' ? 5 : 1), c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = w * 2; c.height = h * 2; g.imageSmoothingEnabled = false;
  g.drawImage(peopleImg, x, y, w, h, 0, 0, w * 2, h * 2);
  ICO_URL[n] = c.toDataURL(); ICON_SIZES[n] = [w * 4, h * 4];
  return n;
}
function welTick() {
  if (!welOn()) return;
  const L = leafS(), S = L.wels || (L.wels = {}), list = welList();
  if (!RM.back) { RM.back = 1; if (L.led && !G.way && !callNow() && !(save.fam && save.fam.trip === 1)) RM.on = true; }      // a game opened again: it's still up
  for (const e of list) {
    if (S[e.id] || e.c < e.n) continue;
    S[e.id] = 1;
    const left = list.filter(o => o.c < o.n).length;
    coins(LITTLE_COINS, witch.x - 8, witch.y - 44);
    leafNote(e.icon, e.t, `${LITTLE_COINS} coins. ${left ? `${NUM[left]} more, and there’s a present.` : 'That’s all of them!'}`, true);
    RM.on = !!L.led && !callNow();
    if (L.rest) L.rest.tick = L.rest.s;
    persist();
  }
  if (RM.on && !modal() && !MG) { RM.on = false; const o = welNext(); if (o) goalSet(o); }       // she asked the way: on to whoever's next
  if (list.some(e => e.c < e.n)) return;
  L.wel = 2; L.box = (L.box || []).concat('town');                        // everybody's present, from him
  if (L.rest) L.rest.wel = L.rest.s;
  persist();
}
// he says so himself, once the fox kit's settled (never to a town that's fast asleep)
function restWord() {
  const L = leafS();
  if (L.wel || !rescued('fox') || !nxReach('town') || !scheduled('mari') || !scheduled('bram')) return null;
  return 'town';
}
function openTown(how) {
  const L = leafS();
  if (!L.wel) { L.wel = 1; if (learning()) L.led = 1; persist(); }           // (closed now, the marker's up when she's back)
  dmCard({face: 'joy', job: how === 'leaf' ? `A leaf from ${dmName()}` : undefined,
    line: learning() ? 'It’s fast asleep already. I can hear it snoring! Now come and see the town. Your little fox has nibbled a way through the brambles, and they’ll all want to meet you.'
      : 'It’s fast asleep already. I can hear it snoring! Why not go and see the town? Your little fox has nibbled a way through the brambles. Or have a wander, and tap your leaf when you’d like to know who’s next.',
    extra: `<div class="call"><span class="cring">${fitImg(faceIcon('mari'), 46, 42)}</span><div><b>Say hello to Bramblebrook</b><small>Dr. Nora wants to hear all about the fox</small></div></div>`,
    btns: [...laterBtn('In a bit'), {label: 'Show me the way', way: 1, on: () => { dmClose(); welLead(); }}]});
  if (sfxOn()) FX.jingle('leaf');
}
// who's next, on her first look round: Nora, then Bram, then Pearl (after that it's whoever she bumps into)
function welLead() {
  const o = welNext();
  leafS().led = 1; persist();
  if (o) goalSet(o); else if (G.zone !== 'town') pointTo(MAP_PLACES.find(p => p.zone === 'town'));
}
const welNext = () => helloIdea() || nxAll().find(o => o.key === 'rod') || taleIdea();
function helloIdea() {
  if (!save.leaf || !welOn() || metFolk('mari') || !nxReach('town')) return null;
  return {key: 'hello:mari', icon: faceIcon('mari'), text: 'Say hello to Dr. Nora', zone: 'town', at: scheduled('mari') ? folkSpot('mari') : null,
    plain: 'Down the lane from the ranch, past the arch, to Bramblebrook. She wants to hear all about the fox kit. The town’s up and about from seven in the morning.'};
}

// everybody's little something, the first time she says hello
const HELLO = {
  mari: {say: 'You came! I’m Nora, the vet. And you’ve found Hazel’s fox kit already! Here, a fox will do anything for a berry. Do say hello to Bram. He’s got a fishing rod that needs a home. And to Pearl! She’s got a story about that tree of yours.', give: ['berries', 3]},
  rosie: {say: 'Oh! A new face! I’m Rosie, I run the Honey Bun. If you smell cinnamon, that’s me. Take some honey home with you, love. Everybody needs honey.', give: ['honey', 1]},
  june: {say: 'Oh, hello! I’m June. These are my friends. The flowers, I mean. Well, and you now. Here: sunflower seeds. Say good morning to them, they like that.', give: ['seed_sunflower', 3]},
  theo: {say: 'Whoa, are you a real witch?! Gran says the lady at the ranch had a cauldron and EVERYTHING. I’m Theo! You can have this feather. It’s my third best one.', give: ['feather', 1]},
  felix: {say: 'Welcome to the General Store & Post! I’m Felix. First-time customers get twenty-five coins, to spend anywhere they like. As long as it’s here.', coins: 25},
  pearl: {say: 'So you’re the one keeping Hazel’s ranch. I’m Pearl, Theo’s gran. Sit down, dear. Here’s some mint, for your tea. You do have tea?', give: ['mint', 2]},
  ada: {say: 'Hi! Ada. I build things, fix things, and chase Theo. Mostly the last one. Have a pine cone. Theo gave me nine.', give: ['pinecone', 1]},
  basil: {say: 'Oh! Hello. Sorry, you were standing in exactly the right light. I’m Basil. I paint. Take the poppies, I’ve finished painting them.', give: ['poppy', 2]},
};
const _openTalkRM = openTalk;
openTalk = function (n, said, mood) {
  const H = !said && rescued('fox') && !friend(n.key).met ? HELLO[n.key] : null;
  if (!H) { _openTalkRM(n, said, mood); return; }
  together(() => {
    _openTalkRM(n, H.say, mood || 'joy');
    const f = friend(n.key);
    Object.assign(f, {met: true, talked: true}); f.pts += 1; f.n++;
    hearts.push({x: n.x, y: n.y - 52, t: G.t});
    if (H.give) gain(H.give[0], H.give[1], n.x, n.y - 30);
    if (H.coins) coins(H.coins, n.x, n.y - 30);
    did('chat');
  });
  const [icon, what] = H.give ? [ITEMS[H.give[0]].icon, `${H.give[1]} ${lc(itemName(H.give[0], H.give[1]))}`] : ['coin', `${H.coins} coins`];
  $('#talk-hearts').innerHTML = heartRow(friend(n.key).pts);
  $('#talk-ask').classList.add('gone');
  $('#talk-wish').innerHTML = `${fitImg(icon, 30, 28)}<div>For you: ${what}</div>`;
  $('#talk-wish').classList.remove('gone');
  if (sfxOn()) FX.chime();
};

// ------------------------------------------------------------------ somewhere to go, if she'd like an idea
const SPOTS_NEW = {lake: 'Water as far as you can see, and a boat that isn’t going anywhere.', ridge: 'Snow on the pines, and a very long way to look down.', cove: 'Sand, and shells, and somebody’s old lighthouse.',
  meadow: 'Poppies, right up to your elbows. And a swing.', whisperwood: 'Tall trees, and something rustling in every one of them.', town: 'Little roofs, and warm bread.'};
const _newIdeasRM = newIdeas;
newIdeas = function () {
  const out = _newIdeasRM(), h = helloIdea();
  return h ? [h].concat(out.filter(o => o.key !== 'go:town')) : out;
};
function roamIdeas() {
  const all = nxAll(), pick = f => all.filter(f), place = o => o.key.startsWith('go:');
  return pick(o => o.key === 'hello:mari').concat(pick(o => o.key === 'rod'), pick(o => o.key === 'tale'), pick(place).slice(0, 1), pick(o => o.key.startsWith('gnome:')), pick(o => o.key === 'meetfolk'), pick(o => o.cat === 'ready'));
}
const _pikaSeesRM = pikaSees;
pikaSees = function (o) {
  if (o.key === 'hello:mari') return 'Somebody kind, in a white coat, looking up the lane to see if you’re coming.';
  if (o.key.startsWith('go:')) return SPOTS_NEW[o.zone] || _pikaSeesRM(o);
  if (o.key === 'meetfolk') return 'Somebody who’d like to say hello, and is a bit too shy to go first.';
  return _pikaSeesRM(o);
};
// the leaf, while nobody's calling
const REST_SAY = ['Nobody’s calling just this minute. Go and see what you can find!', 'All quiet. The best things are never where I tell people to look.', 'Not a peep from anywhere. Have a wander, and I’ll send a leaf when I hear somebody.', 'Nobody needs you just now. Isn’t it lovely? Off you go.'];
const ideaRow = o => `<button type="button" class="need tap callrow" data-roam="${o.key}"><span class="cring sm">${fitImg(ITEMS[o.icon] ? ITEMS[o.icon].icon : o.icon, 30, 28)}</span><div style="flex: 1">${o.text}<small>${o.zone === G.zone ? 'Close by' : nxPlace(o.zone)}</small></div><span class="go">›</span></button>`;
function restBtns(lead) {
  const who = {label: 'Who’s next?', on: () => { dmClose(); const k = askNext(); if (k) setTimeoutGame(() => openCall(k), .15); }};
  if (lead) return [{...who, ghost: true}, {label: 'Show me the way', on: () => { dmClose(); welLead(); }}];
  return learning() ? [{label: 'Lovely', ghost: true, on: dmClose}, who] : [{...who, ghost: true}, {label: 'Lovely', on: dmClose}];       // (while it's all new, somebody to go to is the big button)
}
function openRest() {
  const on = welOn(), here = G.zone, w = on && (here === 'town' || !littleList(here).some(e => e.c >= e.n));       // (she's begun on the list where she is: that's the one the leaf's counting)
  const tree = treeIdea(), ideas = (tree ? [tree] : []).concat(roamIdeas().filter(o => o.key !== 'fam:treat' && !(on && ['hello:mari', 'rod', 'tale', 'meetfolk'].includes(o.key))).slice(0, w ? 0 : 2 - !!tree - on));            // (two at the most)
  if (save.leaf.rest) { save.leaf.rest.seen = save.leaf.rest.s; persist(); }
  LEAF.due = Math.max(LEAF.due, G.t + 5);                                // (not in the very same breath)
  dmCard({face: 'joy', job: 'On your leaf', line: w ? 'Nobody’s calling just now, so there’s all the time in the world. Have a look round Bramblebrook! They’ve all got a little something for you.' : REST_SAY[Math.floor(G.t / 40) % REST_SAY.length],
    extra: (w ? littleHtml('town', 'In Bramblebrook') : hereHtml(here)) + (ideas.length || on && !w ? `<div class="lth">Somewhere to look<small>tap one, and the marker goes up</small></div>` : '') +
      (on && !w ? `<button type="button" class="need tap callrow" data-town="1"><span class="cring sm">${fitImg(faceIcon('mari'), 30, 28)}</span><div style="flex: 1">Your look round Bramblebrook<small>${welList().filter(e => e.c >= e.n).length} of ${WEL.length} done, and there’s a present</small></div><span class="go">›</span></button>` : '') + ideas.map(ideaRow).join(''),
    btns: restBtns(w && (welNext() || here !== 'town'))});
}
$('#dm-extra').addEventListener('click', e => {
  if (e.target.closest('[data-town]')) { dmClose(); welLead(); return; }
  const b = e.target.closest('[data-roam]'), o = b && nxAll().find(o => o.key === b.dataset.roam);
  if (o) { dmClose(); goalSet(o); }
});
