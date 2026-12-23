'use strict';
// Nora's goat kid: steps down (animal_rescue.md, Mistpine Ridge), on a screen of
// its own (closeup.js). It hopped up onto a ledge and daren't hop down, and the
// stones beside the ledge are piled the wrong way round: one, two, three, four, so
// the steps go up where they ought to go down. Tap a pile and its top stone lifts;
// tap another and it's set down there. Four, three, two, one, and it can hop all
// the way: but not onto a cracked stone, so each step wants a steady one on top.
// There's no wrong move and nothing to lose: only stones, in piles. As the steps
// come right, from the ledge down, its hoofprints show how far it would go.
// Help, quietly: after a good many moves the next stone to lift, and where to, gleam.
// save.rx.goat: {piles: four strings, the bottom stone first: s steady, c cracked},
// kept at every move. Loaded after rescues.js; shares the page's globals.

const GS_CU = {w: 96, h: 118, bg: 'cu_crag', place: 'Mistpine Ridge'}, GS_X = [28, 46, 64, 82], GS_Y = 104, GS_H = 14, GS_TOP = 6;
const GS_START = ['c', 'ss', 'scs', 'ccsc'], GS_WANT = [4, 3, 2, 1], GS_PATIENCE = 16;
const GS_HOW = 'Pile the stones into steps down, each one stone lower. It won’t stand on a cracked one!';
const GSS = () => W_.goat || (W_.goat = {phase: 'game', piles: [], sel: -1, mv: null, look: -1, lookT: -9, full: null, moves: 0, best: 0, way: null, map: null, joyT: -9, ending: null});
const gsOK = (p, i) => p.length === GS_WANT[i] && p[p.length - 1] === 's';
const gsFar = piles => { let n = 0; while (n < 4 && gsOK(piles[n], n)) n++; return n; };     // how many steps it'd take from the ledge
function gsSaved() {
  const p = save && save.rx && save.rx.goat && save.rx.goat.piles;
  return Array.isArray(p) && p.length === 4 && p.every(s => /^[sc]{0,6}$/.test(s)) && [...p.join('')].sort().join('') === 'cccccsssss' ? p.slice() : GS_START.slice();
}
// Help, quietly: after a good many moves without a new step, three taps that go nowhere,
// or a long pause, the best next stone gleams, and then where it goes.
// Every way the piles can stand, and how far each is from done: worked back from
// the finished steps, a little at a time while she plays, for the gleam
function gsMapMore(st, n) {
  if (!st.map) {
    st.map = new Map(); st.mapQ = []; st.mapI = 0;
    for (let b = 0; b < 1024; b++) {
      const s = b.toString(2).padStart(10, '0').replace(/0/g, 's').replace(/1/g, 'c'), p = [s.slice(0, 4), s.slice(4, 7), s.slice(7, 9), s.slice(9)];
      if ([...s].filter(c => c === 'c').length === 5 && gsFar(p) === 4) { st.map.set(p.join(), 0); st.mapQ.push(p); }
    }
  }
  while (n-- > 0 && st.mapI < st.mapQ.length) {
    const p = st.mapQ[st.mapI++], d = st.map.get(p.join()) + 1;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      if (i === j || !p[i] || p[j].length >= GS_TOP) continue;
      const q = p.slice(); q[j] += q[i].slice(-1); q[i] = q[i].slice(0, -1);
      const k = q.join(); if (!st.map.has(k)) { st.map.set(k, d); st.mapQ.push(q); }
    }
  }
}
function gsBest(st) {
  let best = null, bd = 99;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    if (i === j || !st.piles[i] || st.piles[j].length >= GS_TOP) continue;
    const q = st.piles.slice(); q[j] += q[i].slice(-1); q[i] = q[i].slice(0, -1);
    const d = st.map.get(q.join());
    if (d !== undefined && d < bd) { bd = d; best = [i, j]; }
  }
  return best;
}

// ------------------------------------------------------------------ playing it
function goatGame() {
  if (!rxArt() || !cuReady()) { artWait('rescue closeup', goatGame, () => Z.id === 'ridge' && !rescued('goat')); return; }
  delete W_.goat;
  const st = GSS();
  st.piles = gsSaved(); st.best = gsFar(st.piles);
  mgStart({k: 'goat', how: GS_HOW, cu: GS_CU, tap: gsTap, tick: gsTick, items: gsItems, fx: gsFx,
    abort() { const s = W_.goat; delete W_.goat; if (s && s.ending) rescueCard(); },
  });
  if (st.best === 4) gsDown();
}
function gsTap(x, y) {
  const st = GSS();
  if (st.ending || st.mv) return;
  if (x < 18) { if (y < 42) { st.lookT = G.t; rxSound('squeak', {k: .5}); } gsNo(st, 'Pile the stones up beside it, to make its way down.'); return; }
  const i = Math.max(0, Math.min(3, Math.floor((x - 19) / 18)));
  if (st.sel < 0) {
    if (!st.piles[i]) { gsNo(st, 'Tap a pile to lift its top stone.'); return; }
    st.sel = i; rxSound('tick', {k: .8});
    if (st.way && st.no) cuNo(st, i === st.way[0] ? 'Now set it down where it’s glowing.' : 'Not that one. Tap it again to put it back.', 4);
    return;
  }
  if (i === st.sel) { st.sel = -1; rxSound('knock', {k: .3}); gsNo(st); return; }          // back down where it was
  if (st.piles[i].length >= GS_TOP) { st.full = {i, t: G.t}; rxSound('knock', {k: .5}); gsNo(st, 'That pile’s as high as it’ll go.'); return; }
  const a = st.sel, ch = st.piles[a].slice(-1);
  st.sel = -1;
  st.piles[a] = st.piles[a].slice(0, -1);
  st.mv = {ch, a, b: i, t: G.t, y0: GS_Y - (st.piles[a].length + 1) * GS_H - 5, y1: GS_Y - (st.piles[i].length + 1) * GS_H, v: gsMoss(a, st.piles[a].length)};
  st.moves++; st.way = null; cuFound(st);
  rxSound('swish', {k: .3});
}
// a tap that got her nowhere: after three, the next stone gleams, and where it goes
function gsNo(st, text) {
  cuLost(st);
  if (cuStuck(st) && gsShow(st)) cuNo(st, st.sel < 0 ? 'Try lifting the one that’s glowing.' : 'Try the one that’s glowing.');
  else if (text) cuNo(st, text);
}
const gsShow = st => !!st.map && st.mapI >= st.mapQ.length && !!(st.way = st.way || gsBest(st));
const gsMoss = (i, j) => (i + j) % 2;
function gsTick() {
  const st = GSS(), m = st.mv;
  if (!st.map || st.mapI < st.mapQ.length) gsMapMore(st, 1500);
  if (!m && !st.way && !st.ending && cuStuck(st)) gsShow(st);
  if (!m || G.t - m.t < .3) return;
  st.mv = null; st.piles[m.b] += m.ch;
  rxKeep('goat', {piles: st.piles.slice()});                       // kept at every move
  rxSound('knock', {k: .7});
  fx.puffs.push({x: GS_X[m.b], y: m.y1 + GS_H - 1, t: G.t, c: m.ch === 'c' ? '#d6ac7a' : '#c4c8d6'});
  const far = gsFar(st.piles);
  st.lookT = G.t; st.look = m.b;
  if (far > st.best) { st.moves = 0; st.joyT = G.t; heartsAt(9, 12, 1); rxSound('chime', {note: [76, 79, 84, 88][far - 1]}); }
  st.best = far;
  if (far === 4) { gsDown(); return; }
  if (st.piles.every((p, i) => p.length === GS_WANT[i])) cuHint('So close! But it won’t stand on the cracked ones. Each step wants a steady stone on top.', 4);
  if (st.moves >= GS_PATIENCE && st.mapI >= st.mapQ.length) st.way = gsBest(st);
}

// ------------------------------------------------------------------ down it comes, and into her arms
// Safe is saved first (goatHome, later). Close up it hops all the way down; then the
// ridge: a jump into her arms, and a good chew of her sleeve.
function gsDown() {
  const st = GSS();
  if (st.ending || rescued('goat')) return;
  st.ending = {t: G.t}; st.way = null; st.sel = -1;
  (save.mem || (save.mem = {})).goat = {sleeve: 1};
  goatHome(true);
  cuHow('Down it comes!'); cuHint('Down it comes!', 9);
  for (let i = 0; i < 5; i++) setTimeoutGame(() => { if (mgOn('goat')) { rxSound('knock', {k: .35}); rxSound('chime', {note: [76, 79, 81, 84, 88][i]}); } }, .95 + i * .5);
  setTimeoutGame(() => { if (mgOn('goat')) { heartsAt(52, 92, 3); rxSound('squeak', {k: .7}); } }, 3.3);
  setTimeoutGame(() => {
    if (W_.goat !== st || !mgOn('goat')) return;
    mgEnd(); G.busy = true;
    st.ending = {t: G.t, world: true};
    witch.dir = 'side'; witch.flip = true;
    setTimeoutGame(() => { heartsAt(witch.x + 6, witch.y - 40, 2); say('Oof! Straight into my arms… hey, that’s my sleeve!', 2.6); }, .5);
    setTimeoutGame(() => { G.busy = false; rescueCard(); }, 3.3);
    setTimeoutGame(() => { if (W_.goat === st) delete W_.goat; }, 9);
  }, 4.8);
}

// ------------------------------------------------------------------ drawing it
function gsStone(ch, x, y, v) { sprite(ch === 'c' ? 'cu_crack' : v ? 'cu_stone_b' : 'cu_stone', x - 9, y); }
const gsSpots = () => [[9, 35]].concat(GS_WANT.map((n, i) => [GS_X[i], GS_Y - n * GS_H + 2]), [[52, 115]]);
function gsItems(items, t) {
  const st = GSS(), m = st.mv, far = st.ending ? 4 : gsFar(st.piles);
  st.piles.forEach((p, i) => [...p].forEach((ch, j) => {
    const top = j === p.length - 1, up = top && st.sel === i, sh = st.full && st.full.i === i && G.t - st.full.t < .35 ? Math.round(Math.sin(G.t * 45)) : 0;
    const y = GS_Y - (j + 1) * GS_H - (up ? 5 + Math.round(Math.sin(t * 4) * .7) : 0);
    items.push([1 + j * .01, () => {
      if (up) cuGlow(GS_X[i], y + 7, 15, .35, '255,240,170');
      gsStone(ch, GS_X[i] + sh, y, gsMoss(i, j));
      if (top && i < far && !up) for (const dx of [-3, 2]) { dot(GS_X[i] + dx, y + 2, '#8a6248'); dot(GS_X[i] + dx + 1, y + 2, '#8a6248'); dot(GS_X[i] + dx, y + 3, '#6a4636'); }   // it'd come this far
    }]);
  }));
  if (m) { const k = Math.min(1, (G.t - m.t) / .3), top = Math.min(m.y0, m.y1) - 6, kk = ease(k), x = GS_X[m.a] + (GS_X[m.b] - GS_X[m.a]) * kk, y = k < .5 ? m.y0 + (top - m.y0) * Math.sin(k * Math.PI) : m.y1 + (top - m.y1) * Math.sin(k * Math.PI); items.push([3, () => gsStone(m.ch, x, y, m.v)]); }
  // the goat
  let [x, y] = [9, 35], name = 'goat_teary', hop = 0, z = 2;
  if (st.ending) {
    const sp = gsSpots(), e = G.t - st.ending.t - .6, n = Math.max(0, Math.min(5, Math.floor(e / .5)));
    if (e < 0) name = 'goat_joy';
    else if (n < 5) { const k = Math.min(1, (e - n * .5) / .36); [x, y] = arc(sp[n], sp[n + 1], ease(k), 9); name = 'goat_open'; z = n === 4 ? 6 : 2; }
    else { [x, y] = sp[5]; hop = Math.abs(Math.sin(e * 7)) * 4; name = 'goat_joy'; z = 6; }
  } else if (G.t - st.joyT < 1.1) { name = 'goat_joy'; hop = Math.abs(Math.sin((G.t - st.joyT) * 9)) * 3; }
  else if (G.t - st.lookT < .8) name = 'goat_bleat';
  else if ((t % 3.6) < .14) name = 'goat_closed';
  else if (st.best > 1) name = 'goat_open';
  items.push([z, () => feet(name, x, Math.round(y - hop))]);
}
function gsFx(t) {
  const st = GSS();
  if (!st.way || st.mv || st.ending) return;
  const i = st.sel < 0 ? st.way[0] : st.sel === st.way[0] ? st.way[1] : st.sel;   // (holding another one: back down with it first)
  if (i < 0) return;
  const y = GS_Y - st.piles[i].length * GS_H + (st.sel < 0 ? 7 : -7);
  cuGlow(GS_X[i], y, 14, .32 + .16 * Math.sin(t * 4.2), '255,240,150'); drawSparkle(GS_X[i] + 6, y - 6, t, true);
}
// back on the ridge: in her arms, and at her sleeve
function gsWorldItems(items) {
  const st = W_.goat;
  if (!st || !st.ending || !st.ending.world) return;
  const e = G.t - st.ending.t, from = [witch.x + 34, witch.y + 2], to = [witch.x + 6, witch.y - 12], k = Math.min(1, e / .5);
  const [x, y] = arc(from, to, ease(k), 14), nib = e > .7 ? Math.round(Math.abs(Math.sin(e * 9))) : 0;
  items.push([witch.y + .6, () => feet(e > .7 && Math.floor(e * 4) % 2 ? 'goat_closed' : 'goat_joy', x - nib, y)]);
}
