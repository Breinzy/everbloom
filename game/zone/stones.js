'use strict';
// The tortoise hatchling: roll the stones away (animal_rescue.md, floor 37), on a
// screen of its own (closeup.js). It crept onto a warm ledge and a rockfall shut it
// in, all the way round. Each stone has an arrow glowing in it, and that's the only way
// it rolls: tap it, and if there's nothing in front of it, off the ledge it goes. If
// there is, it bumps it and comes back, so she can see what's in the way. Taking a
// stone away only ever makes room, so she can't get stuck. The hatchling's shut up in
// its shell to begin with, and looks out a little more as the light gets in.
// Help, quietly: after three bumps in a row, one that will go gleams.
// save.rx.tortoise: {gone: a digit a stone}. Loaded after minefriends.js; shares the
// page's globals.

const TS_CU = {w: 96, h: 134, bg: 'cu_ember', place: 'The Ember Deep'}, TS_X = 3, TS_Y = 14, TS_T = 15, TS_W = 6, TS_H = 7;
// x, y, how wide, how tall, which way (the same list as tools/art/world/closeups.py)
const TS_STONES = [[1, 5, 3, 1, 'r'], [4, 3, 1, 3, 'u'], [2, 2, 3, 1, 'l'], [1, 2, 1, 3, 'u'], [1, 0, 3, 1, 'r'], [0, 2, 1, 3, 'd'], [2, 1, 3, 1, 'r'], [5, 0, 1, 3, 'd'],
  [5, 3, 1, 3, 'd'], [3, 6, 3, 1, 'l'], [1, 6, 2, 1, 'l'], [0, 5, 1, 2, 'd'], [1, 1, 1, 1, 'l'], [0, 1, 1, 1, 'u'], [4, 0, 1, 1, 'u'], [0, 0, 1, 1, 'u']];
const TS_DIR = {u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0]}, TS_HOW = 'Roll the stones away. Each one only goes the way its arrow points.';
const TSS = () => W_.tortoise || (W_.tortoise = {gone: TS_STONES.map(() => 0), off: {}, bump: null, bad: 0, way: -1, look: 'tort_in', lookAt: -9, ending: null});
const tsAt = (st, x, y) => TS_STONES.findIndex(([a, b, w, h], i) => !st.gone[i] && x >= a && x < a + w && y >= b && y < b + h);
// how far stone i can go before something's in front of it, and what
function tsWay(st, i) {
  const [a, b, w, h, d] = TS_STONES[i], [dx, dy] = TS_DIR[d];
  for (let n = 1; ; n++) {
    let out = false;
    for (let y = b; y < b + h; y++) for (let x = a; x < a + w; x++) {
      const X = x + dx * n, Y = y + dy * n;
      if (X < 0 || Y < 0 || X >= TS_W || Y >= TS_H) { out = true; continue; }
      const j = tsAt(st, X, Y);
      if (j >= 0 && j !== i) return {n: n - 1, by: j};
    }
    if (out) return {n, by: -1};
  }
}

// ------------------------------------------------------------------ playing it
function tortGame() {
  if (!mfArt(Z) || !cuReady()) { setTimeoutGame(() => { if (!MG && Z.id === 'mine' && !rescued('tortoise')) tortGame(); }, .3); return; }
  delete W_.tortoise;
  const st = TSS(), s = save.rx && save.rx.tortoise && save.rx.tortoise.gone;
  if (typeof s === 'string' && s.length === TS_STONES.length && /^[01]*0[01]*$/.test(s)) st.gone = [...s].map(Number);
  mgStart({k: 'tortoise', how: TS_HOW, pips: false, cu: TS_CU, tap: tsTap, items: tsItems, fx: tsFx,
    abort() { const q = W_.tortoise; delete W_.tortoise; if (q && q.ending) mfCard('tortoise'); },
  });
}
function tsTap(x, y) {
  const st = TSS();
  if (st.ending) return;
  if (Math.abs(x - 48) < 14 && Math.abs(y - 74) < 13) { st.lookAt = G.t; rxSound('squeak', {k: .35}); return; }
  const i = tsAt(st, Math.floor((x - TS_X) / TS_T), Math.floor((y - TS_Y) / TS_T));
  if (i < 0) return;
  const {n, by} = tsWay(st, i);
  if (by >= 0) {                                                     // something's in the way
    if (st.bump && G.t - st.bump.t < .3) return;
    st.bump = {i, n, by, t: G.t}; st.bad++;
    rxSound('knock', {k: .5});
    cuHint(st.bad === 1 ? 'Bump! That one’s in its way.' : 'Something’s in its way. Which one can go first?', 2.2);
    if (st.bad >= 3) st.way = tsFree(st);
    return;
  }
  st.gone[i] = 1; st.off[i] = G.t; st.bad = 0; st.way = -1; st.bump = null;
  mnFX('roll', {x: witch.x, y: witch.y, k: .7});
  const left = st.gone.filter(g => !g).length;
  if (!left) { tsOut(); return; }
  rxKeep('tortoise', {gone: st.gone.join('')});
  if (left === 10 || left === 5) { st.lookAt = G.t; rxSound('squeak', {k: .35}); heartsAt(48, 60, 1); cuHint(left === 10 ? 'Two bright eyes are looking out of the shell…' : 'Out comes its head, to see what you’re doing!', 2.6); }
}
const tsFree = st => TS_STONES.findIndex((_, i) => !st.gone[i] && tsWay(st, i).by < 0);

// ------------------------------------------------------------------ out it comes
// Safe is saved first (mfKept), and the fall of rocks in the cave is gone too. It
// looks round, and plods down to the front; then the cave again, and right up to her toes.
function tsOut() {
  const st = TSS();
  if (st.ending || rescued('tortoise')) return;
  st.ending = {t: G.t};
  (save.mem || (save.mem = {})).tortoise = {stones: TS_STONES.length};
  mfKept('tortoise');
  const m = mm();
  if (m) for (const i of TORT_ROCKS) if (m.rocks.has(i)) { m.rocks.delete(i); tortSolid(m, i, false); }
  cuHow('The last one! The way’s clear…'); cuHint('The last one! The way’s clear…', 9);
  setTimeoutGame(() => { if (mgOn('tortoise')) { rxSound('chime', {note: 79}); rxSound('squeak', {k: .5}); } }, .9);
  setTimeoutGame(() => { if (mgOn('tortoise')) { heartsAt(48, 92, 3); rxSound('chime', {note: 84}); } }, 3.6);
  setTimeoutGame(() => {
    if (W_.tortoise !== st || !mgOn('tortoise')) return;
    mgEnd(); G.busy = true;
    st.ending = {t: G.t, world: true}; witch.dir = 'down';
    setTimeoutGame(() => { heartsAt(witch.x + 6, witch.y - 6, 2); mnFX('squeak', {x: witch.x, y: witch.y, k: .5}); tortSay('It plods right up to her toes, and bumps its nose against her boot. Found you.', 3); }, 1.9);
    setTimeoutGame(() => { G.busy = false; mfCard('tortoise'); }, 5);
    setTimeoutGame(() => { if (W_.tortoise === st) delete W_.tortoise; }, 60);
  }, 5.2);
}

// ------------------------------------------------------------------ drawing it
function tsItems(items, t) {
  const st = TSS(), left = st.gone.filter(g => !g).length, E = st.ending ? G.t - st.ending.t : -1, B = st.bump, near = G.t - st.lookAt < 1.6;
  TS_STONES.forEach(([a, b, w, h, d], i) => {
    const [dx, dy] = TS_DIR[d]; let x = TS_X + a * TS_T, y = TS_Y + b * TS_T, lift = 0;
    if (st.gone[i]) {
      const e = G.t - (st.off[i] ?? -9);
      if (e > .8) return;
      const go = e * e * 260 + e * 30; x += dx * go; y += dy * go; lift = Math.abs(Math.sin(e * 16)) * 1.5;
      for (let s = 0; s < 4; s++) { const p = (e * 2 + s / 4) % 1; items.push([y + h * TS_T, () => dot(x + w * TS_T / 2 - dx * (w * 7 + p * 9) + (s - 1.5) * 4 * Math.abs(dy), y + h * TS_T - 3 - dy * (h * 7 + p * 9) - p * 4 + (s - 1.5) * 3 * Math.abs(dx), s % 2 ? '#c09a86' : '#8a6458')]); }
    } else if (B && B.i === i && G.t - B.t < .36) {                    // up to it, a bump, and back
      const e = (G.t - B.t) / .36, go = (B.n * TS_T + 2) * (e < .45 ? e / .45 : 1 - (e - .45) / .55); x += dx * go; y += dy * go;
    } else if (B && B.by === i && G.t - B.t > .14 && G.t - B.t < .4) x += Math.round(Math.sin(G.t * 60));
    items.push([y + h * TS_T, () => {
      if (st.gone[i]) { ctx.globalAlpha = .3; ctx.fillStyle = '#2a161c'; ctx.fillRect(Math.round(x) + 1, Math.round(y) + 3, w * TS_T - 3, h * TS_T - 3); ctx.globalAlpha = 1; }
      sprite('cu_st_' + i, Math.round(x), Math.round(y - lift));
    }]);
  });
  if (E < 0) {
    const look = left > 10 ? (near ? 'tort_in_peek' : 'tort_in') : left > 5 ? (near || t % 5 < 3.4 ? 'tort_in_peek' : 'tort_in') : (t % 2.9) < .15 ? 'tort_closed' : near ? 'tort_joy' : 'tort_open';
    items.push([82, () => { footShadow(48, 82, 10, 2, 0, .25); feet(look, 48 + (B && G.t - B.t < .3 && left > 10 ? Math.round(Math.sin(G.t * 50) * .8) : 0), 82); }]);
  } else {
    const k = Math.max(0, Math.min(1, (E - 1.2) / 2.2)), y = 82 + 32 * k, look = E < .8 ? 'tort_open' : E < 1.2 || E > 3.4 ? (t % 2.2 < .15 ? 'tort_closed' : 'tort_joy') : 'tort_open';
    items.push([y, () => { footShadow(48, y, 10, 2, 0, .25); feet(look, 48 + (k > 0 && k < 1 ? Math.round(Math.sin(E * 7)) : 0), y - (k > 0 && k < 1 ? Math.floor(E * 5) % 2 : 0)); }]);
  }
}
function tsFx(t) {
  const st = TSS(), left = st.gone.filter(g => !g).length;
  cuGlow(8, 24, 30, .1 + .03 * Math.sin(t * 1.4), '255,140,60'); cuGlow(88, 60, 26, .08 + .03 * Math.sin(t * 1.1 + 2), '255,140,60'); cuGlow(10, 122, 26, .1 + .03 * Math.sin(t * 1.7 + 1), '255,140,60');
  cuGlow(48, 76, 26, .06 + (16 - left) * .008, '255,190,110');
  for (let s = 0; s < 6; s++) { const p = (t * .16 + s / 6) % 1, x = [6, 22, 58, 90, 74, 12][s] + Math.sin(t + s * 2) * 3; ctx.globalAlpha = Math.sin(p * Math.PI) * .8; dot(x, 128 - p * 70 - s * 7, s % 2 ? '#ffd27a' : '#ff9a4a'); }      // sparks, drifting up
  ctx.globalAlpha = 1;
  if (st.way >= 0 && !st.ending) { const [a, b, w, h] = TS_STONES[st.way]; cuGlow(TS_X + (a + w / 2) * TS_T, TS_Y + (b + h / 2) * TS_T, 20, .32 + .16 * Math.sin(t * 4.2), '255,240,170'); drawSparkle(TS_X + (a + w) * TS_T - 4, TS_Y + b * TS_T + 3, t, true); }
}
// back in the cave: a slow plod, up to her boot
function tsWorldItems(items, t) {
  const st = W_.tortoise;
  if (!st || !st.ending || !st.ending.world) return;
  const e = G.t - st.ending.t, k = Math.min(1, e / 1.9), x = witch.x + 44 - 36 * k, y = witch.y + 10;
  items.push([y + 1, () => { footShadow(x, y, 10, 1.8, 0, .22); feetFlip(k < 1 ? 'tort_walk_' + (Math.floor(t * 5) % 2) : 'tort_walk_joy', x, y, true); }]);
}
