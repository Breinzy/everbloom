'use strict';
// The dinner bell. Once there are ten of them or more, sitting with everybody every day is a job. So there's a
// bell in the yard and a long trough beside it (nests.js has her build them): one ring a day, and everybody
// comes running.
//
//   Tip it all in   and that's everybody fed, there and then
//   Serve them      five at a time. Each of them's thinking of something: drag it over, or tap it and then tap
//                   them. The first lot are easy. The next lot stop thinking about it after a moment, the third
//                   want two things each, and the last lot swap places. Nobody goes hungry whatever she does;
//                   getting it right first time is worth a feather, and a bit more love all round.
//
// Either way it counts as a snack for every one of them, and serving counts as a pat as well.
//
// save.herd: {day: the last day they all ate, n: how many suppers, best: most right first time, last: who she served}
// Loaded after nests.js; shares the page's globals. The art: tools/art/world/nests.py.

const HERD_FROM = 10, TROUGH = [443, 532], BELL = [363, 517], SUPPER_CU = {live: [387, 466, 112, 92], place: 'Supper', panel: 104, trim: 1};
const herdAll = () => dressFolk().filter(id => !PETS[id]);
const herdS = () => save.herd || (save.herd = {n: 0, best: 0, last: []});
const bellMine = () => bdDone('bell'), bellRung = () => !!save.herd && save.herd.day === dayKey();
FX.dinner = (k = 1) => { for (const [f, d, p] of [[523, 1.5, .07], [1047, 1.1, .035], [1568, .7, .018], [2630, .3, .008]]) SND.tone({f, d, peak: p * k, lp: 3600}); };

// ------------------------------------------------------------------ in the yard
const _homeLayersHD = homeLayers;
homeLayers = function (zs) {
  _homeLayersHD(zs);
  if (!save || !NS.j) return;
  for (const n in NS.j) zs.Z.sprites[n] = NS.j[n].concat(NS.sheet);
  if (!bellMine()) return;
  const S = zs.Z.sprites, put = (sprite, x, base, k) => ({sprite, x, y: base - S[sprite][3], base, alpha: 1, herd: k});
  zs.props = zs.props.concat(put('bell0', BELL[0] - 4, BELL[1], 'bell'), put(bellRung() ? 'trough3' : 'trough0', TROUGH[0] - 32, TROUGH[1], 'trough'));
  for (let gy = 0; gy < zs.GH; gy++) for (let gx = 0; gx < zs.GW; gx++) {
    const x = (gx + .5) * zs.C, y = (gy + .5) * zs.C;
    if (Math.abs(x - TROUGH[0]) < 31 && y > TROUGH[1] - 9 && y < TROUGH[1] + 1 || Math.abs(x - BELL[0]) < 5 && y > BELL[1] - 6 && y < BELL[1] + 1) zs.solid[gy * zs.GW + gx] = 1;
  }
};
const herdProp = k => props.find(p => p.herd === k);
function herdYard() { if (G.zone === 'home') refreshHome(); }
function bellSwing(n = 3) {                                                  // to and fro, and to and fro
  const p = herdProp('bell');
  lfFx('dinner');
  for (let i = 0; i < n * 2; i++) setTimeoutGame(() => { if (!p) return; p.sprite = 'bell' + (i === n * 2 - 1 ? 0 : i % 2 + 1); if (i && i % 2 === 0) lfFx('dinner', .8); }, .02 + i * .24);
}
const _wildTapHD = wildTap;
wildTap = function (x, y) {
  if (Z.id === 'home' && bellMine() && !modal() && !MG && (x > BELL[0] - 10 && x < BELL[0] + 26 && y > BELL[1] - 48 && y < BELL[1] + 5 || Math.abs(x - TROUGH[0]) < 34 && y > TROUGH[1] - 22 && y < TROUGH[1] + 6)) {
    const go = () => { faceToward(witch, 0, -1); setTimeoutGame(bellTap, .1); }, n = nearestFree(BELL[0] + 12, BELL[1] + 12);
    if (!n || Math.hypot(witch.x - n[0], witch.y - n[1]) < 14 || !walkTo(n[0], n[1], go)) go();
    return true;
  }
  return _wildTapHD(x, y);
};
function bellTap() {
  if (modal() || MG) return;
  bellSwing();
  if (bellRung()) { say(oneOf(['They’ve all had theirs. Same again tomorrow.', 'Nobody’s coming. They’re full.', 'It’s a nice noise, though.']), 3); return; }
  if (!herdAll().length) return;
  const ask = () => {
    if (MG || G.zone !== 'home') return;
    if (modal() || G.busy) { setTimeoutGame(ask, .5); return; }              // (something else came up: it waits its turn)
    const n = herdAll().length;
    openSheet('supper', 'Supper’s up!', 'dinnerbell', `<p>That’s all ${n} of them on their way, and every one of them’s hungry.</p><p class="uses">Tip it in and they’ll sort it out between them. Or serve it yourself: they’ll love you for it, and somebody always leaves a feather or two.</p>` +
      '<div class="orrow"><button type="button" class="btn ghost" data-tip>Tip it all in</button><button type="button" class="btn" data-serve>Serve them</button></div>');
    $('#sheet-body [data-tip]').addEventListener('click', () => { closeSheet(); herdTip(); });
    $('#sheet-body [data-serve]').addEventListener('click', () => { closeSheet(); supper(); });
  };
  setTimeoutGame(ask, 1.3);
}

// ------------------------------------------------------------------ what it's worth to them
function herdGive(ids, what, more) {                                         // a snack or a pat, for all of these. more: who gets one extra. Who's gone up a heart?
  const today = dayKey(), up = [];
  for (const id of ids) {
    const K = isKin(id) && kinOf(id), T = trustOf(id), was = heartsOfTrust(T.pts);
    if (T[what] !== today) { T[what] = today; T.pts += K && K.role === 'kit' ? 2 : 1; }
    if (more && more.has(id)) T.pts++;
    if (heartsOfTrust(T.pts) > was) up.push(id);
  }
  return up;
}
function herdFed() {                                                         // they've all eaten, from the moment she says so
  const S = herdS();
  let up = [];
  together(() => { up = herdGive(herdAll(), 'fed'); S.day = dayKey(); S.n++; });
  return up;
}
const herdUp = up => up.length ? up.length > 3 ? `${up.slice(0, 2).map(id => dressCalled(id)).join(', ')} and ${up.length - 2} more trust you a bit more.` : `${listAnd(up.map(id => dressCalled(id)))} trust${up.length > 1 ? '' : 's'} you a bit more.` : '';
function herdTip() {
  const up = herdFed(), p = herdProp('trough'), n = herdAll().length;
  lfFx('rustle', {k: .8});
  for (let i = 1; i < 4; i++) setTimeoutGame(() => { if (p) p.sprite = 'trough' + i; lfFx('munch', {k: .5}); for (let j = 0; j < 7; j++) acreDust(TROUGH[0] + Math.random() * 50 - 25, TROUGH[1] - 14, j % 2 ? '#f6ce70' : '#e2a852'); }, i * .3);
  setTimeoutGame(() => { for (let i = 0; i < 4; i++) hearts.push({x: TROUGH[0] - 24 + i * 16, y: TROUGH[1] - 26 - i % 2 * 5, t: G.t + i * .1}); toast('Supper’s done', `All ${n} of them have eaten. ${herdUp(up)}`.trim(), 'dinnerbell'); }, 1.3);
}

// ------------------------------------------------------------------ serving it out
const SUP_FOOD = ['carrot', 'apple', 'minnow', 'pear'], SUP_LIKES = {fox: 'minnow', bunny: 'carrot', hedgehog: 'apple', redpanda: 'apple', fawn: 'pear', owl: 'minnow', otter: 'minnow'};
const SUP_AT_ = [[-45, 4], [-23, -14], [0, -17], [23, -14], [45, 4]], SUP_EACH = 5, SUP_SKIP = new Set(['stag', 'axolotl']);
// each lot's a bit more to keep in her head than the last
const SUP_LOT = [{how: 'Everybody’s thinking of something. Drag it over to them.'}, {fade: 3.4, how: 'This lot won’t think about it for long.'}, {two: 1, how: 'Two things each, please.'}, {fade: 3, swap: 1, how: 'Watch this lot. They don’t stay put.'}];
let SP = null;
function supper() {
  if (MG || !herdAll().length) return;
  if (!NS.j || !fieldArt(Z) || !mfArt(Z) || !famArt(Z) || !ringArt() || !nearReady()) { artWait('acre', supper, () => true); return; }
  const S = herdS(), can = herdAll().filter(id => !SUP_SKIP.has(id)).sort(() => Math.random() - .5).sort((a, b) => (S.last || []).includes(a) - (S.last || []).includes(b));
  const all = can.slice(0, SUP_EACH * SUP_LOT.length), up = herdFed();
  SP = {up, t: 0, q: all.slice(), all, lot: -1, who: [], s: 'in', sel: null, grab: null, fly: [], first: new Set(), clean: 0, fed: 0, told: 0};
  mgStart({k: 'supper', cu: {...SUPPER_CU, hide: herdAll().concat('egg', 'stag')}, how: '', tap: dnTap, drag: dnDrag, drop: dnDrop, tick: dnTick, items: dnItems, fx: dnFx, abort: dnLeave});
  dnLot();
}
function dnLot() {
  const S = SP, L = SUP_LOT[++S.lot], ids = S.q.splice(0, SUP_EACH);
  S.at = S.t; S.s = 'in'; S.sel = S.grab = null; S.slip = 0;
  const spots = SUP_AT_.slice().sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])).slice(0, ids.length).sort((a, b) => a[0] - b[0]);
  S.who = ids.map((id, i) => {
    const kind = isKin(id) ? kinOf(id).kind : id, like = SUP_LIKES[kind], a = like && Math.random() < .45 ? like : oneOf(SUP_FOOD), side = spots[i][0] < 0 || !spots[i][0] && i % 2 ? -1 : 1;
    const x = TROUGH[0] + spots[i][0], y = TROUGH[1] + spots[i][1];
    return {id, S: {gait: ringGait(id), run: 0}, x: TROUGH[0] + side * (96 + i * 9), y, tx: x, ty: y, wants: L.two ? [a, oneOf(SUP_FOOD.filter(f => f !== a))] : [a], got: 0, ph: Math.random() * 6, joy: 0, no: -9, peek: 0, i};
  });
  if (!L.two && new Set(S.who.map(w => w.wants[0])).size === 1 && ids.length > 1) S.who[0].wants = [oneOf(SUP_FOOD.filter(f => f !== S.who[1].wants[0]))];
  cuHow(L.how); lfFx('rustle', {k: .4});
}
const dnAsk = w => { const L = SUP_LOT[SP.lot]; return !L.fade || SP.t - SP.shown < L.fade || w.peek > SP.t; };       // is it still thinking of it, for anybody to see?
const dnWho = (x, y, r = 16) => SP.who.filter(w => w.got < w.wants.length).map(w => [Math.min(Math.hypot(x - w.x, y - w.y + 9), Math.hypot(x - w.x, y - w.y + 31)), w]).filter(e => e[0] < r).sort((a, b) => a[0] - b[0]).map(e => e[1])[0];
const dnBox = i => [TROUGH[0] - 40.5 + i * 27, TROUGH[1] + 20], dnFood = (x, y) => SUP_FOOD.findIndex((f, i) => { const [bx, by] = dnBox(i); return Math.abs(x - bx) < 13.5 && y > by - 22 && y < by + 9; });
function dnTap(x, y) {
  const S = SP;
  if (!S || S.s !== 'serve') return;
  const f = dnFood(x, y);
  if (f >= 0) { S.sel = f; S.grab = {f, x, y: y - 4}; lfFx('pop', {k: .5}); return; }
  const w = dnWho(x, y, 19);
  if (!w) return;
  if (S.sel !== null) dnGive(w, S.sel, dnBox(S.sel));
  else if (!dnAsk(w)) { w.peek = S.t + 1.3; w.slow = 1; lfFx('tick'); }
  else if (!S.taught) { S.taught = 1; cuHint('Tap one of the baskets first, or drag it over.', 2.6); }
}
function dnDrag(x, y) { const g = SP && SP.grab; if (g) { g.on = 1; g.x = x; g.y = y - 6; } }
function dnDrop(x, y) {
  const S = SP, g = S && S.grab;
  if (!g) return;
  S.grab = null;
  const w = g.on && dnWho(x, y - 4, 21);
  if (w) dnGive(w, g.f, [g.x, g.y]);
}
function dnGive(w, f, from) {
  const S = SP, food = SUP_FOOD[f];
  if (S.s !== 'serve') return;
  if (!w.wants.slice(w.got ? 0 : 0).some((o, i) => o === food && !(w.done || []).includes(i))) {        // not that: a shake of the head, and it thinks of it again
    w.no = S.t; w.miss = 1; S.slip++; w.peek = S.t + 1.8; lfFx('boop', {k: .7});
    if (!S.told++) cuHint(`${dressCalled(w.id)} would sooner have something else.`, 2.2);
    return;
  }
  (w.done = w.done || []).push(w.wants.indexOf(food)); w.got++;
  S.fly.push({food, from, to: [w.x, w.y - 2], t: S.t, w}); S.sel = null;
  if (w.got < w.wants.length) return;
  S.fed++;
  if (!w.miss && !w.slow) S.first.add(w.id);
  const p = herdProp('trough'); if (p) p.sprite = 'trough' + Math.min(3, 1 + Math.floor(S.fed / S.all.length * 2.99));
  if (S.who.every(w => w.got >= w.wants.length)) {
    S.s = 'eat'; S.at = S.t;
    if (!S.who.some(w => w.miss || w.slow)) { S.clean++; setTimeoutGame(() => { if (SP === S) { cuHint(oneOf(['All right first time!', 'Every single one!', 'You know them all so well.']), 1.6); lfFx('sparkle'); } }, .5); }
  }
}
function dnTick(dt) {
  const S = SP;
  if (!S) return;
  S.t += dt;
  const L = SUP_LOT[S.lot], move = (w, x, y, v) => { const d = Math.hypot(x - w.x, y - w.y), k = Math.min(1, v * dt / (d || 1)); w.dir = Math.sign(x - w.x) || w.dir; w.x += (x - w.x) * k; w.y += (y - w.y) * k; w.S.run += Math.min(d, v * dt); w.go = d > .6; return d <= .6; };
  if (S.s === 'in') {
    let all = true;
    for (const w of S.who) if (S.t - S.at > w.i * .1) all = move(w, w.tx, w.ty, 105) && all; else all = false;
    if (all) { S.s = 'serve'; S.shown = S.t; for (const w of S.who.slice(0, 2)) if (Math.random() < .7) nearVoice(w.id); }
  } else if (S.s === 'serve') {
    if (L.swap && !S.swapped && S.t - S.shown > L.fade + .2) {                // off they go: two pairs change places
      S.swapped = 1; const o = S.who.slice().sort(() => Math.random() - .5);
      for (let i = 0; i + 1 < Math.min(4, o.length); i += 2) { const [a, b] = [o[i], o[i + 1]]; [a.tx, b.tx] = [b.tx, a.tx]; [a.ty, b.ty] = [b.ty, a.ty]; }
      lfFx('rustle', {k: .5});
    }
    for (const w of S.who) move(w, w.tx, w.ty, 34);
  } else if (S.s === 'eat' && S.t - S.at > 1.5) { S.s = 'out'; S.at = S.t; for (const w of S.who) { w.tx = w.x < TROUGH[0] ? TROUGH[0] - 110 : TROUGH[0] + 110; } S.swapped = 0; }
  else if (S.s === 'out') {
    for (const w of S.who) move(w, w.tx, w.ty, 120);
    if (S.t - S.at > .75) { if (S.q.length) dnLot(); else dnEnd(); }
  }
  for (const f of S.fly) if (!f.in && S.t - f.t > .28) { f.in = 1; f.w.joy = S.t + (f.w.got >= f.w.wants.length ? 9 : .6); lfFx('munch', {k: .5}); if (f.w.got >= f.w.wants.length) { lfFx('heart', {k: .6}); heartsAt(f.w.x, f.w.y - 22, 2); } }
  S.fly = S.fly.filter(f => !f.in);
}
const nearVoice = id => { const w = nearWho(id); if (w) w.voice(); };
function dnEnd() {
  const S = SP, H = herdS(), was = H.best || 0, n = S.first.size, feathers = 1 + S.clean;
  let up = [];
  S.s = 'done';
  together(() => { up = herdGive(herdAll(), 'pet', S.first); H.best = Math.max(was, n); H.last = S.all.slice(); gain('feather', feathers); did('supper'); });
  up = [...new Set(S.up.concat(up))];
  mgEnd(); SP = null; herdYard();
  if (sfxOn()) FX.jingle(S.clean === S.lot + 1 ? 'fish' : 'item');
  const rest = herdAll().length - S.all.length;
  openSheet('supper', 'All fed!', 'dinnerbell', `<div class="sr-won"><span class="bn-n">${n}<small> of ${S.all.length}</small></span></div><p style="text-align: center">right first time${n > was && was ? ', and that’s your best yet' : ''}.</p>` +
    `<div class="orwho"><span>${img('feather', .6)} ${feathers} feather${feathers > 1 ? 's' : ''}</span></div>` +
    (up.length || rest > 0 ? `<p class="uses" style="text-align: center">${[herdUp(up), rest > 0 ? `The other ${rest} are finishing up what’s left.` : ''].filter(Boolean).join(' ')}</p>` : '') +
    '<div class="orrow"><button type="button" class="btn" data-no>Lovely</button></div>');
  $('#sheet-body [data-no]').addEventListener('click', () => closeSheet());
}
function dnLeave() {                                                         // off she goes: they'll see to themselves, and they've all eaten
  SP = null; herdYard();
  setTimeoutGame(() => toast('Supper’s done', 'They’ve helped themselves to the rest.', 'dinnerbell'), .4);
}

// ------------------------------------------------------------------ drawing it
function dnBubble(x, y, icons, dots, k) {                                    // what it's thinking of, over its head
  const w = 17, h = 3 + Math.max(1, icons.length) * 14, X = q(x - w / 2), Y = q(y - h);
  ctx.save(); ctx.globalAlpha = k;
  ctx.fillStyle = '#4a3550'; ctx.fillRect(X + 1, Y, w - 2, h); ctx.fillRect(X, Y + 1, w, h - 2); ctx.fillRect(q(x) - 2, Y + h, 4, 1); ctx.fillRect(q(x) - 1, Y + h + 1, 2, 1);
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(X + 2, Y + 1, w - 4, h - 2); ctx.fillRect(X + 1, Y + 2, w - 2, h - 4); ctx.fillRect(q(x) - 1, Y + h - 1, 2, 1);
  if (dots) for (let i = 0; i < 3; i++) { ctx.fillStyle = '#8a7490'; ctx.fillRect(q(x) - 5 + i * 4, Y + 8, 2, 2); }
  else icons.forEach((f, i) => { const im = f && giftImg(ITEMS[f].icon); if (!im) return; const s = Math.min(1, 14 / Math.max(im.width, im.height)), a = im.width * s, b = im.height * s; ctx.drawImage(im, q(X + w / 2 - a / 2), q(Y + 1.5 + 14 * (i + .5) - b / 2), a, b); });
  ctx.restore();
}
function dnItems(items) {
  const S = SP;
  if (!S) return;
  for (const w of S.who) {
    const shake = S.t - w.no < .45 ? Math.round(Math.sin((S.t - w.no) * 40) * 2) : 0;
    items.push([w.y, () => {
      if (!w.go || S.s === 'serve' && !S.swapped) { ringBeast(w.id, w.S, w.x + shake, w.y, S.t + w.ph, {still: true, joy: w.joy > S.t}); return; }
      ctx.save(); if (w.dir < 0) { ctx.translate(q(w.x) * 2, 0); ctx.scale(-1, 1); } ringBeast(w.id, w.S, w.x, w.y, S.t + w.ph, {}); ctx.restore();
    }]);
  }
  SUP_FOOD.forEach((f, i) => {
    const [x, y] = dnBox(i), im = giftImg(ITEMS[f].icon), on = S.sel === i;
    items.push([y, () => {
      if (on) cuGlow(x, y - 8, 17, .5, '255,236,170', true);
      sprite('basket_back', q(x - 13), q(y - 15));
      if (im) { const s = Math.min(1, 17 / im.height); for (const [dx, dy] of [[-5, -8], [5, -8], [0, -10]]) ctx.drawImage(im, q(x + dx - im.width * s / 2), q(y + dy - im.height * s / 2 - (on ? 1 + Math.abs(Math.sin(S.t * 6)) : 0)), im.width * s, im.height * s); }
      sprite('basket_front', q(x - 13), q(y - 12));
    }]);
  });
}
function dnFx() {
  const S = SP;
  if (!S) return;
  if (S.s === 'serve') for (const w of S.who) {
    if (w.got >= w.wants.length) continue;
    const k = Math.min(1, (S.t - S.shown - w.i * .07) * 6); if (k <= 0) continue;
    const ask = dnAsk(w), left = w.wants.filter((f, i) => !(w.done || []).includes(i));
    dnBubble(w.x, w.y - 24 - (w.S.gait.sit ? 0 : 2) + Math.round(Math.sin(S.t * 2 + w.ph) * .6), ask ? left : left.slice(0, 1), !ask, k);
  }
  for (const f of S.fly) { const k = Math.min(1, (S.t - f.t) / .28), im = giftImg(ITEMS[f.food].icon), [x, y] = arc(f.from, f.to, k, 9); if (im) ctx.drawImage(im, q(x - im.width / 2), q(y - im.height)); }
  const g = S.grab;
  if (g && g.on) { const im = giftImg(ITEMS[SUP_FOOD[g.f]].icon); cuGlow(g.x, g.y, 12, .45, '255,246,210', true); if (im) ctx.drawImage(im, q(g.x - im.width / 2), q(g.y - im.height / 2)); }
  drawParts(); drawGlints();
  if (S.lot === 0 && S.s === 'serve' && !S.fed && !g && S.t - S.shown > 1.6 && !herdS().best) {        // the first time, a hand shows how
    const w = S.who.find(w => !w.got), i = SUP_FOOD.indexOf(w.wants[0]), a = dnBox(i), k = (S.t % 2.4) / 1.6;
    if (k < 1.3) { const e = ease(Math.min(1, k)); nb('nb_hand', a[0] + (w.x - a[0]) * e, a[1] - 8 + (w.y - a[1]) * e, Math.min(1, k * 5, (1.3 - k) * 5) * .95); }
  }
}
document.head.insertAdjacentHTML('beforeend', '<style>.bn-n small { font: 500 20px/24px Nunito, sans-serif; color: var(--soft); }</style>');

// ------------------------------------------------------------------ in Up next, and the letter
const _readyIdeasHD = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasHD();
  if (!save || G.intro || !zones.home || !bellMine() || bellRung() || !herdAll().length) return out;
  const o = {key: 'bell', icon: 'dinnerbell', text: 'Ring the dinner bell', zone: 'home', at: [BELL[0] + 10, BELL[1] - 20], plain: 'It’s in the yard, by the Everbloom. One ring, and that’s everybody fed for the day.'}, i = out.findIndex(o => /^(dry|pet:|feed:|plant)/.test(o.key));
  out.splice(i < 0 ? out.length : i, 0, o);
  return out;
};
MAIL.bell = {from: 'Alec', icon: 'dinnerbell', after: () => false,
  text: 'It’s Alec again. I counted them this morning. Then one of them moved, so I counted them again.\n\nYou can’t sit down with that many every day. You’d never get your boots off.\n\nI’ve pegged out a spot by the tree for a dinner bell, and a trough. Twenty wood and ten stone does it. One ring and they all come running.',
  ps: 'P.S. Please don’t ring it before seven.'};
