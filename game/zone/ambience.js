'use strict';
// The world around her, by ear. Each place has its own air: the wind (mostly
// calm, now and then a gust, and the leaves answer it), birds by kind and by
// hour (a dawn chorus, quieter at midday, a blackbird at dusk, none at night)
// with more of them far off across the valley, crickets and frogs and an owl
// after dark, rain on the leaves or on the roof, thunder after the lightning.
// Water sounds come from the map's own water: the brook babbles, the lake
// laps, the sea swells and breaks in time with the foam drawn on the sand.
// Fire, the mill wheel, the fountain, the falls and the bees are where they're
// drawn, louder as she nears them and on their side of her, and so are the
// little lives about the valley: the wind chime on the porch, Theo's hens,
// someone at the workbench, cups at the café, washing on the line, the rowboat
// at its dock, drips in the cave, the windmill's sails, the aquarium's bubbler.
// Summer brings grasshoppers, cicadas and a bee going by; autumn and winter, crows.
// Indoors the outside goes on, through the walls.
//
// The brook, the leaves and the rain are textures: seconds of thousands of tiny
// sounds (bubbles, ticks, drops), worked out once and looped, which sound like
// the real thing where filtered noise only hisses. All of it sits well under
// the music. Loaded after sfx.js.

const AMB_PLACES = {
  home:        {wind: .5, leaves: .6, birds: ['warbler', 'teacher', 'chips', 'dove', 'warbler'], spring: 'cuckoo', owl: .5, crickets: 1, frogs: .5, dusk: true, hoppers: .7, bees: true, cicadas: .8, crows: true},
  whisperwood: {wind: .45, leaves: 1, birds: ['warbler', 'warbler', 'teacher', 'dove', 'woodpecker'], spring: 'cuckoo', owl: 1, crickets: .8, frogs: .6, dusk: true, bees: true, crows: true},
  town:        {wind: .35, leaves: .3, birds: ['chips', 'chips', 'dove', 'warbler'], crickets: .6, frogs: .5, dusk: true, hoppers: .3, bees: true, cicadas: 1, crows: true},
  meadow:      {wind: .7, leaves: .3, birds: ['lark', 'lark', 'chips', 'dove'], crickets: 1.2, frogs: .7, dusk: true, hoppers: 1.2, bees: true, cicadas: .7, crows: true},
  wanderfield: {wind: .6, leaves: .5, birds: ['lark', 'warbler', 'chips', 'dove'], spring: 'cuckoo', owl: .8, crickets: 1.1, frogs: .9, dusk: true, hoppers: 1, bees: true, cicadas: .6},
  longacre:    {wind: .45, leaves: .6, birds: ['warbler', 'teacher', 'chips', 'dove', 'lark'], spring: 'cuckoo', owl: .5, crickets: 1, frogs: .5, dusk: true, hoppers: .9, bees: true, cicadas: .7},
  lake:        {wind: .55, leaves: .5, birds: ['warbler', 'dove', 'chips', 'teacher'], crickets: .8, frogs: 1, owl: .3, dusk: true, hoppers: .5, bees: true, cicadas: .5},
  cove:        {wind: .8, leaves: .15, birds: ['gull', 'gull', 'gull', 'chips'], crickets: .3, foghorn: true, hoppers: .3},
  island:      {wind: .55, leaves: .5, birds: ['gull', 'warbler', 'chips', 'dove'], crickets: .8, frogs: .4, dusk: true, hoppers: .3, cicadas: .5},
  ridge:       {wind: 1, leaves: .5, birds: ['chips', 'lark', 'chips'], crickets: .4, frogs: .3, hoppers: .4, crows: true},
  moonglade:   {wind: .25, leaves: .4, birds: ['warbler'], crickets: .5, twinkle: true, owl: .4},
  cabin:       {indoor: true, fire: [165, 86]},
  flat:        {indoor: true, city: true},
  mine:        {indoor: true, cave: true},           // under the ridge: no weather, drips and a deep hush (mine.js)
};
const AMB = {zone: null, beds: {}, gone: [], next: {}, gust: 1, gustTo: 1, gustAt: 0, wet: null, cool: 0, crickets: [], birds: [], birdWant: 0, birdCount: 0, lastFlash: -1};
const ambRand = (a, b) => a + Math.random() * (b - a);
const ambPick = a => a[Math.floor(Math.random() * a.length)];

// ------------------------------------------------------------------ textures
// Seven seconds of stereo, each made of many tiny sounds placed round a
// circle (an index past the end wraps to the start), so the loop has no seam.
// Each is levelled to the same loudness, so the beds' numbers compare.
const AMB_TEX = {};
function ambTexture(kind) {
  if (AMB_TEX[kind]) return AMB_TEX[kind];
  const sr = 32000, N = sr * 7, buf = SND.ctx.createBuffer(2, N, sr);
  let e = 0;
  for (let c = 0; c < 2; c++) { const y = buf.getChannelData(c); AMB_MAKE[kind](y, N, sr); for (let i = 0; i < N; i++) e += y[i] * y[i]; }
  const k = .1 / Math.sqrt(e / (2 * N) || 1);
  for (let c = 0; c < 2; c++) { const y = buf.getChannelData(c); for (let i = 0; i < N; i++) y[i] *= k; }
  return (AMB_TEX[kind] = buf);
}
// one-pole filters that go round the circle twice, so they start settled
function ambLP(y, N, fc, sr) { const a = Math.exp(-2 * Math.PI * fc / sr); let z = 0; for (let lap = 0; lap < 2; lap++) for (let i = 0; i < N; i++) { z = a * z + (1 - a) * y[i]; if (lap) y[i] = z; } }
function ambHP(y, N, fc, sr) { const a = Math.exp(-2 * Math.PI * fc / sr); let z = 0; for (let lap = 0; lap < 2; lap++) for (let i = 0; i < N; i++) { z = a * z + (1 - a) * y[i]; if (lap) y[i] -= z; } }
function ambNoiseBed(y, N, sr, fc, lv) { const a = Math.exp(-2 * Math.PI * fc / sr); let z = 0; for (let lap = 0; lap < 2; lap++) for (let i = 0; i < N; i++) { z = a * z + (1 - a) * (Math.random() * 2 - 1); if (lap) y[i] += z * lv; } }
// a tick of noise, dying away over its length
function ambTick(y, N, i0, L, amp) { const tau = L / 3; for (let k = 0; k < L; k++) y[(i0 + k) % N] += amp * Math.exp(-k / tau) * (Math.random() * 2 - 1); }
// a bubble: a sine that rises a little as it rings away
function ambBubble(y, N, sr, i0, f0, tau, rise, amp) {
  const L = Math.floor(tau * 5); let ph = 0;
  for (let k = 0; k < L; k++) { ph += 2 * Math.PI * f0 * (1 + rise * k / L) / sr; y[(i0 + k) % N] += amp * (k < 16 ? k / 16 : 1) * Math.exp(-k / tau) * Math.sin(ph); }
}
const AMB_MAKE = {
  // a brook: a soft rush under a babble of bubbles, many small and a few big
  brook(y, N, sr) {
    ambNoiseBed(y, N, sr, 380, .5);
    for (let b = 0, n = Math.floor(N / sr * 80); b < n; b++) {
      const f0 = 420 * 4.4 ** Math.random();
      ambBubble(y, N, sr, Math.floor(Math.random() * N), f0, (.003 + Math.random() * .008) * Math.sqrt(1000 / f0) * sr, .1 + Math.random() * .5, .02 + Math.random() ** 3 * .3);
    }
  },
  // leaves: a soft rush of many leaves at once, never one on its own. It flutters
  // (leaves flapping, ten-odd times a second) and swells (a branch turning), and is
  // papery: a dense fall of tiny, even grains in with the hush, none loud enough to tick.
  leaves(y, N, sr) {
    const wobble = (hz, depth) => {                    // a smooth random curve, round the loop
      const e = new Float32Array(N);
      for (let i = 0; i < N; i++) e[i] = Math.random() * 2 - 1;
      ambLP(e, N, hz, sr); ambLP(e, N, hz, sr);
      let s = 0; for (let i = 0; i < N; i++) s += e[i] * e[i];
      const k = depth / Math.sqrt(s / N || 1);
      for (let i = 0; i < N; i++) e[i] = Math.exp(e[i] * k);
      return e;
    };
    const flutter = wobble(9, .4), swell = wobble(.9, .35);
    for (let i = 0; i < N; i++) y[i] = (Math.random() * 2 - 1) * .6;
    for (let j = 0, n = Math.floor(N / sr * 1800); j < n; j++) ambTick(y, N, Math.floor(Math.random() * N), Math.floor((.0003 + Math.random() * .0007) * sr), .25 + Math.random() * .2);
    for (let i = 0; i < N; i++) y[i] *= flutter[i] * swell[i];
    ambHP(y, N, 800, sr); ambHP(y, N, 800, sr);
    ambLP(y, N, 5000, sr); ambLP(y, N, 5000, sr);
  },
  // rain: rain heard from under the porch roof. A low, soft wash, and drops that patter
  // rather than tick: each is dulled before it goes in, so hundreds a second add up to a
  // patter and not a hiss. A few ring a little (a leaf, a puddle).
  rain(y, N, sr) {
    ambNoiseBed(y, N, sr, 650, .3);
    const d = new Float32Array(N);
    for (let j = 0, n = Math.floor(N / sr * 320); j < n; j++) {
      const i0 = Math.floor(Math.random() * N), amp = .05 + Math.random() ** 3 * .5;
      ambTick(d, N, i0, Math.floor((.001 + Math.random() * .003) * sr), amp);
      if (Math.random() < .2) ambBubble(y, N, sr, i0, 1100 + Math.random() * 1600, (.002 + Math.random() * .004) * sr, .3, amp * .4);
    }
    ambLP(d, N, 2400, sr); ambLP(d, N, 3000, sr);
    for (let i = 0; i < N; i++) y[i] += d[i] * 1.6;
    ambHP(y, N, 250, sr); ambLP(y, N, 5000, sr);
  },
};

// ------------------------------------------------------------------ a new place
function ambZone() {
  const S = SND, now = S.now();
  for (const b of Object.values(AMB.beds)) { S.glide(b.g.gain, 0, .2); AMB.gone.push([b, now + 1.2]); }
  AMB.beds = {}; AMB.next = {}; AMB.crickets = []; AMB.birds = []; AMB.birdCount = 0; AMB.riverK = AMB.lakeK = AMB.fireK = 0; AMB.cond = null;     // the calls wait for this place's own conditions
  AMB.zone = Z.id;
  const P = AMB_PLACES[Z.id] || {}, prop = n => (Z.props || []).filter(p => p.sprite === n);
  // the water on this map, by kind: a few points each, to find the nearest
  AMB.water = {};
  if (Z.water) for (let gy = 0; gy < Z.water.length; gy += 2) for (let gx = 0; gx < Z.water[gy].length; gx += 2) {
    const k = {r: 'river', p: 'pond', l: 'lake', s: 'sea', g: 'pond', m: 'moon'}[Z.water[gy][gx]];
    if (k) (AMB.water[k] = AMB.water[k] || []).push([gx * C + 1.5, gy * C + 1.5]);
  }
  // things that make a sound where they stand
  AMB.spots = {
    fountain: prop('fountain').map(p => [p.x + 22, p.base - 8]),
    wheel: prop('wheel0').map(p => [p.x + 17, p.base - 14]),
    windmill: prop('windmill').map(p => [p.x + 30, p.base - 40]),
    ducks: prop('duckL0').concat(prop('duck0'), prop('duck1'), prop('duck00'), prop('duck10')).map(p => [p.x + 6, p.base - 4]),
    fire: (P.fire ? [P.fire] : []).concat(prop('firepit').map(p => [p.x + 8, p.base - 4])),
    cauldron: Z.cauldron ? [Z.cauldron.bubble] : [],
    springs: Z.id === 'ridge' && Z.steam ? Z.steam : [],
    hive: Z.hive ? [Z.hive] : [],
    falls: Z.falls ? [[(Z.falls[0] + Z.falls[1]) / 2, (Z.falls[2] + Z.falls[3]) / 2]] : [],
    chimes: prop('house').map(p => [p.x + 72, p.base - 10]),
    hens: prop('henw00').map(p => [p.x + 10, p.base]),
    bench: prop('workbench').map(p => [p.x + 14, p.base]),
    cafe: prop('cafe').slice(0, 1).map(p => [p.x + 20, p.base]),
    washing: prop('washing').map(p => [p.x + 14, p.base]),
    boat: prop('rowboat').map(p => [p.x + 16, p.base - 4]),
    cave: prop('cave').map(p => [p.x + 44, p.base - 8]),
    tank: prop('tank_home').map(p => [p.x + 12, p.base - 12]),
  };
  const bed = (k, o) => { AMB.beds[k] = S.bed(o); };
  if (!P.indoor || P.city) {
    bed('wind', {kind: 'pink', f: 380, q: .7, lp: 1100, bus: 'out'});        // a whoosh, never a hiss: its top falls away fast
    bed('leaves', {buf: ambTexture('leaves'), type: 'lowpass', f: 2400, q: .3, lp: 3400, bus: 'out'});   // a soft rustle, dark on top
  }
  bed('rain', {buf: ambTexture('rain'), type: 'lowpass', f: 3200, q: .3, lp: 4500, bus: 'out'});
  bed('rainBody', {kind: 'pink', type: 'lowpass', f: 900, bus: 'out'});
  if (AMB.water.river) bed('river', {buf: ambTexture('brook'), type: 'lowpass', f: 3800, q: .3, lp: 6000, bus: 'out'});
  if (AMB.water.lake) bed('lake', {kind: 'brown', type: 'lowpass', f: 520, bus: 'out'});
  if (AMB.water.sea) {
    bed('sea', {kind: 'brown', type: 'lowpass', f: 420, bus: 'out'});
    bed('wash', {kind: 'pink', f: 700, q: .6, lp: 1600, bus: 'out'});
    bed('foam', {buf: ambTexture('rain'), type: 'highpass', f: 1200, q: .4, lp: 3800, rate: .8, bus: 'out'});
  }
  if (AMB.spots.falls.length) { bed('falls', {buf: ambTexture('brook'), type: 'lowpass', f: 3500, q: .3, rate: .7, bus: 'out'}); bed('fallsLow', {kind: 'brown', type: 'lowpass', f: 380, bus: 'out'}); }
  if (AMB.spots.fountain.length) bed('fountain', {buf: ambTexture('brook'), type: 'highpass', f: 500, q: .4, lp: 3200, rate: 1.3, bus: 'out'});
  if (AMB.spots.fire.length) bed('fire', {kind: 'brown', type: 'lowpass', f: 240, bus: P.indoor ? 'amb' : 'out'});
  if (P.city) bed('city', {kind: 'brown', type: 'lowpass', f: 150, bus: 'out'});
  if (AMB.spots.hive.length) AMB.beds.bees = ambBuzz();
  ambWalls(!!P.indoor, true);
}
// the bees: two buzzing tones a few hertz apart, through a soft filter, wavering
function ambBuzz() {
  const S = SND, ctx = S.ctx, a = ctx.createOscillator(), b = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  a.type = b.type = 'sawtooth'; a.frequency.value = 196; b.frequency.value = 201.5;
  lp.type = 'lowpass'; lp.frequency.value = 850; lp.Q.value = 1.2; g.gain.value = 0;
  a.connect(lp); b.connect(lp); lp.connect(g);
  if (p) g.connect(p).connect(S.bus.out); else g.connect(S.bus.out);
  a.start(); b.start();
  return {src: a, fl: lp, g, p, buzz: [a, b], stop() { try { a.stop(); b.stop(); } catch {} g.disconnect(); }};
}
// indoors, the outside comes through the walls: duller and softer
function ambWalls(indoor, now) {
  const w = SND.bus.walls, o = SND.bus.out, k = now ? .01 : .4;
  SND.glide(w.frequency, indoor ? 650 : 18000, k);
  SND.glide(o.gain, indoor ? .45 : 1, k);
}

// ------------------------------------------------------------------ every frame
const ambNear = (pts, x, y) => {
  let best = 1e9, bx = 0, by = 0;
  for (const [px, py] of pts || []) { const d = (px - x) ** 2 + ((py - y) * 1.2) ** 2; if (d < best) { best = d; bx = px; by = py; } }
  return {d: Math.sqrt(best), x: bx, y: by};
};
// how loud a thing a distance d away sounds, if it carries `reach` pixels
const ambCarry = (d, reach) => Math.max(0, 1 - Math.max(0, d - 20) / reach) ** 1.5;
function ambSet(k, gain, pan = 0, f) {
  const b = AMB.beds[k];
  if (!b) return;
  SND.glide(b.g.gain, gain, .35);
  if (b.p) SND.glide(b.p.pan, pan, .5);
  if (f) SND.glide(b.fl.frequency, f, .5);
}
const ambDue = (k, now, a, b) => {           // a call that comes now and then: is it time? (and when's the next)
  if (AMB.next[k] === undefined) { AMB.next[k] = now + ambRand(a * .3, b); return false; }
  if (now < AMB.next[k]) return false;
  AMB.next[k] = now + ambRand(a, b);
  return true;
};
// somewhere about her, out of sight, for a bird or a frog
const ambAround = (near = 50, far = 170) => { const a = Math.random() * Math.PI * 2, d = ambRand(near, far); return {x: witch.x + Math.cos(a) * d, y: witch.y + Math.sin(a) * d * .7, reach: 260}; };

SND.tick(dt => {
  if (!Z || !SND.live) return;
  if (AMB.zone !== Z.id) ambZone();
  const S = SND, now = S.now();
  AMB.gone = AMB.gone.filter(([b, t]) => { if (now > t) { b.stop(); return false; } return true; });
  AMB.cool -= dt;
  if (AMB.cool > 0) { ambCalls(now); return; }
  AMB.cool = .12;                                       // the beds are steered a few times a second

  const P = AMB_PLACES[Z.id] || {}, indoor = !!Z.indoor || !!Z.cave, w = P.cave ? 'sunny' : weatherNow(), sky = skyNow(), dark = sky.n;
  const d = new Date(clockNow()), hour = d.getHours() + d.getMinutes() / 60, season = seasonOf(d.getMonth());
  const rain = w === 'rain' ? 1 : w === 'storm' ? 1.7 : 0, snow = w === 'snow', fog = w === 'fog';
  ambWalls(indoor);
  // the wind: mostly calm, and now and then a gust comes through and goes
  if (now > AMB.gustAt) {
    const gusty = Math.random() < .3;
    AMB.gustTo = gusty ? ambRand(1.05, 1.6) : ambRand(.3, .75);
    AMB.gustAt = now + (gusty ? ambRand(2, 4.5) : ambRand(4, 10));
  }
  AMB.gust += (AMB.gustTo - AMB.gust) * .05;
  const wind = (P.wind ?? .4) * (G.wind || 1) * AMB.gust * (snow ? .6 : fog ? .5 : 1) * (indoor ? .7 : 1);
  ambSet('wind', .12 * wind, Math.sin(now * .07) * .4, 240 + 200 * AMB.gust);
  const bare = {winter: .35, autumn: 1.15}[season] ?? 1;       // dry autumn leaves rattle; winter branches are bare
  ambSet('leaves', .1 * (P.leaves ?? .3) * bare * Math.max(0, AMB.gust - .55) ** 1.2 * (G.wind || 1) * (snow ? .3 : 1), Math.sin(now * .11 + 1) * .5);
  ambSet('rain', .12 * rain, 0);
  ambSet('rainBody', .018 * rain, 0);
  ambSet('city', .12, 0);
  // water, from the nearest of each kind
  const wx = witch.x, wy = witch.y - 6, pan = x => Math.max(-.8, Math.min(.8, (x - wx) / 110));
  if (AMB.beds.river) { const n = ambNear(AMB.water.river, wx, wy), k = ambCarry(n.d, 140); ambSet('river', .4 * k, pan(n.x)); AMB.riverK = k; AMB.riverAt = n; }
  if (AMB.beds.lake) { const n = ambNear(AMB.water.lake, wx, wy), k = ambCarry(n.d, 160), lap = .5 + .5 * Math.sin(now * 1.3) * Math.sin(now * .37 + 2); ambSet('lake', .11 * k * (.35 + .65 * lap), pan(n.x)); AMB.lakeAt = n; AMB.lakeK = k; }
  if (AMB.beds.sea) {
    const n = ambNear(AMB.water.sea, wx, wy), k = ambCarry(n.d, 300) * .7 + .3;
    const ph = G.t * 1.1 - wx * .021, wash = Math.sin(ph) * .5 + .5, falling = Math.max(0, -Math.cos(ph));
    ambSet('sea', .12 * k, pan(n.x) * .5);
    ambSet('wash', .075 * k * (.2 + .8 * wash * wash), pan(n.x));
    ambSet('foam', .3 * k * falling * wash, pan(n.x));
  }
  if (AMB.beds.falls) { const n = ambNear(AMB.spots.falls, wx, wy), k = ambCarry(n.d, 260); ambSet('falls', .45 * k, pan(n.x)); ambSet('fallsLow', .18 * k, pan(n.x)); }
  if (AMB.beds.fountain) { const n = ambNear(AMB.spots.fountain, wx, wy), k = ambCarry(n.d, 110); ambSet('fountain', .065 * k, pan(n.x)); }
  if (AMB.beds.fire) { const n = ambNear(AMB.spots.fire, wx, wy), k = indoor ? .6 + .4 * ambCarry(n.d, 120) : ambCarry(n.d, 90); ambSet('fire', .16 * k, pan(n.x)); AMB.fireAt = n; AMB.fireK = k; }
  if (AMB.beds.bees) {
    const n = ambNear(AMB.spots.hive, wx, wy), out = dark < .5 && !rain && !snow && season !== 'winter';
    const k = out ? ambCarry(n.d, 75) : 0;
    ambSet('bees', .03 * k * (.7 + .3 * Math.sin(now * 3.1) * Math.sin(now * 1.7)), pan(n.x));
    const b = AMB.beds.bees; b.buzz[0].frequency.setTargetAtTime(196 + 8 * Math.sin(now * 2.3), now, .1); b.buzz[1].frequency.setTargetAtTime(201 + 9 * Math.sin(now * 1.9 + 1), now, .1);
  }
  AMB.cond = {P, indoor, rain, snow, fog, dark, hour, season, w};
  ambCalls(now);
});

// ------------------------------------------------------------------ the birds
const BIRD_GAP = {warbler: [2.5, 6], teacher: [3.5, 7.5], chips: [1.6, 4.5], dove: [5, 11], lark: [2, 4.5], cuckoo: [3.5, 7], woodpecker: [6, 14], gull: [2.5, 8], blackbird: [4, 9]};
const BIRD_WINTER = {whisperwood: ['chips', 'chips', 'woodpecker', 'dove'], cove: ['gull', 'gull', 'chips'], moonglade: ['chips']};
function birdsWanted(c) {
  const {P, rain, snow, fog, dark, hour, season} = c;
  if (c.indoor || !P.birds || dark > .6 || rain > 1) return 0;
  let n = hour < 9 ? 4.5 : hour < 11.5 ? 3.2 : hour < 15 ? 2.2 : hour < 18.5 ? 3 : 2;
  n *= {spring: 1.25, summer: 1, autumn: .7, winter: .45}[season] ?? 1;
  n *= (rain ? .25 : 1) * (fog ? .6 : 1) * (snow ? .6 : 1) * (1 - dark);
  if (Z.id === 'cove') n = Math.min(n, 2.5);
  return n;
}
function ambBirds(now, c) {
  const B = AMB.birds;
  if (now > (AMB.birdCount || 0)) {                     // how many there should be, now and then (not every frame)
    const n = AMB.birdN = birdsWanted(c);
    AMB.birdWant = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
    AMB.birdCount = now + ambRand(4, 9);
  }
  if (B.length < AMB.birdWant && ambDue('newbird', now, 1, 4)) {
    const winter = c.season === 'winter', list = winter ? BIRD_WINTER[Z.id] || ['chips', 'chips', 'dove'] : c.P.birds;
    let kind = list[Math.floor(Math.random() * list.length)];
    if (c.P.spring && (c.season === 'spring' || c.season === 'summer') && c.hour < 11 && !B.some(b => b.kind === c.P.spring) && Math.random() < .2) kind = c.P.spring;
    if (c.P.dusk && !winter && (c.hour > 16.5 || c.hour < 7) && !B.some(b => b.kind === 'blackbird') && Math.random() < .45) kind = 'blackbird';   // the blackbird sings the day in and out
    const at = ambAround(60, 210);
    B.push({kind, x: at.x, y: at.y, songs: 3 + Math.floor(Math.random() * 7), next: now + ambRand(.2, 2.5), k: ambRand(.75, 1.05)});
  }
  for (const b of B.slice(0, Math.max(0, B.length - AMB.birdWant))) b.songs = Math.min(b.songs, 1);   // too many: the first to come sing once more and go
  for (let i = B.length - 1; i >= 0; i--) {
    const b = B[i];
    if (now < b.next) continue;
    if (b.songs <= 0 || Math.hypot(b.x - witch.x, b.y - witch.y) > 330) { B.splice(i, 1); continue; }
    FX.bird[b.kind]?.({x: b.x, y: b.y, reach: 300, k: b.k});
    b.songs--;
    const [a, z] = BIRD_GAP[b.kind] || [3, 7];
    b.next = now + ambRand(a, z) * (c.rain ? 1.6 : 1);
  }
}

// ------------------------------------------------------------------ the calls
function ambCalls(now) {
  const c = AMB.cond;
  if (!c) return;
  const {P, indoor, rain, snow, fog, dark, hour, season} = c;
  const owlGame = typeof MG !== 'undefined' && MG && (MG.k === 'owl' || MG.k === 'stag');
  // birds: a few singers about her, each on its own perch with its own song,
  // singing on and off until it moves on and another takes its place. More of
  // them at dawn and in spring, few in winter or the rain, none at night.
  ambBirds(now, c);
  // the ducks, on their pond
  if (!indoor && AMB.spots.ducks.length && dark < .7 && ambDue('ducks', now, 7, 22)) {
    const [x, y] = AMB.spots.ducks[Math.floor(Math.random() * AMB.spots.ducks.length)];
    FX.bird.quack({x, y, reach: 200});
  }
  // after dark: crickets in a chorus, frogs by the water, now and then an owl
  const cricketsOn = dark > .55 && !rain && !snow && season !== 'winter' && P.crickets;
  if (cricketsOn && !AMB.crickets.length) AMB.crickets = Array.from({length: 5}, () => ({f: ambRand(4200, 4900), pan: ambRand(-.8, .8), every: ambRand(.55, 1.05), next: now + Math.random(), rest: 0}));
  if (!cricketsOn) AMB.crickets = [];
  for (const cr of AMB.crickets) {
    if (now < cr.next) continue;
    if (Math.random() < .04) cr.next = now + ambRand(2, 6);                 // a cricket stops a while
    else { FX.cricket({f: cr.f, pan: cr.pan, k: (P.crickets || 0) * (indoor ? .6 : 1) * Math.min(1, (dark - .55) * 4), t: now}); cr.next = now + cr.every * ambRand(.9, 1.1); }
  }
  const pond = AMB.water.pond || AMB.water.lake;
  if (P.frogs && pond && dark > .35 && (season === 'spring' || season === 'summer' || season === 'autumn') && !snow && !indoor && ambDue('frog', now, 1.2, 4.5)) {
    const n = ambNear(pond, witch.x, witch.y);
    if (n.d < 170) FX.frog({x: n.x + ambRand(-30, 30), y: n.y + ambRand(-15, 15), reach: 180, k: P.frogs});
  }
  if (P.owl && dark > .7 && !rain && !owlGame && ambDue('owl', now, 18, 50)) {
    const spot = ambAround(140, 220), t = now;
    const o = {...spot, bus: 'out'}; FX.hoot({...o, t, k: .55 * P.owl}); FX.hoot({...o, t: t + 1.1, k: .45 * P.owl}); if (Math.random() < .5) FX.hoot({...o, t: t + 1.6, k: .45 * P.owl});
  }
  // thunder, a moment after each flash (weather.js times the flashes)
  if (c.w === 'storm') {
    const win = Math.floor(G.t / 9), flash = win * 9 + 2 + wxRand(win, 7) * 5;
    if (G.t >= flash && AMB.lastFlash !== win) {
      AMB.lastFlash = win;
      const near = ambRand(.3, 1);
      FX.thunder({t: now + (1.3 - near) * 1.6, near: indoor ? near * .7 : near});
    }
  }
  // rain on the leaves: a patter of single drops on top of the hiss
  if (rain && ambDue('drops', now, .05, .16)) SND.hiss({type: 'bandpass', f: ambRand(2500, 5500), q: 2, d: .012, peak: ambRand(.005, .016) * rain, pan: ambRand(-.9, .9), bus: 'out'});
  // the fire's crackle, the lake's laps, the mill, the windmill, the cauldron, the springs, the moon pool
  if (AMB.lakeK > .1 && ambDue('lap', now, 1.2, 3.5)) FX.plip({x: AMB.lakeAt.x, y: AMB.lakeAt.y, k: .25 * AMB.lakeK, bus: 'out'});
  if (AMB.fireK > .05 && ambDue('crackle', now, .04, .45)) FX.crackle({pan: Math.max(-.8, Math.min(.8, (AMB.fireAt.x - witch.x) / 110)), k: AMB.fireK * (indoor ? 1 : .8)});
  for (const [x, y] of AMB.spots.wheel) {
    if (ambDue('wheel', now, .9, 1.3)) FX.splosh({x, y, reach: 130, k: .3});
    if (ambDue('wheelCreak', now, 4, 8)) FX.creak({x, y, reach: 130});
  }
  for (const [x, y] of AMB.spots.windmill) {
    if (!indoor && ambDue('windmill', now, 5, 10)) FX.creak({x, y, reach: 170, k: .8 * (G.wind || 1)});
    if (!indoor && ambDue('sails', now, 1.9 / (G.wind || 1), 2.3 / (G.wind || 1))) FX.swish({x, y: y + 20, reach: 200, k: .8});
  }
  for (const [x, y] of AMB.spots.cauldron) if (ambDue('cauldron', now, .5, 2)) FX.bubble({x, y, reach: 60, k: .7});
  for (const [x, y] of AMB.spots.springs) if (ambDue('springs' + x, now, .3, 1.4)) FX.bubble({x, y, reach: 70, k: .8});
  if (P.twinkle && ambDue('twinkle', now, .7, 2.2)) FX.twinkle({...ambAround(20, 120), k: 1.4 + dark});
  if (P.foghorn && fog && ambDue('foghorn', now, 50, 90)) FX.foghorn({t: now});
  if (P.city && ambDue('car', now, 6, 16)) SND.hiss({kind: 'pink', f: 500, f2: 1400, q: .7, a: 1.4, d: 1.8, peak: .05, pan: ambRand(-.7, .7), bus: 'out'});
  ambLives(now, c);
}

// ------------------------------------------------------------------ the little lives
// Things going on about the valley, each in its place and its hour, none of
// them often: what makes a place sound lived in rather than looped.
function ambLives(now, c) {
  const {P, indoor, rain, snow, fog, dark, hour, season} = c, S = AMB.spots, day = dark < .45, dry = !rain && !snow;
  const far = fn => { SND.dist = 'far'; try { fn(); } finally { SND.dist = null; } };
  if (!indoor) {
    // birds far off across the valley, behind the ones near her
    if (AMB.birdN > .6 && ambDue('farbird', now, 5, 14)) {
      const list = season === 'winter' ? BIRD_WINTER[Z.id] || ['chips', 'chips', 'dove'] : P.birds;
      far(() => FX.bird[ambPick(list)]?.({pan: ambRand(-.9, .9), k: ambRand(.4, .7)}));
    }
    // crows on a grey autumn or winter day
    if (P.crows && day && (season === 'autumn' || season === 'winter') && !(rain > 1) && ambDue('crow', now, 30, 75)) far(() => FX.bird.crow({pan: ambRand(-.9, .9), k: .7}));
    // summer: grasshoppers in the grass, a cicada in a far tree, a bee going by
    const warm = season === 'summer' || (season === 'spring' && hour > 11) || (season === 'autumn' && hour < 15);
    if (P.hoppers && warm && day && dry && hour > 9.5 && hour < 18.5 && ambDue('hopper', now, 2.5, 7)) FX.grasshopper({...ambAround(40, 170), reach: 220, k: 1.5 * P.hoppers});
    if (P.cicadas && season === 'summer' && dry && hour > 12.5 && hour < 18 && ambDue('cicada', now, 25, 60)) FX.cicada({pan: ambRand(-.7, .7), k: 1.2 * P.cicadas});
    if (P.bees && (season === 'spring' || season === 'summer') && dry && day && hour > 9 && hour < 17.5 && ambDue('beeBy', now, 18, 45)) FX.beeBy({k: .8});
    // the wind chime on the porch: a gust sets it going, and now and then a breath of air
    for (const [x, y] of S.chimes) if ((AMB.gust > 1 && ambDue('chimes', now, .7, 2.5) && Math.random() < AMB.gust - .85) || ambDue('chimeSoft', now, 12, 30)) FX.chimes({x, y, reach: 240, k: Math.min(1, AMB.gust)});
    // town: Theo's hens, someone at the workbench, cups at the café, the washing in a gust
    for (const [x, y] of S.hens) if (day && !(rain > 1) && ambDue('hens', now, 5, 14)) FX.hens({x, y, reach: 220});
    for (const [x, y] of S.bench) if (dry && hour > 8 && hour < 17 && ambDue('carpentry', now, 30, 70)) (Math.random() < .5 ? FX.hammer : FX.saw)({x, y, reach: 300});
    for (const [x, y] of S.cafe) if (dry && hour > 8 && hour < 18.5 && ambDue('clink', now, 6, 18)) FX.clink({x, y, reach: 170});
    for (const [x, y] of S.washing) if (AMB.gust > 1.1 && ambDue('flap', now, 1.5, 4)) FX.flap({x, y, reach: 180});
    // the rowboat at the dock, the drips in the cave
    for (const [x, y] of S.boat) if (ambDue('knock', now, 3, 8)) FX.knock({x, y, reach: 170});
    for (const [x, y] of S.cave) if (ambDue('drip', now, .9, 3)) FX.drip({x, y, reach: 170});
  } else {
    // the cabin: the aquarium's bubbler, the old house settling at night
    for (const [x, y] of S.tank) if (ambDue('fizz', now, .6, 1.6)) FX.fizz({x, y, reach: 110, k: .8});
    if (Z.id === 'cabin' && dark > .5 && ambDue('settle', now, 40, 90)) FX.creak({pan: ambRand(-.5, .5), k: .45});
    // the mine: drips near and far, each with its echo
    if (P.cave && ambDue('drip', now, .5, 2.2)) FX.drip({pan: ambRand(-.7, .7), k: ambRand(.35, 1)});
  }
}
window.EB.amb = () => ({zone: AMB.zone, birds: AMB.birds.map(b => b.kind).join(" "), beds: Object.fromEntries(Object.entries(AMB.beds).map(([k, b]) => [k, +b.g.gain.value.toFixed(3)])), cond: AMB.cond && {w: AMB.cond.w, dark: AMB.cond.dark, hour: +AMB.cond.hour.toFixed(2), season: AMB.cond.season}});
