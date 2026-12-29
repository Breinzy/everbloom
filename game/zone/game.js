'use strict';
// Everbloom: walk between Home (the ranch: farmhouse, garden, barn, sanctuary) and
// Whisperwood (nine phone screens of wood, 3 x 3); the camera scrolls over
// each as she walks, the way Stardew's maps do. The farm itself (beds, seeds,
// the bag, the cauldron) lives in farm.js.
// Tap anywhere to walk: the witch moves freely, pixel by pixel. Under the
// hood an invisible 3 px walk grid (from zone.json) marks what's solid, and
// A* finds a way around it. Everything that stands up (trees, bushes, the
// log, the witch, the pup) is drawn in order of where its feet are, so she
// walks behind things and in front of them.
//
// ?record          the recorder drives time with EB.step() instead of the clock
// ?zone=<id>       start in that zone (home or whisperwood)
// ?dev=1          the playtest panel: skip time, ripen beds, coins, new game (?dev=0 hides it)

const $ = s => document.querySelector(s);
const PARAMS = new URLSearchParams(location.search);
const RECORD = PARAMS.has('record');
const cv = $('#view'), ctx = cv.getContext('2d', {alpha: false});
const stage = $('#stage');
let Z, D, P, ground, atlas, W, H;
let PE, peopleImg;                         // the townsfolk: their frames and portraits (people/)
// Every small picture for the cards and the bag comes ready to show, all in one file (icons/pics.json, from
// tools/art/world/iconsheet.py). Nothing the page shows is painted here and then turned into a picture: an
// iPhone can hand those back empty, and then there's a hole where the daisies should be.
let ICO = {};
const icoURL = name => ICO[name] ? 'data:image/png;base64,' + ICO[name] : `icons/${name}.png`;
let ICON_SIZES = {};                       // icon art sizes at 4x (icons/sizes.json), so the UI can show them at a clean 3x. Here, not in farm.js: on a slow
                                           // connection the sizes can arrive before the later scripts do
const ZONE_IDS = ['home', 'whisperwood', 'town', 'lake', 'cove', 'meadow', 'ridge', 'cabin', 'flat', 'moonglade', 'wanderfield', 'glasshouse', 'longacre', 'bath', 'playroom', 'dressing', 'attic', 'island'];
const zones = {};                          // id -> everything loaded and set up for that zone
// What the screen shows, in art pixels (2 CSS px each). The game was drawn for a
// 390×844 phone (195×422); a wider or taller screen sees more of the world around
// her at the same size (fit). VIEWK: how much more, for things spread over the view.
let VW = 195, VH = 422, VIEWK = 1;
const cam = {x: 0, y: 0}, camV = {x: 0, y: 0}, lead = {x: 0, y: 0};
// The canvas is drawn at the screen's full resolution: S device pixels per art
// pixel (2 CSS px per art pixel, times the screen's density). Art keeps its
// crisp square pixels, but anything that moves (the camera, the witch, the
// pup, butterflies, the breeze in the trees) moves a device pixel at a time
// instead of a whole art pixel at a time, which is what makes it smooth.
let S = 4;
const q = v => Math.round(v * S) / S;     // snap to a device pixel
// A close-up: for a rescue's small knots and tracks the camera leans in, 2x, and
// back out after (zoomTo). VIEW keeps the screen's own size (CSS px) and density;
// VW, VH and S follow the zoom, so taps, the camera and drawing need nothing else.
// PXK: CSS px per art pixel right now (2, or 4 close up).
const VIEW = {w: 390, h: 844, s: 4, z: 1, to: 1, st: 0, sb: 0};
const PXK = () => 2 * VIEW.z;
function applyView() { VW = VIEW.w / 2 / VIEW.z; VH = VIEW.h / 2 / VIEW.z; S = VIEW.s * VIEW.z; }
function zoomTo(z, snap) { VIEW.to = z; if (snap) { VIEW.z = z; applyView(); } }
function zoomTick(dt) {
  if (VIEW.z === VIEW.to) return;
  const k = 1 - Math.exp(-dt * 5.5);
  VIEW.z += (VIEW.to - VIEW.z) * k;
  if (Math.abs(VIEW.to - VIEW.z) < .006) VIEW.z = VIEW.to;      // at rest exactly, so S is whole and the pixels square
  applyView();
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ------------------------------------------------------------------ the witch's look (shared with the creator)
const STORE = 'everbloom.look.v2';
let decoded = {}, look, pal = new Array(128);
const cache = new Map();
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function rgb2hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl2rgb(h, s, l) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map(n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))));
}
const cl = v => Math.max(0, Math.min(1, v));
function ramp(group, hex) {
  const [h, s, l] = rgb2hsl(hex2rgb(hex));
  const warm = dh => (h + (h > 60 && h < 240 ? -dh : dh) + 360) % 360;
  const cool = dh => (h + (h > 60 && h < 240 ? dh : -dh) + 360) % 360;
  const c = (hh, ds, dl) => hsl2rgb(hh, cl(s + ds), cl(l + dl));
  if (group === 'hair') return [c(warm(8), -.04, .14), c(h, 0, 0), c(cool(10), .03, -.1), c(cool(18), .02, -.2)];
  if (group === 'outfit') return [c(h, 0, 0), c(cool(8), 0, -.1), c(warm(6), -.02, .1)];
  return [c(h, 0, 0), c(h, -.25, .38)];
}
const colours = (group, value) => value && value[0] === '#' ? ramp(group, value) : D.presets[group][value] || D.presets[group][D.default[group]];
function buildPalette() {
  for (const [k, c] of Object.entries(D.fixed)) pal[k.charCodeAt(0)] = vivid(c);
  for (const [g, keys] of Object.entries(D.groups)) {
    const cs = colours(g, look[g]);
    [...keys].forEach((k, i) => pal[k.charCodeAt(0)] = cs[i] && vivid(cs[i]));
  }
}
function decode(s, n) {
  const out = new Uint8Array(n);
  let i = 0, num = '';
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') { num += ch; continue; }
    const cnt = num ? +num : 1;
    if (ch !== '.') out.fill(ch.charCodeAt(0), i, i + cnt);
    i += cnt; num = '';
  }
  return out;
}
function enabled(name) {
  const [base, style] = name.split(':');
  if (style) return style === look.style;
  if (base === 'flower') return look.flower && !look.hatOn;
  if (base === 'hat') return look.hatOn;
  if (base === 'glasses' || base === 'freckles') return look[base];
  return true;
}
function witchFrame(anim, i) {
  const key = anim + i;
  if (cache.has(key)) return cache.get(key);
  const [w, h] = D.cell, grid = new Uint8Array(w * h);
  for (const [name, data] of decoded[anim][i]) {
    if (!enabled(name)) continue;
    for (let p = 0; p < grid.length; p++) if (data[p]) grid[p] = data[p];
  }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  for (let p = 0; p < grid.length; p++) {
    const col = grid[p] && pal[grid[p]];
    if (col) img.data.set([col[0], col[1], col[2], 255], p * 4);
  }
  g.putImageData(img, 0, 0);
  cache.set(key, c);
  return c;
}
// The colours a little fuller, as they are in the pictures (tools/art/ink.py does the sheets and
// the grounds; this is for what's coloured in here). plainly() is the other way about, for
// whoever reads the ground to see what it's made of (forage.js).
const vivid = ([r, g, b], s = 1.12, k = 1.0316) => { const l = (.213 * r + .715 * g + .072 * b) * (1 - s); return [r, g, b].map(v => Math.max(0, Math.min(248, Math.round((v * s + l) * k)))); };
function plainly(d) {
  const s = 1 / 1.12, k = 1 / 1.0316;
  for (let i = 0; i < d.length; i += 4) { const l = (.213 * d[i] + .715 * d[i + 1] + .072 * d[i + 2]) * (1 - s); d[i] = (d[i] * s + l) * k; d[i + 1] = (d[i + 1] * s + l) * k; d[i + 2] = (d[i + 2] * s + l) * k; }
  return d;
}
function petFrame(key, anim, i) {
  const id = key + anim + i;
  if (cache.has(id)) return cache.get(id);
  const [w, h] = P.cell, pet = P.pets[key], c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  let at = 0, n = '';
  for (const ch of pet.anims[anim].frames[i]) {
    if (ch >= '0' && ch <= '9') { n += ch; continue; }
    const cnt = n ? +n : 1, col = pet.palette[ch] && vivid(pet.palette[ch]);
    if (col) for (let k = at; k < at + cnt; k++) img.data.set([col[0], col[1], col[2], 255], k * 4);
    at += cnt; n = '';
  }
  g.putImageData(img, 0, 0);
  cache.set(id, c);
  return c;
}
function loadLook() {
  const base = {...D.default, style: 'long', hatOn: false, glasses: true, flower: false, freckles: false};
  try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && s.style) return {...base, ...s}; } catch (e) {}
  return base;
}

// ------------------------------------------------------------------ the walk grid
let C, GW, GH, solid;
function cellFree(gx, gy) { return gx >= 0 && gy >= 0 && gx < GW && gy < GH && !solid[gy * GW + gx]; }
const free = (x, y) => cellFree(Math.floor(x / C), Math.floor(y / C));
function nearestFree(x, y) {
  const sx = Math.floor(x / C), sy = Math.floor(y / C);
  for (let r = 0; r < 40; r++) {
    let best = null, bd = 1e9;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !cellFree(sx + dx, sy + dy)) continue;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = [(sx + dx + .5) * C, (sy + dy + .5) * C]; }
    }
    if (best) return r === 0 ? [x, y] : best;
  }
  return null;
}
function lineFree(a, b) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 3);      // every third of a pixel: no clipping a corner
  for (let i = 1; i <= n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false;
  return true;
}
function findPath(from, to) {
  const s = Math.floor(from[1] / C) * GW + Math.floor(from[0] / C);
  const t = Math.floor(to[1] / C) * GW + Math.floor(to[0] / C);
  if (solid[t]) return null;
  const N = GW * GH, g = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const tx = t % GW, ty = Math.floor(t / GW);
  const hcost = i => { const dx = Math.abs(i % GW - tx), dy = Math.abs(Math.floor(i / GW) - ty); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
  const heap = [[hcost(s), s]];
  g[s] = 0;
  const push = e => { heap.push(e); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; heap[p] = e; i = p; } };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last; let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[i], heap[m]] = [heap[m], heap[i]]; i = m;
      }
    }
    return top;
  };
  while (heap.length) {
    const [, i] = pop();
    if (done[i]) continue;
    if (i === t) break;
    done[i] = 1;
    const x = i % GW, y = Math.floor(i / GW);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (!cellFree(nx, ny)) continue;
      if (dx && dy && (!cellFree(x + dx, y) || !cellFree(x, y + dy))) continue;   // no squeezing past corners
      const j = ny * GW + nx, ng = g[i] + (dx && dy ? 1.414 : 1);
      if (ng < g[j]) { g[j] = ng; came[j] = i; push([ng + hcost(j), j]); }
    }
  }
  if (came[t] < 0 && s !== t) return null;
  const cells = [];
  for (let i = t; i !== s && i >= 0; i = came[i]) cells.push([(i % GW + .5) * C, (Math.floor(i / GW) + .5) * C]);
  cells.reverse();
  if (cells.length) cells[cells.length - 1] = to.slice(); else cells.push(to.slice());
  // pull the string tight: skip every point she can see past
  const pts = [from.slice(), ...cells], out = [];
  let i = 0;
  while (i < pts.length - 1) {
    let j = pts.length - 1;
    while (j > i + 1 && !lineFree(pts[i], pts[j])) j--;
    out.push(pts[j]); i = j;
  }
  return out;
}
// The same, but stepping round whoever's sitting or lying about on the way (a pup
// in her basket, Queso on the rug), not through them. who: the one going. Anyone
// right where it starts or ends is left out, and if there's no way round, it's
// the plain path after all.
function findPathAround(from, to, who) {
  const cells = [], near = (a, p) => Math.abs(a.x - p[0]) < 14 && p[1] > a.y - 9 && p[1] < a.y + 5;
  const still = a => a !== who && !(a.path && a.path.length) && !(a.plan && a.plan.length) && !a.hop && !a.perch && !a.moving && !a.lift;
  for (const a of [witch, pup, ...(tag.on ? [tag] : []), ...(typeof mates === 'undefined' ? [] : mates)]) {
    if (!still(a) || near(a, from) || near(a, to)) continue;
    const x0 = Math.max(0, Math.floor((a.x - 12) / C)), x1 = Math.min(GW - 1, Math.floor((a.x + 12) / C));   // room for her and them side by side
    const y0 = Math.max(0, Math.floor((a.y - 5) / C)), y1 = Math.min(GH - 1, Math.floor((a.y + 1) / C));
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) { const i = gy * GW + gx; if (!solid[i]) { solid[i] = 1; cells.push(i); } }
  }
  const path = cells.length ? findPath(from, to) : null;
  for (const i of cells) solid[i] = 0;
  return path || findPath(from, to);
}

// ------------------------------------------------------------------ actors
const SPEED = 48, ACCEL = 260, BRAKE = 240;   // px/s and px/s²: she eases into a walk and out of it
const RUN = 84;                               // and a run, on a double tap (pack.js)
const witch = {x: 0, y: 0, path: [], dir: 'up', flip: false, moving: false, fi: 0, ft: 0, arrive: null, trail: [], still: 1};
const pup = {key: 'grey', x: 0, y: 0, path: [], dir: 'down', flip: false, moving: false, fi: 0, ft: 0, happy: 0, mode: 'follow', pose: null, arrive: null, still: 0};
// the other pup, trotting along behind the first out of doors (pack.js); on: she's out
const tag = {key: 'blonde', x: 0, y: 0, path: [], dir: 'down', flip: false, moving: false, fi: 0, ft: 0, happy: 0, mode: 'follow', pose: null, arrive: null, still: 0, anim: 'down_idle', on: false};

function faceToward(a, dx, dy) {
  const ax = Math.abs(dx), ay = Math.abs(dy);
  if (ax < .001 && ay < .001) return;
  // a little stickiness, so walking on a diagonal doesn't flicker between views
  const side = a.dir === 'side' ? ax * 1.35 >= ay : ax > ay * 1.35;
  if (side) { a.dir = 'side'; if (ax > .05) a.flip = dx > 0; }
  else a.dir = dy > 0 ? 'down' : 'up';
}
function pathLeft(a) {
  let d = 0, x = a.x, y = a.y;
  for (const [px, py] of a.path) { d += Math.hypot(px - x, py - y); x = px; y = py; }
  return d;
}
function step(a, dt, speed) {
  let left = speed * dt, moved = false;
  while (left > 0 && a.path.length) {
    const [px, py] = a.path[0], dx = px - a.x, dy = py - a.y, d = Math.hypot(dx, dy);
    if (d > .01) faceToward(a, dx, dy);
    if (d <= left) { a.x = px; a.y = py; a.path.shift(); left -= d; }
    else { a.x += dx / d * left; a.y += dy / d * left; left = 0; }
    moved = true;
  }
  return moved;
}
// the reachable cell nearest to (x, y), for a tap somewhere she can't get to
function nearestReachable(x, y) {
  const s = Math.floor(witch.y / C) * GW + Math.floor(witch.x / C), tx = x / C, ty = y / C;
  const seen = new Uint8Array(GW * GH), queue = [s];
  seen[s] = 1;
  let best = s, bd = 1e9;
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k], cx = i % GW, cy = Math.floor(i / GW), d = (cx + .5 - tx) ** 2 + (cy + .5 - ty) ** 2;
    if (d < bd) { bd = d; best = i; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, j = ny * GW + nx;
      if (cellFree(nx, ny) && !seen[j]) { seen[j] = 1; queue.push(j); }
    }
  }
  return [(best % GW + .5) * C, (Math.floor(best / GW) + .5) * C];
}
function walkTo(x, y, arrive) {
  const spot = nearestFree(x, y);
  if (!spot) return false;
  let path = findPathAround([witch.x, witch.y], spot, witch);
  if (!path && !arrive) path = findPath([witch.x, witch.y], nearestReachable(x, y));
  if (!path) return false;
  witch.path = path; witch.arrive = arrive || null;
  return true;
}
function animate(a, anim, frames, msOf, dt) {
  if (a.anim !== anim) { a.anim = anim; a.fi = 0; a.ft = 0; }
  a.ft += dt * 1000;
  while (a.ft > msOf(a.fi)) { a.ft -= msOf(a.fi); a.fi = (a.fi + 1) % frames; }
  a.phase = a.fi + a.ft / msOf(a.fi);
}
function updateWitch(dt) {
  const was = witch.moving;
  if (!was && witch.path.length) startTrail();
  // top: the joystick's pace (stick.js); steered: it keeps her going, so no easing to a stop
  const top = (witch.top || (witch.run ? RUN : SPEED)) * (witch.slow || 1);    // slow: something sticky underfoot (gloom.js)
  witch.v = witch.path.length ? Math.min(top, (witch.v || 0) + ACCEL * dt, witch.steered ? top : Math.sqrt(2 * BRAKE * pathLeft(witch)) + 3) : 0;
  witch.moving = step(witch, dt, witch.v);
  if (!witch.path.length) witch.run = false;        // a run lasts till she gets there
  if (witch.path.length) {
    const [px, py] = witch.path[0], d = Math.hypot(px - witch.x, py - witch.y);
    if (d > .5) witch.heading = [(px - witch.x) / d, (py - witch.y) / d];
  }
  if (witch.moving) {
    witch.still = 0;
    const last = witch.trail[witch.trail.length - 1];
    if (!last || Math.hypot(last[0] - witch.x, last[1] - witch.y) >= 2) witch.trail.push([witch.x, witch.y]);
    if (witch.trail.length > 80) witch.trail.shift();
  } else witch.still += dt;
  if (was && !witch.moving && witch.arrive) { const f = witch.arrive; witch.arrive = null; f(); }
  const anim = `${witch.dir}_${witch.moving ? 'walk' : 'idle'}`, A = D.anims[anim];
  const pace = witch.moving ? 42 / Math.max(24, witch.v) : 1;     // her steps keep time with her speed
  animate(witch, anim, A.frames.length, i => (Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms) * pace, dt);
}
const LAG = 10;
// When she sets off, the pup's trail starts a little behind her (on open
// ground), so the spot it follows moves with her from the first step.
function startTrail() {
  const [px, py] = witch.path[0], d = Math.hypot(px - witch.x, py - witch.y) || 1;
  const ux = (px - witch.x) / d, uy = (py - witch.y) / d;
  witch.heading = [ux, uy];
  let back = LAG;
  while (back > 0 && !free(witch.x - ux * back, witch.y - uy * back)) back -= 2;
  witch.trail = back > 0 ? [[witch.x - ux * back, witch.y - uy * back], [witch.x, witch.y]] : [[witch.x, witch.y]];
}
// the point `lag` pixels back along the way she came (smoothly, between trail points)
function trailPoint(lag) {
  let acc = 0, prev = [witch.x, witch.y];
  for (let i = witch.trail.length - 1; i >= 0; i--) {
    const p = witch.trail[i], seg = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    if (seg > 0 && acc + seg >= lag) { const f = (lag - acc) / seg; return [prev[0] + (p[0] - prev[0]) * f, prev[1] + (p[1] - prev[1]) * f]; }
    acc += seg; prev = p;
  }
  return prev;
}
// (never in front of the dormouse, when she's stopped to see him: dormouse.js)
const onHim = (x, y) => typeof dm !== 'undefined' && !!Z.everbloom && !!save && Math.abs(x - dm.x) < 20 && y > dm.y - 8 && y < dm.y + 24;
function pupGoal() {
  if (witch.still < .25) return trailPoint(LAG);
  // she's stopped: sit beside her, on whichever side has room
  // the side she isn't facing first, so the pup never stands in her way
  const right = witch.dir === 'side' && !witch.flip ? 1 : witch.dir === 'side' ? -1 : (pup.x >= witch.x ? 1 : -1);
  for (const [ox, oy] of [[21 * right, 3], [-21 * right, 3], [16 * right, 11], [-16 * right, 11], [0, 14]]) {
    const x = witch.x + ox, y = witch.y + oy;
    if (free(x, y) && free(x - 5, y) && free(x + 5, y) && !onHim(x, y)) return [x, y];
  }
  return trailPoint(LAG);
}
// Where to head for now: straight at the goal if nothing's in the way, else the
// next corner of the way round (a bed, the bowls), looked up again now and then.
function pupAim(gx, gy, a = pup) {
  if (!free(a.x, a.y) || lineFree([a.x, a.y], [gx, gy])) { a.route = null; return [gx, gy]; }
  let r = a.route;
  if (!r || G.t > r.until || Math.hypot(r.to[0] - gx, r.to[1] - gy) > 8) {
    const end = nearestFree(gx, gy);
    r = a.route = {until: G.t + .4, to: [gx, gy], path: end ? findPath([a.x, a.y], end) : null};
  }
  const p = r.path;
  while (p && p.length > 1 && Math.hypot(p[0][0] - a.x, p[0][1] - a.y) < 1.5) p.shift();
  return p && p.length ? p[0] : [gx, gy];
}
// A step after her toward (gx, gy): trotting faster the further behind, speeding
// up and slowing down gently. a: the pup, or the one behind it (pack.js); hold
// (optional) can slow it, given how fast it wants to go and which way.
function followStep(a, gx, gy, dt, hold) {
  const [tx, ty] = pupAim(gx, gy, a), dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
  const dg = Math.max(d, Math.hypot(gx - a.x, gy - a.y));
  // trot: brisker with a ball to bring (ball.js); and when she runs, they run
  let want = dg > (a.moving ? 1 : 5) ? Math.min(witch.moving ? (witch.run ? 150 : 90) : a.trot || 40, 6 + dg * (witch.run ? 4.6 : 3.2)) : 0;
  // if she's walking toward or past it, it waits a beat for her to go by rather than doubling back
  if (witch.moving && witch.heading && Math.hypot(a.x - witch.x, a.y - witch.y) < 26 &&
      (a.x - tx) * witch.heading[0] + (a.y - ty) * witch.heading[1] > 2) want = 0;
  if (hold) want = hold(want, dx, dy);
  a.v = want > (a.v || 0) ? Math.min(want, (a.v || 0) + (witch.run ? 360 : 240) * dt) : Math.max(want, (a.v || 0) - 300 * dt);
  if (!(a.v > .5 && d > .3)) return false;
  const sp = Math.min(a.v * dt, d);
  const nx = a.x + dx / d * sp, ny = a.y + dy / d * sp;
  if (free(nx, ny)) { a.x = nx; a.y = ny; }
  else if (free(nx, a.y)) a.x = nx;
  else if (free(a.x, ny)) a.y = ny;
  else { a.x = nx; a.y = ny; }     // never get stuck: she always leads somewhere walkable
  faceToward(a, dx, dy);
  return true;
}
function updatePup(dt) {
  if (pup.happy > 0) pup.happy -= dt;
  let moving = false;
  if (pup.mode === 'follow' && pup.happy <= 0) {
    const [gx, gy] = pupGoal();
    moving = followStep(pup, gx, gy, dt);
  } else if (pup.path.length) {
    // speed, accel and brake: her zoomies are quicker off the mark and skid to a stop (ball.js)
    pup.v = Math.min(pup.speed || 70, (pup.v || 0) + (pup.accel || 260) * dt, Math.sqrt(2 * (pup.brake || 240) * pathLeft(pup)) + 6);
    moving = step(pup, dt, pup.v);
    if (!pup.path.length && pup.arrive) { const f = pup.arrive; pup.arrive = null; f(); }
  }
  if (!moving && pup.mode === 'follow') pup.v = 0;
  pup.moving = moving;
  pup.still = moving ? 0 : pup.still + dt;
  // act: what something else has her doing for now, and hold keeps its first frame (ball.js)
  let anim = moving ? (pup.sniffing && pup.dir === 'side' ? 'side_sniff' : `${pup.dir}_walk`) : pup.act || (pup.napping ? 'down_sleep' : pup.happy > 0 ? 'down_happy' : pup.pose ? 'side_walk' : pupIdle());   // quirks.js
  const A = P.pets[pup.key].anims[anim];
  if (!moving && (pup.pose || pup.hold)) { pup.anim = anim; pup.fi = 0; return; }
  const pace = moving ? 52 / Math.max(26, pup.v) : 1;
  animate(pup, anim, A.frames.length, i => (Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms) * pace, dt);
}

// ------------------------------------------------------------------ the world's little motions
let rnd = 7;
const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
const WATER = ['#def4f8', '#96d4e6', '#6eb8d8'];
let ripples = [], butterflies = [], leaves = [], taps = [], hearts = [], rings = [], props = [], trees = [];
let petals = [], glimmers = [], blossoms = [];
let SL = 0;                               // the stream's length: it runs from the west edge into the pond

// A zone once it's loaded: its walk grid unpacked, its props, its water.
function prepZone(id, zone, g, a) {
  const zs = {id, Z: zone, ground: g, atlas: a, C: zone.cell, GH: zone.grid.length, GW: zone.grid[0].length};
  zs.solid = new Uint8Array(zs.GW * zs.GH);
  zone.grid.forEach((row, y) => [...row].forEach((ch, x) => { zs.solid[y * zs.GW + x] = ch === '1'; }));
  zs.ripples = [];
  if (zone.stream) {
    const {top, bot} = zone.stream, n = top.length;
    for (let i = 0; i < 80; i++) zs.ripples.push({x: rand() * n, y: 0, n: 3 + Math.floor(rand() * 4), v: 5 + rand() * 6});
    for (const r of zs.ripples) { const c = Math.floor(r.x) % n; r.y = top[c] + 3 + Math.floor(rand() * Math.max(1, bot[c] - top[c] - 4)); }
  }
  if (zone.brook) {                       // a brook that winds: ripples ride along its line, each a little off the middle
    const L = zone.brook.line.length;
    for (let i = 0; i < 110; i++) zs.ripples.push({s: rand() * L, lat: (rand() - .5) * 1.1, n: 2 + Math.floor(rand() * 3), v: 2.6 + rand() * 2.6});
  }
  zs.butterflies = (zone.butterflies || []).map(([cx, cy, rx, ry, sp, ph, a, b]) => ({cx, cy, rx, ry, sp, ph, a, b}));
  zs.props = zone.props.map(p => ({...p, alpha: 1}));
  zs.opened = {};
  for (const s of zone.spots) s.done = false;
  zones[id] = zs;
}
// Gates: things in the way until something happens (the brambles on the path
// south clear once the fox kit is home, the north trail once Bram lends her
// his rod). Their props go and their cells open.
let gateReady = need => save.rescued.includes(need) || has(need);        // what each is waiting for (field.js adds one of its own)
function applyGates(zs) {
  for (const g of zs.Z.gates || []) {
    if (zs.opened[g.id] || !save || !gateReady(g.needs)) continue;
    zs.opened[g.id] = true;
    zs.props = zs.props.filter(p => !g.props.includes(p.sprite));
    for (const i of g.cells) zs.solid[i] = 0;
    zs.Z.spots = zs.Z.spots.filter(s => s.id !== g.id);
    const s = zs.Z.spots.find(s => s.id === g.spot);
    if (s && s.open) s.text = s.open;
  }
}
function useZone(id) {
  const zs = zones[id];
  if (id === 'home') homeLayers(zs);            // the habitats she's made, laid over the base map (ranch.js)
  applyGates(zs);
  Z = zs.Z; ground = zs.ground; atlas = zs.atlas; [W, H] = Z.size;
  C = zs.C; GW = zs.GW; GH = zs.GH; solid = zs.solid;
  ripples = zs.ripples; butterflies = zs.butterflies; props = zs.props;
  SL = Z.stream ? Z.stream.top.length : 0;
  trees = props.filter(p => p.fade && !p.petals);
  blossoms = props.filter(p => p.petals);
  leaves = []; petals = []; glimmers = []; rings = []; taps = []; hearts = [];
  G.zone = id; G.area = null;
  refreshDaily();
}
const inView = (x, y, m = 0) => x > cam.x - m && x < cam.x + VW + m && y > cam.y - m && y < cam.y + VH + m;
// a sprite's rect may name a sheet (a habitat's layer, ranch.js) as its fifth number; else it's in the zone's atlas
const sheetOf = r => r[4] !== undefined ? SHEETS[r[4]] : atlas;
function sprite(name, x, y, alpha = 1) {
  const r = Z.sprites[name];
  if (!r) return;                                                         // (its sheet's not in yet)
  const [sx, sy, w, h] = r;
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(sheetOf(r), sx, sy, w, h, q(x), q(y), w, h);
  ctx.globalAlpha = 1;
}
// Something in the breeze: its top rows bend, the top most, base still. A slow
// gust rolls across the wood so neighbours don't all sway in step.
function windy(p, name, t, alpha) {
  const rc = Z.sprites[name], [sx, sy, w, h] = rc, [bend, amp, period] = p.wind, src = sheetOf(rc);
  const gust = .6 + .4 * Math.sin(t * .55 - p.x * .018 + p.y * .006);
  const a = amp * G.wind * gust * Math.sin(t * 6.2832 / period + p.x * .071 + p.y * .043);
  const band = bend > 24 ? 3 : bend > 10 ? 2 : 1;
  if (alpha < 1) ctx.globalAlpha = alpha;
  let from = 0, off = null;                                                 // (rows that have moved the same are drawn in one go)
  for (let r = 0; r < bend; r += band) {
    const n = Math.min(band, bend - r), k = 1 - (r + n / 2) / bend, o = q(a * k * k);
    if (off !== null && o !== off) { ctx.drawImage(src, sx, sy + from, w, r - from, p.x + off, p.y + from, w, r - from); from = r; }
    off = o;
  }
  if (off) { ctx.drawImage(src, sx, sy + from, w, bend - from, p.x + off, p.y + from, w, bend - from); from = bend; }
  if (h > from) ctx.drawImage(src, sx, sy + from, w, h - from, p.x, p.y + from, w, h - from);
  ctx.globalAlpha = 1;
}
const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(q(x), q(y), 1, 1); };
// things that sit still in the world (rings on the water, tap marks) stay on the art's own pixel grid
const pix = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };

function drawWater(t) {
  if (Z.stream) {
    const {top, bot} = Z.stream;
    if (inView(cam.x + VW / 2, top[0], VH)) {
    for (const r of ripples) {
      const x0 = (r.x + t * r.v) % SL;
      if (x0 > cam.x + VW || x0 + r.n < cam.x && x0 + r.n < SL) continue;
      let from = -1;                               // (as far as the water goes, a piece at a time; its ends are paler)
      for (let i = 0; i <= r.n; i++) {
        const c = Math.floor((x0 + i) % SL), wet = i < r.n && c && top[c] + 3 < r.y && r.y < bot[c] - 1;
        if (wet && from < 0) from = i;
        if (!wet && from >= 0) {
          const x = q((x0 + from) % SL);
          ctx.fillStyle = WATER[0]; ctx.fillRect(x, q(r.y), i - from, 1);
          if (!from) dot(x, r.y, WATER[1]); if (i === r.n) dot(x + i - from - 1, r.y, WATER[1]);
          from = -1;
        }
        if (!c && i < r.n && top[0] + 3 < r.y && r.y < bot[0] - 1) from = i;
      }
    }
    const tick = Math.floor(t / .35);
    for (let k = 0; k < 14; k++) {                  // glints that wink on and off
      let h = (tick * 73 + k * 151) % 9973; h = (h * 7919) % 9973;
      const x = h % SL, y = top[x] + 3 + (h >> 4) % Math.max(1, bot[x] - top[x] - 4);
      if (y < bot[x] - 1) { dot(x, y, '#ffffff'); if ((t / .35) % 1 < .5) { dot(x - 1, y, WATER[0]); dot(x + 1, y, WATER[0]); } }
    }
  }
  }
  if (Z.brook) drawBrook(t);
  if (Z.surf) drawSurf(t);
  if (Z.shore) drawShore(t);                       // all the way round the island (coconut.js)
  const pond = Z.pond;
  if (!pond || !inView(pond.centre[0], pond.centre[1], 80)) return;
  const tick = Math.floor(t / .4);
  for (let k = 0; k < 7; k++) {
    let h = (tick * 131 + k * 197) % 9973; h = (h * 7919) % 9973;
    const [x, y] = pond.glints[h % pond.glints.length];
    dot(x, y, '#ffffff');
    if ((t / .4) % 1 < .5) { dot(x - 1, y, WATER[0]); dot(x + 1, y, WATER[0]); }
  }
  if (Math.floor((t - G.dt) / 3.1) !== Math.floor(t / 3.1)) {   // now and then a fish rises
    const [x, y] = pond.glints[Math.floor(t * 37) % pond.glints.length];
    rings.push({x, y, t});
  }
}
// a brook that winds through a town: ripples drift down it along its line,
// glints wink on and off, and it all runs faster where it's narrow
function drawBrook(t) {
  const line = Z.brook.line, L = line.length;
  for (const r of ripples) {
    if (r.s === undefined) continue;
    const s0 = (r.s + t * r.v) % L;
    for (let i = 0; i < r.n; i++) {
      const k = Math.floor(s0 + i) % L, k2 = Math.min(L - 1, k + 1), [x, y] = line[k], [x2, y2] = line[k2];
      const dx = x2 - x, dy = y2 - y, d = Math.hypot(dx, dy) || 1, off = r.lat * 6;
      const px = x - dy / d * off + dx / d * (s0 % 1) * 2, py = y + dx / d * off + dy / d * (s0 % 1) * 2;
      if (!inView(px, py, 4)) break;
      dot(px, py, i === 0 || i === r.n - 1 ? WATER[1] : WATER[0]);
    }
  }
  const g = Z.brook.glints, tick = Math.floor(t / .35);
  for (let k = 0; k < 16; k++) {
    let h = (tick * 73 + k * 151) % 9973; h = (h * 7919) % 9973;
    const [x, y] = g[h % g.length];
    if (!inView(x, y, 2)) continue;
    dot(x, y, '#ffffff');
    if ((t / .35) % 1 < .5) { dot(x - 1, y, WATER[0]); dot(x + 1, y, WATER[0]); }
  }
}
// chimney smoke: soft puffs that drift up and lean with the wind, fading as they go
function drawSmoke(t) {
  if (!Z.smoke) return;
  for (const [cx, cy] of Z.smoke) {
    if (!inView(cx, cy - 20, 30)) continue;
    for (let i = 0; i < 6; i++) {
      const ph = (t * .32 + i / 6 + cx * .013) % 1, r = 1 + ph * 3.2;
      const x = cx + Math.sin(t * .9 + i * 1.7 + cx) * (1 + ph * 3) + ph * ph * 14 * (G.wind || .6);
      const y = cy - ph * 30;
      ctx.globalAlpha = (1 - ph) * (night() ? .3 : .55);
      ctx.fillStyle = night() ? '#9aa3c0' : '#f4f2f6';
      ctx.beginPath(); ctx.arc(q(x), q(y), r, 0, 6.2832); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
// the sea at Gull Cove: waves wash up the sand and slide back, rolling
// along the beach, with a second line of foam breaking further out
function drawSurf(t) {
  const s = Z.surf, x0 = Math.max(0, Math.floor(cam.x) - 1), x1 = Math.min(s.length - 1, Math.ceil(cam.x + VW) + 1);
  if (!inView(cam.x + VW / 2, s[Math.floor(cam.x + VW / 2)] || 0, VH / 2 + 10)) return;
  for (let x = x0; x <= x1; x++) {
    const ph = t * 1.1 - x * .021, wash = Math.sin(ph) * .5 + .5, up = Math.round(wash * wash * 5);
    for (let k = 0; k < up; k++) dot(x, s[x] + k, k === up - 1 ? 'rgba(236,250,248,.9)' : 'rgba(150,216,222,.6)');
    const lace = Math.sin(x * .37 + t * 1.3) + Math.sin(x * .11 - t * .7);       // the foam breaks up into lace
    if (lace > -1.2) dot(x, s[x] + up, lace > .4 ? '#ffffff' : 'rgba(255,255,255,.7)');
    const out = Math.sin(x * .13 + t * .9) + Math.sin(x * .05 - t * .6);         // foam on a wave further out, in patches
    if (out > .7) {
      const y2 = s[x] - 5 - Math.round((Math.sin(ph + 2.2) * .5 + .5) * 4);
      dot(x, y2, out > 1.2 ? 'rgba(255,255,255,.85)' : 'rgba(236,250,248,.6)');
      if (out > 1.4) dot(x, y2 + 1, 'rgba(150,216,222,.5)');
    }
  }
}
function drawRings(t) {
  for (const r of rings) {
    const a = (t - r.t) / 1.4;
    if (a > 1) continue;
    const rx = 2 + a * 9, ry = 1 + a * 4;
    ctx.globalAlpha = 1 - a;
    for (let k = 0; k < 20; k++) { const ang = k / 20 * Math.PI * 2; pix(r.x + Math.cos(ang) * rx, r.y + Math.sin(ang) * ry, '#def4f8'); }
    ctx.globalAlpha = 1;
  }
  rings = rings.filter(r => t - r.t < 1.5);
}
function drawBees(t) {
  if (!Z.hive) return;
  const [hx, hy] = Z.hive;
  if (!inView(hx, hy, 30)) return;
  for (let k = 0; k < 4; k++) {
    const a = t * (1.6 + k * .37) + k * 1.7;
    const x = hx + Math.cos(a) * (9 + k * 3) + Math.sin(t * 5 + k) * 2, y = hy - 4 + Math.sin(a * 1.3) * (5 + k) ;
    dot(x, y, '#ffd24a'); dot(x + 1, y, '#3b2a2a');
  }
}
function drawSparkle(x, y, t, warm) {
  const size = [0, 1, 2, 3, 2, 1][Math.floor(t * 7) % 6];
  const c1 = warm ? '#ffe9a8' : '#ffec96', c2 = warm ? '#fff6d8' : '#fff4c4';
  dot(x, y, '#ffffff');
  for (let r = 1; r <= size; r++) {
    const c = r === size && size > 1 ? c2 : c1;
    dot(x + r, y, c); dot(x - r, y, c); dot(x, y + r, c); dot(x, y - r, c);
  }
  if (size >= 3) { dot(x + 1, y + 1, c2); dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); }
}
function drawButterflies(t) {
  for (const b of butterflies) {
    if (!inView(b.cx, b.cy, 50)) continue;
    const x = b.cx + b.rx * Math.sin(t * b.sp + b.ph) + 5 * Math.sin(t * 2.1 + b.ph);
    const y = b.cy + b.ry * Math.sin(t * b.sp * 1.7 + b.ph * 2) + 3 * Math.sin(t * 3.3 + b.ph) - Math.abs(Math.sin(t * 6 + b.ph)) * 2;
    const open = Math.floor(t * 9 + b.ph * 3) % 2 === 0;
    ctx.fillStyle = 'rgba(30,60,20,.18)'; ctx.fillRect(q(x) - 1, q(y) + 9, 3, 1);
    if (open) { dot(x - 1, y - 1, b.a); dot(x + 1, y - 1, b.a); dot(x - 1, y, b.b); dot(x + 1, y, b.b); }
    else { dot(x - 1, y - 1, b.a); dot(x + 1, y - 1, b.a); }
    dot(x, y, '#3b2a2a'); dot(x, y - 1, '#3b2a2a');
  }
}
// petals drift off the blossom trees, flutter down and rest a moment on the grass
function updatePetals(dt) {
  for (const b of blossoms) {
    const [, , w, h] = Z.sprites[b.sprite];
    if (!inView(b.x + w / 2, b.y + h / 2, 30) || rand() > dt * (b.rate || 1.6)) continue;
    petals.push({x: b.x + 6 + rand() * (w - 12), y: b.y + 6 + rand() * h * .5, y0: b.base - 4 + rand() * 16, t: 0, rest: 0,
                 ph: rand() * 6.28, vy: 7 + rand() * 5, c: b.petals[Math.floor(rand() * b.petals.length)]});
  }
  for (const p of petals) {
    p.t += dt;
    if (p.y < p.y0) { p.y += p.vy * dt; p.x += (5 + Math.sin(p.t * 2.2 + p.ph) * 12) * dt; }
    else p.rest += dt;
  }
  petals = petals.filter(p => p.rest < 3 && p.t < 16 && inView(p.x, p.y, 60));
}
function drawPetals() {
  for (const p of petals) {
    ctx.globalAlpha = p.rest > 2 ? Math.max(0, 3 - p.rest) : 1;
    ctx.fillStyle = p.c;
    const wide = p.rest > 0 || Math.sin(p.t * 7 + p.ph) > 0;           // it turns as it falls
    ctx.fillRect(q(p.x), q(p.y), wide ? 2 : 1, 1);
  }
  ctx.globalAlpha = 1;
}
// tiny lights that rise slowly and twinkle out: a little everywhere, more in the hollow and the meadow
function updateGlimmers(dt) {
  const cx = cam.x + VW / 2, cy = cam.y + VH / 2;
  let want = 16, cols = ['#fffbe8', '#ffe9a8'];
  for (const [x0, y0, x1, y1, c, n] of Z.glimmer || []) if (cx > x0 && cx < x1 && cy > y0 && cy < y1) { want = Math.max(want, n + 8); cols = c; }
  const dark = skyNow().n;
  if (Z.cave) { want = 6; cols = Z.motes; }                                                // motes drifting in the cave's own colours (mine.js)
  else if (Z.indoor) { want = 3; cols = ['#fff6e0', '#ffe8cc']; }                           // dust in the lamplight, indoors
  else if (dark > .3) { want = Math.round(want + 5 * dark); cols = ['#fff7b0', '#d8ff9a']; }   // fireflies come out after dark
  if (!Z.indoor && !Z.cave) want = Math.min(54, Math.round(want * VIEWK * (wetOut() ? .35 : 1)));
  if (quietMotion.matches) want = Math.min(want, 4);
  if (glimmers.length < want && rand() < dt * Math.max(7, want / 2))
    glimmers.push({x: cam.x + 8 + rand() * (VW - 16), y: cam.y + 35 + rand() * (VH - 65), t: 0, life: 3 + rand() * 3,
                   vx: (rand() - .5) * 5, vy: -(2 + rand() * 3), ph: rand() * 6.28, c: cols[Math.floor(rand() * cols.length)]});
  for (const g of glimmers) { g.t += dt; g.x += (g.vx + Math.sin(g.t * 1.3 + g.ph) * 3) * dt; g.y += g.vy * dt; }
  glimmers = glimmers.filter(g => g.t < g.life && inView(g.x, g.y, 20));
}
function drawGlimmers() {
  for (const g of glimmers) {
    const a = Math.sin(Math.PI * g.t / g.life), tw = .5 + .5 * Math.sin(g.t * 5 + g.ph);
    ctx.globalAlpha = a * (.38 + .52 * tw);
    ctx.fillStyle = g.c;
    ctx.fillRect(q(g.x), q(g.y), 1, 1);
    if (tw > .75) {
      ctx.globalAlpha = a * .45;
      ctx.fillRect(q(g.x) - 1, q(g.y), 1, 1); ctx.fillRect(q(g.x) + 1, q(g.y), 1, 1);
      ctx.fillRect(q(g.x), q(g.y) - 1, 1, 1); ctx.fillRect(q(g.x), q(g.y) + 1, 1, 1);
    }
  }
  ctx.globalAlpha = 1;
}
function updateLeaves(dt, t) {
  const near = trees.filter(p => inView(p.x + 20, p.y + 20, 10));
  if (Math.floor((t - dt) / 1.6) !== Math.floor(t / 1.6) && near.length) {
    const tr = near[Math.floor(t / 1.6 * 5) % near.length], [, , w] = Z.sprites[tr.sprite];
    leaves.push({x: tr.x + 10 + ((t * 37) % (w - 20)), y: tr.y + 12, y0: tr.base + 4 + ((t * 13) % 10), t: 0, c: (t * 10) % 2 > 1 ? '#56a05c' : '#86c26e'});
  }
  for (const l of leaves) {
    l.t += dt;
    if (l.y < l.y0) { l.y += 12 * dt; l.x += Math.sin(l.t * 3.2) * 10 * dt; }
  }
  leaves = leaves.filter(l => l.t < 6);
}
function drawLeaves() {
  for (const l of leaves) {
    ctx.globalAlpha = l.t > 4.5 ? Math.max(0, (6 - l.t) / 1.5) : 1;
    const flip = Math.sin(l.t * 3.2) > 0;
    dot(l.x, l.y, l.c); dot(l.x + (flip ? 1 : -1), l.y + (l.y < l.y0 ? 0 : 0), '#3e7f4e');
    ctx.globalAlpha = 1;
  }
}
function drawTaps(t) {
  for (const p of taps) {
    const a = (t - p.t) / .4;
    if (a > 1) continue;
    const r = 2 + a * 4;
    ctx.globalAlpha = 1 - a;
    for (let k = 0; k < 12; k++) { const ang = k / 12 * Math.PI * 2; pix(p.x + Math.cos(ang) * r, p.y + Math.sin(ang) * r * .6, '#ffffff'); }
    ctx.globalAlpha = 1;
  }
  taps = taps.filter(p => t - p.t < .5);
}
const HEART = ['LR.RR', 'RRRRR', '.RRR.', '..R..'];
function drawHearts(t) {
  for (const h of hearts) {
    const a = t - h.t, x = q(h.x) - 2, y = q(h.y - a * 12);
    if (a < 0 || a > 1.2) continue;
    ctx.globalAlpha = Math.min(1, (1.2 - a) * 4);
    if (a > .16 && a < .84) {
      const dx = q(3 + 5 * a), dy = q(Math.sin((a - .16) * 4.6) * 3);
      dot(x - dx, y + 2 - dy, '#fff3b0'); dot(x + 4 + dx, y + dy, '#fff5d6');
    }
    HEART.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') dot(x + i, y + j, ch === 'L' ? '#ffd6e4' : '#f0709c'); }));
  }
  ctx.globalAlpha = 1;
  hearts = hearts.filter(h => t - h.t < 1.3);
}
const BANG = ['.kkkkk.', 'kwwkwwk', 'kwwkwwk', 'kwwkwwk', 'kwwwwwk', 'kwwkwwk', '.kkkkk.', '...k...'];
function drawBang(x, y) {
  BANG.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') dot(x - 3 + i, y + j, ch === 'k' ? '#3b1d3a' : '#fff6e8'); }));
}
// ------------------------------------------------------------------ dusk and night
// The world takes the colour of the valley's sky: warm at sunset, blue at night,
// with the lanterns and the farmhouse windows glowing.
function skyNow() {
  if (G.sky) return G.sky;                   // the story sets its own (intro.js)
  const d = new Date(clockNow()), h = d.getHours() + d.getMinutes() / 60;
  const n = h >= 19 || h < 5 ? 1 : h >= 17 ? (h - 17) / 2 : h < 7 ? (7 - h) / 2 : 0;
  const warm = h >= 16.5 && h < 19.5 ? Math.sin(Math.PI * (h - 16.5) / 3) : h >= 4.5 && h < 7 ? .6 * Math.sin(Math.PI * (h - 4.5) / 2.5) : 0;
  return {n, warm};
}
let skyFill = c => `rgb(${c})`;                   // (close up, there's a light on whoever she's with: closeup.js)
function drawSky() {
  if (Z.indoor) { indoorSky(); return; }           // the room's own light (cabin.js)
  if (Z.cave) { caveSky(); return; }              // the mine's own dark (mine.js)
  const {n, warm} = skyNow(), wt = weatherTint();
  // A touch of honey in sunlight, and the edges darkened (multiplied, so they
  // deepen rather than fog over). Leave the source ground intact: forage.js
  // samples grass and sand from it. The rest of the pop is #view's CSS filter.
  const daylight = (1 - n) * wt[0] / 255;
  ctx.save();
  ctx.setTransform(cv.width, 0, 0, cv.height, 0, 0);
  const light = ctx.createRadialGradient(.38, .35, .06, .45, .46, .72);
  light.addColorStop(0, `rgba(255,222,154,${.05 * daylight})`);
  light.addColorStop(.58, `rgba(255,212,142,${.02 * daylight})`);
  light.addColorStop(1, 'rgba(255,212,142,0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 1, 1);
  const edge = ctx.createRadialGradient(.45, .46, .3, .45, .46, .75);
  edge.addColorStop(0, '#fff');
  edge.addColorStop(1, 'rgb(205,186,214)');
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, 1, 1);
  ctx.restore();
  if (n <= 0 && warm <= 0 && wt[0] === 255) return;
  const mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  let c = mixc([255, 255, 255], [92, 88, 174], n * .84);
  c = mixc(c, [255, 176, 160], warm * .32 * (1 - n * .5) * (wt[0] / 255));
  c = c.map((v, i) => Math.round(v * wt[i] / 255));
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = skyFill(c);
  ctx.fillRect(cam.x - 2, cam.y - 2, VW + 4, VH + 4);
  ctx.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, a, col = '255,200,110') => {
    if (!inView(x, y, r)) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  if (n > .05) {
    const k = Math.min(1, n * 1.4);
    for (const p of props) {
      const lamp = p.sprite === 'lantern' || p.sprite === 'lamp';
      if (!lamp && !p.glow && p.sprite !== 'lighthouse' && p.sprite !== 'firepit') continue;
      const flicker = .96 + .04 * Math.sin(G.t * 4 + p.x) + .025 * Math.sin(G.t * 7.3 + p.y);
      if (p.glow) {
        for (const [x, y, r, a] of p.glow) glow(x, y, r, (a || (lamp ? .35 : .25)) * k * flicker);
      } else if (lamp) glow(p.x + 6, p.y + 6, 22, .4 * k * flicker);
      else if (p.sprite === 'firepit') glow(p.x + (Z.sprites.firepit[2] >> 1), p.y + 5, 28, .44 * k * flicker, '255,157,76');
      else if (p.sprite === 'lighthouse') beam(p.x + 11, p.y + 9, k);
    }
    if (Z.cauldron) glow(Z.cauldron.bubble[0], Z.cauldron.bubble[1] + 10, 22, .2 * k, '230,150,255');
    if (Z.ring) {                                       // fairy lights, dancing round the ring after dark
      const [cx, cy, rx, ry] = Z.ring;
      glow(cx, cy, rx + 12, .14 * k, '200,160,255');
      for (let i = 0; i < 9; i++) {
        const a = G.t * .35 + i * Math.PI * 2 / 9, f = .55 + .45 * Math.sin(G.t * 2.3 + i * 1.7);
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry - 4 - 2 * Math.sin(G.t * 1.6 + i);
        glow(x, y, 9, .5 * k * f, '225,180,255'); glow(x, y, 2.5, .9 * k * f, '255,240,255');
      }
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

// the lighthouse's lamp, and its beam sweeping round over the sea
function beam(x, y, k) {
  const a = G.t * .6, c = Math.cos(a), sn = Math.sin(a), len = 170, w = 16;
  const ex = x + c * len, ey = y + sn * len * .32;
  ctx.save();
  const g = ctx.createLinearGradient(x, y, ex, ey);
  g.addColorStop(0, `rgba(255,240,190,${.32 * k * (.5 + .5 * Math.abs(c))})`); g.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey - w); ctx.lineTo(ex, ey + w); ctx.closePath(); ctx.fill();
  ctx.restore();
  const r = 30, gl = ctx.createRadialGradient(x, y, 0, x, y, r);
  gl.addColorStop(0, `rgba(255,240,190,${.5 * k})`); gl.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = gl; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ------------------------------------------------------------------ drawing
// One flat oval of translucent dark plum under each character, stepped row by
// row on the art's own pixel grid so it reads as part of the pixel art. Each
// row's edges are whole pixels from the anchor, so it lines up with the sprite;
// mid: .5 for the pets, whose bodies centre between two pixels. Scenery passes a
// fainter alpha: it already has its own cast shadows baked into the ground.
function footShadow(x, y, rx, ry = 3, mid = 0, alpha = .35) {
  const rows = Math.max(1, Math.round(ry * 2)), fx = q(x), top = q(y) - rows / 2;
  ctx.fillStyle = `rgba(62,38,52,${alpha})`;
  for (let j = 0; j < rows; j++) {
    const dy = (j + .5) / rows * 2 - 1, hw = rx * Math.sqrt(1 - dy * dy);
    const l = Math.round(mid - hw), r = Math.round(mid + hw);
    if (r > l) ctx.fillRect(fx + l, top + j, r - l, 1);
  }
}
const roofs = new Set(['barn', 'house', 'bakery', 'clinic', 'glasshouse', 'cottage', 'mill', 'store', 'hut', 'beachhut', 'windmill', 'sails0']);
const quietMotion = matchMedia('(prefers-reduced-motion: reduce)');
function patBounce(pet) {
  pet.patAt = witch.patAt = G.t;
}
// Keep the anchor at the soles, including when the side view is mirrored.
// Sample the walk cycle itself, so a run and a slow step land in sync.
function drawActor(a, img, human = false) {
  const [ax, ay] = human ? D.feet : P.feet;
  const flip = a.flip && a.anim.startsWith('side');
  const age = G.t - a.patAt;
  let stretch = 0;
  if (!quietMotion.matches) {
    if (age >= 0 && age < .36) {
      stretch = -(human ? .032 : .062) * Math.sin(age * 2 * Math.PI / .36) * (1 - age / .48);
    } else if ((a.moving || a.path.length) && a.anim.endsWith('_walk') && !a.hold && !a.pose) {
      const step = human ? 4 : 2;
      stretch = -(human ? .014 : .027) * Math.cos(2 * Math.PI * (a.phase ?? a.fi) / step);
    }
  }
  ctx.save();
  ctx.translate(q(a.x) + (flip && !human ? 1 : 0), q(a.y) - Math.round(a.hy || 0));
  ctx.scale((flip ? -1 : 1) * (1 - stretch * .72), 1 + stretch);
  ctx.drawImage(img, -ax, -ay);
  if (!human) petWear(ctx, a.key, a.anim, a.fi, -ax, -ay);                 // (what she's put on them: dress.js)
  ctx.restore();
}
function drawWitch() {
  footShadow(witch.x, witch.y + 1, 9);
  drawActor(witch, witchFrame(witch.anim, witch.fi % D.anims[witch.anim].frames.length), true);
}
function drawPup() {
  if (!pup.inBed) footShadow(pup.x, pup.y + 1, 9.5, 3, .5);
  const A = P.pets[pup.key].anims[pup.anim];
  drawActor(pup, petFrame(pup.key, pup.anim, pup.fi % A.frames.length));
  drawPupBall(q(pup.x), q(pup.y) - Math.round(pup.hy || 0));
}
// how far down the barn's roof starts at x: beside its shoulders (at Wanderfield's gate) isn't behind it
function barnRoof(p, x) {
  const d = Math.abs(x - p.x - 66);
  return p.y + 46 + d * .37 + Math.max(0, d - 35) * .9;
}
function behind(p, a, headroom) {
  const [, , w] = Z.sprites[p.sprite];
  if (p.sprite === 'barn' && a.y < barnRoof(p, a.x) + 5) return false;
  return a.y < p.base - 1 && a.y > p.y + 8 && a.x > p.x + 3 && a.x < p.x + w - 3 && a.y - headroom < p.base - 14;
}
// critically damped follow (no lurch when she starts, no bounce when she stops)
function damp(cur, target, vel, smooth, dt) {
  if (dt <= 0) return [cur, vel];
  const o = 2 / smooth, x = o * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x);
  const ch = cur - target, tmp = (vel + o * ch) * dt;
  const out = target + (ch + tmp) * e;
  if ((target - cur > 0) === (out > target)) return [target, 0];
  return [out, (vel - o * tmp) * e];
}
function updateCamera(dt, snap) {
  // lean the view a little toward where she's heading, so she sees what's coming
  let hx = 0, hy = 0;
  if (witch.moving && witch.path.length) {
    const [px, py] = witch.path[0], d = Math.hypot(px - witch.x, py - witch.y) || 1, f = Math.min(1.3, witch.v / SPEED);
    hx = (px - witch.x) / d * f; hy = (py - witch.y) / d * f;
  }
  const k = 1 - Math.exp(-dt * 1.8);
  lead.x += (hx * 20 - lead.x) * k; lead.y += (hy * 34 - lead.y) * k;
  const f = G.camFocus, fx = f ? f[0] : witch.x + lead.x, fy = f ? f[1] : witch.y - 24 + lead.y;
  const tx = camSpan(fx - VW / 2, W, VW), ty = camSpan(fy - VH / 2, H, VH);
  if (snap) { cam.x = tx; cam.y = ty; camV.x = camV.y = 0; return; }
  const ease = G.intro ? 1.1 : .42;           // the story's pans are slow and gentle
  [cam.x, camV.x] = damp(cam.x, tx, camV.x, ease, dt);
  [cam.y, camV.y] = damp(cam.y, ty, camV.y, ease, dt);
}
// The view's been turned to something, and whatever turned it is over: back to her. (Each thing that
// turns it gives it back itself. This is for the one that forgets, or she'd be walking about unseen.)
let camLeft = 0;
function camBack(dt) {
  camLeft = G.camFocus && !modal() && !MG && !G.dmCam && !G.dmScene && !G.dmCard && !G.bloomFx ? camLeft + dt : 0;
  if (camLeft > .8) G.camFocus = null;
}
// outdoors, the map's edge steps down into the dark around it, a pixel band at a time
function drawMapEdge(ox, oy) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const x0 = -ox, y0 = -oy, w = W * S, h = H * S, x1 = x0 + w, y1 = y0 + h, b = 2 * S;
  [.5, .3, .14].forEach((a, i) => {
    ctx.fillStyle = `rgba(21,38,28,${a})`;
    if (x0 > 0) ctx.fillRect(x0 + i * b, y0, b, h);
    if (x1 < cv.width) ctx.fillRect(x1 - (i + 1) * b, y0, b, h);
    if (y0 > 0) ctx.fillRect(x0, y0 + i * b, w, b);
    if (y1 < cv.height) ctx.fillRect(x0, y1 - (i + 1) * b, w, b);
  });
}
function clipMap(ox, oy) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.beginPath(); ctx.rect(-ox, -oy, W * S, H * S); ctx.clip();
}
// a place smaller than the screen (the cabin on a wide screen) sits in the middle
const camSpan = (v, size, view) => size <= view ? (size - view) / 2 : clamp(v, 0, size - view);
function draw(t) {
  if (G.drive) { drawDrive(t); drawVeil(); return; }      // the story's drive north (intro.js)
  const ox = Math.round(cam.x * S), oy = Math.round(cam.y * S), cx = ox / S, cy = oy / S;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const edge = cx < 0 || cy < 0 || cx + VW > W || cy + VH > H;
  if (edge) {                                  // and the rest of the screen is a soft dark, with nothing drawn on it
    ctx.fillStyle = Z.edge || (Z.indoor ? '#1e1620' : '#15261c'); ctx.fillRect(0, 0, cv.width, cv.height);
    clipMap(ox, oy);
  }
  const gx = Math.max(0, Math.floor(cx)), gy = Math.max(0, Math.floor(cy));
  const gw = Math.min(VW + 2, W - gx), gh = Math.min(VH + 2, H - gy);
  ctx.drawImage(ground, gx, gy, gw, gh, gx * S - ox, gy * S - oy, gw * S, gh * S);
  ctx.setTransform(S, 0, 0, S, -ox, -oy);
  drawWater(t);
  drawFalls(t);
  drawRings(t);
  drawBeds(t);
  drawTaps(t);
  const items = [];
  farmItems(items, t);
  townItems(items, t);
  wildItems(items, t);
  ranchItems(items, t);
  cabinItems(items, t);
  introItems(items, t);
  ballItems(items, t);
  mineItems(items, t);
  for (const p of props) {
    if (p.gone) continue;                                            // moved away for now (the ducks while the otter's stuck)
    const [, , w, h] = Z.sprites[p.sprite];
    if (p.x > cx + VW + 2 || p.x + w < cx - 2 || p.y > cy + VH + 2 || p.y + h < cy - 2) continue;
    // The overhangs sort at the building's foot like the canopies. Keep
    // the player readable without treating roofs as leaf emitters.
    if (p.fade || roofs.has(p.sprite)) {
      const want = !CU.live && (behind(p, witch, 46) || behind(p, pup, 20) || (tag.on && behind(p, tag, 20))) ? .45 : 1;
      p.alpha += (want - p.alpha) * Math.min(1, G.dt * 8);
    }
    if (!Z.indoor && (p.fade || p.sprite === 'lantern' || p.sprite === 'lamp')) {
      footShadow(p.x + w / 2, p.base, p.fade ? Math.min(9, w * .16) : 3, p.fade ? 1.8 : 1, 0, .2);
    }
    items.push([p.base, () => {
      let name = p.anim ? p.anim[Math.floor(t / p.period) % p.anim.length] : p.sprite;
      if (p.bare) name = p.sprite + '_bare';
      if (p.night && night()) name = p.night;
      if (p.wind && !quietMotion.matches) windy(p, name, t, p.alpha);
      else sprite(name, p.x, p.y, p.alpha);
      if (p.sprite === 'tank_home') drawHomeTank(t);
      if (p.sprite === 'log' && G.eyes && (t % 2.7) > .14) for (const [x, y] of Z.eyes) { dot(x, y, '#ffecaa'); dot(x, y + 1, '#f6c460'); }
    }]);
  }
  if (Z.pond && Z.pond.frog && !G.frogGone) { const [fx, fy] = Z.pond.frog; items.push([fy, () => sprite('frog', fx, fy - 5 - (Math.floor(t / 2.2) % 5 === 0 ? 1 : 0))]); }
  items.push([witch.y, () => { drawWitch(); drawRod(); }]);
  items.push([pup.y + .5 + (pup.lift || 0), drawPup]);     // lifted when it's curled up in its bed
  packItems(items, t);
  items.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  if (!wetOut()) drawBees(t);
  drawSmoke(t);
  drawFarmFx(t);
  drawSteam(t);
  drawWildFx(t);
  drawMineFx(t);
  drawBallFx(t);
  if (foxHere() && !G.busy) drawSparkle(Z.log[0] + 6, Z.log[1] - 3, t, true);
  drawLeaves();
  drawPetals();
  if (!wetOut()) drawButterflies(t);
  drawLine(t);
  drawPaneFx(t);
  if (!Z.indoor && !Z.cave) { drawWeather(t); drawMist(t); }
  if (edge) {                                  // the sky's light (night, the lamps) falls on the dark around it too
    if (!Z.indoor && !Z.cave) drawMapEdge(ox, oy);
    ctx.restore(); ctx.setTransform(S, 0, 0, S, -ox, -oy);
  }
  drawSky();
  if (!Z.indoor && !Z.cave) drawWeatherOver(t);
  if (edge) { clipMap(ox, oy); ctx.setTransform(S, 0, 0, S, -ox, -oy); }
  drawGlimmers();
  drawHearts(t);
  drawBallBubble(t);
  drawQuirkFx(t);
  if (G.bangUntil > t) drawBang(q(pup.x), q(pup.y) - 34);
  if (G.logBangUntil > t && Z.log) drawBang(Z.log[0] + 6, Z.log[1] - 12);
  if (edge) ctx.restore();
  if (G.fade) {                                // walking from one zone to the next
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = clamp(G.fade.a, 0, 1);
    ctx.fillStyle = '#1b1420'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalAlpha = 1;
  }
  drawVeil();
}

// ------------------------------------------------------------------ the story of this zone
const G = {t: 0, dt: 0, wind: 1, warp: 0, warpLeft: 0, warpRate: 0, titled: [], eyes: false, bangUntil: 0, logBangUntil: 0, busy: false, done: false};
const ui = new Map();
function show(el, on) {
  const e = typeof el === 'string' ? $(el) : el;
  const s = ui.get(e);
  if (s && s.on === on) return;
  if (!s && !on && e.classList.contains('hide')) return;     // already gone: don't fade it out all over again
  ui.set(e, {on, t: G.t});
  if (on) e.classList.remove('hide');
  if (on && e.id === 'gift' && ui.get($('#toast'))?.on) show('#toast', false);     // a card covers the toast: let it go
}
function uiTick() {
  for (const [e, s] of ui) {
    const k = Math.min(1, (G.t - s.t) / (s.on ? .28 : .2)), ease = 1 - Math.pow(1 - k, 3);
    const a = s.on ? ease : 1 - ease;
    e.style.opacity = a;
    e.style.transform = e.id === 'bubble' ? '' : `translateY(${(1 - a) * 10}px) scale(${.97 + .03 * a})`;
    e.style.pointerEvents = s.on && a > .5 ? 'auto' : 'none';
    if (!s.on && k >= 1) { e.classList.add('hide'); ui.delete(e); }
  }
}
function toast(title, text, icon) {
  $('#toast-title').innerHTML = (icon ? `<img src="${icoURL(icon)}" alt="" width="22" height="22">` : '') + title;
  $('#toast-text').textContent = text;
  $('#toast').classList.toggle('hearty', icon === 'heart');            // (one heart's enough)
  show('#toast', true);
  G.toastAt = G.t; G.toastKind = null;
}
// The bar at the bottom only speaks up when it's worth it: a place's how-to the
// first couple of times she's there, the story's next step, now and then an idea
// from the journal. Then it fades and leaves the screen to her. (secs 0: it stays)
function setHint(html, secs = 10) {
  $('#hintbar').innerHTML = html;
  G.hintUntil = secs ? G.t + secs : Infinity;
  show('#hintbar', true);
}
function hideHint() { if (uiOn('#hintbar')) G.hintOffAt = G.t; show('#hintbar', false); G.hintUntil = 0; }
function hideToast() { show('#toast', false); G.toastAt = 0; G.toastKind = null; }
// who: the name over the line. Given where a call knows it (a pat, someone
// talking where they stand); otherwise the pet or lost dog the line opens with
// ("Pika offers you a paw…"), or her own name, from the Witch Maker, for her
// own words. With no name the box shows just the line.
function speakerOf(text, x, who) {
  if (who !== undefined) return who || '';
  const names = Object.values(P.pets).map(p => p.name).concat(typeof DOGS === 'object' ? Object.values(DOGS).map(d => d.name) : []);
  const opens = text.replace(/^[“"*]+/, '');
  const hit = names.find(n => opens.startsWith(n) && !/[A-Za-z]/.test(opens[n.length] || ''));
  if (hit) return hit;
  return x === witch.x && look && look.name ? look.name : '';
}
function bubble(text, x, y, secs, who) {
  const b = $('#bubble'), name = speakerOf(text, x, who);
  $('#bubble-who').textContent = name;
  $('#bubble-text').textContent = text;
  b.classList.toggle('named', !!name);
  G.bubbleAt = [x, y];
  G.bubbleUntil = secs ? G.t + secs : 0;
  show(b, true);
  placeBubble();
}
// What the animals get up to by themselves (a bark at nothing, a fit, a happy
// rub, a goof) is only put into words once she's been standing still a few
// seconds with nothing open. On the move it's just clutter: she can see them do it.
const ASIDE_AFTER = 4;
function aside(text, x, y, secs, who) {
  if (witch.moving || witch.path.length || witch.still < ASIDE_AFTER || modal() || uiOn('#bubble')) return false;
  bubble(text, x, y, secs, who);
  return true;
}
function placeBubble() {
  if (!G.bubbleAt) return;
  const b = $('#bubble');
  if (b.classList.contains('hide')) return;
  const w = b.offsetWidth, h = b.offsetHeight;
  const x = Math.max(8, Math.min(VIEW.w - 11 - w, (G.bubbleAt[0] - cam.x) * PXK() - w / 2));   // room for the drop shadow
  b.style.left = x + 'px';
  b.style.top = Math.max(74 + VIEW.st, (G.bubbleAt[1] - cam.y) * PXK() - h - 5) + 'px';
}
function onLog(x, y) {
  if (!Z.log) return false;
  const [lx, ly, w, h] = Z.log;
  return x > lx - 14 && x < lx + w + 4 && y > ly - 14 && y < ly + h + 14;   // its dark opening too, where the eyes are
}
// The fox kit's in the hollow log, from the first day (Hazel's dormouse says so, leafpost.js):
// the log sparkles, two eyes blink in it, and when she's close the pup in front runs ahead
// to it and sits down.
const foxHere = () => !!save && !G.intro && !!Z && Z.id === 'whisperwood' && !save.rescued.includes('fox') && !MG;
function foxNear() {
  if (!foxHere()) return;
  G.eyes = true;
  if (G.foxLed === G.enteredAt || G.busy || G.fade || pup.mode !== 'follow') return;
  if (Math.hypot(witch.x - Z.logMouth[0], witch.y - Z.logMouth[1]) > 190) return;
  const path = findPath([pup.x, pup.y], Z.logMouth);
  G.foxLed = G.enteredAt;                                          // once each visit
  if (!path || !path.length) return;
  G.bangUntil = G.t + 1;
  pup.mode = 'lead'; pup.path = path;
  pup.arrive = () => {
    pup.mode = 'sit'; pup.pose = 'sniff'; pup.flip = true; pup.dir = 'side';
    if (foxHere()) setTimeoutGame(() => { if (foxHere() && !G.busy) bubble('two eyes… in the log?', Z.log[0] - 4, Z.log[1] - 16); }, .5);
  };
}
// a look in, and its puzzle opens right there: nothing to fetch and nothing to wait for (trail.js)
function peek() {
  if (!foxHere()) return;
  const first = !save.met.includes('fox');
  hideHint();
  witch.dir = 'side'; witch.flip = true;
  show('#bubble', false);
  meet('fox');
  G.done = true; persist();
  const go = () => { G.busy = false; pup.mode = 'follow'; pup.pose = null; if (foxHere()) foxGame(); };
  if (!first) { go(); return; }
  G.busy = true;
  setTimeoutGame(() => { G.logBangUntil = G.t + 1.1; }, .4);
  setTimeoutGame(() => say('A fox kit! All on its own in there, and holding its breath. Shh… it’s all right.', 2.6), .9);
  setTimeoutGame(go, 3.5);
}
const timers = [];
function setTimeoutGame(f, s) { timers.push({at: G.t + s, f}); }

function spotAt(x, y) {
  let best = null, bd = 1e9;
  for (const s of Z.spots) {
    const d = Math.hypot(x - s.at[0], y - s.at[1]);
    if (d < s.r && d < bd) { best = s; bd = d; }
  }
  return best;
}
function lookAt(s) {
  if (s.face === 'up') witch.dir = 'up';
  else if (s.face === 'left' || s.face === 'right') { witch.dir = 'side'; witch.flip = s.face === 'right'; }
  const say = (txt) => bubble(txt, witch.x, witch.y - 60, 3.2);
  if (s.go) { travel(s.go); return; }                   // a door: in we go
  if (s.give && !spotDone(s)) {
    const [item, n] = s.give, at = s.prop ? s.at : [s.at[0], s.at[1] - 4];
    together(() => { markSpot(s); gain(item, n, at[0], at[1], .5); });
    say(s.text);
    setTimeoutGame(() => { toast(`+${n} ${itemName(item, n)}`, bagLine(), ITEMS[item].icon); }, .5);
    hearts.push({x: witch.x, y: witch.y - 58, t: G.t});
    if (s.prop) for (const p of props) if (p.sprite === s.prop) p.bare = true;
    return;
  }
  if (boatTrip(s)) return;
  if (s.id === 'pond' && Z.pond.frog && !G.frogGone) {
    G.frogGone = true;
    const [fx, fy] = Z.pond.frog;
    rings.push({x: fx + 3, y: fy - 2, t: G.t}); rings.push({x: fx + 3, y: fy - 2, t: G.t + .25});
    setTimeoutGame(() => { G.frogGone = false; }, 25);
    say(s.text);
    return;
  }
  if (s.friend && ranchFriends().includes(s.friend)) { openCare(s.friend); return; }      // a pet and a meal (ranch.js)
  if (s.friend && save.rescued.includes(s.friend)) { say(s.home); hearts.push({x: witch.x, y: witch.y - 58, t: G.t}); return; }
  if (s.id === 'sanct_sign') { say(signLine()); return; }
  if (s.id === 'cave' && Z.id === 'ridge') {                                 // the way into the mine (mine.js)
    if (caveMouth()) return;
    say((s.night && night() ? s.night : s.text) + ' Deeper in, a ladder goes down into the dark, roped off: “Back soon. R.”');
    return;
  }
  say(spotDone(s) && s.after ? s.after : s.id === 'pond' && Z.pond.frog ? 'Just ripples now. The frog will be back.' : s.night && night() ? s.night : s.text);
}

function tapWorld(x, y) {
  if (!Z || G.fade) return;
  if (G.intro) { if (G.intro.step >= 0) storyTap(); return; }
  if (sheetOpen()) { closeSheet(); return; }
  if (G.talk) { closeTalk(); return; }
  if (ui.get($('#catch'))?.on) return;
  if (uiOn('#loot')) { closeLoot(false); return; }      // a tap away leaves it be (forage.js)
  if (G.busy) return;
  const off = onArrow(x, y) && (!CAST || ['walk', 'wait', 'away'].includes(CAST.state));      // on the marker: that's where she's going, even with water behind it
  if (off && CAST) { if (CAST.state === 'walk') CAST = null; else reelIn(); }
  if (!off && fishTap(x, y)) return;
  taps.push({x, y, t: G.t});
  releaseFolk();
  if (ballTap(x, y)) return;
  if (mineTap(x, y)) return;          // rocks, the ladder, the rope (mine.js)
  if (arrowTap(x, y)) return;         // the pink arrow means the thing it points at, whatever else is under it (upnext.js)
  // things come first: a pup standing in front of a bush, a bed or a door never steals the tap
  if (townTap(x, y)) return;
  if (farmTap(x, y)) return;
  if (aquariumTap(x, y)) return;
  if (wildTap(x, y)) return;
  if (ranchTap(x, y)) return;
  if (cabinTap(x, y)) return;
  const s = spotAt(x, y);
  if (s) { walkTo(s.stand[0], s.stand[1], () => setTimeoutGame(() => lookAt(s), .2)); return; }
  if (pupTap(x, y)) return;
  // a tap just short of a way out (which may be hidden under the buttons) walks on through it
  for (const e of Z.exits || []) {
    const [x0, y0, x1, y1] = e.box;
    if (x >= x0 - 6 && x <= x1 + 6 && y >= y0 - 40 && y <= y1 + 40) { walkTo((x0 + x1) / 2, (y0 + y1) / 2); return; }
  }
  walkTo(x, y);
}
function sniff() {
  if (G.busy || pup.mode !== 'follow' || G.fade) return;
  save.tut.sniffed = 1;
  if (Z.farm) { pupFarmHint(); return; }
  if (wildSniff()) return;
}

// ------------------------------------------------------------------ clock, loop and input
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const RECORD_START = new Date(2026, 11, 5, 15, 40, 0);   // Sat 3:40 pm, for the video
// There are two clocks.
//
// The valley's own, G.clock (ms, read like a date, kept in the save): an hour there lasts
// six real minutes, so 6 am to 2 am is two hours of play, and it only runs while she's out
// and about. Menus, cards, chats and the story hold it still. The cabin bed moves it on to
// any hour (sleep.js); at 2 am she nods off. It's the light, the weather, who's about,
// what's biting, and the mornings the story waits for.
//
// And the real one, realNow(): what grows (the garden, an egg, a little one) and what comes
// round once a day (the berries, the gifts, a cuddle's worth) go by her own hours and days,
// whether the game's open or shut, and sleeping in the valley doesn't hurry them. farm.js
// has the keys: dayKey (a real day), valleyKey (one of the valley's), and storyKey (either).
//
// The recorder's clock starts at RECORD_START and can be fast-forwarded (EB.warp); there,
// both are the same.
const CLOCK_RATE = 10;
const realNow = () => RECORD ? clockNow() : Date.now() + (save && save.skip || 0) * 1000;     // skip: the playtest panel's
const clockNow = () => RECORD ? RECORD_START.getTime() + G.t * 1000 + G.warp * 1000 : G.clock || Date.now();
function gameClock(dt) {
  if (RECORD || !save || !G.clock || G.intro || G.sleeping || modal()) return;
  G.clock += dt * 1000 * CLOCK_RATE;
  save.clock = G.clock;
}
const night = ms => { if (ms === undefined && G.night !== undefined) return G.night; const h = new Date(ms === undefined ? clockNow() : ms).getHours(); return h < 6 || h >= 18; };
function clockTick() {
  const now = new Date(clockNow());
  const h = now.getHours(), m = String(Math.floor(now.getMinutes() / 10) * 10).padStart(2, '0');     // ten minutes at a time
  const text = `${DAYS[now.getDay()]} ${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`;
  if ($('#time').textContent !== text) $('#time').textContent = text;
  const sky = weatherIcon();
  if (G.skyIcon !== sky) { G.skyIcon = sky; $('#sky').src = icoURL(sky); }
}
// (which part of the place she's in: on the clock's card, and only there)
function areaTick() {
  const [sw, sh] = Z.screen;
  const r = clamp(Math.floor((witch.y - 20) / sh), 0, Z.areas.length - 1), c = clamp(Math.floor(witch.x / sw), 0, Z.areas[0].length - 1);
  const box = (Z.areaBoxes || []).find(([x0, y0, x1, y1]) => witch.x >= x0 && witch.x < x1 && witch.y >= y0 && witch.y < y1);
  const name = box ? box[4] : Z.areas[r][c];
  if (name === G.area) return;
  G.area = name;
  $('#where').textContent = name;
}
// ------------------------------------------------------------------ zones: walking off the edge of one into the next
function enterZone(id, entry) {
  reelIn(true);
  artAgain();
  useZone(id);
  const e = Z.entries[entry] || Z.entries.start;
  [witch.x, witch.y] = e.witch; [pup.x, pup.y] = e.pup;
  witch.path = []; witch.arrive = null; witch.v = 0; witch.dir = e.dir; witch.flip = !!e.flip; witch.trail = []; witch.still = 1;
  pup.path = []; pup.v = 0; pup.dir = 'down'; pup.mode = pup.mode === 'sit' ? 'sit' : 'follow';
  witch.anim = `${e.dir}_idle`; witch.fi = 0; pup.anim = 'down_idle'; pup.fi = 0;
  updateCamera(0, true);
  G.enteredAt = G.t;
  $('#where').textContent = Z.name;
  hideHint(); areaHint(true);
  if (!G.intro && !$('#loading')) zoneTitle(id);       // on the way in, the loading screen shows it once it lifts
  if (save && !G.intro) { save.zone = id; persist(); }     // not the story's stops
  zoneEntered(id);
}
function zoneTitle(id) {
  if (G.titled.includes(id)) return;
  G.titled.push(id);
  if (!howFar() && id === 'cabin') return;                             // (the chapter's title has only just gone)
  $('#title').innerHTML = `<b>${Z.name}</b><span>${howFar() > 1 ? Z.title : ''}</span>`;
  show('#title', true);
  setTimeoutGame(() => show('#title', false), 2.6);
}
function travel(exit) {
  if (G.fade) return;
  G.fade = {a: 0, dir: 1, exit};
  witch.path = []; witch.arrive = null;
  show('#bubble', false); closeSheet();
}
function fadeTick(dt) {
  const f = G.fade;
  if (!f) return;
  f.a += dt / .35 * f.dir;
  if (f.dir > 0 && f.a >= 1) { f.a = 1; f.dir = -1; G.camFocus = null; G.dmCam = false; enterZone(f.exit.to, f.exit.entry); }
  else if (f.dir < 0 && f.a <= 0) G.fade = null;
}
function exitTick() {
  if (G.fade || G.busy) return;
  for (const e of Z.exits || []) {
    const [x0, y0, x1, y1] = e.box;
    if (witch.x >= x0 && witch.x <= x1 && witch.y >= y0 && witch.y <= y1) { travel(e); return; }
  }
}
function update(dt) {
  G.dt = dt; G.t += dt;
  if (G.warpLeft > 0) { const k = Math.min(G.warpLeft, G.warpRate * dt); G.warp += k; G.warpLeft -= k; }
  for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= G.t) { const f = timers[i].f; timers.splice(i, 1); f(); }
  gameClock(dt);
  updateWitch(dt);
  updatePup(dt);
  packTick(dt);
  folkTick(dt);
  camBack(dt);
  updateCamera(dt);
  exitTick();
  fadeTick(dt);
  farmTick(dt);
  weatherTick(dt);
  fishTick(dt);
  aquariumTick(dt);
  ranchTick(dt);
  cabinTick(dt);
  ballTick(dt);
  mineTick(dt);
  quirkTick(dt);
  mgTick(dt);
  introTick(dt);
  areaTick();
  if (G.bubbleUntil && G.t > G.bubbleUntil) { show('#bubble', false); G.bubbleUntil = 0; }
  updateLeaves(dt, G.t);
  updatePetals(dt);
  updateGlimmers(dt);
  if (G.toastAt && (!G.busy || MG) && G.t - G.toastAt > 7 && ui.get($('#toast'))?.on) show('#toast', false);   // a little game keeps her busy, but not the toast
  if (G.hintUntil && G.t > G.hintUntil) hideHint();
  if (G.touchAt && G.t - G.touchAt > .3) { $('#touch').classList.add('hide'); G.touchAt = 0; }
  if (witch.moving) { if (!G.intro) G.walked = true; G.movedAt = G.t; }
  flyTick();
  tipTick();
}
function frame(dt) {
  zoomTick(dt);
  const n = Math.max(1, Math.ceil(dt * 60 - .2));                           // a sixtieth at a time, or as near as the screen goes: one step a frame, not one and a crumb
  for (let i = 0; i < n; i++) update(dt / n);
  G.dt = dt;                                                              // (what's eased as it's drawn goes by the whole frame)
  draw(G.t);
  grade();
  placeBubble();
  uiTick();
  clockTick();
}
// The picture's contrast, over everything (the rest of its pop is in the art: tools/art/ink.py)
function grade() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'color-burn'; ctx.fillStyle = '#f0f0f0'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.globalCompositeOperation = 'source-over';
  cuFadeOut();                                                            // (what was there before, fading: it's had its contrast)
}
// How often it's painted. Sixty times a second while there's something moving to keep smooth:
// she's walking, a finger's down, the view's on the move. The rest of the time, leaves and tails
// and lamps, thirty looks the same and lets the phone rest; behind a card, twenty.
const PACE = {x: 0, y: 0, at: 0, down: false};
for (const e of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(e, () => { PACE.at = performance.now(); if (e !== 'pointermove') PACE.down = e === 'pointerdown'; }, {capture: true, passive: true});
function paceNow(ms) {
  if (RECORD) return 60;
  const x = Math.round(cam.x * S), y = Math.round(cam.y * S);
  if (Math.abs(x - PACE.x) + Math.abs(y - PACE.y) > 1 || VIEW.z !== VIEW.to || witch.moving || G.fade || G.drive || CU.snapT || CU.out !== null || (CU.on && G.t - CU.t0 < .6)) { PACE.x = x; PACE.y = y; PACE.at = ms; }
  return PACE.down || ms - PACE.at < 700 ? 60 : sheetOpen() || uiOn('#map') ? 20 : 30;
}
let last = 0;
function loop(ms) {
  if (Store.asleep) return;                                               // it's being played in another tab (store.js)
  requestAnimationFrame(loop);                                            // (asked for first: one bad frame isn't the end of the game)
  if (ms - last < 1000 / paceNow(ms) - 5) return;
  const dt = Math.min(.1, (ms - last) / 1000 || 0); last = ms;
  frame(dt);
}
// How much of the top and the bottom the phone's own bits take. An iPhone can get this wrong for a
// game on the Home Screen: it says nothing's there, and draws the page under the clock and the
// battery anyway (and so many points short, at the bottom). Whatever's missing is the bar's height.
function edges() {
  const c = getComputedStyle($('#edges')), t = parseFloat(c.paddingTop) || 0, b = parseFloat(c.paddingBottom) || 0;
  if (t || navigator.standalone !== true || Math.abs(screen.width - innerWidth) > 1) return [t, b];      // (on its side, there's no bar)
  const short = screen.height - innerHeight, tall = screen.height > screen.width * 2;
  if (short >= 18 && short <= 90) return [short, b];
  return tall ? [60, b || (short < 18 ? 34 : 0)] : [24, b];                // (as tall as it is on any of them)
}
let TYPING = null;                                                        // the card with the phone's own keyboard up over it, if there is one (keep.js; names have keys of their own, keys.js)
// The stage fills the screen. It's scaled so the phone it was drawn for (390×844 CSS
// px) just fits, then grows to the screen's own shape: a wider or taller screen sees
// more of the world, never stretched and never smaller. (Up to 1.6 times as wide as
// tall and 2.4 times as tall as wide; past that, bars.) A video is always the phone.
function fit() {
  if (TYPING && innerWidth === fit.iw) return;                             // only the keyboard coming up: the picture stays as it is
  fit.iw = innerWidth;
  const iw = innerWidth || 390, ih = innerHeight || 844, s = Math.min(iw / 390, ih / 844);
  document.body.style.height = ih + 'px';                                  // (held at this while a keyboard's up, or the picture would slide up with the middle of what's left)
  let w = 390, h = 844;
  if (!RECORD) {
    w = Math.max(390, Math.min(iw / s, ih / s * 1.6));
    h = Math.max(844, Math.min(ih / s, w * 2.4));
    w = Math.ceil(w / 2 - 1e-6) * 2; h = Math.ceil(h / 2 - 1e-6) * 2;       // whole art pixels
  }
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  // On the Home Screen the picture goes right to the edges, under the clock and the camera
  // and the bar she swipes up: the world does, but the buttons and cards keep clear of them.
  const [et, eb] = edges(), off = (ih - h * s) / 2;
  VIEW.st = Math.round(Math.max(0, et - off) / s); VIEW.sb = Math.round(Math.max(0, eb - 12 - off) / s);
  stage.style.setProperty('--st', VIEW.st + 'px'); stage.style.setProperty('--sb', VIEW.sb + 'px');
  stage.style.transform = `scale(${s})`;
  VIEWK = (w / 2) * (h / 2) / (195 * 422);
  // It's pixel art, so it's painted small, two pixels to each of the art's (the second is for
  // moving by halves), and the phone's screen blows it up for nothing. (A phone's own pixels
  // are six to one of the art's: nine times the painting, for the same picture.) A scene of
  // its own is painted at two to one as well, at whatever size fits the screen: closeup.js.
  VIEW.dev = clamp(Math.round(2 * s * (window.devicePixelRatio || 1)), 2, 8);
  const want = RECORD ? 4 : VIEW.fine ? 2 / VIEW.fine : 2, cw = Math.round(w / 2 * want), ch = Math.round(h / 2 * want);
  VIEW.w = w; VIEW.h = h; VIEW.s = want;
  applyView();
  if (cv.width !== cw || cv.height !== ch) {
    cv.width = cw; cv.height = ch;
    ctx.imageSmoothingEnabled = false;
  }
}
function toWorld(e) {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * VW + cam.x, (e.clientY - r.top) / r.height * VH + cam.y];
}
stage.addEventListener('pointerdown', e => {
  if (e.target.closest('#loading')) return;
  if (G.deco) { dcDown(e); return; }                                         // decorating (decor.js)
  if (e.target.closest('#toast')) { hideToast(); return; }                     // a tap on a note puts it away
  if (G.toastKind === 'forecast' && !e.target.closest('#clock')) hideToast();     // and the forecast goes with any tap
  if (e.target.closest('button') || e.target.closest('#clock') || e.target.closest('#purse')) return;
  if (e.target.closest('#pawmenu') || e.target.closest('#iteminfo') || e.target.closest('#sheet') || e.target.closest('#gift') || e.target.closest('#talk') || e.target.closest('#catch') || e.target.closest('#loot')) return;
  const [x, y] = toWorld(e);
  if (mgPointer(e, x, y)) return;      // a rescue puzzle that takes drags has the finger (games.js)
  if (stickDown(e, x, y)) return;      // out roaming, a press waits: held, it's the joystick; let go quickly, a tap (stick.js)
  tapWorld(x, y);
});
$('#sniff').addEventListener('click', sniff);
$('#journal').addEventListener('click', () => { save.tut.journal = 1; sheetOpen() === 'journal' ? closeSheet() : openJournal(); });
$('#bag').addEventListener('click', () => sheetOpen() === 'bag' ? closeSheet() : openBag());

// the recorder's handle: step time by hand and tap like a finger would
window.EB = {
  step: ms => frame(ms / 1000),
  // x, y in world pixels; like a finger, it can only touch what's on screen
  tap(x, y) {
    const sx = (x - cam.x) * PXK(), sy = (y - cam.y) * PXK();
    if (sx < 0 || sx > VIEW.w || sy < 90 || sy > VIEW.h - 84) EB.offscreen.push([x, y, Math.round(sx), Math.round(sy)]);
    const t = $('#touch'); t.style.left = sx + 'px'; t.style.top = sy + 'px'; t.classList.remove('hide'); G.touchAt = G.t || .001;
    tapWorld(x, y);
  },
  offscreen: [],
  press(sel) {
    const el = $(sel), r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const t = $('#touch'); t.style.left = (r.left + r.width / 2 - s.left) + 'px'; t.style.top = (r.top + r.height / 2 - s.top) + 'px';
    t.classList.remove('hide'); G.touchAt = G.t || .001;
    el.click();
  },
  // fast-forward the recorder's clock by `secs` over `over` seconds of play
  warp(secs, over) { G.warpLeft += secs; G.warpRate = secs / Math.max(.01, over); },
  state: () => ({t: G.t, zone: G.zone, witch: [witch.x, witch.y], pup: [pup.x, pup.y], cam: [cam.x, cam.y], area: G.area,
                 busy: G.busy, done: G.done, moving: witch.moving, idle: !witch.moving && !witch.path.length && !witch.arrive && !G.fade && !G.acting,
                 bag: {...save.bag}, beds: save.beds.map((b, i) => b && {i, crop: b.crop, stage: bedStage(b), wet: b.wet, ripe: !!b.ripe}),
                 sheet: sheetOpen(), clock: new Date(clockNow()).toString(), talk: G.talk ? G.talk.key : null,
                 folk: Object.fromEntries(folk.map(n => [n.key, {x: Math.round(n.x), y: Math.round(n.y), inside: n.inside, goal: n.goal, moving: n.moving}])),
                 friends: JSON.parse(JSON.stringify(save.folk || {})), weather: weatherNow(), coins: save.coins || 0,
                 cast: CAST ? {state: CAST.state, fish: CAST.fish || null, x: CAST.x, y: CAST.y} : null,
                 fish: JSON.parse(JSON.stringify(save.fish || {})),
                 ranch: {habitats: {...save.habitats}, nc: JSON.parse(JSON.stringify(save.nc)), trust: JSON.parse(JSON.stringify(save.trust)),
                         hearts: totalHearts(), glimpsed: {...save.glimpsed}, visitor: G.visitor && G.visitor.who ? {who: G.visitor.who, x: G.visitor.x, y: G.visitor.y, gone: !!G.visitor.gone} : null},
                 intro: G.intro ? G.intro.step : null, tip: tipNow ? tipNow.key : null, tips: Object.keys(save.tut).filter(k => k.startsWith('tip_')).map(k => k.slice(4))}),
  ready: false,
};

// ------------------------------------------------------------------ the loading screen
// A night sky over the ranch gate, a bar that fills as things arrive and a
// cosy line or two. A returning game fades straight in; a new one waits for a
// tap, then tells its little story.
const LOADING_LINES = ['Waking the bees…', 'Watering the radishes…', 'Fluffing Yuuki and Pika…', 'Yuuki is looking for her ball…', 'Queso is stretching…', 'Counting fireflies…',
                       'Airing out the barn…', 'Polishing the cauldron…', 'Fluffing the hay…', 'Shooing the crows…'];
const loading = {done: 0, total: 0, at: performance.now(), line: Math.floor(Math.random() * LOADING_LINES.length)};
fit(); addEventListener('resize', fit);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => dispatchEvent(new Event('resize')), 350); });       // (back from another app, an iPhone may have changed its mind about all that, and not say)
(function sky() {
  const r = (a, b) => a + Math.random() * (b - a);
  $('#loading .stars').innerHTML = Array.from({length: 26}, () =>
    `<i style="left:${r(1, 99).toFixed(1)}%;top:${r(1, 39).toFixed(1)}%;animation-delay:${r(-3, 0).toFixed(2)}s"></i>`).join('');
  $('#loading .flies').innerHTML = Array.from({length: 11}, () =>
    `<i style="left:${r(5, 95).toFixed(1)}%;top:${r(45, 95).toFixed(1)}%;animation-delay:${r(-7, 0).toFixed(2)}s,${r(-2.6, 0).toFixed(2)}s"></i>`).join('');
  $('#ld-line').textContent = LOADING_LINES[loading.line];
  loading.timer = setInterval(() => { loading.line = (loading.line + 1) % LOADING_LINES.length; $('#ld-line').textContent = LOADING_LINES[loading.line]; }, 1400);
})();
function track(p) {
  loading.total++;
  return p.then(v => { loading.done++; if (!loading.hold) $('#ld-fill').style.width = `${Math.max(4, 100 * loading.done / loading.total)}%`; return v; });
}
function loaded(intro) {
  clearInterval(loading.timer);
  const l = $('#loading');
  if (RECORD) { l.remove(); zoneTitle(Z.id); return; }
  const gone = () => { l.classList.add('out'); setTimeout(() => l.remove(), 700); if (!intro) setTimeoutGame(() => zoneTitle(Z.id), .3); };
  if (!intro) { setTimeout(gone, Math.max(300, 1100 - (performance.now() - loading.at))); return; }
  setTimeout(() => l.classList.add('ready'), 350);
  keepOffer();                                                             // (keep.js)
  l.addEventListener('click', () => {
    if (!l.classList.contains('ready') || l.classList.contains('out')) return;
    gone();
    beginStory();
  });
}

// (the story of how she came here, on a new game, is in intro.js)

// ------------------------------------------------------------------ tips: a word in context, once, then gone
// TIPS (farm.js) says when each one's moment comes and what it points at: a
// thing in the world, or a button. It shows once per save, one at a time,
// never over a card or a sheet, and fades by itself after a few seconds, or
// as soon as she's done what it says. It never catches a tap.
let tipNow = null, tipGap = 0;
const uiOn = sel => !!ui.get($(sel))?.on;
const modal = () => !!(KP.page || G.deco || G.intro || G.scene || G.fade || G.sleeping || G.busy || G.acting || G.talk || sheetOpen() || uiOn('#gift') || uiOn('#bug') || uiOn('#catch') || uiOn('#loot') || uiOn('#pawmenu') || uiOn('#map') || $('#loading'));
function tipPoint(t) {
  const a = typeof t.at === 'function' ? t.at() : t.at;
  if (!a) return null;
  if (typeof a === 'string') {                 // a button: below it at the top of the screen, above it at the bottom
    if (!$(a).offsetParent) return null;                            // not one of hers yet (calm.js)
    const r = $(a).getBoundingClientRect(), s = stage.getBoundingClientRect(), k = s.width / VIEW.w;
    const x = (r.left + r.width / 2 - s.left) / k, top = (r.top - s.top) / k, bottom = (r.bottom - s.top) / k;
    return top < VIEW.h / 2 ? {x, y: bottom + 6, up: true} : {x, y: top - 6, up: false};
  }
  const x = (a[0] - cam.x) * PXK(), y = (a[1] - cam.y) * PXK();
  return x < 20 || x > VIEW.w - 20 || y < 120 + VIEW.st || y > VIEW.h - VIEW.sb - 104 ? null : {x, y, up: !!a[2]};     // a third value: the tip hangs below it
}
function placeTip(p) {
  const el = $('#tip'), w = el.offsetWidth, h = el.offsetHeight, x = clamp(p.x - w / 2, 10, VIEW.w - 10 - w);
  el.style.left = x + 'px';
  el.style.top = (p.up ? p.y + 9 : p.y - h - 9) + 'px';
  el.classList.toggle('up', p.up);
  $('#tip-arrow').style.left = clamp(p.x - x, 16, w - 16) + 'px';
}
function tipTick() {
  if (RECORD || !save) return;
  if (tipNow) {
    const t = tipNow, p = !modal() && Z.id === t.zone && tipPoint(t);
    if (!p || G.t - t.t > t.secs || (t.done && t.done())) { show('#tip', false); tipNow = null; tipGap = G.t + 1.8; }
    else placeTip(p);
    return;
  }
  if (G.t < tipGap || G.t < (G.tipsFrom || 0) || modal()) return;
  for (const t of TIPS) {
    const key = 'tip_' + t.key;
    if (save.tut[key]) continue;
    if (t.done && t.done()) { save.tut[key] = 1; persist(); continue; }   // she found it out by herself
    if (!t.when()) continue;
    const p = tipPoint(t);
    if (!p || (p.y < 260 && uiOn('#toast'))) continue;
    save.tut[key] = 1; persist();
    tipNow = Object.assign({}, t, {t: G.t, secs: t.secs || 6.5, zone: Z.id});
    $('#tip-text').textContent = t.text;
    show('#tip', true);
    placeTip(p);
    return;
  }
}

// Every picture the game draws from is a plain image. (Safari keeps those ready for the
// screen; a canvas, it has to look at afresh each time it's drawn from, hundreds of times
// a frame, and that's most of what made it slow on an iPhone.) The sheets have their inks
// already: tools/art/ink.py.
const loadImage = (src, keep) => new Promise((ok, no) => {
  const i = new Image();
  if (keep) keep.push(i);
  i.onload = () => ok(i);                      // (and no i.decode() here: what's cut out of a picture after that can come out empty on an iPhone)
  i.onerror = () => no(new Error('no picture: ' + src)); i.src = src;
});
const getJson = src => fetch(src).then(r => { if (!r.ok) throw new Error(`${r.status}: ${src}`); return r.json(); });
const getArt = (src, keep) => src.endsWith('.json') ? getJson(src) : loadImage(src, keep);
// the phone may lose its signal for a moment: a file that doesn't come is asked for again, a little later each time
const getAgain = (src, left = 3, gap = 1) => getArt(src).catch(e => {
  if (!left) throw e;
  return new Promise(ok => setTimeout(ok, gap * 1000)).then(() => getAgain(src, left - 1, gap * 2.5));
});
// The sheets that come in after the start, by name. One that fails is tried again by
// itself, up to six times; then it waits till she's back online, back in the game, or
// somewhere new, or till something needs it (artWait, closeup.js). One that's only very
// slow is left to finish; "Try again" drops it and asks afresh.
const ART = {}, ART_GAPS = [1, 3, 8, 20, 40], ART_SLOW = 20;
function artSheet(name, srcs, done) { ART[name] = {srcs, done, state: 'new', tries: 0, timer: 0}; artTry(name); }
function artTry(name) {
  const A = ART[name];
  if (A.state === 'ready' || A.state === 'loading') return;
  clearTimeout(A.timer);
  const old = (A.imgs || []).filter(i => !i.complete);
  old.forEach(i => { i.onload = i.onerror = null; i.src = ''; });
  const go = A.go = {}, imgs = A.imgs = [];
  A.state = 'loading'; A.slow = false;
  const failed = e => {
    if (A.go !== go || A.state !== 'loading') return;
    console.warn('not yet:', name, e ? e.message : 'slow');
    A.state = 'failed';
    if (!e) A.slow = true;
    else if (A.tries < ART_GAPS.length) A.timer = setTimeout(() => artTry(name), ART_GAPS[A.tries++] * 1000);
  };
  setTimeout(failed, ART_SLOW * 1000);
  // (a moment for the old ones to be dropped, or the new ones would only join them in the queue)
  new Promise(ok => old.length ? setTimeout(ok, 150) : ok()).then(() => Promise.all(A.srcs.map(s => getArt(s, imgs)))).then(got => {
    if (A.state === 'ready') return;
    clearTimeout(A.timer); A.state = 'ready';
    try { A.done(...got); } catch (e) { console.error(e); }
  }, failed);
}
function artAgain(names = Object.keys(ART), afresh) { for (const n of names) if (ART[n].state === 'failed' && (afresh || !ART[n].slow)) { ART[n].tries = 0; artTry(n); } }
addEventListener('online', () => artAgain());
document.addEventListener('visibilitychange', () => { if (!document.hidden) artAgain(); });
const icoReady = getAgain('icons/pics.json').then(j => { ICO = j; });
Promise.all([
  getAgain('../creator/witch.json'),
  getAgain('../creator/pets.json'),
  getAgain('icons/sizes.json').then(j => { ICON_SIZES = j; }),
  icoReady,
  getAgain('people/people.json').then(j => { PE = j; }),
  getAgain('people/people.png').then(i => { peopleImg = i; }),
  ...ZONE_IDS.map(id => Promise.all([getAgain(`zones/${id}/zone.json`), getAgain(`zones/${id}/ground.png`), getAgain(`zones/${id}/atlas.png`)])
    .then(([z, g, a]) => prepZone(id, z, g, a))),
  document.fonts.load("17px 'Pixelify Sans'", 'Aa5').then(() => document.fonts.load("700 15px Nunito")),
  // every script on the page has run (the art can come back before the last of them, on a quick load)
  // and her game, if she has one (store.js: it's sure before it says she hasn't)
  new Promise(ok => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', ok, {once: true}) : ok()).then(() => appFresh()).then(() => Store.open()),
].map(track)).then(([witchData, petData]) => {
  D = witchData; P = petData;
  const [cw, ch] = D.cell;
  for (const [k, an] of Object.entries(D.anims)) decoded[k] = an.frames.map(f => f.map(([n, s]) => [n, decode(s, cw * ch)]));
  look = loadLook(); buildPalette();
  loadSave();
  // a new game opens with the story (intro.js), until she's seen it or skipped it
  if (G.fresh) save.introPending = 1;
  const intro = !RECORD && (PARAMS.get('intro') === '1' || (save.introPending && PARAMS.get('intro') !== '0'));
  if (!intro) delete save.introPending;
  let start = ZONE_IDS.includes(PARAMS.get('zone')) ? PARAMS.get('zone') : save.zone || 'home';
  if (start === 'flat') start = 'cabin';
  let entry = 'start';
  if (save.zone === 'mine' && !PARAMS.get('zone')) { start = 'ridge'; entry = 'cave'; }   // a floor isn't kept: back at the cave mouth
  if (intro) { G.intro = {step: -1, at: 0}; G.sky = SKIES.night; G.night = true; G.veil = {a: 1, to: 1}; start = 'flat'; }
  else if (G.fresh) G.tipsFrom = 3.4;
  enterZone(start, entry);
  frame(0);
  loaded(intro);
  window.EB.ready = true;
  Store.opened(); appStart();
  if (!RECORD) requestAnimationFrame(loop);
}).catch(async err => {
  console.error(err);
  if (await Store.undoTrial().catch(() => false)) { location.reload(); return; }      // a copy she brought in that won't open: her own game back again
  clearInterval(loading.timer);
  $('#ld-bar').style.display = 'none';
  $('#ld-line').textContent = 'Everbloom couldn’t load. Is there any signal?';
  $('#ld-go').textContent = 'Try again';
  $('#loading').classList.add('stuck');
  $('#ld-go').addEventListener('click', () => location.reload());
});
