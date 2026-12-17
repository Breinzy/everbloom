'use strict';
// The world around her, by ear. Each place has its own air: the wind (it
// gusts, and the leaves answer), birds by kind and by hour (a dawn chorus,
// quieter at midday, none at night), crickets and frogs and an owl after
// dark, rain on the leaves or on the roof, thunder after the lightning.
// Water sounds come from the map's own water: the brook babbles, the lake
// laps, the sea swells and breaks in time with the foam drawn on the sand.
// Fire, the mill wheel, the fountain, the falls and the bees are where
// they're drawn, louder as she nears them and on their side of her.
// Indoors the outside goes on, through the walls.
//
// All of it is made in audio.js's terms: beds of looping noise steered every
// few frames, and short calls scheduled at random. Loaded after sfx.js.

const AMB_PLACES = {
  home:        {wind: .5, leaves: .6, birds: ['warbler', 'teacher', 'chips', 'dove', 'warbler'], spring: 'cuckoo', owl: .5, crickets: 1, frogs: .5},
  whisperwood: {wind: .45, leaves: 1, birds: ['warbler', 'warbler', 'teacher', 'dove', 'woodpecker'], spring: 'cuckoo', owl: 1, crickets: .8, frogs: .6},
  town:        {wind: .35, leaves: .3, birds: ['chips', 'chips', 'dove', 'warbler'], crickets: .6, frogs: .5},
  meadow:      {wind: .7, leaves: .3, birds: ['lark', 'lark', 'chips', 'dove'], crickets: 1.2, frogs: .7},
  lake:        {wind: .55, leaves: .5, birds: ['warbler', 'dove', 'chips', 'teacher'], crickets: .8, frogs: 1, owl: .3},
  cove:        {wind: .8, leaves: .1, birds: ['gull', 'gull', 'gull', 'chips'], crickets: .3, foghorn: true},
  ridge:       {wind: 1, leaves: .5, birds: ['chips', 'lark', 'chips'], crickets: .4, frogs: .3},
  moonglade:   {wind: .25, leaves: .4, birds: ['warbler'], crickets: .5, twinkle: true, owl: .4},
  cabin:       {indoor: true, fire: [165, 86]},
  flat:        {indoor: true, city: true},
};
const AMB = {zone: null, beds: {}, gone: [], next: {}, gust: 1, gustTo: 1, gustAt: 0, wet: null, cool: 0, crickets: [], birds: [], birdWant: 0, birdCount: 0, lastFlash: -1};
const ambRand = (a, b) => a + Math.random() * (b - a);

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
    const k = {r: 'river', p: 'pond', l: 'lake', s: 'sea', m: 'moon'}[Z.water[gy][gx]];
    if (k) (AMB.water[k] = AMB.water[k] || []).push([gx * C + 1.5, gy * C + 1.5]);
  }
  // things that make a sound where they stand
  AMB.spots = {
    fountain: prop('fountain').map(p => [p.x + 22, p.base - 8]),
    wheel: prop('wheel0').map(p => [p.x + 17, p.base - 14]),
    windmill: prop('windmill').map(p => [p.x + 30, p.base - 40]),
    ducks: prop('duckL0').concat(prop('duck1'), prop('duck00'), prop('duck10')).map(p => [p.x + 6, p.base - 4]),
    fire: (P.fire ? [P.fire] : []).concat(prop('firepit').map(p => [p.x + 8, p.base - 4])),
    cauldron: Z.cauldron ? [Z.cauldron.bubble] : [],
    springs: Z.id === 'ridge' && Z.steam ? Z.steam : [],
    hive: Z.hive ? [Z.hive] : [],
    falls: Z.falls ? [[(Z.falls[0] + Z.falls[1]) / 2, (Z.falls[2] + Z.falls[3]) / 2]] : [],
  };
  const bed = (k, o) => { AMB.beds[k] = S.bed(o); };
  if (!P.indoor || P.city) {
    bed('wind', {kind: 'pink', f: 420, q: .55, bus: 'out'});
    bed('leaves', {kind: 'white', type: 'highpass', f: 2600, q: .4, bus: 'out'});
  }
  bed('rain', {kind: 'white', f: 2800, q: .35, bus: 'out'});
  bed('rainBody', {kind: 'pink', type: 'lowpass', f: 1100, bus: 'out'});
  if (AMB.water.river) bed('river', {kind: 'pink', f: 1300, q: .55, bus: 'out'});
  if (AMB.water.lake) bed('lake', {kind: 'brown', type: 'lowpass', f: 520, bus: 'out'});
  if (AMB.water.sea) {
    bed('sea', {kind: 'brown', type: 'lowpass', f: 420, bus: 'out'});
    bed('wash', {kind: 'pink', f: 950, q: .4, bus: 'out'});
    bed('foam', {kind: 'white', type: 'highpass', f: 3200, q: .4, bus: 'out'});
  }
  if (AMB.spots.falls.length) { bed('falls', {kind: 'white', type: 'lowpass', f: 2600, bus: 'out'}); bed('fallsLow', {kind: 'brown', type: 'lowpass', f: 380, bus: 'out'}); }
  if (AMB.spots.fountain.length) bed('fountain', {kind: 'white', f: 3300, q: .8, bus: 'out'});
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

  const P = AMB_PLACES[Z.id] || {}, indoor = !!Z.indoor, w = weatherNow(), sky = skyNow(), dark = sky.n;
  const d = new Date(clockNow()), hour = d.getHours() + d.getMinutes() / 60, season = seasonOf(d.getMonth());
  const rain = w === 'rain' ? 1 : w === 'storm' ? 1.7 : 0, snow = w === 'snow', fog = w === 'fog';
  ambWalls(indoor);
  // the wind gusts: a slow wander toward a new strength every few seconds
  if (now > AMB.gustAt) { AMB.gustTo = ambRand(.45, 1.6); AMB.gustAt = now + ambRand(2, 6); }
  AMB.gust += (AMB.gustTo - AMB.gust) * .07;
  const wind = (P.wind ?? .4) * (G.wind || 1) * AMB.gust * (snow ? .6 : fog ? .5 : 1) * (indoor ? .7 : 1);
  ambSet('wind', .2 * wind, Math.sin(now * .07) * .4, 300 + 260 * AMB.gust);
  ambSet('leaves', .05 * (P.leaves ?? .3) * Math.max(0, AMB.gust - .55) ** 1.4 * (G.wind || 1) * (snow ? .3 : 1), Math.sin(now * .11 + 1) * .5);
  ambSet('rain', .085 * rain, 0);
  ambSet('rainBody', .065 * rain, 0);
  ambSet('city', .2, 0);
  // water, from the nearest of each kind
  const wx = witch.x, wy = witch.y - 6, pan = x => Math.max(-.8, Math.min(.8, (x - wx) / 110));
  if (AMB.beds.river) { const n = ambNear(AMB.water.river, wx, wy), k = ambCarry(n.d, 140); ambSet('river', .22 * k, pan(n.x), 1100 + 500 * Math.sin(now * .6) ** 2); AMB.riverK = k; AMB.riverAt = n; }
  if (AMB.beds.lake) { const n = ambNear(AMB.water.lake, wx, wy), k = ambCarry(n.d, 160), lap = .5 + .5 * Math.sin(now * 1.3) * Math.sin(now * .37 + 2); ambSet('lake', .19 * k * (.35 + .65 * lap), pan(n.x)); AMB.lakeAt = n; AMB.lakeK = k; }
  if (AMB.beds.sea) {
    const n = ambNear(AMB.water.sea, wx, wy), k = ambCarry(n.d, 300) * .7 + .3;
    const ph = G.t * 1.1 - wx * .021, wash = Math.sin(ph) * .5 + .5, falling = Math.max(0, -Math.cos(ph));
    ambSet('sea', .2 * k, pan(n.x) * .5);
    ambSet('wash', .13 * k * (.25 + .75 * wash * wash), pan(n.x));
    ambSet('foam', .045 * k * falling * wash, pan(n.x));
  }
  if (AMB.beds.falls) { const n = ambNear(AMB.spots.falls, wx, wy), k = ambCarry(n.d, 260); ambSet('falls', .2 * k, pan(n.x)); ambSet('fallsLow', .3 * k, pan(n.x)); }
  if (AMB.beds.fountain) { const n = ambNear(AMB.spots.fountain, wx, wy), k = ambCarry(n.d, 110); ambSet('fountain', .09 * k, pan(n.x)); }
  if (AMB.beds.fire) { const n = ambNear(AMB.spots.fire, wx, wy), k = indoor ? .6 + .4 * ambCarry(n.d, 120) : ambCarry(n.d, 90); ambSet('fire', .22 * k, pan(n.x)); AMB.fireAt = n; AMB.fireK = k; }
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
const BIRD_GAP = {warbler: [2.5, 6], teacher: [3.5, 7.5], chips: [1.6, 4.5], dove: [5, 11], lark: [2, 4.5], cuckoo: [3.5, 7], woodpecker: [6, 14], gull: [2.5, 8]};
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
    const n = birdsWanted(c);
    AMB.birdWant = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
    AMB.birdCount = now + ambRand(4, 9);
  }
  if (B.length < AMB.birdWant && ambDue('newbird', now, 1, 4)) {
    const winter = c.season === 'winter', list = winter ? BIRD_WINTER[Z.id] || ['chips', 'chips', 'dove'] : c.P.birds;
    let kind = list[Math.floor(Math.random() * list.length)];
    if (c.P.spring && (c.season === 'spring' || c.season === 'summer') && c.hour < 11 && !B.some(b => b.kind === c.P.spring) && Math.random() < .2) kind = c.P.spring;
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
  if (rain && ambDue('drops', now, .05, .16)) SND.hiss({type: 'bandpass', f: ambRand(2500, 5500), q: 2, d: .012, peak: ambRand(.01, .03) * rain, pan: ambRand(-.9, .9), bus: 'out'});
  // the brook's bubbles, the fire's crackle, the mill, the windmill, the cauldron, the springs, the moon pool
  if (AMB.riverK > .05 && ambDue('burble', now, .08, .35)) {
    const f = ambRand(500, 1300); SND.tone({f, f2: f * ambRand(1.3, 2), glide: .03, d: .04, peak: .02 * AMB.riverK, pan: Math.max(-.8, Math.min(.8, (AMB.riverAt.x - witch.x) / 110)), bus: 'out'});
  }
  if (AMB.lakeK > .1 && ambDue('lap', now, 1.2, 3.5)) FX.plip({x: AMB.lakeAt.x, y: AMB.lakeAt.y, k: .35 * AMB.lakeK, bus: 'out'});
  if (AMB.fireK > .05 && ambDue('crackle', now, .04, .45)) FX.crackle({pan: Math.max(-.8, Math.min(.8, (AMB.fireAt.x - witch.x) / 110)), k: AMB.fireK * (indoor ? 1 : .8)});
  for (const [x, y] of AMB.spots.wheel) {
    if (ambDue('wheel', now, .9, 1.3)) FX.splosh({x, y, reach: 130, k: .8});
    if (ambDue('wheelCreak', now, 4, 8)) FX.creak({x, y, reach: 130});
  }
  for (const [x, y] of AMB.spots.windmill) if (!indoor && ambDue('windmill', now, 5, 10)) FX.creak({x, y, reach: 170, k: .8 * (G.wind || 1)});
  for (const [x, y] of AMB.spots.cauldron) if (ambDue('cauldron', now, .5, 2)) FX.bubble({x, y, reach: 60, k: .7});
  for (const [x, y] of AMB.spots.springs) if (ambDue('springs' + x, now, .3, 1.4)) FX.bubble({x, y, reach: 70, k: .8});
  if (P.twinkle && ambDue('twinkle', now, .7, 2.2)) FX.twinkle({...ambAround(20, 120), k: 1.4 + dark});
  if (P.foghorn && fog && ambDue('foghorn', now, 50, 90)) FX.foghorn({t: now});
  if (P.city && ambDue('car', now, 6, 16)) SND.hiss({kind: 'pink', f: 500, f2: 1400, q: .7, a: 1.4, d: 1.8, peak: .05, pan: ambRand(-.7, .7), bus: 'out'});
}
window.EB.amb = () => ({zone: AMB.zone, birds: AMB.birds.map(b => b.kind).join(" "), beds: Object.fromEntries(Object.entries(AMB.beds).map(([k, b]) => [k, +b.g.gain.value.toFixed(3)])), cond: AMB.cond && {w: AMB.cond.w, dark: AMB.cond.dark, hour: +AMB.cond.hour.toFixed(2), season: AMB.cond.season}});
