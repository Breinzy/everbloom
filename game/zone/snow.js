'use strict';
// Snow on the ranch, for Christmas (christmas.js says when). Nothing's drawn twice:
// the ranch's own pictures are repainted as they stand, in the page. The grass goes to snow,
// its light and dark still there as blue shadows; the paths stay trodden; trees keep
// their colour underneath and wear white where the light falls; roofs, rails, signs
// and lanterns get a cap of it. The animals, the garden and the pond are left alone
// (the Everbloom keeps the beds warm, and the otter's doing loops in the pond).
//
// snowOn(zs, on) dresses the home zone, or puts it back as it was.
// Loaded after field.js; shares the page's globals.

const SNOW_RAMP = [[142, 160, 206], [178, 194, 230], [210, 222, 246], [234, 241, 254], [250, 252, 255], [255, 255, 255]];
function snowTone(t) {                                                    // 0 deep blue shadow .. 1 white
  const x = Math.max(0, Math.min(.9999, t)) * (SNOW_RAMP.length - 1), i = Math.floor(x), k = x - i > .5 ? 1 : 0;
  return SNOW_RAMP[i + k];
}
const snowLum = (r, g, b) => r * .3 + g * .59 + b * .11;
const snowHash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const isGrass = (r, g, b) => g > r + 7 && g > b + 14;
const isLeafy = (r, g, b) => (g > r + 8 && g > b + 4) || (r > 170 && r > g + 14 && b > g + 2) || (b > 150 && b > g + 18 && r > g - 6);

function snowCanvas(src) {
  const c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  const g = c.getContext('2d', {willReadFrequently: true});
  g.drawImage(src, 0, 0);
  return [c, g];
}

// ------------------------------------------------------------------ the ground
function snowGround(d, w, h, x0 = 0, y0 = 0) {                            // d: a w x h block of pixels, in place
  const src = new Uint8ClampedArray(d);
  const grass = i => src[i + 3] && isGrass(src[i], src[i + 1], src[i + 2]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!src[i + 3]) continue;
    const r = src[i], g = src[i + 1], b = src[i + 2];
    let on = grass(i), v = snowLum(r, g, b);
    if (!on && x && y && x < w - 1 && y < h - 1) {                          // a flower in the grass: under the snow
      let n = 0, s = 0;
      for (const j of [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1]) if (grass(i + j * 4)) { n++; s += snowLum(src[i + j * 4], src[i + j * 4 + 1], src[i + j * 4 + 2]); }
      if (n >= 5) { on = true; v = s / n; }
    }
    if (on) {
      const c = snowTone(v < 78 ? .0 : .1 + (v - 88) / 108);
      const sp = v > 150 && snowHash(x + x0, y + y0) < .004;                // a glint here and there
      d[i] = sp ? 255 : c[0]; d[i + 1] = sp ? 255 : c[1]; d[i + 2] = 255 - (sp ? 0 : 255 - c[2]);
      if (v < 78) { d[i] = Math.round(r * .55 + 40); d[i + 1] = Math.round(g * .55 + 46); d[i + 2] = Math.round(b * .55 + 84); }   // the dark under the woods
    } else if (r > g && g > b && r - b > 34 && r > 120) {                  // a path: trodden, a dusting on it
      const k = .34 + (snowHash(x + x0, y + y0) < .12 ? .4 : 0);
      d[i] = r + (236 - r) * k; d[i + 1] = g + (236 - g) * k; d[i + 2] = b + (246 - b) * k;
    }
  }
}

// ------------------------------------------------------------------ one thing's picture: a tree, a roof, a rail
function snowSprite(d, W0, [sx, sy, w, h], name) {
  const at = (x, y) => ((sy + y) * W0 + sx + x) * 4, src = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = at(x, y), j = (y * w + x) * 4; src[j] = d[i]; src[j + 1] = d[i + 1]; src[j + 2] = d[i + 2]; src[j + 3] = d[i + 3]; }
  const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 128;
  const put = (x, y, c, k = 1) => { const i = at(x, y); d[i] += (c[0] - d[i]) * k; d[i + 1] += (c[1] - d[i + 1]) * k; d[i + 2] += (c[2] - d[i + 2]) * k; };
  const roof = {house: [54, (r, g, b) => b > r + 26 && b > 90], house_glow: [54, (r, g, b) => b > r + 26 && b > 90],
                barn: [104, (r, g, b, x, y) => Math.max(r, g, b) - Math.min(r, g, b) < 34 && y > 38 && snowLum(r, g, b) < 178]}[name];
  if (roof) {
    for (let y = 0; y < roof[0]; y++) for (let x = 0; x < w; x++) {
      const j = (y * w + x) * 4;
      if (!src[j + 3] || !roof[1](src[j], src[j + 1], src[j + 2], x, y)) continue;
      const v = snowLum(src[j], src[j + 1], src[j + 2]);
      const edge = !op(x - 1, y) || !op(x + 1, y) || !op(x, y - 1);           // its outline stays, softly, so it stands clear of the snow behind
      if (edge) put(x, y, [112, 122, 172]);
      else if (name === 'barn' ? v > 44 : v > 60) put(x, y, snowTone(name === 'barn' ? .16 + (v - 50) / 105 : .2 + (v - 80) / 118));
    }
  }
  let leaf = 0, all = 0;
  const lums = [];
  for (let j = 0; j < src.length; j += 4) if (src[j + 3]) { all++; const v = snowLum(src[j], src[j + 1], src[j + 2]); if (v > 62 && isLeafy(src[j], src[j + 1], src[j + 2])) { leaf++; lums.push(v); } }
  if (!all) return;
  if (!roof && leaf / all > .34 && h > 7) {                                 // leaves: white where the light falls, the shade gone blue
    lums.sort((a, b) => a - b);
    const q = k => lums[Math.floor(k * (lums.length - 1))], a = q(.52), b = q(.7), c = q(.9);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const j = (y * w + x) * 4;
      if (!src[j + 3]) continue;
      const v = snowLum(src[j], src[j + 1], src[j + 2]);
      if (v <= 62 || !isLeafy(src[j], src[j + 1], src[j + 2])) continue;
      const up = y / h < .82 || name === 'edge';
      if (v >= c && up) put(x, y, [255, 255, 255]); else if (v >= b && up) put(x, y, [232, 240, 253]); else if (v >= a && up) put(x, y, [204, 218, 244], .72);
      else put(x, y, [120, 150, 190], .2);
    }
  }
  // a cap on whatever's facing up: the outline goes pale, and a pixel or two of white under it
  for (let x = 0; x < w && !(roof && name === 'barn'); x++) {
    let last = -9;
    for (let y = 0; y < h; y++) {
      if (!op(x, y) || op(x, y - 1) || y - last < 5) continue;
      last = y;
      if (y > h * .9 && h > 14) break;
      const flat = op(x - 1, y) && !op(x - 1, y - 1) || op(x + 1, y) && !op(x + 1, y - 1);
      const n = h < 10 ? 0 : flat ? 1 + (snowHash(sx + (x >> 1), sy) < .55) + (h > 40) : 1;
      put(x, y, h < 10 ? [214, 226, 246] : [150, 166, 210]);
      for (let k = 1; k <= n; k++) if (op(x, y + k)) put(x, y + k, k === n && n > 1 ? [226, 236, 252] : [255, 255, 255]);
      if (leaf / all > .34) break;
    }
  }
}
// what's left as it is: anybody alive, what's planted, the lights
const SNOW_NOT = /^(nf_|fox|bunny|hog|panda|dm_|goat|owl_|bed_|radish|carrot|strawberry|lavender|pumpkin|starlily|dewberry|honeymelon|moonbloom|sunflower|basket|petbed|cauldron|tracks|tag|cloud|patch|reeds|dm|swing|cu_|sg_|stag|bat|mole|axo|tort|leo|otter|dragon|fawn|xm_|ev_|bk|fd_)/;
function snowSheet(img, sprites, overlays) {
  const [c, g] = snowCanvas(img), px = g.getImageData(0, 0, c.width, c.height), done = new Set();
  for (const [name, r] of Object.entries(sprites)) {
    if (SNOW_NOT.test(name) || (r[4] !== undefined && !overlays)) continue;
    const key = r.slice(0, 4).join();
    if (done.has(key)) continue;
    done.add(key);
    snowSprite(px.data, c.width, r, name);
  }
  g.putImageData(px, 0, 0);
  for (const [x, y, w, h] of overlays || []) {
    const b = g.getImageData(x, y, w, h);
    snowGround(b.data, w, h);
    g.putImageData(b, x, y);
  }
  return c;
}

// ------------------------------------------------------------------ dressing the ranch, and undressing it
const SNOW = {on: false, plain: null, white: null};
function snowOn(on) {
  const zs = zones.home;
  if (!zs || SNOW.on === on) return;
  if (!SNOW.plain) {
    if (!zs.base) homeLayers(zs);
    SNOW.plain = {atlas: zs.atlas, ground: zs.base.ground};
  }
  if (on && !SNOW.white) {
    const [gc, gg] = snowCanvas(SNOW.plain.ground), px = gg.getImageData(0, 0, gc.width, gc.height);
    const edge = new Uint8ClampedArray(px.data.subarray(0, gc.width * 48 * 4));
    snowGround(px.data, gc.width, gc.height);
    px.data.set(edge); snowSprite(px.data, gc.width, [0, 0, gc.width, 48], 'edge');      // the row of trees along the top
    gg.putImageData(px, 0, 0);
    SNOW.white = {atlas: snowSheet(SNOW.plain.atlas, zs.Z.sprites), ground: gc};
  }
  SNOW.on = on;
  const as = on ? SNOW.white : SNOW.plain;
  zs.atlas = as.atlas; zs.base.ground = as.ground;
  if (G.zone === 'home') atlas = as.atlas;
  refreshHome();
}
// a habitat's own ground and trees (the sunny grove and the frost pool have weather of their own)
function snowLayer(L) {
  if (!L || !L.data) return;
  L.plain = L.plain || L.img;
  const want = SNOW.on && L.data.kind !== 'sunny' && L.data.kind !== 'frost';
  if (want && !L.white) L.white = snowSheet(L.plain, L.data.sprites, Object.values(L.data.patches).map(P => P.overlay));
  L.img = SHEETS[L.sheet] = want ? L.white : L.plain;
}
const _homeLayersSnow = homeLayers;
homeLayers = function (zs) {
  if (SNOW.white) for (const k in LAYERS) snowLayer(LAYERS[k]);
  _homeLayersSnow(zs);
};
