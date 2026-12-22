'use strict';
// The otter pup: the log jam on the mill pond (animal_rescue.md, rescue 4).
// Bram's old mill logs have drifted into the boom on the pond and boxed him in:
// he's on the left, the minnows he's after are on the right, and three logs lie
// across the lane between them. The current runs one way under each log (a
// little chevron in the water ahead of it shows which), so a tap slides a loose
// log one space that way. A log with something in its way knocks against it,
// and whatever's in the way bobs: another log, one of the two stones that don't
// move, or the boom. The logs have to go in the right order: seven logs, twelve
// pushes at the least, and every layout the logs can get into still has a way
// out, so nothing she does can make it worse.
// He swims forward whenever the lane opens, and keeps nosing at the log in his
// way. Pika (or Yuuki) will walk along the bank and point a paw at a log that's
// worth pushing, any time; the push is still hers to make.
// When he reaches the minnows he dives, comes up at the bank by her feet with a
// shell, and puts it in her hand. At home he still does his loops in the pond,
// and now and then, when she's near, he hauls out on the bank with his shell.
// save.rx.otter: {o: [how many spaces each log has moved]}, kept at every push.
// save.mem.otter: {shell: true, day}. Loaded after brook.js (BRK, OTR, brookCard).

// ------------------------------------------------------------------ the jam
const OJ = {
  x: 72, y: 662, cw: 13, ch: 11, cols: 7, rows: 6, lane: 2,     // the boom's inside: seven spaces across, six down
  // each log: lying across (h) or along (v) the pond, its first space, its length, and which way the current takes it
  logs: [['v', 5, 2, 2, -1], ['v', 3, 0, 3, 1], ['v', 1, 2, 2, -1], ['h', 5, 1, 2, -1], ['h', 3, 4, 2, 1], ['h', 2, 3, 2, -1], ['h', 1, 0, 2, 1]],
  art: ['log_v2', 'log_v3', 'log_v2b', 'log_h2', 'log_h2b', 'log_h2', 'log_h2b'],
  rocks: [[2, 1, 'pond_rock'], [4, 0, 'pond_rock2']],
  stand: [140, 637],      // her spot on the bank above the jam
  pika: [120, 637], yuuki: [160, 638],
  focus: [117.5, 676],
  sit: [127, 649],        // where he comes up with the shell, at the water's edge by her feet
};
const OJ_START = OJ.logs.map(() => 0);
const ojColX = c => OJ.x + c * OJ.cw + OJ.cw / 2;
const ojRowY = r => OJ.y + r * OJ.ch;
const OJ_LANE_FOOT = ojRowY(OJ.lane) + 10;                       // his waterline, along the lane

function ojCells(i, o) {
  const [k, c, r, n, d] = OJ.logs[i], s = o[i] * d, out = [];
  for (let j = 0; j < n; j++) out.push(k === 'h' ? [c + s + j, r] : [c, r + s + j]);
  return out;
}
function ojGrid(o) {                                              // 'c,r' -> a log's index, or 'rock'
  const g = {};
  for (const [c, r] of OJ.rocks) g[c + ',' + r] = 'rock';
  o.forEach((_, i) => { for (const [c, r] of ojCells(i, o)) g[c + ',' + r] = i; });
  return g;
}
// the space a log would slide into, and what's there: undefined (water), a log, 'rock' or 'edge'
function ojAhead(o, i, g = ojGrid(o)) {
  const [k, , , n, d] = OJ.logs[i], cells = ojCells(i, o), lead = d > 0 ? cells[n - 1] : cells[0];
  const c = lead[0] + (k === 'h' ? d : 0), r = lead[1] + (k === 'v' ? d : 0);
  const what = c < 0 || r < 0 || c >= OJ.cols || r >= OJ.rows ? 'edge' : g[c + ',' + r];
  return {c, r, what};
}
// how far along the lane he can get: up to the first log lying across it
function ojReach(o) {
  const g = ojGrid(o);
  let c = 0;
  while (c < OJ.cols - 1 && g[(c + 1) + ',' + OJ.lane] === undefined) c++;
  return c;
}
const ojFree = o => ojReach(o) === OJ.cols - 1;
// Every layout the logs can get into from the start, and how many pushes each is
// from freeing him (worked out once: there are 180, and all of them have a way out)
let OJ_MAP = null;
function ojMap() {
  if (OJ_MAP) return OJ_MAP;
  const seen = new Map([[OJ_START.join(), OJ_START]]), next = new Map(), q = [OJ_START];
  while (q.length) {
    const o = q.shift(), g = ojGrid(o), nx = [];
    for (let i = 0; i < o.length; i++) {
      if (ojAhead(o, i, g).what !== undefined) continue;
      const p = o.slice(); p[i]++;
      const k = p.join();
      nx.push([i, k]);
      if (!seen.has(k)) { seen.set(k, p); q.push(p); }
    }
    next.set(o.join(), nx);
  }
  const back = new Map(), dist = new Map(), q2 = [];
  for (const [k, nx] of next) for (const [, k2] of nx) (back.get(k2) || back.set(k2, []).get(k2)).push(k);
  for (const [k, o] of seen) if (ojFree(o)) { dist.set(k, 0); q2.push(k); }
  while (q2.length) { const k = q2.shift(); for (const k0 of back.get(k) || []) if (!dist.has(k0)) { dist.set(k0, dist.get(k) + 1); q2.push(k0); } }
  return OJ_MAP = {seen, next, dist};
}
// the log worth pushing next: the first step of a shortest way to free him
function ojNext(o) {
  const M = ojMap();
  let best = null;
  for (const [i, k] of M.next.get(o.join()) || []) { const d = M.dist.get(k); if (d !== undefined && (!best || d < best[1])) best = [i, d]; }
  return best ? best[0] : null;
}
// what's kept: a layout the logs can really get into, or the start
function ojSaved() {
  const s = save && save.rx && save.rx.otter, o = s && Array.isArray(s.o) ? s.o.map(Number) : null;
  return o && o.length === OJ.logs.length && ojMap().seen.has(o.join()) ? o : OJ_START.slice();
}

// ------------------------------------------------------------------ what's going on right now (never saved)
const OT = () => W_.otter || (W_.otter = {o: ojSaved(), slide: {}, knock: null, bob: {}, boom: null, lit: null, x: null, at: null,
  nudgeAt: 0, knockedAt: {}, dart: -9, ending: null, cheerAt: 0});
const OJ_HOW = 'Slide the logs so he can reach the fish. Tap a log to push it along the current.';
function ojLine(text, secs = 2.4, who = '') { if (uiOn('#toast')) hideToast(); bubble(text, witch.x, cam.y, secs, who); }
function ojSay(text, secs = 2.2, who = '') { if (!MG || G.t < MG.sayAt) return; MG.sayAt = G.t + secs + .6; ojLine(text, secs, who); }
const ojHelper = () => dogKey('blonde') ? 'blonde' : dogKey('grey') ? 'grey' : null;
const OJ_PUP = {grey: 'Yuuki', blonde: 'Pika'};

// ------------------------------------------------------------------ starting
function otterMeet() {
  if (G.busy || MG || !otterAbout()) return;
  const first = !save.met.includes('otter');
  meet('otter');
  otterGame(first);
}
function otterGame(first) {
  if (!brookArt(Z)) { setTimeoutGame(() => { if (!MG && otterAbout()) otterGame(first); }, .3); return; }
  if (typeof YU !== 'undefined' && YU.phase) endPlay(30);
  const st = OT();
  Object.assign(st, {o: ojSaved(), slide: {}, knock: null, bob: {}, boom: null, lit: null, ending: null, knockedAt: {}});
  const helper = ojHelper();
  mgStart({k: 'otter', how: OJ_HOW, pips: false, zoom: 2, focus: OJ.focus,
    helper: helper || 'blonde', help: helper ? otterHelp : null, offer: otterOffer,
    tap: otterTap, tick: otterTick, items: otterItems, fx: otterFx,
    abort() {
      const s = W_.otter;
      if (!s) return;
      s.lit = null; s.slide = {}; s.knock = null;
      if (s.ending && !s.ending.card) { s.ending.card = true; otterHome(); }
    },
  });
  witch.dir = 'down'; witch.flip = false;
  const pika = dogKey('blonde'), yuuki = dogKey('grey'), mid = [ojColX(3), ojRowY(2)];
  if (pika) dogGo(pika, OJ.pika, {speed: 60, pose: 'down_poise', face: mid});
  if (yuuki) dogGo(yuuki, OJ.yuuki, {speed: 60, pose: 'down_idle', face: [ojColX(5), ojRowY(2)]});
  const moved = st.o.some(n => n > 0);
  ojLine(moved ? 'Shh, I’m back. Let’s get you to those minnows.'
    : first ? 'An otter pup, boxed in by the logs! And the minnows are right there…' : 'Still stuck, little one? Let’s shift these logs.', 3, look && look.name);
}

// ------------------------------------------------------------------ taps
// which log a tap is on: the space it's in, or a log's edge within a step of it
function ojLogAt(o, x, y) {
  let best = null;
  o.forEach((_, i) => {
    const cells = ojCells(i, o), [c0, r0] = cells[0], [c1, r1] = cells[cells.length - 1];
    const x0 = OJ.x + c0 * OJ.cw, x1 = OJ.x + (c1 + 1) * OJ.cw, y0 = ojRowY(r0), y1 = ojRowY(r1 + 1);
    const dx = Math.max(x0 - x, 0, x - x1), dy = Math.max(y0 - y, 0, y - y1), d = Math.hypot(dx, dy);
    if (d <= 2.5 && (!best || d < best[1])) best = [i, d];
  });
  return best ? best[0] : null;
}
const ojOtterXY = st => [st.x === null ? ojColX(ojReach(st.o)) : st.x, OJ_LANE_FOOT - 5];
function otterTap(x, y) {
  const st = OT();
  if (st.ending) return;
  const o = st.o;
  if (near(x, y, ojOtterXY(st), 8)) {                              // him: a chirp, and a nose at the log in his way
    rxSound('squeak', {x, y});
    st.nudgeAt = G.t;
    heartsAt(ojOtterXY(st)[0], OJ_LANE_FOOT - 16, 1);
    ojSay('He keeps nosing at the log in his way.', 2);
    return;
  }
  const i = ojLogAt(o, x, y);
  if (i === null) {
    const rock = OJ.rocks.find(([c, r]) => near(x, y, [ojColX(c), ojRowY(r) + 5], 7));
    if (rock) { rings.push({x: ojColX(rock[0]), y: ojRowY(rock[1]) + 8, t: G.t}); rxSound('stone', {x, y, k: .4}); ojSay('That stone’s set fast. It won’t budge.', 2); return; }
    if (near(x, y, [ojColX(OJ.cols - 1), OJ_LANE_FOOT - 4], 9)) { st.dart = G.t; rxSound('plip', {x, y}); ojSay('The minnows flick away and come straight back.', 2); return; }
    if (x > OJ.x - 2 && x < OJ.x + OJ.cols * OJ.cw + 2 && y > OJ.y - 2 && y < ojRowY(OJ.rows) + 2) {
      rings.push({x, y, t: G.t}); rxSound('plip', {x, y}); ojSay('Tap a log to push it.', 1.8);
    }
    return;
  }
  const sl = st.slide[i];
  if (sl && G.t - sl.t0 < .3) return;                              // still sliding from the last tap
  const g = ojGrid(o), ahead = ojAhead(o, i, g);
  if (ahead.what === undefined) { ojPush(i); return; }
  ojKnock(i, ahead);
}
// a loose log: one space along, kept at once
function ojPush(i) {
  const st = OT(), o = st.o, before = ojReach(o);
  st.slide[i] = {t0: G.t, from: o[i]};
  o[i]++;
  rxKeep('otter', {o: o.slice()});
  if (st.lit !== null) { st.lit = null; if (MG) MG.lit = null; }
  const [cx, cy] = ojLogMid(i, o);
  rxSound('splosh', {x: cx, y: cy, k: .7});
  setTimeoutGame(() => rings.push({x: cx, y: cy + 4, t: G.t}), .12);
  const after = ojReach(o);
  if (ojFree(o)) { otterFreed(); return; }
  if (after > before) {
    setTimeoutGame(() => { if (mgOn('otter')) { rxSound('squeak', {x: ojColX(after), y: OJ_LANE_FOOT}); heartsAt(ojColX(after), OJ_LANE_FOOT - 16, 2); } }, .5 + (after - before) * .45);
    if (G.t > st.cheerAt) { st.cheerAt = G.t + 6; setTimeoutGame(() => ojSay(['There he goes!', 'He’s through! Keep going…'][after > 2 ? 1 : 0], 1.8, look && look.name), .6); }
  }
}
// a log that's stuck: it knocks against what's in the way, and that bobs
function ojKnock(i, ahead) {
  const st = OT(), [k, , , , d] = OJ.logs[i];
  st.knock = {i, t0: G.t};
  const [lx, ly] = ojLead(i, st.o);
  rxSound('knock', {x: lx, y: ly, k: .8});
  if (typeof ahead.what === 'number') st.bob[ahead.what] = G.t;
  else if (ahead.what === 'rock') rings.push({x: ojColX(ahead.c), y: ojRowY(ahead.r) + 8, t: G.t});
  else st.boom = {x: k === 'h' ? (d > 0 ? OJ.x + OJ.cols * OJ.cw + 1 : OJ.x - 2) : lx, y: k === 'v' ? (d > 0 ? ojRowY(OJ.rows) + 1 : OJ.y - 1) : ly, t0: G.t};
  const was = st.knockedAt[i];
  st.knockedAt[i] = G.t;
  if (was && G.t - was < 1.2) return;                              // a second tap of the same knock
  const n = mgMiss();
  const what = typeof ahead.what === 'number' ? 'another log' : ahead.what === 'rock' ? 'a stone' : 'the boom';
  if (n === 1) ojSay(`Bonk. It’s up against ${what}. Something else has to move first.`, 2.6);
  else if (n > 2 && n % 3 === 0) ojSay(`That one’s stuck against ${what}. Try another.`, 2.2);
}
// where a log's front end is, and its middle (for sounds and rings)
function ojLead(i, o) {
  const [k, , , n, d] = OJ.logs[i], cells = ojCells(i, o), [c, r] = d > 0 ? cells[n - 1] : cells[0];
  return k === 'h' ? [OJ.x + (c + (d > 0 ? 1 : 0)) * OJ.cw, ojRowY(r) + 5] : [ojColX(c), ojRowY(r + (d > 0 ? 1 : 0))];
}
function ojLogMid(i, o) {
  const cells = ojCells(i, o), [c0, r0] = cells[0], [c1, r1] = cells[cells.length - 1];
  return [(ojColX(c0) + ojColX(c1)) / 2, (ojRowY(r0) + ojRowY(r1 + 1)) / 2];
}

// ------------------------------------------------------------------ a pup shows the way
function otterHelp() {
  const st = OT(), who = ojHelper(), d = who && dogKey(who);
  if (st.ending) return;
  const i = ojNext(st.o);
  if (i === null) return;
  if (!d) { st.lit = i; ojSay('That log looks loose. Give it a push!', 2.4); return; }
  const [mx, my] = ojLogMid(i, st.o);
  let bx = Math.max(110, Math.min(160, mx));
  if (Math.abs(bx - OJ.stand[0]) < 10) bx = bx < OJ.stand[0] ? OJ.stand[0] - 13 : OJ.stand[0] + 12;
  ojSay(`${OJ_PUP[who]} trots along the bank, eyes on the logs…`, 2.4);
  dogGo(d, [bx, 637], {speed: 60, pose: 'down_poise', face: [mx, my], then: () => {
    if (!mgOn('otter') || st.ending) return;
    const j = ojNext(st.o);                                        // the logs may have moved while she went
    if (j === null) return;
    st.lit = j;
    dogPose(d, 'down_paw', ojLogMid(j, st.o));
    rxSound('yip', {x: d.x, y: d.y, who: OJ_PUP[who]});
    ojSay(`${OJ_PUP[who]} holds a paw out at that log. Push it!`, 2.6);
  }});
}
function otterOffer() {
  const d = dogKey(MG.helper);
  if (!d) return;
  dogPose(d, 'down_paw', [witch.x, witch.y]);
  rxSound(d.key === 'grey' ? 'arf' : 'yip', {x: d.x, y: d.y, who: OJ_PUP[d.key]});
  ojSay(d.key === 'grey' ? 'Yuuki’s wagging at the logs. She’d show you, if you ask.' : 'Pika’s watching the logs. She’d show you, if you ask.', 3);
}

// ------------------------------------------------------------------ he swims on whenever he can
function otterTick(dt) {
  const st = OT();
  if (st.ending) return;
  ojSwim(st, dt);
}
function ojSwim(st, dt) {
  const want = ojColX(ojReach(st.o));
  if (st.x === null) st.x = want;
  if (Math.abs(want - st.x) > .2) st.x += Math.sign(want - st.x) * Math.min(Math.abs(want - st.x), 26 * dt);
  else if (G.t - st.nudgeAt > 3.6 && ojReach(st.o) < OJ.cols - 1) {     // a nose at the log in his way
    st.nudgeAt = G.t;
    const g = ojGrid(st.o), j = g[(ojReach(st.o) + 1) + ',' + OJ.lane];
    if (typeof j === 'number') setTimeoutGame(() => { if (W_.otter === st) st.bob[j] = G.t; }, .18);
  }
}

// ------------------------------------------------------------------ freed: the minnows, the dive, the shell
// Home and the shell are kept first (rescued, Bram's thanks, the shell in her bag,
// what he remembers), then it plays out, then the card.
function otterFreed() {
  const st = OT();
  if (st.ending || rescued('otter')) return;
  const f = friend('bram');
  st.ending = {t: G.t + .35, from: st.x, bram: heartsOf(f.pts)};
  save.rescued.push('otter'); meet('otter');
  f.pts += 6;
  gain('seashell', 1);
  (save.mem || (save.mem = {})).otter = {shell: true, day: dayKey()};
  if (save.rx) delete save.rx.otter;
  persist();
  st.lit = null;
  if (MG) { MG.help = null; MG.how = 'Go on, little one…'; mgHint(); }
  const at = (s, fn) => setTimeoutGame(() => { if (W_.otter === st && st.ending) fn(); }, s);
  at(.5, () => ojLine('The way’s clear! Go on, little one…', 2.2, look && look.name));
  at(1.75, () => { rxSound('splash', {x: ojColX(OJ.cols - 1), y: OJ_LANE_FOOT}); rings.push({x: ojColX(OJ.cols - 1), y: OJ_LANE_FOOT - 2, t: G.t}); });
  at(2.1, () => rings.push({x: ojColX(OJ.cols - 1) + 3, y: OJ_LANE_FOOT, t: G.t}));
  at(3.2, () => ojLine('He dived… where’s he gone?', 1.8, look && look.name));
  at(4.25, () => { rxSound('plop', {x: OJ.sit[0], y: OJ.sit[1]}); rings.push({x: OJ.sit[0], y: OJ.sit[1] - 1, t: G.t}); witch.dir = 'side'; witch.flip = false; });
  at(4.9, () => ojLine('Oh! He’s brought something up…', 2, look && look.name));
  at(5.9, () => { rxSound('chime', {note: 84}); setTimeoutGame(() => rxSound('chime', {note: 91}), .25); });
  at(6.3, () => { heartsAt(witch.x - 3, witch.y - 40, 3); ojLine('A shell! For me? Thank you, little one.', 2.6, look && look.name); });
  at(7.6, () => heartsAt(OJ.sit[0], OJ.sit[1] - 22, 2));
  at(8.6, () => { if (mgOn('otter')) mgEnd(); G.busy = true; });
  at(9.2, () => { G.busy = false; st.ending.card = true; otterHome(); });
  setTimeoutGame(() => { if (W_.otter === st) delete W_.otter; }, 16);
}
function otterHome() {
  const st = W_.otter, f = friend('bram'), before = st && st.ending ? st.ending.bram : heartsOf(f.pts) - 1;
  brookCard('otter', 'The otter pup is coming home!', 'He rode home in your bag with his head poking out, chattering the whole way. He lives in the ranch pond now.',
    `<div class="need">${img(ITEMS.seashell ? ITEMS.seashell.icon : 'seashell', .75)}<div style="flex: 1">A pretty shell<small>He fetched it from the bottom of the mill pond, just for you.</small></div></div>` +
    `<div class="need">${img('heart', .75)}<div style="flex: 1">Bram ♥ ${heartsOf(f.pts)}<small>${heartsOf(f.pts) > before ? 'Your friendship grew!' : 'Bram will be glad.'} He’ll want to hear all about it.</small></div></div>`);
}

// ------------------------------------------------------------------ drawing
// the logs where they are (sliding, knocking, bobbing), the stones, the boom, him and the minnows
function ojLogDraw(items, st, i, alpha = 1, drift = 0) {
  const [k, c, r, n, d] = OJ.logs[i], sl = st.slide[i];
  let v = st.o[i];
  if (sl) { const kk = Math.min(1, (G.t - sl.t0) / .3); v = sl.from + (st.o[i] - sl.from) * ease(kk); if (kk >= 1) delete st.slide[i]; }
  let x = OJ.x + (k === 'h' ? c + v * d : c) * OJ.cw + 1, y = ojRowY(k === 'v' ? r + v * d : r) + 1;
  if (k === 'h') x += drift * d; else y += drift * d;
  const kn = st.knock;
  if (kn && kn.i === i) { const kk = (G.t - kn.t0) / .22; if (kk < 1) { const p = Math.sin(kk * Math.PI) * 1.5 * d; if (k === 'h') x += p; else y += p; } else st.knock = null; }
  const b = st.bob[i];
  if (b !== undefined) { const kk = (G.t - b) / .5; if (kk < 1) y += Math.round(Math.sin(kk * Math.PI * 2) * 1.2 * (1 - kk) + (kk < .5 ? .6 : 0)); else delete st.bob[i]; }
  const name = OJ.art[i], h = Z.sprites[name][3];
  items.push([y + h - 1, () => sprite(name, Math.round(x), Math.round(y), alpha)]);
}
function ojBoomDraw(alpha = 1) {
  const x0 = OJ.x - 2, x1 = OJ.x + OJ.cols * OJ.cw + 1, y0 = OJ.y - 1, y1 = ojRowY(OJ.rows) + 1;
  const gap0 = ojRowY(OJ.lane) - 1, gap1 = ojRowY(OJ.lane + 1);
  const bm = OT().boom, bob = (x, y) => {
    if (!bm) return 0;
    const kk = (G.t - bm.t0) / .6;
    if (kk >= 1) return 0;
    return Math.hypot(x - bm.x, y - bm.y) < 10 ? Math.round(Math.sin(kk * Math.PI * 2) * (1 - kk) * 1.4) : 0;
  };
  ctx.globalAlpha = alpha;
  const rope = (x, y, i) => pix(x, y + bob(x, y), i % 2 ? '#a3845a' : '#c2a374');
  for (let x = x0; x <= x1; x++) { rope(x, y0, x); rope(x, y1, x + 1); }
  for (let y = y0; y <= y1; y++) if (y < gap0 || y > gap1) { rope(x0, y, y); rope(x1, y, y + 1); }
  const float = (x, y) => { const b = bob(x, y); pix(x, y - 1 + b, '#ff9c84'); pix(x + 1, y - 1 + b, '#e8604a'); pix(x, y + b, '#c4463a'); pix(x + 1, y + b, '#9e3530'); };
  for (let x = x0 + 4; x < x1 - 2; x += 7) { float(x, y0); float(x, y1); }
  for (let y = y0 + 5; y < y1 - 2; y += 7) if (y < gap0 - 1 || y > gap1 + 1) { float(x0, y); float(x1 - 1, y); }
  const post = (x, y) => { for (let j = 0; j < 6; j++) { pix(x, y - j, '#4a3222'); pix(x + 1, y - j, j > 3 ? '#8a6444' : '#6a4a32'); } pix(x, y + 1, 'rgba(222,244,248,.7)'); pix(x + 1, y + 1, 'rgba(222,244,248,.5)'); };
  post(x0 - 1, y0 + 1); post(x1, y0 + 1); post(x0 - 1, y1 + 1); post(x1, y1 + 1);
  post(x0 - 1, gap0); post(x0 - 1, gap1 + 4); post(x1, gap0); post(x1, gap1 + 4);
  ctx.globalAlpha = 1;
}
function ojMinnows(items, st, alpha = 1, scatter = 0) {
  const x = ojColX(OJ.cols - 1), y = OJ_LANE_FOOT - 1, dart = G.t - st.dart < .35 ? 2 : 0;
  if (scatter > 0) {
    items.push([y, () => {
      ctx.globalAlpha = Math.max(0, 1 - scatter);
      for (const [dx, dy] of [[1, -1], [1.4, .3], [.6, 1]]) { const px = x + dx * scatter * 14, py = y - 4 + dy * scatter * 8; pix(px, py, '#e6f2f6'); pix(px + 1, py, '#ffffff'); pix(px - 1, py, '#32506a'); }
      ctx.globalAlpha = 1;
    }]);
    return;
  }
  items.push([y, () => feet(`minnows${Math.floor(G.t * 1.6) % 2}`, x + dart, y, alpha)]);
}
function otterItems(items, t) {
  const st = OT();
  if (st.ending) { ojEndItems(items, st, t); return; }
  if (!rescued('otter')) ojSwim(st, 0);
  items.push([OJ.y - 20, () => ojBoomDraw()]);
  st.o.forEach((_, i) => ojLogDraw(items, st, i));
  for (const [c, r, name] of OJ.rocks) items.push([ojRowY(r) + 10, () => sprite(name, OJ.x + c * OJ.cw + 1, ojRowY(r) + 1)]);
  ojMinnows(items, st);
  const [ox] = ojOtterXY(st), nk = (G.t - st.nudgeAt) / .4, push = nk < 1 ? Math.sin(nk * Math.PI) * 2 : 0;
  items.push([OJ_LANE_FOOT, () => feet(`otter_swim${Math.floor(t * 2.4) % 2}`, ox + push, OJ_LANE_FOOT + 2)]);
}
// chevrons in the water ahead of each log: which way the current takes it. A soft glow on the one a pup points at.
function otterFx(t) {
  const st = OT();
  if (st.ending) { ojEndFx(st, t); return; }
  st.o.forEach((_, i) => {
    if (st.slide[i]) return;
    const [k, , , , d] = OJ.logs[i], [lx, ly] = ojLead(i, st.o), ph = (t * .9 + i * .37) % 1, a = Math.sin(ph * Math.PI) * .55;
    const step = Math.round(ph * 2) * d;
    ctx.globalAlpha = a;
    for (let j = -2; j <= 2; j++) {
      const back = 2 - Math.abs(j);
      if (k === 'h') pix(lx + (d > 0 ? 1 : -2) + step + back * d, ly + j, '#eaf8fb');
      else pix(lx + j, ly + (d > 0 ? 1 : -2) + step + back * d, '#eaf8fb');
    }
    ctx.globalAlpha = 1;
  });
  if (st.lit !== null && st.lit !== undefined) {
    const [mx, my] = ojLogMid(st.lit, st.o);
    glowAt(mx, my, 16, .26 + .1 * Math.sin(t * 4), '255,236,170');
    drawSparkle(mx + 4, my - 6, t, true);
  }
}

// the ending: he swims to the minnows and dives; a trail of bubbles to the bank; up he comes with a shell
function ojEndItems(items, st, t) {
  const E = st.ending, e = G.t - E.t, mx = ojColX(OJ.cols - 1);
  const fade = e < 9.5 ? 1 : Math.max(0, 1 - (e - 9.5) / 2.5), drift = e < 9.5 ? 0 : (e - 9.5) * 1.6;
  if (fade > 0) {
    items.push([OJ.y - 20, () => ojBoomDraw(fade)]);
    st.o.forEach((_, i) => ojLogDraw(items, st, i, fade, drift));
    for (const [c, r, name] of OJ.rocks) items.push([ojRowY(r) + 10, () => sprite(name, OJ.x + c * OJ.cw + 1, ojRowY(r) + 1)]);
  }
  if (e < 1.75) ojMinnows(items, st);
  else if (e < 2.6) ojMinnows(items, st, 1, (e - 1.75) / .85);
  const foot = OJ_LANE_FOOT + 2, swim = name => (x, y) => items.push([y, () => feet(name, x, y)]);
  if (e < 0) swim(`otter_swim${Math.floor(t * 2.4) % 2}`)(E.from, foot);
  else if (e < 1.3) swim(`otter_swim${Math.floor(t * 4) % 2}`)(E.from + (mx - 4 - E.from) * ease(e / 1.3), foot);
  else if (e < 1.55) swim('otter_joy')(mx - 4, foot - 2);                              // up out of the water, a look at them…
  else if (e < 1.8) swim('otter_dive0')(mx - 2, foot);                                // …and down he goes
  else if (e < 2.05) swim('otter_dive1')(mx, foot);
  else if (e < 4.25) {                                                                 // bubbles, under the water, to the bank
    const k = (e - 2.05) / 2.2, bx = mx + (OJ.sit[0] - mx) * k, by = foot + (OJ.sit[1] - foot) * k;
    items.push([by, () => { for (let j = 0; j < 3; j++) { const kk = (t * 2.2 + j * .33) % 1; ctx.globalAlpha = 1 - kk; pix(bx - j * 3, by - 2 - kk * 3, '#eaf8fb'); ctx.globalAlpha = 1; } }]);
  } else if (e < 4.75) swim(`otter_swim${Math.floor(t * 2.4) % 2}`)(OJ.sit[0], OJ.sit[1] + 1);   // up he comes…
  else if (e < 5.9) swim('otter_shell')(OJ.sit[0], OJ.sit[1]);                        // …sat up, holding it out
  else if (e < 12.5) swim(e < 7.2 ? 'otter_joy' : (e % 1.6) < .15 ? 'otter_closed' : 'otter_open')(OJ.sit[0], OJ.sit[1]);
  // the shell: from his paws to her hand, and held there a while
  if (e >= 5.9 && e < 9.8) {
    const [hx, hy] = hand(), from = [OJ.sit[0], OJ.sit[1] - 7], k = Math.min(1, (e - 5.9) / .4);
    const [sx, sy] = arc(from, [hx, hy + 3], ease(k), 6);
    items.push([witch.y + .5, () => feet('shell', sx, sy)]);
  }
}
function ojEndFx(st, t) {
  const e = G.t - st.ending.t;
  if (e > 5.3 && e < 6.4) drawSparkle(OJ.sit[0] + 1, OJ.sit[1] - 12, (e - 5.3) * 1.1, true);
}

// ------------------------------------------------------------------ in town: the jam's always there till he's free
function otterTownItems(items) {
  const st = W_.otter;
  if (st && st.ending) { if (mgOn('otter')) return; ojEndItems(items, st, G.t); return; }
  if (!otterAbout()) return;
  if (mgOn('otter')) { MG.items(items, G.t); return; }
  const s = OT();
  s.o = ojSaved();
  otterItems(items, G.t);
}
// a tap on the jam from anywhere: over to the bank above it, and on with it
function otterJamTap(x, y) {
  if (!otterAbout() || MG) return false;
  if (x < OJ.x - 4 || x > OJ.x + OJ.cols * OJ.cw + 4 || y < OJ.y - 8 || y > ojRowY(OJ.rows) + 4) return false;
  goTo(OJ.stand[0], OJ.stand[1], () => { witch.dir = 'down'; witch.flip = false; setTimeoutGame(otterMeet, .2); });
  return true;
}
// the ducks keep clear of the jam till it's gone
const _wildEnteredOT = wildEntered;
wildEntered = function (id) {
  _wildEnteredOT(id);
  if (id !== 'town' || !save || !zones.town) return;
  const jam = !rescued('otter');
  for (const p of zones.town.props) if (/^duck\d/.test(p.sprite)) p.gone = jam;
};

// ------------------------------------------------------------------ at home: now and then, up on the bank with his shell
// By day, when she's near the pond, every so often he swims to the bank and sits
// holding his shell out to her a while, then slips back in.
const OT_BANK = [733, 491];
function otterBankSit(items, t, loop) {
  if (night()) return false;
  const cyc = Math.floor(G.t / 50), ph = G.t % 50;
  if (BRK.shellCyc !== cyc) { BRK.shellCyc = cyc; BRK.shellOn = Math.hypot(witch.x - OT_BANK[0], witch.y - OT_BANK[1]) < 90; }
  if (!BRK.shellOn || ph > 10.4) return false;
  const [lx, ly] = loop, [bx, by] = OT_BANK;
  let x, y, name;
  if (ph < 1.4) { const k = ease(ph / 1.4); x = lx + (bx - lx) * k; y = ly + (by + 2 - ly) * k; name = `otter_swim${Math.floor(t * 2.4) % 2}`; }
  else if (ph < 9) { x = bx; y = by; name = ph < 1.6 ? 'otter_open' : ph < 6 ? 'otter_shell' : (ph % 1.6) < .15 ? 'otter_closed' : 'otter_joy'; }
  else { const k = ease((ph - 9) / 1.4); x = bx + (lx - bx) * k; y = by + 2 + (ly - by - 2) * k; name = `otter_swim${Math.floor(t * 2.4) % 2}`; }
  if (ph >= 1.4 && BRK.shellUp !== cyc) { BRK.shellUp = cyc; rings.push({x: bx, y: by + 1, t: G.t}); }
  if (ph >= 9 && BRK.shellIn !== cyc) { BRK.shellIn = cyc; rings.push({x: bx, y: by + 1, t: G.t}); }
  BRK.home = [x, y];
  items.push([y, () => feet(name, x, y)]);
  return true;
}
