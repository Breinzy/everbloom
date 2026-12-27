'use strict';
// Habits. Where the pups and Queso like to be, and how they say hello.
//
// Where they like to be is for both of them: a pat from either counts towards the place it's
// given in, so Queso ends up with whichever spot he's been made most of in, and Pika goes and
// watches the pond more the more she's been patted there. Which place it is just now goes by
// the ranch's clock, so it's the same on both phones (dogs.js, cabin.js).
// How they say hello is each one's own: it goes by who's patted them, and the other one's
// doesn't come into it. Neither ever goes down.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people, K = E.parts.dogs, C = E.parts.cabin, B = E.parts.book, L = E.parts.pond, R = E.parts.carrot, H = E.parts.habits = {};
  const PLANS = window.EBPlans, live = () => !!(W.snap && W.snap.habits), Q = C.queso;
  const LIKES = 3, KNOWS = 2, OWN = 5, NAME = {grey: 'Yuuki', blonde: 'Pika', cat: 'Queso'}, IT = {grey: 'she', blonde: 'she', cat: 'he'};
  const fond = H.fond = (pet, place) => { const f = live() && W.snap.habits.fond[pet]; return f && f[place] ? f[place].n : 0; };
  const hello = H.hello = pet => { const h = live() && W.snap.habits.hello[pet]; return h ? h.n : 0; };
  // the place they've been made most of in, once it's been a few times
  const best = H.best = pet => { const l = PLANS.haunts[pet].map(p => [p, fond(pet, p)]).sort((a, b) => b[1] - a[1])[0]; return l[1] >= LIKES ? l[0] : null; };
  const sound = (k, at) => { if (SND.ctx) FX[k](at); }, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), me = () => [witch.x, witch.y], him = () => O.him.here ? O.him : null;

  // ---------------------------------------------------------------- where they like to be
  C.likes = kind => 1 + .7 * Math.min(6, fond('cat', kind));
  // Pika and the pond, once there's somewhere to sit there: a while at a time, on the bank by herself. More often once it's hers
  const BANK = H.BANK = [626, 487], WATCH = 9 * 60e3;
  const watching = H.watching = () => live() && L.built() && K.dice(Math.floor(W.now() / WATCH), 'pond') < Math.min(.75, .2 + .11 * fond('blonde', 'pond'));
  K.want(40, () => watching() ? BANK : null);
  K.posing('blonde', 20, () => {
    if (K.pikaAt !== BANK) return null;
    const t = W.now() / 1000 % 23;                                           // the water, mostly: and a look round now and then
    if (t < 3) { tag.dir = 'down'; return {anim: 'down_idle'}; }
    if (t > 12 && t < 14) { tag.dir = 'side'; tag.flip = true; return {anim: 'side_sniff'}; }
    tag.dir = 'side'; tag.flip = true; return {anim: 'side_walk', hold: true};
  });
  // Yuuki brings her ball over to whoever's sat down outside, if nobody's using it
  const SPOT = [646, 528]; let sat = 0, brought = -99;
  const sits = H.sits = () => (witch.sit && S.out() && L.sat !== null) || !!(him() && S.out() && O.him.does && O.him.does.sit != null);
  S.ticks.push(dt => {
    const F = E.parts.fishing, mine = witch.sit && L.sat !== null && !F.me && !F.left(); sat = mine ? sat + dt : 0;                                // (not with a line in the water)
    if (!live() || !mine || sat < 4 || G.t - brought < 90 || K.run || BALL.state !== 'ground' || !W.ball || far([BALL.x, BALL.y], SPOT) < 90) return;
    if (W.now() - (W.ball.end || 0) < 20e3 || (him() && !him().sit && far([him().x, him().y], [BALL.x, BALL.y]) < 34) || (him() && him().sit && E.seat === 'alec')) return;       // (somebody's in the middle of a game with her; and if they're both sat down, it's one of them that asks)
    brought = G.t; K.bring(SPOT);
  });
  K.posing('grey', 30, () => sits() && far([pup.x, pup.y], SPOT) < 60 && fond('grey', 'seat') >= LIKES && W.now() / 1000 % 40 > 8 ? {anim: 'down_sleep'} : null);

  // ---------------------------------------------------------------- Yuuki, being Yuuki: a sneeze, or her own tail. The same one at the same moment on both
  const GOOF = 47e3; let snz = 0;
  const spin = t => { const i = Math.floor(t * 9) % 4; pup.dir = ['side', 'up', 'side', 'down'][i]; pup.flip = i === 2; return {anim: `${pup.dir}_walk`}; };
  K.posing('grey', 40, () => {
    const n = Math.floor(W.now() / GOOF), t = (W.now() - n * GOOF) / 1000, d = K.dice(n, 'goof');
    if (!live() || quietMotion.matches) return null;
    if (d < .16 && t < 1.55) { if (snz !== n && t > .85) { snz = n; if (S.sees(pup.x, pup.y, 0)) sound('sneeze', {x: pup.x, y: pup.y}); } pup.dir = 'down'; return {anim: 'down_sneeze'}; }
    if (d > .88) {
      if (t < 2.4) return spin(t);
      if (t < 4.6) { pup.dir = 'down'; pup.flip = false; return {anim: 'down_dizzy'}; }
    }
    return null;
  });
  S.lively.push(() => { const n = Math.floor(W.now() / GOOF), t = W.now() - n * GOOF; return t < 4600 && S.sees(pup.x, pup.y, 10) && (d => d < .16 || d > .88)(K.dice(n, 'goof')); });

  // ---------------------------------------------------------------- a pat: what it goes towards
  const placeOf = H.placeOf = a => {
    if (a === Q) return Q.spot ? Q.spot.id.replace(/\d+$/, '') : null;
    if (a === pup) return sits() && far([pup.x, pup.y], SPOT) < 60 ? 'seat' : 'ball';
    return K.pikaAt === BANK || far(K.pikaAt, SPOT) < 60 ? 'pond' : K.pikaAt === K.DOOR ? 'door' : 'bed';
  };
  const FOND = {
    chair: 'The armchair’s his. It’s settled.', cattree: 'Top deck of the cat tree. He likes a view.', beanbag: 'The beanbag. You could ask.', blanket: 'The pink blanket. He’s got it just right.', rug_heart: 'The middle of the heart rug.',
    rug_cloud: 'The cloud rug.', sill: 'The windowsill, for the birds.', bed: 'The foot of the bed.', tank: 'In front of the aquarium.', by: 'Next to whoever’s sitting down.'};
  const PUP = {grey: {ball: 'Right by her ball.', seat: 'At your feet, when you’re sat by the pond.'}, blonde: {bed: 'Her own bed, where she can see everyone.', door: 'By the front door.', pond: 'By the pond. She’s watching the fish.'}};
  const likes = H.likes = (pet, place) => (PUP[pet] || FOND)[place];
  const HI = {grey: ['She looks up when you come over.', 'She spins right round for you.'], blonde: ['She sits up when you come over.', 'She comes to meet you, and gives you a paw.'], cat: ['He opens an eye for you.', 'You get the slow blink.']};
  E.on('patted', async a => {
    if (!live() || !W.live()) return;
    const pet = a === Q ? 'cat' : a.key, place = placeOf(a); if (!place || !PLANS.haunts[pet].includes(place)) return;
    seen[pet] = G.t;                                                         // (that's hello said)
    const f = (W.snap.habits.fond[pet] || {})[place], h = W.snap.habits.hello[pet], old = (x, m) => !x || W.now() - x.t > m * 60e3;
    if (!old(f, PLANS.settle) && !old(h, PLANS.greet)) return;                // it wouldn't count yet, so there's no need to say
    const was = best(pet), r = await W.act('pat', {pet, place}); if (!r.ok) return;
    const now = best(pet);
    if (r.hello === OWN) setTimeoutGame(() => S.say(`${NAME[pet]}’s got a hello just for you now.`, 3.4), 1.6);
    else if (now && now !== was && r.fond) setTimeoutGame(() => S.say(`${NAME[pet]}’s got a favourite place. ${likes(pet, now)}`, 3.8), 1.6);
  });

  // ---------------------------------------------------------------- hello: when I come by, after a while away. Theirs to me, and the other one sees it too
  const seen = {}, AGAIN = 8 * 60; let coming = null, since = 0;
  const say = {
    grey(big) { H.hi.grey = {t: G.t, secs: big ? 2.6 : .9, anim: big ? 'spin' : 'down_happy'}; if (S.sees(pup.x, pup.y, 0)) sound('arf', {x: pup.x, y: pup.y}); },
    blonde(big, at) { if (big && at) coming = {at, t: G.t, until: G.t + pathLen(findPath(her(), at) || [at], her()) / 58 + 3}; else H.hi.blonde = {t: G.t, secs: 1.6, anim: 'down_poise'}; if (S.sees(tag.x, tag.y, 0)) sound('yip', {x: tag.x, y: tag.y}); },
    cat(big) { if (big) Q.hello = G.t + 3.6; else if (!C.asleep()) patBounce(Q); if (big) { Q.purr = G.t + 3; } sound('mrrp', {x: Q.x, y: Q.y}); },
  };
  H.hi = {}; const her = () => [tag.x, tag.y];
  const greet = (pet, big, at) => { seen[pet] = G.t; say[pet](big, at); O.note({k: 'hi', pet, big, at: at && at.map(Math.round)}); };
  E.on('noted', m => {
    if (m.k !== 'hi' || !say[m.pet] || (m.pet === 'cat') === S.out()) return;
    const at = Array.isArray(m.at) && m.at.length === 2 && m.at.every(n => n >= 0 && n <= 1000) ? m.at : null; if (S.out() || G.zone === 'cabin') say[m.pet](!!m.big, at);
  });
  K.want(8, () => coming && G.t < coming.until ? coming.at : null);
  K.posing('blonde', 5, () => coming && G.t < coming.until && K.pikaAt === coming.at ? {anim: 'down_paw'} : null);
  for (const pet of ['grey', 'blonde']) K.posing(pet, 8, () => { const h = H.hi[pet]; if (!h || G.t > h.t + h.secs) return null; if (h.anim === 'spin') return G.t < h.t + 1.4 ? spin(G.t - h.t) : (pup.dir = 'down', pup.flip = false, {anim: 'down_blep'}); (pet === 'grey' ? pup : tag).dir = 'down'; return {anim: h.anim}; });
  E.on('entered', () => { since = G.t; coming = null; Q.hello = 0; });
  const due = pet => hello(pet) >= KNOWS && G.t - (seen[pet] ?? -1e9) > AGAIN;
  S.ticks.in('*', () => {
    if (!live() || !W.live() || E.at || G.fade || sheetOpen() || G.t - since < 1.1) return;
    if (S.out()) {
      if (due('grey') && !K.run && far(me(), [pup.x, pup.y]) < 74 && S.sees(pup.x, pup.y, 0)) greet('grey', hello('grey') >= OWN);
      const d = far(me(), her());
      if (due('blonde') && !tag.moving && !coming && R.lead() === null && !R.mine && S.sees(tag.x, tag.y, 0) && d < 190) {
        const big = hello('blonde') >= OWN;
        if (!big) { if (d < 74) greet('blonde', false); return; }
        if (witch.moving || witch.still < .3 || witch.sit) return;
        const at = nearestFree(witch.x + (tag.x < witch.x ? -17 : 17), witch.y + 2); if (at && far(at, me()) < 30) greet('blonde', true, at);
      }
      if (coming && G.t > coming.until) coming = null;
    } else if (G.zone === 'cabin' && due('cat') && !Q.moving && far(me(), [Q.x, Q.y]) < 96) greet('cat', hello('cat') >= OWN);
  });

  // ---------------------------------------------------------------- the page in the book: what they like, and how they say hello to me. No numbers
  const pic = H.pic = pet => {
    const f = petFrame(pet, pet === 'cat' ? 'down_idle' : 'down_happy', 0), c = document.createElement('canvas'); c.width = P.cell[0]; c.height = P.cell[1];
    const g = c.getContext('2d'); g.drawImage(f, 0, 0); return `<img src="${c.toDataURL()}" width="${P.cell[0] * 2}" height="${P.cell[1] * 2}" alt="">`;
  };
  H.page = () => {
    const row = pet => { const b = best(pet), n = hello(pet), who = IT[pet], cap_ = cap(who); return `<div class="ebpet"><span>${pic(pet)}</span><div><b>${NAME[pet]}</b><p>${b ? likes(pet, b) : `No favourite place yet. ${cap_}’ll take to wherever ${who}’s made a fuss of.`}</p><p>${n >= OWN ? HI[pet][1] : n >= KNOWS ? HI[pet][0] : `No hello of your own yet. Give ${pet === 'cat' ? 'him' : 'her'} a pat now and then.`}</p></div></div>`; };
    openSheet('pets', 'The pups, and Queso', 'paw', `${['grey', 'blonde', 'cat'].map(row).join('')}<p class="body ebsmall">Where they like to be, they’ve picked up from both of you. How they say hello is just for you.</p>`);
    S.sheet = () => { if (sheetOpen() === 'pets') H.page(); };
  };
  B.pages.push(() => live() ? `<h4>The pups, and Queso</h4><div class="picks"><button type="button" class="pick nx" data-pets="1"><span class="nxi">${img('paw', .75)}</span><div><b>What they like</b><small>And how they say hello to you</small></div></button></div>` : '');
  $('#sheet-body').addEventListener('click', e => { if (e.target.closest('[data-pets]')) H.page(); });
})();
