'use strict';
// The Butterfly House: where the bugs she catches come to live.
//
// Hazel's old glasshouse, by the garden. Whoever's caught gets "Keep it" on their card
// (wildlife.js), and then they're in here: butterflies on the flowers, beetles about the
// log, the dragonfly over the pond, and the fireflies lighting up after dark. Nobody goes
// hungry and nobody's in the way. She can tap anybody to have them come over; put orange
// out and watch the whole room arrive; sit down and be sat on; or put somebody in a jar
// for the cabin (a decoration: decor.js), and tip them out again whenever she likes.
//
// save.life.kept: {id: how many live in here}. A game from before there was anywhere to
//   put them starts with one of every kind she'd already caught, and a letter to say so.
// The art: tools/art/world/glasshouse.py (the room, and the outside) and decor.py (the jars).
// The outside is glassout.js. Loaded after wildlife.js; shares the page's globals.

AMB_PLACES.glasshouse = {indoor: true};

// ------------------------------------------------------------------ jars for the cabin (decor.js, with the rest of her things)
for (const id of BUG_IDS) if (id !== 'firefly') DCP['jar_' + id] = {t: `${BUGS[id].n} jar`, c: 0, won: 1, jar: id, at: 'in', k: 'small', say: [BUGS[id].say]};

// ------------------------------------------------------------------ who's kept
function keptS() {
  const L = lifeS();
  if (!L.kept) { L.kept = {}; for (const id of BUG_IDS) if (L.bugs[id] > 0) L.kept[id] = 1; if (Object.keys(L.kept).length) L.moved = 1; }
  return L.kept;
}
const keptIn = id => keptS()[id] || 0;
const jarOf = id => id === 'firefly' ? 'jar' : 'jar_' + id;
const jarsOf = id => { const s = dcS(), k = jarOf(id); return id === 'firefly' ? 0 : (s.own[k] || 0) + s.put.filter(p => p.i === k).length; };
const keptAll = () => BUG_IDS.reduce((n, id) => n + keptIn(id), 0);
function keepBug(id, n = 1) { const K = keptS(); K[id] = (K[id] || 0) + n; if (K[id] <= 0) delete K[id]; persist(); }

// ------------------------------------------------------------------ inside: somewhere for everybody
// perches: [x, base, how high up the flower is]
const BH_FLOWERS = [[20, 146, 11], [176, 146, 11], [22, 208, 11], [24, 286, 12], [172, 252, 12], [174, 292, 11], [54, 101, 30], [71, 101, 26], [62, 101, 40], [133, 104, 26], [128, 104, 18], [17, 172, 24], [180, 172, 25], [16, 236, 24], [180, 226, 24],
  [15, 266, 24], [178, 124, 25], [180, 270, 7], [36, 246, 12], [50, 128, 0], [150, 210, 0], [70, 214, 0]];
const BH_GROUND = [[42, 184], [70, 168], [58, 196], [48, 128], [150, 128], [60, 268], [152, 262], [70, 300], [116, 182], [148, 236], [66, 226], [120, 268], [44, 214], [128, 144], [84, 192]];
const BH_POND = [142, 197, 26, 13];
function glassFill() {
  const K = keptS(), list = [];
  BH.bugs = []; BH.of = solid; BH.orange = 0; BH.sit = null; BH.card = null;
  for (let n = 0; n < 3; n++) for (const id of BUG_IDS) if ((K[id] || 0) > n && list.length < 40) list.push(id);       // one of everybody before two of anybody
  const mix = l => l.slice().sort(() => Math.random() - .5), fl = mix(BH_FLOWERS), gr = mix(BH_GROUND), n = {f: 0, g: 0, log: 0};
  list.forEach((id, i) => {
    const B = BUGS[id], how = B.how, on = how === 'trunk' ? [30 + (n.log++ % 3) * 9, 177] : how === 'dart' ? [BH_POND[0], BH_POND[1] + 6] : ['flutter', 'glow'].includes(how) ? fl[n.f++ % fl.length] : gr[n.g++ % gr.length];
    const b = {id, B, x: on[0], y: on[1] + 1, hx: on[0], hy: on[1] + 1, z: on[2] || (how === 'glow' ? 12 : 0), st: 'rest', at: G.t + Math.random() * 6, tx: on[0], ty: on[1], t: Math.random() * 9, flip: i % 2 > 0, shy: 0, v: 0, home: true, up: 0, w: Math.random() * 6};
    if (how === 'flutter') { b.perch = on; b.st = 'rest'; }
    if (how === 'trunk') b.log = true;
    BH.bugs.push(b);
  });
}
const sleepyBug = b => { const h = lfHour(), day = h >= 6 && h < 20; return !b.B.h[0] || b.B.how === 'glow' ? false : b.B.h[0] < 17 ? !day : day; };
const freePerch = b => { const taken = new Set(BH.bugs.map(o => o.perch)), list = BH_FLOWERS.filter(p => !taken.has(p) && Math.hypot(p[0] - b.x, p[1] - b.y) < 120); return list.length ? list[lfDraw(list)] : BH_FLOWERS[lfDraw(BH_FLOWERS)]; };
function flyBug(b, dt) {                                                   // from one flower to the next, by the scenic route
  const to = b.to || (b.perch ? [b.perch[0], b.perch[1] + 1, b.perch[2]] : null), quiet = quietMotion.matches ? .6 : 1;
  b.t += dt;
  if (b.st === 'rest') {
    if (G.t < b.at || (sleepyBug(b) && !b.to && G.t > BH.orange)) return;
    b.st = 'go'; b.w = Math.random() * 6; if (!b.to) b.perch = freePerch(b);
    return;
  }
  if (!to) { b.perch = freePerch(b); return; }
  const dx = to[0] - b.x, dy = to[1] - b.y, d = Math.hypot(dx, dy), v = (b.to ? 44 : b.id === 'bumblebee' ? 26 : 20) * quiet * dt;
  const far = Math.min(1, d / 30);
  b.z += (to[2] + far * (12 + Math.sin(b.t * 2.3 + b.w) * 7) - b.z) * Math.min(1, dt * 2.6);
  if (d > 1.2) { b.x += dx / d * Math.min(v, d) + Math.cos(b.t * 2.1 + b.w) * 9 * far * dt; b.y += dy / d * Math.min(v, d) + Math.sin(b.t * 1.6 + b.w) * 6 * far * dt; if (Math.abs(dx) > 2) b.flip = dx < 0; }
  else if (Math.abs(b.z - to[2]) < 2) { b.x = to[0]; b.y = to[1]; b.z = to[2]; b.st = 'rest'; b.at = b.to ? 1e9 : G.t + 4 + Math.random() * 9; if (b.landed) { const f = b.landed; b.landed = null; f(b); } }
}
function glassTick(dt) {
  if (!save || G.intro) return;
  if (G.zone === 'home' || inGlass()) glassLight();
  if (!inGlass()) { BH.of = null; return; }
  if (BH.of !== solid) glassFill();
  if (modal()) return;
  for (const b of BH.bugs) {
    if (b === BH.card) continue;
    if (b.B.how === 'flutter' || b.to) flyBug(b, dt);
    else if (b.B.how === 'dart') { bugMove(b, dt); const [px, py, rx, ry] = BH_POND; b.x = clamp(b.x, px - rx, px + rx); b.y = clamp(b.y, py - ry + 8, py + ry + 6); if (b.B.low) b.z = 0; }
    else bugMove(b, dt);
  }
  if (BH.orange && G.t > BH.orange) { BH.orange = 0; for (const b of BH.bugs) if (b.tea) { b.tea = false; b.to = null; b.at = G.t + Math.random() * 3; } }
  sitTick();
}
const _quirkTickGL = quirkTick;
quirkTick = function (dt) { _quirkTickGL(dt); glassTick(dt); };
const _packItemsGL = packItems;
packItems = function (items, t) {
  _packItemsGL(items, t);
  if (!inGlass() || !WL.img || !save || (typeof CU !== 'undefined' && CU.live)) return;
  for (const b of BH.bugs) if (inView(b.x, b.y - b.z, 16) && b !== BH.card) items.push([b.on ? 1e7 : b.y + (b.log ? .4 : b.perch ? .2 : 0) + (b.to ? 2 : 0), () => drawBug(b, t)]);
  if (BH.orange) for (const b of BH.bugs) if (b.tea && b.st === 'rest' && Math.random() < .004) hearts.push({x: b.x, y: b.y - b.z - 6, t: G.t});
};
const _drawGlimmersGL = drawGlimmers;
drawGlimmers = function () { _drawGlimmersGL(); if (inGlass() && save && WL.img && !(typeof CU !== 'undefined' && CU.live)) bugGlow(BH.bugs.filter(b => b !== BH.card)); };

// ------------------------------------------------------------------ taps
const _cabinTapGL = cabinTap;
cabinTap = function (x, y) { return _cabinTapGL(x, y) || (inGlass() && !G.fade && !modal() && glassTap(x, y)); };
function glassTap(x, y) {
  const b = nearestLife(BH.bugs.filter(b => !b.to), x, y, 14, b => [b.x, b.y - b.z - (b.up || 0) - 4]), s = b && spotAt(x, y);
  if (!b || (s && Math.hypot(x - s.at[0], y - s.at[1]) < Math.hypot(x - b.x, y - b.y + b.z + 4))) return false;
  if (['flutter', 'dart', 'glow'].includes(b.B.how)) {                     // over it comes, to her hand
    witch.path = []; witch.arrive = null; BH.sit = null;
    faceToward(witch, b.x - witch.x, (b.y - witch.y) * .6);
    const side = witch.dir === 'side' ? (witch.flip ? 11 : -11) : 9;
    b.to = [witch.x + side, witch.y + 1, 25]; b.st = 'go'; b.w = 0; b.on = true;
    b.landed = () => glassCard(b);
    lfFx('flap', {k: .4});
    return true;
  }
  const at = lfStand([[b.x - 12, b.y + 3], [b.x + 12, b.y + 3], [b.x, b.y + 12], [b.x, b.y - 10]]) || nearestFree(b.x, b.y + 8);
  if (!at || !walkTo(at[0], at[1], () => { faceToward(witch, b.x - witch.x, (b.y - witch.y) * .6); witch.patAt = G.t; setTimeoutGame(() => glassCard(b), .35); })) return false;
  return true;
}
// her card for somebody who lives here: who it is, and a jar if she'd like one in the cabin
function glassCard(b) {
  if (!inGlass() || modal() || sheetOpen()) { b.to = null; b.on = false; b.at = G.t; return; }
  const id = b.id, n = keptIn(id), L = lifeS();
  BH.card = b;
  openSheet('bugcard', b.B.n, 'net', `<div class="glasscard">${fitImg('bug_' + id, 190, 130)}</div><p>${b.B.say}</p><p class="uses">${n === 1 ? 'One of them lives here' : `${cap(NUM[n] || String(n))} of them live here`}. Caught ${L.bugs[id] === 1 ? 'once' : (L.bugs[id] || n) + ' times'}.</p>` +
    `<div class="row"><button type="button" class="btn ghost" data-jar="${id}">A jar for the cabin</button><button type="button" class="btn" data-back>Back you go</button></div>`);
  $('#sheet-body [data-back]').addEventListener('click', () => closeSheet());
  $('#sheet-body [data-jar]').addEventListener('click', () => {
    if (BH.card !== b || !keptIn(id)) return;                              // (tapped twice)
    together(() => { keepBug(id, -1); dcGive(jarOf(id)); });
    closeSheet();
    if (keptIn(id) < BH.bugs.filter(o => o.id === id).length) BH.bugs = BH.bugs.filter(o => o !== b);
    lfFx('pop', {k: .6}); flyToBag('bug_' + id, witch.x, witch.y - 30);
    toast('Into a jar', 'It’s in with your decorations. Tap the paintbrush in the cabin, and find it a shelf.', 'bug_' + id);
  });
}
document.head.insertAdjacentHTML('beforeend', `<style>
.glasscard { display: flex; align-items: center; justify-content: center; height: 150px; border-radius: 14px; margin: 2px 0 10px; background: linear-gradient(#cfeaf6 0 62%, #b4dc96 62% 100%); }
.glasscard img { animation: bugbob 2.4s ease-in-out infinite; }
#sheet-body .glasscard ~ .row { display: flex; gap: 10px; justify-content: space-between; margin-top: 12px; }
#sheet-body .glasscard ~ .row .btn { flex: 1; }
#bug .row { flex-wrap: wrap; gap: 10px; } #bug .row .btn { flex: 1; white-space: nowrap; } #bug-coins { flex: 1 0 100%; justify-content: center; }
.slot { position: relative; } .slot > i { position: absolute; right: 3px; bottom: 1px; font: 700 12px/16px Nunito, sans-serif; color: var(--ink); }
#sheet-body .detail .btn.small { margin-top: 8px; padding: 6px 12px; font-size: 14px; }
</style>`);
const _closeSheetGL = closeSheet;
closeSheet = function (...a) {
  _closeSheetGL(...a);
  const b = BH.card;
  if (!b) return;
  BH.card = null; b.to = null; b.on = false; b.st = b.B.how === 'flutter' ? 'go' : 'rest'; b.at = G.t; b.landed = null;
  if (b.B.how === 'flutter') { b.perch = freePerch(b); lfFx('flap', {k: .4}); }
  else if (b.B.how === 'dart') { b.x = b.hx; b.y = b.hy; }
  heartsAt(b.x, b.y - b.z - 6, 2);
};

const _lookAtGL = lookAt;
lookAt = function (s) {
  if (!inGlass()) { _lookAtGL(s); return; }
  if (s.id === 'bh_book') { witch.dir = 'up'; openBugBook(); return; }
  if (s.id === 'bh_feeder') { glassTea(); return; }
  if (s.id === 'bh_bench') { glassSit(); return; }
  _lookAtGL(s);
};
// the book by the door: everybody who lives here, and whoever's in a jar
function openBugBook(sel) {
  const K = keptS(), kinds = BUG_IDS.filter(id => K[id] || jarsOf(id)).length, spare = id => (dcS().own[jarOf(id)] || 0);
  const got = id => bugSeen(id), pic = (id, w, h) => fitImg('bug_' + id, w, h).replace('class=""', got(id) ? 'class=""' : 'class="sil"');
  const where = id => { const n = keptIn(id), j = jarsOf(id); return n && j ? `${n} in here, ${j} in ${j > 1 ? 'jars' : 'a jar'}.` : n ? `${n} in here.` : j ? `In ${j > 1 ? 'jars' : 'a jar'}, at yours.` : 'None in here just now.'; };
  const d = BUGS[sel] ? `<div class="detail">${pic(sel, 92, 78)}<div><b>${got(sel) ? BUGS[sel].n : '???'}</b><p>${got(sel) ? where(sel) : 'Not found yet.'}</p><p class="uses">${bugWhen(BUGS[sel])}.</p>` +
    `${spare(sel) && sel !== 'firefly' ? `<button type="button" class="btn small ghost" data-tip="${sel}">Tip the jar out in here</button>` : ''}</div></div>` : '';
  openSheet('bugbook', 'Who lives in here', 'net', `<p class="lede">${kinds ? `${cap((NUM[kinds] || String(kinds)).toLowerCase())} ${kinds === 1 ? 'kind' : 'kinds'} of ${BUG_IDS.length}. Whatever you catch, tap “Keep it”, and it comes here.` : 'Nobody yet. Catch a bug, tap “Keep it”, and it comes here.'}</p>${d}` +
    `<div class="slots">${BUG_IDS.map(id => `<button type="button" class="slot${id === sel ? ' on' : ''}${BUGS[id].rare ? ' gold' : ''}" data-bb="${id}" aria-label="${got(id) ? BUGS[id].n : 'Not found yet'}">${pic(id, 48, 44)}${K[id] > 1 ? `<i>${K[id]}</i>` : ''}</button>`).join('')}</div>`);
  const body = $('#sheet-body');
  body.querySelectorAll('[data-bb]').forEach(el => el.addEventListener('click', () => { const top = body.scrollTop; openBugBook(el.dataset.bb); $('#sheet-body').scrollTop = top; }));
  body.querySelectorAll('[data-tip]').forEach(el => el.addEventListener('click', () => {
    const id = el.dataset.tip, s = dcS(), k = jarOf(id);
    if (!(s.own[k] > 0)) return;
    if (--s.own[k] <= 0) delete s.own[k];
    keepBug(id); glassFill(); lfFx('flap', {k: .5}); openBugBook(id);
  }));
}
// orange out, and here they all come
function glassTea() {
  const who = BH.bugs.filter(b => b.B.how === 'flutter' && b !== BH.card && !b.on);
  witch.dir = 'side'; witch.flip = true;
  if (BH.orange) { bubble('Shh. They’re eating.', witch.x, witch.y - 60, 2.4); return; }
  if (!who.length) { bubble('Fresh orange, for anybody with wings. Nobody yet.', witch.x, witch.y - 60, 3); return; }
  BH.orange = G.t + 14; lfFx('pop', {k: .6}); did('tea');
  bubble(who.length > 3 ? 'Fresh orange! ...Oh. Hello, everybody.' : 'Fresh orange! Come and get it.', witch.x, witch.y - 60, 3);
  who.sort((a, b) => Math.hypot(a.x - 138, a.y - 150) - Math.hypot(b.x - 138, b.y - 150)).slice(0, 14).forEach((b, i) => {
    const a = i * 2.4, r = 4 + i * 1.15;                                   // round the dish, and then round whoever's round the dish
    setTimeoutGame(() => { if (!inGlass() || !BH.orange || b === BH.card) return; b.to = [138 + Math.cos(a) * r, 152 + Math.sin(a) * 1.5, 18 + Math.sin(a) * Math.min(5, r * .5) + (i > 5 ? 4 : 0)]; b.tea = true; b.st = 'go'; }, .3 + i * .22);
  });
}
// a sit down: stay still, and somebody lands on her. And then somebody else
function glassSit() {
  witch.path = []; witch.arrive = null; witch.dir = 'down';
  BH.sit = {t: G.t, x: witch.x, y: witch.y, n: 0, at: G.t + 1.4};
  bubble('If you stay very, very still…', witch.x, witch.y - 60, 2.2);
}
const BH_LAND = [[1, 47], [-9, 27], [10, 25], [-3, 40], [6, 34]];
function sitTick() {
  const s = BH.sit;
  if (!s) return;
  if (witch.moving || Math.hypot(witch.x - s.x, witch.y - s.y) > 1) {      // up she gets, and off they go
    BH.sit = null;
    for (const b of BH.bugs) if (b.lap) { b.lap = false; b.on = false; b.to = null; b.st = 'go'; b.perch = freePerch(b); }
    return;
  }
  if (G.t < s.at || s.n >= BH_LAND.length) return;
  const b = BH.bugs.filter(b => b.B.how === 'flutter' && !b.to && b !== BH.card).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
  if (!b) { if (!s.n && !s.said) { s.said = 1; bubble('Nobody’s landed. It’s a nice bench, though.', witch.x, witch.y - 60, 2.8); } return; }
  const [ox, oz] = BH_LAND[s.n], k = s.n++;
  s.at = G.t + 2.6;
  b.to = [s.x + ox, s.y + 1, oz]; b.st = 'go'; b.lap = true; b.on = true;
  b.landed = () => { if (BH.sit !== s) return; lfFx('chime', {note: 84 + k * 2}); hearts.push({x: b.x, y: b.y - b.z - 8, t: G.t}); if (!k) { bubble(oneOf(['It’s on your head!', 'You’ve been chosen.', 'Don’t. Move.']), witch.x, witch.y - 66, 2.6); did('landed'); } };
}

// ------------------------------------------------------------------ the catch: hers to keep
$('#bug-go').insertAdjacentHTML('afterend', '<button id="bug-keep" class="btn">Keep it</button>');
$('#bug-go').classList.add('ghost');
$('#bug-keep').addEventListener('click', () => closeBug(true));
const _bugCardGL = bugCard;
bugCard = function (b) { keptS(); _bugCardGL(b); };                         // (before it's counted: a game's very first bug is one she chooses to keep)
const _closeBugGL = closeBug;
closeBug = function (keep) {
  const c = WL.card;
  if (!c || keep !== true) { _closeBugGL(); return; }
  const id = c.b.id, first = !keptAll() && !save.tut.kept;
  keepBug(id); save.tut.kept = 1;
  const was = bubble;
  bubble = () => {};                                                        // (nobody's saying goodbye)
  try { _closeBugGL(); } finally { bubble = was; }                          // (its coins, and Nora's present, just the same)
  c.b.gone = true;
  flyToBag('bug_' + id, witch.x, witch.y - 34); lfFx('pop', {k: .5});
  if (first) toast(`${c.b.B.n}: yours to keep`, 'It’s gone to the Butterfly House, the glass one by your garden at the ranch. Pop in and say hello.', 'bug_' + id);
};

// a letter, for a game that was well under way before there was a Butterfly House
MAIL.glass = {from: 'Nora', icon: 'bug_peacock', after: () => false,
  text: 'Nora here. You know Hazel’s old glasshouse, by your garden? It’s got its glass back.\n\nI’ve put one of every bug you’ve spotted so far in there for you. From now on, whatever you catch, you can keep.',
  ps: 'P.S. The dish by the pond is for orange. Butterflies go silly for it.'};
let glassMailAt = 0;
const _cabinTickGL = cabinTick;
cabinTick = function (dt) {
  _cabinTickGL(dt);
  if (!save || G.intro || (glassMailAt -= dt) > 0) return;
  glassMailAt = 2;
  keptS();
  const m = mailOf();
  if (lifeS().moved && !m.box.length && !m.read.includes('glass')) { m.box.push('glass'); persist(); }
};
