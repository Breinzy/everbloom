'use strict';
// The snow leopard cub: hide-and-seek, turned round (animal_rescue.md, floor 47), on a
// screen of its own (closeup.js). This time she hides and it seeks. It sits and looks
// about a snowy hall; tap the heap of snow it can't see from there. Frosted ice hides
// you, clear ice doesn't. Then it starts to prowl, between two spots marked with paw
// prints, and the heap has to be hidden from both. Its look runs out over the snow to
// the heap she picked, so a wrong one shows exactly why. Four times it can't find her,
// and pounces on the wrong heap. Then its ears droop, and the last thing to do is let
// it find her.
// Help, quietly: after two wrong in a room, everything it can see is dotted in.
// save.rx.snowleopard: {n: rooms done}. Loaded after minefriends.js; shares the
// page's globals.

const HS_CU = {w: 96, h: 134, bg: 'cu_frost', place: 'The Frost Vaults'};
// at: where it looks from; ice: x, y, clear?; heaps; hid: the one it can't see
const HS_ROOMS = [
  {at: [[21, 95]], ice: [[25, 75, 0], [79, 98, 0], [44, 96, 0]], heaps: [[55, 73], [31, 48], [68, 45], [54, 123], [83, 65]], hid: 1},
  {at: [[76, 114]], ice: [[44, 119, 0], [12, 74, 0], [21, 93, 0], [53, 70, 1], [52, 92, 1]], heaps: [[37, 99], [40, 47], [23, 119], [80, 85], [14, 45], [35, 71]], hid: 2},
  {at: [[75, 113], [18, 113]], ice: [[61, 72, 0], [38, 68, 0], [52, 95, 0], [12, 92, 1]], heaps: [[46, 121], [50, 46], [30, 87], [79, 47], [82, 73], [14, 67]], hid: 1},
  {at: [[18, 73], [76, 113]], ice: [[39, 61, 0], [65, 74, 0], [33, 96, 0], [19, 121, 1], [56, 111, 1]], heaps: [[83, 73], [59, 52], [22, 44], [46, 76], [40, 116], [83, 46]], hid: 1},
];
const HS_HOW = ['Hide! Tap the heap of snow it can’t see from where it’s sitting.', 'You can see right through clear ice. Which heap can’t it see?', 'Now it’s prowling. Which heap can’t it see from either spot?', 'Still prowling, and more clear ice. Where can’t it see?', 'It’s looked everywhere… Let it find you! Hide where it can see.'];
const HSS = () => W_.snowleopard || (W_.snowleopard = {n: 0, phase: 'pick', t: G.t, x: 0, y: 0, flip: false, spot: 0, pick: -1, looks: [], miss: 0, flat: -1, from: null, puffs: [], ending: null});
const hsRoom = st => HS_ROOMS[Math.min(st.n, 3)];

// what's between a place it looks from and a heap: where its look stops, or null if it gets there
function hsStop(R, a, b) {
  let best = null;
  for (const [x, y, clear] of R.ice) {
    if (clear) continue;
    const L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, k = ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / L2;
    if (k <= .05 || k >= .95) continue;
    if (Math.hypot(x - a[0] - (b[0] - a[0]) * k, y - a[1] - (b[1] - a[1]) * k) <= 5 && (best === null || k < best)) best = k;
  }
  return best;
}
const hsSees = (R, i) => R.at.some(a => hsStop(R, a, R.heaps[i]) === null);

// ------------------------------------------------------------------ playing it
function leoGame() {
  if (!mfArt(Z) || !cuReady()) { artWait('minefriends closeup', leoGame, () => Z.id === 'mine' && !rescued('snowleopard')); return; }
  delete W_.snowleopard;
  const st = HSS(), s = save.rx && save.rx.snowleopard;
  st.n = s && Number.isInteger(s.n) && s.n > 0 && s.n < 5 ? s.n : 0;
  mgStart({k: 'snowleopard', how: HS_HOW[st.n], cu: HS_CU, tap: hsTap, tick: hsTick, under: hsUnder, items: hsItems, fx: hsFx,
    abort() { const q = W_.snowleopard; delete W_.snowleopard; if (q && q.ending) mfCard('snowleopard'); },
  });
  hsEnter(st);
}
function hsEnter(st) {
  const R = hsRoom(st);
  st.phase = 'pick'; st.t = G.t; st.spot = 0; st.pick = -1; st.looks = []; st.miss = 0; st.flat = -1; st.from = null; [st.x, st.y] = R.at[0];
  cuHow(HS_HOW[st.n]);
}
function hsTap(x, y) {
  const st = HSS(), R = hsRoom(st);
  if (st.ending || st.phase !== 'pick') return;
  let hit = -1, d = 14;
  R.heaps.forEach(([a, b], i) => { const q = Math.hypot(x - a, y - b + 5); if (q < d) { d = q; hit = i; } });
  if (hit < 0) { if (Math.hypot(x - st.x, y - st.y + 10) < 14) { rxSound('squeak', {k: .4}); return; } if (R.ice.some(([a, b]) => Math.abs(x - a) < 9 && y < b && y > b - 20)) cuHint('Tap a heap of snow to hide behind.', 2); return; }
  st.pick = hit; st.looks = [];
  st.puffs.push({x: R.heaps[hit][0], y: R.heaps[hit][1] - 3, t: G.t});
  rxSound('rustle', {k: .6});
  hsLook(st, st.from && st.from.k < .5 ? st.from.spot : st.spot);
}
// off it goes to a spot, and looks towards the heap
function hsLook(st, spot) {
  const [x, y] = hsRoom(st).at[spot], far = Math.hypot(x - st.x, y - st.y);
  st.go = {x0: st.x, y0: st.y, x, y, spot, dur: far < 2 ? .25 : .25 + far / 130}; st.phase = 'go'; st.t = G.t; st.from = null;
}
const hsMove = (st, x0, y0, x1, y1, k) => { st.x = x0 + (x1 - x0) * k; st.y = y0 + (y1 - y0) * k; if (Math.abs(x1 - x0) > 1) st.flip = x1 < x0; };
function hsTick() {
  const st = HSS(), e = G.t - st.t, R = hsRoom(st);
  if (st.ending) return;
  if (st.phase === 'pick') {                                         // prowling: a look about, and over to the other spot
    if (R.at.length < 2) return;
    const [a, b] = [R.at[st.spot], R.at[1 - st.spot]], dur = Math.hypot(a[0] - b[0], a[1] - b[1]) / 42;
    if (e < 1.8) return;
    const k = Math.min(1, (e - 1.8) / dur);
    st.from = {k, spot: st.spot}; hsMove(st, a[0], a[1], b[0], b[1], k);
    if (k >= 1) { st.spot = 1 - st.spot; st.t = G.t; st.from = null; }
  } else if (st.phase === 'go') {
    const g = st.go, k = Math.min(1, e / g.dur);
    hsMove(st, g.x0, g.y0, g.x, g.y, k);
    if (k >= 1) { st.spot = g.spot; st.phase = 'look'; st.t = G.t; st.looks.push({spot: g.spot, stop: hsStop(R, R.at[g.spot], R.heaps[st.pick]), t: G.t}); rxSound('tick'); }
  } else if (st.phase === 'look' && e > .95) {
    const L = st.looks[st.looks.length - 1];
    if (L.stop === null) hsSeen(st);
    else if (st.looks.length < R.at.length) hsLook(st, 1 - st.spot);
    else hsHidden(st);
  } else if (st.phase === 'seen' && e > 1.7) { st.phase = 'pick'; st.t = G.t; st.pick = -1; st.looks = []; cuHow(HS_HOW[st.n]); }
  else if (st.phase === 'lost') {                                    // where's she gone? And a pounce on the wrong heap
    if (e < .9) return;
    const p = R.heaps[st.prey], a = R.at[st.spot], k = Math.min(1, (e - .9) / .55);
    if (st.flat < 0) { hsMove(st, a[0], a[1], p[0], p[1] + 1, k); if (k >= 1) { st.flat = st.prey; st.puffs.push({x: p[0], y: p[1] - 2, t: G.t, big: 1}); mnFX('thump', {x: witch.x, y: witch.y, k: .6}); rxSound('rustle'); } }
    if (e > 2.5) { st.phase = 'flurry'; st.t = G.t; st.next = 0; rxSound('swish', {k: .6}); }
  } else if (st.phase === 'flurry') {
    if (!st.next && e > .5) { st.next = 1; st.n++; const t = st.t; hsEnter(st); st.phase = 'flurry'; st.t = t; }
    if (e > 1) { st.phase = 'pick'; st.t = G.t; }
  }
}
function hsSeen(st) {
  const R = hsRoom(st);
  if (st.n === 4) { hsFound(st); return; }
  st.phase = 'seen'; st.t = G.t; st.miss++;
  const [a, b] = [R.at[st.spot], R.heaps[st.pick]], thru = R.ice.some(([x, y, clear]) => clear && Math.abs((x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]) < 6 && (x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1]) > 0 && Math.hypot(x - a[0], y - a[1]) < Math.hypot(b[0] - a[0], b[1] - a[1]));
  mnFX('mrrp', {x: witch.x, y: witch.y, k: .5});
  cuHint(thru ? 'It can see you right through that ice! Try another.' : 'It can see you there! Try another.', 2.2);
}
function hsHidden(st) {
  const R = hsRoom(st);
  if (st.n === 4) { st.phase = 'seen'; st.t = G.t; cuHint('It can’t see you there. Somewhere it can!', 2.2); return; }
  const a = R.at[st.spot];
  st.phase = 'lost'; st.t = G.t;
  st.prey = R.heaps.map((h, i) => i).filter(i => i !== st.pick && hsStop(R, a, R.heaps[i]) === null).sort((i, j) => Math.hypot(R.heaps[i][0] - a[0], R.heaps[i][1] - a[1]) - Math.hypot(R.heaps[j][0] - a[0], R.heaps[j][1] - a[1]))[0];
  if (st.prey === undefined) st.prey = (st.pick + 1) % R.heaps.length;
  rxKeep('snowleopard', {n: st.n + 1});
  rxSound('chime', {note: [76, 79, 81, 84][st.n]});
  cuHint(['Hidden! It can’t think where you’ve gone.', 'Hidden again! Its head’s on one side.', 'It can’t find you anywhere!', 'Not there either… Its ears are starting to droop.'][st.n], 3);
}

// ------------------------------------------------------------------ found
// Safe is saved first (mfKept). A run, a wiggle and a pounce; then the cave again, and
// its tail goes right round her ankle.
function hsFound(st) {
  if (st.ending || rescued('snowleopard')) return;
  const R = hsRoom(st), h = R.heaps[st.pick], a = R.at[st.spot], L = Math.hypot(h[0] - a[0], h[1] - a[1]), k = Math.max(0, 1 - 26 / L);
  st.ending = {t: G.t, a, h, b: [a[0] + (h[0] - a[0]) * k, a[1] + (h[1] - a[1]) * k], run: L * k / 80};
  st.flip = h[0] < a[0];
  (save.mem || (save.mem = {})).snowleopard = {hid: 4};
  mfKept('snowleopard');
  cuHow('It’s seen you! Here it comes…'); cuHint('It’s seen you! Here it comes…', 9);
  mnFX('mrrp', {x: witch.x, y: witch.y, k: .8});
  const at = .6 + st.ending.run + .9 + .35;
  setTimeoutGame(() => { if (!mgOn('snowleopard')) return; st.flat = st.pick; st.puffs.push({x: h[0], y: h[1] - 2, t: G.t, big: 1}); mnFX('thump', {x: witch.x, y: witch.y, k: .7}); rxSound('chime', {note: 88}); heartsAt(h[0], h[1] - 20, 3); cuHow('Found you!'); cuHint('Found you!', 9); }, at);
  setTimeoutGame(() => {
    if (W_.snowleopard !== st || !mgOn('snowleopard')) return;
    mgEnd(); G.busy = true;
    st.ending = {t: G.t, world: true}; witch.dir = 'down';
    setTimeoutGame(() => { heartsAt(witch.x + 5, witch.y - 8, 2); mnFX('mrrp', {x: witch.x, y: witch.y, k: .5}); leoSay('It winds its long, fat tail right round her ankle, and won’t let go. Found you.', 3); }, .9);
    setTimeoutGame(() => { G.busy = false; mfCard('snowleopard'); }, 4);
    setTimeoutGame(() => { if (W_.snowleopard === st) delete W_.snowleopard; }, 60);
  }, at + 2.2);
}

// ------------------------------------------------------------------ drawing it
// its look, dotted out over the snow, k of the way
function hsLine(a, b, k, stop, faint) {
  const end = stop === null ? 1 : stop - 9 / Math.hypot(b[0] - a[0], b[1] - a[1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 5);
  for (let i = 3; i <= n; i++) {
    const q = i / n;
    if (q > Math.min(k, end)) break;
    const x = Math.round(a[0] + (b[0] - a[0]) * q), y = Math.round(a[1] - 4 + (b[1] - a[1]) * q);
    ctx.globalAlpha = faint ? .5 : 1;
    ctx.fillStyle = faint ? '#e08a5a' : stop === null ? '#c8562e' : '#5a4a86'; ctx.fillRect(x - 1, y, 3, 2);
    if (!faint) { ctx.fillStyle = stop === null ? '#ffb45e' : '#a99be0'; ctx.fillRect(x - 1, y, 2, 1); }
  }
  ctx.globalAlpha = 1;
}
function hsUnder(t) {
  const st = HSS(), R = hsRoom(st);
  if (R.at.length > 1) for (const [x, y] of R.at) sprite('cu_paws', x - 7, y - 5, .9);
  if (st.miss >= 2 && st.phase === 'pick') for (const a of R.at) for (const h of R.heaps) if (hsStop(R, a, h) === null) hsLine(a, h, 1, null, true);
}
function hsItems(items, t) {
  const st = HSS(), R = hsRoom(st), e = G.t - st.t, E = st.ending ? G.t - st.ending.t : -1;
  for (const [x, y, clear] of R.ice) items.push([y, () => { ctx.globalAlpha = .16; ctx.fillStyle = '#2c4a80'; ctx.fillRect(x - 9, y - 1, 19, 3); ctx.globalAlpha = 1; feet(clear ? 'cu_ice_c' : 'cu_ice_f', x, y + 1); }]);
  R.heaps.forEach(([x, y], i) => items.push([y - .5, () => {
    if (st.flat === i) { feet('cu_heap_b', x, y + 1); return; }
    const w = st.pick === i && st.phase === 'go' && e < .3 ? Math.round(Math.sin(G.t * 50)) : 0;
    feet('cu_heap', x + w, y + 1);
    if (st.pick === i && st.phase !== 'flurry') for (let s = 0; s < 2; s++) { const p = (t * .5 + s / 2) % 1; ctx.globalAlpha = (1 - p) * .8; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x + 2 + s * 3 + Math.sin(p * 5 + s) * 1.5), Math.round(y - 11 - p * 9), 2 + Math.round(p * 2), 2); ctx.globalAlpha = 1; }       // her breath, over the top of it
  }]));
  if (E < .6) for (const L of st.looks) items.push([998, () => {
    const a = R.at[L.spot], b = R.heaps[st.pick]; if (!b) return;
    hsLine(a, b, (G.t - L.t) / .6, L.stop, false);
    if (L.stop !== null && G.t - L.t > .5) drawSparkle(a[0] + (b[0] - a[0]) * L.stop, a[1] - 9 + (b[1] - a[1]) * L.stop, t, false);
  }]);
  // the cub
  let x = st.x, y = st.y, look = 'leo_open', side = false, lift = 0, mark = '';
  const blink = (t % 3.1) < .14, trot = 'leo_run_' + (Math.floor(t * 9) % 2);
  if (E >= 0) {
    const {a, b, h, run} = st.ending;
    if (st.ending.world) return;
    if (E < .6) { look = 'leo_joy'; [x, y] = a; lift = Math.abs(Math.round(Math.sin(E * 14) * 3)); mark = '!'; }
    else if (E < .6 + run) { side = true; look = 'leo_run_' + (Math.floor(t * 12) % 2); const k = (E - .6) / run; x = a[0] + (b[0] - a[0]) * k; y = a[1] + (b[1] - a[1]) * k; }
    else if (E < 1.5 + run) { side = true; look = 'leo_crouch_' + (Math.floor(t * 9) % 2); [x, y] = b; }
    else if (E < 1.85 + run) { side = true; look = 'leo_leap'; const k = (E - 1.5 - run) / .35; x = b[0] + (h[0] - b[0]) * k; y = b[1] + (h[1] + 1 - b[1]) * k; lift = Math.sin(k * Math.PI) * 12; }
    else { look = 'leo_joy'; x = h[0]; y = h[1] + 1; lift = Math.abs(Math.round(Math.sin(E * 7) * 1.6)); }
  } else if (st.phase === 'go' && st.go.dur > .3) { side = true; look = trot; }
  else if (st.phase === 'pick' && st.from) { side = true; look = trot; }
  else if (st.phase === 'seen') { if (st.n < 4) { look = 'leo_joy'; lift = e < .8 ? Math.abs(Math.round(Math.sin(e * 12) * 3)) : 0; mark = e < 1 ? '!' : ''; } else look = 'leo_teary'; }
  else if (st.phase === 'lost') { if (e < .9) { mark = '?'; look = st.n > 2 ? 'leo_teary' : 'leo_open'; } else if (st.flat < 0) { side = true; look = 'leo_leap'; lift = Math.sin(Math.min(1, (e - .9) / .55) * Math.PI) * 14; } else look = e < 2 ? (blink ? 'leo_closed' : 'leo_open') : 'leo_teary'; }
  else look = blink ? 'leo_closed' : st.n === 4 ? 'leo_teary' : 'leo_open';
  items.push([y + .2, () => {
    footShadow(x, y, lift > 3 ? 7 : 10, 1.8, 0, lift > 3 ? .14 : .2);
    if (side) feetFlip(look, x, y - lift, st.flip); else feet(look, x + (st.phase === 'lost' && e < .9 ? Math.round(Math.sin(e * 6)) : 0), y - lift);
    if (mark) {                                                      // a little bubble, with a ! or a ? in it
      const X = Math.round(x) + 9, Y = Math.round(y - 32 - lift);
      ctx.fillStyle = '#4a3350'; ctx.fillRect(X - 4, Y - 1, 9, 11); ctx.fillRect(X - 5, Y, 11, 9); ctx.fillRect(X - 4, Y + 10, 3, 2);
      ctx.fillStyle = '#fffaf2'; ctx.fillRect(X - 3, Y, 7, 9); ctx.fillRect(X - 4, Y + 1, 9, 7); ctx.fillRect(X - 3, Y + 9, 2, 1);
      ctx.fillStyle = mark === '!' ? '#d2503c' : '#5a6ea8';
      if (mark === '!') { ctx.fillRect(X, Y + 1, 2, 4); ctx.fillRect(X, Y + 6, 2, 2); } else { ctx.fillRect(X - 1, Y + 1, 3, 1); ctx.fillRect(X + 2, Y + 2, 1, 2); ctx.fillRect(X, Y + 4, 2, 1); ctx.fillRect(X, Y + 6, 1, 1); }
    }
  }]);
  st.puffs = st.puffs.filter(p => G.t - p.t < .8);
  for (const p of st.puffs) items.push([p.y + 4, () => { const k = (G.t - p.t) / .8, n = p.big ? 14 : 7; ctx.globalAlpha = 1 - k; for (let s = 0; s < n; s++) { const a = s * 2.4, r = k * (p.big ? 17 : 9) * (.6 + (s % 3) * .25), w = s % 3 === 1 && k < .6 ? 3 : 2; ctx.fillStyle = s % 3 ? '#ffffff' : '#a9c0e2'; ctx.fillRect(Math.round(p.x + Math.cos(a) * r), Math.round(p.y + Math.sin(a) * r * .5 - Math.sin(k * Math.PI) * (p.big ? 10 : 5)), w, w); } ctx.globalAlpha = 1; }]);
}
function hsFx(t) {
  const st = HSS();
  for (let s = 0; s < 24; s++) { const p = (t * .05 + s * .137) % 1; ctx.globalAlpha = .85; dot((s * 37 + Math.sin(t * .8 + s) * 5 + 96) % 96, p * 240 - 50, '#ffffff'); }       // a little snow, sifting down
  ctx.globalAlpha = 1;
  if (st.phase !== 'flurry') return;
  const k = Math.min(1, (G.t - st.t)), a = Math.sin(k * Math.PI);        // snow across everything, and it's another corner of the hall
  ctx.globalAlpha = Math.min(1, a * 1.6); ctx.fillStyle = '#eaf2fc'; ctx.fillRect(-400, -400, 1200, 1200);
  ctx.fillStyle = '#ffffff'; for (let s = 0; s < 110; s++) ctx.fillRect(Math.round((s * 29 + k * 160) % 120 - 12), (s * 47) % 250 - 50, 3, 2);
  ctx.globalAlpha = 1;
}
// back in the cave: over to her, and round her ankle
function hsWorldItems(items, t) {
  const st = W_.snowleopard;
  if (!st || !st.ending || !st.ending.world) return;
  const e = G.t - st.ending.t, k = Math.min(1, e / .7), x = witch.x + 52 - 48 * k, y = witch.y + 9;
  items.push([y + 1, () => { footShadow(x, y, 10, 1.8, 0, .2); if (k < 1) feetFlip('leo_run_' + (Math.floor(t * 12) % 2), x, y, true); else feet('leo_curl', x, y); }]);
}
