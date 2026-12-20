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
// The deeper depths use the same shapes in their greybox colours until they're drawn.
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
};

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
  m.glows = []; m.lamps = [];
  const N = (sc, k) => maField(W, H, sc, s + k);
  const nWob = N(3, 1), nMoss = N(13, 21), nMoss2 = N(5, 22), nTop = N(7, 3), nBould = N(3, 44), nEarth = N(11, 11), nEarth2 = N(4, 12), nMossIn = N(2.5, 23);
  const nCoal = A.works ? N(16, 61) : null, nCoal2 = A.works ? N(4, 62) : null;
  const CD = A.works ? F.map(c => c.map((v, k) => v * .55 + C(A.coal[1])[k] * .45)) : null;     // floor with coal dust in it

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
          const green = mossy && mnHash(cid, 3, s + 47) < .3, P3 = green ? [MO[3], MO[2], MO[1], MO[0]] : [FC[1], FC[2], FC[3], FC[5]];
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
      let t;
      if (fy === 0) t = 0;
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
      let col = FC[t];
      if (mossy) {                                                 // moss over the lip, hanging down in strands
        const n = maNoise(xx, row * 16, 2.2, s + 12), lipMoss = maNoise(xx, row, 5, s + 13) > .32;
        const L = n > .5 ? Math.min(Math.floor(fh * .6), Math.floor((n - .5) * 16)) : 0;
        if (lipMoss && fy === 0) col = MO[3];
        else if (lipMoss && fy <= L) col = fy === L ? MO[1] : (xx + fy) % 3 === 0 ? MO[1] : MO[2];
        else if (lipMoss && fy === L + 1 && L > 2 && mnHash(xx, row, s + 14) < .35) col = MO[4];   // a bead of dew on the end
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
    if (A.works) {                                                 // dusty, gritty, with drifts of coal dust
      const cv = nCoal(x, y) * .75 + nCoal2(x, y) * .25;
      const g2 = mnHash(x, y, s + 13);
      if (g2 < .03) b = g2 < .012 ? 4 : g2 < .022 ? 1 : 0;
      put(i, (cv > .8 || (cv > .76 && (cv - .76) / .04 > maBayer(x, y))) ? CD[Math.max(0, b - drop)] : F[Math.max(0, b - drop)]);
      continue;
    }
    if (mnHash(x, y, s + 13) < .014) b = mnHash(x, y, s + 14) < .6 ? 4 : 1;     // a speck of grit
    put(i, F[Math.max(0, b - drop)]);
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
  const want = m.landing ? 1 : R() < .3 ? 1 : 2;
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
  if (m.landing) return;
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
const _mnBuildMA = mnBuild;
mnBuild = function (n, seed) {
  const m = _mnBuildMA(n, seed);
  if (maArt(m.depth).works) maTracks(m);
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
