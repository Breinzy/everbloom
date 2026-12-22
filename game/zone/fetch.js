'use strict';
// The bridge pup: a game of fetch (animal_rescue.md, Bramblebrook), on a screen of
// its own (closeup.js). It's in the hollow under the stone bridge, watching Yuuki's
// pink ball. Tap which way to roll the ball (or swipe): across the green it goes,
// till it bumps into something. Crates and sacks and barrels are in the way, so it's
// a matter of finding which bumps lead to the pup. Three goes: it grabs the ball,
// tosses it back, and trots a little further out each time; and the third time it
// carries the ball out by itself and drops it right in front of her. From anywhere
// the ball can stop there's a way to the pup, so it can't be got stuck.
// Then Theo comes running (pupAdopted, brook.js), and some days he and Dragon are at
// the same game. Help, quietly: after a good many rolls the way to go next gleams.
// save.rx.dragon: {n: how many times it's fetched}. Loaded after rescues.js; shares
// the page's globals.

// the green (tools/art/world/closeups.py has the same map): b barrel, c crate, s sack
const FB_MAP = ['.....b', '.c....', '....c.', 's...bs', '..c...', '......', '...b..'], FB_START = [4, 6];
const FB_CU = {w: 96, h: 124, bg: 'cu_yard', place: 'Under the Bridge'}, FB_X = 3, FB_Y = 22, FB_W = 15, FB_H = 14;
const FB_PUP = [[3, -1], [4, 1], [1, 3]];                          // where it waits: in the hollow, then out on the green
const FB_WALK = [[[3, -1], [3, 0], [4, 0], [4, 1]], [[4, 1], [3, 1], [3, 2], [1, 2], [1, 3]], [[1, 3], [1, 5], [4, 5]]];
const FB_HOW = 'It wants to play! Roll the ball to it. The ball rolls till it bumps into something.', FB_DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const fbXY = ([c, r]) => r < 0 ? [FB_X + c * FB_W + 7, 21] : [FB_X + c * FB_W + 7, FB_Y + r * FB_H + 11];
const FBS = () => W_.dragon || (W_.dragon = {n: 0, at: FB_START.slice(), roll: null, bump: null, pend: null, pup: null, toss: null, rolls: 0, way: -1, joyT: -9, ending: null});
const fbSame = (a, b) => a[0] === b[0] && a[1] === b[1];

// where it ends up, rolled that way from there with the pup at g
function fbRoll(at, d, g) {
  let [c, r] = at;
  const [dx, dy] = FB_DIR[d];
  for (;;) {
    const n = [c + dx, r + dy];
    if (fbSame(n, g)) return g;
    if (!FB_MAP[n[1]] || FB_MAP[n[1]][n[0]] !== '.') return [c, r];
    [c, r] = n;
  }
}
// which way next, by the shortest way to the pup (-1: it's there)
function fbWay(at, g) {
  const q = [[at, -1]], seen = new Set([at.join()]);
  while (q.length) {
    const [p, first] = q.shift();
    if (fbSame(p, g)) return first;
    for (let d = 0; d < 4; d++) { const n = fbRoll(p, d, g); if (!seen.has(n.join())) { seen.add(n.join()); q.push([n, first < 0 ? d : first]); } }
  }
  return -1;
}

// ------------------------------------------------------------------ playing it
function pupGame() {
  if (!cuReady() || !BRK.rects) { setTimeoutGame(() => { if (!MG && Z.id === 'town' && !pupStage()) pupGame(); }, .3); return; }
  delete W_.dragon;
  const st = FBS(), n = save && save.rx && save.rx.dragon && save.rx.dragon.n;
  st.n = n === 1 || n === 2 ? n : 0;
  mgStart({k: 'dragon', how: FB_HOW, pips: false, cu: FB_CU, tap: fbTap, drag: fbDrag, tick: fbTick, items: fbItems, fx: fbFx,
    abort() { const s = W_.dragon; delete W_.dragon; if (s && s.ending) pupAdopted(); },
  });
}
const fbBusy = st => st.roll || st.toss || st.pup || st.ending;
function fbTap(x, y) { const st = FBS(); st.swiped = false; if (!fbBusy(st)) st.pend = {x, y, t: G.t}; }   // a moment, in case it's a swipe
function fbDrag(x, y) {
  const st = FBS(), p = st.pend || st.swipe;
  if (fbBusy(st) || !p || st.swiped) return;
  const dx = x - p.x, dy = y - p.y;
  st.pend = null; st.swipe = p;
  if (Math.hypot(dx, dy) < 4) return;
  st.swiped = true; st.swipe = null;
  fbGo(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
}
function fbGo(d) {
  const st = FBS(), g = FB_PUP[st.n], to = fbRoll(st.at, d, g), n = Math.abs(to[0] - st.at[0]) + Math.abs(to[1] - st.at[1]);
  if (!n) { st.bump = {d, t: G.t}; rxSound('knock', {k: .3}); return; }
  st.roll = {from: st.at.slice(), to, d, t: G.t, dur: .1 + n * .085}; st.rolls++; st.way = -1;
  rxSound('swish', {k: .35});
}
function fbTick() {
  const st = FBS(), r = st.roll, p = st.pend;
  if (p && G.t - p.t > .11) {
    st.pend = null; st.swipe = p;
    if (!fbBusy(st)) {
      const [bx, by] = fbXY(st.at), dx = (p.x - bx) / FB_W, dy = (p.y - by + 4) / FB_H;
      if (Math.abs(dx) < .5 && Math.abs(dy) < .5) { st.bump = {d: 0, t: G.t}; cuHint('Tap the side you want it to roll, or swipe.', 2.4); }
      else { st.swiped = true; fbGo(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); }
    }
  }
  if (r && G.t - r.t > r.dur) {
    st.at = r.to.slice(); st.roll = null;
    if (fbSame(st.at, FB_PUP[st.n])) { fbCaught(); return; }
    st.bump = {d: r.d, t: G.t}; rxSound('knock', {k: .55});
    const [x, y] = fbXY(st.at); fx.puffs.push({x: x + FB_DIR[r.d][0] * 6, y: y - 3 + FB_DIR[r.d][1] * 5, t: G.t, c: '#e6d8b8'});
    if (st.rolls >= [8, 11, 14][st.n]) st.way = fbWay(st.at, FB_PUP[st.n]);
  }
  const w = st.pup;
  if (w && G.t - w.t > w.dur) { st.pup = null; st.at = FB_START.slice(); st.rolls = 0; }
}
// it's got it! A shake, a toss back to her, and off to somewhere a little further out
function fbCaught() {
  const st = FBS(), [x, y] = fbXY(FB_PUP[st.n]);
  st.joyT = G.t; heartsAt(x, y - 22, 2);
  rxSound('squeak', {k: .8}); rxSound('chime', {note: [79, 84, 88][st.n]});
  const from = st.n;
  if (from >= 2) { fbDone(); return; }
  st.n++;
  rxKeep('dragon', {n: st.n});                                     // kept, each time
  cuHint(from ? 'So close! Once more…' : 'It caught it! And here it comes back…', 2.6);
  st.toss = {t: G.t + .9, from: [x, y - 8]};
  setTimeoutGame(() => { if (mgOn('dragon')) rxSound('swish', {k: .4}); }, .9);
  setTimeoutGame(() => {
    if (!mgOn('dragon')) return;
    st.toss = null; st.at = FB_START.slice(); rxSound('knock', {k: .4});
    st.pup = {t: G.t, dur: .35 * (FB_WALK[from].length - 1) + .1, path: FB_WALK[from], per: .35};
  }, 1.55);
}
// ------------------------------------------------------------------ and right up to her
// Kept first. It carries the ball out and drops it in front of her; then the green
// by the bridge, and Theo, who's heard everything.
function fbDone() {
  const st = FBS();
  if (st.ending || pupStage() === 'home') return;
  st.ending = {t: G.t};
  (save.mem || (save.mem = {})).dragon = {fetch: 1};
  pupKept();
  cuHow('It brought it to you!'); cuHint('Wait, where’s it going?', 1.8);
  setTimeoutGame(() => { if (mgOn('dragon')) { cuHint('It brought it to you!', 9); heartsAt(FB_X + 4 * FB_W + 7, 78, 3); rxSound('squeak', {k: 1}); rxSound('chime', {note: 91}); } }, 2.3);
  setTimeoutGame(() => {
    if (W_.dragon !== st || !mgOn('dragon')) return;
    mgEnd(); delete W_.dragon;
    pupAdopted();
  }, 4.8);
}

// ------------------------------------------------------------------ drawing it
function fbItems(items, t) {
  const st = FBS(), e = st.ending ? G.t - st.ending.t : -1;
  FB_MAP.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === '.') return;
    const [x, y] = fbXY([c, r]);
    items.push([y, () => { giftShadow(x, y, 12); feet({b: 'barrel', c: 'crate', s: 'sack'}[ch], x, y); }]);
  }));
  // the pup
  const g = FB_PUP[st.n - (st.toss || (G.t - st.joyT < 1.6 && !st.ending && !st.pup && st.n && !st.roll && G.t - st.joyT < 1.55) ? 1 : 0)] || FB_PUP[st.n];
  let [x, y] = fbXY(g), name = 'dragon_open', hop = 0, inDen = g[1] < 0;
  const w = st.pup, along = (path, k) => { const i = Math.min(path.length - 2, Math.floor(k)), a = fbXY(path[i]), b = fbXY(path[i + 1]), kk = Math.min(1, k - i); return [a[0] + (b[0] - a[0]) * kk, a[1] + (b[1] - a[1]) * kk]; };
  if (st.ending) {
    const k = (e - .8) / .4;
    if (k < 0) { name = 'dragon_ball'; hop = Math.abs(Math.sin(e * 9)) * 2; }
    else if (k < 3) { [x, y] = along(FB_WALK[2], Math.min(1.999, k / 1.5)); name = 'dragon_ball'; hop = Math.abs(Math.sin(e * 14)) * 2; }
    else { [x, y] = fbXY([4, 5]); hop = Math.abs(Math.sin(e * 8)) * 3; name = (t % 1.6) < .14 ? 'dragon_closed' : 'dragon_joy'; }
  } else if (w) { const k = Math.min(w.path.length - 1.001, (G.t - w.t) / w.per); [x, y] = along(w.path, Math.max(0, k)); hop = Math.abs(Math.sin(G.t * 14)) * 2; name = 'dragon_joy'; inDen = k < .5 && w.path[0][1] < 0; }
  else if (G.t - st.joyT < 1.55) { name = G.t - st.joyT < .9 ? 'dragon_ball' : 'dragon_joy'; hop = Math.abs(Math.sin((G.t - st.joyT) * 11)) * 2; }
  else if (inDen) name = (t % 4) < .14 ? 'dragon_closed' : 'dragon_teary';
  else if ((t % 3.3) < .14) name = 'dragon_closed';
  else if (st.roll) name = 'dragon_joy';
  items.push([inDen ? 21 : y, () => {
    if (inDen) { ctx.save(); ctx.beginPath(); ctx.rect(x - 11, 0, 22, 22); ctx.clip(); feet(name, x, y + 2 - Math.round(hop)); ctx.restore(); }
    else { giftShadow(x, y, 11); feet(name, x, y - Math.round(hop)); }
  }]);
  // the ball
  let b = null, turn = 0, up = 0;
  if (st.toss) { const k = (G.t - st.toss.t) / .62; if (k >= 0) { b = arc(st.toss.from, fbXY(FB_START), Math.min(1, k), 26); turn = Math.floor(G.t * 12) % 2; } }
  else if (st.ending) { if (e > 2.05) { const [px, py] = fbXY([4, 5]); b = [px, py + 11]; up = Math.max(0, Math.sin(Math.min(1, (e - 2.05) / .3) * Math.PI)) * 4; } }
  else if (st.roll) { const r = st.roll, k = Math.min(1, (G.t - r.t) / r.dur), a = fbXY(r.from), c = fbXY(r.to); b = [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k]; turn = Math.floor((G.t - r.t) * 14) % 2; }
  else if (!(G.t - st.joyT < 1.55)) {
    b = fbXY(st.at);
    const q = st.bump && (G.t - st.bump.t) / .22;
    if (q && q < 1) { const [dx, dy] = FB_DIR[st.bump.d], m = Math.sin(q * Math.PI) * 2; b = [b[0] + dx * m, b[1] + dy * m]; }
  }
  if (b) items.push([b[1] + .4, () => { giftShadow(Math.round(b[0]), b[1], 7); feet('cu_ball' + turn, b[0], b[1] - up); }]);
}
const FB_CHEV = {0: ['...w...', '..www..', '.ww.ww.', 'ww...ww'], 2: ['ww...ww', '.ww.ww.', '..www..', '...w...'], 1: ['w...', 'ww..', '.ww.', '..ww', '.ww.', 'ww..', 'w...'], 3: ['...w', '..ww', '.ww.', 'ww..', '.ww.', '..ww', '...w']};
function fbFx(t) {
  const st = FBS();
  if (fbBusy(st)) return;
  const [bx, by] = fbXY(st.at), g = FB_PUP[st.n], b = Math.sin(t * 4) * .8;
  for (let d = 0; d < 4; d++) {                                    // which ways it can go
    if (fbSame(fbRoll(st.at, d, g), st.at)) continue;
    const [dx, dy] = FB_DIR[d], m = FB_CHEV[d], x = bx + dx * (10 + b) - (m[0].length - 1) / 2, y = by - 4 + dy * (10 + b) - (m.length - 1) / 2, on = st.way === d;
    if (on) cuGlow(bx + dx * 10, by - 4 + dy * 10, 12, .4 + .2 * Math.sin(t * 4.2), '255,236,140');
    m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'w') dot(x + i, y + j + 1, 'rgba(60,40,50,.35)'); }));
    m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'w') dot(x + i, y + j, on ? '#ffe27a' : '#fffaf0'); }));
  }
}
