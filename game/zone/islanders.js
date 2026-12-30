'use strict';
// The four from Coconut Island. Each of them is stuck in the middle of something, and each one's
// a game: a proper one, a minute or two long, that she can come back to as often as she likes.
//
//   the monkey     hanging over the gorge by one hand     swing it across the vines (vines.js)
//   the piglet     going round the island on a barn door  steer it in between the rocks (raft.js)
//   the cockatoo   dancing, and nobody joining in         give it a beat, on three drums (dance.js)
//   the turtle     off to the sea, the wrong way          draw the little ones a path (hatch.js)
//
// Finding one's enough: tap it, and the game begins. However the first go turns out, it comes home,
// like any other rescue (homecoming.js), and lives in the habitat it'd love. Whenever she's back on
// the island it's come along for the ride, and it's waiting where its game is. Every game has three
// courses, each with three golden shells to win; the shells are coins, a hat for each game, and an
// outfit for nearly all of them (outfits.js).
//
// save.isle: {g: {monkey: {sh: [3, 1, 0], best: [..], tier, taught, day, n}, …}}
// Pictures: tools/art/world/islanders.py. Loaded after coconut.js; shares the page's globals.

const ISLANDERS = ['monkey', 'piglet', 'cockatoo', 'turtle'];
const isleLeft = () => ISLANDERS.filter(k => !rescued(k));
const isleNext = () => isleOpen() && !G.intro ? isleLeft().find(isleHere) || null : null;      // (they turn up one at a time: projects.js)
const isleS = () => save.isle || (save.isle = {g: {}});
const isleG = k => { const g = isleS().g[k] || (isleS().g[k] = {sh: [0, 0, 0], best: [0, 0, 0]}); if (g.day !== dayKey()) { g.day = dayKey(); g.n = 0; } return g; };
const shellsOf = k => ((save.isle && save.isle.g[k]) || {sh: []}).sh.reduce((a, n) => a + n, 0);
const shellsAll = () => ISLANDERS.reduce((a, k) => a + shellsOf(k), 0);

// ------------------------------------------------------------------ the art
const ILR = {rects: null, sheet: -1};
artSheet('islanders', ['wild/islanders.png', 'wild/islanders.json'], (i, j) => {
  ILR.sheet = SHEETS.push(i) - 1; ILR.rects = j;
  for (const [a, b] of [['open', 1], ['closed', 1]]) j['il_monkey_hang_' + a] = j['il_monkey_hang_' + b];      // (by the fire, it hangs off the lights)
});
const _mfArtIL = mfArt;
mfArt = function (zone) {
  const ok = _mfArtIL(zone);
  if (!ILR.rects || !zone || !zone.sprites) return false;
  if (!zone.sprites.il_mud) for (const [n, r] of Object.entries(ILR.rects)) zone.sprites[n] = r.concat(ILR.sheet);
  return ok;
};

// ------------------------------------------------------------------ who they are
Object.assign(MF, {
  monkey: {isle: true, name: 'Monkey', icon: 'a_monkey', where: 'Coconut Island',
    fav: ['banana', 'mango', 'peach'], pet: 'It goes through your hair, very carefully, and finds a leaf.',
    home: 'Swings on a bough of its own in the sunny grove.', wait: 'Has got into the toy basket, waiting for a sunny grove of its own.',
    cabin: {x: 137, base: 138}, likes: 'Bananas are its favourite. Mangoes are a close second.',
    todo: () => 'Hanging over the gorge on Coconut Island, by one hand. Tap it, and swing it across.'},
  piglet: {isle: true, name: 'Piglet', icon: 'a_piglet', where: 'Coconut Island',
    fav: ['truffle', 'apple', 'coconut'], pet: 'It leans on your leg, harder and harder, till one of you falls over.',
    home: 'Has its own patch of mud in the paddock, and strong opinions about who else sits in it.', wait: 'Has gone to sleep in front of the stove, waiting for a paddock of its own.',
    cabin: {x: 80, base: 277}, likes: 'It’ll do anything for a truffle, and nearly anything for an apple.',
    todo: () => 'Going round and round Coconut Island on a barn door. Tap it, off the south beach, and steer it in.'},
  cockatoo: {isle: true, name: 'Cockatoo', icon: 'a_cockatoo', where: 'Coconut Island',
    fav: ['sunflower', 'hibiscus', 'mango'], pet: 'It bobs its head at you, and waits. You bob yours. It’s delighted.',
    home: 'Dances on its perch in the sunny grove. It takes requests.', wait: 'Is dancing on the kitchen floor, waiting for a sunny grove of its own.',
    cabin: {x: 128, base: 318}, likes: 'Sunflowers are its favourite.',
    todo: () => 'Dancing on the flat stone on Coconut Island, and nobody’s joining in. Tap it, and give it a beat.'},
  turtle: {isle: true, name: 'Turtle', icon: 'a_turtle', where: 'Coconut Island',
    fav: ['hibiscus', 'honeymelon', 'strawberry'], pet: 'It puts a flipper on your hand, and leaves it there.',
    home: 'Paddles round the lily pond, nearly always the right way.', wait: 'Is on the kitchen floor in a washing-up bowl, waiting for a lily pond of its own.',
    cabin: {x: 44, base: 343}, likes: 'Hibiscus is its favourite, then anything sweet.',
    todo: () => 'By the nest on Coconut Island, facing the wrong way. Tap it, and show the little ones to the sea.'},
});
for (const k of ISLANDERS) {
  const F = MF[k];
  ANIMALS[k] = {name: F.name, where: F.where, icon: F.icon};
  CARE[k] = {fav: F.fav, pet: F.pet};
}
Object.assign(HEARD, {
  monkey: {t: 'Hanging by one hand', say: 'Eek, eek. And then a very long think. That’ll be a monkey, out on Coconut Island. The rest of them have gone over the gorge, and it hasn’t worked out how.'},
  piglet: {t: 'Going round on a door', say: 'Oink. Splosh. Oink. There’s a piglet going round Coconut Island on somebody’s barn door. That’s the third time it’s been past.'},
  cockatoo: {t: 'Nobody to dance with', say: 'Step, step, hop. Step, step, hop. Somebody’s dancing on a stone, out on Coconut Island. Then it stops, and has a look round for anybody joining in.'},
  turtle: {t: 'The wrong way', say: 'Flip, flap, flip, flap. There are baby turtles going down to the sea on Coconut Island. All but one of them. That one’s going up the beach.'},
});
Object.assign(WHO_SEES, {
  monkey: 'Somebody hanging by one hand, a long way up.', piglet: 'A pink nose, going past on a door.',
  cockatoo: 'A yellow crest, going up and down in time to nothing.', turtle: 'Something very small, walking the wrong way.',
});

// ------------------------------------------------------------------ what they sound like
FX.eek = (o = {}) => {                                                       // the monkey: oo, oo, and a high one
  const {pan, k} = spotOf(o), t = SND.now(), f = rr(400, 440);
  [0, .13].forEach((at, i) => whistle({t: t + at, pts: [[0, f * .9], [.04, f * (1.12 + i * .1)], [.1, f]], peak: .07 * k, pan, bus: 'sfx', harm: .3}));
  whistle({t: t + .28, pts: [[0, f * 1.7], [.05, f * 2.3], [.12, f * 1.9]], peak: .045 * k, pan, bus: 'sfx', harm: .25});
};
FX.oink = (o = {}) => {                                                      // the piglet: two little grunts
  const {pan, k} = spotOf(o), t = SND.now(), f = rr(205, 235);
  [0, .15].forEach((at, i) => voiced({t: t + at, pts: [[0, f], [.04, f * (1.3 + i * .2)], [.1, f * .9]], formants: [[620, 2.2, 1], [1500, 3, .5]], a: .008, hold: .03, d: .07, peak: .11 * k, pan, vib: .05, vibHz: 34}));
};
FX.squawk = (o = {}) => {                                                    // the cockatoo: one short one, well pleased with itself
  const {pan, k} = spotOf(o), t = SND.now(), f = rr(640, 720);
  voiced({t, pts: [[0, f * .8], [.06, f * 1.25], [.2, f * .85]], formants: [[1300, 2, 1], [2300, 3, .4]], a: .01, hold: .08, d: .1, peak: .075 * k, pan, vib: .06, vibHz: 22});
};
Object.assign(say1, {eek: () => rxSound('eek', {k: .8}), oink: () => rxSound('oink', {k: .8}), squawk: () => rxSound('squawk', {k: .7})});
const ISLE_VOICE = {monkey: 'eek', piglet: 'oink', cockatoo: 'squawk', turtle: 'huff'};
Object.assign(VOICE_OF, ISLE_VOICE);
Object.assign(HOMING, {
  monkey: {look: 'il_monkey', voice: 'eek', line: 'Palm trees, warm sand, and something to hang off.'},
  piglet: {look: 'il_piglet', run: ['il_piglet_run_0', 'il_piglet_run_1'], voice: 'oink', line: 'Sweet grass, and mud. It went straight for the mud.'},
  cockatoo: {look: 'il_cockatoo', fly: ['il_cockatoo_fly_up', 'il_cockatoo_fly_down'], voice: 'squawk', line: 'A perch in the sun, with room to dance on it.'},
  turtle: {look: 'il_turtle', run: ['il_turtle_swim_0', 'il_turtle_swim_1'], splash: true, joy: 'il_turtle_swim_joy', line: 'It went the right way, first time.'},
});

// ------------------------------------------------------------------ at the ranch, and in the cabin till there's room
const ILH = {piglet: 0, turtle: 0};                                          // wherever they've wandered to, for a tap
const _mfDrawIL = mfDraw;
mfDraw = function (k, s, items, t, cabin) {
  if (!MF[k].isle) { _mfDrawIL(k, s, items, t, cabin); return; }
  const m = s.flip ? -1 : 1, x = s.x, y = s.base, blink = (t + x * .07) % 3.6 < .14, dark = night() && !cabin;
  const near = Math.hypot(witch.x - x, witch.y - y) < 46, glad = near && (t % 4.6) > 3.3;
  const sit = (n, X, Y, base = y) => items.push([base, () => { footShadow(X, Y, 9, 1.8, 0, .2); feetFlip(`il_${n}_${dark || blink ? 'closed' : glad ? 'joy' : 'open'}`, X, Y, s.flip); }]);
  if (cabin) {
    if (k === 'cockatoo' && !night()) { const b = Math.floor(t * 2.2) % 4; items.push([y, () => { footShadow(x, y, 8, 1.6, 0, .2); feet('il_cockatoo_' + ['left', 'up', 'right', 'down'][b], x, y); }]); return; }
    sit(k, x, k === 'turtle' ? y - 5 : y);
    if (k === 'turtle') items.push([y + .1, () => feet('il_bowl', x, y + 3)]);
    return;
  }
  if (k === 'monkey') {
    items.push([y - .5, () => { footShadow(x, y, 7, 1.8, 0, .22); feetFlip('il_bough', x, y, s.flip); }]);
    if (dark) { sit(k, x + 10 * m, y + 1, y + .5); return; }
    const hang = glad ? 'joy' : [0, 1, 2, 1][Math.floor(t * 2.1) % 4];
    items.push([y + .5, () => { footShadow(x + 10 * m, y, 7, 1.5, 0, .16); feetFlip('il_monkey_hang_' + hang, x + 10 * m, y - 6, s.flip); }]);
  } else if (k === 'cockatoo') {
    items.push([y - .5, () => { footShadow(x, y, 8, 1.8, 0, .22); feet('il_perch', x, y); }]);
    const dance = !dark && (near || (t + x) % 14 > 9), b = Math.floor(t * 2.3) % 8;       // a few steps, now and then, and always for company
    items.push([y + .2, () => feet(dance ? 'il_cockatoo_' + ['left', 'right', 'left', 'up', 'right', 'left', 'right', 'down'][b] + (glad ? '' : '_o') : `il_cockatoo_${dark || blink ? 'closed' : 'open'}`, x, y - 25)]);
  } else if (k === 'piglet') {
    items.push([y - 8, () => feet('il_mud', x, y + 4)]);
    const ph = (t + x * .13) % 30, W = 20;                                                 // a sit in the mud; a trot out of it, a good look, and back
    let X = x, run = 0;
    if (!dark && !near) { if (ph > 16 && ph < 17.4) { X = x + m * W * (ph - 16) / 1.4; run = 1; } else if (ph >= 17.4 && ph < 22) X = x + m * W; else if (ph >= 22 && ph < 23.4) { X = x + m * W * (1 - (ph - 22) / 1.4); run = -1; } }
    ILH.piglet = X = Math.round(X);
    if (run) items.push([y, () => { footShadow(X, y, 10, 1.8, 0, .2); feetFlip('il_piglet_run_' + Math.floor(t * 9) % 2, X, y - Math.floor(t * 9) % 2, run * m < 0); }]);
    else sit(k, X, y);
  } else {
    const a = t * .32 + x, X = dark ? x : x + Math.sin(a) * 9, left = dark ? s.flip : Math.cos(a) < 0;       // up and down, just under the lilies
    ILH.turtle = X;
    items.push([y, () => {
      ctx.globalAlpha = .5; ctx.fillStyle = '#e2fdff'; const r = 9 + (t * 5) % 6; ctx.fillRect(q(X - r), q(y - 1), 3, 1); ctx.fillRect(q(X + r - 3), q(y - 1), 3, 1); ctx.globalAlpha = 1;
      feetFlip('il_turtle_swim_' + (glad ? 'joy' : dark ? 0 : Math.floor(t * 2.6) % 2), X, y + Math.sin(t * 1.7) * .7, left);
    }]);
  }
};
const _mfHitIL = mfHit;
mfHit = function (k, s, x, y, cabin) {
  if (!MF[k].isle) return _mfHitIL(k, s, x, y, cabin);
  const X = cabin ? s.x : k === 'monkey' ? s.x + (s.flip ? -10 : 10) : k === 'piglet' ? ILH.piglet : k === 'turtle' ? ILH.turtle : s.x;
  return Math.abs(x - X) < 14 && y > s.base - (cabin ? 28 : k === 'monkey' ? 44 : k === 'cockatoo' ? 54 : 22) && y < s.base + 5;
};
const _fishTapIL = fishTap;
fishTap = function (x, y) {                                                  // a tap on somebody in the water is for them, not a cast
  if (!CAST && save && (onIsle() && isleHit(x, y) || G.zone === 'home' && mfHere('turtle') && mfHit('turtle', mfHere('turtle'), x, y, false))) return false;
  return _fishTapIL(x, y);
};

// ------------------------------------------------------------------ out on the island: stuck, or come along for another go
// where each one is, and where she stands; and for the ones over the water, how far out they are
const isleAt = k => zones.island.Z.who[k], isleSpot = k => zones.island.Z.spots.find(s => s.id === 'ci_' + k);
function isleHit(x, y) {
  for (const k of ISLANDERS) if (isleHere(k)) { const [X, Y] = isleAt(k); if (Math.abs(x - X) < 17 && y > Y - 34 && y < Y + 7) return k; }
  return null;
}
function isleItems(items, t) {
  if (!mfArt(Z)) return;
  for (const k of ISLANDERS) {
    const [x, y] = isleAt(k), done = rescued(k), blink = (t + x) % 3.4 < .14;
    if (!inView(x, y - 14, 40) || HC.k === k || !isleHere(k)) continue;
    if (k === 'monkey') {
      const b = done ? [0, 1, 2, 1][Math.floor(t * 2) % 4] : (t % 5 < 1.6 ? [0, 2][Math.floor(t * 5) % 2] : 1);       // (a kick or two, every so often, in case it helps)
      items.push([y + 60, () => feet('il_monkey_hang_' + (done ? b : t % 5 < 1.6 ? b : 'teary'), x, y)]);
    } else if (k === 'cockatoo') {
      const b = Math.floor(t * (done ? 2.4 : 1.5)) % 8, sad = !done && b > 4;                                       // three steps, and a look round
      items.push([y + .5, () => { footShadow(x, y, 8, 1.8, 0, .2); feet(sad ? `il_cockatoo_${blink ? 'closed' : 'teary'}` : 'il_cockatoo_' + ['left', 'right', 'left', 'up', 'down', 'right', 'left', 'up'][b] + (done ? '' : '_o'), x, y); }]);
    } else if (k === 'piglet') {
      const X = x + Math.sin(t * .35) * (done ? 3 : 10), Y = y + Math.sin(t * 1.3) * 1.2;
      items.push([y, () => {
        ctx.globalAlpha = .55; ctx.fillStyle = '#ffffff'; for (const [a, b] of [[-22, 1], [15, 2], [-6, 4], [4, 4]]) ctx.fillRect(q(X + a + Math.sin(t * 2 + a)), q(Y + b), 6, 1); ctx.globalAlpha = 1;
        if (Z.sprites.ig_door) feet('ig_door', X, Y + 3);
        feet(`il_piglet_${blink ? 'closed' : done ? 'joy' : 'teary'}`, X + 1, Y - 3);
      }]);
    } else items.push([y, () => {
      const step = done ? 0 : Math.floor(t * 1.4) % 4 === 1 ? 1 : 0;
      footShadow(x, y, 10, 1.8, 0, .2); feet(`il_turtle_${blink ? 'closed' : done ? 'joy' : 'teary'}`, x + step, y);
    }]);
  }
}
const _cabinItemsIL = cabinItems;
cabinItems = function (items, t) { _cabinItemsIL(items, t); if (onIsle() && save) isleItems(items, t); };
const _cabinTapIL = cabinTap;
cabinTap = function (x, y) {
  const here = onIsle() && save && !G.fade && !G.busy && !modal(), s = here && spotAt(x, y);
  const k = here && (isleHit(x, y) || s && ISLANDERS.find(k => s.id === 'ci_' + k && isleHere(k)));
  if (!k) return _cabinTapIL(x, y);
  const st = isleSpot(k).stand, [ax, ay] = isleAt(k);
  walkTo(st[0], st[1], () => { faceToward(witch, ax - witch.x, ay - witch.y); setTimeoutGame(() => isleMeet(k), .25); });
  return true;
};
const ISLE_MEET = {
  monkey: ['A monkey, stuck on the wrong side of a gorge on Coconut Island.', 'It’s got one vine, and no idea what you do next.'],
  piglet: ['A piglet, going round Coconut Island on a barn door.', 'It’s waving. No, it’s wobbling.'],
  cockatoo: ['A cockatoo with nobody to dance with, on Coconut Island.', 'It’s stopped. It’s looking at you. It’s looking at the drums.'],
  turtle: ['A little turtle, going the wrong way up the beach on Coconut Island.', 'There are more of them coming up out of the sand. The sea’s behind them.'],
};
function isleMeet(k) {
  if (MG || !onIsle()) return;
  if (rescued(k)) { openIsle(k); return; }
  if (!mfArt(Z) || !isleArt(Z)) { artWait('islanders islegames', () => isleMeet(k), () => onIsle()); return; }
  const first = !save.met.includes(k);
  if (!first) { isleGo(k, 0); return; }
  tracked(k, ISLE_MEET[k][0]);
  rxSound(ISLE_VOICE[k], {k: .8});
  bubble(ISLE_MEET[k][1], witch.x, witch.y - 60, 3);
  G.busy = true;
  setTimeoutGame(() => { G.busy = false; if (onIsle() && !MG && !modal()) isleGo(k, 0); }, 3);
}

// ------------------------------------------------------------------ the games themselves
// each one puts itself in here: t, what it's called; tiers, its three courses; how, a line about it; go(tier); unit, what's counted
const ISLE_G = {}, IGR = {j: null, img: null, sheet: -1};
artSheet('islegames', ['wild/islegames.png', 'wild/islegames.json'], (i, j) => { IGR.img = i; IGR.j = j; IGR.sheet = SHEETS.push(i) - 1; });
function isleArt(zone) {
  if (!IGR.j || !zone || !zone.sprites) return false;
  if (!zone.sprites.ig_door) for (const n in IGR.j) zone.sprites[n] = IGR.j[n].slice(0, 4).concat(IGR.sheet);
  return true;
}
const igSprite = (name, x, y, {flip = false, k = 1, a = 1, rot = 0, sy = 1} = {}) => {      // by its feet: any size, any way up
  const r = IGR.j[name];
  if (!r) return;
  const [sx, sY, w, h] = r;
  if (!flip && k === 1 && !rot && sy === 1) { if (a !== 1) ctx.globalAlpha = a; ctx.drawImage(IGR.img, sx, sY, w, h, q(x - w / 2), q(y - h + 1), w, h); ctx.globalAlpha = 1; return; }
  ctx.save(); ctx.globalAlpha = a; ctx.translate(q(x), q(y)); if (rot) ctx.rotate(rot); ctx.scale(flip ? -k : k, k * sy);
  ctx.drawImage(IGR.img, sx, sY, w, h, -(w >> 1), -h + 1, w, h); ctx.restore();
};
// the little things all four of them do: bits that fly off, and words that go up. s: {t, bits, pops}; dx, dy: how far the scene's moved
const igBit = (s, o) => s.bits.push({t: s.t, life: .6, g: 90, vx: 0, vy: 0, w: 2, h: 2, ...o});
const igPop = (s, text, x, y, col = '#fff4d0') => s.pops.push({text, x, y, col, t: s.t});
function igTick(s, dt) {
  for (const b of s.bits) { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  s.bits = s.bits.filter(b => s.t - b.t < b.life); s.pops = s.pops.filter(p => s.t - p.t < 1);
}
function igFx(s, dx = 0, dy = 0) {
  for (const b of s.bits) { ctx.globalAlpha = clamp((b.life - s.t + b.t) * 4, 0, 1); ctx.fillStyle = b.c; ctx.fillRect(q(b.x - dx), q(b.y - dy), b.w, b.h); }
  ctx.textAlign = 'center'; ctx.font = "11px 'Pixelify Sans'";
  for (const p of s.pops) {
    const k = s.t - p.t, w = Math.ceil(ctx.measureText(p.text).width / 2) + 3, x = clamp(q(p.x - dx), w, 132 - w), y = q(p.y - dy - k * 12);
    ctx.globalAlpha = clamp((1 - k) * 2.5, 0, 1); ctx.fillStyle = '#4a2c40';
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) ctx.fillText(p.text, x + a, y + b);
    ctx.fillStyle = p.col; ctx.fillText(p.text, x, y);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}
const igSplash = (s, x, y, n = 14, k = 1) => { for (let i = 0; i < n; i++) igBit(s, {x: x + rr(-7, 7) * k, y, vx: rr(-44, 44) * k, vy: rr(-95, -30) * k, g: 210, life: .8, c: i % 3 ? '#e8fbff' : '#8fdcf0'}); };
const igConfetti = (s, x, y, w = 132, n = 36) => { for (let i = 0; i < n; i++) igBit(s, {x: x + Math.random() * w, y: y - Math.random() * 60, vx: rr(-8, 8), vy: rr(20, 42), g: 4, life: 3, c: oneOf(['#ff8fb1', '#ffd964', '#8fd1ff', '#c6a2ff', '#a7e07a'])}); };
const IG_HAND = ['...kk....', '..kwwk...', '..kwwk...', '..kwwkkk.', '..kwwkwwk', 'kkkwwwwwk', 'kwwwwwwwk', 'kkwwwwwwk', '.kwwwwwk.', '..kwwwwk.', '..kkkkkk.'];
const igHand = (x, y, a = 1) => { ctx.globalAlpha = a; IG_HAND.forEach((r, j) => { for (let i = 0; i < 9; i++) if (r[i] !== '.') { ctx.fillStyle = r[i] === 'k' ? '#4a2c40' : '#fff8ea'; ctx.fillRect(q(x) - 3 + i, q(y) + j, 1, 1); } }); ctx.globalAlpha = 1; };       // a finger, showing how: its tip at x, y
const igTile = (name, x, y, over = 0) => { const [sx, sy, w, h] = IGR.j[name]; for (let X = -60 - (((-60 + x) % w) + w) % w; X < 200; X += w - over) ctx.drawImage(IGR.img, sx, sy, w, h, q(X), y, w, h); };      // over and over, all the way across
const igHow = (k, text) => { if (MG && !MG.said) MG.said = {}; if (MG && !MG.said[k]) { MG.said[k] = 1; cuHow(text); } };
const isleTier = (k, i) => !i || isleG(k).sh[i - 1] >= 2;                       // two shells on one opens the next
const SHELL_PAY = [15, 30, 60];                                              // for every shell she hasn't had before
const isleHat = {monkey: 'bananapeel', piglet: 'sailor', cockatoo: 'crest', turtle: 'seashell'}, HAT_AT = 6;
const ISLE_AT = {monkey: 'on the vines', piglet: 'on the barn door', cockatoo: 'on the drums', turtle: 'with the baby turtles'};
const shellRow = (n, w = 40) => `<div class="orstars">${[0, 1, 2].map(i => fitImg('goldshell', w, w).replace('class="', `class="${i < n ? '' : 'off '}`)).join('')}</div>`;
function isleGo(k, tier) {
  if (MG) return;
  if (!mfArt(Z) || !isleArt(Z)) { artWait('islanders islegames', () => isleGo(k, tier), () => onIsle()); return; }
  isleG(k).tier = tier;
  ISLE_G[k].go(tier);
}
function openIsle(k, tier) {
  const g = ISLE_G[k], S = isleG(k);
  if (tier === undefined) tier = S.tier || 0;
  if (!isleTier(k, tier)) tier = 0;
  S.tier = tier;
  const hat = isleHat[k], left = HAT_AT - shellsOf(k);
  openSheet('isle', g.t, 'goldshell', `<div class="tabs">${g.tiers.map((t, i) => `<button class="tabbtn${i === tier ? ' on' : ''}" data-tier="${i}"${isleTier(k, i) ? '' : ' disabled'}>${isleTier(k, i) ? t : '???'}</button>`).join('')}</div>` +
    `<p class="lede">${g.how[tier]}${tier < 2 && !isleTier(k, tier + 1) ? ' Two shells here opens the next one.' : ''}</p>${shellRow(S.sh[tier] || 0)}` +
    (S.best[tier] ? `<p style="text-align: center">Your best here is <b>${S.best[tier]}</b> ${g.unit}.</p>` : '') +
    (left > 0 ? `<p class="uses" style="text-align: center">${cap(NUM[left])} more shell${left > 1 ? 's' : ''} for the ${lc(wearName(hat)).replace(/^a /, '')}.</p>` : `<p class="uses" style="text-align: center">${shellsAll()} golden shells so far, out of ${ISLANDERS.length * 9}.</p>`) +
    `<div class="orrow"><button type="button" class="btn ghost" data-no>Not now</button><button type="button" class="btn" data-go>${S.best[tier] ? 'Again!' : 'Go!'}</button></div>`);
  const b = $('#sheet-body');
  b.querySelectorAll('[data-tier]').forEach(el => el.addEventListener('click', () => { if (!el.disabled) openIsle(k, +el.dataset.tier); }));
  b.querySelector('[data-no]').addEventListener('click', () => closeSheet());
  b.querySelector('[data-go]').addEventListener('click', () => { closeSheet(); isleGo(k, tier); });
}
// it's over. Everything's saved here, the moment it is, before anything's celebrated: r = {n, sh, bag, line}
function isleKeep(k, tier, r) {
  const S = isleG(k), had = S.sh[tier] || 0, was = S.best[tier] || 0, up = Math.max(0, r.sh - had), out = {k, tier, r, had, was, pay: up * SHELL_PAY[tier], fresh: !rescued(k), bag: S.n < 2 ? r.bag || {} : {}, opened: tier < 2 && had < 2 && r.sh >= 2};
  together(() => {
    S.sh[tier] = Math.max(had, r.sh); S.best[tier] = Math.max(was, r.n); S.taught = 1; S.n++;
    if (out.pay) coins(out.pay);
    for (const i in out.bag) gain(i, out.bag[i]);
    did('isle'); did('isle:' + k);
    if (out.fresh) mfKept(k);
  });
  persist();
  return out;
}
function isleShow(o) {
  if (!mgOn(ISLE_G[o.k].id)) return;
  mgEnd();
  const {k, tier, r} = o, g = ISLE_G[k];
  if (o.fresh) { mfCard(k); return; }
  openSheet('islewon', r.sh === 3 ? 'All three!' : r.n > o.was && o.was ? 'A new best!' : r.sh ? 'Well played' : 'Nearly!', 'goldshell', shellRow(r.sh) +
    `<p style="text-align: center"><b>${r.n}</b> ${g.unit}${r.n > o.was && o.was ? ', and that’s your best yet.' : o.was && r.n < o.was ? `. Your best here is ${o.was}.` : '.'}${r.line ? `<br>${r.line}` : ''}</p>` +
    (o.pay || Object.keys(o.bag).length ? `<div class="orwho">${o.pay ? `<span>${img('coin', .5)} ${o.pay}</span>` : ''}${Object.entries(o.bag).map(([i, v]) => `<span>${fitImg(ITEMS[i].icon, 28, 28)} ${v}</span>`).join('')}</div>` : '') +
    (o.opened ? `<p style="text-align: center"><b>${g.tiers[tier + 1]}</b> is open now.</p>` : '') +
    `<div class="orrow"><button type="button" class="btn ghost" data-no>That’ll do</button><button type="button" class="btn" data-again>${o.opened ? 'Next one!' : 'Again!'}</button></div>`);
  if (sfxOn()) FX.jingle(r.sh === 3 ? 'legend' : r.sh ? 'fish' : 'item');
  $('#sheet-body [data-no]').addEventListener('click', () => closeSheet());
  $('#sheet-body [data-again]').addEventListener('click', () => { closeSheet(); isleGo(k, o.opened ? tier + 1 : tier); });
}

// ------------------------------------------------------------------ the journal, the leaf, and the way there
function isleIdea(k = isleNext()) {
  if (!k || rescued(k) || !isleOpen()) return null;
  return {key: 'isle:' + k, icon: MF[k].icon, text: `${HEARD[k].t}, on Coconut Island`, zone: 'island', at: isleSpot(k).at, sil: !save.met.includes(k), who: k,
    plain: 'Row out from the jetty in Bramblebrook, or from Gull Cove. ' + MF[k].todo()};
}
function isleHtml() {
  if (!isleNext()) return '';
  return `<div class="lth">Out on Coconut Island<small>only if you fancy it</small></div><button type="button" class="need tap callrow caves" data-isle="1" aria-label="Coconut Island">` + ISLANDERS.map(k => {
    const on = rescued(k), seen = on || save.met.includes(k);
    return `<span class="${on ? 'on' : seen ? '' : 'sil'}">${fitImg(ANIMALS[k].icon, 38, 34)}<small>${on ? 'Home' : seen ? 'Waiting' : '???'}</small></span>`;
  }).join('') + '<span class="go">›</span></button>';
}
const _caveHtmlIL = caveHtml;
caveHtml = function (title) { return _caveHtmlIL(title) + isleHtml(); };
function openIsleCall() {
  const k = isleNext(), o = isleIdea(k);
  if (!o) return;
  dmCard({face: 'talk', job: 'On your leaf', line: HEARD[k].say, extra: callHtml(k),
    btns: [{label: 'Close', ghost: true, on: dmClose}, {label: 'Show me the way', on: () => { dmClose(); goalSet(o); goalCard(o, 6); }}]});
}
document.addEventListener('click', e => { if (e.target.closest('[data-isle]')) { if (sheetOpen()) { closeSheet(); setTimeoutGame(openIsleCall, .15); } else openIsleCall(); } });
const _readyIdeasIL = readyIdeas;
readyIdeas = function () {                                                   // whoever she's met out there, and not got round to
  const out = _readyIdeasIL();
  if (save && save.met && isleOpen()) for (const k of isleLeft()) if (save.met.includes(k) && isleHere(k)) out.push(isleIdea(k));
  return out;
};

// ------------------------------------------------------------------ what each gives back, at two hearts and at three
// The monkey: fruit; then it goes up after the awkward one at the top, and there's one more off every tree.
// The piglet: whatever it's rooted up; then its rolling about in the beds does the pumpkins and melons good.
// The cockatoo: a feather, or something shiny; then it says Felix's price back to him till he gives in, and fish sell for a bit more.
// The turtle: something off the bottom of the pond; then the rarer fish come up to say hello, at the cove and off the island.
Object.assign(MF_PERKS, {
  monkey: {gift: 'Fruit, and it’s only been a bit chewed', help: 'Goes up after the awkward one: an extra off every fruit tree you pick'},
  piglet: {gift: 'Whatever it’s rooted up', help: 'Rolls about in the garden: pumpkins and honeymelons grow a little faster'},
  cockatoo: {gift: 'A feather, or something shiny', help: 'Says Felix’s price back to him till he gives in: fish sell for a little more'},
  turtle: {gift: 'Something off the bottom of the pond', help: 'Has a word with the fish: rarer ones bite in the sea more often'},
});
Object.assign(MF_GIFT_DX, {monkey: [-18, 4], piglet: [-19, 3], cockatoo: [17, 4], turtle: [-14, 4]});
for (const k of ISLANDERS) {
  Object.defineProperty(PERKS, k, {enumerable: true, get: () => save && rescued(k) && mfSlot(k) ? MF_PERKS[k] : undefined});
  Object.defineProperty(GIFT_AT, k, {enumerable: true, get: () => { const s = save && mfSlot(k); return s ? [s.stand[0] + MF_GIFT_DX[k][0] * (s.flip ? -1 : 1), s.stand[1] + MF_GIFT_DX[k][1]] : [-99, -99]; }});
}
const ISLE_GIFT = {
  monkey: [[3, {banana: 2}, 'Two bananas, hung over the fence where you’d see them.'], [2, {mango: 1}, 'A mango. There’s a bite out of it, but only a small one.'], [1, {coconut: 1}, 'A coconut. You didn’t see who threw it. You’ve got a fair idea.']],
  piglet: [[3, {mushroom: 2}, 'Two mushrooms, rooted up and only slightly sat on.'], [2, {truffle: 1}, 'A truffle! It must have been a very hard thing to give away.'], [1, {shiny: 1}, 'A shiny marble, covered in mud. The fox has been looking for that.']],
  cockatoo: [[3, {feather: 2}, 'Two feathers, left on the grass in a neat row.'], [2, {hibiscus: 2}, 'Two hibiscus flowers. It’s been wearing one of them.'], [1, {shiny: 1}, 'A shiny marble. It said hello to it for an hour, and then it brought it to you.']],
  turtle: [[3, {seashell: 2}, 'Two seashells, pushed up on to the bank.'], [2, {seaglass: 2}, 'Two bits of sea glass. The sea’s a long way off. It isn’t saying how.'], [1, {quartz: 2}, 'Two little crystals, off the bottom of the pond.']],
};
const isleGift = k => { let h = hashStr(dayKey() + ':' + k) % 6; for (const g of ISLE_GIFT[k]) if ((h -= g[0]) < 0) return g; };
['banana', 'mango', 'coconut', 'hibiscus', 'mushroom', 'feather', 'seashell', 'seaglass'].forEach(giftImg);
const _giftForIL = giftFor, _giftLineIL = giftLine, _perkLineIL = perkLine;
giftFor = k => ISLE_GIFT[k] ? isleGift(k)[1] : _giftForIL(k);
giftLine = (k, g) => ISLE_GIFT[k] ? isleGift(k)[2] : _giftLineIL(k, g);
perkLine = (k, n) => n === 3 && ISLE_GIFT[k] && PERKS[k] ? (giftsOf(), {
  monkey: ' Now it helps out: it goes up after the awkward ones, so you get an extra off every fruit tree.', piglet: ' Now it helps out: it rolls about in the garden, so your pumpkins and honeymelons grow a little faster.',
  cockatoo: ' Now it helps out: it says Felix’s price back to him till he gives in, so your fish sell for a little more.', turtle: ' Now it helps out: it has a word with the fish, so rarer ones bite in the sea more often.'}[k]) : _perkLineIL(k, n);
const isleHelp = k => !!save && rescued(k) && !!mfSlot(k) && helps(k);
fruitMore = () => isleHelp('monkey') ? 1 : 0;                                // (forage.js)
haggle = p => isleHelp('cockatoo') ? Math.round(p * 1.1) : p;                // (shop.js)
const _growBoostIL = growBoost;
growBoost = crop => _growBoostIL(crop) * ((crop === 'pumpkin' || crop === 'honeymelon') && save && save.rescued && isleHelp('piglet') ? 1.2 : 1);
const _pickFishIL = pickFish;
pickFish = function (water) {
  if (!((water === 'sea' || water === 'isle') && isleHelp('turtle'))) return _pickFishIL(water);
  const list = biteable(water), wt = id => RARITY[FISH[id].rarity].w * (FISH[id].rarity === 'common' ? 1 : 2);
  let r = rand() * list.reduce((a, id) => a + wt(id), 0);
  for (const id of list) if ((r -= wt(id)) < 0) return id;
  return list[0];
};
