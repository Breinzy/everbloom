'use strict';
// The music: five small original pieces, one for each kind of place and time,
// played the way a cozy game plays them. A piece comes in and plays through
// its whole little form (an intro, its tune, a middle part of its own, the tune
// again dressed differently, an ending that slows and rings out), then lets the
// world be heard on its own for a minute or so. Night has its own slow piece,
// and the small hours have none.
//
//   home (by day)         Everbloom Waltz   (the music-box waltz from main, note for note; the
//                                            second time a flute sings along, a bassoon bounces
//                                            under it and a clarinet answers it)
//   Bramblebrook, meadow  Bramblebrook      (flute and clarinet over soft electric piano, a bassoon,
//                                            brushes)
//   woods, lake, ridge,   Whisperwood       (6/8: flute over a rolling clarinet; an ocarina and a
//     cove                                   cello in the middle, a frame drum)
//   anywhere after dark,  Starlight         (a celesta with echoes over an electric piano, a
//     the moonlit glade                      bowed glass, a bowed bass)
//   the cabin             Hearth            (a soft ocarina over bowed glass and held chords, in an even four
//                                            that never slows: calm, and no piano in it)
//
// Nothing is plucked. Every note is played live on made-up instruments. The struck
// ones (a felt piano, an electric piano, a celesta, a glockenspiel, the music box,
// a bowed glass, soft drums) are worked out sample by sample the first time a note
// is wanted, a few each frame, and kept while their piece might play; the softer a
// note is played, the darker it sounds. The breathed and bowed ones (flute,
// clarinet, ocarina, bassoon, a bowed bass, strings, cello, a pad) are oscillators,
// and the breathed ones play a whole phrase in one breath: the pitch slides from
// note to note, long notes swell and grow a vibrato, and they breathe between
// phrases. The tune leans into each phrase and eases off at its end, and the
// clock does too, so nothing ticks along like a machine. Around the tune, the
// parts are worked out from the chords: voicings that move as little as they can,
// a harmony a third or sixth under the tune, a descant above that keeps out of
// its way, a bass that walks into the next chord, little grace notes and turns,
// and a second voice that answers the tune when it holds a note. Each part has
// its own place left to right and its own share of a soft hall. It all goes to
// the music bus, so "Sounds only" on the sound button leaves just the world.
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

// ------------------------------------------------------------------ the struck instruments, worked out once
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
const MUS_BAKE = {
  // a felt piano: struck near the end of the string, two strings a hair apart on the low partials, a soft top
  piano(n) {
    const f = SND.midi(n), dur = musClamp(2.9 - (n - 48) * .045, 1.2, 2.9);
    return musBuf(dur, (y, len) => {
      const B = .0003 * 2 ** ((n - 60) / 20), parts = [];
      for (let k = 1; k <= 9; k++) {
        const r = k * Math.sqrt(1 + B * k * k), a = (Math.abs(Math.sin(Math.PI * k * .12)) + .05) / k ** 1.3;
        const t1 = (.22 + 110 / f) / (1 + .5 * (k - 1)), t2 = dur * .5 / (1 + .25 * (k - 1));
        parts.push([r, a, t1, t2, .42]);
        if (k <= 3) parts.push([r, a * .8, t1, t2, .42, k === 2 ? -1.3 : 1.5]);
      }
      musPartials(y, len, f, parts, .006);
      musThump(y, len, .014, .03, 700);
      musLP(y, len, Math.min(4800, 1100 + f * 3));
    });
  },
  // an electric piano: a tine by its pickup (a little FM, warm on the strike, round after)
  epiano(n) {
    const f = SND.midi(n), dur = musClamp(2.6 - (n - 50) * .03, 1.2, 2.6);
    return musBuf(dur, (y, len) => {
      const w = 2 * Math.PI * f / MUS_SR, t1 = .45 + 70 / f, t2 = dur * .45, bark = f * 14 < MUS_SR * .45;
      for (let i = 0; i < len; i++) {
        const t = i / MUS_SR, I = .15 + 1 * Math.exp(-t / .2), env = .6 * Math.exp(-t / t1) + .4 * Math.exp(-t / t2);
        y[i] = env * Math.sin(w * i + I * Math.sin(w * i)) + (bark && t < .08 ? .022 * Math.exp(-t / .012) * Math.sin(w * 14 * i) : 0);
      }
      for (let i = 0; i < 120; i++) y[i] *= i / 120;
    });
  },
  // the bells: soft mallets, so the strike is a blush rather than a click
  celesta: n => musBuf(2.2, (y, len) => { musPartials(y, len, SND.midi(n), [[1, 1, .35, 1.3, .5], [2.003, .15, .19], [4.01, .08, .06], [6.3, .02, .025]], .006); musThump(y, len, .004, .012, 2500); }),
  glock: n => musBuf(2.2, (y, len) => { musPartials(y, len, SND.midi(n), [[1, 1, .6, 1.6, .5], [2.76, .2, .18], [5.4, .06, .05], [8.93, .015, .025]], .006); musThump(y, len, .003, .012, 3000); }),
  // the music box, as the waltz on main has it: a sine with two faint bright partials, and the comb's touch, now very faint
  box: n => musBuf(2.2, (y, len) => { musPartials(y, len, SND.midi(n), [[1, 1, .36], [2.006, .13, .08], [3.97, .03, .026]], .014); musThump(y, len, .002, .006, 3500); }),
  // a bowed glass: it fades in rather than being struck, rings long, and two of it a few cents apart shimmer
  glass: n => musBuf(3.2, (y, len) => musPartials(y, len, SND.midi(n), [[1, .6, 1.1], [1, .45, 1.3, 0, 0, 5], [2.002, .06, .6], [3.003, .02, .3]], .04)),
  // the drums, soft: n picks one of three takes of each
  kick: n => musBuf(.4, (y, len) => {
    let ph = 0;
    for (let i = 0; i < len; i++) { const t = i / MUS_SR; ph += 2 * Math.PI * (50 + 60 * Math.exp(-t / .03) + n * 3) / MUS_SR; y[i] = Math.sin(ph) * Math.exp(-t / .12) * Math.min(1, t / .003); }
    musThump(y, len, .004, .05, 1200);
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
  rim: n => musBuf(.15, (y, len) => { musPartials(y, len, 1100 + n * 90, [[1, 1, .02], [1.6, .4, .012]], .002); musThump(y, len, .003, .08, 2500); }),     // a soft wooden tock
  drum: n => musBuf(.6, (y, len) => {                  // a frame drum's soft "doum"
    let ph = 0;
    for (let i = 0; i < len; i++) { const t = i / MUS_SR; ph += 2 * Math.PI * (82 + 45 * Math.exp(-t / .04) + n * 6) / MUS_SR; y[i] = Math.sin(ph) * Math.exp(-t / .2) * Math.min(1, t / .004); }
    musThump(y, len, .02, .15, 600);
  }),
};
const MUS_GAIN = {piano: .15, epiano: .12, celesta: .16, glock: .12, box: .144, glass: .075, kick: .13, brush: .045, shaker: .03, rim: .045, drum: .14};
const MUS_DAMP = {piano: .35, epiano: .5, glass: .7};     // let go after the note's length, over this long
const MUS_TONE = {piano: 4200, epiano: 4500, celesta: 5500, glock: 5500, box: 6000, glass: 4500};   // the brightest a note gets: softer ones are darker
function musSample(dest, inst, n, t, len, v) {
  const buf = musBank(inst, n), ctx = SND.ctx, s = ctx.createBufferSource(), g = ctx.createGain(), lv = v * (MUS_GAIN[inst] ?? .1), damp = MUS_DAMP[inst], fc = MUS_TONE[inst];
  s.buffer = buf; g.gain.value = lv;
  if (fc) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .4; lp.frequency.value = fc * (.35 + .8 * Math.min(1, v)); s.connect(lp).connect(g); } else s.connect(g);
  g.connect(dest);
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
// three tone colours, made once per context: a bowed string's, a clarinet's (mostly odd partials), and a bassoon's double reed (its second partial the strongest)
function musWaves() {
  if (MUS.wctx === SND.ctx) return MUS.waves;
  const mk = fn => { const re = new Float32Array(40), im = new Float32Array(40); for (let k = 1; k < 40; k++) im[k] = fn(k); return SND.ctx.createPeriodicWave(re, im); };
  MUS.wctx = SND.ctx;
  return (MUS.waves = {bow: mk(k => .88 ** k / k), reed: mk(k => k % 2 ? 1 / k ** 1.15 : .05 / k), dreed: mk(k => k === 1 ? .55 : k === 2 ? 1 : .75 * (3 / k) ** 1.25)});
}
// Set a parameter along [time, value] points, each a straight ramp from the last (never backwards in time).
function musPts(param, pts) {
  let last = -1;
  for (const [t, v] of pts) { const x = Math.max(t, last + .002); if (last < 0) param.setValueAtTime(v, x); else param.linearRampToValueAtTime(v, x); last = x; }
}
// oscillators [wave, times the pitch, level] into g; each remembers its multiple as .k
function musOscs(ctx, g, spec) {
  return spec.map(([w, k, lv]) => {
    const o = ctx.createOscillator();
    if (typeof w === 'string') o.type = w; else o.setPeriodicWave(w);
    o.k = k;
    if (lv === 1) o.connect(g); else { const l = ctx.createGain(); l.gain.value = lv; o.connect(l).connect(g); }
    return o;
  });
}
// A breathed or bowed voice that plays a whole phrase in one breath (e.line: [{dt, n, len, v, tongue}], or
// just the one note): the pitch slides from note to note, each new note leans in a little and a repeated
// one is tongued, long notes swell and grow a vibrato, and it breathes out at the end. W: its colour and manner.
function musWind(dest, n, t, len, v, e, W) {
  const ctx = SND.ctx, line = e?.line || [{dt: 0, n, len, v: 1}], f0 = SND.midi(line[0].n), end = t + len, stop = end + W.rel + .05;
  const g = ctx.createGain(), lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.value = W.lp(f0);
  g.connect(lp);
  let out = lp;
  for (const [f, q, db] of W.peaks || []) { const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = f; pk.Q.value = q; pk.gain.value = db; out.connect(pk); out = pk; }
  out.connect(dest);
  const oscs = W.osc(ctx, g), lfo = ctx.createOscillator(), dep = ctx.createGain();
  lfo.frequency.value = W.vib[1] * musRand(.93, 1.07); lfo.connect(dep);
  for (const o of oscs) dep.connect(o.detune);
  const sc = Math.min(.06, (line[1]?.dt ?? 1) * .6), peak = W.peak * v, V = W.vib[0] * musRand(.85, 1.15), gp = [[t, 0]], vp = [[t, 0]];
  for (const o of oscs) { o.frequency.setValueAtTime(f0 * o.k * (1 - W.scoop), t); o.frequency.linearRampToValueAtTime(f0 * o.k, t + sc); }
  let lv = peak * line[0].v;
  gp.push([t + W.att, lv]);
  line.forEach((L, i) => {
    const a = t + L.dt + (i ? (Math.random() - .5) * .012 : 0), b = t + L.dt + L.len, f = SND.midi(L.n), lvN = peak * L.v, long = L.len > .45;
    if (i) {
      const dip = line[i - 1].n === L.n ? .3 : L.tongue ? .55 : .82;
      gp.push([a - .015, lv * dip], [a + .035, lvN]);
      for (const o of oscs) o.frequency.setTargetAtTime(f * o.k, a - .012, W.glide);
      lp.frequency.setTargetAtTime(W.lp(f), a - .012, .03);
    }
    vp.push([a + .03, V * .12]);
    if (long) { gp.push([a + L.len * .45, lvN * 1.1]); vp.push([a + musClamp(L.len * .55, .15, .7), V]); }
    lv = lvN * (long ? .9 : .97);
    gp.push([b - .04, lv]); vp.push([b - .02, long ? V : V * .12]);
  });
  gp.push([end + W.rel, 0]);
  musPts(g.gain, gp); musPts(dep.gain, vp);
  musVoice(oscs[0], t, stop);
  for (const o of oscs.slice(1)) { o.start(t); o.stop(stop); }
  lfo.start(t); lfo.stop(stop);
  if (W.breath) {                                       // the breath: a puff at the start and at each tongued note, a little all through
    const b = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), bg = ctx.createGain(), B = W.breath * v;
    b.buffer = SND.noise.white; b.loop = true; bp.type = 'bandpass'; bp.frequency.value = Math.min(6000, f0 * 2.2); bp.Q.value = 1.4;
    b.connect(bp).connect(bg).connect(dest);
    const bpts = [[t, 0], [t + .02, B], [t + .12, B * .2]];
    line.forEach((L, i) => {
      const a = t + L.dt;
      if (i) bp.frequency.setTargetAtTime(Math.min(6000, SND.midi(L.n) * 2.2), a, .02);
      if (i && (L.tongue || L.n === line[i - 1].n)) bpts.push([a - .005, B * .2], [a + .015, B * .6], [a + .08, B * .2]);
    });
    bpts.push([end, B * .2], [end + .1, 0]);
    musPts(bg.gain, bpts); b.start(t, Math.random() * 3); b.stop(end + .12);
  }
}
const MUS_WIND = {
  // a wooden flute: a sine and a soft triangle, breathy, a little scoop up to its first note, a vibrato that comes in late
  flute: {peak: .055, att: .06, rel: .16, scoop: .015, glide: .018, vib: [12, 5.1], breath: .022, lp: () => 2800, osc: (c, g) => musOscs(c, g, [['sine', 1, 1], ['triangle', 1, .35]])},
  // a clarinet: mostly odd partials, hardly any vibrato
  clarinet: {peak: .05, att: .045, rel: .14, scoop: .006, glide: .02, vib: [5, 4.8], lp: f => Math.min(3200, f * 4.5), osc: (c, g) => musOscs(c, g, [[musWaves().reed, 1, 1]])},
  // an ocarina: round and hollow, nearly a sine, with more breath in it than the flute
  ocarina: {peak: .06, att: .05, rel: .14, scoop: .02, glide: .016, vib: [11, 5.5], breath: .016, lp: () => 2400, osc: (c, g) => musOscs(c, g, [['sine', 1, 1], ['sine', 2, .07], ['sine', 3, .025]])},
  // the ocarina and the clarinet for indoors: no air in the one at all, and the other dark and round, no buzz to it
  hollow: {peak: .06, att: .08, rel: .2, scoop: .006, glide: .022, vib: [8, 4.8], lp: () => 2000, osc: (c, g) => musOscs(c, g, [['sine', 1, 1], ['sine', 2, .08], ['sine', 3, .02]])},
  mellow: {peak: .058, att: .08, rel: .2, scoop: .004, glide: .022, vib: [6, 4.6], lp: f => Math.min(1500, f * 1.8), osc: (c, g) => musOscs(c, g, [[musWaves().reed, 1, 1]])},
  // a bassoon: reedy and warm, its wood ringing around 500 Hz; it carries the bass even on a phone's speaker
  bassoon: {peak: .06, att: .03, rel: .12, scoop: .01, glide: .025, vib: [6, 5], lp: f => Math.min(2000, f * 10), peaks: [[500, 1.2, 5]], osc: (c, g) => musOscs(c, g, [[musWaves().dreed, 1, 1]])},
  // a bowed double bass: the bow's slow start, dark, a little vibrato late on long notes
  arco: {peak: .045, att: .14, rel: .45, scoop: 0, glide: .03, vib: [7, 5], lp: f => Math.min(1000, f * 7), peaks: [[300, 1, 3]], osc: (c, g) => musOscs(c, g, [[musWaves().bow, 1, 1]])},
};
const MUS_INST = {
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
for (const k of Object.keys(MUS_WIND)) MUS_INST[k] = (dest, n, t, len, v, e) => musWind(dest, n, t, len, v, e, MUS_WIND[k]);

// ------------------------------------------------------------------ the pieces
// rate: steps a minute; bar: steps a bar; meter: how the bar is felt ('44', '34', '68').
// A and B: one chord string per bar (two chords split it) and one tune string per bar
// (NOTE:steps, or -:steps for a rest). intro and end: their chords. desc: the
// descant's range. rub: how much the clock breathes with the phrases; ease: how much
// it slows through the ending. form: [section, bars, what plays], where what plays
// names an instrument for each part:
//   lead     the tune (orn: how often it gets a grace note or a turn)
//   harm     a third or sixth under it     descant  long notes above it
//   echo     the tune again, an octave up, a moment late
//   double   the tune with it (dshift: semitones away, an octave up if not given)
//   answer   a little figure when the tune holds a note at a bar's end
//   arp      broken chords (arpUp: octaves)  comp  a piano's left hand and chords
//   block    held chords       hold    a pad or strings             cello    a slow line under it all
//   bass     a bassoon, or a bowed bass (walk: into the next chord)  kit  brush, full, shaker, six
//   sparkle  a little run up at a section's end      roll, bell   the ending's spread chord and its bell
// shift moves the tune by semitones for that section; dyn sets how loud a section plays;
// mix turns a part up or down for the piece.
const MUS_PIECES = {
  waltz: {
    vol: 1, mix: {hold: .6, double: .8, answer: .9}, rate: 152, bar: 6, meter: '34', wet: 1, rub: .8, desc: [81, 90], end: ['D', 'D'],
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
      ['A', 16, {lead: 'box', tones: 'sine', hold: 'pad'}],
      ['A', 16, {lead: 'box', double: 'flute', dshift: 0, tones: 'sine', bass: 'bassoon', walk: true, hold: 'strings', answer: 'clarinet', sparkle: 'celesta'}],
      ['end', 2, {roll: 'strings', bell: 'box', hold: 'pad', bass: 'arco'}],
    ],
  },
  bramble: {
    vol: .8, mix: {answer: .9}, rate: 192, bar: 8, meter: '44', swing: .57, wet: 1.05, rub: .45, desc: [79, 91], intro: ['G', 'Cadd9'], end: ['G', 'G'],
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
      ['intro', 2, {block: 'epiano', hold: 'pad', bass: 'bassoon', kit: 'shaker'}],
      ['A', 16, {lead: 'flute', orn: .25, block: 'epiano', hold: 'pad', bass: 'bassoon', kit: 'brush', answer: 'clarinet'}],
      ['B', 8, {lead: 'clarinet', orn: .3, comp: 'piano', hold: 'strings', bass: 'arco', kit: 'brush', sparkle: 'glock', answer: 'flute'}],
      ['A', 16, {lead: 'flute', orn: .45, harm: 'clarinet', descant: 'glock', block: 'epiano', hold: 'strings', bass: 'bassoon', walk: true, kit: 'full', sparkle: 'glock'}],
      ['end', 2, {roll: 'epiano', hold: 'strings', bass: 'arco', bell: 'glock'}],
    ],
  },
  wood: {
    vol: .75, mix: {arp: .9, harm: .7}, rate: 162, bar: 6, meter: '68', wet: 1.2, rub: 1, desc: [76, 88], intro: ['Em', 'Cmaj7'], end: ['Em', 'Em'],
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
      ['intro', 2, {arp: 'clarinet', hold: 'pad'}],
      ['A', 16, {lead: 'flute', orn: .25, arp: 'clarinet', hold: 'pad', bass: 'arco'}],
      ['B', 8, {lead: 'ocarina', orn: .35, cello: 'cello', hold: 'strings', kit: 'six', answer: 'clarinet'}],
      ['A', 16, {lead: 'flute', orn: .45, harm: 'ocarina', descant: 'celesta', arp: 'clarinet', hold: 'strings', bass: 'arco', kit: 'six', sparkle: 'celesta'}],
      ['end', 2, {roll: 'strings', hold: 'pad', bass: 'arco', bell: 'celesta'}],
    ],
  },
  starlight: {
    vol: .95, mix: {hold: .7, double: .7}, rate: 112, bar: 6, meter: '34', wet: 1.3, rub: 1.2, desc: [79, 91], intro: ['Fmaj7', 'Bbmaj7'], end: ['Fmaj7', 'Fmaj7'],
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
      ['A', 16, {lead: 'celesta', echo: 'celesta', block: 'epiano', hold: 'pad', bass: 'arco'}],
      ['B', 8, {lead: 'epiano', shift: -12, orn: .2, descant: 'celesta', arp: 'glass', hold: 'strings', bass: 'arco'}],
      ['A', 16, {lead: 'celesta', orn: .2, echo: 'celesta', double: 'flute', dshift: -12, arp: 'glass', hold: 'strings', bass: 'arco', sparkle: 'celesta'}],
      ['end', 2, {roll: 'glass', hold: 'strings', bell: 'celesta', bass: 'arco'}],
    ],
  },
  hearth: {
    // nothing in a hurry and nothing holding it back: an even four, and nothing struck under a plain tune
    vol: .95, mix: {arp: .8, hold: .85, double: .75}, rate: 176, bar: 8, meter: '44', wet: 1.1, rub: 0, ease: 0, desc: [79, 91], intro: ['Cadd9', 'Fmaj7'], end: ['C', 'C'],
    A: {
      chords: ['Cadd9', 'Am7', 'Fmaj7', 'G', 'C/E', 'Am7', 'Dm7 G', 'C', 'Fmaj7', 'Em7', 'Dm7', 'G', 'Cadd9', 'Am7', 'Dm7 G', 'C'],
      tune: [
        'E5:3 D5:1 E5:2 G5:2', 'E5:4 C5:4', 'A4:2 C5:2 E5:4', 'D5:6 -:2',
        'E5:3 D5:1 E5:2 G5:2', 'A5:4 G5:2 E5:2', 'F5:3 E5:1 D5:2 B4:2', 'C5:6 -:2',
        'F5:3 G5:1 A5:4', 'G5:4 E5:4', 'F5:3 E5:1 D5:2 A4:2', 'B4:3 C5:1 D5:4',
        'E5:3 D5:1 E5:2 G5:2', 'A5:4 E5:4', 'F5:3 D5:1 B4:2 D5:2', 'C5:6 -:2',
      ],
    },
    B: {
      chords: ['Fmaj7', 'C/E', 'Dm7', 'C', 'Fmaj7', 'Em7', 'Dm7', 'G7sus'],
      tune: [
        'C5:4 A4:2 C5:2', 'G4:4 C5:4', 'D5:3 E5:1 F5:2 D5:2', 'E5:6 -:2',
        'A5:3 G5:1 F5:2 E5:2', 'G5:4 E5:4', 'F5:3 E5:1 D5:2 C5:2', 'D5:6 -:2',
      ],
    },
    form: [
      ['intro', 2, {arp: 'glass', hold: 'pad'}],
      ['A', 16, {lead: 'hollow', arp: 'glass', hold: 'pad'}],
      ['B', 8, {lead: 'mellow', arp: 'glass', hold: 'strings', bass: 'arco'}],
      ['A', 16, {lead: 'hollow', double: 'celesta', arp: 'glass', hold: 'strings', bass: 'arco'}],
      ['end', 2, {roll: 'strings', hold: 'pad', bell: 'celesta', bass: 'arco'}],
    ],
  },
};
// where each part sits: [pan, its share of the hall, how loose its timing is (secs)]
const MUS_LAYER = {
  lead: [.06, .34, .012], harm: [-.22, .34, .012], echo: [.4, .7, 0], double: [-.16, .4, .01], descant: [.34, .5, .006], answer: [-.3, .42, .01],
  cello: [-.25, .35, .01], arp: [-.28, .34, .006], comp: [-.1, .28, .008], block: [-.14, .38, .005],
  hold: [0, .45, 0], bass: [0, .12, .006], kit: [.12, .14, .004], tones: [0, .3, 0], sparkle: [.3, .55, .006], roll: [-.12, .42, 0], bell: [.22, .6, .004],
};

// ------------------------------------------------------------------ a piece's notes, worked out once
function musScore(name) {
  if (MUS.scores[name]) return MUS.scores[name];
  const P = MUS_PIECES[name], B = P.bar, sd = 60 / P.rate, M = P.meter, ev = [];
  const bars = [];
  let seenA = 0;
  for (const [sec, n, play] of P.form) {
    const dyn = play.dyn ?? (sec === 'intro' ? .85 : sec === 'end' ? .95 : sec === 'B' ? .97 : seenA++ ? 1.06 : .92);   // the tune comes back fuller
    for (let i = 0; i < n; i++) {
      const src = sec === 'intro' ? {chords: P.intro} : sec === 'end' ? {chords: P.end} : P[sec];
      bars.push({sec, i, play, dyn, chord: src.chords[i], tune: src.tune?.[i], notes: src.notes?.[i], tones: src.tones?.[i], last: i === n - 1});
    }
  }
  // where a step falls in its four-bar phrase, 0 to 1
  const phr = s => { const b = Math.min(bars.length - 1, Math.max(0, Math.floor(s / B))); return ((bars[b].i % 4) * B + s - b * B) / (4 * B); };
  // the clock: it presses on a hair through each phrase and breathes at its end, a little more at a
  // section's end (rub says how much), swings if the piece does, and eases off through the ending
  const total = bars.length * B, endFrom = total - P.form[P.form.length - 1][1] * B, at = [0], rub = P.rub ?? 1;
  for (let s = 0; s < total + 24; s++) {
    const x = Math.max(0, (s - endFrom) / (total - endFrom)), q = s < total ? phr(s) : 1, bar = bars[Math.floor(s / B)];
    let k = -.018 * Math.sin(Math.PI * q);
    if (q > .88) k += .09 * ((q - .88) / .12) ** 2;
    if (bar?.last && bar.sec !== 'end' && s % B >= B - 2) k += .05;
    at.push(at[s] + sd * (1 + k * rub) * (1 + (P.ease ?? .55) * x * x));
  }
  const T = s => {
    const i = Math.floor(s), f = s - i;
    let t = at[i] + f * (at[i + 1] - at[i]);
    if (P.swing && f === 0 && i % 2 && i < endFrom) t += (P.swing - .5) * 2 * sd;
    return t;
  };
  // how loud: the section's level, a swell through each phrase that settles at its end, and for the
  // accompaniment a lean on the downbeat and lighter offbeats
  const dyn = (s, layer) => {
    const bar = bars[Math.min(bars.length - 1, Math.max(0, Math.floor(s / B)))];
    let k = bar.dyn * (.9 + .18 * Math.sin(Math.PI * Math.min(1, phr(s) / .8)));
    if (!['lead', 'kit', 'answer', 'double'].includes(layer)) k *= s % B === 0 ? 1.06 : s % 2 === 1 ? .93 : 1;
    return k;
  };
  const addAt = (t, s, layer, inst, n, len, v) => { if (inst && n != null) ev.push({t, s, layer, inst, n, len: Math.max(.06, len), v: v * dyn(s, layer)}); };
  const add = (s, layer, inst, n, len, v) => addAt(T(s), s, layer, inst, n, T(s + len) - T(s), v);
  const hash = (a, b = 0) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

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
  // the piece's scale, near enough (the seven notes its chords sound most), for grace notes and turns
  const pcN = new Array(12).fill(0);
  for (const g of segs) for (const pc of g.ch.pcs) pcN[pc] += g.each;
  const scale = new Set(pcN.map((c, pc) => [c, pc]).sort((x, y) => y[0] - x[0]).slice(0, 7).map(x => x[1]));
  const nbr = (n, dir) => { for (let k = 1; k <= 2; k++) if (scale.has(((n + dir * k) % 12 + 12) % 12)) return n + dir * k; return n + dir; };
  const mid = mel.reduce((a, m) => a + m.n, 0) / (mel.length || 1);

  // the tune, and what goes with it note for note. A tune that may be ornamented (orn) now and then
  // gets a grace note from just below on a note it leaps to, or, sung, a quick turn on a long note.
  mel.forEach((m, j) => {
    const L = m.bar.play, n = m.n + (L.shift || 0), prev = mel[j - 1], h = hash(m.s, n), orn = L.orn || 0;
    const v = (m.s % B === 0 ? 1 : .88) * (1 + (m.n - mid) * .005);
    const leap = !prev || prev.s + prev.len < m.s || Math.abs(prev.n - m.n) >= 3;
    if (orn && m.len >= 2 && leap && m.s % 2 === 0 && h < orn) {
      addAt(T(m.s) - .075, m.s - .25, 'lead', L.lead, nbr(n, -1), .075, v * .55);
      add(m.s, 'lead', L.lead, n, m.len, v);
    } else if (orn && MUS_WIND[L.lead] && m.len >= 3 && h > 1 - orn * .6) {
      const t0 = T(m.s);
      addAt(t0, m.s, 'lead', L.lead, n, .08, v);
      addAt(t0 + .08, m.s + .1, 'lead', L.lead, nbr(n, 1), .08, v * .8);
      addAt(t0 + .16, m.s + .2, 'lead', L.lead, n, T(m.s + m.len) - t0 - .16, v * .95);
    } else add(m.s, 'lead', L.lead, n, m.len, v);
    if (L.double) add(m.s, 'double', L.double, n + (L.dshift ?? 12), m.len, L.dshift == null ? .2 : .5);
    if (L.echo) add(m.s + 1.5, 'echo', L.echo, n + 12, m.len, .2);
    if (L.harm && m.len >= 2) add(m.s, 'harm', L.harm, musBelow(chordAt(m.s), n), m.len, .5);
  });

  // the answer: where the tune holds or rests through a bar's end, a second voice answers with a
  // little figure of the chord's notes, never a step from what the tune is holding
  const ANS = {clarinet: [57, 72], flute: [72, 86], ocarina: [67, 81]};
  bars.forEach((bar, b) => {
    const inst = bar.play.answer, s0 = b * B, k = B === 8 ? 4 : 3;
    if (!inst || bar.sec === 'end') return;
    let last = s0 - 2;
    for (const m of mel) if (m.s >= s0 && m.s < s0 + B) last = m.s;
    if (s0 + B - (last + 2) < k) return;
    const st = s0 + B - k, [lo, hi] = ANS[inst] || [60, 76], ch = chordAt(st), held = melAt[st], nextN = melAt[s0 + B];
    const ok = (n, m) => m == null || (n !== m && ![1, 2, 11].includes(Math.abs(n - m) % 12) && Math.abs(n - m) !== 13 && Math.abs(n - m) !== 14);
    const pool = [];
    for (let n = lo; n <= hi; n++) if (ch.pcs.includes(n % 12) && ok(n, held)) pool.push(n);
    const pats = k === 4 ? [[0, 1, 2, 1], [2, 1, 0, 1], [0, 1, 2, 3], [1, 2, 3, 2]] : [[0, 1, 2], [2, 1, 0], [0, 2, 1], [1, 2, 0]];
    const pat = pats[Math.floor(hash(b, 7) * pats.length)], need = Math.max(...pat) + 1;
    if (pool.length < need) return;
    const i0 = musClamp(Math.round(pool.length / 2 - need / 2 + (hash(b, 3) - .5) * 2), 0, pool.length - need);
    pat.forEach((p, j) => { const n = pool[i0 + p]; if (j < k - 1 || ok(n, nextN)) add(st + j, 'answer', inst, n, j === k - 1 ? 1.2 : 1, .36 + j * .03); });
  });

  // and what goes with each chord
  const mem = {};
  segs.forEach((g, j) => {
    const L = g.bar.play, s0 = g.s0, each = g.each, nx = segs[j + 1]?.ch, sec = g.bar.sec, held = new Set();
    for (const m of mel) if (m.len >= 2 && m.s < s0 + each && m.s + m.len > s0) held.add((m.n + (m.bar.play.shift || 0)) % 12);
    const ch = musAvoid(g.ch, held);
    const root = musNear(ch.bass, 43), fifth = musNear((ch.root + 7) % 12, root + 4);
    if (L.bass) {
      const bowed = L.bass === 'arco';
      if (bowed) add(s0, 'bass', L.bass, root, each - .2, .7);                                   // one long bow a chord
      else if (M === '44') { add(s0, 'bass', L.bass, root, 1.6, .8); if (each >= 8) add(s0 + 4, 'bass', L.bass, fifth, 1.6, .6); }
      else if (M === '68') { add(s0, 'bass', L.bass, root, 2, .8); if (each >= 6) add(s0 + 3, 'bass', L.bass, fifth, 2, .5); }
      else add(s0, 'bass', L.bass, root, 2, .8);                                                  // in 3/4 the "oom"; the rest of the band says "pah-pah"
      if (!bowed && L.walk && nx && g.lastInBar && each >= 6 && (M === '44' || g.bar.i % 2)) {   // a step into the next chord, one that doesn't rub on the tune
        const to = musNear(nx.bass, 43), m = melAt[s0 + each - 1], ok = n => m == null || ![1, 11].includes(Math.abs(n - m) % 12);
        const step = [to + (to > root ? -1 : 1), to + (to > root ? -2 : 2), to - 5].find(ok);
        if (to !== root && step != null) add(s0 + each - 1, 'bass', L.bass, step, .9, .5);
      }
    }
    if (L.arp) {
      const up8 = L.arpUp || 0, base = musNear(ch.bass, 48) + up8, vc = mem.arp = musVoicing(ch, 55 + up8, 70 + up8, mem.arp, 3);
      const notes = [base, ...vc, vc[0] + 12, vc[1] + 12], pat = {'68': [0, 1, 2, 3, 2, 1], '34': [0, 2, 3, 4, 3, 2], '44': [0, 1, 2, 3, 4, 3, 2, 1]}[M];
      for (let i = 0; i < each; i++) add(s0 + i, 'arp', L.arp, notes[pat[i % pat.length]], Math.min(2, each - i + .15), i ? .42 + .06 * (pat[i % pat.length] === 3) : .6);
    }
    if (L.comp) {                                       // a hand's chords are never quite together: lowest first, the top a touch louder
      const vc = mem.comp = musVoicing(ch, 57, 72, mem.comp, 3), lh = musNear(ch.bass, 48);
      const chord = (i, v) => vc.forEach((n, k) => add(s0 + i + k * .05, 'comp', L.comp, n, Math.min(1.6, each - i - .3), v * (k === vc.length - 1 ? 1.12 : .95)));
      if (M === '44') { add(s0, 'comp', L.comp, lh, 4, .55); if (each >= 8) add(s0 + 4, 'comp', L.comp, lh, 4, .45); for (const i of [2, 6]) if (i < each) chord(i, i === 2 ? .32 : .28); }
      else if (M === '34') { add(s0, 'comp', L.comp, lh, 2, .55); for (const i of [2, 4]) if (i < each) chord(i, i === 2 ? .3 : .24); }
      else { add(s0, 'comp', L.comp, lh, each, .5); if (each >= 6) vc.forEach((n, k) => add(s0 + 2 + k, 'comp', L.comp, n, 3 - k, .3)); }
    }
    if (L.block) {
      const vc = mem.block = musVoicing(ch, 53, 71, mem.block, 4);
      vc.forEach((n, k) => add(s0 + k * .12, 'block', L.block, n, each, k === vc.length - 1 ? .47 : .4));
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
      tones.forEach((n, k) => add(s0 + each - 3 + k * .95, 'sparkle', L.sparkle, n, 2, .3 + k * .06));
    }
    if (sec === 'end' && g.bar.i === 0 && g.first) {
      if (L.roll) { const lo = musNear(ch.root, 43); [lo, lo + 7, ...musVoicing(ch, 55, 76, null, 4)].forEach((n, k) => add(s0 + k * .35, 'roll', L.roll, n, B * 2, .5 - k * .02)); }
      if (L.bell) { const top = musNear(ch.root, P.desc[1] - 4); add(s0 + B / 2 + 1, 'bell', L.bell, top, B, .5); add(s0 + B * 1.25, 'bell', L.bell, musNear(ch.pcs[2] ?? ch.root, top - 3), B, .32); }
    }
    if (L.tones && g.first && g.bar.tones) g.bar.tones.forEach((n, k) => add(s0 + k * 2, 'tones', L.tones, n, 4, k ? .63 : 1));
    if (L.kit && g.first) {
      const K = L.kit;
      if (K === 'brush' || K === 'full') {
        if (K === 'full') { add(s0, 'kit', 'kick', 0, 2, .75); add(s0 + 4, 'kit', 'kick', 1, 2, .5); }
        add(s0 + 2, 'kit', 'brush', 0, 2, .7); add(s0 + 6, 'kit', 'brush', 1, 2, .66);
        for (let i = 0; i < B; i++) add(s0 + i, 'kit', 'shaker', i % 3, 1, (i % 2 ? .52 : .28) * (i === 6 || i === 2 ? 1.12 : 1));
        if (g.bar.last) add(s0 + 7, 'kit', 'rim', 0, 1, .45);
      } else if (K === 'shaker') for (let i = 0; i < B; i++) add(s0 + i, 'kit', 'shaker', i % 3, 1, i % 2 ? .4 : .22);
      else if (K === 'six') {
        add(s0, 'kit', 'drum', 0, 3, .72); add(s0 + 3, 'kit', 'drum', 1, 3, .38);
        for (const i of [1, 2, 4, 5]) add(s0 + i, 'kit', 'shaker', i % 3, 1, i === 2 || i === 5 ? .28 : .2);
        if (g.bar.last) add(s0 + 5, 'kit', 'rim', 1, 1, .3);
      }
    }
  });
  ev.sort((a, b) => a.t - b.t);
  return (MUS.scores[name] = {events: musSlurs(ev, sd, B), dur: T(total) + 4});
}
// The breathed parts' notes that run into one another become one breath each, a phrase of a few
// seconds at most: a breath is taken where a long note ends on a beat, and the note before it is
// let go a moment early so there's room to take it. Now and then a note on a beat is tongued.
const MUS_SLUR = new Set(['lead', 'double', 'harm', 'answer', 'arp', 'roll']);
function musSlurs(ev, sd, B) {
  const out = [], open = {};
  for (const e of ev) {
    if (!MUS_SLUR.has(e.layer) || !MUS_WIND[e.inst] || e.inst === 'arco') { out.push(e); continue; }
    const key = e.layer + ':' + e.inst, g = open[key], last = g?.line[g.line.length - 1];
    const touches = g && e.t <= g.t + last.dt + last.len + .03;
    const breathe = touches && (e.t - g.t > 6.5 || (e.t - g.t > 3 && last.len >= 1.9 * sd && e.s % (B / 2) === 0));
    if (touches && !breathe) {
      last.len = Math.max(.06, e.t - g.t - last.dt);
      const x = Math.sin(e.s * 91.7 + e.n) * 43758.5453;
      g.line.push({dt: e.t - g.t, n: e.n, len: e.len, v: e.v / g.v, tongue: e.s % 2 === 0 && x - Math.floor(x) < .35});
      continue;
    }
    if (breathe) last.len = Math.max(.06, last.len - Math.min(.12, last.len * .25));
    out.push(open[key] = {...e, line: [{dt: 0, n: e.n, len: e.len, v: 1}]});
  }
  for (const e of out) if (e.line) { const L = e.line[e.line.length - 1]; e.len = L.dt + L.len; }
  return out;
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
      MUS_INST[e.inst](musLayer(p, e.layer), e.n, Math.max(SND.now(), t + loose), e.len, e.v * musRand(.92, 1.04), e);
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
  if (id === 'flat' || id === 'mine') return null;          // the mine: just the drips, for now
  if (id === 'cabin' || typeof ROOMS !== 'undefined' && ROOMS[id]) return 'hearth';
  if (weatherNow() === 'storm') return null;
  const d = new Date(clockNow()), hour = d.getHours() + d.getMinutes() / 60;
  if (hour >= 1 && hour < 5) return null;                          // the small hours: just the crickets
  if (id === 'moonglade' || skyNow().n > .6) return 'starlight';
  return {home: 'waltz', glasshouse: 'waltz', longacre: 'waltz', wanderfield: 'waltz', town: 'bramble', meadow: 'bramble', island: 'bramble'}[id] || 'wood';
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
