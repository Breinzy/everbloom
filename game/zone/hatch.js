'use strict';
// Down to the Sea: the little turtle's game on Coconut Island. They've all hatched at once, and
// not one of them knows the way. She draws it for them, with a finger in the sand.
//
//   A finger     from a little one, any way she likes, down to the water. It follows the line
//   Shells       three each: it's all they can carry. Three of a colour counts for five
//   Crabs        mean well. They pick up any little one they bump into and take it home to the nest.
//                Tap a crab, and it stops for a dance
//   Left alone   a little one sets off by itself, and it's never the right way
//
// Three beaches; the shells are for what they've got with them when they go in. The last one out is
// ours: it goes in with the rest of them, and then it comes back. Registered in ISLE_G
// (islanders.js). Pictures: tools/art/world/islegames.py (ih_…).

const IH_CU = {w: 132, h: 150, place: 'The Beach', panel: 100, trim: 1};
const IH_NEST = [66, -12], IH_SEA = 138, IH_CARRY = 3, IH_COL = ['#ffb0c8', '#ffd682', '#bedefa'], IH_SET = ['Three pinks!', 'Three golds!', 'Three blues!'];
const IH_C = [
  {n: 9, every: 6.4, v: 25, need: [.42, .66], night: 0, things: [['rock', 26, 58], ['weed', 104, 34]], crabs: [[92, 20, 112, 13]]},
  {n: 12, every: 5.4, v: 27, need: [.42, .66], night: 0, things: [['castle', 38, 88], ['drift', 98, 40], ['weed', 28, 34], ['rock', 112, 100]], crabs: [[62, 48, 118, 17], [118, 14, 116, 20]]},
  {n: 15, every: 4.6, v: 29, need: [.4, .62], night: 1, things: [['rock', 20, 44], ['castle', 66, 72], ['rock', 114, 70], ['drift', 34, 108], ['weed', 98, 112]], crabs: [[48, 44, 118, 17], [92, 86, 122, 13], [122, 12, 118, 22]]},
];
const IH_R = {rock: [[0, -7, 14]], castle: [[0, -10, 18]], drift: [[-13, -5, 8], [0, -6, 8], [13, -5, 8]], weed: []};
const IH = {s: null};

function ihStart(tier) {
  const C = IH_C[tier], S = isleG('turtle');
  const s = IH.s = {tier, C, t: 0, out: 0, next: 1.2, kids: [], shells: [], n: 0, in: 0, sets: 0, took: 0, sel: null, bits: [], pops: [], over: 0, learn: !S.taught,
    walls: C.things.flatMap(([k, x, y]) => IH_R[k].map(([dx, dy, r]) => [x + dx, y + dy, r])), crabs: C.crabs.map(([y, a, b, v], i) => ({x: i % 2 ? a + 8 : b - 8, y, a, b, v, d: i % 2 ? 1 : -1, stop: 0, dance: 0, rest: 0, has: null}))};
  for (let i = 0; i < 9; i++) ihShell(i % 3);
  mgStart({k: 'hatch', cu: IH_CU, how: 'Draw a way down to the sea with your finger.', tap: ihTap, drag: ihDrag, drop: ihDrop, tick: ihTick, under: ihUnder, items: ihItems, fx: ihFx, abort: () => { IH.s = null; }});
  ihMeter();
}
const ihShare = s => s.n / (s.C.n * 5), ihShells = s => ihShare(s) >= s.C.need[1] ? 3 : ihShare(s) >= s.C.need[0] ? 2 : 1;
const ihMeter = () => { const s = IH.s; acMeter('seashell', s.n, s.in / s.C.n, `${s.in} of ${s.C.n} in`); };
const ihEdge = x => IH_SEA + Math.sin(x * .05 + 1) * 3 + Math.sin(IH.s.t * .9) * 2;       // where the water comes to
const ihClear = (x, y, r = 0) => IH.s.walls.every(([a, b, c]) => Math.hypot(x - a, y - b) > c + r);
function ihShell(c = Math.floor(Math.random() * 3)) {                        // one more, wherever there's room for it
  const s = IH.s;
  for (let i = 0; i < 60; i++) {
    const x = rr(12, 120), y = rr(14, 124);
    if (ihClear(x, y, 9) && s.shells.every(o => Math.hypot(o.x - x, o.y - y) > 17)) { s.shells.push({x, y, c, t: s.t}); return; }
  }
}
function ihOut() {                                                           // up out of the sand
  const s = IH.s, last = ++s.out === s.C.n;
  s.kids.push({x: IH_NEST[0] + rr(-12, 12), y: IH_NEST[1] + 6, a: Math.PI / 2, path: [], st: 'wait', t: s.t, has: [], last, ph: Math.random() * 6, go: 0});
  for (let i = 0; i < 9; i++) igBit(s, {x: IH_NEST[0] + rr(-12, 12), y: IH_NEST[1] + 2, vx: rr(-26, 26), vy: rr(-46, -18), g: 130, c: i % 2 ? '#e8cd9a' : '#fbeecb'});
  if (sfxOn()) FX.pop({k: .6});
  if (last && s.C.n > 1) cuHow('That’s the last one. It’s got its own ideas.');
}

// ------------------------------------------------------------------ drawing in the sand
function ihTap(x, y) {
  const s = IH.s;
  if (!s || s.over) return;
  let k = null, best = 17;
  for (const o of s.kids) if (o.st === 'wait' || o.st === 'walk') { const d = Math.hypot(o.x - x, o.y - y); if (d < best) { best = d; k = o; } }
  s.sel = k;
  if (k) { s.draw = []; return; }
  for (const c of s.crabs) if (Math.hypot(c.x - x, c.y - 6 - y) < 17 && !c.has && s.t > c.rest) {
    c.dance = s.t + 2.4; c.rest = s.t + 6; igPop(s, oneOf(['Clack clack!', 'Ooh!', 'Clickety!']), c.x, c.y - 22); if (sfxOn()) { FX.clink({k: .5}); setTimeoutGame(() => FX.clink({k: .4}), .16); } return;
  }
}
function ihDrag(x, y) {
  const s = IH.s, k = s && s.sel;
  if (!k || s.over) return;
  if (k.st !== 'wait' && k.st !== 'walk') { s.sel = null; return; }          // (a crab's just had it)
  x = clamp(x, 5, 127); y = clamp(y, -14, IH_SEA + 14);
  for (const [a, b, r] of s.walls) { const d = Math.hypot(x - a, y - b), R = r + 6; if (d < R) { const u = d || 1; x = a + (x - a) / u * R; y = b + (y - b) / u * R; } }        // round it, not through it
  const last = s.draw[s.draw.length - 1] || [k.x, k.y], d = Math.hypot(x - last[0], y - last[1]);
  if (d < 3.5) return;
  if (!s.draw.length) { k.path = s.draw; k.st = 'walk'; k.fin = false; }
  for (let i = 1, n = Math.ceil(d / 4); i <= n; i++) s.draw.push([last[0] + (x - last[0]) * i / n, last[1] + (y - last[1]) * i / n]);
  if (y > ihEdge(x) - 4 && !k.fin) { k.fin = true; s.draw.push([x, IH_SEA + 16]); if (sfxOn()) FX.chime({note: 79, k: .3}); s.sel = null; s.drew = 1; }
}
function ihDrop(x, y) {
  const s = IH.s, k = s && s.sel;
  if (!k) return;
  s.sel = null;
  const p = k.path[k.path.length - 1];
  if (p && p[1] > IH_SEA - 20 && !k.fin) { k.fin = true; k.path.push([p[0], IH_SEA + 16]); s.drew = 1; }         // near enough
}

// ------------------------------------------------------------------ and off they go
function ihTick(dt) { for (let left = Math.min(dt, .1); left > 1e-6; left -= 1 / 60) ihStep(Math.min(left, 1 / 60)); }
function ihStep(dt) {
  const s = IH.s;
  if (!s) return;
  s.t += dt;
  igTick(s, dt);
  if (s.over) { if (s.back) s.back.k = Math.min(1, s.back.k + dt / 1.7); return; }
  const about = s.kids.filter(k => k.st !== 'gone').length;
  s.next -= dt * (about > 3 ? .45 : 1);                                       // (it doesn't pile them on)
  if (s.out < s.C.n && (s.next <= 0 || !about && s.out && s.next < s.C.every - .8) && !(s.learn && s.out === 1 && !s.in)) { ihOut(); s.next = s.C.every * (s.out < 2 ? 1.3 : 1); }
  for (const k of s.kids) {
    if (k.st === 'gone' || k.st === 'up') continue;
    if (k.st === 'swim') { k.y += dt * 13; k.x += Math.sin(s.t * 3 + k.ph) * dt * 8; if (s.t - k.t > 1.6) k.st = 'gone'; continue; }
    const slow = s.C.things.some(([n, x, y]) => n === 'weed' && Math.hypot(k.x - x, (k.y - y + 7) * 1.4) < 14) ? .4 : 1;
    if (k.st === 'walk') {
      let go = s.C.v * slow * dt;
      while (go > 0 && k.path.length) { const [x, y] = k.path[0], d = Math.hypot(x - k.x, y - k.y); if (d > .01) { const a = Math.atan2(y - k.y, x - k.x), da = Math.atan2(Math.sin(a - k.a), Math.cos(a - k.a)); k.a += da * Math.min(1, dt * 9); } if (d <= go) { k.x = x; k.y = y; k.path.shift(); go -= d; } else { k.x += (x - k.x) / d * go; k.y += (y - k.y) / d * go; go = 0; } }
      k.go += s.C.v * slow * dt;
      if (!k.path.length && s.sel !== k) { k.st = 'wait'; k.t = s.t; }
    } else if (s.t - k.t > (k.last ? 1.6 : 3) && s.sel !== k && !(s.learn && !s.drew)) {      // nobody's said: off it goes, anyhow
      if (!k.want || Math.random() < dt * .3) k.want = k.last ? rr(-2.4, -.7) : oneOf([rr(-.5, .4), rr(2.7, 3.6)]);
      const v = k.last ? 12 : 8, nx = k.x + Math.cos(k.want) * v * dt, ny = k.y + Math.sin(k.want) * v * dt;
      if (nx < 9 || nx > 123 || ny < -30 || ny > 112 || !ihClear(nx, ny, 5)) k.want = rr(0, 6.28); else { k.x = nx; k.y = ny; k.go += v * dt; const da = Math.atan2(Math.sin(k.want - k.a), Math.cos(k.want - k.a)); k.a += da * Math.min(1, dt * 5); }
    }
    for (const o of s.shells) if (!o.got && k.has.length < IH_CARRY && Math.hypot(o.x - k.x, o.y - 4 - k.y) < 9) {
      o.got = s.t; k.has.push(o.c);
      if (sfxOn()) FX.chime({note: 76 + k.has.length * 3, k: .4});
      if (k.has.length === IH_CARRY) { const same = k.has.every(c => c === k.has[0]); igPop(s, same ? IH_SET[o.c] : 'Full up!', k.x, k.y - 14, same ? IH_COL[o.c] : undefined); if (same && sfxOn()) FX.chime({note: 91, k: .5}); }
    }
    if (k.y > ihEdge(k.x) + 1) ihIn(k);
  }
  s.shells = s.shells.filter(o => !o.got);
  if (s.shells.length < 9 && s.in + 2 < s.C.n && Math.random() < dt * 1.6) ihShell([0, 1, 2].sort((a, b) => s.shells.filter(o => o.c === a).length - s.shells.filter(o => o.c === b).length)[Math.random() < .7 ? 0 : 1]);
  for (const c of s.crabs) ihCrab(c, dt);
  if (s.in === s.C.n && s.kids.every(k => k.st === 'gone' || k.st === 'swim' && s.t - k.t > 1)) ihDone();
}
function ihIn(k) {
  const s = IH.s, set = k.has.length === IH_CARRY && k.has.every(c => c === k.has[0]), v = k.has.length + (set ? 2 : 0);
  k.st = 'swim'; k.t = s.t; k.path = []; if (s.sel === k) s.sel = null;
  s.in++; s.n += v; if (set) s.sets++;
  igSplash(s, k.x, IH_SEA + 2, 10, .8);
  igPop(s, v ? `+${v}` : 'Plip!', k.x, IH_SEA - 14, set ? '#ffe27a' : '#e8fbff');
  if (sfxOn()) { FX.plop({k: .8}); FX.chime({note: 72 + Math.min(12, s.in), k: .4}); }
  if (s.in === 1) cuHow('Three shells each. Three of a colour counts for more.');
  ihMeter();
}
function ihCrab(c, dt) {
  const s = IH.s;
  if (s.learn && !s.in) return;                                              // (asleep, till the first one's in)
  if (c.has) {                                                               // carrying one home, very carefully
    const k = c.has, tx = IH_NEST[0] + (c.x < 66 ? -9 : 9), ty = IH_NEST[1] + 14, d = Math.hypot(tx - c.x, ty - c.y), go = 44 * dt;
    if (d <= go) { k.st = 'wait'; k.t = s.t - 1; k.x = IH_NEST[0]; k.y = IH_NEST[1] + 6; k.a = Math.PI / 2; k.want = 0; k.safe = s.t + 4; c.has = null; c.rest = 0; c.home = true; if (sfxOn()) FX.pop({k: .5}); }
    else { c.x += (tx - c.x) / d * go; c.y += (ty - c.y) / d * go; k.x = c.x; k.y = c.y - 15; }
    return;
  }
  if (c.home) { const y = c.y0, d = y - c.y; if (Math.abs(d) < 1) { c.y = y; c.home = false; } else { c.y += Math.sign(d) * 40 * dt; return; } }
  if (s.t < c.dance) return;
  if (c.stop > 0) { c.stop -= dt; } else {
    c.x += c.d * c.v * dt; if (c.x < c.a || c.x > c.b) { c.d *= -1; c.x = clamp(c.x, c.a, c.b); c.stop = .6; } else if (Math.random() < dt * .12) c.stop = rr(.5, 1.2);
  }
  for (const k of s.kids) if ((k.st === 'walk' || k.st === 'wait') && k.y > 8 && s.t > (k.safe || 0) && Math.hypot(k.x - c.x, k.y - (c.y - 5)) < 12) {
    c.has = k; c.y0 = c.y; k.st = 'up'; k.path = []; if (s.sel === k) s.sel = null; s.took++;
    for (const h of k.has.splice(0)) ihShell(h);
    igPop(s, oneOf(['Up you come!', 'Home time!', 'Got you!']), c.x, c.y - 26);
    if (sfxOn()) { FX.clink({k: .6}); FX.squeak({k: .4}); }
    if (s.took === 1) cuHow('The crab’s taken it home to the nest. It means well.'); else if (s.took === 3) cuHow('Tap a crab, and it’ll stop for a dance.');
    mgMiss(); break;
  }
}
function ihDone() {                                                          // all in. And then
  const s = IH.s, sh = ihShells(s);
  s.over = s.t; s.back = {k: 0, x: 66};
  s.out2 = isleKeep('turtle', s.tier, {n: s.n, sh, bag: {seashell: 3}, line: `${cap(NUM[s.C.n])} little ones, all in${s.sets ? `, and ${s.sets === 1 ? 'one set' : `${lc(NUM[s.sets] || String(s.sets))} sets`} of three` : ''}.`});
  cuHow(s.out2.fresh ? `${cap(NUM[s.C.n])} went in. One came back.` : 'All in! And one’s come back to say so.');
  setTimeoutGame(() => { if (IH.s === s && sfxOn()) { rxSound('huff', {k: .8}); FX.jingle('home'); } }, 1.6);
  setTimeoutGame(() => { if (IH.s === s) igConfetti(s, 0, -20); }, 1.8);
  setTimeoutGame(() => { if (IH.s !== s) return; IH.s = null; isleShow(s.out2); }, 4.4);
}

// ------------------------------------------------------------------ drawing it
function ihUnder() {
  const s = IH.s;
  if (!s) return;
  const [sx, sy, w, h] = IGR.j.ih_sand;
  for (let y = -160; y < IH_SEA + 20; y += h) for (let x = -56; x < 200; x += w) ctx.drawImage(IGR.img, sx, sy, w, h, x, y, w, h);
  for (const [dy, c] of [[-13, '#e4cd9c'], [-4, '#cfb283'], [0, '#fbfffb'], [3, '#a6e6e4'], [9, '#68cbd6'], [20, '#46aec6'], [38, '#3a97b8']]) {
    ctx.fillStyle = c;
    for (let x = -60; x < 200; x += 3) { const e = ihEdge(x) + (dy > 0 ? Math.sin(s.t * 1.6 + x * .08 + dy) : 0); ctx.fillRect(x, q(e + dy), 3, dy === 0 ? 4 : 160); }
  }
  ctx.fillStyle = '#c9f3f4'; for (let i = 0; i < 26; i++) { const x = (i * 7919 % 251) - 50, y = IH_SEA + 16 + i * 6151 % 90; if (Math.sin(s.t * 1.8 + i * 2.3) > 0) ctx.fillRect(x, y, 5, 1); }
  // the ways she's drawn
  for (const k of s.kids) if (k.st === 'walk' && k.path.length) {
    let a = [k.x, k.y];
    for (const b of k.path) { if (b[1] < IH_SEA + 4) for (let i = 0; i < 3; i++) { const x = q(a[0] + (b[0] - a[0]) * i / 3), y = q(a[1] + (b[1] - a[1]) * i / 3); ctx.fillStyle = k.fin ? '#c4935c' : '#d8ae78'; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillStyle = '#9a6c44'; ctx.fillRect(x - 1, y - 1, 2, 1); } a = b; }
  }
}
function ihKid(k, s) {                                                       // from above; they all look the same, but for the flower
  const f = k.st === 'wait' && s.t - k.t < 1 ? 0 : Math.floor(k.go / 4) % 2, up = k.st === 'up';
  const [sx, sy, w, h] = IGR.j['ih_kid' + (up ? Math.floor(s.t * 9) % 2 : f)];
  if (!up && k.st !== 'swim') { ctx.globalAlpha = .22; ctx.fillStyle = '#5a3a30'; dkEllipse(k.x, k.y + 2, 7, 5); ctx.globalAlpha = 1; }
  ctx.save(); ctx.translate(q(k.x * 3) / 3, q(k.y * 3) / 3); ctx.rotate(Math.round((k.a - IH_UP) / (Math.PI / 8)) * Math.PI / 8 + (up ? Math.sin(s.t * 20) * .1 : 0));
  if (k.st === 'swim') ctx.globalAlpha = clamp(1.7 - (s.t - k.t), 0, 1);
  ctx.drawImage(IGR.img, sx, sy, w, h, -w / 2, -h / 2, w, h); ctx.restore(); ctx.globalAlpha = 1;
  if (k.last) { ctx.fillStyle = '#ff8fb1'; ctx.fillRect(q(k.x) - 1, q(k.y) - 2, 3, 5); ctx.fillRect(q(k.x) - 2, q(k.y) - 1, 5, 3); ctx.fillStyle = '#ffe27a'; ctx.fillRect(q(k.x), q(k.y), 1, 1); }
  k.has.forEach((c, i) => { const x = q(k.x) - 7 + i * 5, y = q(k.y) - 15; ctx.fillStyle = '#5a3a48'; ctx.fillRect(x - 1, y, 6, 4); ctx.fillRect(x, y - 1, 4, 6); ctx.fillStyle = IH_COL[c]; ctx.fillRect(x, y, 4, 4); ctx.fillStyle = '#fffaf0'; ctx.fillRect(x, y, 1, 3); ctx.fillRect(x + 2, y, 1, 3); });
}
const IH_UP = -Math.PI / 2;                                                  // (the picture's head's at the top)
function ihItems(items, t) {
  const s = IH.s;
  if (!s) return;
  items.push([-30, () => feet('ci_nest', IH_NEST[0], IH_NEST[1] + 10)]);
  for (const [n, x, y] of s.C.things) items.push([n === 'weed' ? -20 : y, () => { if (n !== 'weed') footShadow(x + 2, y, n === 'drift' ? 22 : n === 'castle' ? 19 : 14, 3, 0, .24); igSprite('ih_' + n, x, y + 2); }]);
  for (const o of s.shells) items.push([o.y - 12, () => { const k = clamp((s.t - o.t) / .3, 0, 1), y = o.y - (s.t % 4 < .2 && Math.floor(o.x) % 4 === Math.floor(s.t / 4) % 4 ? 1 : 0); ctx.globalAlpha = .2; ctx.fillStyle = '#5a3a30'; dkEllipse(o.x + 1, o.y, 5, 2); ctx.globalAlpha = 1; igSprite('ih_shell' + o.c, o.x, y, {a: k}); }]);
  for (const k of s.kids) if (k.st !== 'gone') items.push([k.st === 'up' ? k.y + 40 : k.y + 4, () => {
    ihKid(k, s);
    if (!s.over && (k.st === 'wait' || s.sel === k)) { const r = 11 + Math.sin(s.t * 5) * 1.5; ctx.fillStyle = s.sel === k ? '#fff6dc' : '#ff9f8f'; for (let i = 0; i < 14; i++) ctx.fillRect(q(k.x + Math.cos(i / 14 * 6.283 + s.t) * r), q(k.y + Math.sin(i / 14 * 6.283 + s.t) * r), 2, 1); }
  }]);
  for (const c of s.crabs) items.push([c.y, () => {
    const zz = s.learn && !s.in, d = s.t < c.dance, w = c.has || c.home || !zz && !d && c.stop <= 0, f = Math.floor(s.t * (w ? 8 : 2)) % 2, up = c.has || d && Math.floor(s.t * 6) % 2;
    footShadow(c.x, c.y, 11, 2.4, 0, .26); igSprite(up ? 'ih_crabup' : 'ih_crab' + (zz ? 0 : f), c.x + (d ? Math.round(Math.sin(s.t * 12) * 2) : 0), c.y + 1 - (d ? Math.abs(Math.sin(s.t * 12)) * 3 : 0));
    if (zz) { ctx.fillStyle = '#fff8e6'; const y = c.y - 24 - (s.t * 4 % 6); for (const [a, b, l] of [[0, 0, 4], [2, 1, 1], [1, 2, 1], [0, 3, 4]]) ctx.fillRect(q(c.x + 8 + a), q(y + b), l, 1); }
  }]);
  if (s.back) items.push([400, () => {                                        // back it comes
    const k = s.back.k, y = IH_SEA + 14 - 26 * k, hop = k >= 1 ? Math.abs(Math.sin(s.t * 6)) * 3 : 0;
    if (k < .55) { wearer('turtle', () => feetFlip('il_turtle_swim_' + Math.floor(s.t * 4) % 2, s.back.x - 20 + k * 36, IH_SEA + 16, false)); return; }
    footShadow(66, y, 11, 2, 0, .24); wearer('turtle', () => feetFlip('il_turtle_' + (k >= 1 ? 'joy' : 'open'), 66 + (k < 1 ? Math.round(Math.sin(s.t * 9)) : 0), y - hop, false));
  }]);
  if (s.C.night) items.push([900, () => { ctx.globalAlpha = .3; ctx.fillStyle = '#3a3a7e'; ctx.fillRect(-60, -170, 260, 460); ctx.globalAlpha = .13; ctx.fillStyle = '#eaf0ff'; for (let y = IH_SEA + 8; y < 230; y += 3) ctx.fillRect(q(66 - 14 - Math.sin(y * 2.3 + s.t) * 6), y, 28 + (y * 7) % 9, 1); ctx.globalAlpha = 1; }]);
}
function ihFx() {
  const s = IH.s;
  if (!s) return;
  const k = s.kids[0];
  if (s.learn && !s.drew && k && k.st !== 'gone' && !s.sel) {                 // a finger, showing how
    const u = (s.t * .45) % 1.25, at = v => [k.x + Math.sin(v * 3.2) * 26, k.y + (IH_SEA + 4 - k.y) * v];
    ctx.fillStyle = '#fff6dc'; for (let v = 0; v < Math.min(1, u); v += .035) { const [x, y] = at(v); ctx.fillRect(q(x) - 1, q(y), 2, 2); }
    if (u < 1) { igHand(...at(u), .95); }
  }
  igFx(s);
}
ISLE_G.turtle = {id: 'hatch', t: 'Down to the Sea', unit: 'points', go: ihStart,
  tiers: ['Low Tide', 'Crab Corner', 'By Moonlight'],
  how: ['Draw each of them a way down to the water. Three shells each, on the way.', 'More of them, and more crabs. Tap a crab, and it’ll stop for a dance.', 'Fifteen of them, by moonlight, and the crabs are all up.']};
