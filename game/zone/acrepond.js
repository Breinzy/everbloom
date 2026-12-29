'use strict';
// Her own pond, on the Long Acre. It's empty when it comes. What she catches anywhere else that
// likes fresh water can live in it, two dozen of them, and there they are, swimming about.
//
//   The bucket   put somebody in out of her bag; feed them; or go fishing
//   Feeding      crumbs wherever she taps, and a lot of splashing. When everybody's had some, there
//                may well be a little one by the morning
//   Fishing      just as it is anywhere, only it's whoever she's put in there, at any hour and in
//                any weather. What she keeps comes out of the pond; what she lets go stays in it
//
// save.acre.pond: {fish: {id: how many}, fed: day, day, small: {id: how many born today}}
// Loaded after acre.js and fish.js; shares the page's globals.

const OWP_ROOM = 24, OWP_MID = [350, 487], OWP_R = [44, 29];
const OWP = {fish: [], sig: '', crumbs: [], hop: 6, sel: null, feed: null};
const pondS = () => { const a = acreS(), p = a.pond || (a.pond = {}); p.fish = p.fish || {}; p.small = p.small || {}; return p; };
const pondCount = () => Object.values(pondS().fish).reduce((a, n) => a + n, 0);
const pondLikes = id => !!FISH[id] && !['sea', 'isle'].includes(FISH[id].water);
const pondPut = (id, n = 1) => { const f = pondS().fish; f[id] = (f[id] || 0) + n; };
const pondOut = id => { const p = pondS(); if (!(p.fish[id] > 0)) return; if (--p.fish[id] <= 0) delete p.fish[id]; if (p.small[id]) { if (--p.small[id] <= 0) delete p.small[id]; } };

// ------------------------------------------------------------------ who's in it, going about their business
const pdSpot = () => { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()); return [OWP_MID[0] + Math.cos(a) * r * OWP_R[0], OWP_MID[1] + Math.sin(a) * r * OWP_R[1]]; };
function pondFill() {                                                      // the fish on the screen: as many as there are, and nobody jumps about when one more goes in
  const p = pondS(), sig = JSON.stringify([p.fish, p.small]);
  if (OWP.sig === sig) return;
  OWP.sig = sig;
  const left = {...p.fish}, small = {...p.small};
  OWP.fish = OWP.fish.filter(f => left[f.id] > 0 && left[f.id]--);
  for (const f of OWP.fish) if (f.small) { if (small[f.id] > 0) small[f.id]--; else f.small = false; }
  for (const id in left) for (let i = 0; i < left[id]; i++) {
    const [x, y] = pdSpot(), tiny = small[id] > 0 && small[id]-- > 0;
    OWP.fish.push({id, x, y, to: pdSpot(), vx: 0, vy: 0, ph: Math.random() * 6, v: 7 + Math.random() * 7, small: tiny, left: Math.random() < .5, at: G.t + Math.random() * 5});
  }
}
function pondNew() {                                                       // a new day: if they were all fed, there may be one more
  const p = pondS();
  if (p.day === dayKey()) return;
  const fed = p.fed && p.fed !== dayKey(), n = pondCount();
  p.day = dayKey(); p.small = {};
  if (fed && n && n < OWP_ROOM) {
    p.fed = null;
    const kinds = Object.keys(p.fish).filter(id => !FISH[id].special), pairs = kinds.filter(id => p.fish[id] > 1), id = oneOf(pairs.length ? pairs : kinds);
    if (id && Math.random() < (pairs.length ? .85 : .5)) { pondPut(id); p.small[id] = 1; setTimeoutGame(() => { if (inAcre() && !modal()) toast('There’s a little one!', `A very small ${lc(FISH[id].name)}, in your pond. It wasn’t there yesterday.`, 'f_' + id); }, 2.6); }
  }
  persist();
}
AC.enter.push(() => { if (plotMine('pond')) { pondNew(); OWP.sig = ''; OWP.fish = []; pondFill(); } });

function pondTick(dt) {
  if (!inAcre() || !save || !plotMine('pond')) return;
  pondFill();
  const near = inView(OWP_MID[0], OWP_MID[1], 90);
  if (!near) return;
  OWP.crumbs = OWP.crumbs.filter(c => !c.gone && G.t - c.t < 9);
  for (const f of OWP.fish) {
    if (f.hop) { const k = (G.t - f.hop.t) / .75; if (k < 1) continue; f.x = f.hop.b[0]; f.y = f.hop.b[1]; f.hop = null; rings.push({x: f.x, y: f.y, t: G.t}); lfFx('splosh', {k: .22, x: f.x, y: f.y}); }
    const food = OWP.crumbs.length && !(OWP.feed && f.full > 2) ? OWP.crumbs.filter(c => G.t > c.t + .5).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0] : null;
    const to = food ? [food.x, food.y] : f.to, dx = to[0] - f.x, dy = to[1] - f.y, d = Math.hypot(dx, dy) || 1, v = food ? 34 + f.v * 1.6 : f.v;
    if (food && d < 4) { food.gone = true; pondAte(f, food); continue; }
    if (!food && (d < 4 || G.t > f.at + 14)) { f.to = pdSpot(); f.at = G.t + (Math.random() < .3 ? 1.5 + Math.random() * 2 : 0); }
    if (!food && G.t < f.at) { f.vx *= .96; f.vy *= .96; }
    else { f.vx += (dx / d * v - f.vx) * Math.min(1, dt * (food ? 5 : 1.6)); f.vy += (dy / d * v * .8 - f.vy) * Math.min(1, dt * (food ? 5 : 1.6)); }
    f.x += f.vx * dt; f.y += f.vy * dt; f.ph += dt * (4 + Math.hypot(f.vx, f.vy) * .35);
    if (Math.abs(f.vx) > 1.4) f.left = f.vx < 0;
  }
  if ((OWP.hop -= dt) < 0 && OWP.fish.length) {                              // now and then, one of them can't help it
    OWP.hop = 5 + Math.random() * 9;
    const f = oneOf(OWP.fish), b = pdSpot();
    if (!f.hop && Math.abs(b[0] - f.x) > 10) { const m = Math.min(1, 26 / Math.hypot(b[0] - f.x, b[1] - f.y)), e = [f.x + (b[0] - f.x) * m, f.y + (b[1] - f.y) * m]; f.hop = {t: G.t, a: [f.x, f.y], b: e}; f.left = e[0] < f.x; rings.push({x: f.x, y: f.y, t: G.t}); }
  }
}
const _quirkTickOWP = quirkTick;
quirkTick = function (dt) { _quirkTickOWP(dt); pondTick(dt); };
function pondDraw(t) {
  if (!fishImg || !fishRects) return;
  for (const c of OWP.crumbs) { const k = clamp((t - c.t) / .5, 0, 1); if (c.gone) continue; if (k < 1) { const [x, y] = arc(c.from, [c.x, c.y], k, 22); drawCrumb(x, y); } else drawCrumb(c.x, c.y + Math.sin(t * 3 + c.x) * .6); }
  for (const f of OWP.fish.slice().sort((a, b) => a.y - b.y)) {
    const r = fishRects[f.id];
    if (!r) continue;
    let x = f.x, y = f.y, rot = 0, up = false;
    if (f.hop) { const k = clamp((t - f.hop.t) / .75, 0, 1); [x, y] = arc(f.hop.a, f.hop.b, k, 20); rot = (k - .5) * 1.5 * (f.left ? -1 : 1); up = true; }
    const [sx, sy, w, h] = r, tail = Math.max(2, Math.round(w * .3)), wag = Math.round(Math.sin(f.ph)), k = f.small ? .6 : 1;
    if (!up) { ctx.fillStyle = 'rgba(18,40,92,.24)'; ctx.fillRect(q(x - w * k * .4), q(y + h * k * .5 + 2), Math.round(w * k * .8), 2); }
    ctx.save(); ctx.translate(q(x), q(y)); if (rot) ctx.rotate(rot); ctx.scale((f.left ? -1 : 1) * k, k); ctx.globalAlpha = up ? 1 : .9;
    ctx.drawImage(fishImg, sx + tail, sy, w - tail, h, -w / 2 + tail, -h / 2, w - tail, h);
    ctx.drawImage(fishImg, sx, sy, tail, h, -w / 2, -h / 2 + wag, tail, h);
    ctx.restore();
    if (FISH[f.id].special && Math.floor(t * 3 + f.ph) % 5 === 0) dot(x + ((f.ph * 7) % w) - w / 2, y - h / 2, '#fffbe0');
  }
  ctx.globalAlpha = 1;
}
const _packItemsOWP = packItems;
packItems = function (items, t) { _packItemsOWP(items, t); if (inAcre() && save && OWP.fish.length && inView(OWP_MID[0], OWP_MID[1], 90)) items.push([433.5, () => pondDraw(t)]); };

// ------------------------------------------------------------------ the bucket
function openPond(sel) {
  const p = pondS(), n = pondCount(), bag = FISH_IDS.filter(id => has(id)), ok = bag.filter(pondLikes), sea = bag.length - ok.length, d = FISH[sel] && (p.fish[sel] || has(sel)) ? sel : null;
  const tile = (id, num, a) => `<button type="button" class="slot${id === sel ? ' on' : ''}${FISH[id].special ? ' gold' : ''}" ${a}="${id}" aria-label="${FISH[id].name}">${img('f_' + id, Math.min(.7, 48 / iconSize('f_' + id)[0]))}${num > 1 ? `<i>${num}</i>` : ''}</button>`;
  openSheet('pond', PLOTS.pond.t, 'plot_pond', `<p class="lede">${n ? `${n === 1 ? 'One fish lives' : `${NUM[n] || n} fish live`} in here. ${n < OWP_ROOM ? `There’s room for ${OWP_ROOM - n} more.` : 'It’s full!'}` : 'Nobody’s in here yet. Who’d like to be first?'}</p>` +
    (n ? `<div class="slots">${Object.keys(p.fish).map(id => tile(id, p.fish[id], 'data-in')).join('')}</div>` : '') +
    (d ? `<div class="detail pdd">${img('f_' + d, Math.min(1, 84 / iconSize('f_' + d)[0]))}<div><b>${FISH[d].name}</b><p>${FISH[d].note}</p></div></div>` : '') +
    `<h4 class="pdh">In your bag</h4>` + (ok.length ? `<div class="slots">${ok.map(id => tile(id, save.bag[id], 'data-put')).join('')}</div><p class="uses">${n < OWP_ROOM ? 'Tap one, and in it goes.' : 'The pond’s full. Catch one or two first.'}</p>` : `<p class="uses">Nobody for the pond. It’s for fish from rivers, ponds and lakes, so go and catch a few.</p>`) +
    (sea ? `<p class="uses">${sea === 1 ? 'There’s one' : 'There are some'} from the sea in there too, but ${sea === 1 ? 'it’d' : 'they’d'} only be homesick.</p>` : '') +
    (n ? '<div class="orrow"><button type="button" class="btn ghost" data-fish>Go fishing</button><button type="button" class="btn" data-feed>Feed them</button></div>' : ''));
  const body = $('#sheet-body');
  body.querySelectorAll('[data-in]').forEach(el => el.addEventListener('click', () => { const top = body.scrollTop; openPond(el.dataset.in); $('#sheet-body').scrollTop = top; }));
  body.querySelectorAll('[data-put]').forEach(el => el.addEventListener('click', () => {
    const id = el.dataset.put, top = body.scrollTop;
    if (!has(id) || pondCount() >= OWP_ROOM) { lfFx('boop'); return; }
    together(() => { take(id, 1); pondPut(id); }); did('stock');
    lfFx('splash', {k: .5}); rings.push({x: OWP_MID[0], y: OWP_MID[1], t: G.t});
    openPond(id); $('#sheet-body').scrollTop = top;
  }));
  if (n) { $('#sheet-body [data-feed]').addEventListener('click', () => { closeSheet(); openFeed(); }); $('#sheet-body [data-fish]').addEventListener('click', () => { closeSheet(); if (has('rod')) startCast(OWP_MID[0] - 16, OWP_MID[1]); }); }
}
document.head.insertAdjacentHTML('beforeend', '<style>.pdh { margin: 14px 0 6px; font: 600 15px Nunito, sans-serif; color: var(--ink); } .pdd { margin-top: 10px; }</style>');

// ------------------------------------------------------------------ crumbs
function openFeed() {
  if (MG || !pondCount()) return;
  pondFill();
  OWP.feed = {n: OWP.fish.length, done: false}; for (const f of OWP.fish) f.full = 0;
  mgStart({k: 'feed', cu: {live: [OWP_MID[0] - 76, OWP_MID[1] - 62, 152, 124], place: 'Your Own Pond', panel: 112, trim: 0}, how: 'Tap the water, and in go the crumbs.', tap: feedTap, abort: () => { OWP.feed = null; }});
  feedMeter();
}
const feedMeter = () => { const F = OWP.feed, ate = OWP.fish.filter(f => f.full).length; acMeter('f_' + OWP.fish[0].id, ate, ate / F.n, `of ${F.n}`); };
function feedTap(x, y) {
  const k = Math.hypot((x - OWP_MID[0]) / (OWP_R[0] + 8), (y - OWP_MID[1]) / (OWP_R[1] + 8));
  if (k > 1) { x = OWP_MID[0] + (x - OWP_MID[0]) / k; y = OWP_MID[1] + (y - OWP_MID[1]) / k; }
  if (OWP.crumbs.length > 14) return;
  lfFx('toss', {k: .4});
  for (let i = 0; i < 3; i++) OWP.crumbs.push({x: x + (Math.random() - .5) * 13, y: y + (Math.random() - .5) * 9, t: G.t + i * .06, from: [x + (Math.random() - .5) * 8, OWP_MID[1] + 60]});
  setTimeoutGame(() => { rings.push({x, y, t: G.t}); lfFx('plip', {k: .5}); }, .5);
}
function pondAte(f, c) {
  rings.push({x: c.x, y: c.y, t: G.t}); lfFx('plip', {k: .5});
  f.full = (f.full || 0) + 1; f.to = pdSpot(); f.at = G.t;
  const F = OWP.feed;
  if (!F) return;
  if (f.full === 1) { hearts.push({x: f.x, y: f.y - 8, t: G.t}); lfFx('chime', {note: 72 + OWP.fish.filter(o => o.full).length, k: .35}); }
  if (!mgOn('feed')) return;
  feedMeter();
  if (!F.done && OWP.fish.every(o => o.full)) {
    F.done = true;
    const first = pondS().fed !== dayKey();
    pondS().fed = dayKey(); persist(); did('feed');
    cuHow(first ? 'That’s everybody! They’ll sleep well.' : 'Second supper. They won’t say no.');
    setTimeoutGame(() => { if (sfxOn()) FX.hearts({}); }, .2);
    setTimeoutGame(() => { if (mgOn('feed')) mgEnd(); OWP.feed = null; }, 3);
  }
}

// ------------------------------------------------------------------ fishing it
const _pickFishOWP = pickFish;
pickFish = function (water) {
  if (!inAcre()) return _pickFishOWP(water);
  const l = Object.entries(pondS().fish).flatMap(([id, n]) => Array(FISH[id].special ? 1 : n * 2).fill(id));
  return l.length ? oneOf(l) : 'minnow';
};
const _openCatchOWP = openCatch;
openCatch = function () { const id = CAST && CAST.fish; together(() => { _openCatchOWP(); if (inAcre() && id) pondOut(id); }); if (inAcre()) $('#catch-when').textContent = 'Out of your own pond.'; };
const _closeCatchOWP = closeCatch;
closeCatch = function (keep) { if (CAST && CAST.state === 'card' && inAcre() && !keep) { const id = CAST.fish; together(() => { pondPut(id); _closeCatchOWP(keep); }); return; } _closeCatchOWP(keep); };

AC.taps.pond = (x, y) => {
  if (Math.hypot(x - 268, y - 468) < 13 || x > 246 && x < 271 && y > 420 && y < 452) return acreGo([[266, 480], [252, 474], [262, 456], [240, 450]], [268, 470], () => openPond());
  if (!CAST && !free(x, y) && waterAt(x, y) && !pondCount()) return acreGo([[266, 480], [252, 474]], [268, 470], () => { openPond(); });
  return false;
};
