'use strict';
// The mine, drawn. Each floor's ground is painted once into a picture the size of
// the floor (the floors are made fresh every time, so it's painted in code, pixel
// by pixel, from small hand-placed pieces):
//   the rock   walls with rounded, lumpy edges; where a wall stands over the floor
//              its face shows, a rubble of stones lit from above and darker at the
//              foot; behind the edge the top of the rock fades away into the dark;
//   the floor  earth in soft patches, shaded under the walls, with flat stones,
//              cracks and pebbles in it, and a patch of daylight under the rope.
// The Mossy Hollows (the first depth) are drawn with their own life: moss over the
// lips of the walls and in carpets on the floor, ferns and roots at the foot of the
// walls, puddles, little cave flowers, and shelf fungi that glow mint in the dark.
// The Old Workings (the second) are where the old miners dug: walls of cut stone
// held up by timber frames, miners' lanterns gone cold on the beams (she can light
// them again), rails along the long straight runs with old ore carts left on them,
// and planks, coal dust and dropped tools on the floor.
// The Crystal Caves (the third) glitter: walls of pale slate in columns, studded with
// amethyst and ice-blue crystal clusters that glow in the dark; floors of hexagonal
// column tops and crystal grit; still pools lit from underneath; and tall crystals
// that ring like glass bells when she taps them (ring them all, and they sing).
// The Ember Deep (the fourth) is warm: walls of red, ochre and dark basalt in wavy
// layers, with glowing seams that throw off sparks; dark ash floors with red clay,
// split plates and cracks that glow; obsidian chips; steam vents, cones of crusty
// rock that puff now and then (and when she taps them); and hot springs in cream
// terraces, steaming, where a soak mends one of her hearts once a floor.
// The Frost Vaults (the fifth) are cold and still: walls of blue-grey stone under a
// lip of snow, hung with icicles and furred with rime; snow banked against the walls
// and drifting over the floor, with patches of old blue ice between; frozen falls
// pouring stiff from under the snow, some holding a frost pearl she can chip out; and
// cracks in the roof where snow sifts down in a shaft of pale light onto a little heap
// (pat it, and she builds a snow pup with floppy ears and a pink bow).
// Also here: her pickaxe swing, and the ladder hole once it's open.
// Loaded after gloom.js; shares the page's globals.

const MA_FACE = 12;                                   // how tall a wall's face stands, in art pixels
const MA_B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const maBayer = (x, y) => MA_B4[(y & 3) * 4 + (x & 3)];
// smooth value noise, 0 to 1, in blobs about `sc` pixels across
function maNoise(x, y, sc, s) {
  const X = x / sc, Y = y / sc, x0 = Math.floor(X), y0 = Math.floor(Y);
  let fx = X - x0, fy = Y - y0;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const h = (a, b) => mnHash(a, b, s);
  return (h(x0, y0) * (1 - fx) + h(x0 + 1, y0) * fx) * (1 - fy) + (h(x0, y0 + 1) * (1 - fx) + h(x0 + 1, y0 + 1) * fx) * fy;
}
// the same noise with its lattice worked out once for a whole floor, so it's quick per pixel
function maField(W, H, sc, s) {
  const gw = Math.ceil(W / sc) + 3, gh = Math.ceil(H / sc) + 3, L = new Float32Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) L[y * gw + x] = mnHash(x - 1, y - 1, s);
  return (x, y) => {
    const X = x / sc, Y = y / sc, x0 = Math.floor(X), y0 = Math.floor(Y);
    if (x0 < -1 || y0 < -1 || x0 + 2 >= gw || y0 + 2 >= gh) return maNoise(x, y, sc, s);
    let fx = X - x0, fy = Y - y0;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const i = (y0 + 1) * gw + x0 + 1;
    return (L[i] * (1 - fx) + L[i + 1] * fx) * (1 - fy) + (L[i + gw] * (1 - fx) + L[i + gw + 1] * fx) * fy;
  };
}
// which of several tones a value falls in, dithered where it crosses from one to the next
function maBand(v, edges, x, y, soft = .05) {
  let b = 0;
  for (const e of edges) {
    if (v > e + soft) b++;
    else if (v > e - soft && (v - e + soft) / (2 * soft) > maBayer(x, y)) b++;
  }
  return b;
}
// how far every marked pixel is from an unmarked one (marked pixels start at a big number)
function maChamfer(d, W, H) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    let v = d[i];
    if (!v) continue;
    if (x > 0) v = Math.min(v, d[i - 1] + 1);
    if (y > 0) { v = Math.min(v, d[i - W] + 1); if (x > 0) v = Math.min(v, d[i - W - 1] + 1.41); if (x < W - 1) v = Math.min(v, d[i - W + 1] + 1.41); }
    d[i] = v;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x;
    let v = d[i];
    if (!v) continue;
    if (x < W - 1) v = Math.min(v, d[i + 1] + 1);
    if (y < H - 1) { v = Math.min(v, d[i + W] + 1); if (x < W - 1) v = Math.min(v, d[i + W + 1] + 1.41); if (x > 0) v = Math.min(v, d[i + W - 1] + 1.41); }
    d[i] = v;
  }
}

// ------------------------------------------------------------------ the colours of each depth
// floor: deep shade, shade, dark, mid, light. top of the rock: its lit rim, then
// darker and darker away from the edge. face: lip, light, mid, low, lower, gap, foot.
const MA_ART = [
  { // the Mossy Hollows: grey-violet stone, warm earth, moss everywhere it's damp
    floor: ['#544c45', '#655c51', '#776d5f', '#877d6c', '#978c79'],
    top: ['#5e5567', '#433b4c', '#373040', '#2b2533', '#211c28'],
    face: ['#958ba0', '#7d7489', '#686075', '#575066', '#4a4357', '#3a3446', '#2f2a39'],
    moss: ['#43553a', '#526443', '#63784e', '#7b9260', '#a3bd7c'],
    mossTop: ['#323f2e', '#3c4c34', '#4a5d3c'],
    root: ['#4e3a2e', '#6e523d', '#8c6c50'],
    water: ['#3a4450', '#4f5d6b', '#71839a', '#c4d4e2'],
    grass: ['#6f8f4a', '#90b05e', '#b4d07a'],
    fern: ['#3f5232', '#4f6b3a', '#6f9448', '#9cc062'],
    flower: ['#f6f0e4', '#d9cff2', '#ffe08e'],
    fungus: ['#effdde', '#b4e6bc', '#78b08c', '#4f6f5c'],
    life: true,
  },
  { // the Old Workings: warm cut sandstone, dusty floor, old timber and rails
    floor: ['#4e4238', '#605044', '#736151', '#85725f', '#988470'],
    top: ['#6a5448', '#4a3a33', '#3c2f2a', '#2f2522', '#241c1a'],
    face: ['#bf9f80', '#a6876b', '#8f735b', '#7a614d', '#685242', '#4d3d33', '#3b2e28'],
    wood: ['#33241e', '#5f4330', '#835d3d', '#a87b4f', '#c99d68'],
    rail: ['#3e3838', '#625b57', '#958e86', '#c9c2b9', '#94593d', '#6c3e2a'],
    sleeper: ['#3d2c24', '#4f392b', '#634733', '#7a5a3f'],
    coal: ['#2b2627', '#3d3637', '#5a5354'],
    grass: ['#7f7c4c', '#9d9962', '#bcb682'],
    works: true,
  },
  { // the Crystal Caves: blue-grey slate in columns, and crystals growing out of everything
    floor: ['#38374a', '#444357', '#515065', '#5f5e74', '#72718a'],
    top: ['#545174', '#322f48', '#28263c', '#1f1d30', '#171525'],
    face: ['#aaa6c6', '#8e8aae', '#787498', '#656283', '#55526f', '#3c3954', '#2d2b41'],
    // a crystal: outline, deep, mid, light, highlight, glint (amethyst, ice, rose)
    ame: ['#2e1d52', '#563796', '#7f55c4', '#a986e6', '#dac7fb', '#fbf6ff'],
    ice: ['#173848', '#2a6880', '#4199b0', '#78cbd8', '#c8f2f6', '#f6ffff'],
    rose: ['#4a2140', '#8a4a7c', '#c178aa', '#e5a8cc', '#fbe0ee', '#fff8fc'],
    pool: ['#132536', '#183a4e', '#1d5468', '#27768a', '#46a6b6', '#aee9f0'],
    grass: ['#6f8a7a', '#8aa898', '#a9c6b6'],
    crystal: true,
  },
  { // the Ember Deep: layered red rock with warm seams glowing through it, dark ash underfoot, steam and hot springs
    floor: ['#33212a', '#422b2f', '#513533', '#61423b', '#755247'],
    top: ['#73423a', '#3f2427', '#331d20', '#29161a', '#1f1114'],
    face: ['#d9a07a', '#c0805f', '#a3654f', '#8a5244', '#74433a', '#512c2c', '#3c2023'],
    // the layers of the faces, light to dark: red rock, ochre, dark basalt
    red: ['#c67a5a', '#a85f4a', '#8e4c40', '#763d36', '#5e302d'],
    ochre: ['#e6b578', '#cc985b', '#ae7a48', '#90613b', '#734b31'],
    basalt: ['#7a5a5a', '#62474a', '#4f393d', '#3f2d32', '#312328'],
    // a glowing seam: its dark edge, then hotter and hotter to the middle
    seam: ['#4a1a18', '#9c341c', '#e0602a', '#ffa448', '#ffe4a0'],
    // a hot spring: deep, blue, turquoise, milky, pale, a glint; and the crust round it: cream, sulphur, ochre, rust, dark rust
    spring: ['#1d4a5a', '#246c84', '#3895aa', '#68c2c6', '#a4e0d8', '#e8fbf4'],
    crust: ['#f2e8cc', '#e8cc72', '#d29e48', '#b06e38', '#82492e'],
    clay: ['#6a3c33', '#7b4a3d', '#8d5946'],                     // patches of red clay in the floor
    glass: ['#17121a', '#2c2433', '#5a5070', '#b4aacc'],          // chips of obsidian
    grass: ['#8a8058', '#a89c6a', '#c6b884'],
    ember: true,
  },
  { // the Frost Vaults: cold blue stone with snow along every lip and icicles under it, drifts banked against
    // the walls, frozen puddles, waterfalls frozen mid-tumble, and snow sifting down through cracks
    floor: ['#2c3448', '#37415a', '#434f6a', '#53607c', '#677591'],
    top: ['#5b6a8e', '#2e374c', '#252c3e', '#1d2232', '#151a26'],
    face: ['#d8e3f3', '#b1c1db', '#91a2c2', '#7787a9', '#636f93', '#454f72', '#333a58'],
    snow: ['#7584a8', '#97a7c8', '#b7c5e0', '#d6e1f2', '#eef4fc'],          // in shadow, to lit
    ice: ['#1f3a62', '#2e5a8c', '#4580b4', '#77aed6', '#b4dcf0', '#effbff'],  // a frozen fall: deep, to a glint
    floe: ['#24364f', '#304a6a', '#3d5d80', '#577a9e', '#86a8c4', '#cfe3f0'], // a frozen puddle, duller
    pearl: ['#b8c8e6', '#e6eeff', '#ffffff'],
    grass: ['#8a9cb4', '#a6b8cc', '#c4d4e4'],
    frost: true,
  },
];
function maArt(depth) {
  if (MA_ART[depth]) return MA_ART[depth];
  const D = MN_DEPTHS[depth], w = D.wall, sh = mnHex;
  return MA_ART[depth] = {
    floor: [sh(D.floor[1], .6), sh(D.floor[1], .78), D.floor[1], D.floor[0], D.floor[2]],
    top: [w.rim, w.alt, w.top, sh(w.top, .8), sh(w.top, .64)],
    face: [w.rim, w.lite, w.face, w.dark, sh(w.dark, .88), sh(w.dark, .74), sh(w.dark, .62)],
    accent: D.accent, pebble: D.pebble, life: false,
  };
}

// ------------------------------------------------------------------ little pieces, placed by hand
// letters pick colours from the depth's art (see maStamp); '.' is left alone
const MA_BITS = {
  fern: [                                          // at the foot of a wall, its fronds leaning out
    '....a.....a...',
    '...aG....aG...',
    '..aG.a..aG..a.',
    '.aG.aG.aGG.aG.',
    'aG.aG.gGg.aG..',
    '.g.gGgGGgaG.g.',
    '...gdgGgdg....',
    '....ddgdd.....',
  ],
  fern2: [
    '...a....a..',
    '..aG...aG..',
    '.aG.a.aG.a.',
    'aG.aGgG.aG.',
    '.g.gGGGgg..',
    '...dgGgd...',
    '....ddd....',
  ],
  clover: ['a.a', 'GaG', '.g.'],
  sprout: ['.a', 'aG', 'g.'],
  tuft: ['a.a.', 'Ga.a', 'gGGg'],
  flower: ['.W.', 'WyW', '.Wg', '..g'],
  flower2: ['.V..', 'VyV.', '.Vg.', '..g.'],
  shelf: ['.FFF.', 'FfffF', '.mmm.', '..s..'],      // shelf fungus on a wall's face, glowing a little
  shelf2: ['..FF..', '.FffF.', '..mm..', 'FF....', 'ffF...', 'mm....'],
  pebbles: ['.L..', 'LBd.', '.dLd', '..dd'],
  flat: ['.LLL.', 'LBBBL', 'dBBBd', '.ddd.'],          // a flat stone set in the earth
  flat2: ['.LL..', 'LBBL.', 'dBBBL', '.dddd'],
  // the Old Workings: a loose plank or two, lumps of coal, a broken pick head, a couple of nails
  plank: ['.kkkkkkkkk.', 'kWWWWwWWWWk', 'kwwdwwwwdwk', '.kkkkkkkkk.'],
  plank2: ['......kkkk..', '...kkkWWWk..', '.kkWWWwwdk.k', 'kWWwwdwkkkWk', 'kwdwwkkWWwwk', '.kkkkWwwdwk.', '....kkkkkk..'],
  coal: ['.c.C', 'cCc.', '.cc.'],
  coal2: ['..cC.', '.cCCc', 'cc.c.'],
  pickhead: ['.n.....', 'nIn....', '.nIIIn.', '..nnnIn', '......n'],
  nails: ['n..', '.n.', '...', '..n'],
  // the Ember Deep: chips of black glass, and a steam vent
  glass: ['.k..', 'kaGk', 'kGgk', '.kk.'],
  glass2: ['..k.', '.kak', 'kGgk', 'kggk', '.kk.'],
  // the Frost Vaults: spikes of ice growing up from the floor at the foot of a wall, and a clump of snow
  shard: ['..a....', '..a....', '.aG..a.', '.aG..a.', '.aGgaGg', 'aGgdaGg', 'dddd.dd'],
  shard2: ['...a..', '.a.a..', '.aaGa.', 'aGaGg.', 'aGgGgd', 'ddddd.'],
  clump: ['.aaa.', 'aaGaa', 'GGggd', '.ddd.'],
};

// ------------------------------------------------------------------ crystals
// One crystal, pointing up from (bx, by): w wide inside its outline, h tall, leaning
// `lean` pixels a row. set(x, y, k) paints it: k is 0 outline, 1 its dark right face,
// 2 its middle, 3 its lit left face, 4 the light along its left edge, 5 a glint.
function maPrism(set, bx, by, h, w, lean) {
  const inside = new Map();
  for (let r = 0; r < h; r++) {
    const top = h - 1 - r, c = bx + Math.round(lean * r), y = by - r;
    let a = c, b = c + w - 1;
    const steps = w >= 5 ? [[2, 2], [2, 2], [1, 3], [1, 3]] : w === 4 ? [[2, 2], [1, 2]] : w === 3 ? [[1, 1], [1, 1]] : [[0, 1]];
    const tipLen = Math.min(steps.length, Math.max(1, h - 2));
    if (top < tipLen) { const st = steps[top === 0 ? 0 : steps.length - tipLen + top]; a = c + st[0]; b = c + st[1]; }
    const mid = c + (w - 1) / 2;
    for (let x = a; x <= b; x++) {
      const k = x - c;
      let v;
      if (r === 0 && h > 3) v = k === 0 ? 2 : 1;
      else if (top < tipLen) v = x <= mid ? 4 : 2;
      else if (k === 0) v = top === tipLen && h >= 6 ? 5 : top < h * .55 ? 4 : 3;
      else if (k === w - 1) v = 1;
      else if (k === 1 && w >= 4) v = 3;
      else v = 2;
      inside.set(x + ',' + y, [x, y, v]);
    }
  }
  const edge = new Map();
  for (const [x, y] of inside.values()) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]]) {
    const key = (x + dx) + ',' + (y + dy);
    if (!inside.has(key) && y + dy <= by) edge.set(key, [x + dx, y + dy]);
  }
  for (const [x, y] of edge.values()) set(x, y, 0);
  for (const [x, y, v] of inside.values()) set(x, y, v);
}
// A cluster of them: a tall one at the back, smaller ones leaning out either side
// and sometimes a little one in front. v (0 to 1) picks the variation.
function maCluster(set, bx, by, size, v) {
  const wm = size >= 9 && v < .55 ? 4 : 3;
  maPrism(set, bx - 1, by, size, wm, (v - .5) * .24);
  if (size >= 5) maPrism(set, bx - 4, by + 1, Math.max(3, Math.round(size * (.45 + v * .2))), 3, -.36 - v * .1);
  if (size >= 6) maPrism(set, bx + wm - 1, by + 1, Math.max(3, Math.round(size * (.75 - v * .2))), 3, .34 + v * .12);
  if (size >= 9 && v > .45) maPrism(set, bx + 1, by + 2, Math.max(3, Math.round(size * .35)), 2, .1);
}
const MA_GLOW = {ame: '186,140,255', ice: '140,226,255', rose: '255,170,220'};

// ------------------------------------------------------------------ the ground
function mnGround(m) {
  const {TW, TH, tiles} = m, W = TW * MN_T, H = TH * MN_T, A = maArt(m.depth), s = m.seed % 100003;
  const dim = 1 - Math.min(m.round, 2) * .1;
  const C = h => mnRGB(h).map(v => v * dim);
  const F = A.floor.map(C), T = A.top.map(C), FC = A.face.map(C);
  const MO = A.moss && A.moss.map(C), MT = A.mossTop && A.mossTop.map(C);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(W, H), px = img.data;
  const put = (i, rgb) => { const j = i * 4; px[j] = rgb[0]; px[j + 1] = rgb[1]; px[j + 2] = rgb[2]; px[j + 3] = 255; };
  const isWall = (tx, ty) => tx < 0 || ty < 0 || tx >= TW || ty >= TH || tiles[ty * TW + tx] === MN_WALL;
  m.glows = []; m.lamps = []; m.twinkles = [];
  const N = (sc, k) => maField(W, H, sc, s + k);
  const nWob = N(3, 1), nMoss = N(13, 21), nMoss2 = N(5, 22), nTop = N(7, 3), nBould = N(3, 44), nEarth = N(11, 11), nEarth2 = N(4, 12), nMossIn = N(2.5, 23);
  const nCoal = A.works ? N(16, 61) : null, nCoal2 = A.works ? N(4, 62) : null, nHex = A.crystal ? N(19, 171) : null;
  const CD = A.works ? F.map(c => c.map((v, k) => v * .55 + C(A.coal[1])[k] * .45)) : null;     // floor with coal dust in it
  const CX = A.crystal ? {ame: A.ame.map(C), ice: A.ice.map(C), rose: A.rose.map(C)} : null;
  const EM = A.ember ? {red: A.red.map(C), ochre: A.ochre.map(C), basalt: A.basalt.map(C), seam: A.seam.map(C), clay: A.clay.map(C), crust: A.crust.map(C)} : null;
  const nPlate = A.ember ? N(17, 211) : null, nAsh = A.ember ? N(15, 212) : null, nAsh2 = A.ember ? N(4, 213) : null;
  const SN = A.frost ? A.snow.map(C) : null, IC = A.frost ? A.ice.map(C) : null, FL = A.frost ? A.floe.map(C) : null;
  const nSnow = A.frost ? N(18, 301) : null, nSnow2 = A.frost ? N(5, 302) : null, nIce = A.frost ? N(17, 303) : null;
  // the Frost Vaults' lips: snow one to three pixels deep, and under it, here and there, an icicle
  const frLip = (xx, row) => 1 + Math.floor(maNoise(xx, row * 16, 3, s + 304) * 2.99);
  const frIcicle = (xx, row, fh) => mnHash(xx, row, s + 305) < .5 && maNoise(xx, row * 7, 5, s + 306) > .42
    ? Math.max(0, Math.min(2 + Math.floor(mnHash(xx, row, s + 307) * 5), fh - frLip(xx, row) - 3)) : 0;
  // the Ember Deep's layers: down each row of faces, a run of layers two to five pixels thick
  const LAY = new Map(), emLayers = row => {
    if (LAY.has(row)) return LAY.get(row);
    const out = [];
    for (let li = row * 12; out.length < MA_FACE + 8; li++) { const th = 2 + Math.floor(mnHash(li, 1, s + 206) * 4); for (let p = 0; p < th; p++) out.push([li, p, th]); }
    LAY.set(row, out); return out;
  };

  // 1. which pixels are rock: the tiles, with their corners rounded off (outside
  // corners cut, inside corners filled), then a pixel's worth of lumps along the edges
  const S = new Uint8Array(W * H);
  for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
    const wall = isWall(tx, ty), corners = [];
    for (const sy of [-1, 1]) for (const sx of [-1, 1]) {
      const a = isWall(tx + sx, ty), b = isWall(tx, ty + sy);
      if (wall && !a && !b) corners.push([sx, sy, sy > 0 ? 6 : 5, 0]);
      if (!wall && a && b) corners.push([sx, sy, 4, 1]);
    }
    for (let y = 0; y < MN_T; y++) for (let x = 0; x < MN_T; x++) {
      let v = wall ? 1 : 0;
      for (const [sx, sy, R, to] of corners) {
        const cx = sx < 0 ? x : MN_T - 1 - x, cy = sy < 0 ? y : MN_T - 1 - y;
        if (cx < R && cy < R) { const dx = R - cx - .5, dy = R - cy - .5; if (dx * dx + dy * dy > R * R) v = to; }
      }
      S[(ty * MN_T + y) * W + tx * MN_T + x] = v;
    }
  }
  const sol = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 1 : S[y * W + x];
  {
    const S0 = S.slice(), s0 = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 1 : S0[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, n4 = s0(x - 1, y) + s0(x + 1, y) + s0(x, y - 1) + s0(x, y + 1);
      if (S0[i] && n4 < 4 && nWob(x, y) < .3) S[i] = 0;
      else if (!S0[i] && n4 > 0 && nWob(x, y) > .72) S[i] = 1;
    }
    for (let k = 0; k < 2; k++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, n4 = sol(x - 1, y) + sol(x + 1, y) + sol(x, y - 1) + sol(x, y + 1);
      if (S[i] && n4 <= 1) S[i] = 0; else if (!S[i] && n4 >= 3) S[i] = 1;
    }
  }

  // 2. the faces: in every column, the rock just above the floor, up to MA_FACE tall
  const FY = new Int8Array(W * H).fill(-1), FH = new Uint8Array(W * H), FB = new Int16Array(W * H);
  for (let x = 0; x < W; x++) {
    let y = 0;
    while (y < H) {
      if (!S[y * W + x]) { y++; continue; }
      const top = y;
      while (y < H && S[y * W + x]) y++;
      if (y >= H) break;
      const bot = y - 1, len = bot - top + 1;
      const f0 = Math.max(top + (len > MA_FACE + 1 ? 0 : len > 6 ? 1 : 0), bot - MA_FACE + 1);
      for (let yy = f0; yy <= bot; yy++) { const i = yy * W + x; FY[i] = yy - f0; FH[i] = bot - f0 + 1; FB[i] = bot; }
    }
  }

  // 3. how far into the rock each bit of top is, and how far each bit of floor is from rock
  const dT = new Float32Array(W * H), dF = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) { dT[i] = S[i] && FY[i] < 0 ? 1e6 : 0; dF[i] = S[i] ? 0 : 1e6; }
  maChamfer(dT, W, H); maChamfer(dF, W, H);

  // the stones of the faces: two courses, each a run of stones of different widths
  const runs = (n, lo, hi, R) => { const a = new Int16Array(n), b = new Int16Array(n), id = new Int16Array(n); let x = -Math.floor(R() * hi), k = 0;
    while (x < n) { const w = lo + Math.floor(R() * (hi - lo + 1)); for (let j = Math.max(0, x); j < Math.min(n, x + w); j++) { a[j] = x; b[j] = x + w; id[j] = k; } x += w; k++; } return {a, b, id}; };
  const R = mnRandom(s * 7 + 3), CO0 = runs(W + 80, 4, 8, R), CO1 = runs(W + 80, 5, 10, R);
  const CW0 = runs(W + 80, 8, 14, R), CW1 = runs(W + 80, 7, 12, R);      // the Old Workings' cut blocks, bigger and squarer
  const CC = runs(W + 80, 5, 9, R);                                        // the Crystal Caves' slate columns
  const mossy = !!MO;
  const faceBelow = (x, y) => { for (let k = 1; k <= 3; k++) { const j = (y + k) * W + x; if (y + k < H && FY[j] >= 0) return true; } return false; };
  // where moss grows on the floor: soft cushions, mostly along the walls and into the corners
  const MM = new Uint8Array(W * H);
  if (mossy) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (S[i]) continue;
      const v = nMoss(x, y) * .72 + nMoss2(x, y) * .28 + Math.max(0, 22 - dF[i]) / 22 * .2;
      MM[i] = v > .7 ? 1 : 0;
    }
    for (let k = 0; k < 2; k++) {                                   // smooth off the ragged bits
      const M0 = MM.slice();
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (S[i]) continue;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += M0[i + dy * W + dx];
        MM[i] = n >= 5 ? 1 : 0;
      }
    }
  }
  const mossAt = (x, y) => x >= 0 && y >= 0 && x < W && y < H && MM[y * W + x] === 1;
  // where snow lies on the floor (drifts, banked up against the walls) and where puddles have frozen
  const SNW = new Uint8Array(A.frost ? W * H : 0), ICE = new Uint8Array(A.frost ? W * H : 0);
  if (A.frost) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (S[i]) continue;
      const v = nSnow(x, y) * .8 + nSnow2(x, y) * .12 + Math.max(0, 12 - dF[i]) / 12 * .4;      // banked up against the walls, and a few drifts out in the open
      SNW[i] = v > .74 ? 1 : 0;
      ICE[i] = v < .55 && dF[i] > 6 && nIce(x, y) > .77 ? 1 : 0;
    }
    for (const MK of [SNW, ICE]) for (let k = 0; k < 2; k++) {
      const M0 = MK.slice();
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (S[i]) continue;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += M0[i + dy * W + dx];
        MK[i] = n >= 5 ? 1 : 0;
      }
    }
    for (let i = 0; i < W * H; i++) if (SNW[i]) ICE[i] = 0;
  }

  // 4. paint every pixel
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (S[i] && FY[i] < 0) {                                       // the top of the rock
      const rim = !sol(x - 1, y) || !sol(x + 1, y) || !sol(x, y - 1) || !sol(x, y + 1);
      const d = dT[i], nearFloor = dF[i] === 0 && rim;
      let col = null;
      if (d < 8 && !faceBelow(x, y)) {                              // a rim of cobbles round the edge
        const cs = 5, gx = Math.floor(x / cs), gy = Math.floor(y / cs);
        let d1 = 99, d2 = 99, cx = 0, cy = 0, cid = 0;
        for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
          const X = gx + k, Y = gy + j, ax = (X + .2 + mnHash(X, Y, s + 45) * .6) * cs, ay = (Y + .2 + mnHash(X, Y, s + 46) * .6) * cs;
          const dd = Math.hypot(x + .5 - ax, y + .5 - ay);
          if (dd < d1) { d2 = d1; d1 = dd; cx = ax; cy = ay; cid = X * 977 + Y; } else if (dd < d2) d2 = dd;
        }
        const ci = Math.min(H - 1, Math.max(0, Math.round(cy))) * W + Math.min(W - 1, Math.max(0, Math.round(cx)));
        if (dT[ci] < 3.2 && !faceBelow(Math.round(cx), Math.round(cy))) {
          const green = mossy && mnHash(cid, 3, s + 47) < .3, snowy = A.frost && mnHash(cid, 3, s + 47) < .65;
          const P3 = green ? [MO[3], MO[2], MO[1], MO[0]] : snowy ? [SN[4], SN[3], SN[2], SN[0]] : [FC[1], FC[2], FC[3], FC[5]];
          const rel = (x + .5 - cx) + (y + .5 - cy);
          col = d2 - d1 < 1.1 ? P3[3] : rel < -1.6 ? P3[0] : rel > 1.4 ? P3[2] : P3[1];
        }
      }
      if (!col) {
        const v = d + (nTop(x, y) - .5) * 5;
        col = T[1 + Math.min(3, maBand(v, [7, 14, 24], x, y, 1.5))];
        if (v < 14 && nBould(x, y) > .74) col = v < 7 ? T[0] : T[1];         // the tops of boulders, back in the dark
      }
      put(i, col);
      continue;
    }
    if (S[i]) {                                                    // a face
      const fy = FY[i], fh = FH[i], row = Math.floor((FB[i] + 1) / MN_T), xx = x + Math.floor(mnHash(row, 7, s) * 64);
      let t, ec = null;
      if (A.crystal) {                                               // slate in columns, each lit down one side, their tops ragged
        const u = xx - CC.a[xx], uw = CC.b[xx] - CC.a[xx], cid = CC.id[xx] * 13 + row * 7;
        const drop = fh > 8 && mnHash(cid, 1, s + 17) < .3 ? 1 : 0, lit = u < Math.ceil(uw / 2);
        const cleave = drop + 3 + Math.floor(mnHash(cid, 2, s + 18) * Math.max(1, fh - drop - 6)), cleft = mnHash(cid, 3, s + 19) < .3;
        const band = (fy - drop) / Math.max(1, fh - drop);
        if (fy < drop) t = -1;
        else if (fy === fh - 1) t = 6;
        else if (fy === drop) t = u === 0 ? 2 : lit ? 0 : 1;
        else if (u === 0) t = 5;
        else if (cleft && fy === cleave) t = 5;
        else if (cleft && fy === cleave + 1) t = lit ? 1 : 2;
        else if (u === 1) t = band < .5 ? 0 : 1;
        else if (u === uw - 1 && uw > 3) t = band < .5 ? 3 : 4;
        else t = lit ? (band < .3 ? 1 : band < .65 ? 2 : 3) : (band < .3 ? 3 : 4);
        if (t > 0 && t < 5 && mnHash(x, y, s + 20) < .006) t = 0;              // a fleck of mica
      } else if (A.ember) {                                          // layered rock: bands of red, ochre and dark basalt, each lit along its top
        if (fy === 0) ec = FC[0];
        else if (fy === fh - 1) ec = FC[6];
        else {
          const L = emLayers(row), yy = Math.min(L.length - 1, fy + Math.floor(maNoise(xx, row * 3, 12, s + 201) * 3.99));
          const [li, pos, th] = L[yy], fam = mnHash(li, row, s + 202), P = fam < .5 ? EM.red : fam < .78 ? EM.ochre : EM.basalt;
          const down = fy / fh, jx = (xx + li * 13) % (W + 80), u = jx - CW0.a[jx];
          let lv = down < .35 ? 1 : down < .7 ? 2 : 3;
          if (pos === 0) lv -= 1;                                    // the lit top of a layer
          else if (pos === th - 1) lv += 1;                          // and its underside, in shadow
          if (u === 0 && th > 2 && mnHash(CW0.id[jx], li, s + 203) < .3) ec = FC[5];        // now and then a joint across the layer
          else {
            if (u === 1 && pos > 0) lv -= 1;
            if (mnHash(x, y, s + 204) < .05) lv += mnHash(x, y, s + 205) < .5 ? -1 : 1;
            ec = P[Math.max(0, Math.min(4, lv))];
          }
        }
      } else if (fy === 0) t = 0;
      else if (fy === fh - 1) t = 6;
      else if (A.works) {                                            // cut blocks, laid in two courses, with pick marks
        const split = fh < 8 ? 99 : Math.max(4, Math.min(fh - 4, Math.round(fh * .5)));
        const up = fy < split, CO = up ? CW0 : CW1, u = xx - CO.a[xx], uw = CO.b[xx] - CO.a[xx], bid = CO.id[xx] * 31 + row * 7 + (up ? 0 : 3);
        const first = up ? 1 : split + 1, last = up ? Math.min(split, fh - 1) - 1 : fh - 2;
        const lit = up ? [1, 2, 3] : [2, 3, 4];
        if (u === 0 || fy === split) t = 5;
        else if (fy === first || u === 1) t = lit[0];
        else if (fy === last || u === uw - 1) t = lit[2];
        else {
          t = lit[1];
          const marks = mnHash(bid, 1, s + 15);
          if (marks < .55 && (u + (fy - first) * (marks < .3 ? 1 : -1) + 40) % 4 === 0 && mnHash(x, y, s + 16) < .75) t = lit[2];
        }
      } else {
        const split = fh < 8 ? 99 : Math.max(3, Math.min(fh - 3, Math.round(fh * .45) + Math.floor(mnHash(CO0.id[xx], row, s + 8) * 3) - 1));
        const up = fy < split, CO = up ? CO0 : CO1, u = xx - CO.a[xx], uw = CO.b[xx] - CO.a[xx];
        const first = up ? 1 : split + 1, last = up ? Math.min(split, fh - 1) - 1 : fh - 2;
        const lit = up ? [1, 2, 3] : [2, 3, 4];                     // the lower stones sit in more shadow
        if (u === 0 || fy === split) t = 5;
        else if ((u === 1 || u === uw - 1) && (fy === first || fy === last)) t = 5;
        else if (fy === first || u === 1) t = lit[0];
        else if (fy === last || u === uw - 1) t = lit[2];
        else t = mnHash(x, y, s + 9) < .07 ? lit[mnHash(x, y, s + 10) < .5 ? 0 : 2] : lit[1];
      }
      let col = ec || (t < 0 ? T[1] : FC[t]);
      if (mossy) {                                                 // moss over the lip, hanging down in strands
        const n = maNoise(xx, row * 16, 2.2, s + 12), lipMoss = maNoise(xx, row, 5, s + 13) > .32;
        const L = n > .5 ? Math.min(Math.floor(fh * .6), Math.floor((n - .5) * 16)) : 0;
        if (lipMoss && fy === 0) col = MO[3];
        else if (lipMoss && fy <= L) col = fy === L ? MO[1] : (xx + fy) % 3 === 0 ? MO[1] : MO[2];
        else if (lipMoss && fy === L + 1 && L > 2 && mnHash(xx, row, s + 14) < .35) col = MO[4];   // a bead of dew on the end
      }
      if (A.frost) {                                               // snow along the lip, icicles under it, rime on the stone
        const L = frLip(xx, row), ic = frIcicle(xx, row, fh), icL = frIcicle(xx - 1, row, fh), LL = frLip(xx - 1, row);
        if (fy < L) col = fy === L - 1 && fy > 0 ? SN[1] : fy === 0 || maNoise(xx, fy, 2, s + 308) > .4 ? SN[4] : SN[3];
        else if (ic && fy < L + ic) col = fy === L + ic - 1 ? IC[5] : fy === L ? SN[3] : (fy - L) % 2 ? IC[3] : IC[4];
        else if (icL && fy < LL + icL && fy < fh - 1) col = FC[5];                       // an icicle's shadow on the stone beside it
        else if (fy < fh - 1 && mnHash(x, y, s + 309) < (fy < L + 3 ? .24 : .03)) col = FC[0];   // rime
      }
      put(i, col);
      continue;
    }
    // the floor: soft patches of earth, darker under and beside the rock
    const n = nEarth(x, y) * .65 + nEarth2(x, y) * .35;
    let b = 2 + maBand(n, [.34, .7], x, y, .04);
    let up = 0;
    for (let k = 1; k <= 4; k++) if (sol(x, y - k)) { up = k; break; }
    let drop = up === 1 ? 2 : up === 2 ? (maBayer(x, y) < .75 ? 2 : 1) : up === 3 ? 1 : up === 4 && maBayer(x, y) < .5 ? 1 : 0;
    if (sol(x - 1, y)) drop += 1; else if (sol(x - 2, y) && maBayer(x, y) < .5) drop += 1;
    if (sol(x + 1, y) && maBayer(x, y) < .5) drop += 1;
    if (mossy && mossAt(x, y)) {                                   // carpets of moss, thicker near the walls
      const edgeUp = !mossAt(x, y - 1), edgeDown = !mossAt(x, y + 1);
      let mb = edgeUp ? 3 : edgeDown ? 0 : 1 + maBand(nMossIn(x, y), [.55], x, y, .1);
      if (!edgeUp && !edgeDown && mnHash(x, y, s + 24) < .04) mb = 3;
      put(i, MO[Math.max(0, mb - drop)]);
      continue;
    }
    if (A.crystal) {                                               // smooth slate, and in places the flat tops of old columns, set like tiles
      const hv = nHex(x, y);
      if (hv > .6 || (hv > .56 && (hv - .56) / .04 > maBayer(x, y))) {
        const cs = 9, rh = 8, ry = Math.round(y / rh);
        let d1 = 99, d2 = 99, cx = 0, cy = 0, cid = 0;
        for (let r = ry - 1; r <= ry + 1; r++) {
          const off = (r & 1) * cs / 2, rx = Math.round((x - off) / cs);
          for (let c = rx - 1; c <= rx + 1; c++) {
            const ax = c * cs + off + (mnHash(c, r, s + 172) - .5) * 1.6, ay = r * rh + (mnHash(c, r, s + 173) - .5) * 1.6;
            const dd = Math.hypot(x + .5 - ax, (y + .5 - ay) * 1.12);
            if (dd < d1) { d2 = d1; d1 = dd; cx = ax; cy = ay; cid = c * 977 + r; } else if (dd < d2) d2 = dd;
          }
        }
        const rel = (x + .5 - cx) + (y + .5 - cy), hc = mnHash(cid, 5, s + 174);
        let tb = hc < .62 ? 3 : hc < .9 ? 2 : 4;
        if (d2 - d1 < 1) tb = 1;
        else if (d2 - d1 < 2.2 && rel < -2.2) tb = Math.min(4, tb + 1);
        else if (d2 - d1 < 2.2 && rel > 2.2) tb = tb - 1;
        put(i, F[Math.max(0, tb - drop)]);
        continue;
      }
      b = 2 + maBand(nEarth(x, y), [.5], x, y, .08);
    }
    if (A.ember) {                                                 // dark warm ground, cracked in places like a cooled crust, with patches of red clay
      const pv = nPlate(x, y);
      if (pv > .68 || (pv > .64 && (pv - .64) / .04 > maBayer(x, y))) {
        const cs = 11, gx = Math.floor(x / cs), gy = Math.floor(y / cs);
        let d1 = 99, d2 = 99, cx = 0, cy = 0, cid = 0;
        for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
          const X = gx + k, Y = gy + j, ax = (X + .15 + mnHash(X, Y, s + 214) * .7) * cs, ay = (Y + .15 + mnHash(X, Y, s + 215) * .7) * cs;
          const dd = Math.hypot(x + .5 - ax, y + .5 - ay);
          if (dd < d1) { d2 = d1; d1 = dd; cx = ax; cy = ay; cid = X * 977 + Y; } else if (dd < d2) d2 = dd;
        }
        if (d2 - d1 < 1 && mnHash(x, y, s + 216) < .85) {           // a thin crack through the crust, lit along its lower lip
          put(i, F[Math.max(0, 1 - drop)]);
          continue;
        }
        if (d2 - d1 < 2 && cy > y + .5 && mnHash(x, y, s + 216) < .6) b = Math.min(4, b + 1);
      }
      const av = nAsh(x, y) * .7 + nAsh2(x, y) * .3;
      if (av > .68 || (av > .64 && (av - .64) / .04 > maBayer(x, y))) {    // a patch of red clay
        const cb = 1 + maBand(nEarth2(x, y), [.5], x, y, .1) - (drop ? 1 : 0);
        put(i, drop >= 2 ? F[1] : EM.clay[Math.max(0, cb)]);
        continue;
      }
      if (mnHash(x, y, s + 217) < .016) b = mnHash(x, y, s + 218) < .6 ? 4 : 1;
      put(i, F[Math.max(0, b - drop)]);
      if (b >= 2 && drop === 0 && mnHash(x, y, s + 219) < .0012) { put(i, EM.seam[3]); m.twinkles.push([x, y, mnHash(x, y, s + 220), 'cinder']); }
      continue;
    }
    if (A.frost) {                                                 // cold slate under drifts of snow, and frozen puddles
      if (SNW[i]) {
        const eu = !SNW[i - W], eu2 = y > 1 && !SNW[i - 2 * W], ed = y + 1 >= H || !SNW[i + W];
        const ed2 = y + 2 >= H || !SNW[i + 2 * W];
        let sb = eu ? 4 : ed ? 1 : eu2 ? 3 : ed2 ? 2 : 2 + maBand(nSnow2(x, y), [.45], x, y, .08);
        if (!eu && !ed && mnHash(x, y, s + 311) < .02) sb = 4;
        put(i, SN[Math.max(0, sb - drop)]);
        if (sb >= 3 && drop === 0 && mnHash(x, y, s + 312) < .0018) m.twinkles.push([x, y, mnHash(x, y, s + 313), 'frost']);
        continue;
      }
      if (SNW[i - W]) drop += 2;                                   // the shadow along the foot of a drift
      if (ICE[i]) {
        const eu = !ICE[i - W], es = !ICE[i - 1] || !ICE[i + 1], ed = y + 1 >= H || !ICE[i + W];
        let ib = eu ? 4 : es ? 3 : ed ? 1 : 2 + maBand(nEarth2(x, y), [.6], x, y, .08);
        const band = Math.floor((x - y * 2) / 6), st = (x - y * 2) - band * 6;
        if (!eu && !ed && !es && st === 0 && mnHash(band, Math.floor(y / 5), s + 314) < .35) ib = mnHash(x, y, s + 315) < .3 ? 5 : 4;   // a glint of light across it
        put(i, FL[Math.max(0, Math.min(5, ib) - drop)]);
        continue;
      }
      if (mnHash(x, y, s + 316) < .016) b = mnHash(x, y, s + 317) < .65 ? 4 : 1;
      put(i, F[Math.max(0, b - drop)]);
      if (drop === 0 && mnHash(x, y, s + 318) < .005) put(i, SN[1]);              // a flake or two, settled
      continue;
    }
    if (A.works) {                                                 // dusty, gritty, with drifts of coal dust
      const cv = nCoal(x, y) * .75 + nCoal2(x, y) * .25;
      const g2 = mnHash(x, y, s + 13);
      if (g2 < .03) b = g2 < .012 ? 4 : g2 < .022 ? 1 : 0;
      put(i, (cv > .8 || (cv > .76 && (cv - .76) / .04 > maBayer(x, y))) ? CD[Math.max(0, b - drop)] : F[Math.max(0, b - drop)]);
      continue;
    }
    if (mnHash(x, y, s + 13) < .014) b = mnHash(x, y, s + 14) < .6 ? 4 : 1;     // a speck of grit
    put(i, F[Math.max(0, b - drop)]);
    if (A.crystal && b >= 2 && drop === 0 && mnHash(x, y, s + 15) < .0015) put(i, CX[mnHash(x, y, s + 16) < .7 ? 'ame' : 'ice'][3]);   // a grain of crystal
  }

  // 5. the pieces on top: a stamp only lands on floor (or where it's told it may)
  const floorAt = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !S[y * W + x];
  const leaf = (A.fern || A.moss || ['#555', '#666', '#777', '#888']).map(C);
  const fl = A.flower || ['#ffffff', '#ffffff', '#ffffff'], fu = A.fungus || ['#ffffff', '#ffffff', '#ffffff', '#000000'];
  const pal = {
    d: leaf[0], g: leaf[1], G: leaf[2], a: leaf[3],
    W: C(fl[0]), V: C(fl[1]), y: C(fl[2]),
    F: C(fu[0]), f: C(fu[1]), m: C(fu[2]), s: C(fu[3]),
    L: F[4], B: F[3],
  };
  const stamp = (rows, x0, y0, ok = floorAt, P = pal) => rows.forEach((r, dy) => [...r].forEach((ch, dx) => {
    const x = x0 + dx, y = y0 + dy;
    if (ch !== '.' && P[ch] && ok(x, y)) put(y * W + x, P[ch]);
  }));
  const fits = (rows, x0, y0) => rows.every((r, dy) => [...r].every((ch, dx) => ch === '.' || floorAt(x0 + dx, y0 + dy)));
  const [ropeX, ropeY] = [m.rope % TW, Math.floor(m.rope / TW)];

  // flat stones and pebbles in the earth, a crack here and there
  const stonePal = {...pal, L: F[4], B: F[3], d: F[1]};   // stones in the earth's own colours
  for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
    if (isWall(tx, ty)) continue;
    const h = mnHash(tx, ty, s + 31), x0 = tx * MN_T + 2 + Math.floor(mnHash(tx, ty, s + 32) * 9), y0 = ty * MN_T + 3 + Math.floor(mnHash(tx, ty, s + 33) * 9);
    if (h < .12) { const bit = h < .06 ? MA_BITS.flat : MA_BITS.flat2; if (fits(bit, x0, y0)) stamp(bit, x0, y0, floorAt, stonePal); }
    else if (h < .26) stamp(MA_BITS.pebbles, x0 + 2, y0 + 3, floorAt, stonePal);
    else if (h < .33) {                                             // a hairline crack, lit on one side
      let x = x0, y = y0;
      for (let k = 0; k < 6 + Math.floor(mnHash(tx, ty, s + 34) * 5); k++) {
        if (floorAt(x, y)) put(y * W + x, F[0]);
        if (floorAt(x + 1, y + 1) && k % 2) put((y + 1) * W + x + 1, F[4]);
        x += 1; y += mnHash(x, y, s + 35) < .45 ? 1 : 0;
      }
    }
  }

  if (A.life) {
    // puddles, out in the open where water gathers
    for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (isWall(tx, ty) || mnHash(tx, ty, s + 41) > .028) continue;
      const cx = tx * MN_T + 8, cy = ty * MN_T + 9, rx = 4 + Math.floor(mnHash(tx, ty, s + 42) * 3), ry = 2 + (rx > 5 ? 1 : 0);
      if (dF[cy * W + cx] < rx + 3) continue;
      const Wt = A.water.map(C);
      for (let y = cy - ry - 1; y <= cy + ry + 1; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
        const e = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
        if (!floorAt(x, y) || e > 1.32) continue;
        let col = e > 1 ? (y < cy ? F[1] : F[4]) : y <= cy - ry + 0 ? Wt[0] : Wt[1];
        if (e <= 1 && y === cy && x > cx - rx + 1 && x < cx + 1) col = Wt[2];       // a shine across it
        if (e <= 1 && y === cy - 1 && x === cx - rx + 2) col = Wt[3];
        if (e <= 1 && y === cy + 1 && x === cx + 2) col = Wt[3];
        put(y * W + x, col);
      }
    }
    // along the foot of every face: ferns, tufts and little flowers; roots coming down
    const Rt = A.root.map(C);
    for (let x = 0; x < W; x += 1) for (let y = 1; y < H; y++) {
      const i = y * W + x;
      if (!(S[i - W] && FY[i - W] >= 0 && !S[i])) continue;        // the first floor pixel under a face
      const h = mnHash(x, y, s + 51);
      if (x % 3) continue;
      if (h < .07) { const bit = h < .035 ? MA_BITS.fern : MA_BITS.fern2; stamp(bit, x - Math.floor(bit[0].length / 2), y - bit.length + 3, (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H); }
      else if (h < .13) stamp(MA_BITS.tuft, x - 1, y - 1);
      else if (h < .155) stamp(h < .142 ? MA_BITS.flower : MA_BITS.flower2, x - 1, y - 2, (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H);
      else if (h < .2) {                                            // a root from the lip, down the face and out over the floor
        let X = x, Y = y - FH[i - W];
        for (let k = 0; Y < y + 3 && k < 24; k++, Y++) {
          if (X < 1 || X >= W - 1) break;
          const j = Y * W + X;
          if (S[j] && FY[j] < 0) continue;
          put(j, Y >= y ? Rt[1] : Rt[0]);
          if (Y < y && FY[j] > 1 && mnHash(X, Y, s + 52) < .5) put(j - 1, Rt[2]);
          if (mnHash(X, Y, s + 53) < .3) X += mnHash(X, Y, s + 54) < .5 ? -1 : 1;
        }
        if (floorAt(X + 1, Y - 1)) put((Y - 1) * W + X + 1, Rt[1]);
      }
    }
    // shelf fungi on the faces, glowing a little
    for (let ty = 1; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (!isWall(tx, ty - 1) || isWall(tx, ty) || mnHash(tx, ty, s + 61) > .1) continue;
      const x0 = tx * MN_T + 3 + Math.floor(mnHash(tx, ty, s + 62) * 8), bot = ty * MN_T - 1;
      let top = -1;
      for (let y = bot; y > bot - MA_FACE - 2; y--) if (FY[y * W + x0 + 2] === 0) { top = y; break; }
      if (top < 0) continue;
      const y0 = top + 4 + Math.floor(mnHash(tx, ty, s + 63) * 2), bit = mnHash(tx, ty, s + 64) < .6 ? MA_BITS.shelf : MA_BITS.shelf2;
      stamp(bit, x0, y0, (X, Y) => FY[Y * W + X] > 1 && FY[Y * W + X] < FH[Y * W + X] - 1);
      m.glows.push([x0 + 2, y0 + 1, 11, .16, '196,255,214']);
    }
    // clover and sprouts out on the floor, more of them on the moss
    for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (isWall(tx, ty)) continue;
      for (let k = 0; k < 2; k++) {
        const h = mnHash(tx * 3 + k, ty, s + 71);
        if (h > (mossAt(tx * MN_T + 8, ty * MN_T + 8) ? .1 : .045)) continue;
        const x0 = tx * MN_T + 1 + Math.floor(mnHash(tx, ty * 3 + k, s + 72) * 12), y0 = ty * MN_T + 2 + Math.floor(mnHash(tx + 9, ty * 3 + k, s + 73) * 11);
        stamp(h < .03 ? MA_BITS.clover : MA_BITS.sprout, x0, y0);
      }
    }
  } else if (A.works) {
    const Wd = A.wood.map(C), Rl = A.rail.map(C), Co = A.coal.map(C), Sl = A.sleeper.map(C);
    const woodPal = {k: Wd[0], W: Wd[3], w: Wd[2], d: Wd[1]}, coalPal = {c: Co[0], C: Co[2]}, ironPal = {n: Rl[0], I: Rl[4]};
    const shade = (x, y, k) => { if (floorAt(x, y)) { const j = (y * W + x) * 4; px[j] *= k; px[j + 1] *= k; px[j + 2] *= k; } };
    // the rails: sleepers across, two rails along them, rusty in places, a buffer where one ends at a wall
    for (const tr of m.tracks || []) {
      const rust = (x, y) => mnHash(x >> 1, y >> 1, s + 102) < .14;
      if (tr.dir === 'h') {
        const cy = tr.ty * MN_T + 9, x0 = tr.a * MN_T + (isWall(tr.a - 1, tr.ty) ? 3 : 0), x1 = tr.b * MN_T + (isWall(tr.b + 1, tr.ty) ? 12 : 15);
        for (let x = x0; x <= x1; x++) {
          const sl = (x - x0) % 7, gone = mnHash(Math.floor((x - x0) / 7), tr.ty, s + 101) < .08;
          if (sl < 4 && !gone) {
            for (let y = cy - 5; y <= cy + 4; y++) if (floorAt(x, y)) put(y * W + x, y === cy + 4 ? Sl[0] : y === cy - 5 ? Sl[3] : sl === 0 ? Sl[3] : sl === 3 ? Sl[1] : Sl[2]);
            shade(x, cy + 5, .8);
          } else if (sl === 4 && !gone) for (let y = cy - 4; y <= cy + 5; y++) shade(x, y, .86);
          for (const ry of [cy - 3, cy + 1]) {
            if (!floorAt(x, ry)) continue;
            const r = rust(x, ry);
            put(ry * W + x, r ? Rl[4] : (x + ry) % 11 === 0 ? Rl[3] : Rl[2]);
            if (floorAt(x, ry + 1)) put((ry + 1) * W + x, r ? Rl[5] : Rl[1]);
            if (sl >= 4 || gone) shade(x, ry + 2, .7);
          }
        }
        for (const [end, dx] of [[tr.a, -1], [tr.b, 1]]) {         // a timber buffer at a wall
          if (!isWall(end + dx, tr.ty)) continue;
          const bx = dx < 0 ? x0 - 2 : x1 - 1;
          stamp(['kkkk', 'kWwk', 'kwdk', 'kwdk', 'kwdk', 'kwdk', 'kwdk', 'kddk', 'kkkk'], bx, cy - 5, floorAt, woodPal);
        }
      } else {
        const cx = tr.tx * MN_T + 8, y0 = tr.a * MN_T + (isWall(tr.tx, tr.a - 1) ? 4 : 0), y1 = tr.b * MN_T + (isWall(tr.tx, tr.b + 1) ? 11 : 15);
        for (let y = y0; y <= y1; y++) {
          const sl = (y - y0) % 6, gone = mnHash(tr.tx, Math.floor((y - y0) / 6), s + 101) < .08;
          if (sl < 3 && !gone) {
            for (let x = cx - 8; x <= cx + 7; x++) if (floorAt(x, y)) put(y * W + x, x === cx - 8 || x === cx + 7 ? Sl[1] : sl === 0 ? Sl[3] : sl === 1 ? Sl[2] : Sl[0]);
          } else if (sl === 3 && !gone) for (let x = cx - 8; x <= cx + 7; x++) shade(x, y, .8);
          for (const rx of [cx - 6, cx + 4]) {
            if (!floorAt(rx, y)) continue;
            const r = rust(rx, y);
            put(y * W + rx, r ? Rl[4] : y % 11 === 0 ? Rl[3] : Rl[2]);
            if (floorAt(rx + 1, y)) put(y * W + rx + 1, r ? Rl[5] : Rl[1]);
            if (sl >= 3 || gone) shade(rx + 2, y, .72);
          }
        }
        for (const [end, dy] of [[tr.a, -1], [tr.b, 1]]) {
          if (!isWall(tr.tx, end + dy)) continue;
          stamp(['kkkkkkkkkkkkkk', 'kWWWWWWWWWWWWk', 'kwwwwwwwwwwwdk', 'kkkkkkkkkkkkkk'], cx - 7, dy < 0 ? y0 - 1 : y1 - 3, floorAt, woodPal);
        }
      }
    }
    // along the foot of the faces: rubble the old miners left, a lump of coal or two
    const rubblePal = {L: FC[1], B: FC[3], d: FC[5]};
    for (let x = 0; x < W; x += 3) for (let y = 1; y < H; y++) {
      const i = y * W + x;
      if (!(S[i - W] && FY[i - W] >= 0 && !S[i])) continue;
      const h = mnHash(x, y, s + 51);
      if (h < .1) stamp(MA_BITS.pebbles, x - 1, y - 1, floorAt, rubblePal);
      else if (h < .14) stamp(h < .12 ? MA_BITS.coal : MA_BITS.coal2, x - 1, y, floorAt, coalPal);
    }
    // out on the floor: a loose plank, lumps of coal, a broken pick head, nails
    for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (isWall(tx, ty) || (m.tracks || []).some(tr => tr.dir === 'h' ? tr.ty === ty && tx >= tr.a && tx <= tr.b : tr.tx === tx && ty >= tr.a && ty <= tr.b)) continue;
      const h = mnHash(tx, ty, s + 121), x0 = tx * MN_T + 1 + Math.floor(mnHash(tx, ty, s + 122) * 5), y0 = ty * MN_T + 3 + Math.floor(mnHash(tx, ty, s + 123) * 7);
      const put1 = (bit, P) => { if (fits(bit, x0, y0)) stamp(bit, x0, y0, floorAt, P); };
      if (h < .012) put1(MA_BITS.plank, woodPal);
      else if (h < .022) put1(MA_BITS.plank2, woodPal);
      else if (h < .03) put1(MA_BITS.pickhead, ironPal);
      else if (h < .06) put1(h < .045 ? MA_BITS.coal : MA_BITS.coal2, coalPal);
      else if (h < .07) put1(MA_BITS.nails, ironPal);
    }
    // timber frames holding up the faces: two posts and a beam across, every few tiles
    // along a long face, some with a miner's lantern hanging from the beam, long cold
    const faceAt = (x, ty) => { for (let y = ty * MN_T + 3; y > ty * MN_T - 8; y--) { const j = y * W + x; if (y >= 0 && FY[j] >= 0) return {bot: FB[j], fh: FH[j], top: FB[j] - FH[j] + 1}; } return null; };
    const frame = (tx, ty) => {
      const xa = tx * MN_T + 3, xb = tx * MN_T + 26;
      const cols = [];
      for (let x = xa - 1; x <= xb + 3; x++) { const f = faceAt(x, ty); if (!f || f.fh < 7) return false; cols.push(f); }
      const fa = cols[1], fb = cols[xb - xa + 1];
      if (fa.fh < 9 || fb.fh < 9 || Math.abs(fa.bot - fb.bot) > 2) return false;
      const r0 = Math.min(...cols.map(f => f.top)) - 1;
      if (r0 < 2) return false;
      for (let x = xa - 2; x <= xb + 4; x++) {                  // the shadow under the beam, down to the stone
        const f = faceAt(Math.min(xb + 3, Math.max(xa - 1, x)), ty);
        for (let y = r0 + 3; y < f.top + 1; y++) if (S[y * W + x]) put(y * W + x, FC[5]);
      }
      for (const xp of [xa, xb]) {                               // the posts
        const f = faceAt(xp + 1, ty);
        for (let y = r0 + 3; y <= f.bot + 1; y++) {
          const foot = y === f.bot + 1;
          put(y * W + xp - 1, Wd[0]); put(y * W + xp + 3, Wd[0]);
          put(y * W + xp, foot ? Wd[1] : Wd[3]); put(y * W + xp + 1, foot ? Wd[1] : Wd[2]); put(y * W + xp + 2, Wd[1]);
        }
        const ky = r0 + 5 + Math.floor(mnHash(xp, ty, s + 113) * 4);
        if (ky < f.bot - 1) { put(ky * W + xp + 1, Wd[1]); put((ky + 1) * W + xp + 1, Wd[3]); }
        for (let x = xp - 1; x <= xp + 4; x++) shade(x, f.bot + 2, .72);
      }
      for (let x = xa - 2; x <= xb + 4; x++) {                  // the beam, its ends sticking out past the posts
        const end = x === xa - 2 || x === xb + 4;
        put((r0 - 1) * W + x, Wd[0]); put((r0 + 3) * W + x, Wd[0]);
        if (end) { put(r0 * W + x, Wd[0]); put((r0 + 1) * W + x, Wd[4]); put((r0 + 2) * W + x, Wd[0]); continue; }
        put(r0 * W + x, Wd[3]);
        put((r0 + 1) * W + x, mnHash(x, r0, s + 114) < .15 ? Wd[1] : Wd[2]);
        put((r0 + 2) * W + x, Wd[1]);
      }
      if (mnHash(tx, ty, s + 115) < .6) {
        const xc = Math.round((xa + xb + 2) / 2) + (mnHash(tx, ty, s + 116) < .5 ? -4 : 4);
        m.lamps.push({x: xc, y: r0 + 4, bot: Math.max(fa.bot, fb.bot), lit: 0});
      }
      return true;
    };
    // a lone prop, a post with a block on top, where a face is too short for a frame
    const prop = (tx, ty) => {
      const xp = tx * MN_T + 5 + Math.floor(mnHash(tx, ty, s + 117) * 4);
      const cols = [];
      for (let x = xp - 2; x <= xp + 4; x++) { const f = faceAt(x, ty); if (!f || f.fh < 9) return false; cols.push(f); }
      const f = cols[3], r0 = Math.min(...cols.map(c => c.top)) - 1;
      if (r0 < 2) return false;
      for (let x = xp - 2; x <= xp + 4; x++) for (let y = r0 + 3; y < cols[x - xp + 2].top + 1; y++) if (S[y * W + x]) put(y * W + x, FC[5]);
      for (let y = r0 + 3; y <= f.bot + 1; y++) {
        put(y * W + xp - 1, Wd[0]); put(y * W + xp + 3, Wd[0]);
        put(y * W + xp, Wd[3]); put(y * W + xp + 1, Wd[2]); put(y * W + xp + 2, Wd[1]);
      }
      for (let x = xp - 2; x <= xp + 4; x++) {
        put((r0 - 1) * W + x, Wd[0]); put((r0 + 3) * W + x, Wd[0]);
        const end = x === xp - 2 || x === xp + 4;
        put(r0 * W + x, end ? Wd[0] : Wd[3]); put((r0 + 1) * W + x, end ? Wd[0] : x === xp - 1 ? Wd[4] : Wd[2]); put((r0 + 2) * W + x, end ? Wd[0] : Wd[1]);
      }
      for (let x = xp - 1; x <= xp + 4; x++) shade(x, f.bot + 2, .72);
      return true;
    };
    for (let ty = 1; ty < TH; ty++) {
      let a = -1;
      for (let tx = 0; tx <= TW; tx++) {
        const ok = tx < TW && !isWall(tx, ty) && isWall(tx, ty - 1);
        if (ok && a < 0) a = tx;
        if (!ok && a >= 0) {
          const b = tx - 1, L = b - a + 1;
          let framed = false;
          if (L >= 2) for (let k = a + (L >= 4 && mnHash(a, ty, s + 111) < .5 ? 1 : 0); k + 1 <= b; k += 3) if (mnHash(k, ty, s + 112) < .75) framed = frame(k, ty) || framed;
          if (!framed && mnHash(a, ty, s + 118) < .5) for (let k = a; k <= b; k++) if (prop(k, ty)) break;
          a = -1;
        }
      }
    }
  } else if (A.crystal) {
    // which crystal: mostly amethyst, some ice-blue, now and then rose
    const kindOf = v => v < .62 ? 'ame' : v < .9 ? 'ice' : 'rose';
    const painter = (kind, ok) => (x, y, k) => { if (x >= 0 && y >= 0 && x < W && y < H && ok(x, y)) put(y * W + x, CX[kind][k]); };
    const any = () => true;
    const faceTop = x => { for (let y = 0; y < H; y++) if (FY[y * W + x] === 0) return y; return -1; };
    // fine veins of amethyst through the floor, like cracks filled with light
    for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (isWall(tx, ty) || mnHash(tx, ty, s + 131) > .045) continue;
      let x = tx * MN_T + 1 + Math.floor(mnHash(tx, ty, s + 132) * 6), y = ty * MN_T + 3 + Math.floor(mnHash(tx, ty, s + 133) * 8);
      const P = CX[kindOf(mnHash(tx, ty, s + 134))], len = 8 + Math.floor(mnHash(tx, ty, s + 135) * 9), dir = mnHash(tx, ty, s + 136) < .5 ? 1 : -1;
      for (let k = 0; k < len; k++) {
        if (floorAt(x, y)) put(y * W + x, k % 4 === 1 ? P[3] : P[1]);
        if (floorAt(x, y + 1) && k % 2 === 0) put((y + 1) * W + x, F[0]);
        x += 1; if (mnHash(x, y, s + 137) < .4) y += dir;
      }
    }
    // shards and grains out on the floor
    for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (isWall(tx, ty)) continue;
      const h = mnHash(tx, ty, s + 141), x0 = tx * MN_T + 3 + Math.floor(mnHash(tx, ty, s + 142) * 10), y0 = ty * MN_T + 6 + Math.floor(mnHash(tx, ty, s + 143) * 8);
      if (h < .045) maCluster(painter(kindOf(mnHash(tx, ty, s + 144)), floorAt), x0, y0, 4 + Math.floor(mnHash(tx, ty, s + 145) * 3), mnHash(tx, ty, s + 146));
      else if (h < .08) maPrism(painter(kindOf(mnHash(tx, ty, s + 144)), floorAt), x0, y0, 4, 3, mnHash(tx, ty, s + 146) < .5 ? -.25 : .25);
      if (h < .08) m.twinkles.push([x0 + 1, y0 - 3, mnHash(tx, ty, s + 147), 'ame']);
      else if (h < .3) m.twinkles.push([tx * MN_T + 2 + Math.floor(mnHash(tx, ty, s + 148) * 12), ty * MN_T + 2 + Math.floor(mnHash(tx, ty, s + 149) * 12), mnHash(tx, ty, s + 150), 'dust']);
    }
    // the pools, lit from underneath: a wet rim, the far bank's shadow on the water,
    // light welling up in the middle, a ripple or two, crystals on the bottom
    const Pl = A.pool.map(C);
    for (const p of m.pools || []) {
      const x0 = p.tx * MN_T, y0 = p.ty * MN_T, pw = p.w * MN_T, ph = p.h * MN_T;
      const cx = x0 + pw / 2, cy = y0 + ph / 2 + .5, rx = pw / 2 - 1.5, ry = ph / 2 - 2;
      const inPool = (x, y) => Math.abs((x + .5 - cx) / rx) ** 2.6 + Math.abs((y + .5 - cy) / ry) ** 2.6 + (maNoise(x, y, 3, s + 181) - .5) * .22;
      for (let y = y0 - 2; y < y0 + ph + 2; y++) for (let x = x0 - 2; x < x0 + pw + 2; x++) {
        if (!floorAt(x, y)) continue;
        const e = inPool(x, y), i = y * W + x;
        if (e > 1.32) continue;
        if (e > 1) { put(i, y < cy ? (e < 1.14 ? F[0] : F[1]) : (e < 1.14 ? F[4] : F[3])); continue; }
        let up = 0;
        for (let k = 1; k <= 3; k++) if (inPool(x, y - k) > 1) { up = k; break; }
        let b = 2 + maBand(1 - e, [.28, .66], x, y, .05);
        if (up === 1) b = 0; else if (up === 2) b = Math.min(b, 1);
        put(i, Pl[b]);
      }
      // still ripples: a few short bright lines across the water
      for (let k = 0; k < p.w + 1; k++) {
        const len = 3 + Math.floor(mnHash(p.tx, k, s + 183) * 4), rx0 = Math.round(cx - rx * .6 + mnHash(p.tx, k, s + 184) * rx * 1.1), ry0 = Math.round(cy - ry * .3 + mnHash(p.ty, k, s + 185) * ry * .9);
        for (let d = 0; d < len; d++) { const x = rx0 + d; if (inPool(x, ry0) < .75) put(ry0 * W + x, Pl[d === 0 || d === len - 1 ? 4 : 5]); }
      }
      // and clusters standing on the far bank
      for (let k = 0; k < (p.w > 2 ? 2 : 1); k++) {
        const kind = kindOf(mnHash(p.tx, p.ty + k, s + 186)), bx = Math.round(k ? x0 + pw - 6 : x0 + 4 + mnHash(p.tx, k, s + 187) * 3), size = 5 + Math.floor(mnHash(p.ty, k, s + 188) * 4);
        let by = y0; while (by < cy && inPool(bx, by + 1) > 1) by++;
        maCluster(painter(kind, any), bx, by, size, mnHash(p.tx, k, s + 189));
        m.glows.push([bx + 1, by - size / 2, 10 + size, .18, MA_GLOW[kind]]);
        m.twinkles.push([bx, by - size + 2, mnHash(p.tx, k, s + 190), kind]);
      }
      m.glows.push([cx, cy + 1, Math.max(pw, ph) * .7 + 8, .3, '110,214,232']);
      for (let k = 0; k < p.w * p.h + 1; k++) m.twinkles.push([Math.round(cx + (mnHash(k, p.tx, s + 191) - .5) * rx * 1.2), Math.round(cy + (mnHash(k, p.ty, s + 192) - .5) * ry * 1.1), mnHash(k, 3, s + 193), 'pool']);
    }
    // crystals growing out of the faces, poking up over their lips
    for (let ty = 1; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (!isWall(tx, ty - 1) || isWall(tx, ty) || mnHash(tx, ty, s + 151) > .2) continue;
      const x0 = tx * MN_T + 3 + Math.floor(mnHash(tx, ty, s + 152) * 9), top = faceTop(x0);
      if (top < 0 || FY[(top + 2) * W + x0] < 0) continue;
      let bot = top; while (bot + 1 < H && FY[(bot + 1) * W + x0] >= 0) bot++;
      if (bot - top < 7) continue;
      const kind = kindOf(mnHash(tx, ty, s + 153)), size = 6 + Math.floor(mnHash(tx, ty, s + 154) * 6), by = top + 3 + Math.floor(mnHash(tx, ty, s + 155) * Math.max(1, bot - top - 8));
      maCluster(painter(kind, (x, y) => y <= bot), x0, by, size, mnHash(tx, ty, s + 156));
      m.glows.push([x0 + 1, by - size / 2, 10 + size, .16, MA_GLOW[kind]]);
      m.twinkles.push([x0, by - size + 2, mnHash(tx, ty, s + 157), kind]);
    }
    // and clusters at the foot of the walls, standing on the floor in front of them
    for (let x = 2; x < W - 2; x += 2) for (let y = 1; y < H; y++) {
      const i = y * W + x;
      if (!(S[i - W] && FY[i - W] >= 0 && !S[i])) continue;
      if (mnHash(x, y, s + 161) > .045) continue;
      const kind = kindOf(mnHash(x, y, s + 162)), size = 6 + Math.floor(mnHash(x, y, s + 163) * 7);
      for (let dx = -6; dx <= 7; dx++) if (floorAt(x + dx, y + 3)) { const j = ((y + 3) * W + x + dx) * 4; px[j] *= .78; px[j + 1] *= .78; px[j + 2] *= .8; }
      maCluster(painter(kind, any), x, y + 1, size, mnHash(x, y, s + 164));
      m.glows.push([x + 1, y - size / 2, 12 + size, .2, MA_GLOW[kind]]);
      m.twinkles.push([x, y - size + 3, mnHash(x, y, s + 165), kind]);
    }
  } else if (A.ember) {
    const Sm = EM.seam, Cr = EM.crust, Gl = A.glass.map(C);
    const any = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
    // warm seams glowing through the faces, from under the lip down to the foot
    for (let ty = 1; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (!isWall(tx, ty - 1) || isWall(tx, ty) || mnHash(tx, ty, s + 231) > .17) continue;
      let x = tx * MN_T + 3 + Math.floor(mnHash(tx, ty, s + 232) * 10);
      const bot = FB[(ty * MN_T - 1) * W + x];
      if (FY[(ty * MN_T - 1) * W + x] < 0 || FH[(ty * MN_T - 1) * W + x] < 9) continue;
      const top = bot - FH[(ty * MN_T - 1) * W + x] + 1, onFace = (X, Y) => any(X, Y) && FY[Y * W + X] > 0 && FY[Y * W + X] < FH[Y * W + X] - 1;
      const y0 = top + 1 + Math.floor(mnHash(tx, ty, s + 233) * 3), pocket = y0 + 2 + Math.floor(mnHash(tx, ty, s + 234) * Math.max(1, bot - y0 - 5));
      const pts = [];
      for (let y = y0; y < bot; y++) {
        if (!onFace(x, y)) break;
        const hot = y === pocket || y === pocket + 1, end = y === y0 || y === bot - 1;
        for (const dx of [-1, 1]) if (onFace(x + dx, y)) put(y * W + x + dx, hot ? Sm[2] : Sm[0]);
        if (hot && onFace(x + 1, y)) { put(y * W + x + 1, Sm[3]); if (onFace(x + 2, y)) put(y * W + x + 2, Sm[1]); }
        put(y * W + x, end ? Sm[1] : hot ? Sm[4] : Sm[3]);
        pts.push([x, y]);
        if (y !== pocket && mnHash(x, y, s + 235) < .45) {         // it jinks sideways, as cracks do
          const nx = x + (mnHash(x, y, s + 236) < .5 ? -1 : 1);
          if (onFace(nx, y + 1) && Math.abs(nx - (tx * MN_T + 8)) < 9) { if (onFace(nx, y)) put(y * W + nx, Sm[2]); x = nx; }
        }
      }
      if (pts.length < 4) continue;
      const [mx, my] = pts[Math.floor(pts.length / 2)];
      m.glows.push([mx, my, 15, .2, '255,128,56']);
      m.twinkles.push([pts[pocket - y0] ? pts[pocket - y0][0] : mx, pocket, mnHash(tx, ty, s + 237), 'seam']);
    }
    // glowing cracks out across the floor, here and there
    for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (isWall(tx, ty) || mnHash(tx, ty, s + 241) > .028) continue;
      let x = tx * MN_T + 1 + Math.floor(mnHash(tx, ty, s + 242) * 5), y = ty * MN_T + 4 + Math.floor(mnHash(tx, ty, s + 243) * 8);
      const len = 7 + Math.floor(mnHash(tx, ty, s + 244) * 8), dir = mnHash(tx, ty, s + 245) < .5 ? 1 : -1, mid = Math.floor(len / 2), x0 = x;
      for (let k = 0; k < len; k++) {                             // a dark crack, hot down in the middle
        const hot = Math.abs(k - mid), my = y;
        if (floorAt(x, y)) put(y * W + x, hot === 0 ? Sm[4] : hot === 1 ? Sm[3] : hot === 2 ? Sm[2] : hot === 3 ? Sm[1] : F[0]);
        if (hot <= 1 && floorAt(x, y - 1)) put((y - 1) * W + x, Sm[1]);
        if (floorAt(x, y + 1) && k % 2 === 0) put((y + 1) * W + x, F[4]);
        x += 1; if (mnHash(x, my, s + 246) < .35) y += dir;
      }
      m.glows.push([x0 + mid, y, 12, .17, '255,120,50']);
      m.twinkles.push([x0 + mid, y - (dir > 0 ? 1 : -1) * Math.floor(mid * .35), mnHash(tx, ty, s + 247), 'seam']);
    }
    // along the foot of the faces: red pebbles, and now and then a chip of black glass
    const rubblePal = {L: EM.red[0], B: EM.red[2], d: FC[5]}, glassPal = {k: Gl[0], g: Gl[1], G: Gl[2], a: Gl[3]};
    for (let x = 0; x < W; x += 3) for (let y = 1; y < H; y++) {
      const i = y * W + x;
      if (!(S[i - W] && FY[i - W] >= 0 && !S[i])) continue;
      const h = mnHash(x, y, s + 51);
      if (h < .1) stamp(MA_BITS.pebbles, x - 1, y - 1, floorAt, rubblePal);
      else if (h < .13) stamp(h < .115 ? MA_BITS.glass : MA_BITS.glass2, x - 1, y, floorAt, glassPal);
    }
    for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (isWall(tx, ty)) continue;
      const h = mnHash(tx, ty, s + 251), x0 = tx * MN_T + 2 + Math.floor(mnHash(tx, ty, s + 252) * 10), y0 = ty * MN_T + 3 + Math.floor(mnHash(tx, ty, s + 253) * 10);
      if (h < .03) { const bit = h < .015 ? MA_BITS.glass : MA_BITS.glass2; if (fits(bit, x0, y0)) stamp(bit, x0, y0, floorAt, glassPal); }
      else if (h < .1) m.twinkles.push([x0, y0, mnHash(tx, ty, s + 254), 'cinder']);
    }
    // round the foot of each steam vent, crust spilled out over the floor (the cone itself stands up, as a thing)
    for (const v of m.vents || []) {
      for (let y = v.gy - 8; y <= v.gy + 8; y++) for (let x = v.x - 16; x <= v.x + 16; x++) {
        const e = Math.hypot((x - v.x) / 15, (y - v.gy) / 8) + (maNoise(x, y, 3, s + 261) - .5) * .5;
        if (!floorAt(x, y) || e > 1) continue;
        if (mnHash(x, y, s + 262) < (1 - e) * .3) put(y * W + x, e < .55 ? Cr[2] : Cr[3]);
      }
    }
    // the hot springs: a milky blue pool, deeper in the middle, in terraces of crust,
    // cream at the lip, then sulphur, ochre and rust
    const Sp = A.spring.map(C);
    for (const p of m.springs || []) {
      const x0 = p.tx * MN_T, y0 = p.ty * MN_T, pw = p.w * MN_T, ph = p.h * MN_T;
      const cx = x0 + pw / 2, cy = y0 + ph / 2 + .5, rx = pw / 2 - 3.5, ry = ph / 2 - 4;
      const inSp = (x, y) => Math.abs((x + .5 - cx) / rx) ** 2.3 + Math.abs((y + .5 - cy) / ry) ** 2.3 + (maNoise(x, y, 4, s + 271) - .5) * .2;
      for (let y = y0 - 3; y < y0 + ph + 3; y++) for (let x = x0 - 3; x < x0 + pw + 3; x++) {
        if (!floorAt(x, y)) continue;
        const e = inSp(x, y), i = y * W + x;
        if (e > 1.62) continue;
        if (e > 1) {                                                // the terraces
          const far = y < cy - ry * .2;
          let c = e < 1.12 ? (far ? Cr[3] : Cr[0]) : e < 1.26 ? Cr[1] : e < 1.4 ? Cr[2] : e < 1.52 ? Cr[3] : Cr[4];
          if (e > 1.52 && maBayer(x, y) < (e - 1.52) / .1) continue;
          if (e >= 1.12 && e < 1.4 && mnHash(x, y, s + 272) < .08) c = Cr[0];
          put(i, c); continue;
        }
        let up = 0;
        for (let k = 1; k <= 3; k++) if (inSp(x, y - k) > 1) { up = k; break; }
        let b = 4 - maBand(1 - e, [.16, .42, .72], x, y, .05);
        if (up === 1) b = 0; else if (up === 2) b = Math.min(b, 1);
        put(i, Sp[b]);
      }
      for (let k = 0; k < p.w + 1; k++) {                            // a glint or two on the water
        const len = 2 + Math.floor(mnHash(p.tx, k, s + 273) * 3), gx = Math.round(cx - rx * .55 + mnHash(p.tx, k, s + 274) * rx * 1.1), gy = Math.round(cy - ry * .2 + mnHash(p.ty, k, s + 275) * ry * .8);
        for (let d = 0; d < len; d++) if (inSp(gx + d, gy) < .7) put(gy * W + gx + d, Sp[d === 0 || d === len - 1 ? 4 : 5]);
      }
      m.glows.push([cx, cy + 1, Math.max(pw, ph) * .65 + 8, .16, '130,226,220']);
    }
  } else if (A.frost) {
    const Pr = A.pearl.map(C), icePal = {a: IC[4], G: IC[3], g: IC[2], d: FC[5]}, snowPal = {a: SN[4], G: SN[3], g: SN[2], d: SN[0]};
    // waterfalls frozen mid-tumble down the faces, fluted and glassy, spilling out in a fan of ice;
    // now and then a frost pearl caught inside one
    m.falls = [];
    let lastFall = -9;
    for (let ty = 1; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (!isWall(tx, ty - 1) || isWall(tx, ty) || mnHash(tx, ty, s + 321) > .26 || (ty * TW + tx) - lastFall < 3) continue;
      const w = 6 + Math.floor(mnHash(tx, ty, s + 322) * 4), x0 = tx * MN_T + 2 + Math.floor(mnHash(tx, ty, s + 323) * (MN_T - w - 3));
      const y1 = ty * MN_T - 1, cols = [];
      for (let x = x0; x < x0 + w; x++) { const j = y1 * W + x; if (FY[j] < 0 || FH[j] < 9) break; cols.push({bot: FB[j], top: FB[j] - FH[j] + 1}); }
      if (cols.length < w || cols.some(c => Math.abs(c.bot - cols[0].bot) > 1)) continue;
      lastFall = ty * TW + tx;
      const fid = mnHash(tx, ty, s + 324) * 100 | 0, top = Math.max(...cols.map(c => c.top)), bot = cols[0].bot, xc = x0 + w / 2;
      const onF = (x, y) => x >= 0 && y >= 0 && x < W && y < H && S[y * W + x] && FY[y * W + x] >= 0;
      for (let y = top; y <= bot; y++) {                             // from under the snowy lip, flaring out at the foot
        const t = (y - top) / Math.max(1, bot - top), hw = w / 2 - .5 + (t > .62 ? (t - .62) / .38 * 2 : 0) - (y === top ? 1 : 0);
        const L = Math.round(xc - hw), R2 = Math.round(xc + hw) - 1;
        for (let x = L; x <= R2; x++) {
          if (!onF(x, y) || (y < top + 3 && FY[y * W + x] < frLip(x + Math.floor(mnHash(Math.floor((FB[y * W + x] + 1) / MN_T), 7, s) * 64), Math.floor((FB[y * W + x] + 1) / MN_T)))) continue;
          const k = x - x0, u = (x - L) / Math.max(1, R2 - L), lane = (k + fid + (mnHash(Math.floor((y + fid) / 5), k, s + 329) < .25 ? 1 : 0)) % 3;
          let b = u < .34 ? 4 : u < .67 ? 3 : 2;
          if (x === L || x === R2) b = 1;                            // its edges, dark against the stone
          else if (lane === 0) b -= 1;                               // long grooves down it
          else if (lane === 1 && u < .6) b += 1;                     // and long streaks of light
          if (x !== L && x !== R2 && u < .4 && mnHash(x, y, s + 325) < .12) b = 5;
          put(y * W + x, IC[Math.max(0, Math.min(5, b))]);
        }
      }
      const pearl = mnHash(tx, ty, s + 326) < .35;
      let py = 0;
      if (pearl) {                                                   // a frost pearl, frozen in
        const px0 = Math.floor(xc) - 1;
        py = top + Math.floor((bot - top) * .4);
        for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 2; dx++) if ((dx === -1 || dx === 2) !== (dy === -1 || dy === 2)) put((py + dy) * W + px0 + dx, IC[4]);
        put(py * W + px0, Pr[2]); put(py * W + px0 + 1, Pr[1]); put((py + 1) * W + px0, Pr[1]); put((py + 1) * W + px0 + 1, Pr[0]);
        m.twinkles.push([px0, py, mnHash(tx, ty, s + 327), 'pearl']);
      }
      const cy = bot + 2, rx = w / 2 + 6, ry = 6;                    // where it splashed: a fan of ice out over the floor
      for (let y = bot + 1; y <= cy + ry; y++) for (let x = Math.floor(xc - rx); x <= xc + rx; x++) {
        const e = ((x + .5 - xc) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 + (maNoise(x, y, 2, s + 328) - .5) * .35;
        if (!floorAt(x, y) || e > 1) continue;
        const near = Math.abs(x + .5 - xc) < w / 2 + 1 && y <= bot + 2;
        put(y * W + x, e > .74 ? (maBayer(x, y) < .55 ? IC[4] : IC[3]) : near ? IC[3] : (x * 2 + y * 3) % 7 === 0 && e < .55 ? IC[4] : e < .4 ? IC[3] : IC[2]);
      }
      m.falls.push({x: xc, x0, w, top, bot, pearl, py, got: 0});
      m.glows.push([xc, (top + bot) / 2, 16, .15, '160,215,255']);
    }
    // along the foot of the faces: snowy pebbles, spikes of ice, clumps of snow
    const rubblePal = {L: SN[3], B: FC[3], d: FC[5]};
    for (let x = 0; x < W; x += 3) for (let y = 1; y < H; y++) {
      const i = y * W + x;
      if (!(S[i - W] && FY[i - W] >= 0 && !S[i])) continue;
      const h = mnHash(x, y, s + 331);
      if (h < .08) stamp(MA_BITS.pebbles, x - 1, y - 1, floorAt, rubblePal);
      else if (h < .115) { const bit = h < .1 ? MA_BITS.shard : MA_BITS.shard2; stamp(bit, x - 2, y - bit.length + 3, floorAt, icePal); }
      else if (h < .14) stamp(MA_BITS.clump, x - 2, y, floorAt, snowPal);
    }
    for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (isWall(tx, ty)) continue;
      const h = mnHash(tx, ty, s + 341), x0 = tx * MN_T + 2 + Math.floor(mnHash(tx, ty, s + 342) * 10), y0 = ty * MN_T + 3 + Math.floor(mnHash(tx, ty, s + 343) * 10);
      if (h < .025 && fits(MA_BITS.shard2, x0, y0)) stamp(MA_BITS.shard2, x0, y0, floorAt, icePal);
      else if (h < .06 && fits(MA_BITS.clump, x0, y0)) stamp(MA_BITS.clump, x0, y0, floorAt, snowPal);
    }
    // under each crack where snow sifts down: a little heap of it, and flakes scattered round
    for (const t of m.sifts || []) {
      const {x: sx, y: sy} = t;
      for (let y = sy - 13; y <= sy + 13; y++) for (let x = sx - 14; x <= sx + 14; x++) {
        if (!floorAt(x, y)) continue;
        const e = ((x + .5 - sx) / 6.5) ** 2 + ((y + .5 - sy) / 3.6) ** 2, d = Math.hypot(x - sx, (y - sy) * 1.4);
        if (e <= 1) put(y * W + x, y < sy - 1 ? SN[4] : y < sy + 1 ? (x < sx + 2 ? SN[3] : SN[2]) : e > .55 ? SN[1] : SN[2]);
        else if (d < 14 && mnHash(x, y, s + 351) < (1 - d / 14) * .3) put(y * W + x, d < 9 ? SN[3] : SN[2]);
      }
      m.glows.push([sx, sy - 2, 20, .14, '200,225,255']);
    }
  } else {
    // the deeper depths, still in their greybox clothes: a pebble or two, and their touch
    const AC = A.accent.map(mnRGB);
    for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      if (isWall(tx, ty)) continue;
      const near = isWall(tx, ty - 1) || isWall(tx - 1, ty) || isWall(tx + 1, ty) || isWall(tx, ty + 1);
      if (mnHash(tx, ty, s + 81) < (near ? .55 : .12)) {
        const n = 3 + Math.floor(mnHash(tx, ty, s + 82) * 5);
        for (let j = 0; j < n; j++) {
          const x = tx * MN_T + Math.floor(mnHash(tx * 7 + j, ty, s + 83) * 15), y = ty * MN_T + 3 + Math.floor(mnHash(tx, ty * 7 + j, s + 84) * 12);
          if (floorAt(x, y)) put(y * W + x, AC[j % 3 === 0 ? 1 : 0]);
          if (m.depth === 4 && floorAt(x + 1, y)) put(y * W + x + 1, AC[0]);
        }
      }
    }
  }

  // daylight down the shaft: a pale patch under the rope, where a little grass has taken
  {
    const cx = ropeX * MN_T + 8, cy = (ropeY + 1) * MN_T + 5, rx = 15, ry = 9;
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (!floorAt(x, y) || e > 1 - maBayer(x, y) * .35) continue;
      const j = (y * W + x) * 4, lift = e < .45 ? 1.13 : 1.07;
      px[j] = Math.min(255, px[j] * lift + 4); px[j + 1] = Math.min(255, px[j + 1] * lift + 3); px[j + 2] = Math.min(255, px[j + 2] * lift);
    }
    const Gr = (A.grass || ['#7d8f58', '#9aaa6a', '#b8c484']).map(C), grassPal = {...pal, g: Gr[0], G: Gr[1], a: Gr[2]};
    for (let k = 0; k < 7; k++) {
      const a = mnHash(k, ropeX, s + 91) * Math.PI * 2, r = .35 + mnHash(k, ropeY, s + 92) * .6;
      const x = Math.round(cx + Math.cos(a) * rx * r), y = Math.round(cy + Math.sin(a) * ry * r);
      stamp(k < 4 ? MA_BITS.tuft : MA_BITS.sprout, x - 1, y - 1, floorAt, grassPal);
      if (A.life && k === 5) stamp(MA_BITS.flower, x + 3, y - 2);
    }
  }

  g.putImageData(img, 0, 0);
  if (m.open && m.ladderAt >= 0) mnPaintHole(m, g);
  return c;
}

// The ladder hole, once it's open: a dark pit with a lip of stones round it and the
// top of a wooden ladder going down.
const MA_HOLE = (() => {
  const P = {k: '#2a2026', D: '#120c12', d: '#1d151c', s: '#6d6474', S: '#8f8797', w: '#a8784a', W: '#c99a62', b: '#6f4a30'};
  return mnGrid([
    '...kkkkkkkkkk...',
    '..kSSsSSSsSSsk..',
    '.kSskkkkkkkksSk.',
    'kSskwkddddkwksSk',
    'kSkdWddddddWdkSk',
    'ksdDwwwwwwwwDdsk',
    'kSdDwDDDDDDwDdSk',
    'ksdDWwwwwwwWDdsk',
    'kSkDwDDDDDDwDkSk',
    '.kSkbDDDDDDbkSk.',
    '..kSskkkkkksSk..',
    '...kkkkkkkkkk...',
  ], P, 16, 12);
})();
function mnPaintHole(m, g) {
  const tx = m.ladderAt % m.TW, ty = Math.floor(m.ladderAt / m.TW);
  g.drawImage(MA_HOLE, tx * MN_T, ty * MN_T + 2);
}

// ------------------------------------------------------------------ her pickaxe
// Drawn pixel by pixel along the angle of the swing, so it stays crisp at any angle:
// a two-pixel ash handle, darker where her hands are, an iron collar and a curved
// steel head, lit on its leading edge. She lifts it back a touch, then brings it
// down hard; a pale smear follows the head, and on the hit a spark flies and a
// puff of dust comes off the stone.
const MA_PICK = {hand: '#5a3a28', handD: '#46301f', wood: '#c08a52', woodD: '#8a5c36', collar: '#3e4350',
                 hi: '#f2f6fa', steel: '#b4bcc8', steelD: '#7a828f', back: '#4d535f', tip: '#ffffff'};
function maPickPose(s, k) {
  const ease = k * k * 1.6 - k * .6;                       // a little wind-up, then down hard
  let a0, a1, px, py, fx = 1;
  if (s.dir === 'side') { fx = s.flip ? 1 : -1; px = witch.x + fx * 3; py = witch.y - 16; a0 = 118; a1 = -28; }
  else if (s.dir === 'down') { px = witch.x + 6; py = witch.y - 15; a0 = 104; a1 = -82; }
  else { px = witch.x + 6; py = witch.y - 17; a0 = -44; a1 = 98; }
  return {px, py, fx, ang: (a0 + (a1 - a0) * ease) * Math.PI / 180, dirn: Math.sign(a1 - a0)};
}
function mnPick(s, t) {
  const p = G.t - s.t, k = Math.min(1, p / MN_HIT), back = Math.min(1, Math.max(0, (p - MN_HIT) / (MN_SWING - MN_HIT)));
  const P = MA_PICK, L = 10;
  const pose = maPickPose(s, k), {px, py, fx} = pose;
  const ang = pose.ang - back * 16 * pose.dirn * Math.PI / 180;      // and eases back up after the hit
  const dx = Math.cos(ang) * fx, dy = -Math.sin(ang), nx = -dy, ny = dx;
  const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
  if (k > .45 && k < 1 || (k >= 1 && p < MN_HIT + .05)) {          // the smear behind the head
    for (let j = 1; j <= 7; j++) {
      const kk = k - j * .07;
      if (kk < .3) break;
      const q2 = maPickPose(s, kk), ex = Math.cos(q2.ang) * fx, ey = -Math.sin(q2.ang);
      ctx.globalAlpha = (1 - j / 8) * .55 * (k >= 1 ? Math.max(0, 1 - (p - MN_HIT) / .05) : 1);
      for (const r of [L - 1, L, L + 1]) dot(q2.px + ex * r, q2.py + ey * r, j < 3 ? '#ffffff' : '#fff2d4');
    }
    ctx.globalAlpha = 1;
  }
  for (let i = -1; i <= L; i += .5) {                              // the handle
    const grip = i < 2.5;
    dot(px + dx * i, py + dy * i, grip ? P.hand : P.wood);
    dot(px + dx * i + nx * fx, py + dy * i + ny * fx, grip ? P.handD : P.woodD);
  }
  const hx = px + dx * L, hy = py + dy * L;
  for (let j = -6; j <= 6; j += .5) {                              // the head: a crescent, its points curving back toward her
    const a = Math.abs(j), bend = a * a / 13, x = hx + nx * j * fx - dx * bend, y = hy + ny * j * fx - dy * bend;
    if (a <= 4) dot(x - dx, y - dy, P.back);                         // thick in the middle, with a dark back
    if (a <= 2) dot(x - dx * 2, y - dy * 2, P.steelD);
    dot(x + dx * .5, y + dy * .5, a >= 5.5 ? P.tip : a >= 3.5 ? P.hi : P.steel);
  }
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) dot(hx - dx * (1 + a) + nx * fx * (b - .5), hy - dy * (1 + a) + ny * fx * (b - .5), P.collar);
}

// the spark and dust where the pick bites
const MA_FX = [];
const _mnHitMA = mnHit;
mnHit = function (m, r) {
  const hard = r.kind === 'ore' && (mineS().pick || 0) < r.tier;
  const cx = r.tx * MN_T + 8, cy = r.ty * MN_T + 9, d = Math.hypot(witch.x - cx, witch.y - 8 - cy) || 1;
  MA_FX.push({x: cx + (witch.x - cx) / d * 4, y: cy + (witch.y - 8 - cy) / d * 3, t: G.t, hard});
  return _mnHitMA(m, r);
};
const _drawMineFxMA = drawMineFx;
drawMineFx = function (t) {
  _drawMineFxMA(t);
  if (!mm()) return;
  for (let i = MA_FX.length - 1; i >= 0; i--) {
    const f = MA_FX[i], a = G.t - f.t;
    if (a > .4) { MA_FX.splice(i, 1); continue; }
    if (a < .12) {                                                // the spark: a little star, shrinking
      const r = a < .04 ? 3 : a < .08 ? 2 : 1, x = Math.round(f.x), y = Math.round(f.y);
      ctx.fillStyle = f.hard ? '#ffd98a' : '#fff6dc';
      for (let k = 1; k <= r; k++) { ctx.fillRect(x - k, y, 1, 1); ctx.fillRect(x + k, y, 1, 1); ctx.fillRect(x, y - k, 1, 1); ctx.fillRect(x, y + k, 1, 1); }
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1);
      if (r > 1) { ctx.fillStyle = 'rgba(255,240,200,.6)'; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.fillRect(x + u, y + v, 1, 1); }
    }
    if (!f.hard) {                                                // a puff of stone dust, drifting up and away
      const u = a / .4;
      ctx.globalAlpha = (1 - u) * .55;
      ctx.fillStyle = '#d8d0c4';
      for (let k = 0; k < 5; k++) {
        const ang = k / 5 * Math.PI * 2 + 1.1, rr = 2 + u * 7;
        const x = Math.round(f.x + Math.cos(ang) * rr), y = Math.round(f.y - 1 + Math.sin(ang) * rr * .5 - u * 4);
        ctx.fillRect(x, y, u < .5 ? 2 : 1, 1);
      }
      ctx.globalAlpha = 1;
    }
  }
};

// ------------------------------------------------------------------ the landing, drawn
// Hazel’s bench with a folded quilt on it, her bucket lift (a pulley, a rope and a
// banded bucket, with a crank on one post), the lantern on its post, and the rope
// down from the shaft above, knotted at the end.
{
  const P = {k: '#33262c', W: '#dcae72', w: '#b98450', d: '#8a5c36', D: '#5e3c26', Q: '#e9969a', q: '#c46e7a', C: '#f6e8c8', c: '#d9c39c', B: '#9cc4e0', b: '#6f98bc', m: '#8d929c', M: '#c3c8d0', n: '#5d636e', y: '#ffd98a', Y: '#fff4c8', o: '#f0a050', r: '#d8c39a', R: '#a88e66', g: '#6f9448'};
  const grid = rows => mnGrid(rows, P, Math.max(...rows.map(r => r.length)), rows.length);
  MN_PROPS.bench = grid([
    '...kkkkkkkkkkkkkkkkkkkkkkkk...',
    '...kWWWWWWWWWWWWWWWWWWWWWWk...',
    '...kwwwwwwwwwwwwwwwwwwwwwwk...',
    '...kkkkkkkkkkkkkkkkkkkkkkkk...',
    '...kdk...kdk...kdk...kdk......',
    '...kdk...kdk...kdk.kkkkkkkkkk.',
    '.kkkkkkkkkkkkkkkkkkkQQCCQQCCk.',
    'kWWWWWWWWWWWWWWWWWkQQCCQQCCQk.',
    'kwwwwwwwwwwwwwwwwwkCCBBCCQQCk.',
    'kWWWWWWWWWWWWWWWWWkqqqqqqqqqk.',
    'kddddddddddddddddddkQCCQQCCQk.',
    '.kkkkkkkkkkkkkkkkkkkkkkkkkkk..',
    '.kdk......................kdk.',
    '.kDk......................kDk.',
    '.kkk......................kkk.',
  ]);
  MN_PROPS.lift = grid([
    'kkkkkkkkkkkkkkkkkkkkkkkkkkkk',
    'kWWWWWWWWWWWWWWWWWWWWWWWWWWk',
    'kwwwwwwwwwwwwwwwwwwwwwwwwwwk',
    'kkkkkkkkkkkkkMMkkkkkkkkkkkkk',
    '.kWdk......kkMmMkk......kWdk',
    '.kWdk.....kMnkkkmMk.....kWdk',
    '.kWdk.....kmk.r.kmk.....kWdk',
    '.kWdk.....kMnkrkkmk.....kWdk',
    '.kWdk......kkMrMkk......kWdk',
    '.kWdk.........Rk........kWdkkk',
    '.kWdk.........rk........kWdkWk',
    '.kWdk.........rk........kWdkdk',
    '.kWdk.........Rk........kWdkkk',
    '.kWdk.........rk........kWdk.',
    '.kWdk.......kkrkk.......kWdk.',
    '.kWdk......kMkkkMk......kWdk.',
    '.kWdk.....kkkkkkkkk.....kWdk.',
    '.kWdk.....kWWWWWWWk.....kWdk.',
    '.kWdk.....kwwwwwwwk.....kWdk.',
    '.kWdk.....kMMMMMMMk.....kWdk.',
    '.kWdk.....kwwdwwdwk.....kWdk.',
    '.kWdk.....kwwdwwdwk.....kWdk.',
    '.kWdk.....kMMMMMMMk.....kWdk.',
    '.kWdk......kddddDk......kWdk.',
    'kkWdkk......kkkkk......kkWdkk',
    'kdddDk.................kdddDk',
    'kkkkkk.................kkkkkk',
  ]);
  MN_PROPS.lantern = grid([
    '....kkk....',
    '...kMMMk...',
    '..kkkkkkk..',
    '.kMYYYYYMk.',
    '.kMYyyyYMk.',
    '.kMyyoyyMk.',
    '.kMyoooyMk.',
    '.kMYyyyYMk.',
    '..kkkkkkk..',
    '...kmmmk...',
    '....kdk....',
    '....kWk....',
    '....kwk....',
    '....kwk....',
    '....kdk....',
    '....kWk....',
    '....kwk....',
    '....kwk....',
    '....kwk....',
    '...kkdkk...',
    '..kdwwwDk..',
    '..kkkkkkk..',
  ]);
  MN_PROPS.rope = grid([
    '..rk..',
    '..Rk..',
    '..rk..',
    '..rk..',
    '..Rk..',
    '..rk..',
    '..rk..',
    '..Rk..',
    '..rk..',
    '..rk..',
    '..Rk..',
    '..rk..',
    '..rk..',
    '..Rk..',
    '..rk..',
    '..rk..',
    '..Rk..',
    '..rk..',
    '..rk..',
    '..Rk..',
    '..rk..',
    '..rk..',
    '..Rk..',
    '..rk..',
    '..rk..',
    '..Rk..',
    '..rk..',
    '.kRRk.',
    '.krRk.',
    '..rk..',
    '.kRrk.',
    'kr.rRk',
    'kR..rk',
    '.kkkk.',
  ]);
}

// ------------------------------------------------------------------ the Old Workings: rails, carts, lanterns
// Where the rails run: along the longest straight runs of open floor, two or three of
// them, never side by side. An old cart sits on some, wherever it won't shut off any
// of the floor (it can't be dug away like a rock).
function maTracks(m) {
  const {TW, TH, tiles, rocks} = m, R = mnRandom((m.seed ^ 0x7a11) >>> 0), used = new Uint8Array(TW * TH);
  const open = i => tiles[i] === MN_FLOOR && i !== m.ladderAt;
  const runs = [];
  for (let ty = 3; ty < TH - 4; ty++) {
    let a = -1;
    for (let tx = 0; tx <= TW; tx++) {
      const ok = tx < TW && open(ty * TW + tx);
      if (ok && a < 0) a = tx;
      if (!ok && a >= 0) { if (tx - a >= 5) runs.push({dir: 'h', ty, a, b: tx - 1, len: tx - a}); a = -1; }
    }
  }
  for (let tx = 1; tx < TW - 1; tx++) {
    let a = -1;
    for (let ty = 2; ty <= TH - 3; ty++) {
      const ok = ty < TH - 3 && open(ty * TW + tx);
      if (ok && a < 0) a = ty;
      if (!ok && a >= 0) { if (ty - a >= 6) runs.push({dir: 'v', tx, a, b: ty - 1, len: ty - a}); a = -1; }
    }
  }
  const cells = r => Array.from({length: r.len}, (_, k) => r.dir === 'h' ? r.ty * TW + r.a + k : (r.a + k) * TW + r.tx);
  // a long run up the floor keeps only a stretch of it, from a wall end where it can
  for (const r of runs) {
    if (r.dir !== 'v' || r.len <= 9) continue;
    const L = 6 + Math.floor(R() * 4), atTop = R() < .5;
    if (atTop) r.b = r.a + L - 1; else r.a = r.b - L + 1;
    r.len = L;
  }
  runs.forEach(r => r.score = r.len + R() * 3);
  runs.sort((p, q) => q.score - p.score);
  m.tracks = [];
  const want = m.den && MN_DEN[m.den].tracks != null ? MN_DEN[m.den].tracks : m.plan ? 1 : R() < .3 ? 1 : 2;
  for (const dir of R() < .7 ? ['h', 'v'] : ['v', 'h']) {
    if (m.tracks.length >= want) break;
    for (const r of runs) {
      if (r.dir !== dir) continue;
      const c = cells(r);
      // not over another track, nor anywhere near one
      if (c.some(i => { const x = i % TW, y = Math.floor(i / TW); for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (used[(y + dy) * TW + x + dx]) return true; return false; })) continue;
      c.forEach(i => used[i] = 1);
      m.tracks.push(r);
      break;
    }
  }
  if (m.plan) return;
  // an old cart on some of them
  const spawn = m.rope + TW, rx = m.rope % TW, ry = Math.floor(m.rope / TW), carts = new Set();
  const whole = () => {
    const d = mnSteps(tiles, TW, spawn, j => rocks.has(j) || carts.has(j)), d2 = mnSteps(tiles, TW, spawn, j => carts.has(j));
    for (let i = 0; i < tiles.length; i++) {
      if (!tiles[i] || carts.has(i)) continue;
      if (d2[i] < 0 || (!rocks.has(i) && d[i] < 0)) return false;
    }
    return true;
  };
  if (!whole()) return;
  for (const tr of m.tracks) {
    if (R() > .7) continue;
    const c = cells(tr).filter(i => !rocks.has(i) && Math.abs(i % TW - rx) + Math.abs(Math.floor(i / TW) - ry) > 3).sort(() => R() - .5);
    for (const i of c.slice(0, 4)) {
      carts.add(i);
      if (whole()) {
        const tx = i % TW, ty = Math.floor(i / TW), fill = R() < .5 ? 'c' : '';
        m.things.push(tr.dir === 'h' ? {id: 'cart_h' + fill, tiles: [i], x: tx * MN_T + 8, base: ty * MN_T + 11, cart: 1}
                                     : {id: 'cart_v' + fill, tiles: [i], x: tx * MN_T + 8, base: ty * MN_T + 14, cart: 1});
        break;
      }
      carts.delete(i);
    }
  }
}
// The Crystal Caves: a pool or two lit from underneath, and two or three tall
// crystals that ring when she taps them. Both stand where they won't shut off any
// of the floor, out on open ground with no rock to break first.
// Finding room on a floor for things that stand on it: a spot is good if it's open
// ground and every bit of the floor can still be reached once it's taken.
function maPlacer(m, salt) {
  const {TW, TH, tiles, rocks} = m, R = mnRandom((m.seed ^ salt) >>> 0);
  const rx = m.rope % TW, ry = Math.floor(m.rope / TW), spawn = m.rope + TW, block = new Set(m.things.flatMap(t => t.tiles));
  const ok = i => tiles[i] === MN_FLOOR && !rocks.has(i) && !block.has(i) && i !== m.ladderAt && Math.abs(i % TW - rx) + Math.abs(Math.floor(i / TW) - ry) > 3;
  const whole = () => {
    const d = mnSteps(tiles, TW, spawn, j => rocks.has(j) || block.has(j)), d2 = mnSteps(tiles, TW, spawn, j => block.has(j));
    for (let i = 0; i < tiles.length; i++) {
      if (!tiles[i] || block.has(i)) continue;
      if (d2[i] < 0 || (!rocks.has(i) && d[i] < 0)) return false;
    }
    return true;
  };
  if (!whole()) return null;
  const placed = [];
  const apart = (tx, ty, w, h, gap) => placed.every(p => tx + w + gap <= p.tx || p.tx + p.w + gap <= tx || ty + h + gap <= p.ty || p.ty + p.h + gap <= ty);
  const tryPut = (w, h, gap) => {
    const spots = [];
    for (let ty = 2; ty + h <= TH - 2; ty++) for (let tx = 1; tx + w <= TW - 1; tx++) {
      let good = apart(tx, ty, w, h, gap);
      for (let y = ty; y < ty + h && good; y++) for (let x = tx; x < tx + w && good; x++) good = ok(y * TW + x);
      if (good) spots.push([tx, ty]);
    }
    for (const [tx, ty] of spots.sort(() => R() - .5).slice(0, 12)) {
      const cells = [];
      for (let y = ty; y < ty + h; y++) for (let x = tx; x < tx + w; x++) cells.push(y * TW + x);
      cells.forEach(i => block.add(i));
      if (whole()) { placed.push({tx, ty, w, h}); return {tx, ty, w, h, cells}; }
      cells.forEach(i => block.delete(i));
    }
    return null;
  };
  return {R, ok, block, tryPut};
}
function maCaves(m) {
  m.pools = m.things.filter(t => t.pool).map(t => t.pool);       // a den's own pool, laid by hand (minefriends.js)
  if (m.plan) return;
  const P = maPlacer(m, 0xc415);
  if (!P) return;
  const {R, tryPut} = P;
  // the pools: as big as there's room for
  for (let k = 0, want = R() < .3 ? 1 : 2; k < want; k++) {
    const p = tryPut(3, 2, 2) || tryPut(2, 2, 2) || tryPut(2, 1, 2);
    if (!p) break;
    m.things.push({id: 'pool', flat: 1, tiles: p.cells, x: p.tx * MN_T + p.w * 8, base: (p.ty + p.h) * MN_T - 2, hit: [p.w * MN_T, p.h * MN_T], pool: p});
    m.pools.push(p);
  }
  // the singing crystals: taller ones ring lower
  const spires = [];
  for (let k = 0, want = R() < .4 ? 3 : 2; k < want; k++) {
    const p = tryPut(1, 1, 3);
    if (!p) break;
    const kind = R() < .7 ? 'ame' : 'ice', tall = R() < .5 ? 1 : 0;
    const t = {id: `spire_${kind}${tall}`, tiles: p.cells, x: p.tx * MN_T + 8, base: p.ty * MN_T + 14, sing: {kind, tall}};
    m.things.push(t); spires.push(t);
  }
  const scale = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86];
  let at = 3 + Math.floor(R() * 3);
  spires.sort((a, b) => b.sing.tall - a.sing.tall || R() - .5).forEach(t => { t.sing.note = scale[Math.min(scale.length - 1, at)]; at += 2; });
}
// The Ember Deep: a hot spring or two, as big as there's room for, and two to four
// steam vents, little cones of crust that puff every few seconds.
const MA_VENT_TOP = [10, 12];                            // how far above its foot a vent's crater is, small and big
function maEmber(m) {
  m.springs = []; m.vents = [];
  if (m.plan) return;
  const P = maPlacer(m, 0xe3b1);
  if (!P) return;
  const {R, ok, block, tryPut} = P, {TW} = m;
  for (let k = 0, want = R() < .45 ? 1 : 2; k < want; k++) {
    const p = tryPut(3, 2, 2) || tryPut(2, 2, 2);
    if (!p) break;
    m.things.push({id: 'spring', flat: 1, tiles: p.cells, x: p.tx * MN_T + p.w * 8, base: (p.ty + p.h) * MN_T - 2, hit: [p.w * MN_T, p.h * MN_T], spring: p});
    m.springs.push(p);
  }
  for (let k = 0, want = 2 + Math.floor(R() * 3); k < want; k++) {
    const p = tryPut(1, 1, 3);
    if (!p) break;
    const big = R() < .5 ? 1 : 0, base = p.ty * MN_T + 13;
    const v = {tx: p.tx, ty: p.ty, x: p.tx * MN_T + 8, y: base - MA_VENT_TOP[big], gy: base - 2, ph: R() * 6, every: 3.2 + R() * 2.6};
    m.things.push({id: `vent${big}`, tiles: p.cells, x: v.x, base, shadow: 9, vent: v});
    m.vents.push(v);
  }
}
// The Frost Vaults: two or three cracks high above where snow sifts down, each with a
// little heap of it underneath (she can pat one into a snow pup). Walk-over, so no tiles.
function maFrost(m) {
  m.sifts = [];
  if (m.plan) return;
  const P = maPlacer(m, 0xf205);
  if (!P) return;
  const {R, tryPut} = P;
  for (let k = 0, want = 2 + (R() < .4 ? 1 : 0); k < want; k++) {
    const p = tryPut(1, 1, 3);
    if (!p) break;
    const t = {id: 'sift', flat: 1, tiles: [], x: p.tx * MN_T + 8, base: p.ty * MN_T + 13, hit: [16, 12], y: p.ty * MN_T + 10, ph: R() * 9};
    m.things.push(t); m.sifts.push(t);
  }
}
const _mnBuildMA = mnBuild;
mnBuild = function (n, seed) {
  const m = _mnBuildMA(n, seed);
  const A = maArt(m.depth);
  if (A.works) maTracks(m);
  if (A.crystal) maCaves(m);
  if (A.ember) maEmber(m);
  if (A.frost) maFrost(m);
  return m;
};

// the carts and the lanterns
const MA_LAMP = {};
{
  const P = {k: '#2e2226', I: '#b3aaa2', i: '#857b74', j: '#5c5450', u: '#a0654a', x: '#241a1a', X: '#3a2c2a',
             W: '#a8794c', w: '#8a603c', d: '#6a472c', D: '#4e3322', c: '#3a3436', C: '#5f595b', h: '#8e898b'};
  const grid = rows => mnGrid(rows, P, Math.max(...rows.map(r => r.length)), rows.length);
  const cartH = top => grid([
    ...top,
    'kjIIIIIIIuIIIIIIIIIIIIjk',
    'kWWWWWjWWWWWWWWWWjWWWWWk',
    'kwwwwwjwwdwwwwwwwjwwwwwk',
    'kWWWWWjWWWWWWWWWWjWWuWWk',
    'kwwwwwjwwwwwwwwwwjwwwwwk',
    'kdddddjddddddddddjdddddk',
    '.kkkkkkkkkkkkkkkkkkkkkk.',
    '..kkkkk..........kkkkk..',
    '.kiIIijk........kiIIijk.',
    '.kIjjIjk........kIjjIjk.',
    '.kijjijk........kijjijk.',
    '..kkkkk..........kkkkk..',
  ]);
  MN_PROPS.cart_h = cartH([
    '.kkkkkkkkkkkkkkkkkkkkkk.',
    'kIIIIIIIIIIIIIIIIIIIIIIk',
    'kixxxxxxxxxxxxxxxxxxxxik',
    'kiXxxxxxxxxxxxxxxxxxxxik',
  ]);
  MN_PROPS.cart_hc = cartH([
    '.........kkkkk..........',
    '......kkkcChCckkk.......',
    '....kkcCcccCcccCckkk....',
    '..kkcccCchcccCcccccCkk..',
    '.kIcCcIIIcCcIIIIcccCIIk.',
    'kicccccccccccccccccCccik',
    'kiCccCcccchcccCcccccccik',
  ]);
  const cartV = top => grid([
    ...top,
    'kjIIIIIIIIIIIIjk',
    'kWWWWWWWWWWWWWWk',
    'kwjwwwwwwwwwwjwk',
    'kWjWWWWWWWWWWjWk',
    'kwjwwwwwdwwwwjwk',
    'kWjWWWuWWWWWWjWk',
    'kdjddddddddddjdk',
    '.kkkkkkkkkkkkkk.',
    '.kjk........kjk.',
    '.kik........kik.',
    '.kjk........kjk.',
    '..k..........k..',
  ]);
  MN_PROPS.cart_v = cartV([
    '.kkkkkkkkkkkkkk.',
    'kIIIIIIIIuIIIIIk',
    'kixxxxxxxxxxxxik',
    'kiXxxxxxxxxxxxik',
    'kixxxxxxxxxxxxik',
  ]);
  MN_PROPS.cart_vc = cartV([
    '.....kkkkk......',
    '...kkcChCckk....',
    '..kcccCcccCckk..',
    '.kIcCcccCcccCIk.',
    'kicccchcccccccik',
    'kiCcccCcccCcccik',
    'kicccccccchcccik',
  ]);
  const L = {k: '#2a2224', m: '#5d5853', M: '#8a847c', g: '#36424a', G: '#5f7282', s: '#a6b4bf', y: '#ffcf7a', Y: '#fff2c4', o: '#f39a4a'};
  const lamp = rows => mnGrid(rows, L, 5, rows.length);
  MA_LAMP.cold = lamp(['..k..', '.kMk.', 'kmmmk', 'kgsgk', 'kgGgk', 'kgggk', 'kmmmk', '.kkk.']);
  MA_LAMP.lit = lamp(['..k..', '.kMk.', 'kmmmk', 'kyYyk', 'kyoyk', 'kyyyk', 'kmmmk', '.kkk.']);
}

// tap a cart: she has a rummage (once); tap a cold lantern: she lights it
const _mnThingMA = mnThing;
mnThing = function (t) {
  if (!t.cart) return _mnThingMA(t);
  const m = mm(), side = t.id.startsWith('cart_h') ? [[t.x, t.base + 12, 'up'], [t.x - 18, t.base + 2, 'side'], [t.x + 18, t.base + 2, 'side']]
                                                  : [[t.x - 14, t.base, 'side'], [t.x + 14, t.base, 'side'], [t.x, t.base + 11, 'up']];
  const go = side.find(([x, y]) => free(x, y)) || side[0];
  walkTo(go[0], go[1], () => {
    if (go[2] === 'side') { witch.dir = 'side'; witch.flip = t.x > witch.x; } else witch.dir = 'up';
    if (t.rummaged) { bubble('Just rust and dust in this one now.', witch.x, witch.y - 60, 2.4); return; }
    t.rummaged = 1;
    const r = mnRandom((m.seed + t.tiles[0] * 131) >>> 0)();
    if (t.id.endsWith('c') || r < .45) {
      bubble('An old ore cart, rusted to the rails. A few lumps of coal still rattle about in the bottom.', witch.x, witch.y - 60, 3.2);
      setTimeoutGame(() => mnFind('coal', 2 + Math.floor(r * 3), t.x, t.base - 8), .5);
    } else if (r < .75) {
      bubble('Tucked under the rim of the old cart: a little cloth pouch of miners’ coins.', witch.x, witch.y - 60, 3.2);
      setTimeoutGame(() => { coins(4 + Math.floor(r * 6), t.x, t.base - 10); mnFX('coins', {x: t.x, y: t.base}); }, .5);
    } else {
      bubble('An old ore cart, left where the last miner stopped. Some good stone in the bottom.', witch.x, witch.y - 60, 3.2);
      setTimeoutGame(() => mnFind('stone', 3, t.x, t.base - 8), .5);
    }
  });
};
const maLampAt = (m, x, y) => (m.lamps || []).find(l => !l.lit && Math.abs(x - l.x - 2) < 7 && y > l.y - 6 && y < l.y + 12);
const _mineTapMA = mineTap;
mineTap = function (x, y) {
  const m = mm(), l = m && !GL.faint && maLampAt(m, x, y);
  if (!l) return _mineTapMA(x, y);
  const sx = [l.x + 12, l.x - 8].sort((p, q) => Math.abs(p - witch.x) - Math.abs(q - witch.x)).find(x => free(x, l.bot + 9)) ?? l.x + 2;
  walkTo(sx, l.bot + 9, () => {                                   // beside it, so the lantern shows past her
    witch.dir = 'up';
    if (Math.hypot(witch.x - sx, witch.y - l.bot - 9) > 14) { bubble('Can’t reach that lantern from here.', witch.x, witch.y - 60, 2); return; }
    l.lit = G.t;
    mnFX('sparkle', {x: l.x, y: l.y});
    const S = mineS();
    if (!S.litLamp) { S.litLamp = 1; persist(); bubble('A miner’s lantern, long gone cold. A drop of oil from Hazel’s tin, a strike of a match, and it glows again.', witch.x, witch.y - 60, 3.6); }
    else bubble(['There. A little warmer down here.', 'Another one glowing.', 'That’s better.'][Math.floor(Math.random() * 3)], witch.x, witch.y - 60, 2);
  });
  return true;
};
const _mineItemsMA = mineItems;
mineItems = function (items, t) {
  _mineItemsMA(items, t);
  const m = mm();
  if (!m || !m.lamps) return;
  for (const l of m.lamps) {
    if (!inView(l.x, l.y, 12)) continue;
    items.push([l.bot - 6, () => {
      const sway = l.lit && G.t - l.lit < .9 ? Math.round(Math.sin((G.t - l.lit) * 14) * (1 - (G.t - l.lit) / .9)) : 0;
      ctx.drawImage(l.lit ? MA_LAMP.lit : MA_LAMP.cold, q(l.x + sway), q(l.y - 1));
    }]);
  }
};

// ------------------------------------------------------------------ the glow of the shelf fungi
const _caveSkyMA = caveSky;
caveSky = function () {
  _caveSkyMA();
  const m = Z.mine;
  if (!m) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const l of m.lamps || []) {                                // the lanterns she has lit, warm and flickering
    if (!l.lit || !inView(l.x, l.y, 46)) continue;
    const up = Math.min(1, (G.t - l.lit) / .5), k = up * (.36 + .05 * Math.sin(G.t * 7.1 + l.x) * Math.sin(G.t * 2.3));
    const x = l.x + 2, y = l.y + 4, gg = ctx.createRadialGradient(x, y, 0, x, y, 46);
    gg.addColorStop(0, `rgba(255,190,110,${k})`); gg.addColorStop(.35, `rgba(255,170,90,${k * .45})`); gg.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = gg; ctx.fillRect(x - 46, y - 46, 92, 92);
  }
  if (!m.glows) { ctx.restore(); return; }
  for (const [x, y, r, a, col] of m.glows) {
    if (!inView(x, y, r)) continue;
    const k = a * (.82 + .18 * Math.sin(G.t * 1.3 + x * .7));
    const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
    gg.addColorStop(0, `rgba(${col},${k})`); gg.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
};

// ------------------------------------------------------------------ the Crystal Caves: singing crystals and glowing pools
// A tall crystal on a heap of slate, with two smaller ones leaning off it, in
// amethyst or ice; and the same drawn lighter, for the moment it rings.
const MA_SPIRE = {}, MA_MOTES = [], MA_RIPPLES = [];
{
  const A = MA_ART[2];
  const make = (kind, tall, lit) => {
    const P = A[kind], H = tall ? 27 : 20, Wd = 17, Ht = H + 5;
    const c = document.createElement('canvas'); c.width = Wd; c.height = Ht;
    const g = c.getContext('2d');
    const col = k => lit ? (k === 0 ? P[1] : P[Math.min(5, k + 1)]) : P[k];
    const set = (x, y, k) => { if (x >= 0 && y >= 0 && x < Wd && y < Ht) { g.fillStyle = col(k); g.fillRect(x, y, 1, 1); } };
    const by = Ht - 3;
    maPrism(set, 6, by, H, 5, 0);
    maPrism(set, 3, by + 1, Math.round(H * .42), 3, -.3);
    maPrism(set, 10, by + 1, Math.round(H * .58), 3, .22);
    const peb = {k: A.face[6], L: A.face[1], B: A.face[3], b: A.face[4]};             // a pebble of slate either side of its foot
    for (const [x0, rows] of [[0, ['.kk.', 'kLBk', 'kBbk', '.kk.']], [13, ['.kk', 'kLk', 'kbk', '.k.']]])
      rows.forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch !== '.') { g.fillStyle = peb[ch]; g.fillRect(x0 + dx, Ht - 4 + dy, 1, 1); } }));
    return c;
  };
  for (const kind of ['ame', 'ice']) for (const tall of [0, 1]) {
    MN_PROPS[`spire_${kind}${tall}`] = make(kind, tall, false);
    MA_SPIRE[`spire_${kind}${tall}`] = make(kind, tall, true);
  }
}
const maNearest = spots => spots.filter(([x, y]) => free(x, y)).sort((a, b) => Math.hypot(a[0] - witch.x, a[1] - witch.y) - Math.hypot(b[0] - witch.x, b[1] - witch.y))[0];
function maMotes(t, n) {
  for (let k = 0; k < n; k++) MA_MOTES.push({x: t.x + (Math.random() - .5) * 12, y: t.base - 6 - Math.random() * 20, vy: -5 - Math.random() * 7, t: -k * .05, life: 1.1 + Math.random() * .7, kind: t.sing.kind});
}
// she taps a tall crystal: it rings, and hums; ring them all and they sing together
function maRing(t) {
  const m = mm(), go = maNearest([[t.x - 13, t.base + 1, 'side'], [t.x + 13, t.base + 1, 'side'], [t.x, t.base + 10, 'up']]);
  if (!go) return;
  walkTo(go[0], go[1], () => {
    if (go[2] === 'side') { witch.dir = 'side'; witch.flip = t.x > witch.x; } else witch.dir = 'up';
    t.rungAt = G.t; t.rung = 1;
    mnFX('crystal', {x: t.x, y: t.base, note: t.sing.note});
    maMotes(t, 8);
    const S = mineS(), all = m.things.filter(x => x.sing);
    if (!S.rang) { S.rang = 1; persist(); bubble('It rings like a glass bell, and hums long after. I wonder what the others sound like.', witch.x, witch.y - 60, 3.6); }
    if (all.length >= 2 && all.every(x => x.rung) && !m.sang) { m.sang = 1; setTimeoutGame(() => maSong(m, all, t), 1.1); }
  });
}
function maSong(m, all, last) {
  if (mm() !== m) return;
  const order = all.slice().sort((a, b) => a.sing.note - b.sing.note);
  mnFX('crystalsong', {x: last.x, y: last.base, notes: order.map(t => t.sing.note)});
  order.forEach((t, k) => setTimeoutGame(() => { t.rungAt = G.t; maMotes(t, 6); }, k * .18));
  setTimeoutGame(() => order.forEach(t => { t.rungAt = G.t; maMotes(t, 10); }), order.length * .18 + .25);
  const S = mineS();
  S.songs = (S.songs || 0) + 1; persist();
  setTimeoutGame(() => {
    if (mm() !== m) return;
    const r = Math.random();
    mnFind(r < .3 ? 'amethyst' : r < .7 ? 'geode' : 'quartz', 1, last.x, last.base - 12);
    bubble(S.songs === 1 ? 'They’re all singing together! And the song has shaken something loose.' : 'The crystals sing together again.', witch.x, witch.y - 60, 3.2);
  }, order.length * .18 + .9);
  if (S.songs === 1) setTimeoutGame(() => toast('Crystal song', 'Ring every tall crystal on a floor and they sing together, and the song shakes something loose.', 'm_amethyst'), 4.4);
}
// she kneels by a pool and looks in
function maPool(t) {
  const p = t.pool, x0 = p.tx * MN_T, y0 = p.ty * MN_T, x1 = x0 + p.w * MN_T, y1 = y0 + p.h * MN_T, my = (y0 + y1) / 2;
  const go = maNearest([[t.x, y1 + 8, 'up'], [t.x, y0 - 3, 'down'], [x0 - 9, my + 5, 'side', true], [x1 + 9, my + 5, 'side', false]]);
  if (!go) return;
  walkTo(go[0], go[1], () => {
    witch.dir = go[2];
    if (go[2] === 'side') witch.flip = go[3];
    MA_RIPPLES.push({x: t.x + (Math.random() - .5) * 6, y: my, t: G.t, rx: p.w * 5});
    mnFX('plip', {x: t.x, y: my});
    const S = mineS();
    const line = !S.pool ? 'A pool, lit from underneath. The water’s so clear and still you could count the crystals on the bottom.'
      : ['Tiny lights drift up through the water, slow as snow.', 'It’s cold as snowmelt, and it glows like a lantern.', 'Something small and silver flicked away under the bank.'][Math.floor(Math.random() * 3)];
    if (!S.pool) { S.pool = 1; persist(); }
    bubble(line, witch.x, witch.y - 60, 3.2);
  });
}
const _mnThingCC = mnThing;
mnThing = function (t) {
  if (t.sing) return maRing(t);
  if (t.pool) return maPool(t);
  return _mnThingCC(t);
};
// a crystal just rung shows lighter for a moment, and shivers
const _mineItemsCC = mineItems;
mineItems = function (items, t) {
  _mineItemsCC(items, t);
  const m = mm();
  if (!m) return;
  for (const th of m.things) {
    if (!th.sing || th.rungAt === undefined || G.t - th.rungAt > 1.6 || !inView(th.x, th.base - 14, 24)) continue;
    const a = 1 - (G.t - th.rungAt) / 1.6, img = MA_SPIRE[th.id], sh = G.t - th.rungAt < .3 ? (Math.floor(G.t * 40) % 2 ? 1 : 0) : 0;
    items.push([th.base + .01, () => { ctx.globalAlpha = a * a; ctx.drawImage(img, q(th.x - img.width / 2 + sh), q(th.base + 1 - img.height)); ctx.globalAlpha = 1; }]);
  }
};
// ripples on a pool she's looking into
const _drawMineFxCC = drawMineFx;
drawMineFx = function (t) {
  _drawMineFxCC(t);
  if (!mm()) return;
  for (let i = MA_RIPPLES.length - 1; i >= 0; i--) {
    const r = MA_RIPPLES[i], u = (G.t - r.t) / 1.1;
    if (u >= 1) { MA_RIPPLES.splice(i, 1); continue; }
    ctx.fillStyle = r.col || '#d8fbff';
    for (const [lag, al] of [[0, .8], [.3, .5]]) {
      const v = u - lag;
      if (v <= 0) continue;
      const rx = 2 + v * r.rx, ry = rx * .45;
      ctx.globalAlpha = (1 - v) * al;
      for (let a = 0; a < Math.PI * 2; a += 1.6 / rx) ctx.fillRect(q(r.x + Math.cos(a) * rx), q(r.y + Math.sin(a) * ry), 1, 1);
    }
  }
  ctx.globalAlpha = 1;
};
// the light of it all: the tall crystals breathing (bright when rung), glints coming
// and going on the crystals and the water, and motes of light rising off a rung crystal
const _caveSkyCC = caveSky;
caveSky = function () {
  _caveSkyCC();
  const m = Z.mine;
  if (!m || !maArt(m.depth).crystal) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const th of m.things) {
    if (!th.sing || !inView(th.x, th.base - 14, 34)) continue;
    const ring = th.rungAt === undefined ? 0 : Math.max(0, 1 - (G.t - th.rungAt) / 1.8), k = .17 + .05 * Math.sin(G.t * 1.3 + th.x) + .4 * ring;
    const x = th.x, y = th.base - 14, r = 30 + ring * 10, gg = ctx.createRadialGradient(x, y, 0, x, y, r);
    gg.addColorStop(0, `rgba(${MA_GLOW[th.sing.kind]},${k})`); gg.addColorStop(1, `rgba(${MA_GLOW[th.sing.kind]},0)`);
    ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const TW = {ame: '#efe2ff', ice: '#e8feff', rose: '#ffeaf6', pool: '#e2fdff', dust: '#d8d0ff'};
  for (const [x, y, ph, kind] of m.twinkles || []) {
    if (!inView(x, y, 4)) continue;
    const u = (G.t * (kind === 'dust' ? .16 : .23) + ph * 7.3) % 1;
    if (u > .1) continue;
    const a = Math.sin(u / .1 * Math.PI) * (kind === 'dust' ? .55 : .9);
    ctx.globalAlpha = a; ctx.fillStyle = TW[kind];
    ctx.fillRect(q(x), q(y), 1, 1);
    if (a > .5 && kind !== 'dust') { ctx.globalAlpha = a * .45; ctx.fillRect(q(x - 1), q(y), 1, 1); ctx.fillRect(q(x + 1), q(y), 1, 1); ctx.fillRect(q(x), q(y - 1), 1, 1); ctx.fillRect(q(x), q(y + 1), 1, 1); }
  }
  for (let i = MA_MOTES.length - 1; i >= 0; i--) {
    const p = MA_MOTES[i], age = G.t - (p.at ?? (p.at = G.t)) + p.t;
    if (age >= p.life) { MA_MOTES.splice(i, 1); continue; }
    if (age < 0) continue;
    ctx.globalAlpha = Math.sin(age / p.life * Math.PI) * .9; ctx.fillStyle = p.kind === 'ice' ? '#cdf8ff' : '#e6d6ff';
    ctx.fillRect(q(p.x + Math.sin(age * 3 + p.y) * 1.5), q(p.y + p.vy * age), 1, 1);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
};
// the sounds: a crystal's ring is a glass bell with a slow shimmer under it, so it
// hums as it fades; together they ring up their notes and then all at once
FX.crystal = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now(), n = o.note || 74, f = SND.midi(n);
  bell(n, t, .045 * k, 2.6, {pan, send: .55});
  SND.tone({f: f * 1.004, t, a: .03, d: 2.3, peak: .014 * k, pan, send: .6});
  SND.tone({f: f / 2, t, a: .12, hold: .2, d: 1.3, peak: .009 * k, pan, send: .4, lp: 900});
};
FX.crystalsong = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now(), notes = o.notes || [69, 74, 78];
  notes.forEach((n, i) => bell(n, t + i * .18, .035 * k, 2.2, {pan, send: .6}));
  const t2 = t + notes.length * .18 + .25, ch = k * Math.min(1, 2.6 / notes.length);     // the chord together: softer the more there are
  notes.forEach(n => { bell(n, t2, .026 * ch, 3.2, {pan, send: .7}); SND.tone({f: SND.midi(n) * 1.004, t: t2, a: .05, d: 2.8, peak: .01 * ch, pan, send: .7}); });
  bell(notes[notes.length - 1] + 12, t2 + .35, .012 * k, 1.8, {pan, send: .7});
};
// a pool: one soft plip, and the drop's ring in the cave
FX.plip = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now(), f = rr(820, 980);
  SND.tone({t, f, f2: f * 1.7, glide: .05, d: .09, peak: .045 * k, pan, send: .55});
  SND.tone({t: t + .02, f: f * 2.1, f2: f * 2.6, glide: .04, d: .06, peak: .012 * k, pan, send: .6});
};

// ------------------------------------------------------------------ the Ember Deep: steam, sparks and hot springs
// Each vent breathes out a puff of steam every few seconds, with a thin wisp between;
// steam drifts up off the springs all the time, and now and then a bubble comes up.
// Sparks rise off the hot seams and cracks and wink out. (Steam is drawn with the
// floor, so the cave's dark covers it; the sparks and cinders glow through.)
const MA_STEAM = [], MA_SPARKS = [];
let MA_EMT = null;
// a steam vent: a little cone of crust, lit from the upper left, cream at the lip of its
// crater and streaked with sulphur below it; drawn in two sizes
{
  const CR = ['#eadcbc', '#cdb46c', '#a37a4e', '#7e5638', '#5a3a2c'], OUT = '#2e1a1c', HOLE = '#170c0e', IN = '#3e2224', IN2 = '#6a3a2c';
  const make = (R0, hgt, top, streaks) => {
    const W = 24, Ht = 19, cx = W / 2 - .5, cy = 13, px = [];
    for (let y = 0; y < Ht; y++) px.push(new Array(W).fill(null));
    for (let z = 0; z <= hgt; z++) {
      const r = R0 * (1 - (1 - top) * z / hgt), ry = r * .5;
      for (let y = 0; y < Ht; y++) for (let x = 0; x < W; x++) {
        const dx = (x - cx) / r, dy = (y - (cy - z)) / ry;
        if (dx * dx + dy * dy > 1) continue;
        const v = 1.6 + (-dx * .85 - dy * .35 + z / hgt * .5) * 1.3, f = v - Math.floor(v);
        const k = Math.floor(v) + (f > .8 || (f > .55 && (f - .55) / .25 > maBayer(x, y)) ? 1 : 0);
        px[y][x] = CR[Math.max(0, Math.min(4, 4 - k))];
      }
    }
    const rt = R0 * top * .8, ryt = rt * .5, ty = cy - hgt;
    for (let y = 0; y < Ht; y++) for (let x = 0; x < W; x++) {
      const dx = (x - cx) / rt, dy = (y - ty) / ryt, e = dx * dx + dy * dy;
      if (e <= 1) px[y][x] = y - ty > -ryt * .1 ? HOLE : e > .5 ? IN2 : IN;
      else if (e <= 1.9 && px[y][x]) px[y][x] = y - ty > 0 || dx < -.3 ? CR[0] : CR[1];
    }
    for (const sx of streaks) {
      const x = Math.round(cx + sx), y0 = Math.floor(ty + (Math.abs(sx) < 3 ? 1 : 0)) + 1;
      for (let y = y0; y < y0 + 3 + Math.abs(sx) % 2; y++) if (px[y] && px[y][x] && ![HOLE, IN, IN2].includes(px[y][x])) px[y][x] = sx < 0 ? CR[1] : CR[2];
    }
    const marks = [];
    for (let y = 0; y < Ht; y++) for (let x = 0; x < W; x++) {
      if (!px[y][x]) continue;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0]]) {
        const X = x + dx, Y = y + dy;
        if (X >= 0 && Y >= 0 && X < W && Y < Ht && !px[Y][X] && (y > cy - 2 || dx > 0)) marks.push([X, Y]);
      }
    }
    for (const [X, Y] of marks) px[Y][X] = OUT;
    const c = document.createElement('canvas'); c.width = W; c.height = Ht;
    const g = c.getContext('2d');
    for (let y = 0; y < Ht; y++) for (let x = 0; x < W; x++) if (px[y][x]) { g.fillStyle = px[y][x]; g.fillRect(x, y, 1, 1); }
    return c;
  };
  MN_PROPS.vent0 = make(7.5, 5, .45, [-2, 3]);
  MN_PROPS.vent1 = make(9.5, 7, .4, [-4, -1, 3]);
}
function maPuff(x, y, n, big) {
  for (let k = 0; k < n; k++) MA_STEAM.push({x: x + (Math.random() - .5) * (big ? 6 : 3), y: y - Math.random() * 2, vx: (Math.random() - .5) * (big ? 7 : 3),
    vy: -(big ? 12 + Math.random() * 9 : 6 + Math.random() * 4), r0: big ? 1.2 : .8, grow: big ? 2.6 : 1.6, t: G.t + k * .05, life: big ? 1.3 + Math.random() * .6 : 1.6 + Math.random() * .8});
}
const _drawMineFxEM = drawMineFx;
drawMineFx = function (t) {
  _drawMineFxEM(t);
  const m = mm();
  if (!m || !maArt(m.depth).ember) { MA_EMT = null; return; }
  const dt = MA_EMT === null ? 0 : Math.min(.1, Math.max(0, G.t - MA_EMT));
  MA_EMT = G.t;
  for (const v of m.vents || []) {
    if (!inView(v.x, v.y, 40)) continue;
    const ph = (G.t + v.ph) % v.every;
    if (v.last !== undefined && ph < v.last) {                    // a puff
      maPuff(v.x, v.y, 9, true);
      if (Math.hypot(witch.x - v.x, witch.y - v.y) < 130) mnFX('vent', {x: v.x, y: v.y, reach: 120});
    }
    v.last = ph;
    if (Math.random() < dt * 1.4) maPuff(v.x, v.y, 1, false);
  }
  for (const p of m.springs || []) {
    const x0 = p.tx * MN_T, y0 = p.ty * MN_T, pw = p.w * MN_T, ph = p.h * MN_T;
    if (!inView(x0 + pw / 2, y0 + ph / 2, 40)) continue;
    if (Math.random() < dt * p.w * 1.6) maPuff(x0 + 6 + Math.random() * (pw - 12), y0 + 5 + Math.random() * (ph - 10), 1, false);
    if (Math.random() < dt * .7) {                                // a bubble comes up and pops
      const bx = x0 + 8 + Math.random() * (pw - 16), by = y0 + 6 + Math.random() * (ph - 12);
      MA_RIPPLES.push({x: bx, y: by, t: G.t, rx: 4, col: '#e8fbf4'});
      if (Math.hypot(witch.x - bx, witch.y - by) < 110 && Math.random() < .5) mnFX('bubble', {x: bx, y: by, reach: 90, k: .6});
    }
  }
  for (const [x, y, ph, kind] of m.twinkles || []) {               // sparks up off the hot seams
    if (kind !== 'seam' || !inView(x, y, 20) || Math.random() > dt * .35) continue;
    MA_SPARKS.push({x: x + (Math.random() - .5) * 2, y, vx: (Math.random() - .5) * 5, vy: -9 - Math.random() * 8, t: G.t, life: .9 + Math.random() * .8});
  }
  ctx.fillStyle = '#f8efe8';
  for (let i = MA_STEAM.length - 1; i >= 0; i--) {
    const p = MA_STEAM[i], a = G.t - p.t;
    if (a >= p.life) { MA_STEAM.splice(i, 1); continue; }
    if (a < 0) continue;
    const u = a / p.life, r = p.r0 + p.grow * u, R = Math.ceil(r);
    const x = Math.round(p.x + p.vx * a + Math.sin(a * 2.2 + p.x) * 1.4), y = Math.round(p.y + p.vy * a * (1 - u * .35));
    ctx.globalAlpha = (u < .15 ? u / .15 : 1 - (u - .15) / .85) * .38;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= r * r + .4) ctx.fillRect(x + dx, y + dy, 1, 1);
  }
  ctx.globalAlpha = 1;
};
// the light: cinders and seams flickering, sparks rising, and the springs' soft glow
const _caveSkyEM = caveSky;
caveSky = function () {
  _caveSkyEM();
  const m = Z.mine;
  if (!m || !maArt(m.depth).ember) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, ph, kind] of m.twinkles || []) {
    if (!inView(x, y, 6)) continue;
    if (kind === 'cinder') {                                      // a cinder: a slow warm pulse
      const a = .35 + .35 * Math.sin(G.t * (1.4 + ph) + ph * 40);
      if (a < .1) continue;
      ctx.globalAlpha = a; ctx.fillStyle = '#ff9a48'; ctx.fillRect(q(x), q(y), 1, 1);
    } else if (kind === 'seam') {                                 // the hottest bit of a seam, flickering like a hearth
      const a = .5 + .25 * Math.sin(G.t * 7.3 + ph * 30) * Math.sin(G.t * 2.1 + ph * 9);
      ctx.globalAlpha = a; ctx.fillStyle = '#ffd890'; ctx.fillRect(q(x), q(y), 1, 1);
      ctx.globalAlpha = a * .4; ctx.fillStyle = '#ff8a40';
      ctx.fillRect(q(x - 1), q(y), 1, 1); ctx.fillRect(q(x + 1), q(y), 1, 1); ctx.fillRect(q(x), q(y - 1), 1, 1); ctx.fillRect(q(x), q(y + 1), 1, 1);
    }
  }
  for (let i = MA_SPARKS.length - 1; i >= 0; i--) {
    const p = MA_SPARKS[i], a = G.t - p.t;
    if (a >= p.life) { MA_SPARKS.splice(i, 1); continue; }
    const u = a / p.life;
    ctx.globalAlpha = (1 - u) * .95; ctx.fillStyle = u < .4 ? '#ffe0a0' : '#ff8a40';
    ctx.fillRect(q(p.x + p.vx * a + Math.sin(a * 6 + p.y) * .8), q(p.y + p.vy * a), 1, 1);
  }
  for (const v of m.vents || []) {                                // a vent's breath catches the light a little
    if (!inView(v.x, v.y, 30)) continue;
    const u = ((G.t + v.ph) % v.every) / v.every, k = .06 + .1 * Math.max(0, 1 - u * 4);
    const gg = ctx.createRadialGradient(v.x, v.y - 6, 0, v.x, v.y - 6, 22);
    gg.addColorStop(0, `rgba(255,236,214,${k})`); gg.addColorStop(1, 'rgba(255,236,214,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = gg; ctx.fillRect(v.x - 22, v.y - 28, 44, 44);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
};
// she sits on the warm crust and dips her toes in: it mends a heart (once a spring)
function maSpring(t) {
  const p = t.spring, x0 = p.tx * MN_T, y0 = p.ty * MN_T, x1 = x0 + p.w * MN_T, y1 = y0 + p.h * MN_T, my = (y0 + y1) / 2;
  const go = maNearest([[t.x, y1 + 8, 'up'], [t.x, y0 - 3, 'down'], [x0 - 9, my + 5, 'side', true], [x1 + 9, my + 5, 'side', false]]);
  if (!go) return;
  walkTo(go[0], go[1], () => {
    witch.dir = go[2];
    if (go[2] === 'side') witch.flip = go[3];
    MA_RIPPLES.push({x: t.x + (Math.random() - .5) * 6, y: my, t: G.t, rx: p.w * 5, col: '#e8fbf4'});
    mnFX('soak', {x: t.x, y: my});
    const S = mineS(), max = glMax(), hp = glHp();
    if (!t.soaked && hp < max) {
      t.soaked = 1;
      S.hp = Math.min(max, hp + 2); S.soaks = (S.soaks || 0) + 1; persist();
      setTimeoutGame(() => { mnFX('mend', {}); hearts.push({x: witch.x, y: witch.y - 50, t: G.t}); }, .5);
      bubble(S.soaks === 1 ? 'She sits on the warm crust and dips her toes in. Warm as a bath! A heart, mended.'
        : ['Toes in the warm water. Ahh. A heart, mended.', 'A good soak. That’s better.', 'Warm right through. A heart, mended.'][Math.floor(Math.random() * 3)], witch.x, witch.y - 60, 3.2);
      if (S.soaks === 1) setTimeoutGame(() => toast('Hot springs', 'A dip in a hot spring mends a heart. Each spring has one good soak in it.', 'heart'), 3.6);
      return;
    }
    const line = !S.spring ? 'A hot spring, milky blue and warm as a bath. A soak would mend a heart, if she needed it.'
      : t.soaked ? 'Still warm, but she’s had her soak in this one.'
      : ['The steam smells of warm stone.', 'Little bubbles wobble up from the bottom.', 'Warm as a bath. Her hearts are already full, though.'][Math.floor(Math.random() * 3)];
    if (!S.spring) { S.spring = 1; persist(); }
    bubble(line, witch.x, witch.y - 60, 3.2);
  });
}
// she holds her hands over a vent: it puffs, and her hair goes frizzy
function maVent(t) {
  const go = maNearest([[t.x - 15, t.base + 1, 'side'], [t.x + 15, t.base + 1, 'side'], [t.x, t.base + 10, 'up']]);
  if (!go) return;
  walkTo(go[0], go[1], () => {
    if (go[2] === 'side') { witch.dir = 'side'; witch.flip = t.x > witch.x; } else witch.dir = 'up';
    const v = t.vent;
    v.ph = (v.every - (G.t % v.every)) % v.every;                 // it puffs now, and keeps time from here
    v.last = v.every;
    const S = mineS();
    const line = !S.vent ? 'A steam vent, puffing away like a kettle. Warm on her hands, and it smells of hot stone.'
      : ['Puff! Her hair’s gone all frizzy.', 'Toasty hands.', 'It breathes out, slow and warm, like a sleeping dragon.'][Math.floor(Math.random() * 3)];
    if (!S.vent) { S.vent = 1; persist(); }
    bubble(line, witch.x, witch.y - 60, 3);
  });
}
const _mnThingEM = mnThing;
mnThing = function (t) {
  if (t.spring) return maSpring(t);
  if (t.vent) return maVent(t);
  return _mnThingEM(t);
};
// the sounds: a vent's warm breath (low and soft, all whoosh and no hiss), a spring's
// bubble, and the soak: a slow swirl of warm water and a contented bubble or two
FX.vent = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: 520, f2: 300, q: .8, a: .14, hold: .15, d: .8, peak: .05 * k, pan, send: .3});
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 380, a: .08, d: .5, peak: .03 * k, pan});
  SND.tone({t: t + .05, f: 92, f2: 70, glide: .5, a: .1, d: .5, peak: .012 * k, pan, lp: 300});
};
FX.soak = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 900, f2: 500, a: .12, hold: .2, d: .6, peak: .05 * k, pan, send: .3});
  for (let i = 0; i < 4; i++) { const at = t + .15 + i * rr(.12, .22), f = rr(170, 280); SND.tone({t: at, f, f2: f * 2.1, glide: .05, d: .06, peak: .045 * k, pan, lp: 900}); }
};

// ------------------------------------------------------------------ the Frost Vaults, alive
// Snow sifts down through cracks far overhead, each in a faint shaft of cold daylight, onto its
// little heap; frost glitters on the drifts; a glint slides down each frozen fall now and then.
const MA_FLAKES = [];
let MA_FRT = null;
function maFlake(s, pre) {                                         // pre: how far down its fall it starts
  const y0 = s.y - 76, gy = s.y + (Math.random() - .5) * 5, vy = 9 + Math.random() * 6;
  MA_FLAKES.push({x: s.x + (Math.random() - .5) * 10, y0, gy, vy, t: G.t - pre * (gy - y0) / vy,
                  wf: 1.4 + Math.random() * 2, wa: 1 + Math.random() * 2.4, ph: Math.random() * 6, big: Math.random() < .25});
}
const _drawMineFxFR = drawMineFx;
drawMineFx = function (t) {
  _drawMineFxFR(t);
  const m = mm();
  if (!m || !maArt(m.depth).frost) { MA_FRT = null; MA_FLAKES.length = 0; return; }
  const dt = MA_FRT === null ? 0 : Math.min(.1, Math.max(0, G.t - MA_FRT));
  MA_FRT = G.t;
  for (const s of m.sifts || []) {
    if (!inView(s.x, s.y - 40, 60)) continue;
    if (!s.warm) { s.warm = 1; for (let k = 0; k < 16; k++) maFlake(s, Math.random()); }   // already falling when she arrives
    if (Math.random() < dt * 7.5) maFlake(s, 0);
  }
  for (let i = MA_FLAKES.length - 1; i >= 0; i--) if (MA_FLAKES[i].y0 + MA_FLAKES[i].vy * (G.t - MA_FLAKES[i].t) >= MA_FLAKES[i].gy) MA_FLAKES.splice(i, 1);
};
const _caveSkyFR = caveSky;
caveSky = function () {
  _caveSkyFR();
  const m = Z.mine;
  if (!m || !maArt(m.depth).frost) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const s of m.sifts || []) {                                // a faint shaft of cold daylight, widening as it comes down
    if (!inView(s.x, s.y - 40, 60)) continue;
    const top = s.y - 84, k = .075 + .02 * Math.sin(G.t * .6 + s.ph);
    const gr = ctx.createLinearGradient(0, top, 0, s.y + 3);
    gr.addColorStop(0, 'rgba(196,222,255,0)'); gr.addColorStop(.4, `rgba(196,222,255,${k.toFixed(3)})`); gr.addColorStop(1, `rgba(214,232,255,${(k * 1.35).toFixed(3)})`);
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(s.x - 4, top); ctx.lineTo(s.x + 5, top); ctx.lineTo(s.x + 12, s.y + 3); ctx.lineTo(s.x - 11, s.y + 3); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#eef5ff';                                      // the flakes, catching the light as they come down
  for (const p of MA_FLAKES) {
    const a = G.t - p.t, y = p.y0 + p.vy * a, x = p.x + Math.sin(a * p.wf + p.ph) * p.wa;
    if (a < 0 || !inView(x, y, 4)) continue;
    const fade = Math.min(1, a * 2.5, (p.gy - y) / 4);
    ctx.globalAlpha = fade * (p.big ? .85 : .6);
    ctx.fillRect(q(x), q(y), 1, 1);
    if (p.big) { ctx.globalAlpha *= .35; ctx.fillRect(q(x) - 1, q(y), 1, 1); ctx.fillRect(q(x) + 1, q(y), 1, 1); ctx.fillRect(q(x), q(y) - 1, 1, 1); ctx.fillRect(q(x), q(y) + 1, 1, 1); }
  }
  for (const [x, y, ph, kind] of m.twinkles || []) {
    if (!inView(x, y, 6)) continue;
    if (kind === 'frost') {                                       // frost on a drift: a quick glitter now and then
      const w = (G.t * .45 + ph * 7.3) % 1;
      if (w > .05) continue;
      const k = Math.sin(w / .05 * Math.PI);
      ctx.globalAlpha = .8 * k; ctx.fillStyle = '#ffffff'; ctx.fillRect(q(x), q(y), 1, 1);
      if (k > .6) { ctx.globalAlpha = .35; ctx.fillRect(q(x) - 1, q(y), 3, 1); ctx.fillRect(q(x), q(y) - 1, 1, 3); }
    } else if (kind === 'pearl') {                                // a frost pearl in the ice: a soft, slow gleam
      const a = .3 + .3 * Math.sin(G.t * 1.8 + ph * 20);
      ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillRect(q(x), q(y), 2, 2);
      ctx.globalAlpha = a * .35; ctx.fillStyle = '#bfe4ff'; ctx.fillRect(q(x) - 1, q(y), 4, 2); ctx.fillRect(q(x), q(y) - 1, 2, 4);
    }
  }
  for (const f of m.falls || []) {                                // light sliding down a frozen fall
    if (!inView(f.x, f.top, 30)) continue;
    const u = ((G.t * .5 + f.x * .037) % 2.4) / .9;
    if (u > 1) continue;
    const y = f.top + 2 + u * (f.bot - f.top - 3), k = Math.sin(u * Math.PI);
    ctx.globalAlpha = .45 * k; ctx.fillStyle = '#e4f6ff';
    ctx.fillRect(q(f.x0 + 1), q(y), 2, 3);
    ctx.globalAlpha = .2 * k; ctx.fillRect(q(f.x0 + 3), q(y + 1), 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
};
// a frozen fall: she listens to the water still running behind it, or chips out the pearl in it
const maFallAt = (m, x, y) => (m.falls || []).find(f => Math.abs(x - f.x) < f.w / 2 + 4 && y > f.top - 5 && y < f.bot + 9);
const _mineTapFR = mineTap;
mineTap = function (x, y) {
  const m = mm(), f = m && !GL.faint && maFallAt(m, x, y);
  if (!f) return _mineTapFR(x, y);
  const go = maNearest([[f.x, f.bot + 12, 'up'], [f.x - 13, f.bot + 10, 'up'], [f.x + 13, f.bot + 10, 'up']]);
  if (!go) return true;
  walkTo(go[0], go[1], () => {
    witch.dir = 'up';
    const S = mineS();
    if (f.pearl && !f.got) {
      f.got = 1;
      m.twinkles = m.twinkles.filter(tw => !(tw[3] === 'pearl' && Math.abs(tw[0] - f.x) < 4));
      const g = m.ground && m.ground.getContext && m.ground.getContext('2d');      // where the pearl was, just ice now
      if (g) { g.fillStyle = maArt(m.depth).ice[3]; g.fillRect(Math.floor(f.x) - 1, f.py, 2, 2); }
      mnFX('chip', {x: f.x, y: f.py});
      setTimeoutGame(() => mnFind('frostpearl', 1, f.x, f.py + 4), .4);
      bubble(!S.pearl ? 'Something round and pale, frozen right into the fall. Tap, tap, tap with the pick... and out it pops. A frost pearl!'
        : ['Tap, tap... another frost pearl!', 'Out it pops, cold and gleaming.', 'A frost pearl, chipped free.'][Math.floor(Math.random() * 3)], witch.x, witch.y - 60, 3.4);
      if (!S.pearl) { S.pearl = 1; persist(); }
      return;
    }
    mnFX('trickle', {x: f.x, y: (f.top + f.bot) / 2});
    bubble(!S.fall ? 'A waterfall, frozen mid-tumble. With her ear to the ice, she can hear water still running somewhere behind it.'
      : ['Glassy and still. Somewhere inside, a trickle.', 'Her breath fogs on the ice.', 'Frozen in a hurry, by the look of it.'][Math.floor(Math.random() * 3)], witch.x, witch.y - 60, 3.2);
    if (!S.fall) { S.fall = 1; persist(); }
  });
  return true;
};
// a heap of sifted snow: she pats it into a little snow pup (with a pink bow, like Yuuki's)
MN_PROPS.snowpup = mnGrid([
  '.......kpk......',
  '.....kkpPpkk....',
  '....kwWWWWWwk...',
  '..kkwWWWWWWWwkk.',
  '.ksskWWWWWWWkssk',
  '.kssweWWWWWewssk',
  '.ksdkWWWnWWWkdsk',
  '.ksdkWWswsWWkdsk',
  '.kdsskwWWWwksdsk',
  '..kdskWWWWWWksdk',
  '...kkswWWWWWskk.',
  '....kswWWwWWsk..',
  '....ksWWsWsWsk..',
  '....kdssdkdsdk..',
  '.....kkkk.kkkk..',
], {k: '#4e5b7c', W: '#f6f9ff', w: '#dfe7f4', s: '#b7c4dc', d: '#8e9cbb', n: '#2b2b38', p: '#f29ab4', P: '#cf6a8a'}, 16, 15);
function maSift(t) {
  const go = maNearest([[t.x - 14, t.y + 1, 'side', true], [t.x + 14, t.y + 1, 'side', false], [t.x, t.y + 11, 'up']]);
  if (!go) return;
  walkTo(go[0], go[1], () => {
    witch.dir = go[2];
    if (go[2] === 'side') witch.flip = go[3];
    const S = mineS();
    if (t.id === 'sift') {
      mnFX('pat', {x: t.x, y: t.y});
      setTimeoutGame(() => { t.id = 'snowpup'; t.flat = 0; t.base = t.y + 2; t.shadow = 7; mnFX('sparkle', {x: t.x, y: t.y - 8}); }, .7);
      S.snowpups = (S.snowpups || 0) + 1; persist();
      bubble(S.snowpups === 1 ? 'Pat, pat, pat... a little snow pup, with floppy ears and a pink bow. Yuuki gives it a very suspicious sniff.'
        : ['Another snow pup. This one has a lopsided ear.', 'Pat, pat. A snow pup, to keep the floor company.', 'A snow pup! Pika pretends not to be impressed.'][Math.floor(Math.random() * 3)], witch.x, witch.y - 60, 3.4);
      return;
    }
    bubble(['Good pup. Stay.', 'It’s getting a dusting of new snow on its head.', 'Still sitting nicely.'][Math.floor(Math.random() * 3)], witch.x, witch.y - 60, 2.2);
  });
}
const _mnThingFR = mnThing;
mnThing = function (t) {
  if (t.id === 'sift' || t.id === 'snowpup') return maSift(t);
  return _mnThingFR(t);
};
// the sounds: water trickling behind the ice, a pick chipping a pearl free, snow patted together
FX.trickle = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 6; i++) { const at = t + i * rr(.09, .17), f = rr(380, 620); SND.tone({t: at, f, f2: f * rr(1.2, 1.5), glide: .05, d: .07, peak: .022 * k, pan, lp: 1400, send: .5}); }
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 600, a: .2, hold: .3, d: .5, peak: .012 * k, pan, send: .3});
};
FX.chip = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 3; i++) { SND.tone({t: t + i * .13, f: rr(1300, 1500), f2: rr(900, 1000), glide: .02, type: 'triangle', d: .04, peak: .03 * k, pan, lp: 3000}); }
  bell(88, t + .42, .02 * k, 1.1, {pan, send: .5});
};
FX.pat = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 3; i++) {
    SND.hiss({kind: 'pink', t: t + i * .18, type: 'lowpass', f: 900, f2: 500, d: .07, peak: .04 * k, pan});
    SND.tone({t: t + i * .18, f: 170, f2: 120, glide: .05, d: .06, peak: .03 * k, pan, lp: 500});
  }
};
