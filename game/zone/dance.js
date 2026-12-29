'use strict';
// The Stone Stage: the cockatoo's game on Coconut Island. It knows all the steps, and it's never
// once had any music. There are three drums. Flowers come down to them, one for every beat.
//
//   A tap        on the drum, as its flower lands: that's the tune, and she's the one playing it
//   Missed       the note's gone, and so's the step. The band plays on
//   Doing well   people come and join in
//
// Three tunes, made up for this. She plays the tune itself, note for note; the band under it (a pad,
// a bassoon, a clarinet on the off beats, two low drums) goes along by itself, by the same clock as
// the flowers, a fifth of a second ahead. With the sound off it's all there to see. The shells are
// for how many steps were in time. Registered in ISLE_G (islanders.js). Pictures:
// tools/art/world/islegames.py (id_…).

const ID_CU = {w: 132, h: 150, place: 'The Flat Stone', panel: 100, trim: 1};
const ID_TOP = 60, ID_HIT = 133, ID_X = [22, 66, 110], ID_X0 = [50, 66, 82], ID_COL = ['#ff80a0', '#ffcc5c', '#68c4e2'];      // where the flowers start, where they land, and the lanes
// A bar is eight half-beats: 1 to 9 a step of the scale (0: the one below), . leave the last one ringing. Capitals below are two drums at once.
const ID_TUNES = [
  {t: 'Slow Sand', bpm: 92, lead: 2, need: [.62, .86], form: 'aAbBaA',
    a: ['1.3.5...', '6.5.3...', '4.3.2.4.', '5.......'], A: ['1.3.5...', '6.5.3...', '4.3.2...', '1.......'],
    b: ['6...6.5.', '3...5...', '6...6.5.', '2...2...'], B: ['6.8.6.5.', '3...5...', '4.3.2...', '1.......'],
    ch: {a: ['I', 'vi', 'IV', 'V'], A: ['I', 'vi', 'V', 'I'], b: ['IV', 'I', 'IV', 'V'], B: ['IV', 'I', 'V', 'I']}},
  {t: 'Low Tide Hop', bpm: 106, lead: 1.75, need: [.6, .84], form: 'aAbBaAbB',
    a: ['1..3..5.', '6..5..3.', '4..6..5.', '5...3.2.'], A: ['1..3..5.', '6..5..3.', '4.3.2.0.', '1.......'],
    b: ['8.7.6...', '5..6..3.', '8.7.6...', '5.......'], B: ['8.7.6.5.', '6..5..3.', '4.3.2.3.', '1.......'],
    ch: {a: ['I', 'vi', 'IV', 'V'], A: ['I', 'vi', 'V', 'I'], b: ['IV', 'I', 'ii', 'V'], B: ['IV', 'vi', 'V', 'I']}},
  {t: 'Everybody Up', bpm: 120, lead: 1.55, need: [.56, .8], form: 'aAbBcaAbB', two: true,
    a: ['1.35..6.', '5..3.35.', '6.86..5.', '3.21.2..'], A: ['1.35..6.', '5..3.35.', '6.5.4.2.', '1...1.1.'],
    b: ['8..8.76.', '5.6.3...', '8..8.79.', '5...567.'], B: ['8..8.76.', '5.6.3.5.', '4.4.3.2.', '1...5.1.'], c: ['1...1...', '3...3...', '4.4.4.4.', '5.5.5555'],
    ch: {a: ['I', 'vi', 'IV', 'V'], A: ['I', 'vi', 'V', 'I'], b: ['IV', 'I', 'IV', 'V'], B: ['IV', 'I', 'V', 'I'], c: ['I', 'vi', 'IV', 'V']}},
];
const ID_DEG = [64, 65, 67, 69, 70, 72, 74, 76, 77, 79];                      // F major, from the E below
const ID_CH = {I: [41, 57, 60, 65], vi: [38, 57, 62, 65], IV: [46, 58, 62, 65], V: [48, 55, 60, 64], ii: [43, 58, 62, 67]};
const ID = {s: null};

// the whole of it: every flower, and everything the band does, in beats from the first bar
function idChart(T) {
  const notes = [], band = [];
  let b = 4, lane = 0, was = null;
  const bar = (at, ch, thin) => {
    const [root, ...v] = ID_CH[ch];
    for (const n of v) band.push({b: at, i: 'pad', n, len: 4, v: 1.15});
    band.push({b: at, i: 'bassoon', n: root, len: 1.2, v: .8}, {b: at + 1.5, i: 'bassoon', n: root + (root < 45 ? 7 : -5), len: 1, v: .55}, {b: at + 3, i: 'bassoon', n: root, len: .8, v: .65});
    if (!thin) for (const o of [.5, 1.5, 2.5, 3.5]) for (const n of v.slice(1)) band.push({b: at + o, i: 'clarinet', n, len: .22, v: o % 2 === .5 ? .3 : .22});
    for (const [o, lo] of [[0, 1], [1.5, 0], [2, 1], [3, 0], [3.5, 0]]) band.push({b: at + o, i: lo ? 'low' : 'tom'});
  };
  bar(0, 'I', true);
  for (const [pi, p] of [...T.form].entries()) T[p].forEach((row, r) => {
    bar(b, T.ch[p][r], pi === 0);
    if (r % 2 === 0) was = null;
    for (let i = 0; i < 8; i++) {
      const c = row[i]; if (c === '.') continue;
      const d = +c, n = ID_DEG[d];
      let len = 1; while (i + len < 8 && row[i + len] === '.') len++;
      lane = was === null ? (d < 3 ? 0 : d < 6 ? 1 : 2) : clamp(lane + Math.sign(d - was), 0, 2);        // up the scale's to the right, and down's to the left
      was = d;
      const f = {b: b + i / 2, lane, n, len: len / 2};
      if (T.two && i === 0 && r === 3 || T.two && p === 'c' && i % 4 === 0 && r < 2) f.two = lane === 1 ? (pi % 2 ? 0 : 2) : 2 - lane;
      notes.push(f);
    }
    b += 4;
  });
  for (const n of ID_CH.I.slice(1)) band.push({b, i: 'pad', n, len: 5, v: 1.2});
  band.push({b, i: 'bassoon', n: 41, len: 3, v: .8}, {b, i: 'low'}, {b, i: 'flute', n: 77, len: 3, v: .5});
  return {notes, band: band.sort((x, y) => x.b - y.b), end: b};
}

// ------------------------------------------------------------------ what it sounds like
const ID_VOL = .64;                                                         // no louder than the rest of the game's music
function idOut(bus, wet) {                                                   // a way out to the speakers, and a share of it to the hall
  const s = ID.s, k = bus + 'Out';
  if (s[k]) return s[k];
  const g = SND.ctx.createGain(), w = SND.ctx.createGain(); g.gain.value = ID_VOL; g.connect(SND.bus[bus]); w.gain.value = wet; g.connect(w).connect(SND.verbM);
  return (s[k] = g);
}
function idBand(e, t, sec) {
  if (!SND.live || SND.mode === 'off') return;
  if (e.i === 'low') { SND.tone({t, f: 96, f2: 58, glide: .07, a: .004, d: .24, peak: .15 * ID_VOL, bus: 'music', send: .05}); return; }
  if (e.i === 'tom') { SND.tone({t, f: 168, f2: 118, glide: .05, a: .004, d: .14, peak: .055 * ID_VOL, bus: 'music', pan: .25, send: .08}); return; }
  if (SND.mode === 'all') MUS_INST[e.i](idOut('music', .3), e.n, t, e.len * sec, e.v);
}
function idPlay(f, good, t = SND.now()) {                                    // her: a drum, and the note of the tune that goes with it
  if (!SND.live || SND.mode === 'off') return;
  const s = ID.s, sec = 60 / s.T.bpm, low = [118, 150, 188][f.lane];
  SND.tone({t, f: low * 1.5, f2: low, glide: .035, a: .002, d: .17, peak: .17 * ID_VOL, bus: 'sfx', pan: (f.lane - 1) * .3, send: .06});
  SND.tone({t, f: SND.midi(f.n + 12), a: .004, d: .32, peak: (good ? .045 : .028) * ID_VOL, bus: 'sfx', send: .25});
  MUS_INST.ocarina(idOut('sfx', .3), f.n, t, Math.min(1.3, f.len) * sec * .92, good ? .95 : .7);
}
const _musicWantedID = musicWanted;
musicWanted = function () { return ID.s ? null : _musicWantedID(); };         // (the place's own music waits outside)

// ------------------------------------------------------------------ the dance
function idStart(tier) {
  const T = ID_TUNES[tier], S = isleG('cockatoo'), learn = !S.taught;
  if (MUS.piece && !MUS.piece.fading && SND.live) musFade(MUS.piece, .6);
  const s = ID.s = {tier, T, ...idChart(T), t: 0, beat: -4.5, bi: 0, hit: 0, neat: 0, miss: 0, run: 0, best: 0, pose: null, bang: [-9, -9, -9], bits: [], pops: [], over: 0, crowd: [], up: 0};
  if (learn) { s.notes.unshift(...[0, 1, 2].map(i => ({b: -10 + i * 2, lane: i, n: [65, 69, 72][i], len: 1.5, wait: true}))); s.beat = -13; }        // three to try, that wait for her
  s.all = s.notes.length;
  mgStart({k: 'dance', cu: ID_CU, how: learn ? 'Tap the drum when its flower lands on it.' : 'Tap each drum as its flower lands.', tap: idTap, drag: () => {}, tick: idTick, under: idUnder, items: idItems, fx: idFx, abort: () => { idQuiet(); ID.s = null; }});
  if (sfxOn()) FX.squawk({k: .7});
  idMeter();
}
function idQuiet() { const s = ID.s; if (s && SND.live) for (const k of ['musicOut', 'sfxOut']) if (s[k]) { const g = s[k].gain, t = SND.now(); g.setValueAtTime(ID_VOL, t); g.setTargetAtTime(0, t, .12); } }
const idShare = s => s.hit / Math.max(1, s.all);
const idShells = s => idShare(s) >= s.T.need[1] ? 3 : idShare(s) >= s.T.need[0] ? 2 : 1;
const idMeter = () => { const s = ID.s; acMeter('hibiscus', s.hit, clamp(s.beat / s.end, 0, 1), s.run > 3 ? `${s.run} in a row` : ' '); };

function idTap(x) {
  const s = ID.s;
  if (!s || s.over) return;
  const lane = x < 45 ? 0 : x < 87 ? 1 : 2, sec = 60 / s.T.bpm;
  s.bang[lane] = s.t;
  let f = null, best = .19;
  for (const n of s.notes) {
    if (n.done || n.lane !== lane && n.two !== lane) continue;
    const off = Math.abs(n.b - s.beat) * sec;
    if (n.held || off < best) { best = n.held ? 0 : off; f = n; }
    if ((n.b - s.beat) * sec > .3) break;
  }
  if (!f) { if (SND.live && SND.mode !== 'off') SND.tone({f: [118, 150, 188][lane] * 1.4, f2: [118, 150, 188][lane], glide: .035, a: .002, d: .12, peak: .07 * ID_VOL, bus: 'sfx'}); return; }      // just a drum: no harm done
  const neat = best < .085;
  f.done = s.t; f.good = true; s.hit++; if (neat) s.neat++;
  s.run++; s.best = Math.max(s.best, s.run); s.pose = {lane, t: s.t, neat};
  if (f.held) { s.hold = null; if (s.notes[s.notes.indexOf(f) + 1].wait === undefined) cuHow('That’s all there is to it. Here comes the band!'); }
  idPlay(f, neat);
  for (const l of f.two === undefined ? [f.lane] : [f.lane, f.two]) {
    s.bang[l] = s.t;
    for (let i = 0; i < (neat ? 9 : 5); i++) igBit(s, {x: ID_X[l], y: ID_HIT, vx: rr(-46, 46), vy: rr(-60, -14), g: 110, life: .7, c: i % 3 ? ID_COL[l] : '#fff6d8'});
  }
  if (s.run % 10 === 0) igPop(s, oneOf(['Look at it go!', 'That’s it!', 'Lovely!', 'Go on!']), 66, 44);
  else if (neat && s.run % 5 === 0) igPop(s, 'Spot on!', clamp(ID_X[lane], 34, 98), ID_HIT - 16);
  const want = Math.floor(clamp(s.hit / s.all * 1.35, 0, 1) * ID_WHO().length);
  if (s.crowd.length < want) { s.crowd.push({id: ID_WHO()[s.crowd.length], t: s.t}); if (sfxOn()) FX.pop({k: .6}); }
  idMeter();
}
// whoever turns up, in the order they do
const ID_WHO = () => ID.who && ID.who.s === ID.s ? ID.who.ids : (ID.who = {s: ID.s, ids: ['crab', 'crab', 'grey', 'blonde', ...['monkey', 'piglet', 'turtle', 'otter', 'bunny'].filter(rescued).slice(0, 2)]}).ids;
const ID_SPOT = [[12, 58], [120, 58], [27, 47], [105, 47], [11, 41], [121, 41]];

function idTick(dt) {
  const s = ID.s;
  if (!s) return;
  s.t += dt;
  igTick(s, dt);
  if (s.over) return;
  const bps = s.T.bpm / 60, step = Math.min(dt, .1) * bps, w = s.notes.find(n => !n.done);
  s.beat += step;
  if (w && w.wait && s.beat >= w.b) { s.beat = w.b; if (!w.held) { w.held = true; cuHow('Now! Tap that drum.'); } }       // one of the three to try: everything waits
  else if (w && !w.wait && s.beat < -4.6) s.beat = -4.6;
  if (s.beat > -4 && Math.floor(s.beat) !== s.count && s.beat < 0) { s.count = Math.floor(s.beat); idBand({i: 'low'}, SND.live ? SND.now() : 0, 0); if (s.count === -4) cuHow('Tap each drum as its flower lands.'); }
  while (s.bi < s.band.length && s.band[s.bi].b < s.beat + .2 * bps) { const e = s.band[s.bi++]; if (SND.live) idBand(e, SND.now() + Math.max(0, (e.b - s.beat) / bps), 1 / bps); }
  for (const n of s.notes) {
    if (n.b > s.beat) break;
    if (!n.done && !n.wait && (s.beat - n.b) / bps > .19) { n.done = s.t; n.good = false; s.miss++; s.run = 0; s.oops = s.t; mgMiss(); idMeter(); }
  }
  if (Math.floor(s.beat) !== s.was) { s.was = Math.floor(s.beat); idMeter(); }
  if (s.beat > s.end + .6) idDone();
}
function idDone() {
  const s = ID.s, sh = idShells(s), share = Math.round(idShare(s) * 100);
  s.over = s.t;
  s.out = isleKeep('cockatoo', s.tier, {n: s.hit, sh, bag: {hibiscus: 2}, line: `${share}% of them in time${s.best > 9 ? `, and ${s.best} in a row` : ''}.`});
  cuHow(s.out.fresh ? 'It’s stopped. It’s looking at the drums. It wants to go again.' : sh === 3 ? 'What a dance! Everybody’s out of breath.' : 'It takes a bow. Several.');
  igConfetti(s, 0, -10, 132, 48);
  if (sfxOn()) { FX.squawk(); setTimeoutGame(() => FX.jingle(sh === 3 ? 'legend' : 'home'), .5); }
  setTimeoutGame(() => { if (ID.s !== s) return; ID.s = null; isleShow(s.out); }, 3.6);
}

// ------------------------------------------------------------------ drawing it
function idUnder() {
  const s = ID.s;
  if (!s) return;
  const [sx, sy, w, h] = IGR.j.id_dusk, Y = -62;
  ctx.fillStyle = '#564a8e'; ctx.fillRect(-60, -170, 260, 112);
  ctx.drawImage(IGR.img, sx, sy, w, h, 66 - w / 2, Y, w, h);
  // the sand, with the last of the sun on it
  ctx.fillStyle = '#c98a94'; ctx.fillRect(-60, 58, 260, 240);
  for (let x = -60; x < 200; x += 3) { const e = Math.sin(x * .07) * 2.4 + Math.sin(x * .023 + 1) * 3; ctx.fillStyle = '#ffd9c4'; ctx.fillRect(x, q(55 + e + Math.sin(s.t * 1.5 + x * .05)), 3, 2); ctx.fillStyle = '#c98a94'; ctx.fillRect(x, q(57 + e), 3, 8); }
  ctx.fillStyle = '#da9c9a'; for (let i = 0; i < 46; i++) { const h1 = i * 7919 % 997, h2 = i * 6151 % 991; ctx.fillRect(h1 % 230 - 50, 64 + h2 % 170, 6 + h1 % 9, 1); }
  // the three ways down to the drums
  for (let i = 0; i < 3; i++) {
    const hot = clamp(1 - (s.t - s.bang[i]) * 4, 0, 1);
    for (let y = ID_TOP; y < ID_HIT; y++) { const k = (y - ID_TOP) / (ID_HIT - ID_TOP), x = ID_X0[i] + (ID_X[i] - ID_X0[i]) * k, r = 5 + 8 * k; ctx.globalAlpha = Math.min(1, k * 5) * (.3 + hot * .15); ctx.fillStyle = '#54305e'; ctx.fillRect(q(x - r), y, q(r * 2), 1); ctx.globalAlpha = Math.min(1, k * 5) * (.55 + hot * .4); ctx.fillStyle = ID_COL[i]; ctx.fillRect(q(x - r), y, 1, 1); ctx.fillRect(q(x + r) - 1, y, 1, 1); }
  }
  ctx.globalAlpha = 1;
}
function idItems(items, t) {
  const s = ID.s;
  if (!s) return;
  const bps = s.T.bpm / 60, pulse = Math.max(0, 1 - (s.beat % 1 + 1) % 1 * 2.4), bob = b => Math.abs(Math.sin(b * Math.PI)) * 4;
  for (const x of [34, 98]) items.push([49, () => { feet('ci_torch', x, 52); const f = Math.floor(s.t * 8 + x) % 3; ctx.fillStyle = '#ffd964'; ctx.fillRect(x - 1 + f % 2, 20 - f, 2, 2); cuGlow(x, 26, 22 + pulse * 4, .3, '255,190,110'); }]);
  items.push([50, () => { footShadow(66, 60, 30, 5, 0, .26); feet('ci_stage', 66, 62); }]);
  // the one it's all for
  items.push([51, () => {
    const sad = s.oops && s.t - s.oops < .5 && (!s.pose || s.pose.t < s.oops), p = s.pose && s.t - s.pose.t < .5 ? s.pose : null, y = 47;
    footShadow(66, y, 9, 2, 0, .3);
    if (s.over) { const b = Math.floor(s.t * 3.4) % 4; wearer('cockatoo', () => feetFlip('il_cockatoo_' + ['left', 'up', 'right', 'up'][b], 66, y - bob(s.t * 1.9) * 1.6, false)); return; }
    if (sad) { wearer('cockatoo', () => feetFlip('il_cockatoo_teary', 66 + Math.round(Math.sin(s.t * 30)), y, false)); return; }
    if (p) { const n = ['left', s.notes.length && Math.floor(p.t * 7) % 2 ? 'down' : 'up', 'right'][p.lane]; wearer('cockatoo', () => feetFlip(`il_cockatoo_${n}${p.neat ? '' : '_o'}`, 66 + (p.lane - 1) * 3, y - Math.max(0, Math.sin(clamp((s.t - p.t) / .3, 0, 1) * Math.PI)) * 5, false)); return; }
    wearer('cockatoo', () => feetFlip(`il_cockatoo_${s.t % 3.3 < .14 ? 'closed' : s.run > 4 ? 'joy' : 'open'}`, 66, y - (s.beat > 0 ? bob(s.beat) * .6 : 0), false));
  }]);
  s.crowd.forEach((c, i) => {
    const [x, y0] = ID_SPOT[i], inK = clamp((s.t - c.t) / .5, 0, 1), X = x + (x < 66 ? -1 : 1) * (1 - inK) * 34, b = s.over ? s.t * 1.9 : s.beat, up = bob(b + (i % 2) * .5), y = y0 - up;
    items.push([y0 + .2, () => {
      footShadow(X, y0, 9, 1.8, 0, .26);
      if (c.id === 'crab') { igSprite(Math.floor(b * 2 + i) % 2 ? 'ih_crabup' : 'ih_crab' + Math.floor(b) % 2, X, y); return; }
      if (PETS[c.id]) { const f = Math.floor(s.t * 7) % 4, px = q(X) - P.feet[0], py = q(y) - P.feet[1]; ctx.drawImage(petFrame(c.id, 'down_happy', f), px, py); petWear(ctx, c.id, 'down_happy', f, px, py); return; }
      wearer(c.id, () => feetFlip(dressPic(c.id).replace(/open$/, 'joy'), X, y, x > 66));
    }]);
  });
  for (let i = 0; i < 3; i++) items.push([90, () => {
    const k = clamp((s.t - s.bang[i]) / .16, 0, 1), sq = k < 1 ? .86 + k * .14 : 1;
    footShadow(ID_X[i], ID_HIT + 27, 15, 3, 0, .28);
    if (k < 1) cuGlow(ID_X[i], ID_HIT, 26, .5 * (1 - k), '255,236,170');
    igSprite('id_drum' + i, ID_X[i], ID_HIT + 27, {sy: sq});
  }]);
  // the flowers, coming down
  items.push([100, () => {
    for (let i = s.notes.length - 1; i >= 0; i--) {
      const n = s.notes[i], left = (n.b - s.beat) / bps;
      if (n.done && (n.good || s.t - n.done > .35) || left > s.T.lead) continue;
      const k = 1 - left / s.T.lead, y = ID_TOP + (ID_HIT - ID_TOP) * Math.min(k, 1.14), a = n.done ? 1 - (s.t - n.done) / .35 : Math.min(1, k * 6), at = l => ID_X0[l] + (ID_X[l] - ID_X0[l]) * Math.min(k, 1.14);
      if (n.two !== undefined) { ctx.globalAlpha = a * .8; ctx.fillStyle = '#fff2c8'; ctx.fillRect(q(Math.min(at(n.lane), at(n.two))), q(y) - 1, q(Math.abs(at(n.two) - at(n.lane))), 2); ctx.globalAlpha = 1; igSprite('id_note' + n.two, at(n.two), y + 7, {a}); }
      igSprite('id_note' + n.lane, at(n.lane), y + 7 + (n.held ? Math.round(Math.sin(s.t * 8)) : 0), {a});
      if (n.held) { const r = 11 + Math.sin(s.t * 6) * 2; ctx.fillStyle = '#fff6d8'; for (let q1 = 0; q1 < 16; q1++) ctx.fillRect(q(ID_X[n.lane] + Math.cos(q1 / 16 * Math.PI * 2 + s.t) * r * 1.5), q(ID_HIT + Math.sin(q1 / 16 * Math.PI * 2 + s.t) * r * .8), 2, 1); }
    }
  }]);
}
function idFx() { if (ID.s) igFx(ID.s); }
ISLE_G.cockatoo = {id: 'dance', t: 'The Flat Stone', unit: 'steps in time', go: idStart,
  tiers: ID_TUNES.map(t => t.t),
  how: ['Tap each drum as its flower lands. You’re the tune; the band looks after itself.', 'A quicker one, with a skip in it.', 'As fast as it goes, and two drums at once here and there. Tap either one.']};
