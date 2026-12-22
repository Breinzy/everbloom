'use strict';
// Domino, under the old boat (animal_rescue.md, lost dog 19), on a screen of its own
// (closeup.js): Gull Cove with the tide a long way out, and a sandbar over there that
// she got to dry and can't get back from. There are eight short planks on the beach,
// each with spots at both ends. Tap one to lay it; where two planks meet, the spots
// must match, all the way out to her stone. Tap a plank you've laid to pick it (and
// whatever's after it) back up. It takes six; two of the eight stay on the beach.
// Help, quietly: after she's been stuck a few times, the next right plank gleams.
// save.rx.domino: {laid: which planks, in order}. Loaded after lostdogs.js; shares
// the page's globals.

const PK_CU = {w: 96, h: 138, bg: 'cu_cove', place: 'Gull Cove'}, PK_U = 11, PK_X = 4, PK_Y = 38, PK_HAND_Y = 113, PK_PATIENCE = 5;
const PK_AT = [[6, 5, 5, 5], [4, 5, 3, 5], [2, 5, 2, 4], [2, 3, 3, 3], [4, 3, 5, 3], [6, 3, 6, 2]], PK_START = [7, 5], PK_END = [6, 1];
const PK_FROM = 6, PK_TO = 4, PK_SET = [[1, 2], [5, 6], [2, 6], [3, 5], [1, 6], [4, 6], [2, 5], [3, 6]];      // (two ways over, and forty-odd that end up stuck)
const PK_HOW = 'Lay the planks out to Domino, end to end. Where two planks meet, their spots must match.';
const PKS = () => W_.domino || (W_.domino = {laid: [], bad: null, stuck: 0, moved: {}, ending: null});
// the spots at the open end, after these planks
const pkEnd = laid => laid.reduce((n, i) => PK_SET[i][0] === n ? PK_SET[i][1] : PK_SET[i][0], PK_FROM);
const pkFits = (laid, i) => !laid.includes(i) && PK_SET[i].includes(pkEnd(laid));
const pkMore = laid => laid.length < PK_AT.length && PK_SET.some((_, i) => pkFits(laid, i));
const pkDone = laid => laid.length === PK_AT.length && pkEnd(laid) === PK_TO;
function pkWay(laid) {                                               // the rest of a way across, if there is one from here
  if (pkDone(laid)) return laid;
  if (laid.length < PK_AT.length) for (let i = 0; i < PK_SET.length; i++) if (pkFits(laid, i)) { const r = pkWay([...laid, i]); if (r) return r; }
  return null;
}

function planksGame() {
  if (!cuReady()) { setTimeoutGame(() => { if (!MG && G.zone === 'cove' && dogStage('domino') === 'asked') planksGame(); }, .3); return; }
  delete W_.domino;
  const st = PKS(), s = save.rx && save.rx.domino && save.rx.domino.laid, good = [];
  if (Array.isArray(s) && s.length <= PK_AT.length && s.every(i => Number.isInteger(i) && i >= 0 && i < PK_SET.length && pkFits(good, i) && good.push(i)) && !pkDone(good)) st.laid = good;
  mgStart({k: 'domino', how: PK_HOW, pips: false, cu: PK_CU, tap: pkTap, items: pkItems, fx: pkFx,
    abort() { const q = W_.domino; delete W_.domino; if (q && q.ending) dogOut('domino', 'joy'); },
  });
}
const pkCell = (c, r) => [PK_X + PK_U * c, PK_Y + PK_U * r];
function pkSpot(j) { const [a, b, c, d] = PK_AT[j], [x, y] = pkCell(Math.min(a, c), Math.min(b, d)); return {x, y, flat: b === d}; }
const pkKeep = st => rxKeep('domino', {laid: st.laid});
function pkTap(x, y) {
  const st = PKS();
  if (st.ending) return;
  if (y >= PK_HAND_Y - 5) {
    const i = Math.max(0, Math.min(PK_SET.length - 1, Math.floor(x / 12)));
    if (st.laid.includes(i)) return;
    const n = pkEnd(st.laid);
    if (st.laid.length === PK_AT.length) { st.bad = {i, t: G.t}; rxSound('knock', {k: .3}); cuHint(`The last one must end in ${PK_TO}. Tap a laid plank to pick it back up.`, 3); return; }
    if (!pkFits(st.laid, i)) { st.bad = {i, t: G.t}; rxSound('knock', {k: .3}); cuHint(`This end has ${n} spot${n === 1 ? '' : 's'}. Find a plank with ${n}, too.`, 2.4); return; }
    st.laid.push(i); st.moved[i] = G.t;
    rxSound('knock', {k: .5}); setTimeoutGame(() => { if (mgOn('domino')) rxSound('chime', {note: 60 + st.laid.length * 2}); }, .15);
    if (pkDone(st.laid)) { pkOut(); return; }
    pkKeep(st);
    if (!pkMore(st.laid)) {
      st.stuck++;
      const e = pkEnd(st.laid);
      cuHint(st.laid.length === PK_AT.length ? `So close! But her stone has ${PK_TO}, and this ends in ${e}. Tap a laid plank to pick it up.` : `Nothing left with ${e}. Tap a laid plank to pick it back up.`, 3.6);
    }
    return;
  }
  for (let j = st.laid.length - 1; j >= 0; j--) {                    // pick one up, and what's after it
    const q = pkSpot(j), w = q.flat ? 22 : 12, h = q.flat ? 12 : 22;
    if (x >= q.x - 1 && x <= q.x + w + 1 && y >= q.y - 1 && y <= q.y + h + 1) {
      st.laid.slice(j).forEach(i => { st.moved[i] = G.t; });
      st.laid = st.laid.slice(0, j); rxSound('tick', {note: 58}); pkKeep(st); return;
    }
  }
  if (y > 22 && y < 46 && x > 52) { st.wag = G.t; rxSound('squeak', {k: .25}); }
  else if (y < 42 && x < 26 && !st.gull) { st.gull = G.t; rxSound('squeak', {k: .4}); }        // off it goes, and back it comes
}

// ------------------------------------------------------------------ out she comes
// Found is saved first (dogKept). The boat rocks; out she shoots; plank by plank all
// the way back, and a splash at every one; the gull's off; then the cove again.
function pkOut() {
  const st = PKS();
  if (st.ending) return;
  st.ending = {t: G.t};
  dogKept('domino');
  const on = (s, fn) => setTimeoutGame(() => { if (W_.domino === st && mgOn('domino')) fn(); }, s), say = s => { cuHow(s); cuHint(s, 9); };
  say('That’s it! Come on, Domino!');
  rxSound('chime', {note: 79}); on(.6, () => rxSound('knock', {k: .4})); on(.9, () => rxSound('knock', {k: .5}));
  on(1.2, () => { rxSound('pop'); st.gull = G.t; rxSound('squeak', {k: .5}); });
  for (let i = 0; i < 6; i++) on(1.75 + i * .26, () => { rxSound('knock', {k: .35}); const q = pkSpot(5 - i); for (let j = 0; j < 4; j++) fx.puffs.push({x: q.x + j * 6, y: q.y + 11, t: G.t + j * .02, c: j % 2 ? '#def6ee' : '#a0deda'}); });
  on(3.6, () => { say('Domino! Safe, dry and terribly proud of herself.'); rxSound('chime', {note: 88}); heartsAt(84, 74, 3); });
  on(5.9, () => { mgEnd(); dogOut('domino', 'joy'); setTimeoutGame(() => { if (W_.domino === st) delete W_.domino; }, 9); });
}

// ------------------------------------------------------------------ drawing it
function pkPlank(x, y, flat, a, b) {
  sprite(flat ? 'cu_pl_h' : 'cu_pl_v', x, y);
  sprite('cu_pip_' + a, x + 1, y + 1); sprite('cu_pip_' + b, x + (flat ? 11 : 1), y + (flat ? 1 : 11));
}
function pkItems(items, t) {
  const st = PKS(), E = st.ending ? G.t - st.ending.t : -1, n = st.laid.length;
  items.push([1, () => {
    for (let i = 0; i < 9; i++) {                                     // light on the water
      const k = (t * .35 + i * .37) % 1, x = (i * 23 + Math.floor(t * .35 + i * .37) * 31) % 84 + 2, y = 24 + (i * 29 + Math.floor(t * .35 + i * .37) * 17) % 76;
      if ((x > 44 && y < 62) || (x > 70 && y > 78)) continue;
      ctx.globalAlpha = Math.sin(k * Math.PI) * .8; ctx.fillStyle = '#e8fbf6'; ctx.fillRect(x, y, 4, 1); ctx.fillRect(x + 1, y + 1, 2, 1); ctx.globalAlpha = 1;
    }
    if (E < 0) for (let j = n; j < PK_AT.length; j++) {               // where the rest would go
      const q = pkSpot(j), w = q.flat ? 22 : 12, h = q.flat ? 12 : 22; ctx.globalAlpha = j === n ? .3 + .14 * Math.sin(t * 4) : .16; ctx.fillStyle = '#ffffff'; ctx.fillRect(q.x + 1, q.y + 1, w - 2, h - 2); ctx.globalAlpha = 1;
    }
    for (const [at, k] of [[PK_START, PK_FROM], [PK_END, PK_TO]]) { const [x, y] = pkCell(...at); sprite('cu_stone_s', x - 2, y - 2); sprite('cu_pip_' + k, x + 1, y + 1); }
    let end = PK_FROM;
    st.laid.forEach((i, j) => {
      const [p, q] = PK_SET[i], far = p === end ? q : p, near = end, s = pkSpot(j), [a, b, c, d] = PK_AT[j], first = c < a || d < b;      // (first: its far end's the left or upper one)
      end = far;
      const e = st.moved[i] ? G.t - st.moved[i] : 9, k = Math.min(1, e / .2), step = E > 1.75 && Math.abs(E - 1.75 - (5 - j) * .26) < .16 ? 1.5 : 0;
      ctx.globalAlpha = .28; ctx.fillStyle = '#1e4a66'; ctx.fillRect(s.x + 1, s.y + (s.flat ? 12 : 22) - 1, s.flat ? 20 : 10, 2); ctx.globalAlpha = 1;
      pkPlank(s.x, s.y - (1 - k) * 9 + step + (k === 1 && !step ? Math.round(Math.sin(t * 1.6 + j) * .5 + .2) : 0), s.flat, first ? far : near, first ? near : far);
    });
    PK_SET.forEach(([p, q], i) => {                                   // the ones on the beach
      const x = 12 * i;
      if (st.laid.includes(i)) { ctx.globalAlpha = .25; ctx.fillStyle = '#8a6440'; ctx.fillRect(x + 1, PK_HAND_Y + 1, 10, 20); ctx.globalAlpha = 1; return; }
      const bad = st.bad && st.bad.i === i && G.t - st.bad.t < .3 ? Math.round(Math.sin(G.t * 60)) : 0, e = st.moved[i] ? G.t - st.moved[i] : 9;
      pkPlank(x + bad, PK_HAND_Y - (e < .2 ? (1 - e / .2) * 8 : 0), false, p, q);
    });
  }]);
  items.push([5, () => {
    const g = st.gull ? G.t - st.gull : -1;                           // the gull: on its post, or round and back again
    if (g < 0) sprite('cu_gull_0', 8, 27 - (t % 5 < .3 ? 1 : 0));
    else {
      const f = Math.floor(G.t * 8) % 2 + 1, k = g / 3.4;
      if (E >= 1 || k < .5) sprite('cu_gull_' + f, 8 - Math.min(g, 3) * 16, 27 - Math.min(g, 3) * 9);
      else if (k < 1) sprite('cu_gull_' + f, 8 - (1 - k) * 2 * 27, 27 - (1 - k) * 2 * 15); else st.gull = 0;
    }
    if (E < 1.2) { const wag = Math.floor(t * (E >= 0 || (st.wag && G.t - st.wag < 1) ? 12 : 2.4 + n * .7)) % 2, r = E > .5 ? Math.round(Math.sin(G.t * 40)) : 0; giftIcon('boat' + wag, 75 + r, 45); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(62, 20, 34, 30); ctx.clip(); giftIcon('boat0', 75, 45 - (E < 1.4 ? Math.sin((E - 1.2) / .2 * Math.PI) * 4 : 0)); ctx.restore();      // (no tail under it now)
    // out, down to her stone, and home over the planks, one hop each
    const pts = [[70, 46], pkCell(...PK_END).map((v, i) => v + (i ? 9 : 5)), ...PK_AT.slice().reverse().map((_, i) => { const q = pkSpot(5 - i); return [q.x + (q.flat ? 11 : 6), q.y + (q.flat ? 9 : 14)]; }), [84, 104]];
    const s = Math.max(0, (E - 1.3) / .26), i = Math.min(pts.length - 2, Math.floor(s)), k = Math.min(1, s - i), [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - (k < 1 ? Math.sin(k * Math.PI) * 6 : E > 3.6 ? Math.abs(Math.sin(E * 7)) * 1.6 : 0);
    giftIcon('dog_domino_' + (E > 3.6 || k < 1 ? 'joy' : 'open'), x, y);
  }]);
}
function pkFx(t) {
  const st = PKS();
  if (st.ending || st.stuck < PK_PATIENCE) return;
  let j = st.laid.length; while (j > 0 && !pkWay(st.laid.slice(0, j))) j--;      // as far as it's still right
  if (j < st.laid.length) { const q = pkSpot(j); cuGlow(q.x + (q.flat ? 11 : 6), q.y + (q.flat ? 6 : 11), 15, .4 + .18 * Math.sin(t * 4.2), '255,250,190'); return; }
  const w = pkWay(st.laid); if (!w) return;
  const x = 12 * w[j]; cuGlow(x + 6, PK_HAND_Y + 11, 16, .4 + .18 * Math.sin(t * 4.2), '255,250,190'); drawSparkle(x + 9, PK_HAND_Y - 1, t, true);
}
DOG_GAME.domino = planksGame;
