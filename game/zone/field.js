'use strict';
// Wanderfield: through the woven gate at the top of the ranch, the big wild field
// where the Everbloom's little ones go to live once they're grown. She never has to
// feed them, or do anything at all. They nap in a heap on the warm rocks, pop up out
// of the burrow bank, float about in the pond holding paws, and come trotting over
// when she stands still. Nobody is ever gone.
//
//   The gate     grown shut till the first of them needs it; then it opens by itself
//   The animals  about twenty-five out at once, a different lot each real day.
//                Tap one to sit with it (cuddle.js); "Home" brings it to live at the
//                ranch, "Roam" sends it back. Twelve fit in the barnyard; when
//                it's full, the woods make room for a paddock, and eight more
//                fit in there. Past that, she picks who swaps
//   The book     everybody, by kind. Tap a name and it comes running, wherever it was
//   The basket   they leave what they find in it. One tap, and it's all hers
//   It grows     wildflowers at ten of them, a bigger pond at twenty-five, lanterns in
//                the trees at fifty (zones/wanderfield/grow.json)
//
// Now and then somebody in town has fallen for one through the gate, and asks. She can
// always say no.
//
// save.field: {open, stage, finds: {item: how many}, by: {item: who found it}, day, hi, ask}
// Loaded after lessons.js; shares the page's globals.

const FIELD_ROOM = 12, FIELD_OUT = 25, FIELD_STEPS = [10, 25, 50];
const FD = {rects: null, sheet: -1, grow: null, asked: {}, ground: {}, list: [], day: null, slots: {}, acc: 0, near: 0, scene: null, tab: null, calling: null};
artSheet('roam', ['wild/roam.png', 'wild/roam.json'], (i, j) => { FD.sheet = SHEETS.push(i) - 1; FD.rects = j; });
function fieldArt(zone) {
  if (!FD.rects || !famArt(zone)) return false;
  if (!zone.sprites.roam_fox_red_go0) for (const [n, r] of Object.entries(FD.rects)) zone.sprites[n] = r.concat(FD.sheet);
  return true;
}
const fieldS = () => save.field || (save.field = {open: 0, stage: 0, finds: {}, by: {}, day: null, hi: null, ask: null});
const fieldOpen = () => !!(save && save.field && save.field.open);
const grownAll = () => kinAll().filter(K => K.role === 'grown');
const fieldStage = () => { const n = grownAll().length; return FIELD_STEPS.filter(s => n >= s).length; };
const here = () => !!Z && Z.id === 'wanderfield';

// ------------------------------------------------------------------ the gate at the ranch
gateReady = (need => k => k === 'field' ? fieldOpen() : need(k))(gateReady);
const GATE_AT = [639, 80];                                         // (FIELD_GATE, families.js, is just the other side of it)
const GATE_LINE = 'An old gate, all grown over with ivy. There’s a warm wind coming through it, and it smells of grass.';
// the first of them to grow up goes up to it, and it opens
function gateScene(K) {
  FD.scene = {k: K.id, t: G.t};
  G.busy = true; G.camFocus = [GATE_AT[0], GATE_AT[1] + 14];
  witch.path = []; witch.arrive = null;
  if (Math.abs(witch.x - GATE_AT[0]) < 34 && witch.y < GATE_AT[1] + 40) walkTo(GATE_AT[0] - 40, GATE_AT[1] + 26, () => faceToward(witch, GATE_AT[0] - witch.x, GATE_AT[1] - 12 - witch.y));
  const [gx, gy] = GATE_AT, up = [gx, gy + 12];
  const go = (a, b, d, o) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); FAM_.walk[K.id] = Object.assign({pts: [a, b], at: [0, len], len, t0: G.t, d}, o); };
  go([gx - 18, gy + 46], up, 1.5, {t0: G.t + .7});
  setTimeoutGame(() => { go(up, up, 1.95, {wait: true}); rxSound('knock', {k: .7}); }, 2.2);
  setTimeoutGame(() => { rxSound('rustle'); rxSound('chime'); }, 3);
  setTimeoutGame(() => {
    fieldS().open = 1; persist(); refreshHome();
    for (let i = 0; i < 14; i++) petals.push({x: gx - 20 + Math.random() * 40, y: gy - 26 + Math.random() * 16, y0: gy + Math.random() * 10, t: 0, rest: 0, ph: Math.random() * 6.28, vy: 8 + Math.random() * 7, c: i % 3 ? '#8cc768' : '#ffd9e8'});
    heartsAt(up[0], up[1] - 24);
  }, 3.4);
  setTimeoutGame(() => { go(up, FIELD_GATE, 1.3); }, 4.15);
  setTimeoutGame(() => {
    FD.scene = null; G.busy = false; G.camFocus = null; G.calm = G.t + 1;
    toast('The old gate’s open!', `${K.name} is all grown up, and off to Wanderfield, to run about with the wind in its ears. Come and see!`, kinIcon(K));
  }, 5.7);
}

// ------------------------------------------------------------------ how it's grown
// the field as big as it's got: its flowers, its pond, its lanterns
function fieldLayer() {
  const zs = zones.wanderfield, st = save ? fieldStage() : 0;
  if (!zs) return false;
  if (!zs.first) { const {props, grid, water, pond, places} = zs.Z; zs.first = {Z: {props, grid, water, pond, places}, ground: zs.ground}; zs.stage = 0; }
  if (zs.stage === st) return false;
  let v = zs.first.Z, g = zs.first.ground;
  if (st) {
    if (!FD.grow) { if (!FD.asked.grow) { FD.asked.grow = 1; getAgain('zones/wanderfield/grow.json').then(j => { FD.grow = j; }).catch(e => { console.warn(e); FD.asked.grow = 0; }); } return false; }
    v = FD.grow[st - 1];
    g = FD.ground[v.ground];
    if (!g) { if (!FD.asked[v.ground]) { FD.asked[v.ground] = 1; getAgain('zones/wanderfield/' + v.ground).then(i => { FD.ground[v.ground] = i; }).catch(e => { console.warn(e); FD.asked[v.ground] = 0; }); } return false; }
  }
  const {props: ps, grid, water, pond, places} = v;
  Object.assign(zs.Z, {props: ps, grid, water, pond, places});
  zs.solid = new Uint8Array(zs.GW * zs.GH);
  grid.forEach((row, y) => { for (let x = 0; x < row.length; x++) zs.solid[y * zs.GW + x] = row[x] === '1' ? 1 : 0; });
  zs.props = ps.map(p => ({...p, alpha: 1}));
  zs.ground = g; zs.stage = st;
  return true;
}
const _useZoneField = useZone;
useZone = function (id) {
  if (id === 'wanderfield') fieldLayer();
  _useZoneField(id);
  if (id === 'wanderfield') { fieldArt(Z); FD.day = null; }
};
// what's new, the next time she comes by
const FIELD_NEWS = [null,
  ['The field’s in flower!', 'Ten of them live out here now, and wherever they run, something comes up. Poppies, daisies, cornflowers, the lot.', 'poppy'],
  ['The pond’s got bigger!', 'Twenty-five of them! The otters have been digging. There’s room for ducks now, and a flat stone to sun yourself on.', 'a_otter'],
  ['There are lanterns in the trees!', 'Fifty of them. Fifty! Nobody saw who hung the lanterns. The red pandas are looking very innocent.', 'moon']];

// ------------------------------------------------------------------ who's out today
// everybody, if there's room; else whoever's new, then a few of each kind, and tomorrow a different few
function fieldToday() {
  const all = inField();
  if (all.length <= FIELD_OUT) return all;
  const r = famRng(hashStr(dayKey() + 'field')), mix = all.map(K => [r(), K]).sort((a, b) => a[0] - b[0]).map(e => e[1]);
  const out = mix.filter(K => dayNum() - (K.left || 0) < 1).slice(0, 8), by = FAM_KINDS.map(k => mix.filter(K => K.kind === k && !out.includes(K)));
  for (let i = 0; out.length < FIELD_OUT && by.some(l => l.length); i++) { const l = by[i % by.length]; if (l.length) out.push(l.shift()); }
  return out;
}

// ------------------------------------------------------------------ where each kind likes to be
// A place: {x, y: its feet; base: what it's drawn in front of; g: the ground by it, if it's up or in
// something; do: what it does there; s: for how long; slot: one at a time, please; up, wet}
const FSPOT = {
  fox: [[352, 584, 40, 20], [318, 548, 30, 24], [440, 505, 40, 14], [236, 500, 20, 40], [360, 620, 60, 14]],
  bunny: [[116, 574, 66, 14], [186, 606, 40, 20], [150, 604, 50, 14], [206, 540, 14, 26]],
  hedgehog: [[92, 400, 50, 28], [90, 428, 40, 14], [130, 372, 24, 14]],
  redpanda: [[108, 284, 46, 16], [150, 300, 24, 16], [178, 258, 30, 14], [60, 300, 26, 20]],
  fawn: [[432, 208, 54, 16], [176, 180, 40, 14], [452, 160, 44, 16], [96, 176, 34, 24], [318, 262, 40, 12], [330, 470, 40, 16]],
  owl: [[272, 240, 50, 8]],
  otter: [[340, 316, 26, 14], [300, 340, 16, 30], [330, 452, 40, 12]],
};
const HEAP = [[414, 570], [438, 562], [462, 569], [430, 583], [456, 586], [408, 590]];      // the fox heap, on the warm rocks
const RAFT = [[-26, 14], [-6, 15], [-44, -6], [-24, -5], [18, 24], [38, 23]];                   // floating in pairs, so nobody drifts off in the night
const PERCH_MORE = [[258, 612, 661], [282, 612, 661], [97, 341, 358]];                          // the gate's blossom, and the hollow log
const fRand = (a, b) => a + Math.random() * (b - a);
function fSpot(k) {                                                       // somewhere on the grass, for that kind
  for (let i = 0; i < 24; i++) {
    const [x, y, rx, ry] = oneOf(FSPOT[k]), px = x + fRand(-rx, rx), py = y + fRand(-ry, ry);
    if (free(px, py) && free(px - 7, py) && free(px + 7, py)) return [Math.round(px), Math.round(py)];
  }
  return nearestFree(FSPOT[k][0][0], FSPOT[k][0][1]);
}
function fWater() { const [cx, cy, rx, ry] = Z.places.pond, a = fRand(0, 6.28), r = Math.sqrt(Math.random()) * .74; return [Math.round(cx + Math.cos(a) * rx * r), Math.round(cy + Math.sin(a) * ry * r + 5)]; }
const fBank = () => { const [x, y] = Z.places.slide[0]; return [x - 13, y + 2]; };
const fFreeSlot = (name, n) => { const l = []; for (let i = 0; i < n; i++) if (!FD.slots[name + i]) l.push(i); return l.length ? oneOf(l) : -1; };
function fPick(A) {
  const k = A.K.kind, zz = famAsleep(k), P = Z.places, r = Math.random(), sit = (doo, s) => { const [x, y] = fSpot(k); return {x, y, do: doo, s}; };
  const slot = (name, n, f) => { const i = fFreeSlot(name, n); return i < 0 ? null : Object.assign({slot: name + i}, f(i)); };
  let p = null;
  if (k === 'fox') {
    if (zz || r < .38) p = slot('heap', HEAP.length, i => ({x: HEAP[i][0], y: HEAP[i][1], do: 'sleep', s: fRand(40, 90)}));
    return p || (zz ? sit('sleep', 60) : sit('sit', fRand(4, 10)));
  }
  if (k === 'bunny') {
    if (!zz && r < .5) p = slot('hole', P.burrows.length, i => ({x: P.burrows[i][0], y: P.burrows[i][1], base: 549, g: [P.burrows[i][0], 554], do: 'peek', s: fRand(14, 30)}));
    return p || (zz ? sit('sleep', 60) : sit('sit', fRand(2, 6)));
  }
  if (k === 'redpanda') {
    if (zz || r < .55) p = slot('bed', P.beds.length, i => ({x: P.beds[i][0], y: P.beds[i][1] + 3, base: 263, g: [104 + i * 14, 275], up: 1, do: zz || Math.random() < .5 ? 'sleep' : 'sit', s: fRand(24, 60)}));
    return p || (zz ? sit('sleep', 60) : sit('sit', fRand(4, 9)));
  }
  if (k === 'owl') {
    const spots = P.perch.map(q => [q[0], q[1], 215]).concat(PERCH_MORE);
    if (!zz && r < .3) return {fly: 1, x: 272, y: 150, do: 'fly', s: fRand(10, 18), up: 1, base: 230};
    p = slot('perch', spots.length, i => ({x: spots[i][0], y: spots[i][1], base: spots[i][2] + .5, up: 1, do: zz ? 'sleep' : 'sit', s: fRand(20, 50)}));
    return p || sit(zz ? 'sleep' : 'sit', 40);
  }
  if (k === 'otter') {
    if (zz) return slot('raft', RAFT.length, i => ({x: P.pond[0] + RAFT[i][0], y: P.pond[1] + RAFT[i][1], do: 'float', s: 80, wet: 1})) || sit('sleep', 60);
    if (r < .2) p = slot('slide', 1, () => ({x: P.slide[0][0], y: P.slide[0][1], do: 'slide', s: 1.4}));
    else if (r < .32) p = slot('stone', 1, () => ({x: P.sunstone[0], y: P.sunstone[1], base: P.sunstone[1] + 9, wet: 1, do: 'sit', s: fRand(12, 24)}));
    else if (r < .46) return sit('sit', fRand(4, 9));
    if (p) return p;
    const [x, y] = fWater();
    return {x, y, do: Math.random() < .3 ? 'float' : 'swim', s: Math.random() < .3 ? fRand(8, 18) : .2, wet: 1};
  }
  if (k === 'hedgehog') return zz ? sit('sleep', 80) : sit(r < .3 ? 'sit' : 'sniff', fRand(1.5, 5));
  return zz ? sit('sleep', 60) : sit(r < .62 ? 'graze' : r < .85 ? 'look' : 'sit', fRand(5, 12));                       // deer
}
const FPACE = {fox: 40, bunny: 38, hedgehog: 9, redpanda: 26, fawn: 22, owl: 62, otter: 30};
// from where it is to there: down off whatever it's on, across the grass, and up
function fGo(A, p, fast = 1) {
  if (A.p && A.p.slot && FD.slots[A.p.slot] === A) delete FD.slots[A.p.slot];
  if (p.slot) FD.slots[p.slot] = A;
  const was = A.p || {}, sp = FPACE[A.K.kind] * fast, legs = [], bank = fBank();
  A.p = p; A.run = fast > 1;
  if (A.K.kind === 'owl') { legs.push({x: p.x, y: p.y, sp, air: Math.min(46, Math.hypot(p.x - A.x, p.y - A.y) * .3)}); A.legs = legs; return; }
  let at = [A.x, A.y];
  if (was.wet && p.wet) { A.legs = [{x: p.x, y: p.y, sp: 13, wet: 1}]; return; }
  if (was.wet) { legs.push({x: bank[0] + 16, y: bank[1] + 34, sp: 18 * fast, wet: 1}, {x: bank[0], y: bank[1], sp}); at = bank; }
  else if (was.g) { legs.push({x: was.g[0], y: was.g[1], sp: sp * .8, base: was.up ? was.base : undefined}); at = was.g; }
  const to = p.wet ? bank : p.g || [p.x, p.y], a = nearestFree(at[0], at[1]) || at, b = nearestFree(to[0], to[1]) || to;
  const path = lineFree(a, b) ? [b] : findPath(a, b) || [b];
  for (const [x, y] of path) legs.push({x, y, sp});
  if (p.wet) legs.push({x: bank[0] + 16, y: bank[1] + 34, sp: 26}, {x: p.x, y: p.y, sp: 14, wet: 1});
  else if (p.g || Math.hypot(b[0] - p.x, b[1] - p.y) > 2) legs.push({x: p.x, y: p.y, sp: sp * .8, base: p.up ? p.base : undefined});
  A.legs = legs;
}
// what she finds when she walks in: everyone already somewhere, doing something
function fieldFill() {
  FD.day = dayKey(); FD.list = []; FD.slots = {};
  for (const K of fieldToday()) FD.list.push(fNew(K));
}
function fNew(K) {
  const A = {K, x: 0, y: 0, p: null, legs: [], until: 0, flip: Math.random() < .5, ph: Math.random() * 9, t: G.t};
  const p = fPick(A);
  if (p.slot) FD.slots[p.slot] = A;
  Object.assign(A, {p, x: p.x, y: p.y, until: G.t + p.s * fRand(.2, 1)});
  return A;
}
function fieldTickIn(dt) {
  if (FD.day !== dayKey()) fieldFill();
  if (FD.list.some(A => A.K.where !== 'field' && !A.leaving)) FD.list = FD.list.filter(A => A.K.where === 'field' || A.leaving);
  let found = 0;                                                          // one long way round to work out at a time
  for (const A of FD.list.slice()) {
    if (A.legs.length) {
      const L = A.legs[0], dx = L.x - A.x, dy = L.y - A.y, d = Math.hypot(dx, dy), s = L.sp * dt * (L.wet || A.K.kind === 'owl' ? 1 : A.run ? 1 : .75 + .25 * Math.sin(G.t * 1.3 + A.ph));
      if (L.d0 === undefined) L.d0 = d;
      if (Math.abs(dx) > .6) A.flip = dx < 0;
      A.air = L.air ? Math.sin(Math.min(1, 1 - d / Math.max(1, L.d0)) * Math.PI) * L.air : 0;
      if (d <= s) {
        A.x = L.x; A.y = L.y; A.legs.shift(); A.air = 0;
        if (A.legs.length && A.legs[0].wet && !L.wet) fSplash(A.x, A.y);
        if (!A.legs.length) { A.until = G.t + A.p.s; A.t = G.t; if (A.then) { const f = A.then; A.then = null; f(A); } }
      } else { A.x += dx / d * s; A.y += dy / d * s; }
      continue;
    }
    if (A.p.do === 'slide') {
      const [a, b] = Z.places.slide, k = ease(Math.min(1, (G.t - A.t) / 1.1)) ** 1.4;
      A.x = a[0] + (b[0] - a[0]) * k; A.y = a[1] + (b[1] - a[1]) * k; A.flip = false;
      if (k >= 1) { fSplash(A.x, A.y + 3, true); const [x, y] = fWater(); delete FD.slots[A.p.slot]; A.p = {x, y, do: 'swim', s: fRand(1, 6), wet: 1}; A.legs = [{x, y, sp: 20, wet: 1}]; }
      continue;
    }
    if (A.p.fly) { const a = (G.t - A.t) * .9 + A.ph, x = 272 + Math.cos(a) * 92; A.flip = x < A.x; A.x = x; A.y = 156 + Math.sin(a) * 30; A.air = 14 + 6 * Math.sin(a * 1.7); }
    if (A.held && A.held > G.t) continue;
    if (G.t > A.until && !found && !A.stay) { found = 1; fGo(A, fPick(A)); }
  }
}
function fSplash(x, y, big) {
  for (let i = 0; i < (big ? 4 : 2); i++) rings.push({x: x + fRand(-4, 4), y: y + fRand(-1, 2), t: G.t + i * .14});
  if (inView(x, y, 10)) rxSound(big ? 'splash' : 'plop', {x, y, k: big ? .45 : .3});
}

// ------------------------------------------------------------------ drawing them
function fCut(name, x, base, rows, flip) {                                // only its top few rows: the rest's still down the burrow
  const r = Z.sprites[name];
  if (!r || rows <= 0) return;
  const [sx, sy, w, h] = r, n = Math.min(h, Math.round(rows)), X = Math.round(x - w / 2), Y = Math.round(base - n + 1);
  ctx.save();
  if (flip) { ctx.translate(X + w, Y); ctx.scale(-1, 1); ctx.drawImage(sheetOf(r), sx, sy, w, n, 0, 0, w, n); }
  else { ctx.translate(X, Y); ctx.drawImage(sheetOf(r), sx, sy, w, n, 0, 0, w, n); }
  if (n > 5) wearDraw(ctx, wearOf(name), {...dressSpot(name), n: n > h - 3 && dressSpot(name).n});
  ctx.restore();
}
// a step or two of anybody's walk: x, y at its feet; fast when it's running
function roamStep(k, c, x, y, left, t, fast, air = 0) {
  if (!fieldArt(Z)) { feetFlip(`coat_${k}_${c}_open`, x, y, false); return; }
  const go = `roam_${k}_${c}_`, f = Math.floor(t * (k === 'owl' ? 7 : k === 'hedgehog' ? 5 : k === 'fawn' ? 4 : fast ? 10 : 6)) % 2;
  if (k === 'owl') { feetFlip(go + 'go' + f, x, y - Math.round(air || 12), left); return; }
  if (k === 'bunny') { const h = (t * (fast ? 3.2 : 2.2)) % 1, up = h < .55; feetFlip(go + (up ? 'go1' : 'go0'), x, y - (up ? Math.round(Math.sin(h / .55 * Math.PI) * 5) : 0), left); return; }
  feetFlip(go + 'go' + f, x, y - (f && k !== 'hedgehog' ? 1 : 0), left);
}
const fSleepy = (x, y, ph) => { const k = (G.t * .32 + ph) % 1; if (k < .8) glyphs('z', Math.round(x + 5 + k * 5), Math.round(y - 4 - k * 11), '#ffffff', k < .5 ? .9 : (.8 - k) * 3); };
function fDraw(A, t) {
  const {kind: k, coat: c} = A.K, sit = `coat_${k}_${c}_`, go = `roam_${k}_${c}_`, x = Math.round(A.x), y = Math.round(A.y), blink = (t + A.ph) % 4.3 < .16;
  const land = () => footShadow(x, y, 8, 2, 0, .22);
  if (A.legs.length) {
    const L = A.legs[0];
    if (L.wet) { feetFlip(go + 'swim' + (Math.floor((t + A.ph) * 3) % 2), x, y, A.flip); return; }
    if (!L.base && k !== 'owl') land();
    roamStep(k, c, x, y, A.flip, t + A.ph, A.run, Math.max(.6, A.air));
    return;
  }
  const d = A.p.do, joy = A.joy > t;
  if (d === 'fly') { feetFlip(go + 'go' + (Math.floor((t + A.ph) * 5) % 2), x, y - Math.round(A.air), A.flip); return; }
  if (d === 'slide') { feetFlip(go + 'float0', x, y + 3, true); return; }
  if (d === 'swim' || d === 'float') {
    const f = Math.floor((t + A.ph) * 1.1) % 2, bob = Math.round(Math.sin(t * 1.2 + A.ph) * .8);
    feetFlip(go + (d === 'swim' ? 'swim' : 'float') + f, x, y + bob, A.flip);
    if (d === 'float' && famAsleep(k)) fSleepy(x + (A.flip ? -8 : 8), y - 8, A.ph / 9);
    return;
  }
  if (d === 'peek') {                                                     // ears, eyes, a good look round, and gone
    const q = (t - A.t + A.ph) % 6.5, h = (Z.sprites[sit + 'open'] || [0, 0, 0, 20])[3];
    const rows = q < .8 ? 0 : q < 1.1 ? 8 : q < 2.2 ? 8 + (blink ? 1 : 0) : q < 2.5 ? 14 : q < 5.4 ? h : q < 5.7 ? 12 : q < 6 ? 5 : 0;
    fCut(sit + (joy ? 'joy' : blink ? 'closed' : 'open'), x, y, joy ? h : rows, A.flip);
    return;
  }
  if (!A.p.up && !A.p.base) land();
  if (d === 'sleep' && !joy) { feetFlip(sit + 'sleep', x, y, A.flip); fSleepy(x, y - 13, A.ph / 9); return; }
  if (d === 'graze' && !joy) { const up = (t + A.ph) % 7 < 1.6; feetFlip(go + (up ? 'go0' : 'graze'), x, y, A.flip); return; }
  if (d === 'look' && !joy) { feetFlip(go + 'go0', x, y, A.flip); return; }
  if (d === 'sniff' && !joy) { feetFlip(go + 'go0', x + Math.round(Math.sin(t * 7 + A.ph)), y, A.flip); return; }
  feetFlip(sit + (joy ? 'joy' : blink ? 'closed' : 'open'), x, y - (joy ? Math.round(Math.abs(Math.sin(t * 8)) * 3) : 0), A.flip);
}
const fBase = A => A.legs.length ? (A.K.kind === 'owl' ? 900 : A.legs[0].base || A.y) : A.p.fly ? 900 : A.p.base || A.y;
const _wildItemsField = wildItems;
wildItems = function (items, t) {
  _wildItemsField(items, t);
  if (!save || !here() || !fieldArt(Z)) return;
  const at = hiding && (FD.list.find(A => A.K.id === hiding) || {});            // she's down beside one: it's drawn close up, and nobody stands in front of it
  for (const A of FD.list) if (inView(A.x, A.y - 12, 40) && !(at && (A.K.id === hiding || (Math.abs(A.x - at.x) < 24 && A.y > at.y - 6 && A.y < at.y + 24)))) items.push([fBase(A), () => wearer(A.K.id, () => fDraw(A, t))]);
  const p = props.find(p => p.basket), n = fieldFinds();
  if (p) {
    p.sprite = p.basket[n > 7 ? 2 : n ? 1 : 0];
    if (n) items.push([p.base + .5, () => glint(p.x + 8 + Math.floor(t * .6) * 7 % 13, p.y + 7 + Math.floor(t * .6) * 5 % 6, (t * .6) % 1)]);
  }
};

// ------------------------------------------------------------------ sitting with one of them, and calling them over
const fIn = K => FD.list.find(A => A.K.id === K.id);
const fieldAt = K => { const A = fIn(K); return A ? [A.x, A.y] : null; };
// where to stand by it: beside it on the grass, or as near as she can get
function fBeside(A) {
  const s = witch.x < A.x ? -1 : 1;
  for (const [dx, dy] of [[17 * s, 3], [-17 * s, 3], [13 * s, 9], [-13 * s, 9], [0, 15]]) if (free(A.x + dx, A.y + dy)) return [A.x + dx, A.y + dy];
  return nearestFree(A.x, A.y + 8) || [witch.x, witch.y];
}
function fSit(A) {
  if (!A || modal() || MG) return;
  faceToward(witch, A.x - witch.x, A.y - 10 - witch.y);
  A.held = G.t + 2; A.joy = G.t + 1.2;
  setTimeoutGame(() => { if (!modal() && !MG && here() && A.K.name) sitWith(A.K.id); }, .35);
}
const GATE_THINGS = [[216, 632], [325, 634]];                            // the book and the basket: a tap on one of these is for it, whoever's sat in front
function fieldTap(x, y) {
  if (!save || !here() || G.busy || !FD.list.length || GATE_THINGS.some(([a, b]) => Math.abs(x - a) < 13 && y > b - 19 && y < b + 12)) return false;
  let hit = null, bd = 15;
  for (const A of FD.list) { const d = Math.hypot(x - A.x, y - (A.y - 9 - (A.air || 0))) - (A.legs.length ? 9 : 0); if (d < bd && !A.leaving) { bd = d; hit = A; } }      // a running one's easier to catch than it looks
  if (!hit) return false;
  if (hit.legs.length && hit.K.kind !== 'owl' && !hit.legs[0].wet && !hit.legs[0].base && free(hit.x, hit.y)) { hit.legs = []; hit.p = {x: hit.x, y: hit.y, do: 'sit', s: 9}; hit.then = null; }      // it's stopped to see what she wants
  hit.until = Math.max(hit.until, G.t + 14);
  if (Math.hypot(witch.x - hit.x, witch.y - hit.y) < 26 || !walkTo(...fBeside(hit), () => fSit(hit))) fSit(hit);
  return true;
}
// the gate itself, on the ranch's side: through it, or what's the matter with it
function gateTap(x, y) {
  const [gx, gy] = GATE_AT;
  if (!save || Z.id !== 'home' || !zones.wanderfield || Math.abs(x - gx) > 20 || y < 0 || y > gy + 8) return false;
  if (fieldOpen()) walkTo(gx, 34); else walkTo(gx, gy + 14, () => { witch.dir = 'up'; say(GATE_LINE, 4.5); });
  return true;
}
const _wildTapField = wildTap;
// and next door, the two oaks over the road: a tap anywhere on them walks her into Whisperwood
function oaksTap(x, y) {
  if (G.zone !== 'home' || Math.abs(x - 495) > 52 || y > 84) return false;
  walkTo(495, 34);
  return true;
}
wildTap = function (x, y) { return fieldTap(x, y) || gateTap(x, y) || oaksTap(x, y) || _wildTapField(x, y); };
// here it comes, as fast as it can go
function fCome(K, then) {
  let A = fIn(K);
  if (!A) {                                                               // not out today, till now: up the trail it comes
    A = fNew(K);
    if (A.p.slot) delete FD.slots[A.p.slot];
    const far = [[268, 420], [190, 480], [380, 520], [270, 300], [172, 380], [350, 250]].map(p => nearestFree(p[0], p[1])).filter(Boolean).sort((a, b) => Math.abs(Math.hypot(a[0] - witch.x, a[1] - witch.y) - 190) - Math.abs(Math.hypot(b[0] - witch.x, b[1] - witch.y) - 190))[0];
    A.x = far[0]; A.y = far[1]; A.p = {x: A.x, y: A.y, do: 'sit', s: 1};
    FD.list.push(A);
  }
  const s = witch.x < A.x ? 1 : -1, clear = p => free(p[0], p[1]) && GATE_THINGS.every(([a, b]) => Math.hypot(a - p[0], b + 6 - p[1]) > 24) && [pup, tag].every(d => !d || d === tag && !tag.on || Math.hypot(d.x - p[0], d.y - p[1]) > 15),
    to = [[20 * s, 3], [-20 * s, 3], [32 * s, 5], [-32 * s, 5], [15 * s, 17], [-15 * s, 17], [0, 20]].map(([a, b]) => [witch.x + a, witch.y + b]).find(clear) || nearestFree(witch.x + 16, witch.y) || [witch.x, witch.y];
  fGo(A, {x: to[0], y: to[1], do: 'sit', s: 22}, K.kind === 'hedgehog' ? 5 : 2.4);
  A.then = () => { A.flip = false; A.joy = G.t + 1.6; heartsAt(A.x, A.y - 24); FAMVOICE(K); if (then) then(A); };
  return A;
}
const FAMVOICE = K => (say1[VOICE_OF[K.kind]] || say1.squeak)();

// ------------------------------------------------------------------ home to the ranch, and back again
const ranchRoom = () => FIELD_ROOM + (builtKinds().has('paddock') ? PADDOCK_ROOM : 0);        // the paddock's grass, once there is one
const grownName = K => K.name || 'It';
function comeHome(K, quiet) {
  if (K.where === 'barn') return;
  if (atRanch().length >= ranchRoom()) {
    if (!roomFor('paddock') || save.squeeze) { swapSheet(K); return; }
    K.where = 'barn'; K.came = 1; save.squeeze = K.id; persist();         // the woods will see to it, as soon as she's home (homecoming.js)
    if (here()) { const A = fIn(K); if (A) FD.list = FD.list.filter(B => B !== A); }
    rxSound('chime');
    if (!quiet) toast(`${K.name} is coming home!`, 'The barnyard’s full, but something’s stirring in the woods by the ranch…', kinIcon(K));
    return;
  }
  K.where = 'barn'; K.came = 1; persist();
  if (here()) {
    const A = fIn(K);
    if (A) { A.leaving = 1; fGo(A, {x: Z.exits[0].box[0] + 14, y: Z.size[1] - 6, do: 'sit', s: 1}, K.kind === 'hedgehog' ? 5 : 2.2); A.then = () => { FD.list = FD.list.filter(B => B !== A); }; A.joy = G.t + 1; }
  } else if (Z.id === 'home') walkHome();
  rxSound('chime');
  if (!quiet) toast(`${K.name} is coming home!`, 'In the barnyard by day, and tucked up in the hay at night. Pop by whenever you like.', kinIcon(K));
}
function runFree(K, quiet) {
  if (K.where !== 'barn') return;
  const p = kinPos(K);
  K.where = 'field'; delete K.came; persist();
  if (Z.id === 'home' && !night()) famWalk(K, p, FIELD_GATE);
  if (here()) FD.list.push(fNew(K));
  if (!quiet) toast(`Off you go, ${K.name}!`, 'Back to Wanderfield, to tell the others all about it. You can ask it home again any time.', kinIcon(K));
}
// whoever she's asked home comes through the gate the next time she's there to see it
function walkHome() {
  let i = 0;
  for (const K of atRanch()) if (K.came && K.id !== save.squeeze) {
    delete K.came;
    if (night()) continue;
    famWalk(K, FIELD_GATE, kinPos(K), {home: true, delay: .6 + i++ * .8});
  }
  if (i) persist();
}
function swapSheet(K) {
  openSheet('fieldswap', 'A full house', 'ck_home', `<p class="lede">${atRanch().length} is a houseful! Who’d like a run in Wanderfield, so ${K.name} can come home?</p><div class="fbook">` + atRanch().map(B => fTile(B)).join('') + '</div>');
  $('#sheet-body').querySelectorAll('[data-kin]').forEach(el => el.addEventListener('click', () => {
    const B = kinOf(el.dataset.kin);
    closeSheet();
    runFree(B, true); comeHome(K, true);
    toast(`${K.name} is coming home!`, `And ${B.name} is off to Wanderfield, for a good long run. You can swap them back whenever you like.`, kinIcon(K));
  }));
}
// on its own screen (cuddle.js): the last button, for the grown ones
const _famNewsField = famNews;
famNews = function (w) {
  const K = w.kin;
  if (K && K.role === 'grown' && fieldOpen() && !save.tut.comehome) { save.tut.comehome = 1; return K.where === 'barn' ? `${K.name} lives here with you. If it’d like a run with the others, tap Roam.` : `${K.name} would live at the ranch with you, if you’d like. Just tap the little house.`; }
  return _famNewsField(w);
};
const kinMove = w => !w.kin || w.kin.role !== 'grown' || !fieldOpen() ? null : w.kin.where === 'barn' ? {k: 'move', label: 'Roam', icon: 'ck_wave', go: true} : w.kin.where === 'field' ? {k: 'move', label: 'Home', icon: 'ck_home', go: true} : null;
const moveKin = K => K.where === 'barn' ? runFree(K) : comeHome(K);

// ------------------------------------------------------------------ the book by the gate
document.head.insertAdjacentHTML('beforeend', '<style>' +
  '.fbook { display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 8px; margin: 8px 0 14px; }' +
  '.fbook button { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; min-height: 84px; padding: 8px 4px 7px; background: var(--paper); border: 2px solid var(--line, #d9c3a5); border-radius: 12px; color: inherit; font: 500 13px/16px Nunito, system-ui, sans-serif; cursor: pointer; }' +
  '.fbook button:active { transform: translateY(1px); }' +
  '.fbook button small { font-size: 12px; line-height: 13px; opacity: .72; }' +
  '.fbook .tag { position: absolute; top: -6px; right: -4px; }' +
  '.fkinds { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 4px; }' +
  '.fkinds .chip.on { background: #f6c6d6; border-color: var(--ink); }' +
  '</style>');
const fTile = K => `<button type="button" data-kin="${K.id}">${K.where === 'field' && dayNum() - (K.left || 0) < 2 ? '<span class="tag new">New</span>' : ''}${fitImg(kinIcon(K), 48, 42)}<span>${K.name}</span><small>${coatOf(K.kind, K.coat).name}</small></button>`;
function openFieldBook(tab) {
  const all = grownAll(), kinds = FAM_KINDS.filter(k => all.some(K => K.kind === k)), n = inField().length;
  tab = kinds.includes(tab) ? tab : null;
  FD.tab = tab;
  const list = (tab ? all.filter(K => K.kind === tab) : all).slice().sort((a, b) => (b.left || 0) - (a.left || 0) || a.name.localeCompare(b.name)), next = FIELD_STEPS.find(s => all.length < s);
  const block = (t, l) => l.length ? `${t ? `<h4>${t}</h4>` : ''}<div class="fbook">${l.map(fTile).join('')}</div>` : '';
  openSheet('fieldbook', 'Everyone in Wanderfield', 'book',
    `<p class="lede">${n && save.tut.fpage ? (here() ? 'Tap a name, and it’ll come running.' : 'Tap a name to ask it home to the ranch.') : 'On the first page, in Hazel’s handwriting: “For everyone who goes through this gate. You’re not gone. You’re only just down the path.”'}</p>` +
    (kinds.length > 1 ? `<div class="fkinds"><button class="chip${tab ? '' : ' on'}" data-tab="">All ${all.length}</button>${kinds.map(k => `<button class="chip${tab === k ? ' on' : ''}" data-tab="${k}">${KIN_PLURAL[k]} ${all.filter(K => K.kind === k).length}</button>`).join('')}</div>` : '') +
    block('', list.filter(K => K.where === 'field')) + block(`At the ranch <small>${atRanch().length} of ${ranchRoom()}</small>`, list.filter(K => K.where === 'barn')) + block('With friends in town', list.filter(K => K.where === 'town')) +
    `<p class="lede">${next ? `${all.length} grown up so far. At ${next}, ${next === 10 ? 'wildflowers' : next === 25 ? 'a bigger pond' : 'something in the trees'}${next === 50 ? '…' : '.'}` : `${all.length} of them, all grown up. Hazel would have cried.`}</p>`);
  const b = $('#sheet-body');
  b.querySelectorAll('[data-tab]').forEach(el => el.addEventListener('click', () => { save.tut.fpage = 1; openFieldBook(el.dataset.tab); }));
  b.querySelectorAll('[data-kin]').forEach(el => el.addEventListener('click', () => bookTap(kinOf(el.dataset.kin))));
}
function bookTap(K) {
  save.tut.fpage = 1;
  closeSheet();
  if (K.where === 'field' && here()) {
    toast(`${K.name}!`, oneOf(['You call, and two ears go up, a long way off.', 'Somebody heard that. Here it comes!', 'You don’t have to call twice.']), kinIcon(K));
    fCome(K, A => setTimeoutGame(() => { if (here() && Math.hypot(witch.x - A.x, witch.y - A.y) < 60) fSit(A); }, .5));
    return;
  }
  const at = K.where === 'field' ? 'Out in Wanderfield, running about with the others.' : K.where === 'barn' ? 'Lives at the ranch, with you.' : `Lives with ${FOLK[K.folk].name} in Bramblebrook, and is very spoilt.`;
  famCard({icon: kinIcon(K), kicker: `${coatOf(K.kind, K.coat).name} ${kinWord(K.kind)}`, title: K.name, text: `${at}${natureOf(K) ? ` It’s ${natureOf(K)} ${kinWord(K.kind)} in the valley.` : ''}`,
    btns: [...(K.where === 'town' ? [] : [{label: K.where === 'barn' ? 'Off to Wanderfield' : 'Come home', on: () => { famClose(); moveKin(K); }}]), {label: 'Lovely', ghost: K.where !== 'town', on: famClose}]});
}

// ------------------------------------------------------------------ the basket by the gate
const FOUND_BY = {
  fox: [['acorn', 4], ['daisy', 3], ['shiny', 1]], bunny: [['daisy', 4], ['clover', 1], ['poppy', 3]], hedgehog: [['mushroom', 3], ['porcini', 2], ['acorn', 3]], redpanda: [['pinecone', 4], ['apple', 3], ['plum', 2]],
  fawn: [['bluebell', 4], ['mint', 3], ['berries', 3]], owl: [['feather', 4], ['pinecone', 2], ['owlfeather', 1]], otter: [['seashell', 4], ['seaglass', 1], ['mint', 2]],
};
const fieldFinds = () => save && save.field ? Object.values(save.field.finds).reduce((a, b) => a + b, 0) : 0;
// a few things a real day, more the more of them there are; it holds three days' worth, so nothing's lost by being busy
function fieldDay() {
  if (!fieldOpen()) return;
  const F = fieldS(), today = dayNum(), all = inField();
  if (F.day === null) { F.day = today - 1; }
  const days = Math.min(3, today - F.day);
  if (days <= 0 || !all.length) { if (today < F.day) F.day = today; return; }
  F.day = today;
  const each = Math.min(8, 1 + Math.round(Math.sqrt(all.length) * 1.1)), r = famRng(hashStr(dayKey() + 'basket' + all.length));
  for (let i = 0; i < days * each && fieldFinds() < each * 3; i++) {
    const K = pickOf(all, r), pool = FOUND_BY[K.kind];
    let w = r() * pool.reduce((a, e) => a + e[1], 0), item = pool[0][0];
    for (const [it, p] of pool) { if ((w -= p) < 0) { item = it; break; } }
    F.finds[item] = (F.finds[item] || 0) + 1; F.by[item] = K.name;
  }
  persist();
}
const aFew = (item, n) => n === 1 ? `${/^[aeiou]/i.test(ITEMS[item].name) ? 'an' : 'a'} ${lc(ITEMS[item].name)}` : `${n} ${lc(ITEMS[item].plural)}`;
function basketTake() {
  const F = fieldS(), list = Object.entries(F.finds).filter(([, n]) => n > 0);
  if (!list.length) { say(inField().length ? 'Empty, for now. They’ll have found you something new by tomorrow.' : 'An empty basket, with a ribbon on it.', 3); return; }
  const [bx, by] = Z.basket, best = list.slice().sort((a, b) => (SELL[b[0]] || 0) - (SELL[a[0]] || 0))[0];
  list.forEach(([item, n], i) => { gain(item, n); if (i < 6) for (let k = 0; k < Math.min(2, n); k++) flyToBag(ITEMS[item].icon, bx - 8 + i * 4, by - 24, i * .1 + k * .06); });
  toast('A present from the field', `${cap(listAnd(list.map(([i, n]) => aFew(i, n))))}.${F.by[best[0]] ? ` ${F.by[best[0]]} found the ${lc(itemName(best[0], best[1]))}.` : ''}`, ITEMS[best[0]].icon);
  rxSound('chime');
  F.finds = {}; F.by = {}; persist();
}
const _lookAtField = lookAt;
lookAt = function (s) {
  if (s.id === 'fieldbook') { openFieldBook(); return; }
  if (s.id === 'fieldbasket') { basketTake(); return; }
  _lookAtField(s);
};

// ------------------------------------------------------------------ now and then, a note tied to the book
const ASKERS = ['theo', 'pearl', 'june', 'ada', 'rosie', 'basil', 'bram', 'felix', 'mari'];
const ASK_LINE = {
  theo: 'I can see %n through the gate and we are ALREADY best friends. Can %n come and live at mine? Mum says yes if you say yes.',
  pearl: 'I have been reading to %n over the gate on Tuesdays, dear. There’s a window seat here with nobody in it.',
  june: '%n keeps falling asleep in my flower cart. I wouldn’t mind if it were every day.',
  ada: 'Theo talks of nothing but %n. I’ve got a spare basket and a soft heart, if you’ve one to spare.',
  rosie: 'The bakery’s warm all night, and %n does like a crumb. Might we?',
  basil: 'I have painted %n eleven times from memory. I would so love a sitter who sits.',
  bram: 'Boat’s quiet. %n’d be good company. No fuss if not.',
  felix: 'The store could use somebody on the counter with a kind face. I thought of %n. Within reason.',
  mari: 'I’ve room at the clinic for one with a gentle way about it, for the frightened ones. %n would be perfect.',
};
const ASK_GIFT = {theo: ['shiny', 1], pearl: ['honey', 2], june: ['seed_starlily', 1], ada: ['apple', 3], rosie: ['pie', 1], basil: [null, 120], bram: ['minnow', 3], felix: [null, 150], mari: ['seed_moonbloom', 2]};
const ASK_THANKS = {
  theo: 'Theo hugged it so hard it squeaked. There’s a marble from his treasure tin for you.', pearl: 'Pearl had a tiny scarf ready. Two jars of honey, for you.',
  june: 'June’s given it the good cushion. She sent a star lily seed, her rarest.', ada: 'Ada pretends it’s Theo’s idea. A bag of apples, for your trouble.',
  rosie: 'It’s official taster now. A warm pie, fresh from the oven.', basil: 'He’s painted it twice already. He insisted on paying you for the first one.',
  bram: 'Bram didn’t say much, but he’s smiling. A few minnows, wrapped in newspaper.', felix: 'It’s asleep on the till. Felix insists on paying you.', mari: 'It’s sitting with a poorly kitten already. Moonbloom seeds, from the clinic garden.',
};
function askNote() {
  const F = fieldS(), today = dayNum(), out = inField();
  if (F.ask === null) { F.ask = today + 2; persist(); return false; }
  if (today < F.ask || out.length < 8 || !rescued('fox')) return false;
  const who = ASKERS.filter(k => FOLK[k] && save.folk && save.folk[k] && save.folk[k].met);
  if (!who.length) return false;
  const folk = who[(famS().adopt || 0) % who.length], twins = K => out.filter(B => B.kind === K.kind && B.coat === K.coat).length;
  const K = out.slice().sort((a, b) => twins(b) - twins(a) || trustOf(a.id).pts - trustOf(b.id).pts)[0];         // one with a twin or two, that she's sat with least
  F.ask = today + 4; persist();
  famCard({icon: kinIcon(K), kicker: 'A note, tied to the book', title: `From ${FOLK[folk].name}`, stay: true, text: ASK_LINE[folk].replace(/%n/g, K.name),
    btns: [{label: `${K.name} stays here`, on: () => { famClose(); say(`${K.name} rolls over in the grass. That’s settled, then.`, 3.4); }},
      {label: `A home with ${FOLK[folk].name}`, ghost: true, on: () => {
        const [item, n] = ASK_GIFT[folk];
        famClose();
        K.where = 'town'; K.folk = folk; famS().adopt = (famS().adopt || 0) + 1; friend(folk).pts += 6;
        if (item) gain(item, n); else coins(n);
        persist();
        toast(`${K.name} goes home with ${FOLK[folk].name}`, ASK_THANKS[folk], kinIcon(K));
      }}]});
  return true;
}

// ------------------------------------------------------------------ coming in: somebody's been waiting
const _zoneEnteredField = zoneEntered;
zoneEntered = function (id) {
  _zoneEnteredField(id);
  if (!save || G.intro) return;
  if (id === 'home') walkHome();
  if (id !== 'wanderfield') return;
  fieldS().open = 1;
  if (!fieldArt(Z)) return;
  fieldDay(); fieldFill();
  FD.near = G.t + 14; FD.acc = 1;
};
function fieldHello() {
  const F = fieldS(), out = FD.list.filter(A => !A.leaving).map(A => A.K);
  if (F.hi !== dayKey() && out.length) {                                  // the first time each day, one of them comes to meet her
    const first = F.hi === null, K = out.slice().sort((a, b) => (dayNum() - (b.left || 0) < 1) - (dayNum() - (a.left || 0) < 1) || trustOf(b.id).pts - trustOf(a.id).pts || (b.at - a.at))[0];
    F.hi = dayKey(); persist();
    fCome(K, () => say(first ? `${K.name}! You found the way.` : oneOf([`${K.name}! Were you waiting for me?`, `Hello, ${K.name}! Look how big you are.`, `${K.name} got here first. Everyone else is pretending not to mind.`]), 3.2));
    return;
  }
  const st = fieldStage();
  if (st > (F.stage || 0) && zones.wanderfield.stage === st) { F.stage = st; persist(); const [a, b, c] = FIELD_NEWS[st]; toast(a, b, c); rxSound('sparkle'); return; }
  if (askNote()) return;
  // stand still a while, and somebody comes to sit with her
  if (G.t > FD.near && witch.still > 2.5 && !night()) {
    FD.near = G.t + 24;
    const A = FD.list.filter(A => !A.legs.length && !A.p.wet && !A.p.slot && A.K.kind !== 'owl' && !famAsleep(A.K.kind)).map(A => [Math.hypot(A.x - witch.x, A.y - witch.y), A]).filter(([d]) => d > 34 && d < 150).sort((a, b) => a[0] - b[0])[0];
    if (A) fCome(A[1].K);
  }
}
const _ranchTickField = ranchTick;
ranchTick = function (dt) {
  _ranchTickField(dt);
  if (!save || G.intro || !zones.wanderfield) return;
  if (here() && fieldArt(Z)) {
    if (fieldLayer()) {                                                   // its new flowers came in while she was standing there
      const zs = zones.wanderfield;
      ground = zs.ground; props = zs.props; solid = zs.solid; snowPlace(xmSnowy());
      trees = props.filter(p => p.fade && !p.petals); blossoms = props.filter(p => p.petals);
      if (!free(witch.x, witch.y)) { const p = nearestFree(witch.x, witch.y); if (p) [witch.x, witch.y] = p; }
      FD.day = null;
    }
    fieldTickIn(Math.min(dt, .1));
  }
  if ((FD.acc -= dt) > 0) return;
  FD.acc = .6;
  if (fieldOpen() && !here()) fieldLayer();                               // so it's ready before she gets there
  if (fieldOpen()) fieldDay();
  for (const K of kinAll()) if (K.where === 'wild') K.where = 'field';          // a game from before: nobody's ever gone
  const calm = !modal() && !MG && !G.busy && !G.fade && !G.sleeping && !uiOn('#toast') && !G.camFocus && !G.talk && G.t > (G.calm || 0) && AW.since === null;
  if (!calm) return;
  if (!fieldOpen() && G.zone === 'home' && !night() && inField().some(K => K.name)) { gateScene(inField().find(K => K.name)); return; }
  if (here() && G.t - G.enteredAt > .8) fieldHello();
};
// they stay up the trail from whatever she's up to
const _hintForField = hintFor;
hintFor = function () {
  if (here()) return ['Tap anyone to sit with them.<br>The book by the gate has every name.'];
  return _hintForField();
};

// ------------------------------------------------------------------ the arrow, the welcome-back card, the lessons, the map
AREA_IDEA.wanderfield = ['Visit Wanderfield', 'Through the woven gate at the top of the ranch, just past the bee hive.'];
const _newIdeasField = newIdeas;
newIdeas = function () {
  const out = _newIdeasField();
  if (fieldOpen() && !visitedOf().wanderfield && inField().length) { const K = inField()[0]; out.unshift({key: 'go:wanderfield', icon: kinIcon(K), text: `See ${K.name} in Wanderfield`, zone: 'wanderfield', at: null, plain: AREA_IDEA.wanderfield[1]}); }
  return out;
};
const _readyIdeasField = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasField(), n = fieldFinds();
  if (n > 2 && fieldOpen() && visitedOf().wanderfield && nxReach('wanderfield')) out.push({key: 'field:basket', icon: 'nest', text: 'Presents in the field basket', zone: 'wanderfield', at: () => zones.wanderfield.Z.basket.slice(0, 2), plain: 'They’ve left you what they found, in the basket just inside the gate of Wanderfield. One tap, and it’s all yours.'});
  return out;
};
AWAY_NEWS.splice(5, 0, () => { fieldDay(); const n = fieldFinds(); return n > 4 && visitedOf().wanderfield ? {key: 'field:basket', icon: 'nest', text: 'The field basket’s full', small: 'They’ve been finding you things in Wanderfield'} : null; });
LESSONS.push({k: 'field', pic: 'nest', t: 'Wanderfield', say: 'Everyone you’ve raised lives here now. Tap one to sit with it, or tap the book and call a name.', at: () => Z.book && [Z.book[0], Z.book[1] - 30], secs: 10, max: 2,
  when: () => here() && G.t - G.enteredAt > 7 && idleFor(.8), done: () => !!save.tut.comehome});
LESSONS.push({k: 'fbasket', pic: 'nest', t: 'The basket', say: 'They leave what they find in here. Tap it, and it’s all yours.', at: () => Z.basket && [Z.basket[0], Z.basket[1] - 26], secs: 9, max: 1,
  when: () => here() && fieldFinds() > 0 && G.t - G.enteredAt > 18 && idleFor(.8), done: () => fieldFinds() === 0 && fieldS().hi !== null && here()});
MAP_PLACES.splice(3, 0, {zone: 'wanderfield', entry: 'gate', at: [135, 87], box: [116, 72, 156, 118]});
const _placeLockField = placeLock;
placeLock = function (p) {
  if (p.zone === 'wanderfield' && !fieldOpen()) return 'There’s an old gate at the top of the ranch, grown shut with ivy. It’ll open when somebody little gets big enough to need it.';
  return _placeLockField(p);
};
