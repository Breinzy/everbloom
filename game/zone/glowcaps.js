'use strict';
// The bat pup: hush the glowcaps (animal_rescue.md, floor 7), on a screen of its own
// (closeup.js). It hangs from its root with a ring of glowcaps round it, all awake
// and staring, and it's far too bright to come down. Tap a glowcap and it nods off,
// or wakes; but they're joined by threads in the rock, and the one either side of it
// goes the other way too. All of them asleep and the pup opens an eye. Then more of
// them wake up to look at it: three rings, five and seven and eight. Every tap can
// be tapped again to undo it, so there's nothing to get stuck in. Then it's dark
// enough: it flutters down to the blanket, and the last glowcap wakes just a little,
// for a night light.
// Help, quietly: after a good many taps the next one that would help gleams.
// save.rx.batpup: {n: rings done, lit: who's awake, a digit each}. Loaded after
// minefriends.js; shares the page's globals.

const GC_CU = {w: 96, h: 126, bg: 'cu_hollows', place: 'The Mossy Hollows', tint: '#ffffff'}, GC_C = [48, 57], GC_BAT = [48, 56], GC_REST = [48, 117];
const GC_RINGS = [
  {n: 5, rx: 34, ry: 34, a: 90, lit: '10111', how: 'Too bright for it! Hush every glowcap. A tap changes the ones beside it too.'},
  {n: 7, rx: 37, ry: 37, a: 90, lit: '1010111', how: 'More of them woke up to look! Hush every one.'},
  {n: 8, rx: 38, ry: 38, a: 112.5, lit: '10111110', how: 'Now they’re all awake! Hush every one.'},
];
const GCS = () => W_.batpup || (W_.batpup = {phase: 'game', n: 0, lit: [], flip: [], taps: 0, way: -1, pulse: null, calm: 0, wake: 0, joyT: -9, ending: null});
const gcAt = (R, i) => { const a = (R.a + i * 360 / R.n) * Math.PI / 180; return [Math.round(GC_C[0] + Math.cos(a) * R.rx), Math.round(GC_C[1] + Math.sin(a) * R.ry)]; };
const gcBeside = (R, i) => [(i + R.n - 1) % R.n, (i + 1) % R.n];
function gcSaved(st) {
  const s = save && save.rx && save.rx.batpup, n = s && Number.isInteger(s.n) && s.n >= 0 && s.n < 3 ? s.n : 0, R = GC_RINGS[n];
  st.n = n;
  st.lit = [...(s && typeof s.lit === 'string' && s.lit.length === R.n && /^[01]+$/.test(s.lit) && s.lit.includes('1') ? s.lit : R.lit)].map(Number);
}
// the fewest taps that hush them all from here (each cap's tapped or it isn't)
function gcBest(st) {
  const R = GC_RINGS[st.n]; let best = null;
  for (let b = 1; b < 1 << R.n; b++) {
    const l = st.lit.slice(), t = [];
    for (let i = 0; i < R.n; i++) if (b >> i & 1) { t.push(i); for (const j of [i, ...gcBeside(R, i)]) l[j] ^= 1; }
    if (!l.includes(1) && (!best || t.length < best.length)) best = t;
  }
  return best;
}

// ------------------------------------------------------------------ playing it
function batGame() {
  if (!mfArt(Z) || !cuReady()) { setTimeoutGame(() => { if (!MG && Z.id === 'mine' && !rescued('batpup')) batGame(); }, .3); return; }
  delete W_.batpup;
  const st = GCS();
  gcSaved(st); st.wake = G.t - 9;
  mgStart({k: 'batpup', how: GC_RINGS[st.n].how, pips: false, cu: GC_CU, tap: gcTap, tick: gcTick, under: gcUnder, items: gcItems, fx: gcFx,
    abort() { const s = W_.batpup; delete W_.batpup; if (s && s.ending) mfCard('batpup'); },
  });
}
function gcTap(x, y) {
  const st = GCS(), R = GC_RINGS[st.n];
  if (st.ending || st.calm || G.t < st.wake + .5) return;
  let hit = -1, d = 15;
  for (let i = 0; i < R.n; i++) { const [a, b] = gcAt(R, i), q = Math.hypot(x - a, y - b); if (q < d) { d = q; hit = i; } }
  if (hit < 0) {
    if (Math.hypot(x - GC_BAT[0], y - GC_BAT[1] + 12) < 13) { rxSound('squeak', {k: .4}); cuHint('It’s hiding from the light.', 2); }
    return;
  }
  const all = [hit, ...gcBeside(R, hit)];
  for (const i of all) { st.lit[i] ^= 1; st.flip[i] = G.t + (i === hit ? 0 : .12); }
  st.pulse = {i: hit, t: G.t}; st.taps++; st.way = -1;
  rxSound(st.lit[hit] ? 'chime' : 'tick', st.lit[hit] ? {note: 76 + hit % 5 * 2} : {k: .8});
  const left = st.lit.reduce((a, b) => a + b, 0);
  if (left) {
    rxKeep('batpup', {n: st.n, lit: st.lit.join('')});
    if (st.taps >= R.n * 2 + 2) { const w = gcBest(st); st.way = w ? w[0] : -1; }
    return;
  }
  st.calm = G.t;                                                      // every one of them asleep
  rxKeep('batpup', {n: Math.min(2, st.n + 1), lit: st.n < 2 ? GC_RINGS[st.n + 1].lit : '10000000'});
  if (st.n === 2) { gcDown(); return; }
  cuHow(''); cuHint(['Shh… it’s opened an eye.', 'Shh… there’s its little face.'][st.n], 2.6);
  setTimeoutGame(() => { if (W_.batpup === st) { st.joyT = G.t; rxSound('squeak', {k: .4}); heartsAt(GC_BAT[0], 24, 1); } }, .8);
}
function gcTick() {
  const st = GCS();
  if (st.calm && !st.ending && G.t - st.calm > 2.4) {                 // and then some more wake up to see
    st.n++; st.calm = 0; st.taps = 0; st.way = -1; st.pulse = null;
    const R = GC_RINGS[st.n];
    st.lit = [...R.lit].map(Number); st.flip = []; st.wake = G.t;
    cuHow(R.how); CU.hintUntil = 0; $('#cu-how').textContent = R.how;
    for (let i = 0; i < 4; i++) setTimeoutGame(() => { if (mgOn('batpup')) rxSound('chime', {note: 72 + i * 4}); }, .1 + i * .1);
  }
  const n = st.lit.reduce((a, b) => a + b, 0) / Math.max(1, st.lit.length), want = st.ending ? .16 : n;     // the light in here
  st.glow = st.glow === undefined ? want : st.glow + (want - st.glow) * .09;
  const k = st.glow, c = v => Math.round(v).toString(16).padStart(2, '0');
  GC_CU.tint = '#' + c(118 + 122 * k) + c(122 + 133 * k) + c(174 + 66 * k);
}

// ------------------------------------------------------------------ dark enough: down it comes
// Safe is saved first (mfKept). Close up it lets go of the root and flutters down in
// loops to the blanket, and one glowcap wakes a little for it; then the cave again.
function gcDown() {
  const st = GCS();
  if (st.ending || rescued('batpup')) return;
  st.ending = {t: G.t};
  (save.mem || (save.mem = {})).batpup = {light: 1};
  mfKept('batpup');
  cuHow('Dark enough. Down it comes…'); cuHint('Dark enough. Down it comes…', 9);
  setTimeoutGame(() => { if (mgOn('batpup')) rxSound('squeak', {k: .5}); }, .7);
  for (let i = 0; i < 4; i++) setTimeoutGame(() => { if (mgOn('batpup')) mnFX('flap', {x: witch.x, y: witch.y, k: .5}); }, 1.1 + i * .5);
  setTimeoutGame(() => { if (mgOn('batpup')) { heartsAt(GC_REST[0], 92, 3); rxSound('chime', {note: 79}); } }, 3.5);
  setTimeoutGame(() => { if (mgOn('batpup')) { cuHow('One little glowcap for a night light.'); cuHint('One little glowcap for a night light.', 9); rxSound('chime', {note: 84}); } }, 4.1);
  setTimeoutGame(() => {
    if (W_.batpup !== st || !mgOn('batpup')) return;
    mgEnd(); G.busy = true;
    st.ending = {t: G.t, world: true};
    setTimeoutGame(() => { mnFX('munch', {x: BAT.blanket[0], y: BAT.blanket[1]}); say('Nom, nom, nom. Its whole face is in the berries.', 2.6); }, .6);
    setTimeoutGame(() => { heartsAt(BAT.blanket[0], BAT.blanket[1] - 24); mnFX('squeak', {x: BAT.blanket[0], y: BAT.blanket[1]}); }, 2.6);
    setTimeoutGame(() => { G.busy = false; mfCard('batpup'); }, 3.6);
    setTimeoutGame(() => { if (W_.batpup === st) delete W_.batpup; }, 60);
  }, 6.2);
}

// ------------------------------------------------------------------ drawing it
// the threads in the rock, from each glowcap to the ones beside it
function gcUnder(t) {
  const st = GCS(), R = GC_RINGS[st.n], born = Math.min(1, (G.t - st.wake) / .5);
  for (let i = 0; i < R.n; i++) {
    const a = gcAt(R, i), b = gcAt(R, (i + 1) % R.n), n = Math.hypot(b[0] - a[0], b[1] - a[1]), mid = [(a[0] + b[0]) / 2 + ((a[0] + b[0]) / 2 - GC_C[0]) * .1, (a[1] + b[1]) / 2 + ((a[1] + b[1]) / 2 - GC_C[1]) * .1];
    const on = st.lit[i] || st.lit[(i + 1) % R.n], p = st.pulse, mine = p && (p.i === i || p.i === (i + 1) % R.n), pk = mine ? (G.t - p.t) / .3 : 9;
    for (let s = 0; s <= n * born; s++) {
      const k = s / n, x = a[0] * (1 - k) ** 2 + 2 * mid[0] * k * (1 - k) + b[0] * k * k, y = a[1] * (1 - k) ** 2 + 2 * mid[1] * k * (1 - k) + b[1] * k * k + 5 + Math.sin(s * .55) * .8;
      const run = p && p.i === i ? k : 1 - k;
      dot(Math.round(x), Math.round(y) + 1, 'rgba(36,30,46,.6)');
      dot(Math.round(x), Math.round(y), pk < 1.2 && Math.abs(run - pk) < .16 ? '#fdffe0' : on ? '#9ad6a8' : '#6f8a92');
    }
  }
}
function gcBatPose(st, t) {
  const calm = st.calm && G.t - st.calm > .7;
  if (st.lit.includes(1) && !calm) return (t % 2.3) < .5 ? 'bat_hang_closed' : 'bat_hang_teary';
  return G.t - st.joyT < 1.4 ? 'bat_hang_joy' : (t % 2.8) < .14 ? 'bat_hang_closed' : 'bat_hang_open';
}
function gcItems(items, t) {
  const st = GCS(), R = GC_RINGS[st.n], e = st.ending ? G.t - st.ending.t : -1;
  items.push([0, () => feet('mf_blanket', 48, 120)]);
  items.push([1, () => sprite('bat_root', 41, 0)]);
  for (let i = 0; i < R.n; i++) items.push([2, () => {
    const [x, y] = gcAt(R, i), k = Math.min(1, Math.max(0, (G.t - st.wake - i * .06) / .35)), f = G.t - (st.flip[i] ?? -9), hop = f > 0 && f < .3 ? Math.sin(f / .3 * Math.PI) * 2 : 0;
    if (k <= 0) return;
    const on = f < 0 ? !st.lit[i] : st.lit[i] || (st.ending && e > 4 && i === 0);
    sprite('cu_tuft', x - 10, y + 6, k);
    sprite(on ? 'cu_cap_on' : 'cu_cap_off', x - 8, Math.round(y - 8 - hop + (1 - k) * 5) + (on ? 0 : 1), k);
    if (!on && !st.ending && ((t * .8 + i * .37) % 3) < .9) { const z = ((t * .8 + i * .37) % 3) / .9; dot(x + 8 + Math.round(z * 2), y - 8 - Math.round(z * 5), '#aab4d6'); }
  }]);
  if (e < .9) {
    const up = st.lit.includes(1), sh = up && !st.calm ? Math.round(Math.sin(t * 31) * .5) : 0;
    items.push([3, () => sprite(st.ending ? 'bat_hang_open' : gcBatPose(st, t), GC_BAT[0] - 8 + sh, GC_BAT[1] - 23)]);
  } else if (e < 3.4) {                                              // down in loops, smaller and lower
    const k = Math.min(1, (e - .9) / 2.5), kk = ease(k), r = Math.sin(k * Math.PI) * 24, a = k * Math.PI * 4;
    items.push([4, () => feet(`bat_fly_${['up', 'mid', 'down', 'mid'][Math.floor(t * 11) % 4]}_joy`, GC_BAT[0] + Math.sin(a) * r, GC_BAT[1] + (GC_REST[1] - GC_BAT[1]) * kk + Math.cos(a) * r * .2 - r * .2)]);
  } else items.push([4, () => feet(e > 4.6 && (t % 2.4) < 1.6 ? 'bat_closed' : 'bat_joy', GC_REST[0], GC_REST[1] - (e < 3.6 ? 1 : 0))]);
}
function gcFx(t) {
  const st = GCS(), R = GC_RINGS[st.n], e = st.ending ? G.t - st.ending.t : -1;
  for (let i = 0; i < R.n; i++) {
    const [x, y] = gcAt(R, i), low = st.ending && e > 4 && i === 0;
    if (st.lit[i] && G.t - st.wake > i * .06) cuGlow(x, y - 2, 19, .3 + .05 * Math.sin(t * 2.4 + i), '190,255,190');
    else if (low) cuGlow(x, y + 2, 26, .24 + .04 * Math.sin(t * 2), '255,226,170');
  }
  if (st.way >= 0 && !st.calm && !st.ending) { const [x, y] = gcAt(R, st.way); cuGlow(x, y, 16, .34 + .16 * Math.sin(t * 4.2), '255,240,150'); drawSparkle(x + 8, y - 8, t, true); }
}
// back in the cave: face first in the berries
function gcWorldItems(items, t) {
  const st = W_.batpup;
  if (!st || !st.ending || !st.ending.world) return;
  const e = G.t - st.ending.t, munch = e > .5 && e < 2.4 && Math.floor(t * 5) % 2;
  items.push([BAT.blanket[1] + 1, () => feet(e > 2.4 ? 'bat_joy' : munch ? 'bat_closed' : 'bat_open', BAT.blanket[0] - 3, BAT.blanket[1] - 1 - (munch ? 1 : 0))]);
}
