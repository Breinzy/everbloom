'use strict';
// The sound engine. Everything the game plays is made right here from
// oscillators and noise, with no recordings: the music (music.js), the world
// around her (ambience.js) and the little sounds of what she does (sfx.js).
// Three buses meet in a gentle limiter: music, the ambience and the effects.
// A soft reverb gives the music and the bigger sounds some room.
//
// The speaker button cycles: music and sounds, sounds only, quiet. It's
// remembered. iOS needs a tap before any sound, so the first tap starts it,
// and a later tap wakes it again after a call or the lock screen.
// ?sound=0 starts quiet (videos and tests); EB.sound() reports what's playing.
//
// Sound code uses Math.random, never the game's rand(): a recording replays
// the same game with or without sound.

const SND = (() => {
  const button = $('#sound'), Ctx = window.AudioContext || window.webkitAudioContext;
  const KEY = 'everbloom.sound', MODES = ['all', 'sounds', 'off'];
  const S = {ctx: null, mode: 'all', bus: {}, verb: null, noise: {}, live: false, voices: 0, hooks: [], tickers: []};
  try { const v = localStorage.getItem(KEY); S.mode = v === 'off' ? 'off' : v === 'sounds' ? 'sounds' : 'all'; } catch {}
  if (PARAMS.get('sound') === '0') S.mode = 'off';
  if (!Ctx) { button.hidden = true; S.mode = 'off'; }

  // ------------------------------------------------------------------ the mixer
  const LEVEL = {music: 1.3, amb: 1.25, sfx: 1.9};   // loud enough for a phone's speaker; the limiter keeps the top. The world sits well under the music
  function build(ctx) {
    const master = ctx.createGain(), limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -9; limit.knee.value = 8; limit.ratio.value = 10;
    limit.attack.value = .004; limit.release.value = .25;
    master.gain.value = 0;
    master.connect(limit).connect(ctx.destination);
    const bus = {master, limit};
    for (const k of ['music', 'amb', 'sfx']) { bus[k] = ctx.createGain(); bus[k].gain.value = LEVEL[k]; bus[k].connect(master); }
    // the world outside: through the walls when she's indoors (ambience.js closes the walls)
    bus.out = ctx.createGain(); bus.walls = ctx.createBiquadFilter();
    bus.walls.type = 'lowpass'; bus.walls.frequency.value = 18000; bus.walls.Q.value = .5;
    bus.out.connect(bus.walls).connect(bus.amb);
    // far off: duller, and more of it is the room (a bird across the valley)
    bus.far = ctx.createBiquadFilter(); bus.far.type = 'lowpass'; bus.far.frequency.value = 2400; bus.far.Q.value = .4;
    bus.far.connect(bus.out);
    // the room: a convolver on a soft, darkening tail, fed by sends
    const verb = ctx.createConvolver(), wet = ctx.createGain();
    verb.buffer = room(ctx, 2.6, .42);
    wet.gain.value = .55;
    verb.connect(wet).connect(master);
    // the music has a bigger, softer hall of its own (on the music bus, so "Sounds only" takes its tail too)
    const verbM = ctx.createConvolver(), wetM = ctx.createGain();
    verbM.buffer = room(ctx, 3.8, .7, .028);
    wetM.gain.value = .5;
    verbM.connect(wetM).connect(bus.music);
    return {bus, verb, verbM, noise: {white: noiseBuf(ctx, 'white'), pink: noiseBuf(ctx, 'pink'), brown: noiseBuf(ctx, 'brown')}};
  }
  // An impulse response: stereo noise dying away, losing its top as it goes.
  function room(ctx, secs, tau, preSecs = .018) {
    const n = Math.floor(ctx.sampleRate * secs), buf = ctx.createBuffer(2, n, ctx.sampleRate), pre = Math.floor(ctx.sampleRate * preSecs);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let lp = 0;
      for (let i = pre; i < n; i++) {
        const t = (i - pre) / ctx.sampleRate, k = .55 - .45 * Math.min(1, t / secs);   // brighter early, duller late
        lp += k * ((Math.random() * 2 - 1) - lp);
        d[i] = lp * Math.exp(-t / tau) * .6;
      }
    }
    return buf;
  }
  // Four seconds of noise to loop: white, pink (softer, like wind) or brown (a rumble).
  function noiseBuf(ctx, kind) {
    const n = ctx.sampleRate * 4, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, br = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'white') d[i] = w * .5;
      else if (kind === 'pink') {
        b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852;
        b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926;
      } else { br = (br + .02 * w) / 1.02; d[i] = br * 3.2; }
    }
    // fade the seam so the loop doesn't click
    const f = Math.floor(ctx.sampleRate * .01);
    for (let i = 0; i < f; i++) { const k = i / f; d[n - 1 - i] = d[n - 1 - i] * k + d[i] * (1 - k); }
    return buf;
  }
  function use(ctx) {
    const m = build(ctx);
    S.ctx = ctx; S.bus = m.bus; S.verb = m.verb; S.verbM = m.verbM; S.noise = m.noise;
  }

  // ------------------------------------------------------------------ building blocks
  S.now = () => S.ctx.currentTime;
  // where a sound sits: panned by its side of her, quieter with distance
  S.where = (x, y, reach = 150) => {
    const lx = witch.x, ly = witch.y - 8, d = Math.hypot(x - lx, (y - ly) * 1.2);
    return {pan: clamp((x - lx) / 110, -1, 1) * .75, vol: clamp(1 - (d - 24) / reach, 0, 1) ** 1.6};
  };
  // the end of a voice's chain: its pan, its bus, and a little of it to the room
  S.dist = null;                                        // 'far' while a far-off call is being made (ambience.js)
  S.out = (node, {bus = 'sfx', pan = 0, send = 0} = {}) => {
    if (S.dist && bus === 'out') { bus = S.dist; send = Math.max(send, .5); }
    let last = node;
    if (pan && S.ctx.createStereoPanner) { const p = S.ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); last.connect(p); last = p; }
    last.connect(S.bus[bus]);
    if (send) { const g = S.ctx.createGain(); g.gain.value = send; last.connect(g).connect(S.verb); }
    return last;
  };
  // an envelope: up to peak in a, down to nothing over d (exponential, like a struck thing)
  S.trim = 1;                                           // sfx.js's per-sound balance, while a sound is being made
  S.env = (g, t, a, peak, d, hold = 0) => {
    peak *= S.trim;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    if (hold) g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + d);
    g.gain.setValueAtTime(0, t + a + hold + d + .01);
    return t + a + hold + d + .02;
  };
  const busy = () => S.voices > 48;
  const done = (src, end) => { S.voices++; src.onended = () => { S.voices--; }; src.stop(end); };
  // A pitched voice. f can glide (f → f2 over glide secs); vib adds a wobble.
  S.tone = ({f, f2, glide = .05, type = 'sine', t = S.now(), a = .005, d = .3, hold = 0, peak = .2, bus, pan, send, lp, q, vib, vibHz = 5.5, detune = 0}) => {
    if (!S.live || busy()) return;
    const o = S.ctx.createOscillator(), g = S.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide);
    if (vib) { const l = S.ctx.createOscillator(), lg = S.ctx.createGain(); l.frequency.value = vibHz; lg.gain.value = f * vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + a + hold + d + .05); }
    let head = o;
    if (lp) { const fl = S.ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; fl.Q.value = q || .7; head.connect(fl); head = fl; }
    head.connect(g);
    const end = S.env(g, t, a, peak, d, hold);
    S.out(g, {bus, pan, send});
    o.start(t); done(o, end);
    return o;
  };
  // A puff of noise through a filter: steps, splashes, rustles, crackles.
  // sweep moves the filter (f → f2 over the sound).
  S.hiss = ({kind = 'white', t = S.now(), a = .003, d = .1, hold = 0, peak = .2, type = 'bandpass', f = 2000, f2, q = 1, bus, pan, send, rate = 1}) => {
    if (!S.live || busy()) return;
    const src = S.ctx.createBufferSource(), fl = S.ctx.createBiquadFilter(), g = S.ctx.createGain();
    src.buffer = S.noise[kind]; src.playbackRate.value = rate;
    fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + hold + d);
    src.connect(fl).connect(g);
    const end = S.env(g, t, a, peak, d, hold);
    S.out(g, {bus, pan, send});
    src.start(t, Math.random() * 3.5); done(src, end);
    return src;
  };
  // A looping bed of filtered noise with its own gain, for the ambience to steer.
  // buf: a texture of its own (ambience.js makes brooks, leaves and rain that way) in place of plain noise.
  // lp: a second, gentle lowpass on top, so a bed's top end falls away instead of hissing.
  S.bed = ({kind = 'pink', buf, type = 'bandpass', f = 800, q = .7, lp, bus = 'amb', rate = 1, pan = true}) => {
    const src = S.ctx.createBufferSource(), fl = S.ctx.createBiquadFilter(), g = S.ctx.createGain();
    src.buffer = buf || S.noise[kind]; src.loop = true; src.playbackRate.value = rate;
    fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.value = 0;
    if (lp) { const l = S.ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lp; l.Q.value = .5; src.connect(fl).connect(l).connect(g); }
    else src.connect(fl).connect(g);
    let p = null;
    if (pan && S.ctx.createStereoPanner) { p = S.ctx.createStereoPanner(); g.connect(p).connect(S.bus[bus]); } else g.connect(S.bus[bus]);
    src.start(S.now(), Math.random() * (src.buffer.duration - .5));
    return {src, fl, g, p, stop() { try { src.stop(); } catch {} g.disconnect(); }};
  };
  // steer an AudioParam smoothly toward v
  S.glide = (param, v, secs = .25) => { if (S.live) param.setTargetAtTime(v, S.now(), secs); };
  S.midi = n => 440 * 2 ** ((n - 69) / 12);

  // Run fn once the sound has started (it builds what needs an AudioContext).
  S.ready = fn => { S.hooks.push(fn); if (S.live) fn(); };
  // Called every frame with dt while sound is live (ambience, music, steps).
  S.tick = fn => S.tickers.push(fn);

  // ------------------------------------------------------------------ on, off, and the button
  function apply() {
    button.dataset.mode = S.mode;
    button.setAttribute('aria-pressed', String(S.mode !== 'off'));
    const name = {all: 'Music and sounds on', sounds: 'Sounds on, music off', off: 'Quiet'}[S.mode];
    button.title = name; button.setAttribute('aria-label', name);
    if (!S.ctx) return;
    const play = S.mode !== 'off' && !document.hidden && !Store.asleep;
    S.glide(S.bus.master.gain, play ? 1 : 0, .05);
    S.glide(S.bus.music.gain, S.mode === 'all' ? LEVEL.music : 0, .3);
    if (play) { if (S.ctx.state !== 'running') S.ctx.resume().catch(() => {}); }
    else setTimeout(() => { if (S.mode === 'off' || document.hidden || Store.asleep) S.ctx.suspend().catch(() => {}); }, 120);
  }
  function unlock() {
    if (S.mode === 'off' || document.hidden || Store.asleep || S.ctx?.state === 'running') return;
    if (!S.ctx) {
      try { use(new Ctx({latencyHint: 'playback'})); }
      catch { S.ctx = null; S.mode = 'off'; button.hidden = true; return; }
      S.live = true;
      for (const fn of S.hooks) fn();
    }
    apply();
  }
  S.unlock = unlock;
  apply();
  document.addEventListener('visibilitychange', apply);
  addEventListener('eb-asleep', apply);
  let sayTimer = 0;
  button.addEventListener('click', () => {
    S.mode = MODES[(MODES.indexOf(S.mode) + 1) % 3];
    try { localStorage.setItem(KEY, S.mode); } catch {}
    if (S.mode !== 'off' && !S.ctx) unlock(); else apply();
    const say = $('#sound-say');                      // a word under the button: which one is this?
    say.textContent = {all: 'Music and sounds', sounds: 'Sounds only', off: 'Quiet'}[S.mode];
    say.classList.remove('hide');
    clearTimeout(sayTimer); sayTimer = setTimeout(() => say.classList.add('hide'), 1400);
  });
  stage.addEventListener('pointerup', e => { if (!button.contains(e.target)) unlock(); });
  addEventListener('keydown', unlock);
  // the button chime, on anything you press
  stage.addEventListener('click', e => {
    if (button.contains(e.target)) return;
    unlock();
    if (S.live && S.mode !== 'off' && e.target.closest('button, #clock, #purse, .pick') && !e.target.closest('#keys')) {
      S.tone({f: S.midi(79), d: .14, peak: .05, send: .1});
      S.tone({f: S.midi(86), t: S.now() + .04, d: .11, peak: .02, send: .1});
    }
  }, true);

  // A few syllables as each line appears: the speaker's own little voice.
  // The full text is there at once for screen readers and quick tappers.
  let lastLine = -1;
  S.voiceOf = () => [74, 76, 78, 81];
  const voice = new MutationObserver(([change]) => {
    if (!S.live || S.mode === 'off' || document.hidden || S.now() - lastLine < .32) return;
    const text = change.target.textContent.trim();
    if (!text) return;
    lastLine = S.now();
    const notes = S.voiceOf(change.target);
    for (let i = 0; i < Math.min(4, Math.ceil(text.length / 12)); i++) {
      S.tone({f: S.midi(notes[text.charCodeAt(i) % notes.length]), t: lastLine + i * .082, d: .105, peak: .023});
    }
  });
  for (const id of ['#story-text', '#talk-line', '#bubble-text']) voice.observe($(id), {childList: true});

  // For the checks: render fn into a buffer offline, through the same code.
  S.render = async (secs, fn) => {
    const keep = {ctx: S.ctx, bus: S.bus, verb: S.verb, verbM: S.verbM, noise: S.noise, live: S.live, voices: S.voices};
    const off = new OfflineAudioContext(2, Math.ceil(44100 * secs), 44100);
    use(off); S.bus.master.gain.value = 1; S.live = true; S.voices = 0;
    try { await fn(); } finally { Object.assign(S, keep); }
    return off.startRendering();
  };
  return S;
})();
// once a frame, the ambience, the music and the steps get their turn
{
  const _frame = frame;
  frame = function (dt) {
    _frame(dt);
    if (SND.live && SND.mode !== 'off') for (const f of SND.tickers) { try { f(dt); } catch (e) { console.error(e); } }
  };
}
window.EB.sound = () => ({mode: SND.mode, live: SND.live, state: SND.ctx?.state, voices: SND.voices});
