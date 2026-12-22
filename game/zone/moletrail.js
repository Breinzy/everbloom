'use strict';
// The mole: where will it pop up? (animal_rescue.md, floor 17), on a screen of its own
// (closeup.js). It ducks down its hill and off it goes, pushing up a ridge in the
// earth, hill to hill to hill. Follow it with your eyes; when it stops, tap the hill
// it's under and there's a worm waiting for it when it pops up. Four times, a longer
// way round each time, and there are worms on the move down there too, making ridges
// of their own. Lost it? Tap the bare earth and it goes the same way again. The wrong
// hill: nobody home (or a worm), and it runs again, a bit slower. Nothing's timed.
// Help, quietly: after three wrong its whole ridge stays in the earth to be followed.
// save.rx.mole: {n: times found}. Loaded after minefriends.js; shares the page's globals.

const MT_CU = {w: 96, h: 122, bg: 'cu_earth', place: 'The Old Workings'};
const MT_HILLS = [[27, 45], [69, 45], [16, 71], [48, 71], [80, 71], [27, 98], [69, 98]];
const MT_NEXT = [[1, 2, 3], [0, 3, 4], [0, 3, 5], [0, 1, 2, 4, 5, 6], [1, 3, 6], [2, 3, 6], [3, 4, 5]];
const MT_ROUNDS = [{legs: 4, worms: 0, sec: 1}, {legs: 6, worms: 0, sec: .9}, {legs: 6, worms: 1, sec: .9}, {legs: 7, worms: 2, sec: .85}];
const MT_WATCH = 'Follow the mole’s ridge. Which hill will it stop under?', MT_ASK = 'Which hill is it under? (Tap the bare earth to see it run again.)';
const MTS = () => W_.mole || (W_.mole = {phase: 'peek', n: 0, at: 3, ways: [], miss: 0, slow: 0, t: G.t, shown: null, ending: null});

// ------------------------------------------------------------------ the way it goes
// A walk for each of them, a leg at a time together: never two at one hill, never
// passing each other in the same tunnel, so an eye on the mole can stay on it.
function mtWays(st) {
  const R = MT_ROUNDS[st.n];
  for (let tries = 0; tries < 400; tries++) {
    const ways = [[st.at]];
    for (const h of shuffle(MT_HILLS.map((_, i) => i).filter(i => i !== st.at)).slice(0, R.worms)) ways.push([h]);
    let ok = true;
    for (let s = 0; s < R.legs && ok; s++) {
      const was = ways.map(w => w[s]), now = [];
      for (let j = 0; j < ways.length && ok; j++) {
        const w = ways[j], can = MT_NEXT[was[j]].filter(h => h !== w[s - 1] && !now.includes(h) && !was.some((q, i) => i !== j && q === h));
        if (!can.length) ok = false; else now.push(can[Math.floor(Math.random() * can.length)]);
      }
      if (ok) ways.forEach((w, j) => w.push(now[j]));
    }
    if (ok && ways[0][R.legs] !== st.at && new Set(ways[0]).size >= Math.min(4, R.legs)) return ways;
  }
  return [[st.at, ...(st.at === 3 ? [0, 2, 5] : [3])]];
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// a point along a leg: a tunnel wriggles a bit
function mtOn(a, b, k) {
  const [ax, ay] = MT_HILLS[a], [bx, by] = MT_HILLS[b], L = Math.hypot(bx - ax, by - ay), w = Math.sin(k * Math.PI) * 4 * ((Math.min(a, b) * 3 + Math.max(a, b)) % 2 ? 1 : -1);
  return [ax + (bx - ax) * k - (by - ay) / L * w, ay + (by - ay) * k + (bx - ax) / L * w];
}
const mtSec = st => MT_ROUNDS[st.n].sec + st.slow * .22;

// ------------------------------------------------------------------ playing it
function moleGame() {
  if (!mfArt(Z) || !cuReady()) { setTimeoutGame(() => { if (!MG && Z.id === 'mine' && !rescued('mole')) moleGame(); }, .3); return; }
  delete W_.mole;
  const st = MTS(), s = save.rx && save.rx.mole;
  st.n = s && Number.isInteger(s.n) && s.n > 0 && s.n < 4 ? s.n : 0;
  mgStart({k: 'mole', how: MT_WATCH, pips: false, cu: MT_CU, tap: mtTap, tick: mtTick, under: mtUnder, items: mtItems, fx: mtFx,
    abort() { const q = W_.mole; delete W_.mole; if (q && q.ending) mfCard('mole'); },
  });
  mtPeek(st);
}
function mtPeek(st) { st.phase = 'peek'; st.t = G.t; st.shown = null; cuHow(MT_WATCH); rxSound('squeak', {k: .4}); }
function mtRun(st, again) { st.phase = 'run'; st.t = G.t; st.leg = -1; if (!again || !st.ways.length) st.ways = mtWays(st); cuHow(MT_WATCH); }
function mtTick() {
  const st = MTS(), e = G.t - st.t;
  if (st.ending) return;
  if (st.phase === 'peek' && e > 1.5) mtRun(st);
  else if (st.phase === 'run') {
    const leg = Math.floor(e / mtSec(st));
    if (leg !== st.leg && leg < st.ways[0].length - 1) { st.leg = leg; rxSound('rustle', {k: .3}); }
    if (leg >= st.ways[0].length - 1) { st.phase = 'ask'; st.t = G.t; cuHow(MT_ASK); }
  } else if (st.phase === 'wrong' && e > 1.7) mtRun(st, true);
  else if (st.phase === 'found' && e > 2.3) { st.at = st.ways[0][st.ways[0].length - 1]; st.ways = []; st.n++; st.miss = 0; st.slow = 0; mtPeek(st); }
}
function mtTap(x, y) {
  const st = MTS();
  if (st.ending) return;
  if (st.phase === 'run') { cuHint('Eyes on the ridge…', 1.4); return; }
  if (st.phase !== 'ask') return;
  let hit = -1, d = 16;
  MT_HILLS.forEach(([a, b], i) => { const q = Math.hypot(x - a, (y - b + 5) * 1.1); if (q < d) { d = q; hit = i; } });
  if (hit < 0) { mtRun(st, true); rxSound('tick'); return; }                      // see it again
  const ends = st.ways.map(w => w[w.length - 1]);
  st.shown = {i: hit, t: G.t, who: ends.indexOf(hit)}; st.t = G.t;
  fx.puffs.push({x: MT_HILLS[hit][0], y: MT_HILLS[hit][1] - 6, t: G.t, c: '#c49a6c'});
  if (hit !== ends[0]) {
    st.phase = 'wrong'; st.miss++; st.slow = Math.min(3, st.slow + 1);
    rxSound('pop', {k: .5});
    cuHint(st.shown.who > 0 ? 'Only a worm! Watch the mole again…' : 'Nobody home! Watch again…', 2.4);
    return;
  }
  st.phase = 'found';
  rxSound('pop'); setTimeoutGame(() => { if (mgOn('mole')) mnFX('munch', {x: witch.x, y: witch.y, k: .7}); }, .5);
  if (st.n === 3) { mtOut(); return; }
  rxKeep('mole', {n: st.n + 1});
  heartsAt(MT_HILLS[hit][0], MT_HILLS[hit][1] - 20, 1); rxSound('chime', {note: [76, 79, 84][st.n]});
  cuHint(['There it is! And there’s a worm for it.', 'Found it! It looks a bit less scared.', 'Found it again! One last time…'][st.n], 2.6);
}

// ------------------------------------------------------------------ out it comes
// Safe is saved first (mfKept). It eats its worm, clambers out and scurries down to
// the bottom of the patch; then the cave again, and it sits down on her boot.
function mtOut() {
  const st = MTS();
  if (st.ending || rescued('mole')) return;
  st.ending = {t: G.t, at: st.shown.i};
  (save.mem || (save.mem = {})).mole = {found: 4};
  mfKept('mole');
  cuHow('Found it! And it’s coming out…'); cuHint('Found it! And it’s coming out…', 9);
  setTimeoutGame(() => { if (mgOn('mole')) { rxSound('squeak', {k: .6}); rxSound('chime', {note: 88}); } }, 1.4);
  setTimeoutGame(() => { if (mgOn('mole')) heartsAt(48, 96, 3); }, 3.3);
  setTimeoutGame(() => {
    if (W_.mole !== st || !mgOn('mole')) return;
    mgEnd(); G.busy = true;
    st.ending = {t: G.t, world: true}; witch.dir = 'down';
    setTimeoutGame(() => { heartsAt(witch.x + 2, witch.y - 10); mnFX('squeak', {x: witch.x, y: witch.y}); say('It sniffs her boot, and sits right down on it. Found you.', 2.6); }, .9);
    setTimeoutGame(() => { G.busy = false; mfCard('mole'); }, 3.6);
    setTimeoutGame(() => { if (W_.mole === st) delete W_.mole; }, 60);
  }, 4.6);
}

// ------------------------------------------------------------------ drawing it
// a ridge of fresh earth along part of a way, from a to b (in legs)
function mtRidge(way, a, b, fade) {
  const pts = [];
  for (let s = Math.max(0, a); s < b; s += .035) {
    const j = Math.min(way.length - 2, Math.floor(s)), [x, y] = mtOn(way[j], way[j + 1], s - j);
    pts.push([Math.round(x), Math.round(y), fade ? Math.min(1, Math.max(0, (s - a) / .5)) : 1]);
  }
  for (const [c, dx, dy, w, h] of [['#3e2a24', -4, -1, 9, 4], ['#86603f', -3, -2, 7, 4], ['#b98a5c', -3, -2, 4, 3], ['#d8ac78', -2, -2, 2, 1]])       // its shadow, its side, its lit side, a line of light
    for (const [x, y, k] of pts) { ctx.globalAlpha = k; ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, w, h); }
  ctx.globalAlpha = 1;
}
function mtUnder() {
  const st = MTS();
  if (!st.ways.length || st.ending) return;
  const all = st.miss >= 3, end = st.ways[0].length - 1, k = st.phase === 'run' ? Math.min(end, (G.t - st.t) / mtSec(st)) : end, trail = st.n === 0 ? 1.5 : 1.05;
  if (st.phase === 'run') st.ways.forEach((w, j) => mtRidge(w, all && j === 0 ? 0 : k - trail, k, !(all && j === 0)));
  else if ((st.phase === 'ask' || st.phase === 'wrong') && all) mtRidge(st.ways[0], 0, end, false);
}
function mtItems(items, t) {
  const st = MTS(), e = G.t - st.t, sh = st.shown, E = st.ending ? G.t - st.ending.t : -1;
  MT_HILLS.forEach(([x, y], i) => items.push([y, () => {
    let look = i % 2 ? 'mole_hill_b' : 'mole_hill', dx = 0;
    if (st.phase === 'peek' && i === st.at) { look = e < .25 ? look : e < 1.3 ? (e > .7 && e < .85 ? 'mole_up_closed' : st.n > 1 ? 'mole_up_open' : 'mole_up_teary') : look; dx = e < .25 || e > 1.3 ? Math.round(Math.sin(t * 50)) : 0; }
    if (sh && sh.i === i && sh.who === 0 && (st.phase === 'found' || st.ending) && E < 1.5) { const q = G.t - sh.t; look = q < .15 ? look : q < .5 ? 'mole_up_open' : q < 1.5 ? (Math.floor(t * 6) % 2 ? 'mole_up_munch' : 'mole_up_closed') : q < 2 ? 'mole_up_joy' : look; }
    feet(look, x + dx, y);
    if (sh && sh.i === i && st.phase === 'wrong' && sh.who > 0) feet('mf_worm_' + (Math.floor(t * 5) % 2), x, y - 10 - Math.round(Math.sin(Math.min(1, (G.t - sh.t) * 4) * Math.PI / 2) * 3));
  }]));
  if (st.phase === 'run') {                                          // their noses, shoving along
    const end = st.ways[0].length - 1, k = Math.min(end - .001, e / mtSec(st)), j = Math.floor(k);
    st.ways.forEach((w, q) => { const [x, y] = mtOn(w[j], w[j + 1], k - j); items.push([y + 2, () => {
      feet('mole_bump', Math.round(x + Math.sin(t * 40) * .5), Math.round(y) + 3);
      for (let c = 0; c < 4; c++) { const p = (t * 2.4 + c / 4 + q * .1) % 1, s = c % 2 ? 1 : -1; dot(x + s * (2 + p * 6), y - 2 - Math.sin(p * Math.PI) * 7, c % 2 ? '#d0a478' : '#9a7454'); }
    }]); });
  }
  if (E > 1.5) {                                                     // out, and down to the front
    const [hx, hy] = MT_HILLS[st.ending.at], k = Math.min(1, (E - 1.5) / 1.5), x = hx + (48 - hx) * k, y = hy + 4 + (114 - hy) * k;
    items.push([y + 9, () => { if (k < 1) feetFlip('mole_run_' + (Math.floor(t * 10) % 2), x, y, hx > 48); else feet((t % 1.8) < .15 ? 'mole_closed' : 'mole_joy', 48, 118 - Math.abs(Math.round(Math.sin(E * 6) * 1.5))); }]);
  }
}
function mtFx(t) {
  cuGlow(48, 17, 30, .22 + .03 * Math.sin(t * 5) + .02 * Math.sin(t * 13), '255,200,120');       // the lantern
}
// back in the cave: on her boot
function mtWorldItems(items, t) {
  const st = W_.mole;
  if (!st || !st.ending || !st.ending.world) return;
  const e = G.t - st.ending.t, k = Math.min(1, e / .8), x = witch.x + 40 - 38 * k, y = witch.y - 6 + 15 * k;
  items.push([y + 1, () => { footShadow(x, y, 7, 1.4, 0, .2); if (k < 1) feetFlip('mole_run_' + (Math.floor(t * 10) % 2), x, y, true); else feet((t % 2.2) < .15 ? 'mole_closed' : 'mole_joy', x, y); }]);
}
