'use strict';
// The music: five small original pieces, one for each kind of place and time,
// played the way a cozy game plays them. A piece comes in and plays through
// its whole little form (an intro, its tune, a middle part of its own, the tune
// again dressed differently, an ending that slows and rings out), then lets the
// world be heard on its own for a minute or so. Night has its own slow piece,
// and the small hours have none.
//
//   home (by day)         Everbloom Waltz   (the music-box waltz from main, note for note,
//                                            with a bass, strings and a celesta around it)
//   Bramblebrook, meadow  Bramblebrook      (flute and clarinet over soft electric piano, brushes)
//   woods, lake, ridge,   Whisperwood       (6/8: flute over a harp; a kalimba and a cello
//     cove                                   in the middle, a frame drum)
//   anywhere after dark,  Starlight         (a celesta with echoes over an electric piano)
//     the moonlit glade
//   the cabin             Hearth            (a music-box lullaby over a soft piano)
//
// Every note is played live on made-up instruments. The struck and plucked ones
// (a felt piano, an electric piano, a celesta, a glockenspiel, the music box, a
// kalimba, a harp, a nylon guitar, a plucked bass, soft drums) are worked out
// sample by sample the first time a note is wanted, a few each frame, and kept
// while their piece might play. The breathed and bowed ones (flute, clarinet,
// strings, cello, a pad) are oscillators. Around the tune, the parts are worked
// out from the chords: voicings that move as little as they can, a harmony a
// third or sixth under the tune, a descant above that keeps out of its way, a
// bass that walks into the next chord. Each part has its own place left to
// right and its own share of a soft hall. It all goes to the music bus, so
// "Sounds only" on the sound button leaves just the world.
//
// Loaded after sfx.js.

const MUS = {piece: null, rest: 0, voices: 0, bank: new Map(), queue: [], prepFor: null, scores: {}, wantWas: null, waves: null, wctx: null};
const musRand = (a, b) => a + Math.random() * (b - a);
const musClamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MUS_SR = 24000;                                  // the worked-out instruments' rate: soft voices need no more

// ------------------------------------------------------------------ notes and chords
const MUS_NOTE = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const musAcc = s => s === '#' ? 1 : s === 'b' ? -1 : 0;
const musPc = s => (MUS_NOTE[s[0]] + musAcc(s[1] || '') + 12) % 12;
function musNote(s) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(s);
  return m ? MUS_NOTE[m[1]] + musAcc(m[2]) + (+m[3] + 1) * 12 : null;
}
const MUS_QUAL = {'': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 6: [0, 4, 7, 9], add9: [0, 4, 7, 14], sus: [0, 5, 7], '7sus': [0, 5, 7, 10]};
// "Am7", "G/B", "Bbadd9": root, its intervals, its pitch classes, and the bass (the note after a slash)
function musChord(s) {
  const [name, over] = s.split('/'), m = /^([A-G][#b]?)(.*)$/.exec(name), root = musPc(m[1]), iv = MUS_QUAL[m[2]] || MUS_QUAL[''];
  return {name: s, root, iv, pcs: iv.map(i => (root + i) % 12), bass: over ? musPc(over) : root};
}
// the note of pitch class pc nearest to n
const musNear = (pc, n) => { const b = n - ((n - pc) % 12 + 12) % 12; return n - b > 6 ? b + 12 : b; };
// A chord's notes between lo and hi, chosen to move as little as they can from the last ones.
function musVoicing(ch, lo, hi, prev, voices = 3) {
  const iv = ch.iv.slice();
  while (iv.length > voices) iv.splice(iv.includes(7) ? iv.indexOf(7) : 0, 1);    // the fifth goes first, then the root
  const pcs = iv.map(i => (ch.root + i) % 12), mid = (lo + hi) / 2;
  let best = null, cost = 1e9;
  for (let r = 0; r < pcs.length; r++) for (let base = lo; base <= hi; base++) {
    if (base % 12 !== pcs[r]) continue;
    const v = [base];
    for (let j = 1; j < pcs.length; j++) { let x = v[j - 1] + 1; while (x % 12 !== pcs[(r + j) % pcs.length]) x++; v.push(x); }
    if (v[v.length - 1] > hi) continue;
    let c = Math.abs(v.reduce((a, b) => a + b) / v.length - mid) * .5;
    if (prev && prev.length === v.length) c += v.reduce((a, x, i) => a + Math.abs(x - prev[i]), 0) * .7;
    if (c < cost) { cost = c; best = v; }
  }
  return best || pcs.map(pc => musNear(pc, mid)).sort((a, b) => a - b);
}
// The chord without its colour notes (a 7th, 6th, 9th or 5th) that would sit a semitone off a note the tune holds.
function musAvoid(ch, mpcs) {
  if (!mpcs.size) return ch;
  const iv = ch.iv.filter(i => [0, 3, 4, 5].includes(i) || ![...mpcs].some(m => { const d = ((ch.root + i - m) % 12 + 12) % 12; return d === 1 || d === 11; }));
  return iv.length === ch.iv.length || iv.length < 2 ? ch : {...ch, iv, pcs: iv.map(i => (ch.root + i) % 12)};
}
// a harmony note under n: a chord tone a third below, or a sixth
function musBelow(ch, n) {
  for (const d of [4, 3, 9, 8, 7, 5]) if (ch.pcs.includes(((n - d) % 12 + 12) % 12)) return n - d;
  return null;
}

// ------------------------------------------------------------------ the struck and plucked instruments, worked out once
// Each note is a buffer at MUS_SR, its peak set to .9; MUS_GAIN sets how loud each instrument plays.
function musBank(inst, n) {
  const key = inst + ':' + n;
  let b = MUS.bank.get(key);
  if (!b) { b = MUS_BAKE[inst](n); MUS.bank.set(key, b); }
  return b;
}
function musBuf(secs, fill) {
  const len = Math.ceil(secs * MUS_SR), buf = SND.ctx.createBuffer(1, len, MUS_SR), y = buf.getChannelData(0);
  fill(y, len);
  let pk = 0;
  for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(y[i]));
  const k = pk ? .9 / pk : 1, f = Math.min(len, Math.floor(MUS_SR * .05));
  for (let i = 0; i < len; i++) y[i] *= k * (i > len - f ? (len - i) / f : 1);
  return buf;
}
// A sum of partials [ratio, level, quick decay, slow decay, how much is slow, cents], each from a random start.
function musPartials(y, len, f, parts, att = .002) {
  for (const [r, amp, t1, t2 = 0, mix = 0, cents = 0] of parts) {
    const fr = f * r * 2 ** (cents / 1200);
    if (fr > MUS_SR * .45 || !amp) continue;
    const w = 2 * Math.PI * fr / MUS_SR, c = Math.cos(w), s = Math.sin(w);
    const d1 = Math.exp(-1 / (t1 * MUS_SR)), d2 = t2 ? Math.exp(-1 / (t2 * MUS_SR)) : 0, ph = Math.random() * 6.2832;
    let x = Math.cos(ph), z = Math.sin(ph), e1 = amp * (1 - mix), e2 = amp * mix;
    for (let i = 0; i < len; i++) {
      const nx = x * c - z * s; z = x * s + z * c; x = nx;
      y[i] += z * (e1 + e2); e1 *= d1; e2 *= d2;
      if (e1 + e2 < 1e-5 * amp) break;
    }
  }
  const a = Math.max(1, Math.floor(att * MUS_SR));
  for (let i = 0; i < a && i < len; i++) y[i] *= i / a;
}
function musLP(y, len, fc) { const a = Math.exp(-2 * Math.PI * fc / MUS_SR); let z = 0; for (let i = 0; i < len; i++) { z = a * z + (1 - a) * y[i]; y[i] = z; } }
// a hammer, a mallet, a thumb: a short soft knock of noise at the start
function musThump(y, len, secs, lv, fc) {
  const n = Math.min(len, Math.floor(secs * MUS_SR)), a = Math.exp(-2 * Math.PI * fc / MUS_SR);
  let z = 0;
  for (let i = 0; i < n; i++) { z = a * z + (1 - a) * (Math.random() * 2 - 1); y[i] += z * lv * Math.exp(-i / (n / 4)); }
}
// A plucked string (Karplus-Strong): bright is how sharp the pluck, pos where along the string it's plucked.
function musString(y, len, f, bright, t60, pos = 0) {
  const d = MUS_SR / f - .5, N = Math.floor(d), fr = d - N, loss = Math.pow(10, -3 / (t60 * f)), ex = new Float32Array(N + 2);
  let lp = 0;
  for (let i = 0; i < N + 2; i++) { lp += bright * ((Math.random() * 2 - 1) - lp); ex[i] = lp; }
  if (pos) { const P = Math.max(1, Math.round(pos * N)); for (let i = N + 1; i >= P; i--) ex[i] -= ex[i - P]; }
  for (let i = 0; i < Math.min(len, N + 2); i++) y[i] = ex[i];
  let prev = 0;
  for (let i = N + 2; i < len; i++) { const x = y[i - N] * (1 - fr) + y[i - N - 1] * fr; y[i] = loss * .5 * (x + prev); prev = x; }
  const a = Math.floor(.0015 * MUS_SR);                // ease in, so the pluck has no click at its very start
  for (let i = 0; i < a && i < len; i++) y[i] *= i / a;
}
// a guitar's wooden box: a few soft resonances [Hz, Q, level] added in
function musBody(y, len, peaks) {
  const out = new Float32Array(len);
  for (const [f, q, g] of peaks) {
    const w = 2 * Math.PI * f / MUS_SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, a1 = -2 * Math.cos(w), a2 = 1 - al;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < len; i++) { const x = y[i], o = (al * x - al * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = o; out[i] += o * g; }
  }
  for (let i = 0; i < len; i++) y[i] += out[i];
}
const MUS_BAKE = {
  // a felt piano: struck near the end of the string, two strings a hair apart on the low partials, a soft top
  piano(n) {
    const f = SND.midi(n), dur = musClamp(2.9 - (n - 48) * .045, 1.2, 2.9);
    return musBuf(dur, (y, len) => {
      const B = .0003 * 2 ** ((n - 60) / 20), parts = [];
      for (let k = 1; k <= 9; k++) {
        const r = k * Math.sqrt(1 + B * k * k), a = (Math.abs(Math.sin(Math.PI * k * .12)) + .05) / k ** 1.2;
        const t1 = (.22 + 110 / f) / (1 + .5 * (k - 1)), t2 = dur * .5 / (1 + .25 * (k - 1));
        parts.push([r, a, t1, t2, .42]);
        if (k <= 3) parts.push([r, a * .8, t1, t2, .42, k === 2 ? -1.3 : 1.5]);
      }
      musPartials(y, len, f, parts, .003);
      musThump(y, len, .014, .05, 900);
      musLP(y, len, Math.min(6000, 1300 + f * 3.5));
    });
  },
  // an electric piano: a tine by its pickup (a little FM, bright on the strike, round after)
  epiano(n) {
    const f = SND.midi(n), dur = musClamp(2.6 - (n - 50) * .03, 1.2, 2.6);
    return musBuf(dur, (y, len) => {
      const w = 2 * Math.PI * f / MUS_SR, t1 = .45 + 70 / f, t2 = dur * .45, bark = f * 14 < MUS_SR * .45;
      for (let i = 0; i < len; i++) {
        const t = i / MUS_SR, I = .15 + 1.3 * Math.exp(-t / .22), env = .6 * Math.exp(-t / t1) + .4 * Math.exp(-t / t2);
        y[i] = env * Math.sin(w * i + I * Math.sin(w * i)) + (bark && t < .08 ? .05 * Math.exp(-t / .012) * Math.sin(w * 14 * i) : 0);
      }
      for (let i = 0; i < 48; i++) y[i] *= i / 48;
    });
  },
  celesta: n => musBuf(2.2, (y, len) => { musPartials(y, len, SND.midi(n), [[1, 1, .35, 1.3, .5], [2.003, .16, .19], [4.01, .18, .08], [6.3, .05, .03]], .002); musThump(y, len, .004, .05, 4000); }),
  glock: n => musBuf(2.2, (y, len) => { musPartials(y, len, SND.midi(n), [[1, 1, .6, 1.6, .5], [2.76, .4, .2], [5.4, .2, .06], [8.93, .08, .03]], .001); musThump(y, len, .003, .07, 5000); }),
  // the music box, as the waltz on main has it: a sine with two faint bright partials, and the comb's tiny click
  box: n => musBuf(2.2, (y, len) => { musPartials(y, len, SND.midi(n), [[1, 1, .36], [2.006, .17, .08], [3.97, .06, .026]], .012); musThump(y, len, .002, .03, 6000); }),
  kalimba: n => musBuf(1.8, (y, len) => { musPartials(y, len, SND.midi(n), [[1, 1, .2, .9, .55], [5.95, .16, .03], [11.4, .05, .012]], .002); musThump(y, len, .006, .12, 1500); }),
  harp(n) {
    const f = SND.midi(n), t60 = musClamp(3.4 - (n - 45) * .07, 1.1, 3.4);
    return musBuf(Math.min(t60, 3), (y, len) => { musString(y, len, f, .6, t60, .13); musLP(y, len, 4200); });
  },
  // a nylon-string guitar: a softer pluck, nearer the middle, and the box
  guitar(n) {
    const f = SND.midi(n), t60 = musClamp(2.6 - (n - 40) * .04, 1, 2.6);
    return musBuf(Math.min(t60, 2.6), (y, len) => { musString(y, len, f, .42, t60, .2); musBody(y, len, [[110, 4, .25], [220, 5, .15], [400, 3, .08]]); musLP(y, len, 3200); });
  },
  // a plucked double bass: round, so the pluck's noise is filtered twice (once left a rasp on the low notes)
  pizz: n => musBuf(1.6, (y, len) => { musString(y, len, SND.midi(n), .3, 1.4, .25); musLP(y, len, 900); musLP(y, len, 1100); musThump(y, len, .01, .08, 400); }),
  // the drums, soft: n picks one of three takes of each
  kick: n => musBuf(.4, (y, len) => {
    let ph = 0;
    for (let i = 0; i < len; i++) { const t = i / MUS_SR; ph += 2 * Math.PI * (50 + 60 * Math.exp(-t / .03) + n * 3) / MUS_SR; y[i] = Math.sin(ph) * Math.exp(-t / .12); }
    musThump(y, len, .004, .15, 2500);
  }),
  brush: n => musBuf(.4, (y, len) => {
    const a = Math.exp(-2 * Math.PI * 4500 / MUS_SR);
    let z = 0, z2 = 0;
    for (let i = 0; i < len; i++) { const t = i / MUS_SR; z = a * z + (1 - a) * (Math.random() * 2 - 1); z2 = .7 * z2 + .3 * z; y[i] = (z - z2) * Math.min(1, t / .02) * Math.exp(-t / (.08 + n * .02)); }
  }),
  shaker: n => musBuf(.12, (y, len) => {
    let z = 0;
    for (let i = 0; i < len; i++) { const t = i / MUS_SR, w = Math.random() * 2 - 1; z = .5 * z + .5 * w; y[i] = (w - z) * Math.min(1, t / (.006 + n * .003)) * Math.exp(-t / .028); }
  }),
  rim: n => musBuf(.15, (y, len) => { musPartials(y, len, 1700 + n * 120, [[1, 1, .018], [1.6, .5, .01]], .0005); musThump(y, len, .003, .3, 5000); }),
  drum: n => musBuf(.6, (y, len) => {                  // a frame drum's soft "doum"
    let ph = 0;
    for (let i = 0; i < len; i++) { const t = i / MUS_SR; ph += 2 * Math.PI * (82 + 45 * Math.exp(-t / .04) + n * 6) / MUS_SR; y[i] = Math.sin(ph) * Math.exp(-t / .2); }
    musThump(y, len, .02, .25, 700);
  }),
};
const MUS_GAIN = {piano: .15, epiano: .12, celesta: .16, glock: .12, box: .144, kalimba: .11, harp: .28, guitar: .2, pizz: .2, kick: .13, brush: .045, shaker: .03, rim: .045, drum: .14};
const MUS_DAMP = {piano: .35, epiano: .5, guitar: .6, pizz: .2};     // let go after the note's length, over this long
function musSample(dest, inst, n, t, len, v) {
  const buf = musBank(inst, n), ctx = SND.ctx, s = ctx.createBufferSource(), g = ctx.createGain(), lv = v * (MUS_GAIN[inst] ?? .1), damp = MUS_DAMP[inst];
  s.buffer = buf; g.gain.value = lv;
  s.connect(g).connect(dest);
  let end = t + buf.duration;
  if (damp && len + damp < buf.duration) { g.gain.setValueAtTime(lv, t + len); g.gain.setTargetAtTime(0, t + len, damp / 3); end = t + len + damp; }
  musVoice(s, t, end);
}

// ------------------------------------------------------------------ the breathed and bowed instruments
function musVoice(src, t, end) { MUS.voices++; src.onended = () => MUS.voices--; src.start(t); src.stop(end); }
function musEnv(g, t, a, peak, hold, rel, exp = true) {
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setValueAtTime(peak, t + a + hold);
  if (exp) g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + rel);
  else g.gain.linearRampToValueAtTime(0, t + a + hold + rel);
  return t + a + hold + rel + .03;
}
// a vibrato that comes in after delay
function musVib(oscs, t, f, depth, hz, delay, end) {
  const l = SND.ctx.createOscillator(), lg = SND.ctx.createGain();
  l.frequency.value = hz;
  lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(0, t + delay); lg.gain.linearRampToValueAtTime(f * depth, t + delay + .4);
  l.connect(lg);
  for (const o of oscs) lg.connect(o.frequency);
  l.start(t); l.stop(end);
}
// two tone colours, made once per context: a bowed string's, and a clarinet's (mostly odd partials)
function musWaves() {
  if (MUS.wctx === SND.ctx) return MUS.waves;
  const mk = fn => { const re = new Float32Array(40), im = new Float32Array(40); for (let k = 1; k < 40; k++) im[k] = fn(k); return SND.ctx.createPeriodicWave(re, im); };
  MUS.wctx = SND.ctx;
  return (MUS.waves = {bow: mk(k => .88 ** k / k), reed: mk(k => k % 2 ? 1 / k ** 1.15 : .05 / k)});
}
const MUS_INST = {
  // a wooden flute: soft attack, a breath at the start, a little scoop up to the note, vibrato that comes in late
  flute(dest, n, t, len, v) {
    const ctx = SND.ctx, f = SND.midi(n), end0 = t + len;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.frequency.setValueAtTime(f * .985, t); o.frequency.linearRampToValueAtTime(f, t + .05);
    o2.type = 'triangle'; o2.frequency.setValueAtTime(f * .985, t); o2.frequency.linearRampToValueAtTime(f, t + .05); g2.gain.value = .35;
    lp.type = 'lowpass'; lp.frequency.value = 2800;
    o.connect(g); o2.connect(g2).connect(g); g.connect(lp).connect(dest);
    const end = musEnv(g, t, .06, .055 * v, Math.max(0, len - .12), .16, false);
    musVib([o, o2], t, f, .007, 5.1, Math.min(.3, len * .4), end);
    musVoice(o, t, end); o2.start(t); o2.stop(end);
    const b = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), bg = ctx.createGain();     // the breath
    b.buffer = SND.noise.white; bp.type = 'bandpass'; bp.frequency.value = Math.min(6000, f * 2.2); bp.Q.value = 1.4;
    b.connect(bp).connect(bg).connect(dest);
    bg.gain.setValueAtTime(0, t); bg.gain.linearRampToValueAtTime(.022 * v, t + .02); bg.gain.exponentialRampToValueAtTime(.004 * v, t + .12);
    bg.gain.setValueAtTime(.004 * v, end0); bg.gain.linearRampToValueAtTime(0, end0 + .1);
    b.start(t, Math.random() * 3); b.stop(end0 + .12);
  },
  clarinet(dest, n, t, len, v) {
    const ctx = SND.ctx, f = SND.midi(n), o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.setPeriodicWave(musWaves().reed); o.frequency.value = f;
    lp.type = 'lowpass'; lp.frequency.value = Math.min(3200, f * 4.5); lp.Q.value = .5;
    o.connect(lp).connect(g).connect(dest);
    const end = musEnv(g, t, .045, .05 * v, Math.max(0, len - .1), .14, false);
    musVib([o], t, f, .004, 4.8, .25, end); musVoice(o, t, end);
  },
  // strings: two bowed voices a few cents apart, one each side, slow in and slow out
  strings(dest, n, t, len, v) {
    const ctx = SND.ctx, f = SND.midi(n), lp = ctx.createBiquadFilter(), g = ctx.createGain(), os = [];
    lp.type = 'lowpass'; lp.frequency.value = Math.min(2600, 700 + f * 1.4); lp.Q.value = .4;
    lp.connect(g).connect(dest);
    const a = Math.min(.8, len * .35), end = musEnv(g, t, a, .014 * v, Math.max(0, len - a), 1.1, false);
    for (const [det, pan] of [[-7, -.55], [6, .55]]) {
      const o = ctx.createOscillator();
      o.setPeriodicWave(musWaves().bow); o.frequency.value = f; o.detune.value = det;
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; o.connect(p).connect(lp); } else o.connect(lp);
      os.push(o); o.start(t); o.stop(end);
    }
    MUS.voices++; os[0].onended = () => MUS.voices--;
    musVib(os, t, f, .0025, 5.2 + Math.random() * .5, .3, end);
  },
  // a cello: one bowed voice with a wooden ring to it
  cello(dest, n, t, len, v) {
    const ctx = SND.ctx, f = SND.midi(n), o = ctx.createOscillator(), pk = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.setPeriodicWave(musWaves().bow); o.frequency.value = f;
    pk.type = 'peaking'; pk.frequency.value = 900; pk.Q.value = 1.2; pk.gain.value = 5;
    lp.type = 'lowpass'; lp.frequency.value = 1800; lp.Q.value = .5;
    o.connect(pk).connect(lp).connect(g).connect(dest);
    const end = musEnv(g, t, .14, .05 * v, Math.max(0, len - .2), .3, false);
    musVib([o], t, f, .004, 5, .3, end); musVoice(o, t, end);
  },
  // a soft pad: two detuned triangles and an octave, slow in, slow out
  pad(dest, n, t, len, v) {
    const ctx = SND.ctx, f = SND.midi(n), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1000; g.connect(lp).connect(dest);
    const end = musEnv(g, t, Math.min(.9, len * .4), .009 * v, Math.max(0, len - .9), 1.4, false);
    for (const [type, k, det] of [['triangle', 1, -7], ['triangle', 1, 7], ['sine', 2, 0]]) {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f * k; o.detune.value = det; o.connect(g);
      if (k === 1 && det < 0) musVoice(o, t, end); else { o.start(t); o.stop(end); }
    }
  },
  // a plain sine that rings: the waltz's chord tones, as main has them
  sine(dest, n, t, len, v) {
    const o = SND.ctx.createOscillator(), g = SND.ctx.createGain();
    o.frequency.value = SND.midi(n); o.connect(g).connect(dest);
    musVoice(o, t, musEnv(g, t, .012, .12 * v, 0, 2.6));
  },
};
for (const k of Object.keys(MUS_BAKE)) MUS_INST[k] = (dest, n, t, len, v) => musSample(dest, k, n, t, len, v);

// ------------------------------------------------------------------ the pieces
// rate: steps a minute; bar: steps a bar; meter: how the bar is felt ('44', '34', '68').
// A and B: one chord string per bar (two chords split it) and one tune string per bar
// (NOTE:steps, or -:steps for a rest). intro and end: their chords. desc: the
// descant's range. form: [section, bars, what plays], where what plays names
// an instrument for each part:
//   lead     the tune          harm    a third or sixth under it   descant  long notes above it
//   echo     the tune again, an octave up, a moment late            double   the tune an octave up
//   travis   a picked guitar   arp     an arpeggio (arpUp: octaves)  comp     a piano's left hand and chords
//   block    held chords       hold    a pad or strings             cello    a slow line under it all
//   bass     a plucked bass (walk: into the next chord)              kit      brush, full, shaker, six
//   sparkle  a little run up at a section's end      roll, bell   the ending's spread chord and its bell
// shift moves the tune by semitones for that section; mix turns a part up or down for the piece.
const MUS_PIECES = {
  waltz: {
    vol: 1, mix: {hold: .6}, rate: 152, bar: 6, meter: '34', wet: .9, desc: [81, 90], end: ['D', 'D'],
    A: {
      chords: ['D', 'Bm', 'G', 'A', 'D', 'F#m', 'G', 'Asus', 'Bm', 'F#m', 'G', 'D', 'Em', 'A', 'D', 'D'],
      // main's waltz, note for note: its chord tones on the beats, its tune on the music box
      tones: [[50, 57, 66], [47, 54, 62], [43, 50, 59], [45, 52, 61], [50, 57, 66], [42, 49, 57], [43, 50, 59], [45, 52, 62],
              [47, 54, 62], [42, 49, 57], [43, 50, 59], [50, 57, 66], [40, 47, 55], [45, 52, 61], [50, 57, 66], [50, 57, 62]],
      notes: [[74, 0, 0, 69, 71, 0], [66, 0, 0, 0, 0, 0], [67, 0, 71, 0, 74, 0], [73, 0, 0, 69, 0, 0],
              [66, 0, 69, 0, 76, 0], [73, 0, 0, 0, 69, 0], [71, 0, 0, 67, 69, 71], [69, 0, 0, 0, 0, 0],
              [71, 0, 74, 0, 78, 0], [76, 0, 73, 0, 69, 0], [67, 0, 0, 71, 74, 0], [69, 0, 0, 0, 0, 0],
              [67, 0, 71, 0, 76, 0], [73, 0, 0, 69, 71, 73], [74, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]],
    },
    form: [
      ['A', 16, {lead: 'box', tones: 'sine', bass: 'pizz', hold: 'pad'}],
      ['A', 16, {lead: 'box', double: 'celesta', tones: 'sine', bass: 'pizz', hold: 'strings', sparkle: 'celesta'}],
      ['end', 2, {roll: 'harp', bell: 'box', hold: 'strings', bass: 'pizz'}],
    ],
  },
  bramble: {
    vol: .8, rate: 192, bar: 8, meter: '44', swing: .57, wet: 1, desc: [79, 91], intro: ['G', 'Cadd9'], end: ['G', 'G'],
    A: {
      chords: ['G', 'Cadd9', 'D', 'G', 'G', 'Em7', 'Am7 D', 'G', 'Cmaj7', 'G/B', 'Am7', 'D', 'G', 'C', 'Am7 D7', 'G'],
      tune: [
        'D5:2 B4:1 D5:1 G5:3 F#5:1', 'E5:2 C5:1 E5:1 G5:2 E5:2', 'F#5:2 A5:1 F#5:1 D5:2 E5:1 F#5:1', 'G5:4 -:2 D5:1 E5:1',
        'D5:2 B4:1 D5:1 G5:3 A5:1', 'B5:2 G5:1 E5:1 B4:2 E5:2', 'C5:2 E5:2 D5:1 C5:1 B4:1 A4:1', 'G4:4 -:4',
        'E5:3 F#5:1 G5:2 E5:2', 'D5:3 B4:1 G4:2 B4:2', 'C5:2 E5:2 A5:2 G5:1 E5:1', 'F#5:4 D5:2 -:2',
        'D5:2 B4:1 D5:1 G5:3 F#5:1', 'E5:2 G5:1 E5:1 C5:2 E5:2', 'C5:2 E5:1 C5:1 A4:2 F#4:2', 'G4:6 -:2',
      ],
    },
    B: {
      chords: ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am7', 'D7'],
      tune: [
        'E5:3 D5:1 B4:2 G4:2', 'G4:2 A4:1 C5:1 E5:4', 'D5:3 C5:1 B4:2 G4:2', 'A4:5 -:3',
        'E5:3 F#5:1 G5:2 E5:2', 'C5:2 D5:1 E5:1 G5:4', 'A5:2 G5:2 E5:2 C5:2', 'F#5:2 E5:1 D5:1 C5:2 A4:2',
      ],
    },
    form: [
      ['intro', 2, {block: 'epiano', hold: 'pad', bass: 'pizz', kit: 'shaker'}],
      ['A', 16, {lead: 'flute', block: 'epiano', hold: 'pad', bass: 'pizz', kit: 'brush'}],
      ['B', 8, {lead: 'clarinet', comp: 'piano', hold: 'strings', bass: 'pizz', kit: 'brush', sparkle: 'glock'}],
      ['A', 16, {lead: 'flute', harm: 'clarinet', descant: 'glock', block: 'epiano', hold: 'strings', bass: 'pizz', walk: true, kit: 'full', sparkle: 'glock'}],
      ['end', 2, {roll: 'epiano', hold: 'strings', bass: 'pizz', bell: 'glock'}],
    ],
  },
  wood: {
    vol: .75, rate: 162, bar: 6, meter: '68', wet: 1.2, desc: [76, 88], intro: ['Em', 'Cmaj7'], end: ['Em', 'Em'],
    A: {
      chords: ['Em', 'Dsus D', 'Cmaj7', 'D', 'Em', 'A7', 'C6', 'B7', 'C', 'G', 'Am7', 'Em', 'Cmaj7', 'D', 'Em', 'Em'],
      tune: [
        'B4:3 E5:2 F#5:1', 'G5:3 F#5:2 D5:1', 'E5:4 D5:1 C5:1', 'D5:6',
        'B4:3 E5:2 F#5:1', 'G5:2 A5:1 B5:3', 'A5:2 G5:1 E5:3', 'F#5:4 D#5:2',
        'E5:3 G5:2 A5:1', 'B5:3 A5:2 G5:1', 'A5:2 E5:1 C5:3', 'B4:6',
        'C5:2 E5:1 G5:3', 'F#5:2 A5:1 D5:3', 'G5:2 F#5:1 E5:3', 'E5:6',
      ],
    },
    B: {
      chords: ['C', 'G', 'Am', 'Em', 'C', 'D', 'B7sus', 'B7'],
      tune: ['G5:3 E5:2 C5:1', 'D5:3 B4:3', 'C5:2 E5:1 A5:3', 'G5:4 F#5:1 E5:1', 'E5:3 G5:2 E5:1', 'F#5:3 A5:2 F#5:1', 'E5:4 F#5:2', 'D#5:6'],
    },
    form: [
      ['intro', 2, {arp: 'harp', hold: 'pad'}],
      ['A', 16, {lead: 'flute', arp: 'harp', hold: 'pad', bass: 'pizz'}],
      ['B', 8, {lead: 'kalimba', cello: 'cello', hold: 'strings', bass: 'pizz', kit: 'six'}],
      ['A', 16, {lead: 'flute', harm: 'clarinet', descant: 'celesta', arp: 'harp', hold: 'strings', bass: 'pizz', kit: 'six', sparkle: 'celesta'}],
      ['end', 2, {roll: 'harp', hold: 'strings', bass: 'pizz', bell: 'celesta'}],
    ],
  },
  starlight: {
    vol: .95, mix: {hold: .7}, rate: 112, bar: 6, meter: '34', wet: 1.3, desc: [79, 91], intro: ['Fmaj7', 'Bbmaj7'], end: ['Fmaj7', 'Fmaj7'],
    A: {
      chords: ['Fmaj7', 'Am7', 'Bbmaj7', 'F', 'Dm7', 'Bbadd9', 'C7sus', 'C7', 'Fmaj7', 'Am7', 'Bbmaj7', 'Gm7', 'F', 'C', 'Fmaj7', 'F'],
      tune: [
        '-:2 A5:2 C6:2', 'E6:6', 'D6:2 C6:2 Bb5:2', 'A5:6',
        '-:2 F5:2 A5:2', 'D6:4 C6:2', 'Bb5:2 A5:2 G5:2', 'G5:6',
        '-:2 A5:2 C6:2', 'E6:4 G6:2', 'F6:4 D6:2', 'Bb5:6',
        'A5:2 C6:2 F6:2', 'E6:4 D6:2', 'C6:6', '-:6',
      ],
    },
    B: {
      chords: ['Dm', 'Bbmaj7', 'F', 'C', 'Dm7', 'Bb', 'Gm7', 'C7sus'],
      tune: ['A5:4 F5:2', 'D6:4 C6:2', 'C6:2 A5:2 F5:2', 'G5:6', 'F5:2 A5:2 D6:2', 'F6:4 D6:2', 'D6:2 C6:2 Bb5:2', 'C6:4 -:2'],
    },
    form: [
      ['intro', 2, {block: 'epiano', hold: 'pad'}],
      ['A', 16, {lead: 'celesta', echo: 'celesta', block: 'epiano', hold: 'pad', bass: 'pizz'}],
      ['B', 8, {lead: 'epiano', shift: -12, descant: 'celesta', arp: 'harp', hold: 'strings', bass: 'pizz'}],
      ['A', 16, {lead: 'celesta', echo: 'celesta', arp: 'harp', hold: 'strings', bass: 'pizz', sparkle: 'celesta'}],
      ['end', 2, {roll: 'harp', hold: 'strings', bell: 'celesta', bass: 'pizz'}],
    ],
  },
  hearth: {
    vol: 1, mix: {hold: .75, harm: .55, descant: .6, arp: .7}, rate: 144, bar: 6, meter: '34', wet: 1, desc: [82, 93], intro: ['Bb', 'Eb6'], end: ['Bb', 'Bb'],
    A: {
      chords: ['Bb', 'F', 'Gm', 'Eb6', 'Bb', 'F', 'Eb F', 'Bb', 'Eb', 'Bb/D', 'Cm7', 'F7', 'Bb', 'Gm7', 'Eb F7', 'Bb'],
      tune: [
        'D5:2 F5:2 Bb5:2', 'A5:4 F5:2', 'G5:2 Bb5:2 D6:2', 'C6:4 Bb5:2',
        'Bb5:2 F5:2 D5:2', 'C5:2 F5:2 A5:2', 'G5:3 A5:3', 'Bb5:6',
        'G5:2 Bb5:2 Eb6:2', 'D6:4 Bb5:2', 'C6:2 Eb6:2 G5:2', 'A5:4 F5:2',
        'D6:3 C6:1 Bb5:2', 'G5:3 F5:1 D5:2', 'Eb5:3 C5:3', 'D5:6',
      ],
    },
    B: {
      chords: ['Gm', 'Eb', 'Bb', 'F', 'Gm', 'Cm7', 'F7sus', 'F7'],
      tune: ['D5:2 G5:2 Bb5:2', 'G5:4 Eb5:2', 'F5:2 D5:2 Bb4:2', 'C5:6', 'D5:2 G5:2 Bb5:2', 'Eb6:4 D6:2', 'C6:2 Bb5:2 G5:2', 'A5:3 F5:1 Eb5:2'],
    },
    form: [
      ['intro', 2, {arp: 'box', arpUp: 12, comp: 'piano'}],
      ['A', 16, {lead: 'box', comp: 'piano', bass: 'pizz', hold: 'pad'}],
      ['B', 8, {lead: 'piano', descant: 'celesta', arp: 'harp', hold: 'strings', bass: 'pizz'}],
      ['A', 16, {lead: 'box', harm: 'celesta', comp: 'piano', hold: 'strings', bass: 'pizz', sparkle: 'celesta'}],
      ['end', 2, {roll: 'piano', hold: 'strings', bell: 'box', bass: 'pizz'}],
    ],
  },
};
// where each part sits: [pan, its share of the hall, how loose its timing is (secs)]
const MUS_LAYER = {
  lead: [.06, .3, .012], harm: [-.22, .32, .012], echo: [.4, .7, 0], descant: [.34, .5, .006], cello: [-.25, .35, .01],
  travis: [-.32, .22, .006], arp: [-.28, .32, .005], comp: [-.1, .26, .007], block: [-.14, .36, .004],
  hold: [0, .45, 0], bass: [0, .08, .004], kit: [.12, .14, .003], tones: [0, .3, 0], sparkle: [.3, .55, .004], roll: [-.12, .4, 0], bell: [.22, .6, .004],
};

// ------------------------------------------------------------------ a piece's notes, worked out once
function musScore(name) {
  if (MUS.scores[name]) return MUS.scores[name];
  const P = MUS_PIECES[name], B = P.bar, sd = 60 / P.rate, ev = [];
  const bars = [];
  for (const [sec, n, play] of P.form) for (let i = 0; i < n; i++) {
    const src = sec === 'intro' ? {chords: P.intro} : sec === 'end' ? {chords: P.end} : P[sec];
    bars.push({sec, i, play, chord: src.chords[i], tune: src.tune?.[i], notes: src.notes?.[i], tones: src.tones?.[i], last: i === n - 1});
  }
  // the clock: steady (with a little swing if the piece has it), then easing off through the ending
  const total = bars.length * B, endFrom = total - P.form[P.form.length - 1][1] * B, at = [0];
  for (let s = 0; s < total + 24; s++) { const x = Math.max(0, (s - endFrom) / (total - endFrom)); at.push(at[s] + sd * (1 + .55 * x * x)); }
  const T = s => {
    const i = Math.floor(s), f = s - i;
    let t = at[i] + f * (at[i + 1] - at[i]);
    if (P.swing && f === 0 && i % 2 && i < endFrom) t += (P.swing - .5) * 2 * sd;
    return t;
  };
  const add = (s, layer, inst, n, len, v) => { if (inst && n != null) ev.push({t: T(s), layer, inst, n, len: Math.max(.06, T(s + len) - T(s)), v}); };

  // the chords, a segment each, and the tune
  const segs = [], mel = [], melAt = [];
  bars.forEach((bar, b) => {
    const s0 = b * B, parts = bar.chord.split(' '), each = B / parts.length;
    parts.forEach((c, k) => segs.push({s0: s0 + k * each, each, ch: musChord(c), bar, first: k === 0, lastInBar: k === parts.length - 1}));
    if (bar.tune) {
      let s = s0;
      for (const tok of bar.tune.trim().split(/\s+/)) { const [nm, l] = tok.split(':'), n = musNote(nm); if (n !== null) mel.push({s, n, len: +l, bar}); s += +l; }
    }
    if (bar.notes) bar.notes.forEach((n, i) => { if (n) { let j = i + 1; while (j < B && !bar.notes[j]) j++; mel.push({s: s0 + i, n, len: j - i, bar}); } });
  });
  for (const m of mel) for (let k = 0; k < m.len; k++) melAt[m.s + k] = m.n + (m.bar.play.shift || 0);
  const chordAt = s => { for (let j = segs.length - 1; j >= 0; j--) if (segs[j].s0 <= s) return segs[j].ch; return segs[0].ch; };

  // the tune, and what goes with it note for note
  for (const m of mel) {
    const L = m.bar.play, n = m.n + (L.shift || 0);
    add(m.s, 'lead', L.lead, n, m.len, m.s % B === 0 ? 1 : .88);
    if (L.double) add(m.s, 'echo', L.double, n + 12, m.len, .2);
    if (L.echo) add(m.s + 1.5, 'echo', L.echo, n + 12, m.len, .2);
    if (L.harm && m.len >= 2) add(m.s, 'harm', L.harm, musBelow(chordAt(m.s), n), m.len, .5);
  }

  // and what goes with each chord
  const mem = {};
  segs.forEach((g, j) => {
    const L = g.bar.play, s0 = g.s0, each = g.each, nx = segs[j + 1]?.ch, M = P.meter, sec = g.bar.sec, held = new Set();
    for (const m of mel) if (m.len >= 2 && m.s < s0 + each && m.s + m.len > s0) held.add((m.n + (m.bar.play.shift || 0)) % 12);
    const ch = musAvoid(g.ch, held);
    const root = musNear(ch.bass, 43), fifth = musNear((ch.root + 7) % 12, root + 4);
    if (L.bass) {
      if (M === '44') { add(s0, 'bass', L.bass, root, Math.min(each, 3.5), .85); if (each >= 8) add(s0 + 4, 'bass', L.bass, fifth, L.walk ? 2.8 : 3.5, .6); }
      else if (M === '68') { add(s0, 'bass', L.bass, root, 2.5, .85); if (each >= 6) add(s0 + 3, 'bass', L.bass, fifth, 2.5, .5); }
      else add(s0, 'bass', L.bass, root, Math.min(each, 4), .85);
      if (L.walk && nx && g.lastInBar && each >= 6) {             // a step into the next chord, one that doesn't rub on the tune
        const to = musNear(nx.bass, 43), m = melAt[s0 + each - 1], ok = n => m == null || ![1, 11].includes(Math.abs(n - m) % 12);
        const step = [to + (to > root ? -1 : 1), to + (to > root ? -2 : 2), to - 5].find(ok);
        if (to !== root && step != null) add(s0 + each - 1, 'bass', L.bass, step, 1, .5);
      }
    }
    if (L.travis) {
      const vc = mem.travis = musVoicing(ch, 55, 71, mem.travis, 3), lo = musNear(ch.bass, 47), a = musNear((ch.root + 7) % 12, lo - 2), alt = a < 40 ? a + 12 : a;
      if (M === '44') for (let i = 0; i < each; i++) {
        if (i % 2 === 0) add(s0 + i, 'travis', L.travis, i % 4 === 0 ? lo : alt, 2, i === 0 ? .75 : .6);
        else add(s0 + i, 'travis', L.travis, vc[i % 4 === 1 ? 2 : 1], 1, .45);
        if (i === 0) add(s0, 'travis', L.travis, vc[2], 2, .4);
      }
      else { add(s0, 'travis', L.travis, lo, 2, .7); for (const i of [2, 4]) if (i < each) { add(s0 + i, 'travis', L.travis, vc[1], 1.5, .4); add(s0 + i, 'travis', L.travis, vc[2], 1.5, .4); } }
    }
    if (L.arp) {
      const up8 = L.arpUp || 0, base = musNear(ch.bass, 48) + up8, vc = mem.arp = musVoicing(ch, 55 + up8, 70 + up8, mem.arp, 3);
      const notes = [base, ...vc, vc[0] + 12, vc[1] + 12], pat = {'68': [0, 1, 2, 3, 2, 1], '34': [0, 2, 3, 4, 3, 2], '44': [0, 1, 2, 3, 4, 3, 2, 1]}[M];
      for (let i = 0; i < each; i++) add(s0 + i, 'arp', L.arp, notes[pat[i % pat.length]], 2, i ? .45 : .62);
    }
    if (L.comp) {
      const vc = mem.comp = musVoicing(ch, 57, 72, mem.comp, 3), lh = musNear(ch.bass, 48);
      if (M === '44') { add(s0, 'comp', L.comp, lh, 4, .55); if (each >= 8) add(s0 + 4, 'comp', L.comp, lh, 4, .45); for (const i of [2, 6]) if (i < each) for (const n of vc) add(s0 + i, 'comp', L.comp, n, Math.min(1.6, each - i - .3), .32); }
      else if (M === '34') { add(s0, 'comp', L.comp, lh, 2, .55); for (const i of [2, 4]) if (i < each) for (const n of vc) add(s0 + i, 'comp', L.comp, n, Math.min(1.6, each - i - .3), .28); }
      else { add(s0, 'comp', L.comp, lh, each, .5); if (each >= 6) vc.forEach((n, k) => add(s0 + 2 + k, 'comp', L.comp, n, 3 - k, .3)); }
    }
    if (L.block) {
      const vc = mem.block = musVoicing(ch, 53, 71, mem.block, 4);
      vc.forEach((n, k) => add(s0 + k * .12, 'block', L.block, n, each, .42));
      if (each >= 6) vc.slice(-2).forEach((n, k) => add(s0 + each / 2 + k * .1, 'block', L.block, n, each / 2, .22));
    }
    if (L.hold) {                                       // held: one chord tied over into the next bar if it's the same
      const vc = musVoicing(ch, 52, 69, mem.hold, 3);
      if (mem.holdEv && mem.holdEnd === s0 && mem.holdInst === L.hold && vc.join() === mem.hold.join()) for (const e of mem.holdEv) e.len = T(s0 + each) - e.t;
      else mem.holdEv = vc.map(n => { add(s0, 'hold', L.hold, n, each, .8); return ev[ev.length - 1]; });
      mem.hold = vc; mem.holdEnd = s0 + each; mem.holdInst = L.hold;
    }
    if (L.cello) {
      let best = null, bc = 1e9;
      for (let n = 45; n <= 62; n++) {
        if (!ch.pcs.includes(n % 12)) continue;
        const c = Math.abs(n - (mem.cello ?? 52)) + (n % 12 === ch.root ? 2 : 0) + (n === mem.cello ? 1.5 : 0);
        if (c < bc) { bc = c; best = n; }
      }
      add(s0, 'cello', L.cello, best, each, .75); mem.cello = best;
    }
    if (L.descant) {                                    // long notes above the tune, never a step from what it's singing
      const [lo, hi] = P.desc, parts = each >= 6 ? 2 : 1, len = each / parts;
      for (let q = 0; q < parts; q++) {
        const s = s0 + q * len;
        let best = null, bc = 1e9;
        for (let n = lo; n <= hi; n++) {
          if (!ch.pcs.includes(n % 12)) continue;
          let clash = false;
          for (let k = 0; k < len && !clash; k++) {
            const m = melAt[Math.floor(s + k)];
            if (m != null) { const d = Math.abs(n - m); if (d === 0 || d % 12 === 1 || d % 12 === 11 || d === 2) clash = true; }
          }
          if (clash) continue;
          const c = Math.abs(n - (mem.desc ?? (lo + hi) / 2)) + (n % 12 === ch.root ? 1.5 : 0) + (n === mem.desc ? 1 : 0);
          if (c < bc) { bc = c; best = n; }
        }
        if (best != null) { add(s, 'descant', L.descant, best, len, .34); mem.desc = best; }
      }
    }
    if (L.sparkle && g.bar.last && g.lastInBar && sec !== 'end') {
      const tones = [];
      for (let n = P.desc[0]; tones.length < 3; n++) if (ch.pcs.includes(n % 12)) tones.push(n);
      tones.forEach((n, k) => add(s0 + each - 3 + k, 'sparkle', L.sparkle, n, 2, .32 + k * .06));
    }
    if (sec === 'end' && g.bar.i === 0 && g.first) {
      if (L.roll) { const lo = musNear(ch.root, 43); [lo, lo + 7, ...musVoicing(ch, 55, 76, null, 4)].forEach((n, k) => add(s0 + k * .35, 'roll', L.roll, n, B * 2, .5)); }
      if (L.bell) { const top = musNear(ch.root, P.desc[1] - 4); add(s0 + B / 2 + 1, 'bell', L.bell, top, B, .55); add(s0 + B * 1.25, 'bell', L.bell, musNear(ch.pcs[2] ?? ch.root, top - 3), B, .35); }
    }
    if (L.tones && g.first && g.bar.tones) g.bar.tones.forEach((n, k) => add(s0 + k * 2, 'tones', L.tones, n, 4, k ? .63 : 1));
    if (L.kit && g.first) {
      const K = L.kit;
      if (K === 'brush' || K === 'full') {
        if (K === 'full') { add(s0, 'kit', 'kick', 0, 2, .8); add(s0 + 4, 'kit', 'kick', 1, 2, .55); }
        add(s0 + 2, 'kit', 'brush', 0, 2, .7); add(s0 + 6, 'kit', 'brush', 1, 2, .7);
        for (let i = 0; i < B; i++) add(s0 + i, 'kit', 'shaker', i % 3, 1, i % 2 ? .55 : .3);
        if (g.bar.last) add(s0 + 7, 'kit', 'rim', 0, 1, .5);
      } else if (K === 'shaker') for (let i = 0; i < B; i++) add(s0 + i, 'kit', 'shaker', i % 3, 1, i % 2 ? .4 : .22);
      else if (K === 'six') {
        add(s0, 'kit', 'drum', 0, 3, .75); add(s0 + 3, 'kit', 'drum', 1, 3, .4);
        for (const i of [1, 2, 4, 5]) add(s0 + i, 'kit', 'shaker', i % 3, 1, .25);
        if (g.bar.last) add(s0 + 5, 'kit', 'rim', 1, 1, .35);
      }
    }
  });
  ev.sort((a, b) => a.t - b.t);
  return (MUS.scores[name] = {events: ev, dur: T(total) + 4});
}

// ------------------------------------------------------------------ getting a piece's instruments ready
// The notes a piece needs are worked out a few each frame before it starts;
// notes no piece here wants any more are let go.
function musNeeds(name) { const s = new Set(); for (const e of musScore(name).events) if (MUS_BAKE[e.inst]) s.add(e.inst + ':' + e.n); return s; }
function musPrep(name) {
  if (MUS.prepFor === name) return;
  MUS.prepFor = name;
  const need = musNeeds(name), keep = new Set([...need, ...(MUS.piece ? musNeeds(MUS.piece.name) : [])]);
  for (const k of [...MUS.bank.keys()]) if (!keep.has(k)) MUS.bank.delete(k);
  MUS.queue = [...need].filter(k => !MUS.bank.has(k));
}
const musReady = name => MUS.prepFor === name && !MUS.queue.length;
function musBake(ms) {
  const t0 = performance.now();
  while (MUS.queue.length && performance.now() - t0 < ms) { const [inst, n] = MUS.queue.shift().split(':'); musBank(inst, +n); }
}

// ------------------------------------------------------------------ playing
function musStart(name, t0) {
  const ctx = SND.ctx, P = MUS_PIECES[name], sc = musScore(name);
  const g = ctx.createGain(), gs = ctx.createGain(), vol = ctx.createGain(), vs = ctx.createGain();   // g and gs fade and duck; vol and vs set its level
  vol.gain.value = vs.gain.value = P.vol ?? 1;
  g.connect(vol).connect(SND.bus.music); gs.connect(vs).connect(SND.verbM);
  return {name, P, sc, g, gs, vol, vs, layers: {}, t0, i: 0, fading: false, end: 0};
}
function musLayer(p, name) {
  if (p.layers[name]) return p.layers[name];
  const ctx = SND.ctx, [pan, send] = MUS_LAYER[name] || [0, .3], g = ctx.createGain();
  g.gain.value = p.P.mix?.[name] ?? 1;
  let out = g;
  if (pan && ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); pn.pan.value = pan; g.connect(pn); out = pn; }
  out.connect(p.g);
  const s = ctx.createGain(); s.gain.value = send * (p.P.wet ?? 1); out.connect(s).connect(p.gs);
  return (p.layers[name] = g);
}
const musFaders = p => [p.g, p.gs];
function musStop(p) { for (const n of [p.g, p.gs, p.vol, p.vs]) n.disconnect(); }
// schedule everything due before `until`; false once it's all scheduled
function musRun(p, until) {
  const ev = p.sc.events;
  while (p.i < ev.length) {
    const e = ev[p.i], t = p.t0 + e.t;
    if (t > until) return true;
    if (t > SND.now() - .03 && (MUS.voices < 72 || p.all) && (!p.only || p.only.includes(e.layer))) {
      const loose = (MUS_LAYER[e.layer]?.[2] || 0) * (Math.random() * 2 - 1);
      MUS_INST[e.inst](musLayer(p, e.layer), e.n, Math.max(SND.now(), t + loose), e.len, e.v * musRand(.9, 1.05));
    }
    p.i++;
  }
  return false;
}
function musFade(p, secs) {
  const t = SND.now();
  p.fading = true; p.end = t + secs + .5;
  for (const g of musFaders(p)) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.setTargetAtTime(0, t, secs / 4); }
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
  if (want) { musPrep(want); musBake(4); }
  if (p) {
    if (!p.fading && want !== p.name) { musFade(p, 3); MUS.rest = Math.max(MUS.rest, now + musRand(3, 6)); }
    if (!p.fading && !musRun(p, now + .6)) {
      p.fading = true; p.end = p.t0 + p.sc.dur;
      MUS.rest = p.end + musRand(45, 100);                          // then a while with just the world
    }
    if (p.fading && now > p.end) { musStop(p); MUS.piece = null; }
  } else if (want) {
    if (want !== MUS.wantWas && MUS.wantWas !== null) MUS.rest = Math.min(MUS.rest, now + musRand(4, 8));   // a new place: its music comes sooner
    if (now > MUS.rest && musReady(want)) MUS.piece = musStart(want, now + .25);
  }
  MUS.wantWas = want;
});
// a jingle or a lullaby: the music steps back for it
MUS.duck = (secs = 2.6) => {
  const p = MUS.piece;
  if (!p || p.fading || !SND.live) return;
  const t = SND.now();
  for (const g of musFaders(p)) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.setTargetAtTime(.22, t, .08); g.gain.setTargetAtTime(1, t + secs, .7); }
};
for (const k of ['jingle', 'lullaby', 'morning']) {
  const f = FX[k];
  if (typeof f === 'function') FX[k] = function (...a) { MUS.duck(k === 'lullaby' ? 5 : 2.6); return f.apply(this, a); };
}

// For the sound board and tests: play a piece now, or say what's on.
MUS.play = name => {
  if (!SND.live || !MUS_PIECES[name]) return 0;
  if (MUS.piece) musStop(MUS.piece);
  for (const k of musNeeds(name)) { const [inst, n] = k.split(':'); musBank(inst, +n); }
  return (MUS.piece = musStart(name, SND.now() + .1)).sc.dur;
};
// schedule a whole piece at once (for SND.render, which has no frames); only: just these parts
MUS.once = (name, only) => { const p = musStart(name, SND.now() + .05); p.all = true; if (only) p.only = only.split(','); musRun(p, 1e9); return p.sc.dur; };
window.EB.music = () => ({piece: MUS.piece?.name || null, fading: !!MUS.piece?.fading, restIn: +(MUS.rest - (SND.live ? SND.now() : 0)).toFixed(1), want: musicWanted(), voices: MUS.voices, baking: MUS.queue.length, bank: MUS.bank.size});
