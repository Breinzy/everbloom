'use strict';
// The orchard on the Long Acre: a minute under the boughs. She steers Yuuki, who's got a basket on
// her back, and catches what comes down. A bough shakes before it lets go, so there's always a
// moment to get there.
//
//   Ten in the basket, and it's full: run her past the crate and it tips itself out
//   A golden apple    worth five, and it doesn't hang about
//   A pine cone       on the nose. A bit dizzy, and a couple fall out
//   The wind          twice a round, and everything comes down sideways
//
// She takes home a share of what's caught, the first two rounds of the day; after that it's for fun.
// save.acre.fruit: {best, day, n}
// Loaded after acre.js; shares the page's globals.

const OR_CU = {w: 120, h: 160, bg: 'ac_orchard', place: 'The Orchard', panel: 104, trim: 1};
const OR_Y = 150, OR_TOP = 118, OR_FULL = 10, OR_SECS = 60, OR_KINDS = ['apple', 'pear', 'plum', 'peach'], OR_CRATE = 9;
const OR_STARS = [24, 42, 60];
const OR = {s: null};
const orS = () => { const a = acreS(), f = a.fruit || (a.fruit = {best: 0}); if (f.day !== dayKey()) { f.day = dayKey(); f.n = 0; } return f; };

function openOrchard() {
  if (!AC.j || MG) return;
  OR.s = {t: -1.6, x: 60, to: 60, vx: 0, flip: true, basket: [], home: 0, got: {}, gold: 0, drops: [], shake: [], leaves: [], next: .3, last: 60, golds: [12, 26, 40, 52], gusts: [[20, 1], [43, -1]], wind: 0, dizzy: 0, tip: [], run: 0, streak: 0, pops: [], over: false, sees: 0};
  mgStart({k: 'orchard', cu: OR_CU, how: 'Drag Yuuki about, and catch the fruit.', tap: orTo, drag: orTo, tick: orTick, items: orItems, under: orUnder, fx: orFx});
  orMeter();
}
function orTo(x) { if (OR.s) OR.s.to = clamp(x, 4, 113); }
// how many, and how long's left
function acMeter(icon, n, frac, note) {
  const el = $('#ac-meter');
  if (!el) { ckPanel({tray: `<div id="ac-meter"><span>${fitImg(icon, 26, 26)}</span><b></b><i><u></u></i><em></em></div>`}); $('#cu-card').classList.add('both', 'acp'); return acMeter(icon, n, frac, note); }
  if (el.dataset.n !== String(n)) { el.dataset.n = n; el.querySelector('b').textContent = n; }
  const w = Math.round(frac * 50) * 2 + '%';
  if (el.dataset.w !== w) { el.dataset.w = w; el.querySelector('u').style.width = w; }
  if (el.dataset.e !== note) { el.dataset.e = note; el.querySelector('em').textContent = note; }
}
document.head.insertAdjacentHTML('beforeend', `<style>
#cu-tray:has(#ac-meter) { height: 32px; } #ac-meter { display: flex; align-items: center; gap: 9px; width: 100%; font: 700 19px Nunito, sans-serif; color: var(--ink); }
#ac-meter span { display: flex; } #ac-meter span img { image-rendering: pixelated; } #ac-meter b { min-width: 26px; } #ac-meter i { flex: 1; height: 12px; border: 2px solid var(--line); border-radius: 9px; background: var(--well); overflow: hidden; } #ac-meter u { display: block; height: 100%; background: #8cc768; transition: width .2s linear; }
#ac-meter em { font: 600 14px Nunito, sans-serif; min-width: 46px; text-align: right; }
.orstars { display: flex; justify-content: center; gap: 12px; margin: 4px 0 10px; } .orstars img.off { filter: grayscale(1) opacity(.35); }
.orwho { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin: 8px 0; font: 600 16px Nunito, sans-serif; } .orwho span { display: inline-flex; align-items: center; gap: 5px; }
#sheet-body .orrow { display: flex; gap: 10px; margin-top: 12px; } #sheet-body .orrow .btn { flex: 1; }
</style>`);
const orMeter = () => { const s = OR.s; acMeter('fr_apple', s.home + s.basket.reduce((a, k) => a + (k === 'gold' ? 5 : 1), 0), clamp(1 - s.t / OR_SECS, 0, 1), s.basket.length >= OR_FULL ? 'Full!' : `${s.basket.length} of ${OR_FULL}`); };

// ------------------------------------------------------------------ the minute
function orDrop(kind, x, wait = .55) {
  const s = OR.s, k = clamp(s.t / OR_SECS, 0, 1), y0 = 6 + Math.random() * 12;
  s.shake.push({x, y: y0, kind, at: s.t + wait, t0: s.t});
  s.drops.push({kind, x, y: y0, v: (kind === 'gold' ? 1.22 : 1) * (56 + 46 * k + Math.random() * 10), at: s.t + wait, vx: 0, rot: Math.random() * 6, st: 'hang'});
  for (let i = 0; i < 3; i++) s.leaves.push({x: x + Math.random() * 14 - 7, y: y0 + 4, t: s.t + Math.random() * .4, p: Math.random() * 6, i: Math.random() < .3 ? 1 : 0});
  if (sfxOn()) FX.rustle({k: .35});
}
function orSpawn() {                                                       // what's next: never further off than she can run
  const s = OR.s, k = s.t / OR_SECS, gap = 1.12 - .56 * k + Math.random() * .14, reach = 34 + gap * 62;
  const at = () => { const lo = Math.max(24, s.last - reach), hi = Math.min(112, s.last + reach); return Math.round(lo + Math.random() * (hi - lo)); };
  s.next = s.t + gap;
  if (s.golds.length && s.t > s.golds[0]) { s.golds.shift(); const x = at(); orDrop('gold', x, .75); s.last = x; if (sfxOn()) FX.sparkle({k: .5}); return; }
  const x = at(), cone = s.t > 7 && Math.random() < .1 + .16 * k;
  if (cone) { orDrop('cone', Math.random() < .5 ? clamp(OR.s.x + (Math.random() - .5) * 30, 24, 112) : x); if (Math.random() < .5) return; }
  const kind = oneOf(OR_KINDS), x2 = cone ? clamp(x + (x > 66 ? -34 : 34), 24, 112) : x;
  orDrop(kind, x2); s.last = x2;
  if (!cone && Math.random() < .16 + .3 * k) orDrop(oneOf(OR_KINDS), clamp(x2 + (Math.random() < .5 ? -13 : 13), 24, 113), .8);     // two together
}
function orTick(dt) {
  const s = OR.s;
  if (!s) return;
  s.t += dt;
  // Yuuki: she goes where she's told, a bit late
  if (s.dizzy > 0) { s.dizzy -= dt; s.vx *= Math.exp(-dt * 9); }
  else { const d = s.to - s.x, want = clamp(d * 9, -168, 168); s.vx += (want - s.vx) * (1 - Math.exp(-dt * 14)); }
  s.x = clamp(s.x + s.vx * dt, 4, 113);
  if (Math.abs(s.vx) > 6) { s.run += Math.abs(s.vx) * dt; s.flip = s.vx > 0; }
  const g = s.gusts[0];
  if (g && s.t > g[0]) { if (!g[2]) { g[2] = 1; cuHint('Hold on, here’s the wind!', 2.4); if (sfxOn()) FX.rustle({k: .9}); } s.wind = g[1] * Math.sin(clamp((s.t - g[0]) / 4, 0, 1) * Math.PI) * 30; if (s.t > g[0] + 4) { s.gusts.shift(); s.wind = 0; } }
  if (s.wind && Math.random() < dt * 14) s.leaves.push({x: s.wind > 0 ? -12 : 132, y: 10 + Math.random() * 110, t: s.t, p: Math.random() * 6, i: Math.random() < .5 ? 1 : 0, w: 1});
  if (!s.over && s.t > s.next && s.t < OR_SECS - 1.4) orSpawn();
  s.shake = s.shake.filter(e => s.t < e.at);
  for (const d of s.drops) {
    if (d.st === 'hang') { if (s.t >= d.at) d.st = 'fall'; else continue; }
    if (d.st === 'fall') {
      const y0 = d.y; d.v += 26 * dt; d.y += d.v * dt; d.x += s.wind * dt; d.rot += dt * 3;
      if (y0 < OR_TOP && d.y >= OR_TOP - 1 && Math.abs(d.x - s.x) < (d.kind === 'cone' ? 11 : 15)) { orLand(d); continue; }
      if (d.y >= OR_Y) { d.st = 'down'; d.t = s.t; d.y = OR_Y + Math.random() * 5; d.vx = (Math.random() - .5) * 22; if (d.kind !== 'cone') s.streak = 0; if (sfxOn()) FX.bounce({k: .2}); }
    } else if (d.st === 'down' || d.st === 'off') { d.x += d.vx * dt; if (d.st === 'off') { d.vy += 260 * dt; d.y += d.vy * dt; if (d.y > OR_Y + 3) { d.y = OR_Y + 3; d.st = 'down'; d.t = s.t; d.vx *= .4; } } }
  }
  s.drops = s.drops.filter(d => !d.gone && !(d.st === 'down' && s.t - d.t > 1.7));
  s.leaves = s.leaves.filter(l => s.t - l.t < (l.w ? 5 : 3.4));
  if (s.basket.length && s.x < OR_CRATE + 15 && !s.dizzy) orTip();
  if (!s.over) orMeter();
  if (!s.over && s.t > OR_SECS) { s.over = true; if (s.basket.length) orTip(); s.to = 34; cuHow('That’s the lot!'); setTimeoutGame(orDone, 1.5); }
}
function orLand(d) {
  const s = OR.s;
  if (d.kind === 'cone') {
    d.st = 'off'; d.vy = -70; d.vx = (d.x < s.x ? -1 : 1) * 34; s.dizzy = .95; s.streak = 0;
    if (sfxOn()) { FX.knock({k: .6}); setTimeoutGame(() => FX.yip({k: .5}), .1); }
    for (let i = 0; i < 2 && s.basket.length; i++) { const k = s.basket.pop(); s.drops.push({kind: k, x: s.x + (i ? 6 : -6), y: OR_TOP - 4, vy: -80 - i * 20, vx: i ? 40 : -40, st: 'off', rot: 0}); }
    if (!s.said) { s.said = 1; cuHint('Ow. Mind the pine cones.', 2); }
    return;
  }
  if (s.basket.length >= OR_FULL) { d.st = 'off'; d.vy = -60; d.vx = (d.x < s.x ? -1 : 1) * 40 || 40; if (s.t - (s.sees || -9) > 3) { s.sees = s.t; cuHint('Full up! Tip it in the crate, on the left.', 2.2); } if (sfxOn()) FX.boop(); return; }
  d.gone = true; s.basket.push(d.kind); s.streak++; s.got[d.kind] = (s.got[d.kind] || 0) + 1;
  s.pops.push({x: d.x, y: OR_TOP - 6, t: s.t, n: d.kind === 'gold' ? 5 : 1});
  if (sfxOn()) { FX.pop({k: .4}); FX.chime({note: 72 + Math.min(14, s.streak) + (d.kind === 'gold' ? 5 : 0), k: .45}); if (d.kind === 'gold') FX.sparkle({}); }
  if (s.basket.length === OR_FULL && !s.told) { s.told = 1; cuHint('That’s full. The crate’s on the left.', 2.4); }
  if (s.streak === 12) cuHint(oneOf(['She’s not missed one!', 'Look at her go.']), 1.8);
}
function orTip() {                                                         // into the crate it goes
  const s = OR.s;
  s.basket.forEach((k, i) => s.tip.push({k, t: s.t + i * .045, x: s.x, y: OR_TOP}));
  const v = s.basket.reduce((a, k) => a + (k === 'gold' ? 5 : 1), 0);
  s.home += v; s.basket = [];
  s.pops.push({x: OR_CRATE + 8, y: 118, t: s.t + .2, n: v, big: 1});
  if (sfxOn()) { FX.bounce({k: .4}); FX.chime({note: 79, k: .5}); }
}

// ------------------------------------------------------------------ drawing it
function orUnder(t) {
  const s = OR.s;
  for (const e of s.shake) {                                               // up in the leaves, whatever's about to let go
    const k = (s.t - e.t0) / (e.at - e.t0), w = Math.sin(s.t * 46) * 1.4 * k;
    if (e.kind !== 'gold') continue;
    cuGlow(e.x, e.y + 6, 13, .5 * k, '255,226,120');
  }
}
function orItems(items, t) {
  const s = OR.s, by = OR_Y;
  // the crate, and Pika, who isn't helping
  const cr = zones.longacre.Z.sprites.la_crates;
  items.push([by - 6, () => { footShadow(OR_CRATE - 4, by - 1, 17, 3); if (cr) ctx.drawImage(zones.longacre.atlas, cr[0], cr[1], cr[2], cr[3], q(OR_CRATE - 24), q(by - cr[3] + 1), cr[2], cr[3]); }]);
  items.push([by - 14, () => { const an = Math.sin(t * .7) > .9 ? 'down_blep' : 'down_idle', f = Math.floor(t * 2.4) % P.pets.blonde.anims[an].frames.length, x = 108 - P.feet[0], y = by - 13 - P.feet[1]; footShadow(108, by - 13, 9, 2); ctx.drawImage(petFrame('blonde', an, f), q(x), q(y)); if (typeof petWear === 'function') petWear(ctx, 'blonde', an, f, q(x), q(y)); }]);
  items.push([by, () => {
    const an = s.dizzy > 0 ? 'down_dizzy' : Math.abs(s.vx) > 12 ? 'side_walk' : 'down_idle', n = P.pets.grey.anims[an].frames.length, f = an === 'side_walk' ? Math.floor(s.run / 9) % n : Math.floor(t * (s.dizzy > 0 ? 6 : 2)) % n;
    const c = petFrame('grey', an, f), x = q(s.x), flip = an === 'side_walk' && s.flip, bob = an === 'side_walk' ? [0, -1, 0, -1][f] : 0;
    footShadow(x, by, 11, 2.4);
    ctx.save(); ctx.translate(x, by); if (flip) ctx.scale(-1, 1); ctx.drawImage(c, -P.feet[0], -P.feet[1]); if (typeof petWear === 'function') petWear(ctx, 'grey', an, f, -P.feet[0], -P.feet[1]); ctx.restore();
    const ty = by - 15 + bob, lean = clamp(s.vx / 168, -1, 1) * -1.4;
    acSprite('ac_basket0', x, ty);
    s.basket.forEach((k, i) => { const r = i < 5 ? 0 : 1, col = i % 5; acSprite('fr_' + k, x - 10 + col * 5 + r * 2 + lean, ty - 3 - r * 5); });
    acSprite('ac_basket1', x, ty);
  }]);
  for (const d of s.drops) {
    if (d.st === 'hang') { const e = (s.t - d.at + .55) / .55, w = Math.sin(s.t * 40) * 1.5 * e; items.push([-5, () => acSprite('fr_' + d.kind, d.x + w, d.y + 11, {k: d.kind === 'gold' ? 1 : clamp(.6 + e * .5, .6, 1)})]); continue; }
    const a = d.st === 'down' ? clamp((1.7 - (s.t - d.t)) * 2, 0, 1) : 1;
    items.push([d.st === 'down' ? d.y : 500, () => { if (d.st === 'fall') footShadow(d.x, by + 1, 5 * clamp(d.y / by, .2, 1), 1.4, 0, .22); acSprite('fr_' + d.kind, d.x, d.y + (d.st === 'fall' ? 5 : 1), {a}); }]);
  }
  for (const f of s.tip) { const k = (s.t - f.t) / .3; if (k > 0 && k < 1) items.push([600, () => { const [x, y] = arc([f.x, f.y], [OR_CRATE - 4, 134], k, 26); acSprite('fr_' + f.k, x, y); }]); }
}
function orFx(t) {
  const s = OR.s;
  for (const l of s.leaves) { const k = s.t - l.t; if (k < 0) continue; acSprite('fr_leaf' + l.i, l.x + (l.w ? Math.sign(s.wind || 1) * k * 44 : 0) + Math.sin(k * 3 + l.p) * 5, l.y + k * (l.w ? 8 : 24), {a: clamp((l.w ? 5 : 3.4) - k, 0, 1), flip: Math.sin(k * 3 + l.p) > 0}); }
  s.pops = s.pops.filter(p => s.t - p.t < .8);
  ctx.textAlign = 'center';
  for (const p of s.pops) {
    const k = (s.t - p.t) / .8;
    if (k < 0) continue;
    ctx.globalAlpha = clamp((1 - k) * 2, 0, 1); ctx.font = `${p.big ? 13 : p.n > 1 ? 12 : 9}px 'Pixelify Sans'`;
    ctx.fillStyle = '#4a2c40'; ctx.fillText('+' + p.n, q(p.x) + 1, q(p.y - k * 13) + 1); ctx.fillStyle = p.n > 4 ? '#ffe27a' : '#fff8ea'; ctx.fillText('+' + p.n, q(p.x), q(p.y - k * 13));
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}

// ------------------------------------------------------------------ what she caught
function orDone() {
  const s = OR.s;
  if (!mgOn('orchard') || !s) return;
  const f = orS(), n = s.home, best = f.best || 0, paid = f.n < 2, bag = {}, gold = s.got.gold || 0;
  if (paid) for (const k of OR_KINDS) if (s.got[k]) bag[k] = Math.max(1, Math.round(s.got[k] / 4));
  together(() => { f.n++; f.best = Math.max(best, n); for (const k in bag) gain(k, bag[k]); if (paid && gold) coins(gold * 15); });
  mgEnd(); OR.s = null; did('orchard');
  const st = OR_STARS.filter(v => n >= v).length;
  if (sfxOn()) FX.jingle(st > 1 ? 'home' : 'found');
  openSheet('orchard', n > best && best ? 'A new best!' : 'What a haul', 'fr_apple', `<div class="orstars">${OR_STARS.map((v, i) => fitImg('fr_gold', 40, 44).replace('class="', `class="${i < st ? '' : 'off '}`)).join('')}</div>` +
    `<p style="text-align: center"><b>${n}</b> caught.${best && n <= best ? ` Your best is ${best}.` : ''}${st < 3 ? ` ${OR_STARS[st]} for ${st ? 'another' : 'the first'} golden apple.` : ' That’s about as good as it gets.'}</p>` +
    (paid ? `<div class="orwho">${Object.entries(bag).map(([k, v]) => `<span>${img(k, .5)} ${v}</span>`).join('')}${gold ? `<span>${img('coin', .5)} ${gold * 15}</span>` : ''}</div><p class="uses" style="text-align: center">Yuuki’s kept the rest. She’s got a system.</p>` : '<p class="uses" style="text-align: center">Your bag’s had its share for today. That one was for fun.</p>') +
    '<div class="orrow"><button type="button" class="btn ghost" data-no>That’ll do</button><button type="button" class="btn" data-again>Again!</button></div>');
  $('#sheet-body [data-no]').addEventListener('click', () => closeSheet());
  $('#sheet-body [data-again]').addEventListener('click', () => { closeSheet(); openOrchard(); });
}

// ------------------------------------------------------------------ on the acre: any tree, or the ladder, or the crates
AC.taps.orchard = (x, y) => {
  const T = zones.longacre.Z.trees.find(([tx, ty]) => Math.abs(x - tx) < 22 && y > ty - 56 && y < ty + 5), L = Math.hypot(x - 98, y - 138) < 20 || Math.hypot(x - 170, y - 218) < 18;
  if (!T && !L) return false;
  const [tx, ty] = T || [x < 130 ? 98 : 170, x < 130 ? 156 : 226];
  return acreGo([[tx, ty + 8], [tx + 15, ty + 5], [tx - 15, ty + 5]], [tx, ty - 20], openOrchard);
};
