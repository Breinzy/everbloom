'use strict';
// The red panda: a quiet way down (animal_rescue.md, Mistpine Ridge). It's up
// the old pine on its long bare bough, looking down at the pups: Yuuki crouched
// for a game just below it, and Pika sitting on the soft bed of needles right
// where it would land. Its eyes, and a flick of an ear, go to whichever is the
// trouble. Each pup needs somewhere better to be, and only one place will do:
//   Yuuki  tap her (she thinks of her pink ball), then tap where to roll it. In
//          the open she sees it, fetches it and brings it straight back; near
//          the tree she plays right under it. Into the long grass down the
//          slope, though, she has to hunt for it, and she stays there, happy,
//          with her prize.
//   Pika   tap her (she offers a paw), then tap where she should sit instead.
//          Not bare ground, not Pika; the long grass makes her sneeze. The moss
//          beside her person: she steps over and settles like a queen.
// Either order. With each pup settled, the panda comes down a branch (the two
// lower boughs). Then one tap holds out the blanket: it clambers down, steps
// neatly past it, and curls up beside Pika. A pup can show the way (the hint
// bar's button, offered after two slips): she goes and looks at her place, and
// it glows; the last tap is still hers. At home, now and then, Pika trots over
// and naps back to back with it at the foot of its perch.
// save.rx.redpanda: {yuuki, pika}: who's been found somewhere better, kept the
// moment it's decided. What's lit, where the ball is: only for now.
// Loaded after rescues.js; shares the page's globals.

// ------------------------------------------------------------------ the scene, from the zone's marks
// perch: where it sits on each bough, top one first (tools/art/world/ridge.py)
function pdLay() {
  const r = R('redpanda');
  if (!r || !r.steps) return null;
  if (r._lay) return r._lay;
  const [tx, ty] = r.trunk, low = r.steps[r.steps.length - 1];
  const L = {
    perch: [r.bough].concat(r.steps).map(([x, y], i) => [x + (i ? 4 : 0), y]),
    land: [low[0] + 8, ty + 3],          // the needle bed under the lowest bough, where Pika sits
    yspot: [low[0] - 22, ty + 12],       // Yuuki, crouched for a game
    moss: [tx + 12, ty + 32],            // the moss, on the grass beside her
    tuss: [tx + 36, ty + 54],            // the long grass, well down the slope
    trunk: [tx, ty], stand: r.stand,
    focus: [tx - 12, ty - 7],
  };
  L.pikaSet = [L.moss[0], L.moss[1] + 1];
  L.yuSet = [L.tuss[0] - 22, L.tuss[1] + 3];
  L.hunt = [L.tuss[0] - 1, L.tuss[1] - 3];
  L.curl = [L.moss[0] + 17, L.moss[1] + 2];
  return (r._lay = L);
}
const PD = () => W_.redpanda || (W_.redpanda = {shown: 0, hop: null, sel: null, ball: null, yu: null, pk: null, lit: null, glint: 0,
  rustle: 0, flinch: 0, flickAt: 0, look: null, t0: G.t, seq: 0, actAt: 0, ending: null, ySet: 0, pSet: 0});
const pdSaved = () => { const s = (save && save.rx && save.rx.redpanda) || {}; return {yuuki: !!s.yuuki, pika: !!s.pika}; };
const pdCount = () => { const s = pdSaved(); return (s.yuuki ? 1 : 0) + (s.pika ? 1 : 0); };
const pdBall = () => [witch.x - 9, witch.y + 2];      // her ball, at her feet till it's rolled
const PD_HOW = 'Tap a pup, then tap somewhere better for her to be.';
const PD_HOW_LAST = 'Nearly down! Tap it to hold out your blanket.';
const PD_NAME = {grey: 'Yuuki', blonde: 'Pika'};
// Words go up top, under the clock, clear of the boughs and the pups (the usual
// spot over her head is right where it climbs down). What the pups do is told,
// not said, so it carries no name; what she says to it does.
function pdLine(text, secs = 2.4, who = '') { if (uiOn('#toast')) hideToast(); bubble(text, witch.x, cam.y, secs, who); }
function pdSay(text, secs = 2.2, who = '') { if (!MG || G.t < MG.sayAt) return; MG.sayAt = G.t + secs + .6; pdLine(text, secs, who); }

// ------------------------------------------------------------------ playing it
function pandaGame() {
  const L = pdLay();
  if (!rxArt() || !L) { setTimeoutGame(() => { if (!MG && Z.id === 'ridge' && !rescued('redpanda')) pandaGame(); }, .3); return; }
  if (YU.phase) endPlay(30);
  BALL.state = 'none';                                             // her own ball's in the game now
  const st = PD(), s = pdSaved(), n = pdCount();
  Object.assign(st, {shown: n, hop: null, sel: null, yu: null, pk: null, lit: null, ending: null, t0: G.t, ball: {state: 'rest', at: pdBall()}});
  mgStart({k: 'redpanda', how: n >= 2 ? PD_HOW_LAST : PD_HOW, pips: false, zoom: 1.5, focus: L.focus,
    helper: pdHelper() || 'blonde', help: n < 2 ? pandaHelp : null, offer: pandaOffer,
    tap: pandaTap, drag() {}, drop: pandaDrop, tick: pandaTick, items: pandaItems, fx: pandaFx,
    abort() { const s = W_.redpanda; if (s) { s.sel = null; s.yu = null; s.pk = null; s.lit = null; s.hop = null; s.shown = pdCount(); if (s.ending) { s.ending = null; rescueCard(); } } },
  });
  witch.dir = 'up'; witch.flip = false;
  const yuuki = dogKey('grey'), pika = dogKey('blonde');
  if (s.yuuki) { dogGo(yuuki, L.yuSet, {pose: 'down_sleep', face: L.moss}); st.ball.at = [L.yuSet[0] + 4, L.yuSet[1] + 2]; st.ySet = G.t - 9; }
  else dogGo(yuuki, L.yspot, {speed: 60, pose: 'side_splat', face: L.perch[n]});
  if (s.pika) { dogGo(pika, L.pikaSet, {pose: 'down_poise', face: [witch.x, witch.y]}); st.pSet = G.t - 9; }
  else dogGo(pika, L.land, {speed: 60, pose: 'down_poise', face: [witch.x, witch.y]});
  pdLine(n >= 2 ? 'Shh, I’m back. Nearly down now, little one.' : n ? 'Shh, I’m back. One more pup to find a spot for.' : 'It won’t come down with the pups right underneath. Let’s find them somewhere else to be.', 3.2, look && look.name);
}
// a pup still to settle: Yuuki first (hers is the harder one), then Pika
function pdHelper() { const s = pdSaved(); return !s.yuuki && dogKey('grey') ? 'grey' : !s.pika && dogKey('blonde') ? 'blonde' : null; }
function pdHint() {
  if (!mgOn('redpanda')) return;
  const n = pdCount(), who = pdHelper();
  MG.how = n < 2 ? PD_HOW : PD().shown >= 2 ? PD_HOW_LAST : 'Here it comes, a branch at a time…';
  MG.help = n < 2 && who ? pandaHelp : null;
  if (who) MG.helper = who;
  if (!MG.help) MG.offered = false;
  mgHint();
}
function pdDogAt(x, y) {
  return [pup, tag].find(d => (d === pup || tag.on) && Math.abs(x - d.x) < 11 && y > d.y - 21 && y < d.y + 4) || null;
}
function pdPerchAt(x, y) { const L = pdLay(), [px, py] = L.perch[PD().shown]; return near(x, y, [px, py - 10], 13); }
// where a tap lands, for a pup: her place, the other pup's, the tree, or just open ground
function pdKind(x, y) {
  const L = pdLay();
  if (near(x, y, [L.tuss[0], L.tuss[1] - 6], 13)) return 'tuss';
  if (near(x, y, L.moss, 11)) return 'moss';
  if (near(x, y, [L.land[0], L.land[1] - 2], 12)) return 'land';
  if (near(x, y, L.land, 32) || (y < L.land[1] + 14 && x > L.land[0] - 46 && x < L.trunk[0] + 18)) return 'near';
  return 'open';
}
function pandaTap(x, y) {
  const st = PD();
  if (st.ending) return;
  const d = pdDogAt(x, y), s = pdSaved();
  if (d) { pdPick(d); return; }
  if (pdCount() >= 2) { if (st.shown >= 2 && !st.hop) pdBlanket(); return; }
  if (pdPerchAt(x, y)) {                                            // it flicks an ear at the trouble
    st.flickAt = G.t;
    const who = st.look || pdHelper();
    if (who) pdSay(`It keeps glancing at ${PD_NAME[who]}…`, 2);
    return;
  }
  if (G.t - st.actAt < .5) return;                                  // a second tap of the same go
  const kind = pdKind(x, y);
  if (!st.sel) {
    if (kind === 'moss') { rxSound('pat', {x, y}); pdSay('So soft… Tap a pup first.', 2); }
    else if (kind === 'tuss') { st.rustle = G.t; rxSound('rustle', {x, y, k: .5}); pdSay('Long grass, swishing. Tap a pup first.', 2); }
    else pdSay(s.yuuki || s.pika ? 'Tap a pup, then where she should go.' : 'Tap Yuuki or Pika first.', 2);
    return;
  }
  if (st.sel === 'grey') pdRoll(x, y, kind); else pdPat(x, y, kind);
}
function pandaDrop(x, y) {
  const st = PD();
  if (!st.sel || st.ending) return;
  const d = pdDogAt(x, y);
  if (d && d.key === st.sel) return;                                 // let go where she started: still chosen
  pandaTap(x, y);
}
// tap a pup: she's the one. Tap one who's settled: a wag, or a sleepy blink
function pdPick(d) {
  const st = PD(), s = pdSaved(), name = PD_NAME[d.key];
  if (d.key === 'grey' ? s.yuuki : s.pika) {
    if (d.key === 'grey') { dogPose(d, 'down_happy'); setTimeoutGame(() => { if (mgOn('redpanda') && d.mg && !st.yu) dogPose(d, 'down_sleep'); }, .9); }
    else { dogPose(d, 'down_idle'); setTimeoutGame(() => { if (mgOn('redpanda') && d.mg) dogPose(d, 'down_poise'); }, .7); }
    heartsAt(d.x, d.y - 22, 1);
    pdSay(d.key === 'grey' ? 'Good girl, Yuuki. Stay there with your ball.' : 'Pika blinks at you, perfectly comfy.', 2);
    return;
  }
  if ((d.key === 'grey' && st.yu) || (d.key === 'blonde' && st.pk)) return;   // she's busy
  if (st.sel === d.key) return;
  st.sel = d.key; st.selAt = G.t;
  rxSound('tick', {k: .8});
  if (d.key === 'grey') { dogPose(d, 'down_happy'); pdSay('Yuuki’s thinking about her ball. Tap where to roll it!', 2.4); }
  else { dogPose(d, 'down_paw', [witch.x, witch.y]); pdSay('Pika gives you a paw. Where should she sit instead?', 2.4); }
  const o = d.key === 'grey' ? dogKey('blonde') : dogKey('grey');    // the other one, if she was chosen, sits back
  if (o && !o.mg?.path?.length) pdRest(o);
}
// a pup back at her waiting spot, in her waiting pose
function pdRest(d) {
  const L = pdLay(), s = pdSaved(), st = PD();
  if (!d || !d.mg) return;
  if (d.key === 'grey') { if (!s.yuuki && !st.yu) dogPose(d, 'side_splat', L.perch[st.shown]); }
  else if (!s.pika && !st.pk) dogPose(d, 'down_poise', [witch.x, witch.y]);
}
function pdFaceWitch(to) {
  const dx = to[0] - witch.x, dy = to[1] - witch.y;
  if (dy > 8 && Math.abs(dy) > Math.abs(dx) * .7) witch.dir = 'down';
  else if (Math.abs(dx) > Math.abs(dy)) { witch.dir = 'side'; witch.flip = dx > 0; }
  else witch.dir = 'up';
  witch.anim = `${witch.dir}_idle`;
  setTimeoutGame(() => { if (mgOn('redpanda') && !PD().ending) { witch.dir = 'up'; witch.flip = false; witch.anim = 'up_idle'; } }, 1.4);
}

// ------------------------------------------------------------------ Yuuki and her ball
function pdRoll(x, y, kind) {
  const L = pdLay(), st = PD(), d = dogKey('grey');
  if (!d || st.yu) return;
  if (kind === 'land') kind = 'near';
  const to = kind === 'tuss' ? L.hunt.slice() : kind === 'moss' ? L.moss.slice() : free(x, y) ? [x, y] : nearestFree(x, y);
  const from = st.ball && st.ball.state === 'rest' ? st.ball.at : pdBall();
  st.sel = null; st.actAt = G.t;
  if (st.lit === 'tuss' && kind !== 'tuss') st.lit = null;
  const dur = Math.max(.45, Math.min(1.1, Math.hypot(to[0] - from[0], to[1] - from[1]) / 85));
  st.ball = {state: 'roll', from: from.slice(), to, t0: G.t, dur, at: from.slice()};
  const yu = st.yu = {kind, id: ++st.seq};
  if (kind === 'tuss') { rxKeep('redpanda', {yuuki: true}); st.lit = null; pdHint(); }    // kept the moment it's decided
  pdFaceWitch(to);
  rxSound('throw');
  const ok = () => mgOn('redpanda') && st.yu === yu;
  setTimeoutGame(() => {
    if (!ok()) return;
    dogGo(d, kind === 'tuss' ? L.hunt : [to[0] - 3, to[1]], {speed: 96, pose: 'down_idle', face: to, then: () => {
      if (!ok()) return;
      if (kind === 'tuss') pdHunt(d, yu);
      else if (kind === 'moss') pdMossRoll(d, yu);
      else if (kind === 'near') pdUnder(d, yu);
      else pdFetch(d, yu);
    }});
  }, .2);
}
// into the long grass: a hunt, a pounce, and she flops down with her prize
function pdHunt(d, yu) {
  const L = pdLay(), st = PD(), ok = () => mgOn('redpanda') && st.yu === yu;
  dogPose(d, 'side_snuffle', L.tuss);
  st.rustle = G.t; rxSound('rustle', {x: L.tuss[0], y: L.tuss[1]});
  setTimeoutGame(() => { if (ok()) { st.rustle = G.t; rxSound('rustle', {x: L.tuss[0], y: L.tuss[1], k: .7}); } }, .9);
  pdSay('She’s hunting for it in the long grass…', 2);
  setTimeoutGame(() => {
    if (!ok()) return;
    st.ball = {state: 'held', dog: d};
    rxSound('yip', {x: d.x, y: d.y, who: 'Yuuki'});
    dogGo(d, L.yuSet, {speed: 40, pose: 'down_idle', face: L.moss, then: () => {
      if (!ok()) return;
      st.ball = {state: 'rest', at: [L.yuSet[0] + 4, L.yuSet[1] + 2]};
      st.yu = null; st.ySet = G.t;
      heartsAt(d.x, d.y - 22, 2);
      pdSay('Found it! She’s staying right there with it.', 2.2);
      pdSettled();
    }});
  }, 1.9);
}
// right under the tree: she pounces, play-barks up at it, and it flinches
function pdUnder(d, yu) {
  const L = pdLay(), st = PD(), ok = () => mgOn('redpanda') && st.yu === yu;
  dogPose(d, 'side_splat', L.perch[st.shown]);
  setTimeoutGame(() => {
    if (!ok()) return;
    dogPose(d, 'down_bark', L.perch[st.shown]);
    rxSound('arf', {x: d.x, y: d.y, who: 'Yuuki'});
    st.flinch = G.t + 1.4;
    const n = mgMiss();
    if (n === 1) pdSay('Too close! She’s playing right under it, and it flinches back.', 3);
    else pdSay('Under the tree’s no good. Somewhere further off?', 2.6);
    setTimeoutGame(() => { if (ok()) pdBringBack(d, yu); }, 1.2);
  }, .5);
}
// out in the open: she can see it, so she brings it straight back
function pdFetch(d, yu) {
  const L = pdLay(), st = PD(), ok = () => mgOn('redpanda') && st.yu === yu;
  st.ball = {state: 'held', dog: d};
  rxSound('yip', {x: d.x, y: d.y, who: 'Yuuki'});
  pdBringBack(d, yu, () => {
    st.rustle = G.t;                                                // the long grass stirs in the breeze
    rxSound('rustle', {x: L.tuss[0], y: L.tuss[1], k: .6});
    dogPose(d, 'down_bark', L.perch[st.shown]);
    rxSound('arf', {x: d.x, y: d.y, who: 'Yuuki'});
    st.flinch = G.t + 1.4;
    const n = mgMiss();
    if (n === 1) pdSay('She brought it straight back! If she can see it, she’ll fetch it. Somewhere she’d have to hunt?', 3.4);
    else pdSay('She can see it from anywhere out in the open…', 2.4);
    setTimeoutGame(() => { if (ok()) dogPose(d, 'side_splat', L.perch[st.shown]); }, 1);
  });
}
// the moss: she rolls about in it, delighted, and bounds back
function pdMossRoll(d, yu) {
  const L = pdLay(), st = PD(), ok = () => mgOn('redpanda') && st.yu === yu;
  dogPose(d, 'down_happy');
  st.glint = G.t;
  rxSound('rustle', {x: L.moss[0], y: L.moss[1], k: .5});
  const n = mgMiss();
  if (n === 1) pdSay('She’s rolling in the moss, not settling! It’s soft… more Pika’s sort of spot.', 3.2);
  else pdSay('Yuuki wants a game, not a cushion.', 2.4);
  setTimeoutGame(() => { if (ok()) { st.ball = {state: 'held', dog: d}; pdBringBack(d, yu); } }, 1.4);
}
// the ball back to her feet, then to her spot under the tree
function pdBringBack(d, yu, then) {
  const L = pdLay(), st = PD(), ok = () => mgOn('redpanda') && st.yu === yu;
  if (!st.ball || st.ball.state !== 'held') st.ball = {state: 'held', dog: d};
  const [bx, by] = pdBall();
  dogGo(d, [bx + 5, by - 2], {speed: 70, pose: 'down_happy', face: [witch.x, witch.y], then: () => {
    if (!ok()) return;
    st.ball = {state: 'rest', at: pdBall()};
    rxSound('bounce', {x: bx, y: by, k: .5});
    st.yu = null;
    dogGo(d, L.yspot, {speed: 60, pose: 'side_splat', face: L.perch[st.shown], then: () => { if (ok() || (mgOn('redpanda') && !st.yu)) { if (then) then(); } }});
  }});
}

// ------------------------------------------------------------------ Pika, and where she'll sit
function pdPat(x, y, kind) {
  const L = pdLay(), st = PD(), d = dogKey('blonde');
  if (!d || st.pk) return;
  if (kind === 'land') return;                                      // that's where she is
  st.sel = null; st.actAt = G.t;
  rxSound('pat', {x, y});
  const pk = st.pk = {kind, id: ++st.seq}, ok = () => mgOn('redpanda') && st.pk === pk;
  if (kind === 'moss') {
    rxKeep('redpanda', {pika: true}); st.lit = null; pdHint();   // kept the moment it's decided
    dogGo(d, L.pikaSet, {speed: 44, pose: 'down_poise', face: [witch.x, witch.y], then: () => {
      if (!ok()) return;
      st.pk = null; st.pSet = G.t;
      heartsAt(d.x, d.y - 22, 2);
      rxSound('sniff', {x: d.x, y: d.y});
      pdSay('Pika steps over daintily and settles on the moss. Perfect.', 2.4);
      pdSettled();
    }});
    return;
  }
  if (st.lit === 'moss') st.lit = null;
  if (kind === 'tuss') {                                             // a sniff, a sneeze, and back she goes
    dogGo(d, [L.tuss[0] - 13, L.tuss[1] - 1], {speed: 50, pose: 'side_sniff', face: L.tuss, then: () => {
      if (!ok()) return;
      rxSound('sniff', {x: d.x, y: d.y}); st.rustle = G.t;
      setTimeoutGame(() => {
        if (!ok()) return;
        dogPose(d, 'down_sneeze'); rxSound('sneeze', {x: d.x, y: d.y});
        const n = mgMiss();
        st.glint = G.t + .6;
        if (n === 1) pdSay('Achoo! The long grass tickles her nose. Somewhere soft and flat?', 3);
        else pdSay('Not the grass. Somewhere soft and flat…', 2.4);
        setTimeoutGame(() => { if (ok()) dogGo(d, L.land, {speed: 50, pose: 'down_poise', face: [witch.x, witch.y], then: () => { if (ok()) st.pk = null; }}); }, 1.1);
      }, .8);
    }});
    return;
  }
  // bare ground: she looks at it, and at you, and doesn't move a paw
  dogPose(d, 'down_poise', [x, y]);
  st.glint = G.t + .5;
  const n = mgMiss();
  if (n === 1) pdSay('Pika looks at the bare ground, then at you. Not Pika. Somewhere soft?', 3);
  else pdSay('She’s too dainty for bare ground.', 2.2);
  setTimeoutGame(() => { if (ok()) { st.pk = null; dogPose(d, 'down_poise', [witch.x, witch.y]); } }, 1.2);
}

// ------------------------------------------------------------------ settled: down a branch
function pdSettled() {
  const st = PD();
  if (!st.hop && st.shown < pdCount()) pdHop();
  pdHint();
}
function pdHop() {
  const st = PD(), to = Math.min(pdCount(), st.shown + 1);
  if (st.hop || to <= st.shown) return;
  st.hop = {from: st.shown, to, t0: G.t + .5, dur: .8};
}
function pandaTick(dt) {
  const st = PD(), L = pdLay();
  const b = st.ball;
  if (b && b.state === 'roll' && G.t - b.t0 >= b.dur) {
    if (st.yu && st.yu.kind === 'tuss') { st.ball = {state: 'gone'}; st.rustle = G.t; rxSound('rustle', {x: L.tuss[0], y: L.tuss[1]}); }
    else { st.ball = {state: 'rest', at: b.to}; rxSound('bounce', {x: b.to[0], y: b.to[1], k: .6}); }
  }
  const h = st.hop;
  if (h && G.t - h.t0 >= h.dur) {
    st.hop = null; st.shown = h.to;
    const [x, y] = L.perch[h.to];
    rxSound('rustle', {x, y, k: .6}); rxSound('squeak', {x, y});
    heartsAt(x, y - 22, 1);
    if (st.shown < pdCount()) pdHop();
    else if (st.shown >= 2) { pdHint(); pdSay('It’s nearly down! Hold out your blanket for it.', 2.6); }
    else pdSay('It came down a branch! Now it’s watching the other pup…', 2.6);
    for (const d of [dogKey('grey'), dogKey('blonde')]) pdRest(d);
  }
  // waiting pups: Yuuki can't keep still; settled ones doze off
  const s = pdSaved(), yuuki = dogKey('grey'), pika = dogKey('blonde');
  if (yuuki && yuuki.mg && !yuuki.mg.path.length && !st.ending) {
    if (!s.yuuki && !st.yu && st.sel !== 'grey') dogPose(yuuki, ((G.t - st.t0) % 4.4) < .7 ? 'down_happy' : 'side_splat');
    if (s.yuuki && !st.yu && st.ySet && G.t - st.ySet > 6 && yuuki.mg.pose === 'down_idle') dogPose(yuuki, 'down_sleep');
  }
  if (pika && pika.mg && !pika.mg.path.length && !st.ending && s.pika && st.pSet && G.t - st.pSet > 7 && pika.mg.pose === 'down_poise' && pdCount() < 2) dogPose(pika, 'down_sleep');
}

// ------------------------------------------------------------------ drawing it
// which way it's looking: at the pup that's the trouble, an ear flicking her way
function pdFace(st, px) {
  if (st.hop) return 'panda_open';
  if (G.t < st.flinch) return 'panda_teary';
  const s = pdSaved(), left = [];
  if (!s.yuuki && dogKey('grey')) left.push('grey');
  if (!s.pika && dogKey('blonde')) left.push('blonde');
  const blink = (G.t % 3.7) < .14;
  if (!left.length) { st.look = null; return blink ? 'panda_closed' : witch.x > px + 2 ? 'panda_look_r' : 'panda_open'; }
  const per = 2.8, i = Math.floor((G.t - st.t0) / per), ph = (G.t - st.t0) % per;
  const busy = st.yu ? 'grey' : st.pk ? 'blonde' : null;
  const who = busy && left.includes(busy) ? busy : left[i % left.length], d = dogKey(who);
  st.look = who;
  const dir = d.x < px - 3 ? 'l' : 'r';
  const flick = ph < .25 || (ph > .5 && ph < .75) || G.t - st.flickAt < .5;
  if (blink && !flick) return 'panda_closed';
  return (flick ? 'panda_flick_' : 'panda_look_') + dir;
}
function pdPandaAt(st) {
  const L = pdLay(), h = st.hop;
  if (!h || G.t < h.t0) return L.perch[st.shown].concat(0);
  const k = Math.min(1, (G.t - h.t0) / h.dur), [x0, y0] = L.perch[h.from], [x1, y1] = L.perch[h.to];
  return [x0 + (x1 - x0) * ease(k), y0 + (y1 - y0) * k, Math.sin(k * Math.PI) * 7];
}
const pdTreeBase = () => { const tree = props.find(q => q.sprite === 'old_pine'); return tree ? tree.base + 1 : pdLay().trunk[1] + 1; };
function pdBallItem(items, b) {
  if (!b) return;
  let x, y, h = 0, sort;
  if (b.state === 'roll') {
    const k = Math.min(1, (G.t - b.t0) / b.dur), f = 1 - (1 - k) * (1 - k);
    x = b.from[0] + (b.to[0] - b.from[0]) * f; y = b.from[1] + (b.to[1] - b.from[1]) * f;
    h = Math.abs(Math.sin(k * Math.PI * 2.5)) * 7 * (1 - k);
  } else if (b.state === 'rest') [x, y] = b.at;
  else if (b.state === 'held' && b.dog) { const d = b.dog; x = d.x + (d.dir === 'side' ? (d.flip ? 6 : -6) : 0); y = d.y + 1; sort = d.y + .5; h = 3; }
  else return;
  items.push([sort || y, () => {
    ctx.fillStyle = 'rgba(30,60,20,.28)';
    ctx.fillRect(q(x) - 2, q(y) + 1, 5, 1);
    ballPix(BALL_SMALL, q(x) - 2, q(y) - 4 - Math.round(h));
  }]);
}
function pandaItems(items, t) {
  const st = PD();
  const [x, y, hop] = pdPandaAt(st), name = pdFace(st, x);
  items.push([pdTreeBase(), () => feet(name, x, y - Math.round(hop))]);
  pdBallItem(items, st.ball);
}
// what's chosen glows at her feet; Yuuki dreams of her ball; a pup showing the way, her place
function pandaFx(t) {
  const st = PD(), L = pdLay();
  if (st.ending) return;
  if (st.sel) {
    const d = dogKey(st.sel);
    if (d) {
      glowAt(d.x, d.y - 4, 16, .22 + .08 * Math.sin(t * 5), '255,236,170');
      if (st.sel === 'grey') {
        const n = P.pets[d.key].anims[d.anim].frames.length, head = q(d.y) - P.feet[1] + frameTop(d.key, d.anim, d.fi % n);
        const age = G.t - (st.selAt || 0), pop = age < .07 ? 3 : age < .14 ? -1 : 0, bob = Math.floor(age * 2.5) % 2;
        ballPix(BALL_BUBBLE, q(d.x) - 6, head - 15 + pop - bob);
        ballPix(BALL_BIG, q(d.x) - 3, head - 13 + pop - bob);
      }
    }
  }
  if (st.lit === 'tuss') { glowAt(L.tuss[0], L.tuss[1] - 7, 18, .25 + .1 * Math.sin(t * 4), '255,236,170'); drawSparkle(L.tuss[0] + 5, L.tuss[1] - 15, t, true); }
  if (st.lit === 'moss') { glowAt(L.moss[0], L.moss[1], 15, .25 + .1 * Math.sin(t * 4), '255,236,170'); drawSparkle(L.moss[0] - 5, L.moss[1] - 4, t, true); }
  if (G.t > st.glint && G.t - st.glint < .9) drawSparkle(L.moss[0] + 3, L.moss[1] - 3, (G.t - st.glint) * 1.2, true);
}

// ------------------------------------------------------------------ the scenery, the panda waiting, the ending
// Drawn whenever she's on the ridge: the bed of needles, the moss, the long grass
// (it leans with the wind, and shivers when something's in it)
function pdItems(items, t) {
  const L = pdLay();
  if (!L || !rxArt()) return;
  const st = W_.redpanda;
  items.push([L.land[1] - 9, () => feet('needle_bed', L.land[0], L.land[1] + 2)]);
  const mossLit = st && (st.lit === 'moss' || (G.t > st.glint && G.t - st.glint < .5));
  items.push([L.moss[1] - 6, () => feet(mossLit ? 'moss_pad_lit' : 'moss_pad', L.moss[0], L.moss[1] + 3)]);
  const shiver = st && G.t - st.rustle < 1.1, gust = Math.sin(t * .9 + 2) + Math.sin(t * 2.3) * .4;
  const tn = st && st.lit === 'tuss' && Math.floor(t * 2.5) % 2 ? 'tussock_lit'
    : shiver ? ['tussock_l', 'tussock', 'tussock_r', 'tussock'][Math.floor(t * 12) % 4] : gust > .9 ? 'tussock_r' : gust < -1.1 ? 'tussock_l' : 'tussock';
  items.push([L.tuss[1], () => feet(tn, L.tuss[0], L.tuss[1] + 2)]);
  if (st && st.ending) { pdEndItems(items, st, t); return; }
  if (rescued('redpanda')) return;
  if (mgOn('redpanda')) { MG.items(items, t); return; }
  const n = pdCount(), [x, y] = L.perch[n];                          // waiting on the bough it's got to
  items.push([pdTreeBase(), () => feet(n ? 'panda_open' : 'panda_teary', x, y)]);
}
// a tap on it from anywhere starts things (wild.js)
function pandaHit(x, y) { const L = pdLay(); if (!L || rescued('redpanda')) return false; const [px, py] = L.perch[pdCount()]; return near(x, y, [px, py - 10], 16); }

// one tap: she holds the blanket up for it. Home is saved first (rescue, later),
// with what it remembers; it clambers down, steps neatly past the blanket, and
// curls up by Pika. The camera steps back and the card comes up.
function pdBlanket() {
  const st = PD();
  if (st.ending || rescued('redpanda')) return;
  st.ending = {t: G.t}; st.sel = null; st.lit = null; st.yu = null; st.pk = null;
  (save.mem || (save.mem = {})).redpanda = {by: 'pika'};
  rescue('redpanda', true);
  MG.help = null; MG.how = 'Shh…'; mgHint();
  witch.dir = 'side'; witch.flip = false; witch.anim = 'side_idle';     // turned to the tree, the blanket held out
  rxSound('rustle', {x: witch.x, y: witch.y, k: .6});
  pdLine('Here, little one. I’ve got you…', 2.2, look && look.name);
  const pika = dogKey('blonde');
  setTimeoutGame(() => { if (mgOn('redpanda')) pdLine('Oh! It walked right past the blanket…', 2.4); }, 2.6);
  setTimeoutGame(() => {
    const L = pdLay();
    if (pika && pika.mg) dogPose(pika, 'down_sleep');
    heartsAt(L.curl[0] - 8, L.curl[1] - 20, 3);
    rxSound('chime', {note: 84}); setTimeoutGame(() => rxSound('chime', {note: 91}), .25);
    if (mgOn('redpanda')) pdLine('…and curled up with Pika. Back to back.', 2.6);
  }, 3.8);
  setTimeoutGame(() => { if (mgOn('redpanda')) mgEnd(); G.busy = true; }, 6.4);
  setTimeoutGame(() => { G.busy = false; rescueCard(); }, 7);
  setTimeoutGame(() => { if (W_.redpanda && W_.redpanda.ending) delete W_.redpanda; }, 10.4);
}
function pdEndItems(items, st, t) {
  const L = pdLay(), e = G.t - st.ending.t, P2 = L.perch[2];
  const at = [witch.x - 23, witch.y - 21], behind = [witch.x + 14, witch.y - 17];   // up to the blanket; round behind her
  if (e < 3.6) {                                                    // the blanket, held out to it
    const rise = Math.round(Math.max(0, 1 - e / .3) * 5);
    items.push([witch.y + .5, () => feet('blanket_held', witch.x - 12, witch.y - 9 + rise)]);
  }
  if (st.ball && st.ball.state === 'rest') pdBallItem(items, st.ball);
  let x, y, hop = 0, name = 'panda_open', a = 1, sort;
  const go = (from, to, k) => [from[0] + (to[0] - from[0]) * ease(k), from[1] + (to[1] - from[1]) * ease(k)];
  if (e < .7) { [x, y] = P2; name = 'panda_look_r'; sort = pdTreeBase(); }
  else if (e < 1.7) {                                               // clambering down
    const k = (e - .7) / 1;
    x = P2[0] + (L.land[0] - P2[0]) * ease(k); y = P2[1] + (L.land[1] - P2[1]) * k;
    hop = Math.abs(Math.sin(k * Math.PI * 3)) * 3; sort = k < .7 ? pdTreeBase() : y;
  } else if (e < 2.3) {                                             // straight to the blanket…
    const k = (e - 1.7) / .6; [x, y] = go(L.land, at, k); hop = Math.abs(Math.sin(k * Math.PI * 3)) * 2;
  } else if (e < 2.8) { [x, y] = at; name = e < 2.55 ? 'panda_look_r' : 'panda_flick_r'; }   // …a look at it, a look at Pika…
  else if (e < 3.8) {                                               // …and neatly round it, behind her, to Pika
    const k = (e - 2.8) / 1, k1 = Math.min(1, k * 2), k2 = Math.max(0, k * 2 - 1);
    [x, y] = k < .5 ? go(at, behind, k1) : go(behind, L.curl, k2);
    hop = Math.abs(Math.sin(k * Math.PI * 5)) * 2; name = 'panda_joy';
  } else if (e < 8.6) { [x, y] = L.curl; name = 'panda_curl'; }
  else {                                                            // and off home
    const k = Math.min(1, (e - 8.6) / 1.5);
    x = L.curl[0] + k * 34; y = L.curl[1] + k * 6; hop = Math.abs(Math.sin(k * Math.PI * 4)) * 2; a = 1 - k; name = 'panda_joy';
  }
  if (a > 0) items.push([sort || y, () => feet(name, x, y - Math.round(hop), a)]);
}

// ------------------------------------------------------------------ a pup shows the way
function pandaHelp() {
  const st = PD(), L = pdLay(), who = pdHelper(), d = who && dogKey(who);
  if (!d || st.ending) return;
  if ((who === 'grey' && st.yu) || (who === 'blonde' && st.pk)) { pdSay('Just a moment, she’s busy…', 1.6); return; }
  st.sel = who; st.selAt = G.t;
  if (who === 'grey') {
    pdSay('Go on, Yuuki. Where would you hide a ball?', 2.2);
    dogGo(d, [L.tuss[0] - 20, L.tuss[1] - 8], {speed: 60, pose: 'side_sniff', face: L.tuss, then: () => {
      if (!mgOn('redpanda') || pdSaved().yuuki) return;
      st.lit = 'tuss'; st.rustle = G.t;
      rxSound('sniff', {x: d.x, y: d.y});
      pdSay('She’s nosing at the long grass. Roll her ball in there!', 2.8);
    }});
  } else {
    st.lit = 'moss';
    dogPose(d, 'down_poise', L.moss);
    rxSound('sniff', {x: d.x, y: d.y});
    pdSay('Pika’s gazing at the moss beside you. Tap it for her!', 2.8);
  }
}
function pandaOffer() {
  const d = dogKey(MG.helper);
  if (!d) return;
  if (d.key === 'grey') { dogPose(d, 'down_happy'); rxSound('arf', {x: d.x, y: d.y, who: 'Yuuki'}); pdSay('Yuuki’s wagging at you. She knows a good spot!', 3); }
  else { dogPose(d, 'down_paw', [witch.x, witch.y]); rxSound('yip', {x: d.x, y: d.y, who: 'Pika'}); pdSay('Pika holds up a paw. She’d show you, if you ask.', 3); }
}

// ------------------------------------------------------------------ at home: back to back
// By day, now and then, when she's pottering near its perch, Pika trots over and
// lies down at the perch's foot; the panda comes down the ladder and curls up
// against her back. A while later Pika gets up, and it climbs back up.
const BTB = {on: null, next: 0};
const PERCH_FOOT = [36, 43];                                      // off the ladder side, on the grass in front of the perch
function pdBtbStop() {
  const b = BTB.on;
  BTB.on = null;
  if (b && b.d && b.d.mg) { b.d.mg = null; b.d.v = 0; b.d.path = []; b.d.arrive = null; }
  BTB.next = G.t + 120 + rand() * 120;
}
function pdHomeItems(items, x, y, t) {
  if (!rxArt() || !rescued('redpanda')) return false;
  const d = dogKey('blonde'), b = BTB.on, gx = x + PERCH_FOOT[0], gy = y + PERCH_FOOT[1];
  if (!BTB.next) BTB.next = G.t + 40 + rand() * 40;
  if (!b) {
    if (G.t < BTB.next || night() || MG || modal() || !d || d.mg || witch.still < 2 || !inView(gx, gy, -20) ||
        Math.hypot(witch.x - gx, witch.y - gy) > 110 || (typeof ballOn === 'function' && ballOn() && d === pup)) return false;
    BTB.on = {d, t0: G.t, at: 0};
    dogGo(d, [gx + 9, gy], {speed: 46, pose: 'down_sleep', face: [gx, gy + 10], then: () => { if (BTB.on && BTB.on.d === d) BTB.on.at = G.t; }});
    return false;
  }
  if (b.d !== d || !d || !d.mg || MG || G.t - b.t0 > 40 || (b.at && G.t - b.at > 18) || Math.hypot(witch.x - gx, witch.y - gy) > 150) { pdBtbStop(); return false; }
  if (!b.at) return false;
  const e = G.t - b.at;
  if (e < .9) {                                                     // down the ladder
    const k = e / .9;
    items.push([gy, () => feet('panda_open', x + (gx - 8 - x) * k, y + (gy - y) * k - Math.abs(Math.sin(k * Math.PI * 3)) * 2)]);
    return true;
  }
  if (e < 1.2) heartsAt(gx, gy - 20, 1);
  items.push([gy - .5, () => feetFlip('panda_curl', gx - 8, gy + 1, true)]);
  return true;
}
const _enterZonePD = enterZone;
enterZone = function (...a) { if (BTB.on) pdBtbStop(); return _enterZonePD.apply(this, a); };
