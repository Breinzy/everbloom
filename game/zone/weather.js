'use strict';
// Weather: it changes with the time of day, three times a day (morning 5am
// to noon, afternoon noon to 6pm, night 6pm to 5am), and it's worked out from
// the date, so it's the same whenever she looks and nothing needs saving.
// Each spell has a fair chance of carrying on from the one before; fog
// likes mornings, storms like evenings, and snow only falls in winter.
// Tap the clock for today's forecast. Rain waters the garden for her.
// Loaded after game.js, farm.js and town.js; they all share the page's globals.
//
// ?weather=<kind>  fixes the weather (sunny cloudy rain storm fog snow); so does EB.weather(kind)

const WEATHERS = {
  sunny:  {name: 'Sunny', night: 'Clear', icon: 'sun', nightIcon: 'moon', tint: [255, 255, 255], wind: 1},
  cloudy: {name: 'Cloudy', icon: 'w_cloud', tint: [226, 228, 238], wind: 1.2},
  rain:   {name: 'Rain', icon: 'w_rain', tint: [198, 206, 226], wind: 1.5},
  storm:  {name: 'Storm', icon: 'w_storm', tint: [158, 164, 196], wind: 2.4},
  fog:    {name: 'Fog', icon: 'w_fog', tint: [240, 240, 246], wind: .6},
  snow:   {name: 'Snow', icon: 'w_snow', tint: [228, 234, 248], wind: .8},
};
const PARTS = ['morning', 'afternoon', 'night'];
const SEASON_ODDS = {
  winter: {sunny: 30, cloudy: 24, rain: 8, storm: 3, fog: 14, snow: 21},
  spring: {sunny: 38, cloudy: 22, rain: 22, storm: 6, fog: 12},
  summer: {sunny: 52, cloudy: 14, rain: 12, storm: 14, fog: 8},
  autumn: {sunny: 30, cloudy: 26, rain: 20, storm: 8, fog: 16},
};
const PART_ODDS = [{fog: 2.2, storm: .4}, {fog: .3, storm: 1.2}, {fog: 1, storm: 1.5}];
const seasonOf = m => m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
let wxFixed = WEATHERS[PARAMS.get('weather')] ? PARAMS.get('weather') : null;

// the spell a moment falls in: three a day, and the small hours belong to the night before
function partOf(ms = clockNow()) { const h = new Date(ms).getHours(); return h < 5 || h >= 18 ? 2 : h < 12 ? 0 : 1; }
function spellOf(ms = clockNow()) {
  const d = new Date(ms);
  if (d.getHours() < 5) d.setDate(d.getDate() - 1);
  d.setHours(12, 0, 0, 0);
  return Math.floor(d.getTime() / 864e5) * 3 + partOf(ms);
}
function rollWeather(b) {
  const part = b % 3, month = new Date(Math.floor(b / 3) * 864e5 + 432e5).getMonth();
  const odds = {...SEASON_ODDS[seasonOf(month)]};
  for (const [k, m] of Object.entries(PART_ODDS[part])) if (odds[k]) odds[k] *= m;
  let r = (hashStr('weather' + b) % 10007) / 10007 * Object.values(odds).reduce((a, v) => a + v, 0);
  for (const [k, v] of Object.entries(odds)) if ((r -= v) < 0) return k;
  return 'sunny';
}
function weatherOf(b, depth = 0) {
  if (depth < 3 && hashStr('stays' + b) % 100 < 38) {
    const before = weatherOf(b - 1, depth + 1), part = b % 3;
    const month = new Date(Math.floor(b / 3) * 864e5 + 432e5).getMonth();
    if (!(before === 'fog' && part === 1) && !(before === 'snow' && seasonOf(month) !== 'winter')) return before;
  }
  return rollWeather(b);
}
let wxHere = w => w;                                       // a place with weather of its own, for a day or two (christmas.js)
const weatherNow = () => wxFixed || wxHere(weatherOf(spellOf()));
const raining = () => ['rain', 'storm'].includes(weatherNow());
const wetOut = () => ['rain', 'storm', 'snow'].includes(weatherNow());
function weatherName(w, nightTime) { return nightTime && WEATHERS[w].night ? WEATHERS[w].night : WEATHERS[w].name; }
function weatherIcon(w = weatherNow()) { return w === 'sunny' && night() ? WEATHERS.sunny.nightIcon : WEATHERS[w].icon; }

// today's forecast, for the clock and for Bram
function forecast() {
  const b0 = spellOf() - partOf();
  return PARTS.map((p, i) => ({part: p, w: wxFixed || wxHere(weatherOf(b0 + i))}));
}
function forecastLine() {
  const now = partOf();
  return forecast().map((f, i) => `${i === now ? 'Now' : f.part[0].toUpperCase() + f.part.slice(1)}: ${weatherName(f.w, i === 2).toLowerCase()}`).join(' · ');
}
// a second tap on the clock (or a tap on the forecast, or anywhere) puts it away
function showForecast() {
  if (G.toastKind === 'forecast' && uiOn('#toast')) { hideToast(); return; }
  save.tut.forecast = 1;
  const w = weatherNow();
  toast(`${weatherName(w, night())} ${partOf() === 2 ? 'tonight' : 'today'}`, forecastLine(), weatherIcon(w));
  G.toastKind = 'forecast';
}
$('#clock').addEventListener('click', showForecast);

// ------------------------------------------------------------------ rain waters the garden
let wxAcc = 0, wxLast = null;
function weatherTick(dt) {
  const w = weatherNow();
  G.wind += ((WEATHERS[w].wind || 1) - G.wind) * Math.min(1, dt * .5);
  if (w !== wxLast) { wxLast = w; G.wxAt = G.t; }
  wxAcc += dt;
  if (wxAcc < .5 || !save) return;
  wxAcc = 0;
  if (!raining()) return;
  let n = 0;
  save.beds.forEach((b, i) => { if (b && isOpen(i) && bedState(b) === 'thirsty') { soak(b); n++; } });
  if (n) {
    persist();
    const key = 'rain' + spellOf();
    if (G.zone === 'home' && save.tut.rained !== key) {
      save.tut.rained = key; persist();
      toast('The rain is watering your garden', 'Every thirsty bed gets a drink. One less job!', 'w_rain');
    }
  }
}

// ------------------------------------------------------------------ what it looks like
const wxRand = (k, s) => { let h = (k * 2654435761 + s * 40503) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
let fogBlob = null, shadowBlob = null, DROPS = {};
function softBlob(w, h, rgb, a) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x + .5 - w / 2) / (w / 2), dy = (y + .5 - h / 2) / (h / 2), d = dx * dx + dy * dy;
    if (d >= 1) continue;
    const k = Math.round((1 - d) * 4) / 4;           // in steps, like the rest of the art
    img.data.set([rgb[0], rgb[1], rgb[2], Math.round(255 * a * k)], (y * w + x) * 4);
  }
  g.putImageData(img, 0, 0);
  return c;
}
// one raindrop, drawn once and stamped: a bright streak, with a soft blue shadow on its right so it shows on light grass and dark water alike
function dropPic(storm) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 4; c.height = storm ? 8 : 6;
  for (const [col, dx] of [['rgba(70,96,150,.32)', 1], ['rgba(226,240,255,.85)', 0]]) { g.fillStyle = col; g.fillRect(2 + dx, 0, 1, 3); g.fillRect(1 + dx, 3, 1, 3); if (storm) g.fillRect(dx, 6, 1, 2); }
  return c;
}
function weatherTint() { return WEATHERS[weatherNow()].tint; }
// before the sky: things that the dusk should darken too
function drawWeather(t) {
  const w = weatherNow();
  if (w === 'cloudy' || w === 'rain' || w === 'storm') {     // cloud shadows sailing over the ground
    shadowBlob = shadowBlob || softBlob(150, 64, [30, 40, 70], .16);
    for (let k = 0; k < 5; k++) {
      const x = ((k * 211 + t * (w === 'storm' ? 14 : 7)) % (W + 300)) - 150, y = (k * 337) % Math.max(1, H) - 32;
      if (inView(x + 75, y + 32, 120)) ctx.drawImage(shadowBlob, Math.round(x), Math.round(y));
    }
  }
  if (w === 'rain' || w === 'storm') {
    const storm = w === 'storm', n = Math.round((storm ? 150 : 90) * VIEWK), vy = storm ? 240 : 170, vx = storm ? -80 : -40;
    const pic = DROPS[w] = DROPS[w] || dropPic(storm);
    for (let k = 0; k < n; k++) {
      const sp = .8 + wxRand(k, 1) * .4, life = (VH + 40) / (vy * sp);
      const ph = (t / life + wxRand(k, 2)) % 1, cyc = Math.floor(t / life + wxRand(k, 2));
      ctx.drawImage(pic, q(cam.x + wxRand(k, 3 + cyc) * (VW + 60) - 20 + vx * sp * ph * life) - 2, q(cam.y - 20 + ph * (VH + 40)));
    }
    ctx.fillStyle = 'rgba(230,242,255,.8)';
    for (let k = 0; k < Math.round((storm ? 26 : 14) * VIEWK); k++) {           // splashes where the drops land
      const ph = (t * 1.6 + wxRand(k, 9)) % 1, cyc = Math.floor(t * 1.6 + wxRand(k, 9));
      if (ph > .22) continue;
      const x = Math.round(cam.x + wxRand(k, 10 + cyc) * VW), y = Math.round(cam.y + 40 + wxRand(k, 20 + cyc) * (VH - 80));
      const r = ph < .11 ? 1 : 2;
      ctx.fillRect(x - r, y - (ph < .11 ? 1 : 0), 1, 1); ctx.fillRect(x + r, y - (ph < .11 ? 1 : 0), 1, 1);
    }
    if (Z.pond && Math.floor((t - G.dt) / .45) !== Math.floor(t / .45)) {      // and rings on the pond
      const g = Z.pond.glints[Math.floor(wxRand(Math.floor(t / .45), 5) * Z.pond.glints.length)];
      rings.push({x: g[0], y: g[1], t});
    }
  }
  if (w === 'snow') {                                          // a few flakes, drifting, and that's all
    ctx.fillStyle = '#ffffff';
    for (let k = 0, n = Math.round(16 * VIEWK); k < n; k++) {
      const sp = 10 + wxRand(k, 1) * 12, life = (VH + 20) / sp, ph = (t / life + wxRand(k, 2)) % 1;
      const cyc = Math.floor(t / life + wxRand(k, 2));
      const x = cam.x + wxRand(k, 3 + cyc) * (VW + 20) - 10 + Math.sin(t * (.6 + wxRand(k, 4)) + k) * 4, y = cam.y - 10 + ph * (VH + 20);
      const big = k % 3 ? 1 : 2; ctx.fillRect(q(x), q(y), big, big);
    }
  }
  if (w === 'fog') {
    fogBlob = fogBlob || softBlob(220, 70, [244, 246, 250], .55);
    ctx.fillStyle = 'rgba(240,242,248,.22)';
    ctx.fillRect(cam.x - 2, cam.y - 2, VW + 4, VH + 4);
    for (let k = 0, n = Math.round(7 * VW / 195); k < n; k++) {
      const x = cam.x + ((k * 97 + t * (3 + k % 3)) % (VW + 220)) - 220, y = cam.y + (k * 61) % VH - 20;
      ctx.drawImage(fogBlob, Math.round(x), Math.round(y));
    }
  }
}
// after the sky: lightning lights up everything, night or not
function drawWeatherOver(t) {
  if (weatherNow() !== 'storm') return;
  const win = Math.floor(t / 9), at = win * 9 + 2 + wxRand(win, 7) * 5, k = t - at;
  let a = 0;
  if (k > 0 && k < .1) a = .42; else if (k > .18 && k < .26) a = .28; else if (k >= .26 && k < .6) a = .28 * (1 - (k - .26) / .34);
  if (a <= 0) return;
  ctx.fillStyle = `rgba(240,244,255,${a})`;
  ctx.fillRect(cam.x - 2, cam.y - 2, VW + 4, VH + 4);
}

window.EB.weather = kind => { wxFixed = WEATHERS[kind] ? kind : null; return weatherNow(); };
