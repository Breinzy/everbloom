'use strict';
// An original 16-bar music-box waltz. Schedule a little ahead on the audio
// clock so the tempo stays steady when the game is drawing a busy forest.
(() => {
  const button = $('#sound'), Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) { button.hidden = true; return; }
  const key = 'everbloom.sound';
  let enabled = true, audio, volume, timer, next = 0, tick = 0;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  const chords = [
    [50,57,66], [47,54,62], [43,50,59], [45,52,61],
    [50,57,66], [42,49,57], [43,50,59], [45,52,62],
    [47,54,62], [42,49,57], [43,50,59], [50,57,66],
    [40,47,55], [45,52,61], [50,57,66], [50,57,62],
  ];
  // Melody in eighth notes. Zero leaves the last chime ringing.
  const tune = [
    [74,0,0,69,71,0], [66,0,0,0,0,0], [67,0,71,0,74,0], [73,0,0,69,0,0],
    [66,0,69,0,76,0], [73,0,0,0,69,0], [71,0,0,67,69,71], [69,0,0,0,0,0],
    [71,0,74,0,78,0], [76,0,73,0,69,0], [67,0,0,71,74,0], [69,0,0,0,0,0],
    [67,0,71,0,76,0], [73,0,0,69,71,73], [74,0,0,0,0,0], [0,0,0,0,0,0],
  ];
  function tone(note, at, level, length, ratio = 1) {
    const osc = audio.createOscillator(), env = audio.createGain();
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12) * ratio;
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at + .012);
    env.gain.exponentialRampToValueAtTime(.00001, at + length);
    osc.connect(env).connect(volume);
    osc.start(at); osc.stop(at + length);
  }
  function schedule() {
    if (next <= audio.currentTime) next = audio.currentTime + .02;
    while (next < audio.currentTime + .4) {
      const bar = Math.floor(tick / 6), beat = tick % 6, note = tune[bar][beat];
      if (beat % 2 === 0) tone(chords[bar][beat / 2], next, beat ? .038 : .06, 2.6);
      if (note) {
        tone(note, next, .052, 2.2);
        tone(note, next, .009, .48, 2.006);
        tone(note, next, .003, .16, 3.97);
      }
      tick = (tick + 1) % (tune.length * 6);
      next += 60 / 152;
    }
  }
  function sync() {
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Mute music and sounds' : 'Play music and sounds';
    if (!audio) return;
    const play = enabled && !document.hidden;
    volume.gain.setTargetAtTime(play ? .72 : 0, audio.currentTime, .015);
    if (play) {
      if (audio.state !== 'running') audio.resume().catch(() => {});
      if (!timer) { schedule(); timer = setInterval(schedule, 120); }
    } else {
      clearInterval(timer); timer = null;
      audio.suspend().catch(() => {});
    }
  }
  // iOS requires a user gesture. A later gesture can also resume an
  // interrupted context after a call or a trip to the lock screen.
  function unlock() {
    if (!enabled || document.hidden || audio?.state === 'running') return;
    if (!audio) {
      try {
        audio = new Audio();
        volume = audio.createGain();
        volume.gain.value = 0;
        volume.connect(audio.destination);
      } catch { audio = null; enabled = false; button.hidden = true; return; }
    }
    sync();
  }
  sync();
  document.addEventListener('visibilitychange', sync);
  button.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
    if (enabled && !audio) unlock();
    else sync();
  });
  stage.addEventListener('pointerup', e => { if (!button.contains(e.target)) unlock(); });
  stage.addEventListener('click', e => {
    if (button.contains(e.target)) return;
    unlock();
    if (enabled && audio && e.target.closest('button, #clock, #purse, .pick')) {
      tone(79, audio.currentTime, .046, .14);
      tone(86, audio.currentTime + .04, .018, .11);
    }
  }, true);
  // A few syllables as each line appears. Keep the full text available
  // immediately to screen readers and to players who tap ahead.
  let lastLine = -1;
  const voice = new MutationObserver(([change]) => {
    if (!enabled || !audio || document.hidden || audio.currentTime - lastLine < .32) return;
    const text = change.target.textContent.trim();
    if (!text) return;
    lastLine = audio.currentTime;
    for (let i = 0; i < Math.min(4, Math.ceil(text.length / 12)); i++) {
      tone([74,76,78,81][text.charCodeAt(i) % 4], lastLine + i * .082, .023, .105);
    }
  });
  for (const id of ['#story-text', '#talk-line', '#bubble-text']) voice.observe($(id), {childList: true});
})();
