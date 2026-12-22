'use strict';
// Clementine, the beagle with her nose down in the ferns (animal_rescue.md, lost dog
// 18), on a screen of its own (closeup.js): a clearing deep in Whisperwood, full of
// things she's sniffed on the way. Her trail goes flower, mushroom, berries, leaf,
// and round again; that's laid out on the log. Start at her lead, and tap the next
// one, right beside the last. There are plenty of ways to go, and most of them go
// cold; tap any step you've made to go back to it. Nothing's lost by trying.
// Help, quietly: after the trail's gone cold a few times, the true way gleams.
// save.rx.clementine: {at: her steps so far}. Loaded after lostdogs.js; shares the
// page's globals.

const SC_CU = {w: 96, h: 138, bg: 'cu_ferns', place: 'Whisperwood'}, SC_MAP = 'ldmbld/bbbldd/mdmbmb/blbmdm/ldlblb/bmblmm/*dmbld'.split('/'), SC_ORDER = 'dmbl', SC_W = 6, SC_H = 7, SC_X = 3, SC_Y = 32, SC_GOAL = '50', SC_PATIENCE = 5;
const SC_HOW = 'Follow Clementine’s nose! Flower, mushroom, berries, leaf, and round again, from her lead to her tail.';
const SC_NAME = {d: 'a flower', m: 'a mushroom', b: 'berries', l: 'a leaf'};
const SCS = () => W_.clementine || (W_.clementine = {at: ['06'], slips: 0, bad: null, cold: 0, ending: null});
const scThing = c => SC_MAP[+c[1]][+c[0]];
const scNext = at => SC_ORDER[(at.length - 1) % 4];
const scBeside = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
const scRound = c => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([x, y]) => [+c[0] + x, +c[1] + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < SC_W && y < SC_H).map(([x, y]) => '' + x + y);
const scOpen = at => scRound(at[at.length - 1]).filter(c => !at.includes(c) && scThing(c) === scNext(at));
// the one true way (there's only one)
let SC_TRUE = null;
function scTrue() {
  const go = at => { if (at[at.length - 1] === SC_GOAL) return at; for (const c of scOpen(at)) { const r = go([...at, c]); if (r) return r; } return null; };
  return SC_TRUE || (SC_TRUE = go(['06']));
}
function scGood(s) {
  if (typeof s !== 'string' || !/^06(\d\d)*$/.test(s)) return null;
  const at = ['06'];
  for (const c of s.match(/\d\d/g).slice(1)) { if (!scOpen(at).includes(c) || c === SC_GOAL) return null; at.push(c); }
  return at;
}

function scentGame() {
  if (!cuReady()) { setTimeoutGame(() => { if (!MG && G.zone === 'whisperwood' && dogStage('clementine') === 'asked') scentGame(); }, .3); return; }
  delete W_.clementine;
  const st = SCS(), s = save.rx && save.rx.clementine;
  st.at = (s && scGood(s.at)) || ['06'];
  mgStart({k: 'clementine', how: SC_HOW, pips: false, cu: SC_CU, tap: scTap, items: scItems, fx: scFx,
    abort() { const q = W_.clementine; delete W_.clementine; if (q && q.ending) dogOut('clementine', 'joy'); },
  });
}
function scTap(x, y) {
  const st = SCS(), c = Math.floor((x - SC_X) / 15), r = Math.floor((y - SC_Y) / 15);
  if (st.ending) return;
  if (y < SC_Y && x > 70) { st.wag = G.t; rxSound('snip', {k: .3}); return; }        // her tail
  if (c < 0 || r < 0 || c >= SC_W || r >= SC_H) return;
  const q = '' + c + r, i = st.at.indexOf(q), last = st.at[st.at.length - 1];
  if (i >= 0) {                                                      // back to there
    if (i === st.at.length - 1) return;
    st.at = st.at.slice(0, i + 1); st.cold = 0; st.step = G.t; rxSound('tick', {note: 62});
    rxKeep('clementine', {at: st.at.join('')});
    return;
  }
  if (!scBeside(last, q)) { st.bad = {c: q, t: G.t}; rxSound('tick'); cuHint('One step at a time: right beside the last one.', 2.2); return; }
  if (scThing(q) !== scNext(st.at)) { st.bad = {c: q, t: G.t}; st.slips++; rxSound('knock', {k: .35}); cuHint(`No scent on that. She went to ${SC_NAME[scNext(st.at)]} next.`, 2.4); return; }
  st.at.push(q); st.step = G.t;
  rxSound('chime', {note: [64, 67, 69, 72][(st.at.length - 2) % 4]});
  if (q === SC_GOAL) { scOut(); return; }
  rxKeep('clementine', {at: st.at.join('')});
  if (!scOpen(st.at).length) { st.cold = G.t; st.slips++; setTimeoutGame(() => { if (mgOn('clementine') && st.cold) rxSound('knock', {k: .25}); }, .2); cuHint('The trail’s gone cold. Tap an earlier step to go back to it.', 3.2); }
}

// ------------------------------------------------------------------ still sniffing
// Found is saved first (dogKept). The ferns shake; there she is, nose on a mushroom;
// she looks up, and out she hops, and it with her; then the woods again, and off home she trots.
function scOut() {
  const st = SCS();
  if (st.ending) return;
  st.ending = {t: G.t};
  dogKept('clementine');
  cuHow('The ferns are rustling…'); cuHint('The ferns are rustling…', 9);
  const on = (s, fn) => setTimeoutGame(() => { if (W_.clementine === st && mgOn('clementine')) fn(); }, s), say = s => { cuHow(s); cuHint(s, 9); };
  rxSound('rustle', {k: .6}); on(.6, () => rxSound('rustle', {k: .5}));
  on(1.3, () => { say('Sniff, sniff. Sniff… Clementine?'); rxSound('snip', {k: .3}); });
  on(1.8, () => rxSound('snip', {k: .3})); on(2.3, () => rxSound('snip', {k: .3}));
  on(3, () => { rxSound('pop'); });
  on(3.5, () => { say('Clementine! Three days, all for one mushroom.'); rxSound('chime', {note: 88}); heartsAt(48, 72, 3); });
  on(5.8, () => { mgEnd(); dogOut('clementine', 'joy'); setTimeoutGame(() => { if (W_.clementine === st) delete W_.clementine; }, 9); });
}

// ------------------------------------------------------------------ drawing it
const scXY = c => [SC_X + 15 * +c[0], SC_Y + 15 * +c[1]];
function scItems(items, t) {
  const st = SCS(), E = st.ending ? G.t - st.ending.t : -1, last = st.at[st.at.length - 1];
  items.push([1, () => {
    for (let r = 0; r < SC_H; r++) for (let c = 0; c < SC_W; c++) {
      const q = '' + c + r, [x, y] = scXY(q), i = st.at.indexOf(q), on = i >= 0;
      sprite(on ? 'cu_scent' : 'cu_step', x, y);
      if (q === last && E < 0) { ctx.globalAlpha = .35 + .3 * Math.sin(t * 4); ctx.fillStyle = '#fffdf0'; ctx.fillRect(x + 3, y + 1, 9, 13); ctx.fillRect(x + 1, y + 3, 13, 9); ctx.globalAlpha = 1; }
    }
    for (let i = 1; i < st.at.length; i++) {                          // little paw prints, one step to the next
      const [x0, y0] = scXY(st.at[i - 1]), [x1, y1] = scXY(st.at[i]), x = (x0 + x1) / 2 + 7, y = (y0 + y1) / 2 + 7, up = x0 === x1;
      ctx.fillStyle = '#a86c3a'; ctx.fillRect(Math.round(x) - (up ? 2 : 1), Math.round(y) - (up ? 1 : 2), 2, 2); ctx.fillRect(Math.round(x) + (up ? 1 : 0), Math.round(y) + (up ? 0 : 1), 2, 2);
    }
    for (let r = 0; r < SC_H; r++) for (let c = 0; c < SC_W; c++) {
      const q = '' + c + r, [x, y] = scXY(q), i = st.at.indexOf(q), k = scThing(q);
      const bad = st.bad && st.bad.c === q && G.t - st.bad.t < .35 ? Math.round(Math.sin(G.t * 55)) : 0;
      const hop = q === last && st.step && G.t - st.step < .3 ? Math.sin((G.t - st.step) / .3 * Math.PI) * 4 : E > 3.5 && i >= 0 ? Math.max(0, Math.sin((E - 3.5) * 7 - i * .5)) * 3 : 0;
      if (k === '*') giftIcon('lead_clementine', x + 7, y + 13 - hop); else sprite('cu_sc_' + k, x + 2 + bad, y + 1 - hop, 1);
    }
    sprite('cu_log', 1, 13);                                           // the order, and which one's next
    for (let j = 0; j < 4; j++) {
      const nx = E < 0 && (st.at.length - 1) % 4 === j, x = 5 + 17 * j;
      if (nx) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(x - 1, 15, 13, 10); ctx.fillRect(x, 14, 11, 12); }
      sprite('cu_sc_' + SC_ORDER[j], x, 14 - (nx ? Math.abs(Math.sin(t * 3.4)) * 2 : 0));
    }
  }]);
  items.push([5, () => {
    const near = st.at.length / 22, wag = Math.floor(t * (st.wag && G.t - st.wag < 1 ? 12 : 2.4 + near * 6)) % 2, shake = E >= 0 && E < 1.2 ? Math.round(Math.sin(G.t * 45)) : 0;
    if (E < 1.2) { sprite('cu_fern_' + wag, 70 + shake, 7); return; }
    const mood = E < 2.7 ? 'closed' : E < 3.5 ? 'open' : 'joy', k = Math.max(0, Math.min(1, (E - 3) / .5)), low = (n, x, y, h) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y + 25 - h, 27, h); ctx.clip(); sprite(n, x, y); ctx.restore(); };
    if (k > 0) cuGlow(48, 84, 26 * k, .55 * k, '255,250,205');
    if (k < 1) low('cu_fern_f', 70, 7, 25);
    const x = 80 - 32 * k, y = 30 + 62 * k - Math.sin(k * Math.PI) * 16 - (E < 2.7 ? Math.abs(Math.sin(E * 6.4)) * 1.5 : E > 3.5 ? Math.abs(Math.sin(E * 7)) * 1.6 : 0);
    if (k === 1) footShadow(x, 91, 9, 2.4, 0, .25);
    giftIcon('dog_clementine_' + mood, x, y);
    if (k < 1) { low('cu_fern_f', 70, 7, 6); if (k === 0) sprite('cu_sc_m', 66, 20); }
    if (k > 0) sprite('cu_sc_m', 66 - 4 * k, 20 + 62 * k - Math.sin(k * Math.PI) * 22);
  }]);
}
function scFx(t) {
  const st = SCS();
  if (st.ending || st.slips < SC_PATIENCE) return;
  const w = scTrue(); let i = 0; while (i < st.at.length && st.at[i] === w[i]) i++;      // where she's still right
  const [x, y] = scXY(i === st.at.length ? w[i] : w[i - 1]);
  cuGlow(x + 7, y + 7, 13, .4 + .18 * Math.sin(t * 4.2), '255,250,190'); drawSparkle(x + 12, y + 2, t, true);
}
DOG_GAME.clementine = scentGame;
