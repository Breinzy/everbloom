'use strict';
// The fawn's hide-and-seek (animal_rescue.md, the Misty Reeds at Lakeside), on a
// screen of its own (closeup.js). Six hiding places, and every clue stays put for as
// long as she likes to look: nothing here is about being quick.
//   its ears      over the top of one clump; the others have bulrushes, curly leaves,
//                 pink buds, a moth, a wild bunny: things that are nearly ears
//   its prints    across the mud, tangled up with where the ducks have been
//   (then both of those again, harder)
//   the water     nothing shows over the reeds, but the pool can see who's behind them
//   and last      a very thin tree, with a whole fawn sticking out on both sides
// A wrong clump shows who was in it, and stays parted. Find it and it's thrilled, and
// bounds off to the next place. Kept: how many times it's been found. Help, quietly:
// after three wrong the right clump gives a shake now and then.
// Afterwards, at the ranch, it still hides behind a very thin tree when she comes.
// save.rx.fawn: {n}. Loaded after fawn.js; shares the page's globals.

const FN_CU = {w: 96, h: 124, place: 'The Misty Reeds'};
const FN_GRID = [[17, 56], [48, 56], [79, 56], [17, 86], [48, 86], [79, 86], [17, 116], [48, 116], [79, 116]];
const FN_MUD = [[15, 53], [48, 47], [81, 53], [14, 93], [82, 93]], FN_BANK = [14, 31, 48, 65, 82].map(x => [x, 56]);
const FN_ROUNDS = [
  {bg: 'grass', kind: 'ears', beds: [0, 2, 4, 6, 8].map(i => FN_GRID[i]), with: ['rush', 'leaf', 'bud', 'duck'], how: 'It’s playing hide-and-seek! Can you spot its ears?'},
  {bg: 'mud', kind: 'prints', beds: FN_MUD, how: 'Which way did it go? Follow its little hoofprints.'},
  {bg: 'grass', kind: 'ears', beds: FN_GRID, with: ['rush', 'leaf', 'bud', 'moth', 'hare', 'hare', 'moth', 'leaf'], how: 'It’s hiding better now. Can you spot its ears?'},
  {bg: 'mud', kind: 'prints', beds: FN_MUD, how: 'Round and round it went! Follow its little hoofprints.'},
  {bg: 'pool', kind: 'pool', beds: FN_BANK, with: ['duck', 'hare', 'frog', 'moth'], how: 'Not an ear in sight. What can the water see?'},
  {bg: 'grass', kind: 'tree', beds: [[48, 92]], how: 'Hmm. Now where could it be?'},
];
// where it went (h), and the ducks (d), each to one of the clumps; half the time it's the other way round
const FN_TRAILS = {
  1: [{h: [2, [48, 120], [38, 106], [30, 92], [38, 76], [54, 72], [68, 68], [78, 57]], d: [[0, [66, 120], [64, 104], [52, 92], [40, 90], [26, 78], [18, 57]]]},
      {h: [1, [40, 120], [52, 108], [66, 98], [62, 82], [48, 76], [40, 62], [47, 51]], d: [[3, [60, 120], [50, 102], [36, 90], [22, 94]]]}],
  3: [{h: [3, [48, 120], [60, 106], [70, 92], [64, 74], [48, 66], [36, 76], [42, 92], [36, 104], [22, 96]], d: [[1, [32, 120], [40, 110], [54, 96], [58, 84], [54, 66], [49, 51]], [4, [72, 118], [58, 114], [50, 100], [54, 88], [74, 94]]]},
      {h: [0, [58, 120], [44, 112], [32, 98], [38, 82], [54, 80], [68, 88], [72, 74], [58, 62], [38, 64], [20, 57]], d: [[4, [36, 120], [46, 102], [56, 98], [74, 95]], [2, [70, 120], [66, 106], [52, 94], [44, 78], [56, 70], [78, 57]]]}],
};
const FN_SAY = {rush: 'Only bulrushes.', leaf: 'Just two curly leaves.', bud: 'Flower buds, not ears.', moth: 'A sleepy pink moth!', hare: 'A wild bunny! Nearly.', duck: 'Quack! Not a fawn.', frog: 'Just a frog!'};
const FNS = () => W_.fawn && W_.fawn.game || (W_.fawn = {game: {n: 0, deal: null, next: null, wrong: {}, slips: 0, shake: {}, pop: null, pan: null, ending: null}}).game;

// a round set out: which clump it's in, and who's in the others
function fnDeal(n) {
  const r = FN_ROUNDS[n], mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  if (r.kind === 'tree') return {n, at: 0, who: []};
  if (r.kind === 'prints') {
    const T = FN_TRAILS[n], t = T[Math.floor(rand() * T.length)], flip = rand() < .5, F = [2, 1, 0, 4, 3], turn = ([to, ...p]) => ({to: flip ? F[to] : to, pts: flip ? p.map(([x, y]) => [96 - x, y]) : p});
    const h = turn(t.h), ds = t.d.map(turn), who = [];
    ds.forEach(d => { who[d.to] = 'duck'; });
    return {n, at: h.to, who, prints: [...ds.map(d => fnPrints(d.pts, 'duck', 5.4)), fnPrints(h.pts, 'hoof', 6)]};
  }
  const at = Math.floor(rand() * r.beds.length), who = mix(r.with);
  who.splice(at, 0, 'fawn');
  return {n, at, who};
}
// a line of prints along a path: left, right, left, each turned the way it was going
function fnPrints(pts, kind, gap) {
  const at = d => {                                                // a smooth line through the points
    const i = Math.min(pts.length - 2, Math.floor(d)), k = d - i, p = j => pts[Math.max(0, Math.min(pts.length - 1, j))], [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    return [0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * k + (2 * a[m] - 5 * b[m] + 4 * c[m] - e[m]) * k * k + (3 * b[m] - a[m] - 3 * c[m] + e[m]) * k * k * k));
  };
  const out = [];
  let last = at(0), run = gap * .5, side = 1;
  for (let d = .01; d < pts.length - 1; d += .01) {
    const p = at(d), step = Math.hypot(p[0] - last[0], p[1] - last[1]);
    run += step;
    if (run >= gap && step > 0) {
      const a = Math.atan2(p[1] - last[1], p[0] - last[0]);
      out.push({x: p[0] - Math.sin(a) * 1.7 * side, y: p[1] + Math.cos(a) * 1.7 * side, dir: (Math.round(a / (Math.PI / 4)) + 8) % 8});
      run = 0; side = -side;
    }
    last = p;
  }
  return {kind, out};
}
// the prints themselves, going up and going up to the right; the other six are these turned
const FN_PRINT = {
  hoof: [['.k.k.', 'kk.kk', 'kk.kk', 'kk.kk'], ['..kk..', '.kk...', 'kk..kk', '...kk.', '..kk..']],
  duck: [['k.k.k', 'k.k.k', '.kkk.', '..k..'], ['k..kk', 'k.kk.', 'kkk..', 'kkkkk']],
};
const fnTurn = rows => [...rows[0]].map((_, x) => rows.map(r => r[x]).reverse().join(''));
const FN_TURNED = {};
function fnPrint(kind, dir) {                                      // dir: 0 right, then clockwise by eighths
  const key = kind + dir;
  if (FN_TURNED[key]) return FN_TURNED[key];
  let rows = FN_PRINT[kind][dir % 2], n = dir % 2 ? (dir + 1) / 2 % 4 : (dir / 2 + 1) % 4;
  while (n--) rows = fnTurn(rows);
  return (FN_TURNED[key] = rows);
}

// ------------------------------------------------------------------ playing it
function fawnGame() {
  if (!cuReady() || !FW.rects) { artWait('closeup fawn', fawnGame, () => Z.id === 'lake' && !rescued('fawn')); return; }
  fawnArt(Z);
  delete W_.fawn;
  const st = FNS(), n = save && save.rx && save.rx.fawn && save.rx.fawn.n;
  st.n = Number.isInteger(n) && n > 0 && n < 6 ? n : 0;
  st.deal = fnDeal(st.n);
  mgStart({k: 'fawn', how: FN_ROUNDS[st.n].how, cu: FN_CU, tap: fnTap, tick: fnTick, under: fnUnder, items: fnItems, fx: fnFx,
    abort() { const s = W_.fawn && W_.fawn.game; delete W_.fawn; if (s && s.ending) rescueCard(); },
  });
}
const fnFree = st => !st.pop && !st.pan && !st.ending;
function fnTap(x, y) {
  const st = FNS(), r = FN_ROUNDS[st.n];
  if (!fnFree(st)) return;
  let best = -1, bd = 99;
  r.beds.forEach(([bx, by], i) => {
    const dx = Math.abs(x - bx), top = r.kind === 'pool' ? by - 26 : by - 27, low = r.kind === 'pool' ? by + 34 : by + 3;   // in the pool, its reflection counts too
    if (dx > 15.5 || y < top || y > low) return;
    const d = dx + Math.abs(y - (by - 11)) * (r.kind === 'pool' ? .01 : .8);
    if (d < bd) { bd = d; best = i; }
  });
  if (best < 0) { cuHint(r.kind === 'tree' ? 'Surely not behind that tiny tree…' : 'Tap the reeds you think it’s in.', 2.4); return; }
  if (best === st.deal.at) { fnFound(); return; }
  if (st.wrong[best]) return;                                      // already looked in there
  const who = st.deal.who[best];
  st.wrong[best] = {t: G.t, who}; st.slips++;
  rxSound('rustle', {k: .6});
  if (who === 'duck' || who === 'hare') rxSound('squeak', {k: .3});
  cuHint(r.kind === 'prints' ? (who === 'duck' ? 'Those were a duck’s feet! Look for the little hoofprints.' : 'Nobody in there. Follow the little hoofprints all the way.') : FN_SAY[who], 2.6);
}
function fnFound() {
  const st = FNS(), r = FN_ROUNDS[st.n], [x, y] = r.beds[st.deal.at];
  if (r.kind === 'tree') { fnHome(); return; }
  st.pop = {t: G.t};
  heartsAt(x, y - 30, 2);
  rxSound('rustle', {k: .7}); rxSound('chime', {note: [74, 76, 79, 81, 84][st.n]});
  rxKeep('fawn', {n: st.n + 1});                                   // kept, each time
  cuHint(['Found you!', 'There you are!', 'Peekaboo!', 'Found you again!', 'Splash! Found you!'][st.n], 2.4);
  st.next = fnDeal(st.n + 1);
}
const FN_POP = .75, FN_LEAP = .5, FN_PAN = .7;
function fnTick() {
  const st = FNS();
  if (st.pop && !st.pop.hop && G.t - st.pop.t > FN_POP) { st.pop.hop = 1; rxSound('swish', {k: .35}); }
  if (st.pop && G.t - st.pop.t > FN_POP + FN_LEAP) { st.pop = null; st.pan = {t: G.t}; }
  if (st.pan && G.t - st.pan.t > FN_PAN) {
    st.pan = null; st.n++; st.deal = st.next; st.next = null; st.wrong = {}; st.slips = 0; st.round0 = G.t;
    CU.hintUntil = 0; cuHow(FN_ROUNDS[st.n].how);
  }
  if (fnFree(st) && FN_ROUNDS[st.n].kind !== 'tree') {             // help, quietly: the right one gives a shake
    const every = st.slips >= 3 ? 1.6 : 0;
    if (every && G.t > (st.shakeAt || 0)) { st.shake[st.deal.at] = G.t; st.shakeAt = G.t + every; rxSound('rustle', {k: .25}); }
  }
}
// ------------------------------------------------------------------ and home. Kept first; then out it comes
function fnHome() {
  const st = FNS();
  if (st.ending || rescued('fawn')) return;
  st.ending = {t: G.t};
  (save.mem || (save.mem = {})).fawn = {hide: 1};
  rescue('fawn', true);
  cuHow('It wants to come home with you.'); cuHint('…it thinks you can’t see it.', 1.9);
  rxSound('chime', {note: 84});
  setTimeoutGame(() => { if (mgOn('fawn')) { rxSound('squeak', {k: .7}); heartsAt(48, 58, 1); cuHint('Found you!', 1.3); } }, 1.9);
  setTimeoutGame(() => { if (mgOn('fawn')) { heartsAt(48, 78, 3); rxSound('chime', {note: 91}); } }, 3.3);
  setTimeoutGame(() => {
    if (!W_.fawn || W_.fawn.game !== st || !mgOn('fawn')) return;
    mgEnd(); G.busy = true;
    const pups = [pup, ...mates], clear = ([dx, dy]) => free(witch.x + dx, witch.y + dy) && pups.every(m => Math.hypot(m.x - witch.x - dx, m.y - witch.y - dy) > 13);   // beside her, not behind a pup
    const [ax, ay] = [[15, 1], [-15, 1], [3, 15], [-24, 9], [25, 9], [0, 22]].find(clear) || [3, 15], at = [witch.x + ax, witch.y + ay];
    W_.fawn = {at, t: G.t};
    witch.dir = 'side'; witch.flip = at[0] > witch.x;
    heartsAt(at[0], at[1] - 24, 2);
    setTimeoutGame(rescueCard, 1.4);
  }, 5);
}

// ------------------------------------------------------------------ drawing it
// the place itself, sliding over to the next one when it's bounded off there
const fnSlide = st => st.pan ? Math.round(ease(Math.min(1, (G.t - st.pan.t) / FN_PAN)) * 96 * S) / S : 0;
function fnUnder(t) {
  const st = FNS(), dx = fnSlide(st);
  const back = (n, x, l, r) => { ctx.save(); ctx.beginPath(); ctx.rect(l, -400, r - l, 1200); ctx.clip(); ctx.translate(x, 0); cuBackdrop({w: 96, h: 124, bg: 'cu_marsh_' + FN_ROUNDS[n].bg}, cuRect()); ctx.restore(); };
  if (!st.pan) back(st.n, 0, -400, 800);
  else { back(st.n, -dx, -400, 96 - dx); back(st.n + 1, 96 - dx, 96 - dx, 800); }
  ctx.save(); ctx.translate(-dx, 0); fnFlat(st.deal, t); ctx.restore();
  if (st.pan) { ctx.save(); ctx.translate(96 - dx, 0); fnFlat(st.next, t); ctx.restore(); }
}
// what lies flat: the prints in the mud, and what the pool can see
function fnFlat(deal, t) {
  const r = FN_ROUNDS[deal.n], st = FNS();
  if (deal.prints) for (const line of deal.prints) for (const p of line.out) {
    const rows = fnPrint(line.kind, p.dir), x0 = Math.round(p.x - rows[0].length / 2), y0 = Math.round(p.y - rows.length / 2);
    rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'k') dot(x0 + i, y0 + j + 1, '#dcbc94'); }));
    rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'k') dot(x0 + i, y0 + j, line.kind === 'hoof' ? '#6e4632' : '#8e6a50'); }));
  }
  if (r.kind === 'pool') {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 59, 96, 65); ctx.clip();
    r.beds.forEach(([x, y], i) => {
      const w = deal === st.deal && st.wrong[i], sway = Math.sin(t * 1.3 + i * 2) * .7, flip = (name, up, a) => {
        const q = Z.sprites[name];
        ctx.save(); ctx.globalAlpha = a; ctx.translate(Math.round((x + sway) * S) / S, y + 2 + up + q[3]); ctx.scale(1, -1); ctx.drawImage(sheetOf(q), q[0], q[1], q[2], q[3], -(q[2] >> 1), 0, q[2], q[3]); ctx.restore();
      };
      flip(w ? 'cu_parted' : 'cu_reeds' + i % 3, 0, .5);
      const who = deal.who[i], gone = w || (who === 'fawn' && st.pop && deal === st.deal);
      if (!gone) flip(who === 'fawn' ? (t % 3.4 < .14 ? 'fawn_closed' : 'fawn_open') : 'cu_in_' + who, who === 'moth' ? 9 : 4, .86);
    });
    ctx.fillStyle = 'rgba(112,176,196,.22)'; ctx.fillRect(0, 59, 96, 65);
    for (let j = 0; j < 9; j++) {                                  // ripples across it all
      const y = 63 + j * 4.2, off = (t * 3 + j * 23) % 120 - 12;
      ctx.fillStyle = 'rgba(214,238,240,.38)'; ctx.fillRect(Math.round(off), Math.round(y), 9, 1); ctx.fillRect(Math.round((off + 57) % 120 - 6), Math.round(y), 6, 1);
    }
    ctx.restore();
  }
}
function fnItems(items, t) {
  const st = FNS(), dx = fnSlide(st), put = (deal, off) => {
    const list = []; fnBeds(list, deal, t);
    for (const [y, f] of list) items.push([y, off ? () => { ctx.save(); ctx.translate(off, 0); f(); ctx.restore(); } : f]);
  };
  put(st.deal, -dx);
  if (st.pan) put(st.next, 96 - dx);
}
function fnBeds(items, deal, t) {
  const st = FNS(), r = FN_ROUNDS[deal.n], now = deal === st.deal;
  if (r.kind === 'tree') { fnTree(items, t); return; }
  r.beds.forEach(([x, y], i) => {
    const w = now && st.wrong[i], who = deal.who[i], shake = now && G.t - (st.shake[i] || -9) < .5 ? Math.round(Math.sin((G.t - st.shake[i]) * 40)) : 0, pop = now && st.pop && i === deal.at ? G.t - st.pop.t : -1;
    if (r.kind === 'ears' && !w && pop < 0) {                      // what shows over the top
      const h = who === 'fawn' ? 20 : Z.sprites['cu_in_' + who][3], up = who === 'fawn' && (t * .9 + i) % 4 < .3 ? 1 : 0;
      const top = y - (who === 'fawn' ? (deal.n ? 25 : 27) : who === 'hare' || who === 'duck' ? 28 : who === 'bud' || who === 'moth' ? 28 : 27);
      items.push([y - .5, () => {
        ctx.save(); ctx.beginPath(); ctx.rect(x - 15, top - 3, 31, 16); ctx.clip();
        feet(who === 'fawn' ? 'fawn_open' : 'cu_in_' + who, x, top + h - 1 - up); ctx.restore();
      }]);
    }
    if (pop >= 0) {                                                // found! up it springs, and away
      if (pop < FN_POP) { const k = ease(Math.min(1, pop / .22)); items.push([y - .5, () => { ctx.save(); ctx.beginPath(); ctx.rect(x - 15, y - 60, 31, 56); ctx.clip(); feet('fawn_joy', x, y - 6 - k * 12 + Math.abs(Math.sin(pop * 9)) * 2); ctx.restore(); }]); }
      else { const k = (pop - FN_POP) / FN_LEAP, [fx_, fy] = arc([x, y - 16], [112, y - 8], Math.min(1, k), 20); items.push([200, () => feet('fawn_joy', fx_, fy)]); }
    }
    items.push([y, () => feet(w ? 'cu_parted' : 'cu_reeds' + i % 3, x + shake, y)]);
    if (w && w.who && G.t - w.t < 1.7 && FN_SAY[w.who]) {          // who it was: a hello, and off they go
      const k = G.t - w.t, go = Math.max(0, (k - .9) / .8), side = x < 48 ? -1 : 1, fly = w.who === 'moth' || w.who === 'duck';
      const gone = ['rush', 'leaf', 'bud'].includes(w.who);
      items.push([y + .5, () => {
        ctx.globalAlpha = gone ? 1 - Math.min(1, k / 1.2) : 1;
        const xx = gone ? x : x + side * go * go * 60, yy = y - 1 - (gone ? 4 : go ? (fly ? go * 46 : Math.abs(Math.sin(go * 9)) * 7) : Math.abs(Math.sin(k * 7)) * 2);
        feet('cu_in_' + w.who, xx, yy); ctx.globalAlpha = 1;
      }]);
    }
  });
}
// the last one: a whole fawn, and a very thin tree
function fnTree(items, t) {
  const st = FNS(), [x, y] = [48, 92], e = st.ending ? G.t - st.ending.t : -1;
  const out = e > 2.2 ? ease(Math.min(1, (e - 2.2) / .9)) : 0, hop = e > 1.9 ? Math.abs(Math.sin((e - 1.9) * (out < 1 ? 11 : 6))) * (out < 1 ? 4 : 2.4) : 0;
  const fy = y - 1 + out * 17, name = e < 0 ? 'fawn_closed' : e < 1.9 ? (e % 1.1 > .75 ? 'fawn_open' : 'fawn_closed') : out < 1 ? 'fawn_open' : (t % 1.7) < .5 ? 'fawn_closed' : 'fawn_joy';
  const wob = e < 0 && t % 3.2 < .3 ? Math.round(Math.sin(t * 40)) * .5 : 0;
  items.push([out ? fy : y - .5, () => { giftShadow(x, fy, 13); feet(name, x + wob, fy - Math.round(hop)); }]);
  items.push([y, () => feet('cu_skinny', x, y)]);
}
function fnFx(t) {
  const st = FNS();
  if (st.slips >= 3 && fnFree(st) && FN_ROUNDS[st.n].kind !== 'tree') { const [x, y] = FN_ROUNDS[st.n].beds[st.deal.at]; cuGlow(x, y - 11, 17, .2 + .12 * Math.sin(t * 4.2), '255,236,140'); }
}

// ------------------------------------------------------------------ at the ranch: it hears her coming, and hides
// By day it's out by its shelter, next to a very thin tree. When she comes near it
// steps behind it, eyes shut tight; come right up, and it's found again.
const FN_SAPLING = [753, 335];
let fnFoundAt = -99;
function fawnHiding() {
  if (!save || !rescued('fawn') || !(memOf('fawn') || {}).hide || night()) return null;
  const d = Math.hypot(witch.x - FN_SAPLING[0], witch.y - FN_SAPLING[1]);
  if (d < 34) { if (G.t - fnFoundAt > 20) { heartsAt(FN_SAPLING[0], FN_SAPLING[1] - 28, 1); rxSound('squeak', {k: .4}); } fnFoundAt = G.t; }
  return d < 110 && G.t - fnFoundAt > 20 ? 'hid' : G.t - fnFoundAt < 3 ? 'found' : null;
}
