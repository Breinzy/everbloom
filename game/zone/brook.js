'use strict';
// Two friends from the town's stories: Bram's otter pup and the something
// under Theo's bridge.
//   the otter pup   it bobs about the mill pond by Bram's boathouse, thin as a
//                   reed. When it pops up and looks at her, she tosses it a
//                   little fish (she keeps a few minnows in her pocket for it),
//                   three times, each a little closer: the first it snatches and
//                   dives; the second it eats on the stones while she watches;
//                   the third it takes from her hand, and comes home to the
//                   ranch pond, where it does loops all day and leaves her
//                   pretty shells. All in one go, any time of day.
//   the bridge pup  two eyes in the dark hollow under the stone bridge. She
//                   plays: roll Yuuki's ball to it when it peeks out, three
//                   times, a little further each time, till it brings the ball
//                   right to her feet. Theo comes running, Ada gives in, and
//                   the pup goes home with Theo. He calls it Dragon, because he
//                   said he'd seen a dragon under the bridge, and he was right.
// save.brook: {fed, fedDay, minnowDay, berryDay, pup: null | 'out' | 'ask' | 'home', named, bramThanked}
// Loaded after quests.js; shares the page's globals.

// ------------------------------------------------------------------ the art: a sheet of its own (tools/art/world/brookfriends.py)
const BRK = {rects: null, sheet: -1, scene: null, pat: null, card: null, pendingCard: null, peekUntil: 0, ducked: -9, outAt: -9};
Promise.all([loadImage('wild/brook.png'), fetch('wild/brook.json').then(r => r.json())])
  .then(([i, j]) => { BRK.rects = j; BRK.sheet = SHEETS.push(i) - 1; })
  .catch(e => console.error(e));
function brookArt(zone) {
  if (!BRK.rects || !zone) return false;
  if (!zone.sprites.otter_open) for (const [n, r] of Object.entries(BRK.rects)) zone.sprites[n] = r.concat(BRK.sheet);
  return true;
}
const brook = () => save.brook || (save.brook = {fed: 0, fedDay: '', minnowDay: '', berryDay: '', pup: null, named: false});
const brookHour = () => { const d = new Date(clockNow()); return d.getHours() + d.getMinutes() / 60; };
const pupStage = () => save && save.brook ? save.brook.pup : null;

ANIMALS.otter = {name: 'Otter pup', where: 'Bramblebrook, by Bram’s boathouse', icon: 'a_otter', side: true};
ANIMALS.dragon = {where: 'under the stone bridge', icon: 'a_dragon', side: true};
Object.defineProperty(ANIMALS.dragon, 'name', {get: () => save && save.brook && save.brook.named ? 'Dragon' : 'Bridge pup', enumerable: true});
FOOD_FISH.forEach(f => giftImg('f_' + f));

// ------------------------------------------------------------------ the otter pup, by the boathouse
const OTR = {
  stand: [182, 641],      // on the bank by the boathouse, looking out over the mill pond
  back: [194, 639],       // a few steps back, so it dares come up
  fish: [172, 646],       // the flat stones at the water's edge, where she lays the fish
  edge: [163, 653],       // where it hauls out
  eat: [166, 650],        // on the stones, eating
  feet: [171, 648],       // right by her
  loop: [160, 670, 11, 4],   // where it bobs about, out on the water: centre, rx, ry
};
const otterReady = () => true;                                     // it used to wait on Bram's minnows; not any more
const otterAbout = () => Z.id === 'town' && !rescued('otter');
// round and round, and now and then a dive (rings where it goes down and comes up)
function swimAt(time, [cx, cy, rx, ry], speed, key) {
  const a = time * speed, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, ph = time % 10, cyc = Math.floor(time / 10);
  const under = ph > 8.5;
  if (key && under && BRK[key] !== cyc) { BRK[key] = cyc; rings.push({x, y: y - 2, t: G.t}); }
  if (key && !under && ph < .3 && BRK[key + 'up'] !== cyc) { BRK[key + 'up'] = cyc; rings.push({x, y: y - 2, t: G.t}); }
  return [x, y, under];
}
const bobAt = time => swimAt(time, OTR.loop, .55);
// the cheapest everyday fish in her bag, if she has one
const fishInBag = () => FOOD_FISH.slice().sort((a, b) => FISH[a].price - FISH[b].price).find(id => (save.bag[id] || 0) > 0);

function otterMeet() {
  if (G.busy || BRK.scene || MG || !otterAbout()) return;
  const first = !save.met.includes('otter');
  meet('otter');
  if (first) {
    G.busy = true;
    say('An otter pup! Thin as a reed… It’s watching your hands. Have a fish, little one?', 3);
    setTimeoutGame(() => { G.busy = false; if (otterAbout() && !MG) otterGame(); }, 3);
    return;
  }
  otterGame();
}

// The game: it swims its loop; now and then it pops up and looks at her (a "!"). Tap it
// then, and she tosses it a fish: the scene for that step plays, and it swims off to
// wait for the next. Miss it twice, and from then on it waits till she taps.
function otterGame() {
  witch.dir = 'side'; witch.flip = false;
  mgStart({k: 'otter', need: 3, how: 'When it pops up and looks at you, tap it to toss it a fish.',
    n: Math.min(2, brook().fed || 0), look: null, next: G.t + 1.6, misses: 0,
    tick() {
      if (BRK.scene) return;
      const L = this.look;
      if (L && G.t > L.t0 + L.dur) { this.look = null; this.misses++; this.next = G.t + 1.4 + rand(); if (this.misses === 2) mgSay('Next time it looks up, it’ll wait for you.', 2.6); }
      if (!this.look && G.t > this.next) {
        const [x, y, under] = bobAt(G.t);
        if (!under) this.look = {t0: G.t, at: [x, y], dur: this.misses >= 2 ? Infinity : 2.6};
      }
    },
    tap(x, y) {
      if (BRK.scene) return;
      const L = this.look;
      if (!L) { mgSay('Wait till it pops up and looks at you…', 1.8); return; }
      if (!near(x, y, [L.at[0], L.at[1] - 5], 20) && !near(x, y, OTR.fish, 14)) { mgSay('Tap the otter pup!', 1.4); return; }
      this.look = null;
      const n = this.n;
      if (n === 2 && Math.hypot(witch.x - OTR.stand[0], witch.y - OTR.stand[1]) > 4)
        goTo(OTR.stand[0], OTR.stand[1], () => { witch.dir = 'side'; witch.flip = false; otterFeed(n); });
      else otterFeed(n);
    },
    items(items) {
      const L = this.look;
      if (!L || BRK.scene) return;
      const [x, y] = L.at;
      items.push([y, () => { feet('otter_swim0', x, y); if ((G.t % .6) < .42) drawBang(x + 4, y - 22); }]);
    },
    abort() { BRK.scene = null; },
  });
}

// Each step's little scene. While it plays, taps wait.
function otterFeed(n) {
  const b = brook(), S = {n, fish: 'minnow', t0: G.t};
  b.fed = n + 1;
  if (n === 2 && !rescued('otter')) { save.rescued.push('otter'); meet('otter'); }
  persist();
  BRK.scene = S;
  witch.dir = 'side'; witch.flip = false;
  const at = (s, f) => setTimeoutGame(() => { if (BRK.scene === S) f(); }, s);
  const bram = () => { const m = npc('bram'); return m && !m.inside && Math.hypot(m.x - OTR.stand[0], m.y - OTR.stand[1]) < 90 ? m : null; };
  if (n === 0) {
    at(.2, () => say('There you go, little one. I’ll step back…', 2));
    at(1, () => walkTo(OTR.back[0], OTR.back[1], () => { witch.dir = 'side'; witch.flip = false; }));
    at(4.1, () => rings.push({x: OTR.edge[0], y: OTR.edge[1], t: G.t}));
    at(4.7, () => { heartsAt(OTR.edge[0], OTR.edge[1] - 18, 2); say('It snatched it and dived! It’ll be back…', 2.6); });
  }
  if (n === 1) {
    at(.2, () => say('Another one. I’ll stay right here, very still…', 2.2));
    at(2.9, () => say('It’s eating! Right there on the stones…', 2.4));
    at(5.2, () => { const m = bram(); if (m) bubble('Well, I never.', m.x, m.y - 52, 2, FOLK.bram.name); });
    at(7.1, () => rings.push({x: OTR.edge[0], y: OTR.edge[1], t: G.t}));
    at(7.4, () => heartsAt(OTR.edge[0], OTR.edge[1] - 18, 2));
  }
  if (n === 2) {
    at(.2, () => say('This one’s from my hand. Come on…', 2.4));
    at(4.2, () => heartsAt(OTR.feet[0], OTR.feet[1] - 20, 2));
    at(6, () => { heartsAt(OTR.feet[0], OTR.feet[1] - 20); say('Do you want to come home with me?', 2.6); });
    at(7.4, () => heartsAt(witch.x, witch.y - 58, 2));
  }
  at([5.4, 8, 8.8][n], () => {
    BRK.scene = null;
    if (n < 2) { if (mgOn('otter')) { MG.n = n + 1; mgHint(); MG.next = G.t + 1.2; } return; }
    if (mgOn('otter')) { MG.n = 3; mgEnd(); }
    G.busy = false;
    otterHome();
  });
}
function otterHome() {
  const f = friend('bram'), before = heartsOf(f.pts);
  f.pts += 6;
  persist();
  brookCard('otter', 'The otter pup is coming home!', 'It rode home in your bag with its head poking out, chattering the whole way. It lives in the ranch pond now.',
    `<div class="need">${img('heart', .75)}<div style="flex: 1">Bram ♥ ${heartsOf(f.pts)}<small>${heartsOf(f.pts) > before ? 'Your friendship grew!' : 'Bram will be glad.'} He’ll want to hear all about it.</small></div></div>`);
}

// the otter in town: bobbing out on the pond, or in one of her dawn scenes
function otterTownItems(items) {
  const S = BRK.scene;
  if (S) { otterSceneItems(items, S); return; }
  if (!otterAbout()) return;
  if (mgOn('otter') && MG.look) { MG.items(items); return; }       // popped up, looking at her
  const [x, y, under] = bobAt(G.t);
  if (under || G.t - BRK.ducked < 3.5) return;
  items.push([y, () => otterSwim(x, y)]);
}
function otterSwim(x, y) {
  feet(`otter_swim${Math.floor(G.t * 2.4) % 2}`, x, y);
}
const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
function otterSceneItems(items, S) {
  const k = G.t - S.t0, n = S.n, fishIcon = 'f_' + S.fish;
  const fishOn = n === 0 ? k > .3 && k < 3.9 : n === 1 ? k > .3 && k < 2.7 : false;
  if (fishOn) items.push([OTR.fish[1], () => { giftShadow(OTR.fish[0], OTR.fish[1] - 1, 9); giftIcon(fishIcon, OTR.fish[0], OTR.fish[1]); }]);
  if (n === 2 && k < 3.8) items.push([witch.y + .5, () => { const [hx, hy] = hand(); giftIcon(fishIcon, hx - 5, hy + 7); }]);   // held out low
  // where it is and what it's doing: set off from its loop, swim to the edge, then each dawn's own bit
  const go = [2.2, 1.2, 1][n], swim = 1.2, from = bobAt(S.t0 + go), arrive = go + swim;
  let x, y, name;
  if (k < go) { [x, y] = bobAt(G.t); name = 'swim'; }
  else if (k < arrive) { [x, y] = lerp2(from, OTR.edge, ease((k - go) / swim)); name = 'swim'; }
  else if (n === 0) {
    if (k > 4.1) return;
    const kk = Math.min(1, (k - arrive) / .3);
    [x, y] = lerp2(OTR.edge, OTR.eat, kk);
    name = k < 3.8 ? 'otter_teary' : 'otter_eat0';
  } else if (n === 1) {
    if (k > 7.1) return;
    [x, y] = lerp2(OTR.edge, OTR.eat, Math.min(1, (k - arrive) / .3));
    name = k < 2.7 ? 'otter_open' : k < 6.2 ? `otter_eat${Math.floor(k * 4) % 2}` : (k % 1.6) < .15 ? 'otter_closed' : 'otter_open';
  } else {
    const out = arrive, near = out + 1, at = near + .6;
    if (k < near) { [x, y] = lerp2(OTR.edge, OTR.eat, Math.min(1, (k - out) / .3)); name = 'otter_teary'; }
    else if (k < at) { [x, y] = lerp2(OTR.eat, OTR.feet, ease((k - near) / .6)); name = 'otter_open'; y -= Math.abs(Math.sin((k - near) * 14)) * 1.5; }
    else { [x, y] = OTR.feet; name = k < 5.8 ? `otter_eat${Math.floor(k * 4) % 2}` : (k % 1.4) < .16 ? 'otter_closed' : 'otter_joy'; }
  }
  if (name === 'swim') items.push([y, () => otterSwim(x, y)]);
  else items.push([y, () => feet(name, x, y)]);
}

// ------------------------------------------------------------------ the bridge pup, in the hollow under the stone bridge
const BPUP = {
  den: [318, 381],        // the dark hollow where the bank meets the bridge: the middle of its bottom
  stand: [322, 337],      // her spot on the grass, a little way up the bank (the pups sit either side of her)
  rings: [[320, 371], [321, 361], [322, 351]],   // where to roll the ball, straight down to it: further out each round
  feet: [322, 347],       // right in front of her
  sit: [327, 369],        // out in the open, once it's brave
};
const pupReady = () => true;                                       // it used to wait on Theo's berries; not any more
// the hollow itself: a dark arch in the bank, drawn once
let denArt = null;
function drawDen() {
  if (!denArt) {
    const w = 15, h = 8, c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = w; c.height = h;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const d = Math.hypot((i - 7) / 7.4, (j - 8.2) / 7.6);
      if (d >= 1) continue;
      g.fillStyle = d > .84 ? (j < 3 ? '#6e4e36' : '#5b3f2c') : j < 3 ? '#3a2a2c' : '#251a20';
      g.fillRect(i, j, 1, 1);
    }
    for (const i of [2, 5, 9, 12]) { g.fillStyle = '#6fae52'; g.fillRect(i, i % 2 ? 0 : 1, 1, 1); }   // grass over the lip
    denArt = c;
  }
  ctx.drawImage(denArt, BPUP.den[0] - 7, BPUP.den[1] - 7);
}
// two eyes in the dark, now and then (a blink in the middle)
const eyesOut = () => G.t < BRK.peekUntil || ((G.t + 2) % 6.5) < 1.7;
function drawEyes() {
  const blink = ((G.t + 2) % 6.5) > .8 && ((G.t + 2) % 6.5) < .93;
  feet(blink ? 'dragon_peek1' : 'dragon_peek0', BPUP.den[0], BPUP.den[1] - 1);
}
function pupMeet() {
  if (G.busy || MG || pupStage()) return;
  const first = !save.met.includes('dragon');
  BRK.peekUntil = G.t + 2.2;
  meet('dragon');
  G.busy = true;
  say(first ? 'A puppy! Under the bridge! It’s watching Yuuki’s ball…' : 'It’s watching Yuuki’s ball. Let’s play…', 2.4);
  setTimeoutGame(() => { G.busy = false; if (Z.id === 'town' && !MG) pupGame(); }, 2.6);
}

// ------------------------------------------------------------------ the game: roll the ball when it peeks out
const ROLL = .75, FETCH = [2.9, 3.3, 2.3];
function pupGame() {
  witch.dir = 'down';
  mgStart({k: 'dragon', need: 3, how: 'Wait till it peeks out, then roll the ball to the glowing spot.',
    phase: 'wait', ph0: G.t, peek: {t0: G.t + .4, dur: 2.2}, nextPeek: 0, waits: 0, from: null,
    ring() { return BPUP.rings[Math.min(this.n, 2)]; },
    feetBall() { return [BPUP.stand[0] + 5, BPUP.stand[1] + 5]; },
    tick() {
      const k = G.t - this.ph0;
      if (this.phase === 'wait') {
        const p = this.peek;
        if (p && G.t > p.t0 + p.dur) { this.peek = null; this.nextPeek = G.t + .9 + rand() * 1.1; }
        if (!p && G.t > this.nextPeek) this.peek = {t0: G.t, dur: 2 + .4 * Math.min(3, this.waits)};
      } else if (this.phase === 'roll' && k >= ROLL) {
        this.phase = 'fetch'; this.ph0 = G.t; this.n++; mgHint();
        const line = ['It grabbed it! …And rolled it back. It wants to play!', 'It’s bringing it… nearly! Once more.'][this.n - 1];
        if (line) setTimeoutGame(() => { if (mgOn('dragon')) { MG.sayAt = 0; mgSay(line, 2.4); } }, [2, 2.5][this.n - 1]);
      } else if (this.phase === 'fetch' && k >= FETCH[this.n - 1]) {
        if (this.n >= this.need) { this.comeOut(); return; }
        this.phase = 'wait'; this.ph0 = G.t; this.peek = null; this.nextPeek = G.t + .7;
      } else if (this.phase === 'out' && k > 3.4 && !this.ended) {
        this.ended = true;
        mgEnd();
        pupAdopted();
      }
    },
    tap(x, y) {
      if (this.phase !== 'wait') return;
      const p = this.peek, live = p && G.t >= p.t0 && G.t < p.t0 + p.dur, [rx, ry] = this.ring();
      if (!live) { this.waits++; mgSay('Wait for it to peek out…', 1.6); return; }
      if (Math.hypot(x - rx, y - ry) > 15) { mgSay('Roll it to the glowing spot.', 1.6); return; }
      witch.dir = 'down';
      this.from = hand(); this.from[1] += 20;
      this.phase = 'roll'; this.ph0 = G.t; this.peek = null;
    },
    comeOut() {
      this.phase = 'out'; this.ph0 = G.t;
      heartsAt(BPUP.feet[0], BPUP.feet[1] - 22);
      MG.sayAt = 0; mgSay('You brought it to me! Hello, you. You’re all right now.', 2.8);
      setTimeoutGame(() => { if (mgOn('dragon')) heartsAt(witch.x, witch.y - 58, 2); }, 1.4);
      const th = npc('theo');
      if (th && !th.inside && Math.hypot(th.x - BPUP.den[0], th.y - BPUP.den[1]) < 110)
        setTimeoutGame(() => bubble('IT CAME OUT!!! I KNEW it was a puppy!', th.x, th.y - 52, 2.6, FOLK.theo.name), 3.2);
    },
    items(items, t) {
      const k = G.t - this.ph0, [dx, dy] = BPUP.den, [rx, ry] = this.ring(), fb = this.feetBall();
      const pup = (name, x, y, a = 1) => items.push([y, () => { giftShadow(x, y - 1, 11 * a); feet(name, x, y, a); }]);
      const ball = (x, y, hop = 0) => items.push([y + .3, () => { giftShadow(x, y - 1, 4); ballPix(BALL_SMALL, Math.round(x) - 2, Math.round(y - hop) - 4, false); }]);
      if (this.phase === 'wait' || this.phase === 'roll') items.push([ry - 4, () => glowRing(rx, ry, t)]);
      if (this.phase === 'wait') {
        const p = this.peek;
        if (p && G.t >= p.t0) items.push([dy - 6, () => feet(((G.t - p.t0) % 1.6) > 1.45 ? 'dragon_peek1' : 'dragon_peek0', dx, dy - 1)]);
        return;
      }
      if (this.phase === 'roll') {
        const kk = Math.min(1, k / ROLL), [x, y] = lerp2(this.from, [rx, ry], ease(kk));
        ball(x, y, Math.abs(Math.sin(kk * Math.PI * 3)) * 2 * (1 - kk));
        items.push([dy - 6, () => feet('dragon_peek0', dx, dy - 1)]);   // it's watching it come
        return;
      }
      if (this.phase === 'fetch' && this.n === 1) {                 // darts out, grabs it, darts back in; then the ball rolls back out
        if (k < .45) pup('dragon_teary', ...lerp2([dx, dy - 1], [rx, ry + 1], k / .45), Math.min(1, k / .2));
        else if (k < .8) pup('dragon_ball', rx, ry + 1);
        else if (k < 1.25) pup('dragon_ball', ...lerp2([rx, ry + 1], [dx, dy - 1], (k - .8) / .45), Math.max(0, 1 - (k - 1.05) / .2));
        if (k < .45) ball(rx, ry);
        if (k > 1.25 && k < 1.9) items.push([dy - 6, () => feet('dragon_peek0', dx, dy - 1)]);
        if (k > 1.9) { const kk = Math.min(1, (k - 1.9) / .9); ball(...lerp2([dx, dy - 2], fb, ease(kk)), Math.abs(Math.sin(kk * Math.PI * 2)) * 2 * (1 - kk)); }
        return;
      }
      if (this.phase === 'fetch' && this.n === 2) {                 // trots out, picks it up, sits and wags, drops it, trots back
        const wag = Math.floor(G.t * 8) % 2;
        if (k < .7) pup('dragon_open', ...lerp2([dx, dy - 1], [rx, ry + 1], ease(k / .7)), Math.min(1, k / .25));
        else if (k < 1) pup('dragon_open', rx, ry + 1);
        else if (k < 2.2) pup('dragon_ball', rx + wag, ry + 1);
        else if (k < 3) pup('dragon_open', ...lerp2([rx, ry + 1], [dx, dy - 1], ease((k - 2.3) / .7 > 0 ? (k - 2.3) / .7 : 0)), Math.max(0, Math.min(1, 1 - (k - 2.75) / .25)));
        if (k < 1) ball(rx, ry);
        if (k > 2.2) { const kk = Math.min(1, (k - 2.2) / .7); ball(...lerp2([rx, ry], fb, ease(kk)), Math.abs(Math.sin(kk * Math.PI * 2)) * 2 * (1 - kk)); }
        return;
      }
      if (this.phase === 'fetch' && this.n === 3) {                 // all the way: out, the ball, and right to her feet
        const hop = n => Math.abs(Math.sin(n * 14)) * 1.5;
        if (k < .9) { const [x, y] = lerp2([dx, dy - 1], [rx, ry + 1], ease(k / .9)); pup('dragon_open', x, y - hop(k), Math.min(1, k / .25)); }
        else if (k < 1.2) pup('dragon_ball', rx, ry + 1);
        else if (k < 1.8) { const [x, y] = lerp2([rx, ry + 1], BPUP.feet, ease((k - 1.2) / .6)); pup('dragon_ball', x, y - hop(k)); }
        else pup('dragon_joy', ...BPUP.feet);
        if (k < .9) ball(rx, ry);
        if (k > 1.8) ball(BPUP.feet[0] + 9, BPUP.feet[1] + 1);
        return;
      }
      if (this.phase === 'out') {
        const blink = (k % 1.5) < .15, hop = k < 1.2 ? Math.abs(Math.sin(k * 9)) * 2 : 0;
        const [x, y] = BPUP.feet;
        items.push([y, () => { giftShadow(x, y - 1, 11); feet(blink ? 'dragon_closed' : 'dragon_joy', x, y - hop); }]);
        ball(BPUP.feet[0] + 9, BPUP.feet[1] + 1);
      }
    },
    abort() { G.busy = false; },
  });
}
// the spot to roll it to: a soft gold ring that breathes
function glowRing(x, y, t) {
  const p = .5 + .5 * Math.sin(t * 5);
  ctx.globalAlpha = .4 + .45 * p;
  for (let a = 0; a < 22; a++) {
    const th = a / 22 * Math.PI * 2;
    dot(x + Math.cos(th) * (6 + p), y + Math.sin(th) * (2.6 + p * .5), a % 2 ? '#ffe27a' : '#fff4c2');
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ out from under the bridge: by Theo, then home with him
const DOGHOUSE = [532, 700];                                      // in Theo's garden, between the door and the hen run
const doghouseUp = () => questOf('ada').i >= 2;
// where the pup is in town, and how it sits: before it's Theo's, near the bridge (beside Theo when he's there)
function pupSpot() {
  const st = pupStage(), th = npc('theo');
  if (!st || !th || Z.id !== 'town') return null;
  const beside = () => {                                          // at his heel, or at his feet where there's no room (on the bridge)
    const side = th.dir === 'side' ? (th.flip ? -1 : 1) : -1, ok = (x, y) => free(x, y) && free(x - 6, y) && free(x + 6, y);
    const at = [[side * 12, 2], [-side * 12, 2], [6, 10], [-6, 10]].map(([dx, dy]) => [th.x + dx, th.y + dy]).find(([x, y]) => ok(x, y)) || [th.x + side * 12, th.y + 2];
    return {x: at[0], y: at[1], moving: !!(th.path && th.path.length), alpha: th.alpha == null ? 1 : th.alpha, by: th};
  };
  if (st === 'home') {
    if (!th.inside) return beside();
    return doghouseUp() ? {x: DOGHOUSE[0] - 2, y: DOGHOUSE[1] + 21, sleepy: true} : null;   // in with Theo, or asleep in front of its house
  }
  if (night()) return null;                                       // back in its hollow
  return {x: BPUP.sit[0], y: BPUP.sit[1]};
}
function pupTownItems(items, t) {
  const st = pupStage();
  if (inView(BPUP.den[0], BPUP.den[1], 30)) {
    items.push([BPUP.den[1] - 7, drawDen]);
    if (!mgOn('dragon') && (!st || (st !== 'home' && night())) && eyesOut()) items.push([BPUP.den[1] - 6, drawEyes]);
  }
  if (doghouseUp() && inView(DOGHOUSE[0], DOGHOUSE[1], 30)) items.push([DOGHOUSE[1], () => feet('doghouse', DOGHOUSE[0], DOGHOUSE[1])]);
  if (mgOn('dragon')) { MG.items(items, t); return; }
  const p = pupSpot();
  if (!p || !inView(p.x, p.y - 10, 30)) return;
  // just out: it trots over from her feet
  let x = p.x, y = p.y, hop = 0;
  const since = G.t - BRK.outAt;
  if (st === 'out' && since < 1.4) { const k = ease(since / 1.4); [x, y] = lerp2(BPUP.feet, [p.x, p.y], k); hop = Math.abs(Math.sin(since * 12)) * 1.5; }
  const home = st === 'home', blink = ((t + 1.3) % 3.7) > 3.55;
  const near = Math.hypot(witch.x - x, witch.y - y) < 34, patted = BRK.pat && G.t - BRK.pat < 1.6;
  let mood = p.sleepy ? 'closed' : (patted || near) ? (blink ? 'closed' : 'joy') : blink ? 'closed' : 'open';
  if (!home && mood === 'open' && !p.by) mood = 'teary';          // still a bit unsure, on its own
  if (p.moving) hop = Math.abs(Math.sin(t * 12)) * 1.5;
  if (patted) hop = Math.abs(Math.sin((G.t - BRK.pat) * 10)) * 2;
  const name = (home ? 'dragon_home_' : 'dragon_') + mood;
  items.push([y, () => {
    ctx.globalAlpha = p.alpha == null ? 1 : p.alpha;
    giftShadow(x, y - 1, 11);
    feet(name, x, y - Math.round(hop));
    ctx.globalAlpha = 1;
    if (p.sleepy && Math.floor(t * 1.2) % 3 === 0) { dot(x + 7, y - 21 - (t * 3 % 3), '#ffffff'); }   // a little z
  }]);
}
const PUP_PATS = ['It wags so hard its whole back end wags too.', 'It sniffs your pocket. Theo’s been sharing his crusts.', 'It flops over for a belly rub. Its fur is full of bridge dust.'];
const DRAGON_PATS = ['Dragon wags so hard he nearly falls over.', 'Dragon sniffs your pocket. Theo has taught him to expect crusts.', 'Dragon rolls over. His bandana’s on backwards. Theo did it.', 'Dragon gives your hand one very serious lick.'];
function pupPat(p) {
  walkTo(p.x + (witch.x < p.x ? -13 : 13), p.y + 5, () => {
    faceToward(witch, p.x - witch.x, p.y - witch.y);
    hearts.push({x: p.x, y: p.y - 24, t: G.t});
    BRK.pat = G.t;
    const st = pupStage();
    say(st === 'home' ? (p.sleepy ? 'Dragon’s fast asleep on his doorstep. One ear twitches.' : oneOf(DRAGON_PATS)) : oneOf(PUP_PATS), 3);
  });
}

// ------------------------------------------------------------------ talking it over: Theo begs, Ada says yes
const THEO_BEG = 'You got it to come OUT?! I KNEW it was a puppy! I KNEW it! …Mum says no more animals. Not since the goldfish. But she listens to you. Will you ask her? Please? PLEASE?';
const THEO_NAME = 'His name’s DRAGON. Because I SAID I saw a dragon under the bridge, and everyone laughed, and I was RIGHT.';
const ADA_ASK = 'Theo’s told me about the puppy. Seven times. Since lunch. …You’ve met it. Honestly: is it a good dog? Is he ready for one?';
const ADA_YES = 'Fine. FINE. But he walks it every single day, and it is NOT sleeping on his bed. …It’s going to sleep on his bed, isn’t it.';
const BRAM_OTTER = 'Heard you took that otter pup home. Saw it go past in your bag, chattering. …Good. That’s good. Hazel would’ve done the same.';
const DRAGON_TALK = ['Dragon can SIT. Well, he sits when he wants to. Which is a lot.', 'Dragon ate my homework. Actually ate it. Mum laughed so hard she had to sit down.',
  'Dragon sleeps on my bed. Don’t tell Mum. She knows.', 'I’m teaching Dragon to fetch. He’s teaching me to throw better.'];
// a line only the story has, said instead of their usual: [line, mood]
function brookTalk(k) {
  const b = save.brook;
  if (!b) return null;
  if (k === 'theo' && b.pup === 'out') { b.pup = 'ask'; persist(); setTimeoutGame(() => toast('Ask Ada', 'Theo wants to keep the bridge pup. Find his mum, Ada, and put in a good word.', 'a_dragon'), 1.2); return [THEO_BEG, 'joy']; }
  if (k === 'theo' && b.pup === 'home' && !b.named) {
    b.named = true; persist();
    setTimeoutGame(() => toast('Theo named him Dragon', 'He follows Theo everywhere now. Say hello to him in town!', 'a_dragon'), 1.2);
    return [THEO_NAME, 'joy'];
  }
  if (k === 'ada' && b.pup === 'ask') return [ADA_ASK, 'open'];
  if (k === 'bram' && rescued('otter') && !b.bramThanked) { b.bramThanked = true; persist(); return [BRAM_OTTER, 'joy']; }
  return null;
}
const _openTalkBK = openTalk;
openTalk = function (n, said, mood) {
  const line = !said && save && friend(n.key).met ? brookTalk(n.key) : null;
  if (!line) { _openTalkBK(n, said, mood); return; }
  const f = friend(n.key);                                       // the day's hello still counts
  if (!f.talked) { f.talked = true; f.pts += 1; hearts.push({x: n.x, y: n.y - 52, t: G.t}); }
  f.n++; persist();
  _openTalkBK(n, line[0], line[1]);
  if (n.key === 'ada' && pupStage() === 'ask') vouchBox();
};
function vouchBox() {
  const box = $('#talk-ask');
  box.innerHTML = `<div class="ask-icons">${img('a_dragon', .5)}</div><div class="ask-text"><small>THE BRIDGE PUP</small>Put in a good word for Theo<small>You’ve met the pup. Is he ready?</small></div>` +
    `<button class="btn sm" id="ask-vouch">He’s ready</button>`;
  box.classList.remove('gone');
  $('#ask-vouch').addEventListener('click', adaYes);
}
function adaYes() {
  const b = brook();
  if (b.pup !== 'ask') return;
  b.pup = 'home';
  if (!rescued('dragon')) save.rescued.push('dragon');
  meet('dragon');
  const fa = friend('ada'), ft = friend('theo');
  fa.pts += 6; ft.pts += 8;
  persist();
  $('#talk-line').textContent = ADA_YES;
  drawFace($('#talk-face'), 'ada', 'joy');
  $('#talk-hearts').innerHTML = heartRow(fa.pts);
  $('#talk-ask').classList.add('gone');
  const n = npc('ada');
  if (n) heartsAt(n.x, n.y - 52, 4);
  BRK.pendingCard = 'dragon';
}
// Out it comes, and Theo (who's heard everything) comes running, and Ada gives in: it's his
function pupAdopted() {
  const b = brook();
  b.pup = 'home';
  if (!rescued('dragon')) save.rescued.push('dragon');
  meet('dragon');
  friend('ada').pts += 6; friend('theo').pts += 8;
  persist();
  BRK.outAt = G.t;
  const th = npc('theo');
  if (th && !th.inside) bubble('Can I keep him? MUM! Can I keep him?!', th.x, th.y - 52, 2.4, FOLK.theo.name);
  setTimeoutGame(() => {
    brookCard('dragon', 'The bridge pup has a home!', 'Theo came running, and begged, and Ada said yes (with conditions). The pup is Theo’s now. Go and ask him what it’s called.',
      `<div class="need">${img('heart', .75)}<div style="flex: 1">Theo ♥ ${heartsOf(friend('theo').pts)}<small>The happiest boy in Bramblebrook.</small></div></div>` +
      `<div class="need">${img('heart', .75)}<div style="flex: 1">Ada ♥ ${heartsOf(friend('ada').pts)}<small>She’s already planning its bed. Don’t tell Theo.</small></div></div>`);
  }, 1.6);
}
// the card for Theo's new dog waits till the talk's done
function brookAfterTalk() {
  if (BRK.pendingCard !== 'dragon' || G.talk) return;
  BRK.pendingCard = null;
  setTimeoutGame(() => {
    const ft = friend('theo');
    brookCard('dragon', 'The bridge pup has a home!', 'Ada said yes. The pup is Theo’s now, and Theo is beside himself. Go and ask him what it’s called.',
      `<div class="need">${img('heart', .75)}<div style="flex: 1">Theo ♥ ${heartsOf(ft.pts)}<small>The happiest boy in Bramblebrook.</small></div></div>` +
      `<div class="need">${img('heart', .75)}<div style="flex: 1">Ada ♥ ${heartsOf(friend('ada').pts)}<small>She’s already planning its bed. Don’t tell Theo.</small></div></div>`);
  }, .4);
}
const _closeTalkBK = closeTalk;
closeTalk = function () { _closeTalkBK(); brookAfterTalk(); };
$('#talk-bye').addEventListener('click', brookAfterTalk);

const _lineForBK = lineFor;
lineFor = function (k, f) {
  const line = _lineForBK(k, f), b = save && save.brook;
  if (!b) return line;
  if (k === 'theo' && b.pup === 'ask') return 'Did you ask Mum yet? She’s at the workshop. Tell her he’s a GOOD boy. He is. He’s the best boy.';
  if (k === 'theo' && b.pup === 'home' && /bridge|dog/i.test(line)) return DRAGON_TALK[(dayNum() + f.n) % DRAGON_TALK.length];
  if (k === 'ada' && b.pup === 'home' && /bridge|doghouse/i.test(line)) return 'Theo’s got a dog. So I’ve got a dog, apparently. He’s asleep on my boots right now. I don’t mind. Don’t tell anyone.';
  if (k === 'bram' && rescued('otter') && /otter/i.test(line)) return 'That otter pup of yours. Bet it’s fat as butter by now. Good. Good.';
  return line;
};
// favours that follow the story: Bram's minnows and Theo's berries feed them today (so tomorrow's the day),
// and Ada's doghouse, once it's built, sits in Theo's garden
const _handOverBK = handOver;
handOver = function (k) {
  const i = questOf(k).i;
  _handOverBK(k);
  if (questOf(k).i !== i + 1) return;
  if (k === 'bram' && i === 1) brook().minnowDay = dayKey();
  if (k === 'theo' && i === 1) brook().berryDay = dayKey();
  if (k === 'ada' && i === 1) setTimeoutGame(() => toast('A doghouse!', 'Ada built it in Theo’s garden, by the hen run. It has a little porch.', 'a_dragon'), 5.8);
  persist();
};
// Bram's minnows and Theo's berries used to be how the otter and the pup got fed before she
// could help them. Now she can help them first, so the favours make sense either way round.
(() => {
  const alt = (k, i, when, ask, done) => {
    const q = QUESTS[k] && QUESTS[k][i];
    if (!q) return;
    const a0 = q.ask, d0 = q.done;
    Object.defineProperty(q, 'ask', {get: () => when() ? ask : a0});
    Object.defineProperty(q, 'done', {get: () => when() ? done : d0});
  };
  alt('bram', 1, () => rescued('otter'),
    "That otter pup of yours. Bet it misses the brook minnows. Bring me three, and I'll send them up to the ranch for it.",
    "There. That's for the pup. Don't tell it they're from me.");
  alt('theo', 1, () => pupStage() === 'home',
    "Dragon LOVES berries. Like, more than me. Can you bring three? For him. And maybe one for me.",
    "He ate them ALL. Then he sneezed. A DRAGON sneeze. Here, thank you!");
})();
(() => {                                                          // if the pup's already Theo's, Ada's doghouse is for Dragon
  const q = QUESTS.ada && QUESTS.ada[1];
  if (!q) return;
  const ask = q.ask, done = q.done;
  Object.defineProperty(q, 'ask', {get: () => pupStage() === 'home' ? 'Okay. Secret project. A proper doghouse for Dragon, before he takes over Theo’s whole bed. Six bits of wood. Don’t tell Theo.' : ask});
  Object.defineProperty(q, 'done', {get: () => pupStage() === 'home' ? 'It’s got a little porch, and a sign: DRAGON, in Theo’s best capitals. Go and see!' : done});
})();

// ------------------------------------------------------------------ the rescue card
function brookCard(k, title, text, rows) {
  $('#gift .kicker').textContent = 'RESCUED';
  $('#gift-icon').innerHTML = img(ANIMALS[k].icon, 1.5);
  $('#gift-title').textContent = title;
  $('#gift-text').textContent = text;
  $('#gift-list').innerHTML = rows;
  $('#gift-ok').textContent = 'Yay!';
  G.giftNC = 'brook'; BRK.card = k;
  show('#gift', true);
}
$('#gift-ok').addEventListener('click', () => {
  const k = BRK.card;
  if (!k) return;
  BRK.card = null;
  if (k === 'otter') toast('Rescued: otter pup', 'It’s doing loops in the ranch pond. Fish are its favourite!', 'a_otter');
  if (k === 'dragon') toast('The bridge pup has a home', 'It lives with Theo now. Go and ask him what it’s called!', 'a_dragon');
});

// ------------------------------------------------------------------ taps: the otter and the hollow come before casting
const goTo = (x, y, arrive) => walkTo(x, y, arrive) || (arrive(), true);     // no way there: right here will do
function brookTap(x, y) {
  if (Z.id === 'town') {
    if (otterAbout() && !BRK.scene) {
      const [ox, oy] = bobAt(G.t);
      if (near(x, y, [ox, oy - 5], 16) || near(x, y, OTR.fish, 12)) {
        goTo(OTR.stand[0], OTR.stand[1], () => { witch.dir = 'side'; witch.flip = false; setTimeoutGame(otterMeet, .2); });
        return true;
      }
    }
    if (!pupStage() && near(x, y, [BPUP.den[0], BPUP.den[1] - 4], 11)) {
      goTo(BPUP.stand[0], BPUP.stand[1], () => { witch.dir = 'down'; setTimeoutGame(pupMeet, .2); });
      return true;
    }
  }
  if (Z.id === 'home' && rescued('otter') && BRK.home) {
    const [ox, oy] = BRK.home;
    if (near(x, y, [ox, oy - 5], 15)) {
      let s = [661, 508];                                         // the bank on her side of the pond
      const dx = witch.x - ox, dy = witch.y - oy, L = Math.hypot(dx, dy) || 1;
      for (let r = 6; r < 90; r += 3) if (free(ox + dx / L * r, oy + dy / L * r)) { s = [ox + dx / L * (r + 4), oy + dy / L * (r + 4)]; break; }
      goTo(s[0], s[1], () => { faceToward(witch, ox - witch.x, oy - witch.y); setTimeoutGame(() => openCare('otter'), .2); });
      return true;
    }
  }
  return false;
}
const _fishTapBK = fishTap;
fishTap = function (x, y) { return (save && !CAST && !MG && brookTap(x, y)) || _fishTapBK(x, y); };
const _townTapBK = townTap;
townTap = function (x, y) {
  if (G.zone === 'town' && save) {
    const p = pupSpot();
    if (p && Math.abs(x - p.x) <= 10 && y > p.y - 20 && y < p.y + 3) { pupPat(p); return true; }
    if (doghouseUp() && Math.abs(x - DOGHOUSE[0]) <= 10 && y > DOGHOUSE[1] - 16 && y < DOGHOUSE[1] + 3) {
      walkTo(DOGHOUSE[0] - 4, DOGHOUSE[1] + 14, () => {
        witch.dir = 'up';
        setTimeoutGame(() => say(pupStage() === 'home' ? 'Dragon’s house. The sign says DRAGON in very big letters, and the porch has a chewed bit.' : 'A brand-new doghouse, with a little porch. The name sign is still blank.', 3.4), .2);
      });
      return true;
    }
  }
  return _townTapBK(x, y);
};

// ------------------------------------------------------------------ the otter at home: loops in the pond by day, curled on the bank at night
const POND_LOOP = [688, 468, 27, 10], OTTER_BED = [733, 491];
function pondOtterItems(items, t) {
  if (night()) {
    BRK.home = OTTER_BED;
    const [x, y] = OTTER_BED;
    items.push([y, () => feet('otter_curl', x, y)]);
  } else {
    const [x, y, under] = swimAt(G.t, POND_LOOP, .32, 'pondDive');
    BRK.home = [x, y];
    if (!under) items.push([y, () => otterSwim(x, y)]);
  }
  Z.homes.otter = BRK.home;
}

// ------------------------------------------------------------------ drawing
const _ranchItemsBK = ranchItems;
ranchItems = function (items, t) {
  _ranchItemsBK(items, t);
  if (!save || !BRK.rects) return;
  if (Z.id === 'town' && brookArt(Z)) { otterTownItems(items); pupTownItems(items, t); }
  if (Z.id === 'home' && rescued('otter') && Z.homes && brookArt(Z)) pondOtterItems(items, t);
};

// ------------------------------------------------------------------ arriving: the doghouse is solid, the pond says who lives there
const _wildEnteredBK = wildEntered;
wildEntered = function (id) {
  _wildEnteredBK(id);
  if (!save) return;
  const zs = zones[id];
  if (id === 'town' && doghouseUp() && zs && !zs.doghouse) {
    zs.doghouse = true;
    const {C, GW, solid} = zs;
    for (let y = DOGHOUSE[1] - 4; y <= DOGHOUSE[1]; y += 1) for (let x = DOGHOUSE[0] - 8; x <= DOGHOUSE[0] + 8; x += 1) solid[Math.floor(y / C) * GW + Math.floor(x / C)] = 1;
  }
  if (id === 'home') {
    Z.homes = Z.homes || {};
    if (rescued('otter')) {
      Z.homes.otter = Z.homes.otter || [POND_LOOP[0], POND_LOOP[1] + 8];
      const s = Z.spots.find(s => s.id === 'pond');
      if (s) s.text = 'Lily pads, tiny fish, and an otter pup doing loops. Very peaceful. Mostly.';
    }
  }
};

// ------------------------------------------------------------------ at the ranch: what it loves, and what it gives back
CARE.otter = {fav: ['anyfish', 'skewer', 'chowder'], pet: 'The otter pup rolls onto its back and holds your thumb in both paws.'};
PERKS.otter = {gift: 'Pretty shells from the bottom of the pond', help: 'Brings you a fish now and then'};
GIFT_AT.otter = [712, 505];
const OTTER_CATCH = ['minnow', 'perch', 'chub', 'bluegill'].filter(f => FISH[f]);
giftImg('seashell');
const _giftForBK = giftFor;
giftFor = function (k) {
  if (k !== 'otter') return _giftForBK(k);
  const r = hashStr(dayKey() + ':otter'), g = {seashell: 1 + (r % 2)};
  if (friendHearts('otter') >= 3 && (r >>> 3) % 3 === 0) g[OTTER_CATCH[(r >>> 5) % OTTER_CATCH.length]] = 1;
  return g;
};
const otterFish = g => Object.keys(g).find(i => i !== 'seashell');
const _giftLineBK = giftLine;
giftLine = function (k, g) {
  if (k !== 'otter') return _giftLineBK(k, g);
  const shells = g.seashell > 1 ? 'Two pretty shells' : 'A pretty shell', f = otterFish(g);
  return f ? `${shells} and a fresh ${lc(itemName(f, 1))}! The otter pup looks extremely pleased with itself.` : `${shells} from the bottom of the pond, still wet. The otter pup chirps at you.`;
};
const _drawGiftBK = drawGift;
drawGift = function (k, t) {
  if (k !== 'otter') return _drawGiftBK(k, t);
  const g = giftFor(k), [x, y] = GIFT_AT[k], f = otterFish(g);
  giftShadow(x, y - 1, f ? 22 : 13);
  giftIcon('seashell', x - 4, y);
  if (g.seashell > 1) giftIcon('seashell', x + 3, y + 1);
  if (f) giftIcon('f_' + f, x + 11, y + 1);
  const ph = (t + (hashStr(k) % 10) * .31) % 2.8;
  if (ph < .85) drawSparkle(x + 5, y - 12, ph, true);
};
const _perkLineBK = perkLine;
perkLine = (k, n) => k === 'otter' && n === 3 ? (giftsOf(), ' Now it helps out: now and then it brings a fish with its gift.') : _perkLineBK(k, n);

// ------------------------------------------------------------------ the journal: their rows on the rescue page
const _friendsHtmlBK = friendsHtml;
friendsHtml = function () {
  const out = _friendsHtmlBK(), b = save.brook || {};
  const lineOf = k => {
    if (k === 'otter') {
      if (rescued('otter')) return 'Home in the ranch pond. Fish are its favourite.';
      return `Bobbing about by Bram’s boathouse, thin as a reed. Go and help it!${b.fed ? ` ${b.fed} of 3 fish so far.` : ''}`;
    }
    if (b.pup === 'home') return b.named ? 'Theo’s dog now. He follows Theo everywhere.' : 'Theo’s now! Ask him what it’s called.';
    if (b.pup === 'ask') return 'It came out! Theo wants to keep it. Put in a good word with Ada.';
    if (b.pup === 'out') return 'It came out from under the bridge! Go and tell Theo.';
    return 'Roll Yuuki’s ball to it when it peeks out from under the bridge.';
  };
  return out + ['otter', 'dragon'].filter(k => save.met.includes(k) || rescued(k)).map(k => {
    const A = ANIMALS[k], done = rescued(k);
    return `<div class="friend"><div class="tile sm">${img(A.icon, .75)}</div>` +
      `<div><b>${A.name}</b>${done ? ` <span class="tag">${k === 'dragon' ? 'With Theo' : 'Home'}</span>` : ''}<small>${lineOf(k)}</small></div></div>`;
  }).join('');
};

// ------------------------------------------------------------------ Up next
const _readyIdeasBK = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasBK();
  if (!save || !zones.town || !nxReach('town')) return out;
  const b = brook(), add = [];
  if (save.met.includes('otter') && !rescued('otter'))
    add.push({key: 'otter', icon: 'a_otter', text: b.fed ? `Finish helping the otter pup (${b.fed} of 3)` : 'Help the otter pup', zone: 'town', at: OTR.stand,
      plain: 'On the bank by Bram’s boathouse. Tap the otter, then toss it a fish each time it pops up and looks at you.'});
  const st = b.pup;
  if (!st && save.met.includes('dragon') && pupReady()) add.push({key: 'bridgepup', icon: 'a_dragon', text: 'Coax the bridge pup out', zone: 'town', at: BPUP.den,
    plain: 'Tap the dark hollow under the stone bridge, then roll Yuuki’s ball to it when it peeks out.'});
  if (st === 'out') add.push({key: 'pup:theo', icon: 'a_dragon', text: 'Tell Theo the pup came out', zone: 'town', at: folkSpot('theo'), plain: 'Find Theo in Bramblebrook and chat with him.'});
  if (st === 'ask') add.push({key: 'pup:ada', icon: 'a_dragon', text: 'Put in a word with Ada', zone: 'town', at: folkSpot('ada'), plain: 'Theo wants to keep the bridge pup. Find his mum, Ada, in Bramblebrook and chat with her.'});
  if (st === 'home' && !b.named) add.push({key: 'pup:name', icon: 'a_dragon', text: 'Ask Theo the pup’s name', zone: 'town', at: folkSpot('theo'), plain: 'Theo has a dog! Chat with him in Bramblebrook.'});
  return add.concat(out);
};

// ------------------------------------------------------------------ playtest tools (dev.js loads after this, so wait for it)
window.addEventListener('load', () => {
  if (typeof openDev !== 'function') return;
  const _openDevBK = openDev, _devDoBK = devDo;
  openDev = function () {
    _openDevBK();
    const h = [...document.querySelectorAll('#sheet-body h4')].find(e => e.textContent === 'Start over');
    if (!h) return;
    const row = document.createElement('div');
    row.innerHTML = `<h4>Otter and bridge pup</h4><div class="devrow"><button class="btn sm" data-dev="bkready">Ready to rescue</button><button class="btn sm" data-dev="bkdawn">Next dawn</button><button class="btn sm" data-dev="bkreset">Start them over</button></div>`;
    [...row.children].forEach(c => h.parentNode.insertBefore(c, h));
    document.querySelectorAll('#sheet-body [data-dev^="bk"]').forEach(el => el.addEventListener('click', () => devDo(el.dataset.dev, el)));
  };
  devDo = function (id, el) {
    const done = (title, text, icon) => { openDev(); toast(title, text, icon); };
    if (id === 'bkready') {
      for (const k of ['bram', 'theo']) { const f = friend(k); f.met = true; if (heartsOf(f.pts) < 2) f.pts = LEVELS[1]; const q = questOf(k); if (q.i < 2) { q.i = 2; q.seen = false; } }
      const b = brook(); b.minnowDay = ''; b.berryDay = '';
      meet('otter'); meet('dragon');
      if (!fishInBag()) gain('minnow', 3);
      persist();
      return done('Ready to rescue', 'Tap the otter by the boathouse, or the hollow under the bridge.', 'a_otter');
    }
    if (id === 'bkdawn') { devSkip(untilHour(6)); return done('Dawn', 'It’s 6 am. The otter pup is about.', 'a_otter'); }
    if (id === 'bkreset') {
      save.brook = {fed: 0, fedDay: '', minnowDay: '', berryDay: '', pup: null, named: false};
      save.rescued = save.rescued.filter(k => k !== 'otter' && k !== 'dragon');
      save.met = save.met.filter(k => k !== 'otter' && k !== 'dragon');
      persist();
      return done('Start them over', 'The otter is back at the pond, and the pup under the bridge.', 'a_dragon');
    }
    return _devDoBK(id, el);
  };
});
