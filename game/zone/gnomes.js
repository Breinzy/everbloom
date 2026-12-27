'use strict';
// Hazel's garden gnomes. There are twelve of them. They got bored.
//
// Once the fox kit's home they're to be found all over the valley, half behind things, each
// of them very busy: one's taking a snail for a walk, one's fishing a good way from any
// water, one's upside down in a bush. Nobody sends her after them and nothing's waiting on
// them: she notices a pointy hat. Come close and there's a small giggle, and a twinkle off
// the hat. Tap one, and he says what he's been doing, hands over a little something, and
// hops off home, where he finds a place of his own at the ranch and stays in it.
//
// Every four there's a present from the lot of them (presents.js). The journal keeps count,
// says what part of the valley the others are in, and shows her the way if she'd like it: the
// marker goes right to him, wherever she's near goes first, and on to the next one about.
//
// The art is wild/gnomes.png (tools/art/world/gnomes.py).
// save.gnomes: [who she's found, in order]
// Loaded after roam.js; shares the page's globals.

// z, at: where he is (his feet), f: facing the other way. home: his place at the ranch
const GNO = {
  fern: {n: 'Fern', z: 'home', at: [452, 742], home: [408, 512], give: ['acorn', 2], hint: 'He was last seen on the lane down to Bramblebrook, not going very fast.',
    say: '“Morning! We set off on Tuesday. He’s doing ever so well.”', at_home: '“That’s three times round the tree. He’s asked to go again.”'},
  moss: {n: 'Moss', z: 'whisperwood', at: [156, 1134], home: [226, 508], give: ['mushroom', 1], hint: 'Whisperwood, in the south-west, where the big toadstools are.',
    say: '“I’m a toadstool. ...Was it the beard? It’s always the beard.”', at_home: '“Shh. The others think I’m one of them.”'},
  bramble: {n: 'Bramble', z: 'whisperwood', at: [496, 990], f: 1, home: [527, 254], give: ['honey', 1], hint: 'Whisperwood, by the old walls.',
    say: '“I’ve lost my lantern! I’ve been out all night with this one, looking for it.”', at_home: '“Lovely and bright here. I can’t think why I brought a lantern.”'},
  teasel: {n: 'Teasel', z: 'whisperwood', at: [540, 443], home: [452, 124], give: ['feather', 1], hint: 'Whisperwood, over on the east side. Look for boots.',
    say: '“Oh, hello! Why are you standing on your head?”', at_home: '“You get used to it. I can see right up the cherry tree.”'},
  tansy: {n: 'Tansy', z: 'town', at: [474, 588], home: [258, 404], give: ['seed_sunflower', 2], hint: 'Bramblebrook, near June’s flower beds.',
    say: '“Nine cans since breakfast, and it’s still only little. I think it’s shy.”', at_home: '“It’s grown! Look. No, look closer. Closer.”'},
  burdock: {n: 'Burdock', z: 'town', at: [205, 371], home: [238, 206], give: ['pinecone', 1], hint: 'Bramblebrook, round the back of Ada’s logs.',
    say: '“It says here it rained on Thursday. I could have told them that. I was in it.”', at_home: '“Best seat in the house. It’s a log, but it’s the best one.”'},
  dock: {n: 'Dock', z: 'meadow', at: [436, 347], home: [716, 234], give: ['apple', 2], hint: 'Clover Meadow, up against a haystack.',
    say: '“Zzz... I’m not asleep, I’m guarding it... zzz. Is it spring?”', at_home: '“Zzz... still guarding... zzz.”'},
  thistle: {n: 'Thistle', z: 'meadow', at: [94, 270], home: [702, 368], give: ['poppy', 3], hint: 'Clover Meadow, behind a bush by the long wall.',
    say: '“Who’s there? I can’t see a thing. Are the flowers all right?”', at_home: '“I put them back. Then I picked them again. They like the outing.”'},
  nettle: {n: 'Nettle', z: 'lake', at: [22, 296], home: [618, 478], give: ['mint', 2], hint: 'Lakeside, over on the west shore. Nearly.',
    say: '“Four hours, and not a nibble. ...Do you think it’s the grass?”', at_home: '“There’s water in this one! Is that allowed?”'},
  clover: {n: 'Clover', z: 'lake', at: [256, 328], home: [650, 318], give: ['seaglass', 1], hint: 'Lakeside, on the little beach.',
    say: '“It’s a hotel. Beetles on the ground floor, and there’s a flag, so people know it’s good.”', at_home: '“I’m putting an extra tower on for the hedgehog. If there is a hedgehog.”'},
  sorrel: {n: 'Sorrel', z: 'ridge', at: [548, 262], f: 1, home: [650, 524], give: ['plum', 2], hint: 'Mistpine Ridge, up in the snow.',
    say: '“They told me it’d be sunny, and it IS sunny. They might have mentioned the rest of it.”', at_home: '“Now this is a holiday. There’s a pond, and I can feel my feet.”'},
  yarrow: {n: 'Yarrow', z: 'cove', at: [340, 424], home: [392, 200], give: ['seashell', 3], hint: 'Gull Cove, behind the stripy beach hut.',
    say: '“I’ve had this snowball since February. I’m waiting for the right moment. Don’t tell Sorrel.”', at_home: '“Still got it. Any day now.”'},
};
const GNO_IN = {home: 'on the ranch', lake: 'at Lakeside', ridge: 'on Mistpine Ridge', cove: 'at Gull Cove'};
const GNO_IDS = Object.keys(GNO), GNO_PAY = 15, GNO_EACH = 4;
const GNO_MID = {moss: 9, burdock: 8, thistle: 8}, GNO_TWO = {nettle: 1.4, bramble: .5, thistle: 2.2};
const GN = {img: null, j: null, off: null, near: null, giggle: 0, twinkle: null, acc: 0};
artSheet('gnomes', ['wild/gnomes.png', 'wild/gnomes.json'], (i, j) => { GN.img = i; GN.j = j; });
Object.assign(DCP, {
  gnometea: {t: 'Tea for gnomes', c: 0, won: 'gnomes', at: 'out', k: 'stand', foot: [[-19, 19]], d: 8, about: 'Laid for two. They take turns.', say: ['The tea’s still warm. Nobody’s about, and everybody’s hat is showing.', 'There’s a bite out of the tablecloth.']},
  gnomeline: {t: 'Hat washing line', c: 0, won: 'gnomes', at: 'out', k: 'stand', n: 2, p: .7, foot: [[-28, -24], [24, 28]], d: 3, about: 'Hats, out to dry. Points down, or they go curly.', say: ['Four hats on the line. So there are four gnomes about with cold heads.', 'They smell of soap, and a bit of mushroom.']},
  gnomehome: {t: 'Gnome house', c: 0, won: 'gnomes', at: 'out', k: 'stand', foot: [[-13, 13]], d: 10, g: [[14, 37, 12, .5], [30, 37, 12, .5]], about: 'Twelve gnomes, one bed. They say it’s cosy.', say: ['You knock. All the snoring stops at once.', 'Twelve pairs of very small boots, all in a row by the door.', 'Somebody in there’s frying mushrooms.']},
});
PR_KEEP.gnomes = ['gnometea', 'gnomeline', 'gnomehome'];
PR_BASKET.gnomes = ['mushroom', 2];

const gnomesFound = () => (save && save.gnomes) || [];
const gnomesOut = () => !!save && !G.intro && howFar() >= 2;
const gnomeIs = id => gnomesFound().includes(id);
// everybody who's about where she is: [id, x, y, facing the other way, at home]
function gnomesHere() {
  if (!GN.img || !gnomesOut()) return [];
  const out = [];
  for (const id of GNO_IDS) {
    const g = GNO[id];
    if (gnomeIs(id)) { if (G.zone === 'home' && !(GN.off && GN.off.id === id)) out.push([id, g.home[0], g.home[1], 0, true]); }
    else if (g.z === G.zone) out.push([id, g.at[0], g.at[1], g.f || 0, false]);
  }
  return out;
}
function gnomeDraw(id, x, y, flip, t, up = 0, alpha = 1) {
  const two = GNO_TWO[id], r = GN.j['g_' + id + (two && Math.floor(t / two) % 2 ? '_b' : '')], mid = GNO_MID[id] || 7, X = q(x), Y = q(y);
  footShadow(X, Y + 1, 8 - Math.min(3, up / 5), 2, 0, .22 * alpha);
  if (!up && !flip && !two && id !== 'dock' && (t + mid * 3 + x) % 6 < .34) up = Math.sin(((t + mid * 3 + x) % 6) / .34 * Math.PI) * 2;    // a bit of a fidget
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.save(); ctx.translate(X, Y - r[3] + 1 - q(up)); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(GN.img, r[0], r[1], r[2], r[3], -mid, 0, r[2], r[3]);
  ctx.restore(); ctx.globalAlpha = 1;
}
const _packItemsGN = packItems;
packItems = function (items, t) {
  _packItemsGN(items, t);
  if (!GN.img || !save || (typeof CU !== 'undefined' && CU.live) || MG) return;
  for (const [id, x, y, f] of gnomesHere()) if (inView(x, y, 34)) items.push([y, () => gnomeDraw(id, x, y, f, t)]);
  const o = GN.off;
  if (o && o.z === G.zone) items.push([o.y, () => gnomeDraw(o.id, o.x, o.y, o.dir < 0, t, o.up, o.a)]);
  const w = GN.twinkle, k = w ? (G.t - w.t) / .9 : 1;
  if (k < 1) items.push([1e8, () => {                                     // the light catches the point of his hat
    const s = Math.round(Math.sin(k * Math.PI) * 3), x = Math.round(w.x), y = Math.round(w.y);
    ctx.fillStyle = '#fffbe6'; ctx.fillRect(x - s, y, s * 2 + 1, 1); ctx.fillRect(x, y - s, 1, s * 2 + 1);
    if (s > 1) ctx.fillRect(x - 1, y - 1, 3, 3);
  }]);
};
const gnomeGiggle = (x, y, k = .8) => { if (sfxOn()) [0, 90, 190].forEach((ms, i) => setTimeout(() => { if (sfxOn()) FX.squeak({x, y, k: k * (1 - i * .15)}); }, ms)); };

const _quirkTickGN = quirkTick;
quirkTick = function (dt) {
  _quirkTickGN(dt);
  const o = GN.off;
  if (o) {                                                                // off home, a hop at a time
    if (o.z !== G.zone) GN.off = null;
    else if ((o.t += dt) > 0) {
      const n = Math.floor(o.t / .36), k = o.t / .36 - n;
      if (n !== o.n) { o.n = n; if (sfxOn() && n < 5) FX.squeak({x: o.x, y: o.y, k: .35}); }
      o.x += o.dir * 44 * dt; o.y += o.dy * 30 * dt; o.up = Math.sin(k * Math.PI) * 9;
      if (n >= 4) o.a = Math.max(0, o.a - dt * 2.2);
      if (o.a <= 0) GN.off = null;
    }
  }
  if ((GN.acc -= dt) > 0) return;
  GN.acc = .4;
  if (lfQuiet() || modal() || G.t < GN.giggle || G.zone === 'home' && !gnomesOut()) return;
  const g = gnomesHere().find(e => !e[4] && Math.hypot(e[1] - witch.x, e[2] - witch.y) < 92 && inView(e[1], e[2] - 20, -4));
  if (!g) return;
  GN.giggle = G.t + 7;
  const r = GN.j['g_' + g[0]]; GN.twinkle = {x: g[1] + 1, y: g[2] - (g[0] === 'teasel' ? 22 : 21), t: G.t};
  if (r) gnomeGiggle(g[1], g[2], .5);
};

// ------------------------------------------------------------------ found one
function gnomeAt(x, y, r = 15) { return nearestLife(gnomesHere(), x, y, r, e => [e[1], e[2] - 10]); }
function goGnome(e) {
  const [id, x, y] = e, at = lfStand([[x - 19, y + 4], [x + 19, y + 4], [x, y + 15], [x - 14, y + 12], [x + 14, y + 12], [x - 26, y + 8], [x + 26, y + 8], [x, y + 24], [x - 30, y], [x + 30, y], [x, y - 14]]);
  if (!at) return false;
  const go = () => { if (!modal() && G.zone === (e[4] ? 'home' : GNO[id].z)) metGnome(e); };
  if (Math.hypot(at[0] - witch.x, at[1] - witch.y) < 9) { witch.path = []; go(); return true; }
  return !!walkTo(at[0], at[1], () => setTimeoutGame(go, .1));
}
function metGnome([id, x, y, f, home]) {
  const g = GNO[id];
  faceToward(witch, x - witch.x, y - 4 - witch.y);
  gnomeGiggle(x, y);
  if (home) { bubble(g.at_home, x, y - 32, 4, g.n); hearts.push({x, y: y - 26, t: G.t + .3}); return; }
  if (gnomeIs(id)) return;
  together(() => {
    save.gnomes = gnomesFound().concat(id);
    if (save.gnomes.length % GNO_EACH === 0) { const L = leafS(); L.box = (L.box || []).concat('gnomes'); }
    coins(GNO_PAY, x, y - 24); gain(g.give[0], g.give[1], x, y - 16, .5);
    did('gnome');
  });
  const n = save.gnomes.length, left = GNO_IDS.length - n, dir = x < witch.x ? -1 : 1, more = GNO_IDS.filter(k => !gnomeIs(k) && GNO[k].z === g.z).length;
  if (gnomeWay() && G.way.key === 'gnome:' + id) { goalOff(); if (more) follow(gnomeIdea(nextGnome())); }      // (she's being shown the way: on to the next, if there's one about)
  bubble(g.say, x, y - 34, 4.4, g.n);
  GN.off = {id, z: G.zone, x, y, t: -4.2, n: -1, dir, dy: y < witch.y ? -.35 : .35, up: 0, a: 1};
  GN.giggle = G.t + 9;
  leafNote('gn_' + id, `Hazel’s gnomes: ${n} of ${GNO_IDS.length}`, !left ? 'That’s every one of them! They’re all home.' : n % GNO_EACH === 0 ? `${g.n}’s off home. They’ve got something for you.`
    : `${g.n}’s off home. ${more ? `${more > 1 ? NUM[more] : 'One'} more about here.` : `That’s everybody ${GNO_IN[g.z] || 'in ' + ZONE_CALLED[g.z]}.`}`, true, 5);
  if (n === 1) leafNote('gn_' + id, 'Hazel’s gnomes', 'Your journal can show you the way to the others.', true, 11);
}
const _tapWorldGN = tapWorld;
tapWorld = function (x, y) {
  if (GN.img && !lfQuiet() && !CAST && !modal() && !WL.card && !PRS.z && !onArrow(x, y) && !helpUnder(x, y)) {
    const e = gnomeAt(x, y), s = e && spotAt(x, y), d = e && Math.hypot(x - e[1], y - e[2] + 10);
    if (e && !(s && Math.hypot(x - s.at[0], y - s.at[1]) < d) && !(Math.hypot(x - pup.x, y - pup.y + 9) < d) && !(tag.on && Math.hypot(x - tag.x, y - tag.y + 9) < d) && goGnome(e)) return;
  }
  _tapWorldGN(x, y);
};

// ------------------------------------------------------------------ if she'd like an idea: once she's met one, where another might be
// The one she's being shown the way to, if there is one; if not, whoever's nearest: here first, then the next
// place along. (So a place is done with before there's any talk of another, and she's never sent back and forth.)
const gnomeWay = () => !!G.way && G.way.key.startsWith('gnome:');
const gnomeKnown = id => !gnomeIs(id) && !!visitedOf()[GNO[id].z] && nxReach(GNO[id].z);
function nextGnome() {
  const on = gnomeWay() && G.way.key.slice(6);
  if (on && gnomeKnown(on)) return on;
  const far = {[G.zone]: 0}, q = [G.zone];                                 // how many places off each place is
  while (q.length) { const z = q.shift(); for (const l of nxLinks(z)) if (!(l.to in far)) { far[l.to] = far[z] + 1; q.push(l.to); } }
  const d = id => (far[GNO[id].z] ?? 99) * 1e5 + (GNO[id].z === G.zone ? Math.hypot(GNO[id].at[0] - witch.x, GNO[id].at[1] - witch.y) : 0);
  return GNO_IDS.filter(gnomeKnown).sort((a, b) => d(a) - d(b))[0] || null;
}
const gnomeIdea = id => ({key: 'gnome:' + id, icon: 'gn_' + id, text: 'Look for a pointy hat', zone: GNO[id].z, at: [GNO[id].at[0], GNO[id].at[1] - 8], plain: `${GNO[id].hint} Follow the paw prints, and tap him when you see him.`});
const _newIdeasGN = newIdeas;
newIdeas = function () {
  const out = _newIdeasGN();
  if (!gnomesFound().length || !gnomesOut()) return out;
  const id = nextGnome();
  if (id) out.push(gnomeIdea(id));
  return out;
};
// the marker stays till he's found (or for ten minutes, if she's off doing something else)
const _followGN = follow;
follow = function (s) { _followGN(s); if (gnomeWay()) G.way.goal = true; };
const _wayTickGN = wayTick;
wayTick = function (dt) { if (gnomeWay() && G.t - G.way.since > 600) goalOff(); _wayTickGN(dt); };
const _pikaSeesGN = pikaSees;
pikaSees = function (o) { return o.key.startsWith('gnome:') ? 'A pointy hat, sticking up from behind something. It’s trying very hard not to giggle.' : _pikaSeesGN(o); };

// ------------------------------------------------------------------ in the journal: all twelve, once she's met one
const _upNextHtmlGN = upNextHtml;
upNextHtml = function () {
  const html = _upNextHtmlGN(), have = gnomesFound();
  if (!have.length || !GN.img) return html;
  const at = html.indexOf('<button class="need tap how"'), cut = at < 0 ? html.length : at;
  return html.slice(0, cut) + `<h4>Hazel’s gnomes <small>${have.length} of ${GNO_IDS.length}</small></h4><div class="prgrid">` +
    GNO_IDS.map(id => `<button type="button" class="prs${gnomeIs(id) ? ' on' : ''}" data-gno="${id}" aria-label="${gnomeIs(id) ? GNO[id].n : 'A gnome'}">${fitImg('gn_' + id, 40, 34)}</button>`).join('') +
    '</div><p class="prsay" id="gnsay">They got bored of the garden. Tap one to see where he’s got to.</p>' + html.slice(cut);
};
const _bindUpNextGN = bindUpNext;
bindUpNext = function () {
  _bindUpNextGN();
  $('#sheet-body').querySelectorAll('[data-gno]').forEach(b => b.addEventListener('click', () => {
    const g = GNO[b.dataset.gno], on = gnomeIs(b.dataset.gno);
    $('#sheet-body').querySelectorAll('[data-gno]').forEach(o => o.classList.toggle('sel', o === b));
    const id = b.dataset.gno, known = !on && gnomeKnown(id);
    $('#gnsay').innerHTML = on ? `<b>${g.n}.</b> Home at the ranch. Go and say hello.` : `<b>Not found yet.</b> ${known ? g.hint + '<br><button type="button" class="btn sm" id="gnshow" style="margin: 6px 0 10px">Show me the way</button>' : 'Somewhere you haven’t been yet.'}`;
    if (known) $('#gnshow').addEventListener('click', () => { follow(gnomeIdea(id)); closeSheet(); });
  }));
};
HOWTO.find(e => e[0] === 'Out and about')[1].splice(2, 0, ['gnome', 'Hazel’s gnomes', 'Twelve of them, all over the valley, half behind things. Tap one and he’ll hop off home. There’s a present for every four, and your journal can show you the way to each of them.']);
