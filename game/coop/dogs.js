'use strict';
// The pups at Our Ranch. There's one Yuuki and one Pika, and they're in the same place on
// both phones: they live here, and don't trot after anybody. (In solo they follow her, and
// either can be `pup` or `tag`; here Yuuki's always `pup`, the grey one, and Pika's `tag`.)
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, K = E.parts.dogs = {};
  pup.key = 'grey'; tag.key = 'blonde'; tag.on = true;
  const PIKA = [356, 226];                                                  // by the pups' bed, where she can see everyone
  // the same mood on both phones: it goes by the ranch's clock, not by a roll of each phone's own dice
  const dice = K.dice = (seed, s) => { let x = seed ^ 0x9e3779b9; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); x = Math.imul(x ^ x >>> 15, 2246822519); x = Math.imul(x ^ x >>> 13, 3266489917); x ^= x >>> 16; return ((x >>> 0) + .5) / 4294967296; };
  const mood = (seed, list, secs) => list[Math.abs(Math.imul(Math.floor(W.now() / 1000 / secs) + seed, 2654435761) >> 8) % list.length];
  const dog = (a, anim, dt) => {
    if (!P.pets[a.key].anims[anim]) anim = 'down_idle';                      // (they haven't all got the same pictures)
    const A = P.pets[a.key].anims[anim], pace = a.moving ? 52 / Math.max(26, a.v || 26) : 1;
    if (a.hold && !a.moving) { a.anim = anim; a.fi = 0; return; }
    animate(a, anim, A.frames.length, i => (Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms) * pace, dt);
  };
  K.dog = dog;
  // where Yuuki waits: just by her ball, whichever side has room (on its right for choice, so her tail's never over it)
  K.by = ([x, y]) => { for (const s of [1, -1]) if (roomy(x + 13 * s, y - 3)) return [x + 13 * s, y - 3, s < 0]; return [x, y - 4, true]; };
  K.settle = () => {
    K.run = null; pup.act = null; pup.hold = false;
    if (!W.ball) return;
    const r = W.ball.state === 'rest' ? W.ball.rest : W.ball.back, [x, y, flip] = K.by(r);
    Object.assign(BALL, {state: 'ground', x: r[0], y: r[1], h: 0});
    Object.assign(pup, {x, y, path: [], v: 0, moving: false, mode: 'home', dir: 'down', flip, happy: 0, speed: null, hy: 0});
  };

  // ---------------------------------------------------------------- fetch
  // One ball, one Yuuki. A throw's agreed once, by the ranch: where it lands and whose feet
  // she brings it to. Both phones are told that and nothing more, and each plays it out by
  // itself from the same few points, from the same moment. (None of the zoomies, wrong turns
  // or dice of solo's ball.js: only its ball, its arc and its dust.)
  const now = () => W.now(), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function arc(from, land) {
    const d = dist(from, land) || 1, ux = (land[0] - from[0]) / d, uy = (land[1] - from[1]) / d, legs = [];
    let a = [land[0] - ux * 15, land[1] - uy * 15], b;
    legs.push({x0: from[0], y0: from[1], x1: a[0], y1: a[1], h0: 17, peak: 20 + d * .16, T: .46 + d / 260});
    for (const [len, peak, T, roll] of [[9, 6, .3], [4, 2.5, .2], [2, 0, .24, true]]) { b = [a[0] + ux * len, a[1] + uy * len]; legs.push({x0: a[0], y0: a[1], x1: b[0], y1: b[1], h0: 0, peak, T, roll}); a = b; }
    Object.assign(BALL, {state: 'air', legs, leg: 0, lt: 0, x: from[0], y: from[1], h: 17, rest: land.slice()});
  }
  function go(to, speed) {                                                  // off she goes, by the shortest way
    pup.path = findPath([pup.x, pup.y], nearestFree(to[0], to[1]) || to) || [to.slice()];
    if (typeof speed === 'function') speed = speed(pathLen(pup.path, [pup.x, pup.y]));
    pup.speed = speed; pup.v = speed; pup.act = null; pup.hold = false;
  }
  const phase = p => { K.run.phase = p; K.run.pt = 0; };
  const PLAY = {
    ready(R) { if (R.pt < .2) return; arc(R.b.hand, R.b.land); go(nose(R.b.land), 116); puffs.length < 20 && puff(pup.x, pup.y, 3); phase('chase'); },
    chase(R) {
      if (pup.path.length) return;
      if (BALL.state === 'air') { faceToward(pup, BALL.x - pup.x, BALL.y - pup.y); pup.act = 'down_idle'; return; }
      pup.dir = 'down'; pup.act = 'down_happy'; phase('got');
    },
    got(R) {
      if (R.pt < .45) return;
      BALL.state = 'mouth';
      const left = (R.b.end - now()) / 1000 - .3;                            // as fast as gets her there in time
      const [x, y, flip] = K.by(R.b.back); R.flip = flip;
      go([x, y], len => clamp(len / Math.max(.4, left - R.behind), 42, 150)); phase('carry');
    },
    carry(R) { if (pup.path.length) return; done(R); },
  };
  function done(R) {
    BALL.state = 'ground'; [BALL.x, BALL.y] = R.b.back; BALL.h = 0;
    pup.dir = 'down'; pup.flip = R.flip; pup.act = null; pup.speed = null; pup.v = 0; pup.happy = 1.1;
    K.run = null; K.droppedAt = G.t;
    if (!R.quick) hearts.push({x: pup.x, y: pup.y - 28, t: G.t});
  }
  function turn(dt) {
    const R = K.run;
    R.pt += dt;
    if (pup.path.length) { pup.moving = true; step(pup, dt, pup.speed); if (!pup.path.length) pup.moving = false; } else pup.moving = false;
    if (R.phase) PLAY[R.phase](R);
  }
  K.play = b => {
    if (!Z || !S.out()) return;                                              // (indoors: it's all caught up with on the way out)
    if (!b || b.state !== 'thrown' || now() >= b.end) { if (!K.run || (b && b.id !== K.run.b.id)) K.settle(); return; }
    if (K.run && K.run.b.id === b.id) return;                                // (heard it twice)
    const [x, y, flip] = K.by(b.was);
    Object.assign(pup, {x, y, flip, dir: 'down', path: [], moving: false, act: null, happy: 0});
    K.run = {b, pt: 0, phase: b.kind === 'recall' ? 'got' : 'ready', behind: 0};
    BALL.state = b.kind === 'recall' ? 'ground' : 'held'; [BALL.x, BALL.y] = b.was;
    if (b.kind === 'throw') { const a = b.from === E.seat ? witch : E.parts.people.him; if (!a.moving) faceToward(a, b.land[0] - a.x, b.land[1] - a.y); }
    // came in partway through: the part that's been missed, all at once
    const missed = Math.min(20, (now() - b.start) / 1000);
    if (missed > .35) { K.run.quick = missed > 2; for (let t = 0; t < missed && K.run; t += .05) { K.run.behind = missed - t; flyBall(.05); turn(.05); } if (K.run) K.run.behind = 0; puffs = []; }
  };
  E.on('ball', b => K.play(b));
  S.lively.push(() => tag.moving && S.sees(tag.x, tag.y, 30));
  S.lively.push(() => K.run && (S.sees(pup.x, pup.y, 30) || S.sees(BALL.x, BALL.y, 30)));

  const busy = () => K.run || (W.ball && W.ball.state === 'thrown' && now() < W.ball.end);
  const him = () => { const h = E.parts.people.him; return h.here ? h : null; };
  const mine = () => E.parts.people.near(185);                               // both of them about
  let asking = false;
  async function send(kind, to, at) {
    if (asking) return;
    asking = true;
    const him = E.parts.people.him;
    try {
      const r = await W.act(kind, {id: crypto.randomUUID(), v: W.ball.v, to: to || 'me', me: at || [witch.x, witch.y].map(Math.round), them: to === 'other' ? [him.x, him.y].map(Math.round) : null});
      if (!r.ok && r.code === 'away') S.away();
      else if (!r.ok && r.code !== 'busy' && r.code !== 'unsure') S.say('Not from here.', 1.6);
      if (r.ok) K.thrown = (K.thrown || 0) + 1;
    } finally { asking = false; }
  }
  K.bring = me => busy() || asking ? null : send('recall', 'me', me);                  // (here with it, please: without anybody having called her)
  K.toss = to => {
    if (!W.live()) { S.away(); return; }
    if (busy()) { W.refresh().catch(() => {}); return; }                     // she's off after it already: just see how that's going
    const b = [BALL.x, BALL.y], there = () => setTimeoutGame(() => { if (!busy() && dist([witch.x, witch.y], b) < 40) send('throw', to === 'other' && mine() ? 'other' : 'me'); }, .06);
    if (dist([witch.x, witch.y], b) <= 22) { there(); return; }
    const spot = nearestFree(b[0] + (witch.x > b[0] ? 10 : -10), b[1] + 2);
    if (!spot || !walkTo(spot[0], spot[1], there)) there();
  };
  S.tap(20, (x, y) => {
    if (BALL.state !== 'ground' || Math.abs(x - BALL.x) > 9 || y < BALL.y - 13 || y > BALL.y + 8) return false;
    S.unchip('ball'); K.toss('other');
    return true;
  });
  // by the ball: what a tap will do, so nobody has to guess
  S.ticks.push(() => {
    const d = dist([witch.x, witch.y], [BALL.x, BALL.y]), want = BALL.state === 'ground' && !busy() && !asking && W.live() && !witch.sit && !witch.moving && witch.still > .4 && !K.hush() && d < (K.thrown > 2 ? 34 : 62);
    // over the ball, or over the head of whoever's standing right by it
    const top = () => [witch, him()].reduce((y, a) => a && Math.abs(a.x - BALL.x) < 44 && Math.abs(a.y - BALL.y) < 40 ? Math.min(y, a.y - 60) : y, BALL.y - 24);
    // and never over something that wants a tap of its own, like a ripe bed: the ball can still be tapped
    const covers = () => { const w = (mine() ? 118 : 40) / 2, y = top(); for (let i = -2; i <= 2; i++) for (let j = 0; j <= 3; j++) if (E.parts.people.behind.some(f => f(BALL.x + w * i / 2, y - j * 8))) return true; return false; };
    if (!want || covers()) { S.unchip('ball'); return; }
    if (S.chipped() && S.chipped() !== 'ball') return;
    const both = mine();
    if (S.chipped() === 'ball' && K.both !== both) S.unchip('ball');
    K.both = both;
    S.chip('ball', () => [BALL.x, top()], both ? [[`Bring it to ${E.name(E.other)}`, () => K.toss('other')], ['Fetch', () => K.toss('me')]] : [['Fetch', () => K.toss('me')]]);
  });
  // the paw: she comes, ball and all, from wherever it was left
  K.call = () => {
    if (!W.live()) { S.away(); return; }
    if (busy()) { S.say('Yuuki’s on her way.', 1.8); return; }
    if (dist([witch.x, witch.y], [BALL.x, BALL.y]) < 46) { S.say('Yuuki’s just here.', 1.8); return; }
    send('recall');
  };

  // Pika: by the pups' bed, or wherever else she'd like to be. Each part says (the pond, her carrot): the first that wants her has her
  K.hush = () => false;                                                      // (looking for something else just now, so there's no word about the ball)
  K.BED = K.pikaAt = PIKA; K.pikaThere = 0;                                  // (there: since when)
  const wants = [];
  K.want = (at, f) => { wants.push([at, f]); wants.sort((a, b) => a[0] - b[0]); };
  const wanted = () => { for (const [, f] of wants) { const p = f(); if (p) return p; } return PIKA; };
  S.ticks.push(() => K.pikaGo(wanted()));
  K.pikaGo = to => {
    if (to === K.pikaAt) return;
    K.pikaAt = to; K.pikaThere = G.t;
    const seen = S.sees(tag.x, tag.y, 20) || S.sees(to[0], to[1], 20);
    if (!seen) { Object.assign(tag, {x: to[0], y: to[1], path: [], moving: false, dir: 'down', flip: false}); return; }
    let path = findPath([tag.x, tag.y], nearestFree(to[0], to[1]) || to) || [to.slice()];
    // from right across the ranch, she's already most of the way
    while (path.length > 1 && pathLen(path, [tag.x, tag.y]) > 130 && !S.sees(path[0][0], path[0][1], 14)) { [tag.x, tag.y] = path[0]; path.shift(); }
    const len = pathLen(path, [tag.x, tag.y]);
    if (len > 130 && !S.sees(tag.x, tag.y, 14)) { const [nx, ny] = path[0], d = Math.hypot(nx - tag.x, ny - tag.y), k = Math.min(1, (len - 130) / d); tag.x += (nx - tag.x) * k; tag.y += (ny - tag.y) * k; }
    tag.path = path;
  };
  // the pups are out on the ranch. Come out of the farmhouse and they're wherever they've got to by now
  E.on('entered', () => {
    K.pikaAt = wanted(); K.pikaThere = G.t; K.run = null;
    Object.assign(tag, {x: K.pikaAt[0], y: K.pikaAt[1], path: [], dir: 'down', moving: false, v: 0});
    if (!S.out()) { for (const a of [pup, tag]) Object.assign(a, {x: -99, y: -99, path: [], moving: false}); BALL.state = 'none'; return; }
    K.settle(); K.play(W.ball);
  });

  // a pat: the same for both of you to see
  K.pat = (a, quiet) => {
    a.happy = 1.4; patBounce(a); hearts.push({x: a.x, y: a.y - 28, t: G.t});
    if (!quiet && E.parts.people) E.parts.people.note({k: 'pat', dog: a.key});
  };
  const near = (a, x, y) => Math.abs(x - a.x) < 12 && y > a.y - 24 && y < a.y + 5;
  S.tap(60, (x, y) => {
    const a = near(pup, x, y) ? pup : near(tag, x, y) ? tag : null;
    if (!a || a.moving) return false;
    const go = () => { faceToward(witch, a.x - witch.x, a.y - witch.y); witch.anim = witch.dir + '_idle'; K.pat(a); E.emit('patted', a); };
    if (Math.hypot(witch.x - a.x, witch.y - a.y) < 22 || !walkTo(a.x + (witch.x > a.x ? 15 : -15), a.y + 2, go)) go();
    return true;
  });
  // (what they've got used to doing is carrot.js's and habits.js's to say: a pose, or nothing)
  const poses = {grey: [], blonde: []};
  K.posing = (key, at, f) => { poses[key].push([at, f]); poses[key].sort((a, b) => a[0] - b[0]); };
  const pose = key => { for (const [, f] of poses[key]) { const p = f(); if (p) return p; } return null; };
  const posed = (a, p, dt) => { a.hold = !!p.hold; dog(a, p.anim, dt); a.hold = false; };
  K.yuuki = dt => K.run ? dog(pup, pup.moving ? `${pup.dir}_walk` : pup.act || 'down_idle', dt) : !(pup.happy > 0) && (yp = pose('grey')) ? posed(pup, yp, dt) : dog(pup, pup.happy > 0 ? 'down_happy' : mood(3, ['down_idle', 'down_idle', 'down_idle', 'down_blep', 'down_happy'], 6), dt);
  K.pika = dt => {
    if (tag.path.length) { tag.moving = true; step(tag, dt, 58); if (!tag.path.length) { tag.moving = false; tag.dir = 'down'; tag.flip = false; K.pikaThere = G.t; } dog(tag, `${tag.dir}_${tag.moving ? 'walk' : 'idle'}`, dt); return; }
    tag.moving = false; const p = tag.happy > 0 ? null : pose('blonde'); if (p) posed(tag, p, dt); else rest(dt);
  };
  let yp = null;
  const rest = dt => dog(tag, tag.happy > 0 ? 'down_happy' : mood(8, ['down_idle', 'down_poise', 'down_idle', 'down_sleep', 'down_sleep'], 11), dt);
  updatePup = dt => {
    if (!S.out()) return;
    for (const a of [pup, tag]) if (a.happy > 0) a.happy -= dt;
    K.yuuki(dt); K.pika(dt);
  };
  ballTick = dt => {
    puffTick(dt);
    if (!S.out()) return;
    flyBall(dt);
    if (!K.run) return;
    turn(dt);
    if (K.run && now() > K.run.b.end + 1200) K.settle();                      // whatever held her up, that's where they are
  };
  const _drawPup = drawPup;
  drawPup = () => { if (S.out()) _drawPup(); };
  packItems = items => S.out() && items.push([tag.y + .5, () => {
    footShadow(tag.x, tag.y + 1, 9.5, 3, .5);
    drawActor(tag, petFrame(tag.key, tag.anim, tag.fi % P.pets[tag.key].anims[tag.anim].frames.length));
  }]);
  zoneEntered = () => { puffs = []; };
})();
