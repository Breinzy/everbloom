'use strict';
// Biscuit, the corgi down the rabbit hole (animal_rescue.md, lost dog 16), on a screen
// of its own (closeup.js): Clover Meadow, cut away. She's chased all the rabbits down
// the wrong burrows and got stuck in the middle one herself, head first. Tap a burrow
// and the top rabbit pops up on the grass; tap another and in it goes. Any rabbit can
// sit on any other, so nothing's ever a dead end; four of a family together settle down
// and stay. All three families home, and they thump, all together, and out she pops.
// Help, quietly: after a good many hops, three taps that go nowhere, or a long pause, the
// best next rabbit gleams.
// save.rx.biscuit: {b: who's in each burrow, from the bottom up}. Loaded after
// lostdogs.js; shares the page's globals.

const WR_CU = {w: 96, h: 112, bg: 'cu_warren', place: 'Clover Meadow'}, WR_X = [10, 27, 69, 86], WR_CAP = 4, WR_FROM = 'wgb/bwg/gbw/wbg', WR_PATIENCE = 26;
const WR_HOW = 'Put each rabbit family back in its own burrow, and they’ll push Biscuit out.';
const WRS = () => W_.biscuit || (W_.biscuit = {b: [], up: -1, upAt: 0, hops: [], full: null, n: 0, way: null, home: {}, ending: null});
const wrSettled = b => b.length === WR_CAP && [...b].every(c => c === b[0]);
const wrDone = b => b.every(t => !t || wrSettled(t));

function warrenGame() {
  if (!cuReady()) { artWait('closeup', warrenGame, () => G.zone === 'meadow' && dogStage('biscuit') === 'asked'); return; }
  delete W_.biscuit;
  const st = WRS(), s = save.rx && save.rx.biscuit && save.rx.biscuit.b, ok = typeof s === 'string' && /^[wbg]{0,4}(\/[wbg]{0,4}){3}$/.test(s) && ['w', 'b', 'g'].every(c => s.split(c).length === 5) && !wrDone(s.split('/'));
  st.b = (ok ? s : WR_FROM).split('/');
  mgStart({k: 'biscuit', how: WR_HOW, cu: WR_CU, tap: wrTap, tick: wrTick, items: wrItems, fx: wrFx,
    abort() { const q = W_.biscuit; delete W_.biscuit; if (q && q.ending) dogOut('biscuit', 'joy'); },
  });
}
function wrTap(x, y) {
  const st = WRS();
  if (st.ending || y < 18) return;
  if (Math.abs(x - 48) < 10) { st.kick = G.t; rxSound('squeak', {k: .4}); wrNo(st, st.up < 0 ? 'She’s stuck fast! The rabbits could push, if they were all home.' : 'Not in with Biscuit! Pop it in another burrow.'); return; }
  let i = 0; WR_X.forEach((c, j) => { if (Math.abs(x - c) < Math.abs(x - WR_X[i])) i = j; });
  if (st.up < 0) {
    if (!st.b[i]) { wrNo(st, 'Nobody in that one. Tap a burrow with a rabbit in it.'); return; }
    if (wrSettled(st.b[i])) { st.home[i] = G.t; rxSound('squeak', {k: .35}); wrNo(st, 'That family’s all home, and settled.'); return; }
    st.up = i; st.upAt = G.t; rxSound('pop', {k: .4});
    if (st.way && st.no) cuNo(st, i === st.way[0] ? 'Now the burrow that’s glowing.' : 'Not that one. Tap it again to put it back.', 4);
    return;
  }
  if (i === st.up) { st.hops.push({c: st.b[i].slice(-1), from: i, to: i, slot: st.b[i].length - 1, t: G.t}); st.up = -1; rxSound('tick'); wrNo(st); return; }
  if (st.b[i].length >= WR_CAP) { st.full = {i, t: G.t}; rxSound('knock', {k: .4}); wrNo(st, wrSettled(st.b[i]) ? 'That family’s all home, and settled.' : 'No room in that one!'); return; }
  const c = st.b[st.up].slice(-1);
  st.b[st.up] = st.b[st.up].slice(0, -1);
  st.hops.push({c, from: st.up, to: i, slot: st.b[i].length, t: G.t});
  st.b[i] += c; st.up = -1; st.n++; st.way = null; cuFound(st);
  rxSound('rustle', {k: .4});
  if (wrDone(st.b)) { wrOut(); return; }
  rxKeep('biscuit', {b: st.b.join('/')});
  if (wrSettled(st.b[i])) {
    setTimeoutGame(() => { if (mgOn('biscuit')) { st.home[i] = G.t; heartsAt(WR_X[i], 48, 2); rxSound('chime', {note: st.b.filter(wrSettled).length > 1 ? 81 : 76}); } }, .45);
    cuHint(st.b.filter(wrSettled).length > 1 ? 'Two families home! Just one more.' : 'One family, all home and settled!', 2.6);
  }
  if (st.n >= WR_PATIENCE) st.way = wrNext(st.b);
}
// a tap that got her nowhere: after three, it shows her one that would
function wrNo(st, text) {
  cuLost(st);
  if (cuStuck(st) && (st.way = st.way || wrNext(st.b))) cuNo(st, st.up < 0 ? 'Try the rabbit that’s glowing.' : 'Try the burrow that’s glowing.');
  else if (text) cuNo(st, text);
}
function wrTick() {
  const st = WRS();
  if (!st.way && !st.ending && cuStuck(st)) st.way = wrNext(st.b);
}
// the best next hop: which burrow, to which (the fewest hops from here)
function wrNext(b) {
  const h = s => s.reduce((n, t) => { let i = 0; while (i < t.length && t[i] === t[0]) i++; return n + t.length - i; }, 0), key = s => s.slice().sort().join('/');
  const open = [[h(b), 0, b, null]], seen = {[key(b)]: 0};
  for (let n = 0; open.length && n < 6000; n++) {
    let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0] || (open[i][0] === open[m][0] && open[i][1] > open[m][1])) m = i;
    const [, g, s, first] = open[m]; open[m] = open[open.length - 1]; open.pop();
    if (wrDone(s)) return first;
    s.forEach((t, i) => { if (!t || wrSettled(t)) return; s.forEach((u, j) => {
      if (i === j || u.length >= WR_CAP) return;
      const q = s.slice(); q[i] = t.slice(0, -1); q[j] = u + t.slice(-1); const k = key(q);
      if (!(k in seen) || g + 1 < seen[k]) { seen[k] = g + 1; open.push([g + 1 + h(q), g + 1, q, first || [i, j]]); }
    }); });
  }
  return null;
}

// ------------------------------------------------------------------ thump, thump, thump
// Found is saved first (dogKept). Three thumps, each with her a little further out; a
// pop, and she lands on the grass; then the meadow again, and off home she goes.
function wrOut() {
  const st = WRS();
  if (st.ending) return;
  st.ending = {t: G.t};
  dogKept('biscuit');
  cuHow('All home! And… thump, thump, thump…'); cuHint('All home! And… thump, thump, thump…', 9);
  const on = (s, fn) => setTimeoutGame(() => { if (W_.biscuit === st && mgOn('biscuit')) fn(); }, s);
  [0, 1, 2].forEach(i => on(1 + i * .5, () => rxSound('knock', {k: .5 + i * .15})));
  on(2.5, () => { rxSound('pop'); for (let i = 0; i < 6; i++) fx.puffs.push({x: 40 + i * 3, y: 43, t: G.t + i * .02, c: i % 2 ? '#c49a6c' : '#8ac46a'}); });
  on(3.35, () => { rxSound('chime', {note: 88}); heartsAt(48, 22, 3); cuHow('POP! Out comes Biscuit!'); cuHint('POP! Out comes Biscuit!', 9); });
  on(5.4, () => { mgEnd(); dogOut('biscuit', 'joy'); setTimeoutGame(() => { if (W_.biscuit === st) delete W_.biscuit; }, 9); });
}

// ------------------------------------------------------------------ drawing it
const wrY = s => 100 - s * 13;
function wrItems(items, t) {
  const st = WRS(), E = st.ending ? G.t - st.ending.t : -1, n = st.b.filter(wrSettled).length;
  st.hops = st.hops.filter(h => G.t - h.t < .5);
  const thump = E > 1 && E < 2.5 ? Math.abs(Math.sin((E - 1) * Math.PI / .5)) * 3 : E > 3.3 ? Math.abs(Math.sin(E * 7)) * 1.6 : 0;
  st.b.forEach((b, i) => [...b].forEach((c, s) => {
    if (st.hops.some(h => h.to === i && h.slot === s)) return;
    if (i === st.up && s === b.length - 1) {                          // up on the grass, waiting to be told where
      const k = Math.min(1, (G.t - st.upAt) / .16), e = 1 - (1 - k) * (1 - k);
      items.push([200, () => { if (st.way) { const back = st.way[0] !== i, j = back ? i : st.way[1]; cuGlow(WR_X[j], wrY(st.b[j].length - (back ? 1 : 0)) - 5, 13, .4 + .15 * Math.sin(t * 5), '255,240,150'); drawSparkle(WR_X[j] + 6, wrY(st.b[j].length - (back ? 1 : 0)) - 11, t, true); } feet('cu_rab_' + c, WR_X[i], wrY(s) + (45 - wrY(s)) * e - (k >= 1 ? Math.abs(Math.sin(t * 6)) * 1.5 : 0)); }]);
      return;
    }
    const nap = wrSettled(b), shake = st.full && st.full.i === i && G.t - st.full.t < .3 ? Math.round(Math.sin(G.t * 60)) : 0, hop = nap && st.home[i] && G.t - st.home[i] < .5 ? Math.abs(Math.sin((G.t - st.home[i]) * 12)) * 2 : 0;
    const blink = (t + i * .7 + s * 1.3) % 3.7 < .14;
    items.push([wrY(s), () => feet('cu_rab_' + c + (nap && !(E > 2.4) || blink ? '_c' : ''), WR_X[i] + shake, wrY(s) - hop - thump)]);
  }));
  for (const h of st.hops) {                                         // on its way: over the grass, and down
    const e = G.t - h.t, far = h.from !== h.to, a = far ? .26 : 0, k = far ? Math.min(1, e / a) : 1, d = Math.max(0, Math.min(1, (e - a) / .2));
    items.push([200, () => feet('cu_rab_' + h.c, WR_X[h.from] + (WR_X[h.to] - WR_X[h.from]) * k, 45 - Math.sin(k * Math.PI) * 14 + (wrY(h.slot) - 45) * d * d)]);
  }
  if (E < 2.5) {                                                     // Biscuit, kicking
    const busy = G.t - (st.kick ?? -9) < 1 || E > 1, f = Math.floor(t * (busy ? 9 : 2.6)) % 2, mood = E >= 0 || n > 1 ? '_j' : (t % 3.3) < .15 ? '_c' : '', rise = E > 1 ? Math.floor((E - 1) / .5 + .5) * 2 : 0;
    items.push([150, () => sprite('cu_bis_' + f + mood, 39, 31 - rise)]);
  } else {                                                           // and out: up, over, and down on the grass
    const e = E - 2.5, k = Math.min(1, e / .85), y = 46 - (k < 1 ? Math.sin(k * Math.PI) * 30 : Math.abs(Math.sin(e * 8)) * 2);
    items.push([210, () => { ctx.save(); ctx.translate(48, y - 9); if (k < 1) ctx.rotate(Math.PI * (1 + Math.round(k * 4) / 4 * 1)); giftIcon('dog_biscuit_joy', 0, 9); ctx.restore(); }]);
  }
}
function wrFx(t) {
  const st = WRS();
  if (st.way && st.up < 0 && !st.ending) { const i = st.way[0], y = wrY(st.b[i].length - 1); cuGlow(WR_X[i], y - 5, 14, .34 + .16 * Math.sin(t * 4.2), '255,240,150'); drawSparkle(WR_X[i] + 6, y - 11, t, true); }
}
DOG_GAME.biscuit = warrenGame;
