'use strict';
// Both pups come along, and a double tap to run.
//
// Out of doors Yuuki trots at her heels (she's `pup`, the one the rest of the
// game talks to) and Pika follows a little way behind her (`tag`). When she
// stops they sit either side of her. When it's Pika's turn (today's hidden
// find, or a lost dog that needs her nose) the two swap places: Pika steps up
// to be `pup` for the job and Yuuki falls in behind, and once it's done and
// she walks on, Yuuki's back in front. In the cabin Yuuki keeps at her heels
// and Pika potters about with Queso (cabin.js); both come out with her.
//
// A second tap close on the first, and she runs there instead of walking, a
// little dust at her heels. The pups keep up.
// Loaded after lostdogs.js; shares the page's globals.

const GAP = 21;                    // how far behind Yuuki Pika keeps, along the way she came

// ------------------------------------------------------------------ who's in front
// everything that makes the pup the pup trades over, all at once, so each dog
// keeps where she is and what she's doing; only the jobs change hands
function swapRoles() {
  const a = {...pup}, b = {...tag};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (k === 'on') continue;
    if (k in b) pup[k] = b[k]; else delete pup[k];
    if (k in a) tag[k] = a[k]; else delete tag[k];
  }
}
// free to change places: following her, nothing under way
const settled = a => a.mode === 'follow' && !a.arrive && !(a.path && a.path.length) && !a.hold && !a.pose && !a.napping && !a.bedHop && !a.hy;
const ballBusy = () => (typeof BALL !== 'undefined' && BALL.state === 'mouth') || (typeof ballOn === 'function' && ballOn()) || (typeof GOOF !== 'undefined' && GOOF.act);
// the pup for the job (key), up in front: true if she is now
function upFront(key) {
  if (pup.key === key) return true;
  if (!tag.on || tag.key !== key || !settled(pup) || ballBusy()) return false;
  Object.assign(tag, {act: null, actUntil: 0, mode: 'follow', path: [], arrive: null});
  swapRoles();
  return true;
}
const onJob = () => (typeof DG !== 'undefined' && (DG.lead || DG.digging)) || PP.sniff || PP.digging;

// ------------------------------------------------------------------ where the one behind goes
// a spot beside (x, y) with room for a pup, on the same side of any wall, out
// away from her if there's a choice
function pupBeside(x, y) {
  const ux = x - witch.x, uy = y - witch.y, d = Math.hypot(ux, uy), bx = d > 1 ? ux / d : 0, by = d > 1 ? uy / d : 1;
  for (const r of [15, 19, 24, 30]) {
    let best = null, bs = -9;
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r * .7);
      if (!free(px, py) || !free(px - 5, py) || !free(px + 5, py) || Math.hypot(px - witch.x, py - witch.y) < 12 || !lineFree([x, y], [px, py])) continue;
      const sc = Math.cos(a) * bx + Math.sin(a) * by;
      if (sc > bs) { bs = sc; best = [px, py]; }
    }
    if (best) return best;
  }
  return nearestFree(x + 14, y + 2);
}
function tagGoal() {
  if (witch.still < .45) { tag.sit = null; return trailPoint(LAG + GAP); }   // a beat after Yuuki, so they don't jostle for one spot
  // she's stopped: the other side of her from the pup in front (worked out once, while they stay put)
  const [ax, ay] = pup.mode === 'follow' ? pupGoal() : [pup.x, pup.y];
  let c = tag.sit;
  if (!c || Math.hypot(c.w[0] - witch.x, c.w[1] - witch.y) >= 1 || Math.hypot(c.p[0] - ax, c.p[1] - ay) >= 4) {
    c = tag.sit = {w: [witch.x, witch.y], p: [ax, ay], at: sitSpot(ax, ay)};
    // over to her other side: round in front of her feet, not through her
    const from = Math.sign(tag.x - witch.x), to = Math.sign(c.at[0] - witch.x), via = [witch.x + to * 7, witch.y + 14];
    if (from && to && from !== to && Math.abs(tag.y - witch.y) < 12 && free(via[0], via[1]) && lineFree([tag.x, tag.y], via)) c.via = via;
  }
  if (c.via && Math.sign(tag.x - witch.x) !== Math.sign(c.at[0] - witch.x)) return c.via;
  c.via = null;
  return c.at;
}
function sitSpot(ax, ay) {
  const right = witch.dir === 'side' && !witch.flip ? 1 : witch.dir === 'side' ? -1 : (pup.x >= witch.x ? 1 : -1);
  for (const [ox, oy] of [[-21 * right, 3], [21 * right, 3], [-16 * right, 11], [16 * right, 11], [0, 14], [-34 * right, 6], [34 * right, 6], [0, 24]]) {
    const x = witch.x + ox, y = witch.y + oy;
    if (free(x, y) && free(x - 5, y) && free(x + 5, y) && Math.hypot(x - ax, y - ay) >= 15 && lineFree([witch.x, witch.y], [x, y])) return [x, y];
  }
  // no room either side of her: just by Yuuki, then, or where she is if that'll do
  if (Math.hypot(tag.x - ax, tag.y - ay) >= 14 && Math.hypot(tag.x - witch.x, tag.y - witch.y) < 40) return [tag.x, tag.y];
  return pupBeside(ax, ay) || [tag.x, tag.y];
}
// walking along behind: never right up the back of the one in front
function heel(want, dx, dy) {
  const ox = pup.x - tag.x, oy = pup.y - tag.y, od = Math.hypot(ox, oy), d = Math.hypot(dx, dy) || 1;
  if (od < 17 && (ox * dx + oy * dy) / d > od * .5) return Math.min(want, Math.max(0, (pup.v || 0) * .9 - (17 - od) * 4));
  return want;
}

// ------------------------------------------------------------------ every frame (game.js calls this after the pup)
function packTick(dt) {
  runTick(dt);
  if (!tag.on || G.intro) return;
  // the job's done and she's walking on: Yuuki back in front
  if (pup.key !== 'grey' && witch.moving && settled(pup) && !pup.act && !onJob() && !ballBusy()) swapRoles();
  if (tag.happy > 0) tag.happy -= dt;
  if (tag.act && (witch.moving || G.t > (tag.actUntil || 0))) { tag.act = null; tag.actUntil = 0; }
  let moving = false;
  if (tag.happy <= 0 || witch.moving) {
    const [gx, gy] = tagGoal();
    moving = followStep(tag, gx, gy, dt, witch.moving && pup.mode === 'follow' ? heel : null);
  }
  if (!moving) tag.v = 0;
  tag.moving = moving;
  tag.still = moving ? 0 : (tag.still || 0) + dt;
  // Pika, sitting pretty now and then; Yuuki, her tongue out
  if (!moving && !tag.act && tag.still > 5 && Math.random() < dt / 9) { tag.act = tag.key === 'blonde' ? 'down_poise' : 'down_blep'; tag.actUntil = G.t + 2.8; }
  const anim = moving ? `${tag.dir}_walk` : tag.act || (tag.happy > 0 ? 'down_happy' : 'down_idle'), A = P.pets[tag.key].anims[anim];
  const pace = moving ? 52 / Math.max(26, tag.v) : 1;
  animate(tag, anim, A.frames.length, i => (Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms) * pace, dt);
}
function drawTag() {
  const fx = q(tag.x), fy = q(tag.y), [ax, ay] = P.feet;
  ctx.fillStyle = 'rgba(30,60,20,.28)'; ctx.fillRect(fx - 5, fy + 1, 11, 1); ctx.fillRect(fx - 3, fy + 2, 7, 1);
  const A = P.pets[tag.key].anims[tag.anim];
  const img = petFrame(tag.key, tag.anim, tag.fi % A.frames.length);
  ctx.save();
  if (tag.anim.startsWith('side') && tag.flip) { ctx.translate(fx * 2 + 1, 0); ctx.scale(-1, 1); }
  ctx.drawImage(img, fx - ax, fy - ay);
  ctx.restore();
  drawBone(tag, fx, fy);                     // Yuuki's bone, if she's the one behind (pups.js)
}
function packItems(items) {
  if (tag.on && !G.intro) items.push([tag.y + .5, drawTag]);
}

// ------------------------------------------------------------------ a pat for the one behind
const _pupTapPK = pupTap;
pupTap = function (x, y) {
  if (_pupTapPK(x, y)) return true;
  if (!save || !tag.on || G.intro || tag.moving) return false;
  if (Math.abs(x - tag.x) > 9 || y < tag.y - 21 || y > tag.y + 3) return false;
  const pat = () => {
    faceToward(witch, tag.x - witch.x, tag.y - witch.y);
    hearts.push({x: tag.x, y: tag.y - 26, t: G.t});
    if (tag.key === 'blonde') {
      bubble(oneOf(AWAKE), witch.x, witch.y - 60, 3);
      tag.act = Math.random() < .5 ? 'down_paw' : 'down_poise'; tag.actUntil = G.t + 2.2;
    } else {
      bubble(oneOf(PATS), witch.x, witch.y - 60, 3.2);
      tag.happy = 1.4;
    }
  };
  if (Math.hypot(witch.x - tag.x, witch.y - tag.y) > 22) {
    const spot = nearestFree(tag.x + (witch.x > tag.x ? 13 : -13), tag.y + 2);
    if (spot && walkTo(spot[0], spot[1], () => setTimeoutGame(pat, .1))) return true;
  }
  pat();
  return true;
};

// ------------------------------------------------------------------ arriving somewhere: Yuuki at her heels, Pika just behind
const _zoneEnteredPK = zoneEntered;
zoneEntered = function (id) {
  if (pup.key !== 'grey') {                  // whoever was in front, Yuuki has the pup's place by the way in
    const at = [pup.x, pup.y];
    swapRoles();
    Object.assign(pup, {x: at[0], y: at[1], path: [], v: 0, dir: 'down', anim: 'down_idle', fi: 0, mode: 'follow', act: null, hold: false,
      arrive: null, speed: 0, sniffing: false});
  }
  if (save && 'along' in save) delete save.along;     // from when they took turns
  _zoneEnteredPK(id);                                 // (the cabin sees tag.on, and takes Pika in with her)
  tag.on = !!save && !G.intro && !Z.indoor;
  if (!tag.on) return;
  const at = pupBeside(pup.x, pup.y) || [pup.x, pup.y];
  Object.assign(tag, {key: 'blonde', x: at[0], y: at[1], path: [], mode: 'follow', arrive: null, act: null, actUntil: 0, hold: false, pose: null,
    speed: 0, sniffing: false, happy: 0, napping: false, lift: 0, hy: 0, v: 0, moving: false, still: 0, route: null, dir: 'down', flip: false,
    anim: 'down_idle', fi: 0, ft: 0, bedHop: null, inBed: false, sit: null});
  const sit = tagGoal();                              // straight to her place beside her, if there's one
  if (Math.hypot(sit[0] - pup.x, sit[1] - pup.y) >= 14 && free(sit[0], sit[1])) [tag.x, tag.y] = sit;
  tag.sit = null;
};

// ------------------------------------------------------------------ a double tap: she runs
const RUNNING = {last: null, dust: 0}, DUST = [];
const _tapWorldPK = tapWorld;
tapWorld = function (x, y) {
  const p = RUNNING.last, dbl = p && G.t - p.t < .36 && Math.hypot(x - p.x, y - p.y) < 30;
  RUNNING.last = dbl ? null : {x, y, t: G.t};
  // the second tap of two, while the first has her setting off: run there instead
  if (dbl && save && !G.intro && !G.fade && !G.busy && witch.path.length) {
    witch.run = true; save.tut.ran = 1;
    taps.push({x, y, t: G.t});
    return;
  }
  _tapWorldPK(x, y);
};
// a little dust at her heels, kicked up behind her and settling
function runTick(dt) {
  for (const d of DUST) d.t += dt;
  while (DUST.length && DUST[0].t > DUST[0].life) DUST.shift();
  if (!witch.run || !witch.moving || witch.v < SPEED + 8) { RUNNING.dust = 0; return; }
  RUNNING.dust += dt;
  if (RUNNING.dust < .07) return;
  RUNNING.dust = 0;
  const [hx, hy] = witch.heading || [0, 0];
  DUST.push({x: witch.x - hx * 6 + (Math.random() - .5) * 5, y: witch.y + 1 - hy * 3 + Math.random() * 1.5, vx: -hx * 8, t: 0, life: .5 + Math.random() * .2, zone: G.zone});
}
// drawn over the pups' paws, so it shows as they run through it
const _drawQuirkFxPK = drawQuirkFx;
drawQuirkFx = function (t) {
  _drawQuirkFxPK(t);
  for (const d of DUST) {
    if (d.zone !== G.zone) continue;
    const k = d.t / d.life, x = Math.round(d.x + d.vx * d.t), y = Math.round(d.y - k * 4);
    ctx.globalAlpha = .95 * (1 - k * k);
    if (k < .22) { ctx.fillStyle = '#fbf6ea'; ctx.fillRect(x - 1, y - 1, 2, 2); }
    else if (k < .55) {                               // a little cloud, a shade darker underneath
      ctx.fillStyle = '#fbf6ea'; ctx.fillRect(x - 1, y - 2, 3, 1); ctx.fillRect(x - 2, y - 1, 5, 1);
      ctx.fillStyle = '#e6d9be'; ctx.fillRect(x - 1, y, 3, 1);
    } else {                                          // spreading out as it settles
      ctx.fillStyle = '#fbf6ea'; ctx.fillRect(x - 2, y - 2, 2, 1); ctx.fillRect(x + 1, y - 2, 2, 1); ctx.fillRect(x - 3, y - 1, 7, 1);
      ctx.fillStyle = '#e6d9be'; ctx.fillRect(x - 2, y, 5, 1);
    }
  }
  ctx.globalAlpha = 1;
};
TIPS.push({key: 'run', text: 'Double tap to run', at: () => [witch.x, witch.y - 58],
  when: () => save.tut.walkFar && idleFor(1.5) && !Z.indoor, done: () => save.tut.ran, secs: 7});
// she's walked a fair way by now: time she knew she could run
const _updateWitchPK = updateWitch;
updateWitch = function (dt) {
  _updateWitchPK(dt);
  if (!save || save.tut.walkFar || !witch.moving || witch.run || G.intro) return;
  RUNNING.walked = (RUNNING.walked || 0) + witch.v * dt;
  if (RUNNING.walked > 900) save.tut.walkFar = 1;
};
