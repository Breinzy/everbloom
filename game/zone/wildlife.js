'use strict';
// The woods, alive. Everything small that lives out there, going about its day:
//   trees      any of them gives a good shake: leaves, and now and then an acorn, a feather,
//              somebody's lost pennies, a startled bird, a bug, or a very cross squirrel
//   a bush     now and then one near her rustles, and two eyes look out. Tap it to see who
//   squirrels  nibble, dig and dash up trees. One will swap a find for an acorn
//   birds      peck about in twos and threes, and sing back if she whistles (tap one)
//   frogs, crabs, gulls   by the water
//   bugs       forty kinds, by place, hour and weather. Tap one: she walks up, nets it (or picks it
//              up), has a good look, and keeps it (glasshouse.js) or lets it go. Nora's counting them, and pays;
//              every few kinds there's something for the ranch. All kept on the journal's Bugs page
// None of it is needed for anything, nothing can be missed for good, and nothing gets hurt.
// The art is wild/life.png (tools/art/world/bugs.py).
// save.life: {bugs: {id: times seen}, day, shook: [trees today], once: {…today}, fed, paid: {5: 1…}}
// Loaded after decor.js; shares the page's globals.

// ------------------------------------------------------------------ the bugs
// how: flutter, dart (over water), crawl, hop, trunk (on a tree), glow
// h: the hours it's about (past midnight runs on: 26 is 2 am); wet: 'only' in the rain, 'ok' in any weather, else dry days
// z: where, and how often there; c: what Nora pays; shy: how many times it flits off first
// tree: only ever shaken out of one; low: on the water, not over it; lit: the glow it has after dark
const DAYTIME = [6, 19], EVENING = [17, 25], NIGHTTIME = [19, 30], ANYTIME = [0, 30], MORNING = [6, 11], MIDDAY = [11, 16], DUSK = [17, 22], LATE = [21, 29], SUNUP = [3, 7];
const BUGS = {
  cabbage: {n: 'Cabbage white', how: 'flutter', h: DAYTIME, c: 8, shy: 0, z: {meadow: 5, home: 5, town: 6, wanderfield: 4, lake: 2, whisperwood: 2}, say: 'It’s had a good look at your carrots, and it’ll be back.'},
  brimstone: {n: 'Brimstone', how: 'flutter', h: DAYTIME, c: 10, shy: 0, z: {whisperwood: 5, wanderfield: 3, lake: 3, meadow: 2}, say: 'Bright as butter. It sleeps in the ivy all winter, and it’s the first one up in spring.'},
  hollyblue: {n: 'Holly blue', how: 'flutter', h: DAYTIME, c: 14, shy: 1, z: {whisperwood: 4, town: 2, lake: 2, home: 1}, say: 'A little scrap of sky that came loose.'},
  peacock: {n: 'Peacock butterfly', how: 'flutter', h: DAYTIME, c: 18, shy: 1, z: {meadow: 3, whisperwood: 2, wanderfield: 2, home: 1}, say: 'Four big eyes, to give the birds a fright. It hisses, too. Nobody’s scared.'},
  paintedlady: {n: 'Painted lady', how: 'flutter', h: DAYTIME, c: 16, shy: 1, z: {cove: 6, meadow: 1, wanderfield: 2, island: 2}, say: 'It flew here all the way from Africa. It’s just stopping for a snack.'},
  swallowtail: {n: 'Swallowtail', how: 'flutter', h: DAYTIME, c: 45, shy: 2, rare: 1, z: {meadow: 1.2, wanderfield: 1}, say: 'The biggest butterfly in the valley, and it knows it.'},
  apollo: {n: 'Apollo', how: 'flutter', h: DAYTIME, c: 38, shy: 1, z: {ridge: 4}, say: 'A mountain butterfly, as furry as a mitten. It only lives up high.'},
  ladybird: {n: 'Ladybird', how: 'crawl', h: DAYTIME, wet: 'ok', c: 10, shy: 0, z: {meadow: 4, home: 4, town: 4, lake: 2, whisperwood: 2, wanderfield: 2, ridge: 2, cove: 1, island: 1}, say: 'Seven spots, counting the ones round the back.'},
  bumblebee: {n: 'Bumblebee', how: 'flutter', h: DAYTIME, c: 8, shy: 0, z: {meadow: 4, home: 4, ridge: 4, cove: 3, town: 2, wanderfield: 3}, say: 'Much too round to fly. Nobody’s told it.'},
  grasshopper: {n: 'Grasshopper', how: 'hop', h: DAYTIME, c: 12, shy: 2, z: {meadow: 4, wanderfield: 4, cove: 3, ridge: 2}, say: 'All knees. It’s already thinking about leaving.'},
  dragonfly: {n: 'Dragonfly', how: 'dart', h: DAYTIME, c: 24, shy: 1, z: {lake: 7, whisperwood: 3, meadow: 2, wanderfield: 2}, say: 'It can fly backwards. It’d like you to notice.'},
  chafer: {n: 'Rose chafer', how: 'crawl', h: DAYTIME, c: 22, shy: 0, z: {town: 3, home: 2, lake: 3, wanderfield: 1}, say: 'Shiny as a sweet wrapper. It was asleep in a flower.'},
  snail: {n: 'Snail', how: 'crawl', h: ANYTIME, wet: 'only', c: 8, shy: 0, z: {whisperwood: 5, lake: 5, meadow: 5, home: 5, town: 5, wanderfield: 5, ridge: 4, cove: 3, moonglade: 4, island: 4}, say: 'It’s on its way somewhere. It’ll let you know when it gets there.'},
  pillbug: {n: 'Pill bug', how: 'crawl', h: ANYTIME, wet: 'ok', c: 8, shy: 0, z: {whisperwood: 2, ridge: 3, lake: 1, moonglade: 1}, say: 'Give it a second. It’ll unroll once it thinks you’ve gone.'},
  stickinsect: {n: 'Stick insect', how: 'crawl', h: ANYTIME, wet: 'ok', c: 30, shy: 0, tree: 4, z: {}, say: 'You looked at a twig for a whole minute. Then the twig blinked.'},
  hermit: {n: 'Hermit crab', how: 'crawl', h: ANYTIME, wet: 'ok', c: 14, shy: 0, z: {cove: 6, island: 4}, say: 'It’s moved house four times this year. This one’s got a sea view.'},
  firefly: {n: 'Firefly', how: 'glow', h: NIGHTTIME, c: 15, shy: 0, z: {whisperwood: 7, lake: 6, meadow: 5, home: 4, wanderfield: 6, moonglade: 6, town: 3}, say: 'It was flashing at a friend across the way. You’ve interrupted.'},
  tigermoth: {n: 'Tiger moth', how: 'flutter', h: NIGHTTIME, c: 16, shy: 1, z: {whisperwood: 4, meadow: 4, town: 5, ridge: 6, cove: 6, wanderfield: 3, home: 3, lake: 3, moonglade: 2, island: 4}, say: 'Dressed for a party, and it only goes out at night.'},
  stagbeetle: {n: 'Stag beetle', how: 'trunk', h: EVENING, wet: 'ok', c: 40, shy: 0, z: {whisperwood: 3, ridge: 1.5}, say: 'Enormous antlers, and very gentle. He mostly uses them for looking important.'},
  moonmoth: {n: 'Moon moth', how: 'flutter', h: NIGHTTIME, c: 60, shy: 2, rare: 1, lit: '196,248,226', z: {whisperwood: .8, moonglade: 4, ridge: .8}, say: 'You could wait years to see one of these. It’s come to have a look at you, too.'},
  // the harder ones: an hour of their own, or a bit of weather, or somebody who knows how to hide
  admiral: {n: 'Red admiral', how: 'flutter', h: DAYTIME, c: 16, shy: 1, z: {town: 4, home: 3, lake: 2, meadow: 1}, say: 'It likes plums best once they’ve been on the ground a week. It’s flying a bit wonky.'},
  orangetip: {n: 'Orange tip', how: 'flutter', h: MORNING, c: 22, shy: 1, z: {meadow: 5, whisperwood: 4, home: 2}, say: 'It looks like it’s had both wings in the marmalade.'},
  emperor: {n: 'Purple emperor', how: 'flutter', h: MIDDAY, c: 60, shy: 2, rare: 1, z: {whisperwood: 2.6}, say: 'It lives at the very tops of the oaks. It comes down once a day, for a puddle.'},
  hawkmoth: {n: 'Hummingbird hawk-moth', how: 'flutter', h: DUSK, c: 36, shy: 1, z: {town: 4, home: 3, cove: 3, meadow: 1.5, island: 2}, say: 'Everybody thinks it’s a hummingbird. It’s stopped correcting them.'},
  cinnabar: {n: 'Cinnabar moth', how: 'flutter', h: EVENING, c: 20, shy: 1, z: {wanderfield: 4, meadow: 3, cove: 3}, say: 'Red and black, so the birds know not to. It tastes awful, apparently.'},
  atlas: {n: 'Atlas moth', how: 'flutter', h: NIGHTTIME, wet: 'only', c: 75, shy: 1, rare: 1, z: {moonglade: 4, whisperwood: 2.4, lake: 1.2}, say: 'Bigger than your hand, and out in the rain without a coat.'},
  frostmoth: {n: 'Frost moth', how: 'flutter', h: SUNUP, wet: 'ok', c: 80, shy: 2, rare: 1, lit: '196,222,255', z: {ridge: 6}, say: 'A snowflake on every wing. It’s gone by the time the sun’s up.'},
  demoiselle: {n: 'Demoiselle', how: 'dart', h: MORNING, c: 34, shy: 1, z: {whisperwood: 4, lake: 4, wanderfield: 1}, say: 'It’s like a dragonfly, only dressed for dinner.'},
  skater: {n: 'Pond skater', how: 'dart', low: 1, h: DAYTIME, c: 14, shy: 1, z: {lake: 5, whisperwood: 2, meadow: 2, wanderfield: 2}, say: 'It walks about on top of the water. It’s never once looked down.'},
  cricket: {n: 'Cricket', how: 'hop', h: NIGHTTIME, c: 14, shy: 2, z: {meadow: 4, wanderfield: 4, town: 3, home: 3, cove: 2, island: 3}, say: 'He only knows the one song. He’s very good at it.'},
  mantis: {n: 'Praying mantis', how: 'crawl', h: DAYTIME, c: 38, shy: 0, z: {wanderfield: 2, meadow: 1.4, cove: 1.2, island: 1.4}, say: 'It turned its head right round to look at you. Now it’s thinking about it.'},
  cicada: {n: 'Cicada', how: 'trunk', h: MIDDAY, c: 34, shy: 0, z: {wanderfield: 3, town: 3, cove: 3}, say: 'Seventeen years underground, and it’s come up shouting.'},
  rhino: {n: 'Rhinoceros beetle', how: 'trunk', h: LATE, wet: 'ok', c: 50, shy: 0, z: {whisperwood: 2.4, ridge: 2, moonglade: 2}, say: 'He can lift a hundred times what he weighs. He’d rather have a sit down.'},
  worm: {n: 'Earthworm', how: 'crawl', h: ANYTIME, wet: 'only', c: 10, shy: 0, z: {home: 5, meadow: 4, town: 4, whisperwood: 3, lake: 3, wanderfield: 3}, say: 'It came up to see what all the pattering was about.'},
  leafinsect: {n: 'Leaf insect', how: 'crawl', h: ANYTIME, wet: 'ok', c: 44, shy: 0, tree: 2.4, z: {}, say: 'It’s been a leaf all week. It had the whole tree fooled.'},
  scarab: {n: 'Golden scarab', how: 'crawl', h: SUNUP, wet: 'ok', c: 100, shy: 0, rare: 1, lit: '255,226,130', z: {cove: 6}, say: 'Gold all over, and up before anybody else. It’d rather you didn’t tell people.'},
  // and the ones that only live on Coconut Island
  morpho: {n: 'Blue morpho', how: 'flutter', h: DAYTIME, c: 70, shy: 2, rare: 1, z: {island: 3}, say: 'It’s plain brown underneath. Then it opens its wings and shows off.'},
  glasswing: {n: 'Glasswing', how: 'flutter', h: DAYTIME, c: 42, shy: 1, z: {island: 4}, say: 'You can see right through it. It’s got nothing to hide.'},
  jewelbeetle: {n: 'Jewel beetle', how: 'trunk', h: DAYTIME, wet: 'ok', c: 48, shy: 0, z: {island: 4}, say: 'Green, then blue, then gold. It can’t decide what to wear.'},
  weevil: {n: 'Palm weevil', how: 'crawl', h: ANYTIME, wet: 'ok', c: 26, shy: 0, z: {island: 5}, say: 'The front third of it is nose.'},
};
for (const B of Object.values(BUGS)) if (B.z && B.z.home) B.z.longacre = B.z.home - .01;      // whatever comes to the ranch comes to the field behind it
const BUG_IDS = Object.keys(BUGS);
const ZONE_CALLED = {whisperwood: 'Whisperwood', meadow: 'Clover Meadow', lake: 'Lakeside', ridge: 'Mistpine Ridge', cove: 'Gull Cove', town: 'Bramblebrook', home: 'The ranch', wanderfield: 'Wanderfield', moonglade: 'The Moonlit Glade', longacre: 'The Long Acre', island: 'Coconut Island'};
const bugWhen = B => {
  const t = B.h === ANYTIME ? (B.wet === 'only' ? 'Only in the rain' : 'Any time') : B.h === NIGHTTIME ? (B.wet === 'only' ? 'Rainy nights' : 'Dry nights') : B.h === DAYTIME ? (B.wet ? 'In the daytime' : 'Fine days')
    : B.h === MORNING ? 'Fine mornings, before eleven' : B.h === MIDDAY ? 'The middle of a fine day' : B.h === EVENING ? 'From dusk' : B.h === DUSK ? 'Dusk, until ten' : B.h === LATE ? 'Very late at night' : 'Three to seven in the morning';
  const at = Object.entries(B.z).sort((a, b) => b[1] - a[1]).map(e => ZONE_CALLED[e[0]]);
  return B.tree && !at.length ? `${t}. Hides up in the trees. Give them a shake` : `${t}. ${at.slice(0, 3).join(', ')}${at.length > 3 ? ' and more' : ''}`;
};
// what Nora sends, for how many kinds (they're decorations: decor.js)
const BUG_GIFTS = {5: 'bugpic', 10: 'jar', 15: 'hotel', 20: 'buddleia', 28: 'mobile', 40: 'goldbug'};
const kindsOf = n => n === BUG_IDS.length ? 'Every last kind' : `${NUM[n] || {20: 'Twenty', 28: 'Twenty-eight', 40: 'Forty'}[n] || n} kinds`;
Object.assign(DCP, {
  bugpic: {t: 'Butterflies', c: 0, won: 5, at: 'in', k: 'wall', say: ['Painted, not pinned. Nora was very firm about that.']},
  jar: {t: 'Firefly jar', c: 0, won: 10, at: 'in', k: 'small', n: 2, p: 1.1, g: [[8, 12, 26, .5]], say: ['There’s no lid on it. They just like it in there.']},
  hotel: {t: 'Bug hotel', c: 0, won: 15, at: 'out', k: 'stand', foot: [[-14, 14]], d: 7, say: ['Fully booked. There’s a ladybird on reception.', 'Somebody’s snoring on the second floor.']},
  buddleia: {t: 'Butterfly bush', c: 0, won: 20, at: 'out', k: 'stand', foot: [[-15, 15]], d: 8, say: ['On a fine day you can hardly see it for butterflies.']},
  mobile: {t: 'Butterfly mobile', c: 0, won: 28, at: 'in', k: 'wall', n: 2, p: 1.6, say: ['Nora made it herself. One of them’s on upside down.', 'It turns round whenever anybody opens the door.']},
  goldbug: {t: 'Golden beetle', c: 0, won: 40, at: 'out', k: 'stand', foot: [[-14, 14]], d: 7, say: ['Awarded for services to beetles.', 'It’s real gold paint.']},
});

// ------------------------------------------------------------------ who lives where
const LIFE = {
  whisperwood: {bugs: 18, flocks: 6, who: ['robin', 'bluetit', 'sparrow'], sq: 4, frogs: 2, tree: ['acorn', 'acorn', 'acorn', 'feather']},
  ridge: {bugs: 12, flocks: 4, who: ['bullfinch', 'goldfinch'], sq: 2, frogs: 1, tree: ['pinecone', 'pinecone', 'pinecone', 'feather']},
  meadow: {bugs: 14, flocks: 4, who: ['goldfinch', 'sparrow', 'robin'], sq: 1, frogs: 2, tree: ['acorn', 'acorn', 'feather']},
  lake: {bugs: 8, flocks: 3, who: ['bluetit', 'robin'], sq: 1, frogs: 3, tree: ['acorn', 'pinecone', 'feather']},
  cove: {bugs: 7, flocks: 0, who: [], sq: 0, frogs: 0, crabs: 3, tree: ['pinecone', 'pinecone', 'feather']},
  wanderfield: {bugs: 10, flocks: 3, who: ['goldfinch', 'sparrow'], sq: 1, frogs: 1, tree: ['acorn', 'acorn', 'feather']},
  moonglade: {bugs: 6, flocks: 0, who: [], sq: 1, frogs: 0, tree: ['acorn', 'feather']},
  home: {bugs: 4, flocks: 2, who: ['robin', 'bluetit'], sq: 0, frogs: 0, tree: ['acorn', 'feather']},
  longacre: {bugs: 9, flocks: 3, who: ['robin', 'bluetit', 'goldfinch'], sq: 1, frogs: 0, tree: ['acorn', 'feather']},
  town: {bugs: 6, flocks: 2, who: ['sparrow', 'robin'], sq: 1, frogs: 0, tree: ['acorn', 'feather']},
  island: {bugs: 12, flocks: 0, who: [], sq: 0, frogs: 1, crabs: 4, tree: ['coconut', 'coconut', 'coconut', 'feather']},
};
const WL = {img: null, j: null, bugs: [], birds: [], sqs: [], frogs: [], crabs: [], falls: [], flakes: [], gulls: [], water: null, bush: null, bushAt: 0, net: null, chase: null, card: null, deck: [], bdeck: [], bill: 0};
artSheet('life', ['wild/life.png', 'wild/life.json'], (i, j) => { WL.img = i; WL.j = j; });

function lifeS() {
  const L = save.life || (save.life = {});
  L.bugs = L.bugs || {}; L.paid = L.paid || {}; L.fed = L.fed || 0;
  if (L.day !== dayKey()) { L.day = dayKey(); L.shook = []; L.once = {}; }
  return L;
}
const bugSeen = id => (lifeS().bugs[id] || 0) > 0;
const bugKinds = () => BUG_IDS.filter(bugSeen).length;
const lfFx = (k, ...a) => { if (!sfxOn()) return; const f = k.startsWith('bird.') ? FX.bird[k.slice(5)] : FX[k]; if (f) f(...a); };
const lfOut = () => !!save && !!Z && !Z.indoor && !Z.cave && !!LIFE[G.zone] && !!WL.img;
// a rescue, a scene, a close-up: they've the stage to themselves
const lfQuiet = () => !!(G.intro || G.scene || G.fade || MG || (typeof CU !== 'undefined' && CU.live) || (typeof HC !== 'undefined' && HC.k));
const lfSnowy = () => typeof SNOW !== 'undefined' && SNOW.on && G.zone === 'home';
const lfHour = () => new Date(clockNow()).getHours();
const lfDraw = (a, m = 1) => Math.floor(Math.random() * (a.length || a) * m);
// a shuffled pack of what might happen, so it's never the same thing four times running
function lfDeal(pile, from) { if (!pile.length) { pile.push(...from); for (let i = pile.length - 1; i > 0; i--) { const j = lfDraw(i + 1); [pile[i], pile[j]] = [pile[j], pile[i]]; } } return pile.pop(); }

// ------------------------------------------------------------------ the pictures
function lifeSprite(name, x, y, flip, alpha = 1) {          // stood at (x, y): the middle of its bottom row
  const r = WL.j && WL.j[name];
  if (!r) return;
  const left = q(x - r[2] / 2), top = q(y - r[3] + 1);
  if (alpha < 1) ctx.globalAlpha = alpha;
  if (flip) { ctx.save(); ctx.translate(left + r[2], top); ctx.scale(-1, 1); ctx.drawImage(WL.img, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); ctx.restore(); }
  else ctx.drawImage(WL.img, r[0], r[1], r[2], r[3], left, top, r[2], r[3]);
  ctx.globalAlpha = 1;
}
// ------------------------------------------------------------------ somewhere to be
function lfSpot(o = {}) {
  const reach = reachable(), R0 = o.r;
  for (let k = 0; k < (o.tries || 60); k++) {
    const x = o.near ? o.near[0] + (Math.random() * 2 - 1) * R0 : (2 + Math.random() * (GW - 4)) * C, y = o.near ? o.near[1] + (Math.random() * 2 - 1) * R0 : (4 + Math.random() * (GH - 6)) * C;
    const gx = Math.floor(x / C), gy = Math.floor(y / C), i = gy * GW + gx;
    if (gx < 2 || gy < 3 || gx > GW - 3 || gy > GH - 3 || !reach[i]) continue;
    if (solid[i] || solid[i - 1] || solid[i + 1] || solid[i - GW]) continue;
    if (o.near) { const d = Math.hypot(x - o.near[0], y - o.near[1]); if (d > R0 || d < (o.min || 0)) continue; }
    if (o.hid && inView(x, y, 16)) continue;
    if (o.clear && Math.hypot(x - witch.x, y - witch.y) < o.clear) continue;
    if ((Z.exits || []).some(e => x > e.box[0] - 22 && x < e.box[2] + 22 && y > e.box[1] - 22 && y < e.box[3] + 22)) continue;
    if (Z.spots.some(s => Math.hypot(s.at[0] - x, s.at[1] - y) < 20)) continue;
    if (o.apart && o.apart.some(e => Math.hypot(e.x - x, e.y - y) < o.gap)) continue;
    return [x, y];
  }
  return null;
}
const lfReach = (x, y) => { const i = Math.floor(y / C) * GW + Math.floor(x / C); return !solid[i] && !!reachable()[i]; };
// a way to stand by something: the first of these she can get to
function lfStand(list) { for (const [x, y] of list) if (x > 4 && y > 8 && x < W - 4 && y < H - 2 && lfReach(x, y)) return [x, y]; return null; }
// the water's edge: [bank x, y, water x, y]
function lfShore() {
  if (WL.water) return WL.water;
  WL.water = [];
  if (!Z.water) return WL.water;
  const reach = reachable();
  for (let gy = 4; gy < GH - 2; gy += 2) for (let gx = 2; gx < GW - 2; gx += 2) {
    if (!reach[gy * GW + gx]) continue;
    const x = (gx + .5) * C, y = (gy + .5) * C;
    for (const [dx, dy] of [[16, 0], [-16, 0], [0, 14], [0, -16]]) {
      if (free(x + dx, y + dy) || !waterAt(x + dx, y + dy) || !waterAt(x + dx * 1.3, y + dy * 1.3)) continue;
      WL.water.push([x, y, x + dx, y + dy]); break;
    }
  }
  return WL.water;
}
const lfBank = (hid, apart = [], gap = 50) => { const L = lfShore(); for (let k = 0; k < 30 && L.length; k++) { const s = L[lfDraw(L)]; if ((!hid || !inView(s[0], s[1], 16)) && !apart.some(e => Math.hypot(e.x - s[0], e.y - s[1]) < gap)) return s; } return null; };

// ------------------------------------------------------------------ the trees
const isTree = p => p.fade && !p.gone && /^(tree|pine|spine|blossom|bloom|old|ci_palm|ci_big)/.test(p.sprite) && Z.sprites[p.sprite][2] > 16;
const lfMid = p => p.x + Z.sprites[p.sprite][2] / 2;
const treeKey = p => `${G.zone}:${p.sprite}:${Math.round(p.x)}`;
// beside the trunk, so it's still there to see: her own side of it first
const treeStand = p => { const cx = lfMid(p), n = witch.x < cx ? -1 : 1; return lfStand([[cx + n * 15, p.base + 4], [cx - n * 15, p.base + 4], [cx + n * 18, p.base + 1], [cx - n * 18, p.base + 1], [cx + n * 9, p.base + 9], [cx, p.base + 8]]); };
function lfTrees() {
  if (WL.treesOf !== props) { WL.treesOf = props; WL.trees = props.filter(p => isTree(p)); for (const p of WL.trees) p.stand = undefined; }
  return WL.trees;
}
const standBy = p => p.stand === undefined ? (p.stand = treeStand(p)) : p.stand;
const _windyLF = windy;
windy = function (p, name, t, alpha) {
  const k = p.shakeAt ? 1 - (G.t - p.shakeAt) / (p.shakeFor || .7) : 0;
  if (!(k > 0)) return _windyLF(p, name, t, alpha);
  const rc = Z.sprites[name], [sx, sy, w, h] = rc, bend = Math.max(p.wind[0], Math.round(h * .62)), src = sheetOf(rc);
  const a = (p.shakeBy || 2.6) * Math.min(1, k * 1.5) * Math.sin((G.t - p.shakeAt) * 34);
  if (alpha < 1) ctx.globalAlpha = alpha;
  for (let r = 0; r < bend; r += 2) { const n = Math.min(2, bend - r), u = 1 - (r + n / 2) / bend; ctx.drawImage(src, sx, sy + r, w, n, p.x + q(a * u), p.y + r, w, n); }
  if (h > bend) ctx.drawImage(src, sx, sy + bend, w, h - bend, p.x, p.y + bend, w, h - bend);
  ctx.globalAlpha = 1;
};
function shakeIt(p, by = 2.6, secs = .7) {
  if (!p.wind) { p.wind = [Math.max(4, Z.sprites[p.sprite][3] - 4), 0, 3]; p.lent = 1; }        // bushes don't sway by themselves
  p.shakeAt = G.t; p.shakeBy = by; p.shakeFor = secs;
}
const NEEDLES = ['#4c8a62', '#3c7458', '#7aa86c'], LEAVES = ['#56a05c', '#86c26e', '#a8d67c', '#e2b45a'], FLAKES = ['#ffffff', '#e6f0ff', '#d4e2f8'];
const lfSnowOn = p => /^spine/.test(p.sprite) || snowHere();
function dropLeaves(p, n, cols, low) {
  const [, , w, h] = Z.sprites[p.sprite], C_ = cols || (lfSnowOn(p) ? FLAKES : p.petals ? p.petals : /pine|spine/.test(p.sprite) ? NEEDLES : LEAVES);
  if (quietMotion.matches) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i++) leaves.push({x: p.x + w * (.18 + Math.random() * .64), y: p.y + h * ((low ? .3 : .15) + Math.random() * .4), y0: p.base - 3 + Math.random() * 12, t: Math.random() * .6, c: C_[lfDraw(C_)], v: 14 + Math.random() * 18, soft: C_ === FLAKES || C_ === p.petals});
}
// (leaves fall at the breeze's own pace; the ones she shakes down come quicker, and petals and snow have no dark side)
const _updateLeavesLF = updateLeaves;
updateLeaves = function (dt, t) { for (const l of leaves) if (l.v && l.y < l.y0) l.y += (l.v - 12) * dt; _updateLeavesLF(dt, t); };
const _drawLeavesLF = drawLeaves;
drawLeaves = function () {
  if (!leaves.some(l => l.v)) return _drawLeavesLF();
  const all = leaves;
  leaves = all.filter(l => !l.v); _drawLeavesLF(); leaves = all;
  for (const l of all) {                                   // bigger, turning over as they come down
    if (!l.v) continue;
    const down = l.y >= l.y0, turn = down ? l.x % 2 > 1 : Math.sin(l.t * 7 + l.x) > 0;
    ctx.globalAlpha = l.t > 4.5 ? Math.max(0, (6 - l.t) / 1.5) : 1;
    ctx.fillStyle = l.c;
    if (l.soft) ctx.fillRect(q(l.x), q(l.y), turn ? 2 : 1, 2);
    else { ctx.fillRect(q(l.x), q(l.y), turn ? 3 : 2, turn ? 2 : 3); ctx.fillStyle = 'rgba(28,70,52,.45)'; ctx.fillRect(q(l.x) + (turn ? 2 : 0), q(l.y) + (turn ? 1 : 2), 1, 1); }
    ctx.globalAlpha = 1;
  }
};

const SAY_LEAVES = ['Just leaves. Very nice leaves.', 'Nothing but leaves.', 'A leaf. And another leaf.', 'Nobody home.'];
const SAY_AGAIN = ['I’ve had everything out of this one today.', 'All shaken out. It’ll have more tomorrow.', 'I think it’s had enough of me.'];
const SAY_BIRDS = ['Oh! Sorry!', 'Sorry, sorry, sorry.', 'I didn’t know anybody was in!'];
const SAY_CROSS = ['It’s telling me off.', 'I think I shook somebody’s bedroom.', 'All right, all right! I’m sorry!'];
const SAY_SNOW = ['Brrr! Right down my neck!', 'That was all snow. All of it.', 'Cold! Cold, cold, cold!'];
const TREE_DECK = ['item', 'item', 'item', 'item', 'birds', 'birds', 'none', 'none', 'none', 'bug', 'bug', 'cross', 'coins'];
function shakeTree(p) { together(() => shakeOut(p)); }                    // whatever comes out of it is hers from the first shake, however long it takes to land
function shakeOut(p) {
  const L = lifeS(), cx = lfMid(p), key = treeKey(p), again = L.shook.includes(key), [, , , h] = Z.sprites[p.sprite], mine = (s, secs = 2.6) => bubble(s, witch.x, witch.y - 60, secs, '');
  faceToward(witch, cx - witch.x, p.base - 6 - witch.y);
  witch.patAt = G.t;
  shakeIt(p, 2.8, .8);
  dropLeaves(p, again ? 8 : 18);
  lfFx('rustle', {x: cx, y: p.base}); setTimeout(() => lfFx('rustle', {x: cx, y: p.base, k: .7}), 170);
  save.tut.shook = 1;
  if (again) { if (Math.random() < .5) mine(oneOf(SAY_AGAIN)); return; }
  L.shook.push(key); did('tree');                                         // (three trees means three of them, not one three times)
  if (lfSnowOn(p) && Math.random() < .55) { for (let i = 0; i < 16; i++) WL.flakes.push({x: witch.x - 8 + Math.random() * 16, y: witch.y - 70 - Math.random() * 14, v: 60 + Math.random() * 50, to: witch.y - 50 + Math.random() * 48, t: 0}); lfFx('shush', {}); mine(oneOf(SAY_SNOW)); return; }
  let what = !L.ever ? 'item' : L.shook.length > 16 ? ['none', 'none', 'birds', 'item'][lfDraw(4)] : lfDeal(WL.deck, TREE_DECK);
  L.ever = 1;
  if (what === 'cross' && !LIFE[G.zone].sq) what = 'birds';
  const side = witch.x < cx ? 1 : -1, at = [cx + side * 5, p.base + 5];
  if (what === 'item') {
    const list = LIFE[G.zone].tree, item = p.petals ? 'feather' : /pine|spine/.test(p.sprite) ? (Math.random() < .8 ? 'pinecone' : 'feather') : L.shook.length === 1 && !save.forage?.ever?.acorn && G.zone !== 'island' ? 'acorn' : list[lfDraw(list)];
    const bonk = item !== 'feather' && Math.random() < .3;                      // on the way down it finds her head
    lfFall(item, bonk ? witch.x : at[0], p.y + h * .45, bonk ? witch.y + 3 : at[1], bonk);
  } else if (what === 'birds') {
    const who = LIFE[G.zone].who.length ? LIFE[G.zone].who : ['sparrow'], k = who[lfDraw(who)];
    for (let i = 0; i < 3; i++) lfBird(k, cx - 6 + i * 6, p.base - 1, {z: h * .55 + i * 3, off: G.t + i * .12, dir: i === 1 ? -side : i ? 1 : -1});
    lfFx('flap', {x: cx, y: p.base}); lfFx('bird.chips', {x: cx, y: p.base});
    mine(oneOf(SAY_BIRDS));
    if (Math.random() < .35) lfFall('feather', at[0], p.y + h * .4, at[1]);
  } else if (what === 'bug') {
    const pool = BUG_IDS.filter(id => (BUGS[id].tree && /^(tree|ci_big)/.test(p.sprite)) || (bugAbout(id) && BUGS[id].z[G.zone] && BUGS[id].how !== 'dart' && BUGS[id].how !== 'trunk'));
    const id = pickBy(pool, id => (BUGS[id].tree || 1.4) * (bugSeen(id) ? 1 : 2.4)) || 'ladybird', b = lfBug(id, at[0] + side * 4, at[1] + 2);
    Object.assign(b, {z: h * .5, fall: true, ring: G.t + 5, shy: 0, stay: G.t + 40});
    mine('Oh! Somebody’s fallen out!');
  } else if (what === 'cross') {
    const s = lfSquirrel(cx, p.base + 1); Object.assign(s, {st: 'down', t: 0, tree: p, up: 26, cross: true});
    setTimeoutGame(() => { for (let i = 0; i < 3; i++) setTimeout(() => lfFx('squeak', {x: cx, y: p.base}), i * 130); }, .8);
    setTimeoutGame(() => { if (!modal()) mine(oneOf(SAY_CROSS), 3); }, 1.1);
    lfFall('acorn', at[0], p.y + h * .5, at[1], false, 1.1);
  } else if (what === 'coins') {
    const n = 5 + lfDraw(12);
    coins(n, at[0], at[1] - 4, .35);
    mine(`${n} coins! Who keeps their money up a tree?`, 3.2);
  } else if (Math.random() < .6) setTimeoutGame(() => { if (!modal()) mine(oneOf(SAY_LEAVES)); }, .5);
}
const pickBy = (list, wt) => { let r = Math.random() * list.reduce((a, e) => a + wt(e), 0); for (const e of list) if ((r -= wt(e)) < 0) return e; return list[list.length - 1]; };

// something falling: it bounces, lies there long enough to see what it is, and goes in her bag
// by itself. (It's in the bag from the start; only the look of it falls. after: when it lets go)
function lfFall(item, x, y0, y1, bonk, after = 0) {
  WL.falls.push({item, x, y: y0, y1, v: 0, t: 0, down: 0, bonk, zone: G.zone, ph: Math.random() * 6, from: G.t + after, first: lfKeep(item, 1)});
  did('find', G.zone, 1, after + 1.6);
}
// into the bag, and into what she's seen: true if it's her first
function lfKeep(item, n) {
  const first = !!ITEMS[item].wild && !forageSave().ever[item];
  if (ITEMS[item].wild) forageSave().ever[item] = 1;
  gain(item, n);
  return first;
}
function lfLand(item, n, x, y) { for (let k = 0; k < Math.min(3, n); k++) flyToBag(ITEMS[item].icon, x + k * 3, y - k * 2, k * .12); FG.pops.push({x, y, t: G.t}); }
function fallTick(dt) {
  for (const f of WL.falls) {
    if (G.t < f.from) continue;
    f.t += dt;
    const soft = f.item === 'feather';
    if (!f.down) {
      const head = f.bonk && !f.hit ? witch.y - 47 : f.y1;
      if (soft) { f.y += 26 * dt; f.x += Math.cos(f.t * 3.4 + f.ph) * 20 * dt; } else { f.v += 420 * dt; f.y += f.v * dt; }
      if (f.y < head) continue;
      f.y = head;
      if (f.bonk && !f.hit) { f.hit = true; f.v = -70; f.vx = witch.flip ? -22 : 22; bubble(oneOf(['Ow! ...Thank you.', 'Ow!', 'Right on the head.']), witch.x, witch.y - 60, 2.2, ''); witch.patAt = G.t; lfFx('bounce', {x: f.x, y: f.y, k: .7}); continue; }
      if (!soft && f.v > 60) { f.v *= -.34; if (!f.n) lfFx('pop', {x: f.x, y: f.y, k: .5}); f.n = 1; continue; }
      f.down = G.t;
    } else if (G.t - f.down > .55 && !modal() && !LOOT && !(f.first && STICK.p)) {      // (her first one has a card to it: that waits till she's let go of the joystick)
      f.got = true;
      if (f.first) openLoot({item: f.item, n: 1, had: true, first: true, at: [f.x, f.y - 3], text: FIND_LINE[f.item] && f.item !== 'acorn' ? FIND_LINE[f.item] : 'Straight out of the tree! Hang on to a few. Somebody round here loves them.'});
      else { lfLand(f.item, 1, f.x, f.y - 3); lfFx('sparkle', {k: .7}); }
    }
    if (f.vx && !f.down) f.x += f.vx * dt;
  }
  WL.falls = WL.falls.filter(f => !f.got && f.zone === G.zone);
  for (const f of WL.flakes) { f.t += dt; if (f.y < f.to) f.y += f.v * dt; else f.rest = (f.rest || 0) + dt; }
  WL.flakes = WL.flakes.filter(f => !(f.rest > .5));
}

// ------------------------------------------------------------------ the bush that rustles
const BUSHY = /^(bush|bigfern|fern|reeds|tallf|bgrass|ci_hib|ci_leaf)\d*$/;
const bushMid = p => p.x + Z.sprites[p.sprite][2] / 2;
const bushStand = p => { const cx = bushMid(p), w = Z.sprites[p.sprite][2] / 2, n = witch.x < cx ? -1 : 1; return lfStand([[cx + n * (w + 8), p.base + 1], [cx - n * (w + 8), p.base + 1], [cx + n * (w + 4), p.base + 6], [cx, p.base + 7], [cx, p.base + 12], [cx, p.base - 12]]); };
function bushPick() {
  const list = props.filter(p => {
    if (p.gone || !BUSHY.test(p.sprite)) return false;
    const cx = bushMid(p), d = Math.hypot(cx - witch.x, p.base - witch.y);
    if (d < 38 || d > 190 || cx < cam.x + 12 || cx > cam.x + VW - 12 || p.base < cam.y + 84 || p.base > cam.y + VH - 74) return false;
    const y0 = p.base - 7;                                 // in plain sight: nothing standing in front of its eyes
    if (props.some(o => o !== p && !o.gone && o.base > p.base && cx > o.x - 3 && cx < o.x + Z.sprites[o.sprite][2] + 3 && y0 > o.y - 3 && y0 < o.base)) return false;
    return p !== WL.lastBush && !Z.spots.some(s => Math.hypot(s.at[0] - cx, s.at[1] - p.base) < 22) && !!bushStand(p);
  });
  return list.length ? pickBy(list, p => /^bush/.test(p.sprite) ? 4 : /^bigfern|^reeds/.test(p.sprite) ? 3 : 1) : null;
}
function bushTick() {
  const b = WL.bush;
  if (b) {
    if (G.t > b.till || b.p.gone) { WL.bush = null; WL.bushAt = G.t + (howFar() < 3 ? 26 : 12) + Math.random() * 12; return; }
    if (G.t > b.next) { b.next = G.t + 1.5 + Math.random() * .7; shakeIt(b.p, 1.8, .55); dropLeaves(b.p, 3, null, true); lfFx('rustle', {x: bushMid(b.p), y: b.p.base, k: .5}); }
    return;
  }
  if (G.t < WL.bushAt || howFar() < 2 || modal() || CAST) return;
  WL.bushAt = G.t + 2.5;
  const p = bushPick();
  if (p) WL.bush = {p, till: G.t + 26, next: G.t, on: G.t};
}
const BUSH_DECK = ['feather', 'mouse', 'mouse', 'squirrel', 'frog', 'bug', 'bug', 'bug', 'coins', 'pick', 'pick', 'pup'];
function openBush(p) { together(() => bushOut(p)); }
function bushOut(p) {
  const cx = bushMid(p), side = witch.x < cx ? 1 : -1, me = (s, secs = 2.8) => bubble(s, witch.x, witch.y - 60, secs, '');
  faceToward(witch, cx - witch.x, p.base - 4 - witch.y);
  shakeIt(p, 2.6, .7); dropLeaves(p, 8, null, true); witch.patAt = G.t;
  lfFx('rustle', {x: cx, y: p.base});
  WL.bush = null; WL.lastBush = p; WL.bushAt = G.t + 14 + Math.random() * 12;
  save.tut.rustled = 1; did('rustle');
  const day = lfHour() >= 6 && lfHour() < 19;
  let what = lfDeal(WL.bdeck, BUSH_DECK);
  if (what === 'pup' && !(pup.key === 'grey' && pup.mode === 'follow' && !ballOn())) what = 'mouse';
  if (what === 'bug' && !BUG_IDS.some(id => bugAbout(id) && BUGS[id].z[G.zone])) what = 'pick';
  if (LIFE[G.zone].crabs && (what === 'squirrel' || what === 'frog' || what === 'mouse')) what = 'crab';
  // what it is, and what she gets for it, is settled now; it comes out in a moment
  const later = f => setTimeoutGame(f, .4), put = (item, n, secs) => { lfKeep(item, n); setTimeoutGame(() => lfLand(item, n, cx, p.base), secs); };
  if (what === 'feather') {
    const who = LIFE[G.zone].who.length && day ? LIFE[G.zone].who : ['sparrow'];
    lfFall('feather', cx, p.base - 26, p.base + 8, false, .4);
    later(() => { lfBird(who[lfDraw(who)], cx, p.base + 1, {z: 6, off: G.t, dir: side}); lfFx('flap', {x: cx, y: p.base}); me(oneOf(['Oh! A bird!', 'It was only a bird.'])); });
  } else if (what === 'mouse') {
    put('berries', 2, 1.1);
    later(() => { WL.sqs.push({mouse: true, x: cx, y: p.base + 5, st: 'flee', dir: side, t: 0}); lfFx('squeak', {x: cx, y: p.base}); me(oneOf(['A mouse! It’s left its berries behind.', 'Somebody small was having a picnic in there.'])); });
  } else if (what === 'squirrel') {
    put('acorn', 2, 1.1);
    later(() => { lfRun(lfSquirrel(cx + side * 6, p.base + 5)); me(oneOf(['It’s buried its acorns in here.', 'So that’s where they keep them.'])); });
  } else if (what === 'frog') {
    put('mint', 1, 1.2);
    later(() => { WL.frogs.push({x: cx, y: p.base + 5, st: 'land', t: 0, hops: 5, dir: side, flip: side < 0, at: G.t + .1}); lfFx('frog', {x: cx, y: p.base}); me(oneOf(['Ribbit to you, too.', 'A frog! It looks very busy.'])); });
  } else if (what === 'crab') {
    put('seashell', 1, 1.1);
    later(() => { const c = lfCrab(cx, p.base + 6); c.st = 'run'; c.dir = side; c.t = 0; me('A crab! It was guarding this.'); });
  } else if (what === 'bug') {
    later(() => {
      const id = pickBy(BUG_IDS.filter(id => bugAbout(id) && BUGS[id].z[G.zone]), id => Math.min(3, BUGS[id].z[G.zone]) * (bugSeen(id) ? 1 : 4)), b = lfBug(id, cx + side * 9, p.base + 7);
      Object.assign(b, {ring: G.t + 5, shy: 0, stay: G.t + 40}); lfFx('chime', {note: 88}); me(oneOf(['Ooh. Who’s this?', 'There’s somebody in here!']));
    });
  } else if (what === 'coins') {
    const n = 10 + lfDraw(20);
    coins(n, cx, p.base, .4);
    later(() => me(oneOf([`${n} coins, and a button.`, `Somebody’s dropped ${n} coins.`])));
  } else if (what === 'pup') {
    const n = 6 + lfDraw(6);
    coins(n, undefined, undefined, 1.1);
    later(() => {
      const at = lfStand([[cx + side * 10, p.base + 7], [cx, p.base + 8], [witch.x + side * 12, witch.y + 2]]);
      if (at) { [pup.x, pup.y] = at; pup.path = []; patBounce(pup); pup.happy = 2; }
      lfFx('yip', {x: cx, y: p.base}); hearts.push({x: pup.x, y: pup.y - 24, t: G.t}); me('Yuuki! How long have you been in there?', 3.2);
      flyToBag('coin', pup.x, pup.y - 6, .7);
    });
  } else {
    const pool = GROUND[G.zone] ? GROUND[G.zone].pool : GROUND.whisperwood.pool, [item, , n] = pickBy(pool, e => e[1]), first = lfKeep(item, n);
    if (first) did('find', G.zone, 1, 1);
    later(() => {
      if (first) { openLoot({item, n, had: true, first: true, at: [cx, p.base], text: 'Something rustled, and here’s what was hiding behind it.'}); return; }
      lfLand(item, n, cx, p.base); lfFx('sparkle', {k: .7});
      me(`${n > 1 ? `${NUM[n] || n} ${lc(ITEMS[item].plural)}` : oneOf([`Look! ${/^[aeiou]/i.test(ITEMS[item].name) ? 'An' : 'A'} ${lc(ITEMS[item].name)}`])}, tucked right at the back.`);
    });
  }
}
function drawBushEyes(t) {                                     // two eyes, looking out at her
  const b = WL.bush;
  if (!b || G.t - b.on < .5 || (t % 3.1) < .16) return;
  const [, , w, h] = Z.sprites[b.p.sprite], cx = Math.round(bushMid(b.p)), y = Math.round(b.p.base - Math.min(9, h * .42)), look = witch.x < cx - 12 ? -1 : witch.x > cx + 12 ? 1 : 0;
  const peek = (G.t - b.next + 1.5) < .3 ? 0 : 1;
  if (!peek) return;
  const px = (x0, y0, w0, h0, c) => { ctx.fillStyle = c; ctx.fillRect(x0, y0, w0, h0); };
  px(cx - 5, y - 2, 11, 5, '#1f4637'); px(cx - 6, y - 1, 13, 3, '#1f4637'); px(cx - 3, y - 3, 7, 7, '#1f4637');              // the dark in there
  for (const e of [-4, 2]) {
    px(cx + e, y - 1, 3, 3, '#fff6d8'); px(cx + e + (e < 0 ? 0 : 2), y - 1, 1, 1, '#c8c8a4');
    px(cx + e + 1 + look, y - 1, 1, 2, '#2c1e2a');
  }
}

// ------------------------------------------------------------------ birds
function lfBird(kind, x, y, o = {}) { const b = {kind, x, y, z: 0, flip: Math.random() < .5, st: 'peck', at: G.t + Math.random(), t: 0, ...o}; if (o.off) { b.st = 'off'; b.wild = true; } WL.birds.push(b); return b; }
function lfFlock(hid) {
  const D = LIFE[G.zone], at = D.who.length && lfSpot({hid, clear: 90, apart: WL.birds, gap: 90});
  if (!at) return;
  const k = lfSnowy() ? 'robin' : D.who[lfDraw(D.who)], n = lfSnowy() ? 1 + lfDraw(2) : 2 + lfDraw(2), f = {id: ++WL.bill};
  for (let i = 0; i < n; i++) { const p = i ? lfSpot({near: at, r: 20, min: 7, tries: 20, apart: WL.birds.filter(b => b.f === f), gap: 9}) : at; if (p) lfBird(k, p[0], p[1], {f}); }
}
function birdOff(b, i = 0) { if (b.st === 'off') return; b.st = 'off'; b.off = G.t + i * .11; b.dir = b.x < witch.x ? -1 : 1; b.flip = b.dir < 0; if (Math.random() < .07) lfFall('feather', b.x, b.y - 14, b.y + 1); }
function birdTick(dt) {
  for (const b of WL.birds) {
    b.t += dt;
    if (b.st === 'off') {
      if (G.t < b.off) continue;
      const u = Math.min(1, (G.t - b.off) / .5);
      b.flip = b.dir < 0; b.x += b.dir * (26 + 46 * u) * dt; b.z += (34 + 60 * u) * dt;
      if (b.z > 130 && !inView(b.x, b.y - b.z, 20) || b.z > 520) b.gone = true;
      continue;
    }
    const d = Math.hypot(witch.x - b.x, (witch.y - b.y) * 1.2), calm = b.calm > G.t, pd = Math.min(Math.hypot(pup.x - b.x, pup.y - b.y), tag.on ? Math.hypot(tag.x - b.x, tag.y - b.y) : 1e9);
    if (d < (calm ? 13 : witch.run ? 62 : 40) || (!calm && pd < 22)) {
      const mates_ = b.f ? WL.birds.filter(o => o.f === b.f && o.st !== 'off') : [b];
      mates_.sort((p, q_) => Math.hypot(p.x - witch.x, p.y - witch.y) - Math.hypot(q_.x - witch.x, q_.y - witch.y)).forEach(birdOff);
      if (inView(b.x, b.y, 4)) { lfFx('flap', {x: b.x, y: b.y, k: .8}); lfFx('bird.chips', {x: b.x, y: b.y, k: .8}); }
      continue;
    }
    if (b.sing > G.t) continue;
    if (b.hop) { b.hop.k += dt / .22; const k = Math.min(1, b.hop.k); b.x = b.hop.x0 + (b.hop.x1 - b.hop.x0) * k; b.y = b.hop.y0 + (b.hop.y1 - b.hop.y0) * k; b.z = Math.sin(k * Math.PI) * 4; if (k >= 1) { b.hop = null; b.z = 0; } continue; }
    if (G.t < b.at) continue;
    const r = Math.random();
    b.st = r < .55 ? 'peck' : 'stand'; b.at = G.t + (b.st === 'peck' ? .35 + Math.random() * .5 : .6 + Math.random() * 1.6);
    if (r > .72) { const a = Math.random() * 6.28, x1 = b.x + Math.cos(a) * 8, y1 = b.y + Math.sin(a) * 5; if (lfReach(x1, y1)) { b.hop = {x0: b.x, y0: b.y, x1, y1, k: 0}; b.flip = x1 < b.x; } }
  }
  WL.birds = WL.birds.filter(b => !b.gone);
}
// a whistle, and it whistles back
function whistleTo(b) {
  witch.path = []; witch.arrive = null;
  faceToward(witch, b.x - witch.x, b.y - witch.y);
  const mates_ = b.f ? WL.birds.filter(o => o.f === b.f && o.st !== 'off') : [b];
  for (const o of mates_) { o.calm = G.t + 14; o.flip = witch.x < o.x; o.st = 'stand'; o.at = G.t + 2.4; }
  const song = {robin: 'warbler', bluetit: 'teacher', sparrow: 'chips', goldfinch: 'warbler', bullfinch: 'blackbird'}[b.kind] || 'chips';
  bubble(oneOf(['*whistles*', '*tries to whistle*', '*whistles its tune back*']), witch.x, witch.y - 60, 1.4, '');
  lfFx('bird.' + song, {k: .55});
  setTimeoutGame(() => { if (b.st === 'off') return; b.st = 'sing'; b.sing = G.t + 1.7; b.at = G.t + 1.8; WL.notes = {x: b.x, y: b.y - 16, t: G.t}; lfFx('bird.' + song, {x: b.x, y: b.y, k: 1.3}); }, 1.1);
  setTimeoutGame(() => { if (b.st === 'off') return; b.st = 'stand'; hearts.push({x: b.x, y: b.y - 16, t: G.t}); did('bird'); }, 2.9);
}
function drawBirdie(b, t) {
  const fly = b.st === 'off' && G.t >= b.off, y = b.y - b.z;
  ctx.fillStyle = `rgba(62,38,52,${Math.max(0, .2 - b.z / 500)})`; ctx.fillRect(Math.round(b.x) - 4, Math.round(b.y) + 1, 8, 1);
  if (b.kind === 'gull') return lifeSprite(`gull_fly${Math.floor(t * 5) % 2}`, b.x, y, b.flip);
  lifeSprite(`${b.kind}_${fly ? 'fly' + Math.floor((t + b.t) * 11) % 2 : b.st === 'sing' ? (Math.floor(t * 5) % 3 ? 'sing' : 'stand') : b.st === 'off' ? 'stand' : b.st}`, b.x, y, b.flip);
}

// ------------------------------------------------------------------ squirrels (and the mouse)
function lfSquirrel(x, y) { const s = {x, y, flip: Math.random() < .5, st: 'sit', at: G.t + 2 + Math.random() * 3, t: 0, up: 0}; WL.sqs.push(s); return s; }
function nearTree(x, y, r = 170) { let b = null, bd = r; for (const p of lfTrees()) { const d = Math.hypot(lfMid(p) - x, p.base - y); if (d > 14 && d < bd && standBy(p)) { bd = d; b = p; } } return b; }
function lfRun(s) {                                        // off up the nearest tree
  const p = nearTree(s.x, s.y);
  s.t = 0; s.cross = false;
  if (!p) { s.st = 'flee'; s.dir = s.x < witch.x ? -1 : 1; return; }
  s.st = 'dash'; s.tree = p; s.to = [lfMid(p), p.base + 1];
}
const canDraw = s => s.st !== 'up';
function sqTick(dt) {
  for (const s of WL.sqs) {
    s.t += dt;
    if (s.mouse || s.st === 'flee') { s.x += s.dir * (s.mouse ? 78 : 90) * dt; s.flip = s.dir < 0; if (!inView(s.x, s.y, 20) || s.t > 4) s.gone = true; continue; }
    if (s.st === 'dash' || s.st === 'go') {
      const [tx, ty] = s.to, d = Math.hypot(tx - s.x, ty - s.y), v = (s.st === 'dash' ? 104 : 50) * dt;
      if (Math.abs(tx - s.x) > 1) s.flip = tx < s.x;
      if (d <= v) { s.x = tx; s.y = ty; s.t = 0; if (s.st === 'dash') { s.st = 'climb'; s.up = 0; } else { s.st = Math.random() < .5 ? 'dig' : 'sit'; s.at = G.t + (s.st === 'dig' ? 1.6 : 3 + Math.random() * 4); } }
      else { s.x += (tx - s.x) / d * v; s.y += (ty - s.y) / d * v; }
      continue;
    }
    if (s.st === 'climb') { s.up += 46 * dt; if (s.up > 34) { s.st = 'up'; s.at = G.t + 14 + Math.random() * 14; if (inView(s.x, s.y, 10)) { shakeIt(s.tree, 1, .5); dropLeaves(s.tree, 3); } if (s.guest) s.gone = true; } continue; }
    if (s.st === 'up') { if (G.t > s.at && Math.hypot(witch.x - s.x, witch.y - s.y) > 60) { s.st = 'down'; s.up = 34; } continue; }
    if (s.st === 'down') { s.up -= 40 * dt; if (s.up <= 0) { s.up = 0; s.st = s.cross ? 'cross' : 'sit'; s.flip = s.cross ? witch.x < s.x : Math.random() < .5; if (s.cross) { s.x += witch.x < s.x ? 7 : -7; s.y += 4; } s.at = G.t + (s.cross ? 3 : 3); s.t = 0; } continue; }
    if (s.st === 'cross') { if (G.t > s.at) lfRun(s); continue; }
    const d = Math.hypot(witch.x - s.x, witch.y - s.y), easy = s.easy > G.t;
    if (s.st === 'ask' || s.st === 'nibble') { if (!easy || d > 80) { s.st = 'sit'; s.at = G.t + 1; } continue; }
    if (!easy && (d < (witch.run ? 66 : 30) || Math.hypot(pup.x - s.x, pup.y - s.y) < 24)) { if (inView(s.x, s.y, 0)) lfFx('squeak', {x: s.x, y: s.y, k: .7}); lfRun(s); continue; }
    if (easy && s.st === 'dig') s.st = 'sit';
    if (G.t > s.at && !easy) {
      const to = lfSpot({near: [s.x, s.y], r: 60, min: 20, tries: 14});
      if (to) { s.st = 'go'; s.to = to; } s.at = G.t + 3;
    }
  }
  WL.sqs = WL.sqs.filter(s => !s.gone);
}
function drawSq(s, t) {
  if (s.mouse) { footShadow(q(s.x), q(s.y) + 1, 6, 1.4, 0, .2); return lifeSprite(`mouse${1 + Math.floor(t * 14) % 2}`, s.x, s.y - Math.abs(Math.sin(t * 20)), s.flip); }
  if (s.st === 'climb' || s.st === 'down') { const r = WL.j.sq_climb0; ctx.save(); ctx.beginPath(); ctx.rect(s.x - 12, s.tree.base - 26, 24, 40); ctx.clip(); lifeSprite(`sq_climb${Math.floor(t * 12) % 2}`, s.x, s.y - s.up + (s.up < 6 ? r[3] * .12 : 0)); ctx.restore(); return; }
  footShadow(q(s.x), q(s.y) + 1, 7, 1.7, 0, .22);
  const run = s.st === 'dash' || s.st === 'go' || s.st === 'flee';
  if (run) { const f = Math.floor(s.t * (s.st === 'go' ? 7 : 12)) % 3; return lifeSprite(`sq_run${f}`, s.x, s.y - (f === 1 ? 3 : 0), s.flip); }
  if (s.st === 'dig') return lifeSprite(`sq_dig${Math.floor(t * 9) % 2}`, s.x, s.y, s.flip);
  const near_ = Math.hypot(witch.x - s.x, witch.y - s.y) < 62;
  const name = s.st === 'ask' ? 'sq_sit3' : s.st === 'cross' ? (Math.floor(t * 8) % 2 ? 'sq_sit2' : 'sq_sit3') : s.st === 'nibble' || !near_ ? `sq_sit${Math.floor(t * 5) % 2}` : 'sq_sit2';
  lifeSprite(name, s.x, s.y - (s.st === 'cross' && Math.floor(t * 8) % 2 ? 1 : 0), s.flip);
}
const SQ_SWAP = [['feather', 1, 2], ['porcini', 1, 3], ['bluebell', 2, 3], ['mint', 2, 3], ['clover', 1, 1.2], ['berries', 2, 3], ['shiny', 1, .4]];
function meetSquirrel(s) {
  if (s.st === 'up' || s.st === 'climb' || s.st === 'dash') return false;
  const side = witch.x < s.x ? -1 : 1, at = lfStand([[s.x + side * 19, s.y + 1], [s.x - side * 19, s.y + 1], [s.x, s.y + 15]]);
  if (!at) return false;
  s.easy = G.t + 12; s.st = 'sit'; s.at = G.t + 12;
  return walkTo(at[0], at[1], () => {
    faceToward(witch, s.x - witch.x, 0);
    s.flip = witch.x < s.x; s.easy = G.t + 7;
    if (!has('acorn')) {
      s.st = 'ask'; lfFx('squeak', {x: s.x, y: s.y});
      bubble(oneOf(['It’s looking in my pockets. I think it wants an acorn.', 'No acorns, sorry! Maybe if I shake a tree…']), witch.x, witch.y - 60, 3.4, '');
      save.tut.sqask = 1; return;
    }
    s.st = 'ask'; G.busy = true;
    const L = lifeS(), [item, n] = pickBy(SQ_SWAP.filter(e => ITEMS[e[0]]), e => e[2]);
    together(() => { take('acorn', 1); lfKeep(item, n); L.fed++; did('squirrel', G.zone, 1, 2.2); });     // the swap's made as she holds it out
    setTimeoutGame(() => {
      lfFx('munch', {x: s.x, y: s.y});
      s.st = 'nibble'; heartsAt(s.x, s.y - 22, 3);
    }, .7);
    setTimeoutGame(() => {
      G.busy = false;
      lfFx('squeak', {x: s.x, y: s.y});
      lfLand(item, n, s.x, s.y - 4);
      const what = n > 1 ? `${lc(NUM[n] || n)} ${lc(ITEMS[item].plural)}` : `${/^[aeiou]/i.test(ITEMS[item].name) ? 'an' : 'a'} ${lc(ITEMS[item].name)}`;
      if (L.fed === 3) toast('A new neighbour', 'One of the squirrels has followed your acorns home. Look for it at the ranch.', 'squirrel');
      else bubble(oneOf([`It dug this up for me: ${what}!`, `A swap! ${what[0].toUpperCase() + what.slice(1)}.`, `It thought about it, and gave me ${what}.`]), witch.x, witch.y - 60, 3.2, '');
      setTimeoutGame(() => { s.easy = 0; if (s.st === 'nibble') lfRun(s); }, 2.6);
    }, 1.9);
  }) || false;
}

// ------------------------------------------------------------------ frogs, crabs, gulls
function frogTick(dt) {
  for (const f of WL.frogs) {
    f.t += dt;
    if (f.jump) {
      const j = f.jump; j.k += dt / j.secs; const k = Math.min(1, j.k);
      f.x = j.x0 + (j.x1 - j.x0) * k; f.y = j.y0 + (j.y1 - j.y0) * k; f.z = Math.sin(k * Math.PI) * j.h;
      if (k < 1) continue;
      f.jump = null; f.z = 0;
      if (j.wet) { rings.push({x: f.x, y: f.y, t: G.t}); rings.push({x: f.x, y: f.y, t: G.t + .25}); if (inView(f.x, f.y, 0)) lfFx('plop', {x: f.x, y: f.y}); f.gone = true; }
      continue;
    }
    if (f.st === 'land') {                                 // out for a walk in the rain, or out of a bush
      if (G.t < f.at) continue;
      if (f.hops-- <= 0 || !inView(f.x, f.y, 24)) { f.gone = !inView(f.x, f.y, 10) || f.hops < -8; if (!f.gone) f.at = G.t + .5; }
      const a = (f.dir > 0 ? 0 : Math.PI) + (Math.random() - .5) * 1.3; f.flip = Math.cos(a) < 0;
      f.jump = {x0: f.x, y0: f.y, x1: f.x + Math.cos(a) * 17, y1: f.y + Math.sin(a) * 9, k: 0, secs: .36, h: 9}; f.at = G.t + .7 + Math.random() * .8;
      continue;
    }
    if (f.st === 'sit' && (Math.hypot(witch.x - f.x, witch.y - f.y) < 26 || Math.hypot(pup.x - f.x, pup.y - f.y) < 18)) frogIn(f);
    else if (G.t > f.at) { f.at = G.t + 4 + Math.random() * 6; f.croak = G.t + .8; if (inView(f.x, f.y, 10)) lfFx('frog', {x: f.x, y: f.y, k: .7}); }
  }
  WL.frogs = WL.frogs.filter(f => !f.gone);
}
function frogIn(f) { if (f.jump || !f.to) return; f.flip = f.to[0] < f.x; f.jump = {x0: f.x, y0: f.y, x1: f.to[0], y1: f.to[1], k: 0, secs: .42, h: 13, wet: true}; }
function drawFrog(f, t) { if (!f.z) footShadow(q(f.x), q(f.y) + 1, 6, 1.4, 0, .2); lifeSprite(f.jump ? 'frog2' : f.croak > G.t && Math.floor(t * 6) % 2 ? 'frog1' : 'frog0', f.x, f.y - (f.z || 0), f.flip); }

function lfCrab(x, y) { const c = {x, y, st: 'idle', at: G.t + 1 + Math.random() * 3, t: 0, dir: Math.random() < .5 ? 1 : -1, home: [x, y]}; WL.crabs.push(c); return c; }
function crabTick(dt) {
  for (const c of WL.crabs) {
    c.t += dt;
    if (c.st === 'run' || c.st === 'walk') {
      const nx = c.x + c.dir * (c.st === 'run' ? 74 : 26) * dt;
      if (lfReach(nx + c.dir * 6, c.y)) c.x = nx; else c.dir *= -1;
      if (c.t > (c.st === 'run' ? .75 : c.for || .8)) { const ran = c.st === 'run'; c.st = ran ? 'wave' : 'idle'; c.t = 0; c.at = G.t + 1.5 + Math.random() * 3; }
      continue;
    }
    if (c.st === 'wave') { if (c.t > 2) c.st = 'idle'; continue; }
    if (c.easy > G.t) continue;
    if (Math.hypot(witch.x - c.x, witch.y - c.y) < 26 || Math.hypot(pup.x - c.x, pup.y - c.y) < 18) { c.st = 'run'; c.t = 0; c.dir = c.x < witch.x ? -1 : 1; if (!lfReach(c.x + c.dir * 20, c.y)) c.dir *= -1; if (inView(c.x, c.y, 0)) lfFx('tick'); continue; }
    if (G.t > c.at) { c.st = 'walk'; c.t = 0; c.for = .4 + Math.random() * .9; c.dir = Math.abs(c.x - c.home[0]) > 40 ? Math.sign(c.home[0] - c.x) : Math.random() < .5 ? 1 : -1; c.at = G.t + 2 + Math.random() * 4; }
  }
}
function waveCrab(c) {
  witch.path = []; faceToward(witch, c.x - witch.x, c.y - witch.y);
  c.st = 'wave'; c.t = 0; c.easy = G.t + 5; hearts.push({x: c.x, y: c.y - 18, t: G.t + .4});
  const L = lifeS(), gift = !L.once.crab;
  bubble(oneOf(['It’s waving! Hello!', 'Hello! ...It waved back!', 'I’ve never met such a polite crab.']), witch.x, witch.y - 60, 2.6, '');
  together(() => { did('crab'); if (gift) { L.once.crab = 1; lfKeep('seashell', 1); } });
  if (gift) setTimeoutGame(() => { lfLand('seashell', 1, c.x, c.y); lfFx('sparkle'); }, 1);
}
function drawCrab(c, t) { footShadow(q(c.x), q(c.y) + 1, 9, 1.8, 0, .2); const go = c.st === 'run' || c.st === 'walk'; lifeSprite(c.st === 'wave' ? (Math.floor(t * 5) % 2 ? 'crab2' : 'crab0') : go ? `crab${Math.floor(t * (c.st === 'run' ? 16 : 8)) % 2}` : 'crab0', c.x, c.y); }
function gullTick() {                                      // the gulls on the sand mind their own business, up to a point
  if (!LIFE[G.zone] || !LIFE[G.zone].crabs) return;
  for (const p of props) {
    if (!/^(ci_)?gull/.test(p.sprite)) continue;
    const cx = p.x + Z.sprites[p.sprite][2] / 2;
    if (p.gone) { if (p.back && G.t > p.back && !inView(cx, p.base, 20)) { p.gone = false; p.back = 0; } continue; }
    if (Math.hypot(witch.x - cx, witch.y - p.base) > (witch.run ? 60 : 32) && Math.hypot(pup.x - cx, pup.y - p.base) > 20) continue;
    p.gone = true; p.back = G.t + 20;
    lfBird('gull', cx, p.base, {z: 2, off: G.t, dir: cx < witch.x ? -1 : 1}); lfFx('bird.gull', {x: cx, y: p.base}); lfFx('flap', {x: cx, y: p.base});
  }
}

// ------------------------------------------------------------------ the bugs, out and about
function bugAbout(id) {
  const B = BUGS[id], h = lfHour(), on = h >= B.h[0] && h < B.h[1] || h + 24 >= B.h[0] && h + 24 < B.h[1], wet = wetOut();
  return on && (B.wet === 'only' ? raining() : B.wet === 'ok' || !wet);
}
function lfBug(id, x, y) {
  const B = BUGS[id], b = {id, B, x, y, hx: x, hy: y, z: B.how === 'flutter' || B.how === 'glow' ? 10 : B.how === 'dart' ? 9 : 0, st: 'go', at: 0, tx: x, ty: y, t: Math.random() * 9, shy: B.shy, flip: Math.random() < .5, v: 0};
  WL.bugs.push(b);
  return b;
}
function bugIn(hid) {
  const guests = G.zone === 'home' ? BUG_IDS.filter(id => bugSeen(id) && ['flutter', 'crawl'].includes(BUGS[id].how) && !['hermit', 'apollo', 'frostmoth', 'scarab', 'morpho', 'glasswing', 'weevil'].includes(id)) : [];
  const wt = id => (BUGS[id].z[G.zone] || (guests.includes(id) ? 1 : 0)) * (bugSeen(id) ? 1 : 2) / (1 + WL.bugs.filter(b => b.id === id).length) ** (id === 'firefly' ? .25 : 2);
  const pool = BUG_IDS.filter(id => bugAbout(id) && wt(id) > 0);
  if (!pool.length || lfSnowy()) return;
  const id = pickBy(pool, wt), how = BUGS[id].how;
  if (how === 'dart') { const s = lfBank(hid, WL.bugs, 60); if (!s) return; const b = lfBug(id, (s[0] + s[2]) / 2, (s[1] + s[3]) / 2); b.stand = [s[0], s[1]]; return; }
  if (how === 'trunk') {
    const list = lfTrees().filter(p => standBy(p) && !/^spine/.test(p.sprite) && (!hid || !inView(lfMid(p), p.base, 16)) && !WL.bugs.some(b => b.tree === p));
    if (!list.length) return;
    const p = list[lfDraw(list)], b = lfBug(id, lfMid(p), p.base - 4); b.tree = p; b.stand = standBy(p); return;
  }
  const at = lfSpot({hid, clear: hid ? 0 : 50, apart: WL.bugs, gap: 60});
  if (at) lfBug(id, at[0], at[1]);
}
const bugRoom = () => Math.round(lifeRoom(LIFE[G.zone].bugs) * (lfHour() >= 19 || lfHour() < 6 ? wetOut() ? .8 : 1.5 : 1));
function bugMove(b, dt) {
  const quiet = quietMotion.matches ? .5 : 1;
  b.t += dt;
  if (b.held) return;
  if (WL.net && WL.net.b === b) { const [nx, ny] = netAt(WL.net), k = Math.min(1, dt * 11); b.x += (nx - b.x) * k; b.y += (witch.y + 1 - b.y) * k; b.z += (witch.y + 1 - ny - 3 - b.z) * k; return; }
  if (b.free) {                                          // let go: up, round, and away
    const k = G.t - b.free;
    if (b.B.how === 'crawl' || b.B.how === 'hop' || b.B.how === 'trunk') { if (k > 1.4) { b.x += (b.flip ? -1 : 1) * 14 * dt; } if (k > 5 || !inView(b.x, b.y, 12)) b.gone = true; return; }
    b.x += Math.sin(k * 3.2) * 34 * dt + (b.flip ? -20 : 20) * dt; b.z += (10 + k * 22) * dt; if (k > 4) b.gone = true; return;
  }
  if (b.fall) { b.vz = (b.vz || 0) + 260 * dt; b.z -= b.vz * dt; const low = ['flutter', 'glow'].includes(b.B.how) ? 9 : 0; if (b.z <= low) { b.z = low; b.fall = false; b.at = G.t + 2; } return; }
  const chased = WL.chase && WL.chase.b === b, how = b.B.how;
  if (how === 'trunk') { b.up = 3 + Math.sin(b.t * .35) * 3; return; }
  if (b.jump) { const j = b.jump; j.k += dt / .34; const k = Math.min(1, j.k); b.x = j.x0 + (j.x1 - j.x0) * k; b.y = j.y0 + (j.y1 - j.y0) * k; b.z = Math.sin(k * Math.PI) * 13; if (k >= 1) { b.jump = null; b.z = 0; b.at = G.t + 1.6 + Math.random() * 3; } return; }
  if (b.dart) {                                          // off she goes: a quick dash to somewhere new
    const [tx, ty] = b.dart, d = Math.hypot(tx - b.x, ty - b.y), v = 88 * dt;
    b.flip = tx < b.x;
    if (d <= v) { b.dart = null; b.hx = tx; b.hy = ty; b.tx = tx; b.ty = ty; b.at = G.t + 1.5; } else { b.x += (tx - b.x) / d * v; b.y += (ty - b.y) / d * v; b.z = Math.min(22, b.z + 40 * dt); }
    return;
  }
  if (how === 'hop') { if (G.t > b.at && !chased) { const a = Math.random() * 6.28, x1 = b.hx + Math.cos(a) * 16, y1 = b.hy + Math.sin(a) * 10; b.at = G.t + 2; if (b.at && lfReach(x1, y1)) { b.flip = x1 < b.x; b.jump = {x0: b.x, y0: b.y, x1, y1, k: 0}; if (inView(b.x, b.y, 0) && Math.random() < .4) lfFx('grasshopper', {x: b.x, y: b.y, k: .7}); } } return; }
  if (how === 'crawl') {
    if (b.st === 'rest' ? G.t > b.at : Math.hypot(b.tx - b.x, b.ty - b.y) < 1) {
      if (b.st === 'rest') { b.st = 'go'; const a = Math.random() * 6.28; b.tx = b.hx + Math.cos(a) * 13; b.ty = b.hy + Math.sin(a) * 7; if (!lfReach(b.tx, b.ty)) { b.tx = b.hx; b.ty = b.hy; } } else { b.st = 'rest'; b.at = G.t + 1 + Math.random() * 3; }
    }
    b.tuck = (b.id === 'pillbug' || b.id === 'hermit') && Math.hypot(witch.x - b.x, witch.y - b.y) < 34;
    if (b.st === 'go' && !b.tuck && !chased) { const d = Math.hypot(b.tx - b.x, b.ty - b.y) || 1, v = (b.id === 'snail' ? 2.2 : 5.5) * dt; b.x += (b.tx - b.x) / d * Math.min(v, d); b.y += (b.ty - b.y) / d * Math.min(v, d); if (Math.abs(b.tx - b.x) > .5) b.flip = b.tx < b.x; }
    return;
  }
  // on the wing: a wander round home, now and then a sit down
  const R0 = how === 'dart' ? 20 : 24, want = b.st === 'rest' ? 0 : b.B.low ? 0 : how === 'dart' ? 9 + Math.sin(b.t * 2) * 2 : 11 + Math.sin(b.t * 1.7) * 4;
  b.z += (want - b.z) * Math.min(1, dt * 3);
  if (G.t > b.at) {
    const sit = how === 'flutter' && b.id !== 'bumblebee' && b.st !== 'rest' && (Math.random() < .3 || (chased && G.t - WL.chase.t > 2.6));
    if (sit && lfReach(b.x, b.y)) { b.st = 'rest'; b.at = G.t + (chased ? 9 : 2.4 + Math.random() * 3); }
    else { b.st = 'go'; const a = Math.random() * 6.28, r = R0 * (.3 + Math.random() * .7); b.tx = b.hx + Math.cos(a) * r; b.ty = b.hy + Math.sin(a) * r * .6; b.at = G.t + (how === 'dart' ? .7 + Math.random() * 1.6 : 1.2 + Math.random() * 1.6); }
  }
  if (b.st === 'rest') return;
  const d = Math.hypot(b.tx - b.x, b.ty - b.y), v = Math.min(d, (how === 'dart' ? 70 : how === 'glow' ? 10 : 17) * quiet * (chased ? .5 : 1) * dt);
  if (d > .5) { b.x += (b.tx - b.x) / d * v; b.y += (b.ty - b.y) / d * v; if (Math.abs(b.tx - b.x) > 2) b.flip = b.tx < b.x; }
}
function bugTick(dt) {
  for (const b of WL.bugs) bugMove(b, dt);
  // who's out of season goes, once nobody's looking; and somebody new turns up
  WL.bugs = WL.bugs.filter(b => !b.gone && !(!b.stay && !b.free && !b.held && !inView(b.x, b.y, 24) && (!bugAbout(b.id) || lfSnowy())));
  if (G.t > (WL.nextIn || 0)) { WL.nextIn = G.t + 2.5; if (WL.bugs.length < bugRoom()) bugIn(true); }
}
function drawBug(b, t) {
  const B = b.B, x = b.x, chased = WL.chase && WL.chase.b === b;
  if (b.held) return;
  const y = b.y - b.z - (b.up || 0) - (B.how === 'flutter' && b.st !== 'rest' && !b.fall ? Math.abs(Math.sin(b.t * 6)) * 2 : 0);
  if (!b.tree) { const w = b.z > 4 ? 2 : 4; ctx.fillStyle = `rgba(48,40,52,${b.z > 24 ? .08 : .2})`; ctx.fillRect(Math.round(x) - w, Math.round(b.y) + 1, w * 2, 1); }
  if (b.ring > G.t || chased) {                           // the one she's after, or one that's only just turned up
    const k = (t * 1.3) % 1; ctx.globalAlpha = (1 - k) * .7;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; dot(x + Math.cos(a) * (6 + k * 6), y - 3 + Math.sin(a) * (5 + k * 5), '#fffbe0'); } ctx.globalAlpha = 1;
  }
  const f = b.id === 'pillbug' && b.tuck ? 'pillball' : b.id === 'hermit' && b.tuck ? 'hermit2' : B.how === 'flutter' && b.id !== 'bumblebee' ? b.id + (b.st === 'rest' && !b.free ? (Math.sin(b.t * 2.2) > .3 ? 1 : 2) : [0, 1][Math.floor(b.t * 9) % 2])
    : b.id === 'bumblebee' || B.how === 'dart' ? b.id + Math.floor(b.t * (B.low ? 2.5 : 16)) % 2 : B.how === 'glow' ? 'firefly0' : B.how === 'hop' ? b.id + (b.jump ? 1 : 0) : b.id + (b.st === 'go' || b.free ? Math.floor(b.t * (b.id === 'snail' ? 1.6 : 5)) % 2 : 0);
  lifeSprite(f, x, y, b.flip && B.how !== 'dart' && B.how !== 'trunk');
}
// what shines after dark: over the night, not under it
const _drawGlimmersLF = drawGlimmers;
drawGlimmers = function () {
  _drawGlimmersLF();
  if (!lfOut() || (typeof CU !== 'undefined' && CU.live)) return;
  bugGlow(WL.bugs);
};
function bugGlow(list) {
  const dark = skyNow().n;
  for (const b of list) {
    if (b.held || b.free > 0 && G.t - b.free > 3 || !inView(b.x, b.y, 20) || (b.B.how !== 'glow' && !b.B.lit)) continue;
    const on = b.B.lit ? .55 : .16 + .84 * Math.max(0, Math.sin(b.t * 1.7) * .75 + .25) ** .8, x = b.x + (b.flip ? 3 : -3) * (b.id === 'firefly' ? 1 : 0), y = b.y - b.z - 3;
    if (on <= .02) continue;
    const r = b.B.lit ? 17 : 15, g = ctx.createRadialGradient(x, y, 0, x, y, r), c = b.B.lit || '246,255,150';
    g.addColorStop(0, `rgba(${c},${.8 * on * (.4 + dark * .6)})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    if (b.id === 'firefly') { dot(x, y + 1, '#fffde0'); dot(x + 1, y + 1, '#f8ff9a'); dot(x, y + 2, '#f8ff9a'); }
  }
}

// ------------------------------------------------------------------ having a look at one
const isHand = b => ['crawl', 'hop', 'trunk'].includes(b.B.how) && !b.dart;
const SAY_NEARLY = ['Ooh, nearly!', 'It’s only gone over there.', 'Come back! I only want a look!', 'So close.'];
function goLook(b) {
  WL.chase = {b, t: G.t, re: 0, fails: 0};
  chaseTick(0);
  return true;
}
function chaseTick() {
  const c = WL.chase;
  if (!c || modal()) return;
  const b = c.b;
  if (b.gone || b.free || !WL.bugs.includes(b) || (STICK.p && STICK.p.live)) { WL.chase = null; return; }
  const dx = b.x - witch.x, dy = b.y - witch.y, d = Math.hypot(dx, dy * 1.15), hand = isHand(b), reach = hand ? 17 : 27;
  if (b.shy > 0 && d < 46 && !b.dart && !b.fall && !b.jump) {
    const to = b.stand ? (() => { const s = lfShore().filter(s => { const e = Math.hypot(s[0] - witch.x, s[1] - witch.y); return e > 40 && e < 90 && inView(s[2], s[3], -14); }); return s.length ? s[lfDraw(s)] : null; })() : lfSpot({near: [b.x, b.y], r: 72, min: 44, clear: 48, tries: 80});
    b.shy--;
    if (to && (b.stand || inView(to[0], to[1], -14))) {
      if (b.stand) { b.stand = [to[0], to[1]]; b.dart = [(to[0] + to[2]) / 2, (to[1] + to[3]) / 2]; } else if (b.B.how === 'hop') { b.hx = to[0]; b.hy = to[1]; b.flip = to[0] < b.x; b.jump = {x0: b.x, y0: b.y, x1: to[0], y1: to[1], k: -.2}; } else { b.st = 'go'; b.dart = to; }
      witch.path = []; witch.arrive = null; WL.chase = null; b.ring = G.t + 5;
      lfFx(b.B.how === 'hop' ? 'grasshopper' : 'flap', {x: b.x, y: b.y, k: .5});
      bubble(oneOf(SAY_NEARLY), witch.x, witch.y - 60, 2, '');
      return;
    }
  }
  // near enough; or as near as she can stand (it's over the water, or on a trunk); or it's had her running about quite long enough
  const there = b.stand && Math.hypot(b.stand[0] - witch.x, b.stand[1] - witch.y) < 7;
  if ((d < reach || there || G.t - c.t > 9) && !b.dart && !b.jump && !b.fall) { catchBug(b, hand); return; }
  if (G.t < c.re) return;
  c.re = G.t + .3;
  const side = dx > 0 ? -1 : 1, off = hand ? 10 : 15;
  const at = b.stand && lfReach(...b.stand) ? b.stand : lfStand([[b.x + side * off, b.y + 2], [b.x - side * off, b.y + 2], [b.x, b.y + 11], [b.x, b.y - 9]]) || nearestFree(b.x, b.y);
  if (!at || !walkTo(at[0], at[1])) { if (++c.fails > 3) { WL.chase = null; bubble('I can’t quite get to it. It’ll come round again.', witch.x, witch.y - 60, 2.6, ''); } }
}
function catchBug(b, hand) {
  WL.chase = null;
  witch.path = []; witch.arrive = null; witch.run = false;
  faceToward(witch, b.x - witch.x, (b.y - witch.y) * .6);
  G.busy = true;
  if (hand) {
    witch.patAt = G.t; b.st = 'rest'; b.at = G.t + 4;
    setTimeoutGame(() => { b.held = true; lfFx('pop', {k: .5}); }, .32);
    setTimeoutGame(() => { G.busy = false; bugCard(b); }, .5);
    return;
  }
  WL.net = {t: G.t, dir: witch.dir, flip: witch.flip, b};
  lfFx('throw');
  setTimeoutGame(() => { b.held = true; lfFx('rustle', {k: .5}); lfFx('chime', {note: 91}); }, .3);
  setTimeoutGame(() => { G.busy = false; WL.net = null; bugCard(b); }, .72);
}
// the net: a hoop on a stick, up over her shoulder and down
const netAt = s => { const f = s.dir === 'side' ? (s.flip ? 1 : -1) : s.dir === 'down' ? 1 : -1; return [witch.x + f * 25, witch.y - 14]; };   // where it comes down
function drawNet(s) {
  const p = (G.t - s.t) / .5, k = p < .25 ? -.25 * (p / .25) : p < .6 ? -.25 + 1.25 * (1 - (1 - (p - .25) / .35) ** 2) : 1, fx = s.dir === 'side' ? (s.flip ? 1 : -1) : s.dir === 'down' ? 1 : -1;
  const hx = witch.x + (s.dir === 'side' ? fx * 3 : fx * 4), hy = witch.y - 17, a = (-118 + 128 * Math.max(0, k) + (k < 0 ? k * 60 : 0)) * Math.PI / 180, L = 21;
  const ux = Math.cos(a) * fx, uy = Math.sin(a), tx = hx + ux * L, ty = hy + uy * L, d = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
  if (p > .25 && p < .8) for (let j = 1; j < 9; j++) { const b = a - j * .13; ctx.globalAlpha = (1 - j / 9) * .5 * Math.min(1, (.8 - p) * 5); d(hx + Math.cos(b) * fx * (L + 3), hy + Math.sin(b) * (L + 3), '#fffbe8'); d(hx + Math.cos(b) * fx * (L - 3), hy + Math.sin(b) * (L - 3), '#fffbe8'); }
  ctx.globalAlpha = 1;
  for (let i = -2; i <= L - 5; i += .5) { d(hx + ux * i, hy + uy * i, '#b98452'); d(hx + ux * i, hy + uy * i + 1, '#7e5434'); }
  const R0 = 6.2, bx = -ux * 2 + (Math.abs(uy) > .7 ? -fx * 5 : 0), by = -uy * 2 + 6;                 // the bag trails behind the hoop
  for (let y = -8; y <= 14; y++) for (let x = -14; x <= 14; x++) {
    for (let j = 0; j <= 1; j += .2) { const r = R0 * (1 - j * .55); if (Math.hypot(x - bx * j, y - by * j) < r) { ctx.globalAlpha = .72; d(tx + x, ty + y, (Math.round(tx + x) + Math.round(ty + y)) % 3 === 0 ? '#c8dce8' : '#fffffb'); break; } }
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 40; i++) { const b = i / 40 * 6.283, x = tx + Math.cos(b) * R0, y = ty + Math.sin(b) * R0; d(x, y, Math.sin(b) + Math.cos(b) < 0 ? '#e88a62' : '#b9563f'); }
}

// ------------------------------------------------------------------ the card: a good look, and off it goes
(function bugMarkup() {
  const st = document.createElement('style');
  st.textContent = `#bug { position: absolute; left: calc(50% - 158px); width: 316px; top: calc(150px + var(--st)); padding: 16px 18px 18px; border-radius: 18px; box-shadow: var(--lift); text-align: center; }
#bug .tile { width: 100%; height: 190px; display: flex; align-items: center; justify-content: center; background: linear-gradient(#cfeaf6 0 62%, #b4dc96 62% 100%); margin-bottom: 10px; }
#bug.dark .tile { background: linear-gradient(#4a4a86 0 62%, #4e7a6c 62% 100%); }
#bug .tile img { animation: bugbob 2.4s ease-in-out infinite; }
@keyframes bugbob { 0%, 100% { transform: translateY(2px); } 50% { transform: translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { #bug .tile img { animation: none; } }
#bug .when { justify-content: center; margin: 8px 0 12px; }
#bug .row { justify-content: space-between; }
#bug-coins { display: inline-flex; align-items: center; gap: 4px; font: 500 15.5px/20px Nunito, system-ui, sans-serif; color: var(--ink); }
.bugpay { display: flex; gap: 5px; margin: 8px 0 6px; }
.bugpay div { flex: 1; min-width: 0; padding: 5px 2px 6px; border: 2px dashed var(--hair); border-radius: 12px; text-align: center; font: 400 11px/13px Nunito, sans-serif; letter-spacing: -.2px; color: var(--muted); }
.bugpay div.on { border-style: solid; border-color: #e0b040; background: #fff7dc; color: var(--ink); }
.bugpay canvas, .bugpay img { display: block; margin: 0 auto 3px; height: 34px; width: auto; }
.bugpay div:not(.on) canvas { filter: brightness(0) opacity(.28); }`;
  document.head.appendChild(st);
  $('#catch').insertAdjacentHTML('afterend', `<div id="bug" class="panel hide" role="dialog" aria-labelledby="bug-title"><div class="tile" id="bug-pic"></div><div class="kicker" id="bug-kicker"></div><div id="bug-title" class="title"></div><p id="bug-text" class="body"></p>` +
    `<div class="when"><div id="bug-when"></div></div><div class="row"><span id="bug-coins"></span><button id="bug-go" class="btn">Let it go</button></div></div>`);
  $('#bug-go').addEventListener('click', () => closeBug());
})();
function bugCard(b) {
  const id = b.id, B = b.B, L = lifeS(), first = !bugSeen(id);
  // it's counted, and Nora's paid for it, before the card's even up
  together(() => {
    L.bugs[id] = (L.bugs[id] || 0) + 1;
    WL.card = {b, first, n: bugKinds(), pay: B.c * (first ? 2 : 1)};
    const prize = first && !L.paid[WL.card.n] && BUG_GIFTS[WL.card.n];
    if (prize) { L.paid[WL.card.n] = 1; dcGive(prize); WL.card.prize = prize; }
    coins(WL.card.pay); did('bug');
  });
  const [w, h] = iconSize('bug_' + id), k = Math.min(1.5, 236 / w, 168 / h);
  $('#bug-pic').innerHTML = img('bug_' + id, k < 1 ? .75 : k >= 1.25 ? 1.25 : 1);
  $('#bug').classList.toggle('dark', B.h[0] >= 19 || B.h === SUNUP || night());
  $('#bug-kicker').textContent = first ? `New! Number ${WL.card.n} of ${BUG_IDS.length}` : `Seen ${L.bugs[id]} times`;
  $('#bug-title').textContent = B.n;
  $('#bug-text').textContent = B.say;
  $('#bug-when').textContent = bugWhen(B) + '.';
  $('#bug-coins').innerHTML = `${img('coin', .6)} ${WL.card.pay} from Nora`;
  $('#bug-text').insertAdjacentHTML('beforeend', L.told ? '' : '<br><b>Dr. Nora’s counting everything that lives in the valley. She pays for every one you spot, and more for a new one.</b>');
  L.told = 1; persist();
  show('#bug', true); show('#toast', false);
  lfFx('card'); if (first) lfFx('sparkle');
}
function closeBug() {
  const c = WL.card;
  if (!c) return;
  WL.card = null;
  show('#bug', false);
  const b = c.b, on = ['flutter', 'dart', 'glow'].includes(b.B.how);
  Object.assign(b, {held: false, free: G.t, tree: null, up: 0, jump: null, dart: null, ring: 0, tuck: false, st: 'go'});
  if (on) { b.x = witch.x + (witch.flip ? 8 : -8) * (witch.dir === 'side' ? 1 : 0); b.y = witch.y + 1; b.z = 26; b.flip = Math.random() < .5; lfFx('flap', {k: .5}); }
  else { const at = lfStand([[witch.x + (witch.flip ? 12 : -12), witch.y + 3], [witch.x + (witch.flip ? -12 : 12), witch.y + 3]]); if (at) [b.x, b.y] = at; b.z = 0; }
  heartsAt(b.x, b.y - b.z - 8, 2);
  flyToBag('coin', witch.x, witch.y - 30);
  if (!c.first && Math.random() < .5) bubble(oneOf(['Bye! Mind the birds.', 'Off you go!', 'See you again!']), witch.x, witch.y - 60, 2, '');
  const prize = c.prize;
  if (prize) {
    setTimeoutGame(() => { toast(`From Nora: ${lc(DCP[prize].t) === 'butterflies' ? 'a butterfly painting' : 'a ' + lc(DCP[prize].t)}!`, `${kindsOf(c.n)} for her list. It’s in with your decorations: tap the paintbrush ${DCP[prize].at === 'in' ? 'in the cabin' : 'at the ranch'}.`, 'heart'); lfFx('hearts'); }, 1.1);
  } else if (c.first) setTimeoutGame(() => { if (modal()) return; const next = Object.keys(BUG_GIFTS).map(Number).find(n => n > c.n); toast(`${b.B.n}: in your journal`, next ? `${c.n} of ${BUG_IDS.length}. ${next - c.n === 1 ? 'One more kind' : `${NUM[next - c.n] || next - c.n} more kinds`}, and Nora’s got something for you.` : `${c.n} of ${BUG_IDS.length}.`, 'bug_' + b.id); }, .9);
  persist();
}

// ------------------------------------------------------------------ the journal's page
function bugLog(sel) {
  const L = lifeS(), n = bugKinds();
  sel = BUGS[sel] ? sel : null;
  const pic = (id, w, h) => fitImg('bug_' + id, w, h).replace('class=""', bugSeen(id) ? 'class=""' : 'class="sil"');
  const detail = sel ? `<div class="detail">${pic(sel, 92, 78)}<div><b>${bugSeen(sel) ? BUGS[sel].n : '???'}</b><p>${bugSeen(sel) ? `${BUGS[sel].say} Seen ${L.bugs[sel] === 1 ? 'once' : `${L.bugs[sel]} times`}.` : 'Not spotted yet.'}</p><p class="uses">${bugWhen(BUGS[sel])}.</p></div></div>` : '';
  const group = (t, ids) => `<h4>${t} <small>${ids.filter(bugSeen).length} of ${ids.length}</small></h4><div class="slots">` + ids.map(id => `<button class="slot${id === sel ? ' on' : ''}${BUGS[id].rare ? ' gold' : ''}" data-bug="${id}" aria-label="${bugSeen(id) ? BUGS[id].n : 'Not spotted yet'}">${pic(id, 48, 44)}</button>`).join('') + '</div>';
  const how = f => BUG_IDS.filter(id => f(BUGS[id].h[0]));
  const pay = '<div class="bugpay">' + Object.entries(BUG_GIFTS).map(([k, id]) => `<div class="${n >= k ? 'on' : ''}">${typeof dcPic === 'function' && DC.j ? dcPic(id) : ''}${n >= k ? DCP[id].t : `${k} kinds`}</div>`).join('') + '</div>';
  return `<p class="lede">${n} of ${BUG_IDS.length} kinds spotted. Dr. Nora pays for every one, and sends you something every so often.</p>${detail}${pay}${group('By day', how(h => h && h < 17))}${group('At night', how(h => h >= 17))}${group('Any time', how(h => !h))}`;
}
const _openJournalLF = openJournal;
openJournal = function (tab = 'next', sel) {
  if (tab !== 'bugs') { _openJournalLF(tab, sel); addBugTab(); return; }
  _openJournalLF('fish');
  G.journalTab = 'bugs';
  const b = $('#sheet-body'), tabs = b.querySelector('.tabs');
  [...b.children].forEach(el => { if (el !== tabs) el.remove(); });
  tabs.querySelectorAll('.tabbtn').forEach(el => el.classList.remove('on'));
  addBugTab(true);
  b.insertAdjacentHTML('beforeend', bugLog(sel));
  b.querySelectorAll('[data-bug]').forEach(el => el.addEventListener('click', () => { const top = b.scrollTop; openJournal('bugs', el.dataset.bug); $('#sheet-body').scrollTop = top; }));
};
function addBugTab(on) {
  if (sheetOpen() !== 'journal' || !bugKinds()) return;
  const tabs = $('#sheet-body .tabs');
  if (!tabs || tabs.querySelector('[data-jtab="bugs"]')) return;
  tabs.querySelector('[data-jtab="fish"]').insertAdjacentHTML('afterend', `<button class="tabbtn${on ? ' on' : ''}" data-jtab="bugs">Bugs</button>`);
  tabs.querySelector('[data-jtab="bugs"]').addEventListener('click', () => openJournal('bugs'));
}

// ------------------------------------------------------------------ arriving, and each moment
function lifeArrive() {
  for (const p of props) { if (p.lent) { delete p.wind; delete p.lent; } p.shakeAt = 0; }
  Object.assign(WL, {zone: G.zone, of: solid, bugs: [], birds: [], sqs: [], frogs: [], crabs: [], falls: [], flakes: [], water: null, bush: null, net: null, chase: null, lastBush: null, notes: null, bushAt: G.t + 7 + Math.random() * 5});
  const D = LIFE[G.zone];
  if (!D) return;
  const wet = wetOut(), day = lfHour() >= 6 && lfHour() < 19;
  for (let i = 0; i < bugRoom(); i++) bugIn(false);
  if (day) for (let i = 0; i < (wet && !lfSnowy() ? 1 : lifeRoom(D.flocks)); i++) lfFlock(false);
  const n = howFar() < 2 ? 0 : D.sq || (G.zone === 'home' && lifeS().fed >= 3 ? 1 : 0);
  if (day || G.zone === 'moonglade') for (let i = 0; i < n; i++) { const at = lfSpot({clear: 70, apart: WL.sqs, gap: 120}); if (at) lfSquirrel(at[0], at[1]); }
  for (let i = 0; i < (D.crabs || 0); i++) { const s = lfBank(false, WL.crabs, 60); if (s) lfCrab(s[0], s[1]); }
  frogsIn(false);
  WL.moreAt = G.t + 12;
}
function frogsIn(hid) {
  const D = LIFE[G.zone], want = D.frogs * (raining() ? 2 : 1);
  if (WL.frogs.length < want) { const s = lfBank(hid, WL.frogs, 60); if (s) WL.frogs.push({x: s[0] + (s[2] - s[0]) * .3, y: s[1] + (s[3] - s[1]) * .3, to: [s[2], s[3]], st: 'sit', at: G.t + Math.random() * 6, t: 0, flip: s[2] < s[0]}); }
  if (raining() && D.frogs && Math.random() < .3) { const at = lfSpot({hid: true, near: [witch.x, witch.y], r: 230}); if (at) WL.frogs.push({x: at[0], y: at[1], st: 'land', hops: 14, dir: at[0] < witch.x ? 1 : -1, t: 0, at: G.t}); }
}
function lifeTick(dt) {
  if (!lfOut()) { WL.chase = null; WL.zone = null; return; }
  if (WL.zone !== G.zone || WL.of !== solid) { if (G.fade && WL.zone !== null && G.fade.a > .98) return; lifeArrive(); }
  if (lfQuiet()) { WL.chase = null; return; }
  birdTick(dt); sqTick(dt); frogTick(dt); crabTick(dt); gullTick(); bugTick(dt); fallTick(dt); bushTick();
  chaseTick();
  const sky = `${wetOut()}${lfHour() >= 6 && lfHour() < 19}`;
  if (WL.sky && WL.sky !== sky) { WL.bugs = WL.bugs.filter(b => b.stay || b.held || b.free || inView(b.x, b.y, 24)); WL.nextIn = 0; for (let i = WL.bugs.length; i < bugRoom(); i++) bugIn(true); }   // the weather's turned, or the light: a different crowd
  WL.sky = sky;
  if (G.t > WL.moreAt) {                                   // others come along, out of sight
    WL.moreAt = G.t + 9;
    const D = LIFE[G.zone], day = lfHour() >= 6 && lfHour() < 19;
    if (day && new Set(WL.birds.map(b => b.f && b.f.id)).size < (wetOut() && !lfSnowy() ? 1 : lifeRoom(D.flocks))) lfFlock(true);
    if (!day) for (const s of WL.sqs) if (s.st === 'sit' && !inView(s.x, s.y, 20) && G.zone !== 'moonglade') s.gone = true;
    if (day && howFar() > 1 && WL.sqs.length < D.sq) { const at = lfSpot({hid: true, apart: WL.sqs, gap: 90}); if (at) lfSquirrel(at[0], at[1]); }
    frogsIn(true);
  }
}
const _quirkTickLF = quirkTick;
quirkTick = function (dt) { _quirkTickLF(dt); lifeTick(dt); };

const _packItemsLF = packItems;
packItems = function (items, t) {
  _packItemsLF(items, t);
  if (!lfOut() || WL.zone !== G.zone || (typeof CU !== 'undefined' && CU.live)) return;
  for (const b of WL.bugs) if (inView(b.x, b.y - b.z, 16)) items.push([b.tree ? b.tree.base + .3 : b.free || b.dart ? b.y + 30 : b.y, () => drawBug(b, t)]);
  for (const b of WL.birds) if (inView(b.x, b.y - b.z, 12)) items.push([b.st === 'off' ? 1e8 : b.y, () => drawBirdie(b, t)]);
  for (const s of WL.sqs) if (canDraw(s) && inView(s.x, s.y, 20)) items.push([s.st === 'climb' || s.st === 'down' ? s.tree.base + .2 : s.y, () => drawSq(s, t)]);
  for (const f of WL.frogs) if (inView(f.x, f.y, 14)) items.push([f.jump ? f.y + 8 : f.y, () => drawFrog(f, t)]);
  for (const c of WL.crabs) if (inView(c.x, c.y, 14)) items.push([c.y, () => drawCrab(c, t)]);
  for (const f of WL.falls) items.push([f.y1 + 6, () => { const r = FG.rects && FG.rects[f.item]; if (!r) return; ctx.fillStyle = 'rgba(30,60,20,.24)'; ctx.fillRect(Math.round(f.x) - 3, Math.round(f.y1) + 1, 7, 1); forageSprite(f.item, f.x - r[2] / 2, f.y - r[3] + 1); }]);
  if (WL.bush && !lfQuiet()) items.push([WL.bush.p.base + .2, () => drawBushEyes(t)]);
  if (WL.net) items.push([witch.y + (WL.net.dir === 'up' ? -.1 : .2), () => drawNet(WL.net)]);
  if (WL.flakes.length) items.push([1e8, () => { for (const f of WL.flakes) { ctx.globalAlpha = f.rest ? 1 - f.rest * 2 : 1; ctx.fillStyle = '#ffffff'; ctx.fillRect(q(f.x), q(f.y), 2, 2); } ctx.globalAlpha = 1; }]);
  if (WL.notes && G.t - WL.notes.t < 1.7) items.push([1e8, () => {             // its song, going up
    for (let i = 0; i < 3; i++) { const k = (G.t - WL.notes.t) - i * .35; if (k < 0 || k > 1) continue; const x = Math.round(WL.notes.x + 3 + i * 4 + Math.sin(k * 5) * 2), y = Math.round(WL.notes.y - k * 14); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#7a4a78'; ctx.fillRect(x, y, 2, 2); ctx.fillRect(x + 1, y - 4, 1, 5); ctx.fillRect(x + 2, y - 4, 1, 1); ctx.fillRect(x + 3, y - 3, 1, 1); } ctx.globalAlpha = 1;
  }]);
};
// the old flecks of butterfly in the wild are real ones now
const _drawButterfliesLF = drawButterflies;
drawButterflies = function (t) { if (!lfOut() || G.intro) _drawButterfliesLF(t); };

// ------------------------------------------------------------------ taps
const nearestLife = (list, x, y, r, at) => { let b = null, bd = r; for (const e of list) { const [ex, ey] = at(e), d = Math.hypot(x - ex, y - ey); if (d < bd) { bd = d; b = e; } } return b; };
function lifeTap(x, y) {
  WL.chase = null;
  if (!lfOut() || lfQuiet() || CAST) return false;
  const bug = nearestLife(WL.bugs.filter(b => !b.held && !b.free && !b.gone), x, y, 15, b => [b.x, b.y - b.z - (b.up || 0) - 4]);
  if (bug) return goLook(bug);
  const s = nearestLife(WL.sqs.filter(s => !s.mouse && !['up', 'climb', 'dash', 'flee', 'down'].includes(s.st)), x, y, 15, s => [s.x, s.y - 9]);
  if (s && meetSquirrel(s)) return true;
  const c = nearestLife(WL.crabs, x, y, 14, c => [c.x, c.y - 6]);
  if (c) { waveCrab(c); return true; }
  const f = nearestLife(WL.frogs.filter(f => f.st === 'sit' && !f.jump), x, y, 12, f => [f.x, f.y - 5]);
  if (f) { frogIn(f); hearts.push({x: f.x, y: f.y - 12, t: G.t}); return true; }
  const b = nearestLife(WL.birds.filter(b => b.st !== 'off'), x, y, 15, b => [b.x, b.y - 5]);
  if (b) { whistleTo(b); return true; }
  // the bush with somebody in it
  const on = p => { const [, , w, h] = Z.sprites[p.sprite], m = p === (WL.bush && WL.bush.p) ? 7 : 0; return x > p.x - m && x < p.x + w + m && y > p.y - m && y < p.base + 4 + m; };
  const go = (p, at, act) => !!at && !!walkTo(at[0], at[1], () => setTimeoutGame(() => { if (!modal()) act(p); }, .12));
  if (WL.bush && on(WL.bush.p) && go(WL.bush.p, bushStand(WL.bush.p), openBush)) { WL.bush.till = Math.max(WL.bush.till, G.t + 14); return true; }
  if (spotAt(x, y) || Math.abs(x - pup.x) < 10 && y > pup.y - 22 && y < pup.y + 4 || tag.on && Math.abs(x - tag.x) < 10 && y > tag.y - 22 && y < tag.y + 4) return false;
  if ((Z.exits || []).some(e => x >= e.box[0] - 6 && x <= e.box[2] + 6 && y >= e.box[1] - 40 && y <= e.box[3] + 40)) return false;
  const bush = props.find(p => !p.gone && /^bush\d/.test(p.sprite) && on(p));
  if (bush && go(bush, bushStand(bush), p => {
    faceToward(witch, bushMid(p) - witch.x, p.base - 4 - witch.y); shakeIt(p, 2, .6); dropLeaves(p, 5, null, true); lfFx('rustle', {x: bushMid(p), y: p.base});
    if (Math.random() < .4) bubble(oneOf(['Nobody in there.', 'Just a bush. A nice one.', 'Nothing in this one.']), witch.x, witch.y - 60, 2, '');
  })) return true;
  // a tree: its trunk, or the thick of its leaves (the very top of one is only somewhere to walk behind)
  let tree = null;
  for (const p of lfTrees()) {
    const [, , w, h] = Z.sprites[p.sprite], cx = p.x + w / 2;
    if (Math.abs(x - cx) > Math.max(9, w * .24) || y < p.y + h * .42 || y > p.base + 4) continue;
    if (!tree || p.base > tree.base) tree = p;
  }
  return !!tree && Math.hypot(lfMid(tree) - witch.x, tree.base - witch.y) < 210 && go(tree, treeStand(tree), shakeTree);
}
const _cabinTapLF = cabinTap;
cabinTap = function (x, y) { return _cabinTapLF(x, y) || lifeTap(x, y); };
// a friend who needs help, right under her finger: that's who the tap's for, whatever's fluttering past its nose
const helpUnder = (x, y) => {
  if (G.zone === 'moonglade' && !rescued('stag') && (stoneAt(x, y) >= 0 || Math.hypot(x - stagHome()[0], y - stagHome()[1] + 16) < 18)) return true;
  const on = o => { const at = o && o.zone === G.zone && o.at && nxAt(o); return !!at && Math.abs(x - at[0]) < 18 && y > at[1] - 32 && y < at[1] + 10; };
  return on(pathIdea()) || PATH.concat(CAVERS, ISLANDERS).some(k => !pathDone(k) && on(pathStep(k)));
};
const _tapWorldLF = tapWorld;
tapWorld = function (x, y) {
  if (WL.card) { closeBug(); return; }
  WL.chase = null;
  if (lfOut() && !lfQuiet() && !CAST && !modal()) {        // a bug right under her finger comes before the water behind it, or whatever's lying about
    const at = b => [b.x, b.y - b.z - (b.up || 0) - 4], b = nearestLife(WL.bugs.filter(b => !b.held && !b.free && !b.gone), x, y, 12, at), s = b && spotAt(x, y);
    const d = b && Math.hypot(x - at(b)[0], y - at(b)[1]), near_ = o => Math.hypot(x - o.x, y - o.y + 9) < d + 2;
    if (b && !onArrow(x, y) && !helpUnder(x, y) && !(s && Math.hypot(x - s.at[0], y - s.at[1]) < d + 5) && !near_(pup) && !(tag.on && near_(tag))) { goLook(b); return; }
  }
  _tapWorldLF(x, y);
};

// ------------------------------------------------------------------ told about, once; on the leaf; in the journal
LESSONS.splice(LESSONS.findIndex(L => L.k === 'bag'), 0,
  {k: 'rustle', pic: 'leaf', t: 'Something’s in there', say: 'That bush is rustling! Tap it, and see who it is.', max: 2, secs: 9, at: () => WL.bush && inView(bushMid(WL.bush.p), WL.bush.p.base, -10) && [bushMid(WL.bush.p), WL.bush.p.base - 24], when: () => wildHere() && !!WL.bush && G.t - WL.bush.on > 1, done: () => !!save.tut.rustled},
  {k: 'bugs', pic: 'net', t: 'Who’s this?', say: 'Tap it for a closer look. Dr. Nora’s counting them all.', max: 2, secs: 9,
    at: () => { const b = nearestLife(WL.bugs.filter(b => !b.free && !b.held && b.B.shy < 2 && inView(b.x, b.y, -20)), witch.x, witch.y, 130, b => [b.x, b.y]); return b && [b.x, b.y - b.z - 10]; }, when: () => wildHere() && G.t - G.enteredAt > 9 && idleFor(1) && !lfQuiet(), done: () => bugKinds() > 0},
  {k: 'shake', pic: 'acorn', t: 'Shake a tree', say: 'Tap any tree. You never know what’s up there.', max: 2, secs: 9,
    at: () => { const p = nearestLife(lfTrees().filter(p => standBy(p) && inView(lfMid(p), p.base, -24)), witch.x, witch.y, 120, p => [lfMid(p), p.base]); return p && [lfMid(p), p.base - 34]; }, when: () => wildHere() && G.zone !== 'cove' && G.t - G.enteredAt > 26 && idleFor(1.5) && !lfQuiet(), done: () => !!save.tut.shook});
HOWTO.find(e => e[0] === 'Out and about')[1].splice(2, 0,
  ['net', 'Bugs', 'Tap one for a closer look, then keep it for the Butterfly House or let it go. There are forty kinds, by place, weather and time of day. Dr. Nora pays for every one.'],
  ['acorn', 'Trees and bushes', 'Tap a tree to shake it: every one has something new each day. If a bush is rustling, somebody’s in it.'],
  ['squirrel', 'Squirrels', 'Bring one an acorn, and it’ll swap you for something it dug up. Don’t run!']);
LITTLE.whisperwood.find.push(['acorn', 'Shake three trees', 'tree', 3], ['net', 'Have a look at two bugs', 'bug', 2], ['squirrel', 'Swap an acorn with a squirrel', 'squirrel'], ['leaf', 'See who’s in a rustling bush', 'rustle']);
LITTLE.meadow.find.push(['net', 'Have a look at two bugs', 'bug', 2], ['acorn', 'Shake three trees', 'tree', 3], ['robin', 'Whistle to a bird', 'bird']);
LITTLE.lake.find.push(['net', 'Have a look at a bug', 'bug'], ['acorn', 'Shake three trees', 'tree', 3], ['robin', 'Whistle to a bird', 'bird']);
LITTLE.ridge.find.push(['pinecone', 'Shake three trees', 'tree', 3], ['net', 'Have a look at a bug', 'bug'], ['leaf', 'See who’s in a rustling fern', 'rustle']);
LITTLE.cove.find.push(['crab', 'Say hello to a crab', 'crab'], ['net', 'Have a look at a bug', 'bug']);
ITEMS.acorn.note = 'Shaken out of a tree. The squirrels will swap you something for one.';
