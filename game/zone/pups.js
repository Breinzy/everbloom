'use strict';
// What each pup is good for. Both come along out of doors (pack.js), and the
// paw asks whichever one has something to do (in the cabin it calls Pika over):
//   Yuuki digs   somewhere in every place, once a day, something's buried: she
//                has a snuffle, a "!", trots to the spot and digs it up, dirt
//                flying (coins, seeds, now and then a shiny, or a bone she
//                keeps for herself and carries about)
//   Pika sniffs  somewhere in every place, once a day, something's hidden in
//                the grass: she puts her nose down and follows the scent, and
//                there it is (a truffle, mushrooms, berries, a shiny; coins in
//                town)
// Yuuki digs first, then Pika sniffs. When both are found, the paw falls back
// to the old help (the way to a clue, a friend in trouble, a thirsty bed). The
// neighbours' lost dogs (lostdogs.js) need one pup or the other, and get her.
// Loaded after upnext.js; shares the page's globals.

ITEMS.truffle = {name: 'Truffle', plural: 'Truffles', kind: 'found', icon: 'truffle',
  note: 'Pika sniffs them out under the leaves. Knobbly, black and very fancy. Felix pays well for them.'};
SELL.truffle = 45;

const PUPS = {grey: 'Yuuki', blonde: 'Pika'};
const PP = {digging: null, sniff: null, clods: [], pops: [], bone: 0};
function pupsOf() { return save.pups || (save.pups = {dug: {}, sniffed: {}, holes: {}, digs: 0, sniffs: 0}); }
const OUTDOORS = ['home', 'whisperwood', 'town', 'meadow', 'lake', 'ridge', 'cove'];
const outdoors = (id = G.zone) => OUTDOORS.includes(id);
function pawLabel() {
  const b = $('#sniff');
  if (b) b.setAttribute('aria-label', G.zone === 'cabin' ? 'Call Pika over' : 'Ask the pups to dig or sniff');
}

// ------------------------------------------------------------------ today's buried thing, and today's hidden one
// somewhere open in a place: clear ground round it, away from the ways out,
// the things she taps, and (at home) the garden and the friends' homes
const PP_SPOT = {};
// Where she can really walk to: flooded out from where she stands (or, for a zone she isn't in,
// from where she'd arrive). Brambles and fences that haven't opened yet stay out of it.
function reachMap(zs) {
  const {GW, GH, C, solid} = zs, seen = new Uint8Array(GW * GH), st = [];
  const seed = (x, y) => {
    const cx = Math.floor(x / C), cy = Math.floor(y / C);
    for (let r = 0; r <= 3; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const gx = cx + dx, gy = cy + dy, i = gy * GW + gx;
      if (gx < 0 || gy < 0 || gx >= GW || gy >= GH || solid[i]) continue;
      if (!seen[i]) { seen[i] = 1; st.push(i); }
      return true;
    }
    return false;
  };
  const E = zs.Z.entries || {};
  if (zs.id === G.zone && typeof witch !== 'undefined' && witch) seed(witch.x, witch.y);
  if (!st.length && E.start && E.start.witch) seed(...E.start.witch);
  if (!st.length) for (const e of Object.values(E)) if (e.witch && seed(...e.witch)) break;
  if (!st.length) return null;                                  // nowhere to start from: don't rule anything out
  while (st.length) {
    const i = st.pop(), x = i % GW, y = (i - x) / GW;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, j = ny * GW + nx;
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || solid[j] || seen[j]) continue;
      seen[j] = 1; st.push(j);
    }
  }
  return seen;
}
function pupSpot(kind, id) {
  const key = `${kind}:${dayKey()}:${id}`;
  if (key in PP_SPOT) return PP_SPOT[key];
  const zs = zones[id];
  if (!zs) return null;
  const {GW, GH, C, solid} = zs, Zz = zs.Z, reach = reachMap(zs);
  const keep = [];
  if (id === 'home') {
    for (const p of DIG_SPOTS) keep.push(p);
    for (const k in GIFT_AT) keep.push(GIFT_AT[k]);
    if (Zz.farm) for (const b of Zz.farm.beds) keep.push(b.stand);
  }
  let at = null;
  for (let k = 0; k < 600 && !at; k++) {
    const h = hashStr(`${key}:${k}`), gx = 3 + h % (GW - 6), gy = 6 + (h >>> 12) % (GH - 9);
    let ok = true;
    for (let dy = -2; dy <= 1 && ok; dy++) for (let dx = -3; dx <= 3; dx++) if (solid[(gy + dy) * GW + gx + dx]) { ok = false; break; }
    if (!ok || (reach && !reach[gy * GW + gx])) continue;          // never behind brambles she can't get past
    const x = (gx + .5) * C, y = (gy + .5) * C;
    if ((Zz.exits || []).some(e => x > e.box[0] - 34 && x < e.box[2] + 34 && y > e.box[1] - 34 && y < e.box[3] + 34)) continue;
    if (Zz.spots.some(s => Math.hypot(s.at[0] - x, s.at[1] - y) < 28 || Math.hypot(s.stand[0] - x, s.stand[1] - y) < 16)) continue;
    if (keep.some(p => p && Math.hypot(p[0] - x, p[1] - y) < 30)) continue;
    if ((zs.props || []).some(p => {                         // not tucked in behind a tree or a bush, where she'd vanish
      const w = Zz.sprites[p.sprite] ? Zz.sprites[p.sprite][2] : 0;
      if (/bramble|net|thorn/.test(p.sprite)) {                // and never in among the brambles, where it looks out of reach
        const h = Zz.sprites[p.sprite] ? Zz.sprites[p.sprite][3] : 0;
        if (x > p.x - 26 && x < p.x + w + 26 && y > p.y - 26 && y < p.y + h + 26) return true;
      }
      return x > p.x - 14 && x < p.x + w + 14 && y < p.base + 6 && y > p.y - 4;
    })) continue;
    if (kind === 'hide' && pupSpot('bury', id) && Math.hypot(pupSpot('bury', id)[0] - x, pupSpot('bury', id)[1] - y) < 60) continue;
    at = [Math.round(x), Math.round(y)];
  }
  return (PP_SPOT[key] = at);
}
const buriedToday = (id = G.zone) => outdoors(id) && pupsOf().dug[id] !== dayKey() && pupSpot('bury', id);
const hiddenToday = (id = G.zone) => outdoors(id) && pupsOf().sniffed[id] !== dayKey() && pupSpot('hide', id);
const holeToday = (id = G.zone) => pupsOf().dug[id] === dayKey() && pupsOf().holes[id];

// what's down there: the same all day, different every day and place
function buriedFind(id) {
  const r = hashStr(`bfind:${dayKey()}:${id}`) % 100, seeds = Object.keys(save.everSeed || {});
  if (r < 10) return {item: 'shiny', n: 1, line: 'Yuuki dug up something shiny! She sneezes the dirt off it.'};
  if (r < 30) return {bone: true, line: 'Yuuki dug up a bone! She’s keeping it. Obviously.'};
  if (r < 55 && seeds.length) {
    const c = seeds[(r >>> 1) % seeds.length];
    return {item: 'seed_' + c, n: 2, line: `Yuuki dug up an old seed packet: ${itemName('seed_' + c, 2).toLowerCase()}!`};
  }
  const n = 15 + hashStr(`bcoins:${dayKey()}:${id}`) % 31;
  return {coins: n, line: `Yuuki dug up an old coin purse with ${n} coins in it! She’s very pleased with herself.`};
}
function hiddenFind(id) {
  const r = hashStr(`hfind:${dayKey()}:${id}`) % 100;
  if (r < 12) return {item: 'shiny', n: 1, line: 'Pika found something shiny in the grass, and sits beside it, very proud.'};
  if (id === 'town' || id === 'cove') {
    const n = 10 + hashStr(`hcoins:${dayKey()}:${id}`) % 21;
    return {coins: n, line: `Pika sniffed out ${n} coins someone dropped. Elegant and useful.`};
  }
  if (r < 52) return {item: 'truffle', n: 1, line: 'Pika sniffed out a truffle! How very refined.'};
  if (r < 78) return {item: 'mushroom', n: 2, line: 'Pika found two mushrooms hiding in the grass.'};
  return {item: 'berries', n: 3, line: 'Pika found a patch of wild berries. She doesn’t eat them. She has standards.'};
}
function giveFind(f, x, y, who) {
  if (f.coins) coins(f.coins, x, y - 6);
  else if (f.item) {
    gain(f.item, f.n, x, y - 6);
    const s = pupsOf();
    if (f.item === 'truffle' && !s.truffle) { s.truffle = 1; setTimeoutGame(() => toast('New: truffle', ITEMS.truffle.note, 'truffle'), 3.8); }
  }
  if (f.bone) { PP.bone = G.t + 45; hearts.push({x: pup.x, y: pup.y - 26, t: G.t + .2}); }
  hearts.push({x: who.x, y: who.y - 26, t: G.t});
  bubble(f.line, witch.x, witch.y - 60, 3.8);
}

// ------------------------------------------------------------------ the paw
function pawTap() {
  if (G.zone === 'cabin') { callPika(); return; }
  if (G.busy || G.card || pup.mode !== 'follow' || G.fade || G.intro) return;
  save.tut.sniffed = 1;
  if ((Z.clues || []).some(c => !G.found.includes(c.id))) { upFront('grey'); _pawSniff(); return; }   // the fox kit's clues, first time out
  if (typeof dogPaw === 'function' && dogPaw()) return;                                                                  // a neighbour's lost dog (lostdogs.js)
  if (buriedToday() && upFront('grey') && yuukiDig()) return;                                    // Yuuki digs first,
  if (hiddenToday()) {                                                                         // then Pika sniffs
    if (upFront('blonde') && pikaSniff()) return;
    if (pup.key !== 'blonde') { bubble('Pika’s nose is twitching. Ask again in a moment.', witch.x, witch.y - 60, 2.4); return; }
  }
  upFront('grey');
  const before = pup.mode, said = $('#bubble').textContent;
  _pawSniff();
  if (pup.mode === before && !G.busy && $('#bubble').textContent === said) nothingHere();
}
const _pawSniff = sniff;
$('#sniff').removeEventListener('click', _pawSniff);
$('#sniff').addEventListener('click', pawTap);

// where the pup sets off from: where she is, or the nearest open ground to it
const pupFrom = () => free(pup.x, pup.y) ? [pup.x, pup.y] : nearestFree(pup.x, pup.y) || [pup.x, pup.y];
// Yuuki: a snuffle, a "!", then over to the spot to dig
function yuukiDig() {
  const at = buriedToday();
  if (!at) return false;
  const stand = nearestFree(at[0] + 9, at[1]), path = stand && findPath(pupFrom(), stand);
  if (!path) return false;
  pup.mode = 'dig'; pup.path = []; pup.v = 0; pup.dir = 'side'; pup.flip = at[0] > pup.x;
  pupLook('side_snuffle');
  setTimeoutGame(() => { G.bangUntil = G.t + .9; }, .7);
  setTimeoutGame(() => {
    if (pup.mode !== 'dig') return;
    pup.act = null; pup.hold = false; pup.path = path;
    pup.arrive = () => digAt(at, true);
  }, 1.3);
  return true;
}
function digAt(at, find) {
  pup.dir = 'side'; pup.flip = at[0] > pup.x;
  pupLook('side_dig');
  PP.digging = {at, t: G.t, flip: pup.flip, zone: G.zone};
  setTimeoutGame(() => digDone(at, find), 2.6);
}
function digDone(at, find) {
  if (!PP.digging) return;
  PP.digging = null;
  pup.act = null; pup.hold = false; pup.mode = 'follow'; pup.happy = 1.2;
  fx.puffs.push({x: at[0], y: at[1] - 2, t: G.t, c: '#8a5a3c'});
  if (!find) { bubble('Yuuki digs a hole. There’s nothing in it. She’s delighted anyway.', witch.x, witch.y - 60, 3.2); return; }
  const s = pupsOf();
  s.dug[G.zone] = dayKey(); s.holes[G.zone] = at; s.digs++;
  const f = buriedFind(G.zone);
  PP.pops.push({at, t: G.t, icon: f.bone ? 'bone' : f.coins ? 'coin' : ITEMS[f.item].icon});
  setTimeoutGame(() => giveFind(f, at[0], at[1], pup), .5);
  persist();
}
// Pika: nose down, a snuffle, then along the scent to whatever's there
function pikaSniff() {
  const at = hiddenToday();
  if (!at) return false;
  const stand = nearestFree(at[0] + 10, at[1] + 1), path = stand && findPath(pupFrom(), stand);
  if (!path) { bubble('Pika smells something, but she can’t find a way through to it.', witch.x, witch.y - 60, 2.8); return true; }
  pup.mode = 'trail'; pup.path = []; pup.v = 0; pup.dir = 'side'; pup.flip = at[0] > pup.x;
  pupLook('side_snuffle');
  setTimeoutGame(() => {
    if (pup.mode !== 'trail') return;
    pup.act = null; pup.hold = false; pup.speed = 30; pup.sniffing = true;
    pup.path = path; PP.sniff = {path: [[pup.x, pup.y]].concat(path), t: G.t, at, zone: G.zone};
    pup.arrive = () => sniffDone(at);
  }, 1.2);
  return true;
}
function sniffDone(at) {
  pup.speed = 0; pup.sniffing = false;
  pup.dir = 'side'; pup.flip = at[0] > pup.x;
  pupLook('side_snuffle');
  setTimeoutGame(() => {
    PP.sniff = null;
    pup.act = null; pup.mode = 'follow'; pup.happy = 1.2;
    const s = pupsOf();
    s.sniffed[G.zone] = dayKey(); s.sniffs++;
    const f = hiddenFind(G.zone);
    PP.pops.push({at, t: G.t, icon: f.coins ? 'coin' : ITEMS[f.item].icon});
    setTimeoutGame(() => giveFind(f, at[0], at[1], pup), .5);
    persist();
  }, 1.1);
}
// nothing left to find, and nothing to lead her to
function nothingHere() {
  if (pup.key === 'grey') {
    const spot = nearestFree(pup.x - 6, pup.y);
    if (spot && outdoors()) { pup.mode = 'dig'; digAt([pup.x - 9, pup.y], false); return; }
    bubble('Yuuki wags at you. Nothing to dig in here.', witch.x, witch.y - 60, 2.6);
    return;
  }
  pup.dir = 'side'; pupLook('side_snuffle');
  setTimeoutGame(() => { if (pup.act === 'side_snuffle') { pup.act = null; pup.happy = .8; } }, 1.4);
  bubble(outdoors() ? 'Pika has sniffed everything here today. Very thoroughly.' : 'Pika sniffs the air politely. Nothing to find in here.', witch.x, witch.y - 60, 3);
}

// ------------------------------------------------------------------ in the cabin: the paw calls Pika over
function callPika() {
  if (G.busy || G.intro || !save) return;
  const m = mates.find(c => c.key === 'blonde');
  if (!m) return;
  if (m.fit || m.rub || m.bark || m.hop || m.held) { bubble('Pika is busy. Ask again in a moment.', witch.x, witch.y - 60, 2.4); return; }
  if (m.habit && m.habit.id === 'nap' && !m.plan.length && !m.path.length) { bubble('Pika is fast asleep. One paw twitches.', witch.x, witch.y - 60, 2.6); return; }
  if (m.plan.length || m.path.length) { m.plan = []; m.path = []; m.arrive = null; }   // on her way somewhere: she'll come to you instead
  mateHello(m, false);
  if (m.plan.length) bubble('Pika comes over, very properly, to see what you need.', witch.x, witch.y - 60, 2.6);
}

// ------------------------------------------------------------------ patting Pika, out and about
const _pupTapPP = pupTap;
pupTap = function (x, y) {
  if (_pupTapPP(x, y)) return true;
  if (!save || G.intro || pup.key !== 'blonde' || pup.moving || pup.mode !== 'follow') return false;
  if (Math.abs(x - pup.x) > 9 || y < pup.y - 21 + (pup.napping ? 6 : 0) || y > pup.y + 3) return false;
  if (pup.napping) { bubble('Pika is asleep, paws neatly crossed.', witch.x, witch.y - 60, 2.6); return true; }
  faceToward(witch, pup.x - witch.x, pup.y - witch.y);
  patBounce(pup);
  hearts.push({x: pup.x, y: pup.y - 26, t: G.t});
  bubble(oneOf(AWAKE), witch.x, witch.y - 60, 3, P.pets[pup.key].name);
  pup.dir = 'down'; pupLook(Math.random() < .5 ? 'down_paw' : 'down_poise');
  setTimeoutGame(() => { if (pup.act === 'down_paw' || pup.act === 'down_poise') pup.act = null; }, 2.2);
  return true;
};

// ------------------------------------------------------------------ arriving somewhere: whatever she was doing stops
const _zoneEnteredPP = zoneEntered;
zoneEntered = function (id) {
  _zoneEnteredPP(id);
  if (['dig', 'trail'].includes(pup.mode)) { pup.mode = 'follow'; pup.act = null; pup.hold = false; }
  PP.digging = null; PP.sniff = null; PP.clods = []; PP.pops = [];
  pup.speed = 0; pup.sniffing = false;
  pawLabel();
};

// ------------------------------------------------------------------ drawing: the hole, the dirt, the scent, the find, the bone
const _ranchItemsPP = ranchItems;
ranchItems = function (items, t) {
  _ranchItemsPP(items, t);
  const h = holeToday();
  if (h && !(PP.digging && PP.digging.zone === G.zone)) items.push([h[1] - 8, () => giftIcon('dig', h[0], h[1] + 3)]);
  if (PP.digging && PP.digging.zone === G.zone && !PP.digging.noHole) {
    const d = PP.digging, k = Math.min(1, (G.t - d.t) / 2.2), c = giftImg('dig');
    if (c) items.push([d.at[1] - 8, () => { ctx.globalAlpha = .35 + .65 * k; giftIcon('dig', d.at[0], d.at[1] + 3); ctx.globalAlpha = 1; }]);
  }
};
// a curl of scent: w light, g gold
const SCENT = ['..w', '.wg', 'wg.', 'wg.', '.wg', '..g'];
const _drawQuirkFxPP = drawQuirkFx;
drawQuirkFx = function (t) {
  _drawQuirkFxPP(t);
  const dt = G.dt || 0;
  if (PP.digging && pup.act === 'side_dig') {                // clods of earth, flung out behind her
    const back = PP.digging.flip ? -1 : 1;
    if (Math.random() < dt * 26) PP.clods.push({x: pup.x + back * 6, y: pup.y - 3, vx: back * (26 + Math.random() * 36), vy: -(40 + Math.random() * 40), t: 0,
      s: Math.random() < .6 ? 2 : 3, c: PP.digging.snow ? (Math.random() < .55 ? '#f4f8ff' : '#c9d6ee') : Math.random() < .55 ? '#5c3a26' : '#8a5a3a', snow: PP.digging.snow});
  }
  PP.clods = PP.clods.filter(p => (p.t += dt) < .75);
  for (const p of PP.clods) {
    p.x += p.vx * dt; p.vy += 160 * dt; p.y += p.vy * dt;
    ctx.globalAlpha = p.t > .55 ? (.75 - p.t) / .2 : 1;
    ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s - (p.s > 2 ? 1 : 0));
    if (p.s > 2) { ctx.fillStyle = p.snow ? '#9fb0d0' : '#3e2618'; ctx.fillRect(Math.round(p.x), Math.round(p.y) + p.s - 1, p.s, 1); }
  }
  ctx.globalAlpha = 1;
  if (PP.sniff && PP.sniff.zone === G.zone) {                 // her scent trail: a shimmering line of gold on the ground ahead of her, curls rising off it
    const pts = [], path = [[pup.x, pup.y]].concat(pup.path, PP.sniff.more ? PP.sniff.more() : [], [PP.sniff.at]);
    let carry = 8;                                           // start a little ahead of her nose
    for (let i = 0; i < path.length - 1; i++) {
      const [ax, ay] = path[i], [bx, by] = path[i + 1], len = Math.hypot(bx - ax, by - ay);
      for (; carry < len; carry += 6) pts.push([ax + (bx - ax) * carry / len, ay + (by - ay) * carry / len]);
      carry -= len;
    }
    const age = t - PP.sniff.t, grow = Math.min(pts.length, Math.floor(age * 30));   // it runs out ahead of her, then stays
    pts.slice(0, grow).forEach((p, i) => {
      const x = q(p[0]), y = q(p[1]), wave = Math.cos(i * .7 - age * 7);
      ctx.globalAlpha = .6 + .4 * Math.max(0, wave);         // a glint runs along it, toward the find
      dot(x, y + 1, '#c98e2c'); dot(x + 1, y + 1, '#c98e2c');
      dot(x, y, '#eeb446'); dot(x + 1, y, wave > .6 ? '#fffbe8' : '#f6cf6a');
      if (i % 4 === 2) {                                     // and a curl of scent lifts off now and then
        const k = ((age + i * .29) % 1.6) / 1.6, flip = (i >> 2) % 2;
        ctx.globalAlpha = k < .2 ? k / .2 : 1 - (k - .2) / .8;
        SCENT.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== '.') dot(x + (flip ? 2 - c : c) - 1, y - 9 + r - Math.round(k * 6), ch === 'w' ? '#fffbe8' : '#eeb446'); }));
      }
      ctx.globalAlpha = 1;
    });
  }
  if (pup.act === 'side_snuffle' || (pup.sniffing && pup.moving)) {     // little sniffs at her nose
    const nose = q(pup.x) + (pup.flip ? 9 : -10), ny = q(pup.y) - 3, ph = (t * 3.2) % 1;
    if (ph < .5) { ctx.globalAlpha = .8 * (1 - ph * 2); dot(nose + (pup.flip ? 1 : -1) * Math.round(ph * 6), ny - Math.round(ph * 4), '#ffffff'); ctx.globalAlpha = 1; }
  }
  PP.pops = PP.pops.filter(p => t - p.t < 1.1);
  for (const p of PP.pops) {                                 // the find, up out of the ground
    const k = (t - p.t) / 1.1, c = giftImg(p.icon) || null;
    drawSparkle(p.at[0], p.at[1] - 6 - k * 10, t, true);
    if (c) { ctx.globalAlpha = k > .7 ? (1 - k) / .3 : 1; ctx.drawImage(c, Math.round(p.at[0] - c.width / 2), Math.round(p.at[1] - c.height - k * 12)); ctx.globalAlpha = 1; }
  }
};
// the bone she dug up: in her mouth for a while, like the pink ball (a: Yuuki,
// whether she's in front or trotting along behind Pika)
const _drawPupBallPP = drawPupBall;
drawPupBall = function (fx, fy) {
  _drawPupBallPP(fx, fy);
  if (BALL.state !== 'mouth') drawBone(pup, fx, fy);
};
function drawBone(a, fx, fy) {
  if (PP.bone < G.t || a.key !== 'grey' || a.anim.startsWith('up') || a.napping || a.anim === 'side_dig') return;
  const c = giftImg('bone');
  if (!c) return;
  const n = P.pets[a.key].anims[a.anim].frames.length, top = frameTop(a.key, a.anim, a.fi % n);
  const cx = a.anim.startsWith('side') ? fx + (a.flip ? 4 : -4) : fx, cy = fy - P.feet[1] + top + 13;
  ctx.drawImage(c, Math.round(cx - c.width / 2), Math.round(cy - 3));
}
['bone', 'truffle', 'coin', 'dig'].forEach(giftImg);

// ------------------------------------------------------------------ tips, and ideas for the journal
TIPS.push(
  {key: 'pawdig', text: 'Something’s buried here. Tap the paw!', at: '#sniff',
   when: () => buriedToday() && G.done && G.t - G.enteredAt > 8 && idleFor(4), done: () => pupsOf().digs > 0},
  {key: 'pawsniff', text: 'Pika smells something. Tap the paw!', at: '#sniff',
   when: () => !buriedToday() && hiddenToday() && G.done && G.t - G.enteredAt > 8 && idleFor(4), done: () => pupsOf().sniffs > 0},
);
const _readyIdeasPP = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasPP();
  if (!save.rescued || !save.rescued.length) return out;
  const zone = outdoors() ? G.zone : 'home';
  if (buriedToday(zone)) out.push({key: 'pawdig:' + zone, icon: 'dig', text: 'Yuuki smells something buried', zone,
    at: null, plain: 'Tap the paw button and Yuuki will dig it up. There’s something buried in every place, once a day.'});
  if (hiddenToday(zone)) out.push({key: 'pawsniff:' + zone, icon: 'truffle', text: 'Pika’s nose is twitching', zone,
    at: null, plain: 'Tap the paw button and Pika will follow the scent (after Yuuki’s dug, if she’s found something too). Something’s hidden in every place, once a day.'});
  return out;
};
pawLabel();
