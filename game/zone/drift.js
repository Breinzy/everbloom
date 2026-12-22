'use strict';
// Juniper, the old husky under the snow (animal_rescue.md, lost dog 17), on a screen of
// its own (closeup.js): a white field up on the ridge. Somebody's keeping warm under
// it. Brush a patch away and look at the ground: ice is far off, slush is nearer, bare
// earth's nearer still, and grass means right beside. But it's snowing, and the oldest
// patches fill back in. Three snow hares are asleep under there too, one at a time;
// then it's Juniper. She fills four patches. Brush her clear, and… she shakes.
// Help, quietly: after a good many patches, a little breath comes up through the snow.
// save.rx.juniper: {n: hares found}. Loaded after lostdogs.js; shares the page's globals.

const DR_CU = {w: 96, h: 124, bg: 'cu_ridge', place: 'Mistpine Ridge'}, DR_N = 6, DR_T = 15, DR_X = 3, DR_Y = 31, DR_HARES = 3, DR_OPEN = [7, 6, 6, 6], DR_PATIENCE = 9;
const DR_HOW = 'Somebody warm is asleep under the snow. Brush it away: grass means they’re right beside.';
const DR_NEXT = [null, 'A snow hare! That’s not Juniper. Somebody else is still under there.', 'Another hare! And there’s still somebody warm in there.', 'Three hares! Now it’s only Juniper. She’s big: brush all of her clear.'];
const DRS = () => W_.juniper || (W_.juniper = {n: 0, at: [0, 0], open: [], cnt: 0, hop: null, ending: null});
const drBig = st => st.n >= DR_HARES;
// how many patches off (up, down and sideways)
function drFar(st, c, r) { const w = drBig(st) ? 1 : 0, [a, b] = st.at; return Math.max(a - c, c - a - w, 0) + Math.max(b - r, r - b - w, 0); }
const drHeat = d => d <= 1 ? 3 : d === 2 ? 2 : d <= 4 ? 1 : 0;
const drOpen = (st, c, r) => st.open.find(o => o.c === c && o.r === r);

function driftGame() {
  if (!cuReady()) { setTimeoutGame(() => { if (!MG && G.zone === 'ridge' && dogStage('juniper') === 'asked') driftGame(); }, .3); return; }
  delete W_.juniper;
  const st = DRS(), s = save.rx && save.rx.juniper;
  st.n = s && Number.isInteger(s.n) && s.n > 0 && s.n <= DR_HARES ? s.n : 0;
  drHide(st);
  mgStart({k: 'juniper', how: drBig(st) ? 'Juniper’s under there. Brush the snow away: grass means she’s right beside.' : DR_HOW, pips: false, cu: DR_CU, tap: drTap, items: drItems, fx: drFx,
    abort() { const q = W_.juniper; delete W_.juniper; if (q && q.ending) dogOut('juniper', 'joy'); },
  });
}
// somewhere new, not too near the last one
function drHide(st) {
  const big = drBig(st), m = DR_N - (big ? 1 : 0), was = st.at0;
  for (let i = 0; i < 60; i++) { st.at = [Math.floor(Math.random() * m), Math.floor(Math.random() * m)]; if (!was || Math.abs(st.at[0] - was[0]) + Math.abs(st.at[1] - was[1]) >= 4) break; }
  st.at0 = st.at.slice(); st.open = []; st.cnt = 0;
}
function drTap(x, y) {
  const st = DRS(), c = Math.floor((x - DR_X) / DR_T), r = Math.floor((y - DR_Y) / DR_T);
  if (st.ending || st.hop || c < 0 || r < 0 || c >= DR_N || r >= DR_N) return;
  if (drOpen(st, c, r)) return;
  const d = drFar(st, c, r);
  st.open.push({c, r, d, t: G.t}); st.cnt++;
  for (let i = 0; i < 5; i++) fx.puffs.push({x: DR_X + c * DR_T + 3 + i * 2.4, y: DR_Y + r * DR_T + 5 + (i % 2) * 4, t: G.t + i * .02, c: i % 2 ? '#ffffff' : '#dce8f8'});
  rxSound('rustle', {k: .35});
  if (d === 0) { drBig(st) ? drFur(st) : drHare(st, c, r); return; }
  setTimeoutGame(() => { if (mgOn('juniper')) rxSound('tick', {note: 60 + drHeat(d) * 5}); }, .12);
  // it's still snowing: the oldest patch fills in (never one with Juniper in it)
  const plain = st.open.filter(o => o.d > 0 && !o.shut);
  if (plain.length > DR_OPEN[st.n]) plain[0].shut = G.t;
}
function drHare(st, c, r) {
  st.hop = {c, r, t: G.t, left: c < DR_N / 2}; st.n++;
  rxKeep('juniper', {n: st.n});
  rxSound('squeak', {k: .4}); heartsAt(DR_X + c * DR_T + 7, DR_Y + r * DR_T, 2);
  cuHow(DR_NEXT[st.n]); cuHint(DR_NEXT[st.n], 4);
  setTimeoutGame(() => { if (!mgOn('juniper') || W_.juniper !== st) return; st.fall = G.t; st.open.forEach(o => { o.shut = G.t; }); rxSound('snip', {k: .15}); }, 1.1);
  setTimeoutGame(() => { if (mgOn('juniper') && W_.juniper === st) { drHide(st); st.hop = null; } }, 1.65);
}
function drFur(st) {
  const n = st.open.filter(o => o.d === 0).length;
  st.cnt = 0; st.stir = G.t;
  rxSound('chime', {note: 69 + n * 3});
  if (n === 1) cuHint('Fur! That’s her. Brush the rest of the snow off.', 2.8);
  if (n >= 4) drOut();
}

// ------------------------------------------------------------------ and then she shakes
// Found is saved first (dogKept). She wakes, she's up, she shakes, and it's all over
// everything, the screen too; then the ridge again, and off home she goes.
function drOut() {
  const st = DRS();
  if (st.ending) return;
  st.ending = {t: G.t, blobs: []};
  dogKept('juniper');
  cuHow('There you are, Juniper! Good morning.'); cuHint('There you are, Juniper! Good morning.', 9);
  const on = (s, fn) => setTimeoutGame(() => { if (W_.juniper === st && mgOn('juniper')) fn(); }, s);
  on(1.7, () => { rxSound('swish'); cuHow('Oh no. She’s going to sha—'); cuHint('Oh no. She’s going to sha—', 9); });
  on(2.5, () => { rxSound('rustle', {k: .8}); for (let i = 0; i < 22; i++) st.ending.blobs.push({x: 4 + (i * 37 % 89), y: 6 + (i * 53 % 88), r: 3 + i % 4, t: G.t + (i % 11) * .07}); });
  on(3.1, () => rxSound('rustle', {k: .6}));
  on(3.9, () => { rxSound('chime', {note: 88}); heartsAt(48, 56, 3); cuHow('Snow. Everywhere. Juniper feels much better.'); cuHint('Snow. Everywhere. Juniper feels much better.', 9); });
  on(6, () => { mgEnd(); dogOut('juniper', 'joy'); setTimeoutGame(() => { if (W_.juniper === st) delete W_.juniper; }, 9); });
}

// ------------------------------------------------------------------ drawing it
function drItems(items, t) {
  const st = DRS(), E = st.ending ? G.t - st.ending.t : -1, big = drBig(st) && !st.hop, gone = E > 2.5;
  st.open = st.open.filter(o => !o.shut || G.t - o.shut < .5);
  items.push([1, () => {
    const at = (c, r) => [DR_X + c * DR_T, DR_Y + r * DR_T], lit = (c, r) => gone || drOpen(st, c, r);
    for (let r = 0; r < DR_N; r++) for (let c = 0; c < DR_N; c++) {    // the ground, where it's bare
      const o = lit(c, r); if (!o) continue;
      const [x, y] = at(c, r), d = gone ? drFar(st, c, r) : o.d;
      sprite('cu_dug_' + drHeat(d) + ((c + r) % 2 ? 'b' : 'a'), x, y);
      ctx.fillStyle = 'rgba(40,44,84,.26)';                            // in the shade of the snow round it
      if (!r || !lit(c, r - 1)) ctx.fillRect(x, y, DR_T, 3);
      if (!c || !lit(c - 1, r)) ctx.fillRect(x, y, 2, DR_T);
    }
    if (big && E < 0) {                                                // Juniper, under what's left of it
      const [x, y] = at(...st.at), wake = st.stir && G.t - st.stir < .5 ? Math.round(Math.sin(G.t * 40)) : 0;
      if (st.open.some(o => o.d === 0)) { ctx.save(); ctx.beginPath(); st.open.forEach(o => { if (o.d === 0) { const [a, b] = at(o.c, o.r); ctx.rect(a, b, DR_T, DR_T); } }); ctx.clip(); sprite('cu_juni', x + wake, y + 1); ctx.restore(); }
    }
    for (let r = 0; r < DR_N; r++) for (let c = 0; c < DR_N; c++) {    // and the snow, drifting over the edges
      const o = drOpen(st, c, r), [x, y] = at(c, r), a = gone ? 0 : !o ? 1 : o.shut ? Math.min(1, (G.t - o.shut) / .45) : Math.max(0, 1 - (G.t - o.t) / .16);
      if (a > .02) sprite('cu_snow_' + (c * 3 + r * 5) % 3, x - 1, y - 1, a);
    }
  }]);
  if (st.hop) {                                                       // a hare: up, a look round, and off
    const e = G.t - st.hop.t, x0 = DR_X + st.hop.c * DR_T + 7, y0 = DR_Y + st.hop.r * DR_T + 14, k = Math.max(0, e - .75), dir = st.hop.left ? -1 : 1;
    if (e < 1.65) items.push([200, () => feetFlip('cu_hare' + (e < .3 || (e > .5 && e < .6) ? '_c' : ''), x0 + dir * k * 95, y0 - (k > 0 ? Math.abs(Math.sin(k * 11)) * 8 : Math.sin(Math.min(1, e / .25) * Math.PI) * 4), dir > 0)]);
  }
  if (E >= 0) {
    const x = DR_X + st.at[0] * DR_T + 15, y = DR_Y + st.at[1] * DR_T + 28, shake = E > 2.2 && E < 3.7 ? Math.round(Math.sin(E * 46) * 2) : 0;
    items.push([210, () => {
      if (E < 1.5) { feet(E > .5 && !(E > .9 && E < 1) ? 'cu_juni_o' : 'cu_juni', x, y); return; }
      const up = Math.min(1, (E - 1.5) / .25);
      footShadow(x, y - 1, 9, 2.4, 0, .25);
      ctx.save(); ctx.translate(x + shake, y - Math.sin(up * Math.PI) * 6 - (E > 3.9 ? Math.abs(Math.sin(E * 7)) * 1.6 : 0)); if (shake) ctx.rotate(shake * .05); giftIcon('dog_juniper_' + (E > 2.2 ? 'joy' : 'open'), 0, 0); ctx.restore();
    }]);
  }
}
function drFx(t) {
  const st = DRS(), E = st.ending;
  for (let i = 0; i < 14; i++) {                                     // it's snowing, softly
    const x = (i * 29 + Math.sin(t * .7 + i) * 4 + t * 3) % 100 - 2, y = (i * 43 + t * (7 + i % 3 * 3)) % 124;
    ctx.globalAlpha = .75; dot(Math.round(x), Math.round(y), '#ffffff'); ctx.globalAlpha = 1;
  }
  if (!E && !st.hop && st.cnt >= DR_PATIENCE) {                      // a little breath, coming up through the snow
    const w = drBig(st) ? 15 : 7.5, x = DR_X + st.at[0] * DR_T + w, y = DR_Y + st.at[1] * DR_T + w;
    cuGlow(x, y, drBig(st) ? 16 : 11, .3 + .14 * Math.sin(t * 3), '255,214,170');
    for (let i = 0; i < 3; i++) { const k = (t * .55 + i / 3) % 1; const s = Math.round(2 + k * 3), X = Math.round(x - s / 2 + Math.sin(k * 5 + i) * 2), Y = Math.round(y - 1 - k * 15); ctx.globalAlpha = 1 - k * k; ctx.fillStyle = '#8fa9d2'; ctx.fillRect(X - 1, Y, s + 2, s); ctx.fillRect(X, Y - 1, s, s + 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(X, Y, s, s); ctx.globalAlpha = 1; }
  }
  if (E) for (const b of E.blobs) {                                  // splat, and slowly down
    const e = G.t - b.t; if (e < 0) continue;
    const y = b.y + Math.max(0, e - .5) * (5 + b.r * 2), a = Math.max(0, Math.min(1, 3.1 - e)), r = b.r * Math.min(1, .5 + e * 6);
    ctx.globalAlpha = a;
    for (let i = -Math.ceil(r); i <= r; i++) { const h = Math.round(Math.sqrt(Math.max(0, r * r - i * i))); if (!h) continue; ctx.fillStyle = i > r * .45 ? '#b8cdec' : i > -r * .2 ? '#e2ecfa' : '#ffffff'; ctx.fillRect(Math.round(b.x) - h, Math.round(y) + i, h * 2, 1); }
    ctx.globalAlpha = 1;
  }
}
DOG_GAME.juniper = driftGame;
