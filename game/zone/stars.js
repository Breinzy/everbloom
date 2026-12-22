'use strict';
// The white stag's puzzle (animal_rescue.md, the Moonlit Glade), on a screen of its
// own (closeup.js): pictures in the stars, each drawn with one line. Tap a star to
// start, then star to star along the faint lines (or keep a finger down and draw):
// every line once, and never lifting off. First the bunny, then the fox, then the
// stag himself, antlers and all. Each picture brings that friend to the glade to sit
// with her, and him a step nearer out of the mist. Tap the last star to step back a
// line; there's no wrong that can't be stepped back from. Then he walks to her over
// the moon pool and bows, and she puts the wreath on him.
// Help, quietly: after three dead ends the stars it can be started from gleam (where
// an odd number of lines meet); after five, the next star does.
// Kept: how many pictures are done. save.rx.stag: {n}. Loaded after stag.js; shares
// the page's globals.

const SY_CU = {w: 96, h: 140, bg: 'cu_starry', place: 'The Moonlit Glade'};
const SY_PICS = [
  {who: 'bunny', how: 'Draw the bunny with one line. Every line just once!', said: 'The bunny! And he’s come a step closer.',
    at: [[31, 9], [65, 9], [26, 38], [41, 38], [55, 38], [70, 38], [24, 60], [72, 60], [48, 54], [48, 76]],
    lines: [[2, 0], [0, 3], [3, 8], [8, 4], [4, 1], [1, 5], [5, 7], [7, 9], [9, 6], [6, 2], [8, 6], [8, 7]]},
  {who: 'fox', how: 'Now the fox. It matters which star you start from.', said: 'The fox! Closer still…',
    at: [[20, 10], [76, 10], [37, 30], [59, 30], [12, 42], [84, 42], [34, 50], [62, 50], [48, 78]],
    lines: [[4, 0], [0, 2], [2, 4], [3, 1], [1, 5], [5, 3], [2, 3], [4, 6], [6, 8], [8, 7], [7, 5], [4, 8], [5, 8]]},
  {who: 'stag', how: 'And last, the stag himself. One line, antlers and all.', said: 'That’s him! Look, he’s coming…',
    at: [[36, 46], [60, 46], [24, 32], [8, 38], [12, 14], [34, 9], [72, 32], [88, 38], [84, 16], [62, 9], [48, 78], [48, 58]],
    lines: [[0, 2], [2, 3], [3, 4], [4, 2], [2, 5], [5, 0], [1, 6], [6, 7], [7, 8], [8, 6], [6, 9], [9, 1], [0, 1], [0, 10], [1, 10], [0, 11], [11, 1]]},
];
const SY_STEPS = [[12, 103], [19, 109], [27, 115]], SY_BOW = [48, 137], SY_PALS = {bunny: [84, 104], fox: [69, 103]}, SY_WREATH = [79, 132];
const SY_NOTES = [72, 74, 76, 79, 81, 84, 86, 88, 91];
const SYS = () => W_.stag || (W_.stag = {n: 0, path: [], slips: 0, done: null, walk: null, at: SY_STEPS[0].slice(), came: {}, bow: 0, ending: null, dragged: false, best: -1, asked: ''});
const syPic = st => SY_PICS[Math.min(2, st.n)];
const syKey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
const syUsed = path => new Set(path.slice(1).map((b, i) => syKey(path[i], b)));
const syFrom = (pic, i) => pic.lines.filter(l => l.includes(i)).map(l => l[0] === i ? l[1] : l[0]);
const syOdd = pic => pic.at.map((_, i) => i).filter(i => syFrom(pic, i).length % 2);
// from here, the next star of a way that finishes the picture (-1: there isn't one)
function syBest(pic, path) {
  const used = syUsed(path), go = i => {
    if (used.size === pic.lines.length) return true;
    for (const j of syFrom(pic, i)) { const k = syKey(i, j); if (used.has(k)) continue; used.add(k); const ok = go(j); used.delete(k); if (ok) return j + 1; }
    return false;
  };
  const r = path.length ? go(path[path.length - 1]) : false;
  return typeof r === 'number' ? r - 1 : -1;
}

// ------------------------------------------------------------------ playing it
function stagGame() {
  if (!cuReady() || !STAG_.rects) { setTimeoutGame(() => { if (!MG && Z.id === 'moonglade' && !rescued('stag')) stagGame(); }, .3); return; }
  hideToast(); stagArt(Z); watchArt();
  delete W_.stag;
  const st = SYS(), n = save && save.rx && save.rx.stag && save.rx.stag.n;
  st.n = Number.isInteger(n) && n > 0 && n < 4 ? n : 0;
  st.at = SY_STEPS[Math.min(2, st.n)].slice();
  SY_PICS.slice(0, st.n).forEach(p => { if (SY_PALS[p.who]) st.came[p.who] = -9; });
  if (st.n === 3) { st.at = SY_BOW.slice(); st.bow = G.t; }
  mgStart({k: 'stag', how: st.n === 3 ? SY_GIVE : syPic(st).how, pips: false, cu: SY_CU, tap: syTap, drag: syDrag, tick: syTick, items: syItems, fx: syFx,
    abort() { const s = W_.stag; delete W_.stag; G.camFocus = null; if (s && s.ending) { STAG_.after = {pos: STAG_END.slice()}; rescueCard(); } },
  });
}
const SY_GIVE = 'He’s bowing his head. Put the wreath on him.';
const syFree = st => st.n < 3 && !st.done && !st.walk && !st.ending;
function syNear(x, y, r) {
  let best = -1, bd = r;
  syPic(SYS()).at.forEach(([sx, sy], i) => { const d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = i; } });
  return best;
}
function syTap(x, y) {
  const st = SYS();
  if (st.ending) return;
  if (st.n === 3) { if (st.bow && (Math.hypot(x - SY_WREATH[0], y - SY_WREATH[1] + 5) < 14 || (Math.abs(x - st.at[0]) < 14 && y > st.at[1] - 42))) syCrown(); return; }
  if (!syFree(st)) return;
  const i = syNear(x, y, 11);
  st.dragged = i >= 0;
  if (i >= 0) syGo(i, false);
}
function syDrag(x, y) {                                            // drawing it: over the next star, and on
  const st = SYS();
  if (!syFree(st) || !st.dragged || !st.path.length) return;
  const i = syNear(x, y, 6.5), cur = st.path[st.path.length - 1];
  if (i < 0 || i === cur) return;
  const used = syUsed(st.path);
  if ((syFrom(syPic(st), cur).includes(i) && !used.has(syKey(cur, i))) || i === st.path[st.path.length - 2]) syGo(i, true);
}
const syStuck = st => { const cur = st.path[st.path.length - 1], used = syUsed(st.path); return st.path.length > 1 && !syFrom(syPic(st), cur).some(j => !used.has(syKey(cur, j))); };
function syGo(i, drag) {
  const st = SYS(), pic = syPic(st), p = st.path, cur = p[p.length - 1];
  st.best = -1;
  if (!p.length) { p.push(i); rxSound('chime', {note: SY_NOTES[0]}); return; }
  if (i === cur) { if (!drag) { p.pop(); rxSound('tick'); } return; }        // a step back
  const used = syUsed(p), k = syKey(cur, i), joined = syFrom(pic, cur).includes(i);
  if (joined && !used.has(k)) {
    p.push(i); st.lineT = G.t;
    rxSound('chime', {note: SY_NOTES[(p.length - 1) % SY_NOTES.length], k: .7});
    if (p.length > pic.lines.length) { syDone(); return; }
    if (syStuck(st)) {
      st.slips++; rxSound('knock', {k: .4});
      cuHint(st.slips >= 3 && !syOdd(pic).includes(p[0]) ? 'So close! Try starting from a star that’s glowing gold.' : 'So close! No lines left from here. Tap to step back, or start from another star.', 3.4);
    }
    return;
  }
  if (i === p[p.length - 2]) { p.pop(); rxSound('tick'); return; }
  if (syStuck(st) || p.length === 1) { st.path = [i]; rxSound('chime', {note: SY_NOTES[0]}); return; }   // start again, from there
  cuHint(joined ? 'That line’s drawn already. Every line just once!' : 'Follow the lines, star to star. Tap the last star to step back.', 2.8);
}
function syDone() {
  const st = SYS(), pic = syPic(st), from = st.n;
  st.done = {t: G.t, pic}; st.n++; st.slips = 0;
  rxKeep('stag', {n: st.n});                                       // kept, each picture
  cuHint(pic.said, from === 2 ? 9 : 3);
  [79, 84, 88].forEach((note, i) => setTimeoutGame(() => { if (mgOn('stag')) rxSound('chime', {note: note + from * 2}); }, .15 + i * .16));
  if (SY_PALS[pic.who]) st.came[pic.who] = G.t + .7;
  setTimeoutGame(() => { if (mgOn('stag') && W_.stag === st) { heartsAt(st.at[0], st.at[1] - 40, 2); st.walk = {a: st.at.slice(), b: (from === 2 ? SY_BOW : SY_STEPS[from + 1]).slice(), t: G.t, d: from === 2 ? 3 : 1.5}; } }, 1.1);
}
function syTick() {
  const st = SYS(), w = st.walk;
  if (w) {
    const k = Math.min(1, (G.t - w.t) / w.d), kk = w.d > 2 ? k : ease(k);
    st.at = [w.a[0] + (w.b[0] - w.a[0]) * kk, w.a[1] + (w.b[1] - w.a[1]) * kk];
    if (st.n === 3 && k > .15 && k < .8 && G.t - (st.ring || 0) > .34) { st.ring = G.t; rings.push({x: st.at[0] + (Math.floor(G.t * 3) % 2 ? 3 : -3), y: st.at[1], t: G.t}); rxSound('tick', {k: .4}); }
    if (k >= 1) {
      st.walk = null; st.done = null; st.path = [];
      CU.hintUntil = 0;
      if (st.n === 3) { st.bow = G.t; cuHow(SY_GIVE); } else cuHow(syPic(st).how);
    }
  }
  // quietly: where to start, and then where next
  if (syFree(st) && st.slips >= 5 && st.path.length) { const key = st.path.join(); if (st.asked !== key) { st.asked = key; st.best = syBest(syPic(st), st.path); if (st.best < 0) st.best = st.path[st.path.length - 1]; } }
}
// ------------------------------------------------------------------ the wreath. Kept first; then the glade, with everyone in it
function syCrown() {
  const st = SYS();
  if (st.ending || rescued('stag')) return;
  st.ending = {t: G.t};
  rescue('stag', true);
  cuHow('He’ll come and visit, on clear nights.'); cuHint('Careful… over the antlers…', .9);
  rxSound('swish', {k: .4});
  setTimeoutGame(() => {
    if (!mgOn('stag')) return;
    const [x, y] = st.at;
    for (let i = 0; i < 6; i++) fx.puffs.push({x: x - 8 + i * 3, y: y - 16 - (i % 2) * 3, t: G.t + i * .05, c: i % 2 ? '#fff3b0' : '#ffffff'});
    heartsAt(x, y - 42, 3); cuHint('Oh… he’s beautiful.', 2);
    [84, 88, 91, 96].forEach((note, i) => setTimeoutGame(() => { if (mgOn('stag')) rxSound('chime', {note}); }, i * .14));
  }, .9);
  setTimeoutGame(() => {
    if (W_.stag !== st || !mgOn('stag')) return;
    mgEnd(); delete W_.stag;
    stagFinale();
  }, 4.4);
}

// ------------------------------------------------------------------ drawing it
function syItems(items, t) {
  const st = SYS(), e = st.ending ? G.t - st.ending.t : -1, [x, y] = st.at, blink = (t % 4.3) < .14;
  let look = st.walk ? (Math.floor(t * 6) % 2 ? 'stag_step1' : 'stag_step0') : blink ? 'stag_closed' : 'stag_open';
  if (st.n === 3 && !st.walk && st.bow) look = e < 0 || e < .9 ? 'stag_bow' : e < 1.3 ? 'stag_wreath_closed' : blink ? 'stag_wreath_closed' : 'stag_wreath';
  else if (st.done && !st.walk) look = 'stag_joy';
  const mist = Math.max(0, 1 - (y - SY_STEPS[0][1]) / (SY_STEPS[2][1] - SY_STEPS[0][1])) * .45;
  items.push([y, () => {
    if (!(st.walk && st.n === 3)) giftShadow(x, y, 15);
    feet(look, x, y);
    if (mist > .02) {                                              // still half in the mist
      for (let i = 0; i < 5; i++) { ctx.globalAlpha = mist * .5; ctx.fillStyle = '#c4d2f0'; const yy = y - 4 - i * 7, off = Math.sin(t * .5 + i * 1.9) * 4; ctx.fillRect(Math.round((x - 13 + off) * S) / S, yy, 26, 3); ctx.fillRect(Math.round((x - 9 - off) * S) / S, yy + 3, 18, 2); }
      ctx.globalAlpha = 1;
    }
  }]);
  for (const [k, from] of Object.entries(st.came)) {                // the friends in the stars, come to sit with her
    const at = SY_PALS[k], kk = G.t - from;
    if (kk < 0 || !rescued(k)) continue;
    const l = WATCH_LOOK[k], cheer = e > .9 || (st.done && kk > .7), name = `${l}_${kk < .7 || cheer ? 'joy' : (t + at[0]) % 3.9 < .14 ? 'closed' : 'open'}`;
    if (!Z.sprites[name]) continue;
    const inK = ease(Math.min(1, kk / .7)), xx = at[0] + (1 - inK) * 30, hop = kk < .7 ? Math.abs(Math.sin(kk * 13)) * 4 : cheer ? Math.abs(Math.sin(t * 8 + at[0])) * 2 : 0;
    items.push([at[1], () => { giftShadow(xx, at[1], 12); feet(name, xx, at[1] - Math.round(hop)); }]);
  }
}
const syDots = (a, b, f) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let i = 0; i <= n; i++) f(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), i, n); };
function syStar(x, y, a, core, arm, big) {
  ctx.globalAlpha = a;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { dot(x + dx, y + dy, core); if (big) dot(x + dx * 2, y + dy * 2, arm); }
  for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) dot(x + dx, y + dy, arm);
  dot(x, y, '#ffffff'); ctx.globalAlpha = 1;
}
function syFx(t) {
  const st = SYS(), D = st.done, pic = D ? D.pic : syPic(st), e = st.ending ? G.t - st.ending.t : -1;
  cuGlow(st.at[0], st.at[1] - 20, 26, .13, '220,232,255');
  if (st.n < 3 || D) {
    const fade = D ? Math.max(0, Math.min(1, 2.9 - (G.t - D.t))) : 1, used = D ? new Set(pic.lines.map(l => syKey(...l))) : syUsed(st.path), flash = D ? Math.max(0, 1 - (G.t - D.t) / 1.2) : 0;
    for (const [a, b] of pic.lines) if (!used.has(syKey(a, b))) syDots(pic.at[a], pic.at[b], (x, y, i, n) => { if (i % 3 !== 2 && i > 2 && i < n - 2) dot(x, y, 'rgba(158,174,226,.62)'); });
    ctx.globalAlpha = fade;
    for (const [a, b] of pic.lines) if (used.has(syKey(a, b))) {
      const last = !D && st.path.length > 1 && syKey(a, b) === syKey(st.path[st.path.length - 1], st.path[st.path.length - 2]), grow = last ? Math.min(1, (G.t - st.lineT) / .16) : 1, from = last && a !== st.path[st.path.length - 2];
      syDots(pic.at[a], pic.at[b], (x, y, i, n) => { if ((from ? n - i : i) > n * grow) return; dot(x, y, '#ffe08a'); dot(x, y + 1, 'rgba(255,196,96,.4)'); });
    }
    ctx.globalAlpha = 1;
    if (flash) pic.at.forEach(([x, y]) => cuGlow(x, y, 12, .5 * flash, '255,226,140'));
    const cur = st.path[st.path.length - 1], next = cur == null || D ? [] : syFrom(pic, cur).filter(j => !used.has(syKey(cur, j))), gold = !D && st.slips >= 3 && !(st.path.length && syOdd(pic).includes(st.path[0])) ? syOdd(pic) : [];
    pic.at.forEach(([x, y], i) => {
      const on = D || st.path.includes(i), tw = .82 + .18 * Math.sin(t * 2.6 + i * 1.7);
      if (i === cur && !D) cuGlow(x, y, 11, .5 + .15 * Math.sin(t * 5), '255,226,140');
      if (next.includes(i)) cuGlow(x, y, 8, .3 + .1 * Math.sin(t * 4), '190,206,255');
      if (gold.includes(i) || (st.slips >= 5 && i === st.best)) cuGlow(x, y, 13, .5 + .25 * Math.sin(t * 4.2), '255,206,90');
      syStar(x, y, fade * (on ? 1 : tw), on || gold.includes(i) ? '#ffe9a8' : '#dfe6ff', on || gold.includes(i) ? '#ffc861' : '#93a5e0', on || i === cur || next.includes(i));
    });
  }
  // his own stars: they come down out of the picture to his antlers
  if (D && st.n === 3 && G.t - D.t > 1) pic.at.slice(2, 10).forEach(([sx, sy], i) => {
    const k = (G.t - D.t - 1 - i * .12) / 1.4;
    if (k < 0 || k > 1) return;
    const [hx, hy] = [st.at[0] - 10 + ANTLER_TIPS[i % 6][0], st.at[1] - 38 + ANTLER_TIPS[i % 6][1]], kk = ease(k), x = sx + (hx - sx) * kk, y = sy + (hy - sy) * kk;
    cuGlow(x, y, 6, .5, '255,226,140'); syStar(Math.round(x), Math.round(y), 1, '#ffe9a8', '#ffc861');
  });
  const i = Math.floor(t * 1.3) % 6, ph = (t * 1.3) % 1;            // and the ones he has already, twinkling
  if (ph < .6 && !(st.bow && e < .9)) drawSparkle(Math.round(st.at[0] - 10) + ANTLER_TIPS[i][0], Math.round(st.at[1] - 38) + ANTLER_TIPS[i][1], ph, true);
  // the wreath, waiting; then on its way
  if (st.bow && e < .9) {
    const p = e < 0 ? [SY_WREATH[0], SY_WREATH[1] - Math.abs(Math.sin(t * 2.4)) * 2] : arc(SY_WREATH, [st.at[0], st.at[1] - 7], Math.min(1, e / .9), 16);
    if (e < 0) cuGlow(p[0], p[1] - 6, 15, .4 + .16 * Math.sin(t * 4), '255,236,170');
    feet('cu_wreath', p[0], p[1]);
  }
  if (e > .9) for (let j = 0; j < 8; j++) { const a = G.t * 1.6 + j * Math.PI / 4, r = 17 + 4 * Math.sin(G.t * 2 + j); cuGlow(st.at[0] + Math.cos(a) * r, st.at[1] - 18 + Math.sin(a) * r * .6, 4, .6, '255,250,190'); }
}
