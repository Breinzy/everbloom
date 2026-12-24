'use strict';
// Having a look round, in between rescues.
//
// When a friend's home nobody else calls for a good while. She's at the ranch, with the
// whole valley to wander about in, and there's always something to find in it: people to
// meet, places she's not been, a rustle in a bush, a fish, a garden gnome who ought to be
// at home (gnomes.js). Once she's had a proper look round, a leaf comes down with
// the next one on it. If she'd sooner get on, "Who's next?" is one tap away: on the leaf,
// and on the dormouse. And anybody she comes across by herself is hers to help there and then.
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
//                  the town was done}, only while nobody's calling
// save.leaf.wel: her first look round the town: 1 he's told her about it, 2 done
// save.leaf.wels: {id: 1} which of them she's had her coins for
// Loaded after calm.js; shares the page's globals.

const RM = {acc: 0, at: -9, kept: 0};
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
  if (n > L.homes) { L.rest = {s: 0, n: 0}; if (!allHome() && L.wel) RM.quiet = G.t + 4; }
  L.homes = n; persist();
}
// had a good look round? The next one can call.
function restOver(R) {
  const who = callNext();
  if (!who) return allHome() ? R.s > 20 : false;                         // (nobody's left who can be got to: he'll think of something)
  if (who === 'eve') return R.s > 50;                                    // a fire at the ranch: that isn't a rescue, it's supper
  if (leafS().wel !== 2) return R.s > 900;                               // she's off to see the town
  if (R.wel !== undefined) return R.s > R.wel + 150;
  return R.n > 4 && R.s > 200 || R.s > 420;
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
    if (R && !eveDue()) leafNote('leaf', 'All quiet', 'Nobody’s calling just now. Have a wander!');
  }
  if (R && G.t - RM.kept > 20) { RM.kept = G.t; persist(); }
  if (resting() && restOver(R)) { delete save.leaf.rest; LEAF.due = Math.max(LEAF.due, G.t + 1); persist(); }
  welTick();
};

// ------------------------------------------------------------------ Bramblebrook, the first time
const welOn = () => !!save && !!save.leaf && save.leaf.wel === 1;
const WEL_MORE = 3;
const WEL = [
  {id: 'nora', icon: () => faceIcon('mari'), t: 'Tell Dr. Nora about the fox kit', c: () => +metFolk('mari')},
  {id: 'rod', icon: () => 'rod', t: 'Ask Bram about his old fishing rod', c: () => +has('rod')},
  {id: 'tale', icon: () => faceIcon('pearl'), t: 'Ask Pearl about the old tree', c: () => +taleHeard()},
  {id: 'hello', icon: () => 'heart', t: 'Say hello to three more neighbours', n: WEL_MORE, c: () => Math.min(WEL_MORE, FOLK_KEYS.filter(k => k !== 'mari' && k !== 'bram' && metFolk(k)).length)},
];
const welList = () => WEL.map(w => ({id: w.id, icon: w.icon(), t: w.t, n: w.n || 1, c: w.c()}));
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
  for (const e of list) {
    if (S[e.id] || e.c < e.n) continue;
    S[e.id] = 1;
    const left = list.filter(o => o.c < o.n).length;
    coins(LITTLE_COINS, witch.x - 8, witch.y - 44);
    leafNote(e.icon, e.t, `${LITTLE_COINS} coins. ${left ? `${NUM[left]} more, and there’s a present.` : 'That’s all of them!'}`, true);
    RM.on = RM.led;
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
  if (!L.wel) { L.wel = 1; persist(); }
  dmCard({face: 'joy', job: how === 'leaf' ? `A leaf from ${dmName()}` : undefined,
    line: 'It’s fast asleep already. I can hear it snoring! Nobody else is calling, so why not go and see the town? Your little fox has nibbled a way through the brambles.',
    extra: `<div class="call"><span class="cring">${fitImg(faceIcon('mari'), 46, 42)}</span><div><b>Say hello to Bramblebrook</b><small>Dr. Nora wants to hear all about the fox</small></div></div>`,
    btns: [{label: 'In a bit', ghost: true, on: dmClose}, {label: 'Show me the way', on: () => { dmClose(); const o = helloIdea(); if (o) goalSet(o); RM.led = true; }}]});
  if (sfxOn()) FX.jingle('leaf');
}
// who's next, on her first look round: Nora, then Bram, then Pearl (after that it's whoever she bumps into)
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
function openRest() {
  const w = welOn(), z = w ? 'town' : G.zone, ideas = roamIdeas().filter(o => !w || !['hello:mari', 'rod', 'tale', 'meetfolk'].includes(o.key)).slice(0, w ? 0 : 2);
  dmCard({face: 'joy', job: 'On your leaf', line: w ? 'Nobody’s calling just now, so there’s all the time in the world. Have a look round Bramblebrook! They’ve all got a little something for you.' : REST_SAY[Math.floor(G.t / 40) % REST_SAY.length],
    extra: (w ? littleHtml('town', 'In Bramblebrook') : hereHtml(z)) + (ideas.length ? `<div class="lth">Somewhere to look<small>tap one, and the marker goes up</small></div>` : '') +
      ideas.map(o => `<button type="button" class="need tap callrow" data-roam="${o.key}"><span class="cring sm">${fitImg(ITEMS[o.icon] ? ITEMS[o.icon].icon : o.icon, 30, 28)}</span><div style="flex: 1">${o.text}<small>${o.zone === G.zone ? 'Close by' : nxPlace(o.zone)}</small></div><span class="go">›</span></button>`).join(''),
    btns: [{label: 'Who’s next?', ghost: true, on: () => { dmClose(); const k = callNext(); if (k) setTimeoutGame(() => openCall(k), .15); }}, w && welNext() ? {label: 'Show me the way', on: () => { dmClose(); const o = welNext(); if (o) goalSet(o); RM.led = true; }} : {label: 'Lovely', on: dmClose}]});
}
$('#dm-extra').addEventListener('click', e => {
  const b = e.target.closest('[data-roam]'), o = b && nxAll().find(o => o.key === b.dataset.roam);
  if (o) { dmClose(); goalSet(o); }
});
