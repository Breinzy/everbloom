// ------------------------------------------------------------------ who they are
// Yuuki is a lovable goof: she chases her tail until she sees stars, sneezes
// and startles herself, pounces at nothing and lands on her face, and forgets
// her tongue is out. Pika is elegance itself (cabin.js): chin up, paw offered,
// quietly unimpressed by everyone else, apart from when she barks at nothing
// (Yuuki joins in) or does her happy rub. Queso is a cuddly, kneading loaf right
// up until he isn't (cabin.js): then he's a spaz, and then he has a wash
// as if none of it ever happened.

const GOOF = {act: null, t: 0, next: 40 + Math.random() * 25, tongueUntil: 0, starsUntil: 0, starsAt: null, seen: {}};
const STAR = ['.y.', 'yWy', '.y.'];
const DOTS = [
  '..kkkkkkk..',
  '.kWWWWWWWk.',
  'kWWWWWWWWWk',
  'kWkWWkWWkWk',
  'kWWWWWWWWWk',
  '.kWWWWWWWk.',
  '..kkkWkkk..',
  '....kWk....',
  '.....k.....',
];
const FX_PAL = {k: '#3b1d3a', W: '#fff6e8', y: '#ffd84a'};

// her idle face: now and then she forgets her tongue is out
const pupIdle = () => pup.key === 'grey' && G.t < GOOF.tongueUntil ? 'down_blep' : 'down_idle';

// ------------------------------------------------------------------ Yuuki, the goof
function canGoof() {
  return save && !RECORD && !G.intro && !G.drive && pup.key === 'grey' && pup.mode === 'follow' && !pup.napping &&
    pup.happy <= 0 && !pup.moving && pup.still > 1.2 && witch.still > 2 && !witch.path.length && !ballOn() &&
    BALL.state !== 'mouth' && !modal() && !CAST && G.t - (G.enteredAt || 0) > 5 && onScreen(pup.x, pup.y);
}
const GOOFS = [['spin', 3], ['sneeze', 2], ['blep', 3], ['pounce', 2]];
function goof(which) {
  if (!which) {
    let r = Math.random() * GOOFS.reduce((a, g) => a + g[1], 0);
    which = GOOFS.find(g => (r -= g[1]) <= 0)[0];
  }
  GOOF.next = G.t + 35 + Math.random() * 35;
  if (which === 'blep') { GOOF.tongueUntil = G.t + 9 + Math.random() * 9; return true; }
  if (which === 'pounce' && !pounceSpot()) return false;
  pup.mode = 'goof'; pup.path = []; pup.arrive = null; pup.v = 0; pup.happy = 0;
  GOOF.act = which; GOOF.t = 0; GOOF.k = 0;
  if (which === 'spin') { pup.dir = 'side'; pup.flip = false; pupLook('side_walk'); }
  if (which === 'sneeze') { pup.dir = 'down'; pupLook('down_sneeze'); }
  if (which === 'pounce') { pup.dir = 'side'; pup.flip = GOOF.to[0] > pup.x; pupLook('side_walk', true); }
  if (which === 'bark') { pup.dir = 'side'; pup.flip = !!GOOF.barkFlip; pupLook('side_bark'); }   // Pika's barking (cabin.js): she joins in
  return true;
}
function endGoof() {
  GOOF.act = null; pup.hy = 0;
  pup.act = null; pup.hold = false;
  if (pup.mode === 'goof') { pup.mode = 'follow'; pup.path = []; pup.dir = 'down'; }
}
// somewhere just ahead to pounce on: a clear little run of floor, left or right
function pounceSpot() {
  for (const s of Math.random() < .5 ? [1, -1] : [-1, 1]) {
    const to = [pup.x + s * 15, pup.y + (Math.random() - .5) * 4];
    let ok = onScreen(to[0], to[1]) && Math.hypot(to[0] - witch.x, to[1] - witch.y) > 10;
    for (let k = 1; ok && k <= 5; k++) ok = roomy(pup.x + (to[0] - pup.x) * k / 5, pup.y + (to[1] - pup.y) * k / 5);
    if (ok) { GOOF.to = to; GOOF.from = [pup.x, pup.y]; return true; }
  }
  return false;
}
// round and round after her tail, faster and faster, then the stars come out
const SPIN = [['side', false], ['up', false], ['side', true], ['down', false]];
function goofTick(dt) {
  GOOF.t += dt;
  const a = GOOF.act, t = GOOF.t;
  if (pup.mode !== 'goof') { endGoof(); return; }                // someone took her off (a sniff, a scene)
  if ((witch.moving || G.busy) && a !== 'dizzy') { endGoof(); return; }
  if (a === 'bark') {                                            // woof! woof! ...wait, what are we barking at?
    if (t > 1.25 && pup.act === 'side_bark') { pup.dir = 'down'; pupLook('down_idle', true); }
    if (t > 2.2) { endGoof(); if (!GOOF.seen.bark && aside('Yuuki barks too. She has no idea why.', witch.x, witch.y - 60, 2.8)) GOOF.seen.bark = 1; }
    return;
  }
  if (a === 'spin') {
    const turn = Math.max(.26, .5 - t * .16);                     // she gets faster
    GOOF.k += dt / turn * 4;
    const [dir, flip] = SPIN[Math.floor(GOOF.k) % 4];
    if (pup.dir !== dir || pup.flip !== flip) { if (Math.floor(GOOF.k) % 2) puff(pup.x, pup.y + 1, 1); pup.dir = dir; pup.flip = flip; pupLook(`${dir}_walk`); }
    pup.hy = Math.floor(GOOF.k) % 2;
    if (t > 1.9) { GOOF.act = 'dizzy'; GOOF.t = 0; pup.dir = 'down'; pup.hy = 0; pupLook('down_dizzy'); stars(2.1); }
    return;
  }
  if (a === 'dizzy') {
    if (t > 2.1) {
      endGoof();
      if ((!GOOF.seen.spin || Math.random() < .3) && aside(['So close, Yuuki. So close.', 'Yuuki almost caught her tail. Next time!'][Math.floor(Math.random() * 2)], witch.x, witch.y - 60, 2.8)) GOOF.seen.spin = 1;
    }
    return;
  }
  if (a === 'sneeze') {                                         // ah... ah... CHOO! (and the fright it gives her)
    if (t > .9 && !GOOF.choo) {
      GOOF.choo = true;
      for (let i = 0; i < 4; i++) puffs.push({x: pup.x + (Math.random() - .5) * 6, y: pup.y - 7 + Math.random() * 3, vx: (Math.random() - .5) * 26, t: 0, life: .35 + Math.random() * .2});
      G.bangUntil = G.t + .9;
    }
    pup.hy = t > .9 && t < 1.15 ? Math.round(Math.sin((t - .9) / .25 * Math.PI) * 4) : 0;
    if (t > 1.5 && !GOOF.looked) { GOOF.looked = true; pup.dir = 'side'; pup.flip = Math.random() < .5; pupLook('side_walk', true); }   // who did that?
    if (t > 1.9 && !GOOF.looked2) { GOOF.looked2 = true; pup.flip = !pup.flip; }
    if (t > 2.4) {
      GOOF.choo = GOOF.looked = GOOF.looked2 = false;
      endGoof();
      if (!GOOF.seen.sneeze && aside('Yuuki sneezed so hard she scared herself.', witch.x, witch.y - 60, 2.8)) GOOF.seen.sneeze = 1;
    }
    return;
  }
  if (a === 'pounce') {                                          // she's seen something! wiggle, leap... and flat on her face
    if (t < .7) { pup.hy = 0; if (t > .35) pupLook('down_shake'); if (t > .55) { pup.dir = 'side'; pupLook('side_walk', true); } return; }
    const k = Math.min(1, (t - .7) / .34);
    if (k < 1) {
      pup.x = GOOF.from[0] + (GOOF.to[0] - GOOF.from[0]) * k; pup.y = GOOF.from[1] + (GOOF.to[1] - GOOF.from[1]) * k;
      pup.hy = Math.round(Math.sin(k * Math.PI) * 7);
      return;
    }
    if (!GOOF.landed) { GOOF.landed = true; pup.hy = 0; pupLook('side_splat'); puff(pup.x + (pup.flip ? 6 : -6), pup.y, 5); }
    if (t > 2.1 && !GOOF.up) { GOOF.up = true; pup.dir = 'down'; pupLook('down_happy'); }   // up again, very pleased with herself
    if (t > 2.7) {
      GOOF.landed = GOOF.up = false;
      endGoof();
      if (!GOOF.seen.pounce && aside('Yuuki pounced on… nothing. She’s thrilled anyway.', witch.x, witch.y - 60, 3)) GOOF.seen.pounce = 1;
    }
  }
}
function stars(secs) { GOOF.starsUntil = G.t + secs; GOOF.starsFrom = G.t; }

// ------------------------------------------------------------------ a pat for Yuuki
const PATS = [
  'Yuuki tries to lick your face and gets your ear.',
  'Yuuki wags so hard her whole back half wags too.',
  'Yuuki sneezes on you. It’s a compliment.',
  'Yuuki is very proud of you. She doesn’t know why.',
  'Yuuki forgot what she was doing. She’s thrilled about it.',
  'Yuuki leans on your leg with all of her weight. All of it.',
  'Yuuki gives you a paw. Then the other paw. Then she sits on your foot.',
];
function pupTap(x, y) {
  if (!save || G.intro || pup.key !== 'grey' || pup.moving) return false;
  if (Math.abs(x - pup.x) > 9 || y < pup.y - 21 + (pup.napping ? 6 : 0) || y > pup.y + 3) return false;
  if (pup.napping) { bubble('Yuuki is asleep. One ear twitches at your voice.', witch.x, witch.y - 60, 2.6); return true; }
  if (pup.mode === 'goof') { bubble(GOOF.act === 'spin' ? 'Yuuki is busy. She’s nearly got that tail.' : 'Yuuki is a bit busy being Yuuki.', witch.x, witch.y - 60, 2.4); return true; }
  if (ballOn() && YU.phase !== 'wait' && YU.phase !== 'rest') return true;      // she's off after that ball: no stopping her
  if (pup.mode !== 'follow' && pup.mode !== 'ball') return false;
  if (Math.hypot(witch.x - pup.x, witch.y - pup.y) > 22) {
    const spot = nearestFree(pup.x + (witch.x > pup.x ? 13 : -13), pup.y + 2);
    if (spot && walkTo(spot[0], spot[1], () => setTimeoutGame(pat, .1))) return true;
  }
  pat();
  return true;
}
function pat() {
  faceToward(witch, pup.x - witch.x, pup.y - witch.y);
  patBounce(pup);
  hearts.push({x: pup.x, y: pup.y - 26, t: G.t});
  const blep = G.t < GOOF.tongueUntil;
  const lines = blep ? ['Yuuki’s tongue is out. She has no idea.'] : PATS;
  bubble(lines[Math.floor(Math.random() * lines.length)], witch.x, witch.y - 60, 3.2, P.pets[pup.key].name);
  if (ballOn()) return;
  pup.happy = 1.4;
  // wagging that hard, sometimes, she falls right over
  if (Math.random() < .25) setTimeoutGame(() => {
    if (pup.mode !== 'follow' || pup.moving || ballOn() || witch.moving) return;
    pup.mode = 'goof'; GOOF.act = 'flop'; GOOF.t = 0; pup.dir = 'side'; pup.flip = witch.x > pup.x; pupLook('side_splat'); puff(pup.x, pup.y, 3);
  }, 1.3);
}

// ------------------------------------------------------------------ hooks game.js calls
function quirkTick(dt) {
  if (!save || !Z) return;
  if (G.intro) { if (GOOF.act) endGoof(); return; }
  if (GOOF.act === 'flop') { GOOF.t += dt; if (GOOF.t > 1.2 || witch.moving || pup.mode !== 'goof') endGoof(); return; }
  if (GOOF.act) { goofTick(dt); return; }
  if (G.t >= GOOF.next && canGoof() && !goof()) GOOF.next = G.t + 12;
}
function quirkEntered() {
  if (GOOF.act) endGoof();
  GOOF.tongueUntil = 0;
  GOOF.next = Math.max(GOOF.next, G.t + 15);
}
// stars round her head when she's dizzy, her woofs when she joins Pika's barking, and Pika's "…" (cabin.js)
function drawQuirkFx() {
  if (pup.anim === 'side_bark' && pup.fi % 2 === 0) drawWoof(q(pup.x), q(pup.y) - Math.round(pup.hy || 0), pup.flip);
  if (G.t < GOOF.starsUntil && pup.anim === 'down_dizzy') {
    const n = P.pets[pup.key].anims[pup.anim].frames.length, head = q(pup.y) - P.feet[1] + frameTop(pup.key, pup.anim, pup.fi % n);
    const age = G.t - GOOF.starsFrom;
    for (let i = 0; i < 3; i++) {
      const a = age * 5 + i * Math.PI * 2 / 3;
      ballPix(STAR.map(r => r), q(pup.x) - 1 + Math.round(Math.cos(a) * 8), head - 3 + Math.round(Math.sin(a) * 2.5), false, FX_PAL);
    }
  }
  for (const m of mates) {
    if (!m.dots || G.t > m.dots) continue;
    const A = P.pets[m.key].anims[m.anim], head = q(m.y) - P.feet[1] + frameTop(m.key, m.anim, m.fi % A.frames.length) - Math.round(m.hy || 0);
    const left = m.dots - G.t, age = 2.4 - left;
    if (left < .15) ctx.globalAlpha = left / .15;
    ballPix(DOTS, q(m.x) - 5, head - 11 + (age < .07 ? 2 : 0), false, FX_PAL);
    ctx.globalAlpha = 1;
  }
}
