'use strict';
// The rescue puzzles of animal_rescue.md, and what they share: their art sheet,
// the pups given parts to play, and friends remembering it once they're home.
//   the bunny   follow the thread (Clover Meadow). The old berry cage's three
//               ties hold her down, each from a knot on one post to a knot on
//               the other, crossing on the way. Tap a knot and the first of its
//               tie lights up; tap the knot at its other end (or trace along it)
//               and it lets go: an ear springs up, then a paw, then she hops
//               free. Tap a knot of another tie and that tie tugs, so she can
//               see where the two cross, and a little more of hers lights. Pika
//               can sniff one out, end to end, and leave the last pull to her.
//               At home, now and then, she gets into a gift ribbon and wriggles
//               out by herself.
// What's done is kept as it happens (save.rx, games.js): a reload finds the
// same ties gone. The rest (what's lit, what's tugging) is only for now.
// Loaded after stag.js; shares the page's globals.

// ------------------------------------------------------------------ the art (tools/art/world/rescues.py)
const RXA = {rects: null, sheet: -1};
Promise.all([loadImage('wild/rescue.png'), fetch('wild/rescue.json').then(r => r.json())])
  .then(([i, j]) => { RXA.rects = j; RXA.sheet = SHEETS.push(i) - 1; })
  .catch(e => console.error(e));
function rxArt() {
  if (!RXA.rects || !Z) return false;
  if (!Z.sprites.bunny_pinned) for (const [n, r] of Object.entries(RXA.rects)) Z.sprites[n] = r.concat(RXA.sheet);
  return true;
}
const rxSound = (name, o) => { if (typeof FX !== 'undefined' && FX[name] && sfxOn()) FX[name](o); };

// ------------------------------------------------------------------ the pups, with parts to play
// d.mg: walked somewhere (round what's in the way), then a pose held, till the game
// lets her go (dogsFree, when the game ends). {path, speed, pose, face: [x, y], then(d)}
const dogKey = key => pup.key === key ? pup : tag.on && tag.key === key ? tag : null;
function dogGo(d, to, o = {}) {
  if (!d) return;
  const end = free(to[0], to[1]) ? to : nearestFree(to[0], to[1]);
  d.mg = {path: findPath([d.x, d.y], end) || [end], speed: o.speed || 50, pose: o.pose || 'down_idle', face: o.face || null, then: o.then || null};
  d.act = null; d.actUntil = 0; d.happy = 0;
}
function dogPose(d, pose, face) { if (d && d.mg) { d.mg.pose = pose; if (face) { d.mg.face = face; faceToward(d, face[0] - d.x, face[1] - d.y); } } }
function dogsFree() { for (const d of [pup, tag]) if (d.mg) { d.mg = null; d.v = 0; d.path = []; d.arrive = null; } }
function dogTick(d, dt) {
  const m = d.mg;
  let moving = false;
  if (m.path.length) {
    const keep = d.path;
    d.path = m.path; moving = step(d, dt, m.speed); d.path = keep;
    if (!m.path.length) {
      if (m.face) faceToward(d, m.face[0] - d.x, m.face[1] - d.y);
      if (m.then) { const f = m.then; m.then = null; f(d); }
    }
  }
  d.moving = moving; d.v = moving ? m.speed : 0; d.still = moving ? 0 : (d.still || 0) + dt;
  const anims = P.pets[d.key].anims, anim = moving ? `${d.dir}_walk` : anims[m.pose] ? m.pose : 'down_idle', A = anims[anim];
  const pace = moving ? 52 / Math.max(26, m.speed) : 1;
  animate(d, anim, A.frames.length, i => (Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms) * pace, dt);
}
const _updatePupRX = updatePup;
updatePup = function (dt) { if (pup.mg) { dogTick(pup, dt); return; } _updatePupRX(dt); };
const _packTickRX = packTick;
packTick = function (dt) { if (tag.on && tag.mg && !G.intro) { runTick(dt); dogTick(tag, dt); return; } _packTickRX(dt); };

// ================================================================== the bunny: follow the thread
// Each tie: the knot it starts from on the left post, the one it ends at on the
// right, and its curve's two pulls (from the bunny's feet). Drawn in this order,
// so where two cross, the later one lies over the earlier with a dark edge, and
// a tie can't come away while one that lies over it is still tied: top ones
// first. Here: z first, then x and y in either order, then w.
const TIE_WAYS = [
  {id: 'w', l: 1, r: 3, c: [[-20, 1], [10, 1]]},       // round her middle and down to the far post's foot
  {id: 'x', l: 3, r: 1, c: [[-12, 11], [12, 11]]},     // under her feet and up her far side
  {id: 'y', l: 2, r: 0, c: [[-14, -21], [8, -28]]},    // up over her head to the far post's top
  {id: 'z', l: 0, r: 2, c: [[-12, -30], [10, -21]]},   // down over her head: crossed with y above her ears
];
const TIE_SORT = 6.5;              // drawn just in front of her (and the flowers at her feet)
function ties() {
  const b = R('bunny');
  if (!b || !b.knots || !Array.isArray(b.knots[0][0])) return null;
  if (b._ties) return b._ties;
  const [bx, by] = b.at;
  b._ties = TIE_WAYS.map(w => {
    const p0 = b.knots[0][w.l], p3 = b.knots[1][w.r], c1 = [bx + w.c[0][0], by + w.c[0][1]], c2 = [bx + w.c[1][0], by + w.c[1][1]];
    const pts = [];
    for (let i = 0; i <= 240; i++) {
      const t = i / 240, u = 1 - t;
      const x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
      const y = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
      const px = Math.floor(x), py = Math.floor(y), last = pts[pts.length - 1];
      if (!last || last[0] !== px || last[1] !== py) pts.push([px, py]);
    }
    return {id: w.id, ends: [p0, p3], pts};
  });
  // where each lies under another: the later tie's line meets (or touches) its own
  const T_ = b._ties;
  T_.forEach((T, i) => {
    T.under = {};
    const near = new Set(T.pts.map(([x, y]) => x + ',' + y));
    for (const U of T_.slice(i + 1)) {
      const hit = U.pts.filter(([x, y]) => [-1, 0, 1].some(dx => [-1, 0, 1].some(dy => near.has((x + dx) + ',' + (y + dy)))));
      if (hit.length) T.under[U.id] = hit[hit.length >> 1];
    }
  });
  return T_;
}
const tieById = id => (ties() || []).find(T => T.id === id);
// the ties she's undone, from this layout (an old save's three are a fresh start)
const tiesGone = () => ((save && save.rx && save.rx.bunny && save.rx.bunny.gone) || []).filter(id => TIE_WAYS.some(w => w.id === id));
// what still lies over a tie and holds it down
const tieOver = T => { const gone = tiesGone(); return Object.keys(T.under).filter(id => !gone.includes(id)).map(tieById); };
// every knot still tied: {T, end: 0 left / 1 right, x, y}
function knots() {
  const out = [], gone = tiesGone();
  for (const T of ties() || []) if (!gone.includes(T.id)) T.ends.forEach(([x, y], end) => out.push({T, end, x, y}));
  return out;
}
// the knot under a fingertip: the nearest, if it's within reach (11 px apart, so each
// has a fingertip's width of its own once the camera leans in)
function knotAt(x, y) {
  let best = null, bd = 9;
  for (const k of knots()) { const d = Math.hypot(x - k.x, (y - k.y) * 1.1); if (d < bd) { bd = d; best = k; } }
  return best;
}
const BN = () => W_.bunny || (W_.bunny = {lit: {}, sel: null, fall: {}, tug: null, ending: null, help: null, peek: 0});

// ------------------------------------------------------------------ drawing it
const TWINE = {out: '#5a3828', base: '#cfa46a', dark: '#a87c4c', hi: '#f2d8a2'};
const TWINE_LIT = {out: '#8a4e22', base: '#ffd98a', dark: '#f4b65e', hi: '#fffbe0'};
const TWINE_TUG = {out: '#5a3828', base: '#e8cfa0', dark: '#c4a070', hi: '#fff6e0'};
// one tie. lit: how far along it's lit (0..1) from end `from`; drop: 0..1 as it falls
// away; tug: 0..1 as it gives a shake
function drawTie(T, o = {}) {
  const n = T.pts.length, lit = o.lit || 0, drop = o.drop || 0, tug = o.tug || 0, lift = o.lift || 0;
  const litTo = Math.round(lit * (n - 1));
  const at = i => {
    const s = i / (n - 1), [x, y] = T.pts[i];
    let dx = 0, dy = 0;
    if (drop) dy += Math.round(drop * drop * 12 * Math.sin(Math.PI * s) + drop * 4);
    if (tug) dy += Math.round(Math.sin(G.t * 38 + s * 9) * 1.4 * tug * Math.sin(Math.PI * s));
    if (lift) dy -= Math.round(lift * 2 * Math.sin(Math.PI * s));
    return [x + dx, y + dy];
  };
  const isLit = i => lit > 0 && (o.from ? i >= n - 1 - litTo : i <= litTo);
  if (drop) ctx.globalAlpha = Math.max(0, 1 - drop);
  // a twine: one pixel thick with a dark edge all round, so where one lies over
  // another its edge shows the crossing; light and dark flecks for the twist
  ctx.fillStyle = TWINE.out;
  for (let i = 0; i < n; i++) { const [x, y] = at(i); ctx.fillRect(x - 1, y - 1, 3, 3); }
  for (let i = 0; i < n; i++) {
    const [x, y] = at(i), P_ = isLit(i) ? TWINE_LIT : tug ? TWINE_TUG : TWINE, k = (x + 2 * y) % 4;
    ctx.fillStyle = k === 0 ? P_.hi : k === 2 ? P_.dark : P_.base; ctx.fillRect(x, y, 1, 1);
  }
  ctx.globalAlpha = 1;
  // the lit end creeping along: a glint at its tip
  if (lit > 0 && lit < 1 && !drop) { const i = o.from ? n - 1 - litTo : litTo, [x, y] = at(i); drawSparkle(x, y, G.t * 1.3 + i, true); }
}
function drawKnot(x, y, lit) { sprite(lit ? 'tie_lit' : 'tie_knot', Math.round(x - 3.5), Math.round(y - 2)); }
// her look: pinned and teary, then an ear up, then a paw out; and where she's looking
function bunnyLook(st) {
  const n = tiesGone().length, base = n < 2 ? 'bunny_pinned' : n === 2 ? 'bunny_ear' : 'bunny_paw';
  let look = '';
  if (st && st.help && st.help.dog) look = st.help.dog.x < R('bunny').at[0] ? '_l' : '_r';
  else if (st && st.sel) look = st.sel.end === 0 ? '_r' : '_l';          // following the light along her tie
  else if (st && G.t < st.peek) look = '_r';                              // a glance at her
  return base + look;
}
// the bunny and her ties, wherever she is in it (wild.js draws through this)
function threadItems(items, t) {
  const b = R('bunny');
  if (!b || !rxArt() || !ties()) return false;
  if (!Z._posts) { for (const p of props) if (p.sprite === 'berry_net') { p.sprite = 'berry_posts'; p.x -= 10; p.y -= 13; } Z._posts = true; }
  const st = W_.bunny, [x, y] = b.at;
  if (st && st.ending) { threadEndingItems(items, st, t); return true; }
  if (rescued('bunny')) return true;
  const n = tiesGone().length, shake = st && ((st.tug && G.t - st.tug.t < .5) || (st.snag && G.t - st.snag.t < .5));
  const shiver = shake ? Math.round(Math.sin(t * 40)) : n === 0 && Math.floor(t * 5) % 7 === 0 ? 1 : 0;
  items.push([y, () => feet(bunnyLook(st), x + shiver, y)]);
  items.push([y + TIE_SORT, () => {
    const gone = tiesGone();
    for (const T of ties()) {
      const f = st && st.fall[T.id];
      if (gone.includes(T.id)) { if (f !== undefined && G.t - f < .8) drawTie(T, {drop: (G.t - f) / .8}); continue; }
      const sel = st && st.sel && st.sel.T === T, tug = st && st.tug && st.tug.T === T ? Math.max(0, 1 - (G.t - st.tug.t) / .6) : 0;
      const snag = st && st.snag && st.snag.T === T && G.t - st.snag.t < .7 ? Math.sin(Math.PI * (G.t - st.snag.t) / .7) : 0;
      drawTie(T, {lit: sel ? st.litShow : 0, from: sel ? st.sel.end : 0, tug, lift: snag});
    }
    for (const k of knots()) {
      const sel = st && st.sel && st.sel.T === k.T && st.sel.end === k.end;
      const point = st && st.help && st.help.T === k.T && st.help.at === 'far' && st.help.end === k.end && Math.floor(G.t * 3) % 2 === 0;
      drawKnot(k.x, k.y, sel || point);
    }
  }]);
  return true;
}
function threadFx(t) {
  const st = W_.bunny;
  if (st && st.snag && G.t - st.snag.t < 1.2) { const [x, y] = st.snag.at; drawSparkle(x + .5, y + .5, t * 2, false); }
  if (!st || !st.help || st.help.at !== 'far') return;
  const [x, y] = st.help.T.ends[st.help.end];
  drawSparkle(x + 4, y - 4, t * 1.2, true);
}

// ------------------------------------------------------------------ playing it
function threadGame() {
  if (!rxArt() || !ties()) { setTimeoutGame(() => { if (!MG && Z.id === 'meadow' && !rescued('bunny')) threadGame(); }, .3); return; }
  const b = R('bunny'), st = BN();
  Object.assign(st, {sel: null, tug: null, snag: null, help: null, litShow: 0});
  const pika = dogKey('blonde'), yuuki = dogKey('grey');
  mgStart({k: 'bunny', how: 'Tap both ends of a rope. The one on top comes off first.', pips: false, zoom: 2, focus: [b.at[0] + 8, b.at[1] - 10],
    helper: pika ? 'blonde' : 'grey', help: threadHelp, offer: threadOffer,
    tap: threadTap, drag: threadDrag, drop: threadDrop, fx: threadFx,
    tick(dt) { st.litShow += ((st.sel ? st.lit[st.sel.T.id] || 0 : 0) - st.litShow) * Math.min(1, dt * 7); },
    abort() { const s = W_.bunny; if (s) { s.sel = null; s.help = null; s.snag = null; if (s.ending) { s.ending = null; rescueCard(); } } },
  });
  // the pups sit back out of the way, below her, to watch
  dogGo(yuuki, [b.at[0] - 14, b.at[1] + 29], {pose: 'down_idle'});
  dogGo(pika, [b.at[0] + 20, b.at[1] + 33], {pose: 'down_poise'});
  say(tiesGone().length ? 'Shh, I’m back. Which rope’s on top now?' : 'Shh, it’s all right. Which rope’s on top?', 2.6);
}
function threadSelect(k) {
  const st = BN();
  if (st.sel && st.sel.T === k.T && st.sel.end === k.end) return;
  if (!st.sel || st.sel.T !== k.T) st.litShow = 0;
  st.sel = {T: k.T, end: k.end};
  st.lit[k.T.id] = Math.max(st.lit[k.T.id] || 0, .2);
  rxSound('tick', {k: .8});
}
function threadTap(x, y) {
  const st = BN();
  if (st.ending) return;
  const k = knotAt(x, y);
  if (!k) {
    const [bx, by] = R('bunny').at;
    if (Math.abs(x - bx) < 10 && y > by - 22 && y < by + 2) { st.peek = G.t + 1.2; mgSay(st.sel ? 'Now the other end of that rope…' : 'Tap a knot on one of the posts.', 2); }
    return;
  }
  if (!st.sel || k.end === st.sel.end) { threadSelect(k); return; }     // a first knot, or another on the same post: that one, then
  if (k.T === st.sel.T) { if (tieOver(k.T).length) threadSnag(k.T); else threadFree(k.T); return; }
  threadWrong(k);
}
// the right two knots, but another tie lies over this one: it lifts and catches
// where they cross, and the one on top gives a shake. It stays found: pick it
// again later and it lights all the way along
function threadSnag(T) {
  const st = BN(), top = tieOver(T).pop();
  st.snag = {T, at: T.under[top.id], t: G.t};
  st.tug = {T: top, t: G.t + .15};
  st.lit[T.id] = .96; st.sel = null; st.litShow = 0;
  rxSound('rustle', {k: .9}); setTimeoutGame(() => rxSound('tick', {k: .5}), .2);
  const n = mgMiss();
  if (n === 1 || !st.snagged) mgSay('That’s the right pair, but it’s caught under another rope. Free the one on top first!', 3.4);
  else if (n > 2) mgSay('Look where they cross: the one on top has to come off first.', 2.8);
  st.snagged = true;
}
// the wrong knot on the far post: its own tie tugs, so she can see where the two
// cross, and a little more of hers lights up (still hers, still chosen)
function threadWrong(k) {
  const st = BN(), mine = st.sel.T;
  st.tug = {T: k.T, t: G.t};
  st.lit[mine.id] = Math.min(.9, (st.lit[mine.id] || .2) + .25);
  rxSound('rustle', {k: .7});
  const n = mgMiss();
  if (n === 1) mgSay('That knot’s on a different rope. See it tug? Follow yours past the crossing.', 3.2);
  else if (n > 2) mgSay('Keep following the light along your rope…', 2.4);
}
function threadOffer() {
  const d = dogKey(MG.helper);
  if (!d) return;
  dogPose(d, 'side_bark', R('bunny').at);
  setTimeoutGame(() => { if (mgOn('bunny') && d.mg && !BN().help) dogPose(d, d.key === 'blonde' ? 'down_poise' : 'down_idle'); }, 1.2);
  rxSound('arf', {x: d.x, y: d.y, who: PUP_NAME(d.key)});
  mgSay(`${PUP_NAME(d.key)}’s nose is twitching. She could sniff one out for you!`, 3);
}
function threadDrag(x, y) {
  const st = BN();
  if (!st.sel || st.ending) return;
  const T = st.sel.T, n = T.pts.length;
  let bi = -1, bd = 6;
  T.pts.forEach(([px, py], i) => { const d = Math.hypot(x - px - 1, y - py - 1); if (d < bd) { bd = d; bi = i; } });
  if (bi < 0) return;
  const s = st.sel.end === 0 ? bi / (n - 1) : 1 - bi / (n - 1), was = st.lit[T.id] || 0;
  if (s > was && s < was + .3) st.lit[T.id] = Math.min(.95, s);       // traced along it, not jumped
}
function threadDrop(x, y) {
  const st = BN(), k = knotAt(x, y);
  if (!k || !st.sel || st.ending) return;
  if (k.end !== st.sel.end) threadTap(x, y);
}
// a tie lets go: it slackens and drops away, and she shows it
function threadFree(T) {
  const st = BN(), gone = tiesGone().concat(T.id);
  rxKeep('bunny', {gone});                                        // kept the moment it's done
  st.fall[T.id] = G.t; st.sel = null; st.tug = null; st.litShow = 0;
  for (const [x, y] of T.ends) fx.puffs.push({x, y, t: G.t, c: '#f2d8a2'});
  rxSound('snip'); rxSound('chime', {note: [84, 86, 88, 91][gone.length - 1]});
  if (st.help && st.help.T === T) threadHelpDone();
  const [bx, by] = R('bunny').at;
  if (gone.length >= ties().length) { threadEnd(); return; }
  heartsAt(bx, by - 20, 1);
  st.peek = G.t + 1.4;
  mgSay(['There goes one! Which one’s on top now?', 'An ear’s up! Look at her!', 'A paw’s free! Just one more…'][gone.length - 1], 2.2);
}

// ------------------------------------------------------------------ Pika sniffs one out
// She trots to the post at one end, noses the knot, the scent runs along the
// tie, and round she goes to the other post and points her nose at its knot.
// The pull is the player's.
const THREAD_DOG_SPOT = [[-29, 19], [32, 9]];          // just outside each post, from the bunny's feet
function threadHelp() {
  const st = BN(), d = dogKey(MG.helper);
  if (st.ending || !d || st.help) return;                         // already on it
  const free = ties().filter(T => !tiesGone().includes(T.id) && !tieOver(T).length);
  if (!free.length) return;
  const mine = st.sel && free.includes(st.sel.T), T = mine ? st.sel.T : free[free.length - 1], from = mine ? st.sel.end : 0, [bx, by] = R('bunny').at;
  st.help = {T, end: from, at: 'near', dog: d};
  threadSelect({T, end: from});
  mgSay(`Go on, ${PUP_NAME(d.key)}. Which way does it go?`, 2.2);
  const spot = e => [bx + THREAD_DOG_SPOT[e][0], by + THREAD_DOG_SPOT[e][1]];
  dogGo(d, spot(from), {speed: 64, pose: 'side_sniff', face: T.ends[from], then: () => {
    if (!mgOn('bunny') || st.help === null || st.help.T !== T) return;
    rxSound('sniff', {x: d.x, y: d.y});
    st.help.trail = G.t;
    const steps = 8;
    for (let i = 1; i <= steps; i++) setTimeoutGame(() => {
      if (!st.help || st.help.T !== T || !st.sel || st.sel.T !== T) return;
      st.lit[T.id] = Math.max(st.lit[T.id] || 0, Math.min(.96, .2 + .76 * i / steps));
    }, .2 * i);
    setTimeoutGame(() => {
      if (!mgOn('bunny') || !st.help || st.help.T !== T) return;
      const far = 1 - from;
      dogGo(d, spot(far), {speed: 64, pose: 'side_sniff', face: T.ends[far], then: () => {
        if (!mgOn('bunny') || !st.help || st.help.T !== T) return;
        st.help.at = 'far'; st.help.end = far;
        rxSound('yip', {x: d.x, y: d.y, who: PUP_NAME(d.key)});
        mgSay('That knot! Pull it!', 2);
      }});
    }, .2 * steps + .5);
  }});
}
function threadHelpDone() {
  const st = BN(), d = st.help && st.help.dog;
  st.help = null;
  if (!d || !mgOn('bunny')) return;
  heartsAt(d.x, d.y - 24, 1);
  const [bx, by] = R('bunny').at;
  dogGo(d, d.key === 'blonde' ? [bx + 20, by + 33] : [bx - 14, by + 29], {pose: d.key === 'blonde' ? 'down_poise' : 'down_idle'});
}

// ------------------------------------------------------------------ free: the hop out
// Home is saved first (rescue, later), then she hops out to the boots, a nuzzle,
// the camera steps back, and off she hops to the ranch while the card comes up.
function threadEnd() {
  const st = BN();
  st.ending = {t: G.t};
  st.sel = null; st.help = null;
  rescue('bunny', true);
  const [bx, by] = R('bunny').at;
  heartsAt(bx, by - 22, 3);
  say('Free! There you go, little one.', 2.4);
  setTimeoutGame(() => rxSound('squeak', {x: bx, y: by}), .5);
  setTimeoutGame(() => { heartsAt(witch.x - 12, witch.y - 18, 2); rxSound('pat', {x: witch.x, y: witch.y}); }, 1.9);
  setTimeoutGame(() => { if (mgOn('bunny')) mgEnd(); G.busy = true; }, 3);
  setTimeoutGame(() => { G.busy = false; rescueCard(); }, 3.7);
  setTimeoutGame(() => { if (W_.bunny && W_.bunny.ending) W_.bunny.ending = null; }, 5);
}
function threadEndingItems(items, st, t) {
  const b = R('bunny'), [x0, y0] = b.at, e = G.t - st.ending.t;
  const gone = tiesGone();
  // the last tie, still dropping away
  items.push([y0 + TIE_SORT, () => { for (const T of ties()) { const f = st.fall[T.id]; if (gone.includes(T.id) && f !== undefined && G.t - f < .8) drawTie(T, {drop: (G.t - f) / .8}); } }]);
  const to = [witch.x - 13, witch.y + 2];
  let x, y, hop = 0, name = 'bunny_joy', a = 1;
  if (e < 1.4) {                                                   // three hops to her boots
    const f = ease(e / 1.4);
    x = x0 + (to[0] - x0) * f; y = y0 + (to[1] - y0) * f; hop = Math.abs(Math.sin(e / 1.4 * Math.PI * 3)) * 5;
  } else if (e < 3.2) {                                            // a nuzzle at her boot
    x = to[0] + (Math.floor(e * 4) % 2); y = to[1]; name = (e % 1) < .5 ? 'bunny_joy' : 'bunny_closed';
  } else {                                                         // and off home
    const f = (e - 3.2) / 1.6;
    x = to[0] - 4 + f * 30; y = to[1] + f * 10; hop = Math.abs(Math.sin(f * Math.PI * 3)) * 4; a = Math.max(0, 1 - f);
  }
  if (a > 0) items.push([y, () => feet(name, x, y - hop, a)]);
}

// ------------------------------------------------------------------ at home: the gift ribbon
// By day, now and then, she's got herself into a loose gift ribbon. She sits a
// moment, wriggles, and hops out by herself, and the ribbon's left on the grass.
const RIB = {t0: 0, next: 0};
function ribbonItems(items, x, y, t) {
  if (!rxArt() || night()) return false;
  if (!RIB.next) RIB.next = G.t + 20 + rand() * 20;
  if (!RIB.t0 && G.t > RIB.next && inView(x, y, -10) && !modal()) RIB.t0 = G.t;
  if (!RIB.t0) return false;
  const e = G.t - RIB.t0;
  if (e > 9) { RIB.t0 = 0; RIB.next = G.t + 150 + rand() * 150; return false; }
  if (e < 4.4) {                                                   // all wrapped up; a wriggle or two
    const wr = (e > 1.6 && e < 2.2) || e > 3.2;
    items.push([y, () => feet(wr ? 'bunny_ribbon_w' : 'bunny_ribbon', x + (wr ? Math.round(Math.sin(t * 30)) : 0), y)]);
    return true;
  }
  const k = e - 4.4, back = k > 2.6;                               // out! a hop clear, a look back, and home again
  const off = back ? Math.max(0, 14 - (k - 2.6) * 10) : Math.min(14, k * 18), hop = k < .8 || (back && off > 0) ? Math.abs(Math.sin(k * 12)) * 3 : 0;
  items.push([y - .5, () => sprite('ribbon_loose', x - 5, y - 5, Math.max(0, Math.min(1, 1 - (k - 2) / 2)))]);
  items.push([y, () => feet(k > .8 && !back ? 'bunny_joy' : 'bunny_open', x + off, y - hop)]);
  if (k > .1 && k < .15) heartsAt(x + 14, y - 20, 1);
  return true;
}
