'use strict';
// The fox kit: a trail of crumbs (animal_rescue.md, Whisperwood), on a screen of
// its own (closeup.js). It's in the hollow log, and she's laid the pink blanket out
// across the grass. Tap the spot beside it and a crumb lands there: it creeps out
// and eats it, and waits for the next. But it's shy. Two steps in the open is as far
// as it dares before it needs a bush to duck behind; a third and it bolts back to
// the last one. Dry twigs snap underfoot: the same. So it's a way to be found, from
// bush to bush, and some of the bushes lead nowhere. Nothing's timed, and nothing's
// lost but a few steps. The last crumb's on the blanket, and it curls up in it by
// itself: it chose her. At home there's a corner of the blanket in its basket.
// The first few crumbs are taught as she goes, one thing at a time: the grass just
// below it, then a spot beside it, then that it needs a bush (ftTeach).
// Help, quietly: after three slips the next step of the way gleams; after three taps
// that go nowhere, or a long pause, one spot does. Out in the open with no bush in
// reach, that bush gleams, and a tap on it brings it back: that isn't a slip. From every bush
// there's a way on that doesn't go back through the log (tests/puzzles.js), whichever way she starts.
// save.rx.fox: {bush: [across, down]}, the last bush it got to. Loaded after
// rescues.js; shares the page's globals.

// the map (tools/art/world/closeups.py draws the ground for it): L the log, S its
// mouth, B a bush, t twigs, r in the way, G the blanket
const FT_MAP = ['LLLSrB', 'tB...B', 'B.tt.t', 't..BBB', '.B.tt.', 'rrt.B.', 'GGB...'], FT_START = [3, 0], FT_DARE = 2;
const FT_CU = {w: 96, h: 120, bg: 'cu_wood', place: 'The Hollow Log'}, FT_C = 15, FT_X = 3, FT_Y = 13;
const FT_HOW = 'Lay a trail of crumbs to the blanket. It only dares two steps in the open, then it needs a bush!';
const FT_FIRST = ['Tap the spot just below the fox.', 'It wants another! Tap a spot right beside it.', 'That’s as far as it dares in the open. Now it needs a bush.'];
const FT_BACK = 'No bush in reach! Tap its last one, and it’ll hop back.';
const ftAt = (c, r) => (FT_MAP[r] && FT_MAP[r][c]) || 'r', ftXY = (c, r) => [FT_X + c * FT_C + 7, FT_Y + r * FT_C + 12];
const ftCover = (c, r) => 'BSG'.includes(ftAt(c, r)), ftSame = (a, b) => a[0] === b[0] && a[1] === b[1];
const FTS = () => W_.fox || (W_.fox = {at: FT_START.slice(), bush: FT_START.slice(), open: 0, hop: null, crumb: null, eat: -9, scare: null, lit: null, teach: false, joyT: -9, snap: {}, ending: null});
// the first few, until it's in its first bush: what to do, and where
function ftTeach(st) {
  if (st.teach && ftAt(...st.at) === 'B') st.teach = false;
  cuHow(st.teach ? FT_FIRST[Math.min(2, st.open)] : FT_HOW);
}
// the spot that gleams, if one should
function ftLight(st) {
  const more = st.teach || MG && MG.misses >= 3 || cuStuck(st), out = st.open >= FT_DARE && !ftNext(st.at, st.open);
  st.lit = out ? st.bush : more ? ftNext(st.at, st.open) || (st.open ? st.bush : null) : null;
  if (out) cuHow(FT_BACK);
}

// the shortest way to the blanket from here: the next spot to go to, or null (it has to go back first)
function ftNext(at, open) {
  const q = [[at, open, null]], seen = new Set([at + '|' + open]);
  while (q.length) {
    const [[c, r], o, first] = q.shift();
    if (ftAt(c, r) === 'G') return first;
    for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
      const n = [c + dx, r + dy], ch = ftAt(...n);
      if ('Lrt'.includes(ch)) continue;
      const no = ftCover(...n) ? 0 : o + 1, id = n + '|' + no;
      if (no > FT_DARE || seen.has(id)) continue;
      seen.add(id); q.push([n, no, first || n]);
    }
  }
  return null;
}
function ftSaved() {
  const b = save && save.rx && save.rx.fox && save.rx.fox.bush;
  return Array.isArray(b) && ftAt(b[0], b[1]) === 'B' ? b.slice() : FT_START.slice();
}

// ------------------------------------------------------------------ playing it
function foxGame() {
  if (!rxArt() || !cuReady()) { artWait('rescue closeup', foxGame, () => Z.id === 'whisperwood' && !rescued('fox')); return; }
  delete W_.fox;
  const st = FTS();
  st.at = ftSaved(); st.bush = st.at.slice(); st.teach = ftSame(st.at, FT_START);
  G.eyes = false;
  mgStart({k: 'fox', how: st.teach ? FT_FIRST[0] : FT_HOW, cu: FT_CU, tap: ftTap, tick: ftTick, items: ftItems, fx: ftFx,
    abort() { const s = W_.fox; delete W_.fox; G.lure = false; if (s && s.ending) rescueCard(); else G.eyes = true; },
  });
  cuFound(st); ftLight(st);
}
const ftBusy = st => st.hop || st.crumb || st.scare || st.ending;
// a tap that can't be a crumb: why, and after three of them, one that can
function ftNo(st, text) {
  cuLost(st);
  ftLight(st);
  cuNo(st, st.lit && cuStuck(st) ? 'Try the spot that’s glowing.' : text);
}
function ftTap(x, y) {
  const st = FTS();
  if (ftBusy(st)) return;                                                 // (it's on the move: not her mistake)
  let c = Math.floor((x - FT_X) / FT_C), r = Math.floor((y - FT_Y) / FT_C);
  const [ac, ar] = st.at;
  if (r < 0 || c < 0 || c > 5 || r > 6) { ftNo(st, 'Tap a spot right beside the fox.'); return; }
  if (c === ac && r === ar) { st.joyT = G.t; rxSound('squeak', {k: .5}); return; }            // hello, you
  if (ftAt(c, r) === 'G' && ac === 2 && ar === 6) c = 1;                                       // anywhere on the blanket will do
  if (ftAt(c, r) === 'L') { ftNo(st, 'It’s come this far. On to the blanket!'); return; }
  const beside = Math.abs(c - ac) + Math.abs(r - ar) === 1;
  if (st.open && !beside && ftSame([c, r], st.bush)) {                    // back to its bush, no harm done
    st.scare = {t0: G.t, wait: 0, from: st.at.slice(), calm: true}; cuFound(st); st.lit = null;
    rxSound('rustle', {k: .4}); return;
  }
  if (!beside) { ftNo(st, st.open >= FT_DARE && !ftNext(st.at, st.open) ? FT_BACK : 'One crumb at a time, on a spot right beside it.'); return; }
  if (ftAt(c, r) === 'r') { rxSound('knock', {k: .4}); ftNo(st, 'It can’t squeeze through there.'); return; }
  cuFound(st); st.lit = null;
  st.crumb = {t0: G.t, to: [c, r]};
  rxSound('tick', {k: .5});
}
function ftTick() {
  const st = FTS(), cr = st.crumb, h = st.hop, sc = st.scare;
  if (cr && !cr.gone && G.t - cr.t0 > .32) { cr.gone = true; st.hop = {t0: G.t, from: st.at.slice(), to: cr.to}; rxSound('rustle', {k: ftAt(...st.at) === 'B' ? .6 : .25}); }
  if (h && G.t - h.t0 > .3) {
    st.at = h.to; st.hop = null; st.crumb = null; st.eat = G.t;
    const ch = ftAt(...st.at);
    if (ch === 'G') { ftHome(); return; }
    if (ch === 't') { st.snap[st.at] = G.t; rxSound('snip', {k: 1}); ftSpook('Snap! Dry twigs. It bolts back to its bush.'); return; }
    if (ftCover(...st.at)) {
      st.open = 0;
      rxSound('rustle', {k: .7});
      if (ch === 'B' && !ftSame(st.at, st.bush)) {
        st.bush = st.at.slice(); rxKeep('fox', {bush: st.bush});                                // kept at every bush
        st.joyT = G.t; rxSound('chime', {note: 79 + st.at[1]}); heartsAt(...ftHead(st.at), 1);
      }
    } else if (++st.open > FT_DARE) { ftSpook('Too far in the open! After two steps it needs a bush to hide in.'); return; }
    ftTeach(st); cuFound(st); ftLight(st);
  }
  if (sc && G.t - sc.t0 > sc.wait + .5) {
    st.scare = null; st.at = st.bush.slice(); st.open = 0;
    rxSound('rustle', {k: .8});
    ftTeach(st); cuFound(st); ftLight(st);
  }
  if (!st.lit && !ftBusy(st) && cuStuck(st)) ftLight(st);
}
const ftHead = ([c, r]) => { const [x, y] = ftXY(c, r); return [x, y - 18]; };
function ftSpook(text) {
  const st = FTS();
  st.scare = {t0: G.t, wait: .45, from: st.at.slice()};
  mgMiss();
  setTimeoutGame(() => { if (mgOn('fox')) rxSound('squeak', {k: .5}); }, .15);
  cuHint(text, 3.2);
}

// ------------------------------------------------------------------ on the blanket
// Home is saved first. Close up it has a sniff, turns round, and curls up; then the
// wood again, the card, and the lane south.
function ftHome() {
  const st = FTS();
  if (st.ending || rescued('fox')) return;
  st.ending = {t: G.t};
  (save.mem || (save.mem = {})).fox = {blanket: 1};
  rescue('fox', true);
  cuHow('It chose you!'); cuHint('It chose you!', 9);
  setTimeoutGame(() => { if (mgOn('fox')) { heartsAt(FT_X + 14, 96, 3); rxSound('chime', {note: 84}); } }, .8);
  setTimeoutGame(() => { if (mgOn('fox')) { rxSound('rustle', {k: .5}); rxSound('chime', {note: 91}); } }, 1.9);
  setTimeoutGame(() => {
    if (W_.fox !== st || !mgOn('fox')) return;                     // left another way (abort has put the card up)
    mgEnd(); G.busy = true; G.lure = true; G.foxOut = G.t - 1.2;
    heartsAt(Z.logMouth[0] + 2, Z.logMouth[1] - 18);
    setTimeoutGame(() => { delete W_.fox; rescueCard(); }, 1.3);
  }, 4.2);
}

// ------------------------------------------------------------------ drawing it
function ftItems(items, t) {
  const st = FTS(), e = st.ending ? G.t - st.ending.t : 0;
  items.push([FT_Y + 13, () => { const r = Z.sprites.log; ctx.save(); ctx.translate(FT_X + 45, 0); ctx.scale(-1, 1); ctx.drawImage(sheetOf(r), r[0], r[1], r[2], r[3], 0, FT_Y - 5, r[2], r[3]); ctx.restore(); }]);
  items.push([FT_Y + 6 * FT_C + 2, () => sprite('blanket', FT_X + 1, FT_Y + 6 * FT_C + 3)]);
  FT_MAP.forEach((row, r) => [...row].forEach((ch, c) => {
    const [x, y] = ftXY(c, r);
    if (ch === 't') { const s = G.t - (st.snap[[c, r]] || -9) < .4 ? Math.round(Math.sin(G.t * 50)) : 0; items.push([y - 9, () => feet('cu_twigs', x + s, y)]); }
    if (ch !== 'B') return;
    const here = ftSame(st.at, [c, r]) && !st.hop, sh = here && G.t - st.eat < .45 ? Math.round(Math.sin(G.t * 40)) : 0;
    items.push([y + 1, () => { giftShadow(x, y, 9); feet((c * 3 + r) % 4 === 1 ? 'cu_cover_b' : 'cu_cover', x + sh, y + 1); }]);
  }));
  // the fox
  let [x, y] = ftXY(...st.at), hop = 0, name = 'fox_open';
  const h = st.hop, sc = st.scare;
  if (h) { const k = Math.min(1, (G.t - h.t0) / .3), a = ftXY(...h.from), b = ftXY(...h.to); x = a[0] + (b[0] - a[0]) * ease(k); y = a[1] + (b[1] - a[1]) * ease(k); hop = Math.sin(k * Math.PI) * 4; }
  else if (sc) {                                                   // a fright, and off back to the bush
    const k = (G.t - sc.t0 - sc.wait) / .5;
    name = sc.calm ? 'fox_open' : 'fox_teary';
    if (k < 0) { hop = Math.max(0, Math.sin(Math.min(1, (G.t - sc.t0) / .25) * Math.PI)) * 6; x += Math.round(Math.sin(G.t * 40) * .7); }
    else { const b = ftXY(...st.bush), kk = Math.min(1, k); x += (b[0] - x) * ease(kk); y += (b[1] - y) * ease(kk); hop = Math.abs(Math.sin(kk * Math.PI * 4)) * 4; }
  } else if (G.t - st.eat < .7 && !ftCover(...st.at)) name = 'fox_joy';
  else if (st.open >= FT_DARE) { name = 'fox_teary'; x += Math.round(Math.sin(G.t * 26) * .55); }      // as far as it dares
  else if (G.t - st.joyT < 1) name = 'fox_joy';
  else if ((t % 3.4) < .14) name = 'fox_closed';
  if (st.ending) {
    [x, y] = [FT_X + 14, FT_Y + 6 * FT_C + 13];
    name = e < 1 ? 'fox_joy' : e < 1.8 ? 'fox_closed' : 'fox_curl'; hop = e < 1 ? Math.abs(Math.sin(e * 9)) * 3 : 0;
  }
  const inBush = !h && !sc && !st.ending && ftAt(...st.at) === 'B', inLog = !h && !sc && ftSame(st.at, FT_START);
  if (inBush) items.push([y, () => feet(name, x, y - 6)]);                                             // its ears and eyes over the top
  else items.push([y + (sc || h ? 2 : .5), () => { if (!inLog) giftShadow(x, y, 8); feet(name, x, y - Math.round(hop)); }]);
}
function ftFx(t) {
  const st = FTS(), cr = st.crumb;
  if (!ftBusy(st)) {                                                // where a crumb can go
    const [c, r] = st.at;
    for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
      const n = [c + dx, r + dy], ch = ftAt(...n);
      if ('Lrt'.includes(ch) || (st.open >= FT_DARE && !ftCover(...n))) continue;
      const [x, y] = ftXY(...n), up = ch === 'B' ? 16 : 3, b = Math.round(Math.sin(t * 4 + dx * 2 + dy));
      ctx.globalAlpha = .9; drawCrumb(x - 1, y - up + b); ctx.globalAlpha = 1;
    }
    if (st.lit) { const [x, y] = ftXY(...st.lit); cuGlow(x, y - 5, 12, .32 + .16 * Math.sin(t * 4.2), '255,240,150'); drawSparkle(x + 5, y - 12, t, true); }
  }
  if (cr) { const [x, y] = ftXY(...cr.to), k = Math.min(1, (G.t - cr.t0) / .3), [px, py] = arc([FT_CU.w / 2, FT_CU.h + 6], [x, y - (ftAt(...cr.to) === 'B' ? 6 : 2)], k, 18); drawCrumb(Math.round(px), Math.round(py)); }
}

// at home: the corner of the blanket it dragged into its basket
const _farmItemsFT = farmItems;
farmItems = function (items, t) {
  _farmItemsFT(items, t);
  if (Z.id === 'home' && rescued('fox') && (memOf('fox') || {}).blanket && cuArt(Z)) { const [bx, by] = Z.basket; items.push([by + 1.2, () => sprite('cu_snug', bx + 13, by + 4)]); }
};
