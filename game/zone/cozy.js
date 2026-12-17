// ------------------------------------------------------------------ cozy preview (cozy.js)
// A layer over the game for trying out the cozy ideas one at a time. It's loaded
// last and only by the preview build: the game itself never loads it. Every idea
// has a switch in the little panel (the ✿ button), and "Hold to compare" shows
// the game as it is today while you hold it.
//   ?cozy=all | none | outline,shadow,...   which ideas start on (else the last ones picked)
//   ?outline=tint | brown | plum             the outline colour to start with
//   ?cozypanel=0                             hide the button (for screenshots)
const CZ_KEYS = ['outline', 'palette', 'shadow', 'squash', 'fluff', 'vignette', 'daylight', 'flicker', 'ui', 'sparkle', 'sfx', 'music'];
const CZ_NAMES = {
  outline: ['Warm outlines', 'Animals lose their black lines'], palette: ['Soft palette', 'Sage greens, cream whites'],
  shadow: ['Soft shadows', 'Round plum shadows underfoot'], squash: ['Squash & stretch', 'Bounce, breathe, boing'],
  fluff: ['Daytime fluff', 'Dandelion seeds & pollen'], vignette: ['Vignette', 'Soft dark edges'],
  daylight: ['Golden light', 'A warm glow by day'], flicker: ['Lantern flicker', 'Lights waver at night'],
  ui: ['Storybook cards', 'Cream bubbles, soft shadows'], sparkle: ['Tap sparkles', 'A little burst where you tap'],
  sfx: ['Sounds', 'Boops, chimes and babble'], music: ['Music', 'A music-box waltz'],
};
const CZ_STORE = 'everbloom.cozy.v1';
const CZ = {f: {style: 'tint'}, hold: false, bodies: [], boings: [], fluff: [], sparks: [], seen: new WeakSet(), st: new Map()};
CZ_KEYS.forEach(k => { CZ.f[k] = true; });
try { Object.assign(CZ.f, JSON.parse(localStorage.getItem(CZ_STORE)) || {}); } catch (e) {}
(() => {
  const u = new URLSearchParams(location.search), c = u.get('cozy'), o = u.get('outline');
  if (c) CZ_KEYS.forEach(k => { CZ.f[k] = c === 'all' || (c !== 'none' && c.split(',').includes(k)); });
  if (['tint', 'brown', 'plum'].includes(o)) CZ.f.style = o;
})();
const czOn = k => !CZ.hold && CZ.f[k];

// ------------------------------------------------------------------ art: warm outlines and a softer palette
// Every sheet is recoloured once, the first time it's drawn with these settings,
// and the copy is drawn in its place. Pure black lines take the colour of what
// they're around (darkened, a touch toward plum), or a fixed brown or plum.
const CZ_STYLE = {
  tint: {edge: null, fall: [62, 38, 50], inner: [43, 26, 34]},
  brown: {edge: [74, 46, 42], fall: [74, 46, 42], inner: [51, 32, 31]},
  plum: {edge: [74, 40, 72], fall: [74, 40, 72], inner: [51, 26, 51]},
};
const czArtCanvases = new WeakSet(), czVer = new WeakMap(), czTwins = new WeakMap(), czGradeLUT = new Map();
function czArtKey() {
  const o = czOn('outline'), p = czOn('palette');
  return o || p ? (o ? CZ.f.style : '-') + (p ? 'P' : '-') : null;
}
function czGrade(r, g, b) {
  const key = r << 16 | g << 8 | b;
  let v = czGradeLUT.get(key);
  if (v !== undefined) return v;
  let [h, s, l] = rgb2hsl([r, g, b]), out = [r, g, b];
  if (s < .1 && l > .16 && l < .84) {                   // plain greys: a whisper of lavender
    out = hsl2rgb(272, .1 + .05 * (1 - Math.abs(l - .5) * 2), l);
  } else if (h > 62 && h < 178 && s > .1) {             // greens: a touch softer; light ones warm toward sage, deep ones lean teal
    if (l < .32) h += (165 - h) * .2;
    else h += (88 - h) * .1;
    s *= .9;
    out = hsl2rgb(h, s, l);
  }
  if (l > .84 && s < .5) {                              // whites: toward cream
    const k = Math.min(1, (l - .84) / .14) * .85 * (1 - s);
    out = out.map((c, i) => Math.round(c + ([255, 246, 228][i] - c) * k));
  }
  v = out[0] << 16 | out[1] << 8 | out[2];
  czGradeLUT.set(key, v);
  return v;
}
function czLineColour(src, w, h, p, style) {
  const x = p % w, y = (p - x) / w, S_ = CZ_STYLE[style];
  const op = (i, j) => i >= 0 && j >= 0 && i < w && j < h && src[(j * w + i) * 4 + 3] > 0;
  const edge = !op(x - 1, y) || !op(x + 1, y) || !op(x, y - 1) || !op(x, y + 1);
  if (!edge) return S_.inner;
  if (S_.edge) return S_.edge;
  let best = null, bl = 2;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    if ((!i && !j) || !op(x + i, y + j)) continue;
    const q4 = ((y + j) * w + x + i) * 4, c = [src[q4], src[q4 + 1], src[q4 + 2]];
    if (c[0] + c[1] + c[2] < 40) continue;
    const L = rgb2hsl(c)[2];
    if (L < bl) { bl = L; best = c; }
  }
  if (!best) return S_.fall;
  const [hh, ss, ll] = rgb2hsl(best);
  if (ss < .14) return S_.fall;
  const toPlum = ((345 - hh + 540) % 360) - 180;        // turn a little toward plum
  return hsl2rgb((hh + toPlum * .14 + 360) % 360, Math.max(.28, Math.min(.62, ss * .85)), Math.max(.14, Math.min(.25, ll * .4)));
}
// returns a canvas, or null when nothing would change
function czProcess(img, w, h, key) {
  const style = key[0] === '-' ? null : key.slice(0, -1), pal = key.endsWith('P');
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', {willReadFrequently: true});
  g.drawImage(img, 0, 0);
  let id;
  try { id = g.getImageData(0, 0, w, h); } catch (e) { return null; }
  const d = id.data, src = style ? new Uint8ClampedArray(d) : d;
  let changed = false;
  for (let p = 0, n = w * h; p < n; p++) {
    const i = p * 4;
    if (!d[i + 3]) continue;
    const r = src[i], gg = src[i + 1], b = src[i + 2];
    if (style && r + gg + b < 12) {
      const col = czLineColour(src, w, h, p, style);
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; changed = true;
      continue;
    }
    if (pal) {
      const v = czGrade(r, gg, b), r2 = v >> 16 & 255, g2 = v >> 8 & 255, b2 = v & 255;
      if (r2 !== r || g2 !== gg || b2 !== b) { d[i] = r2; d[i + 1] = g2; d[i + 2] = b2; changed = true; }
    }
  }
  if (!changed) return null;
  g.putImageData(id, 0, 0);
  return c;
}
function czTwin(img) {
  const key = czArtKey();
  if (!key) return img;
  let w, h;
  if (img instanceof HTMLImageElement) { if (!img.complete || !img.naturalWidth) return img; w = img.naturalWidth; h = img.naturalHeight; }
  else if (img instanceof HTMLCanvasElement && czArtCanvases.has(img)) { w = img.width; h = img.height; }
  else return img;
  const ver = czVer.get(img) || 0;
  let t = czTwins.get(img);
  if (!t || t.key !== key || t.ver !== ver) {
    if (!t) czTwins.set(img, t = {});
    t.key = key; t.ver = ver; t.c = czProcess(img, w, h, key) || img;
  }
  return t.c;
}
const CZ_DI = CanvasRenderingContext2D.prototype.drawImage;
ctx.drawImage = function (img, a, b, c, d, e, f, g, h) {
  img = czTwin(img);
  const n = arguments.length;
  return n === 3 ? CZ_DI.call(this, img, a, b) : n === 5 ? CZ_DI.call(this, img, a, b, c, d) : CZ_DI.call(this, img, a, b, c, d, e, f, g, h);
};
// the canvases that hold art: her frames, the pups' frames, the home map with its habitats laid in
const czWitchFrame0 = witchFrame, czPetFrame0 = petFrame, czHomeLayers0 = homeLayers;
witchFrame = function (anim, i) { const c = czWitchFrame0(anim, i); czArtCanvases.add(c); return c; };
petFrame = function (key, anim, i) { const c = czPetFrame0(key, anim, i); czArtCanvases.add(c); return c; };
for (const id in zones) if (zones[id].canvas) czArtCanvases.add(zones[id].canvas);      // the home map, if it's been laid out already
homeLayers = function (zs) {
  czHomeLayers0(zs);
  if (zs.canvas) { czArtCanvases.add(zs.canvas); czVer.set(zs.canvas, (czVer.get(zs.canvas) || 0) + 1); }
};
// the icons in the cards and the bag: swapped for recoloured copies as they appear
const czIconURL = new Map();
function czIconSrc(orig, done) {
  const key = czArtKey();
  if (!key) { done(orig); return; }
  const k = orig + '|' + key;
  if (czIconURL.has(k)) { done(czIconURL.get(k)); return; }
  const im = new Image();
  im.onload = () => {
    const c = czProcess(im, im.naturalWidth, im.naturalHeight, key), url = c ? c.toDataURL() : orig;
    czIconURL.set(k, url); done(url);
  };
  im.onerror = () => done(orig);
  im.src = orig;
}
function czIcon(el) {
  const now = el.getAttribute('src') || '';
  if (!now.startsWith('data:')) {
    if (!/(^|\/)icons\/[^/?]+\.png(\?|$)/.test(now)) return;
    el.dataset.czSrc = now;
  }
  const orig = el.dataset.czSrc;
  if (!orig) return;
  czIconSrc(orig, url => { if (el.dataset.czSrc === orig && el.getAttribute('src') !== url) el.setAttribute('src', url); });
}
new MutationObserver(ms => {
  for (const m of ms) {
    if (m.type === 'attributes') { if (m.target.tagName === 'IMG') czIcon(m.target); continue; }
    for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.tagName === 'IMG') czIcon(n);
      else n.querySelectorAll && n.querySelectorAll('img').forEach(czIcon);
    }
  }
}).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['src']});
const czIconsAll = () => document.querySelectorAll('img').forEach(czIcon);

// ------------------------------------------------------------------ soft shadows
// The game's little two-row shadows become one round, pixel-stepped plum oval;
// the animals drawn by their feet (the ranch friends, babies, visitors) get one too.
const CZ_FR = CanvasRenderingContext2D.prototype.fillRect;
const CZ_FS = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'fillStyle');
const CZ_SH = {'rgba(30,60,20,.28)': [72, 40, 92, 1], 'rgba(30,60,20,.26)': [72, 40, 92, .95], 'rgba(30,60,20,.18)': [72, 40, 92, .7], 'rgba(120,90,40,.22)': [120, 78, 70, .85]};
let czFill = null, czLast = null;
Object.defineProperty(ctx, 'fillStyle', {
  configurable: true,
  get() { return CZ_FS.get.call(this); },
  set(v) { czFill = CZ_SH[v] || null; CZ_FS.set.call(this, v); },
});
const CZ_RESTORE = CanvasRenderingContext2D.prototype.restore;
ctx.restore = function () { czFill = null; CZ_RESTORE.call(this); };       // its fill colour comes back without a word to us
ctx.fillRect = function (x, y, w, h) {
  if (czFill && h === 1 && czOn('shadow')) {
    const cx = x + w / 2;
    if (czLast && Math.abs(cx - czLast.cx) < 1.2 && Math.abs(y - czLast.y - 1) < .01 && w < czLast.w) return;   // its narrower second row
    czLast = {cx, y, w};
    const sh = czFill;
    czOval(cx, y + 1, w / 2 + 1.5, 2, sh, .17);
    czOval(cx, y + 1, Math.max(2, w / 2 - 1.5), 1, sh, .15);
    czFill = sh;
    CZ_FS.set.call(this, `rgba(${sh[0]},${sh[1]},${sh[2]},.2)`);
    return;
  }
  CZ_FR.call(this, x, y, w, h);
};
// an oval made of whole art-pixel rows, centred between two rows at cy
function czOval(cx, cy, rx, ry, rgb, a) {
  CZ_FS.set.call(ctx, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(a * rgb[3]).toFixed(3)})`);
  const rows = Math.round(ry * 2);
  for (let k = 0; k < rows; k++) {
    const dy = (k + .5 - rows / 2) / ry, hw = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
    const x0 = q(cx - hw), x1 = q(cx + hw);
    if (x1 > x0) CZ_FR.call(ctx, x0, cy - rows / 2 + k, x1 - x0, 1);
  }
}
function czShadowAt(x, base, w, alpha) {
  const rx = Math.max(4, Math.min(15, w * .3)), sh = [72, 40, 92, alpha];
  czOval(q(x), base + 1, rx + 1.5, 2, sh, .17);
  czOval(q(x), base + 1, Math.max(2, rx - 1.5), 1, sh, .15);
}

// ------------------------------------------------------------------ squash and stretch
// A bob in the step while walking, a slow breath when still, and a boing when a
// heart pops up over someone (or she looks at something).
function czState(id) { let s = CZ.st.get(id); if (!s) CZ.st.set(id, s = {mv: 0}); return s; }
function czBoing(id, x, y) { CZ.boings.push({id, x, y, t: G.t}); }
function czBoingAmt(id, x, y) {
  let amt = 0;
  for (const b of CZ.boings) {
    if (id !== null ? b.id !== id : b.id !== null || Math.abs(b.x - x) > 8 || Math.abs(b.y - y) > 8) continue;
    const u = G.t - b.t;
    if (u >= 0 && u < .6) amt += -.11 * Math.exp(-u * 7) * Math.sin(u * 30 + .35);
  }
  return amt;
}
// [sx, sy] for someone whose feet are at x, y; step: 0..1 through the walk cycle (two steps)
function czScale(id, x, y, h, moving, step) {
  CZ.bodies.push({id, x, y, h});
  if (!czOn('squash')) return null;
  const s = czState(id);
  s.mv += ((moving ? 1 : 0) - s.mv) * Math.min(1, (G.dt || .016) * 12);
  let sx = 1, sy = 1;
  if (s.mv > .01) {
    const u = Math.abs(Math.sin(step * Math.PI * 2)), d = (u - .45) * .05 * s.mv;
    sy += d; sx -= d * .6;
  }
  const br = .013 * (1 - s.mv) * Math.sin(G.t * 2.3 + x * .07);
  sy += br; sx -= br * .45;
  const b = czBoingAmt(id, x, y);
  sy += b; sx -= b * .75;
  return [sx, sy];
}
function czAround(x, y, s, fn) {
  if (!s) { fn(); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(s[0], s[1]); ctx.translate(-x, -y);
  try { fn(); } finally { ctx.restore(); }
}
const czStep = (a, frames, ms) => frames ? ((a.fi % frames) + Math.min(1, (a.ft || 0) / ms)) / frames : 0;
const czDrawWitch0 = drawWitch, czDrawPup0 = drawPup, czDrawTag0 = drawTag, czDrawAlec0 = drawAlec, czDrawFolk0 = drawFolk, czFeetFlip0 = feetFlip;
drawWitch = function () {
  const A = D.anims[witch.anim], s = czScale('witch', witch.x, witch.y, 58, witch.moving, czStep(witch, A && A.frames.length, 95));
  czAround(q(witch.x), q(witch.y) + 1, s, czDrawWitch0);
};
drawPup = function () {
  const A = P.pets[pup.key].anims[pup.anim], s = czScale('pup', pup.x, pup.y, 28, pup.moving, czStep(pup, A && A.frames.length, 130));
  czAround(q(pup.x), q(pup.y) + 2, s, czDrawPup0);
};
drawTag = function () {
  const A = P.pets[tag.key].anims[tag.anim], s = czScale('tag', tag.x, tag.y, 28, tag.moving, czStep(tag, A && A.frames.length, 130));
  czAround(q(tag.x), q(tag.y) + 2, s, czDrawTag0);
};
drawAlec = function () {
  const s = czScale('alec', alec.x, alec.y, 56, alec.moving, czStep(alec, 6, 120));
  czAround(q(alec.x), q(alec.y) + 1, s, czDrawAlec0);
};
drawFolk = function (n, t) {
  const seat = seatOf(n), [px, py] = seat ? seat.at : [n.x, n.y];
  const s = czScale('folk:' + n.key, px, py, 56, !seat && n.moving, czStep(n, 6, 120));
  czAround(q(px), q(py) + 1, s, () => czDrawFolk0(n, t));
};
feetFlip = function (name, x, base, flip, alpha = 1) {
  const r = Z.sprites[name];
  if (!r || name.startsWith('tracks') || name.startsWith('tag')) { czFeetFlip0(name, x, base, flip, alpha); return; }
  if (czOn('shadow')) czShadowAt(x, base, r[2], alpha);
  const s = czScale(null, x, base, r[3], false, 0);
  czAround(q(x), base + 1, s, () => czFeetFlip0(name, x, base, flip, alpha));
};
const czLookAt0 = lookAt;
lookAt = function (s) { if (czOn('squash')) czBoing('witch'); return czLookAt0(s); };
// a new heart: give a boing to whoever it popped up over, and a little tune
function czNewHearts(t) {
  let any = false;
  for (const h of hearts) {
    if (CZ.seen.has(h) || h.t > t) continue;
    CZ.seen.add(h); any = true;
    let best = null, bs = 1e9;
    for (const b of CZ.bodies) {
      const dx = Math.abs(h.x - b.x), top = b.y - b.h;
      if (dx > 22 || h.y > b.y || h.y < top - 34) continue;
      const sc = dx + Math.abs(h.y - top) * .4;
      if (sc < bs) { bs = sc; best = b; }
    }
    if (best && czOn('squash') && !CZ.boings.some(o => o.id === best.id && (best.id || o.x === best.x) && G.t - o.t < .3)) CZ.boings.push({id: best.id, x: best.x, y: best.y, t: G.t});
  }
  if (any) czSfx('heart');
}

// ------------------------------------------------------------------ hearts that sway, and sparkles where you tap
const czDrawHearts0 = drawHearts, czDrawTaps0 = drawTaps;
const CZ_SPARK = ['#fff6e8', '#ffd6e4', '#ffe9a8', '#f7a8c8'];
drawHearts = function (t) {
  czNewHearts(t);
  if (czOn('squash')) {
    for (const h of hearts) {
      const a = t - h.t;
      if (a < 0 || a > 1.2) continue;
      const x = q(h.x + Math.sin(a * 5.5 + h.x) * 1.4) - 2, y = q(h.y - a * 12);
      ctx.globalAlpha = a > .9 ? (1.2 - a) / .3 : 1;
      HEART.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') dot(x + i, y + j, ch === 'L' ? '#ffd6e4' : '#f0709c'); }));
    }
    ctx.globalAlpha = 1;
    hearts = hearts.filter(h => t - h.t < 1.3);
  } else czDrawHearts0(t);
  for (const p of CZ.sparks) {                      // drawn up here, over everything in the world
    const u = (t - p.t) / p.life;
    if (u < 0 || u > 1) continue;
    const e = 1 - (1 - u) * (1 - u), x = p.x + p.vx * e * p.life * .7, y = p.y + p.vy * e * p.life * .7;      // out fast, then slowing
    ctx.globalAlpha = 1 - u * u;
    dot(x, y, p.c);
    if (u < .55) { ctx.globalAlpha *= .55; dot(x - 1, y, p.c); dot(x + 1, y, p.c); dot(x, y - 1, p.c); dot(x, y + 1, p.c); }
  }
  ctx.globalAlpha = 1;
  CZ.sparks = CZ.sparks.filter(p => t - p.t < p.life);
  CZ.boings = CZ.boings.filter(b => G.t - b.t < .7);
  CZ.bodies.length = 0;
};
drawTaps = function (t) {
  for (const p of taps) {
    if (CZ.seen.has(p)) continue;
    CZ.seen.add(p);
    if (!czOn('sparkle')) continue;
    for (let k = 0; k < 8; k++) {
      const ang = k / 8 * Math.PI * 2 + Math.random() * .5, sp = 20 + Math.random() * 10;
      CZ.sparks.push({x: p.x, y: p.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp * .65 - 8, t, life: .5 + Math.random() * .25, c: CZ_SPARK[k % 4]});
    }
  }
  if (czOn('sparkle')) taps = taps.filter(p => t - p.t < .5);
  else czDrawTaps0(t);
};

// ------------------------------------------------------------------ daytime fluff: dandelion seeds and pollen in the air
const czUpdateGlimmers0 = updateGlimmers, czDrawGlimmers0 = drawGlimmers;
updateGlimmers = function (dt) {
  czUpdateGlimmers0(dt);
  const day = !Z.indoor && !G.drive && skyNow().n < .35 && !wetOut();
  const want = czOn('fluff') && day ? Math.round(18 * VIEWK) : 0;
  if (CZ.fluff.length < want && Math.random() < dt * 5) {
    const pollen = Math.random() < .3;
    CZ.fluff.push({x: cam.x - 10 + Math.random() * (VW + 10), y: cam.y + 40 + Math.random() * (VH - 90), t: 0, life: 6 + Math.random() * 5,
                   vx: (3 + Math.random() * 5) * (pollen ? .5 : 1), vy: -(.5 + Math.random() * 1.5), ph: Math.random() * 6.28, pollen});
  }
  const wind = G.wind || 1;
  for (const f of CZ.fluff) {
    f.t += dt;
    f.x += (f.vx * wind + Math.sin(f.t * .9 + f.ph) * 2.5) * dt;
    f.y += (f.vy + Math.sin(f.t * 1.7 + f.ph) * 3) * dt;
  }
  if (!want) for (const f of CZ.fluff) if (!f.going) { f.going = true; f.life = Math.min(f.life, f.t + 1.2); }
  CZ.fluff = CZ.fluff.filter(f => f.t < f.life && inView(f.x, f.y, 30));
};
drawGlimmers = function () {
  czDrawGlimmers0();
  for (const f of CZ.fluff) {
    const a = Math.min(1, f.t / 1, (f.life - f.t) / 1.2), x = f.x, y = f.y;
    if (f.pollen) { ctx.globalAlpha = a * .85; dot(x, y, '#ffe08a'); continue; }
    const turn = Math.sin(f.t * 2 + f.ph) > 0;
    ctx.globalAlpha = a * .95; dot(x, y, '#fffaf0');
    ctx.globalAlpha = a * .6;
    if (turn) { dot(x - 1, y - 1, '#fffaf0'); dot(x + 1, y - 1, '#fffaf0'); dot(x - 1, y + 1, '#fffaf0'); dot(x + 1, y + 1, '#fffaf0'); }
    else { dot(x - 1, y, '#fffaf0'); dot(x + 1, y, '#fffaf0'); dot(x, y - 1, '#fffaf0'); }
    ctx.globalAlpha = a * .3; dot(x, y + 2, '#e8dcc0');                    // its little seed, hanging below
  }
  ctx.globalAlpha = 1;
};

// ------------------------------------------------------------------ light: lantern flicker, golden daylight, a soft vignette
const czDrawSky0 = drawSky;
let czVigC = null;
function czVignette(w, h) {
  if (czVigC && czVigC.width === w && czVigC.height === h) return czVigC;
  const c = czVigC = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d'), r = Math.hypot(w, h) / 2;
  g.translate(w / 2, h / 2); g.scale(w / Math.hypot(w, h) * 1.25, h / Math.hypot(w, h) * 1.12);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
  gr.addColorStop(0, 'rgba(62,28,50,0)'); gr.addColorStop(.62, 'rgba(62,28,50,0)');
  gr.addColorStop(.86, 'rgba(62,28,50,.07)'); gr.addColorStop(1, 'rgba(62,28,50,.19)');
  g.fillStyle = gr; g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
  return c;
}
let czSunC = null;
function czSun(w, h) {
  if (czSunC && czSunC.width === w && czSunC.height === h) return czSunC;
  const c = czSunC = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d'), r = Math.hypot(w, h) * .95, gr = g.createRadialGradient(w * .15, -h * .05, 0, w * .15, -h * .05, r);
  gr.addColorStop(0, 'rgb(255,250,236)'); gr.addColorStop(.5, 'rgb(255,240,214)'); gr.addColorStop(1, 'rgb(255,226,190)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  return c;
}
function czFlick(x, y) {
  const n = .55 * Math.sin(G.t * 8.7 + x * 1.31) + .3 * Math.sin(G.t * 21.3 + y * 2.07) + .15 * Math.sin(G.t * 3.1 + x);
  return .5 + .5 * n;
}
drawSky = function () {
  czDrawSky0();
  const {n} = skyNow();
  if (czOn('flicker') && !Z.indoor && n > .05) {
    const k = Math.min(1, n * 1.4);
    ctx.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, a, col) => {
      if (!inView(x, y, r)) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    for (const p of props) {
      if (p.sprite === 'lantern') { const f = czFlick(p.x, p.y); glow(p.x + 6, p.y + 6, 20 + f * 3, .16 * k * f, '255,170,80'); glow(p.x + 6, p.y + 5, 4, .35 * k * f, '255,230,170'); }
      else if (p.glow) for (const [x, y, r, a] of p.glow) { const f = czFlick(x, y); glow(x, y, r * (1 + f * .12), (a || .2) * .5 * k * f, '255,175,90'); }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (czOn('daylight') || czOn('vignette')) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (czOn('daylight') && !G.drive) {               // a honey cast over everything, and sun coming in from the top corner
      const k = (1 - n) * (Z.indoor ? .45 : 1);
      if (k > .02) {
        ctx.globalCompositeOperation = 'multiply';           // one pass: honey everywhere, paler where the sun comes in
        ctx.globalAlpha = k;
        CZ_DI.call(ctx, czSun(cv.width, cv.height), 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    if (czOn('vignette')) CZ_DI.call(ctx, czVignette(cv.width, cv.height), 0, 0);
    ctx.restore();
  }
};

// ------------------------------------------------------------------ storybook cards
const czCSS = document.createElement('style');
czCSS.textContent = `
#stage.cozy-ui .panel { background: linear-gradient(180deg, #fffbf2 0%, #fff3e0 100%); box-shadow: 0 3px 0 var(--ink), 0 10px 22px rgba(59,29,58,.22); }
#stage.cozy-ui #card, #stage.cozy-ui #reveal, #stage.cozy-ui #map, #stage.cozy-ui #sheet, #stage.cozy-ui #gift, #stage.cozy-ui #talk, #stage.cozy-ui #dm,
#stage.cozy-ui #catch, #stage.cozy-ui #loot, #stage.cozy-ui #iletter, #stage.cozy-ui #famcard { box-shadow: 0 5px 0 var(--ink), 0 16px 32px rgba(59,29,58,.28); }
#stage.cozy-ui .btn { background: linear-gradient(180deg, #6e3169 0%, #5b2657 100%); box-shadow: 0 3px 0 var(--ink), inset 0 2px 0 rgba(255,255,255,.16); }
#stage.cozy-ui .btn:active { box-shadow: 0 1px 0 var(--ink), inset 0 2px 0 rgba(255,255,255,.12); }
#stage.cozy-ui .round { background: radial-gradient(circle at 50% 35%, #fffdf6 0%, #fff1dc 100%); box-shadow: 0 3px 0 var(--ink), 0 8px 16px rgba(59,29,58,.2); }
#stage.cozy-ui #bubble { background: #fff8ec; color: var(--ink); border: 2.5px solid var(--ink); border-radius: 16px; margin-top: -10px; padding: 7px 13px 8px;
  font: 800 14px/18px Nunito, system-ui, sans-serif; box-shadow: 0 3px 0 rgba(59,29,58,.9), 0 10px 18px rgba(59,29,58,.22); }
#stage.cozy-ui #bubble::after { content: ''; position: absolute; left: calc(50% - 6px); bottom: -7.5px; width: 10px; height: 10px; background: #fff8ec;
  border-right: 2.5px solid var(--ink); border-bottom: 2.5px solid var(--ink); transform: rotate(45deg); border-bottom-right-radius: 3px; }
#cozy-fab { position: absolute; left: 14px; top: 70px; display: flex; align-items: center; gap: 5px; padding: 6px 11px 6px 9px; min-height: 36px;
  background: #fff6e8; color: var(--ink); border: 3px solid var(--ink); border-radius: 999px; box-shadow: 0 3px 0 var(--ink); font: 400 15px/18px 'Pixelify Sans', sans-serif; cursor: pointer; }
#cozy-fab .fl { color: #e0719c; font-size: 17px; }
#cozy-fab.off .fl { color: #b9a4b4; }
#cozy-panel { position: absolute; left: 12px; top: 114px; z-index: 61; width: 262px; max-height: calc(100% - 214px); overflow-y: auto; padding: 12px 12px 12px;
  border-radius: 18px; box-shadow: 0 5px 0 var(--ink), 0 16px 30px rgba(59,29,58,.3); -webkit-overflow-scrolling: touch; }
#cozy-panel.shut { display: none; }
#cozy-panel .czh { display: flex; align-items: center; justify-content: space-between; margin: 0 2px 8px; }
#cozy-panel .czh b { font: 400 19px/22px 'Pixelify Sans', sans-serif; }
#cozy-panel .czh button { width: 32px; height: 32px; border: 2px solid var(--ink); border-radius: 50%; background: #fde3c8; font: 400 18px/1 'Pixelify Sans', sans-serif; color: var(--ink); cursor: pointer; }
#cozy-panel .czall { display: flex; gap: 6px; margin-bottom: 8px; }
#cozy-panel .czall button, #cozy-panel .czchips button { flex: 1; min-height: 32px; border: 2px solid var(--ink); border-radius: 10px; background: #fffdf7; color: var(--ink); font: 400 13px/16px 'Pixelify Sans', sans-serif; cursor: pointer; }
#cozy-panel .czchips { display: flex; gap: 5px; margin: -2px 0 6px 8px; }
#cozy-panel .czchips button.on { background: #ffd6e4; border-color: #c2477a; }
#cozy-panel .czrow { display: flex; align-items: center; gap: 10px; width: 100%; margin: 0 0 4px; padding: 4px 8px; text-align: left; background: #fffdf7; border: 2px solid #e2c9b8; border-radius: 12px; color: var(--ink); cursor: pointer; font: inherit; }
#cozy-panel .czrow b { display: block; font: 800 14px/17px Nunito, system-ui, sans-serif; }
#cozy-panel .czrow small { display: block; font: 700 11px/13px Nunito, system-ui, sans-serif; color: var(--muted); }
#cozy-panel .czrow .sw { flex: none; position: relative; width: 38px; height: 22px; margin-left: auto; border-radius: 11px; background: #d9c3b4; border: 2px solid var(--ink); }
#cozy-panel .czrow .sw::after { content: ''; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; border: 2px solid var(--ink); box-sizing: border-box; transition: left .15s; }
#cozy-panel .czrow.on .sw { background: #f0709c; }
#cozy-panel .czrow.on .sw::after { left: 18px; }
#cozy-panel .czsec { margin: 8px 4px 4px; font: 400 12px/14px 'Pixelify Sans', sans-serif; letter-spacing: .08em; color: var(--rose); text-transform: uppercase; }
#cozy-hold { width: 100%; margin-top: 8px; }
#cozy-panel .cznote { margin: 8px 4px 0; font: 700 11.5px/15px Nunito, system-ui, sans-serif; color: var(--muted); }
`;
document.head.appendChild(czCSS);

// ------------------------------------------------------------------ sound: soft boops, chimes, babble, and a music-box waltz (an original tune)
const CZA = {ac: null, out: null, sfx: null, mus: null, timer: 0, idx: 0, loop0: 0, lastHeart: 0, lastLoot: 0, lastBubble: '', lastBubbleT: -9};
const czMidi = m => 440 * Math.pow(2, (m - 69) / 12);
function czAudio() {
  if (CZA.ac) return CZA.ac;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ac = CZA.ac = new AC();
  CZA.out = ac.createGain(); CZA.out.gain.value = .9; CZA.out.connect(ac.destination);
  CZA.sfx = ac.createGain(); CZA.sfx.gain.value = .8; CZA.sfx.connect(CZA.out);
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
  CZA.mus = ac.createGain(); CZA.mus.gain.value = 0; CZA.mus.connect(lp); lp.connect(CZA.out);
  const dl = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain();     // a little room around the music box
  dl.delayTime.value = .29; fb.gain.value = .28; wet.gain.value = .22;
  lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(CZA.out);
  return ac;
}
const czLive = () => CZA.ac && CZA.ac.state === 'running';
function czUnlock() {
  const ac = czAudio();
  if (!ac) return;
  if (ac.state !== 'running') ac.resume().then(czMusicSync, () => {});
  else czMusicSync();
}
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, czUnlock, true));
// one voice: a few sine partials with a quick attack and a long ring
function czNote(bus, f, t0, dur, vol, partials, type = 'sine') {
  const ac = CZA.ac, g = ac.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + .006);
  g.gain.exponentialRampToValueAtTime(vol * .35, t0 + Math.min(.25, dur * .3));
  g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  g.connect(bus);
  for (const [mul, amp] of partials) {
    const o = ac.createOscillator(), pg = ac.createGain();
    o.type = type; o.frequency.value = f * mul; pg.gain.value = amp;
    o.connect(pg); pg.connect(g); o.start(t0); o.stop(t0 + dur + .05);
  }
}
const CZ_BOX = [[1, 1], [2, .28], [4.02, .07]];          // a music-box tine
const CZ_KAL = [[1, 1], [3, .12], [5.4, .05]];           // a kalimba
function czBoop(f0, f1, dur, vol, type = 'sine') {
  const ac = CZA.ac, t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(CZA.sfx); o.start(t); o.stop(t + dur + .02);
}
const CZ_PENTA = [72, 74, 77, 79, 81, 84];
function czSfx(kind, arg) {
  if (!CZ.f.sfx || !czLive()) return;
  const t = CZA.ac.currentTime;
  if (kind === 'tap') czBoop(640, 380, .11, .07);
  else if (kind === 'button') { const m = CZ_PENTA[Math.floor(Math.random() * 4) + 1]; czBoop(czMidi(m), czMidi(m + 2), .09, .05, 'triangle'); }
  else if (kind === 'card') { czNote(CZA.sfx, czMidi(84), t, .9, .05, CZ_BOX); czNote(CZA.sfx, czMidi(89), t + .09, 1.1, .045, CZ_BOX); }
  else if (kind === 'toast') czNote(CZA.sfx, czMidi(88), t, .8, .035, CZ_BOX);
  else if (kind === 'heart') {
    if (t - CZA.lastHeart < .35) return;
    CZA.lastHeart = t;
    [72, 77, 81].forEach((m, i) => czNote(CZA.sfx, czMidi(m), t + i * .075, .7, .06, CZ_KAL));
  } else if (kind === 'loot') {
    if (t - CZA.lastLoot < .5) return;
    CZA.lastLoot = t;
    [77, 81, 84, 89].forEach((m, i) => czNote(CZA.sfx, czMidi(m), t + i * .06, .8, .042, CZ_BOX));
  } else if (kind === 'babble') {                     // soft blips in a voice of its own, from the words themselves
    let hsh = 0;
    for (const ch of arg) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
    const base = 1 + hsh % 3, n = Math.min(12, Math.ceil(arg.replace(/\s+/g, '').length / 3));
    for (let i = 0; i < n; i++) {
      const m = CZ_PENTA[Math.min(5, Math.max(0, base + Math.floor(Math.random() * 3) - 1))] - 12, at = t + i * .062;
      const o = CZA.ac.createOscillator(), g = CZA.ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(czMidi(m), at); o.frequency.linearRampToValueAtTime(czMidi(m) * 1.06, at + .04);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.032, at + .006); g.gain.exponentialRampToValueAtTime(.0001, at + .05);
      o.connect(g); g.connect(CZA.sfx); o.start(at); o.stop(at + .06);
    }
  }
}
// "Lanterns on the Lane": a waltz in F, 92 to the minute. [midi, beats] for each bar's melody; bass and chord for each bar.
const CZ_TUNE = [
  [[72, 1], [69, 1], [72, 1]], [[79, 2], [76, 1]], [[77, 1], [76, 1], [74, 1]], [[74, 3]],
  [[72, 1], [69, 1], [72, 1]], [[79, 1], [81, 1], [79, 1]], [[77, 1.5], [76, .5], [74, 1]], [[72, 3]],
  [[74, 1], [77, 1], [81, 1]], [[79, 1.5], [76, .5], [72, 1]], [[74, 1], [77, 1], [82, 1]], [[81, 3]],
  [[79, 1], [77, 1], [74, 1]], [[76, 1], [74, 1], [72, 1]], [[77, 1.5], [76, .5], [72, 1]], [[77, 3]],
];
const CZ_CHORDS = [[53, [57, 60]], [52, [55, 60]], [50, [57, 62]], [46, [58, 62]], [53, [57, 60]], [48, [55, 64]], [46, [58, 62]], [48, [55, 64]],
                   [50, [57, 62]], [45, [60, 64]], [46, [58, 62]], [53, [57, 60]], [43, [58, 62]], [48, [55, 64]], [53, [57, 60]], [53, [57, 65]]];
const CZ_BEAT = 60 / 92, CZ_BARS = CZ_TUNE.length;
const CZ_EV = (() => {
  const ev = [];
  CZ_TUNE.forEach((bar, b) => {
    let at = b * 3;
    for (const [m, len] of bar) { ev.push({at, m, len, v: 'mel'}); at += len; }
    const [root, ch] = CZ_CHORDS[b];
    ev.push({at: b * 3, m: root, len: 2, v: 'bass'});
    for (const k of [1, 2]) for (const m of ch) ev.push({at: b * 3 + k, m, len: 1, v: 'ch'});
  });
  return ev.sort((a, b) => a.at - b.at);
})();
function czMusicTick() {
  const ac = CZA.ac;
  if (!ac || ac.state !== 'running') return;
  while (true) {
    const e = CZ_EV[CZA.idx], when = CZA.loop0 + e.at * CZ_BEAT;
    if (when > ac.currentTime + .3) break;
    if (when > ac.currentTime - .05) {
      const hum = (Math.random() - .5) * .012, dur = Math.max(.5, e.len * CZ_BEAT * 1.6);
      if (e.v === 'mel') czNote(CZA.mus, czMidi(e.m), when + hum, dur + .6, .1 * (.9 + Math.random() * .2), CZ_BOX);
      else if (e.v === 'bass') czNote(CZA.mus, czMidi(e.m), when, e.len * CZ_BEAT * 1.4, .085, [[1, 1], [2, .15]], 'triangle');
      else czNote(CZA.mus, czMidi(e.m), when + hum, e.len * CZ_BEAT * 1.2, .028, CZ_BOX);
    }
    CZA.idx++;
    if (CZA.idx >= CZ_EV.length) { CZA.idx = 0; CZA.loop0 += CZ_BARS * 3 * CZ_BEAT + CZ_BEAT; }   // a beat's breath between rounds
  }
}
function czMusicSync() {
  const ac = CZA.ac;
  if (!ac || ac.state !== 'running') return;
  const want = CZ.f.music && !document.hidden, t = ac.currentTime;
  if (want && !CZA.timer) {
    CZA.idx = 0; CZA.loop0 = t + .25;
    CZA.mus.gain.cancelScheduledValues(t); CZA.mus.gain.setValueAtTime(CZA.mus.gain.value, t); CZA.mus.gain.linearRampToValueAtTime(.55, t + 1.5);
    CZA.timer = setInterval(czMusicTick, 60);
    czMusicTick();
  } else if (!want && CZA.timer) {
    clearInterval(CZA.timer); CZA.timer = 0;
    CZA.mus.gain.cancelScheduledValues(t); CZA.mus.gain.setValueAtTime(CZA.mus.gain.value, t); CZA.mus.gain.linearRampToValueAtTime(0, t + .4);
  }
}
document.addEventListener('visibilitychange', () => {
  if (!CZA.ac) return;
  if (document.hidden) { CZA.ac.suspend(); if (CZA.timer) { clearInterval(CZA.timer); CZA.timer = 0; } }
  else CZA.ac.resume().then(czMusicSync, () => {});
});
// where the sounds come from in the game
const czTapWorld0 = tapWorld, czBubble0 = bubble, czShow0 = show, czGain0 = gain;
tapWorld = function (x, y) { czSfx('tap'); return czTapWorld0(x, y); };
bubble = function (text, x, y, secs) {
  if (text && (text !== CZA.lastBubble || G.t - CZA.lastBubbleT > 1)) czSfx('babble', String(text));
  CZA.lastBubble = text; CZA.lastBubbleT = G.t;
  return czBubble0(text, x, y, secs);
};
const CZ_CARDS = new Set(['card', 'reveal', 'gift', 'sheet', 'famcard', 'loot', 'talk', 'catch', 'map', 'dm', 'iletter']);
show = function (el, on) {
  const e = typeof el === 'string' ? $(el) : el;
  if (on && e && e.classList.contains('hide') && !(ui.get(e) && ui.get(e).on)) {
    if (CZ_CARDS.has(e.id)) czSfx('card');
    else if (e.id === 'toast') czSfx('toast');
  }
  return czShow0(el, on);
};
gain = function (item, n, wx, wy) { czSfx('loot'); return czGain0(item, n, wx, wy); };
stage.addEventListener('pointerdown', e => {
  if (e.target.closest('button, .btn, .round, .mplace, .need.tap, .pick, .slot')) czSfx('button');
}, true);

// ------------------------------------------------------------------ the panel
const czGroups = [['Look', ['outline', 'palette', 'shadow']], ['Motion', ['squash', 'fluff', 'sparkle']], ['Light', ['daylight', 'vignette', 'flicker']], ['Cards & sound', ['ui', 'sfx', 'music']]];
const czFab = document.createElement('button'), czPanel = document.createElement('div');
czFab.id = 'cozy-fab'; czFab.innerHTML = '<span class="fl">✿</span>Cozy';
czPanel.id = 'cozy-panel'; czPanel.className = 'panel shut';
czPanel.innerHTML = `<div class="czh"><b>Cozy preview</b><button id="cz-x" aria-label="Close">×</button></div>
<div class="czall"><button data-all="1">All on</button><button data-all="0">All off</button></div>` +
  czGroups.map(([g, ks]) => `<div class="czsec">${g}</div>` + ks.map(k => `<button class="czrow" data-k="${k}"><span><b>${CZ_NAMES[k][0]}</b><small>${CZ_NAMES[k][1]}</small></span><i class="sw"></i></button>` +
    (k === 'outline' ? '<div class="czchips"><button data-style="tint">Tinted</button><button data-style="brown">Brown</button><button data-style="plum">Plum</button></div>' : '')).join('')).join('') +
  `<button id="cozy-hold" class="btn">Hold to compare</button><p class="cznote">Hold the button to see the game as it is now. Sound starts after your first tap.</p>`;
stage.appendChild(czPanel); $('#hud').after(czFab);              // under every card and sheet, which cover it
if (new URLSearchParams(location.search).get('cozypanel') === '0') czFab.style.display = 'none';
czPanel.addEventListener('pointerdown', e => e.stopPropagation());
czFab.addEventListener('click', () => czPanel.classList.toggle('shut'));
czPanel.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'cz-x') czPanel.classList.add('shut');
  else if (b.dataset.all) CZ_KEYS.forEach(k => { CZ.f[k] = b.dataset.all === '1'; });
  else if (b.dataset.style) { CZ.f.style = b.dataset.style; CZ.f.outline = true; }
  else if (b.dataset.k) CZ.f[b.dataset.k] = !CZ.f[b.dataset.k];
  czApply();
});
const czHold = czPanel.querySelector('#cozy-hold');
const czHoldOn = on => e => { if (e.cancelable) e.preventDefault(); if (CZ.hold !== on) { CZ.hold = on; czApply(); } };
czHold.addEventListener('pointerdown', czHoldOn(true));
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => czHold.addEventListener(ev, czHoldOn(false)));
czHold.addEventListener('contextmenu', e => e.preventDefault());
function czApply() {
  stage.classList.toggle('cozy-ui', czOn('ui'));
  czPanel.querySelectorAll('.czrow').forEach(r => r.classList.toggle('on', !!CZ.f[r.dataset.k]));
  czPanel.querySelectorAll('.czchips button').forEach(b => b.classList.toggle('on', CZ.f.outline && b.dataset.style === CZ.f.style));
  czFab.classList.toggle('off', !CZ_KEYS.some(k => CZ.f[k]));
  czHold.textContent = CZ.hold ? 'Showing the game today' : 'Hold to compare';
  if (!CZ.hold) try { localStorage.setItem(CZ_STORE, JSON.stringify(CZ.f)); } catch (e) {}
  czIconsAll();
  czMusicSync();
}
czApply();
window.COZY = {flags: CZ.f, set(f) { Object.assign(CZ.f, f); czApply(); }, hold(on) { CZ.hold = !!on; czApply(); }, keys: CZ_KEYS};
