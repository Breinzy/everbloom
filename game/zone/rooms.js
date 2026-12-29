'use strict';
// Four more rooms on the farmhouse. Alec's been round with the tape measure: there's a door chalked
// on the wall wherever one could go, and she picks which he builds, when she's got the coins.
//
//   The bathroom       a big bath, and somebody muddy to put in it                      (roombath.js)
//   The playroom       balloons to keep up, with whoever's about                        (roomplay.js)
//   The dressing room  the clothes, and a studio: pictures to take, hang up and keep    (roomstudio.js)
//   The attic          a telescope, and shapes to find in the stars                     (roomstars.js)
//
// Each one's a place of its own, through its door, with room for her decorations. A few of the
// animals wander in every day, wherever there's somewhere nice to sit.
//
// save.rooms: {got: {room: day}, told: 1, …and what each of them keeps}
// The art: tools/art/world/rooms.py. Loaded after acrering.js and before decor.js.

const ROOMS = {
  bath: {t: 'The Bathroom', c: 1000, say: 'A big bath with feet on it, and hot water that nearly always works. Somebody’s muddy every day.', next: 'Tap the bath, and see who needs one.'},
  playroom: {t: 'The Playroom', c: 1800, say: 'A tent, a ball pit, and a tower for Queso to look down on everybody from. And balloons.', next: 'Tap the balloons, and don’t let one touch the floor.'},
  dressing: {t: 'The Dressing Room', c: 2400, say: 'Somewhere for all those hats. And a studio, for taking everybody’s picture in them.', next: 'Tap the camera, and get somebody to sit still.'},
  attic: {t: 'The Attic', c: 3200, say: 'There’s a telescope up there under a sheet. Hazel’s, I should think. It only wants a dust.', next: 'Tap the telescope, and have a look.'},
};
const ROOM_IDS = Object.keys(ROOMS), ROOM_FROM = 4;                         // how many she's rescued before he gets his chalk out
// where each one's door goes in the farmhouse: the picture's corner, and which wall
const ROOM_DOOR = {bath: {side: 'left', y: 318}, dressing: {side: 'right', y: 319}, playroom: {side: 'right', y: 141}, attic: {side: 'up', x: 176, y: 196}};
const HSE = {j: null, img: null, sheet: null, key: null, pics: {}, pals: {}, build: null, taps: {}, enter: {}, draw: {}, use: {}, idea: {}, who: {}, pal: {}};
const roomS = () => { const r = save.rooms || (save.rooms = {}); r.got = r.got || {}; return r; };
const roomMine = k => !!(save && save.rooms && save.rooms.got && save.rooms.got[k]);
const roomsOpen = () => !!save && !G.intro && save.rescued.length >= ROOM_FROM;
const inRoom = () => !!ROOMS[G.zone];
artSheet('rooms', ['wild/rooms.png', 'wild/rooms.json'], (i, j) => {
  HSE.sheet = SHEETS.push(i) - 1; HSE.img = i; HSE.j = j; HSE.key = null;
  if (typeof save !== 'undefined' && save && G.zone === 'cabin' && !G.intro) { roomDoors(); useZone('cabin'); }
});
for (const id of ROOM_IDS) AMB_PLACES[id] = {indoor: true};

// ------------------------------------------------------------------ the doors
function roomDoors() {
  const zs = zones.cabin;
  if (!zs || !HSE.j || !save) return;
  const on = roomsOpen(), key = [on, ...ROOM_IDS.filter(roomMine)].join();
  if (key === HSE.key && zs.roomKey === key) return;
  HSE.key = zs.roomKey = key;
  for (const n in HSE.j) zs.Z.sprites[n] = HSE.j[n].concat(HSE.sheet);
  if (typeof dcLift === 'function') dcLift('cabin');
  zs.props = zs.props.filter(p => !p.room);
  zs.Z.exits = zs.Z.exits.filter(e => !ROOMS[e.to]); zs.Z.spots = zs.Z.spots.filter(s => !s.room);
  const clear = [];
  for (const id of ROOM_IDS) {
    const mine = roomMine(id), D = ROOM_DOOR[id], up = D.side === 'up', left = D.side === 'left';
    if (!mine && !on) continue;
    const n = (mine ? 'way_' : 'plan_') + id, [, , w, h] = HSE.j[n], x = up ? D.x : left ? 0 : 195 - w, mid = D.y + 18;
    zs.props.push({sprite: n, x, y: D.y, base: up ? D.y + h : 2, alpha: 1, room: id});
    const stand = up ? [182, 268] : [left ? 24 : 171, mid], face = up ? 'up' : left ? 'left' : 'right', at = up ? [182, 236] : [left ? 13 : 182, mid - 2];
    if (!mine) { zs.Z.spots.push({id: 'plan_' + id, room: id, at, r: up ? 20 : 15, stand, face, text: 'One of Alec’s plans.'}); continue; }
    zs.Z.entries[id] = {witch: up ? [182, 270] : [left ? 24 : 171, mid], pup: up ? [164, 274] : [left ? 40 : 155, mid + 8], dir: up ? 'down' : 'side', flip: left};
    if (up) { zs.Z.spots.push({id: 'way_' + id, room: id, at, r: 20, stand, face, go: {to: id, entry: 'door'}, text: ROOMS[id].t}); clear.push([172, 250, 192, 276]); continue; }
    zs.Z.exits.push({box: left ? [0, D.y + 5, 7, D.y + 29] : [188, D.y + 5, 195, D.y + 29], to: id, entry: 'door', name: ROOMS[id].t});
    zs.Z.spots.push({id: 'way_' + id, room: id, at, r: 15, stand: [left ? 4 : 191, mid], face, go: {to: id, entry: 'door'}, text: ROOMS[id].t});
    clear.push(left ? [0, D.y + 2, 34, D.y + 34] : [161, D.y + 2, 195, D.y + 34]);
    for (const g of [zs.solid, zs.free0]) if (g) for (let gy = Math.floor((D.y + 5) / zs.C); gy * zs.C < D.y + 29; gy++) for (let gx = 0; gx * zs.C < 12; gx++) g[gy * zs.GW + (left ? gx : zs.GW - 1 - gx)] = 0;
  }
  if (typeof dcLay === 'function' && DC.j) { if (clear.length) dcMakeWay('cabin', clear); dcLay('cabin'); }
}
const _useZoneRM = useZone;
useZone = function (id) {
  if (id === 'cabin') roomDoors();
  if (ROOMS[id]) roomLay(id);
  _useZoneRM(id);
  if (ROOMS[id] && HSE.enter[id]) HSE.enter[id]();
};
function roomLay(id) {
  const zs = zones[id];
  if (!zs) return;
  if (HSE.j) for (const n in HSE.j) zs.Z.sprites[n] = HSE.j[n].concat(HSE.sheet);
  if (typeof dcLay === 'function') dcLay(id);
}

// ------------------------------------------------------------------ Alec's plans
function roomPic(id, w = 195, h = 126) {                                     // a look at it: the real thing
  if (HSE.pics[id]) return HSE.pics[id];
  const zs = zones[id];
  if (!zs || !zs.atlas) return '';
  const c = document.createElement('canvas'); c.width = w - 12; c.height = h;
  const g = c.getContext('2d'), top = 32;
  g.drawImage(zs.ground, 6, top, w - 12, h, 0, 0, w - 12, h);
  for (const p of zs.Z.props.slice().sort((a, b) => a.base - b.base)) { const r = zs.Z.sprites[p.sprite]; if (r) g.drawImage(zs.atlas, r[0], r[1], r[2], r[3], p.x - 6, p.y - top, r[2], r[3]); }
  return (HSE.pics[id] = c.toDataURL());
}
function openPlans(id) {
  const have = save.coins || 0, left = ROOM_IDS.filter(k => !roomMine(k));
  if (!left.includes(id)) id = left[0];
  if (!id) return;
  const R = ROOMS[id], short = R.c - have;
  openSheet('plans', 'Alec’s plans', 'room_' + id, (left.length > 1 ? `<div class="tabs rmtabs">${left.map(k => `<button type="button" class="tabbtn${k === id ? ' on' : ''}" data-plan="${k}" aria-label="${ROOMS[k].t}">${fitImg('room_' + k, 28, 26)}</button>`).join('')}</div>` : '') +
    `<img class="plotpic" src="${roomPic(id)}" alt=""><h3 class="rmname">${R.t}</h3><p>${R.say}</p>` +
    `<div class="row plotrow"><button type="button" class="btn ghost" data-no>Not yet</button><button type="button" class="btn" data-buy${short > 0 ? ' disabled' : ''}>${img('coin', .4)} ${R.c.toLocaleString('en-GB')}</button></div>` +
    (short > 0 ? `<p class="uses plotshort">${short.toLocaleString('en-GB')} more coins, and he’ll get his drill out.</p>` : ''));
  const B = $('#sheet-body');
  B.querySelectorAll('[data-plan]').forEach(b => b.addEventListener('click', () => { lfFx('tick'); openPlans(b.dataset.plan); }));
  B.querySelector('[data-no]').addEventListener('click', () => closeSheet());
  B.querySelector('[data-buy]').addEventListener('click', () => roomBuy(id));
}
document.head.insertAdjacentHTML('beforeend', `<style>
#sheet-body .rmtabs .tabbtn { display: inline-flex; align-items: center; justify-content: center; padding: 6px 0; } #sheet-body .rmname { margin: 2px 0 4px; } #sheet-body .rmname + p { margin-bottom: 10px; }
</style>`);
function roomBuy(id) {
  if (roomMine(id) || (save.coins || 0) < ROOMS[id].c || HSE.build || G.zone !== 'cabin') return;
  together(() => { coins(-ROOMS[id].c); roomS().got[id] = dayKey(); });      // (hers from this moment, whatever happens to the show)
  closeSheet(); lfFx('coins');
  const D = ROOM_DOOR[id], mid = D.side === 'up' ? [182, 232] : [D.side === 'left' ? 10 : 185, D.y + 17];
  HSE.build = {id, t: G.t}; G.busy = true; G.camFocus = [97, clamp(mid[1], 150, 300)];
  witch.path = []; witch.arrive = null; faceToward(witch, mid[0] - witch.x, mid[1] - witch.y);
  const own = G.zone;
  for (let i = 0; i < 7; i++) setTimeoutGame(() => {                       // Alec, a hammer, and a lot of plaster
    if (G.zone !== own) return;
    lfFx('knock', {k: .5 + Math.random() * .4}); if (i % 3 === 1) lfFx('creak', {k: .5});
    for (let j = 0; j < 7; j++) acreDust(mid[0] + Math.random() * 30 - 15, mid[1] + Math.random() * 36 - 18, j % 3 ? '#fff6e8' : '#e6cfae');
    if (i === 4) { const at = [witch.x, witch.y]; useZone('cabin'); G.busy = true; [witch.x, witch.y] = at; }
  }, .5 + i * .3);
  setTimeoutGame(() => {
    if (sfxOn()) FX.jingle('home');
    if (G.zone === own) for (let i = 0; i < 24; i++) petals.push({x: mid[0] + Math.random() * 70 - 35, y: mid[1] - 40 + Math.random() * 30, y0: mid[1] + 10 + Math.random() * 30, t: 0, rest: 0, ph: Math.random() * 6.28, vy: 14 + Math.random() * 12, c: oneOf(['#ffd9e8', '#fff3b0', '#d8e8ff', '#ffffff'])});
  }, 2.9);
  setTimeoutGame(() => {
    HSE.build = null; G.busy = false; G.camFocus = null;
    toast(`${ROOMS[id].t} is ready!`, ROOMS[id].next, 'room_' + id);
  }, 4);
}

// ------------------------------------------------------------------ taps
const _cabinTapRM = cabinTap;
cabinTap = function (x, y) {
  if (_cabinTapRM(x, y)) return true;
  if (G.fade || G.busy || modal()) return false;
  if (G.zone === 'cabin') {
    const s = spotAt(x, y);
    if (!s || !s.room || s.go) return false;
    return !!walkTo(s.stand[0], s.stand[1], () => { lookAt({...s, text: null, face: s.face, plans: 1}); });
  }
  if (!inRoom()) return false;
  const p = roomPalAt(x, y);
  if (p) { roomPalTap(p); return true; }
  return !!(HSE.taps[G.zone] && HSE.taps[G.zone](x, y));
};
const _lookAtRM = lookAt;
lookAt = function (s) {
  if (s.room && !s.go && G.zone === 'cabin') { if (s.face === 'up') witch.dir = 'up'; else { witch.dir = 'side'; witch.flip = s.face === 'right'; } openPlans(s.room); return; }
  if (inRoom() && HSE.use[s.id]) { faceToward(witch, s.at[0] - witch.x, s.at[1] - 10 - witch.y); if (HSE.use[s.id](s) !== false) return; }
  _lookAtRM(s);
};

// ------------------------------------------------------------------ who's wandered in
// where there's somewhere nice to sit: [x, how far down]
const ROOM_SEATS = {
  bath: [[150, 246], [40, 214], [150, 148]],
  playroom: [[36, 121], [144, 238], [100, 128], [74, 226], [166, 206]],
  dressing: [[32, 238], [150, 132], [98, 142], [160, 262]],
  attic: [[38, 228], [62, 230], [124, 186], [164, 108]],
};
const ROOM_ON = {playroom: {0: 119, 1: 256.5}, dressing: {0: 246.5}, attic: {0: 244.5, 1: 244.6}};      // (in the tent, in the balls, on a cushion: in front of what they're sat on)
function roomPals(id = G.zone) {
  const key = dayKey() + save.rescued.length + (HSE.who[id] ? HSE.who[id]().join() : '');
  if (HSE.pals[id] && HSE.pals[id].key === key) return HSE.pals[id].list;
  const r = famRng(hashStr('pals:' + id + key)), first = HSE.who[id] ? HSE.who[id]() : [], ids = first.concat( dressFolk().filter(k => !PETS[k] && !['axolotl', 'stag'].includes(k)).map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(e => e[1]).filter(k => !first.includes(k))), seats = ROOM_SEATS[id] || [];
  const list = ids.slice(0, Math.min(seats.length, 3 + (id === 'playroom'))).map((k, i) => ({id: k, x: seats[i][0], y: seats[i][1], base: (ROOM_ON[id] || {})[i] || seats[i][1], ph: r() * 6, joy: 0}));
  HSE.pals[id] = {key, list};
  return list;
}
const roomArt = () => fieldArt(Z) && mfArt(Z) && ringArt() && (typeof famArt !== 'function' || famArt(Z));
function roomPalAt(x, y) { return roomArt() && roomPals().find(p => !(MG) && Math.abs(x - p.x) < 11 && y > p.y - 24 && y < p.y + 3); }
const PAL_SAY = {
  bath: n => [`${n} has come for the warm floor.`, `${n} isn’t dirty. ${n} would like that noted.`, `${n} keeps looking at the taps.`],
  playroom: n => [`${n} got here first, so this bit’s taken.`, `${n} has been in here all morning.`, `${n} would like a go on everything.`],
  dressing: n => [`${n} is waiting to be told how nice that looks.`, `${n} has tried on the pouffe. It doesn’t fit.`, `${n} thinks the blue one.`],
  attic: n => [`${n} is counting them. ${n} has got to four.`, `${n} likes it up here. It’s quiet.`, `${n} saw a shooting star. It might have been a moth.`],
};
function roomPalTap(p) {
  if (HSE.pal[G.zone] && HSE.pal[G.zone](p)) return;
  const go = () => {
    faceToward(witch, p.x - witch.x, p.y - witch.y);
    p.joy = G.t + 1.6; hearts.push({x: p.x, y: p.y - 26, t: G.t}); lfFx('hearts');
    bubble(oneOf(PAL_SAY[G.zone](cap(ringName(p.id)))), p.x, p.y - 30, 3);
  };
  const n = nearestFree(p.x + (witch.x < p.x ? -16 : 16), p.y + 4) || nearestFree(p.x, p.y + 10);
  if (!n || Math.hypot(witch.x - p.x, witch.y - p.y) < 34 || !walkTo(n[0], n[1], go)) go();
}
const _packItemsRM = packItems;
packItems = function (items, t) {
  _packItemsRM(items, t);
  if (!inRoom() || !save) return;
  if (roomArt() && !(MG && HSE.alone)) for (const p of roomPals()) {
    items.push([p.base, () => {
      const S = p.S || (p.S = {gait: ringGait(p.id), run: 0});
      if (HSE.pal.draw && HSE.pal.draw(p, t)) return;
      ringBeast(p.id, S, p.x, p.y, t + p.ph, {still: true, joy: t < p.joy});
    }]);
  }
  if (HSE.draw[G.zone]) HSE.draw[G.zone](items, t);
};

// ------------------------------------------------------------------ getting about: they're all part of the house
const _pairOKRM = pairOK;
pairOK = function (a, b) { const k = ROOMS[a] ? a : ROOMS[b] ? b : null; return k ? roomMine(k) : _pairOKRM(a, b); };
for (const id of ROOM_IDS) AREA_IDEA[id] = [`See ${lc(ROOMS[id].t)}`, 'Through its new door, in the farmhouse.'];
newIdeas = (was => () => {
  const out = was();
  if (!roomsOpen() || !zones.cabin || !nxReach('cabin')) return out;
  const k = ROOM_IDS.find(k => !roomMine(k)), D = k && ROOM_DOOR[k];
  if (k && ((save.coins || 0) >= ROOMS[k].c || !roomS().told)) out.push({key: 'room:' + k, icon: 'room_' + k, text: (save.coins || 0) >= ROOMS[k].c ? `Build ${lc(ROOMS[k].t)}` : 'See what Alec’s chalked on the walls', zone: 'cabin',
    at: D.side === 'up' ? [182, 236] : [D.side === 'left' ? 13 : 182, D.y + 16], plain: (save.coins || 0) >= ROOMS[k].c ? `It’s ${ROOMS[k].c.toLocaleString('en-GB')} coins, and you’ve got them. Tap its blue plan, by the farmhouse wall.` : 'There are four doors chalked on the farmhouse walls, with a blue plan by each. Tap one to see what he’s up to.'});
  return out;
})(newIdeas);

// something to do in each of them, a different one first each day, and ahead of the watering
readyIdeas = (was => () => {
  const out = was();
  if (!save || !HSE.j || !zones.cabin || !nxReach('cabin')) return out;
  const mine = ROOM_IDS.filter(k => roomMine(k) && HSE.idea[k]).map(k => { const o = HSE.idea[k](); return o && {key: 'room:' + k, zone: k, icon: 'room_' + k, ...o}; }).filter(Boolean);
  if (!mine.length) return out;
  const day = dressDay(), first = mine.splice(day % mine.length, 1), i = out.findIndex(o => /^(dry|pet:|feed:|plant)/.test(o.key));
  out.splice(i < 0 ? out.length : i, 0, ...first, ...mine);
  return out;
})(readyIdeas);

// ------------------------------------------------------------------ somebody, on a little canvas of their own: 64 across, stood at (32, 58), with nothing on their head
const HSE_PIX = new Map(), HX_ = 32, HY_ = 58;
function roomPix(id, look = 'open', i = 0) {
  const key = id + look + i + (PETS[id] ? '' : dressPic(id));
  let c = HSE_PIX.get(key);
  if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d', {willReadFrequently: true});
  if (PETS[id]) g.drawImage(petFrame(id, look === 'joy' ? 'down_happy' : 'down_idle', i), HX_ - P.feet[0], HY_ - P.feet[1]);
  else {
    const r = Z.sprites[dressPic(id).replace(/open$/, look)] || Z.sprites[dressPic(id)];
    if (!r) return c;                                                        // (not in yet: ask again)
    g.drawImage(r[4] !== undefined ? SHEETS[r[4]] : atlas, r[0], r[1], r[2], r[3], Math.round(HX_ - r[2] / 2), HY_ - r[3] + 1, r[2], r[3]);
  }
  if (HSE_PIX.size > 90) HSE_PIX.clear();
  HSE_PIX.set(key, c);
  return c;
}
const hsArt = (n, x, y, k = 1) => { const r = HSE.j && HSE.j[n]; if (r) ctx.drawImage(HSE.img, r[0], r[1], r[2], r[3], q(x), q(y), r[2] * k, r[3] * k); };        // from its top left corner
// the panel of a game in here: its picture, a number, how far along, and a word
function roomMeter(icon, n, frac, note) {
  acMeter(icon, n, clamp(frac, 0, 1), note);
  const im = $('#ac-meter span');
  if (im && im.dataset.k !== icon) { im.dataset.k = icon; im.innerHTML = fitImg(icon, 28, 26); }
}

// the first time she's in and there's chalk on the walls
function roomTick() {
  if (G.zone !== 'cabin' || !roomsOpen() || roomS().told || modal() || G.busy || G.fade || G.scene || MG || G.t - (G.enteredAt || 0) < 2.6) return;
  roomS().told = 1; persist();
  toast('Alec’s been drawing on the walls', 'There’s room for four more, he says. Tap one of the blue plans.', 'room_attic');
}
const _farmTickRM = farmTick;
farmTick = function (dt) { _farmTickRM(dt); if (save && !G.intro) roomTick(); };
