'use strict';
// Snow over the whole valley, for Christmas (christmas.js says when). Nothing's drawn twice:
// every place's own pictures are repainted as they stand, in the page. The grass goes to snow,
// its light and dark still there as blue shadows; the paths stay trodden; trees keep
// their colour underneath and wear white where the light falls; roofs, rails, signs
// and lanterns get a cap of it. The animals, the garden and the pond are left alone
// (the Everbloom keeps the beds warm, and the otter's doing loops in the pond).
//
// snowOn(on) dresses the ranch, or puts it back as it was; snowPlace(on) does the place she's in,
// anywhere else out of doors (the sand at Gull Cove stays sand).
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
// A canvas that's been painted like that is no good for drawing from: a phone has to hand the
// whole of it over again every time. So it goes over to an ordinary one straight away, and
// that's swapped for a plain image, the quickest of all, once there is one (put: where it's kept).
function snowDone(c, put) {
  const out = document.createElement('canvas');
  out.width = c.width; out.height = c.height;
  out.getContext('2d').drawImage(c, 0, 0);
  c.width = c.height = 0;
  asPicture(out, i => {
    put(i);
    SHEETS.forEach((s, n) => { if (s === out) SHEETS[n] = i; });
    for (const id in zones) if (zones[id].atlas === out) zones[id].atlas = i;
    if (atlas === out) atlas = i;
    if (ground === out) ground = i;
  });
  return out;
}

// ------------------------------------------------------------------ the ground
function snowGround(d, w, h, x0 = 0, y0 = 0, back = null) {               // d: a w x h block of pixels, in place
  const src = new Uint8ClampedArray(d), is = back ? back.is : isGrass;
  const grass = i => src[i + 3] && is(src[i], src[i + 1], src[i + 2]);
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
      const c = back ? back.tone(v) : snowTone(v < 78 ? .0 : .1 + (v - 88) / 108);
      const sp = v > 150 && snowHash(x + x0, y + y0) < .004;                // a glint here and there
      d[i] = sp ? 255 : c[0]; d[i + 1] = sp ? 255 : c[1]; d[i + 2] = 255 - (sp ? 0 : 255 - c[2]);
      if (v < 78 && !back) { d[i] = Math.round(r * .55 + 40); d[i + 1] = Math.round(g * .55 + 46); d[i + 2] = Math.round(b * .55 + 84); }   // the dark under the woods
    } else if (!back && r > g && g > b && r - b > 34 && r > 120) {                  // a path: trodden, a dusting on it
      const k = .34 + (snowHash(x + x0, y + y0) < .12 ? .4 : 0);
      d[i] = r + (236 - r) * k; d[i + 1] = g + (236 - g) * k; d[i + 2] = b + (246 - b) * k;
    }
  }
}

// ------------------------------------------------------------------ one thing's picture: a tree, a roof, a rail
// the roofs round the valley: which rows, and which pixels in them are roof. It lies thick at the top and
// thins out towards the eaves, so every shop's still its own colour
const red = (r, g, b) => r > g + 34, gold = (r, g, b) => r > b + 46 && g > b + 16;
const SNOW_ROOFS = {clinic: [0, 64, (r, g, b) => g > r + 12 && b > r + 8], bakery: [8, 62, gold], store: [8, 57, (r, g, b) => b > r + 26], mill: [2, 50, red], house: [6, 48, red],
  cottage: [2, 48, gold], boathouse: [0, 28, gold], windmill: [0, 35, red], toadhouse: [0, 14, red], hut: [0, 38, red], beachhut: [0, 14, red]};
function snowSprite(d, W0, [sx, sy, w, h], name, roofs) {
  const at = (x, y) => ((sy + y) * W0 + sx + x) * 4, src = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = at(x, y), j = (y * w + x) * 4; src[j] = d[i]; src[j + 1] = d[i + 1]; src[j + 2] = d[i + 2]; src[j + 3] = d[i + 3]; }
  const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 128;
  const put = (x, y, c, k = 1) => { const i = at(x, y); d[i] += (c[0] - d[i]) * k; d[i + 1] += (c[1] - d[i + 1]) * k; d[i + 2] += (c[2] - d[i + 2]) * k; };
  const top = roofs && roofs[name.replace(/_glow$/, '')], roof = roofs ? null : {house: [54, (r, g, b) => b > r + 26 && b > 90], house_glow: [54, (r, g, b) => b > r + 26 && b > 90],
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
  if (top) {
    const [y0, y1, is] = top, cells = [];
    for (let y = y0; y < Math.min(h, y1); y++) for (let x = 0; x < w; x++) { const j = (y * w + x) * 4, v = snowLum(src[j], src[j + 1], src[j + 2]); if (src[j + 3] && v > 70 && is(src[j], src[j + 1], src[j + 2])) cells.push([x, y, v]); }
    const vs = cells.map(c => c[2]).sort((a, b) => a - b), lo = vs[Math.floor(vs.length * .08)], hi = vs[Math.floor(vs.length * .92)];
    for (const [x, y, v] of cells) {
      const line = y0 + (y1 - y0) * (.56 + .06 * Math.sin(x * .11 + w)) + 5 * Math.sqrt(Math.abs(Math.sin(x * .21 + w)));      // soft scallops, never spikes
      if (y < line) put(x, y, snowTone(.34 + .62 * (v - lo) / (hi - lo || 1)));
      else if (y < line + 1.5) put(x, y, [150, 166, 210]);                    // where it stops, its own shadow
    }
  }
  let leaf = 0, all = 0;
  const lums = [];
  for (let j = 0; j < src.length; j += 4) if (src[j + 3]) { all++; const v = snowLum(src[j], src[j + 1], src[j + 2]); if (v > 62 && isLeafy(src[j], src[j + 1], src[j + 2])) { leaf++; lums.push(v); } }
  if (!all) return;
  if (!roof && !top && leaf / all > .34 && h > 7) {                                 // leaves: white where the light falls, the shade gone blue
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
function snowSheet(img, sprites, put, overlays, roofs) {
  const [c, g] = snowCanvas(img), px = g.getImageData(0, 0, c.width, c.height), done = new Set();
  for (const [name, r] of Object.entries(sprites)) {
    if (SNOW_NOT.test(name) || (r[4] !== undefined && !overlays)) continue;
    const key = r.slice(0, 4).join();
    if (done.has(key)) continue;
    done.add(key);
    snowSprite(px.data, c.width, r, name, roofs);
  }
  g.putImageData(px, 0, 0);
  for (const [x, y, w, h] of overlays || []) {
    const b = g.getImageData(x, y, w, h);
    snowGround(b.data, w, h);
    g.putImageData(b, x, y);
  }
  return snowDone(c, put);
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
    SNOW.white = {atlas: snowSheet(SNOW.plain.atlas, zs.Z.sprites, i => { SNOW.white.atlas = i; }), ground: gc};      // (its ground's only ever laid under the habitats': ranch.js)
  }
  SNOW.on = on;
  const as = on ? SNOW.white : SNOW.plain;
  zs.atlas = as.atlas; zs.base.ground = as.ground;
  if (G.zone === 'home') atlas = as.atlas;
  refreshHome();
}
// the rest of the valley: each place's white pictures are painted the first time she's there, and kept
const SNOW_OUT = new Set(['whisperwood', 'town', 'meadow', 'lake', 'ridge', 'cove', 'moonglade', 'wanderfield']), SNOW_KEPT = new Map();
const SNOW_LIVE = /^(hen|duck|cat\d|gull|treat_|tart|frog|blanket|picnic|yarn|snowman|wheel|sails|jflowers|planter|flowers|berry|pick)/;      // nobody and nothing that moves, or that she's come for
function snowKeep(img, paint) {
  if (!SNOW_KEPT.has(img)) SNOW_KEPT.set(img, paint(img, i => SNOW_KEPT.set(img, i)));
  return SNOW_KEPT.get(img);
}
// the ground as it is under the snow: what grows where goes by that (forage.js)
const groundPlain = () => G.zone === 'home' && SNOW.on ? SNOW.plain.ground : SNOW_OUT.has(G.zone) ? zones[G.zone].ground : ground;
const snowHere = () => ground !== groundPlain();
function snowPlace(on) {
  const zs = zones[G.zone];
  if (!zs || !SNOW_OUT.has(G.zone)) return;
  ground = !on ? zs.ground : snowKeep(zs.ground, (src, put) => {
    const [c, g] = snowCanvas(src), px = g.getImageData(0, 0, c.width, c.height);
    snowGround(px.data, c.width, c.height); g.putImageData(px, 0, 0);
    return snowDone(c, put);
  });
  atlas = !on ? zs.atlas : snowKeep(zs.atlas, (src, put) => snowSheet(src, Object.fromEntries(Object.entries(zs.Z.sprites).filter(([n]) => !SNOW_LIVE.test(n))), put, null, SNOW_ROOFS));
}
// a rescue's own backdrop (closeup.js), if it's out of doors: painted lighter than the valley is, so it's
// measured first, and the marks on the ground that a puzzle goes by come out as clear as they were
const SNOW_BACKS = new Set(['cu_wood', 'cu_meadow', 'cu_hollow', 'cu_crag', 'cu_pine', 'cu_pond', 'cu_marsh_grass', 'cu_marsh_mud', 'cu_marsh_pool', 'cu_yard']);                       // (Clementine's under the trees, where it hasn't got to)
const snowMix = t => { const x = Math.max(0, Math.min(.9999, t)) * (SNOW_RAMP.length - 1), i = Math.floor(x), k = x - i; return SNOW_RAMP[i].map((v, n) => Math.round(v + (SNOW_RAMP[i + 1][n] - v) * k)); };
function snowBack(name, im, [sx, sy, w, h]) {
  if (!SNOW_BACKS.has(name) || !xmSnowy()) return null;
  if (!SNOW_KEPT.has(name)) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, sx, sy, w, h, 0, 0, w, h);
    const px = g.getImageData(0, 0, w, h), d = px.data, is = (r, g, b) => g > r + 7 && g > b + 26, vs = [];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] && is(d[i], d[i + 1], d[i + 2])) vs.push(snowLum(d[i], d[i + 1], d[i + 2]));
    vs.sort((a, b) => a - b); const mid = vs[vs.length >> 1] || 150;
    snowGround(d, w, h, 0, 0, {is: (r, g, b) => is(r, g, b) && snowLum(r, g, b) > mid - 52, tone: v => snowMix(Math.max(.27, .52 + (v - mid) / 62))});      // (the dark side of a hedge stays green)
    g.putImageData(px, 0, 0); SNOW_KEPT.set(name, snowDone(c, i => SNOW_KEPT.set(name, i)));
  }
  return SNOW_KEPT.get(name);
}
// a habitat's own ground and trees (the sunny grove and the frost pool have weather of their own)
function snowLayer(L) {
  if (!L || !L.data) return;
  L.plain = L.plain || L.img;
  const want = SNOW.on && L.data.kind !== 'sunny' && L.data.kind !== 'frost';
  if (want && !L.white) L.white = snowSheet(L.plain, L.data.sprites, i => { if (L.img === L.white) L.img = i; L.white = i; }, Object.values(L.data.patches).map(P => P.overlay));
  L.img = SHEETS[L.sheet] = want ? L.white : L.plain;
}
const _homeLayersSnow = homeLayers;
homeLayers = function (zs) {
  if (SNOW.white) for (const k in LAYERS) snowLayer(LAYERS[k]);
  _homeLayersSnow(zs);
};
