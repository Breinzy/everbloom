'use strict';
// Fishing together at the spot you made. A tap on the water: down onto the nearest free
// cushion, and in goes the line. Each phone looks after its own: the other one's rod, float
// and fish are drawn from what they say they're doing, and never ask anything of you.
//
// Nothing here is timed. A bite waits for a tap, each tap reels a bit further, and there's a
// button that does the lot. What's on the line, whose idea it was and what goes in the book
// are the ranch's to say (supabase/migrations/…_fishing.sql).
(() => {
  const E = window.EBShared, W = E.parts.world, M = E.parts.stage, O = E.parts.people, K = E.parts.dogs, L = E.parts.pond, B = E.parts.book, F = E.parts.fishing = {me: null, landed: 0};
  const KINDS = F.kinds = ['goldfish', 'bluegill', 'carp'], RIPPLES = F.ripples = {reeds: {at: [660, 472], fish: 'goldfish'}, open: {at: [703, 475], fish: 'bluegill'}}, NEED = 5, FLIGHT = .55;
  const name = s => E.name(s), them = () => name(E.other), fishName = k => FISH[k].name.toLowerCase(), sfx = (k, o) => { if (SND.ctx && sfxOn()) FX[k](o); };
  const him = O.him, theirs = () => him.here && him.sit && him.does && him.does.fish || null, snap = () => W.snap || {};
  const water = (x, y) => !!fishable(x, y);
  const inPond = (x, y) => Math.hypot((x - 685) / 62, (y - 470) / 36) < 1 && water(x, y);

  // ---------------------------------------------------------------- what the other phone's told: which line, where, how far on
  const tell = () => { const c = F.me; O.does.fish = c && {i: c.i, r: c.seat, x: c.x, y: c.y, s: c.s === 'hold' ? 'reel' : c.s, p: Math.round(c.p * 10), ...(c.s === 'land' ? {f: c.r.species, h: c.r.helper ? 1 : 0} : {})}; O.say(true); };
  const set = (c, s) => { c.s = s; c.t0 = G.t; tell(); };
  const ring = (x, y, wait = 0) => rings.push({x, y, t: G.t + wait});

  // ---------------------------------------------------------------- mine
  // as far as the line goes from this cushion, on water
  function reach(i, x, y) {
    const [sx, sy] = L.seats[i], d = Math.hypot(x - sx, y - sy);
    for (let k = Math.min(1, CAST_REACH / d); k > .3; k -= .04) { const px = Math.round(sx + (x - sx) * k), py = Math.round(sy + (y - sy) * k); if (inPond(px, py)) return [px, py]; }
    return null;
  }
  let n = 0;
  const gone = new Set();                                                    // lines brought in that the ranch may not have heard about yet
  // o: {markId} what they pointed out, {spot} a ripple of her own choosing, or neither
  F.cast = (x, y, o = {}) => {
    if (!W.live()) { M.away(); return; }
    if (F.me && !['wait', 'cast'].includes(F.me.s)) return;
    if (!F.me && !o.markId && !o.spot && left()) { F.resume(); return; }
    L.sit(L.nearest(x, y), i => { const at = reach(i, x, y); if (at) begin(i, at, o); else M.say('It won’t reach that far.', 2); });
  };
  async function begin(i, at, o) {
    const c = F.me = {i: ++n, seat: i, x: at[0], y: at[1], p: 0, id: null};
    set(c, 'cast'); sfx('cast');
    const r = await W.act('cast', {rod: i, at, ...(o.markId ? {markId: o.markId} : o.spot ? {spot: o.spot} : {})});
    if (F.me !== c) { if (r.ok) drop(r.cast.id); return; }
    if (!r.ok) { F.me = null; tell(); if (r.code === 'gone') M.say('That one’s swum off. There’ll be another.'); else M.away(); return; }
    c.id = r.cast.id; c.bite = Math.max(G.t, c.t0 + FLIGHT) + (o.markId || o.spot ? 1.3 : 2) + Math.random() * 1.8;
  }
  const drop = id => { gone.add(id); if (W.live()) W.act('drop', {castId: id}); };
  // the line comes in and nothing's lost by it
  const stop = F.stop = () => { const c = F.me; if (!c) return; F.me = null; panel(); ring(c.x, c.y); tell(); if (c.id && !['hold', 'land'].includes(c.s)) drop(c.id); };
  // a line from before: the phone went off with it still in the water
  const left = F.left = () => { const c = snap().cast; return c && !F.me && !gone.has(c.id) ? c : null; };
  F.resume = () => {
    const c = left(); if (!c) return;
    L.sit(c.rod, i => { if (!left()) return; const at = reach(i, c.at[0], c.at[1]) || c.at; F.me = {i: ++n, seat: i, x: at[0], y: at[1], p: 0, id: c.id, bite: G.t + .9}; set(F.me, 'wait'); ring(at[0], at[1]); });
  };
  const hook = () => { const c = F.me; c.p = .08; set(c, 'reel'); sfx('splash', {x: c.x, y: c.y, k: .5}); ring(c.x, c.y); panel(); };
  function pull(by = 1 / NEED) {
    const c = F.me;
    c.p = Math.min(1, c.p + by); c.tug = G.t; ring(c.x, c.y); sfx('reel', {p: c.p, x: c.x, y: c.y}); panel(); tell();
    if (c.p >= .999) land();
  }
  async function land() {
    const c = F.me; c.auto = false; c.s = 'hold'; panel();
    if (!W.live()) { back(c); M.away(); return; }
    const r = await W.act('land', {castId: c.id});
    if (F.me !== c) { if (r.ok) said(r); return; }
    if (r.ok) bring(c, r); else if (r.code === 'unsure') { c.unsure = true; M.away(); } else if (r.code === 'gone') { F.me = null; panel(); tell(); M.say('It slipped off. There’ll be another.'); } else { back(c); M.away(); }
  }
  const back = c => { c.p = 1 - 1 / NEED; c.unsure = false; set(c, 'reel'); panel(); };            // still on the line: one more tap when there's a ranch to tell
  function bring(c, r) { c.r = r; c.from = [c.x + (L.seats[c.seat][0] - c.x) * .3, c.y + 5]; set(c, 'land'); panel(); said(r); moment(c.from, r.helper); }
  E.on('settled', (a, r) => {
    if (a.kind !== 'land') return;
    const c = F.me;
    if (c && c.unsure && c.id === a.castId) { if (r && r.ok) bring(c, r); else if (r) { F.me = null; panel(); tell(); } else back(c); }
    else if (r && r.ok) said(r);
  });
  // what she's told: once, however the answer came
  function said(r) {
    F.landed++;
    const line = r.helper ? `${name(r.helper)} spotted it. You caught it.` : r.first ? 'Our first one! It’s on the pond page.' : 'Hello, you. And back it goes.';
    toast(`${FISH[r.species].name} · ${r.size} cm`, line, 'f_' + r.species);
    if (r.first && SND.ctx && sfxOn()) jingle('fish');
    if (r.all) all();
  }
  const all = () => { setTimeoutGame(() => { toast('That’s all three!', 'There’s a little fish on our lantern now.', 'rod'); for (let i = 0; i < 8; i++) fx.puffs.push({x: 666 + i * 2, y: 500 - (i % 3) * 3, t: G.t + i * .07, c: '#ffd86e'}); }, 3.4); };
  // two of them at it: everybody looks up
  function moment(at, helper) {
    if (!helper) return;
    for (const a of [pup, tag]) if (!a.moving && !a.path.length && M.sees(a.x, a.y, 10)) { a.happy = 2; if (a === pup) hearts.push({x: a.x, y: a.y - 28, t: G.t + .4}); }
    for (const a of [witch, him]) if (a === witch || him.here) hearts.push({x: a.x, y: a.y - 50, t: G.t + .5});
  }
  E.on('event', ev => {
    if (ev.kind !== 'catch' || ev.seat === E.seat) return;
    const d = ev.data, mine = d.helper === E.seat;
    if (mine) toast(`${FISH[ev.subject].name} · ${d.size} cm`, `You spotted it. ${name(ev.seat)} caught it.`, 'f_' + ev.subject);
    else if (d.first) toast(`${name(ev.seat)} caught ${/^[aeiou]/.test(fishName(ev.subject)) ? 'an' : 'a'} ${fishName(ev.subject)}`, 'Our first one!', 'f_' + ev.subject);
    if (mine) moment([him.x, him.y], ev.seat);
    if (d.all) all();
  });

  // ---------------------------------------------------------------- the panel while there's one on
  const el = document.createElement('div'); el.id = 'eb-reel'; el.className = 'panel hide'; el.setAttribute('role', 'status');
  el.innerHTML = '<b>Fish on!</b><small></small><div class="meter"><div></div></div><div class="row"><button type="button" class="btn ghost" data-r="stop">Let it go</button><button type="button" class="btn" data-r="auto">Reel it in</button></div>';
  stage.appendChild(el);
  el.addEventListener('click', e => { const b = e.target.closest('[data-r]'), c = F.me; if (!b || !c || c.s !== 'reel') return; if (b.dataset.r === 'stop') stop(); else c.auto = true; });
  function panel() {
    const c = F.me, on = !!c && (c.s === 'reel' || (c.s === 'hold' && c.unsure));
    show(el, on); if (!on) return;
    el.querySelector('small').textContent = c.unsure ? 'Just getting back to the ranch. It’s still on the line.' : 'Tap to reel it in. There’s no hurry.';
    el.querySelector('.meter div').style.width = Math.round(c.p * 100) + '%';
    for (const b of el.querySelectorAll('button')) b.disabled = !!c.unsure;
  }

  let ringAt = 0;
  M.ticks.push(dt => {
    hear(dt);
    const c = F.me;
    if (c) {
      if (!witch.sit && c.s !== 'land') { stop(); return; }
      if (c.s === 'cast' && G.t - c.t0 > FLIGHT) { set(c, 'wait'); ring(c.x, c.y); sfx('plop', {x: c.x, y: c.y}); }
      if (c.s === 'wait' && c.id && G.t > c.bite) { set(c, 'bite'); ring(c.x, c.y); ring(c.x, c.y, .2); sfx('bite', {x: c.x, y: c.y}); }
      if (c.s === 'bite' && G.t > ringAt) { ringAt = G.t + 1.1; ring(c.x, c.y); }
      if (c.s === 'reel' && c.auto) { if (G.t - (c.tug || 0) > .2) pull(); }
      if (c.s === 'land' && G.t - c.t0 > times(!!c.r.helper).end) { F.me = null; tell(); }
      if (!F.me) panel();
    }
  });
  E.on('entered', () => { F.me = null; O.does.fish = null; panel(); });

  // ---------------------------------------------------------------- theirs: from what they last said, and smooth in between
  let T = null;
  F.theirs = () => T;
  function hear(dt) {
    const f = theirs();
    if (!f || !L.seats[f.r] || !Number.isFinite(f.x) || !Number.isFinite(f.y)) { T = null; return; }
    if (!T || T.i !== f.i) { T = {i: f.i, seat: f.r, x: f.x, y: f.y, p: 0, s: null}; }
    if (T.s !== f.s) {
      T.s = f.s; T.t0 = G.t;
      if (f.s === 'land') { T.r = {species: FISH[f.f] ? f.f : 'goldfish', helper: !!f.h}; T.from = [T.x + (L.seats[T.seat][0] - T.x) * .3, T.y + 5]; }
      if (f.s !== 'cast') ring(T.x, T.y);
    }
    T.p += (clamp(f.p / 10, 0, 1) - T.p) * Math.min(1, dt * 6);
  }
  L.rodOut = i => (!!F.me && F.me.seat === i) || (!!T && T.seat === i);

  // ---------------------------------------------------------------- one line, whoever's: rod, line, float, and the fish
  const LINE = () => Math.min(.5, 2 / S);                                   // (as fine as this phone paints)
  const side = i => i ? 1 : -1;
  const hand = c => [L.seats[c.seat][0] + side(c.seat) * 8, L.seats[c.seat][1] - 13];
  function tip(c) {
    const [x, y] = L.seats[c.seat], s = side(c.seat); let bend = 0;
    if (c.s === 'reel' || c.s === 'hold') bend = 3 + Math.sin(G.t * 14) * 1.2; else if (c.s === 'bite') bend = 2;
    else if (c.s === 'cast') bend = -Math.sin(Math.min(1, (G.t - c.t0) / FLIGHT * 1.8) * Math.PI) * 6;
    return [x + s * 13, y - 39 + bend];
  }
  function rod(c) {
    const [hx, hy] = hand(c), [tx, ty] = tip(c), m = Math.max(Math.abs(tx - hx), Math.abs(ty - hy));
    for (let i = 0; i <= m; i++) { const k = i / m; dot(hx + (tx - hx) * k, hy + (ty - hy) * k, k < .25 ? '#d9b07a' : k < .3 ? '#8a90a6' : '#8b5a3c'); }
  }
  function line(c) {
    if (c.s === 'land') { leap(c); return; }
    const [tx, ty] = tip(c), near = [c.x + (L.seats[c.seat][0] - c.x) * .3, c.y + 5]; let bx = c.x, by = c.y, dip = Math.sin(G.t * 2.6 + c.seat) * .5;
    if (c.s === 'cast') { const k = Math.min(1, (G.t - c.t0) / FLIGHT); bx = tx + (c.x - tx) * k; by = ty + (c.y - ty) * k - Math.sin(k * Math.PI) * 18; }
    if (c.s === 'reel' || c.s === 'hold') { bx += (near[0] - bx) * c.p; by += (near[1] - by) * c.p; dip = 2 + Math.sin(G.t * 16) * .8; }
    if (c.s === 'bite') dip = 3 + Math.sin(G.t * 14);
    const taut = c.s === 'bite' || c.s === 'reel' || c.s === 'hold', mx = (tx + bx) / 2, my = Math.max(ty, by) + (taut ? 1 : 6), m = Math.ceil(Math.hypot(bx - tx, by - ty) / 1.2);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i <= m; i++) { const k = i / m; ctx.fillRect(q((1 - k) * (1 - k) * tx + 2 * (1 - k) * k * mx + k * k * bx), q((1 - k) * (1 - k) * ty + 2 * (1 - k) * k * my + k * k * by), LINE(), LINE()); }
    const fx_ = Math.round(bx), fy = Math.round(by + dip);
    if (c.s !== 'cast') { pix(bx - 2, by + 1, '#def4f8'); pix(bx + 2, by + 1, '#def4f8'); }
    (dip >= 2.5 ? ['.k.', 'krk'] : ['.k.', 'krk', 'kwk', '.k.']).forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') pix(fx_ - 1 + i, fy - 3 + j, ch === 'k' ? '#3b1d3a' : ch === 'r' ? '#e84858' : '#fff8f0'); }));
    if (c.s === 'bite') drawBang(Math.round(L.seats[c.seat][0]), Math.round(L.seats[c.seat][1]) - 49 + (quietMotion.matches ? 0 : Math.round(Math.abs(Math.sin(G.t * 4)) * -2)));
  }
  // out of the water, held up to be looked at, and home again. If somebody spotted it: a hop beside the float first
  const times = h => { const a = h ? .75 : 0; return {hop: a, up: a + .75, held: a + 2.3, end: a + 3}; };
  function leap(c) {
    if (!fishImg) return;
    const r = fishRects[c.r.species], t = G.t - c.t0, T_ = times(!!c.r.helper), [sx, sy] = L.seats[c.seat], [x0, y0] = c.from, hx = sx, hy = sy - 52; let x = hx, y = hy, turn_ = 0, flip = hx < x0;
    const arc = (k, ax, ay, bx, by, up, rot) => { x = ax + (bx - ax) * k; y = ay + (by - ay) * k - Math.sin(k * Math.PI) * up; flip = bx < ax; turn_ = (k - .5) * rot; };
    if (t < T_.hop) arc(t / T_.hop, c.x - 9, c.y + 2, c.x + 9, c.y + 2, 17, 1.5);
    else if (t < T_.up) arc((t - T_.hop) / .75, x0, y0, hx, hy, 22, .8);
    else if (t > T_.held) arc(Math.min(1, (t - T_.held) / .7), hx, hy, c.x, c.y, 16, 1.2);
    if (t >= T_.end - .06) return;
    ctx.save(); ctx.translate(q(x), q(y)); if (flip) ctx.scale(-1, 1); ctx.rotate(turn_);
    ctx.drawImage(fishImg, r[0], r[1], r[2], r[3], -Math.round(r[2] / 2), -Math.round(r[3] / 2), r[2], r[3]); ctx.restore();
    if (t > T_.up && t < T_.held) { drawSparkle(x - 12, y - 3, G.t, true); drawSparkle(x + 11, y + 2, G.t + .5, true); }
    for (const [at, px, py] of [[0, c.x - 9, c.y + 2], [T_.hop, x0, y0], [T_.end - .1, c.x, c.y]]) if (t >= at && !(c.done || (c.done = new Set())).has(at)) { c.done.add(at); ring(px, py); ring(px, py, .15); if (c === F.me || M.sees(px, py, 0)) sfx('splash', {x: px, y: py, k: at ? .6 : .35}); }
  }
  M.things.push(items => {
    if (!M.sees(685, 480, 70)) return;
    for (const c of [F.me, T]) if (c && c.s !== 'land') items.push([L.seats[c.seat][1] - .5, () => rod(c)]);
  });
  M.overs.push(() => { if (M.sees(685, 480, 70)) for (const c of [T, F.me]) if (c) line(c); });
  M.lively.push(() => M.sees(685, 480, 40) && [F.me, T].some(c => c && c.s !== 'wait'));

  // ---------------------------------------------------------------- two things to see in the water, and showing each other
  const put = new Set();                                                     // what they pointed at, that she said no thank you to
  const hisMark = F.hisMark = () => { const m = snap().marks && snap().marks[E.other]; return m && RIPPLES[m.spot] && him.about && !put.has(m.id) ? m : null; }, myMark = () => (snap().marks || {})[E.seat] || null;
  const GLINT = ['..oo...', '.oYYo.o', 'oYYYYoo', '.oYYo.o', '..oo...'], GOLD = {o: '#ff9d3c', Y: '#ffd86e'};
  function ripple(k) {
    const [x, y] = RIPPLES[k].at, his = hisMark(), marked = his && his.spot === k, t = quietMotion.matches ? .6 : G.t;
    if (k === 'reeds') {                                                     // a flash of gold, darting
      const p = (t * .35) % 1, on = p < .55, dx = Math.round(Math.sin(p / .55 * Math.PI * 2) * 5);
      if (on || marked) { ctx.globalAlpha = marked ? .95 : .8 * Math.sin(Math.min(1, p / .55) * Math.PI) + .1; ballPix(GLINT, x - 3 + dx, y - 2, Math.cos(p / .55 * Math.PI * 2) < 0, GOLD); ctx.globalAlpha = 1; if (p > .1 && p < .3) drawSparkle(x + dx + 4, y - 5, G.t, true); }
    } else {                                                                 // a ring, going wide
      for (const o of [0, .5]) { const p = ((t * .42 + o) % 1), rx = 4 + p * 13, ry = rx * .5, m = Math.ceil(rx * 3); ctx.globalAlpha = (1 - p) * (marked ? 1 : .85); for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2; dot(x + Math.cos(a) * rx, y + Math.sin(a) * ry, '#eafaff'); } }
      ctx.globalAlpha = 1;
    }
    const mine = myMark();
    if (marked || (mine && mine.spot === k)) {                               // somebody's pointing: a bubble over it, with the fish that's there
      const b = marked && !quietMotion.matches ? Math.round(Math.abs(Math.sin(G.t * 2.4)) * -2) : 0, r = fishRects && fishRects[RIPPLES[k].fish];
      ctx.globalAlpha = marked ? 1 : .75; ballPix(BALL_BUBBLE, x - 6, y - 22 + b); 
      if (r) ctx.drawImage(fishImg, r[0], r[1], r[2], r[3], q(x - 4), q(y - 20 + b), 9, Math.round(9 * r[3] / r[2]));
      ctx.globalAlpha = 1;
    }
  }
  M.things.push(items => { if (L.built() && M.sees(685, 470, 40)) items.push([452, () => { ripple('reeds'); ripple('open'); }]); });
  let saw = null;
  // (asked again as he's seen again: the ranch can hear of it while his signal's coming and going)
  const spotted = () => {
    const m = hisMark();
    if (m && saw !== m.id) { saw = m.id; const [x, y] = RIPPLES[m.spot].at; O.offer(`${them()} spotted something in the pond`, M.sees(x, y, -20) ? null : () => O.point(x, y + 8, 'Look here'), 12, () => put.add(m.id)); }
  };
  E.on('back', spotted);
  E.on('snap', () => {
    spotted();
    const c = left();
    if (c && !F.told && E.ready) { F.told = true; O.offer('Your line’s still in the pond', () => { if (M.sees(...L.seats[0], 40)) F.resume(); else O.point(673, 518, 'Our fishing spot'); }, 12, () => drop(c.id)); }
  });
  E.on('opened', () => { if (left()) E.emit('snap', W.snap); });
  const mark = async spot => { const r = await W.act('mark', {spot}); if (r.ok) M.say(`Look, ${them()}!`, 1.8); else M.away(); };
  function atRipple(k) {
    const his = hisMark(), mine = myMark(), [x, y] = RIPPLES[k].at, here = () => { M.unchip(); F.cast(x, y, {spot: k}); };
    if (his && his.spot === k) { M.unchip(); F.cast(x, y, {markId: his.id}); return; }
    if (!him.here) { here(); return; }
    M.unchip(); M.chip('ripple', () => [x, y - 14], [['Fish here', here], mine && mine.spot === k ? ['Never mind', () => W.act('unmark')] : [`Show ${them()}`, () => mark(k)]], 7);
  }

  // ---------------------------------------------------------------- taps. With a fish on, anywhere will do
  M.tap(5, () => {
    const c = F.me;
    if (!c) return false;
    if (c.s === 'bite') { hook(); return true; }
    if (c.s === 'reel') { if (!c.auto) pull(); return true; }
    return c.s === 'hold' || c.s === 'cast' || (c.s === 'land' && G.t - c.t0 < 1.4);      // (one tap too many isn't a walk)
  });
  M.tap(46, (x, y) => {
    if (!L.built()) return false;
    for (const k in RIPPLES) { const [rx, ry] = RIPPLES[k].at; if (Math.hypot(x - rx, (y - ry) * 1.3) < 13 || (((hisMark() || {}).spot === k || (myMark() || {}).spot === k) && Math.abs(x - rx) < 10 && y > ry - 24 && y < ry)) { atRipple(k); return true; } }
    if (!inPond(x, y)) return false;
    if (F.me && Math.hypot(x - F.me.x, y - F.me.y) < 9) return true;
    M.unchip(); F.cast(x, y); return true;
  });

  // ---------------------------------------------------------------- the pond page
  const HINT = {goldfish: 'A flash of gold, over by the reeds', bluegill: 'Makes a wide ring, out in the open', carp: 'Down at the bottom, thinking'};
  const day = t => new Date(t).toLocaleDateString('en-GB', {day: 'numeric', month: 'long'}), who = s => s === E.seat ? 'you' : name(s);
  const found = () => KINDS.filter(k => (snap().guide || {})[k]).length;
  L.page = F.page = () => {
    const g = snap().guide || {}, n_ = found();
    openSheet('pond', 'Lily Pond', 'rod', `<div class="ebfish">${KINDS.map(k => { const f = g[k]; return `<div class="${f ? '' : 'no'}"><span>${img('f_' + k, 1)}</span><p><b>${f ? FISH[k].name : 'Not yet'}</b><small>${f ? `First caught by ${E.esc(who(f.by))}, ${day(f.t)}${f.spot ? `.<br>${E.esc(f.spot === E.seat ? 'You' : name(f.spot))} spotted it` : ''}.<br>${f.n} so far, the biggest ${f.big} cm` : HINT[k]}</small></p></div>`; }).join('')}</div>
      <p class="body">${snap().motif ? 'All three. There’s a little fish on our lantern.' : n_ ? 'Find all three, and there’s a little something for our lantern.' : 'Three to find. Tap the water to begin.'}</p>`);
    M.sheet = () => { if (sheetOpen() === 'pond') F.page(); };
  };
  B.pages.push(() => L.built() ? `<div class="picks"><button type="button" class="pick nx" data-pond-page="1"><span class="nxi">${img('f_goldfish', .75)}</span><div><b>Lily Pond</b><small>${found()} of 3 found</small></div></button></div>` : '');
  $('#sheet-body').addEventListener('click', e => { if (e.target.closest('[data-pond-page]')) { closeSheet(); F.page(); } });
  const FROM = {at: [644, 530], label: 'Our fishing spot'};
  B.ideas.push(() => {
    if (!L.built()) return [];
    const c = left(), m = hisMark();
    if (c) return [{...FROM, icon: 'rod', text: 'Your line’s still in the pond', small: 'There may be something on it', do: () => { if (M.sees(...L.seats[0], 40)) F.resume(); else O.point(673, 518, FROM.label); }}];
    if (m) return [{...FROM, icon: 'rod', text: `${them()} spotted something`, small: 'In the pond'}];
    return found() < 3 ? [{...FROM, icon: 'rod', text: found() ? 'There’s more to find in the pond' : 'See what’s in the pond', small: 'Tap the water and see'}] : [];
  });
  // only the firsts: what's been caught since is on the page
  B.lines.catch = l => {
    const a = l.find(e => e.data.all), f = l.filter(e => e.data.first), e = f[f.length - 1];
    if (a) return {...FROM, icon: 'f_' + a.subject, text: `${name(a.seat)} found the last fish`, small: 'Go and see our lantern', w: 10};
    if (e) return {...FROM, icon: 'f_' + e.subject, text: `${name(e.seat)} caught our first ${fishName(e.subject)}`, small: e.data.helper === E.seat ? 'You spotted it' : 'It’s on the pond page', w: 7};
    return null;
  };
})();
