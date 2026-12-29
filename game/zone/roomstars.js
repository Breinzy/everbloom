'use strict';
// The attic, and the telescope. Everybody she's brought home is up there somewhere, in stars.
//
//   Drag the sky    and it moves
//   Join the stars  drag from one to the next, all the way round, till it's the shape on the card
//   Shooting stars  tap one before it's gone
//
// One a night. The ones she's found stay where they are, faintly, so her sky fills up from the
// middle; tonight's is always somewhere round the edge of what she knows. The shapes are the
// animals' own outlines (skyShape), so whoever comes home next has one waiting.
//
// It works in the daytime too. Nobody's been able to explain it.
//
// save.rooms.sky: {at: {animal: which patch of sky}, got: {animal: the day}, n: found, day: the last night she found one, again}
// Loaded after roomstudio.js; shares the page's globals.

const SK_CU = {w: 62, h: 94, place: 'The telescope', panel: 118, trim: 1};
const SK_W = 7, SK_H = 5, SK_P = 60;                                         // the sky: seven patches by five, sixty across
const SK = {s: null, shapes: {}, sky: null};
// the patches, from the middle outwards
const SK_OUT = Array.from({length: SK_W * SK_H}, (_, i) => i).sort((a, b) => { const d = i => Math.hypot(i % SK_W - 3, (Math.floor(i / SK_W) - 2) * 1.2) + i * .001; return d(a) - d(b); });
const skyS = () => { const r = roomS(); return r.sky || (r.sky = {at: {}, got: {}, n: 0}); };
const skyCount = () => { const k = save && save.rooms && save.rooms.sky; return k ? Object.keys(k.got).length : 0; };
const skyFolk = () => PATH.concat(dressFolk()).filter((id, i, a) => a.indexOf(id) === i && dressFolk().includes(id) && id !== 'stag');
const SKY_TALE = {
  fox: 'Always just behind the barn roof, watching.', bunny: 'Up first, and gone by midnight.', hedgehog: 'It curls up when there’s cloud about.', otter: 'On its back, the lazy thing.', fawn: 'You have to be quiet to see this one.',
  redpanda: 'It’s never where you left it.', goat: 'As high as it’ll go, of course.', owl: 'It was looking at you first.', dragon: 'The two bright ones are the ears.', grey: 'She’s chasing the one next to her. She won’t catch it.', blonde: 'The brightest one up there. She knows.',
  cat: 'Asleep. Even up there.', batpup: 'Upside down, if you ask Queso.', mole: 'Hard to spot. It prefers it that way.', axolotl: 'It’s smiling. They always are.', tortoise: 'It takes all night to get across.', snowleopard: 'Only comes out when it’s cold.',
  monkey: 'Hanging off the one next to it, by one hand.', piglet: 'Going round the Pole Star. That’s twice now.', cockatoo: 'It twinkles in time. Watch.', turtle: 'Heading for the sea. It’ll be there by morning.',
};
const skyTale = id => SKY_TALE[id] || (isKin(id) && SKY_TALE[kinOf(id).kind]) || 'Not in any of the books. It should be.';

// ------------------------------------------------------------------ somebody, in stars: round the edge of them, and only the corners
function skyShape(id) {
  if (SK.shapes[id]) return SK.shapes[id];
  const px = roomPix(id).getContext('2d', {willReadFrequently: true}).getImageData(0, 0, 64, 64).data, on = (x, y) => x >= 0 && y >= 0 && x < 64 && y < 64 && px[(y * 64 + x) * 4 + 3] > 128;
  let start = null;
  for (let y = 0; y < 64 && !start; y++) for (let x = 0; x < 64; x++) if (on(x, y)) { start = [x, y]; break; }
  if (!start) return null;
  const D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], line = [];
  let p = start, d = 0;
  for (let n = 0; n < 400; n++) {
    line.push(p);
    let i = 0;
    for (; i < 8; i++) { const k = (d + 5 + i) % 8, Q = [p[0] + D8[k][0], p[1] + D8[k][1]]; if (on(...Q)) { p = Q; d = k; break; } }
    if (i === 8 || p[0] === start[0] && p[1] === start[1]) break;
  }
  const far = (a, b, c) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return L ? Math.abs((b[0] - a[0]) * (a[1] - c[1]) - (a[0] - c[0]) * (b[1] - a[1])) / L : Math.hypot(c[0] - a[0], c[1] - a[1]); };
  const thin = (l, e) => { let m = 0, k = 0; for (let i = 1; i < l.length - 1; i++) { const v = far(l[0], l[l.length - 1], l[i]); if (v > m) { m = v; k = i; } } return m > e ? thin(l.slice(0, k + 1), e).slice(0, -1).concat(thin(l.slice(k), e)) : [l[0], l[l.length - 1]]; };
  let half = 0, hd = 0; line.forEach((c, i) => { const v = Math.hypot(c[0] - start[0], c[1] - start[1]); if (v > hd) { hd = v; half = i; } });
  let pts = null;
  for (let e = 1; e < 5; e += .15) {
    pts = thin(line.slice(0, half + 1), e).slice(0, -1).concat(thin(line.slice(half).concat([start]), e).slice(0, -1));
    const all = pts; pts = [];
    for (const c of all) if (!pts.length || Math.hypot(c[0] - pts[pts.length - 1][0], c[1] - pts[pts.length - 1][1]) >= 4 && (c !== all[all.length - 1] || Math.hypot(c[0] - pts[0][0], c[1] - pts[0][1]) >= 4)) pts.push(c);
    if (pts.length <= 13) break;
  }
  const xs = pts.map(c => c[0]), ys = pts.map(c => c[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, k = Math.min(2, 50 / (Math.max(...xs) - Math.min(...xs)), 46 / (Math.max(...ys) - Math.min(...ys)));
  return (SK.shapes[id] = {pts: pts.map(c => [(c[0] - mx) * k, (c[1] - my) * k]), mx, my, k});
}
// where somebody is: they're given a patch the first night they're looked for
function skyPatch(id) {
  const S = skyS();
  if (S.at[id] === undefined) { const used = new Set(Object.values(S.at)), free = SK_OUT.filter(i => !used.has(i)); S.at[id] = free.length ? free[Math.min(free.length - 1, S.n < 2 ? 0 : lfDraw(3))] : lfDraw(SK_W * SK_H); }
  const i = S.at[id];
  return [(i % SK_W + .5) * SK_P, (Math.floor(i / SK_W) + .5) * SK_P];
}
function skyNext() {                                                      // who it is, or nobody if she's done tonight's
  const S = skyS();
  return S.day === dayKey() ? null : skyFolk().find(id => !S.got[id]) || null;
}
HSE.use.scope = () => openSky();
HSE.taps.attic = (x, y) => y < 222 && Math.abs(x - 143) < 24 && (walkTo(x, y), true);      // (the floor by the ladder’s only the floor: down’s when she taps the ladder)
HSE.idea.attic = () => skyNext() && {text: 'There’s one more up there', at: [92, 156], plain: 'The telescope’s in the attic. One more shape in the stars tonight, and it’s one you know.'};

function skyPaint() {                                                        // the sky itself, once
  if (SK.sky) return SK.sky;
  const w = SK_W * SK_P + 80, h = SK_H * SK_P + 160, c = document.createElement('canvas'), g = c.getContext('2d'), r = famRng(77), C = ['#1b1c4a', '#20235a', '#282c6a', '#33357a', '#413f88'];
  c.width = w; c.height = h;
  for (let y = 0; y < h; y++) { const f = y / h * 4.99, k = Math.floor(f); g.fillStyle = C[k]; g.fillRect(0, y, w, 1); if (f - k > .82 && k < 4) { g.fillStyle = C[k + 1]; for (let x = y % 2; x < w; x += 2) g.fillRect(x, y, 1, 1); } }
  for (let i = 0; i < 2600; i++) { const t = r(), x = t * w, y = h * .72 - t * h * .5 + (r() + r() + r() - 1.5) * 70; g.fillStyle = r() < .5 ? 'rgba(130,120,200,.35)' : 'rgba(180,170,230,.22)'; g.fillRect(Math.round(x), Math.round(y), r() < .2 ? 2 : 1, 1); }
  for (let i = 0; i < 620; i++) { g.fillStyle = ['#8f90d6', '#6d6fb8', '#c6c4f4', '#8f90d6'][i % 4]; g.fillRect(Math.floor(r() * w), Math.floor(r() * h), 1, 1); }
  return (SK.sky = c);
}
function openSky(again) {
  if (MG) return;
  if (!roomArt() || !HSE.j) { artWait('rooms', () => openSky(again), () => inRoom()); return; }
  const S = skyS(), id = again || skyNext(), found = skyFolk().filter(k => S.got[k] && k !== id && skyShape(k)), sh = id && skyShape(id), at = id ? skyPatch(id) : SK_AT(found);
  persist();
  const s = SK.s = {t: 0, id, again: !!again, sh, at, pts: sh ? sh.pts.map(p => [at[0] + p[0], at[1] + p[1]]) : [], done: new Set(), from: null, pull: null, found: found.map(k => ({id: k, sh: skyShape(k), at: skyPatch(k), lit: -9})), other: [], cx: 0, cy: 0, vx: 0, vy: 0,
    pan: null, bad: null, shoot: null, next: 5 + Math.random() * 4, caught: 0, won: 0, seen: 0, lost: 0, step: 0};
  // a few bright ones that aren't anything, in the patches round about
  const taken = new Set(Object.values(S.at)), r = famRng(hashStr('sky' + (id || 'x') + S.n));
  if (id) SK_OUT.filter(i => !taken.has(i)).slice(0, 7).forEach(i => { const X = (i % SK_W + .5) * SK_P, Y = (Math.floor(i / SK_W) + .5) * SK_P, n = 5 + Math.floor(r() * 4); for (let k = 0; k < n; k++) { const p = [X + (r() - .5) * 46, Y + (r() - .5) * 42]; if (!s.other.some(o => Math.hypot(o[0] - p[0], o[1] - p[1]) < 9)) s.other.push(p); } });
  // she starts somewhere she knows, and not quite on it
  const near = s.found.length ? s.found.map(f => [Math.hypot(f.at[0] - at[0], f.at[1] - at[1]), f]).sort((a, b) => b[0] - a[0])[0][1].at : [at[0] - 34, at[1] + 20];
  s.cx = near[0]; s.cy = near[1];
  mgStart({k: 'sky', cu: SK_CU, how: id ? S.n || again ? 'Drag the sky about, and find this one.' : 'Find these stars, and join them up.' : 'Nothing new tonight. Have a look round.', tap: skTap, drag: skDrag, drop: skDrop, tick: skTick, under: skUnder, items: () => {}, fx: () => {}, abort: () => { SK.s = null; }});
  skCard();
}
const SK_AT = f => f.length ? skyPatch(f[0].id || f[0]) : [SK_W * SK_P / 2, SK_H * SK_P / 2];
function skCard() {                                                          // the shape she's after, on a card
  const s = SK.s;
  ckPanel({tray: `<div id="sk">${s.id ? '<canvas width="72" height="60"></canvas>' : ''}<p></p></div>`}); $('#cu-card').classList.add('both');
  skDots();
}
function skDots() {
  const s = SK.s, c = $('#sk canvas'), p = $('#sk p');
  if (!s || !p) return;
  p.textContent = s.id ? s.done.size ? `${s.done.size} of ${s.pts.length} joined` : s.caught ? `${s.caught} shooting star${s.caught > 1 ? 's' : ''}` : 'Drag from star to star, right round the edge.' : `${skyCount()} up there so far.${s.caught ? ` ${s.caught} shooting star${s.caught > 1 ? 's' : ''}.` : ''}`;
  if (!c) return;
  const g = c.getContext('2d'), P_ = s.sh.pts.map(p => [36 + p[0] * 1.12, 30 + p[1] * 1.12]);
  g.fillStyle = '#23265c'; g.fillRect(0, 0, 72, 60);
  for (const [i, a] of P_.entries()) { const b = P_[(i + 1) % P_.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); g.fillStyle = s.done.has(i) ? '#ffe88a' : '#7f86d8'; for (let k = 0; k <= n; k++) g.fillRect(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), 1, 1); }
  for (const a of P_) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(a[0]) - 1, Math.round(a[1]), 3, 1); g.fillRect(Math.round(a[0]), Math.round(a[1]) - 1, 1, 3); }
}
document.head.insertAdjacentHTML('beforeend', `<style>
#cu-tray:has(#sk) { height: 62px; } #sk { display: flex; align-items: center; gap: 12px; } #sk canvas { flex: none; width: 74px; height: 62px; border: 2px solid var(--line); border-radius: 10px; image-rendering: pixelated; } #cu-tray #sk p { font: 500 15px/19px Nunito, sans-serif; }
</style>`);

// ------------------------------------------------------------------ her finger
const skAt = (s, x, y) => [x - 31 + s.cx, y - 40 + s.cy];                    // on the page, and in the sky
function skStar(s, X, Y, r) { let b = null, bd = r; s.pts.concat(s.other).forEach((p, i) => { const d = Math.hypot(p[0] - X, p[1] - Y); if (d < bd) { bd = d; b = i; } }); return b; }
function skTap(x, y) {
  const s = SK.s;
  if (!s) return;
  const [X, Y] = skAt(s, x, y);
  s.pan = null; s.vx = s.vy = 0;
  if (s.shoot && !s.shoot.got && Math.hypot(s.shoot.x - x, s.shoot.y - y) < 13) { s.shoot.got = s.t; s.caught++; together(() => coins(5)); lfFx('sparkle'); lfFx('twinkle'); skDots(); return; }
  const i = s.won ? null : skStar(s, X, Y, 7.5);
  if (i !== null) { s.was = s.from; s.pull = [x, y]; s.held = 1; s.moved = 0; s.from = i; s.tapped = s.t; lfFx('plip', {k: .7}); return; }
  s.from = null; s.pan = {x, y, cx: s.cx, cy: s.cy};
  const f = s.found.find(f => Math.hypot(f.at[0] - X, f.at[1] - Y) < 24);
  if (f) { f.lit = s.t; s.told = f; }
}
function skDrag(x, y) {
  const s = SK.s;
  if (!s) return;
  if (s.pan) { const dx = x - s.pan.x, dy = y - s.pan.y; s.vx = (s.pan.lx !== undefined ? s.pan.lx - x : 0); s.vy = (s.pan.ly !== undefined ? s.pan.ly - y : 0); s.pan.lx = x; s.pan.ly = y; if (Math.hypot(dx, dy) > 3) s.told = null; skGo(s, s.pan.cx - dx, s.pan.cy - dy); return; }
  if (!s.held || s.from === null) return;
  s.moved += Math.hypot(x - s.pull[0], y - s.pull[1]); s.pull = [x, y];
  const [X, Y] = skAt(s, x, y), i = skStar(s, X, Y, 5.5);
  if (i !== null && i !== s.from && skEdge(s, s.from, i) !== null) skJoin(s, s.from, i);
}
function skDrop() {
  const s = SK.s;
  if (!s) return;
  if (s.pan) { if (s.told) cuHint(`${cap(ringName(s.told.id))}. ${skyTale(s.told.id)}`, 4); s.told = null; s.pan = null; return; }
  if (s.held && s.from !== null && s.moved < 3) { const e = s.was !== null && s.was !== undefined && s.was !== s.from ? skEdge(s, s.was, s.from) : null; if (e !== null) skJoin(s, s.was, s.from); }      // (a tap on one and then the next will do it too)
  else if (s.held && s.from !== null && s.pull) { const [X, Y] = skAt(s, ...s.pull), i = skStar(s, X, Y, 6.5); if (i !== null && i !== s.from) skJoin(s, s.from, i); }
  s.held = 0; s.pull = null;
}
const skGo = (s, x, y) => { s.cx = clamp(x, 31, SK_W * SK_P - 31); s.cy = clamp(y, 30, SK_H * SK_P - 10); };
function skEdge(s, a, b) { const n = s.pts.length; if (a >= n || b >= n) return null; return (a + 1) % n === b ? a : (b + 1) % n === a ? b : null; }
function skJoin(s, a, b) {
  const e = skEdge(s, a, b), all = s.pts.concat(s.other);
  s.tapped = s.t;
  if (e === null) { if (s.bad && s.t - s.bad.t < .3) return false; s.bad = {a: all[a], b: all[b], t: s.t}; s.from = null; s.held = 0; lfFx('boop', {k: .5}); cuHint(a >= s.pts.length || b >= s.pts.length ? 'Nothing there. Just some stars.' : 'Not those two. Look at the card.', 2); return true; }
  s.from = b; s.lost = 0;
  if (s.done.has(e)) return true;
  s.done.add(e); s.step++; lfFx('boing', s.step % 8); s.glow = s.t; skDots();
  if (s.done.size === s.pts.length) skyWon(s);
  return true;
}
function skTick(dt) {
  const s = SK.s;
  if (!s) return;
  s.t += dt;
  if (!s.pan && !s.won) { skGo(s, s.cx + s.vx * dt * 22, s.cy + s.vy * dt * 22); s.vx *= Math.pow(.02, dt); s.vy *= Math.pow(.02, dt); }
  if (s.won) { s.cx += (s.at[0] - s.cx) * Math.min(1, dt * 3); s.cy += (s.at[1] - s.cy) * Math.min(1, dt * 3); }
  // she's lost: which way
  if (s.id && !s.won) {
    const dx = s.at[0] - s.cx, dy = s.at[1] - s.cy, off = Math.abs(dx) > 34 || Math.abs(dy) > 44;
    s.lost = off ? s.lost + dt : 0; if (!off && !s.seen) s.seen = s.t;
    if (s.lost > (s.nudged ? 11 : 13)) { s.lost = 0; s.nudged = 1; cuHint(`Try further ${Math.abs(dx) > 34 ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'}.`, 2.6); }
  }
  if (s.shoot) { const k = s.shoot; if (!k.got) { k.x += k.vx * dt; k.y += k.vy * dt; } if (k.x < -14 || k.x > 78 || k.y > 96 || k.got && s.t - k.got > .7) s.shoot = null; }
  else if (s.t > s.next && !s.won && s.caught < 6) { const d = Math.random() < .5 ? 1 : -1; s.shoot = {x: d > 0 ? -6 : 68, y: -6 + Math.random() * 34, vx: d * (26 + Math.random() * 10), vy: 10 + Math.random() * 8}; s.next = s.t + 8 + Math.random() * 7; lfFx('twinkle', {k: .5}); }
}
function skyWon(s) {
  const S = skyS(), first = !S.got[s.id], pay = first ? 45 : 0;
  s.won = s.t; s.from = null; s.held = 0; s.pan = null;
  together(() => { if (first) { S.got[s.id] = dayKey(); S.n++; S.day = dayKey(); } if (pay) coins(pay); did('sky'); });
  if (sfxOn()) FX.jingle('fish');
  cuHow(`It’s ${s.id === 'grey' || s.id === 'blonde' || s.id === 'cat' ? PETS[s.id].name : ringName(s.id)}!`);
  setTimeoutGame(() => {
    if (!mgOn('sky') || SK.s !== s) return;
    const n = skyCount(), all = skyFolk().length;
    mgEnd(); SK.s = null;
    openSheet('skywon', cap(ringName(s.id)), 'room_attic', `<div class="sr-won"><canvas class="sk-won" width="78" height="66"></canvas></div><p style="text-align: center">${skyTale(s.id)}<br>${first ? n === 1 ? 'The first one up there.' : n === all ? 'That’s everybody. The sky’s full of them.' : `That’s ${lc(NUM[n] || String(n))} of ${all} found.` : 'Still there.'}</p>` +
      (pay || s.caught ? `<div class="orwho"><span>${img('coin', .5)} ${pay + s.caught * 5}</span></div>` : '') + '<div class="orrow"><button type="button" class="btn ghost" data-end>That’ll do</button><button type="button" class="btn" data-more>Look round</button></div>');
    skyPic($('#sheet-body .sk-won'), s.id, s.sh);
    $('#sheet-body [data-end]').addEventListener('click', () => closeSheet());
    $('#sheet-body [data-more]').addEventListener('click', () => { closeSheet(); openSky(); });
  }, 3.4);
}
document.head.insertAdjacentHTML('beforeend', '<style>.sk-won { width: 234px; height: 198px; border: 2px solid var(--line); border-radius: 14px; image-rendering: pixelated; }</style>');
function skyPic(c, id, sh) {
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false; g.drawImage(skyPaint(), 150, 90, 78, 66, 0, 0, 78, 66);
  const keep = [39, 33];
  g.globalAlpha = .55; g.drawImage(skyGhost(id), keep[0] - sh.mx * sh.k, keep[1] - sh.my * sh.k, 64 * sh.k, 64 * sh.k); g.globalAlpha = 1;
  const p = sh.pts.map(p => [p[0] + 39, p[1] + 33]);
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); g.fillStyle = '#ffe88a'; for (let k = 0; k <= n; k += 1) g.fillRect(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), 1, 1); });
  for (const a of p) { const x = Math.round(a[0]), y = Math.round(a[1]); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 3, 3); g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); }
}
const SKY_GHOST = new Map();
function skyGhost(id) {                                                      // the animal, in moonlight
  const key = id + (PETS[id] ? '' : dressPic(id));
  let c = SKY_GHOST.get(key);
  if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.drawImage(roomPix(id), 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(150,170,255,.5)'; g.fillRect(0, 0, 64, 64);
  if (SKY_GHOST.size > 60) SKY_GHOST.clear();
  SKY_GHOST.set(key, c);
  return c;
}

// ------------------------------------------------------------------ drawing it
function skLine(x0, y0, x1, y1, c, gap = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); ctx.fillStyle = c; for (let k = 0; k <= n; k += gap) ctx.fillRect(q(x0 + (x1 - x0) * k / n), q(y0 + (y1 - y0) * k / n), 1, 1); }
function skUnder() {
  const s = SK.s;
  if (!s) return;
  const ox = 31 - s.cx, oy = 40 - s.cy, T = s.t, sky = skyPaint();
  ctx.fillStyle = '#1b1c4a'; ctx.fillRect(-120, -140, 320, 400);
  ctx.drawImage(sky, q(ox - 40), q(oy - 70));
  const seen = (x, y, m) => x > -m && x < 62 + m && y > -20 - m && y < 100 + m;
  for (const f of s.found) {
    const X = f.at[0] + ox, Y = f.at[1] + oy, k = clamp(1 - (T - f.lit - 2.5), 0, 1);
    if (!seen(X, Y, 40)) continue;
    ctx.globalAlpha = .2 + k * .4; ctx.drawImage(skyGhost(f.id), q(X - f.sh.mx * f.sh.k), q(Y - f.sh.my * f.sh.k), 64 * f.sh.k, 64 * f.sh.k); ctx.globalAlpha = 1;
    f.sh.pts.forEach((a, i) => { const b = f.sh.pts[(i + 1) % f.sh.pts.length]; skLine(X + a[0], Y + a[1], X + b[0], Y + b[1], k > .1 ? '#ffe88a' : '#7f86d8', 2); });
    for (const a of f.sh.pts) { ctx.fillStyle = '#c6c4f4'; ctx.fillRect(q(X + a[0]) - 1, q(Y + a[1]), 3, 1); ctx.fillRect(q(X + a[0]), q(Y + a[1]) - 1, 1, 3); }
  }
  if (s.won && s.sh) { const k = clamp((T - s.won - .3) / .9, 0, 1); ctx.globalAlpha = .65 * k; ctx.drawImage(skyGhost(s.id), q(s.at[0] + ox - s.sh.mx * s.sh.k), q(s.at[1] + oy - s.sh.my * s.sh.k), 64 * s.sh.k, 64 * s.sh.k); ctx.globalAlpha = 1; }
  s.pts.forEach((a, i) => { if (!s.done.has(i)) return; const b = s.pts[(i + 1) % s.pts.length]; skLine(a[0] + ox, a[1] + oy, b[0] + ox, b[1] + oy, s.won && Math.sin(T * 8) > 0 ? '#ffffff' : '#ffe88a'); });
  if (s.bad && T - s.bad.t < .5) skLine(s.bad.a[0] + ox, s.bad.a[1] + oy, s.bad.b[0] + ox, s.bad.b[1] + oy, '#e88aa8', 2 + Math.floor((T - s.bad.t) * 8));
  const all = s.pts.concat(s.other);
  if (s.held && s.pull && s.from !== null) skLine(all[s.from][0] + ox, all[s.from][1] + oy, s.pull[0], s.pull[1], '#fff6d0', 2);
  all.forEach((p, i) => {
    const x = q(p[0] + ox), y = q(p[1] + oy), tw = Math.sin(T * 2.1 + i * 1.7), big = i === s.from || tw > .55;
    if (!seen(x, y, 6)) return;
    if (i === s.from) cuGlow(x, y, 9, .5, '255,240,170');
    ctx.fillStyle = '#aab2ff'; ctx.fillRect(x - (big ? 3 : 2), y, big ? 7 : 5, 1); ctx.fillRect(x, y - (big ? 3 : 2), 1, big ? 7 : 5);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 1, 3, 3);
  });
  if (s.shoot) { const k = s.shoot; if (k.got) { const d = (T - k.got) * 22; ctx.fillStyle = '#ffe88a'; for (let i = 0; i < 8; i++) ctx.fillRect(q(k.x + Math.cos(i * .785) * d), q(k.y + Math.sin(i * .785) * d), 1, 1); bnNum('+5', k.x, k.y - 6 - d * .4); } else { const L = Math.hypot(k.vx, k.vy); for (let i = 0; i < 13; i++) { ctx.globalAlpha = 1 - i / 13; ctx.fillStyle = i < 3 ? '#ffffff' : '#ffe9a8'; ctx.fillRect(q(k.x - k.vx / L * i), q(k.y - k.vy / L * i), i < 3 ? 2 : 1, i < 3 ? 2 : 1); } ctx.globalAlpha = 1; } }
  // the brass round the edge of it
  ctx.fillStyle = 'rgba(10,8,30,.5)'; for (let i = 0; i < 9; i++) { ctx.fillRect(-1, -20 + i, 9 - i, 1); ctx.fillRect(63 - (9 - i), -20 + i, 9 - i, 1); }
}
