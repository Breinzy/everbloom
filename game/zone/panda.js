'use strict';
// The red panda: a clear way down (animal_rescue.md, Mistpine Ridge), on a screen
// of its own (closeup.js). It's up the old pine, and the branches under it are
// thick with what the wind's blown into them: cones, maple leaves, golden ginkgo
// leaves, berries, blossom and little purple caps, nine to a branch, some tucked
// behind others. She picks them three of a kind, like a hand of rummy: tap one and
// it drops into her basket (five places), and three alike are swept away. Only
// what's in front can be picked; what's behind it shows, a little in the shade, so
// she can plan. Basket full? Tap something in it and it goes back where it was, so
// there's nothing she can do that she can't undo. A branch cleared, and the panda
// climbs down onto it; all three and it's on the ground. Then the ridge again: she
// holds out the blanket, it steps neatly past it and curls up beside Pika. At home,
// now and then, Pika trots over and naps back to back with it at the foot of its perch.
// Help, quietly: a basket that's filled up twice, and the next three worth picking gleam.
// If what's left could never be matched with five places (rare), a gust deals it again.
// save.rx.redpanda: {bits: what's where (a letter each, 27), gone: the ones swept
// away, by place}, kept at every three. What's in the basket goes back to the tree.
// Loaded after rescues.js; shares the page's globals.

// ------------------------------------------------------------------ the scene, from the zone's marks
// perch: where it sits on each bough, top one first (tools/art/world/ridge.py)
function pdLay() {
  const r = R('redpanda');
  if (!r || !r.steps) return null;
  if (r._lay) return r._lay;
  const [tx, ty] = r.trunk, low = r.steps[r.steps.length - 1];
  const L = {
    perch: [r.bough].concat(r.steps).map(([x, y], i) => [x + (i ? 4 : 0), y]),
    land: [low[0] + 8, ty + 3],          // the needle bed under the lowest bough
    moss: [tx + 12, ty + 32],            // the moss, on the grass beside her
    tuss: [tx + 36, ty + 54],            // the long grass, down the slope
  };
  L.pikaSet = [L.moss[0], L.moss[1] + 1];
  L.curl = [L.moss[0] + 17, L.moss[1] + 2];
  return (r._lay = L);
}

// ------------------------------------------------------------------ what's in the branches
// Close up: three branches, each with five places at the back and four in front of
// them, a front one over two back ones. A place: {x, base, row, back, over: [the
// front places that cover it]}. Places 0-8 are the top branch's, and so on down.
const PD_CU = {w: 96, h: 124, bg: 'cu_pine', place: 'The Old Pine', perch: [[48, 26], [48, 53], [48, 80], [48, 104]], trayY: 105};
const PD_KINDS = {c: 'cone', m: 'maple', g: 'ginkgo', b: 'berry', p: 'bloom', v: 'cap'}, PD_SLOTS = 5;
const PD_AT = [];
for (const [row, base] of [52, 79, 105].entries()) {
  const n = PD_AT.length;
  for (let i = 0; i < 5; i++) PD_AT.push({x: 14 + i * 17, base: base - 8, row, back: true, over: [i - 1, i].filter(j => j >= 0 && j < 4).map(j => n + 5 + j)});
  for (let i = 0; i < 4; i++) PD_AT.push({x: 22 + i * 17, base, row, back: false, over: []});
}
const PD = () => W_.redpanda || (W_.redpanda = {bits: '', gone: new Set(), tray: [], fly: {}, pops: [], nudge: {}, full: 0, fulls: 0, lit: [], hop: null, level: 0, look: null, joyT: -9, flickAt: -9, ending: null});
const pdShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Dealt by taking it apart: three that could be picked just then are given a kind,
// and taken off, till it's bare. So there's always a way through.
function pdDeal(places, kinds) {
  const left = new Set(places), out = {};
  while (left.size) {
    const kind = kinds.pop();
    for (let i = 0; i < 3; i++) {
      const open = [...left].filter(p => !PD_AT[p].over.some(q => left.has(q))), p = open[Math.floor(Math.random() * open.length)];
      out[p] = kind; left.delete(p);
    }
  }
  return out;
}
function pdNew() {
  const ks = pdShuffle(Object.keys(PD_KINDS)), d = pdDeal(PD_AT.map((_, i) => i), pdShuffle(ks.concat(ks.slice(0, 3))));
  return PD_AT.map((_, i) => d[i]).join('');
}
// what's kept, if it's sound: 27 of the six kinds, and whole threes gone
function pdSaved() {
  const s = (save && save.rx && save.rx.redpanda) || {}, gone = Array.isArray(s.gone) ? s.gone.filter(i => PD_AT[i]) : [];
  if (typeof s.bits !== 'string' || !/^[cmgbpv]{27}$/.test(s.bits)) return null;
  const n = {};
  for (const i of new Set(gone)) n[s.bits[i]] = (n[s.bits[i]] || 0) + 1;
  return {bits: s.bits, gone: Object.values(n).every(v => v % 3 === 0) ? gone : []};
}
// how far down it's got: a branch for each one cleared, from the top
function pdLevel(gone) { let l = 0; while (l < 3 && PD_AT.every((p, i) => p.row !== l || gone.has(i))) l++; return l; }
const pdLoad = st => st.tray.filter(i => !st.gone.has(i));                 // what's in the basket (a three on its way out doesn't count)
const pdOn = (st, i) => !st.gone.has(i) && !st.tray.includes(i);
const pdFree = (st, i) => pdOn(st, i) && !PD_AT[i].over.some(j => pdOn(st, j));
// The three that take the fewest picks from here (counting what's in the basket, and
// whatever's in front of them): {need: the picks, first to last}, or null if the
// basket can't hold it
function pdWay(st) {
  let best = null;
  for (const k of Object.keys(PD_KINDS)) {
    const have = pdLoad(st).filter(i => st.bits[i] === k).length, on = PD_AT.map((_, i) => i).filter(i => pdOn(st, i) && st.bits[i] === k), want = 3 - have;
    if (on.length < want) continue;
    const cost = i => PD_AT[i].over.filter(j => pdOn(st, j)), pick = (from, got) => {
      if (got.length === want) {
        const need = new Set();
        for (const i of got) { for (const j of cost(i)) need.add(j); need.add(i); }
        if (pdLoad(st).length + need.size <= PD_SLOTS && (!best || need.size < best.length)) best = [...need];
        return;
      }
      for (let a = from; a < on.length; a++) pick(a + 1, got.concat(on[a]));
    };
    pick(0, []);
  }
  return best;
}

// ------------------------------------------------------------------ playing it
const PD_HOW = 'Clear the branches so it can climb down! Pick three that match.';
function pandaGame() {
  if (!rxArt() || !pdLay() || !cuReady()) { setTimeoutGame(() => { if (!MG && Z.id === 'ridge' && !rescued('redpanda')) pandaGame(); }, .3); return; }
  let s = pdSaved();
  if (!s) { s = {bits: pdNew(), gone: []}; (save.rx || (save.rx = {})).redpanda = s; persist(); }
  const st = PD();
  Object.assign(st, {bits: s.bits, gone: new Set(s.gone), tray: [], fly: {}, pops: [], nudge: {}, full: 0, fulls: 0, lit: [], hop: null, look: null, joyT: -9, flickAt: -9, ending: null});
  st.level = pdLevel(st.gone);
  mgStart({k: 'redpanda', how: PD_HOW, pips: false, cu: PD_CU, tap: pandaTap, items: pandaItems, fx: pandaFx,
    abort() { const s = W_.redpanda; delete W_.redpanda; if (s && s.ending) rescueCard(); },   // (it's down already: the card, then)
  });
  if (st.level >= 3) pandaDown();                                  // (a reload just as the last three went)
}
const pdSlotXY = n => [PD_CU.w / 2 - 34 + n * 17, PD_CU.trayY + 16];
function pandaTap(x, y) {
  const st = PD();
  if (st.ending) return;
  if (y > PD_CU.trayY - 1) {                                       // the basket: tap one and back it goes
    const n = Math.round((x - pdSlotXY(0)[0]) / 17), i = st.tray[n];
    if (i !== undefined && !st.gone.has(i) && Math.abs(x - pdSlotXY(n)[0]) < 9) pdPutBack(n);
    return;
  }
  let best = null;                                                 // in the branches: the front ones first
  PD_AT.forEach((p, i) => {
    if (!pdOn(st, i)) return;
    const dx = Math.abs(x - p.x), dy = Math.abs(y - (p.base - 6));
    if (dx > 8.5 || dy > 8) return;
    const d = Math.hypot(dx, dy) + (p.back ? 5 : 0);
    if (!best || d < best[1]) best = [i, d];
  });
  if (!best) {
    const [px, py] = PD_CU.perch[st.level];
    if (near(x, y, [px, py - 10], 12)) { st.flickAt = G.t; rxSound('squeak', {k: .6}); heartsAt(px, py - 22, 1); }
    return;
  }
  pdPick(best[0]);
}
function pdPick(i) {
  const st = PD(), p = PD_AT[i];
  st.look = {dir: p.x < 48 ? 'l' : 'r', t: G.t};
  if (!pdFree(st, i)) {                                            // tucked behind: what's over it gives a shiver
    for (const j of p.over) if (pdOn(st, j)) st.nudge[j] = G.t;
    rxSound('rustle', {k: .5});
    cuHint('That one’s tucked behind. Pick what’s in front of it first.', 2.6);
    return;
  }
  if (pdLoad(st).length >= PD_SLOTS) {
    st.full = G.t; st.flickAt = G.t; rxSound('knock', {k: .5});
    cuHint('Your basket’s full! Tap something in it to put it back.', 3);
    return;
  }
  // in beside its own kind, if there's one
  const kind = st.bits[i], last = st.tray.map(j => st.bits[j]).lastIndexOf(kind), at = last < 0 ? st.tray.length : last + 1;
  st.tray.splice(at, 0, i);
  st.fly[i] = {t0: G.t, from: [p.x, p.base]};
  st.lit = st.lit.filter(j => j !== i);
  rxSound('pop', {k: .7});
  const three = pdLoad(st).filter(j => st.bits[j] === kind);
  if (three.length === 3) { pdThree(three); return; }
  if (pdLoad(st).length >= PD_SLOTS) {                             // full, and nothing matches
    st.fulls++; mgMiss();
    cuHint('Your basket’s full! Tap something in it to put it back.', 3);
  }
}
function pdPutBack(n) {
  const st = PD(), i = st.tray[n], [sx, sy] = pdSlotXY(n);
  st.tray.splice(n, 1);
  st.fly[i] = {t0: G.t, from: [sx, sy]};
  rxSound('rustle', {k: .6});
  pdGleam();
}
// the basket's filled up a couple of times: the next three to go for gleam
function pdGleam() { const st = PD(); if (st.fulls >= 2) st.lit = pdWay(st) || []; }
// three of a kind: swept away, and kept; a branch bare and down it comes
function pdThree(three) {
  const st = PD(), kind = st.bits[three[0]], xs = three.map(i => pdSlotXY(st.tray.indexOf(i)));
  for (const i of three) st.gone.add(i);
  rxKeep('redpanda', {bits: st.bits, gone: [...st.gone]});
  const done = 9 - Math.floor((27 - st.gone.size) / 3);
  setTimeoutGame(() => {
    if (!mgOn('redpanda')) return;
    st.tray = st.tray.filter(i => !three.includes(i));
    st.pops.push({t: G.t, kind, at: xs});
    rxSound('chime', {note: [72, 74, 76, 79, 81, 84, 86, 88, 91][Math.min(8, done - 1)]});
    st.joyT = G.t; st.fulls = 0; st.lit = [];
    const lv = pdLevel(st.gone);
    if (lv > st.level) {
      st.hop = {t0: G.t + .25, from: st.level, to: lv}; st.level = lv;
      setTimeoutGame(() => { if (mgOn('redpanda')) { const [x, y] = PD_CU.perch[lv]; heartsAt(x, y - 22, 2); rxSound('squeak', {k: .7}); } }, .9);
    }
    if (lv >= 3) { pandaDown(); return; }
    if (!st.tray.length && !pdWay(st)) pdGust();
  }, .3);
}
// (rare) nothing left that five places can match: the wind deals what's left again
function pdGust() {
  const st = PD(), left = PD_AT.map((_, i) => i).filter(i => !st.gone.has(i)), n = {}, kinds = [];
  for (const i of left) n[st.bits[i]] = (n[st.bits[i]] || 0) + 1;
  for (const [k, c] of Object.entries(n)) for (let j = 0; j < c / 3; j++) kinds.push(k);
  const d = pdDeal(left, pdShuffle(kinds));
  st.bits = [...st.bits].map((c, i) => d[i] || c).join('');
  rxKeep('redpanda', {bits: st.bits});
  for (const i of left) st.nudge[i] = G.t + PD_AT[i].x * .004;
  rxSound('swish');
  cuHint('A gust of wind! It’s shuffled what’s left.', 2.6);
}

// ------------------------------------------------------------------ down, and the blanket
// Home is saved first (rescue, later), with what it remembers. Close up, it's on the
// ground and pleased with itself; then the ridge again: she holds out the blanket,
// it steps neatly past it and curls up by Pika, and the card comes up.
function pandaDown() {
  const st = PD();
  if (st.ending || rescued('redpanda')) return;
  st.ending = {t: G.t, cu: true};
  (save.mem || (save.mem = {})).redpanda = {by: 'pika'};
  rescue('redpanda', true);
  cuHow('It’s down!'); cuHint('It’s down!', 9);
  const [px, py] = PD_CU.perch[3];
  setTimeoutGame(() => { if (mgOn('redpanda')) { st.joyT = G.t + 9; heartsAt(px, py - 24, 3); } }, 1.1);
  setTimeoutGame(() => {
    if (!W_.redpanda || W_.redpanda !== st || !mgOn('redpanda')) return;   // left another way (abort has put the card up)
    mgEnd(); G.busy = true;
    st.ending = {t: G.t - .4};
    witch.dir = 'side'; witch.flip = false; witch.anim = 'side_idle';     // turned to the tree, the blanket held out
    const L = pdLay(), pika = dogKey('blonde');
    if (pika) dogGo(pika, L.pikaSet, {speed: 70, pose: 'down_poise', face: [witch.x, witch.y]});
    rxSound('rustle', {x: witch.x, y: witch.y, k: .6});
    setTimeoutGame(() => {
      if (pika && pika.mg) dogPose(pika, 'down_sleep');
      heartsAt(L.curl[0] - 8, L.curl[1] - 20, 3);
      rxSound('chime', {note: 84}); setTimeoutGame(() => rxSound('chime', {note: 91}), .25);
      say(pika ? 'Oh! Right past the blanket, and curled up with Pika.' : 'Oh! Right past the blanket. That’ll do nicely.', 2.4);
    }, 3.4);
    setTimeoutGame(() => { G.busy = false; if (typeof dogsFree === 'function') dogsFree(); rescueCard(); }, 6.2);
    setTimeoutGame(() => { if (W_.redpanda === st) delete W_.redpanda; }, 10);
  }, 2.9);
}
const pdTreeBase = () => { const tree = props.find(q => q.sprite === 'old_pine'); return tree ? tree.base + 1 : pdLay().trunk[1] + 1; };
function pdEndItems(items, st, t) {
  const L = pdLay(), e = G.t - st.ending.t, P2 = L.perch[2];
  const at = [witch.x - 23, witch.y - 21], behind = [witch.x + 14, witch.y - 17];   // up to the blanket; round behind her
  if (e < 3.6) {                                                    // the blanket, held out to it
    const rise = Math.round(Math.max(0, 1 - e / .3) * 5);
    items.push([witch.y + .5, () => feet('blanket_held', witch.x - 12, witch.y - 9 + rise)]);
  }
  let x, y, hop = 0, name = 'panda_open', a = 1, sort;
  const go = (from, to, k) => [from[0] + (to[0] - from[0]) * ease(k), from[1] + (to[1] - from[1]) * ease(k)];
  if (e < .7) { [x, y] = P2; name = 'panda_look_r'; sort = pdTreeBase(); }
  else if (e < 1.7) {                                               // clambering down
    const k = (e - .7) / 1;
    x = P2[0] + (L.land[0] - P2[0]) * ease(k); y = P2[1] + (L.land[1] - P2[1]) * k;
    hop = Math.abs(Math.sin(k * Math.PI * 3)) * 3; sort = k < .7 ? pdTreeBase() : y;
  } else if (e < 2.3) {                                             // straight to the blanket…
    const k = (e - 1.7) / .6; [x, y] = go(L.land, at, k); hop = Math.abs(Math.sin(k * Math.PI * 3)) * 2;
  } else if (e < 2.8) { [x, y] = at; name = e < 2.55 ? 'panda_look_r' : 'panda_flick_r'; }   // …a look at it, a look at Pika…
  else if (e < 3.8) {                                               // …and neatly round it, behind her, to Pika
    const k = (e - 2.8) / 1, k1 = Math.min(1, k * 2), k2 = Math.max(0, k * 2 - 1);
    [x, y] = k < .5 ? go(at, behind, k1) : go(behind, L.curl, k2);
    hop = Math.abs(Math.sin(k * Math.PI * 5)) * 2; name = 'panda_joy';
  } else if (e < 8.6) { [x, y] = L.curl; name = 'panda_curl'; }
  else {                                                            // and off home
    const k = Math.min(1, (e - 8.6) / 1.5);
    x = L.curl[0] + k * 34; y = L.curl[1] + k * 6; hop = Math.abs(Math.sin(k * Math.PI * 4)) * 2; a = 1 - k; name = 'panda_joy';
  }
  if (a > 0) items.push([sort || y, () => feet(name, x, y - Math.round(hop), a)]);
}


// ------------------------------------------------------------------ drawing it, close up
function pdFace(st) {
  if (st.hop || G.t - st.joyT < 1) return 'panda_joy';
  const side = st.look && G.t - st.look.t < 1.6 ? st.look.dir : null;
  if (G.t - st.flickAt < .5) return 'panda_flick_' + (side || 'l');
  if (side) return 'panda_look_' + side;
  if (!st.gone.size) return 'panda_teary';
  return (G.t % 3.7) < .14 ? 'panda_closed' : 'panda_open';
}
// what's behind is in the shade: the same sprite, darkened once and kept
const PD_SHADE = {};
function pdBit(kind, x, base, shade, dy = 0) {
  const name = 'cu_bit_' + PD_KINDS[kind], r = Z.sprites[name];
  if (!r) return;
  const px = Math.round(x) - 6, py = base - r[3] + 1 + dy;
  if (!shade) { sprite(name, px, py); return; }
  let c = PD_SHADE[kind];
  if (!c) {
    c = PD_SHADE[kind] = document.createElement('canvas'); c.width = r[2]; c.height = r[3];
    const g = c.getContext('2d');
    g.drawImage(sheetOf(r), r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#9a94ac'; g.fillRect(0, 0, r[2], r[3]);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(sheetOf(r), r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
  }
  ctx.drawImage(c, Math.round(px * S) / S, Math.round(py * S) / S);
}
function pandaItems(items, t) {
  const st = PD();
  // the panda, on its branch or on its way down to the next
  let [x, y] = PD_CU.perch[st.level], sort = 0;
  const h = st.hop;
  if (h) {
    const k = Math.max(0, (G.t - h.t0) / (.6 * (h.to - h.from))), a = PD_CU.perch[h.from], b = PD_CU.perch[h.to];
    if (k >= 1) st.hop = null;
    else { y = a[1] + (b[1] - a[1]) * ease(k); x = a[0] + Math.round(Math.sin(k * Math.PI * 4 * (h.to - h.from)) * 2); }
  } else if (st.ending) y -= Math.round(Math.abs(Math.sin((G.t - st.ending.t) * 5)) * 4);
  items.push([sort, () => feet(pdFace(st), x, y)]);
  PD_AT.forEach((p, i) => {
    if (!pdOn(st, i)) return;
    const f = st.fly[i], shake = st.nudge[i] !== undefined && G.t > st.nudge[i] && G.t - st.nudge[i] < .4 ? Math.round(Math.sin(G.t * 45)) : 0;
    let px = p.x + shake, py = p.base;
    if (f) { const k = Math.min(1, (G.t - f.t0) / .26); if (k >= 1) delete st.fly[i]; else [px, py] = arc(f.from, [p.x, p.base], ease(k), 6); }
    items.push([(p.back ? 1 : 2) + (f ? 5 : 0), () => pdBit(st.bits[i], px, Math.round(py), !f && !pdFree(st, i))]);
  });
  // her basket, and what's in it
  const jolt = G.t - st.full < .4 ? Math.round(Math.sin(G.t * 45) * 1.5) : 0;
  if (!st.ending) items.push([8, () => sprite('cu_tray', PD_CU.w / 2 - 45 + jolt, PD_CU.trayY)]);
  st.tray.forEach((i, n) => {
    let [px, py] = pdSlotXY(n);
    const f = st.fly[i];
    if (f) { const k = Math.min(1, (G.t - f.t0) / .26); if (k >= 1) delete st.fly[i]; else [px, py] = arc(f.from, [px, py], ease(k), 10); }
    items.push([f ? 10 : 9, () => pdBit(st.bits[i], px + jolt, Math.round(py), false)]);
  });
}
function pandaFx(t) {
  const st = PD();
  for (const i of st.lit) if (pdOn(st, i)) { const p = PD_AT[i]; cuGlow(p.x, p.base - 6, 11, .3 + .16 * Math.sin(t * 4.2), '255,244,170'); drawSparkle(p.x + 5, p.base - 12, t + i * .2, true); }
  st.pops = st.pops.filter(p => G.t - p.t < .5);
  for (const p of st.pops) {                                        // a three, swept away
    const k = (G.t - p.t) / .5;
    ctx.globalAlpha = 1 - k;
    for (const [x, y] of p.at) for (let d = 0; d < 7; d++) {
      const a = d / 7 * Math.PI * 2 + 1, r = 3 + k * 9;
      dot(x + Math.cos(a) * r, y - 7 + Math.sin(a) * r, d % 2 ? '#fffbe8' : '#ffe08a');
    }
    ctx.globalAlpha = 1;
  }
}

// ------------------------------------------------------------------ the scenery, the panda waiting, the ending
// Drawn whenever she's on the ridge: the bed of needles, the moss, the long grass
// (it leans with the wind, and shivers when something's in it)
function pdItems(items, t) {
  const L = pdLay();
  if (!L || !rxArt()) return;
  const st = W_.redpanda;
  items.push([L.land[1] - 9, () => feet('needle_bed', L.land[0], L.land[1] + 2)]);
  items.push([L.moss[1] - 6, () => feet('moss_pad', L.moss[0], L.moss[1] + 3)]);
  const gust = Math.sin(t * .9 + 2) + Math.sin(t * 2.3) * .4;
  const tn = gust > .9 ? 'tussock_r' : gust < -1.1 ? 'tussock_l' : 'tussock';
  items.push([L.tuss[1], () => feet(tn, L.tuss[0], L.tuss[1] + 2)]);
  if (st && st.ending && !st.ending.cu) { pdEndItems(items, st, t); return; }
  if (rescued('redpanda')) return;
  const n = pdCount(), [x, y] = L.perch[n];                          // waiting on the bough it's got to
  items.push([pdTreeBase(), () => feet(n ? 'panda_open' : 'panda_teary', x, y)]);
}
const pdCount = () => { const s = pdSaved(); return s ? Math.min(2, pdLevel(new Set(s.gone))) : 0; };
// a tap on it from anywhere starts things (wild.js)
function pandaHit(x, y) { const L = pdLay(); if (!L || rescued('redpanda')) return false; const [px, py] = L.perch[pdCount()]; return near(x, y, [px, py - 10], 16); }

// ------------------------------------------------------------------ at home: back to back
// By day, now and then, when she's pottering near its perch, Pika trots over and
// lies down at the perch's foot; the panda comes down the ladder and curls up
// against her back. A while later Pika gets up, and it climbs back up.
const BTB = {on: null, next: 0};
const PERCH_FOOT = [36, 43];                                      // off the ladder side, on the grass in front of the perch
function pdBtbStop() {
  const b = BTB.on;
  BTB.on = null;
  if (b && b.d && b.d.mg) { b.d.mg = null; b.d.v = 0; b.d.path = []; b.d.arrive = null; }
  BTB.next = G.t + 120 + rand() * 120;
}
function pdHomeItems(items, x, y, t) {
  if (!rxArt() || !rescued('redpanda')) return false;
  const d = dogKey('blonde'), b = BTB.on, gx = x + PERCH_FOOT[0], gy = y + PERCH_FOOT[1];
  if (!BTB.next) BTB.next = G.t + 40 + rand() * 40;
  if (!b) {
    if (G.t < BTB.next || night() || MG || modal() || !d || d.mg || witch.still < 2 || !inView(gx, gy, -20) ||
        Math.hypot(witch.x - gx, witch.y - gy) > 110 || (typeof ballOn === 'function' && ballOn() && d === pup)) return false;
    BTB.on = {d, t0: G.t, at: 0};
    dogGo(d, [gx + 9, gy], {speed: 46, pose: 'down_sleep', face: [gx, gy + 10], then: () => { if (BTB.on && BTB.on.d === d) BTB.on.at = G.t; }});
    return false;
  }
  if (b.d !== d || !d || !d.mg || MG || G.t - b.t0 > 40 || (b.at && G.t - b.at > 18) || Math.hypot(witch.x - gx, witch.y - gy) > 150) { pdBtbStop(); return false; }
  if (!b.at) return false;
  const e = G.t - b.at;
  if (e < .9) {                                                     // down the ladder
    const k = e / .9;
    items.push([gy, () => feet('panda_open', x + (gx - 8 - x) * k, y + (gy - y) * k - Math.abs(Math.sin(k * Math.PI * 3)) * 2)]);
    return true;
  }
  if (e < 1.2) heartsAt(gx, gy - 20, 1);
  items.push([gy - .5, () => feetFlip('panda_curl', gx - 8, gy + 1, true)]);
  return true;
}
const _enterZonePD = enterZone;
enterZone = function (...a) { if (BTB.on) pdBtbStop(); return _enterZonePD.apply(this, a); };
