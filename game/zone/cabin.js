// ------------------------------------------------------------------ the cabin: home, from the inside
// In by the farmhouse's front door. Queso keeps the window seat by day and
// her bed by night; the pup who isn't trotting after her naps on the pink
// bed and potters about: the bowls, the rug, the fire, the door. The pup who
// follows her curls up in the blue bed if she stays a while. The moving
// boxes wait by the door until she unpacks them.
// Who they are (see quirks.js): Pika is elegance itself, chin up and a paw
// offered, except when she's barking at absolutely nothing or doing her happy
// rub; Queso is all cuddles and kneading, right up until he's a spaz.

// Each housemate's habits: where it goes, what it does there and for how
// long, and how often (w). day/night limit a habit to that time; perch means
// it's up on the furniture or in its bed (a hop up and down, drawn over it at
// base): nobody walks across a bed or the bowls, they go round.
const HABITS = {
  cat: [
    {id: 'sill', at: [80, 86], base: 94.5, perch: true, anim: 'down_idle', secs: [14, 26], w: 3, day: true,
     say: ['Queso is watching the birds. Professionally.', 'Queso allows exactly one pat. Then two.']},
    {id: 'sill_nap', at: [80, 86], base: 94.5, perch: true, anim: 'down_sleep', secs: [30, 70], w: 4,
     say: ['Queso is a warm, purring loaf.', 'Queso opens one eye, then closes it again. Not now.']},
    {id: 'chair', at: [131, 103], base: 114.5, perch: true, anim: 'down_sleep', secs: [30, 60], w: 2,
     say: ['Queso has taken the comfy chair. It is Queso’s chair now.']},
    {id: 'rug', at: [104, 152], anim: 'down_sleep', secs: [20, 40], w: 2, day: true,
     say: ['Queso has found the one sunny patch of rug.']},
    {id: 'pillow', at: [27, 108], base: 118.5, perch: true, anim: 'down_sleep', secs: [60, 120], w: 6, night: true,
     say: ['Queso has claimed the foot of your bed. Again.', 'A slow blink from Queso. That means I love you, in cat.']},
    {id: 'knead', at: [27, 108], base: 118.5, perch: true, anim: 'down_knead', secs: [10, 18], w: 2,
     say: ['Queso is kneading your blanket and purring like a little engine.', 'Queso is making biscuits on your bed.']},
    {id: 'wash', at: [104, 152], anim: 'down_groom', secs: [8, 14], w: 2, day: true,
     say: ['Queso is having a very thorough wash.', 'Queso stops washing to look at you. Then carries on.']},
  ],
  blonde: [
    {id: 'nap', bed: 'blonde', base: 128.5, perch: true, anim: 'down_sleep', secs: [24, 50], w: 4,
     say: ['Pika naps with both paws neatly crossed.', 'Pika sleeps like royalty. Not one hair out of place.']},
    {id: 'bed', bed: 'blonde', base: 128.5, perch: true, anim: 'down_poise', secs: [8, 16], w: 2, day: true,
     say: ['Pika sits up very straight in her pink bed, as if it were a throne.', 'Pika accepts your pat with a gracious little nod.']},
    {id: 'hearth', at: [150, 104], anim: 'down_poise', secs: [10, 18], w: 2,
     say: ['Pika poses by the fire, chin up, as if for a portrait.', 'Pika is warming by the fire. Elegantly.']},
    {id: 'bowls', at: [132, 268], face: 'up', anim: 'down_idle', secs: [5, 8], w: 2, day: true,
     say: ['Pika takes one tiny, dainty bite. Then another, very slowly.', 'Pika is waiting for dinner to be served. Politely.']},
    {id: 'rug', at: [92, 150], anim: 'down_sleep', secs: [16, 30], w: 2,
     say: ['Pika is lounging on the rug, like a little blonde aristocrat.']},
    {id: 'door', at: [97, 356], anim: 'down_poise', secs: [6, 10], w: 1, day: true,
     say: ['Pika waits by the door with perfect posture, in case it’s walk time.']},
    // her happy rub (see below): face down along the furniture, bum in the air, then
    // over onto her back to wiggle. rub is how far she scoots along it.
    {id: 'rub_chair', at: [132, 121], rub: 10, anim: 'down_poise', secs: [3, 5], w: .25, day: true},
    {id: 'rub_seat', at: [81, 101], rub: 14, anim: 'down_poise', secs: [3, 5], w: .25},
    {id: 'rub_bed', at: [27, 104], base: 118.6, perch: true, rub: 8, anim: 'down_poise', secs: [3, 5], w: .25},
    {id: 'rub_own', bed: 'blonde', base: 128.5, perch: true, rub: 4, anim: 'down_poise', secs: [3, 5], w: .25},
  ],
  // Yuuki, minding the cabin while Pika's out with her (pups.js)
  grey: [
    {id: 'nap', bed: 'grey', base: 132.8, perch: true, anim: 'down_sleep', secs: [24, 50], w: 4,
     say: ['Yuuki is snoring in her blue bed. Tiny, happy snores.', 'Yuuki is asleep with one ear inside out.']},
    {id: 'bed', bed: 'grey', base: 132.8, perch: true, anim: 'down_blep', secs: [8, 16], w: 2, day: true,
     say: ['Yuuki sits in her blue bed with her tongue out. She has no idea.', 'Yuuki thumps her tail on her bed. Thump, thump, thump.']},
    {id: 'hearth', at: [150, 104], anim: 'down_idle', secs: [10, 18], w: 2,
     say: ['Yuuki is warming her bum by the fire.', 'Yuuki watches the fire. The fire watches back.']},
    {id: 'bowls', at: [132, 268], face: 'up', anim: 'down_idle', secs: [5, 8], w: 2, day: true,
     say: ['Yuuki licked her bowl so clean it squeaks. Now she’s checking Pika’s, just in case.', 'Yuuki is waiting by the bowls. Dinner could happen at any moment.']},
    {id: 'rug', at: [92, 150], anim: 'down_sleep', secs: [16, 30], w: 2,
     say: ['Yuuki is sprawled on the rug with all four legs out.']},
    {id: 'door', at: [97, 356], anim: 'down_happy', secs: [6, 10], w: 1, day: true,
     say: ['Yuuki is waiting by the door. Walk? Walk? Walk?']},
  ],
};
// Both pups go out with her (pack.js). Indoors Yuuki keeps at her heels and
// Pika potters about the cabin with Queso.
const alongDog = () => 'grey';
const homeDog = () => 'blonde';
const RUB_WHERE = {rub_chair: 'the comfy chair', rub_seat: 'the window seat', rub_bed: 'your bed', rub_own: 'her own bed'};
function rubLine(m) {              // what she's rubbing, and whether she's over on her back yet
  const where = RUB_WHERE[m.habit && m.habit.id] || 'the furniture';
  if (m.rub && m.rub.step === 'roll') return oneOf(['Pika wiggles on her back, all four paws in the air. Elegance can wait.', `Pika is upside down on ${where}, wiggling. Her happy rub.`]);
  return oneOf(['Pika is doing her happy rub!', `Pika rubs her face all along ${where}. Her happy rub.`, 'Pika’s happy rub. She’s very, very happy.']);
}
const BARK_LINES = ['Pika barks at absolutely nothing.', 'Woof! Pika has warned off the nothing. You’re safe now.',
  'Pika barks at the wall. The wall knows what it did.'];
// a pat for Pika, who is awake: received like royalty
const AWAKE = ['Pika offers you a paw, very properly.', 'Pika accepts one pat, graciously. Perhaps two.', 'A single, dignified wag from Pika.',
  'Pika sits up very straight for you. Perfect posture.', 'Pika holds still for pats, like royalty.'];
// a pat for Queso, who is awake: all cuddles
const CUDDLE = ['Queso kneads the air and purrs like a little engine.', 'Queso headbutts your hand. More pats, please.',
  'A slow blink from Queso. That means I love you, in cat.', 'Queso purrs so hard he squeaks.', 'Queso melts into a puddle of cat.'];
const BOXES = {
  1: 'Books, a lamp, and a jar of buttons. The books go on the shelf.',
  2: 'Your mugs, each one wrapped in a jumper. And on top, your pink blanket!',
  3: 'The pups’ toys! Pika makes off with the squeaky carrot. No sign of Yuuki’s pink ball, though.',
};
let mates = [];

function cabinSave() { return save.cabin || (save.cabin = {unpacked: []}); }
function cabinEntered(id) {
  if (id === 'home') parkCar(zones.home);
  pup.key = alongDog();
  if (pup.bedHop || pup.inBed) { pup.bedHop = null; pup.inBed = false; pup.hy = 0; pup.act = null; }
  if (id !== 'cabin') { mates = []; pup.napping = false; pup.lift = 0; return; }
  save.tut.cabin = 1;
  unbox(zones.cabin);
  // the housemates are wherever their habit has them, and the pup comes to say hello
  mates = ['cat', homeDog()].map(key => ({key, x: 0, y: 0, path: [], plan: [], dir: 'down', flip: false, fi: 0, ft: 0, anim: 'down_idle', happy: 0}));
  for (const m of mates) settle(m, pick(m, true));
  const b = mates[1], at = tag.on && pupBeside(pup.x, pup.y);
  if (at) {                                       // Pika came in with her: in at the door, then off to something of her own
    Object.assign(b, {x: at[0], y: at[1], perch: false, base: null, habit: null, dir: 'up'});
    go(b, pick(b));
  } else if (!night() || b.habit.id !== 'nap') setTimeoutGame(() => mateHello(b, Math.random() < .35), .6);
  barkAfter = Math.max(barkAfter, G.t + 40 + Math.random() * 50);
}
// the boxes she's unpacked are gone, and so is the floor they stood on
function unbox(zs) {
  zs.unboxed = zs.unboxed || [];
  for (const n of cabinSave().unpacked) {
    if (zs.unboxed.includes(n)) continue;
    zs.unboxed.push(n);
    zs.props = zs.props.filter(p => p.box !== n);
    for (const i of zs.Z.boxes[n] || []) zs.solid[i] = 0;
    if (zs === zones[G.zone]) props = zs.props;
  }
}

// ------------------------------------------------------------------ habits
const habitAt = (m, h) => h.bed ? Z.beds[h.bed] : h.at;
function pick(m, still) {          // still: somewhere to be found sitting, not halfway through a happy rub
  const now = night(), list = HABITS[m.key].filter(h => (!h.day || !now) && (!h.night || now) && h !== m.habit && !(still && h.rub) && rubOk(h, m));
  let r = Math.random() * list.reduce((a, h) => a + h.w, 0);
  for (const h of list) if ((r -= h.w) <= 0) return h;
  return list[0];
}
const rnd2 = ([a, b]) => a + Math.random() * (b - a);
// straight there, as if it had been there all along
function settle(m, h) {
  [m.x, m.y] = habitAt(m, h);
  m.habit = h; m.perch = !!h.perch; m.base = h.base || null; m.until = G.t + rnd2(h.secs) * (.3 + Math.random() * .7);
  m.dir = 'down'; m.plan = []; m.path = [];
}
// down off the furniture or out of a bed, onto the floor just in front (z: what
// it's on, so it's drawn over that on the way down)
const hopDown = m => { const [x, y] = m.habit && m.habit.floor || [m.x, m.y + 12]; return {hop: nearestFree(x, y) || [x, y], z: m.base}; };
// off to the next habit: down off the furniture, across the floor, up onto the next
function go(m, h) {
  const to = habitAt(m, h), plan = [];
  if (m.perch) plan.push(hopDown(m));
  const floor = h.floor ? nearestFree(...h.floor) : h.perch ? nearestFree(to[0], to[1] + 12) : nearestFree(to[0], to[1]);
  plan.push({walk: floor});
  if (h.perch) plan.push({hop: to, z: h.base});
  m.plan = plan; m.habit = h;                     // still on what it's on until the first step (mateTick)
  m.arrive = () => {
    m.perch = !!h.perch; m.base = h.base || null; m.until = G.t + rnd2(h.secs); m.dir = h.face || 'down';
    if (h.rub) startRub(m, h);
  };
}
function mateHello(m, rub) {        // rub: so pleased to see her, a happy rub after
  if (!m || G.zone !== 'cabin' || m.plan.length) return;
  if (m.key === 'grey') { yuukiHello(m); return; }
  const side = pup.x > witch.x ? -1 : 1;                  // the side Yuuki isn't on
  const spot = nearestFree(witch.x + 16 * side, witch.y + 6);
  if (!spot) return;
  const back = m.habit;
  if (m.perch) m.plan.push(hopDown(m));
  m.plan.push({walk: spot});
  m.arrive = () => {                          // a paw, offered very properly
    m.dir = 'down'; m.act = 'down_paw'; m.actUntil = G.t + 2.2; hearts.push({x: m.x, y: m.y - 24, t: G.t});
    m.habit = {...back, id: 'hello', anim: 'down_poise'}; m.until = G.t + 2.6;     // then back to something of her own
    if (rub) m.next = 'rub';
  };
}
// Yuuki, home alone with Queso: she comes bounding over, all wiggles
function yuukiHello(m) {
  const spot = nearestFree(witch.x + (pup.x > witch.x ? -16 : 16), witch.y + 6);
  if (!spot) return;
  const back = m.habit;
  if (m.perch) m.plan.push(hopDown(m));
  m.plan.push({walk: spot});
  m.arrive = () => {
    m.dir = 'down'; m.happy = 1.8; hearts.push({x: m.x, y: m.y - 24, t: G.t}); hearts.push({x: m.x + 4, y: m.y - 28, t: G.t + .2});
    m.habit = {...back, id: 'hello', anim: 'down_idle'}; m.until = G.t + 2.4;
  };
}
function mateTick(m, dt) {
  if (m.happy > 0) m.happy -= dt;
  if (m.fit) { const [anim, pace] = spazTick(m, dt); mateAnim(m, anim, dt, pace); return; }
  if (m.rub) { const [anim, pace] = rubTick(m, dt); mateAnim(m, anim, dt, pace); return; }
  if (m.bark) { const [anim, pace] = barkTick(m, dt); mateAnim(m, anim, dt, pace); return; }
  if (m.key === 'blonde' && G.t > barkAfter && mateIdle(m) && Math.random() < dt / 25) barkOut(m);   // she's heard something (she hasn't)
  if (m.purr > G.t && (m.purrT = (m.purrT || 0) + dt) > .75) { m.purrT = 0; hearts.push({x: m.x + (Math.random() - .5) * 8, y: m.y - 22, t: G.t}); }
  let moving = false;
  if (m.hop) {
    const h = m.hop;
    h.k = Math.min(1, h.k + dt / .32);
    m.x = h.from[0] + (h.to[0] - h.from[0]) * h.k;
    m.y = h.from[1] + (h.to[1] - h.from[1]) * h.k - Math.sin(h.k * Math.PI) * 7;
    if (h.k >= 1) {
      m.y = h.to[1]; m.hop = null;
      if (!m.plan.length && m.arrive) { const f = m.arrive; m.arrive = null; f(); }   // up on it this frame, not one later
    }
    moving = true;
  } else if (m.path.length) {
    moving = step(m, dt, m.key === 'cat' ? 26 : 28);
  } else if (m.plan.length) {
    const s = m.plan.shift();
    m.perch = false; m.base = null;               // off it now (the hop's z keeps it drawn over the furniture)
    if (s.hop) { faceToward(m, s.hop[0] - m.x, s.hop[1] - m.y); m.hop = {from: [m.x, m.y], to: s.hop, k: 0, z: Math.max(m.y, s.hop[1], s.z || 0) + .3}; }
    else if (s.walk) m.path = findPathAround([m.x, m.y], s.walk, m) || [s.walk];
    moving = true;
  } else if (m.arrive) {
    const f = m.arrive; m.arrive = null; f();
  } else if (G.t > m.until && !m.held && G.zone === 'cabin' && !G.intro) {
    if (m.next === 'rub') { m.next = null; happyRub(m); }
    else if (!(m.key === 'cat' && Math.random() < .15 && spazOut(m))) go(m, pick(m));   // up from a nap: once in a while, a fit
  }
  if (m.key === 'cat' && YU.phase === 'dash' && m.joinedFor !== YU.home) {       // Yuuki's zoomies are catching
    m.joinedFor = YU.home;
    if (!asleep(m) && Math.random() < .4) spazOut(m);
  }
  const H = m.habit || {}, act = m.act && G.t < m.actUntil ? m.act : null;
  const anim = moving ? (m.hop ? 'side_walk' : `${m.dir}_walk`) : act || (m.happy > 0 ? 'down_happy' : m.dir === 'up' ? 'up_walk' : H.anim || 'down_idle');
  if (m.key === 'blonde') snoot(m);
  if (!moving && anim === 'up_walk') { m.anim = anim; m.fi = 0; return; }   // standing still, facing away
  mateAnim(m, anim, dt, moving && m.key === 'blonde' ? 1.3 : 1);          // Pika walks with little, unhurried steps
}
function mateAnim(m, anim, dt, pace) {
  if (!pace) { m.anim = anim; m.fi = 0; return; }                            // held still
  const A = P.pets[m.key].anims[anim];
  animate(m, anim, A.frames.length, i => (Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms) * pace, dt);
}
const asleep = m => !m.plan.length && !m.path.length && !m.hop && m.happy <= 0 && m.habit && m.habit.anim === 'down_sleep';

// ------------------------------------------------------------------ the pup who follows her naps if she stays a while
// She trots to the floor in front of it and hops in (the beds are solid: nobody
// walks across them), and hops back out when she moves on.
const BED_BASE = {grey: 132, blonde: 128};
function napTick(dt) {
  if (pup.bedHop) {                                        // on her way in, or out
    const h = pup.bedHop;
    h.k = Math.min(1, h.k + dt / .3);
    pup.x = h.from[0] + (h.to[0] - h.from[0]) * h.k;
    pup.y = h.from[1] + (h.to[1] - h.from[1]) * h.k;
    pup.hy = Math.sin(h.k * Math.PI) * 6;
    pup.lift = h.z - pup.y;                                // drawn over the bed all the way
    if (h.k >= 1) { pup.bedHop = null; pup.hy = 0; pup.act = null; h.done(); }
    return;
  }
  if (pup.mode === 'nap' && (witch.moving || G.zone !== 'cabin')) {
    pup.napping = false; pup.path = []; pup.arrive = null;
    const out = pup.inBed && G.zone === 'cabin' && nearestFree(pup.x, pup.y + 12);
    if (!out) { pup.mode = 'follow'; pup.lift = 0; pup.inBed = false; return; }
    bedHop(out, pup.y + pup.lift, () => { pup.mode = 'follow'; pup.lift = 0; pup.inBed = false; });
    return;
  }
  if (G.zone !== 'cabin' || pup.mode !== 'follow' || witch.still < 22 || pup.moving || G.busy || G.intro) return;
  const bed = Z.beds[pup.key] || Z.beds.grey, floor = nearestFree(bed[0], bed[1] + 12), path = floor && findPathAround([pup.x, pup.y], floor, pup);
  if (!path) return;
  pup.mode = 'nap'; pup.path = path;
  pup.arrive = () => bedHop(bed, Math.max(pup.y, (BED_BASE[pup.key] || bed[1]) + .5), () => { pup.napping = true; pup.inBed = true; pup.lift = 8; pup.dir = 'down'; });
}
function bedHop(to, z, done) {
  faceToward(pup, to[0] - pup.x, to[1] - pup.y);
  pup.act = 'side_walk';
  pup.bedHop = {from: [pup.x, pup.y], to, k: 0, z, done};
}

// ------------------------------------------------------------------ hooks game.js calls
function cabinTick(dt) {
  for (const m of mates) mateTick(m, dt);          // in the cabin, or wherever the story has put them
  napTick(dt);
}
function cabinItems(items) {
  for (const m of mates) items.push([m.base || (m.hop && m.hop.z) || m.y, hidden(m.key) ? cuFade(() => drawMate(m)) : () => drawMate(m)]);   // a hop: over what it's hopping on or off
  if (G.zone === 'home' && carImg && G.intro) items.push([CAR.base, () => drawCar('car_parked', CAR.x, CAR.base - 50)]);
}

// ------------------------------------------------------------------ her car, on the path by the farmhouse the day she gets here
// Only while the story's bringing her: once she's in, it's put away, and the garden
// has the view back. Solid over its whole body, not just its wheels. The ranch rebuilds
// its walk grid each time it's laid out (homeLayers, ranch.js), so the car (and the
// mailbox, mail.js) are stamped back on after every rebuild.
const CAR = {x: 398, base: 238};
function parkCar(zs) {
  if (!G.intro) return;
  for (let gy = 0; gy < zs.GH; gy++) for (let gx = 0; gx < zs.GW; gx++) {
    const x = (gx + .5) * zs.C, y = (gy + .5) * zs.C;
    if (x >= CAR.x + 2 && x <= CAR.x + 60 && y >= CAR.base - 16 && y <= CAR.base + 1) zs.solid[gy * zs.GW + gx] = 1;
  }
}
const _homeLayersCar = homeLayers;
homeLayers = function (zs) { _homeLayersCar(zs); parkCar(zs); };
function drawMate(m) {
  const fx = q(m.x), fy = q(m.y);
  if (!m.perch && !m.hop) footShadow(fx, fy + 1, 9.5, 3, .5);
  const A = P.pets[m.key].anims[m.anim];
  drawActor(m, petFrame(m.key, m.anim, m.fi % A.frames.length));
  if (m.bang > G.t) drawBang(fx, fy - 32);
  if (m.anim === 'side_bark' && m.fi % 2 === 0) drawWoof(fx, fy - Math.round(m.hy || 0), m.flip);
}
function cabinTap(x, y) {
  if (G.zone !== 'cabin' || !save) return false;
  const m = mates.find(m => Math.abs(x - m.x) < 11 && y > m.y - 20 && y < m.y + 4);
  if (m) { visit(m); return true; }
  const b = props.find(p => p.box && (() => { const [, , w, h] = Z.sprites[p.sprite]; return x >= p.x - 2 && x <= p.x + w + 2 && y >= p.y - 2 && y <= p.y + h + 2; })());
  if (b) {
    const [, , w] = Z.sprites[b.sprite], spot = nearestFree(b.x + w / 2, b.base + 7);
    walkTo(spot[0], spot[1], () => { witch.dir = 'up'; setTimeoutGame(() => unpack(b), .3); });
    return true;
  }
  return false;
}
// she goes over; a pat wakes nobody, but an awake Queso gets cuddly and an awake Pika gracious
function visit(m) {
  if (m.fit) { bubble('Queso has the zoomies. Best stand well back.', witch.x, witch.y - 60, 2.4); return; }
  if (m.rub) { bubble(rubLine(m), witch.x, witch.y - 60, 2.8); return; }
  if (m.bark) { bubble('Pika is very busy barking at nothing. Important work.', witch.x, witch.y - 60, 2.6); return; }
  m.held = true;
  const spot = nearestFree(m.x + (m.x > witch.x ? -16 : 16), m.perch ? m.base + 6 : m.y + 4);
  walkTo(spot[0], spot[1], () => {
    m.held = false;
    faceToward(witch, m.x - witch.x, m.y - witch.y);
    if (witch.dir === 'down' && m.y < witch.y) witch.dir = 'up';
    const sleepy = asleep(m), H = m.habit && HABITS[m.key].includes(m.habit) ? m.habit : null;
    const line = sleepy ? oneOf((H && H.say) || ['Fast asleep.']) : m.key === 'cat' ? cuddle(m, H) : m.key === 'grey' ? goofy(m, H) : gracious(m, H);
    if (!sleepy) patBounce(m);
    bubble(line, witch.x, witch.y - 60, 3.4, P.pets[m.key].name);
    m.until = m.next === 'rub' ? G.t + 2.8 : Math.max(m.until, G.t + 6);
    hearts.push({x: m.x, y: m.y - 24, t: G.t + .1});
  });
}
const oneOf = a => a[Math.floor(Math.random() * a.length)];
function cuddle(m, H) {
  if (Math.random() < .15 && canSpaz(m) && G.t > spazAfter) {   // loving it, loving it... and then, suddenly, not
    m.act = 'down_love'; m.actUntil = G.t + 1.2;
    setTimeoutGame(() => spazOut(m, true), 1.2);
    return 'Queso was loving that. Then, suddenly, he wasn’t.';
  }
  const line = oneOf(CUDDLE.concat(H && H.say || []));
  m.dir = 'down';
  if (line.includes('slow blink')) { m.act = 'down_love'; m.actUntil = G.t + 2.6; }
  else { m.act = 'down_knead'; m.actUntil = m.purr = G.t + 3.4; }
  return line;
}
function goofy(m, H) {                                  // Yuuki at home: a pat, a wiggle, and a silly line
  m.dir = 'down'; m.happy = 1.4;
  return oneOf(PATS.concat(H && H.say || []));
}
function gracious(m, H) {
  const line = oneOf(AWAKE.concat(H && H.say || []));
  m.dir = 'down'; m.act = line === AWAKE[0] ? 'down_paw' : 'down_poise'; m.actUntil = G.t + 2.6;
  if (Math.random() < .3) m.next = 'rub';             // so very gracious... and then so happy she has to do her happy rub
  return line;
}

// ------------------------------------------------------------------ Queso's fits
// Out of nowhere: eyes like saucers and a tail like a bottle brush, two stiff
// hops sideways on tiptoe, then off round the room like a shot, with a skid at
// every turn. Then he stops dead and has a wash, as if it never happened.
const SPAZ_LINES = ['Queso is pretending that didn’t happen.', 'Queso has a wash. Nothing to see here.', 'Queso is very calm now. Very calm.'];
const canSpaz = m => m.key === 'cat' && G.zone === 'cabin' && !G.intro && !m.fit && !m.held && !m.plan.length && !m.path.length && !m.hop;
let spazAfter = 0;                                          // he's mostly a cuddly loaf: a fit, then a good long while before the next
function spazOut(m, force) {
  if (!canSpaz(m) || (!force && G.t < spazAfter)) return false;
  spazAfter = G.t + 120 + Math.random() * 120;
  m.fit = {step: 'freeze', t: 0, runs: 3 + Math.floor(Math.random() * 3), hops: 2};
  m.happy = 0; m.act = null; m.purr = 0; m.dir = 'down'; m.bang = G.t + .8;
  return true;
}
// a dash across the room: somewhere clear, not underfoot, and not the long way round
function spazRun(m) {
  for (let k = 0; k < 60; k++) {
    const a = Math.random() * Math.PI * 2, r = 34 + Math.random() * 50, x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r * .8;
    if (!roomy(x, y) || Math.hypot(x - witch.x, (y - witch.y) * 1.6) < 30) continue;     // clear of her (and not hidden behind her)
    const path = findPath([m.x, m.y], [x, y]);
    if (path && pathLen(path, [m.x, m.y]) < r * 1.5 + 10) return path;
  }
  return null;
}
function spazTick(m, dt) {
  const f = m.fit;
  f.t += dt;
  if (G.zone !== 'cabin' || G.intro) { endSpaz(m); return ['down_idle', 1]; }
  if (f.step === 'freeze') {                                // frozen, staring at something only he can see
    if (f.t < .8) return ['down_spaz', 0];
    f.t = 0;
    if (m.perch || !free(m.x, m.y)) {                       // off the furniture in one bound
      const d = hopDown(m);
      f.step = 'leap'; m.hop = {from: [m.x, m.y], to: d.hop, k: 0, z: Math.max(m.y, d.hop[1], d.z || 0) + .3};
      m.perch = false; m.base = null;
    } else f.step = 'hop';
  }
  if (f.step === 'leap') {
    const h = m.hop;
    h.k = Math.min(1, h.k + dt / .24);
    m.x = h.from[0] + (h.to[0] - h.from[0]) * h.k;
    m.y = h.from[1] + (h.to[1] - h.from[1]) * h.k - Math.sin(h.k * Math.PI) * 8;
    if (h.k >= 1) { m.y = h.to[1]; m.hop = null; f.step = 'hop'; f.t = 0; puff(m.x, m.y, 3); }
    m.dir = 'side';
    return ['side_spaz', 1];
  }
  if (f.step === 'hop') {                                   // stiff-legged and sideways, on tiptoe
    if (!f.from) {
      f.from = [m.x, m.y]; m.dir = 'side';
      f.dy = [8, -8].find(d => roomy(m.x, m.y + d)) || 0;
      if (!f.dy) { f.step = 'run'; f.t = 0; return ['side_spaz', 1]; }
    }
    const k = Math.min(1, f.t / .3);
    m.y = f.from[1] + f.dy * k; m.hy = Math.sin(k * Math.PI) * 6;
    if (k >= 1) {
      m.hy = 0; f.from = null; f.t = 0; puff(m.x, m.y, 2);
      if (--f.hops <= 0) f.step = 'run';
    }
    return ['side_spaz', 1];
  }
  if (f.step === 'run') {                                   // off like a shot
    if (m.path.length) { step(m, dt, 120); return [m.dir === 'side' ? 'side_zoom' : `${m.dir}_walk`, .4]; }
    if (f.t > .05 && !f.skid) { f.skid = G.t + .18; puff(m.x, m.y, 3); }   // a skid at every turn
    if (G.t < f.skid) return ['down_spaz', 0];
    f.skid = 0;
    const path = f.runs > 0 && spazRun(m);
    if (!path) { f.step = 'wash'; f.t = 0; m.dir = 'down'; return ['down_groom', 1]; }
    m.path = path; f.runs--; f.t = 0;
    return [m.dir === 'side' ? 'side_zoom' : `${m.dir}_walk`, .4];
  }
  // ...and he stops dead, and has a wash
  if (f.t > .3 && !f.said && G.zone === 'cabin') {
    f.said = true;
    if ((!G.fitSeen || Math.random() < .35) && aside(oneOf(SPAZ_LINES), witch.x, witch.y - 60, 3)) G.fitSeen = 1;
  }
  if (f.t > 3.6) endSpaz(m);
  return ['down_groom', 1];
}
function endSpaz(m) {
  m.fit = null; m.hy = 0; m.hop = null; m.path = []; m.dir = 'down';
  m.habit = {id: 'washed', anim: 'down_groom'}; m.until = G.t + 1.5 + Math.random() * 2.5;
}

// ------------------------------------------------------------------ Pika, unimpressed by all this
// Yuuki's zoomies, Queso's fits: Pika looks away, chin up, and thinks "…"
const chaos = () => (ballOn() && ['dash', 'last', 'look', 'bonk', 'chase', 'wrong', 'tripped'].includes(YU.phase)) ||
  mates.some(c => c.fit && c.fit.step !== 'wash') || GOOF.act === 'spin';
function snoot(m) {
  if (!chaos()) { if (m.snooted && G.t > m.snooted + 10) m.snooted = 0; return; }
  if (m.snooted || m.rub || m.bark || m.plan.length || m.path.length || m.hop || m.held || asleep(m) || G.zone !== 'cabin') return;
  m.snooted = G.t; m.dots = G.t + 2.4; m.dir = 'down'; m.act = 'down_poise'; m.actUntil = G.t + 2.8;
}

// ------------------------------------------------------------------ Pika, off duty
// Elegant, mostly. But every so often she hears something (there's nothing
// there) and barks at it, chin up, again and again, then one more for luck.
// And when she's happy she has to do her happy rub: face down along the couch
// or the bed, bum in the air, scooting up and down it, then over onto her back
// to wiggle with all four paws in the air. Then she gets up, shakes, and sits
// very straight, as if none of it ever happened.
const mateIdle = m => !m.plan.length && !m.path.length && !m.hop && !m.held && !m.arrive && !m.fit && !m.rub && !m.bark &&
  !(m.act && G.t < m.actUntil) && !asleep(m) && G.zone === 'cabin' && !G.intro;
let barkAfter = 0;                                          // a good while between barks at nothing
function barkOut(m, force) {
  if (!force && (G.t < barkAfter || !mateIdle(m))) return false;
  barkAfter = G.t + 150 + Math.random() * 150;
  m.bark = {step: 'alert', t: 0, n: 3 + Math.floor(Math.random() * 3)};
  m.dir = 'side'; m.act = null; m.happy = 0;
  m.flip = Math.random() < .8 ? witch.x < m.x : Math.random() < .5;   // mostly away from you, at the empty room
  return true;
}
function barkTick(m, dt) {
  const b = m.bark;
  b.t += dt;
  if (G.zone !== 'cabin' || G.intro) { endBark(m); return ['down_idle', 1]; }
  if (b.step === 'alert') {                                 // ears up: she's heard something
    if (b.t < .6) return ['side_walk', 0];
    b.step = 'bark'; b.t = 0;
    if ((!G.barkSeen || Math.random() < .35) && aside(oneOf(BARK_LINES), witch.x, witch.y - 60, 2.6)) G.barkSeen = 1;
    // Yuuki joins in, facing the same nothing; Queso, if he's awake, takes it badly
    if (G.zone === 'cabin' && pup.key === 'grey' && Math.random() < .5) {
      GOOF.barkFlip = m.flip;
      setTimeoutGame(() => { if (pup.mode === 'follow' && !pup.napping && !pup.moving && !ballOn() && !GOOF.act && !witch.moving) goof('bark'); }, .45);
    }
    const qq = mates.find(c => c.key === 'cat');
    if (qq && !asleep(qq) && Math.random() < .25) setTimeoutGame(() => spazOut(qq), .5);
  }
  if (b.step === 'bark') {                                  // woof, woof, woof
    if (b.t < b.n * .4) return ['side_bark', 1];
    b.step = 'pause'; b.t = 0;
  }
  if (b.step === 'pause') {                                 // ...listening...
    if (b.t < .9) return ['side_walk', 0];
    if (!b.boof) { b.boof = true; b.step = 'bark'; b.n = 1; b.t = 0; return ['side_bark', 1]; }   // one more, for luck
    b.step = 'poise'; b.t = 0; m.dir = 'down';
  }
  if (b.t > 2) endBark(m);                                   // and back to perfect posture
  return ['down_poise', 1];
}
function endBark(m) {
  m.bark = null; m.dir = 'down';
  m.until = Math.max(m.until, G.t + 2 + Math.random() * 3);
}
// three little strokes out ahead of her mouth, on every woof
const WOOF = (() => {
  const W = [[5, 3], [4, 2], [3, 1], [4, 5], [3, 5], [2, 5], [5, 7], [4, 8], [3, 9]];
  const g = Array.from({length: 11}, () => Array(8).fill('.'));
  for (const [x, y] of W) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (g[y + dy] && g[y + dy][x + dx] === '.') g[y + dy][x + dx] = 'k';
  for (const [x, y] of W) g[y][x] = 'W';
  return g.map(r => r.join(''));
})();
function drawWoof(x, y, right) {
  ballPix(WOOF, right ? x + 13 : x - 19, y - 14, right, FX_PAL);
}

// the happy rub: somewhere to do it (not the bed while Queso has it), and how it goes
// a happy rub and Queso's perch on the same bit of furniture don't mix: whoever
// is there (or on the way) first keeps it
const rubClash = (a, b) => !!(a && b && a.at && b.at && Math.abs(a.at[0] - b.at[0]) < 24 &&
  ((a.rub && b.perch && !b.rub) || (b.rub && a.perch && !a.rub)));
function rubOk(h, m) {
  return !mates.some(o => o !== m && rubClash(h, o.habit));
}
function happyRub(m) {
  const list = HABITS.blonde.filter(h => h.rub && (!h.day || !night()) && rubOk(h, m));
  if (!list.length || m.fit) return go(m, pick(m));
  go(m, oneOf(list));
}
function startRub(m, h) {
  m.rub = {step: 'rub', t: 0, x0: m.x, span: h.rub, pass: 0, passes: 3 + Math.floor(Math.random() * 2)};
  m.dir = 'side'; m.flip = Math.random() < .5; m.act = null; m.happy = 0;
  if ((!G.rubSeen || Math.random() < .3) && aside(rubLine(m), witch.x, witch.y - 60, 3)) G.rubSeen = 1;
}
function rubTick(m, dt) {
  const r = m.rub;
  r.t += dt;
  if (G.zone !== 'cabin' || G.intro) { endRub(m); return ['down_idle', 1]; }
  if (r.step === 'rub') {                                   // face down along it, bum up, scooting
    const to = r.x0 + (m.flip ? 1 : -1) * r.span / 2, v = 16 * dt;
    if (Math.abs(to - m.x) > v) { m.x += Math.sign(to - m.x) * v; return ['side_rub', 1]; }
    m.x = to; m.flip = !m.flip;
    if (r.pass++ % 2) hearts.push({x: m.x, y: m.y - 18, t: G.t});
    if (r.pass < r.passes) return ['side_rub', 1];
    r.step = 'roll'; r.t = 0; m.dir = 'down';               // and over onto her back
  }
  if (r.step === 'roll') {                                  // wiggle wiggle, all four paws in the air
    if ((r.h = (r.h || 0) + dt) > .8) { r.h = 0; hearts.push({x: m.x + (Math.random() - .5) * 10, y: m.y - 20, t: G.t}); }
    if (r.t < 2.8) return ['down_roll', 1];
    r.step = 'shake'; r.t = 0;
  }
  if (r.step === 'shake') {                                 // up, and a good shake
    if (r.t < .5) return ['down_shake', 1];
    r.step = 'poise'; r.t = 0;
  }
  if (r.t > 1.8) endRub(m);                                  // and sitting very straight, as if nothing happened
  return ['down_poise', 1];
}
function endRub(m) {
  m.rub = null; m.dir = 'down';
  m.until = G.t + 1.5 + Math.random() * 2;
}

function unpack(b) {
  const n = b.box, s = cabinSave();
  if (s.unpacked.includes(n)) return;
  s.unpacked.push(n);
  const blanket = n === 2 && !has('blanket');
  if (blanket) save.bag.blanket = 1;                              // in the bag the moment the box is open; only the flight waits
  persist();
  bubble(BOXES[n], witch.x, witch.y - 60, 3.6);
  const [, , w, h] = Z.sprites[b.sprite];
  for (let k = 0; k < 8; k++) glimmers.push({x: b.x + w * (k + .5) / 8, y: b.y + h / 2 + (k % 2) * 3, t: 0, life: 1 + k % 3 * .3, vx: (k - 3.5) * 3, vy: -12, ph: k, c: k % 2 ? '#fff6d8' : '#ffd6e4'});
  unbox(zones.cabin);
  if (n === 3) { const m = mates.find(m => m.key === 'blonde'); if (m) mateHello(m); }
  if (blanket) setTimeoutGame(() => { flyToBag('blanket', witch.x, witch.y - 40); toast('Your pink blanket', 'Into your bag. Soft and warm, for cosy rescues.', 'blanket'); }, 1.4);
  if (s.unpacked.length === 3) setTimeoutGame(() => { toast('All unpacked', 'The cabin feels like home now.', 'blanket'); hearts.push({x: witch.x, y: witch.y - 58, t: G.t}); }, 3.8);
}

// ------------------------------------------------------------------ the light indoors
// Not the sky's colour but the room's: gently dimmer and warmer as night
// comes, greyer on dull days, with the fire always going and the lamp lit
// after dark. Rain and snow are only seen through the window.
function indoorSky() {
  const {n, warm} = skyNow(), w = G.paneWx || weatherNow(), dull = ['rain', 'storm', 'fog', 'cloudy', 'snow'].includes(w);
  const mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  let c = mixc([255, 255, 255], [128, 108, 159], n * .62);
  c = mixc(c, [255, 212, 190], warm * .22);
  if (dull) c = mixc(c, [222, 222, 234], .6 * (1 - n));
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = skyFill(c);
  ctx.fillRect(cam.x - 2, cam.y - 2, VW + 4, VH + 4);
  ctx.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, a, col = '255,190,110') => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const k = .3 + .7 * Math.min(1, n * 1.4), flick = .92 + .08 * Math.sin(G.t * 9.1) * Math.sin(G.t * 3.7);
  for (const p of props) {
    if (!p.glow) continue;
    if (p.night && !night()) continue;                       // the lamp's off by day
    if (Z.lit) { ctx.save(); ctx.beginPath(); ctx.rect(...Z.lit); ctx.clip(); }                      // (a room's light stops at its walls)
    for (const [x, y, r, a, col] of p.glow) glow(x, y, r, a * (p.anim ? k * flick : Math.min(1, n * 1.4)), col);
    if (Z.lit) ctx.restore();
  }
  const pn = Z.pane;
  if (pn && n < .9 && !dull) glow((pn[0] + pn[2]) / 2, (pn[1] + pn[3]) / 2 + 6, 40, .1 * (1 - n), '255,246,220');   // daylight from the window
  ctx.globalCompositeOperation = 'source-over';
}
// the weather, through the window (in the cabin, its middle panes: the curtains hide the rest)
function drawPaneFx(t) {
  if (!Z.pane) return;
  const w = G.paneWx || weatherNow(), [x0, y0, x1, y1, mx] = Z.pane, many = (x1 - x0) / 13;
  if (['rain', 'storm', 'fog', 'cloudy', 'snow'].includes(w)) { ctx.fillStyle = 'rgba(120,130,150,.22)'; ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1); }
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1); ctx.clip();
  if (w === 'rain' || w === 'storm') {
    ctx.fillStyle = 'rgba(226,240,255,.75)';
    for (let k = 0; k < (w === 'storm' ? 12 : 7) * many; k++) {
      const ph = (t * (w === 'storm' ? 1.9 : 1.3) + wxRand(k, 2)) % 1, cyc = Math.floor(t * 1.3 + wxRand(k, 2));
      const x = Math.round(x0 + wxRand(k, 3 + cyc) * (x1 - x0) - ph * 3), y = Math.round(y0 - 3 + ph * (y1 - y0 + 6));
      if (x === mx) continue;
      ctx.fillRect(x, y, 1, 2); ctx.fillRect(x - 1, y + 2, 1, 2);
    }
  }
  if (w === 'snow') {
    ctx.fillStyle = '#ffffff';
    for (let k = 0; k < 8 * many; k++) {
      const ph = (t * .16 + wxRand(k, 2)) % 1;
      ctx.fillRect(Math.round(x0 + wxRand(k, 3) * (x1 - x0) + Math.sin(t + k) * 1.5), Math.round(y0 + ph * (y1 - y0)), 1, 1);
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ a tip for a game from before the cabin: it's open now
TIPS.splice(TIPS.length - 1, 0, {
  key: 'cabin', text: 'Your cabin is open. Tap the door to go in',
  at: () => { const s = Z.spots.find(s => s.go); return s && [s.at[0], s.at[1] - 10]; },
  when: () => Z.id === 'home' && G.t - (G.enteredAt || 0) > 6 && idleFor(1.5) && Math.hypot(witch.x - 297, witch.y - 205) < 160,
  done: () => save.tut.cabin, secs: 8,
});
