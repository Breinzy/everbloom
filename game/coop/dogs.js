'use strict';
// The pups at Our Ranch. There's one Yuuki and one Pika, and they're in the same place on
// both phones: they live here, and don't trot after anybody. (In solo they follow her, and
// either can be `pup` or `tag`; here Yuuki's always `pup`, the grey one, and Pika's `tag`.)
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, K = E.parts.dogs = {};
  pup.key = 'grey'; tag.key = 'blonde'; tag.on = true;
  const PIKA = [356, 226];                                                  // by the pups' bed, where she can see everyone
  // the same mood on both phones: it goes by the ranch's clock, not by a roll of each phone's own dice
  const mood = (seed, list, secs) => list[Math.abs(Math.imul(Math.floor(W.now() / 1000 / secs) + seed, 2654435761) >> 8) % list.length];
  const dog = (a, anim, dt) => {
    const A = P.pets[a.key].anims[anim] || P.pets[a.key].anims.down_idle, pace = a.moving ? 52 / Math.max(26, a.v || 26) : 1;
    if (a.hold && !a.moving) { a.anim = anim; a.fi = 0; return; }
    animate(a, anim, A.frames.length, i => (Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms) * pace, dt);
  };
  K.dog = dog;
  // where Yuuki waits: just by her ball, whichever side has room (on its right for choice, so her tail's never over it)
  K.by = ([x, y]) => { for (const s of [1, -1]) if (roomy(x + 13 * s, y - 3)) return [x + 13 * s, y - 3, s < 0]; return [x, y - 4, true]; };
  K.settle = () => {
    if (!W.ball) return;
    const r = W.ball.state === 'rest' ? W.ball.rest : W.ball.back, [x, y, flip] = K.by(r);
    Object.assign(BALL, {state: 'ground', x: r[0], y: r[1], h: 0});
    Object.assign(pup, {x, y, path: [], v: 0, moving: false, mode: 'home', dir: 'down', flip, act: null, hold: false, happy: 0, speed: null, hy: 0});
  };
  K.pikaAt = PIKA;
  E.on('entered', () => { Object.assign(tag, {x: PIKA[0], y: PIKA[1], path: [], dir: 'down', moving: false, v: 0}); K.settle(); });

  // a pat: the same for both of you to see
  K.pat = (a, quiet) => {
    a.happy = 1.4; patBounce(a); hearts.push({x: a.x, y: a.y - 28, t: G.t});
    if (!quiet && E.parts.people) E.parts.people.note({k: 'pat', dog: a.key});
  };
  const near = (a, x, y) => Math.abs(x - a.x) < 12 && y > a.y - 24 && y < a.y + 5;
  S.tap(60, (x, y) => {
    const a = near(pup, x, y) ? pup : near(tag, x, y) ? tag : null;
    if (!a || a.moving) return false;
    const go = () => { faceToward(witch, a.x - witch.x, a.y - witch.y); witch.anim = witch.dir + '_idle'; K.pat(a); };
    if (Math.hypot(witch.x - a.x, witch.y - a.y) < 22 || !walkTo(a.x + (witch.x > a.x ? 15 : -15), a.y + 2, go)) go();
    return true;
  });
  K.call = () => S.say('Yuuki’s just there, by her ball.');

  K.yuuki = dt => dog(pup, pup.happy > 0 ? 'down_happy' : mood(3, ['down_idle', 'down_idle', 'down_idle', 'down_blep', 'down_happy'], 6), dt);
  K.pika = dt => dog(tag, tag.happy > 0 ? 'down_happy' : mood(8, ['down_idle', 'down_poise', 'down_idle', 'down_sleep', 'down_sleep'], 11), dt);
  updatePup = dt => {
    for (const a of [pup, tag]) if (a.happy > 0) a.happy -= dt;
    K.yuuki(dt); K.pika(dt);
  };
  ballTick = dt => { flyBall(dt); puffTick(dt); };
  packItems = items => items.push([tag.y + .5, () => {
    footShadow(tag.x, tag.y + 1, 9.5, 3, .5);
    drawActor(tag, petFrame(tag.key, tag.anim, tag.fi % P.pets[tag.key].anims[tag.anim].frames.length));
  }]);
  zoneEntered = () => { puffs = []; };
})();
