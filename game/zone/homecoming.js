'use strict';
// Coming home: a little scene after every rescue.
//
// Her present's opened (the card), and the picture cuts to the ranch: a bare patch
// of ground, her and the pups, and the friend she's just helped. Up pops its home, in
// it hops, and it's happy. And there she stays: she's home, standing beside it, with the
// rest of the ranch to potter about in. (The goat kid's home is Nora's paddock, so that
// one ends in town.) Seven seconds or so; a tap moves it along.
//
// The ranch starts out with no homes at all, only the bare patches where Hazel's used to
// stand: each one goes up as its friend arrives.
//
// Some need more than a hutch: a grotto, a lily pond, a sunny grove, a frost pool. If
// there isn't one, the woods make room: the trees go, one after another, and there it is,
// for nothing. The same when somebody new would like to live here, or the barnyard's
// full: the next time she's home, the woods see to it.
//
// Everything's saved before the scene begins; closed halfway, it's home all the same.
//
// save.squeeze: the id of one of her own, on its way home to a barnyard that was full
// Loaded after pika.js; shares the page's globals.

let nameFirst = (k, then) => then();                                       // she gives it a name first (names.js)
let afterHome = () => {};                                               // what comes next (leafpost.js, roam.js)
const HC = {k: null, t0: 0, q: [], back: null, a: null, build: null, woods: null, puffs: [], done: false};

// ------------------------------------------------------------------ whose home is which, and how each of them gets there
const HOME_OF = {home_den: 'fox', home_hutch: 'bunny', home_hedgehog: 'hedgehog', shelter: 'fawn', home_perch: 'redpanda', home_owl: 'owl'};
const HOME_SPOT = {den: 'fox', hutch: 'bunny', hedgehog_house: 'hedgehog', shelter: 'fawn', perch: 'redpanda', owlbox: 'owl'};
const HOMING = {
  fox: {prop: 'home_den', at: () => [ZH().basket[0] + 11, ZH().basket[1] + 1], look: 'fox', voice: 'yap', line: 'It turned around three times and laid down.'},
  bunny: {prop: 'home_hutch', at: () => ZH().homes.bunny, look: 'bunny', line: 'A hutch with soft hay. There’s already a carrot hidden in it.'},
  hedgehog: {prop: 'home_hedgehog', at: () => ZH().homes.hedgehog, look: 'hog', line: 'A heap of leaves, with a door exactly one hedgehog wide.'},
  fawn: {prop: 'shelter', at: () => FAWN_HOME, look: 'fawn', voice: 'huff', line: 'Fresh straw, and a view of everybody.'},
  owl: {prop: 'home_owl', at: () => OWL_ROOF, look: 'owl', fly: ['owl_fly0', 'owl_fly1'], voice: 'hoot', line: 'A box up high, somewhere quiet. It sang the whole way.', depth: 475.5},
  redpanda: {prop: 'home_perch', at: () => ZH().homes.redpanda, look: 'panda', line: 'A hammock of its own, up where it can see everything.', depth: 443, jump: 30},
  otter: {at: () => [POND_LOOP[0], POND_LOOP[1] + 4], look: 'otter', splash: true, line: 'A whole pond, and not one log in it.'},
  goat: {zone: 'town', at: () => { const [x0, y0, x1, y1] = zones.town.Z.goatPen; return [(x0 + x1) / 2, y1 - 26]; }, look: 'goat', voice: 'bleat', title: 'Pip is home', jump: 14,
    line: 'Nora was at the gate before you were. So was Pip’s lunch.'},
  batpup: {look: 'bat', fly: ['bat_fly_up', 'bat_fly_mid', 'bat_fly_down', 'bat_fly_mid'], joy: 'bat_hang_joy', line: 'Cool, and dark, and just the right sort of ceiling.'},
  mole: {look: 'mole', run: ['mole_run_0', 'mole_run_1'], line: 'Soft earth, as far as it can dig.'},
  axolotl: {look: 'axo', splash: true, joy: 'axo_float_joy', line: 'A pond of its own, full to the brim.'},
  tortoise: {look: 'tort', run: ['tort_walk_0', 'tort_walk_1'], line: 'Warm sand, and the sun all day long.'},
  snowleopard: {look: 'leo', run: ['leo_run_0', 'leo_run_1'], line: 'Snow that never melts. It’s pounced on it already.'},
};
const homeUp = k => !!save && save.rescued.includes(k) && !(HC.k === k && !HC.up);

// ------------------------------------------------------------------ the ranch, with only the homes that have somebody in them
const _homeLayersHC = homeLayers;
homeLayers = function (zs) {
  _homeLayersHC(zs);
  const Zh = zs.Z, out = p => HOME_OF[p.sprite] && !homeUp(HOME_OF[p.sprite]);
  if (!zs.props.some(out)) return;
  for (const p of zs.props) {
    if (!out(p)) continue;
    const [, , w] = Zh.sprites[p.sprite], C = zs.C;                        // nothing there to walk into, either
    for (let gy = Math.floor((p.base - 14) / C); gy <= Math.floor((p.base + 5) / C); gy++) for (let gx = Math.floor(p.x / C); gx <= Math.floor((p.x + w) / C); gx++) {
      const mx = (gx + .5) * C;
      if (mx > p.x + 1 && mx < p.x + w - 3) zs.solid[gy * zs.GW + gx] = 0;
    }
  }
  zs.props = zs.props.filter(p => !out(p));
};
const _lookAtHC = lookAt;
lookAt = function (s) {
  if (G.zone === 'home' && HOME_SPOT[s.id] && save && !save.rescued.includes(HOME_SPOT[s.id])) {
    say(s.id === 'shelter' ? 'A quiet corner of the paddock, with nobody in it yet.' : 'A bare patch, where one of Hazel’s animal houses used to stand. Somebody small could live here again.', 3.6);
    return;
  }
  _lookAtHC(s);
};

// ------------------------------------------------------------------ the woods make room
const mineKindsLeft = () => [...new Set(Object.keys(MINE_HAB).filter(k => !save.rescued.includes(k)).map(k => MINE_HAB[k]))].filter(kind => !builtKinds().has(kind));
const freePatches = () => Object.keys(Z_home().patches).filter(k => !save.habitats[k]);
// a patch joined to the ranch, the first in line, for one more home of this kind. One's
// always kept back for each friend in the mine who'll need a place of its own.
const patchFor = kind => freePatches().length > mineKindsLeft().filter(k => k !== kind).length
  ? freePatches().filter(openTo).sort((a, b) => Z_home().patches[a].order - Z_home().patches[b].order)[0] || null : null;
const roomFor = kind => builtKinds().has(kind) ? null : patchFor(kind);
function openWoods(kind, patch) {
  if (!patch) return null;
  save.habitats[patch] = kind; save.habOrder.push(patch);
  save.bag.wood = (save.bag.wood || 0) + WOOD;
  persist();
  loadLayer(kind);
  return patch;
}
const makeRoom = k => openWoods(MINE_HAB[k], MINE_HAB[k] && roomFor(MINE_HAB[k]));

// ------------------------------------------------------------------ somebody new, and nowhere for it to live
// the kinds of home in the order the newcomers bring them, when nobody's been spotted at the woods' edge
const NC_ORDER = ['glade', 'pups', 'paddock', 'pond', 'sunny', 'frost'];
function whoNeedsRoom(any) {
  if (!any && (learning() || save.ncDay === storyKey())) return null;                         // not till the first fire, and one a day
  if (NC_KEYS.some(canCome)) return null;                                                     // there's a space for somebody already
  return NC_KEYS.filter(w => !save.nc[w] && ncReady(w) && patchFor(NC[w].kind))
    .sort((a, b) => (save.glimpsed[b] || 0) - (save.glimpsed[a] || 0) || NC_ORDER.indexOf(NC[a].kind) - NC_ORDER.indexOf(NC[b].kind))[0] || null;
}
const aThe = n => (/^[aeiou]/i.test(n) ? 'An ' : 'A ') + lc(n);
const MOVED_IN = {
  glade: 'Ferns, toadstools, and a hollow log to hide in.', pups: 'A yard, a tunnel, and nobody to say no.', paddock: 'Sweet grass, and a fence to lean on.',
  pond: 'Lily pads, reeds, and its very own jetty.', sunny: 'Warm sand, and the sun all day long.', frost: 'Snow that never melts. It went straight in.'};
function newcomerComes(w, at) {
  const N = NC[w], kind = N.kind, patch = at && !save.habitats[at] && openTo(at) && patchFor(kind) ? at : patchFor(kind);
  if (!patch) return;
  save.nc[w] = {stage: 'home', day: storyKey()}; save.ncOrder.push(w); save.ncDay = storyKey();
  trustOf(w).pts += 2;
  openWoods(kind, patch);
  if (G.visitor) G.visitor.gone = true;
  homecoming(w, patch, {kind, slot: () => slotOf(w), look: `nf_${w}`, joy: w === 'capybara' ? 'nf_capybara_bath_joy' : null, splash: kind === 'pond',
    voice: kind === 'pups' ? 'yap' : kind === 'paddock' ? 'bleat' : null, title: `${aThe(N.name)} has moved in`, line: `${MOVED_IN[kind]} The woods made room.`});
}
// one of her own, coming home to a barnyard that's full (field.js): the paddock's the overflow
function kinComes(K) {
  const patch = roomFor('paddock');
  delete save.squeeze; delete K.came;
  if (!patch) { persist(); return; }
  openWoods('paddock', patch);
  homecoming('kin:' + K.id, patch, {kind: 'paddock', slot: () => { const c = Z_home().patches[patch].centre; return {x: c[0], base: c[1]}; }, settle: () => kinPos(K).slice(0, 2), look: `coat_${K.kind}_${K.coat}`,
    title: `${K.name} is home`, line: 'The barnyard was full, so the woods made room for a paddock.'});
}
// the moment for it: she's home, and standing about, and nothing else is going on
let hcEnd = -99;
function lateRoom() {
  if (HC.k || HC.next || G.zone !== 'home' || modal() || uiOn('#toast') || G.t - G.enteredAt < 2.5) return;
  const k = mineFriends().find(m => !builtKinds().has(MINE_HAB[m]) && roomFor(MINE_HAB[m]));    // a game from before, with one of them still waiting in the cabin
  if (k) { homecoming(k, makeRoom(k)); return; }
  if (HC.soon) { if (G.t < HC.soon.at || witch.path.length) return; const s = HC.soon; HC.soon = null; if (whoNeedsRoom() === s.w) newcomerComes(s.w, s.patch); return; }
  if (!quiet() || !idleNow()) return;
  if (save.squeeze) { const K = kinAll().find(K => String(K.id) === String(save.squeeze)); if (K && K.where === 'barn') { kinComes(K); return; } delete save.squeeze; }
  if (G.t - hcEnd < 75 || !dmAwake() || G.way || !lull(8)) return;        // never one on top of another, nor on her way to somebody, nor right after something else (it'd look like the reason)
  const w = whoNeedsRoom();
  if (w) newcomerComes(w);
}

// ------------------------------------------------------------------ after the card: off home
// who the card on screen is for, before anything else tidies it away
const cardFor = () => G.giftNC === 'mine' ? MFC.card : G.giftNC === 'brook' ? BRK.card : G.giftNC ? null : G.giftFor || null;
$('#gift-ok').addEventListener('click', () => {
  const k = uiOn('#gift') ? cardFor() : null;
  HC.next = k && HOMING[k] ? k : null;
  if (!HC.next) return;
  HC.room = MINE_HAB[k] ? makeRoom(k) : null;
  if (MINE_HAB[k] && !HC.room && !builtKinds().has(MINE_HAB[k])) HC.next = null;   // not a patch left: it waits in the cabin till there is one
}, true);
$('#gift-ok').addEventListener('click', () => {                          // (last of all: every other hand on this button's had its turn)
  if (!HC.next) return;
  const k = HC.next;
  HC.next = null;
  hideToast();
  homecoming(k, HC.room);
});

function homecoming(k, patch, H = HOMING[k]) {
  const kind = H.kind || MINE_HAB[k];
  Object.assign(HC, {k, H, patch, kind, up: false, t0: G.t, q: [], puffs: [], a: null, build: null, woods: null, ending: false, seen: false});
  homing = k;
  if (patch) hideHab = patch;
  G.scene = true; G.busy = true;
  witch.path = []; witch.arrive = null;
  show('#bubble', false); hideHint(); closeSheet(); show('#goal', false);
  $('#stage').classList.add('scene');
  $('#scene').className = 'dark';
  $('#scene-t').textContent = H.title || `The ${lc(ANIMALS[k].name)} is home`;
  $('#scene-l').textContent = H.line;
  const ready = Promise.all([kind ? loadLayer(kind) : 0, new Promise(ok => setTimeout(ok, 420))]);
  let went = false;
  const go = () => { if (!went && HC.k === k) { went = true; sceneSet(); } };
  ready.then(go, go);
  setTimeoutGame(go, 4);                                                  // (never stuck in the dark)
}
const hcAt = (secs, f) => HC.q.push({at: G.t + secs, f});
// room to stand beside a spot, in the open
function besideHome([x, y], list) {
  for (const [dx, dy] of list) { const px = x + dx, py = y + dy; if (free(px, py) && free(px - 6, py) && free(px + 6, py) && free(px, py + 4)) return [px, py]; }
  return nearestFree(x + list[0][0], y + list[0][1]) || [x, y + 40];
}
function sceneSet() {
  const k = HC.k, H = HC.H, zone = H.zone || 'home';
  HC.back = {zone: G.zone, both: tag.on};                                 // where she'd been
  reelIn(true);
  useZone(zone);
  if (zone === 'town') placeFolk();
  fawnArt(Z); owlArt(Z); brookArt(Z); mfArt(Z);
  let home, stand, look;
  const P = HC.patch && Z.patches[HC.patch];
  if (HC.kind) {
    const s = H.slot ? H.slot() : slotFor(k);
    if (!s) { sceneEnd(true); return; }
    home = [s.x, s.base]; HC.slot = s;
    if (P) {                                                             // at the very edge of the trees, on whichever side's open
      const [cx, cy] = P.centre, open = (x, y) => [-20, -8, 8, 20].every(d => free(x + d, y) && free(x + d, y + 7)) && free(x, y - 8);
      stand = P.stand.slice();
      search: for (let r = 50; r < 250; r += 7) for (let i = 0; i < 28; i++) {
        const a = i * Math.PI / 14, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (open(x, y)) { stand = [x, y]; break search; }
      }
      look = [stand[0] + clamp(cx - stand[0], -62, 62), stand[1] + clamp(cy - stand[1], -86, 86) + 8];
    } else {
      stand = BY_HOME(home);
      look = [(home[0] + stand[0]) / 2, (home[1] + stand[1]) / 2 - 14];
    }
  } else {
    home = H.at();
    const foot = H.prop ? [home[0], (Z.props.find(p => p.sprite === H.prop) || {base: home[1]}).base] : home;
    const side = home[0] > 489 ? -1 : 1;
    stand = k === 'goat' ? [494, 206] : k === 'otter' ? besideHome([640, 492], [[0, 0], [-8, 4], [6, 6], [-4, 12]])
      : besideHome(foot, (foot[1] > 540 ? [[44 * side, 4], [-44 * side, 4]] : []).concat([[40 * side, 20], [-40 * side, 20], [46 * side, 10], [-46 * side, 10], [30 * side, 32], [0, 40]]));
    look = [(home[0] + stand[0]) / 2, (foot[1] + stand[1]) / 2 - 26];
  }
  HC.home = home;
  const flip = home[0] > stand[0];
  Object.assign(witch, {x: stand[0], y: stand[1], path: [], arrive: null, v: 0, moving: false, trail: [], still: 1});
  { const [tx, ty] = P ? P.centre : home; faceToward(witch, tx - stand[0], ty - stand[1]); }
  tag.on = true;                                                         // both of them, wherever they'd got to
  const back = flip ? -1 : 1, [by, by2] = k === 'goat' ? [[477, 210], [461, 214]] : [nearestFree(stand[0] + 18 * back, stand[1] + 4), nearestFree(stand[0] + 36 * back, stand[1] + 7)];
  for (const [a, p] of [[pup, by], [tag, by2]]) if (p) Object.assign(a, {x: p[0], y: p[1], path: [], v: 0, dir: 'side', flip, moving: false, still: 1});
  HC.pin = [[pup, by], [tag, by2]].filter(e => e[1]);                    // good girls: they sit, and watch
  // the friend, just in front of her, not quite sure yet
  const [sx, sy] = nearestFree(stand[0] + (flip ? 14 : -14), stand[1] + 5) || stand;
  HC.a = {x: sx, y: sy, from: [sx, sy], flip, t: 0, state: 'wait'};
  HC.look = look;
  zoomTo(P ? 1 : 1.5, true);
  G.camFocus = look; updateCamera(0, true);
  $('#scene').className = 'on';
  if (P) sceneWoods(P); else if (H.prop) sceneBuild(1.0); else sceneGo(1.1);
}
const BY_HOME = h => besideHome(h, [[34, 12], [-34, 12], [44, 8], [-44, 8], [30, 24], [-30, 24], [0, 30]]);
// where one of the mine's friends will live, in the first patch of its kind
function slotFor(k) {
  const kind = MINE_HAB[k], patch = save.habOrder.find(p => save.habitats[p] === kind), L = LAYERS[kind];
  const s = patch && L && L.data && L.data.patches[patch].slots.find(s => s.who === k);
  return s ? Object.assign({patch}, s) : null;
}

// ------------------------------------------------------------------ its home goes up
function sceneBuild(t) {
  const H = HC.H, p = Z.props.find(p => p.sprite === H.prop);
  if (!p) { sceneGo(t); return; }
  const [, , w] = Z.sprites[p.sprite];
  for (const d of [-.42, -.24]) hcAt(t + d, () => { if (sfxOn()) FX.knock({x: p.x, y: p.base}); hcPuff(p.x + w / 2, p.base, 3, w * .4); });
  hcAt(t, () => {
    HC.build = {p, t: G.t, w};
    hcPuff(p.x + w / 2, p.base, 9, w * .6);
    if (sfxOn()) { FX.pop({x: p.x, y: p.base}); FX.sparkle({x: p.x, y: p.base}); }
  });
  hcAt(t + .62, () => { HC.up = true; HC.build = null; refreshHome(); });
  sceneGo(t + .95);
}
const hcPuff = (x, y, n, r) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + n; HC.puffs.push({x: x + Math.cos(a) * r * .5, y: y + Math.sin(a) * r * .12, vx: Math.cos(a) * r * .9, t: G.t, s: 3 + i % 3}); } };

// ------------------------------------------------------------------ the woods make room: tree after tree, and there it is
function sceneWoods(P) {
  const L = LAYERS[HC.kind];
  if (!L || !L.data) { sceneGo(1.1); return; }                             // (its picture's not in: it'll be there when it is)
  const drop = new Set(L.data.patches[HC.patch].drop), base = Z.props;
  // the ones that go, nearest her first
  const goes = [...drop].map(i => base[i]).filter(Boolean).map(b => props.find(p => p.sprite === b.sprite && p.x === b.x && p.y === b.y)).filter(Boolean)
    .map(p => { const [, , w, h] = Z.sprites[p.sprite]; return {p, w, h, d: Math.hypot(p.x + w / 2 - P.stand[0], p.base - P.stand[1])}; }).sort((a, b) => a.d - b.d);
  const N = goes.length, span = 2;
  goes.forEach((g, i) => hcAt(1.1 + span * (i / N), () => {
    g.p.gone = true;
    const cx = g.p.x + g.w / 2;
    HC.pops = HC.pops || [];
    HC.pops.push({p: g.p, w: g.w, h: g.h, t: G.t});
    if (g.h > 20) {
      hcPuff(cx, g.p.base, 4, g.w * .5);
      for (let j = 0; j < 5; j++) leaves.push({x: cx - g.w * .3 + rand() * g.w * .6, y: g.p.y + rand() * g.h * .5, y0: g.p.base - 2 + rand() * 6, t: 0, c: ['#56a05c', '#86c26e', '#f2a8c8'][j % 3]});
    }
    if (sfxOn() && i % 4 === 0) FX.rustle({x: cx, y: g.p.base});
  }));
  hcAt(1.1 + span + .25, () => { HC.flash = G.t; if (sfxOn()) FX.grow(); });
  hcAt(1.1 + span + .6, () => {
    hideHab = null; HC.pops = null; HC.up = true;
    refreshHome();
    if (HC.H.settle) HC.home = HC.H.settle();                              // (only now is there grass to find a spot on)
    const c = P.centre;
    for (let i = 0; i < 14; i++) glimmerAt(c[0] - 70 + rand() * 140, c[1] - 60 + rand() * 120);
    if (!free(witch.x, witch.y)) { const n = nearestFree(witch.x, witch.y); if (n) [witch.x, witch.y] = n; }
  });
  sceneGo(1.1 + span + 1.5, true);
}
const glimmerAt = (x, y) => { (HC.glims = HC.glims || []).push({x, y, t: G.t + rand() * .7}); };

// ------------------------------------------------------------------ and in it goes
function sceneGo(t, along) {
  const H = HC.H;
  hcAt(t, () => {
    const a = HC.a, [hx, hy] = HC.home, d = Math.hypot(hx - a.x, hy - a.y);
    a.state = 'go'; a.t = G.t; a.from = [a.x, a.y]; a.flip = hx > a.x;
    a.secs = clamp(d / (H.fly ? 70 : HC.k === 'tortoise' ? 46 : 62), .8, 2.6); a.hops = Math.max(2, Math.round(d / 22));
    if (sfxOn()) FX[H.voice || 'squeak'] && FX[H.voice || 'squeak']({x: a.x, y: a.y});
    if (along) {                                                       // she and the pups come along to see
      zoomTo(1.5); HC.pin = [];
      const s = seeHome();
      walkTo(s[0], s[1], () => faceToward(witch, hx - witch.x, hy - witch.y));
    }
    hcAt(a.secs, sceneThere);
  });
}
// where she stands to see it in its new place, and the picture on the two of them
function seeHome() {
  const [hx, hy] = HC.home;
  const s = besideHome([hx, hy], (Math.abs(witch.x - hx) < 20 ? [32, -32, 42, -42, 56, -56, 70, -70] : witch.x > hx ? [32, 42, 56, 70, 84] : [-32, -42, -56, -70, -84]).map(d => [d, 12]));
  G.camFocus = [hx + clamp((s[0] - hx) * .5, -36, 36), (hy + s[1]) / 2 - 16];
  return s;
}
function sceneThere() {
  const H = HC.H, a = HC.a, [hx, hy] = HC.home;
  a.state = 'home'; a.t = G.t; [a.x, a.y] = HC.home; HC.up = true; HC.seen = true;
  if (H.splash) { rings.push({x: hx, y: hy, t: G.t}, {x: hx, y: hy, t: G.t + .25}); if (sfxOn()) FX.splash({x: hx, y: hy}); }
  for (let i = 0; i < 7; i++) hearts.push({x: hx - 15 + i * 5, y: hy - 20 - (i % 2) * 7, t: G.t + i * .11});
  pup.happy = tag.happy = 1.6;
  if (sfxOn()) { FX.jingle('home'); FX.hearts({x: hx, y: hy}); }
  $('#scene').className = 'on said';
  hcAt(3.7, sceneEnd);
}
JINGLES.home = [[72, 0], [76, .14], [79, .28], [84, .46, 1.6], [83, .74, 1, .7], [84, .92, 2.2], [76, .92, 2.2, .5], [79, .92, 2.2, .5]];

// ------------------------------------------------------------------ and that's her home
function sceneEnd(quick) {
  if (HC.ending) return;
  HC.ending = true; HC.q = [];
  $('#scene').className = $('#scene').className.replace('on', 'dark');
  const back = () => {
    const B = HC.back, k = HC.k;
    homing = null; hideHab = null; HC.up = true; HC.a = HC.build = HC.pops = HC.glims = HC.flash = null; HC.puffs = [];
    G.camFocus = null; zoomTo(1, true);
    if (B) {
      const id = Z.id, at = a => ({x: a.x, y: a.y, dir: a.dir, flip: a.flip}), was = at(witch), sat = [[pup.key, at(pup)], [tag.key, at(tag)]];
      if (B.zone !== id) {                                                // she's come home with it: the rest of the ranch wakes up round her
        if (B.zone === 'mine') { MN.up = false; MN.swing = MN.queue = null; }
        if (!G.titled.includes(id)) G.titled.push(id);
        enterZone(id, 'start');
      }
      if (id === 'home') refreshHome();
      Object.assign(witch, was, {path: [], arrive: null, v: 0, moving: false, trail: [], still: 1});
      witch.anim = `${witch.dir}_idle`;
      if (!free(witch.x, witch.y)) { const n = nearestFree(witch.x, witch.y); if (n) [witch.x, witch.y] = n; }
      for (const a of [pup, tag]) { const s = sat.find(e => e[0] === a.key); if (s) Object.assign(a, s[1], {path: [], v: 0, happy: 0, moving: false}); }
      if (!B.both && B.zone === id) tag.on = false;
      G.enteredAt = G.t; $('#where').textContent = Z.name;
      updateCamera(0, true);
    }
    const wood = HC.patch, theirs = HOMING[k];
    HC.k = null; HC.back = null; G.scene = false; G.busy = false; hcEnd = G.t;
    G.nudgeUntil = G.t + 45;
    $('#scene').className = ''; $('#stage').classList.remove('scene');
    nameFirst(k, () => { if (theirs) afterHome(k); });
    if (wood) setTimeoutGame(() => { if (!modal() && !uiOn('#toast') && howFar() > 2) toast('Good straight timber', `The woods left ${WOOD} bits of it behind. It’s in your bag.`, 'wood'); }, .5);
  };
  if (quick === true) back(); else setTimeoutGame(back, .42);
}
// a tap moves it along: straight to the happy bit, then away
$('#scene').addEventListener('pointerdown', e => {
  e.preventDefault(); e.stopPropagation();
  if (!HC.k || HC.ending || !HC.back) return;
  if (!HC.seen) {
    HC.q = []; HC.build = HC.pops = HC.flash = null; HC.up = true; hideHab = null;
    refreshHome();
    if (HC.patch) {
      const [x, y] = seeHome(), w = nearestFree(x, y + 5);
      Object.assign(witch, {x, y, path: [], arrive: null, v: 0, moving: false, trail: []});
      faceToward(witch, HC.home[0] - x, HC.home[1] - y);
      HC.pin = w ? [[pup, [w[0] + (x > HC.home[0] ? 18 : -18), w[1]]], [tag, [w[0] + (x > HC.home[0] ? 36 : -36), w[1] + 3]]] : [];
      zoomTo(1.5, true); updateCamera(0, true);
    }
    sceneThere();
  } else if (G.t - HC.a.t > .5) sceneEnd();
});

const _ranchTickHC = ranchTick;
let hcAcc = 0;
ranchTick = function (dt) {
  _ranchTickHC(dt);
  if (HC.k && HC.pin && !HC.ending) for (const [a, p] of HC.pin) Object.assign(a, {x: p[0], y: p[1], path: [], v: 0, moving: false});
  if (!HC.k) {
    const b = $('#gift-ok');
    if (uiOn('#gift') && b.textContent === 'Yay!' && HOMING[cardFor()]) b.textContent = 'Home we go!';     // because that's where she'll be
    if (save && !G.intro && (hcAcc -= dt) <= 0) { hcAcc = 1; lateRoom(); }
    return;
  }
  const now = HC.q.filter(e => e.at <= G.t);
  if (!now.length) return;
  HC.q = HC.q.filter(e => e.at > G.t);
  now.sort((a, b) => a.at - b.at).forEach(e => { if (HC.k && !HC.ending) e.f(); });
};

// ------------------------------------------------------------------ drawing it
function sceneItems(items, t) {
  const a = HC.a, H = HC.H;
  if (!a) return;
  const b = HC.build;
  if (b) {                                                              // up it pops: tall, squat, and there
    const k = (G.t - b.t) / .6, s = k < .35 ? k / .35 * 1.18 : k < .62 ? 1.18 - (k - .35) / .27 * .28 : .9 + (k - .62) / .38 * .1, [sx, sy, w, h, sh] = Z.sprites[b.p.sprite];
    const H2 = Math.max(1, Math.round(h * s)), W2 = Math.max(1, Math.round(w * (2 - Math.max(.75, Math.min(1.2, s)))));
    items.push([b.p.base, () => ctx.drawImage(sh !== undefined ? SHEETS[sh] : atlas, sx, sy, w, h, Math.round(b.p.x + (w - W2) / 2), b.p.y + h - H2, W2, H2)]);
  }
  for (const g of HC.pops || []) {                                      // a tree going: squashed down into the ground
    const k = (G.t - g.t) / .3;
    if (k > 1) continue;
    const [sx, sy, w, h, sh] = Z.sprites[g.p.sprite], H2 = Math.max(1, Math.round(h * (k < .3 ? 1 + k * .4 : 1.12 * (1 - (k - .3) / .7)))), W2 = Math.round(w * (1 + k * .15));
    items.push([g.p.base, () => ctx.drawImage(sh !== undefined ? SHEETS[sh] : atlas, sx, sy, w, h, Math.round(g.p.x + (w - W2) / 2), g.p.y + h - H2, W2, H2)]);
  }
  // the friend itself
  const blink = (t % 3.1) < .14, L = H.look;
  let x = a.x, y = a.y, lift = 0, name = `${L}_${blink ? 'closed' : 'open'}`, flip = a.flip, depth = null;
  if (L === 'goat') name = 'goat_open';
  if (a.state === 'go') {
    const u = Math.min(1, (G.t - a.t) / a.secs), e = H.fly ? ease(u) : u, [hx, hy] = HC.home;
    x = a.from[0] + (hx - a.from[0]) * e; y = a.from[1] + (hy - a.from[1]) * e; a.x = x; a.y = y;
    const j = H.jump || 0, last = u > .72 ? (u - .72) / .28 : 0;
    if (H.fly) { name = H.fly[Math.floor(t * 9) % H.fly.length]; lift = Math.sin(u * Math.PI) * 26; depth = 1e5; }
    else if (H.run) { name = H.run[Math.floor(t * (HC.k === 'tortoise' ? 5 : 10)) % H.run.length]; lift = H.run ? Math.abs(Math.sin(u * a.hops * Math.PI)) * 1.5 : 0; }
    else lift = last && j ? 0 : Math.abs(Math.sin(u * a.hops * Math.PI)) * 5;
    if (j) { y = a.from[1] + (hy + j - a.from[1]) * Math.min(1, u / .72); if (last) { y = hy + j * (1 - last); lift = Math.sin(last * Math.PI) * 12; depth = H.depth || null; } }
    if (H.splash && last) lift = Math.sin(last * Math.PI) * 15;
  } else if (a.state === 'home') {
    [x, y] = HC.home;
    const since = G.t - a.t;
    name = H.joy || `${L}_joy`; flip = false;
    if (HC.k === 'otter') name = 'otter_swim' + Math.floor(t * 2.4) % 2;
    lift = H.splash || H.fly || HC.k === 'tortoise' ? 0 : Math.abs(Math.sin(since * 6)) * Math.max(0, 3 - since) * 1.4;
    if (HC.k === 'batpup') { name = 'bat_hang_joy'; flip = HC.slot && HC.slot.flip; }
    depth = H.depth || (HC.k === 'batpup' ? y + 34 : null);
  }
  if (L === 'goat' && !Z.sprites[name]) name = Object.keys(Z.sprites).find(n => n.startsWith('goat')) || name;
  if (!Z.sprites[name]) name = `${L}_open`;
  const inBasket = HC.k === 'fox' && (HC.up || a.state === 'home');
  if (inBasket) {
    const [bx, by] = Z.basket;
    items.push([by + 1, () => { sprite('basket', bx, by); if (a.state === 'home') sprite(name, bx + 1, by - 14 - Math.round(lift)); sprite('basket_rim', bx, by + 5); }]);
    if (a.state === 'home') return;
  }
  if (Z.sprites[name]) items.push([depth || y, () => { if (!H.fly && !(H.splash && a.state === 'home') && !depth) footShadow(q(x), q(y), 7, 1.8, 0, .24); feetFlip(name, x, y - Math.round(lift), flip && a.state !== 'home' ? !faceLeft(name) : flip && HC.k === 'batpup'); }]);
}
// most of them are drawn face on; the ones on the move are drawn facing right (true: facing left)
const faceLeft = name => true;
const _ranchItemsHC = ranchItems;
ranchItems = function (items, t) { _ranchItemsHC(items, t); if (HC.k && HC.back) sceneItems(items, t); };
const _drawWildFxHC = drawWildFx;
drawWildFx = function (t) {
  _drawWildFxHC(t);
  if (!HC.k) return;
  HC.puffs = HC.puffs.filter(p => G.t - p.t < .7);
  for (const p of HC.puffs) {                                           // dust, in soft round puffs
    const k = (G.t - p.t) / .7, x = Math.round(p.x + p.vx * k * .6), y = Math.round(p.y - k * 7), r = Math.max(1, Math.round(p.s * (1 - k * .5)));
    ctx.globalAlpha = .85 * (1 - k);
    for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); ctx.fillStyle = j < 0 ? '#fff6e2' : '#e6d0ae'; ctx.fillRect(x - w, y + j, w * 2 + 1, 1); }
    ctx.globalAlpha = 1;
  }
  for (const g of HC.glims || []) { const k = G.t - g.t; if (k > 0 && k < 1.6) drawSparkle(g.x, g.y - k * 6, (k * .9) % .85, true); }
  if (HC.flash) {                                                       // a warm bright moment, and the new place under it
    const k = G.t - HC.flash, a = k < .35 ? k / .35 : Math.max(0, 1 - (k - .35) / .8);
    if (a > 0) {
      const P = Z.patches[HC.patch], [cx, cy] = P.centre, r = 150, g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
      g.addColorStop(0, `rgba(255,246,210,${a})`); g.addColorStop(.6, `rgba(255,232,160,${a * .8})`); g.addColorStop(1, 'rgba(255,232,160,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
  }
};
