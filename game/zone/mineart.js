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
  m.glows = [];
  const N = (sc, k) => maField(W, H, sc, s + k);
  const nWob = N(3, 1), nMoss = N(13, 21), nMoss2 = N(5, 22), nTop = N(7, 3), nBould = N(3, 44), nEarth = N(11, 11), nEarth2 = N(4, 12), nMossIn = N(2.5, 23);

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
      else {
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

// ------------------------------------------------------------------ the glow of the shelf fungi
const _caveSkyMA = caveSky;
caveSky = function () {
  _caveSkyMA();
  const m = Z.mine;
  if (!m || !m.glows || !m.glows.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, r, a, col] of m.glows) {
    if (!inView(x, y, r)) continue;
    const k = a * (.82 + .18 * Math.sin(G.t * 1.3 + x * .7));
    const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
    gg.addColorStop(0, `rgba(${col},${k})`); gg.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
};
