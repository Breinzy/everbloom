// ------------------------------------------------------------------ Yuuki's pink ball
// Every so often Yuuki gets the zoomies. She whips her head, stops dead, and
// thinks of her pink ball (a bubble with the ball in it). Then she tears about
// looking for it: a dash, a look left and right, another dash, until she noses
// it out. She trots it back and drops it at your feet. Tap the ball and you
// throw it; she chases it down and brings it back again, until she's happily
// worn out and flops down beside it.

const BALL_PAL = {k: '#3b1d3a', w: '#ffe6f0', p: '#f27aa6', P: '#c9467a', W: '#fff6e8'};
const BALL_SMALL = ['.kkk.', 'kwppk', 'kpppk', 'kppPk', '.kkk.'];
const BALL_BIG = ['..kkk..', '.kwwpk.', 'kwwpppk', 'kpppppk', 'kppppPk', '.kpPPk.', '..kkk..'];
const BALL_BUBBLE = [
  '..kkkkkkkkk..',
  '.kWWWWWWWWWk.',
  'kWWWWWWWWWWWk',
  'kWWWWWWWWWWWk',
  'kWWWWWWWWWWWk',
  'kWWWWWWWWWWWk',
  'kWWWWWWWWWWWk',
  'kWWWWWWWWWWWk',
  'kWWWWWWWWWWWk',
  '.kWWWWWWWWWk.',
  '..kkkkWkkkk..',
  '.....kWk.....',
  '......k......',
];
// the ball: nowhere yet (it's in her basket), hidden (somewhere about, not yet found),
// on the ground, in her mouth, in the witch's hand, or in the air
const BALL = {state: 'none', x: 0, y: 0, h: 0, legs: [], leg: 0, lt: 0, spin: 0};
// what Yuuki is up to: her phase and how long she's been in it
const YU = {phase: null, t: 0, next: 50 + Math.random() * 30, stops: [], throws: 0, tiredAt: 6, tiredUntil: 0, bubbleFrom: 0, bubbleUntil: 0};
let puffs = [];

const ballOn = () => YU.phase !== null;
function setPhase(p) { YU.phase = p; YU.t = 0; }
function pupLook(act, hold) { pup.act = act; pup.hold = !!hold; }
function think(secs) { YU.bubbleFrom = G.t; YU.bubbleUntil = G.t + secs; }

// ------------------------------------------------------------------ where things can go
// somewhere she can stand, clear of walls, comfortably on screen (not under the top or bottom bars)
const roomy = (x, y) => free(x, y) && free(x - 5, y) && free(x + 5, y) && free(x, y - 4) && free(x, y + 3);
const onScreen = (x, y) => x > cam.x + 16 && x < cam.x + VW - 16 && y > cam.y + 74 && y < cam.y + VH - 62;
const nearExit = (x, y) => (Z.exits || []).some(e => x > e.box[0] - 18 && x < e.box[2] + 18 && y > e.box[1] - 18 && y < e.box[3] + 18);
function pathLen(path, from) {
  let d = 0, [x, y] = from;
  for (const [px, py] of path) { d += Math.hypot(px - x, py - y); x = px; y = py; }
  return d;
}
// how many steps from (x, y) to every cell she can reach (diagonals count one, as findPath walks them)
function reach(from) {
  const s = Math.floor(from[1] / C) * GW + Math.floor(from[0] / C), dist = new Int16Array(GW * GH).fill(-1);
  if (s < 0 || s >= dist.length) return dist;
  const queue = [s];
  dist[s] = 0;
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k], x = i % GW, y = (i - x) / GW;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if ((!dx && !dy) || !cellFree(x + dx, y + dy)) continue;
      if (dx && dy && (!cellFree(x + dx, y) || !cellFree(x, y + dy))) continue;
      const j = (y + dy) * GW + x + dx;
      if (dist[j] < 0) { dist[j] = dist[i] + 1; queue.push(j); }
    }
  }
  return dist;
}
// a spot r pixels or so from (cx, cy) that the pup can get to without a long way round
function ballSpot(cx, cy, rmin, rmax, avoid, R, near = 22) {
  for (let k = 0; k < 120; k++) {
    const a = Math.random() * Math.PI * 2, r = rmin + Math.random() * (rmax - rmin);
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .75;
    if (!roomy(x, y) || !onScreen(x, y) || nearExit(x, y)) continue;
    if (Math.hypot(x - witch.x, y - witch.y) < near) continue;
    if (avoid.some(p => Math.hypot(p[0] - x, p[1] - y) < 28)) continue;
    const steps = R[Math.floor(y / C) * GW + Math.floor(x / C)];
    if (steps < 0 || steps * C > Math.hypot(x - pup.x, y - pup.y) * 1.3 + 18) continue;
    return [x, y];
  }
  return null;
}
// where she stands to pick it up: just behind it, so it's in front of her paws
const nose = b => roomy(b[0], b[1] - 3) ? [b[0], b[1] - 3] : [b[0], b[1]];

// ------------------------------------------------------------------ the zoomies
function canZoom() {
  return save && !RECORD && !G.intro && !G.drive && pup.key === 'grey' && pup.mode === 'follow' && !pup.napping && pup.happy <= 0 &&
    !pup.moving && witch.still > 3 && !witch.path.length && !modal() && !CAST && G.t - (G.enteredAt || 0) > 8 &&
    BALL.state !== 'mouth' && G.t > YU.tiredUntil && onScreen(pup.x, pup.y);
}
function zoomies(force) {
  if (force ? pup.mode !== 'follow' || pup.napping || BALL.state === 'mouth' || G.intro : !canZoom()) return false;
  // the ball is where she last dropped it, if that's still in sight; else somewhere near, to be found
  const R = reach([pup.x, pup.y]), at = b => R[Math.floor(b[1] / C) * GW + Math.floor(b[0] / C)] >= 0;
  let home = BALL.state === 'ground' && onScreen(BALL.x, BALL.y) && at(nose([BALL.x, BALL.y])) ? [BALL.x, BALL.y] : null;
  if (!home) home = ballSpot(witch.x, witch.y, 44, 84, [[pup.x, pup.y]], R);
  if (!home) return false;
  const stops = [], n = 3 + (Math.random() < .4 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const s = ballSpot(witch.x, witch.y, 26, 80, stops.concat([home, [pup.x, pup.y]]), R);
    if (s) stops.push(s);
  }
  if (BALL.state !== 'ground') { BALL.state = 'hidden'; [BALL.x, BALL.y] = home; }
  YU.stops = stops; YU.home = home; YU.bonked = false; YU.tripped = false;
  pup.mode = 'ball'; pup.path = []; pup.arrive = null; pup.v = 0; pup.dir = 'down'; pup.happy = 0;
  setPhase('whip'); pupLook('down_shake');
  YU.next = G.t + 150 + Math.random() * 120;
  return true;
}
function endPlay(nextIn) {
  YU.phase = null; YU.bubbleUntil = 0;
  pup.act = null; pup.hold = false; pup.speed = pup.accel = pup.brake = pup.trot = null;
  if (pup.mode === 'ball') { pup.mode = 'follow'; pup.path = []; pup.arrive = null; }
  if (BALL.state === 'hidden') BALL.state = 'none';
  if (nextIn) YU.next = G.t + nextIn;
}
function dash(to, speed) {
  const path = findPath([pup.x, pup.y], to);
  if (!path) return false;
  pup.path = path; pup.arrive = null;
  pup.speed = speed; pup.accel = 620; pup.brake = 520;
  pup.act = null; pup.hold = false;
  puff(pup.x, pup.y, 4);
  return true;
}
// the next place to look: one of her wrong guesses, then the ball
function nextDash() {
  while (YU.stops.length) { if (dash(YU.stops.shift(), 118 + Math.random() * 18)) { setPhase('dash'); return; } }
  if (dash(nose(YU.home), 128)) { setPhase('last'); return; }
  endPlay(60);                                    // the ball's somewhere she can't reach after all
}
// she has it: a bark of joy (the ! bubble), a hop, then it's in her mouth
function gotIt(after) {
  pup.speed = pup.accel = pup.brake = null;
  pup.dir = 'down';
  pupLook('down_happy');
  G.bangUntil = G.t + .9;
  if (BALL.state === 'hidden') { BALL.state = 'ground'; puff(BALL.x, BALL.y, 5); }
  setPhase(after);
}
function carry() {
  BALL.state = 'mouth';
  pupLook(null);
  pup.mode = 'follow'; pup.trot = 66;
  setPhase('carry');
  // now and then, on the way back, she trips over her own paws (once a fetch, at most)
  YU.moveT = 0; YU.tripAt = !YU.tripped && Math.random() < .3 ? .35 + Math.random() * .5 : null;
}
// ...and the ball pops out of her mouth and bounces off ahead of her
function trip() {
  YU.tripped = true; YU.tripAt = null;
  const h = pup.dir === 'side' ? [pup.flip ? 1 : -1, 0] : pup.dir === 'up' ? [0, -1] : [0, 1];
  const sx = pup.x + h[0] * 4, sy = pup.y + h[1] * 2, legs = [];
  let px = sx, py = sy;
  for (const [len, h0, peak, T, roll] of [[14 + Math.random() * 8, 6, 7, .34], [7, 0, 2.5, .2], [4, 0, 0, .22, true]]) {
    const nx = px + h[0] * len, ny = py + h[1] * len * .8, ok = roomy(nx, ny) && onScreen(nx, ny);
    legs.push({x0: px, y0: py, x1: ok ? nx : px, y1: ok ? ny : py, h0, peak, T, roll});
    if (ok) { px = nx; py = ny; }
  }
  Object.assign(BALL, {state: 'air', legs, leg: 0, lt: 0, x: sx, y: sy, h: 6, rest: [px, py]});
  pup.mode = 'ball'; pup.path = []; pup.trot = null; pup.v = 0;
  if (pup.dir !== 'side') { pup.dir = 'side'; pup.flip = Math.random() < .5; }
  pupLook('side_splat');
  puff(pup.x + (pup.flip ? 5 : -5), pup.y, 4);
  setPhase('tripped');
  if (!GOOF.seen.trip) setTimeoutGame(() => { if (aside('Yuuki tripped over her own paws. The ball kept going.', witch.x, witch.y - 60, 3)) GOOF.seen.trip = 1; }, .4);
}
// she tears off the wrong way, stops, looks about... oh! there it is
function wrongWay(ux, uy) {
  const spot = [pup.x - ux * 24, pup.y - uy * 18];
  if (!roomy(spot[0], spot[1]) || !onScreen(spot[0], spot[1]) || !findPath([pup.x, pup.y], spot)) return false;
  if (!dash(spot, 112)) return false;
  YU.lost = YU.turned = false;
  setPhase('wrong');
  return true;
}
// back beside her: face her, put it down between them, and wait for a throw
function dropIt() {
  const dx = witch.x - pup.x, dy = witch.y - pup.y;
  faceToward(pup, dx, dy);
  // in front of her paws, a little toward the witch
  let bx = pup.x + Math.sign(dx) * (pup.dir === 'side' ? 7 : 3), by = pup.y + 4;
  if (!roomy(bx, by)) { bx = pup.x; by = pup.y + 3; }
  BALL.state = 'ground'; BALL.x = bx; BALL.y = by; BALL.h = 0;
  pup.mode = 'ball'; pup.path = []; pup.trot = null;
  hearts.push({x: pup.x, y: pup.y - 28, t: G.t});
  if (!witch.moving && !witch.path.length) faceToward(witch, pup.x - witch.x, pup.y - witch.y);
  if (YU.throws >= YU.tiredAt) { flop(true); return; }
  setPhase('wait');
}
function flop(tired) {
  pupLook('down_sleep');
  pup.mode = 'ball'; pup.path = []; pup.dir = 'down';
  YU.restFor = tired ? 16 : 9;
  if (tired) {
    YU.throws = 0; YU.tiredAt = 5 + Math.floor(Math.random() * 3); YU.tiredUntil = G.t + 50;
    YU.next = Math.max(YU.next, G.t + 180 + Math.random() * 120);
    setTimeoutGame(() => aside('Yuuki is happily worn out.', pup.x, pup.y - 34, 3), .6);
  }
  setPhase('rest');
}
// did someone else take her off (a sniff, the story, a cutscene)?
const stolen = () => pup.mode !== 'ball';
const herWalk = () => witch.moving && !(witch.arrive && witch.arrive.ball);

// ------------------------------------------------------------------ throwing it
function throwSpot() {
  return ballSpot(BALL.x, BALL.y, 46, 90, [], reach([pup.x, pup.y]), 34);
}
function ballTap(x, y) {
  if (BALL.state !== 'ground' || !save || G.intro) return false;
  if (Math.abs(x - BALL.x) > 11 || y < BALL.y - 14 || y > BALL.y + 7) return false;
  if (YU.phase === 'rest' || G.t < YU.tiredUntil) {
    bubble(YU.phase === 'rest' ? 'Yuuki is all tuckered out. Maybe later!' : 'Yuuki is still catching her breath.', witch.x, witch.y - 60, 2.6);
    return true;
  }
  if (pup.napping) { bubble('Shh, Yuuki is napping.', witch.x, witch.y - 60, 2.4); return true; }
  if (YU.phase && YU.phase !== 'wait') return true;          // she's already on her way to it
  if (!YU.phase && pup.mode !== 'follow') return false;
  if (Math.hypot(witch.x - BALL.x, witch.y - BALL.y) > 20) {
    const spot = nearestFree(BALL.x + (witch.x > BALL.x ? 9 : -9), BALL.y + 1);
    const go = () => setTimeoutGame(throwBall, .1);
    go.ball = true;
    if (!spot || !walkTo(spot[0], spot[1], go)) throwBall();
    return true;
  }
  throwBall();
  return true;
}
function throwBall() {
  if (BALL.state !== 'ground' || (YU.phase && YU.phase !== 'wait') || (!YU.phase && pup.mode !== 'follow')) return;
  const land = throwSpot();
  if (!land) { bubble('No room to throw it here.', witch.x, witch.y - 60, 2.2); return; }
  save.tut.threw = 1; persist();
  faceToward(witch, land[0] - witch.x, land[1] - witch.y);
  BALL.state = 'held';
  pup.mode = 'ball'; pup.path = []; pup.trot = null;
  faceToward(pup, land[0] - pup.x, land[1] - pup.y);
  pupLook(pup.dir === 'side' ? 'side_walk' : 'down_happy', pup.dir === 'side');
  YU.land = land;
  setPhase('ready');
  setTimeoutGame(() => launch(land), .22);
}
// out of her hand in an arc, two bounces and a little roll
function launch(land) {
  const sx = witch.x + (witch.dir === 'side' ? (witch.flip ? 6 : -6) : 0), sy = witch.y + (witch.dir === 'up' ? -2 : 1);
  const d = Math.hypot(land[0] - sx, land[1] - sy) || 1, ux = (land[0] - sx) / d, uy = (land[1] - sy) / d;
  const legs = [{x0: sx, y0: sy, x1: land[0], y1: land[1], h0: 17, peak: 20 + d * .16, T: .46 + d / 260}];
  let [px, py] = land;
  for (const [len, peak, T, roll] of [[11, 6, .3], [6, 2.5, .2], [4, 0, .24, true]]) {
    const nx = px + ux * len, ny = py + uy * len, ok = roomy(nx, ny) && onScreen(nx, ny);
    legs.push({x0: px, y0: py, x1: ok ? nx : px, y1: ok ? ny : py, h0: 0, peak, T, roll});
    if (ok) { px = nx; py = ny; }
  }
  Object.assign(BALL, {state: 'air', legs, leg: 0, lt: 0, x: sx, y: sy, h: 17, rest: [px, py]});
  YU.throws++; YU.tripped = false;
  if (YU.phase === 'ready') {
    if (Math.random() < .2 && wrongWay(ux, uy)) return;
    dash(nose(BALL.rest), 124);
    setPhase('chase');
  }
}
function flyBall(dt) {
  if (BALL.state !== 'air') return;
  BALL.lt += dt; BALL.spin += dt;
  let L = BALL.legs[BALL.leg];
  while (L && BALL.lt >= L.T) {
    BALL.lt -= L.T; BALL.leg++;
    if (!L.roll) puff(L.x1, L.y1, BALL.leg === 1 ? 3 : 1);
    L = BALL.legs[BALL.leg];
  }
  if (!L) { BALL.state = 'ground'; [BALL.x, BALL.y] = BALL.rest; BALL.h = 0; return; }
  const s = BALL.lt / L.T, e = L.roll ? 1 - (1 - s) * (1 - s) : s;
  BALL.x = L.x0 + (L.x1 - L.x0) * e; BALL.y = L.y0 + (L.y1 - L.y0) * e;
  BALL.h = L.h0 * (1 - s) + 4 * L.peak * s * (1 - s);
}

// ------------------------------------------------------------------ dust kicked up when she tears off, and where the ball lands
function puff(x, y, n) {
  for (let i = 0; i < n; i++) puffs.push({x: x + (Math.random() - .5) * 7, y: y + Math.random() * 2, vx: (Math.random() - .5) * 12, t: 0, life: .3 + Math.random() * .25});
}
function puffTick(dt) {
  for (const p of puffs) { p.t += dt; p.x += p.vx * dt; p.y -= 6 * dt; }
  puffs = puffs.filter(p => p.t < p.life);
  if (pup.moving && pup.speed && pup.v > 90) {             // a little dust trail while she's flying
    YU.dust = (YU.dust || 0) + dt;
    if (YU.dust > .11) { YU.dust = 0; puff(pup.x, pup.y + 1, 1); }
  }
}

// ------------------------------------------------------------------ hooks game.js calls
function ballTick(dt) {
  if (!save || !Z) return;
  if (G.intro) { if (YU.phase || BALL.state !== 'none') { endPlay(); BALL.state = 'none'; } return; }
  flyBall(dt);
  puffTick(dt);
  if (!YU.phase) { if (G.t >= YU.next && canZoom() && !zoomies()) YU.next = G.t + 25; return; }
  YU.t += dt;
  const p = YU.phase;
  if (p !== 'carry' && stolen()) { if (BALL.state === 'mouth') { BALL.state = 'ground'; BALL.x = pup.x; BALL.y = pup.y + 3; } endPlay(90); return; }
  if (p === 'whip' || p === 'stop' || p === 'think') {
    if (herWalk() || G.busy) { endPlay(120); return; }          // she walked off: the thought's gone
    if (p === 'whip' && YU.t > .85) { setPhase('stop'); pupLook('down_idle', true); }
    else if (p === 'stop' && YU.t > .45) { setPhase('think'); think(1.7); }
    else if (p === 'think' && YU.t > 1.7) nextDash();
    return;
  }
  if (p === 'dash' || p === 'last') {
    if (Math.hypot(witch.x - pup.x, witch.y - pup.y) > 140 || G.busy) { endPlay(120); return; }
    if (pup.path.length) return;
    if (p === 'last') { gotIt('found'); return; }
    if (!YU.bonked && Math.random() < .3) {           // too fast to stop: a skid, a bonk, and stars
      YU.bonked = true; setPhase('bonk');
      pup.speed = pup.accel = pup.brake = null;
      puff(pup.x + (pup.dir === 'side' ? (pup.flip ? 5 : -5) : 0), pup.y, 4);
      if (pup.dir === 'side') pupLook('side_splat');
      else { pup.dir = 'down'; pupLook('down_dizzy'); stars(1.5); YU.t = .7; }
      return;
    }
    setPhase('look'); pup.speed = pup.accel = pup.brake = null;
    pup.dir = 'side'; pup.flip = Math.random() < .5; pupLook('side_walk', true);
    return;
  }
  if (p === 'bonk') {
    if (Math.hypot(witch.x - pup.x, witch.y - pup.y) > 140 || G.busy) { endPlay(120); return; }
    if (YU.t > .7 && pup.act === 'side_splat') { pup.dir = 'down'; pupLook('down_dizzy'); stars(1.1); }
    if (YU.t > 1.9) { pup.dir = 'side'; pup.flip = Math.random() < .5; pupLook('side_walk', true); setPhase('look'); }
    return;
  }
  if (p === 'tripped') {                    // flat out for a moment, then a scramble after it
    if (YU.t > 1.1) { pupLook(null); setPhase('chase'); }
    return;
  }
  if (p === 'wrong') {
    if (pup.path.length) return;
    if (!YU.lost) { YU.lost = true; YU.lostAt = YU.t; pup.speed = pup.accel = pup.brake = null; pup.dir = 'side'; pup.flip = Math.random() < .5; pupLook('side_walk', true); }
    const k = YU.t - YU.lostAt;
    if (k > .35 && !YU.turned) { YU.turned = true; pup.flip = !pup.flip; }
    if (k > .7 && pup.act !== 'down_idle') { pup.dir = 'down'; pupLook('down_idle', true); G.bangUntil = G.t + .7; }
    if (k > 1.25) { YU.lost = YU.turned = false; setPhase('chase'); }
    return;
  }
  if (p === 'look') {                       // a look one way, the other way, a shake of the head, and off again
    if (YU.t > .32 && !YU.turned) { YU.turned = true; pup.flip = !pup.flip; }
    if (YU.t > .64 && pup.act !== 'down_shake') { pup.dir = 'down'; pupLook('down_shake'); }
    if (YU.t > .9) { YU.turned = false; nextDash(); }
    return;
  }
  if (p === 'found' || p === 'fetched') { if (YU.t > .6) carry(); return; }
  if (p === 'carry') {                      // following her with it, until she stops and it can be put down
    if (BALL.state !== 'mouth') { endPlay(90); return; }
    if (YU.tripAt != null && pup.moving && (YU.moveT += dt) > YU.tripAt && Math.hypot(witch.x - pup.x, witch.y - pup.y) > 30 && pup.mode === 'follow') { trip(); return; }
    if (pup.mode !== 'follow' || pup.moving || witch.moving || witch.still < .6 || pup.still < .2) return;
    const [gx, gy] = pupGoal();
    if (Math.hypot(gx - pup.x, gy - pup.y) < 6) dropIt();          // she settles within 5 of her spot
    return;
  }
  if (p === 'wait') {
    if (herWalk()) { endPlay(); return; }                       // she wandered off; the ball stays where it is
    if (YU.t > 5 && !YU.asked) { YU.asked = true; think(1.6); }   // a reminder: ball? ball?
    if (YU.t > 24) { YU.asked = false; flop(false); return; }
    // wiggle at her, then a hopeful look up at her face
    const k = YU.t % 2.9;
    if (k < 1.1) { pup.dir = 'down'; pupLook('down_happy'); }
    else { faceToward(pup, witch.x - pup.x, witch.y - pup.y); pupLook(pup.dir === 'side' ? 'side_walk' : 'down_idle', true); }
    return;
  }
  if (p === 'ready') return;               // the ball is about to fly
  if (p === 'chase') {
    YU.asked = false;
    if (pup.path.length) return;
    if (BALL.state === 'air') { faceToward(pup, BALL.x - pup.x, BALL.y - pup.y); pupLook(pup.dir === 'side' ? 'side_walk' : 'down_idle', true); return; }
    if (BALL.state !== 'ground') { endPlay(60); return; }
    const n = nose([BALL.x, BALL.y]);
    if (Math.hypot(n[0] - pup.x, n[1] - pup.y) > 4) { if (!dash(n, 110)) endPlay(60); return; }
    gotIt('fetched');
    return;
  }
  if (p === 'rest') {
    if (herWalk() || YU.t > YU.restFor) endPlay();
  }
}
// a new zone: the ball goes back in her basket, unless she's carrying it with her
function ballEntered() {
  puffs = [];
  if (BALL.state === 'mouth' && YU.phase === 'carry') return;
  if (YU.phase) endPlay();
  BALL.state = 'none';
  YU.next = Math.max(YU.next, G.t + 30);
}
function ballItems(items) {
  if (BALL.state === 'ground' || BALL.state === 'air') items.push([BALL.y, drawBall]);
}
function ballPix(map, x, y, mirror, pal = BALL_PAL) {
  map.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') dot(x + (mirror ? row.length - 1 - i : i), y + j, pal[ch]); }));
}
function drawBall() {
  const x = q(BALL.x), y = q(BALL.y), h = Math.round(BALL.h || 0);
  ctx.fillStyle = 'rgba(30,60,20,.28)';
  if (h > 12) ctx.fillRect(x - 1, y + 1, 2, 1);
  else ctx.fillRect(x - 2, y + 1, h > 4 ? 4 : 5, 1);
  ballPix(BALL_SMALL, x - 2, y - 4 - h, BALL.state === 'air' && Math.floor(BALL.spin / .09) % 2);
}
// the head's top row in a frame: the frames start with a run of empty pixels
const tops = {};
function frameTop(key, anim, i) {
  const id = key + anim + i;
  if (tops[id] === undefined) { const m = /^(\d*)\./.exec(P.pets[key].anims[anim].frames[i]); tops[id] = m ? Math.floor((+m[1] || 1) / P.cell[0]) : 0; }
  return tops[id];
}
// the ball in her mouth: under her nose, facing us or turned to the side (hidden when she faces away)
function drawPupBall(fx, fy) {          // fy: where her feet are drawn (raised when she hops)
  if (BALL.state !== 'mouth' || pup.anim.startsWith('up')) return;
  const n = P.pets[pup.key].anims[pup.anim].frames.length, top = frameTop(pup.key, pup.anim, pup.fi % n);
  const cx = pup.anim.startsWith('side') ? fx + (pup.flip ? 3 : -3) : fx, cy = fy - P.feet[1] + top + 13;
  ballPix(BALL_SMALL, cx - 2, cy - 2);
}
function drawBallFx() {
  for (const p of puffs) {
    const k = p.t / p.life;
    ctx.globalAlpha = .75 * (1 - k);
    dot(p.x, p.y, '#f3e6d2');
    if (k < .5) dot(p.x + 1, p.y, '#f3e6d2');
  }
  ctx.globalAlpha = 1;
}
// her thought: the pink ball, in a bubble over her head
function drawBallBubble() {
  if (!YU.bubbleUntil || G.t > YU.bubbleUntil || !YU.phase) return;
  const age = G.t - YU.bubbleFrom, left = YU.bubbleUntil - G.t;
  const n = P.pets[pup.key].anims[pup.anim].frames.length, head = q(pup.y) - P.feet[1] + frameTop(pup.key, pup.anim, pup.fi % n);
  const pop = age < .07 ? 3 : age < .14 ? -1 : 0, bob = Math.floor(age * 2.5) % 2;
  const x = q(pup.x) - 6, y = head - 15 + pop - bob;
  if (left < .12) ctx.globalAlpha = left / .12;
  ballPix(BALL_BUBBLE, x, y);
  ballPix(BALL_BIG, x + 3, y + 2);
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ a tip, the first time she brings it (first in line: it's only true while she waits)
TIPS.unshift({
  key: 'ball', text: 'Tap the ball to throw it',
  at: () => BALL.state === 'ground' && [BALL.x, BALL.y + 3, 'below'],      // under it, clear of Yuuki
  when: () => YU.phase === 'wait' && YU.t > 1.2,
  done: () => save.tut.threw, secs: 9,
});
