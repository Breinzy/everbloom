'use strict';
// The playroom. The balloons: keep them up.
//
//   Tap a balloon   and up it goes, away from her finger
//   Tap an animal   and they jump, and head it (worth three of hers)
//   The gold one    floats up from the floor, and it's five if she catches it
//
// It starts with one. There are four by the end, and somebody leaves the window open. Three on the
// floor and that's that. There's no end to it otherwise, only her best. The first two goes each
// day pay.
//
// And the ball pit: things get lost in it. One of them turns up each day.
//
// save.rooms.play: {day, n: goes today, best, games, pit: the day she last had a rummage}
// Loaded after roombath.js; shares the page's globals.

const BLN_CU = {w: 62, h: 94, place: 'Keep them up', panel: 100, trim: 1};
const BLN = {s: null, balls: []}, BLN_C = ['red', 'yellow', 'blue', 'green', 'lilac'], BLN_FLOOR = 83, BLN_PAID = 2;
const playS = () => { const r = roomS(), p = r.play || (r.play = {best: 0, games: 0}); if (p.day !== dayKey()) { p.day = dayKey(); p.n = 0; } return p; };
const balloonBest = () => (save && save.rooms && save.rooms.play && save.rooms.play.best) || 0;
FX.boing = step => SND.tone({f: 262 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][step % 8] / 12), f2: 250 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][step % 8] / 12), d: .16, peak: .075, lp: 1500});     // up the scale as she goes

HSE.use.balloons = () => startBalloons();
HSE.idea.playroom = () => playS().n < 1 && {text: 'Keep the balloons up', at: [32, 214], plain: `${balloonBest() ? `Her best is ${balloonBest()}. ` : ''}The balloons are in the playroom, and there’s always somebody who’ll join in.`.replace('Her best', 'Your best')};

function startBalloons() {
  if (MG) return;
  if (!roomArt() || !HSE.j) { artWait('rooms', startBalloons, () => inRoom()); return; }
  const pets = Object.keys(PETS), pet = oneOf(pets), rest = dressFolk().filter(id => !PETS[id] && id !== 'axolotl' && id !== 'stag'), who = [pet];
  while (who.length < 3) who.push(...[rest.length ? rest.splice(lfDraw(rest), 1)[0] : pets.find(p => !who.includes(p))]);
  const s = BLN.s = {t: 0, who: who.sort(() => Math.random() - .5).map((id, i) => ({id, S: {gait: ringGait(id), run: 0}, x: 12 + i * 19, to: 12 + i * 19, air: 0, vy: 0, cool: 1, joy: 0, n: 0, ph: Math.random() * 6})),
    bl: [], score: 0, down: 0, next: .4, gold: 13 + Math.random() * 5, gust: null, blow: 24, pops: [], bits: [], step: 0, over: 0, taught: 0, most: 0, best: balloonBest()};
  mgStart({k: 'balloons', cu: BLN_CU, how: balloonBest() ? `Keep them up! Your best is ${balloonBest()}.` : 'Keep them up! Tap a balloon.', tap: bnTap, drag: () => {}, drop: () => {}, tick: bnTick, under: bnUnder, items: bnItems, fx: bnFx, abort: () => { BLN.s = null; }});
  bnMeter(s);
}
const bnMeter = s => roomMeter('room_playroom', s.score, (s.score % 25) / 25, s.down === 2 ? 'last one!' : `${3 - s.down} left`);
function bnScore(s, n) {                                                     // every twenty-five, a cheer
  const was = Math.floor(s.score / 25); s.score += n;
  if (Math.floor(s.score / 25) > was) { cuHint(`${Math.floor(s.score / 25) * 25}!${s.best && s.score > s.best && s.score - n <= s.best ? ' That’s a new best!' : ''}`, 1.8); lfFx('sparkle'); for (const w of s.who) w.joy = s.t + 1.2; }
}
function bnUp(s, b, dx, n) {                                                 // up it goes
  b.vy = -70 - Math.random() * 8; b.vx = clamp(b.vx * .3 + dx * 3.6, -34, 34); b.sq = s.t; b.gold = 0;
  bnScore(s, n); s.step++; lfFx('boing', s.step);
  s.pops.push({x: b.x, y: b.y - 6, t: s.t, n: '+' + n}); bnMeter(s);
}
function bnTap(x, y) {
  const s = BLN.s;
  if (!s || s.over) return;
  const b = s.bl.map(b => [Math.hypot(b.x - x, (b.y - y) * .9), b]).sort((a, c) => a[0] - c[0])[0];
  if (b && b[0] < 12) {
    if (b[1].gold) { bnScore(s, 5); s.pops.push({x: b[1].x, y: b[1].y - 6, t: s.t, n: '+5'}); s.bl.splice(s.bl.indexOf(b[1]), 1); lfFx('sparkle'); lfFx('pop', {k: .5}); bnBurst(s, b[1], ['#ffe88a', '#fff6c0', '#f2c84a']); bnMeter(s); return; }
    bnUp(s, b[1], b[1].x - x, 1); return;
  }
  const w = s.who.map(w => [Math.abs(w.x - x), w]).sort((a, c) => a[0] - c[0])[0];
  if (w[0] < 11 && y > 58 && !w[1].air && w[1].cool <= .1) bnJump(s, w[1]);
}
function bnJump(s, w) { w.vy = 78; w.air = .1; w.cool = 1.5; lfFx('toss', {k: .5}); if (w.id === 'grey' && Math.random() < .3) w.miss = 1; }
const bnBurst = (s, b, cs) => { for (let i = 0; i < 12; i++) s.bits.push({x: b.x, y: b.y, vx: Math.random() * 70 - 35, vy: Math.random() * -50, t: s.t, c: oneOf(cs)}); };
const BLN_BITS = {red: ['#e8505a', '#f79aa0'], yellow: ['#f2c84a', '#ffe792'], blue: ['#5aa6e6', '#9fd0f6'], green: ['#6cc07a', '#a8e0a8'], lilac: ['#a98fdc', '#d5c4f4']};
function bnTick(dt) {
  const s = BLN.s;
  if (!s) return;
  s.t += dt;
  const T = s.t, want = T < 7 ? 1 : T < 20 ? 2 : T < 42 ? 3 : T < 80 ? 4 : 5, fall = Math.min(38, 13 + T * .19), up = s.bl.filter(b => !b.gold);
  if (!s.over) {
    if (up.length < want && T > s.next) { const c = BLN_C.filter(c => !up.some(b => b.c === c)); s.bl.push({x: 10 + Math.random() * 42, y: -14, vx: Math.random() * 10 - 5, vy: 14, c: oneOf(c), ph: Math.random() * 6, t: T}); s.next = T + 2.2; }
    if (T > s.gold) { s.gold = T + 15 + Math.random() * 8; s.bl.push({x: 9 + Math.random() * 44, y: 74, vx: 0, vy: -4, c: 'yellow', gold: 1, ph: Math.random() * 6, t: T}); lfFx('twinkle', {k: .4}); }
    if (!s.taught && T > 7) { s.taught = 1; cuHow('Tap one of them, and they’ll jump for it.'); }
    if (T > s.blow) { s.blow = T + 14 + Math.random() * 9; s.gust = {t: 0, d: Math.random() < .5 ? -1 : 1}; cuHint(oneOf(['Who left the window open?', 'Mind the draught!', 'It’s blowy in here.']), 2); }
  }
  if (s.gust && (s.gust.t += dt) > 2.4) s.gust = null;
  for (const b of s.bl) {
    if (b.gold) { b.vy += (-17 - b.vy) * dt; b.x += Math.sin(T * 2 + b.ph) * dt * 9; b.y += b.vy * dt; continue; }
    b.vy += (fall - b.vy) * Math.min(1, dt * 1.7); b.vx += ((s.gust ? s.gust.d * 24 : 0) - b.vx) * Math.min(1, dt * (s.gust ? 1.2 : .8));
    b.x += (b.vx + Math.sin(T * 1.7 + b.ph) * 2.4) * dt; b.y += b.vy * dt;
    if (b.x < 7) { b.x = 7; b.vx = Math.abs(b.vx) * .8; } if (b.x > 55) { b.x = 55; b.vx = -Math.abs(b.vx) * .8; }
    if (b.y < 2 && b.vy < 0) { b.y = 2; b.vy *= -.25; }
    for (const o of s.bl) { const d = Math.hypot(o.x - b.x, o.y - b.y); if (o !== b && !o.gold && d < 13 && d > .1) { const k = (13 - d) * 2.4 * dt; b.x += (b.x - o.x) / d * k * 2; b.y += (b.y - o.y) / d * k; } }
    if (b.y > BLN_FLOOR - 8 && !s.over) {
      b.gone = 1; s.down++; lfFx('pop', {k: .8}); bnBurst(s, b, BLN_BITS[b.c]); s.next = Math.max(s.next, T + 1.2);
      for (const w of s.who) if (Math.abs(w.x - b.x) < 18) { w.shock = T; }
      cuHint(s.down === 1 ? 'One down. Two more, and that’s it.' : s.down === 2 ? 'Two down! Careful now.' : '', 2);
      if (s.down >= 3) { s.over = T; bnOver(s); }
      bnMeter(s);
    }
  }
  s.bl = s.bl.filter(b => !b.gone && b.y > -32);
  // the three of them
  for (const w of s.who) {
    w.cool = Math.max(0, w.cool - dt);
    if (w.air) {
      w.vy -= 190 * dt; w.air = Math.max(0, w.air + w.vy * dt);
      if (!w.miss) for (const b of s.bl) if (!b.gold && w.vy > -40 && b.vy > -20 && Math.abs(b.x - w.x) < 11 && BLN_FLOOR - w.air - 17 < b.y + 10 && !s.over) { bnUp(s, b, (b.x - w.x) * .5 + Math.random() * 2 - 1, 3); w.vy = Math.min(w.vy, -10); w.joy = T + .9; w.n++; heartsAt(w.x, BLN_FLOOR - w.air - 24, 1); break; }
      if (!w.air) { w.vy = 0; if (w.miss) { w.miss = 0; w.shock = T; cuHint('Yuuki was miles off.', 1.8); } }
      continue;
    }
    // they keep an eye on whichever's lowest on their side, and sometimes go for it by themselves
    const b = s.bl.filter(b => !b.gold && b.vy > 0 && Math.abs(b.x - w.x) < 22).sort((a, c) => c.y - a.y)[0];
    w.to = b && b.y > 24 ? b.x : w.x;
    const others = s.who.filter(o => o !== w && Math.abs(o.x - w.to) < Math.abs(w.x - w.to));
    const nx = clamp(w.x + clamp(w.to - w.x, -9 * dt, 9 * dt), 9, 53);
    if (!others.length && !s.over && !s.who.some(o => o !== w && Math.abs(o.x - nx) < 17 && Math.abs(o.x - nx) < Math.abs(o.x - w.x))) w.x = nx;
    if (b && !s.over && !w.cool && Math.abs(b.x - w.x) < 9 && b.y > 50 && b.y < 66 && Math.random() < dt * .55) { bnJump(s, w); w.cool = 5; }
  }
  for (const b of s.bits) { b.vy += 120 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  s.bits = s.bits.filter(b => T - b.t < .8); s.pops = s.pops.filter(p => T - p.t < .8);
}
function bnOver(s) {
  const p = playS(), was = p.best || 0, paid = p.n < BLN_PAID, pay = paid ? clamp(Math.round(s.score * .6), 5, 60) : 0, top = s.who.slice().sort((a, b) => b.n - a.n)[0], how = Math.round(s.t);
  together(() => { p.n++; p.games++; p.best = Math.max(was, s.score); if (pay) coins(pay); did('balloons'); });
  cuHow(s.score > was && was ? 'That’s your best yet!' : 'That’s all of them.');
  if (sfxOn()) FX.jingle(s.score > was ? 'fish' : 'item');
  for (const w of s.who) w.joy = s.t + 9;
  setTimeoutGame(() => {
    if (!mgOn('balloons') || BLN.s !== s) return;
    mgEnd(); BLN.s = null;
    openSheet('balloons', s.score > was && was ? 'Your best yet!' : 'Three on the floor', 'room_playroom', `<div class="sr-won"><span class="bn-n">${s.score}</span></div><p style="text-align: center">${how > 59 ? `${how > 119 ? `${Math.floor(how / 60)} minutes` : 'A minute'}${how % 60 ? ` and ${how % 60} seconds` : ''}` : `${how} seconds`} in the air. ${s.score > was ? was ? `It was ${was}.` : 'That’s the one to beat.' : `Your best is ${was}.`}${top.n ? `<br>${cap(ringName(top.id))} got ${lc(NUM[top.n] || String(top.n))} of them.` : ''}</p>` +
      (pay ? `<div class="orwho"><span>${img('coin', .5)} ${pay}</span></div>` : '') + `<div class="orrow"><button type="button" class="btn ghost" data-end>That’ll do</button><button type="button" class="btn" data-more>Again</button></div>` + (p.n >= BLN_PAID ? '<p class="uses">The first two goes each day pay. After that it’s for the fun of it.</p>' : ''));
    $('#sheet-body [data-end]').addEventListener('click', () => closeSheet());
    $('#sheet-body [data-more]').addEventListener('click', () => { closeSheet(); startBalloons(); });
  }, 1.9);
}
document.head.insertAdjacentHTML('beforeend', '<style>.bn-n { font: 700 46px/50px Nunito, sans-serif; color: var(--ink); }</style>');

// ------------------------------------------------------------------ drawing it
// a piece of the room itself, up close: (rx, ry) of it is the top left corner of the page
function roomBack(rx, ry) {
  const W = ground.width, H = ground.height;
  ctx.drawImage(ground, 100, 32, 1, 1, -120, -140, 320, 172 + 30 - ry); ctx.drawImage(ground, 100, H - 20, 1, 1, -120, 84 - ry, 320, 260);        // (more of the same, past the edges of it)
  ctx.drawImage(ground, 6, 31, W - 12, H - 41, 6 - rx, 31 - ry, W - 12, H - 41);
  for (const p of props) if (p.sprite && /^rm_/.test(p.sprite) && p.base < 124) sprite(p.night && night() ? p.night : p.sprite, p.x - rx, p.y - ry);
}
function bnUnder() { roomBack(68, 15); }
function bnItems(items) {
  const s = BLN.s;
  if (!s) return;
  for (const w of s.who) items.push([BLN_FLOOR, () => ringBeast(w.id, w.S, w.x, BLN_FLOOR, s.t + w.ph, {still: true, air: w.air, joy: w.joy > s.t && !w.air, daze: Math.max(0, .5 - (s.t - (w.shock || -9)))}), 0]);
}
function bnFx() {
  const s = BLN.s;
  if (!s) return;
  if (s.gust) { ctx.globalAlpha = .7 * Math.sin(clamp(s.gust.t / 2.4, 0, 1) * Math.PI); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { const x = ((s.gust.t * 90 + i * 29) % 100) - 20; ctx.fillRect(q(s.gust.d > 0 ? x : 62 - x), q(4 + i * 10 + Math.sin(s.t * 5 + i) * 2), 9 - i % 3 * 2, 1); } ctx.globalAlpha = 1; }
  for (const b of s.bl) {
    const k = clamp((s.t - (b.sq || -9)) / .22, 0, 1), sq = b.sq && k < 1 ? Math.sin(k * Math.PI) * .2 : 0, y = b.y;
    if (y > 54 && !b.gold && !s.over) { ctx.fillStyle = `rgba(60,34,20,${clamp((y - 54) / 80, 0, .28)})`; ctx.fillRect(q(b.x - 5), BLN_FLOOR + 1, 10, 2); }
    if (b.gold) { const g = Math.sin(s.t * 6) * .12 + .5; cuGlow(b.x, y, 13, g, '255,226,120'); }
    ctx.save(); ctx.translate(q(b.x), q(y)); ctx.scale(1 + sq, 1 - sq); hsArt('bl_' + b.c, -7, -9); ctx.restore();
    if (b.gold) for (let i = 0; i < 3; i++) { const a = s.t * 2 + i * 2.1; ctx.fillStyle = '#fffbe0'; ctx.fillRect(q(b.x + Math.cos(a) * 10), q(y + Math.sin(a) * 10), 1, 1); }
  }
  for (const b of s.bits) { ctx.fillStyle = b.c; ctx.fillRect(q(b.x), q(b.y), 2, 2); }
  for (const p of s.pops) { const k = (s.t - p.t) / .8; ctx.globalAlpha = 1 - k * k; bnNum(p.n, p.x, p.y - k * 12); ctx.globalAlpha = 1; }
}
const BLN_DIG = {'+': '000010111010000', 1: '010110010010111', 3: '111001011001111', 5: '111100111001111'};
function bnNum(n, x, y) {                                                    // little pixel numbers, white with a dark edge
  for (const o of [1, 0]) [...n].forEach((c, i) => { const d = BLN_DIG[c]; for (let j = 0; j < 15; j++) if (d[j] === '1') { const X = q(x) - 4 + i * 4 + j % 3, Y = q(y) + (j / 3 | 0); if (o) { ctx.fillStyle = '#5a2a48'; ctx.fillRect(X - 1, Y - 1, 3, 3); } else { ctx.fillStyle = '#fffdf4'; ctx.fillRect(X, Y, 1, 1); } } });
}

// ------------------------------------------------------------------ the ball pit
HSE.use.pit = () => {
  const p = playS(), kid = roomPals('playroom').find(o => Math.hypot(o.x - 144, o.y - 238) < 20);
  for (let i = 0; i < 18; i++) BLN.balls.push({x: 144 + Math.random() * 40 - 20, y: 238, vx: Math.random() * 60 - 30, vy: -60 - Math.random() * 60, t: G.t, c: oneOf(BLN_C), f: 240 + Math.random() * 8});
  lfFx('rustle', {k: .7}); if (kid) { kid.joy = G.t + kid.ph + 1.6; if (kid.joy) setTimeoutGame(() => lfFx('squeak', {k: .6}), .2); }
  if (p.pit === dayKey()) { bubble(oneOf(['Just balls, this time.', 'Nothing. Some more balls.', 'That’s somebody’s foot.']), 144, 208, 2.4); return; }
  const got = oneOf([['coin', 25, 'A handful of coins'], ['coin', 40, 'Somebody’s savings'], ['daisy', 3, 'Three daisies, a bit squashed'], ['clover', 2, 'Two clovers']].filter(g => g[0] === 'coin' || ITEMS[g[0]]));
  together(() => { p.pit = dayKey(); if (got[0] === 'coin') coins(got[1]); else gain(got[0], got[1]); });
  setTimeoutGame(() => { if (G.zone !== 'playroom') return; lfFx('sparkle'); toast(got[2], 'At the bottom of the ball pit.', got[0]); }, .7);
};
HSE.draw.playroom = (items) => {
  if (!BLN.balls.length) return;
  BLN.balls = BLN.balls.filter(b => G.t - b.t < 1.3);
  items.push([257, () => { for (const b of BLN.balls) { const t = G.t - b.t, y = Math.min(b.f, b.y + b.vy * t + 170 * t * t), x = b.x + b.vx * Math.min(t, .8), C = BLN_BITS[b.c]; ctx.fillStyle = C[0]; ctx.fillRect(q(x) - 1, q(y) - 2, 3, 3); ctx.fillStyle = C[1]; ctx.fillRect(q(x) - 1, q(y) - 2, 1, 1); } }, 0]);
};
