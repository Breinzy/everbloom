'use strict';
// Everbloom: Whisperwood, the first zone: nine phone screens of wood (3 x 3)
// that the camera scrolls over as she walks, the way Stardew's maps do.
// Tap anywhere to walk: the witch moves freely, pixel by pixel. Under the
// hood an invisible 3 px walk grid (from zone.json) marks what's solid, and
// A* finds a way around it. Everything that stands up (trees, bushes, the
// log, the witch, the pup) is drawn in order of where its feet are, so she
// walks behind things and in front of them.
//
// ?record     the recorder drives time with EB.step() instead of the clock

const $ = s => document.querySelector(s);
const RECORD = new URLSearchParams(location.search).has('record');
const cv = $('#view'), ctx = cv.getContext('2d');
const stage = $('#stage');
let Z, D, P, ground, atlas, W, H;
const VW = 195, VH = 422;                 // what one phone screen shows, in art pixels
const cam = {x: 0, y: 0}, camV = {x: 0, y: 0}, lead = {x: 0, y: 0};
// The canvas is drawn at the screen's full resolution: S device pixels per art
// pixel (2 CSS px per art pixel, times the screen's density). Art keeps its
// crisp square pixels, but anything that moves (the camera, the witch, the
// pup, butterflies, the breeze in the trees) moves a device pixel at a time
// instead of a whole art pixel at a time, which is what makes it smooth.
let S = 4;
const q = v => Math.round(v * S) / S;     // snap to a device pixel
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
  for (const [k, c] of Object.entries(D.fixed)) pal[k.charCodeAt(0)] = c;
  for (const [g, keys] of Object.entries(D.groups)) {
    const cs = colours(g, look[g]);
    [...keys].forEach((k, i) => pal[k.charCodeAt(0)] = cs[i]);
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
function petFrame(key, anim, i) {
  const id = key + anim + i;
  if (cache.has(id)) return cache.get(id);
  const [w, h] = P.cell, pet = P.pets[key], c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  let at = 0, n = '';
  for (const ch of pet.anims[anim].frames[i]) {
    if (ch >= '0' && ch <= '9') { n += ch; continue; }
    const cnt = n ? +n : 1, col = pet.palette[ch];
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
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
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

// ------------------------------------------------------------------ actors
const SPEED = 48, ACCEL = 260, BRAKE = 240;   // px/s and px/s²: she eases into a walk and out of it
const witch = {x: 0, y: 0, path: [], dir: 'up', flip: false, moving: false, fi: 0, ft: 0, arrive: null, trail: [], still: 1};
const pup = {key: 'grey', x: 0, y: 0, path: [], dir: 'down', flip: false, moving: false, fi: 0, ft: 0, happy: 0, mode: 'follow', pose: null, arrive: null, still: 0};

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
function walkTo(x, y, arrive) {
  const spot = nearestFree(x, y);
  if (!spot) return false;
  const path = findPath([witch.x, witch.y], spot);
  if (!path) return false;
  witch.path = path; witch.arrive = arrive || null;
  return true;
}
function animate(a, anim, frames, msOf, dt) {
  if (a.anim !== anim) { a.anim = anim; a.fi = 0; a.ft = 0; }
  a.ft += dt * 1000;
  while (a.ft > msOf(a.fi)) { a.ft -= msOf(a.fi); a.fi = (a.fi + 1) % frames; }
}
function updateWitch(dt) {
  const was = witch.moving;
  if (!was && witch.path.length) startTrail();
  witch.v = witch.path.length ? Math.min(SPEED, (witch.v || 0) + ACCEL * dt, Math.sqrt(2 * BRAKE * pathLeft(witch)) + 3) : 0;
  witch.moving = step(witch, dt, witch.v);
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
function pupGoal() {
  if (witch.still < .25) return trailPoint(LAG);
  // she's stopped: sit beside her, on whichever side has room
  // the side she isn't facing first, so the pup never stands in her way
  const right = witch.dir === 'side' && !witch.flip ? 1 : witch.dir === 'side' ? -1 : (pup.x >= witch.x ? 1 : -1);
  for (const [ox, oy] of [[21 * right, 3], [-21 * right, 3], [16 * right, 11], [-16 * right, 11], [0, 14]]) {
    const x = witch.x + ox, y = witch.y + oy;
    if (free(x, y) && free(x - 5, y) && free(x + 5, y)) return [x, y];
  }
  return trailPoint(LAG);
}
function updatePup(dt) {
  if (pup.happy > 0) pup.happy -= dt;
  let moving = false;
  if (pup.mode === 'follow' && pup.happy <= 0) {
    const [tx, ty] = pupGoal(), dx = tx - pup.x, dy = ty - pup.y, d = Math.hypot(dx, dy);
    // trot faster the further behind, speeding up and slowing down gently
    let want = d > (pup.moving ? 1 : 5) ? Math.min(witch.moving ? 90 : 40, 6 + d * 3.2) : 0;
    // if she's walking toward or past it, it waits a beat for her to go by rather than doubling back
    if (witch.moving && witch.heading && Math.hypot(pup.x - witch.x, pup.y - witch.y) < 26 &&
        (pup.x - tx) * witch.heading[0] + (pup.y - ty) * witch.heading[1] > 2) want = 0;
    pup.v = want > (pup.v || 0) ? Math.min(want, (pup.v || 0) + 240 * dt) : Math.max(want, (pup.v || 0) - 300 * dt);
    if (pup.v > .5 && d > .3) {
      const sp = Math.min(pup.v * dt, d);
      const nx = pup.x + dx / d * sp, ny = pup.y + dy / d * sp;
      if (free(nx, ny)) { pup.x = nx; pup.y = ny; }
      else if (free(nx, pup.y)) pup.x = nx;
      else if (free(pup.x, ny)) pup.y = ny;
      else { pup.x = nx; pup.y = ny; }     // never get stuck: she always leads somewhere walkable
      faceToward(pup, dx, dy);
      moving = true;
    }
  } else if (pup.path.length) {
    pup.v = Math.min(pup.mode === 'scent' ? 34 : 70, (pup.v || 0) + 260 * dt, Math.sqrt(2 * 240 * pathLeft(pup)) + 6);
    moving = step(pup, dt, pup.v);
    if (!pup.path.length && pup.arrive) { const f = pup.arrive; pup.arrive = null; f(); }
  }
  if (!moving && pup.mode === 'follow') pup.v = 0;
  pup.moving = moving;
  pup.still = moving ? 0 : pup.still + dt;
  let anim = moving ? `${pup.dir}_walk` : pup.happy > 0 ? 'down_happy' : pup.pose ? 'side_walk' : 'down_idle';
  const A = P.pets[pup.key].anims[anim];
  if (!moving && pup.pose) { pup.anim = anim; pup.fi = 0; return; }
  const pace = moving ? 52 / Math.max(26, pup.v) : 1;
  animate(pup, anim, A.frames.length, i => (Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms) * pace, dt);
}

// ------------------------------------------------------------------ the world's little motions
let rnd = 7;
const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
const WATER = ['#def4f8', '#96d4e6', '#6eb8d8'];
let ripples = [], butterflies = [], leaves = [], taps = [], hearts = [], rings = [], props = [], trees = [];
let petals = [], glimmers = [], blossoms = [];
// places where the air glimmers more: Fern Hollow (cool, blue) and the meadow (warm, gold)
const GLIMMER = [[8, 860, 200, 1230, ['#dff2ff', '#a9d6ff'], 16], [390, 140, 585, 420, ['#fff8d0', '#ffe08a'], 12]];
let SL = 0;                               // the stream's length: it runs from the west edge into the pond

function setupWorld() {
  const {top, bot} = Z.stream;
  SL = top.length;
  for (let i = 0; i < 80; i++) ripples.push({x: rand() * SL, y: 0, n: 3 + Math.floor(rand() * 4), v: 5 + rand() * 6});
  for (const r of ripples) { const c = Math.floor(r.x) % SL; r.y = top[c] + 3 + Math.floor(rand() * Math.max(1, bot[c] - top[c] - 4)); }
  const B = (cx, cy, rx, ry, sp, ph, a, b) => ({cx, cy, rx, ry, sp, ph, a, b});
  butterflies = [
    B(255, 752, 34, 16, .45, 0, '#fff3b0', '#f2c94c'), B(345, 542, 30, 18, .38, 2.1, '#ffd6e8', '#e57aa6'),
    B(315, 722, 26, 12, .52, 4.2, '#e6f0ff', '#8fb3e8'), B(450, 300, 40, 22, .4, 1, '#ffd6e8', '#e57aa6'),
    B(520, 220, 34, 18, .5, 3, '#fff3b0', '#f2c94c'), B(500, 360, 30, 14, .44, 5, '#ffffff', '#c8d8f0'),
    B(120, 330, 30, 16, .36, 1.5, '#e6f0ff', '#8fb3e8'), B(470, 590, 36, 12, .48, 2.6, '#fff3b0', '#f2c94c'),
    B(300, 1080, 34, 18, .42, .7, '#ffd6e8', '#e57aa6'), B(470, 1010, 28, 14, .5, 4, '#ffffff', '#c8d8f0'),
    B(90, 1060, 30, 16, .4, 2.2, '#e6f0ff', '#8fb3e8'), B(110, 740, 28, 14, .46, 3.3, '#fff3b0', '#f2c94c'),
  ];
  props = Z.props.map(p => ({...p, alpha: 1}));
  trees = props.filter(p => p.fade && !p.petals);
  blossoms = props.filter(p => p.petals);
  for (const s of Z.spots) s.done = false;
}
const inView = (x, y, m = 0) => x > cam.x - m && x < cam.x + VW + m && y > cam.y - m && y < cam.y + VH + m;
function sprite(name, x, y, alpha = 1) {
  const [sx, sy, w, h] = Z.sprites[name];
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(atlas, sx, sy, w, h, q(x), q(y), w, h);
  ctx.globalAlpha = 1;
}
// Something in the breeze: its top rows bend, the top most, base still. A slow
// gust rolls across the wood so neighbours don't all sway in step.
function windy(p, name, t, alpha) {
  const [sx, sy, w, h] = Z.sprites[name], [bend, amp, period] = p.wind;
  const gust = .6 + .4 * Math.sin(t * .55 - p.x * .018 + p.y * .006);
  const a = amp * gust * Math.sin(t * 6.2832 / period + p.x * .071 + p.y * .043);
  const band = bend > 24 ? 3 : bend > 10 ? 2 : 1;
  if (alpha < 1) ctx.globalAlpha = alpha;
  for (let r = 0; r < bend; r += band) {
    const n = Math.min(band, bend - r), k = 1 - (r + n / 2) / bend;
    ctx.drawImage(atlas, sx, sy + r, w, n, p.x + q(a * k * k), p.y + r, w, n);
  }
  if (h > bend) ctx.drawImage(atlas, sx, sy + bend, w, h - bend, p.x, p.y + bend, w, h - bend);
  ctx.globalAlpha = 1;
}
const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(q(x), q(y), 1, 1); };
// things that sit still in the world (rings on the water, tap marks) stay on the art's own pixel grid
const pix = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };

function drawWater(t) {
  const {top, bot} = Z.stream;
  if (inView(cam.x + VW / 2, top[0], VH)) {
    for (const r of ripples) {
      const x0 = (r.x + t * r.v) % SL;
      for (let i = 0; i < r.n; i++) {
        const x = (x0 + i) % SL, c = Math.floor(x);
        if (top[c] + 3 < r.y && r.y < bot[c] - 1) dot(x, r.y, i === 0 || i === r.n - 1 ? WATER[1] : WATER[0]);
      }
    }
    const tick = Math.floor(t / .35);
    for (let k = 0; k < 14; k++) {                  // glints that wink on and off
      let h = (tick * 73 + k * 151) % 9973; h = (h * 7919) % 9973;
      const x = h % SL, y = top[x] + 3 + (h >> 4) % Math.max(1, bot[x] - top[x] - 4);
      if (y < bot[x] - 1) { dot(x, y, '#ffffff'); if ((t / .35) % 1 < .5) { dot(x - 1, y, WATER[0]); dot(x + 1, y, WATER[0]); } }
    }
  }
  const pond = Z.pond;
  if (!inView(pond.centre[0], pond.centre[1], 80)) return;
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
    if (!inView(b.x + w / 2, b.y + h / 2, 30) || rand() > dt * 1.6) continue;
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
  let want = 5, cols = ['#fffbe8', '#ffe9a8'];
  for (const [x0, y0, x1, y1, c, n] of GLIMMER) if (cx > x0 && cx < x1 && cy > y0 && cy < y1) { want = n; cols = c; }
  if (glimmers.length < want && rand() < dt * 6)
    glimmers.push({x: cam.x + 8 + rand() * (VW - 16), y: cam.y + 70 + rand() * (VH - 150), t: 0, life: 3 + rand() * 3,
                   vx: (rand() - .5) * 5, vy: -(2 + rand() * 3), ph: rand() * 6.28, c: cols[Math.floor(rand() * 2)]});
  for (const g of glimmers) { g.t += dt; g.x += (g.vx + Math.sin(g.t * 1.3 + g.ph) * 3) * dt; g.y += g.vy * dt; }
  glimmers = glimmers.filter(g => g.t < g.life && inView(g.x, g.y, 20));
}
function drawGlimmers() {
  for (const g of glimmers) {
    const a = Math.sin(Math.PI * g.t / g.life), tw = .5 + .5 * Math.sin(g.t * 5 + g.ph);
    ctx.globalAlpha = a * (.55 + .45 * tw);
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
    if (a > 1.2) continue;
    HEART.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') dot(x + i, y + j, ch === 'L' ? '#ffd6e4' : '#f0709c'); }));
  }
  hearts = hearts.filter(h => t - h.t < 1.3);
}
const BANG = ['.kkkkk.', 'kwwkwwk', 'kwwkwwk', 'kwwkwwk', 'kwwwwwk', 'kwwkwwk', '.kkkkk.', '...k...'];
function drawBang(x, y) {
  BANG.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') dot(x - 3 + i, y + j, ch === 'k' ? '#3b1d3a' : '#fff6e8'); }));
}
function drawScent(t) {
  if (!G.scentAt) return;
  const pts = Z.scent.concat([Z.logMouth]), age = t - G.scentAt;
  pts.forEach((p, i) => {
    const local = (age - i * .16) % 2.2;
    if (age - i * .16 < 0 || local > 1.4) return;
    const k = local / 1.4, o = i % 2 ? 1 : -1;
    ctx.globalAlpha = k < .2 ? k / .2 : 1 - (k - .2) / .8;
    dot(p[0], p[1] - k * 4, '#ffffff'); dot(p[0] + 1, p[1] - k * 4 - o, '#e2ceff'); dot(p[0] - 1, p[1] - k * 4 + o, '#e2ceff');
    ctx.globalAlpha = 1;
  });
}

// ------------------------------------------------------------------ drawing
function drawWitch() {
  const fx = q(witch.x), fy = q(witch.y), [ax, ay] = D.feet;
  ctx.fillStyle = 'rgba(30,60,20,.28)'; ctx.fillRect(fx - 6, fy, 12, 1); ctx.fillRect(fx - 4, fy + 1, 8, 1);
  const img = witchFrame(witch.anim, witch.fi % D.anims[witch.anim].frames.length);
  ctx.save();
  if (witch.dir === 'side' && witch.flip) { ctx.translate(fx * 2, 0); ctx.scale(-1, 1); }
  ctx.drawImage(img, fx - ax, fy - ay);
  ctx.restore();
}
function drawPup() {
  const fx = q(pup.x), fy = q(pup.y), [ax, ay] = P.feet;
  ctx.fillStyle = 'rgba(30,60,20,.28)'; ctx.fillRect(fx - 5, fy + 1, 11, 1); ctx.fillRect(fx - 3, fy + 2, 7, 1);
  const A = P.pets[pup.key].anims[pup.anim];
  const img = petFrame(pup.key, pup.anim, pup.fi % A.frames.length);
  ctx.save();
  if (pup.anim.startsWith('side') && pup.flip) { ctx.translate(fx * 2 + 1, 0); ctx.scale(-1, 1); }
  ctx.drawImage(img, fx - ax, fy - ay);
  ctx.restore();
}
function behind(p, a, headroom) {
  const [, , w] = Z.sprites[p.sprite];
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
    const [px, py] = witch.path[0], d = Math.hypot(px - witch.x, py - witch.y) || 1, f = witch.v / SPEED;
    hx = (px - witch.x) / d * f; hy = (py - witch.y) / d * f;
  }
  const k = 1 - Math.exp(-dt * 1.8);
  lead.x += (hx * 20 - lead.x) * k; lead.y += (hy * 34 - lead.y) * k;
  const tx = clamp(witch.x + lead.x - VW / 2, 0, W - VW), ty = clamp(witch.y - 24 + lead.y - VH / 2, 0, H - VH);
  if (snap) { cam.x = tx; cam.y = ty; camV.x = camV.y = 0; return; }
  [cam.x, camV.x] = damp(cam.x, tx, camV.x, .42, dt);
  [cam.y, camV.y] = damp(cam.y, ty, camV.y, .42, dt);
}
function draw(t) {
  const ox = Math.round(cam.x * S), oy = Math.round(cam.y * S), cx = ox / S, cy = oy / S;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const gx = Math.max(0, Math.floor(cx)), gy = Math.max(0, Math.floor(cy));
  const gw = Math.min(VW + 2, W - gx), gh = Math.min(VH + 2, H - gy);
  ctx.drawImage(ground, gx, gy, gw, gh, gx * S - ox, gy * S - oy, gw * S, gh * S);
  ctx.setTransform(S, 0, 0, S, -ox, -oy);
  drawWater(t);
  drawRings(t);
  drawTaps(t);
  const items = [];
  for (const p of props) {
    const [, , w, h] = Z.sprites[p.sprite];
    if (p.x > cx + VW + 2 || p.x + w < cx - 2 || p.y > cy + VH + 2 || p.y + h < cy - 2) continue;
    if (p.fade) {
      const want = behind(p, witch, 46) || behind(p, pup, 20) ? .45 : 1;
      p.alpha += (want - p.alpha) * Math.min(1, G.dt * 8);
    }
    items.push([p.base, () => {
      let name = p.sprite;
      if (p.sprite === 'bramble_fur' && G.found.includes('fur')) name = 'bramble';
      if (p.bare) name = p.sprite + '_bare';
      if (p.wind) windy(p, name, t, p.alpha);
      else sprite(name, p.x, p.y, p.alpha);
      if (p.sprite === 'log' && G.eyes && (t % 2.7) > .14) for (const [x, y] of Z.eyes) { dot(x, y, '#ffecaa'); dot(x, y + 1, '#f6c460'); }
    }]);
  }
  if (!G.frogGone) { const [fx, fy] = Z.pond.frog; items.push([fy, () => sprite('frog', fx, fy - 5 - (Math.floor(t / 2.2) % 5 === 0 ? 1 : 0))]); }
  items.push([witch.y, drawWitch]);
  items.push([pup.y + .5, drawPup]);
  items.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  drawBees(t);
  for (const c of Z.clues) if (!G.found.includes(c.id)) drawSparkle(c.spark[0], c.spark[1], t + c.spark[0] * .01);
  if (G.logSpark) drawSparkle(Z.log[0] + 6, Z.log[1] - 3, t, true);
  drawScent(t);
  drawLeaves();
  drawPetals();
  drawButterflies(t);
  drawGlimmers();
  drawHearts(t);
  if (G.bangUntil > t) drawBang(q(pup.x), q(pup.y) - 34);
  if (G.logBangUntil > t) drawBang(Z.log[0] + 6, Z.log[1] - 12);
}

// ------------------------------------------------------------------ the story of this zone
const G = {t: 0, dt: 0, found: [], card: null, eyes: false, logSpark: false, scentAt: 0, bangUntil: 0, logBangUntil: 0, busy: false, done: false};
const ui = new Map();
function show(el, on) {
  const e = typeof el === 'string' ? $(el) : el;
  const s = ui.get(e);
  if (s && s.on === on) return;
  ui.set(e, {on, t: G.t});
  if (on) e.classList.remove('hide');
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
  $('#toast-title').innerHTML = (icon ? `<img src="icons/${icon}.png" alt="" width="22" height="22">` : '') + title;
  $('#toast-text').textContent = text;
  show('#toast', true);
  G.toastAt = G.t;
}
function bubble(text, x, y, secs) {
  const b = $('#bubble');
  b.textContent = text;
  G.bubbleAt = [x, y];
  G.bubbleUntil = secs ? G.t + secs : 0;
  placeBubble();
  show(b, true);
}
function placeBubble() {
  if (!G.bubbleAt) return;
  const b = $('#bubble'), w = b.offsetWidth;
  const x = Math.max(8, Math.min(390 - 8 - w, (G.bubbleAt[0] - cam.x) * 2 - w / 2));
  b.style.left = x + 'px'; b.style.top = ((G.bubbleAt[1] - cam.y) * 2 - b.offsetHeight) + 'px';
}
function clueAt(x, y) {
  return Z.clues.find(c => !G.found.includes(c.id) && Math.abs(x - c.spark[0]) < 13 && Math.abs(y - c.spark[1]) < 13);
}
function onLog(x, y) {
  const [lx, ly, w, h] = Z.log;
  return x > lx - 8 && x < lx + w + 4 && y > ly - 12 && y < ly + h + 6;
}
function openClue(c) {
  G.found.push(c.id);
  const n = G.found.length;
  $('#card-icon').src = `icons/${c.icon}.png`;
  const [iw, ih] = c.icon === 'stripped' ? [44, 26] : c.icon === 'paw' ? [33, 33] : [30, 27];
  $('#card-icon').width = iw; $('#card-icon').height = ih;
  $('#card-kicker').textContent = `CLUE ${n} OF 3`;
  document.querySelectorAll('#card .dot').forEach((d, i) => d.classList.toggle('on', i < n));
  $('#card-title').textContent = c.title;
  $('#card-text').textContent = c.text;
  $('#card-ok').textContent = n < 3 ? 'Keep looking' : 'Hmm…';
  $('#found').textContent = `${n}/3`;
  show('#card', true);
  show('#toast', false);
  G.card = c;
  pup.happy = 1.2;
  hearts.push({x: pup.x, y: pup.y - 26, t: G.t});
}
function closeClue() {
  if (!G.card) return;
  show('#card', false);
  G.card = null;
  if (G.found.length === 3) startScent();
}
function startScent() {
  G.busy = true;
  toast('Your pup caught a scent!', 'Follow the trail across the stream.', 'paw');
  G.bangUntil = G.t + 1.2;
  pup.mode = 'scent';
  const start = Z.scent[0];
  const lead = findPath([pup.x, pup.y], start) || [start];
  setTimeoutGame(() => {
    G.scentAt = G.t;
    pup.path = lead.concat(Z.scent.slice(1), [Z.logMouth]);
    pup.arrive = () => {
      pup.mode = 'sit'; pup.pose = 'sniff'; pup.flip = true; pup.dir = 'side';
      G.eyes = true;
      setTimeoutGame(() => {
        bubble('two eyes… in the log?', Z.log[0] - 4, Z.log[1] - 16);
        G.logSpark = true; G.busy = false;
        $('#hintbar').textContent = 'Tap the log to take a peek.';
      }, .9);
    };
  }, 1.0);
}
function peek() {
  G.busy = true;
  witch.dir = 'side'; witch.flip = true;
  show('#bubble', false);
  G.logSpark = false;
  setTimeoutGame(() => { G.eyes = false; G.logBangUntil = G.t + 1.1; }, .5);
  setTimeoutGame(() => { show('#toast', false); show('#reveal', true); }, 1.7);
}
function finish() {
  show('#reveal', false);
  G.done = true;
  pup.mode = 'follow'; pup.pose = null;
  toast('Rescue tracked', 'Brew a honey-berry tart at home, then come back after sunset.', 'book');
  $('#hintbar').textContent = 'Rescue in your journal.';
  G.busy = false;
}
const timers = [];
function setTimeoutGame(f, s) { timers.push({at: G.t + s, f}); }

const bag = {berries: 0, honey: 1};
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
  if (s.give && !s.done) {
    s.done = true;
    const [item, n] = s.give;
    bag[item] += n;
    say(s.text);
    setTimeoutGame(() => toast(`+${n} ${item}`, `Bag: ${bag.berries} berries, ${bag.honey} honey, a pink blanket.`, item === 'berries' ? 'berry' : 'honey'), .6);
    hearts.push({x: witch.x, y: witch.y - 58, t: G.t});
    if (s.prop) for (const p of props) if (p.sprite === s.prop) p.bare = true;
    return;
  }
  if (s.id === 'pond' && !G.frogGone) {
    G.frogGone = true;
    const [fx, fy] = Z.pond.frog;
    rings.push({x: fx + 3, y: fy - 2, t: G.t}); rings.push({x: fx + 3, y: fy - 2, t: G.t + .25});
    setTimeoutGame(() => { G.frogGone = false; }, 25);
    say(s.text);
    return;
  }
  say(s.done && s.after ? s.after : s.id === 'pond' ? 'Just ripples now. The frog will be back.' : s.text);
}

function tapWorld(x, y) {
  if (!Z) return;
  if (G.card) { closeClue(); return; }
  if (G.busy || ui.get($('#reveal'))?.on) return;
  taps.push({x, y, t: G.t});
  const s = spotAt(x, y);
  if (s) { walkTo(s.stand[0], s.stand[1], () => setTimeoutGame(() => lookAt(s), .2)); return; }
  const c = clueAt(x, y);
  if (c) {
    walkTo(c.stand[0], c.stand[1], () => {
      faceToward(witch, c.spark[0] - witch.x, c.spark[1] - witch.y);
      if (c.face === 'left') { witch.dir = 'side'; witch.flip = false; }
      if (c.face === 'up') witch.dir = 'up';
      setTimeoutGame(() => openClue(c), .35);
    });
    return;
  }
  if (G.logSpark && onLog(x, y)) { walkTo(Z.logStand[0], Z.logStand[1], peek); return; }
  walkTo(x, y);
}
function sniff() {
  if (G.busy || G.card || pup.mode !== 'follow') return;
  const left = Z.clues.filter(c => !G.found.includes(c.id));
  if (!left.length) return;
  left.sort((a, b) => Math.hypot(a.spark[0] - pup.x, a.spark[1] - pup.y) - Math.hypot(b.spark[0] - pup.x, b.spark[1] - pup.y));
  const c = left[0], spot = nearestFree(c.stand[0] + 8, c.stand[1] + 4), path = spot && findPath([pup.x, pup.y], spot);
  if (!path) return;
  pup.mode = 'hint'; pup.path = path;
  pup.arrive = () => { G.bangUntil = G.t + 2; setTimeoutGame(() => { pup.mode = 'follow'; }, 2.2); };
}

// ------------------------------------------------------------------ clock, loop and input
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const RECORD_START = new Date(2026, 11, 5, 15, 40, 0);   // Sat 3:40 pm, for the video
function clockTick() {
  const now = RECORD ? new Date(RECORD_START.getTime() + G.t * 1000) : new Date();
  const h = now.getHours(), m = String(now.getMinutes()).padStart(2, '0');
  const text = `${DAYS[now.getDay()]} ${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`;
  if ($('#time').textContent !== text) $('#time').textContent = text;
  const sky = h >= 6 && h < 18 ? 'icons/sun.png' : 'icons/moon.png';
  if (!$('#sky').src.endsWith(sky)) $('#sky').src = sky;
}
const seen = new Set();
function areaTick() {
  const [sw, sh] = Z.screen;
  const c = Math.max(0, Math.min(2, Math.floor(witch.x / sw))), r = Math.max(0, Math.min(2, Math.floor((witch.y - 20) / sh)));
  const name = Z.areas[r][c];
  if (name === G.area) return;
  G.area = name;
  $('#where').textContent = name;
  if (!seen.has(name)) {
    seen.add(name);
    if (G.t > 3) { $('#area-name').textContent = name; show('#area', true); G.areaAt = G.t; }
  }
  if (name === 'The Clearing' && !G.tutorial) {
    G.tutorial = true;
    setTimeoutGame(() => toast("Something's been here…", 'Three things look out of place. Tap a sparkle to look closer.'), 1.2);
  }
}
function update(dt) {
  G.dt = dt; G.t += dt;
  for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= G.t) { const f = timers[i].f; timers.splice(i, 1); f(); }
  updateWitch(dt);
  updatePup(dt);
  updateCamera(dt);
  areaTick();
  if (G.areaAt && G.t - G.areaAt > 2.4) { show('#area', false); G.areaAt = 0; }
  if (G.bubbleUntil && G.t > G.bubbleUntil) { show('#bubble', false); G.bubbleUntil = 0; }
  updateLeaves(dt, G.t);
  updatePetals(dt);
  updateGlimmers(dt);
  if (G.toastAt && !G.card && !G.busy && G.t - G.toastAt > 7 && ui.get($('#toast'))?.on) show('#toast', false);
  if (G.touchAt && G.t - G.touchAt > .3) { $('#touch').classList.add('hide'); G.touchAt = 0; }
}
function frame(dt) {
  let left = dt;
  while (left > 1e-6) { const d = Math.min(left, 1 / 60); update(d); left -= d; }
  draw(G.t);
  placeBubble();
  uiTick();
  clockTick();
}
let last = 0;
function loop(ms) {
  const dt = Math.min(.1, (ms - last) / 1000 || 0); last = ms;
  frame(dt);
  requestAnimationFrame(loop);
}
function fit() {
  const s = Math.min(innerWidth / 390, innerHeight / 844);
  stage.style.transform = `scale(${s})`;
  const want = RECORD ? 4 : clamp(Math.round(2 * s * (window.devicePixelRatio || 1)), 2, 8);
  if (want !== S || cv.width !== VW * want) {
    S = want; cv.width = VW * S; cv.height = VH * S;
    ctx.imageSmoothingEnabled = false;
  }
}
function toWorld(e) {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * VW + cam.x, (e.clientY - r.top) / r.height * VH + cam.y];
}
stage.addEventListener('pointerdown', e => {
  if (e.target.closest('button')) return;
  if (G.card && e.target.closest('#card')) return;
  const [x, y] = toWorld(e);
  tapWorld(x, y);
});
$('#card-ok').addEventListener('click', closeClue);
$('#reveal-ok').addEventListener('click', finish);
$('#sniff').addEventListener('click', sniff);
$('#journal').addEventListener('click', () => {
  const n = G.found.length;
  toast('Rescue journal', n === 3 ? 'All three clues found. Follow your pup!' : `${n} of 3 clues found in Whisperwood.`, 'book');
});
$('#bag').addEventListener('click', () => toast('Bag', `${bag.berries} berries, ${bag.honey} honey and a pink blanket.`, 'bag'));

// the recorder's handle: step time by hand and tap like a finger would
window.EB = {
  step: ms => frame(ms / 1000),
  // x, y in world pixels; like a finger, it can only touch what's on screen
  tap(x, y) {
    const sx = (x - cam.x) * 2, sy = (y - cam.y) * 2;
    if (sx < 0 || sx > 390 || sy < 90 || sy > 760) EB.offscreen.push([x, y, Math.round(sx), Math.round(sy)]);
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
  state: () => ({t: G.t, found: G.found.slice(), witch: [witch.x, witch.y], pup: [pup.x, pup.y], cam: [cam.x, cam.y], area: G.area,
                 card: !!G.card, busy: G.busy, done: G.done, moving: witch.moving, idle: !witch.moving && !witch.path.length && !witch.arrive, bag: {...bag}}),
  ready: false,
};

Promise.all([
  fetch('zone.json').then(r => r.json()),
  fetch('../creator/witch.json').then(r => r.json()),
  fetch('../creator/pets.json').then(r => r.json()),
  new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'ground.png'; }),
  new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'atlas.png'; }),
  document.fonts.load("17px 'Pixelify Sans'").then(() => document.fonts.load("700 15px Nunito")),
]).then(([zone, witchData, petData, g, a]) => {
  Z = zone; D = witchData; P = petData; ground = g; atlas = a;
  [W, H] = Z.size; C = Z.cell; GH = Z.grid.length; GW = Z.grid[0].length;
  solid = new Uint8Array(GW * GH);
  Z.grid.forEach((row, y) => [...row].forEach((ch, x) => { solid[y * GW + x] = ch === '1'; }));
  const [cw, ch] = D.cell;
  for (const [k, an] of Object.entries(D.anims)) decoded[k] = an.frames.map(f => f.map(([n, s]) => [n, decode(s, cw * ch)]));
  look = loadLook(); buildPalette();
  [witch.x, witch.y] = Z.spawn.witch; [pup.x, pup.y] = Z.spawn.pup;
  witch.anim = 'up_idle'; pup.anim = 'down_idle';
  setupWorld();
  updateCamera(0, true);
  $('#loading').remove();
  fit(); addEventListener('resize', fit);
  show('#title', true);
  setTimeoutGame(() => show('#title', false), 2.6);
  frame(0);
  window.EB.ready = true;
  if (!RECORD) requestAnimationFrame(loop);
}).catch(err => {
  console.error(err);
  const l = $('#loading') || stage.appendChild(Object.assign(document.createElement('div'), {id: 'loading'}));
  l.textContent = 'Whisperwood could not load. Try reloading.';
});
