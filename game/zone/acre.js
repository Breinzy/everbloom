'use strict';
// The Long Acre: the land behind the farmhouse, through the gate in the trees. It was Hazel's
// once, and it's all gone to brambles. Felix has it on his books, and she can buy it back from him,
// a piece at a time, at the signpost by each one:
//
//   The flower field    sown with a fingertip, any colours she likes; bunches to order   (acreflowers.js)
//   The orchard         Yuuki, a basket, and whatever comes down                         (acrefruit.js)
//   Her own pond        the fish she puts in it stay, and she can fish it any time       (acrepond.js)
//   The show ring       jumping rounds, for anybody she's got, and rosettes to win       (acrering.js)
//
// The green in the middle is hers from the start, and she can put decorations anywhere that's clear.
//
// save.acre: {got: {plot: day}, …and what each of them keeps}
// Loaded after glassout.js and before decor.js (so her decorations keep clear of the gate).

const PLOTS = {
  flowers: {t: 'The Flower Field', c: 1500, say: 'Sow it with your finger, in any colours you like. Pick bunches for the neighbours, too. They pay well for a nice bunch.', next: 'Tap the earth, and draw something in flowers.'},
  orchard: {t: 'The Orchard', c: 2500, say: 'Six old fruit trees that want a good shake. Yuuki’s bringing the basket.', next: 'Tap a tree, and see what Yuuki can catch.'},
  pond: {t: 'Your Own Pond', c: 3500, say: 'Put in the fish you catch, and here they’ll stay. Fish for them whenever you like, whatever the weather.', next: 'Tap the bucket to put your first fish in.'},
  ring: {t: 'The Show Ring', c: 5000, say: 'Jumps, a judge, and a crowd that claps at everything. Take any of your animals round, and win some rosettes.', next: 'Tap the ring, and pick who’s jumping.'},
};
const PLOT_IDS = Object.keys(PLOTS);
const ACRE_FROM = 3;                                                       // how many she's rescued before the gate turns up
const ACRE_GATE = [330, 66], ACRE_ROUND = [272, 30, 390, 92];              // on the ranch: the middle of it, and the room it needs
const AC = {sheet: null, img: null, j: null, plots: null, asked: 0, own: null, buy: null, taps: {}, pics: {}, enter: []};
const inAcre = () => G.zone === 'longacre';
const acreS = () => { const a = save.acre || (save.acre = {}); a.got = a.got || {}; return a; };
const acreOpen = () => !!save && !G.intro && save.rescued.length >= ACRE_FROM;
const plotMine = k => !!(save && save.acre && save.acre.got && save.acre.got[k]);
const plotAt = (x, y) => { const P = zones.longacre.Z.plots; return PLOT_IDS.find(k => { const [x0, y0, x1, y1] = P[k].box; return x > x0 && x < x1 && y > y0 - 6 && y < y1; }); };
artSheet('acre', ['wild/acre.png', 'wild/acre.json'], (i, j) => {
  AC.sheet = SHEETS.push(i) - 1; AC.img = i;
  if (typeof cuEdges === 'function') cuEdges(j, AC.sheet);
  AC.j = j;
  if (typeof save !== 'undefined' && save && !G.intro && G.zone === 'home') refreshHome();
  if (typeof save !== 'undefined' && save && inAcre()) acreSprites(zones.longacre);
});
function acreSprites(zs) { if (AC.j && zs) for (const n in AC.j) zs.Z.sprites[n] = AC.j[n].concat(AC.sheet); }
// one picture off its sheet, at the feet: (x, y) the middle of its bottom row
function acSprite(name, x, y, {flip = false, k = 1, a = 1, rot = 0, sy = 1} = {}) {
  const r = AC.j && AC.j[name];
  if (!r) return;
  const [sx, sY, w, h] = r;
  ctx.save();
  if (a < 1) ctx.globalAlpha *= a;
  ctx.translate(q(x), q(y));
  if (rot) ctx.rotate(rot);
  if (flip || k !== 1 || sy !== 1) ctx.scale((flip ? -1 : 1) * k, k * sy);
  ctx.drawImage(AC.img, sx, sY, w, h, rot ? -w / 2 : -Math.floor(w / 2), rot ? -h / 2 : -h, w, h);
  ctx.restore();
}

// ------------------------------------------------------------------ the gate, behind the farmhouse
const _homeLayersAC = homeLayers;
homeLayers = function (zs) {
  _homeLayersAC(zs);
  if (!AC.j || !acreOpen()) return;
  acreSprites(zs);
  if (SNOW.on) {                                                           // the ranch has snow on it: so has this
    if (AC.white === undefined) AC.white = SHEETS.push(snowSheet(AC.img, {la_out: AC.j.la_out}, [AC.j.la_lane])) - 1;
    for (const n of ['la_out', 'la_lane']) zs.Z.sprites[n] = AC.j[n].concat(AC.white);
  }
  const [gx, gy] = ACRE_GATE, w = AC.j.la_out[2], x0 = gx - (w >> 1);
  if (!zs.Z.exits.some(e => e.to === 'longacre')) {
    zs.Z.exits.push({box: [gx - 14, 0, gx + 14, 38], to: 'longacre', entry: 'gate', name: 'The Long Acre'});
    zs.Z.entries.acre = {witch: [gx, gy + 14], pup: [gx + 15, gy + 20], dir: 'down'};
    zs.Z.spots.push({id: 'acregate', at: [gx, gy - 34], r: 34, stand: [gx, 34], face: 'up', go: {to: 'longacre', entry: 'gate'}, text: 'The Long Acre.'});
  }
  zs.props = zs.props.filter(p => !(p.x + 6 > x0 && p.x < x0 + w && p.base > 40 && p.base < gy + 12 && /^(fern|grass|flower|rock|shroom)/.test(p.sprite)))
    .concat({sprite: 'la_lane', x: gx - 36, y: 0, base: 1, alpha: 1, acre: true}, {sprite: 'la_out', x: x0, y: gy - AC.j.la_out[3] + 3, base: gy, alpha: 1, acre: true});
  const set = (a, b, c, d, v) => { for (let y = Math.floor(b / zs.C); y * zs.C < d; y++) for (let x = Math.floor(a / zs.C); x * zs.C < c; x++) if (y >= 0) zs.solid[y * zs.GW + x] = v; };
  set(gx - 18, 0, gx + 18, 60, 0);
  set(x0, gy - 6, x0 + 25, gy, 1); set(x0 + w - 25, gy - 6, x0 + w, gy, 1);
};

// ------------------------------------------------------------------ the land, as much of it as is hers
function acrePlots() {                                                     // the picture of each piece, cleared (asked for the first time she's there)
  if (AC.plots || AC.asked) return !!AC.plots;
  AC.asked = 1;
  getAgain('zones/longacre/ground_plots.png').then(i => { AC.plots = i; AC.own = null; if (save && inAcre()) acreAgain(); }).catch(e => { console.warn(e); AC.asked = 0; });
  return false;
}
function acreLayer() {
  const zs = zones.longacre;
  if (!zs) return;
  if (!zs.first) { zs.first = {ground: zs.ground, props: zs.Z.props, grid: zs.Z.grid, water: zs.Z.water, spots: zs.Z.spots.slice()}; zs.Z.grid0 = zs.Z.grid; }
  const mine = PLOT_IDS.filter(plotMine), key = mine.join() + (AC.plots ? 1 : 0);
  if (AC.own === key) return;
  acrePlots();
  const f = zs.first, P = zs.Z.plots, inBox = (k, x, y) => { const [x0, y0, x1, y1] = P[k].box; return x >= x0 - 2 && x < x1 + 2 && y >= y0 - 8 && y < y1 + 2; };
  if (mine.length && AC.plots) {
    const c = document.createElement('canvas'); c.width = zs.Z.size[0]; c.height = zs.Z.size[1];
    const g = c.getContext('2d'); g.drawImage(f.ground, 0, 0);
    for (const k of mine) { const [sx, sy, w, h] = P[k].cut, [x, y] = P[k].at; g.drawImage(AC.plots, sx, sy, w, h, x, y, w, h); }
    zs.ground = c;
  } else zs.ground = f.ground;
  zs.solid = new Uint8Array(zs.GW * zs.GH);
  for (let y = 0; y < zs.GH; y++) for (let x = 0; x < zs.GW; x++) {
    const px = (x + .5) * zs.C, py = (y + .5) * zs.C, k = PLOT_IDS.find(k => inBox(k, px, py));
    zs.solid[y * zs.GW + x] = (k && mine.includes(k) ? zs.Z.gridOwn : f.grid)[y][x] === '1' ? 1 : 0;
  }
  zs.dcOn = null; zs.dcSet = [];
  zs.Z.water = mine.includes('pond') ? f.water : f.water.map(r => '.'.repeat(r.length));
  zs.props = f.props.concat(...PLOT_IDS.map(k => (mine.includes(k) ? P[k].own : P[k].wild).map(p => ({...p, plot: k})))).map(p => ({...p, alpha: 1}));
  zs.Z.areas = [['The Long Acre']]; zs.Z.areaBoxes = mine.map(k => [...P[k].box, PLOTS[k].t]);
  zs.Z.spots = f.spots.concat(PLOT_IDS.filter(k => !mine.includes(k)).map(k => ({id: 'plot_' + k, plot: k, at: [P[k].sign[0], P[k].sign[1] - 12], r: 22, stand: P[k].stand, face: P[k].sign[0] < P[k].stand[0] ? 'left' : 'right', text: PLOTS[k].t})));
  AC.own = key;
}
const _useZoneAC = useZone;
useZone = function (id) {
  if (id === 'longacre') { acreLayer(); acreSprites(zones.longacre); if (typeof dcLay === 'function') dcLay(id); }
  _useZoneAC(id);
  if (id === 'longacre') for (const f of AC.enter) f();
};
function acreAgain() {                                                     // something's changed, with her standing in it
  const at = [witch.x, witch.y];
  acreLayer(); dcLay('longacre'); useZone('longacre');
  if (!free(...at)) { const n = nearestFree(...at); if (n) [witch.x, witch.y] = n; }
}

// ------------------------------------------------------------------ the signposts
// a little look at what it'd be: the real thing, cleared and planted
function plotPic(k) {
  if (AC.pics[k]) return AC.pics[k];
  const zs = zones.longacre, P = zs.Z.plots[k], [x0, y0, x1] = P.box, w = x1 - x0, h = 150, top = y0 - (k === 'pond' || k === 'flowers' ? 4 : 0);
  if (!AC.plots || !AC.j) return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(zs.first.ground, x0, top, w, h, 0, 0, w, h);
  g.drawImage(AC.plots, ...P.cut, P.at[0] - x0, P.at[1] - top, P.cut[2], P.cut[3]);
  const put = (im, r, x, y) => g.drawImage(im, r[0], r[1], r[2], r[3], Math.round(x), Math.round(y), r[2], r[3]);
  if (k === 'flowers') { const [bx, by] = zs.Z.bed; for (let r = 0; r < 8; r++) for (let i = 0; i < 12; i++) put(AC.img, AC.j['fl_' + ['poppy', 'marigold', 'daffodil', 'daisy', 'tulip', 'allium', 'cornflower'][(i + r + (i * r % 3 ? 1 : 0)) % 7]], bx + i * 12 - x0, by + r * 12 - 6 - top); }
  for (const p of P.own.slice().sort((a, b) => a.base - b.base)) { const r = zs.Z.sprites[p.sprite]; if (r) put(zs.atlas, r, p.x - x0, p.y - top); }
  return (AC.pics[k] = c.toDataURL());
}
function plotCard(k) {
  const D0 = PLOTS[k], have = save.coins || 0, pic = plotPic(k), short = D0.c - have;
  openSheet('plot', D0.t, 'plot_' + k, `${pic ? `<img class="plotpic" src="${pic}" alt="">` : ''}<p>${D0.say}</p>` +
    `<div class="row plotrow"><button type="button" class="btn ghost" data-no>Not yet</button><button type="button" class="btn" data-buy${short > 0 ? ' disabled' : ''}>${img('coin', .4)} ${D0.c.toLocaleString('en-GB')}</button></div>` +
    (short > 0 ? `<p class="uses plotshort">${short.toLocaleString('en-GB')} more coins, and it’s yours. It’s not going anywhere.</p>` : ''));
  $('#sheet-body [data-no]').addEventListener('click', () => closeSheet());
  $('#sheet-body [data-buy]').addEventListener('click', () => plotBuy(k));
}
document.head.insertAdjacentHTML('beforeend', `<style>
.plotpic { display: block; width: 100%; max-height: 38vh; object-fit: cover; image-rendering: pixelated; border-radius: 14px; margin: 2px 0 10px; }
#sheet-body .plotrow { display: flex; gap: 10px; margin-top: 12px; } #sheet-body .plotrow .btn { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 7px; }
#sheet-body .plotrow .btn[disabled] { opacity: .5; } .plotshort { text-align: center; margin-top: 8px; }
</style>`);
function plotBuy(k) {
  if (plotMine(k) || (save.coins || 0) < PLOTS[k].c || AC.buy) return;
  together(() => { coins(-PLOTS[k].c); acreS().got[k] = dayKey(); });       // (hers from this moment, whatever happens to the show)
  closeSheet(); lfFx('coins');
  const [x0, y0, x1, y1] = zones.longacre.Z.plots[k].box, mid = [(x0 + x1) / 2, (y0 + y1) / 2];
  AC.buy = {k, t: G.t, n: 0}; G.busy = true; G.camFocus = mid;
  witch.path = []; witch.arrive = null; faceToward(witch, mid[0] - witch.x, 0);
  for (let i = 0; i < 6; i++) setTimeoutGame(() => {                       // chop, chop, and a lot of dust
    if (!AC.buy) return;
    lfFx(i % 2 ? 'snip' : 'knock', {k: .7}); lfFx('rustle', {k: .6});
    for (let j = 0; j < 9; j++) acreDust(x0 + Math.random() * (x1 - x0), y0 + Math.random() * (y1 - y0));
    if (i === 3) { acreAgain(); G.busy = true; G.camFocus = mid; }
  }, .8 + i * .34);
  setTimeoutGame(() => {
    if (sfxOn()) FX.jingle('home');
    for (let i = 0; i < 26; i++) petals.push({x: x0 + Math.random() * (x1 - x0), y: y0 - 30 + Math.random() * 60, y0: y0 + 30 + Math.random() * (y1 - y0 - 30), t: 0, rest: 0, ph: Math.random() * 6.28, vy: 14 + Math.random() * 12, c: ['#ffd9e8', '#fff3b0', '#d8f0c0', '#d6e4ff'][i % 4]});
  }, 3);
  setTimeoutGame(() => {
    AC.buy = null; G.busy = false; G.camFocus = null;
    toast(`${PLOTS[k].t} is yours!`, PLOTS[k].next, 'plot_' + k);
  }, 4.6);
}
const ACDUST = [];
const acreDust = (x, y, c = '#efe3c4') => ACDUST.push({x, y, t: G.t, r: 3 + Math.random() * 5, c, vx: (Math.random() - .5) * 14});
const _packItemsAC = packItems;
packItems = function (items, t) {
  _packItemsAC(items, t);
  if (!ACDUST.length) return;
  for (let i = ACDUST.length - 1; i >= 0; i--) if (t - ACDUST[i].t > .8) ACDUST.splice(i, 1);
  items.push([1e8, () => { for (const d of ACDUST) { const k = (t - d.t) / .8, r = d.r * (.5 + k); ctx.globalAlpha = .85 * (1 - k); ctx.fillStyle = d.c; for (const [a, b, m] of [[0, 0, 1], [r * .8, 2, .7], [-r * .8, 1, .75]]) { const s = Math.max(1, Math.round(r * m)); ctx.fillRect(q(d.x + d.vx * k + a - s / 2), q(d.y - 10 * k + b - s / 2), s, s); } } ctx.globalAlpha = 1; }]);
};

// ------------------------------------------------------------------ taps
const _cabinTapAC = cabinTap;
cabinTap = function (x, y) { return _cabinTapAC(x, y) || (inAcre() && !G.fade && !G.busy && !modal() && acreTap(x, y)); };
function acreTap(x, y) {
  const s = spotAt(x, y), k = plotAt(x, y);
  if (s && s.plot || k && !plotMine(k)) {                                  // brambles, or the post in front of them: she goes and reads the sign
    const id = s && s.plot || k, P = zones.longacre.Z.plots[id];
    if (!walkTo(P.stand[0], P.stand[1], () => { faceToward(witch, P.sign[0] - witch.x, 0); plotCard(id); })) return false;
    return true;
  }
  for (const id of PLOT_IDS) if (plotMine(id) && AC.taps[id] && AC.taps[id](x, y)) return true;
  return false;
}
// walk up to a thing and use it; the nearest of the places to stand that she can get to
function acreGo(stands, at, f) {
  const s = stands.filter(p => free(p[0], p[1])).sort((a, b) => Math.hypot(a[0] - witch.x, a[1] - witch.y) - Math.hypot(b[0] - witch.x, b[1] - witch.y));
  for (const p of s) if (walkTo(p[0], p[1], () => { faceToward(witch, at[0] - witch.x, (at[1] - witch.y) * .6); f(); })) return true;
  const n = nearestFree(at[0], at[1]);
  return !!n && !!walkTo(n[0], n[1], () => { faceToward(witch, at[0] - witch.x, at[1] - witch.y); f(); });
}

// ------------------------------------------------------------------ how she hears about it
MAIL.acre = {from: 'Felix', icon: 'plot_orchard', after: () => save.rescued.length >= ACRE_FROM,
  text: 'Felix here, of the General Store & Post, and also, it turns out, of the field behind your farmhouse.\n\nThe Long Acre was Hazel’s, once. It’s been on my books for years, growing brambles. Alec’s cut the lane clear, so go and have a look: ' +
        'it’s the gate in the trees, right behind the house.\n\nI’ll sell it back to you a piece at a time. There’s a signpost by each one.',
  ps: 'P.S. The green in the middle comes free. Put whatever you like on it.'};

// ------------------------------------------------------------------ and the leaf knows about it: the way there, a piece she can afford, and what's doing today
AREA_IDEA.longacre = ['See the Long Acre', 'Through the gate in the trees, right behind the farmhouse.'];
newIdeas = (was => () => {
  const out = was();
  if (!acreOpen() || !nxReach('longacre')) return out;
  if (!visitedOf().longacre) out.push({key: 'go:longacre', icon: 'arrow', text: AREA_IDEA.longacre[0], zone: 'longacre', at: null, plain: AREA_IDEA.longacre[1]});
  else {
    const k = PLOT_IDS.find(k => !plotMine(k));
    if (k && (save.coins || 0) >= PLOTS[k].c) out.unshift({key: 'plot:' + k, icon: 'plot_' + k, text: `Buy back ${k === 'pond' ? 'the pond' : lc(PLOTS[k].t)}`, zone: 'longacre', at: signAt(k), plain: `It’s ${PLOTS[k].c} coins, and you’ve got them. Tap the signpost by the brambles, on the Long Acre behind the farmhouse.`});
  }
  return out;
})(newIdeas);
const signAt = k => { const [x, y] = zones.longacre.Z.plots[k].sign; return [x, y - 12]; };
readyIdeas = (was => () => {
  const out = was(), mine = [], add = (k, o) => { if (plotMine(k)) mine.push({zone: 'longacre', icon: 'plot_' + k, ...o}); };
  if (!acreOpen() || !nxReach('longacre') || !AC.j) return out;
  if (plotMine('flowers')) { const O = flOrders(), n = O.list.length - O.done.length; if (n) add('flowers', {key: 'acre:flowers', text: n > 1 ? `${cap(NUM[n])} orders at the flower stall` : 'An order at the flower stall', at: [95, 420], plain: 'On the Long Acre, behind the farmhouse. Tap the stall to see who wants what.'}); }
  if (plotMine('orchard') && orS().n < 2) add('orchard', {key: 'acre:orchard', text: 'Shake the fruit trees with Yuuki', at: [172, 150], plain: 'In the orchard on the Long Acre. Tap a tree, and Yuuki fetches her basket.'});
  if (plotMine('pond') && pondCount() && pondS().fed !== dayKey()) add('pond', {key: 'acre:pond', text: 'Feed the fish in your pond', at: [268, 462], plain: 'On the Long Acre. Tap the bucket. If they’ve all been fed, there may be a little one tomorrow.'});
  if (plotMine('ring')) { const id = dressFolk().find(id => !ringWon(id, 0)); if (id) add('ring', {key: 'acre:ring', text: `${cap(ringName(id))} hasn’t been round the ring yet`, at: [300, 150], plain: 'The show ring’s on the Long Acre. Everybody gets a rosette.'}); }
  if (!mine.length) return out;
  const day = dressDay(), first = mine.splice(day % mine.length, 1), i = out.findIndex(o => /^(dry|pet:|feed:|plant)/.test(o.key));        // a different one first each day, and ahead of the watering
  out.splice(i < 0 ? out.length : i, 0, ...first, ...mine);
  return out;
})(readyIdeas);
