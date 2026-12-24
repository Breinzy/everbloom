'use strict';
// The little sounds: every one is made on the spot from a tone or a puff of
// noise (audio.js has the building blocks), with a touch of chance in pitch
// and loudness so nothing sounds stamped out twice.
// FX holds them by name; each takes {x, y} to sit where it happens in the
// world (panned to its side of her, quieter further off), or {pan, k}.
// What sets them off (her steps, the farm, the pets, fishing, the cards) is
// hooked on at the bottom of this file. The sound board (?sounds) plays them all.

const rr = (a, b) => a + Math.random() * (b - a);
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const FX = {};
// where it sits: from a world spot, or a plain pan and loudness
function spotOf(o = {}) {
  if (o.x === undefined) return {pan: o.pan || 0, k: o.k ?? 1};
  const w = SND.where(o.x, o.y, o.reach);
  return {pan: w.pan, k: w.vol * (o.k ?? 1)};
}
const sfxOn = () => SND.live && SND.mode !== 'off';

// ------------------------------------------------------------------ voices
// A bell: the music box's voice (a sine with two faint bright partials).
function bell(note, t, peak = .05, d = 1.6, o = {}) {
  const f = SND.midi(note);
  SND.tone({f, t, d, peak, send: o.send ?? .3, pan: o.pan, bus: o.bus});
  SND.tone({f: f * 2.006, t, d: d * .3, peak: peak * .18, send: o.send ?? .3, pan: o.pan, bus: o.bus});
  SND.tone({f: f * 3.97, t, d: d * .1, peak: peak * .06, pan: o.pan, bus: o.bus});
}
// A buzzy source through vowel filters: barks, meows, bleats, quacks, gulls.
// pts: [[secs, Hz]...] for the pitch; formants: [[Hz, Q, level]...] (or a
// [[secs, [[Hz,Q,level]...]]...] path for a vowel that changes, like a meow).
function voiced({t, pts, formants, a = .01, d = .1, hold = 0, peak = .1, pan = 0, send = .08, type = 'sawtooth', vib = 0, vibHz = 6, breath = 0, bus = 'sfx'}) {
  const S = SND, ctx = S.ctx;
  if (!S.live || S.voices > 48) return;
  const o = ctx.createOscillator(), mix = ctx.createGain(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(pts[0][1], t);
  for (const [dt, f] of pts.slice(1)) o.frequency.exponentialRampToValueAtTime(f, t + dt);
  const end = t + a + hold + d + .05;
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vibHz; lg.gain.value = pts[0][1] * vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(end); }
  const path = typeof formants[0][0] === 'number' && Array.isArray(formants[0][1]) ? formants : [[0, formants]];
  path[0][1].forEach((_, i) => {
    const bp = ctx.createBiquadFilter(), lv = ctx.createGain();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(path[0][1][i][0], t); bp.Q.value = path[0][1][i][1]; lv.gain.value = path[0][1][i][2];
    for (const [dt, fs] of path.slice(1)) bp.frequency.linearRampToValueAtTime(fs[i][0], t + dt);
    o.connect(bp).connect(lv).connect(mix);
  });
  if (breath) {
    const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), bl = ctx.createGain();
    n.buffer = S.noise.white; hp.type = 'bandpass'; hp.frequency.value = path[0][1][0][0] * 1.6; hp.Q.value = .8; bl.gain.value = breath;
    n.connect(hp).connect(bl).connect(mix); n.start(t, Math.random() * 3); n.stop(end);
  }
  mix.connect(g);
  S.env(g, t, a, peak, d, hold);
  S.out(g, {pan, send, bus});
  o.start(t); S.voices++; o.onended = () => S.voices--; o.stop(end);
}
// A whistled pitch path, for birdsong: a sine (with a breath of its octave) along pts.
function whistle({t, pts, peak = .03, pan = 0, send = .2, a = .006, rel = .02, fm = 0, fmHz = 0, bus = 'out', harm = .12}) {
  const S = SND, ctx = S.ctx;
  if (!S.live || S.voices > 48) return;
  const dur = pts[pts.length - 1][0], end = t + dur + rel + .02;
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
  for (const [osc, k] of [[o, 1], [o2, 2]]) {
    osc.frequency.setValueAtTime(pts[0][1] * k, t);
    for (const [dt, f] of pts.slice(1)) osc.frequency.exponentialRampToValueAtTime(f * k, t + dt);
  }
  if (fm) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = fmHz; lg.gain.value = fm; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(end); }
  g2.gain.value = harm;
  o.connect(g); o2.connect(g2).connect(g);
  const v = ctx.createGain();
  g.connect(v); peak *= S.trim;
  v.gain.setValueAtTime(0, t);
  v.gain.linearRampToValueAtTime(peak, t + a);
  v.gain.setValueAtTime(peak, t + Math.max(a, dur - .005));
  v.gain.linearRampToValueAtTime(0, t + dur + rel);
  S.out(v, {pan, send, bus});
  o.start(t); o2.start(t); S.voices += 2;
  o.onended = () => S.voices -= 2;
  o.stop(end); o2.stop(end);
}

// ------------------------------------------------------------------ her steps
// One footfall on a kind of ground. run: a little louder and snappier.
FX.step = (ground = 'grass', o = {}) => {
  const LOUD = {grass: 1.4, dirt: 1.5, sand: 2.8, stone: 1, snow: 1.8, wood: .6, rug: 2.7};
  const {pan, k: k0} = spotOf(o), t = o.t ?? SND.now(), k = k0 * (o.run ? 1.25 : 1) * rr(.8, 1) * (LOUD[ground] || 2);
  const s = rr(.88, 1.14);
  switch (ground) {
    case 'grass':          // a soft brush through the blades (eased in, so it never ticks or scratches)
      SND.hiss({kind: 'pink', t, f: 1700 * s, f2: 1000 * s, q: .8, a: .01, d: .07, peak: .06 * k, pan});
      SND.hiss({kind: 'pink', t, type: 'lowpass', f: 420, d: .05, peak: .05 * k, pan});
      break;
    case 'dirt':
      SND.hiss({t, f: 1150 * s, q: 1.3, d: .055, peak: .06 * k, pan});
      SND.hiss({t: t + rr(.008, .02), type: 'highpass', f: 4200, d: .012, peak: .028 * k, pan});
      SND.hiss({kind: 'pink', t, type: 'lowpass', f: 380, d: .045, peak: .05 * k, pan});
      break;
    case 'sand':
      SND.hiss({t, f: 1900 * s, f2: 900, q: .8, a: .012, d: .1, peak: .05 * k, pan});
      break;
    case 'stone':
      SND.tone({t, f: 1250 * s, type: 'triangle', d: .02, peak: .022 * k, pan});
      SND.hiss({t, type: 'highpass', f: 2800, d: .025, peak: .04 * k, pan});
      SND.hiss({kind: 'pink', t, type: 'lowpass', f: 300, d: .04, peak: .04 * k, pan});
      break;
    case 'snow':
      for (let i = 0; i < 4; i++) SND.hiss({t: t + i * rr(.01, .016), type: 'highpass', f: 2600 * s, d: .014, peak: .03 * k, pan});
      SND.hiss({kind: 'pink', t, type: 'lowpass', f: 900, a: .01, d: .08, peak: .045 * k, pan});
      break;
    case 'wood':         // floorboards, the bridge, the jetty
      SND.tone({t, f: 190 * s, f2: 120 * s, glide: .05, d: .07, peak: .075 * k, pan});
      SND.hiss({t, f: 760 * s, q: 2.2, d: .04, peak: .045 * k, pan});
      break;
    case 'rug':
      SND.hiss({kind: 'pink', t, type: 'lowpass', f: 650, d: .05, peak: .045 * k, pan});
      break;
  }
  if (o.wet) {                // rain on the ground: a little squelch
    SND.hiss({t: t + .01, f: 1500 * s, q: 3, d: .05, peak: .03 * k, pan});
    SND.tone({t: t + .02, f: 1300 * s, f2: 2100 * s, glide: .03, d: .03, peak: .012 * k, pan});
  }
};

// ------------------------------------------------------------------ hands and things
FX.pat = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 1300, d: .08, peak: .07 * k, pan});
  SND.hiss({kind: 'pink', t: t + .12, type: 'lowpass', f: 1200, d: .07, peak: .05 * k, pan});
};
FX.heart = (o = {}) => {
  const {pan, k} = spotOf({k: 1, ...o}), t = SND.now();
  bell(84, t, .045 * k, .9, {pan, send: .35}); bell(91, t + .1, .04 * k, 1.2, {pan, send: .35});
};
FX.hearts = (o = {}) => {             // a friendship grows a heart
  const t = SND.now();
  [79, 84, 88, 91, 96].forEach((n, i) => bell(n, t + i * .075, .045 - i * .004, 1.4, {send: .4}));
};
FX.sparkle = (o = {}) => {            // something found
  const {pan, k} = spotOf(o), t = SND.now(), run = pickOne([[86, 88, 91, 93, 98], [84, 88, 91, 96, 100], [86, 90, 93, 95, 98]]);
  run.forEach((n, i) => bell(n, t + i * .055, (.034 - i * .003) * k, .9, {pan, send: .4}));
};
FX.coins = (o = {}) => {
  const t = SND.now(), n = o.n ?? 3;
  for (let i = 0; i < n; i++) {
    const at = t + i * rr(.045, .075), f = rr(2500, 3300);
    SND.tone({t: at, f, d: .14, peak: .03, send: .15});
    SND.tone({t: at, f: f * 2.76, d: .07, peak: .012});
    SND.tone({t: at, f: f * 1.51, d: .05, peak: .01});
  }
  SND.hiss({t, type: 'highpass', f: 5000, d: .06, peak: .02});
};
FX.bag = () => {
  const t = SND.now();
  SND.hiss({t, f: 2300, q: .6, a: .02, d: .12, peak: .05});
  SND.hiss({t: t + .07, f: 1500, q: .7, a: .015, d: .1, peak: .04});
  SND.hiss({kind: 'pink', t: t + .03, type: 'lowpass', f: 500, d: .06, peak: .03});
};
FX.page = () => {
  const t = SND.now();
  SND.hiss({t, f: 5200, f2: 1800, q: .7, a: .03, d: .16, peak: .04});
  SND.hiss({t: t + .1, type: 'highpass', f: 3000, d: .03, peak: .02});
};
FX.paper = () => {                    // the map unfolds
  const t = SND.now();
  for (let i = 0; i < 7; i++) SND.hiss({t: t + i * rr(.025, .05), f: rr(2800, 6500), q: 1.5, d: rr(.015, .04), peak: rr(.015, .04)});
  SND.hiss({t, f: 2500, f2: 1200, q: .5, a: .05, d: .2, peak: .025});
};
FX.card = () => {                     // a card slides up
  const t = SND.now();
  SND.hiss({t, f: 1400, f2: 3200, q: .6, a: .04, d: .08, peak: .022});
  SND.tone({t: t + .05, f: SND.midi(86), d: .2, peak: .016, send: .2});
};
FX.toast = () => {
  const t = SND.now();
  SND.tone({t, f: 660, f2: 990, glide: .06, d: .18, peak: .04, send: .2});
  SND.tone({t: t + .09, f: 1320, d: .22, peak: .022, send: .2});
};
FX.tick = () => SND.tone({f: 1800, type: 'triangle', d: .03, peak: .02});
FX.boop = () => SND.tone({f: 340, f2: 300, d: .09, peak: .04, lp: 1200});   // "not quite" (never a buzzer)

// ------------------------------------------------------------------ the garden and the cauldron
FX.plant = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 520, d: .07, peak: .1 * k, pan});
  SND.hiss({t, f: 1200, q: 1, d: .05, peak: .04 * k, pan});
  SND.hiss({kind: 'pink', t: t + .16, type: 'lowpass', f: 600, d: .06, peak: .07 * k, pan});
  SND.tone({t: t + .3, f: 1900, d: .04, peak: .015 * k, pan});
};
FX.water = (o = {}) => {              // the watering can
  const {pan, k} = spotOf(o), t = SND.now(), len = o.secs ?? .9;
  SND.hiss({t, f: 2600, q: .7, a: .08, hold: len - .35, d: .3, peak: .04 * k, pan, send: .05});
  SND.hiss({kind: 'pink', t, f: 900, q: .8, a: .1, hold: len - .35, d: .3, peak: .03 * k, pan});
  for (let i = 0; i < 14; i++) {
    const at = t + .05 + Math.random() * len, f = rr(1000, 2600);
    SND.tone({t: at, f, f2: f * 1.5, glide: .02, d: .03, peak: .012 * k, pan});
  }
};
FX.pop = (o = {}) => {                // pulled up, picked
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 320, f2: 950, glide: .05, d: .08, peak: .1 * k, pan});
  SND.hiss({t, f: 3500, q: .7, d: .12, peak: .04 * k, pan});
};
FX.rustle = (o = {}) => {             // leaves: a bush, a tree
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 4; i++) SND.hiss({t: t + i * rr(.04, .08), type: 'highpass', f: rr(2200, 3600), a: .02, d: rr(.06, .12), peak: rr(.025, .045) * k, pan});
};
FX.brew = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 12; i++) { const at = t + Math.random() * 1.3, f = rr(180, 320); SND.tone({t: at, f, f2: f * 2.2, glide: .05, d: .06, peak: .05 * k, pan, lp: 900}); }
  [74, 81, 86, 90, 93].forEach((n, i) => bell(n, t + 1.3 + i * .08, .035 * k, 1.4, {pan, send: .5}));
};
FX.bubble = (o = {}) => {             // one bubble in the cauldron, a spring
  const {pan, k} = spotOf(o), f = rr(160, 300);
  SND.tone({f, f2: f * 2.4, glide: .05, d: .05, peak: .05 * k, pan, lp: 900, bus: 'amb'});
};

// ------------------------------------------------------------------ water and fishing
FX.cast = (o = {}) => {
  const t = SND.now();
  SND.hiss({t, f: 3000, f2: 700, q: 1.2, a: .05, d: .25, peak: .05});
  SND.hiss({t: t + .05, type: 'highpass', f: 6000, a: .02, d: .3, peak: .012});
};
FX.plop = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 480, f2: 1500, glide: .035, d: .06, peak: .09 * k, pan});
  SND.hiss({t, type: 'lowpass', f: 2200, d: .12, peak: .05 * k, pan});
};
FX.plip = (o = {}) => {               // a nibble, a raindrop in a pond
  const {pan, k} = spotOf(o), f = rr(800, 1200);
  SND.tone({f, f2: f * 1.7, glide: .02, d: .04, peak: .04 * k, pan, bus: o.bus});
};
FX.bite = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  FX.plop(o);
  SND.tone({t: t + .02, f: SND.midi(93), d: .12, peak: .05, send: .15});
  SND.tone({t: t + .1, f: SND.midi(100), d: .18, peak: .045, send: .15});
  SND.hiss({t, type: 'lowpass', f: 1800, d: .2, peak: .06 * k, pan});
};
FX.reel = (o = {}) => {               // a turn of the reel; p: how far in (0..1)
  const t = SND.now(), p = o.p ?? 0;
  for (let i = 0; i < 3; i++) SND.hiss({t: t + i * .028, type: 'highpass', f: 3600, d: .009, peak: .05});
  SND.tone({t, f: 600 + p * 500, type: 'triangle', d: .03, peak: .015});
  if (o.x !== undefined) { const {pan, k} = spotOf(o); SND.hiss({t, type: 'lowpass', f: 1600, d: .08, peak: .035 * k, pan}); }
};
FX.splash = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({t, type: 'lowpass', f: 3200, f2: 700, a: .005, d: .35, peak: .12 * k, pan});
  for (let i = 0; i < 4; i++) { const at = t + .05 + Math.random() * .3, f = rr(500, 1100); SND.tone({t: at, f, f2: f * 1.8, glide: .03, d: .05, peak: .04 * k, pan}); }
};

// ------------------------------------------------------------------ pets and friends
// A small dog's "arf": Yuuki lower and rounder, Pika higher and neater.
FX.arf = (o = {}) => {
  const {pan, k} = spotOf(o), t = o.t ?? SND.now(), f0 = (o.who === 'Pika' ? 600 : 470) * rr(.96, 1.05);
  voiced({t, pts: [[0, f0 * .9], [.025, f0 * 1.12], [.1, f0 * .72]], formants: [[1100, 2.4, 1], [2300, 3, .5], [3400, 4, .2]],
          a: .008, d: .1, peak: .13 * k, pan, breath: .25, send: .06});
};
FX.bark = (o = {}) => { const t = SND.now(); FX.arf({...o, t}); FX.arf({...o, t: t + rr(.16, .2), k: (o.k ?? 1) * .85}); };
FX.yip = (o = {}) => {                // excited, up
  const {pan, k} = spotOf(o), t = SND.now(), f0 = (o.who === 'Pika' ? 720 : 600) * rr(.96, 1.05);
  voiced({t, pts: [[0, f0], [.07, f0 * 1.35]], formants: [[1300, 2.4, 1], [2600, 3, .5]], a: .008, d: .08, peak: .12 * k, pan, breath: .2});
};
FX.whine = (o = {}) => {              // a hopeful little whine
  const {pan, k} = spotOf(o), t = SND.now();
  whistle({t, pts: [[0, 900], [.18, 1250], [.45, 1050]], peak: .025 * k, pan, bus: 'sfx', harm: .3, send: .05});
};
FX.sniff = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 4; i++) SND.hiss({t: t + i * .09, f: rr(3500, 4500), q: 1.2, a: .01, d: .03, peak: .05 * k, pan});
  SND.hiss({t: t + .42, f: 1800, q: 1, a: .01, d: .08, peak: .04 * k, pan});
};
FX.dig = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 6; i++) {
    SND.hiss({t: t + i * .12, f: rr(800, 1100), q: 1, a: .01, d: .06, peak: .07 * k, pan});
    SND.hiss({t: t + i * .12 + .02, type: 'highpass', f: 4000, d: .012, peak: .02 * k, pan});
  }
};
FX.sneeze = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  whistle({t, pts: [[0, 1000], [.14, 1400]], peak: .015 * k, pan, bus: 'sfx'});
  SND.hiss({t: t + .2, f: 2600, q: .8, a: .004, d: .12, peak: .11 * k, pan});
  SND.hiss({kind: 'pink', t: t + .2, type: 'lowpass', f: 700, d: .08, peak: .06 * k, pan});
};
FX.meow = (o = {}) => {               // Queso: "mi-aow"
  const {pan, k} = spotOf(o), t = SND.now(), f0 = rr(470, 540);
  voiced({t, pts: [[0, f0], [.18, f0 * 1.45], [.5, f0 * .95]], type: 'sawtooth',
          formants: [[0, [[2400, 4, 1], [3600, 5, .4]]], [.15, [[1500, 3, 1], [2600, 4, .4]]], [.45, [[850, 3, 1], [2000, 4, .3]]]],
          a: .06, hold: .22, d: .25, peak: .13 * k, pan, vib: .012, vibHz: 7, send: .1});
};
FX.mrrp = (o = {}) => {               // a little chirp of a hello
  const {pan, k} = spotOf(o), t = SND.now(), f0 = rr(420, 480);
  voiced({t, pts: [[0, f0], [.12, f0 * 1.3]], formants: [[1200, 3, 1], [2500, 4, .3]], a: .02, d: .1, peak: .1 * k, pan, vib: .05, vibHz: 28});
};
FX.purr = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now(), S = SND, ctx = S.ctx, secs = o.secs ?? 2.4;
  if (!S.live) return;
  for (let b = 0; b < Math.round(secs / 1.2); b++) {          // a breath in, a breath out
    const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), am = ctx.createGain(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
    src.buffer = S.noise.brown; lp.type = 'lowpass'; lp.frequency.value = b % 2 ? 260 : 320;
    lfo.frequency.value = b % 2 ? 24 : 27; depth.gain.value = .5; am.gain.value = .5;
    lfo.connect(depth).connect(am.gain);
    src.connect(lp).connect(am).connect(g);
    const at = t + b * 1.2;
    S.env(g, at, .25, .16 * k, .7, .2);
    S.out(g, {pan});
    src.start(at, Math.random() * 3); lfo.start(at); src.stop(at + 1.3); lfo.stop(at + 1.3);
  }
};
FX.bleat = (o = {}) => {              // the goat kid: "meh-eh-eh"
  const {pan, k} = spotOf(o), t = SND.now(), f0 = rr(430, 500);
  voiced({t, pts: [[0, f0], [.35, f0 * .92]], formants: [[1100, 2.5, 1], [2500, 3.5, .5]], a: .03, hold: .25, d: .15, peak: .1 * k, pan, vib: .07, vibHz: 7.5, send: .1});
};
FX.hoot = (o = {}) => {               // the owl (her own hoot back is o.her: a little higher, breathier; o.n: a note it sings)
  const {pan, k} = spotOf(o), t = o.t ?? SND.now(), f = o.n ? SND.midi(o.n) : (o.her ? 430 : 365) * rr(.98, 1.02);
  const pts = o.n ? [[0, f * .97], [.05, f], [.34, f * .985]] : [[0, f * .94], [.06, f], [.32, f * .93]];   // a sung note holds its pitch
  whistle({t, pts, peak: (o.her ? .07 : .09) * k, pan, bus: o.bus || 'sfx', harm: .05, send: .35, a: .05, rel: .12});
  SND.hiss({kind: 'pink', t, f: f * 1.2, q: 2, a: .05, d: .3, peak: (o.her ? .05 : .03) * k, pan, bus: o.bus || 'sfx'});
};
FX.yap = (o = {}) => {                // the fox kit's little yap
  const {pan, k} = spotOf(o), t = SND.now();
  voiced({t, pts: [[0, 900], [.05, 1300], [.12, 800]], formants: [[1500, 2, 1], [3000, 3, .5]], a: .006, d: .1, peak: .08 * k, pan, breath: .3});
};
FX.squeak = (o = {}) => {             // bunny, hedgehog, dormouse, kits: a tiny squeak
  const {pan, k} = spotOf(o), t = SND.now(), f = rr(2200, 2900);
  whistle({t, pts: [[0, f], [.05, f * 1.25], [.1, f * 1.05]], peak: .03 * k, pan, bus: 'sfx', harm: .2});
};
FX.huff = (o = {}) => {               // the stag, the fawn: a soft snort
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({t, f: 900, q: .7, a: .02, d: .25, peak: .07 * k, pan});
  SND.hiss({kind: 'brown', t, type: 'lowpass', f: 300, a: .02, d: .2, peak: .08 * k, pan});
};
FX.hug = () => {
  const t = SND.now();
  SND.tone({t, f: SND.midi(72), a: .12, d: .8, peak: .03, send: .4});
  SND.tone({t: t + .05, f: SND.midi(76), a: .12, d: .8, peak: .025, send: .4});
  [84, 88, 91].forEach((n, i) => bell(n, t + .2 + i * .09, .03, 1.1, {send: .45}));
};
FX.throw = (o = {}) => {
  const t = SND.now();
  SND.hiss({t, f: 1400, f2: 400, q: 1, a: .04, d: .22, peak: .045});
};
FX.bounce = (o = {}) => {             // the pink ball: a rubbery bomp
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 300, f2: 150, glide: .05, d: .09, peak: .12 * k, pan});
  SND.hiss({t, type: 'highpass', f: 2500, d: .01, peak: .03 * k, pan});
};

// ------------------------------------------------------------------ doors, boxes, letters
FX.door = (o = {}) => {
  const t = SND.now();
  voiced({t, pts: [[0, 150], [.3, 210], [.42, 170]], type: 'sawtooth', formants: [[700, 6, 1], [1500, 6, .5]], a: .04, hold: .2, d: .15, peak: .025, vib: .05, vibHz: 19});
  SND.tone({t: t + .02, f: 2200, type: 'triangle', d: .02, peak: .02});
  if (o.shut !== false) { SND.tone({t: t + .48, f: 110, f2: 70, glide: .08, d: .14, peak: .12}); SND.hiss({kind: 'pink', t: t + .48, type: 'lowpass', f: 600, d: .1, peak: .06}); }
};
FX.box = () => {
  const t = SND.now();
  SND.hiss({t, type: 'highpass', f: 6000, f2: 1800, a: .02, d: .25, peak: .04});     // the tape
  SND.hiss({t: t + .28, f: 800, q: .5, a: .01, d: .2, peak: .06});                     // the flaps
  SND.tone({t: t + .3, f: 160, f2: 110, glide: .06, d: .1, peak: .05});
};
FX.letter = () => {
  const t = SND.now();
  SND.hiss({t, f: 4200, f2: 2000, q: .6, a: .02, d: .2, peak: .035});
  bell(88, t + .15, .035, 1); bell(93, t + .28, .03, 1.3);
};
FX.snip = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (const dt of [0, .07]) { SND.hiss({t: t + dt, type: 'highpass', f: 5500, d: .02, peak: .06 * k, pan}); SND.tone({t: t + dt, f: 3300, type: 'triangle', d: .025, peak: .02 * k, pan}); }
};
FX.toss = (o = {}) => {               // a crumb, a carrot: a little throw and a landing
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({t, f: 2000, f2: 900, q: 1, a: .02, d: .12, peak: .03 * k, pan});
  SND.tone({t: t + .25, f: 260, f2: 180, glide: .04, d: .06, peak: .06 * k, pan});
  SND.hiss({t: t + .25, f: 1500, q: 1, d: .04, peak: .03 * k, pan});
};
FX.hum = (o = {}) => {                // her soft humming, for the hedgehog
  const t = SND.now(), n = o.note ?? 67;
  SND.tone({t, f: SND.midi(n), type: 'triangle', a: .12, hold: .25, d: .35, peak: .035, lp: 900, vib: .01, vibHz: 5, send: .3});
};
FX.stone = (o = {}) => {              // a star stone's note (o.i: which stone)
  const t = SND.now(), scale = [72, 74, 76, 79, 81, 84, 86], n = scale[(o.i ?? 0) % scale.length];
  bell(n, t, .07, 2.6, {send: .6});
  bell(n + 12, t + .01, .02, 1.6, {send: .6});
  SND.hiss({t, type: 'highpass', f: 7000, a: .05, d: .5, peak: .008, send: .5});
};
FX.cap = (o = {}) => {                // a singing mushroom (owl.js): a soft bell, with a little round bop under it
  const {pan, k} = spotOf(o), t = o.t ?? SND.now(), n = o.n ?? 72;
  bell(n, t, .05 * k, 1.5, {send: .4, pan});
  SND.tone({f: SND.midi(n - 12), f2: SND.midi(n - 12) * .92, t, d: .16, peak: .03 * k, pan, send: .15});
};
FX.crack = (o = {}) => {              // an eggshell: a dry little tick, and crumbs
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 1500, f2: 620, glide: .02, d: .035, type: 'triangle', peak: .1 * k, pan});
  for (let i = 0; i < 5; i++) SND.tone({t: t + .02 + i * rr(.02, .04), f: rr(1700, 3200), f2: rr(900, 1500), glide: .012, d: .018, type: 'triangle', peak: rr(.02, .045) * k, pan});
};
FX.shimmer = (o = {}) => {            // light running down into the roots (eggs.js)
  const {k} = spotOf(o), t = SND.now();
  [95, 91, 88, 84, 81, 79, 76, 72, 69].forEach((n, i) => bell(n, t + i * .16, .03 * k, 1.8, {send: .55}));
};
FX.chime = (o = {}) => {              // a step of a little game done right
  const t = SND.now(), n = o.note ?? pickOne([84, 86, 88, 91]);
  bell(n, t, .045, 1.1, {send: .35});
};
FX.morning = () => { const t = SND.now(); [79, 83, 86, 91].forEach((n, i) => bell(n, t + i * .16, .04, 1.6, {send: .45})); };
FX.lullaby = () => { const t = SND.now(); [91, 88, 84, 79, 76, 72].forEach((n, i) => bell(n, t + i * .32, .04 - i * .004, 2, {send: .55})); };
FX.grow = () => {                     // the Everbloom grows
  const t = SND.now();
  SND.tone({t, f: SND.midi(50), a: 1, hold: .6, d: 1.6, peak: .05, lp: 700, send: .4});
  SND.tone({t, f: SND.midi(57), a: 1.2, hold: .5, d: 1.6, peak: .035, lp: 900, send: .4});
  [74, 78, 81, 85, 88, 90, 93, 97].forEach((n, i) => bell(n, t + .3 + i * .13, .035, 1.8, {send: .6}));
  SND.hiss({t, type: 'highpass', f: 5000, a: 1.2, d: 1.5, peak: .012, send: .6});
};

// ------------------------------------------------------------------ jingles (the effects bus: they play in "sounds only" too)
const JINGLES = {
  rescue: [[67, 0], [72, .12], [76, .24], [79, .36], [84, .52, 1.6], [76, .52, 1.6, .5], [79, .52, 1.6, .5]],
  fish:   [[72, 0], [76, .09], [79, .18], [84, .3, 1.1]],
  legend: [[67, 0], [71, .1], [74, .2], [79, .3], [83, .42], [86, .54, 2], [79, .54, 2, .5], [74, .54, 2, .4]],
  done:   [[79, 0], [84, .1], [88, .22, 1.2]],
  item:   [[84, 0], [91, .09, 1]],
  coin:   [[88, 0], [91, .07, .8]],
};
FX.jingle = name => {
  const t = SND.now() + .02;
  for (const [n, dt, d = .9, lv = 1] of JINGLES[name] || []) bell(n, t + dt, .055 * lv, d * 1.4, {send: .4});
};

// ------------------------------------------------------------------ the world's voices (ambience.js schedules them)
FX.bird = {
  // a woodland warbler: a run of quick sweet notes, a little different each time
  warbler(o = {}) {
    const {pan, k} = spotOf(o); let t = o.t ?? SND.now();
    const base = rr(2400, 3200), n = 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const f = base * rr(.85, 1.45), up = Math.random() < .5, len = rr(.05, .11);
      whistle({t, pts: [[0, f], [len, f * (up ? rr(1.15, 1.4) : rr(.7, .88))]], peak: .022 * k, pan, send: .25});
      t += len + rr(.03, .07);
    }
  },
  // "tea-cher, tea-cher, tea-cher"
  teacher(o = {}) {
    const {pan, k} = spotOf(o); let t = o.t ?? SND.now(); const f = rr(4600, 5400);
    for (let i = 0; i < 3; i++) {
      whistle({t, pts: [[0, f], [.08, f * 1.02]], peak: .018 * k, pan, send: .25});
      whistle({t: t + .12, pts: [[0, f * .83], [.08, f * .8]], peak: .016 * k, pan, send: .25});
      t += .3;
    }
  },
  // a wood dove's soft "coo, COO-oo, coo"
  dove(o = {}) {
    const {pan, k} = spotOf(o); const t = o.t ?? SND.now(), f = rr(430, 520);
    [[0, .26, 1, .9], [.42, .48, 1.08, 1], [1.05, .3, .96, .8]].forEach(([dt, len, p, lv]) => {
      whistle({t: t + dt, pts: [[0, f * p * .94], [len * .3, f * p], [len, f * p * .9]], peak: .03 * k * lv, pan, harm: .04, a: .05, rel: .08, send: .3});
    });
  },
  // a meadow lark: a long bright trill
  lark(o = {}) {
    const {pan, k} = spotOf(o); const t = o.t ?? SND.now(), f = rr(3200, 4000), len = rr(1.2, 2);
    whistle({t, pts: [[0, f], [len * .5, f * 1.2], [len, f * .95]], peak: .014 * k, pan, fm: rr(500, 800), fmHz: rr(24, 34), send: .25});
  },
  // "cu-ckoo", in spring
  cuckoo(o = {}) {
    const {pan, k} = spotOf(o); const t = o.t ?? SND.now();
    for (let r = 0; r < 2; r++) {
      whistle({t: t + r * .8, pts: [[0, 680], [.18, 650]], peak: .03 * k, pan, harm: .03, a: .03, rel: .06, send: .35});
      whistle({t: t + r * .8 + .26, pts: [[0, 560], [.26, 540]], peak: .026 * k, pan, harm: .03, a: .03, rel: .08, send: .35});
    }
  },
  // sparrows: a few bright chips
  chips(o = {}) {
    const {pan, k} = spotOf(o); let t = o.t ?? SND.now();
    for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) {
      const f = rr(3800, 4600);
      whistle({t, pts: [[0, f], [.035, f * .72]], peak: .016 * k, pan, send: .2});
      t += rr(.12, .2);
    }
  },
  // a woodpecker, drumming on a far tree
  woodpecker(o = {}) {
    const {pan, k} = spotOf(o); const t = o.t ?? SND.now(), n = 12 + Math.floor(Math.random() * 6);
    for (let i = 0; i < n; i++) {
      const lv = (1 - i / n) * .8 + .2;
      SND.hiss({t: t + i / 17, f: 1700, q: 3, d: .014, peak: .05 * k * lv, pan, bus: 'out', send: .3});
      SND.tone({t: t + i / 17, f: 650, d: .012, peak: .02 * k * lv, pan, bus: 'out'});
    }
  },
  // the gulls at the cove
  gull(o = {}) {
    const {pan, k} = spotOf(o); let t = o.t ?? SND.now();
    for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) {
      const f = rr(1150, 1400);
      voiced({t, pts: [[0, f * .9], [.07, f * 1.08], [.3, f * .62]], formants: [[1600, 3, 1], [2900, 4, .6]], a: .02, d: .22, hold: .05, peak: .05 * k, pan, bus: 'out', send: .3, breath: .3});
      t += rr(.35, .5);
    }
  },
  // a blackbird at dusk: a slow, fluty phrase, then a little twitter
  blackbird(o = {}) {
    const {pan, k} = spotOf(o); let t = o.t ?? SND.now(); const base = rr(1500, 2100), n = 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const f = base * pickOne([1, 1.12, 1.26, 1.33, 1.5, .89]), len = rr(.09, .2), to = f * rr(.85, 1.2);
      whistle({t, pts: [[0, f * .94], [len * .25, f], [len, to]], peak: .022 * k, pan, harm: .08, a: .012, rel: .04, send: .32});
      t += len + rr(.02, .06);
    }
    for (let i = 0, m = 2 + Math.floor(Math.random() * 3); i < m; i++) { const f = rr(4200, 5600); whistle({t, pts: [[0, f], [.03, f * .8]], peak: .009 * k, pan, send: .3}); t += .045; }
  },
  // a crow, far off on a grey day: two or three caws
  crow(o = {}) {
    const {pan, k} = spotOf(o); let t = o.t ?? SND.now();
    for (let i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) {
      const f = rr(520, 640);
      voiced({t, pts: [[0, f * .9], [.05, f], [.28, f * .7]], formants: [[1100, 2.5, 1], [2100, 3, .6], [3200, 4, .25]], a: .015, d: .2, hold: .06, peak: .045 * k, pan, breath: .7, bus: 'out', send: .3});
      t += rr(.38, .55);
    }
  },
  // ducks on the pond
  quack(o = {}) {
    const {pan, k} = spotOf(o); let t = o.t ?? SND.now();
    for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) {
      const f = rr(240, 290);
      voiced({t, pts: [[0, f], [.1, f * .85]], formants: [[1000, 4, 1], [2200, 5, .5]], a: .01, d: .1, hold: .02, peak: .15 * k, pan, bus: 'out', send: .15, breath: .4});
      t += rr(.16, .24);
    }
  },
};
FX.cricket = (o = {}) => {
  const {pan, k} = spotOf(o); const t = o.t ?? SND.now(), f = o.f ?? rr(4300, 4900);
  for (let i = 0; i < 3; i++) SND.tone({t: t + i * .024, f, a: .004, d: .014, peak: .026 * k, pan, bus: 'out'});
};
FX.frog = (o = {}) => {
  const {pan, k} = spotOf(o); const t = o.t ?? SND.now(), f = rr(170, 230);
  for (let i = 0; i < 2; i++) voiced({t: t + i * .065, pts: [[0, f], [.04, f * .9]], formants: [[650, 5, 1], [1500, 6, .4]], a: .004, d: .04, peak: .12 * k, pan, bus: 'out', send: .15});
};
FX.crackle = (o = {}) => {
  const {pan, k} = spotOf(o); const t = o.t ?? SND.now();
  for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) SND.hiss({t: t + i * rr(.01, .05), type: 'highpass', f: rr(2000, 4000), d: rr(.004, .015), peak: rr(.02, .07) * k, pan, bus: 'amb'});
};
FX.thunder = (o = {}) => {            // near: a crack before the roll
  const t = o.t ?? SND.now(), near = o.near ?? .5;
  if (near > .6) SND.hiss({t, type: 'lowpass', f: 2600, f2: 500, a: .005, d: .5, peak: .12 * near, bus: 'out'});
  SND.hiss({kind: 'brown', t: t + .05, type: 'lowpass', f: 160, a: .25, hold: .5 + Math.random(), d: 2.6, peak: .4 * (.5 + near * .5), bus: 'out', send: .3});
  SND.hiss({kind: 'brown', t: t + .4, type: 'lowpass', f: 90, a: .4, hold: .4, d: 2, peak: .32, bus: 'out'});
};
FX.splosh = (o = {}) => {             // the mill wheel's paddle, a fish jumping
  const {pan, k} = spotOf(o); const t = o.t ?? SND.now();
  SND.hiss({t, type: 'lowpass', f: 1800, f2: 600, a: .01, d: .2, peak: .06 * k, pan, bus: 'out'});
};
FX.creak = (o = {}) => {              // the mill wheel, the windmill
  const {pan, k} = spotOf(o); const t = o.t ?? SND.now(), f = rr(120, 160);
  voiced({t, pts: [[0, f], [.5, f * 1.2]], formants: [[600, 7, 1], [1300, 7, .4]], a: .1, d: .3, hold: .1, peak: .03 * k, pan, vib: .04, vibHz: 23, bus: 'out'});
};
FX.twinkle = (o = {}) => {            // the moon pool's shimmer
  const {pan, k} = spotOf(o); const t = o.t ?? SND.now();
  bell(pickOne([84, 86, 88, 91, 93, 96, 98]), t, .02 * k, 2.4, {pan, send: .7, bus: 'out'});
};
FX.foghorn = (o = {}) => {
  const t = o.t ?? SND.now();
  SND.tone({t, f: 98, type: 'sawtooth', a: .4, hold: 1.4, d: 1.2, peak: .025, lp: 300, send: .5, bus: 'out'});
  SND.tone({t, f: 147, type: 'sawtooth', a: .4, hold: 1.4, d: 1.2, peak: .012, lp: 300, send: .5, bus: 'out'});
};

// the little lives about the valley (ambience.js says when and where)
FX.chimes = (o = {}) => {             // the wind chime on the farmhouse porch, touched by a gust
  const {pan, k} = spotOf(o); let t = o.t ?? SND.now();
  for (let i = 0, n = 1 + Math.floor(Math.random() * 4); i < n; i++) {
    const f = SND.midi(pickOne([84, 86, 88, 91, 93])), pk = rr(.006, .013) * k;
    SND.tone({t, f, d: rr(1.6, 2.6), peak: pk, pan, send: .45, bus: 'out'});
    SND.tone({t, f: f * 2.76, d: .5, peak: pk * .3, pan, send: .45, bus: 'out'});
    t += rr(.08, .35);
  }
};
FX.hens = (o = {}) => {               // the hens in Theo's run: contented clucks, now and then a "buk-AWK"
  const {pan, k} = spotOf(o); let t = o.t ?? SND.now(); const f0 = rr(330, 420);
  for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) {
    voiced({t, pts: [[0, f0], [.05, f0 * .85]], formants: [[750, 4, 1], [1700, 5, .5]], a: .006, d: .05, peak: .06 * k, pan, bus: 'out', send: .1, breath: .3});
    t += rr(.12, .22);
  }
  if (Math.random() < .3) voiced({t: t + .05, pts: [[0, f0 * 1.5], [.08, f0 * 2], [.3, f0 * 1.3]], formants: [[900, 3, 1], [2000, 4, .6]], a: .01, d: .2, hold: .05, peak: .05 * k, pan, bus: 'out', send: .1, breath: .4});
};
FX.hammer = (o = {}) => {             // someone at the workbench: a few taps
  const {pan, k} = spotOf(o); let t = o.t ?? SND.now(); const f = rr(380, 520);
  for (let i = 0, n = 3 + Math.floor(Math.random() * 4); i < n; i++) {
    SND.tone({t, f, f2: f * .8, glide: .04, type: 'triangle', d: .06, peak: .04 * k, pan, bus: 'out', send: .25});
    SND.hiss({t, f: 2400, q: 1.5, d: .02, peak: .05 * k, pan, bus: 'out', send: .25});
    t += rr(.32, .45);
  }
};
FX.saw = (o = {}) => {                // a few strokes of a hand saw
  const {pan, k} = spotOf(o); let t = o.t ?? SND.now();
  for (let i = 0, n = 4 + Math.floor(Math.random() * 4); i < n; i++) {
    const up = i % 2, len = rr(.28, .36);
    SND.hiss({t, f: up ? 2600 : 2000, f2: up ? 3000 : 1700, q: 2.2, a: .08, hold: len * .4, d: len * .4, peak: .03 * k, pan, bus: 'out', send: .15});
    t += len + .04;
  }
};
FX.clink = (o = {}) => {              // cups at the café
  const {pan, k} = spotOf(o); const t = o.t ?? SND.now();
  for (let i = 0, n = 1 + Math.floor(Math.random() * 2); i < n; i++) {
    const f = rr(2600, 3400), at = t + i * rr(.15, .4);
    SND.tone({t: at, f, d: .16, peak: .012 * k, pan, bus: 'out', send: .2});
    SND.tone({t: at, f: f * 2.3, d: .06, peak: .005 * k, pan, bus: 'out'});
  }
};
FX.flap = (o = {}) => {               // washing on the line, lifted by a gust
  const {pan, k} = spotOf(o); let t = o.t ?? SND.now();
  for (let i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) { SND.hiss({kind: 'pink', t, f: rr(700, 1200), q: .9, a: .01, d: .07, peak: .04 * k, pan, bus: 'out'}); t += rr(.09, .16); }
};
FX.knock = (o = {}) => {              // the rowboat nudging the dock
  const {pan, k} = spotOf(o); let t = o.t ?? SND.now();
  for (let i = 0, n = Math.random() < .4 ? 2 : 1; i < n; i++) {
    const f = rr(170, 230);
    SND.tone({t, f, f2: f * .85, glide: .05, d: .09, peak: .05 * k, pan, bus: 'out', send: .2});
    SND.hiss({t, f: 900, q: 2, d: .03, peak: .02 * k, pan, bus: 'out'});
    t += rr(.18, .3);
  }
};
FX.drip = (o = {}) => {               // a drip in the mouth of the cave, and its echo
  const {pan, k} = spotOf(o); const t = o.t ?? SND.now(), f = rr(1300, 2200);
  SND.tone({t, f, f2: f * 1.6, glide: .015, d: .05, peak: .03 * k, pan, bus: 'out', send: .9});
  SND.tone({t: t + .19, f, f2: f * 1.6, glide: .015, d: .05, peak: .008 * k, pan: -pan, bus: 'out', send: .9});
};
FX.grasshopper = (o = {}) => {        // a summer grasshopper: a dry chirr of quick ticks
  const {pan, k} = spotOf(o); let t = o.t ?? SND.now(); const rate = rr(16, 24), n = 8 + Math.floor(Math.random() * 14), f = rr(5500, 7500);
  for (let i = 0; i < n; i++) { SND.hiss({t, f, q: 3, a: .002, d: .012, peak: .02 * k * (i < 2 ? .6 : 1), pan, bus: 'out'}); t += 1 / rate; }
};
FX.beeBy = (o = {}) => {              // a bee going past, one side to the other
  const S = SND, ctx = S.ctx;
  if (!S.live || S.voices > 44) return;
  const t = o.t ?? S.now(), len = rr(1.4, 2.4), from = Math.random() < .5 ? -.9 : .9, f = rr(200, 240), k = o.k ?? 1;
  const a = ctx.createOscillator(), w = ctx.createOscillator(), wg = ctx.createGain(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  a.type = 'sawtooth'; a.frequency.setValueAtTime(f * 1.03, t); a.frequency.linearRampToValueAtTime(f * .96, t + len);
  w.frequency.value = rr(7, 11); wg.gain.value = 6; w.connect(wg).connect(a.frequency);
  lp.type = 'lowpass'; lp.frequency.value = 1400; lp.Q.value = 1.5;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.012 * k * S.trim, t + len * .5); g.gain.linearRampToValueAtTime(0, t + len);
  a.connect(lp).connect(g);
  if (p) { p.pan.setValueAtTime(from, t); p.pan.linearRampToValueAtTime(-from, t + len); g.connect(p); S.out(p, {bus: 'out'}); } else S.out(g, {bus: 'out'});
  a.start(t); w.start(t); S.voices++; a.onended = () => S.voices--; a.stop(t + len + .05); w.stop(t + len + .05);
};
FX.cicada = (o = {}) => {             // a cicada in a far tree on a hot afternoon: it swells, then fades
  const S = SND, ctx = S.ctx;
  if (!S.live || S.voices > 44) return;
  const t = o.t ?? S.now(), len = rr(3.5, 6), k = (o.k ?? 1) * S.trim;
  const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), am = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
  src.buffer = S.noise.white; src.loop = true; bp.type = 'bandpass'; bp.frequency.value = rr(4200, 5200); bp.Q.value = 5;
  am.gain.value = .5; lfo.frequency.value = rr(110, 160); lg.gain.value = .5; lfo.connect(lg).connect(am.gain);
  src.connect(bp).connect(am).connect(g);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.03 * k, t + len * .45); g.gain.setValueAtTime(.03 * k, t + len * .6); g.gain.linearRampToValueAtTime(0, t + len);
  S.out(g, {pan: o.pan || 0, bus: 'out', send: .2});
  src.start(t, Math.random() * 3); lfo.start(t); S.voices++; src.onended = () => S.voices--; src.stop(t + len + .05); lfo.stop(t + len + .05);
};
FX.swish = (o = {}) => {              // a windmill sail sweeping round
  const {pan, k} = spotOf(o); const t = o.t ?? SND.now();
  SND.hiss({kind: 'pink', t, f: 520, f2: 380, q: .8, a: .35, d: .5, peak: .05 * k, pan, bus: 'out'});
};
FX.fizz = (o = {}) => {               // the aquarium's bubbler: a little stream of bubbles
  const {pan, k} = spotOf(o); let t = o.t ?? SND.now();
  for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) { const f = rr(900, 1700); SND.tone({t, f, f2: f * 1.5, glide: .02, d: .03, peak: .012 * k, pan, bus: 'amb'}); t += rr(.03, .09); }
};

// ------------------------------------------------------------------ the shop bell, the munch, a shush
FX.shopbell = () => { const t = SND.now(); bell(96, t, .04, .9, {send: .3}); bell(91, t + .09, .035, 1.1, {send: .3}); bell(96, t + .2, .02, .8, {send: .3}); };
FX.munch = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 4; i++) SND.hiss({t: t + .1 + i * .16, f: rr(1800, 2600), q: 1.2, a: .004, d: .04, peak: .06 * k, pan});
};
FX.shush = (o = {}) => SND.hiss({f: 4200, q: .9, a: .04, hold: .2, d: .2, peak: .04});

// ================================================================== what sets them off
// Mostly the game is watched, not changed: each frame (SND.tick) looks at what
// moved on (her walk cycle, the fishing line, the minigame's count, new hearts,
// the coins) and plays what fits. A few functions are wrapped where an event
// has no trace to watch.

// ------------------------------------------------------------------ the ground under her feet
// Read from the ground picture itself (forage.js keeps its pixels): green is
// grass, warm brown is a path, pale warm is sand, grey is stone, pale blue is
// snow. Indoors it's the floorboards, or a rug. Over water (the bridge, the jetty) it's wood.
function groundUnder(x, y) {
  const px = typeof groundPixels === 'function' ? groundPixels() : null;
  let r = 150, g = 197, b = 107;
  if (px) { const i = (Math.round(y - 1) * W + Math.round(x)) * 4; if (i >= 0 && i < px.length) { r = px[i]; g = px[i + 1]; b = px[i + 2]; } }
  if (Z.indoor) return r > g && g > b && r - b > 60 ? 'wood' : 'rug';
  if (typeof waterAt === 'function' && waterAt(x, y)) return 'wood';
  const mx = Math.max(r, g, b), s = mx ? (mx - Math.min(r, g, b)) / mx : 0;
  if (r > g && g > b && r >= 215 && s >= .12 && s < .4) return 'sand';
  if (b >= r - 4 && mx >= 190 && s < .2) return 'snow';
  if (s < .22) return 'stone';
  if (g >= r && g > b + 15) return snowHere() ? 'snow' : 'grass';
  if (r > g && g > b) return 'dirt';
  return 'grass';
}
let stepHalf = -1, stepAt = 0;
SND.tick(() => {
  if (!witch.moving || !witch.anim.endsWith('_walk')) { stepHalf = -1; return; }
  const half = Math.floor((witch.phase ?? witch.fi) / 4) % 2;           // the walk lands at frames 0 and 4
  if (half !== stepHalf && stepHalf !== -1 && G.t - stepAt > .12) {
    stepAt = G.t;
    FX.step(groundUnder(witch.x, witch.y), {k: .9, pan: rr(-.06, .06), run: witch.v > 70, wet: !Z.indoor && !Z.cave && raining()});
  }
  stepHalf = half;
});

// ------------------------------------------------------------------ the balance
// Each sound was made on its own; heard together, some want a little more or
// less. (Each one rendered and measured, then set to a target peak for its kind: footsteps and taps soft, voices clear, rewards bright.)
const TRIM = {
  bag: 2, card: 2, page: 2.2, paper: 3.3, brew: .75, toast: 1, tick: 1.6, pat: 2.3, hearts: .65, sparkle: .85, plant: 1.4, water: 1.9, pop: .56, grow: .58,
  cast: 2.6, plop: .63, reel: .83, splash: 1.2, arf: .88, yip: .86, whine: 1.5, sniff: 1.4, dig: .28, sneeze: 1.45, meow: 1, mrrp: 1.35,
  purr: .74, bleat: 1.1, yap: 1.33, hoot: .65, squeak: 1.7, huff: 1.4, munch: 2.5, throw: 3.4, bounce: .39, door: .5,
};
for (const [k, v] of Object.entries(TRIM)) {
  const f = FX[k];
  if (typeof f === 'function') FX[k] = function (...a) { const was = SND.trim; SND.trim = was * v; try { return f.apply(this, a); } finally { SND.trim = was; } };
}

// ------------------------------------------------------------------ watching the world
const SEEN = {hearts: 0, rings: 0, coins: null, cast: null, nibbles: 0, mgN: 0, mg: null, hoots: 0, mine: 0, lit: 0,
              leg: 0, ball: null, yu: null, goof: null, goofT: 0, dig: null, sniffAt: 0, bark: new Map(), purr: new Map(), heartAt: 0, ringAt: 0};
const at = (secs, fn) => setTimeout(fn, Math.max(0, secs) * 1000);   // sound-side timing only
SND.tick(dt => {
  if (!save) return;
  // new hearts floating up: a soft chime (not every one: purring makes plenty)
  if (hearts.length < SEEN.hearts) SEEN.hearts = 0;
  if (hearts.length > SEEN.hearts) {
    const h = hearts[hearts.length - 1], purring = typeof mates !== 'undefined' && mates.some(m => m.purr > G.t);
    if (!purring && G.t - SEEN.heartAt > 3) { SEEN.heartAt = G.t; at(h.t - G.t, () => FX.heart({x: h.x, y: h.y + 20, k: .7})); }   // a stream of hearts (a happy roll) chimes once
    SEEN.hearts = hearts.length;
  }
  // ripples on the water: a plip (the rain makes its own, and fishing has its own sounds)
  if (rings.length < SEEN.rings) SEEN.rings = 0;
  if (rings.length > SEEN.rings) {
    const r = rings[rings.length - 1];
    if (!CAST && !raining() && G.t - SEEN.ringAt > .15) { SEEN.ringAt = G.t; at(r.t - G.t, () => FX.plip({x: r.x, y: r.y, k: .8})); }
    SEEN.rings = rings.length;
  }
  // coins in or out
  const c = save.coins || 0;
  if (SEEN.coins !== null && c !== SEEN.coins) { const n = c > SEEN.coins ? 4 : 2; at((G.coinsAt || 0) - G.t, () => FX.coins({n})); }
  SEEN.coins = c;
  // fishing: the cast, the plop, the nibbles, the bite, the fight, the landing
  const st = CAST ? CAST.state : null;
  if (st !== SEEN.cast) {
    if (st === 'cast') FX.cast();
    else if (st === 'wait' && SEEN.cast === 'cast') FX.plop({x: CAST.x, y: CAST.y});
    else if (st === 'bite') FX.bite({x: CAST.x, y: CAST.y});
    else if (st === 'land') FX.splash({x: CAST.x, y: CAST.y});
    SEEN.cast = st; SEEN.nibbles = 0;
  }
  if (st === 'wait' && CAST.nibbles) {
    const n = CAST.nibbles.filter(t => t <= G.t).length;
    if (n > SEEN.nibbles) FX.plip({x: CAST.x, y: CAST.y});
    SEEN.nibbles = n;
  }
  // the little games: each step done right rings a note up the scale; the owl's hoots and hers; the stag's stones
  if (MG !== SEEN.mg) { SEEN.mg = MG; SEEN.mgN = MG ? MG.n : 0; SEEN.hoots = MG && MG.hoots ? MG.hoots.length : 0; SEEN.mine = MG && MG.mine ? MG.mine.length : 0; }
  if (MG) {
    if (MG.n > SEEN.mgN && MG.k !== 'owl' && MG.k !== 'stag') FX.chime({note: [84, 88, 91, 96][Math.min(3, MG.n - 1)]});
    SEEN.mgN = MG.n;
    if (MG.hoots && MG.hoots.length > SEEN.hoots) { FX.hoot({x: OWL_AT[0], y: OWL_AT[1]}); SEEN.hoots = MG.hoots.length; }
    if (MG.mine && MG.mine.length > SEEN.mine) { FX.hoot({her: true}); SEEN.mine = MG.mine.length; }
  }
  if (typeof STAG_ === 'object' && STAG_.lit) {
    if (STAG_.lit.length < SEEN.lit) SEEN.lit = 0;
    for (const l of STAG_.lit.slice(SEEN.lit)) at(l.t - G.t, () => FX.stone({i: l.i}));
    SEEN.lit = STAG_.lit.length;
  }
  // Yuuki's pink ball: the throw, each bounce, and her off like a shot
  if (BALL.state === 'air' && SEEN.ball !== 'air') { FX.throw(); SEEN.leg = 0; }
  if (BALL.state === 'air' && BALL.leg > SEEN.leg) { FX.bounce({x: BALL.x, y: BALL.y, k: [1, .55, .3, .2][SEEN.leg] || .2}); SEEN.leg = BALL.leg; }
  SEEN.ball = BALL.state;
  if (YU.phase !== SEEN.yu) { if (YU.phase === 'chase' || YU.phase === 'carry') FX.yip({x: pup.x, y: pup.y, who: 'Yuuki'}); SEEN.yu = YU.phase; }
  // Yuuki's goofs: the sneeze, the pounce's landing, joining in a bark, the dizzy stars
  const ga = GOOF.act, gt = GOOF.t;
  if (ga !== SEEN.goof) { SEEN.goof = ga; SEEN.goofT = -1; if (ga === 'dizzy') for (let i = 0; i < 3; i++) at(i * .25, () => FX.twinkle({k: 2.2})); }
  const crossed = v => SEEN.goofT < v && gt >= v;
  if (ga === 'sneeze' && crossed(.68)) FX.sneeze({x: pup.x, y: pup.y});
  if (ga === 'pounce' && crossed(1.04)) { FX.step('grass', {x: pup.x, y: pup.y, k: 2}); FX.squeak({x: pup.x, y: pup.y, k: .6}); }
  if (ga === 'bark' && (crossed(0) || crossed(.4) || crossed(.8))) FX.arf({x: pup.x, y: pup.y, who: 'Yuuki'});
  if (ga === 'spin' && crossed(.2)) FX.yip({x: pup.x, y: pup.y, who: 'Yuuki'});
  SEEN.goofT = gt;
  // the pups' jobs: Yuuki's digging, Pika's nose
  if (PP.digging && SEEN.dig !== PP.digging) { SEEN.dig = PP.digging; FX.dig({x: pup.x, y: pup.y}); }
  if (!PP.digging) SEEN.dig = null;
  if (pup.sniffing && G.t - SEEN.sniffAt > 1.1) { SEEN.sniffAt = G.t; FX.sniff({x: pup.x, y: pup.y, k: .8}); }
  // in the cabin: Pika's woofs at nothing, Queso's purr
  if (typeof mates !== 'undefined') for (const m of mates) {
    if (m.bark && m.bark.step === 'bark') {
      const n = Math.floor(m.bark.t / .4), was = SEEN.bark.get(m);
      if (was !== n && n < m.bark.n) FX.arf({x: m.x, y: m.y, who: m.key === 'grey' ? 'Yuuki' : 'Pika'});
      SEEN.bark.set(m, n);
    } else SEEN.bark.delete(m);
    if (m.purr > G.t && SEEN.purr.get(m) !== m.purr) { SEEN.purr.set(m, m.purr); FX.purr({x: m.x, y: m.y, secs: m.purr - G.t}); }
  }
});

// ------------------------------------------------------------------ wrapped: things with no trace to watch
// after(name, fn): run fn(result, args, before) after the game's own function;
// fn.before(args) runs first, to note how things stood. (Top-level functions
// live on window, so swapping window[name] swaps what every caller gets.)
function after(name, fn, before) {
  const f = window[name];
  if (typeof f !== 'function') { console.warn('sfx: no', name); return; }
  window[name] = function (...a) {
    const was = before ? before(...a) : undefined;
    const r = f.apply(this, a);
    if (sfxOn()) { try { fn(r, a, was); } catch (e) { console.error(e); } }
    return r;
  };
}
const sfxBedAt = i => { try { const [x, y] = bedXY(i); return {x, y}; } catch { return {}; } };
after('plant', (r, [i], had) => { if (!had && save.beds[i]) FX.plant(sfxBedAt(i)); }, i => save.beds[i]);
after('water', (r, [i]) => FX.water(sfxBedAt(i)));
after('harvest', (r, [i]) => { FX.pop(sfxBedAt(i)); FX.rustle({...sfxBedAt(i), k: .7}); });
after('brew', () => { if (fx.brew === G.t) FX.brew({x: Z.cauldron.bubble[0], y: Z.cauldron.bubble[1]}); });
after('openSheet', (r, [kind], was) => {
  const open = was.on, same = was.kind === kind;
  if (open && same) { if (kind === 'journal') FX.page(); return; }      // a tab inside the journal: a page turns
  ({bag: FX.bag, seeds: FX.bag, journal: FX.page, shop: FX.shopbell, sleep: FX.card, bundles: FX.card, clear: FX.card, gift: FX.card,
    brew: () => { FX.card(); FX.bubble({k: .6}); }, aquarium: () => { FX.plip({k: .6}); setTimeout(() => FX.plip({k: .4}), 180); }}[kind] || (() => {}))();
}, () => ({on: !!ui.get($('#sheet'))?.on, kind: G.sheet}));
after('show', (r, [el, on], was) => {
  if (!on || was) return;
  const id = (typeof el === 'string' ? $(el) : el).id;
  if (id === 'gift') { if (performance.now() - (SEEN.jingleAt || 0) > 1500) FX.jingle('item'); }
  else if (id === 'map') FX.paper();
  else if (id === 'loot' || id === 'reveal') FX.sparkle();
  else if (id === 'talk' || id === 'card' || id === 'famcard') FX.card();
  else if (id === 'dm') { FX.card(); FX.squeak({k: .7}); }
  else if (id === 'iletter') FX.letter();
  else if (id === 'toast') FX.toast();
}, el => !!ui.get(typeof el === 'string' ? $(el) : el)?.on);
const jingle = name => { SEEN.jingleAt = performance.now(); FX.jingle(name); };
after('rescue', (r, [k], had) => { if (!had && save.rescued.includes(k)) jingle('rescue'); }, k => save.rescued.includes(k));
for (const name of ['goatHome', 'otterHome', 'dogHome']) after(name, () => jingle('rescue'));
after('stagFinale', () => setTimeout(() => jingle('legend'), 1200));
after('openCatch', (r, a, first) => jingle(first ? (FISH[CAST?.fish]?.special ? 'legend' : 'fish') : 'item'),
      () => CAST && !fishSave().log[CAST.fish]);
after('reelTap', () => { if (CAST) FX.reel({p: CAST.prog, x: CAST.x, y: CAST.y}); });
after('hook', () => { if (CAST) FX.splash({x: CAST.x, y: CAST.y, k: .5}); });
after('openMail', (r, a, had) => { if (had) FX.letter(); }, () => mailOf().box.length > 0);
after('unpack', () => FX.box());
after('alecHug', () => FX.hug());
after('tuckIn', () => FX.lullaby());
after('wake', () => setTimeout(FX.morning, 600));
after('bloomGrow', (r, a, stage) => { if (bloomOf().stage > stage) FX.grow(); }, () => bloomOf().stage);
after('patBounce', (r, [p]) => { FX.pat({x: p.x, y: p.y}); if (p.key === 'cat' && Math.random() < .6) setTimeout(() => FX.mrrp({x: p.x, y: p.y}), 250); });
after('collect', (r, [k]) => { FX.pop({x: witch.x, y: witch.y}); setTimeout(() => FX.sparkle({k: .8}), 150); });
// the doors: in or out of the cabin, and the ambience moves house
after('enterZone', (r, a, wasIndoor) => { if (!!Z.indoor !== wasIndoor && !G.intro) FX.door(); }, () => !!(Z && Z.indoor));
// the little games: each tap gets its own sound
after('mgStart', () => {
  const tap = MG.tap, k = MG.k;
  if (!tap) return;
  const sound = {fox: () => FX.toss({k: .8}), hedgehog: () => FX.hum({note: pickOne([64, 67, 69, 72])}),
                 goat: () => FX.toss(), fawn: (x, y) => FX.rustle({x, y}), dragon: () => FX.squeak({k: .6})}[k];
  if (sound) MG.tap = function (x, y) { if (sfxOn()) sound(x, y); return tap.call(this, x, y); };
});
