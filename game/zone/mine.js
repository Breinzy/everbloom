'use strict';
// The mine under Mistpine Ridge, built as a greybox: plain placeholder tiles
// drawn here in code, so the floors can be played and tuned before the art.
//
// In through the mossy cave on the ridge (once three friends are home). Every
// floor is made fresh each time she climbs down: a cave of rock walls, rocks to
// break with the pickaxe (a few with ore or a gem in them), and the ladder down
// hidden under one rock. Pika's sniff finds it; otherwise a thin crack of light
// shows it once most of the rocks around it are broken. The rope up hangs where
// she came down. Every fifth floor is a landing: a lantern, Hazel's bench and her
// bucket lift, and once she has reached one, the lift at the cave mouth goes
// straight there. Below floor 50 the five depths come round again as the Deep.
//
// A floor is a zone like the hand-drawn ones (a walk grid, a ground picture,
// entries), so walking, the camera, the joystick and the pups all just work.
// Its id is always 'mine'; going down a floor makes a new one in its place.
// Not here yet (the plan's next steps): the gloomy critters and the broom,
// hearts, Rook and the forge, tool upgrades, special floors, the mine friends.
// Loaded after music.js; shares the page's globals.

const MN_T = 16;                                  // a tile, in art pixels
const MN_C = 4;                                   // a walk cell: four to a tile
const MN_WALL = 0, MN_FLOOR = 1, MN_HOLE = 2;     // what a tile is
const MN_DEPTHS = [
  {name: 'The Mossy Hollows', ore: 'copper', gem: 'quartz',
   floor: ['#8b857b', '#827c73', '#9a948a'], pebble: ['#aaa498', '#6a645d'], accent: ['#71865a', '#87a168'],
   wall: {top: '#3c3340', alt: '#423946', rim: '#6d6370', face: '#5d5461', dark: '#4a4250', lite: '#6f6673'},
   rock: {k: '#33282f', B: '#9d968c', b: '#7c756d', d: '#625c56', L: '#c3bcb0', M: '#7f9a62'},
   tint: [216, 212, 226], dark: [86, 80, 104], motes: ['#c8f0a0', '#fff6c8']},
  {name: 'The Old Workings', ore: 'iron', gem: 'amber',
   floor: ['#8a8174', '#80786c', '#9a9184'], pebble: ['#ada392', '#6b6257'], accent: ['#9a8360', '#b39a72'],
   wall: {top: '#3d322d', alt: '#443832', rim: '#7b6a5e', face: '#66574c', dark: '#52453d', lite: '#77665a'},
   rock: {k: '#33272a', B: '#a0927f', b: '#807463', d: '#665c4f', L: '#c5b7a1', M: '#a8875c'},
   tint: [224, 210, 198], dark: [92, 74, 66], motes: ['#ffe0a8', '#fff2d0']},
  {name: 'The Crystal Caves', ore: 'silver', gem: 'amethyst',
   floor: ['#7e7c8e', '#747285', '#8f8da0'], pebble: ['#a6a3b8', '#5f5c70'], accent: ['#a98fe0', '#dccbff'],
   wall: {top: '#2f2a40', alt: '#353047', rim: '#6c6488', face: '#544c6c', dark: '#433c58', lite: '#665e80'},
   rock: {k: '#2b2536', B: '#9692aa', b: '#77738c', d: '#5d5a71', L: '#bdb9d1', M: '#b49ae6'},
   tint: [202, 200, 234], dark: [64, 58, 104], motes: ['#d8c8ff', '#b8f0ff']},
  {name: 'The Ember Deep', ore: 'gold', gem: 'fireopal',
   floor: ['#8c7672', '#816b67', '#9c8580'], pebble: ['#ad958e', '#6a5450'], accent: ['#d8703e', '#ffb070'],
   wall: {top: '#3a2426', alt: '#412a2b', rim: '#86584f', face: '#6c4642', dark: '#563735', lite: '#7e5550'},
   rock: {k: '#30201f', B: '#a08680', b: '#80665f', d: '#664f4a', L: '#c5a79d', M: '#e2804e'},
   tint: [238, 208, 198], dark: [100, 54, 50], motes: ['#ffc080', '#ffe0a0']},
  {name: 'The Frost Vaults', ore: 'moonsteel', gem: 'frostpearl',
   floor: ['#8c98a4', '#818d9a', '#a2aeba'], pebble: ['#b8c4cf', '#66717e'], accent: ['#cfe6f8', '#f4fbff'],
   wall: {top: '#2b3342', alt: '#313a4a', rim: '#7084a0', face: '#55667c', dark: '#45546a', lite: '#6a7c94'},
   rock: {k: '#262c38', B: '#a6b2be', b: '#86929f', d: '#6b7682', L: '#d3dde7', M: '#eef8ff'},
   tint: [206, 218, 238], dark: [58, 70, 100], motes: ['#e8f6ff', '#ffffff']},
];
const MN_ORE = {                                  // what's in the sparkly rocks, and its colours in the rock
  copper: ['#d9844a', '#f6b67c'], iron: ['#8e98ab', '#d4dae6'], silver: ['#dfe6ee', '#ffffff'], gold: ['#eebc3c', '#fff0a0'],
  moonsteel: ['#8fb0ff', '#e2ecff'], quartz: ['#ece8fa', '#ffffff'], amber: ['#e39a38', '#ffd47a'], amethyst: ['#9a62d6', '#d6b2ff'],
  fireopal: ['#ff6a4a', '#ffc28a'], frostpearl: ['#cfe8ff', '#ffffff'], starshard: ['#fff1a0', '#ffffff'],
};

// ------------------------------------------------------------------ what she brings up
Object.assign(ITEMS, {
  copper: {name: 'Copper ore', plural: 'Copper ore', kind: 'mine', icon: 'm_copper', note: 'From the Mossy Hollows. Rook will make a copper pickaxe from ten of these, one day.'},
  iron: {name: 'Iron ore', plural: 'Iron ore', kind: 'mine', icon: 'm_iron', note: 'From the Old Workings. It takes a copper pickaxe to break it out.'},
  silver: {name: 'Silver ore', plural: 'Silver ore', kind: 'mine', icon: 'm_silver', note: 'From the Crystal Caves. It takes an iron pickaxe.'},
  gold: {name: 'Gold ore', plural: 'Gold ore', kind: 'mine', icon: 'm_gold', note: 'From the Ember Deep, warm to the touch. It takes a silver pickaxe.'},
  moonsteel: {name: 'Moonsteel ore', plural: 'Moonsteel ore', kind: 'mine', icon: 'm_moonsteel', note: 'From the Frost Vaults. It glows faintly blue. It takes a gold pickaxe.'},
  quartz: {name: 'Quartz', plural: 'Quartz', kind: 'mine', icon: 'm_quartz', note: 'A clear little crystal from the Mossy Hollows.'},
  amber: {name: 'Amber', plural: 'Amber', kind: 'mine', icon: 'm_amber', note: 'Old honey-coloured resin from the Old Workings. Something tiny is caught inside.'},
  amethyst: {name: 'Amethyst', plural: 'Amethysts', kind: 'mine', icon: 'm_amethyst', note: 'A purple crystal from the Crystal Caves. June would love it.'},
  fireopal: {name: 'Fire opal', plural: 'Fire opals', kind: 'mine', icon: 'm_fireopal', note: 'From the Ember Deep. It flickers like a hearth.'},
  frostpearl: {name: 'Frost pearl', plural: 'Frost pearls', kind: 'mine', icon: 'm_frostpearl', note: 'From the Frost Vaults. Always cold, never melts.'},
  starshard: {name: 'Star shard', plural: 'Star shards', kind: 'mine', icon: 'm_starshard', note: 'Only found in the Deep. Nobody knows how it got down there.'},
  // what plain rocks give up
  stone: {name: 'Stone', plural: 'Stone', kind: 'mine', icon: 'm_stone', note: 'Good solid stone. Every builder in the valley wants more of it.'},
  coal: {name: 'Coal', plural: 'Coal', kind: 'mine', icon: 'm_coal', note: 'A black, dusty lump. Rook\'s forge will burn it, one day.'},
  glowcap: {name: 'Glowcap', plural: 'Glowcaps', kind: 'mine', icon: 'm_glowcap', note: 'A pale mushroom that glows softly in the dark. It grows at the foot of cave rocks.'},
  geode: {name: 'Geode', plural: 'Geodes', kind: 'mine', icon: 'm_geode', note: 'A round, heavy rock that rattles when you shake it. Crack it open to see what\'s inside.'},
  fernfossil: {name: 'Fern fossil', plural: 'Fern fossils', kind: 'mine', icon: 'm_fernfossil', note: 'A fern pressed into stone, older than anything in the valley.'},
  shellfossil: {name: 'Spiral shell', plural: 'Spiral shells', kind: 'mine', icon: 'm_shellfossil', note: 'A shell turned to stone. All of this was under the sea, once.'},
  fishfossil: {name: 'Fish fossil', plural: 'Fish fossils', kind: 'mine', icon: 'm_fishfossil', note: 'A little fish in stone, every bone still in place.'},
});
// where each comes from, for its card in the bag
const MN_WHERE = {
  stone: 'Plain rocks anywhere in the mine, under Mistpine Ridge. The bigger the rock, the more.',
  coal: 'Plain rocks, most of all in the Old Workings and the Ember Deep.',
  glowcap: 'At the foot of rocks in the Mossy Hollows and the Crystal Caves. Break the rock and it\'s yours.',
  geode: 'Plain rocks on any floor. What\'s inside depends on how deep you\'ve been.',
  fernfossil: 'Now and then in plain rocks in the Mossy Hollows.',
  shellfossil: 'Now and then in plain rocks in the Old Workings and the Crystal Caves.',
  fishfossil: 'Now and then in plain rocks in the Ember Deep and the Frost Vaults.',
};
function mnWhere(item) {
  if (MN_WHERE[item]) return MN_WHERE[item];
  if (item === 'starshard') return 'Gem rocks in the Deep, below floor 50, and once in a long while a geode.';
  const d = MN_DEPTHS.findIndex(D => D.ore === item || D.gem === item);
  return `${d >= 0 && MN_DEPTHS[d].gem === item ? 'Gem' : 'Sparkly'} rocks in ${d >= 0 ? MN_DEPTHS[d].name.replace(/^The /, 'the ') : 'the mine'}, floors ${d * 10 || 1} to ${d * 10 + 9}, under Mistpine Ridge.`;
}
Object.assign(SELL, {copper: 5, iron: 10, silver: 18, gold: 30, moonsteel: 50, quartz: 12, amber: 25, amethyst: 40, fireopal: 70, frostpearl: 90, starshard: 150,
  stone: 1, coal: 4, glowcap: 8, geode: 10, fernfossil: 40, shellfossil: 55, fishfossil: 75});
KINDS.splice(KINDS.findIndex(k => k[0] === 'keep'), 0, ['mine', 'From the mine']);

const mineS = () => save.mine || (save.mine = {pick: 0, deepest: 0, landings: [], seen: {}});
const mineOpen = () => !!(save && (save.mine && save.mine.open || save.rescued.length >= 3));
const MN = {swing: null, queue: null, chips: [], said: {}, up: false};
const mm = () => Z && Z.cave ? Z.mine : null;
const mnDepth = n => Math.floor(n / 10) % 5;
const mnRound = n => Math.floor(n / 50);       // 1 and on: the Deep
const mnLanding = n => n % 5 === 0;

// ------------------------------------------------------------------ a little seeded random, so a floor can be made again from its seed
function mnRandom(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const mnHash = (x, y, s = 0) => { let h = Math.imul(x * 374761393 + y * 668265263 + s * 2246822519, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

// ------------------------------------------------------------------ the floor maker
// A cave of walls and floor (a few rounds of the 4-5 rule on random fill, the biggest
// open part kept), the rope where she comes down, the ladder under a rock far from
// it, and rocks in clumps. A rock only goes down if the open floor stays all in one
// piece, so she can always walk anywhere that isn't rock.
function mnCave(R, TW, TH) {
  for (let tries = 0; tries < 30; tries++) {
    let m = new Uint8Array(TW * TH);
    const edge = (x, y) => x < 1 || y < 2 || x >= TW - 1 || y >= TH - 3;   // thick at the bottom: nothing to dig under the buttons
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) m[y * TW + x] = edge(x, y) ? MN_WALL : R() < .44 ? MN_WALL : MN_FLOOR;
    for (let k = 0; k < 5; k++) {
      const n = new Uint8Array(TW * TH);
      for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
        if (edge(x, y)) continue;
        let walls = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= TW || Y >= TH || m[Y * TW + X] === MN_WALL) walls++;
        }
        n[y * TW + x] = walls >= 5 ? MN_WALL : MN_FLOOR;
      }
      m = n;
    }
    // no walls one tile thick, standing alone in the open: they read as rocks
    for (let y = 2; y < TH - 3; y++) for (let x = 1; x < TW - 1; x++) {
      const i = y * TW + x;
      if (m[i] === MN_WALL && m[i - 1] && m[i + 1] && m[i - TW] && m[i + TW]) m[i] = MN_FLOOR;
    }
    const part = mnBiggest(m, TW, TH);
    let open = 0;
    for (let i = 0; i < m.length; i++) { if (m[i] && !part[i]) m[i] = MN_WALL; if (m[i]) open++; }
    if (open > TW * TH * .42 || tries === 29) return m;
  }
}
function mnBiggest(m, TW, TH) {
  const seen = new Int32Array(m.length).fill(-1);
  let best = -1, bestN = 0, id = 0;
  for (let s = 0; s < m.length; s++) {
    if (!m[s] || seen[s] >= 0) continue;
    const q = [s]; seen[s] = id;
    for (let k = 0; k < q.length; k++) {
      const i = q[k], x = i % TW;
      for (const j of [x > 0 ? i - 1 : -1, x < TW - 1 ? i + 1 : -1, i - TW, i + TW]) if (j >= 0 && j < m.length && m[j] && seen[j] < 0) { seen[j] = id; q.push(j); }
    }
    if (q.length > bestN) { bestN = q.length; best = id; }
    id++;
  }
  return Uint8Array.from(seen, v => v === best ? 1 : 0);
}
// how far every open tile is from tile s, walking (rocks in the way if `rocks` is given)
function mnSteps(m, TW, s, blocked) {
  const d = new Int32Array(m.length).fill(-1), q = [s];
  d[s] = 0;
  for (let k = 0; k < q.length; k++) {
    const i = q[k], x = i % TW;
    for (const j of [x > 0 ? i - 1 : -1, x < TW - 1 ? i + 1 : -1, i - TW, i + TW]) {
      if (j < 0 || j >= m.length || !m[j] || d[j] >= 0 || (blocked && blocked(j))) continue;
      d[j] = d[i] + 1; q.push(j);
    }
  }
  return d;
}

// The landing: a little camp, the same every time. # wall, . floor, R the rope,
// L the lantern, B Hazel's bench (two tiles), U the bucket lift (two tiles),
// > the ladder down, o a rock.
const MN_LANDING = [
  '################',
  '################',
  '######..R..#####',
  '####.........###',
  '###...........##',
  '##..L......BB..#',
  '##.............#',
  '#..............#',
  '#...o..........#',
  '#.........o....#',
  '#......UU......#',
  '#..............#',
  '##.............#',
  '##..o.......o.##',
  '##............##',
  '#.............##',
  '#..o....>......#',
  '#..............#',
  '##....o.....o.##',
  '###..........###',
  '################',
  '################',
  '################',
];

function mnBuild(n, seed) {
  const R = mnRandom(seed), depth = mnDepth(n), round = mnRound(n), landing = mnLanding(n);
  const pick = mineS().pick || 0;
  let TW, TH, tiles, rope, ladderAt = -1, things = [];
  const rocks = new Map();
  const hpOf = extra => Math.max(1, Math.min(5, 2 + Math.floor(depth / 2) + Math.min(round, 2) - pick + extra));
  // which shape: by the depth's odds, from those that suit
  const odds = MN_SHAPE_ODDS[depth];
  const pickShape = names => {
    let t = R() * names.reduce((a, n) => a + odds[MN_SHAPE_NAMES.indexOf(n)], 0);
    for (const n of names) if ((t -= odds[MN_SHAPE_NAMES.indexOf(n)]) < 0) return n;
    return names[0];
  };
  // which stone: it changes in patches across a floor, the first kind most of all
  const s5 = seed % 99991;
  const patch = (tx, ty) => {
    const X = tx / 4, Y = ty / 4, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0, h = (a, b) => mnHash(a, b, s5);
    const v = h(x0, y0) * (1 - fx) * (1 - fy) + h(x0 + 1, y0) * fx * (1 - fy) + h(x0, y0 + 1) * (1 - fx) * fy + h(x0 + 1, y0 + 1) * fx * fy;
    return v < .45 ? 0 : v < .68 ? 1 : 2;
  };
  const rock = (i, kind, item) => {
    const tx = i % TW, ty = Math.floor(i / TW), tier = kind === 'ore' ? depth : 0;
    const shape = pickShape(kind === 'gem' ? MN_WIDE : kind === 'ore' ? MN_SHAPE_NAMES.filter(n => MN_SHAPES[n].size) : MN_SHAPE_NAMES);
    const stone = patch(tx, ty), S = MN_STONES[depth][stone], size = MN_SHAPES[shape].size;
    const look = {shape, stone, cap: !!S[5] && R() < S[6], mush: 0, seed: Math.floor(R() * 4)};
    if (kind === 'stone' && (depth === 0 || depth === 2) && R() < (depth ? .05 : .1)) look.mush = R() < .5 ? 1 : 2;
    const hp = hpOf(kind === 'stone' ? size - 1 : kind === 'ore' ? 1 : 2);
    rocks.set(i, {i, tx, ty, kind, item, tier, hp, max: hp, look, size, shake: -9, ladder: false});
  };
  if (landing) {
    TW = MN_LANDING[0].length; TH = MN_LANDING.length;
    tiles = new Uint8Array(TW * TH);
    MN_LANDING.forEach((row, y) => {
      if (row.length !== TW) throw new Error(`landing row ${y} is ${row.length} wide`);
      [...row].forEach((ch, x) => {
        const i = y * TW + x;
        tiles[i] = ch === '#' ? MN_WALL : ch === '>' ? MN_HOLE : MN_FLOOR;
        if (ch === 'R') rope = i;
        if (ch === '>') ladderAt = i;
        if (ch === 'o') rock(i, 'stone');
        if (ch === 'L') things.push({id: 'lantern', tiles: [i], x: x * MN_T + 8, base: y * MN_T + 15});
        if (ch === 'B' && row[x - 1] !== 'B') things.push({id: 'bench', tiles: [i, i + 1], x: x * MN_T + 16, base: y * MN_T + 14});
        if (ch === 'U' && row[x - 1] !== 'U') things.push({id: 'lift', tiles: [i, i + 1], x: x * MN_T + 16, base: y * MN_T + 14});
      });
    });
  } else {
    TW = 18; TH = 36;
    tiles = mnCave(R, TW, TH);
    // the rope: near the top, hanging in front of a wall, with open floor below it
    const ok = i => tiles[i] && tiles[i + TW] && tiles[i + 2 * TW] && !tiles[i - TW] && tiles[i - 1] + tiles[i + 1] >= 1;
    let picks = [];
    for (let y = 2; y < TH * .4; y++) for (let x = 2; x < TW - 2; x++) if (ok(y * TW + x)) picks.push(y * TW + x);
    if (!picks.length) for (let i = 0; i < tiles.length; i++) if (tiles[i] && tiles[i + TW]) picks.push(i);
    rope = picks[Math.floor(R() * picks.length)];
    // room to land: the tiles round the foot of the rope are open
    const rx = rope % TW, ry = Math.floor(rope / TW);
    for (let y = ry; y <= ry + 2; y++) for (let x = rx - 1; x <= rx + 1; x++) if (x > 0 && x < TW - 1 && y < TH - 1) tiles[y * TW + x] = MN_FLOOR;
    const keep = mnBiggest(tiles, TW, TH);
    for (let i = 0; i < tiles.length; i++) if (tiles[i] && !keep[i]) tiles[i] = MN_WALL;
    const spawn = rope + TW, dist = mnSteps(tiles, TW, spawn);
    const near = i => Math.abs(i % TW - rx) <= 1 && Math.floor(i / TW) - ry >= -1 && Math.floor(i / TW) - ry <= 2;
    // rocks in clumps: a few centres, thicker near them
    const open = [];
    for (let i = 0; i < tiles.length; i++) if (tiles[i] && !near(i)) open.push(i);
    const centres = Array.from({length: 6 + Math.floor(R() * 4)}, () => open[Math.floor(R() * open.length)]);
    const thick = i => {
      let best = 0;
      for (const c of centres) { const dx = c % TW - i % TW, dy = Math.floor(c / TW) - Math.floor(i / TW); best = Math.max(best, Math.exp(-(dx * dx + dy * dy) / 10)); }
      return .14 + .62 * best;
    };
    const isRock = new Uint8Array(tiles.length);
    let openLeft = open.length + [...tiles.keys()].filter(i => tiles[i] && near(i)).length;
    const stillOne = i => {                   // would a rock here leave the open floor in one piece?
      isRock[i] = 1;
      const d = mnSteps(tiles, TW, spawn, j => isRock[j]);
      let n = 0;
      for (let j = 0; j < tiles.length; j++) if (d[j] >= 0) n++;
      if (n === openLeft - 1) { openLeft--; return true; }
      isRock[i] = 0;
      return false;
    };
    // the ladder first: somewhere well away from the rope
    const far = Math.max(...dist);
    const ladderPicks = open.filter(i => dist[i] >= far * .6);
    for (let k = 0; k < 40 && ladderAt < 0; k++) {
      const i = ladderPicks[Math.floor(R() * ladderPicks.length)];
      if (i !== undefined && stillOne(i)) ladderAt = i;
    }
    if (ladderAt < 0) ladderAt = open.find(i => stillOne(i));
    const order = open.slice().sort(() => R() - .5);
    for (const i of order) if (i !== ladderAt && R() < thick(i)) stillOne(i);
    for (let i = 0; i < tiles.length; i++) if (isRock[i]) rock(i, 'stone');
    rocks.get(ladderAt).ladder = true;
    // a few with ore, and a gem or two
    const plain = [...rocks.values()].filter(r => !r.ladder).sort(() => R() - .5);
    const nOre = 3 + Math.floor(R() * 4), nGem = R() < .25 ? 0 : R() < .7 ? 1 : 2;
    const D = MN_DEPTHS[depth];
    plain.slice(0, nOre).forEach(r => rock(r.i, 'ore', D.ore));
    plain.slice(nOre, nOre + nGem).forEach(r => rock(r.i, 'gem', round && R() < .25 ? 'starshard' : D.gem));
    rocks.get(ladderAt).ladder = true;
  }
  // how many rocks stand round the ladder now: most of them broken, and its crack of light shows
  const lx = ladderAt % TW, ly = Math.floor(ladderAt / TW);
  let around = 0;
  for (const r of rocks.values()) if (!r.ladder && Math.abs(r.tx - lx) <= 2 && Math.abs(r.ty - ly) <= 2) around++;
  return {n, seed, depth, round, landing, TW, TH, tiles, rocks, rope, ladderAt, things, around, aroundLeft: around, broke: 0,
          hint: landing, open: landing, sniffed: false};
}

// ------------------------------------------------------------------ the rocks
// Eight shapes (k outline, L light, B stone, b shade, d shadow; lit from the top
// left), each drawn in one of three kinds of stone a depth, with a few specks so no
// two look the same. Small ones break quicker, big ones take longer and give more.
const MN_SHAPES = {
  round: {size: 1, rows: [
    '....kkkkk.....',
    '..kkLLLBBkk...',
    '.kLLBBBBBBBk..',
    '.kLBBBBBBBBbk.',
    'kLBBBBBBBBBbbk',
    'kBBBBBBBBBBbbk',
    'kBBBBBBBBBbbbk',
    'kbBBBBBBBbbbdk',
    '.kbBBBBBbbbbk.',
    '.kdbbbbbbbbdk.',
    '..kkdddddddk..',
    '....kkkkkkk...']},
  low: {size: 1, rows: [
    '...kkkkkkk....',
    '..kLLLBBBBkk..',
    '.kLBBBBBBBBbk.',
    'kLBBBBBBBBBbbk',
    'kBBBBBBBBBBbbk',
    'kbBBBBBBBBbbbk',
    'kbbBBBBBBbbbdk',
    '.kdbbbbbbbbdk.',
    '..kkdddddddk..',
    '....kkkkkkk...']},
  cracked: {size: 1, rows: [
    '.....kkkk.....',
    '...kkLLBBkk...',
    '..kLLBBBBBbk..',
    '.kLBBBBBBBbbk.',
    '.kLBBkBBBBbbk.',
    'kLBBBBkBBBbbbk',
    'kBBBBBkBBBbbbk',
    'kbBBBBBkBbbbdk',
    'kbbBBBBkbbbbdk',
    '.kdbbbbbbbbdk.',
    '..kkdddddddk..',
    '....kkkkkkk...']},
  layered: {size: 1, rows: [
    '...kkkkkkkk...',
    '..kLLLBBBBBkk.',
    '.kLBBBBBBBBbbk',
    '.kbbbbbbbbbbdk',
    'kLBBBBBBBBBbbk',
    'kBBBBBBBBBbbdk',
    'kbbbbbbbbbbbdk',
    'kBBBBBBBBBbbdk',
    'kdbbbbbbbbbddk',
    '.kkkkkkkkkkkk.']},
  tall: {size: 2, rows: [
    '.....kkk....',
    '....kLBbk...',
    '....kLBbk...',
    '...kLBBbk...',
    '...kLBBbbk..',
    '..kLBBBBbk..',
    '..kLBBBBbbk.',
    '..kLBBBBbbk.',
    '.kLBBBBBBbk.',
    '.kLBBBBBBbbk',
    'kLBBBBBBBbbk',
    'kBBBBBBBBbbk',
    'kbBBBBBBbbdk',
    '.kdbbbbbbddk',
    '..kkkkkkkkk.']},
  pair: {size: 2, rows: [
    '..kkkkk.......',
    '.kLLBBBkk.....',
    'kLBBBBBBbk....',
    'kLBBBBBBbbk...',
    'kBBBBBBBbbk...',
    'kBBBBBBbbbdk..',
    'kbBBBBBbkkkkk.',
    'kbBBBBbkLLBBbk',
    'kdbBBbkLBBBBbk',
    '.kdbbbkBBBBbbk',
    '..kkddkbbbbddk',
    '....kkkkkkkkk.']},
  pebbles: {size: 0, rows: [
    '...kkkk.......',
    '..kLLBbk......',
    '.kLBBBbbk.kkk.',
    '.kBBBBbbkkLBbk',
    '.kbBBbbdkLBBbk',
    'kkkdddkkBBBbdk',
    'kLBbk.kdbbbddk',
    'kbbdk..kkkkkk.',
    '.kkk..........']},
  small: {size: 0, rows: [
    '...kkkk...',
    '.kkLLBBkk.',
    'kLLBBBBbbk',
    'kLBBBBBbbk',
    'kBBBBBbbdk',
    'kbBBBbbbdk',
    '.kddddddk.',
    '..kkkkkk..']},
};
const MN_SHAPE_NAMES = Object.keys(MN_SHAPES);
const MN_WIDE = ['round', 'low', 'cracked', 'layered', 'pair'];     // wide enough on top for a gem's crystals
// three kinds of stone in each depth: outline, light, stone, shade, shadow, and what settles on top
const MN_STONES = [
  [['#33282f', '#c3bcb0', '#9d968c', '#7c756d', '#625c56', 'moss', .3],
   ['#2e2a2c', '#b4b9a0', '#8e947d', '#727863', '#5a5f4f', 'moss', 1],
   ['#3a2e2c', '#d6ccb6', '#b3a78f', '#938873', '#776d5c']],
  [['#33272a', '#c5b7a1', '#a0927f', '#807463', '#665c4f'],
   ['#33231f', '#c8957a', '#a3705a', '#845a4a', '#68463b'],
   ['#26232a', '#95919a', '#75717a', '#5d5a63', '#48464e']],
  [['#2b2238', '#cdbde6', '#a593c4', '#8371a3', '#675785'],
   ['#1c2a2c', '#b0d6cf', '#84b3ab', '#66928b', '#4f746f'],
   ['#2f2a38', '#f4f2f7', '#d6d1df', '#b3adc0', '#938ca3']],
  [['#30201f', '#c5a79d', '#a08680', '#80665f', '#664f4a'],
   ['#1f1718', '#857472', '#625554', '#4e4344', '#3d3435'],
   ['#33241a', '#d4ae7e', '#b08b5e', '#8f6f4a', '#73583a']],
  [['#262c38', '#d3dde7', '#a6b2be', '#86929f', '#6b7682', 'snow', .3],
   ['#15181f', '#7d879b', '#596276', '#474e60', '#373d4c'],
   ['#2a3240', '#f4f8fc', '#dbe4ee', '#bcc8d6', '#9aa8b8', 'snow', 1]],
];
// how often each shape turns up, depth by depth (round, low, cracked, layered, tall, pair, pebbles, small)
const MN_SHAPE_ODDS = [
  [18, 14, 8, 8, 8, 12, 16, 16],
  [12, 12, 10, 22, 8, 12, 12, 12],
  [14, 10, 8, 8, 22, 12, 12, 14],
  [16, 12, 16, 10, 10, 12, 12, 12],
  [20, 16, 8, 10, 10, 12, 12, 12],
];
const MN_CAPS = {moss: ['#87a168', '#6a8650'], snow: ['#f6faff', '#dbe6f2']};
// a glowcap growing at the foot of a rock: break it and the glowcap's yours
const MN_MUSH = ['.kkk.', 'kRrrk', '.kSk.', '..k..'];
const MN_MUSH_PAL = {k: '#33402e', R: '#e2fbd2', r: '#9fd48a', S: '#efe8d8'};
// the ore showing in a rock: one big chunk, a smaller one and a glint, never side by side
const MN_NUGGET = {copper: ['#ffc896', '#e0864a', '#9e4e28'], iron: ['#eef0f4', '#b8704f', '#74402e'], silver: ['#ffffff', '#d6dee9', '#8a97ad'],
  gold: ['#fff4a8', '#f0be3c', '#a2721a'], moonsteel: ['#f2f6ff', '#93b2ff', '#4860bc']};
const MN_GLYPH = {big: ['.kkk.', 'kOOok', 'koqqk', '.kkk.'], tall: ['.k.', 'kOk', 'kqk', '.k.'], dot: ['Ok']};
// a fire opal doesn't grow crystals: it shows as a glossy oval in the stone, flecked like its bag icon
const MN_OPAL = ['.kkkkk.', 'kWOOOok', 'kOOyOok', 'kOoOrok', '.kkkkk.'];
const MN_OPAL_PAL = {W: '#fff0dc', O: '#ff8056', o: '#ce4e38', y: '#ff5c8c', r: '#ffd678'};
// a gem's crystals, standing up out of the top of the rock
const MN_CLUSTER = [
  '....k......',
  '...kOk.....',
  '...kOqk....',
  '.k.kOoqk...',
  'kOkkOoqk.k.',
  'kOqkOoqkkOk',
  'kOqkOoqkOqk',
];

const mnRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mnHex = (h, k) => '#' + mnRGB(h).map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join('');
function mnGrid(rows, pal, w, h, ox = 0, oy = 0, g = null) {
  const c = g ? null : document.createElement('canvas');
  if (c) { c.width = w; c.height = h; g = c.getContext('2d'); }
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(ox + x, oy + y, 1, 1); } }));
  return c;
}
// the colours of a rock's stone (a shade darker in the Deep)
function mnStone(depth, round, stone) {
  const s = MN_STONES[depth][stone], k = 1 - Math.min(round, 2) * .1;
  return {k: mnHex(s[0], k), L: mnHex(s[1], k), B: mnHex(s[2], k), b: mnHex(s[3], k), d: mnHex(s[4], k), cap: s[5], capOdds: s[6] || 0};
}
// a rock's picture, made once and kept: its shape and stone, specks, moss or snow,
// a glowcap, and the ore or crystals that say there's something in it
const MN_ROCK_ART = new Map();
function mnRockArt(depth, round, r) {
  const L = r.look, key = [depth, Math.min(round, 2), L.shape, L.stone, L.cap ? 1 : 0, L.mush, L.seed, r.kind, r.item || ''].join(':');
  let c = MN_ROCK_ART.get(key);
  if (c) return c;
  const rows = MN_SHAPES[L.shape].rows, w = rows[0].length, h = rows.length, P = mnStone(depth, round, L.stone);
  const g = rows.map(row => [...row].map(ch => ch === '.' ? null : P[ch]));
  const body = (x, y) => y >= 0 && y < h && x >= 0 && x < w && 'LBbd'.includes(rows[y][x]);
  const inside = (x, y) => body(x, y) && body(x + 1, y) && body(x - 1, y) && body(x, y + 1) && body(x, y - 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {             // specks
    if (rows[y][x] !== 'B' || !inside(x, y)) continue;
    const v = mnHash(x, y, L.seed * 31 + 7);
    if (v < .07) g[y][x] = P.b; else if (v < .1) g[y][x] = P.L;
  }
  if (L.cap) {                                                           // moss or snow along the top
    const [c1, c2] = MN_CAPS[P.cap];
    for (let x = 0; x < w; x++) {
      let top = 0;
      while (top < h && rows[top][x] === '.') top++;
      if (top >= h || top > h * .45) continue;
      const deep = 1 + (mnHash(x, 3, L.seed) < .55) + (P.cap === 'snow' && mnHash(x, 5, L.seed) < .3);
      for (let y = top + 1; y < Math.min(h, top + 1 + deep); y++) if (body(x, y)) g[y][x] = y === top + 1 ? c1 : c2;
    }
  }
  if (r.kind === 'ore') {                                                // chunks of ore
    const [O, o, q] = MN_NUGGET[r.item] || MN_NUGGET.copper, pal = {k: P.k, O, o, q}, got = [];
    const fits = (gl, x, y) => gl.every((row, dy) => [...row].every((ch, dx) => ch === '.' ||
      (body(x + dx, y + dy) && ('Ooq'.includes(ch) ? inside(x + dx, y + dy) : true))));
    for (const name of MN_SHAPES[L.shape].size === 2 || L.shape === 'round' || L.shape === 'cracked' ? ['big', 'tall', 'dot'] : ['big', 'dot']) {
      const gl = MN_GLYPH[name], gw = gl[0].length, gh = gl.length, spots = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (fits(gl, x, y)) spots.push([x, y, mnHash(x, y, L.seed * 13 + got.length)]);
      spots.sort((a, b) => a[2] - b[2]);
      for (const [x, y] of spots) {
        const cx = x + gw / 2, cy = y + gh / 2;
        if (!got.every(([a, b]) => Math.abs(cy - b) >= 2.5 && (Math.abs(cx - a) >= 3.5 || Math.abs(cy - b) >= 3.5))) continue;
        got.push([cx, cy]);
        gl.forEach((row, dy) => [...row].forEach((ch, dx) => { if (ch !== '.') g[y + dy][x + dx] = pal[ch]; }));
        break;
      }
    }
  }
  if (L.mush) {                                                          // a glowcap at its foot
    const ox = L.mush === 1 ? 0 : w - 5, oy = h - 4;
    MN_MUSH.forEach((row, dy) => [...row].forEach((ch, dx) => { if (ch !== '.') g[oy + dy][ox + dx] = MN_MUSH_PAL[ch]; }));
  }
  const opal = r.item === 'fireopal', gem = r.kind === 'gem' && !opal, top = gem ? 4 : 0;
  c = document.createElement('canvas'); c.width = w; c.height = h + top;
  const x2 = c.getContext('2d');
  g.forEach((row, y) => row.forEach((col, x) => { if (col) { x2.fillStyle = col; x2.fillRect(x, y + top, 1, 1); } }));
  if (gem) {                                                             // crystals standing up out of it
    const [o, O] = MN_ORE[r.item];
    mnGrid(MN_CLUSTER, {k: P.k, O, o, q: mnHex(o, .62)}, w, h + top, Math.floor((w - 11) / 2), 1, x2);
  }
  if (opal) mnGrid(MN_OPAL, {k: P.k, ...MN_OPAL_PAL}, w, h, Math.floor((w - 7) / 2), Math.max(1, Math.floor(h / 2) - 3), x2);   // opal sits in a seam, polished
  MN_ROCK_ART.set(key, c);
  return c;
}
// the props at a landing, and the rope (the same in every depth)
const MN_PROPS = (() => {
  const P = {k: '#33262c', w: '#a8784a', W: '#c99a62', d: '#7a5234', r: '#d8c39a', R: '#b39c72', m: '#8d929c', M: '#c3c8d0', y: '#ffd98a', Y: '#fff4c8', o: '#f0a050'};
  const lantern = mnGrid([
    '...kkkk...',
    '..kMMMMk..',
    '.kkkkkkkk.',
    '.kYyyyyYk.',
    '.kyYyyYyk.',
    '.kyyooyyk.',
    '.kYyyyyYk.',
    '.kkkkkkkk.',
    '...kddk...',
    '....kdk...',
    '....kwk...',
    '....kwk...',
    '....kwk...',
    '....kwk...',
    '....kdk...',
    '....kwk...',
    '....kwk...',
    '....kwk...',
    '...kkwkk..',
    '..kdwwwdk.',
    '..kkkkkkk.',
  ], P, 10, 21);
  const bench = mnGrid([
    '.kkkkkkkkkkkkkkkkkkkkkkkkk.',
    'kWWWWWWWWWWWWWWWWWWWWWWWWWk',
    'kwwwwwwwwwwwwwwwwwwwwwwwwwk',
    '.kkkkkkkkkkkkkkkkkkkkkkkkk.',
    '..kwk.................kwk..',
    '..kdk.................kdk..',
    '..kdk.................kdk..',
    '..kkk.................kkk..',
  ], P, 27, 8);
  const lift = mnGrid([
    'kkkkkkkkkkkkkkkkkkkkkkkkkkkk',
    'kWWWWWWWWWWWWWWWWWWWWWWWWWWk',
    'kkkkkkkkkkkkkMMkkkkkkkkkkkkk',
    '.kwk.......kMkkMk.......kwk.',
    '.kwk.......kMkkMk.......kwk.',
    '.kwk........kkkk........kwk.',
    '.kwk.........rk.........kwk.',
    '.kdk.........rk.........kdk.',
    '.kwk.........Rk.........kwk.',
    '.kwk.........rk.........kwk.',
    '.kwk.........rk.........kwk.',
    '.kwk.........Rk.........kwk.',
    '.kwk.........rk.........kwk.',
    '.kdk.......kkkkkk.......kdk.',
    '.kwk.....kkMMMMMMkk.....kwk.',
    '.kwk....kMk......kMk....kwk.',
    '.kwk....kkkkkkkkkkkk....kwk.',
    '.kwk....kWWWWWWWWWWk....kwk.',
    '.kwk....kwwwwwwwwwwk....kwk.',
    '.kwk....kMMMMMMMMMMk....kwk.',
    '.kwk....kwwwwwwwwwwk....kwk.',
    '.kwk....kWWWWWWWWWWk....kwk.',
    '.kwk.....kwwwwwwwwk.....kwk.',
    '.kdk......kkkkkkkk......kdk.',
    'kkwkk..................kkwkk',
    'kdddk..................kdddk',
    'kkkkk..................kkkkk',
  ], P, 28, 27);
  const rope = mnGrid([
    '..rk..', '..Rk..', '..rk..', '..rk..', '..Rk..', '..rk..', '..rk..', '..Rk..', '..rk..', '..rk..', '..Rk..', '..rk..',
    '..rk..', '..Rk..', '..rk..', '..rk..', '..Rk..', '..rk..', '..rk..', '..Rk..', '..rk..', '..rk..', '..Rk..', '..rk..',
    '..rk..', '..Rk..', '..rk..', '..rk..', '.kRk..', '.krRk.', 'kRrrRk', 'krkkrk', 'kRrrRk', '.kkkk.',
  ], P, 6, 34);
  const hole = mnGrid([
    '..kWk......kWk..',
    '..kwk......kwk..',
    '.kkwkkkkkkkkwkk.',
    'kDDwDDDDDDDDwDDk',
    'kDDWwwwwwwwwWDDk',
    'kDDwDDDDDDDDwDDk',
    'kDDwDDDDDDDDwDDk',
    'kDDWwwwwwwwwWDDk',
    'kDDwDDDDDDDDwDDk',
    'kDDwDDDDDDDDwDDk',
    '.kDWwwwwwwwwWDk.',
    '..kkkkkkkkkkkk..',
  ], {...P, D: '#140e14'}, 16, 12);
  return {lantern, bench, lift, rope, hole};
})();

// The ground: every tile painted once into a picture the size of the floor.
function mnGround(m) {
  const {TW, TH, tiles} = m, W = TW * MN_T, H = TH * MN_T, D = MN_DEPTHS[m.depth];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(W, H), px = img.data;
  const k = 1 - Math.min(m.round, 2) * .1;
  const col = h => mnRGB(h).map(v => v * k);
  const F = D.floor.map(col), PB = D.pebble.map(col), AC = D.accent.map(mnRGB), WL = Object.fromEntries(Object.entries(D.wall).map(([n, h]) => [n, col(h)]));
  const at = (tx, ty) => tx < 0 || ty < 0 || tx >= TW || ty >= TH ? MN_WALL : tiles[ty * TW + tx];
  const put = (x, y, rgb, mul = 1) => { const i = (y * W + x) * 4; px[i] = rgb[0] * mul; px[i + 1] = rgb[1] * mul; px[i + 2] = rgb[2] * mul; px[i + 3] = 255; };
  const s = m.seed;
  for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
    const wall = at(tx, ty) === MN_WALL;
    const up = at(tx, ty - 1), down = at(tx, ty + 1), left = at(tx - 1, ty), right = at(tx + 1, ty);
    for (let y = 0; y < MN_T; y++) for (let x = 0; x < MN_T; x++) {
      const X = tx * MN_T + x, Y = ty * MN_T + y;
      if (wall) {
        if (down !== MN_WALL) {                                  // the rock face, seen from the front
          const face = y >= 4;
          let c = y < 3 ? (mnHash(X >> 1, Y >> 1, s) < .5 ? WL.top : WL.alt) : y === 3 ? WL.rim : WL.face;
          if (face) {
            const band = (Y + (mnHash(tx, ty, s + 3) * 4 | 0)) % 5 === 0 && mnHash(X >> 2, Y, s + 5) < .7;
            if (band) c = WL.dark;
            else if ((Y % 5 === 1) && mnHash(X >> 1, Y, s + 6) < .4) c = WL.lite;
            if (mnHash(X, Y >> 2, s + 7) < .04) c = WL.dark;     // little cracks down the face
            if (y === MN_T - 1) c = WL.dark;
            if ((x === 0 && left === MN_WALL && at(tx - 1, ty + 1) === MN_WALL) || (x === MN_T - 1 && right === MN_WALL && at(tx + 1, ty + 1) === MN_WALL)) c = WL.dark;
          }
          put(X, Y, c);
        } else {                                                 // the top of the rock, in the dark
          let c = mnHash(X >> 1, Y >> 1, s) < .5 ? WL.top : WL.alt;
          if ((up !== MN_WALL && y === 0) || (left !== MN_WALL && x === 0) || (right !== MN_WALL && x === MN_T - 1)) c = WL.rim;
          put(X, Y, c);
        }
        continue;
      }
      // the floor: two tones in soft patches, a speck here and there
      const n = mnHash(X >> 2, Y >> 2, s + 11) * .6 + mnHash(X >> 1, Y >> 1, s + 12) * .4;
      let c = n < .55 ? F[0] : F[1];
      if (mnHash(X, Y, s + 13) < .035) c = F[2];
      let mul = 1;
      if (up === MN_WALL && y < 4) mul *= [.66, .76, .86, .94][y];              // shade under the wall
      if (left === MN_WALL && x < 2) mul *= [.82, .92][x];
      if (right === MN_WALL && x > MN_T - 3) mul *= [.92, .82][x - MN_T + 2];
      put(X, Y, c, mul);
    }
    if (wall) continue;
    // a pebble or two, and the depth's own touch: moss, sawdust, crystal chips, embers, frost
    const h = mnHash(tx, ty, s + 21);
    if (h < .3) {
      const x = tx * MN_T + 2 + Math.floor(mnHash(tx, ty, s + 22) * 11), y = ty * MN_T + 5 + Math.floor(mnHash(tx, ty, s + 23) * 9);
      put(x, y, PB[0]); put(x + 1, y, PB[0]); put(x, y + 1, PB[1]); put(x + 1, y + 1, PB[1]);
      if (h < .1) { put(x + 2, y + 1, PB[0]); put(x + 2, y + 2, PB[1]); put(x + 3, y + 2, PB[1]); }
    }
    const nearWall = up === MN_WALL || left === MN_WALL || right === MN_WALL || down === MN_WALL;
    if (mnHash(tx, ty, s + 31) < (nearWall ? .55 : .12)) {
      const n = 3 + Math.floor(mnHash(tx, ty, s + 32) * 5);
      for (let j = 0; j < n; j++) {
        const x = tx * MN_T + Math.floor(mnHash(tx * 7 + j, ty, s + 33) * 15), y = ty * MN_T + (up === MN_WALL ? 1 : 3) + Math.floor(mnHash(tx, ty * 7 + j, s + 34) * 12);
        put(x, y, AC[j % 3 === 0 ? 1 : 0]);
        if (m.depth === 0 || m.depth === 4) { put(Math.min(x + 1, tx * MN_T + 15), y, AC[0]); }   // moss and frost come in little tufts
      }
    }
  }
  g.putImageData(img, 0, 0);
  if (m.open && m.ladderAt >= 0) mnPaintHole(m, g);
  return c;
}
function mnPaintHole(m, g) {
  const tx = m.ladderAt % m.TW, ty = Math.floor(m.ladderAt / m.TW);
  g.drawImage(MN_PROPS.hole, tx * MN_T, ty * MN_T + 2);
}

// ------------------------------------------------------------------ a floor as a zone
function mnZone(m) {
  const {TW, TH, tiles, rocks, things} = m, W = TW * MN_T, H = TH * MN_T, per = MN_T / MN_C, GWm = TW * per, GHm = TH * per;
  const grid = [];
  const thingAt = new Set(things.flatMap(t => t.tiles));
  for (let cy = 0; cy < GHm; cy++) {
    let row = '';
    for (let cx = 0; cx < GWm; cx++) {
      const tx = Math.floor(cx / per), ty = Math.floor(cy / per), i = ty * TW + tx, sx = cx % per, sy = cy % per;
      let solid = tiles[i] === MN_WALL || rocks.has(i) || thingAt.has(i);
      // a little margin by the walls at her sides and below her, so she doesn't walk into them
      if (!solid && sx === 0 && tiles[i - 1] === MN_WALL) solid = true;
      if (!solid && sx === per - 1 && tiles[i + 1] === MN_WALL) solid = true;
      if (!solid && sy === per - 1 && tiles[i + TW] === MN_WALL) solid = true;
      row += solid ? '1' : '0';
    }
    grid.push(row);
  }
  const rx = m.rope % TW, ry = Math.floor(m.rope / TW);
  const spawn = [rx * MN_T + 8, (ry + 1) * MN_T + 9];
  const side = tiles[(ry + 1) * TW + rx - 1] ? -1 : 1;
  const entries = {start: {witch: spawn, pup: [spawn[0] + side * 14, spawn[1] + 4], dir: 'down'}};
  const lift = things.find(t => t.id === 'lift');
  if (lift) entries.lift = {witch: [lift.x, lift.base + 12], pup: [lift.x + 16, lift.base + 16], dir: 'down'};
  const D = MN_DEPTHS[m.depth];
  return {
    id: 'mine', name: 'The Mine', title: '', cave: true, mine: m, size: [W, H], screen: [W, H],
    areas: [[`Floor ${m.n}`]], cell: MN_C, grid, props: [], spots: [], exits: [], entries, sprites: {}, edge: '#100b10',
    motes: D.motes,
  };
}
const MN_BLANK = document.createElement('canvas');
function mnPrep(n, seed = (Math.random() * 2 ** 31) | 0) {
  const m = mnBuild(n, seed), z = mnZone(m);
  prepZone('mine', z, mnGround(m), MN_BLANK);
  m.ground = zones.mine.ground;
  return z;
}

// a sound, if sounds are on (the rest of the game's sounds hang off its functions in sfx.js)
const mnFX = (name, o) => { if (sfxOn() && FX[name]) try { FX[name](o); } catch (e) { console.error(e); } };

// ------------------------------------------------------------------ going down, coming up
function mineGo(n, entry = 'start') {
  mnPrep(n);
  MN.swing = MN.queue = null; MN.chips = [];
  travel({to: 'mine', entry});
}
function mineUp(how) {
  MN.up = how;
  MN.swing = MN.queue = null;
  travel({to: 'ridge', entry: 'cave'});
}
// at the cave mouth: down the ladder to the first floor, or the lift to a landing
function caveMouth() {
  if (!mineOpen()) return false;
  const S = mineS(), first = !S.open;
  S.open = 1; persist();
  const depthLine = n => `${MN_DEPTHS[mnDepth(n)].name}${mnRound(n) ? ' · the Deep' : ''}`;
  const rows = [`<button class="pick" data-mine="1">${img('m_' + MN_DEPTHS[0].ore, .6)}<div><b>Climb down</b><small>Floor 1 · ${depthLine(1)}</small></div></button>`]
    .concat(S.landings.slice().sort((a, b) => a - b).map(n => `<button class="pick" data-mine="${n}">${img('m_' + MN_DEPTHS[mnDepth(n)].ore, .6)}` +
      `<div><b>Hazel’s lift to floor ${n}</b><small>${depthLine(n)}</small></div></button>`)).join('');
  openSheet('mine', 'The mossy cave', 'm_' + MN_DEPTHS[0].ore,
    (first ? '<p class="lede">Just inside, an old pickaxe hangs on a peg by a ladder going down into the dark. A tag on it says: “Help yourself. R.”</p>'
           : '<p class="lede">Cool air breathes up from the dark.' + (S.landings.length ? ' Hazel’s bucket lift hangs over the shaft.' : '') + '</p>') +
    `<div class="picks">${rows}</div>` +
    (S.deepest ? `<p class="lede">Deepest floor so far: ${S.deepest}.</p>` : ''));
  $('#sheet-body').querySelectorAll('[data-mine]').forEach(el => el.addEventListener('click', () => {
    const n = +el.dataset.mine;
    closeSheet();
    mnFX('ladder');
    mineGo(n, n > 1 ? 'lift' : 'start');
  }));
  return true;
}
function mineEntered(id) {
  if (id === 'ridge' && MN.up) {
    const how = MN.up; MN.up = false;
    setTimeoutGame(() => bubble(how === 'lift' ? 'Up in Hazel’s bucket, creak by creak. Fresh air!' : 'Up the rope and out into the fresh air.', witch.x, witch.y - 60, 3), .5);
    return;
  }
  const m = mm();
  if (!m) return;
  const S = mineS(), was = S.deepest;
  if (m.n > S.deepest) S.deepest = m.n;
  if (m.landing && !S.landings.includes(m.n)) S.landings.push(m.n);
  persist();
  const D = MN_DEPTHS[m.depth];
  $('#title').innerHTML = `<b>Floor ${m.n}</b><span>${D.name}${m.round ? ' · the Deep' : ''}${m.landing ? '<br>a landing, with Hazel’s lift' : was && m.n > was ? '<br>deeper than ever' : ''}</span>`;
  show('#title', true);
  setTimeoutGame(() => show('#title', false), 2.6);
  if (m.landing && !S.said5) { S.said5 = 1; persist(); setTimeoutGame(() => toast('A landing', 'The lift at the cave mouth can bring you straight back here now.', 'm_' + D.ore), 2.8); }
}

// ------------------------------------------------------------------ tapping things down here
const mnTileAt = (m, x, y) => {
  const tx = Math.floor(x / MN_T), ty = Math.floor(y / MN_T);
  return tx < 0 || ty < 0 || tx >= m.TW || ty >= m.TH ? -1 : ty * m.TW + tx;
};
const mnCentre = (m, i) => [(i % m.TW) * MN_T + 8, Math.floor(i / m.TW) * MN_T + 8];
function mineTap(x, y) {
  const m = mm();
  if (!m) return false;
  // the rope up
  const [rx, ry] = mnCentre(m, m.rope);
  if (Math.abs(x - rx) < 9 && y > ry - 34 && y < ry + 10) {
    walkTo(rx, ry + 9, () => { witch.dir = 'up'; setTimeoutGame(() => mineUp('rope'), .25); });
    return true;
  }
  // the landing's lantern, bench and lift
  for (const t of m.things) {
    const [w, h] = t.id === 'lift' ? [30, 30] : t.id === 'bench' ? [28, 12] : [10, 22];
    if (Math.abs(x - t.x) < w / 2 + 3 && y > t.base - h - 3 && y < t.base + 5) { mnThing(t); return true; }
  }
  // the ladder down, once it's found
  if (m.open && Math.hypot(x - mnCentre(m, m.ladderAt)[0], y - mnCentre(m, m.ladderAt)[1] - 2) < 12) {
    const [lx, ly] = mnCentre(m, m.ladderAt);
    walkTo(lx, ly + 2, () => { witch.dir = 'down'; setTimeoutGame(() => { mnFX('ladder'); mineGo(m.n + 1); }, .25); });
    return true;
  }
  // a rock: the one under the tap, or the nearest within reach of the finger
  let r = m.rocks.get(mnTileAt(m, x, y + 2));
  if (!r) {
    let bd = 11;
    for (const q of m.rocks.values()) { const d = Math.hypot(x - (q.tx * MN_T + 8), y - (q.ty * MN_T + 9)); if (d < bd) { bd = d; r = q; } }
  }
  if (r) { mnDig(m, r); return true; }
  return false;
}
function mnThing(t) {
  const m = mm(), stand = [t.x, t.base + (t.id === 'lantern' ? 10 : 11)];
  walkTo(stand[0], stand[1], () => {
    witch.dir = 'up';
    if (t.id === 'lift') { bubble('Into Hazel’s old bucket, and up she goes.', witch.x, witch.y - 60, 2.2); setTimeoutGame(() => { mnFX('ladder'); mineUp('lift'); }, 1.1); return; }
    if (t.id === 'bench') { witch.dir = 'down'; bubble('A sit on Hazel’s bench. Down here, it’s quiet as snow.', witch.x, witch.y - 60, 3); hearts.push({x: witch.x, y: witch.y - 50, t: G.t}); return; }
    bubble(m.n === 5 ? 'Hazel’s lantern. Someone keeps it filled.' : 'Another of Hazel’s lanterns, still burning.', witch.x, witch.y - 60, 3);
  });
}
// The way to a rock: over open floor where it can, through other rocks where it
// must. She stands on the last open tile and breaks the first rock in the way,
// so a tap on a rock deep in a clump digs her way in, one rock at a time.
function mnRoute(m, target) {
  const {TW, tiles, rocks} = m, N = tiles.length, things = new Set(m.things.flatMap(t => t.tiles));
  let s = mnTileAt(m, witch.x, witch.y);
  if (s < 0 || !tiles[s] || rocks.has(s)) return null;
  const cost = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  cost[s] = 0;
  const open = [s];
  while (open.length) {
    let bi = 0;
    for (let k = 1; k < open.length; k++) if (cost[open[k]] < cost[open[bi]]) bi = k;
    const i = open.splice(bi, 1)[0];
    if (done[i]) continue;
    done[i] = 1;
    if (i === target) break;
    const x = i % TW;
    for (const j of [x > 0 ? i - 1 : -1, x < TW - 1 ? i + 1 : -1, i - TW, i + TW]) {
      if (j < 0 || j >= N || !tiles[j] || things.has(j) || done[j]) continue;
      const r = rocks.get(j), c = cost[i] + (r ? 3 + r.hp : 1);
      if (c < cost[j]) { cost[j] = c; came[j] = i; open.push(j); }
    }
  }
  if (came[target] < 0 && target !== s) return null;
  const path = [];
  for (let i = target; i >= 0; i = came[i]) { path.push(i); if (i === s) break; }
  path.reverse();
  const k = path.findIndex(i => rocks.has(i));
  if (k < 1) return null;
  return {stand: path[k - 1], rock: rocks.get(path[k])};
}
function mnDig(m, r) {
  const way = mnRoute(m, r.i);
  if (!way) { bubble('Can’t get to that one from here.', witch.x, witch.y - 60, 2); return; }
  const here = mnTileAt(m, witch.x, witch.y);
  if (here === way.stand && !witch.path.length) { mnSwing(way.rock); return; }
  const [cx, cy] = mnCentre(m, way.stand), dy = way.rock.ty - Math.floor(way.stand / m.TW);
  if (!walkTo(cx, cy + (dy < 0 ? 2 : dy > 0 ? -1 : 1), () => mnSwing(way.rock))) bubble('Can’t get to that one from here.', witch.x, witch.y - 60, 2);
}

// ------------------------------------------------------------------ the pickaxe
const MN_SWING = .36, MN_HIT = .17;
function mnSwing(r) {
  const m = mm();
  if (!m || !m.rocks.has(r.i)) return;
  if (MN.swing) { MN.queue = r; return; }
  faceToward(witch, r.tx * MN_T + 8 - witch.x, r.ty * MN_T + 10 - witch.y);
  witch.anim = `${witch.dir}_idle`;
  MN.swing = {r, t: G.t, hit: false, dir: witch.dir, flip: witch.flip};
}
function mnHit(m, r) {
  const pick = mineS().pick || 0, cx = r.tx * MN_T + 8, cy = r.ty * MN_T + 8;
  witch.patAt = G.t;
  if (r.kind === 'ore' && pick < r.tier) {
    mnFX('pick', {x: cx, y: cy, hard: true});
    mnChips(m, r, 3, true);
    r.shake = G.t;
    if (!MN.said[m.n + ':hard']) { MN.said[m.n + ':hard'] = 1; bubble(`Too hard for this old pickaxe. ${ITEMS[r.item].name} needs a better one.`, witch.x, witch.y - 60, 3.4); }
    return;
  }
  r.hp--;
  r.shake = G.t;
  mnFX('pick', {x: cx, y: cy});
  mnChips(m, r, 4);
  if (r.hp <= 0) mnBreak(m, r);
}
function mnBreak(m, r) {
  const cx = r.tx * MN_T + 8, cy = r.ty * MN_T + 9;
  m.rocks.delete(r.i);
  m.broke++;
  const zs = zones.mine, per = MN_T / MN_C, GWm = m.TW * per;
  if (zs && zs.Z === Z) for (let y = 0; y < per; y++) for (let x = 0; x < per; x++) {
    const cy2 = r.ty * per + y, cx2 = r.tx * per + x;
    // the margins by the walls stay
    const sx = x, sy = y, i = r.i;
    if ((sx === 0 && m.tiles[i - 1] === MN_WALL) || (sx === per - 1 && m.tiles[i + 1] === MN_WALL) || (sy === per - 1 && m.tiles[i + m.TW] === MN_WALL)) continue;
    zs.solid[cy2 * GWm + cx2] = 0;
  }
  mnFX('crumble', {x: cx, y: cy});
  mnChips(m, r, 12);
  const R = Math.random;
  if (r.kind === 'ore') { const n = 1 + (R() < .5) + (R() < .15); mnFind(r.item, n, cx, cy); }
  else if (r.kind === 'gem') mnFind(r.item, 1, cx, cy);
  else mnLoot(m, r, cx, cy);
  if (r.ladder) {
    m.open = true;
    mnPaintHole(m, m.ground.getContext('2d'));
    mnFX('sparkle', {x: cx, y: cy});
    hearts.push({x: cx, y: cy - 10, t: G.t});
    const S = mineS();
    if (!S.seen.ladder) { S.seen.ladder = 1; persist(); setTimeoutGame(() => toast('The ladder down!', 'Tap it to climb down to the next floor. The rope up stays where you came down.', 'm_' + MN_DEPTHS[m.depth].ore), .6); }
    else bubble('The ladder down!', witch.x, witch.y - 60, 1.8);
  } else if (!m.hint) {
    const lx = m.ladderAt % m.TW, ly = Math.floor(m.ladderAt / m.TW);
    if (Math.abs(r.tx - lx) <= 2 && Math.abs(r.ty - ly) <= 2) m.aroundLeft--;
    if (m.aroundLeft <= m.around * .4 || m.broke >= 16) mnReveal(m);
  }
}
function mnReveal(m) {
  if (m.hint) return;
  m.hint = true;
  const [x, y] = mnCentre(m, m.ladderAt);
  if (inView(x, y, -10)) mnFX('twinkle', {x, y});
}
// What a plain rock gives: a little stone (more from a big one), its glowcap if one
// grows there, and now and then one thing more, from its depth's table. Ore only
// comes out once her pickaxe is good enough for that depth.
const MN_LOOT = [
  {glowcap: 4, coal: 6, geode: 4, fernfossil: 1, ore: 5, gem: 1},           // the Mossy Hollows
  {coal: 14, coins: 8, geode: 5, shellfossil: 1, ore: 5, gem: 1},           // the Old Workings: old miners dropped things
  {geode: 9, glowcap: 2, coal: 6, shellfossil: 1, ore: 5, gem: 1},          // the Crystal Caves
  {coal: 16, geode: 6, coins: 4, fishfossil: 1, ore: 5, gem: .8},           // the Ember Deep
  {geode: 8, coal: 6, fishfossil: 1, ore: 5, gem: .8, glowcap: 3},          // the Frost Vaults
];
function mnRoll(T, R = Math.random) {
  let k = R() * Object.values(T).reduce((a, b) => a + b, 0);
  for (const [w, v] of Object.entries(T)) if ((k -= v) < 0) return w;
  return Object.keys(T)[0];
}
function mnLoot(m, r, cx, cy, R = Math.random) {
  const got = [], stone = r.size === 2 ? 1 + (R() < .4) : R() < (r.size ? .5 : .3) ? 1 : 0;
  if (stone) got.push(['stone', stone]);
  if (r.look.mush) got.push(['glowcap', 1]);
  const T = {none: m.round ? 42 : 60, ...MN_LOOT[m.depth]};
  if (m.round) T.starshard = .4;
  if ((mineS().pick || 0) < m.depth) delete T.ore;
  const w = mnRoll(T, R);
  if (w === 'coins') { const n = 2 + Math.floor(R() * 5) + m.depth * 2; coins(n, cx, cy - 6); mnFX('coins', {x: cx, y: cy}); got.push(['coins', n]); }
  else if (w !== 'none') got.push([w === 'ore' ? MN_DEPTHS[m.depth].ore : w === 'gem' ? MN_DEPTHS[m.depth].gem : w, 1]);
  got.forEach(([item, n], j) => item !== 'coins' && mnFind(item, n, cx + (j % 2 ? 4 : -2) * Math.min(j, 1), cy - j * 3));
  return got;
}
function mnFind(item, n, x, y) {
  gain(item, n, x, y - 6);
  const S = mineS();
  if (!S.seen[item]) { S.seen[item] = 1; persist(); setTimeoutGame(() => toast(`New: ${ITEMS[item].name.toLowerCase()}`, ITEMS[item].note, ITEMS[item].icon), .9); }
}
function mnChips(m, r, n, sparks) {
  const P = mnStone(m.depth, m.round, r.look.stone), cols = sparks ? ['#fff4c8', '#ffd98a'] : [P.L, P.B, P.b, P.d];
  if (r.kind !== 'stone' && !sparks) cols.push(...MN_ORE[r.item]);
  const cx = r.tx * MN_T + 8, cy = r.ty * MN_T + 8;
  for (let k = 0; k < n; k++) MN.chips.push({x: cx + (Math.random() - .5) * 8, y: cy + (Math.random() - .5) * 6, vx: (Math.random() - .5) * 60, vy: -20 - Math.random() * 40,
    floor: cy + 4 + Math.random() * 6, t: 0, life: .5 + Math.random() * .5, c: cols[k % cols.length]});
}

// ------------------------------------------------------------------ cracking a geode, from the bag
// What's inside depends on the deepest floor she's reached: quartz and copper from the
// start, then each depth's gem as she gets there, and a star shard once in a long while.
const MN_GEODE = [['quartz', 30, 0], ['copper', 15, 0], ['amber', 20, 10], ['amethyst', 15, 20], ['fireopal', 8, 30], ['frostpearl', 6, 40], ['starshard', 1, 50]];
function mnOpenGeode() {
  if (!has('geode')) return;
  take('geode', 1);
  const S = mineS(), T = Object.fromEntries(MN_GEODE.filter(g => (S.deepest || 0) >= g[2]).map(g => [g[0], g[1]]));
  const item = mnRoll(T), I = ITEMS[item], fresh = !S.seen[item];
  S.seen[item] = 1;
  gain(item, 1, witch.x, witch.y - 26);
  mnFX('crumble', {x: witch.x, y: witch.y});
  setTimeoutGame(() => mnFX('sparkle', {x: witch.x, y: witch.y}), .25);
  hearts.push({x: witch.x, y: witch.y - 34, t: G.t});
  openBag(has('geode') ? 'geode' : item);
  toast(fresh ? `New: ${I.name.toLowerCase()}` : `Inside: ${I.name.toLowerCase()}`, fresh ? I.note : 'It cracked clean in two, and there it was.', I.icon);
  return item;
}
const _itemDetailMine = itemDetail;
itemDetail = function (item) {
  const html = _itemDetailMine(item);
  return item === 'geode' && has('geode') ? html.replace(/<\/div><\/div>$/, '<p class="acts"><button class="btn sm" data-crack="1">Crack one open</button></p></div></div>') : html;
};
const _openBagMine = openBag;
openBag = function (sel) {
  _openBagMine(sel);
  const b = $('#sheet-body') && $('#sheet-body').querySelector('[data-crack]');
  if (b) b.addEventListener('click', e => { e.stopPropagation(); mnOpenGeode(); });
};

// ------------------------------------------------------------------ the pups
// Pika noses her way to the ladder's rock and gives a little "!"; Yuuki finds no soft earth (yet)
function mineSniff() {
  const m = mm();
  if (!m) return false;
  if (m.landing) { pawSay('Pika sniffs Hazel’s bench, approves, and sneezes.', 2.6); return true; }
  if (m.open) { pawSay('Pika looks at the ladder, then at you. Down we go?', 2.6); return true; }
  const [x, y] = mnCentre(m, m.ladderAt);
  const spot = nearestFree(x + 4, y + 14), path = spot && findPath(pupFrom(), spot);
  if (!path) { pawSay('Pika’s nose is twitching, but she can’t get there. Break a few rocks first.', 3); return true; }
  pup.mode = 'hint'; pup.path = []; pup.v = 0; pup.dir = 'side'; pup.flip = x > pup.x;
  pupLook('side_snuffle');
  mnFX('sniff', {x: pup.x, y: pup.y});
  setTimeoutGame(() => {
    if (pup.mode !== 'hint') return;
    pup.act = null; pup.hold = false; pup.path = path;
    pup.arrive = () => {
      G.bangUntil = G.t + 2;
      m.sniffed = true; mnReveal(m);
      faceToward(pup, x - pup.x, y - pup.y);
      mnFX('yip', {x: pup.x, y: pup.y});
      setTimeoutGame(() => { pup.mode = 'follow'; }, 2.2);
    };
  }, 1.2);
  return true;
}
function mineDig() {
  if (!mm()) return false;
  pawSay('All rock down here. Nothing soft for Yuuki to dig, yet.', 2.6);
  return true;
}

// ------------------------------------------------------------------ every frame
function mineTick(dt) {
  for (const c of MN.chips) {
    c.t += dt;
    if (c.y < c.floor || c.vy < 0) { c.vy += 240 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.y > c.floor) { c.y = c.floor; c.vy = 0; c.vx = 0; } }
  }
  MN.chips = MN.chips.filter(c => c.t < c.life);
  const m = mm(), s = MN.swing;
  if (!m || !s) return;
  if (witch.path.length || G.fade) { MN.swing = MN.queue = null; return; }      // she walked off
  const k = G.t - s.t;
  if (!s.hit && k >= MN_HIT) { s.hit = true; if (m.rocks.has(s.r.i)) mnHit(m, s.r); }
  if (k >= MN_SWING) {
    MN.swing = null;
    const next = MN.queue; MN.queue = null;
    if (next && m.rocks.has(next.i)) mnSwing(next);
  }
  // no ladder hint yet, and she's right beside it with nothing much around: it shows
  if (!m.hint && !m.around && Math.hypot(witch.x - mnCentre(m, m.ladderAt)[0], witch.y - mnCentre(m, m.ladderAt)[1]) < 40) mnReveal(m);
}
function mineItems(items, t) {
  const m = mm();
  if (!m) return;
  const cx = cam.x, cy = cam.y;
  for (const r of m.rocks.values()) {
    const x = r.tx * MN_T, y = r.ty * MN_T;
    if (x > cx + VW + 4 || x + 16 < cx - 4 || y > cy + VH + 20 || y + 16 < cy - 20) continue;
    items.push([y + 14, () => {
      const age = G.t - r.shake, sh = age < .14 ? Math.round(Math.sin(age * 90) * (r.hp > 0 ? 1 : 0)) : 0;
      const img = mnRockArt(m.depth, m.round, r);
      footShadow(x + 8, y + 14, Math.min(7, img.width / 2 - 1), 1.6, 0, .22);
      ctx.drawImage(img, q(x + 8 - Math.floor(img.width / 2) + sh), q(y + 16 - img.height - 1));
      if (r.kind !== 'stone' && ((t + r.i * .37) % 2.6) < .5) drawSparkle(x + 4 + (r.i * 5) % 7, y + 6 + (r.kind === 'gem' ? -3 : (r.i * 3) % 4), t * .9);
      if (r.ladder && m.hint) mnCrack(x, y, t, r);
      if (r.hp < r.max) mnCracks(x, y, r);
    }]);
  }
  const [rx, ry] = mnCentre(m, m.rope);
  items.push([ry + 6, () => ctx.drawImage(MN_PROPS.rope, q(rx - 3), q(ry + 8 - MN_PROPS.rope.height))]);
  for (const th of m.things) {
    const img = MN_PROPS[th.id];
    items.push([th.base, () => {
      footShadow(th.x, th.base, th.id === 'lantern' ? 4 : 13, 2, 0, .25);
      ctx.drawImage(img, q(th.x - img.width / 2), q(th.base + 1 - img.height));
      if (th.id === 'lift') {                                    // its bucket sways a little on the rope
        const sway = Math.round(Math.sin(t * 1.3) * .6);
        if (sway) { ctx.fillStyle = '#33262c'; ctx.fillRect(q(th.x - 6 + sway), q(th.base - 13), 1, 1); }
      }
    }]);
  }
  if (MN.swing) items.push([witch.y + (MN.swing.dir === 'up' ? -.1 : .1), () => mnPick(MN.swing, t)]);
}
// the crack of light on the ladder's rock: a thin bright seam, breathing
function mnCrack(x, y, t, r) {
  const rows = MN_SHAPES[r.look.shape].rows, w = rows[0].length, h = rows.length, ox = x + 8 - Math.floor(w / 2), oy = y + 15 - h;
  const a = .72 + .28 * Math.sin(t * 3.2), mid = Math.floor(w / 2), jog = [0, 0, -1, -1, 0, 1, 1, 0, 0, -1, 0, 1];
  const seam = [];
  for (let yy = 2; yy < h - 2; yy++) { const xx = mid + jog[yy % jog.length]; if ('LBbd'.includes(rows[yy][xx])) seam.push([xx, yy]); }
  ctx.globalAlpha = .7 * a; ctx.fillStyle = '#ffb44a';                          // warm light either side
  for (const [dx, dy] of seam) { ctx.fillRect(q(ox + dx - 1), q(oy + dy), 1, 1); ctx.fillRect(q(ox + dx + 1), q(oy + dy), 1, 1); }
  ctx.globalAlpha = a; ctx.fillStyle = '#fffbe6';                               // and a white-hot core
  for (const [dx, dy] of seam) ctx.fillRect(q(ox + dx), q(oy + dy), 1, 1);
  for (let k = 0; k < 3; k++) {                                                 // flecks of light drifting up out of it
    const u = (t * .55 + k / 3) % 1;
    ctx.globalAlpha = (1 - u) * .9; ctx.fillStyle = k ? '#ffe2a0' : '#fffbe6';
    ctx.fillRect(q(ox + mid + Math.sin(u * 6 + k * 2) * 2.5), q(oy + 1 - u * 12), 1, 1);
  }
  ctx.globalAlpha = 1;
}
// a broken-in look as it takes hits, only ever on the stone itself
function mnCracks(x, y, r) {
  const rows = MN_SHAPES[r.look.shape].rows, w = rows[0].length, h = rows.length, ox = x + 8 - Math.floor(w / 2), oy = y + 15 - h;
  const k = 1 - r.hp / r.max;
  ctx.fillStyle = 'rgba(40,28,36,.75)';
  const pts = [[5, 4], [6, 5], [6, 6], [7, 7], [9, 3], [10, 4], [4, 8], [3, 9], [8, 8], [9, 9]];
  for (let i = 0; i < Math.round(pts.length * k); i++) {
    const px = Math.round(pts[i][0] * (w - 1) / 13), py = Math.round(pts[i][1] * (h - 1) / 11);
    if (rows[py] && 'LBbd'.includes(rows[py][px])) ctx.fillRect(q(ox + px), q(oy + py), 1, 1);
  }
}
// The pickaxe in her hands, mid-swing: a handle and a head, plotted pixel by pixel
// along the angle of the swing, so it stays crisp at any angle.
function mnPick(s, t) {
  const k = Math.min(1, (G.t - s.t) / MN_HIT), back = Math.min(1, Math.max(0, (G.t - s.t - MN_HIT) / (MN_SWING - MN_HIT)));
  const ease = k * k;                                         // up, then down hard
  let a0, a1, px, py, fx = 1;
  if (s.dir === 'side') { fx = s.flip ? 1 : -1; px = witch.x + fx * 3; py = witch.y - 16; a0 = 115; a1 = -25; }
  else if (s.dir === 'down') { px = witch.x + 6; py = witch.y - 15; a0 = 100; a1 = -80; }
  else { px = witch.x + 6; py = witch.y - 17; a0 = -40; a1 = 95; }
  const ang = (a0 + (a1 - a0) * ease - back * 18 * Math.sign(a1 - a0)) * Math.PI / 180;
  const dx = Math.cos(ang) * fx, dy = -Math.sin(ang);
  const dot2 = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
  for (let i = 0; i <= 10; i++) dot2(px + dx * i, py + dy * i, i < 2 ? '#5a3a28' : '#9a6a40');
  const hx = px + dx * 10, hy = py + dy * 10, nx = -dy, ny = dx;        // the head, across the end of the handle
  for (let j = -5; j <= 5; j++) {                                      // a crescent: its points curve back toward her
    const a = Math.abs(j), bend = a * a / 12, x = hx + nx * j * fx - dx * bend, y = hy + ny * j * fx - dy * bend;
    if (a <= 3) dot2(x + dx, y + dy, '#4a505c');                          // thick in the middle, a dark back edge
    dot2(x, y, a === 5 ? '#f4f7fb' : a === 0 ? '#6d7480' : a >= 3 ? '#d4dae2' : '#a8b0bc');
  }
}
function drawMineFx(t) {
  if (!mm()) return;
  for (const c of MN.chips) {
    ctx.globalAlpha = Math.min(1, (c.life - c.t) * 4);
    ctx.fillStyle = c.c;
    ctx.fillRect(q(c.x), q(c.y), 1, 1);
  }
  ctx.globalAlpha = 1;
}
// The cave's light: dim, cooler the deeper she goes, and warm round her own lantern;
// daylight down the rope, the landing's lantern, and the ladder's crack of light.
function caveSky() {
  const m = Z.mine, D = MN_DEPTHS[m.depth], deep = Math.min(m.round, 2);
  const lx = witch.x, ly = witch.y - 14, mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const dark = mix(D.dark, [20, 16, 26], deep * .3), r1 = 46 - m.depth * 2 - deep * 4, r2 = 170 - m.depth * 10 - deep * 15;
  const g = ctx.createRadialGradient(lx, ly, r1, lx, ly, r2);
  g.addColorStop(0, `rgb(${D.tint})`); g.addColorStop(.55, `rgb(${mix(D.tint, dark, .55)})`); g.addColorStop(1, `rgb(${dark})`);
  ctx.fillStyle = g;
  ctx.fillRect(cam.x - 2, cam.y - 2, VW + 4, VH + 4);
  ctx.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, a, col) => {
    if (!inView(x, y, r)) return;
    const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
    gg.addColorStop(0, `rgba(${col},${a})`); gg.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const flick = .94 + .06 * Math.sin(G.t * 8.3) * Math.sin(G.t * 3.1);
  glow(lx, ly, 52, .09 * flick, '255,214,150');                                  // her own little light
  const [rx, ry] = mnCentre(m, m.rope);
  glow(rx, ry - 6, 30, .26, '226,238,255');                                       // the daylight down the shaft
  for (const th of m.things) if (th.id === 'lantern') glow(th.x, th.base - 16, 54, .42 * flick, '255,188,104');
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
  for (const r of m.rocks.values()) {                                             // what's in a rock shows as a little light
    if (r.kind === 'stone' && !r.look.mush) continue;
    const rows = MN_SHAPES[r.look.shape].rows, w = rows[0].length, h = rows.length, x = r.tx * MN_T + 8, y = r.ty * MN_T;
    if (!inView(x, y, 20)) continue;
    const pulse = Math.sin(G.t * 2.1 + r.i);
    if (r.kind === 'gem') glow(x, r.item === 'fireopal' ? y + 15 - h / 2 : y + 17 - h, 17, .2 + .06 * pulse, rgb(MN_ORE[r.item][1]));
    else if (r.kind === 'ore') glow(x, y + 15 - h / 2, 12, .13 + .03 * pulse, rgb(MN_ORE[r.item][1]));
    else glow(x - Math.floor(w / 2) + (r.look.mush === 1 ? 2 : w - 3), y + 13, 8, .16 + .04 * pulse, '190,250,170');
  }
  if (m.hint && m.rocks.has(m.ladderAt)) { const [x, y] = mnCentre(m, m.ladderAt); glow(x, y + 2, 22, .34 + .14 * Math.sin(G.t * 3.2), '255,228,170'); }
  if (m.open) { const [x, y] = mnCentre(m, m.ladderAt); glow(x, y + 4, 14, .1, '160,170,220'); }
  ctx.restore();
}

// ------------------------------------------------------------------ the sounds of it
// the pick on stone: a bright tink, a knock under it, grit
FX.pick = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now(), f = rr(1150, 1400) * (o.hard ? 1.35 : 1);
  SND.tone({t, f, f2: f * .9, glide: .05, type: 'triangle', d: .09, peak: .05 * k, pan, send: .45});
  SND.tone({t, f: f * 2.37, d: .04, peak: .012 * k, pan, send: .45});
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: 1600, q: 1.1, d: .05, peak: (o.hard ? .03 : .06) * k, pan, send: .35});
  SND.tone({t, f: 150, f2: 85, glide: .06, d: .09, peak: .07 * k, pan});
};
// a rock giving way: a crumble, and the bits skittering
FX.crumble = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 1000, f2: 400, d: .26, peak: .1 * k, pan, send: .4});
  SND.tone({t, f: 120, f2: 60, glide: .12, d: .16, peak: .09 * k, pan});
  for (let i = 0; i < 6; i++) SND.tone({t: t + .05 + i * rr(.03, .06), f: rr(700, 1300), f2: rr(400, 600), glide: .03, type: 'triangle', d: .035, peak: .02 * k, pan: pan + rr(-.2, .2), send: .4});
};
// down or up the ladder: creaks and wooden steps
FX.ladder = () => {
  const t = SND.now();
  for (let i = 0; i < 4; i++) {
    SND.tone({t: t + i * .17, f: rr(180, 230), f2: rr(120, 150), glide: .05, type: 'triangle', d: .07, peak: .05, send: .4});
    SND.hiss({kind: 'pink', t: t + i * .17, type: 'bandpass', f: 900, q: 1.2, d: .04, peak: .03, send: .3});
  }
};

// ------------------------------------------------------------------ hooking in
G.titled.push('mine');                                  // each floor shows its own name (mineEntered)
const _zoneEnteredMN = zoneEntered;
zoneEntered = function (id) { _zoneEnteredMN(id); mineEntered(id); };
window.EB = window.EB || {};
window.EB.mine = {go: (n, entry) => { mineS().open = 1; mnPrep(n); enterZone('mine', entry || 'start'); }, m: () => mm(), rocks: () => mm() && [...mm().rocks.values()],
                  dig: i => { const m = mm(), r = m && m.rocks.get(i); if (r) mnDig(m, r); }, sniff: () => mineSniff(), S: () => mineS()};
