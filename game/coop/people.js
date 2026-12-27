'use strict';
// The other one. Where they are and what they're doing comes from their phone six times a
// second while they move, once when they stop, and now and then so we know they're still
// there. It's only a picture: it can't give anything, and it isn't written down anywhere.
//
// Who it is comes from the channel it came on, never from what it says. Each phone has its
// own walking, its own camera and its own cards; nothing here moves anybody but the picture.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people = {};
  const DIRS = ['down', 'side', 'up'], RATE = 1000 / 6, STILL = 4000, LOST = 13, DELAY = 230, FAR = 70;
  // him: the other one, whichever of them that is. a: 0 gone … 1 here
  const him = O.him = {x: 0, y: 0, dir: 'down', flip: false, moving: false, anim: 'down_idle', fi: 0, ft: 0, path: [], a: 0, here: false, at: -1e9, v: 0, does: null, still: 0};
  let samples = [], seq = 0, gen = 0, base = null;

  // ---------------------------------------------------------------- mine, out
  let n = 0, sentAt = 0, last = '';
  O.does = {};                                                              // what I'm up to, for the other phone to draw: {sit: 1}, {bed: 6, how: 'water'}…
  function pose() {
    const p = {n: ++n, g: W.gen, z: 'home', t: Math.round(performance.now()), x: Math.round(witch.x * 10) / 10, y: Math.round(witch.y * 10) / 10, d: DIRS.indexOf(witch.dir), f: witch.flip ? 1 : 0, m: witch.moving ? 1 : 0};
    for (const k in O.does) if (O.does[k] != null) p[k] = O.does[k];
    return p;
  }
  O.say = force => {
    if (!W.live() || document.hidden || !Z) return;
    const now = performance.now(), key = `${witch.moving}${witch.moving ? '' : [witch.dir, witch.flip, Math.round(witch.x), Math.round(witch.y)]}${JSON.stringify(O.does)}`;
    if (!force && !(key !== last ? now - sentAt > (witch.moving ? RATE : 60) : now - sentAt > (witch.moving ? RATE : STILL))) return;
    last = key; sentAt = now; O.sent = (O.sent || 0) + 1;
    E.net.sendPose(pose());
  };
  O.note = m => { if (W.live()) E.net.sendNote({...m, g: W.gen}); };

  // ---------------------------------------------------------------- theirs, in
  // is it from them as they are now, and not from a phone they've since put down?
  const fresh = g => { if (g < gen) return false; if (g > gen) { gen = g; seq = 0; samples = []; base = null; } return true; };
  E.on('gen', g => { if (g > gen) fresh(g); });
  E.on('snap', s => { if (s.other && s.other.gen > gen) fresh(s.other.gen); });
  E.on('pose', (p, seat) => {
    if (seat !== E.other || !p || !(p.n > 0) || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !fresh(p.g) || p.n <= seq) return;      // late, or not theirs to say
    seq = p.n;
    const now = performance.now(), lag = now - p.t;
    base = base === null || Math.abs(lag - base) > 4000 ? lag : Math.min(lag, base + .6);                  // the quickest one's taken lately: what the others are measured by
    if (p.z !== 'home') { gone(); return; }
    const s = {t: p.t, x: p.x, y: p.y, d: DIRS[p.d] || 'down', f: !!p.f, m: !!p.m, p}, was = samples[samples.length - 1];
    if (!him.here || (was && Math.hypot(was.x - s.x, was.y - s.y) > FAR)) { samples = [s]; Object.assign(him, {x: s.x, y: s.y, dir: s.d, flip: s.f}); if (!him.here) came(); }
    else { samples.push(s); if (samples.length > 12) samples.shift(); }
    him.at = G.t; him.did = p;
  });
  let cameAt = -1e9;
  function came() { him.here = true; if (G.t - cameAt > 40) E.emit('came'); cameAt = G.t; E.emit('back'); chip(); O.say(true); }                       // (and they get where I am straight back)
  function gone() { if (!him.here) return; him.here = false; him.moving = false; him.does = null; samples = []; cameAt = G.t; E.emit('went'); chip(); }
  O.gone = gone;
  E.on('there', ids => { if (!ids.length) { him.out = G.t; } else him.out = 0; });
  E.on('state', s => { if (s !== 'live') { gone(); him.a = 0; } });
  E.on('joined', () => { seq = 0; samples = []; base = null; last = ''; });
  for (const e of ['hidden', 'leaving']) E.on(e, () => { if (W.on && !W.left) E.net.sendNote({k: 'bye', g: W.gen}); });
  for (const e of ['shown', 'speaking']) E.on(e, () => { last = ''; });         // (say where I am as soon as there's a line to say it on)

  // between what's been heard, a quarter of a second behind: so a late one never makes them jump
  function follow(dt) {
    him.a += ((him.here ? 1 : 0) - him.a) * Math.min(1, dt * 7);
    if (!him.here) { if (him.a < .02) him.a = 0; return; }
    if (G.t - him.at > LOST || (him.out && G.t - him.out > 3 && G.t - him.at > 3)) { gone(); return; }
    const t = performance.now() - (base || 0) - DELAY;
    while (samples.length > 2 && samples[1].t <= t) samples.shift();
    const a = samples[0], b = samples[1];
    if (!a) return;
    let x = a.x, y = a.y, s = a;
    if (b) { const k = clamp((t - a.t) / Math.max(1, b.t - a.t), 0, 1); x += (b.x - a.x) * k; y += (b.y - a.y) * k; if (k > .5 || b.m) s = b; if (k >= 1) samples.shift(); }
    const d = Math.hypot(x - him.x, y - him.y);
    him.v = him.v * .7 + (dt ? d / dt : 0) * .3;
    him.moving = d > .05 || (a.m && !b && t - a.t < 260);
    him.x = x; him.y = y;
    if (him.moving && d > .05) faceToward(him, x - (him.px ?? x), y - (him.py ?? y)); else if (!him.moving && G.t > (him.turnTill || 0)) { him.dir = s.d; him.flip = s.f; }
    him.px = x; him.py = y;
    him.still = him.moving ? 0 : him.still + dt;
    him.does = s.p;
    him.sit = s.p.sit != null;
    const anim = `${him.dir}_${him.moving ? 'walk' : 'idle'}`, A = D.anims[anim], pace = him.moving ? 42 / Math.max(24, him.v) : 1;
    animate(him, anim, A.frames.length, i => (Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms) * pace, dt);
  }
  S.things.push(items => { if (him.a > 0) items.push([him.y + (him.sort || 0) - .1, () => S.person(E.other, him, him.a)]); });
  S.lively.push(() => him.here && (him.moving || G.t - him.at < .4) && onView(him, 40), () => EMOTES.some(e => e.until > G.t));
  const onView = (a, m = 0) => a.x > cam.x - m && a.x < cam.x + VW + m && a.y > cam.y - m && a.y - 50 < cam.y + VH + m;
  O.behind = [];
  O.near = r => him.here && Math.hypot(him.x - witch.x, him.y - witch.y) < r;
  O.onView = () => him.here && onView(him);

  // ---------------------------------------------------------------- a wave, a heart: over their head, in the game's own pixels
  const HAND = ['..k.k.k..', '.kWkWkWk.', '.kWkWkWk.', 'kkWWWWWk.', 'kWkWWWWk.', 'kWWWWWWk.', '.kWWWWWk.', '..kWWWk..', '...kkk...'];
  const HEART = ['.........', '..kk.kk..', '.kpPkppk.', '.kPpppPk.', '.kpppppk.', '..kpppk..', '...kpk...', '....k....', '.........'];
  const PINK = {k: '#3b1d3a', W: '#ffe2c8', p: '#f47494', P: '#ffb3c6'};
  const EMOTES = [];
  const emote = (who, what) => { for (const e of EMOTES) if (e.who === who) e.until = 0; EMOTES.push({who, what, t: G.t, until: G.t + 2.2}); };
  S.overs.push(() => {
    for (let i = EMOTES.length - 1; i >= 0; i--) {
      const e = EMOTES[i], age = G.t - e.t, left = e.until - G.t;
      if (left <= 0) { EMOTES.splice(i, 1); continue; }
      const pop = age < .07 ? 3 : age < .14 ? -1 : 0, wag = e.what === 'wave' && !quietMotion.matches && Math.floor(age * 6) % 2 ? 1 : 0;
      const x = q(e.who.x) - 6, y = q(e.who.y) - 62 + pop;
      ctx.globalAlpha = left < .2 ? left / .2 : 1;
      ballPix(BALL_BUBBLE, x, y); ballPix(e.what === 'wave' ? HAND : HEART, x + 2 + wag, y + 1, false, PINK);
      ctx.globalAlpha = 1;
    }
  });
  const heard = a => { if (SND.ctx) FX.pat({x: a.x, y: a.y}); };                       // (there's no sound till the first tap)
  const turn = (a, b) => { if (!a.moving && !a.sit) { faceToward(a, b.x - a.x, b.y - a.y); if (a === him) a.turnTill = G.t + 2; } };
  O.wave = (what = 'wave') => {
    if (!W.live()) { S.away(); return; }
    turn(witch, him); emote(witch, what); O.note({k: what});
    if (what === 'heart') hearts.push({x: witch.x, y: witch.y - 58, t: G.t});
    heard(witch);
  };
  O.come = () => { if (!W.live()) { S.away(); return; } emote(witch, 'wave'); O.note({k: 'come', x: Math.round(witch.x), y: Math.round(witch.y)}); };
  E.on('note', (m, seat) => {
    if (seat !== E.other || !m || !fresh(m.g)) return;
    const them = name();
    if (m.k === 'bye') { gone(); return; }
    if (m.k === 'wave' || m.k === 'heart') {
      emote(him, m.k); turn(him, witch); heard(him);
      if (m.k === 'heart') hearts.push({x: him.x, y: him.y - 58, t: G.t});
      if (O.onView()) { if (!S.chipped() || S.chipped() === 'ball') S.chip('back', () => O.onView() && [him.x, him.y - 66], [[m.k === 'wave' ? 'Wave back' : 'Send one back', () => O.wave(m.k)]], 6); }
      else offer(m.k === 'wave' ? `${them} waved` : `${them} sent you a heart`, null);
    }
    if (m.k === 'come' && Number.isFinite(m.x) && Number.isFinite(m.y)) offer(`${them} found something`, () => O.point(m.x, m.y, `${them}’s spot`));
    if (m.k === 'pat') { const a = m.dog === 'grey' ? pup : tag; if (a && E.parts.dogs) E.parts.dogs.pat(a, true); }
    E.emit('noted', m);
  });
  const name = () => E.name(E.other);

  // ---------------------------------------------------------------- tapping them
  S.tap(10, (x, y) => {
    if (him.a < .5 || Math.abs(x - him.x) > 11 || y < him.y - 50 || y > him.y + 5) return false;
    if (y > him.y - 24 && O.behind.some(f => f(x, y))) return false;          // (they're standing in front of something that wants doing: their top half's them, the rest is that)
    const there = () => O.onView() && [him.x, him.y - 60];
    S.unchip(); S.chip('them', there, [['Wave', () => O.wave()], ['♥', () => O.wave('heart')], ['Come see this', () => O.come()]], 7);
    return true;
  });

  // ---------------------------------------------------------------- who's here, up by the clock; and the way to them, if she wants it
  const who = document.createElement('button'); who.type = 'button'; who.id = 'eb-who'; who.className = 'panel'; $('#clock').insertAdjacentElement('afterend', who);
  function chip() { who.innerHTML = `<i class="${him.here ? 'on' : ''}"></i>${E.esc(name())}`; who.setAttribute('aria-label', him.here ? `${name()} is here. Tap to see where.` : `${name()} isn’t here just now`); }
  E.on('snap', chip);
  who.addEventListener('click', () => {
    if (him.here) { if (MARK && MARK.who) unpoint(); else if (O.onView()) O.wave(); else O.point(null, null, name()); return; }
    offer(`${name()} isn’t here just now`, null);
  });

  // a small arrow at the edge of the picture. Nobody's moved, and a tap on it puts it away
  const arrow = document.createElement('button'); arrow.type = 'button'; arrow.id = 'eb-arrow'; arrow.className = 'hide';
  arrow.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 5 L21 12 L4 19 Z" fill="#ffd257" stroke="#492c41" stroke-width="2.4" stroke-linejoin="round"/></svg><span></span>';
  stage.appendChild(arrow);
  let MARK = null;
  // x null: to them, wherever they get to
  O.point = (x, y, label) => { MARK = {x, y, who: x === null, label, t: G.t}; arrow.querySelector('span').textContent = label; arrow.setAttribute('aria-label', `The way to ${label}. Tap to put it away.`); show(arrow, true); };
  const unpoint = O.unpoint = () => { MARK = null; show(arrow, false); };
  O.pointing = () => MARK;
  arrow.addEventListener('click', unpoint);
  function placeArrow() {
    if (!MARK) return;
    if (MARK.who && !him.here) { unpoint(); return; }
    const x = MARK.who ? him.x : MARK.x, y = (MARK.who ? him.y : MARK.y) - 20, d = Math.hypot(x - witch.x, y + 20 - witch.y);
    if (d < 34 || G.t - MARK.t > 90) { unpoint(); return; }
    const px = (x - cam.x) * PXK(), py = (y - cam.y) * PXK(), top = 100 + VIEW.st, low = VIEW.h - 118 - VIEW.sb, inside = px > 30 && px < VIEW.w - 30 && py > top && py < low;
    const cx = VIEW.w / 2, cy = (top + low) / 2, a = Math.atan2(py - cy, px - cx), k = Math.min(Math.abs((VIEW.w / 2 - 46) / (Math.cos(a) || 1e-6)), Math.abs(((low - top) / 2) / (Math.sin(a) || 1e-6)));
    const [ax, ay] = inside ? [px, py - 44] : [cx + Math.cos(a) * k, cy + Math.sin(a) * k];
    arrow.style.left = clamp(ax, 40, VIEW.w - 40) + 'px'; arrow.style.top = ay + 'px';
    arrow.firstChild.style.transform = `rotate(${inside ? 90 : a * 180 / Math.PI}deg)`;
  }

  // a line from the other one, that waits a little and then goes. show: what "Show me" does, if there's anything to show
  const note = document.createElement('div'); note.id = 'eb-note'; note.className = 'panel hide'; note.setAttribute('role', 'status'); stage.appendChild(note);
  let NOTE = null;
  // One note at a time, and none of them lost: the next waits its turn. (Only "he's here" gives way: there's his name at the top as well.)
  const turns = [];
  const offer = O.offer = (text, show_, secs = 9, no = null, hello = false) => {
    if (NOTE && text !== NOTE.text && !(NOTE.hello && !hello)) {              // (the same words again are about something newer: they take its place)
      const same = turns.findIndex(t => t[0] === text); turns.splice(same < 0 ? turns.length : same, 1, [text, show_, secs, no, hello]); return;
    }
    note.innerHTML = `<span>${E.esc(text)}</span>${show_ ? '<button type="button" class="btn go">Show me</button>' : ''}<button type="button" class="x" aria-label="Put away">✕</button>`;
    NOTE = {text, until: G.t + (show_ ? secs : 4), hello: hello ? G.t + 1.5 : 0};
    if (show_) note.querySelector('.go').addEventListener('click', () => { unoffer(); show_(); });
    note.querySelector('.x').addEventListener('click', () => { unoffer(); if (no) no(); });
    show(note, true);
  };
  const unoffer = () => {
    NOTE = null; show(note, false);
    let t; while (!NOTE && (t = turns.shift())) if (!t[4] || (him.here && !O.onView())) offer(...t);
  };
  E.on('came', () => { offer(`${name()}’s here`, O.onView() ? null : () => O.point(null, null, name()), 9, null, true); });

  S.ticks.push(dt => {
    follow(dt); O.say(); placeArrow();
    if (NOTE && (G.t > NOTE.until || (NOTE.hello && G.t > NOTE.hello && O.onView()))) unoffer();      // (no telling her he’s here once she can see it)
  });
  O.count = () => ({samples: samples.length, seq, gen});
})();
