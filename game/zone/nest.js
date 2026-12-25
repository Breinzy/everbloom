'use strict';
// The hedgehog: a pocket of warmth (animal_rescue.md, Clover Meadow), on a screen
// of its own (closeup.js). It's curled up in a bare cold hollow, shivering, with
// eight gaps round it, each the shape of a leaf. The leaves lie below, blown about
// every which way. Tap a leaf to pick it up, tap it again to turn it a quarter, then
// tap the gap it's the shape of (or drag it there). It only goes in the right way
// round, like the last corner of a jigsaw. Every gap filled and it shivers less;
// all eight and the leaves fold in, and it uncurls, warm. At home a tiny leaf
// rides about on its back.
// Help, quietly: after three slips the gap the leaf in hand belongs to gleams, and
// it turns the right way round by itself, and stays that way round till it's in. save.rx.hedgehog: {in: the gaps filled}.
// Loaded after rescues.js; shares the page's globals.

const NS_CU = {w: 96, h: 118, bg: 'cu_hollow', place: 'Clover Meadow', at: [48, 47]};
// the gaps, round from the top: the leaf that goes there, and how it lies (quarter turns)
const NS_GAPS = [['maple', 48, 14, 0], ['willow', 71, 21, 1], ['ginkgo', 80, 40, 3], ['oak', 71, 59, 2],
                 ['heart', 48, 66, 2], ['fern', 25, 59, 3], ['birch', 16, 40, 1], ['clover', 25, 21, 0]].map(([k, x, y, r]) => ({k, x, y, r}));
// and where each lies to begin with, and how it's turned: three the right way round already, and the rest one turn off
const NS_PILE = [[5, 3], [2, 2], [7, 0], [3, 1], [0, 3], [4, 2], [6, 0], [1, 0]].map(([g, r], i) => ({g, r, x: 14 + (i % 4) * 22.7 | 0, y: i < 4 ? 89 : 107}));
const NS_HOW = 'It’s freezing! Fit the leaves in round it. Tap a leaf to pick it up, and again to turn it.';
const NS_SHOW = 'That’s the way round! Tap the glowing space.';
const NSS = () => W_.hedgehog || (W_.hedgehog = {phase: 'game', in: new Set(), rot: [], turned: [], sel: -1, drag: null, back: null, popAt: {}, shake: -9, show: false, ending: null});
const nsFits = (g, r) => NS_GAPS[g].k === 'willow' ? r % 2 === NS_GAPS[g].r % 2 : r === NS_GAPS[g].r;   // (a willow leaf's the same either way up)

function hogGame() {
  if (!rxArt() || !cuReady()) { artWait('rescue closeup', hogGame, () => Z.id === 'meadow' && !rescued('hedgehog')); return; }
  delete W_.hedgehog;
  const st = NSS(), kept = save && save.rx && save.rx.hedgehog && save.rx.hedgehog.in;
  st.in = new Set(Array.isArray(kept) ? kept.filter(i => NS_GAPS[i]) : []);
  st.rot = NS_PILE.map(p => p.r); st.turned = NS_PILE.map(() => -9);
  mgStart({k: 'hedgehog', how: NS_HOW, cu: NS_CU, tap: nsTap, drag: nsDrag, drop: nsDrop, items: nsItems, fx: nsFx,
    abort() { const s = W_.hedgehog; delete W_.hedgehog; if (s && s.ending) rescueCard(); },
  });
  if (st.in.size >= NS_GAPS.length) nsWarm();
}
const nsLeafAt = (x, y) => NS_PILE.findIndex((p, i) => !NSS().in.has(p.g) && Math.abs(x - p.x) < 11.3 && Math.abs(y - p.y) < 9);
function nsGapAt(x, y) {
  let best = -1, bd = 12;
  NS_GAPS.forEach((g, i) => { const d = Math.hypot(x - g.x, y - g.y); if (d < bd) { bd = d; best = i; } });
  return best;
}
function nsTap(x, y) {
  const st = NSS();
  if (st.ending) return;
  st.drag = null;
  const l = nsLeafAt(x, y);
  if (l >= 0) {
    if (l === st.sel) { st.press = {l, t: G.t, turned: !st.show}; if (st.show) nsShowWay(); else nsTurn(l); return; }      // (shown the way, it's the right way round already)
    st.sel = l; st.press = {l, t: G.t};
    rxSound('tick', {k: .8});
    if (st.show) nsShowWay();
    return;
  }
  const g = nsGapAt(x, y);
  if (g < 0) { if (near(x, y, [NS_CU.at[0], NS_CU.at[1] - 6], 11)) { st.shake = G.t; rxSound('squeak', {k: .4}); } return; }
  if (st.in.has(g)) return;
  if (st.sel < 0) { cuHint('Pick up a leaf first, one that’s the shape of the gap.', 2.6); return; }
  nsPut(g);
}
function nsTurn(l) { const st = NSS(); st.rot[l] = (st.rot[l] + 1) % 4; st.turned[l] = G.t; rxSound('rustle', {k: .35}); }
function nsShowWay() {
  const st = NSS(), g = NS_PILE[st.sel].g;
  if (!nsFits(g, st.rot[st.sel])) { st.rot[st.sel] = NS_GAPS[g].r; st.turned[st.sel] = G.t; }
  cuHint(NS_SHOW, 60);                                              // it stays up till it's in
}
// a finger that carries it: the leaf goes along, and into the gap under it when it lifts
function nsDrag(x, y) {
  const st = NSS();
  if (st.ending || st.sel < 0) return;
  if (!st.drag) {
    if (!st.press || G.t - st.press.t > 3 || st.press.l !== st.sel) return;
    if (st.press.turned) st.rot[st.sel] = (st.rot[st.sel] + 3) % 4;                      // it was the start of a drag, not a turn
  }
  st.drag = [x, y];
}
function nsDrop(x, y) {
  const st = NSS(), g = nsGapAt(x, y - 4);
  if (!st.drag) return;
  const from = st.drag; st.drag = null;
  if (g >= 0 && !st.in.has(g)) nsPut(g, from); else st.back = {l: st.sel, from, t: G.t};
}
function nsPut(g, from) {
  const st = NSS(), l = st.sel, P = NS_PILE[l], G2 = NS_GAPS[g];
  if (P.g !== g || !nsFits(g, st.rot[l])) {                        // not that one, or not that way round: it drifts back
    st.back = {l, from: [G2.x, G2.y], t: G.t + .12}; st.shake = G.t;
    rxSound('rustle', {k: .5});
    if (mgMiss() >= 3) { st.show = true; nsShowWay(); }
    else if (P.g === g) cuHint('Right leaf, wrong way round! Tap it to turn it.', 3);
    else cuHint('That’s not its shape. Look at the edges, and which way the stem points.', 3);
    return;
  }
  if (st.show && CU.hintUntil) CU.hintUntil = G.t - .01;
  st.in.add(g); st.sel = -1; st.back = null; st.popAt[g] = G.t; st.show = false; MG.misses = 0;
  rxKeep('hedgehog', {in: [...st.in]});                            // kept the moment it's in
  const n = st.in.size;
  rxSound('rustle', {k: .8}); rxSound('chime', {note: [72, 74, 76, 79, 81, 84, 86, 88][n - 1]});
  fx.puffs.push({x: G2.x, y: G2.y + 2, t: G.t, c: '#f2d8a2'});
  if (n % 2 === 0) heartsAt(NS_CU.at[0], NS_CU.at[1] - 16, 1);
  if (n >= NS_GAPS.length) nsWarm();
}
// ------------------------------------------------------------------ warm: the leaves fold in, and it uncurls
function nsWarm() {
  const st = NSS();
  if (st.ending || rescued('hedgehog')) return;
  st.ending = {t: G.t};
  (save.mem || (save.mem = {})).hedgehog = {leaf: 1};
  rescue('hedgehog', true);
  cuHow('Snug as anything.'); cuHint('Snug as anything.', 9);
  setTimeoutGame(() => { if (mgOn('hedgehog')) rxSound('rustle', {k: .6}); }, .5);
  setTimeoutGame(() => { if (mgOn('hedgehog')) { heartsAt(NS_CU.at[0], NS_CU.at[1] - 18, 3); rxSound('squeak', {k: .7}); rxSound('chime', {note: 91}); } }, 1.9);
  setTimeoutGame(() => {
    if (W_.hedgehog !== st || !mgOn('hedgehog')) return;
    mgEnd(); G.busy = true;
    const [x, y] = R('hedgehog').at; heartsAt(x, y - 16);
    setTimeoutGame(rescueCard, 1.4);
    setTimeoutGame(() => { if (W_.hedgehog === st) delete W_.hedgehog; }, 8);
  }, 4.2);
}

// ------------------------------------------------------------------ drawing it
const NS_GAP = {};
function nsShape(kind) {                                           // a gap: the leaf's own shape, pressed into the earth
  if (NS_GAP[kind]) return NS_GAP[kind];
  const r = Z.sprites['cu_leaf_' + kind], c = document.createElement('canvas'); c.width = c.height = 15;
  const g = c.getContext('2d'); g.drawImage(sheetOf(r), r[0], r[1], 15, 15, 0, 0, 15, 15);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#54362c'; g.fillRect(0, 0, 15, 15);
  return (NS_GAP[kind] = c);
}
// a leaf with its middle at x, y, turned by quarters (tw: a turn on its way)
function nsLeaf(kind, x, y, rot, gap, tw = 0) {
  const r = Z.sprites['cu_leaf_' + kind];
  ctx.save(); ctx.translate(Math.round(x * S) / S + .5, Math.round(y * S) / S + .5); ctx.rotate((rot - tw) * Math.PI / 2);
  if (gap) ctx.drawImage(nsShape(kind), -7.5, -7.5); else ctx.drawImage(sheetOf(r), r[0], r[1], 15, 15, -7.5, -7.5, 15, 15);
  ctx.restore();
}
function nsItems(items, t) {
  const st = NSS(), [hx, hy] = NS_CU.at, e = st.ending ? G.t - st.ending.t : -1, n = st.in.size;
  const fold = e > .5 ? ease(Math.min(1, (e - .5) / .8)) : 0;
  NS_GAPS.forEach((g, i) => {
    if (!st.in.has(i)) { items.push([1, () => nsLeaf(g.k, g.x, g.y, g.r, true)]); return; }
    const p = G.t - (st.popAt[i] || -9), up = p < .3 ? Math.round(Math.sin(p / .3 * Math.PI) * 3) : 0;
    const x = g.x + (hx - g.x) * fold * .42, y = g.y + (hy - 5 - g.y) * fold * .42;
    if (fold) items.push([1, () => { ctx.globalAlpha = 1 - fold; nsLeaf(g.k, g.x, g.y, g.r, true); ctx.globalAlpha = 1; }]);
    items.push([fold && g.y > 41 ? 6 : 2, () => nsLeaf(g.k, x, y - up, g.r)]);
  });
  // it shivers less and less as the gaps fill
  const amp = [1, 1, .8, .8, .6, .6, .5, .4, 0][n], sh = e < 0 && (Math.sin(t * .9) > n * .22 - .9 || G.t - st.shake < .6) ? Math.round(Math.sin(t * (30 - n * 2)) * amp) : 0;
  const name = e < 0 ? 'hog_ball' : e < 1.5 ? 'hog_ball' : e < 1.9 ? 'hog_closed' : (t % 2.8) < .14 ? 'hog_closed' : e < 2.4 ? 'hog_open' : 'hog_joy';
  items.push([4, () => { giftShadow(hx, hy, 14); feet(name, hx + sh, hy + 1 - (e > 2.4 ? Math.round(Math.abs(Math.sin(e * 6)) * 2) : 0)); }]);
  // the leaves still to go
  NS_PILE.forEach((p, i) => {
    if (st.in.has(p.g)) return;
    const k = NS_GAPS[p.g].k, on = st.sel === i, tw = Math.max(0, 1 - (G.t - st.turned[i]) / .14);
    let x = p.x, y = p.y - (on ? 2 + Math.round(Math.sin(t * 4) * .6) : 0), z = 7;
    const b = st.back && st.back.l === i ? st.back : null;
    if (on && st.drag) { [x, y] = [st.drag[0], st.drag[1] - 7]; z = 12; }
    else if (b) { const kk = Math.min(1, Math.max(0, (G.t - b.t) / .35)); if (kk >= 1) st.back = null; else { [x, y] = arc(b.from, [x, y], ease(kk), 6); z = 12; } }
    items.push([z, () => { if (on) cuGlow(x, y, 12, .3, '255,240,160'); else giftShadow(p.x, p.y + 6, 10); nsLeaf(k, x, y, st.rot[i], false, tw); }]);
  });
}
function nsFx(t) {
  const st = NSS(), [hx, hy] = NS_CU.at;
  if (st.show && st.sel >= 0) { const g = NS_GAPS[NS_PILE[st.sel].g]; cuGlow(g.x, g.y, 13, .34 + .16 * Math.sin(t * 4.2), '255,240,150'); drawSparkle(g.x + 6, g.y - 6, t, true); }
  if (!st.ending && st.in.size < 5) {                               // its breath, in the cold
    const k = (t % 2.6) / 2.6;
    if (k < .5) { ctx.globalAlpha = .6 * (1 - k * 2); for (let i = 0; i < 3; i++) dot(hx + 9 + k * 10 + i * 2, hy - 3 - k * 8 - (i % 2) * 2, '#ffffff'); ctx.globalAlpha = 1; }
  }
}
// at home: the leaf that never quite came off
const _farmItemsNS = farmItems;
farmItems = function (items, t) {
  _farmItemsNS(items, t);
  if (Z.id !== 'home' || !rescued('hedgehog') || !(memOf('hedgehog') || {}).leaf || !cuArt(Z) || !Z.homes) return;
  const [x, y] = Z.homes.hedgehog, dark = night(), dx = dark ? Math.round(Math.sin(t * .7) * 6) : 0;
  items.push([y + .2, () => feet('cu_leaflet', x + dx + 1, y - (dark ? 12 : 10))]);
};
