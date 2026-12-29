'use strict';
// The Barn Door: the piglet's game on Coconut Island. It's been going round and round on
// somebody's barn door, and the sea's not going to stop, so somebody'll have to steer.
//
//   A finger     slide it, and the door comes along. Or hold a side of the screen
//   In the way   rocks and logs (it goes round and round, and drops some of its fruit), and
//                whirlpools, which only want to have a look at it
//   In between   crates of fruit gone overboard; big waves, for a jump; dolphins, for company
//   The end      a beach. The piglet's never been so pleased to be sat on sand
//
// Three trips; the shells are for the fruit it's still got at the end of it. Registered in ISLE_G
// (islanders.js). Pictures: tools/art/world/islegames.py (ir_…).

const IR_CU = {w: 132, h: 150, place: 'Off the Island', panel: 100, trim: 1};
const IR_Y = 122, IR_L = 12, IR_R = 120;                                      // where the door sits, and how far over it can go
const IR_C = [
  {len: 2900, v: [46, 62], row: [92, 82], keep: 34, pools: 0, waves: .3, logs: .1, need: [.55, .8]},
  {len: 4100, v: [56, 78], row: [96, 88], keep: 30, pools: .14, waves: .34, logs: .3, need: [.5, .76]},
  {len: 5300, v: [66, 94], row: [104, 96], keep: 27, pools: .2, waves: .34, logs: .42, need: [.45, .72]},
];
const IR = {s: null};

// The way through is worked out first, a line that wanders from side to side, never faster than she
// could follow; the rocks go anywhere that isn't on it, and most of the fruit goes on it.
function irCourse(C) {
  const at = [], rocks = [], fruit = [], pools = [], waves = [];
  let x = 66, want = 66, y = 190, run = 0;
  for (let i = 0; y < C.len - 120; i++) {
    const k = y / C.len, gap = C.row[0] + (C.row[1] - C.row[0]) * k, v = C.v[0] + (C.v[1] - C.v[0]) * k, reach = Math.min(72, (gap - 34) / v * 74);
    want = clamp(x + (Math.random() < .5 ? -1 : 1) * rr(.3, 1) * reach, 26, 106);
    if (Math.abs(want - x) < 12) want = clamp(x + (x < 66 ? 1 : -1) * rr(.5, 1) * reach, 26, 106);
    const wave = i > 3 && i % 5 === 4 && Math.random() < C.waves * 2;
    if (wave) { waves.push({y, x: want, w: 30}); for (let n = 1; n < 4; n++) fruit.push({x: want, y: y + 12 + n * 13, air: true, k: n === 2 ? 'crate' : irKind()}); }
    else {
      const pool = !run && Math.random() < C.pools, sides = [];
      for (const sd of [-1, 1]) {                                             // as much of either side as there's room for
        const edge = want + sd * (C.keep / 2 + 6), room = sd < 0 ? edge - 2 : 130 - edge;
        if (room > 14) sides.push([sd, edge, room]);
      }
      sides.sort((a, b) => b[2] - a[2]);
      if (pool && sides[0] && sides[0][2] > 34) pools.push({x: sides[0][1] + sides[0][0] * 20, y, r: 17});
      else for (const [sd, edge, room] of sides) {
        if (Math.random() < (room > 40 ? .04 : .3)) continue;
        const kind = room > 44 && Math.random() < C.logs ? 'log' : room > 42 ? 'rock2' : room > 30 ? 'rock1' : 'rock0', w = IR_W[kind];
        rocks.push({k: kind, x: clamp(edge + sd * (w / 2 + Math.random() * Math.max(0, room - w) * .5), w / 2 - 10, 142 - w / 2), y: y + rr(-7, 7), ph: Math.random() * 6});
        if (room - w > 26 && Math.random() < .6) rocks.push({k: 'rock0', x: edge + sd * (w + 16), y: y + rr(-14, 14), ph: Math.random() * 6});
      }
      run = pool ? 2 : Math.max(0, run - 1);
    }
    for (let n = 1; n < 4; n++) { const f = n / 4, fx = x + (want - x) * f; if (!wave || n < 3) if (Math.random() < .62) fruit.push({x: fx, y: y - 17 - (gap - 34) * (1 - f), k: n === 2 && Math.random() < .2 ? 'crate' : irKind()}); }
    at.push([y - 17, want], [y + 17, want]);
    x = want; y += gap * (wave ? 1.35 : 1);
  }
  return {at, rocks, fruit, pools, waves};
}
const IR_W = {rock0: 22, rock1: 32, rock2: 44, log: 46}, irKind = () => oneOf(['banana', 'mango', 'coconut', 'banana', 'mango']), irIs = f => f.k === 'crate' ? 3 : 1;
function irStart(tier) {
  const C = IR_C[tier];
  const s = IR.s = {tier, C, ...irCourse(C), t: 0, d: 0, v: 0, x: 66, vx: 0, to: null, n: 0, bumps: 0, lost: 0, spin: 0, up: 0, safe: 0, bits: [], pops: [], dolphins: [], dol: 12, over: 0, wake: []};
  s.max = s.fruit.reduce((a, f) => a + irIs(f), 0);
  mgStart({k: 'raft', cu: IR_CU, how: 'Slide your finger, and the door comes along.', tap: irTap, drag: x => { if (IR.s) IR.s.to = clamp(x, IR_L, IR_R); }, drop: () => { if (IR.s) IR.s.to = null; }, tick: irTick, under: irUnder, items: irItems, fx: irFx, abort: () => { IR.s = null; }});
  if (sfxOn()) FX.oink();
  irMeter();
}
const irTap = x => { const s = IR.s; if (s && !s.over) { s.to = clamp(x, IR_L, IR_R); s.nudge = s.t; } };
const irShells = s => s.n >= s.max * s.C.need[1] ? 3 : s.n >= s.max * s.C.need[0] ? 2 : 1;
const irMeter = () => { const s = IR.s; acMeter('mango', s.n, clamp(s.d / s.C.len, 0, 1), s.bumps ? `${s.bumps} bump${s.bumps > 1 ? 's' : ''}` : 'Smooth!'); };

function irTick(dt) {
  for (let left = Math.min(dt, .1); left > 1e-6; left -= 1 / 60) irStep(Math.min(left, 1 / 60));
}
function irStep(dt) {
  const s = IR.s;
  if (!s) return;
  s.t += dt;
  igTick(s, dt);
  const k = clamp(s.d / s.C.len, 0, 1);
  let want = s.t < .7 ? 0 : s.C.v[0] + (s.C.v[1] - s.C.v[0]) * k;
  if (s.spin > 0) { s.spin -= dt; want *= .35; }
  if (s.up) want *= 1.12;
  if (s.over) want = Math.max(0, (s.C.len + 18 - s.d) * 2.2);
  s.v += (want - s.v) * Math.min(1, dt * 4);
  s.d += s.v * dt;
  if (s.up) { s.up += dt / .85; if (s.up >= 1) { s.up = 0; igSplash(s, s.x, IR_Y - 2, 16); if (sfxOn()) FX.splash({k: .5}); } }
  // over she comes: the door's heavy, but it's willing
  let ax = 0;
  if (s.over) ax = (66 - s.x) * 8 - s.vx * 5;
  else if (s.to !== null) ax = clamp((s.to - s.x) * 62, -1300, 1300) - s.vx * 12;
  else ax = -s.vx * 5;
  if (s.spin > .3) ax *= .3;
  for (const p of s.pools) { const dx = p.x - s.x, dy = irAt(p.y) - (IR_Y - 8), r = Math.hypot(dx, dy); if (r < 44 && !s.up) { ax += dx / Math.max(8, r) * (44 - r) * 6; if (r < 15 && !p.hit) { p.hit = 1; irBump(p, true); } } }
  s.vx += ax * dt; s.x += s.vx * dt;
  if (s.x < IR_L || s.x > IR_R) { s.x = clamp(s.x, IR_L, IR_R); s.vx = 0; }
  if (s.nudge && s.t - s.nudge > .5 && s.to !== null && !MGP) { s.to = null; s.nudge = 0; }
  s.safe = Math.max(0, s.safe - dt);
  const y0 = s.d;                                                            // the sea under the door
  for (const f of s.fruit) if (!f.got && Math.abs(f.y - y0) < 13 && Math.abs(f.x - s.x) < 24 && !!f.air === !!s.up) {
    f.got = s.t; const v = irIs(f); s.n += v; s.glad = s.t + .7;
    if (v > 1) igPop(s, `+${v}!`, f.x, IR_Y - 26, '#ffe27a');
    if (sfxOn()) { FX.pop({k: v > 1 ? 1 : .6}); if (v > 1) FX.chime({note: 84, k: .4}); }
    irMeter();
  }
  for (const w of s.waves) if (!w.hit && !s.up && Math.abs(w.y - y0) < 6 && Math.abs(w.x - s.x) < w.w) { w.hit = 1; s.up = .001; igPop(s, oneOf(['Whee!', 'Up it goes!', 'Oink!']), s.x, IR_Y - 34); if (sfxOn()) { FX.swish({k: .6}); FX.oink({k: .6}); } }
  if (!s.up && !s.safe && !s.over) for (const o of s.rocks) if (!o.hit && Math.abs(o.y - y0) < 11 && Math.abs(o.x - s.x) < IR_W[o.k] / 2 + 16) { o.hit = s.t; irBump(o); break; }
  // company
  if (!s.over && s.t > s.dol && s.d < s.C.len - 240) { s.dol = s.t + rr(9, 15); const sd = Math.random() < .5 ? -1 : 1; s.dolphins.push({t: s.t, sd, y: IR_Y - rr(26, 62)}, {t: s.t + .35, sd, y: IR_Y - rr(-14, 16)}); }
  s.dolphins = s.dolphins.filter(d => s.t - d.t < 5);
  if (Math.random() < dt * 22 && !s.up) s.wake.push({x: s.x + rr(-20, 20), y: s.d - 6, t: s.t});
  s.wake = s.wake.filter(w => s.t - w.t < 1.6);
  if (!s.over && s.d >= s.C.len) irHome();
  else if (!s.over && Math.random() < dt * 6) irMeter();
}
const irAt = y => IR_Y - (y - IR.s.d);                                        // how far up the screen: what's ahead comes down it
function irBump(o, pool) {
  const s = IR.s, drop = Math.min(s.n, pool ? 2 : 3);
  s.bumps++; s.n -= drop; s.lost += drop; s.spin = .9; s.safe = 1.6; s.v *= .2;
  if (!pool) s.vx = (s.x < o.x ? -1 : 1) * 90;
  igPop(s, oneOf(pool ? ['Round we go!', 'Whoooa!'] : ['Bonk!', 'Clonk!', 'Oof!']), s.x, IR_Y - 32);
  for (let i = 0; i < drop; i++) igBit(s, {x: s.x, y: IR_Y - 12, vx: rr(-60, 60), vy: rr(-90, -50), g: 190, life: 1, w: 3, h: 3, c: ['#ffd84a', '#ff9f5a', '#9c6a48'][i]});
  igSplash(s, s.x, IR_Y - 2, 10);
  if (sfxOn()) { FX.knock({k: .8}); setTimeoutGame(() => FX.oink({k: .7}), .15); }
  mgMiss(); irMeter();
}
function irHome() {
  const s = IR.s;
  s.over = s.t; s.up = 0; s.spin = 0;
  const sh = irShells(s);
  s.out = isleKeep('piglet', s.tier, {n: s.n, sh, bag: {coconut: 1, mango: 2}, line: s.bumps ? `${cap(NUM[s.bumps] || String(s.bumps))} bump${s.bumps > 1 ? 's' : ''}, and ${s.lost ? `${s.lost} over the side` : 'not a thing over the side'}.` : 'And never so much as a bump.'});
  cuHow(s.out.fresh ? 'Sand! Real sand! It’s not getting back on that door.' : s.bumps ? 'And in it comes!' : 'In it comes, and not a scratch on the door!');
  setTimeoutGame(() => { if (IR.s === s) { if (sfxOn()) { FX.oink(); FX.jingle('home'); } igConfetti(s, 0, -20); } }, 1);
  setTimeoutGame(() => { if (IR.s !== s) return; IR.s = null; isleShow(s.out); }, 3.6);
}

// ------------------------------------------------------------------ drawing it
function irUnder() {
  const s = IR.s;
  if (!s) return;
  ctx.fillStyle = '#2f93b8'; ctx.fillRect(-60, -160, 260, 480);
  // the sea coming down past her: long soft bands of it, and the light on the top
  for (let i = Math.floor((s.d - 160) / 21); i * 21 < s.d + 300; i++) {
    const y = irAt(i * 21), h = (i * 7919 % 97 + 97) % 97;
    ctx.fillStyle = i % 2 ? '#359ec1' : '#3aa7c8';
    for (let n = 0; n < 4; n++) { const x = (h * (n + 2) * 7 + n * 61) % 190 - 40 + Math.sin(s.t * .8 + i + n) * 4, w = 24 + h * (n + 1) % 30; ctx.fillRect(q(x), q(y), w, 4); ctx.fillRect(q(x) + 5, q(y) - 2, w - 9, 8); }
    ctx.fillStyle = '#8fe0ec'; for (let n = 0; n < 3; n++) { const x = (h * (n + 3) * 5 + n * 47) % 170 - 24, on = Math.sin(s.t * 2 + i * 1.7 + n * 2.1); if (on > -.3) ctx.fillRect(q(x), q(y + 9 + n * 3), on > .5 ? 7 : 4, 1); }
  }
  for (const p of s.pools) {                                                  // round, and round, and round
    const y = irAt(p.y); if (y < -90 || y > 220) continue;
    ctx.fillStyle = '#237da4'; dkEllipse(p.x, y, 20, 12); ctx.fillStyle = '#1b678f'; dkEllipse(p.x, y, 12, 7); ctx.fillStyle = '#124c72'; dkEllipse(p.x, y, 5, 3);
    ctx.fillStyle = '#c8f3f6'; for (let a = 0; a < 26; a++) { const u = a / 26, r = 20 * (1 - u * .8), th = a * .5 + s.t * 5; ctx.fillRect(q(p.x + Math.cos(th) * r), q(y + Math.sin(th) * r * .6), 2, 1); }
  }
  for (const w of s.wake) { const k = (s.t - w.t) / 1.6; ctx.globalAlpha = (1 - k) * .8; ctx.fillStyle = '#d8f8fa'; ctx.fillRect(q(w.x + (w.x - s.x) * k * .5), q(irAt(w.y)), 5, 1); } ctx.globalAlpha = 1;
  const b = irAt(s.C.len + 34);                                               // the beach, when it comes
  if (b > -120) {
    for (const [dy, c, sq] of [[14, '#5cc4d6', 1.4], [7, '#8fe0e4', 2], [2, '#eefcfa', 2.6], [0, '#dcc08e', 2.4], [-7, '#f2deb0', 1.8]]) { ctx.fillStyle = c; for (let x = -60; x < 200; x += 4) { const e = Math.sin(x * .05 + 1) * 5 + Math.sin(x * .021) * 7 + (dy > 0 ? Math.sin(s.t * sq + x * .06) * 1.6 : 0); ctx.fillRect(x, -170, 4, q(b + dy + e) + 170); } }
    ctx.fillStyle = '#fbeecb'; for (let i = 0; i < 40; i++) { const h = i * 7919 % 997; ctx.fillRect(h % 220 - 50, q(b - 16 - h * 3 % 110), 2, 1); }
  }
}
function dkEllipse(x, y, rx, ry) { for (let r = -Math.floor(ry); r <= ry; r++) { const w = rx * Math.sqrt(Math.max(0, 1 - r * r / ry / ry)); ctx.fillRect(q(x - w), q(y + r), q(w * 2), 1); } }
function irItems(items, t) {
  const s = IR.s;
  if (!s) return;
  const foam = (x, y, w) => { ctx.fillStyle = '#e2fbfb'; for (let i = -w; i < w; i += 5) ctx.fillRect(q(x + i + Math.sin(s.t * 2.4 + i) * 1.5), q(y + (Math.abs(i) > w - 6 ? -2 : 0)), 5, 1); };
  for (const o of s.rocks) {
    const y = irAt(o.y); if (y < -110 || y > 250) continue;
    const bob = o.k === 'log' ? Math.sin(s.t * 1.8 + o.ph) * 1.4 : 0, shove = o.hit ? Math.sin(Math.min(1, (s.t - o.hit) * 3) * Math.PI) * 2 : 0;
    items.push([y + 5, () => { igSprite('ir_' + o.k, o.x + shove, y + 7 + bob); foam(o.x, y + 7, IR_W[o.k] / 2 + 2); }]);
  }
  for (const w of s.waves) {
    const y = irAt(w.y); if (y < -90 || y > 220) continue;
    items.push([y - 2, () => { for (let i = -w.w; i <= w.w; i += 2) { const u = i / w.w, h = 9 * Math.sqrt(Math.max(0, 1 - u * u)) + Math.sin(s.t * 4 + i * .2); ctx.fillStyle = '#58c2d8'; ctx.fillRect(q(w.x + i), q(y - h), 2, q(h) + 3); ctx.fillStyle = '#a8e8ee'; ctx.fillRect(q(w.x + i), q(y - h), 2, 3); ctx.fillStyle = '#fbffff'; ctx.fillRect(q(w.x + i), q(y - h) - 1, 2, 2); } }]);
  }
  for (const f of s.fruit) {
    if (f.got) continue;
    const y = irAt(f.y); if (y < -90 || y > 200) continue;
    const bob = Math.sin(s.t * 2.6 + f.x) * 1.4;
    if (f.air) items.push([y + 24, () => { ctx.globalAlpha = .28; ctx.fillStyle = '#0d3d62'; dkEllipse(f.x, y, 7, 2.4); ctx.globalAlpha = 1; irFruit(f, f.x, y - 27 + bob); }]);
    else items.push([y, () => { irFruit(f, f.x, y + bob); ctx.fillStyle = '#d8f8fa'; ctx.fillRect(q(f.x) - 7, q(y + 1), 4, 1); ctx.fillRect(q(f.x) + 4, q(y + 1), 4, 1); }]);
  }
  for (const d of s.dolphins) {
    const k = s.t - d.t; if (k < 0) continue;
    const u = k / 1.05 % 1, x = d.sd > 0 ? -34 + k * 46 : 166 - k * 46, up = Math.sin(u * Math.PI) * 22, th = (u - .5) * 1.5 * d.sd;
    if (x < -50 || x > 184) continue;
    items.push([d.y + 6, () => { if (u < .06 || u > .94) foam(x, d.y, 9); igSprite('ir_dolphin', x, d.y - up + 8, {flip: d.sd < 0, rot: th}); }]);
  }
  items.push([IR_Y + 3, () => {
    const air = s.up ? Math.sin(s.up * Math.PI) * 27 : 0, bob = s.over && s.v < 8 ? 0 : Math.sin(s.t * 3.1) * 1, sp = s.spin > 0 ? (.9 - s.spin) / .9 : 0, sq = sp ? Math.cos(sp * Math.PI * 4) : 1, y = IR_Y + bob - air, ashore = s.over && s.v < 8;
    if (air) { ctx.globalAlpha = .3; ctx.fillStyle = '#0d3d62'; dkEllipse(s.x, IR_Y - 3, 20 - air * .2, 6); ctx.globalAlpha = 1; } else if (!ashore) foam(s.x, IR_Y + 2, 25);
    ctx.save(); ctx.translate(q(s.x), q(y)); ctx.rotate(clamp(s.vx / 900, -.1, .1)); ctx.scale(Math.abs(sq) < .15 ? .15 : sq, 1);
    igSprite('ig_door', 0, 3); ctx.restore();
    const pile = Math.min(8, Math.ceil(s.n / 6)); for (let i = 0; i < pile && !sp; i++) irFruit({k: ['mango', 'banana', 'coconut'][i % 3]}, s.x - 15 + (i % 4) * 4, y - 5 - (i >> 2) * 5, .62);        // what it's got so far
    if (ashore) { const hop = Math.abs(Math.sin(s.t * 7)) * 5, X = s.x + 6 + Math.min(1, (s.t - s.over - .8) * 1.6) * 26; footShadow(X, y - 4, 9, 1.8, 0, .24); wearer('piglet', () => feetFlip('il_piglet_joy', X, y - 4 - hop, false)); return; }
    wearer('piglet', () => feetFlip(sp ? 'il_piglet_teary' : s.up || s.t < (s.glad || 0) ? 'il_piglet_joy' : s.t % 3.1 < .14 ? 'il_piglet_closed' : 'il_piglet_open', s.x + 7, y - 5, s.vx > 14));
  }]);
}
function irFruit(f, x, y, k = 1) {
  if (f.k === 'crate') { igSprite('ir_crate', x, y); return; }
  const c = giftImg(ITEMS[f.k].icon); if (!c) return;
  const w = Math.round(c.width * k), h = Math.round(c.height * k); ctx.drawImage(c, q(x - w / 2), q(y - h + 1), w, h);
}
function irFx() {
  const s = IR.s;
  if (!s) return;
  if (s.t < 3.4 && !s.moved && s.tier === 0) {                                // a finger, showing how
    if (Math.abs(s.vx) > 30) s.moved = 1;
    const x = 66 + Math.sin(s.t * 2.4) * 30, y = IR_Y + 24; igHand(x, y); ctx.fillStyle = '#fff8ea'; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) ctx.fillRect(q(x + 1 + d * (11 + i)), q(y + 3 + i), 1, 5 - i * 2);
  }
  igFx(s);
}
ISLE_G.piglet = {id: 'raft', t: 'The Barn Door', unit: 'fruit', go: irStart,
  tiers: ['Round the Bay', 'Past the Rocks', 'The Whole Way Round'],
  how: ['Slide your finger, and the door comes along. Mind the rocks.', 'Further and faster, with whirlpools. Go round the edge of those.', 'All the way round the island, and the tide’s with you. Hold on to your fruit.']};
