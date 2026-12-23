'use strict';
// The axolotl: turn the springs (animal_rescue.md, floor 27), on a screen of its own
// (closeup.js). Its pool has almost run dry. Two springs come out of the rock at the
// top, one blue, one rosy, and below them are squares of stone with channels cut in
// them, turned every which way. Tap one and it turns a quarter; the water runs on as
// far as it's joined up, so she can see how far she's got. When both springs run all
// the way down, the pool fills up again and the pup comes up to the top of it. In the
// middle the two streams cross over each other: that one's stuck fast. No wrong turns
// that can't be turned again.
// Help, quietly: after a good many turns, the next channel that's the wrong way gleams.
// save.rx.axolotl: {rot: how each is turned, a digit each}. Loaded after
// minefriends.js; shares the page's globals.

const SP_CU = {w: 96, h: 138, bg: 'cu_springs', place: 'The Crystal Caves'}, SP_X = 3, SP_Y = 16, SP_T = 18, SP_N = 5;
const SP_KIND = 'lllll' + 'iilli' + 'llxli' + 'lilll' + 'llill';                       // straight, bend, or the crossing
const SP_WANT = '02013' + '00130' + '00020' + '11302' + '02013';                       // one way round that works
const SP_FROM = '31300' + '33233' + '23003' + '00121' + '30003';                       // how they are when she comes
const SP_HOW = 'Turn the channels so both springs run down to its pool.', SP_PATIENCE = 42;
const SP_WATER = [['#7fe0f4', '#4fb8e2', '#d8fbff'], ['#f6b0dc', '#d97fc0', '#ffe6f6']];
const SPS = () => W_.axolotl || (W_.axolotl = {phase: 'game', rot: [], turn: {}, runs: [[], []], since: [{}, {}], done: [0, 0], n: 0, way: -1, level: .12, ending: null});
const spOpen = (kind, rot) => kind === 'i' ? [rot % 2, rot % 2 + 2] : kind === 'l' ? [rot, (rot + 1) % 4] : [0, 1, 2, 3];

// where a spring's water gets to: [{i: which square, a: the side it comes in, b: the side it leaves}...], and if it's out at the bottom
function spRun(st, from) {
  const run = []; let i = from, a = 0;
  for (let k = 0; k < 40; k++) {
    const kind = SP_KIND[i], o = spOpen(kind, st.rot[i]);
    if (!o.includes(a)) break;
    const b = kind === 'x' ? (a + 2) % 4 : o.find(q => q !== a);
    run.push({i, a, b});
    const c = i % SP_N, r = Math.floor(i / SP_N);
    if (b === 2 && r === SP_N - 1) return {run, out: c};
    if ((b === 0 && !r) || (b === 1 && c === SP_N - 1) || (b === 3 && !c)) break;
    i += [-SP_N, 1, SP_N, -1][b]; a = (b + 2) % 4;
    if (run.some(q => q.i === i && SP_KIND[i] !== 'x')) break;
  }
  return {run, out: -1};
}
function spFlow(st, first) {
  [0, SP_N - 1].forEach((from, w) => {
    const {run, out} = spRun(st, from), was = st.since[w], now = {};
    let n = 0;
    for (const q of run) { const key = q.i + ':' + q.a; now[key] = key in was ? was[key] : first ? -9 : G.t + .12 + .11 * n++; }
    st.runs[w] = run; st.since[w] = now;
    const at = out >= 0 ? Math.max(...Object.values(now)) + .15 : 0;
    if (out >= 0 && !st.done[w]) { setTimeoutGame(() => { if (W_.axolotl === st && st.done[w] && mgOn('axolotl')) { rxSound('chime', {note: w ? 81 : 76}); mnFX('plip', {x: witch.x, y: witch.y}); if (!st.ending) cuHint('It’s filling up! Now the other spring.', 2.6); } }, first ? .1 : at - G.t); }
    st.done[w] = at; st.out = st.out || []; st.out[w] = out;
  });
}

// ------------------------------------------------------------------ playing it
function axoGame() {
  if (!mfArt(Z) || !cuReady()) { artWait('minefriends closeup', axoGame, () => Z.id === 'mine' && !rescued('axolotl')); return; }
  delete W_.axolotl;
  const st = SPS(), s = save.rx && save.rx.axolotl && save.rx.axolotl.rot;
  st.rot = [...(typeof s === 'string' && /^[0-3]{25}$/.test(s) ? s : SP_FROM)].map(Number);
  spFlow(st, true);
  if (st.done[0] && st.done[1]) { st.rot = [...SP_FROM].map(Number); st.since = [{}, {}]; st.done = [0, 0]; spFlow(st, true); }
  mgStart({k: 'axolotl', how: SP_HOW, cu: SP_CU, tap: spTap, tick: spTick, items: spItems, fx: spFx,
    abort() { const q = W_.axolotl; delete W_.axolotl; if (q && q.ending) mfCard('axolotl'); },
  });
}
function spTap(x, y) {
  const st = SPS(), c = Math.floor((x - SP_X) / SP_T), r = Math.floor((y - SP_Y) / SP_T);
  if (st.ending) return;
  if (c < 0 || r < 0 || c >= SP_N || r >= SP_N) { if (r >= SP_N) { st.boo = G.t; rxSound('squeak', {k: .4}); } spNo(st, 'Tap a channel to turn it.'); return; }
  const i = r * SP_N + c;
  if (SP_KIND[i] === 'x') { rxSound('knock', {k: .3}); st.stuck = G.t; spNo(st, 'That one’s stuck fast. The two streams cross over there.'); return; }
  if (i === st.last && ++st.round >= 4) { st.round = 0; cuLost(st); } else if (i !== st.last) { st.last = i; st.round = 1; cuFound(st); }      // (all the way round is nowhere, too)
  st.rot[i] = (st.rot[i] + 1) % 4; st.turn[i] = G.t; st.n++; st.way = -1;
  rxSound('knock', {k: .35});
  spFlow(st);
  if (st.done[0] && st.done[1]) { spFull(); return; }
  rxKeep('axolotl', {rot: st.rot.join('')});
  if (st.n >= SP_PATIENCE || cuStuck(st)) st.way = spNext(st);
}
// a tap that got her nowhere: after three, the next channel gleams
function spNo(st, text) {
  cuLost(st);
  if (cuStuck(st) && (st.way = spNext(st)) >= 0) cuNo(st, 'Try turning the one that’s glowing.');
  else cuNo(st, text);
}
// the next one that's the wrong way round, along the way each spring should go
function spNext(st) {
  const W = {rot: [...SP_WANT].map(Number)};
  for (const from of st.done[0] ? [SP_N - 1, 0] : [0, SP_N - 1]) for (const q of spRun(W, from).run) if (spOpen(SP_KIND[q.i], st.rot[q.i]).join() !== spOpen(SP_KIND[q.i], W.rot[q.i]).join()) return q.i;
  return -1;
}
function spTick() {
  const st = SPS(), n = st.done.filter(d => d && G.t > d).length, want = [.12, .5, 1][n];
  st.level += Math.max(-.004, Math.min(.007, want - st.level));
  if (st.way < 0 && !st.ending && cuStuck(st)) st.way = spNext(st);
}

// ------------------------------------------------------------------ full again
// Safe is saved first (mfKept). The pool fills, and up it comes to look at her over the
// top of the water; then the cave again, and it swims into her jar.
function spFull() {
  const st = SPS();
  if (st.ending || rescued('axolotl')) return;
  st.ending = {t: G.t, at: Math.max(...st.done)};
  (save.mem || (save.mem = {})).axolotl = {springs: 1};
  mfKept('axolotl');
  const d = st.ending.at - G.t;
  cuHow('Both of them! The pool’s filling up…'); cuHint('Both of them! The pool’s filling up…', 9);
  for (let i = 0; i < 4; i++) setTimeoutGame(() => { if (mgOn('axolotl')) rxSound('chime', {note: [76, 79, 84, 88][i]}); }, d + .4 + i * .4);
  setTimeoutGame(() => { if (mgOn('axolotl')) { heartsAt(48, 108, 3); rxSound('squeak', {k: .6}); } }, d + 2.4);
  setTimeoutGame(() => {
    if (W_.axolotl !== st || !mgOn('axolotl')) return;
    mgEnd(); G.busy = true;
    st.ending = {t: G.t, world: true}; witch.dir = 'up';
    mnFX('splash', {x: AXO.bank[0], y: AXO.bank[1], k: .4});
    setTimeoutGame(() => { const [hx, hy] = hand(); heartsAt(hx, hy - 12); mnFX('squeak', {x: hx, y: hy}); say('It swims right into her jar, and smiles up at her through the glass. Found you.', 2.8); }, 1.3);
    setTimeoutGame(() => { G.busy = false; mfCard('axolotl'); }, 4.2);
    setTimeoutGame(() => { if (W_.axolotl === st) delete W_.axolotl; }, 60);
  }, d + 4.4);
}

// ------------------------------------------------------------------ drawing it
const spXY = i => [SP_X + i % SP_N * SP_T, SP_Y + Math.floor(i / SP_N) * SP_T];
// water along a channel, k of the way through the square: in from side a to the middle, out to side b
function spWet(x, y, a, b, k, w, t) {
  const [c, d, l] = SP_WATER[w], D = [[0, -1], [1, 0], [0, 1], [-1, 0]], leg = (s, from, to) => {
    const [dx, dy] = D[s], lo = Math.min(from, to), hi = Math.max(from, to);
    if (hi <= lo) return;
    const X = x + 9, Y = y + 9, put = (col, o, wd) => { ctx.fillStyle = col; if (dx) ctx.fillRect(dx > 0 ? X + lo : X - hi, Y + o, hi - lo, wd); else ctx.fillRect(X + o, dy > 0 ? Y + lo : Y - hi, wd, hi - lo); };
    put(d, -2, 4); put(c, -1, 2);
    for (let q = 0; q < 3; q++) {                                    // glints, running with it
      const run = ((t * 13 + q * 6 + (s === a ? 0 : 9)) % 18) / 18 * 9, p = s === a ? 9 - run : run;
      if (p >= lo && p < hi) { ctx.fillStyle = l; const o = q % 2 ? -1 : 0; if (dx) ctx.fillRect(X + (dx > 0 ? p : -p - 1), Y + o, 2, 1); else ctx.fillRect(X + o, Y + (dy > 0 ? p : -p - 1), 1, 2); }
    }
  };
  leg(a, 9 - Math.min(1, k * 2) * 9 - (k > .5 ? 2 : 0), 9);
  if (k > .5) leg(b, -2, (k - .5) * 2 * 9);
}
function spPool(t, st) {
  const lv = st.level, top = Math.round(134 - lv * 20);
  for (let y = top; y < 138; y++) {
    const half = Math.sqrt(Math.max(0, .86 - (Math.max(0, y - 114) / 25) ** 2)) * 45, x0 = Math.round(47.5 - half), w = Math.round(half * 2);
    if (w <= 0) continue;
    ctx.fillStyle = y < top + 1 ? '#c8f6ff' : y < top + 3 ? '#6fd2ee' : y < top + 9 ? '#48aede' : '#3a90cc'; ctx.fillRect(x0, y, w, 1);
  }
  for (let q = 0; q < 5; q++) { const p = (t * .22 + q * .2) % 1; ctx.globalAlpha = Math.sin(p * Math.PI) * .7; ctx.fillStyle = '#d8fbff'; const y = top + 3 + q * 3; if (y < 137) ctx.fillRect(Math.round(22 + q * 11 + p * 8), y, 4, 1); }
  ctx.globalAlpha = 1;
}
function spItems(items, t) {
  const st = SPS();
  for (let i = 0; i < 25; i++) items.push([1, () => {
    const [x, y] = spXY(i), k = SP_KIND[i], f = G.t - (st.turn[i] ?? -9), nm = k === 'x' ? 'cu_ch_x' : 'cu_ch_' + k + (k === 'i' ? st.rot[i] % 2 : st.rot[i]);
    if (f < .13) { ctx.save(); ctx.translate(x + 9, y + 9); ctx.rotate((f / .13 - 1) * Math.PI / 2); ctx.translate(-x - 9, -y - 9); sprite(nm, x, y); ctx.restore(); }
    else sprite(nm, x + (k === 'x' && G.t - (st.stuck ?? -9) < .3 ? Math.round(Math.sin(G.t * 50)) : 0), y);
  }]);
  items.push([2, () => {
    [0, 1].forEach(w => {
      const x = w ? SP_X + 4 * SP_T : SP_X;                            // out of the rock
      ctx.fillStyle = SP_WATER[w][1]; ctx.fillRect(x + 7, SP_Y - 3, 4, 3); ctx.fillStyle = SP_WATER[w][2]; ctx.fillRect(x + 7 + Math.floor(t * 8) % 3, SP_Y - 3, 1, 3);
      st.runs[w].forEach((q, j) => {
        const [qx, qy] = spXY(q.i), k = Math.min(1, (G.t - st.since[w][q.i + ':' + q.a]) / .16);
        if (k > 0 && G.t - (st.turn[q.i] ?? -9) > .12) spWet(qx, qy, q.a, q.b, k, w, t);
        if (j === st.runs[w].length - 1 && k >= 1 && !(q.b === 2 && q.i >= 20)) {        // as far as it's got: it splashes against the stone
          const [ex, ey] = [[9, 0], [18, 9], [9, 18], [0, 9]][q.b];
          for (let s = 0; s < 3; s++) { const p = (t * 1.8 + s / 3) % 1; dot(qx + ex + (s - 1) * p * 4, qy + ey - Math.sin(p * Math.PI) * 4, SP_WATER[w][2]); }
        }
      });
      if (st.done[w] && G.t > st.done[w]) {                            // and out, down into the pool
        const fx_ = SP_X + st.out[w] * SP_T + 7, top = Math.round(134 - st.level * 20);
        ctx.fillStyle = SP_WATER[w][1]; ctx.fillRect(fx_, 106, 4, top - 105); ctx.fillStyle = SP_WATER[w][0]; ctx.fillRect(fx_ + 1, 106, 2, top - 105);
        for (let s = 0; s < 3; s++) { ctx.fillStyle = SP_WATER[w][2]; ctx.fillRect(fx_ + 1 + s % 2, 106 + Math.floor((t * 30 + s * 9) % Math.max(1, top - 106)), 1, 3); }
      }
    });
    if (!st.runs[0].length) for (let s = 0; s < 3; s++) { const p = (t * 1.8 + s / 3) % 1; dot(SP_X + 9 + (s - 1) * p * 5, SP_Y - Math.sin(p * Math.PI) * 4, SP_WATER[0][2]); }
    if (!st.runs[1].length) for (let s = 0; s < 3; s++) { const p = (t * 1.8 + s / 3) % 1; dot(SP_X + 81 + (s - 1) * p * 5, SP_Y - Math.sin(p * Math.PI) * 4, SP_WATER[1][2]); }
  }]);
  items.push([4, () => {                                             // the pool, and who's in it
    const n = st.done.filter(d => d && G.t > d).length, top = Math.round(134 - st.level * 20), up = st.level > .9, blink = (t % 3.3) < .15;
    if (st.level < .62) { feet(blink ? 'axo_closed' : n || G.t - (st.boo ?? -9) < .8 ? 'axo_open' : 'axo_teary', 48, 134 - (n ? Math.round(Math.abs(Math.sin(t * 3))) : 0)); ctx.globalAlpha = .55; spPool(t, st); ctx.globalAlpha = 1; }
    else { spPool(t, st); feet((up && st.ending ? 'axo_float_joy' : blink ? 'axo_float_closed' : 'axo_float_open'), 48, top + 2 + Math.round(Math.sin(t * 2.4) * .7)); }
  }]);
}
function spFx(t) {
  const st = SPS();
  cuGlow(11, 10, 16, .16 + .05 * Math.sin(t * 1.7), '120,200,255'); cuGlow(85, 10, 16, .16 + .05 * Math.sin(t * 1.9 + 1), '255,150,210');
  cuGlow(48, 128, 34, .1 + st.level * .16, '120,220,255');
  if (st.way >= 0 && !st.ending) { const [x, y] = spXY(st.way); cuGlow(x + 9, y + 9, 15, .4 + .18 * Math.sin(t * 4.2), '255,240,150'); drawSparkle(x + 14, y + 3, t, true); }
}
// back in the cave: into the jar, and up into her hands
function spWorldItems(items, t) {
  const st = W_.axolotl;
  if (!st || !st.ending || !st.ending.world) return;
  const e = G.t - st.ending.t, [hx, hy] = hand();
  if (e < .6) { items.push([AXO.bank[1] + 1, () => feet('mf_jar', AXO.bank[0], AXO.bank[1] + 1)]); return; }
  const k = Math.min(1, (e - .6) / .4);
  items.push([witch.y + 1, () => feet('mf_jar_axo', AXO.bank[0] + (hx - AXO.bank[0]) * k, AXO.bank[1] + (hy + 6 - AXO.bank[1]) * k)]);
}
