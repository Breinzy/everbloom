'use strict';
// The music: a few small original pieces, one for each kind of place and time.
// They're played the way a cozy game plays them: a piece comes in, plays
// through twice, then lets the world be heard on its own for a minute or so
// before it comes back. Night has its own slow piece, and the small hours have
// none. Every note is played live on little made-up instruments (a music box,
// a harp, a wooden flute, a soft pad, a round bass, a celesta) on the music
// bus, so "Sounds only" on the sound button leaves just the world.
//
//   home (by day)         Everbloom Waltz   (the music-box waltz from main)
//   Bramblebrook, meadow  Bramblebrook      (flute over a harp, a little bounce)
//   woods, lake, ridge,   Whisperwood       (6/8, flute and harp, a little modal)
//     cove
//   anywhere after dark,  Starlight         (celesta with echoes over a pad)
//     the moonlit glade
//   the cabin             Hearth            (a music-box lullaby)
//
// Loaded after sfx.js.

const MUS = {piece: null, rest: 0, voices: 0, ks: new Map(), scores: {}, wantWas: null};
const musRand = (a, b) => a + Math.random() * (b - a);

// ------------------------------------------------------------------ notes and chords
const MUS_NOTE = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const musAcc = s => s === '#' ? 1 : s === 'b' ? -1 : 0;
function musNote(s) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(s);
  return m ? MUS_NOTE[m[1]] + musAcc(m[2]) + (+m[3] + 1) * 12 : null;
}
const MUS_QUAL = {'': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], sus: [0, 5, 7]};
function musChord(s) {
  const m = /^([A-G])([#b]?)(m|7|sus)?$/.exec(s), root = MUS_NOTE[m[1]] + musAcc(m[2]) + 48;
  const [, third, fifth, seventh] = MUS_QUAL[m[3] || ''].map(i => root + i);
  return {R: root, '3': third, '5': fifth, '7': seventh ?? root + 12, 'R+': root + 12, '3+': third + 12, '5+': fifth + 12, '7+': (seventh ?? root + 12) + 12, seventh: !!seventh};
}

// ------------------------------------------------------------------ the instruments
// Each plays one note into a piece's own input (so the piece can fade as one),
// at time t, for len seconds, at level v.
function musVoice(p, src, t, end) {
  MUS.voices++; src.onended = () => MUS.voices--;
  src.start(t); src.stop(end);
}
function musEnv(g, t, a, peak, hold, rel, exp = true) {
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setValueAtTime(peak, t + a + hold);
  if (exp) g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + rel);
  else g.gain.linearRampToValueAtTime(0, t + a + hold + rel);
  return t + a + hold + rel + .03;
}
// A plucked string (Karplus-Strong), worked out once per note and kept.
function musPluck(n, bright = .55) {
  const ctx = SND.ctx, sr = ctx.sampleRate, key = `${sr}:${n}:${bright}`;
  if (MUS.ks.has(key)) return MUS.ks.get(key);
  const f = SND.midi(n), t60 = Math.max(1.1, Math.min(3.4, 3.4 - (n - 45) * .07)), L = Math.floor(sr * Math.min(t60, 3));
  const buf = ctx.createBuffer(1, L, sr), y = buf.getChannelData(0);
  const d = sr / f - .5, N = Math.floor(d), fr = d - N, loss = Math.pow(10, -3 / (t60 * f));
  let lp = 0;
  for (let i = 0; i < Math.min(L, N + 2); i++) { lp += bright * ((Math.random() * 2 - 1) - lp); y[i] = lp; }
  let prev = 0;
  for (let i = N + 2; i < L; i++) { const x = y[i - N] * (1 - fr) + y[i - N - 1] * fr; y[i] = loss * .5 * (x + prev); prev = x; }
  let peak = 0; for (let i = 0; i < L; i++) peak = Math.max(peak, Math.abs(y[i]));
  const fade = Math.floor(sr * .05);
  for (let i = 0; i < L; i++) y[i] = y[i] / (peak || 1) * (i > L - fade ? (L - i) / fade : 1);
  MUS.ks.set(key, buf);
  return buf;
}
const MUS_INST = {
  // the music box: a sine with two bell partials (as the waltz on main had it)
  box(p, n, t, len, v) {
    const f = SND.midi(n);
    for (const [k, lv, d] of [[1, .052, 2.2], [2.006, .009, .48], [3.97, .003, .16]]) {
      const o = SND.ctx.createOscillator(), g = SND.ctx.createGain();
      o.frequency.value = f * k; o.connect(g).connect(p.in);
      musVoice(p, o, t, musEnv(g, t, .012, lv * v, 0, d));
    }
  },
  // a plain sine that rings (the waltz's chord tones)
  sine(p, n, t, len, v) {
    const o = SND.ctx.createOscillator(), g = SND.ctx.createGain();
    o.frequency.value = SND.midi(n); o.connect(g).connect(p.in);
    musVoice(p, o, t, musEnv(g, t, .012, .06 * v, 0, 2.6));
  },
  // the harp: a plucked string, a touch muted
  harp(p, n, t, len, v) {
    const s = SND.ctx.createBufferSource(), g = SND.ctx.createGain(), lp = SND.ctx.createBiquadFilter();
    s.buffer = musPluck(n, .62); lp.type = 'lowpass'; lp.frequency.value = 3600; g.gain.value = .07 * v;
    s.connect(lp).connect(g).connect(p.in);
    musVoice(p, s, t, t + s.buffer.duration);
  },
  // a wooden flute: soft attack, a breath at the start, vibrato that comes in late
  flute(p, n, t, len, v) {
    const ctx = SND.ctx, f = SND.midi(n), end0 = t + len;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f; g2.gain.value = .35;
    lp.type = 'lowpass'; lp.frequency.value = 2800;
    o.connect(g); o2.connect(g2).connect(g); g.connect(lp).connect(p.in);
    const l = ctx.createOscillator(), lg = ctx.createGain();
    l.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(0, t + .18); lg.gain.linearRampToValueAtTime(f * .007, t + Math.max(.3, len * .6));
    l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    const end = musEnv(g, t, .06, .055 * v, Math.max(0, len - .12), .16, false);
    musVoice(p, o, t, end); o2.start(t); o2.stop(end); l.start(t); l.stop(end);
    // the breath
    const b = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), bg = ctx.createGain();
    b.buffer = SND.noise.white; bp.type = 'bandpass'; bp.frequency.value = Math.min(6000, f * 2.2); bp.Q.value = 1.4;
    b.connect(bp).connect(bg).connect(p.in);
    bg.gain.setValueAtTime(0, t); bg.gain.linearRampToValueAtTime(.022 * v, t + .02); bg.gain.exponentialRampToValueAtTime(.004 * v, t + .12);
    bg.gain.setValueAtTime(.004 * v, end0); bg.gain.linearRampToValueAtTime(0, end0 + .1);
    b.start(t, Math.random() * 3); b.stop(end0 + .12);
  },
  // a soft pad: two detuned triangles and an octave, slow in, slow out
  pad(p, n, t, len, v) {
    const ctx = SND.ctx, f = SND.midi(n), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1000; g.connect(lp).connect(p.in);
    const end = musEnv(g, t, Math.min(.9, len * .4), .016 * v, Math.max(0, len - .9), 1.4, false);
    for (const [type, k, det] of [['triangle', 1, -7], ['triangle', 1, 7], ['sine', 2, 0]]) {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f * k; o.detune.value = det; o.connect(g);
      if (k === 1 && det < 0) musVoice(p, o, t, end); else { o.start(t); o.stop(end); }
    }
  },
  // a round bass: a triangle with its octave, plucked and let go
  bass(p, n, t, len, v) {
    const ctx = SND.ctx, f = SND.midi(n), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 650; g.connect(lp).connect(p.in);
    const end = musEnv(g, t, .012, .065 * v, 0, Math.min(2, len + .4));
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2; g2.gain.value = .6;
    o.connect(g); o2.connect(g2).connect(g);
    musVoice(p, o, t, end); o2.start(t); o2.stop(end);
  },
  // a celesta: a bright bell that rings a long while
  celesta(p, n, t, len, v) {
    const f = SND.midi(n);
    for (const [k, lv, d] of [[1, .05, 3], [2.002, .01, 1.2], [4.01, .012, .5], [6.3, .003, .18]]) {
      const o = SND.ctx.createOscillator(), g = SND.ctx.createGain();
      o.frequency.value = f * k; o.connect(g).connect(p.in);
      musVoice(p, o, t, musEnv(g, t, .004, lv * v, 0, d));
    }
  },
  // a brush on a shaker, for the town's little bounce
  shaker(p, n, t, len, v) {
    const ctx = SND.ctx, s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = SND.noise.white; hp.type = 'highpass'; hp.frequency.value = 6500;
    s.connect(hp).connect(g).connect(p.in);
    musVoice(p, s, t, musEnv(g, t, .006, .012 * v, .01, .05));
  },
};

// ------------------------------------------------------------------ the pieces
// rate: steps a minute; bar: steps a bar; chords: one per bar (two split it);
// tune: one string per bar, NOTE:steps or -:steps for a rest. alt: what the
// tune is played on the second time through.
const MUS_PIECES = {
  waltz: {vol: 2, rate: 152, bar: 6, loops: 2, wet: .3, custom: musWaltz},
  bramble: {
    vol: .68, rate: 192, bar: 8, loops: 2, wet: .22, lead: 'flute', alt: {flute: 'box'}, comp: 'harp8', bass: [0, 4], shaker: true,
    chords: ['G', 'C', 'D', 'G', 'G', 'Em', 'Am D', 'G', 'C', 'G', 'Am', 'D', 'G', 'C', 'Am D', 'G'],
    tune: [
      'D5:2 B4:1 D5:1 G5:3 F#5:1', 'E5:2 C5:1 E5:1 G5:2 E5:2', 'F#5:2 A5:1 F#5:1 D5:2 E5:1 F#5:1', 'G5:4 -:2 D5:1 E5:1',
      'D5:2 B4:1 D5:1 G5:3 A5:1', 'B5:2 G5:1 E5:1 B4:2 E5:2', 'C5:2 E5:2 D5:1 C5:1 B4:1 A4:1', 'G4:4 -:4',
      'E5:3 F#5:1 G5:2 E5:2', 'D5:3 B4:1 G4:2 B4:2', 'C5:2 E5:2 A5:2 G5:1 E5:1', 'F#5:4 D5:2 -:2',
      'D5:2 B4:1 D5:1 G5:3 F#5:1', 'E5:2 G5:1 E5:1 C5:2 E5:2', 'C5:2 E5:1 C5:1 A4:2 F#4:2', 'G4:6 -:2',
    ],
  },
  wood: {
    vol: .6, rate: 162, bar: 6, loops: 2, wet: .38, lead: 'flute', alt: {flute: 'harpHi'}, comp: 'harp6', bass: [0], pad: true,
    chords: ['Em', 'D', 'C', 'D', 'Em', 'A', 'C', 'B7', 'C', 'G', 'Am', 'Em', 'C', 'D', 'Em', 'Em'],
    tune: [
      'B4:3 E5:2 F#5:1', 'G5:3 F#5:2 D5:1', 'E5:4 D5:1 C5:1', 'D5:6',
      'B4:3 E5:2 F#5:1', 'G5:2 A5:1 B5:3', 'A5:2 G5:1 E5:3', 'F#5:4 D#5:2',
      'E5:3 G5:2 A5:1', 'B5:3 A5:2 G5:1', 'A5:2 E5:1 C5:3', 'B4:6',
      'C5:2 E5:1 G5:3', 'F#5:2 A5:1 D5:3', 'G5:2 F#5:1 E5:3', 'E5:6',
    ],
  },
  starlight: {
    vol: .9, rate: 112, bar: 6, loops: 2, wet: .55, lead: 'celesta', echo: true, comp: 'pad', bass: [0], bassV: .5,
    chords: ['F', 'Am', 'Bb', 'F', 'Dm', 'Bb', 'C', 'C', 'F', 'Am', 'Bb', 'Gm', 'F', 'C', 'F', 'F'],
    tune: [
      '-:2 A5:2 C6:2', 'E6:6', 'D6:2 C6:2 Bb5:2', 'A5:6',
      '-:2 F5:2 A5:2', 'D6:4 C6:2', 'Bb5:2 A5:2 G5:2', 'G5:6',
      '-:2 A5:2 C6:2', 'E6:4 G6:2', 'F6:4 D6:2', 'Bb5:6',
      'A5:2 C6:2 F6:2', 'E6:4 D6:2', 'C6:6', '-:6',
    ],
  },
  hearth: {
    vol: 1.6, rate: 144, bar: 6, loops: 2, wet: .4, lead: 'box', alt: {box: 'celesta'}, comp: 'oompa', bass: [0], bassV: .55,
    chords: ['Bb', 'F', 'Gm', 'Eb', 'Bb', 'F', 'Eb F', 'Bb', 'Eb', 'Bb', 'Cm', 'F', 'Bb', 'Gm', 'Eb F', 'Bb'],
    tune: [
      'D5:2 F5:2 Bb5:2', 'A5:4 F5:2', 'G5:2 Bb5:2 D6:2', 'C6:4 Bb5:2',
      'Bb5:2 F5:2 D5:2', 'C5:2 F5:2 A5:2', 'G5:3 A5:3', 'Bb5:6',
      'G5:2 Bb5:2 Eb6:2', 'D6:4 Bb5:2', 'C6:2 Eb6:2 G5:2', 'A5:4 F5:2',
      'D6:3 C6:1 Bb5:2', 'G5:3 F5:1 D5:2', 'Eb5:3 C5:3', 'D5:6',
    ],
  },
};
// the harp an octave up, for a second time through the woods
MUS_INST.harpHi = (p, n, t, len, v) => MUS_INST.harp(p, n, t, len, v * 1.5);

// The waltz from main, note for note: chord tones on the beats, the tune on a music box.
function musWaltz() {
  const chords = [
    [50, 57, 66], [47, 54, 62], [43, 50, 59], [45, 52, 61],
    [50, 57, 66], [42, 49, 57], [43, 50, 59], [45, 52, 62],
    [47, 54, 62], [42, 49, 57], [43, 50, 59], [50, 57, 66],
    [40, 47, 55], [45, 52, 61], [50, 57, 66], [50, 57, 62],
  ];
  const tune = [
    [74, 0, 0, 69, 71, 0], [66, 0, 0, 0, 0, 0], [67, 0, 71, 0, 74, 0], [73, 0, 0, 69, 0, 0],
    [66, 0, 69, 0, 76, 0], [73, 0, 0, 0, 69, 0], [71, 0, 0, 67, 69, 71], [69, 0, 0, 0, 0, 0],
    [71, 0, 74, 0, 78, 0], [76, 0, 73, 0, 69, 0], [67, 0, 0, 71, 74, 0], [69, 0, 0, 0, 0, 0],
    [67, 0, 71, 0, 76, 0], [73, 0, 0, 69, 71, 73], [74, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0],
  ];
  const ev = [];
  tune.forEach((bar, b) => bar.forEach((n, i) => {
    const s = b * 6 + i;
    if (i % 2 === 0) ev.push({s, inst: 'sine', n: chords[b][i / 2], len: 4, v: i ? .63 : 1});
    if (n) ev.push({s, inst: 'box', n, len: 4, v: 1});
  }));
  return {events: ev, steps: 96};
}

// A piece's notes, worked out once: the tune, the harp or the oom-pa-pa under
// it, the bass, the pad, the shaker.
const MUS_ARP = {harp6: ['R', '5', 'R+', '3+', 'R+', '5'], harp8: ['R', '5', 'R+', '3+', '5+', '3+', 'R+', '5']};
function musScore(name) {
  if (MUS.scores[name]) return MUS.scores[name];
  const P = MUS_PIECES[name];
  if (P.custom) return (MUS.scores[name] = P.custom());
  const ev = [], B = P.bar;
  P.tune.forEach((bar, b) => {
    let s = b * B;
    for (const tok of bar.trim().split(/\s+/)) {
      const [nm, len] = tok.split(':'), n = musNote(nm), l = +len;
      if (n !== null) {
        ev.push({s, inst: P.lead, n, len: l, v: 1});
        if (P.echo) ev.push({s: s + 1.5, inst: P.lead, n: n + 12, len: l, v: .2});     // starlight: a faint echo, an octave up
      }
      s += l;
    }
  });
  P.chords.forEach((cs, b) => {
    const parts = cs.split(' '), each = B / parts.length;
    parts.forEach((c, k) => {
      const ch = musChord(c), s0 = b * B + k * each;
      if (P.comp === 'harp6' || P.comp === 'harp8') {
        const pat = MUS_ARP[P.comp].map(x => (ch.seventh && x === 'R+') ? '7' : x);
        for (let i = 0; i < each; i++) ev.push({s: s0 + i, inst: 'harp', n: ch[pat[i]], len: 1, v: i ? .45 : .6});
      }
      if (P.comp === 'oompa') for (const i of [2, 4]) if (i < each) {
        ev.push({s: s0 + i, inst: 'box', n: ch['3+'], len: 2, v: .28}); ev.push({s: s0 + i, inst: 'box', n: ch['5+'], len: 2, v: .22});
      }
      if (P.comp === 'pad' || P.pad) for (const n of [ch.R + 12, ch['3'] + 12, ch['5'] + 12]) ev.push({s: s0, inst: 'pad', n, len: each, v: P.comp === 'pad' ? 1 : .5});
      for (const at of P.bass || []) if (at < each) ev.push({s: s0 + at, inst: 'bass', n: ch.R - 12, len: Math.min(each - at, 4), v: P.bassV ?? .8});
    });
    if (P.shaker) for (let i = 1; i < B; i += 2) ev.push({s: b * B + i, inst: 'shaker', n: 0, len: 1, v: i % 4 === 3 ? 1 : .6});
  });
  ev.sort((a, b) => a.s - b.s);
  return (MUS.scores[name] = {events: ev, steps: P.tune.length * B});
}

// ------------------------------------------------------------------ playing
function musStart(name, t0) {
  const ctx = SND.ctx, P = MUS_PIECES[name], sc = musScore(name);
  const g = ctx.createGain(), wet = ctx.createGain();
  const vol = ctx.createGain();                         // each piece's own level; g fades and ducks
  g.gain.value = 1; vol.gain.value = P.vol ?? 1; wet.gain.value = P.wet ?? .3;
  g.connect(vol); vol.connect(SND.bus.music); vol.connect(wet).connect(SND.verb);
  return {name, P, sc, in: g, g, vol, wet, t0, sd: 60 / P.rate, i: 0, loop: 0, loops: P.loops ?? 2, fading: false, end: 0};
}
// schedule everything due before `until`; false once the last loop is all scheduled
function musRun(p, until) {
  for (;;) {
    if (p.i >= p.sc.events.length) {
      if (++p.loop >= p.loops) return false;
      p.i = 0; p.t0 += p.sc.steps * p.sd;
    }
    const e = p.sc.events[p.i], t = p.t0 + e.s * p.sd;
    if (t > until) return true;
    if (t > SND.now() - .03 && (MUS.voices < 60 || p.all)) {
      const inst = (p.loop % 2 && p.P.alt?.[e.inst]) || e.inst;
      MUS_INST[inst](p, e.n, t, e.len * p.sd, e.v);
    }
    p.i++;
  }
}
function musFade(p, secs) {
  const t = SND.now();
  p.fading = true; p.end = t + secs + .5;
  p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.setTargetAtTime(0, t, secs / 4);
}
// What should be playing here and now (null: just the world).
function musicWanted() {
  if (typeof Z === 'undefined' || !Z || G.sleeping) return null;
  const id = Z.id;
  if (G.intro) return id === 'cabin' ? 'hearth' : null;
  if (id === 'flat') return null;
  if (id === 'cabin') return 'hearth';
  if (weatherNow() === 'storm') return null;
  const d = new Date(clockNow()), hour = d.getHours() + d.getMinutes() / 60;
  if (hour >= 1 && hour < 5) return null;                          // the small hours: just the crickets
  if (id === 'moonglade' || skyNow().n > .6) return 'starlight';
  return {home: 'waltz', town: 'bramble', meadow: 'bramble'}[id] || 'wood';
}
SND.tick(() => {
  if (!SND.live) return;
  const now = SND.now(), p = MUS.piece;
  if (SND.mode !== 'all') { if (p && !p.fading) musFade(p, .5); }
  const want = SND.mode === 'all' ? musicWanted() : null;
  if (p) {
    if (!p.fading && want !== p.name) { musFade(p, 3); MUS.rest = Math.max(MUS.rest, now + musRand(3, 6)); }
    if (!p.fading && !musRun(p, now + .6)) {
      p.fading = true; p.end = p.t0 + p.sc.steps * p.sd + 3.5;
      MUS.rest = p.end + musRand(45, 100);                          // then a while with just the world
    }
    if (p.fading && now > p.end) { p.g.disconnect(); p.wet.disconnect(); p.vol.disconnect(); MUS.piece = null; }
  } else if (want) {
    if (want !== MUS.wantWas && MUS.wantWas !== null) MUS.rest = Math.min(MUS.rest, now + musRand(4, 8));   // a new place: its music comes sooner
    if (now > MUS.rest) MUS.piece = musStart(want, now + .25);
  }
  MUS.wantWas = want;
});
// a jingle or a lullaby: the music steps back for it
MUS.duck = (secs = 2.6) => {
  const p = MUS.piece;
  if (!p || p.fading || !SND.live) return;
  const t = SND.now();
  p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t);
  p.g.gain.setTargetAtTime(.22, t, .08); p.g.gain.setTargetAtTime(1, t + secs, .7);
};
for (const k of ['jingle', 'lullaby', 'morning']) {
  const f = FX[k];
  if (typeof f === 'function') FX[k] = function (...a) { MUS.duck(k === 'lullaby' ? 5 : 2.6); return f.apply(this, a); };
}

// For the sound board and tests: play a piece now (once through), or say what's on.
MUS.play = name => {
  if (!SND.live || !MUS_PIECES[name]) return 0;
  if (MUS.piece) { MUS.piece.g.disconnect(); MUS.piece.wet.disconnect(); MUS.piece.vol.disconnect(); }
  const p = MUS.piece = musStart(name, SND.now() + .1);
  p.loops = 1;
  return p.sc.steps * p.sd;
};
// schedule a whole piece at once (for SND.render, which has no frames)
MUS.once = name => { const p = musStart(name, SND.now() + .05); p.loops = 1; p.all = true; musRun(p, 1e9); return p.sc.steps * p.sd; };
window.EB.music = () => ({piece: MUS.piece?.name || null, fading: !!MUS.piece?.fading, loop: MUS.piece?.loop, restIn: +(MUS.rest - (SND.live ? SND.now() : 0)).toFixed(1), want: musicWanted(), voices: MUS.voices});
