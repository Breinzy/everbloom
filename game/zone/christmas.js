'use strict';
// Christmas at Everbloom. It goes by the real calendar, not the valley's.
//
//   24 December to 6 January   a tree in the back room of the cabin, stockings on the mantel, a wreath on the
//                              farmhouse door and lights along its eaves
//   (xmSnowy)                   snow over the whole valley (snow.js), and a snowman nobody will own up to: put away for now
//
// And under the tree, the first Christmas she plays, a present from Alec. Tap it and she
// kneels down to open it (the view goes right in, and the pups come to help): the bow,
// the paper, more paper, the lid… It's a snow globe, with the ranch in it, and the two of
// them, and the three pets. Shake it and it snows, and plays the ranch's own waltz.
// Queso gets the box.
//
// The globe stands on the mantel from then on, all year: tap it to shake it again. If she
// hasn't opened the present by Twelfth Night, the tree stays up for her, all through January.
//
// save.xm: {open: the year she opened it, sock: the year she emptied her stocking, peek: 1 (the playtest panel's), real: what it was before she peeked}
// Loaded after snow.js; shares the page's globals.

// ------------------------------------------------------------------ the art (tools/art/world/hearth.py)
const HX = {j: null, sheet: -1};
artSheet('hearth', ['wild/hearth.png', 'wild/hearth.json'], (i, j) => { HX.sheet = SHEETS.push(i) - 1; cuEdges(j, HX.sheet); HX.j = j; });
function hxArt(zone) {
  if (!HX.j || !zone) return false;
  if (!zone.sprites.xm_gift) for (const [n, r] of Object.entries(HX.j)) zone.sprites[n] = r.concat(HX.sheet);
  return true;
}

// ------------------------------------------------------------------ what day it is
const xmS = () => save.xm || (save.xm = {});
// days from Christmas Day, and which year's it is (the 24th is Christmas Day here too: nobody says it's the Eve)
function xmCal() {
  const d = new Date(realNow()), y = d.getMonth() < 6 ? d.getFullYear() - 1 : d.getFullYear();
  if (save && save.xm && save.xm.peek) return {day: 0, y};
  const day = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(y, 11, 25)) / 864e5);
  return {day: day === -1 ? 0 : day, y};
}
const xmLive = () => !!save && !G.intro && !RECORD;
const xmWait = () => { if (!xmLive() || xmS().open) return false; const {day} = xmCal(); return day >= 0 && day <= 37; };      // it's under the tree, still wrapped
const xmTree = () => { if (!xmLive()) return false; const {day} = xmCal(); return (day >= 0 && day <= 12) || xmWait(); };
const xmSnowy = () => false;                             // the whole valley under snow (snow.js): put away for now, Christmas is everything else
// (weather.js asks) it never stops at the ranch; anywhere else it's whatever the sky was doing, but rain comes down as snow
wxHere = w => !xmSnowy() ? w : G.zone === 'home' || G.zone === 'cabin' || (SNOW_OUT.has(G.zone) && (w === 'rain' || w === 'storm')) ? 'snow' : w;

// ------------------------------------------------------------------ dressing the cabin and the farmhouse
const XM_TREE = [8, 131], XM_GIFTS = [30, 169], XM_HERS = [51, 170], XM_BOX = [46, 173], XM_GLOBE = [149, 41], XM_SOCKS = [142, 55];
const XM = {key: null, said: null, U: null, box: null, acc: 0, called: false, hold: 0, stay: 0};
function xmDress() {
  if (!save || !zones.cabin || !zones.home) return;
  const zc = zones.cabin, tree = xmTree(), busy = !!XM.U && !XM.U.again, wait = xmWait() && !busy, open = !!xmS().open && !busy, key = [tree, wait, open, !!HX.j].join();      // (while she's opening it, the scene draws it)
  if (!!HX.j && key !== XM.key) {
    XM.key = key;
    hxArt(zc.Z); hxArt(zones.home.Z);
    const plant = zc.Z.props.find(p => p.sprite === 'c_plant'), had = zc.props.some(p => p.sprite === 'c_plant');
    zc.props = zc.props.filter(p => !p.xm && !(tree && p.sprite === 'c_plant'));
    if (!tree && !had && plant) zc.props.push({...plant, alpha: 1});
    const put = (sprite, x, y, base, o) => zc.props.push(Object.assign({sprite, x, y, base, alpha: 1, xm: true}, o));
    if (tree) {
      put('xm_tree0', XM_TREE[0], XM_TREE[1], 190.5, {anim: ['xm_tree0', 'xm_tree1'], period: .8, glow: [[27, 164, 34, .4]]});
      put('xm_gifts', XM_GIFTS[0], XM_GIFTS[1], 190.6);
      put('xm_socks', XM_SOCKS[0], XM_SOCKS[1], 98.7);
      if (open) { put('xm_box_b', XM_BOX[0], XM_BOX[1], 191); put('xm_box_f', XM_BOX[0], XM_BOX[1], 191.4); }
    }
    if (open) put('xm_globe_s', XM_GLOBE[0], XM_GLOBE[1], 98.8);
    if (G.zone === 'cabin') props = zc.props;
    zc.free0 = zc.free0 || zc.solid.slice();                             // nobody walks through the tree or the presents
    if (tree) for (let gy = 0; gy < zc.GH; gy++) for (let gx = 0; gx < zc.GW; gx++) {
      const x = (gx + .5) * zc.C, y = (gy + .5) * zc.C;
      if (x > 6 && x < 73 && y > 183 && y < 192) zc.solid[gy * zc.GW + gx] = 1;
    } else for (let i = 0; i < zc.solid.length; i++) if (!zc.free0[i]) zc.solid[i] = 0;
  }
  snowOn(xmSnowy()); snowPlace(xmSnowy());
}
const _useZoneXM = useZone;
useZone = function (id) { if (id === 'home' || id === 'cabin') xmDress(); _useZoneXM(id); snowPlace(xmSnowy()); };

// the snowman (Mistpine Ridge's own, come down for the day), by the garden path
const XM_MAN = [352, 268];
const _homeLayersXM = homeLayers;
homeLayers = function (zs) {
  _homeLayersXM(zs);
  if (!SNOW.on || !zones.ridge) return;
  if (!zs.Z.sprites.xm_man) { XM.ridge = XM.ridge ?? SHEETS.push(zones.ridge.atlas) - 1; zs.Z.sprites.xm_man = zones.ridge.Z.sprites.snowman.slice(0, 4).concat(XM.ridge); }
  const [, , w, h] = zs.Z.sprites.xm_man, [x, b] = XM_MAN;
  zs.props = zs.props.concat({sprite: 'xm_man', x: x - w / 2, y: b - h, base: b, alpha: 1, xm: true});
  for (let gy = 0; gy < zs.GH; gy++) for (let gx = 0; gx < zs.GW; gx++) {
    const px = (gx + .5) * zs.C, py = (gy + .5) * zs.C;
    if (Math.abs(px - x) < 9 && py > b - 6 && py < b + 1) zs.solid[gy * zs.GW + gx] = 1;
  }
};
// what the playtest panel's button does: Christmas morning, today, with the present wrapped
// again. It's only a look: the real Christmas is put by, and comes back just as it was.
function xmPeek() { const was = xmS(), on = !was.peek; save.xm = on ? {peek: 1, real: was} : was.real || {}; XM.said = null; XM.called = false; XM.hold = 0; XM.key = null; persist(); xmDress(); return on; }
// lights along the eaves, a wreath on the door, a very small star on the Everbloom
const XM_BULB = [['#ff8d9c', '#c94a68'], ['#ffe08a', '#d99a3c'], ['#9fd8ff', '#5a8cd0'], ['#b6eba0', '#5c9e62']];
const xmHouseP = () => props.find(p => p.sprite === 'house' || p.sprite === 'house_glow');
const xmBulbs = p => Array.from({length: 23}, (_, i) => [p.x + 11 + i * 6, p.y + 58 + Math.round(1.6 * Math.abs(Math.sin(i * Math.PI / 5.5))), Math.sin(G.t * 1.7 + i * 2.1) > -.35, i]);
// the wire they hang on, level pieces of it at a time: [across, down, how long]
const XM_WIRE = (() => {
  const out = [];
  for (let i = 1; i < 23; i++) for (let k = 1; k < 7; k++) {
    const x = 5 + i * 6 + k, y = 57 + Math.round(1.6 * Math.abs(Math.sin((i - 1 + k / 6) * Math.PI / 5.5))), l = out[out.length - 1];
    if (l && l[1] === y && l[0] + l[2] === x) l[2]++; else out.push([x, y, 1]);
  }
  return out;
})();
function xmHouse() {
  const p = xmHouseP();
  if (!p || !inView(p.x + 77, p.y + 60, 90)) return;
  ctx.fillStyle = '#4b4468'; for (const [x, y, w] of XM_WIRE) ctx.fillRect(p.x + x, p.y + y, w, 1);
  for (const [x, y, on, i] of xmBulbs(p)) {
    const c = XM_BULB[i % 4];
    if (!i) { ctx.fillStyle = '#4b4468'; ctx.fillRect(x, y - 1, 1, 1); }
    ctx.fillStyle = on ? c[0] : c[1]; ctx.fillRect(x - 1, y, 3, 2); ctx.fillRect(x, y + 2, 1, 1);
    if (on) { ctx.fillStyle = '#fffbe8'; ctx.fillRect(x - 1, y, 1, 1); }
  }
  const s = Z.spots.find(s => s.go && s.go.to === 'cabin');
  sprite('xm_wreath', (s ? s.at[0] : 297) - 6, p.y + 68);
}
// and along the barn's gable, one every few steps
const XM_GABLE = [[17, 97], [33, 78], [66, 64], [99, 78], [115, 97]];
const XM_BARN = (() => { const out = []; for (let i = 0; i < 4; i++) { const [a, b] = XM_GABLE[i], [c, d] = XM_GABLE[i + 1], n = Math.round(Math.hypot(c - a, d - b) / 6.2); for (let k = 0; k < n; k++) out.push([Math.round(a + (c - a) * k / n), Math.round(b + (d - b) * k / n) + 1]); } out.push(XM_GABLE[4]); return out; })();
const xmBarnP = () => props.find(p => p.sprite === 'barn');
const xmBarnBulbs = p => XM_BARN.map(([x, y], i) => [p.x + x, p.y + y, Math.sin(G.t * 1.5 + i * 2.3) > -.35, i]);
function xmBarn() {
  const p = xmBarnP();
  if (!p || !inView(p.x + 66, p.y + 80, 90)) return;
  ctx.globalAlpha = p.alpha;
  for (const [x, y, on, i] of xmBarnBulbs(p)) {
    const c = XM_BULB[i % 4];
    ctx.fillStyle = '#4b4468'; ctx.fillRect(x, y - 1, 1, 1);
    ctx.fillStyle = on ? c[0] : c[1]; ctx.fillRect(x - 1, y, 3, 2); ctx.fillRect(x, y + 2, 1, 1);
    if (on) { ctx.fillStyle = '#fffbe8'; ctx.fillRect(x - 1, y, 1, 1); }
  }
  ctx.globalAlpha = 1;
}
// after dark they shine, over the night
function xmNight(n) {
  if (n > .2 && G.zone === 'home' && HX.j && xmTree() && !G.intro) { const b = xmBarnP(); if (b && inView(b.x + 66, b.y + 80, 90)) xmShine(xmBarnBulbs(b), n); }
  const p = n > .2 && G.zone === 'home' && HX.j && xmTree() && !G.intro && xmHouseP();
  if (!p || !inView(p.x + 76, p.y + 60, 90)) return;
  xmShine(xmBulbs(p), n);
}
function xmShine(list, n) {
  for (const [x, y, on, i] of list) {
    if (!on) continue;
    const c = XM_BULB[i % 4];
    ctx.globalAlpha = Math.min(1, n * 1.2); ctx.fillStyle = c[0]; ctx.fillRect(x - 1, y, 3, 2); ctx.fillRect(x, y + 2, 1, 1); ctx.fillStyle = '#fffbe8'; ctx.fillRect(x - 1, y, 1, 1); ctx.globalAlpha = 1;
    glowXM(x + .5, y + 1, 9, .34 * n, ['255,130,150', '255,215,120', '150,210,255', '180,240,150'][i % 4]);
  }
}
const _drawSkyXM = drawSky;
drawSky = function () { _drawSkyXM(); if (save) xmNight(skyNow().n); };
function glowXM(x, y, r, a, col) {
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalCompositeOperation = 'source-over';
}
const XM_STAR = ['..a..', '.aab.', 'aabbb', '.abb.', '.a.b.'];
function xmStar() {
  const st = Z.everbloom && Z.everbloom.stages[bloomOf().shown];
  if (!st) return;
  const [, , w, h] = Z.sprites[st.sprite], x = Math.round(st.x + w / 2) - 2, y = st.base - h - 3 + (bloomOf().shown ? 1 : 2);
  grid(XM_STAR, x, y, {a: '#fff3b0', b: '#ffc94a'});
  if (Math.sin(G.t * 2.4) > .6) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 2, y - 2, 1, 1); ctx.fillRect(x + 6, y + 1, 1, 1); }
}
const _cabinItemsXM = cabinItems;
cabinItems = function (items, t) {
  _cabinItemsXM(items, t);
  if (!HX.j || !xmTree()) return;
  if (G.zone === 'home') {
    const p = props.find(p => p.sprite === 'house' || p.sprite === 'house_glow'), T = Z.everbloom && Z.everbloom.stages[bloomOf().shown];
    if (p) items.push([p.base + .05, xmHouse]);
    const barn = xmBarnP();
    if (barn) items.push([barn.base + .05, xmBarn]);
    if (T) items.push([T.base + .2, xmStar]);
  }
  if (G.zone === 'cabin' && xmWait() && !XM.U) items.push([191.2, xmHers]);
};
// hers gives a little hop now and then, and glows
function xmHers() {
  const k = (G.t * .55) % 1, up = k < .16 ? Math.sin(k / .16 * Math.PI) * 3 : k > .2 && k < .3 ? Math.sin((k - .2) / .1 * Math.PI) * 1 : 0, [x, y] = XM_HERS;
  glowXM(x + 10, y + 12, 24, .22 + .08 * Math.sin(G.t * 2.2), '255,226,150');
  sprite('xm_gift', x, y - up);
  for (let i = 0; i < 3; i++) { const a = (G.t * .7 + i / 3) % 1, r = Math.sin(a * Math.PI) * 2.4; if (r > .6) drawSparkle(x + [1, 18, 9][i], y + [3, 7, -5][i], a, true); }
}

// ------------------------------------------------------------------ Alec, waiting by the tree
ALEC_PLACES.tree = {zone: 'cabin', stand: [86, 180], dir: 'down'};
const _alecPlaceNowXM = alecPlaceNow;
alecPlaceNow = function () { return xmWait() || XM.U && !XM.U.again || G.t < XM.stay ? 'tree' : _alecPlaceNowXM(); };       // (and a while after)
const XM_ALEC = ['“It’s not going to open itself, you know.”', '“I’ve been awake since five. I’m completely calm about it.”', '“Yuuki’s already tried to open it for you. Twice.”'];
const XM_ALEC2 = ['“Merry Christmas, you.”', '“Best Christmas. No contest.”', '“Queso’s had that box for ages now. I don’t think we’re getting it back.”',
                  '“There’s cocoa on the stove. Extra marshmallows. I had to test some.”'];
const _alecLineXM = alecLine;
alecLine = function (dozing) {
  if (!dozing && xmWait()) return oneOf(XM_ALEC);
  if (!dozing && xmTree() && Math.abs(xmCal().day) <= 1 && Math.random() < .6) return oneOf(XM_ALEC2);
  return _alecLineXM(dozing);
};
const xmIdea = () => ({key: 'xmas', icon: 'xm_gift', text: 'A present, under the tree', zone: 'cabin', at: [XM_HERS[0] + 10, XM_HERS[1] + 8], who: null,
  plain: 'It’s in your cabin, under the Christmas tree, with your name on it. Tap it to open it.'});
const _rescueIdeaXM = rescueIdea;
rescueIdea = function () { return xmWait() && !callNow() ? xmIdea() : _rescueIdeaXM(); };
const _readyIdeasXM = readyIdeas;
readyIdeas = function () { const out = _readyIdeasXM(); if (xmWait()) out.unshift(xmIdea()); return out; };
const _nxAllXM = nxAll;
nxAll = function () { const all = _nxAllXM(), i = all.findIndex(o => o.key === 'xmas'); if (i > 0) all.unshift(all.splice(i, 1)[0]); return all; };
const _pikaSeesXM = pikaSees;
pikaSees = function (o) { return o.key === 'xmas' ? 'Something with a very big bow on it. It’s for you.' : _pikaSeesXM(o); };

function xmHello() {
  const new1 = save.rescued.length === 0;
  XM.said = 1; show('#goal', false);
  alec.look = G.t + 5; alec.grin = G.t + 4; alec.dir = 'down';
  faceToward(witch, alec.x - witch.x, alec.y - witch.y);
  bubble(new1 ? '“Merry Christmas, you. I put the tree up while you were asleep. There’s one under it with your name on.”' :
    '“Merry Christmas, you. There’s one under the tree with your name on.”', alec.x, alec.y - 58, 6, 'Alec');
  goalSet(xmIdea());
}
function xmTick(dt) {
  if (XM.U) { xmPrep(); return; }
  if ((XM.acc -= dt) > 0) return;
  XM.acc = .4;
  if (!save || G.intro || G.fade || G.sleeping) return;
  if (!HC.k && !G.scene && (G.zone === 'home' || G.zone === 'cabin')) xmDress();
  if (!xmWait() || !HX.j) return;
  if (!XM.hold) XM.hold = G.t + 100;
  if (G.t < XM.hold && !callNow()) LEAF.due = Math.max(LEAF.due, G.t + 1.5);           // the dormouse can wait a minute, for once
  if (modal() || MG || CU.on || sheetOpen() || uiOn('#bubble') || uiOn('#toast') || !stillHidden('#title') || G.dmCard) return;
  if (G.zone === 'cabin') { if (!XM.said && G.t - G.enteredAt > 1.2) xmHello(); }
  else if (!XM.called && howFar() > 1 && G.zone !== 'mine' && !HC.k && lull(1.5) && idleNow()) {      // she's out and about: word comes (not while the dormouse has just sent her to the fox)
    XM.called = true;
    const o = xmIdea();
    goalSet(o); goalCard(o, 16, 'Merry Christmas!', 'There’s something under the tree at home, with your name on it.');
    if (sfxOn()) FX.jingle('leaf');
  }
}
// (the little lessons wait till she's opened it: nothing should be pointing at anything else)
const _tipTickXM = tipTick;
tipTick = function (...a) { if (!LS.now && G.zone === 'cabin' && xmWait()) return; _tipTickXM(...a); };
const _ranchTickXM = ranchTick;
ranchTick = function (dt) { _ranchTickXM(dt); xmTick(dt); };

// ------------------------------------------------------------------ taps, in the cabin and out by the snowman
const xmNear = (x, y, [bx, by], w, h, m = 3) => x >= bx - m && x <= bx + w + m && y >= by - m && y <= by + h + m;
const _cabinTapXM = cabinTap;
cabinTap = function (x, y) {
  if (G.zone === 'cabin' && save && !G.intro && HX.j) {
    const over = (sx, sy, dir, f) => { const s = nearestFree(sx, sy); if (!s) return true; const go = () => { witch.dir = dir; setTimeoutGame(f, .2); }; if (Math.hypot(witch.x - s[0], witch.y - s[1]) < 4 || !walkTo(s[0], s[1], go)) go(); return true; };
    if (xmTree()) {
      const under = xmNear(x, y, [8, 134], 66, 58);
      if (xmWait() && under) return over(60, 182, 'down', () => xmOpen());
      if (mates.some(m => m.key === 'cat' && m.habit && m.habit.id === 'xbox' && Math.abs(x - m.x) < 13 && y > m.y - 22 && y < m.y + 6)) return _cabinTapXM(x, y);
      if (xmS().open && xmNear(x, y, XM_BOX, 26, 18, 1)) return over(60, 182, 'down', () => say('A very good box. It’s Queso’s now. That’s just how it works.', 3));
      if (under) return over(48, 182, 'down', () => say(oneOf(['It smells of pine, and a little bit of dog.', 'The one at the top is a paper star. Alec made it. It’s only slightly wonky.', 'Yuuki has eaten one bauble. Nobody’s cross. It was a small one.']), 3.2));
      if (xmNear(x, y, XM_SOCKS, 46, 18, 1) && !xmNear(x, y, XM_GLOBE, 11, 14, 2)) return over(165, 104, 'up', xmSock);
    }
    if (xmS().open && xmNear(x, y, XM_GLOBE, 11, 14, 5)) return over(160, 104, 'up', () => xmGlobe());
  }
  return _cabinTapXM(x, y);
};
// her stocking: once each Christmas
function xmSock() {
  const {y} = xmCal();
  if (xmS().sock === y) return say('Five stockings, all in a row. Somebody’s given Queso’s a good chew.', 3);
  const n = save.eve && save.eve.n ? 60 : 40;
  together(() => { xmS().sock = y; coins(n, 165, 70); gain('peach', 1, 165, 70); gain('seed_strawberry', 2, 165, 70); });
  toast('In your stocking', `A peach right down in the toe, 2 packets of strawberry seeds, and ${n} coins. The chocolate ones have been eaten already.`, 'xm_gift');
}
const _farmTapXM = farmTap;
farmTap = function (x, y) {
  if (G.zone === 'home' && SNOW.on && Math.abs(x - XM_MAN[0]) < 14 && y > XM_MAN[1] - 34 && y < XM_MAN[1] + 4) {
    const s = nearestFree(XM_MAN[0], XM_MAN[1] + 9);
    if (s) walkTo(s[0], s[1], () => { witch.dir = 'up'; setTimeoutGame(() => {
      say(oneOf(['Somebody’s built a snowman. It’s wearing Alec’s scarf. Alec denies everything.', 'A snowman! There are small, round paw prints all round it.', 'The snowman’s nose is a carrot from your garden. It’s got little bites out of it.']), 3.4);
    }, .2); });
    return true;
  }
  return _farmTapXM(x, y);
};
// Queso, and his box
HABITS.cat.push({id: 'xbox', at: [XM_BOX[0] + 13, 187], base: 191.2, perch: true, anim: 'down_idle', secs: [50, 90], w: 9,
  say: ['Queso is in his box. It’s exactly the right size. It’s the best present anybody got.', 'Queso guards the box. It’s his. It’s always been his.']});
const xmBoxOut = () => xmTree() && !!xmS().open;
const _pickXM = pick;
pick = function (m, still) {
  for (let i = 0; i < 12; i++) { const h = _pickXM(m, still); if (h.id !== 'xbox' || xmBoxOut()) return h; }
  return HABITS[m.key][0];
};

// ------------------------------------------------------------------ opening it
const XM_LIVE = [12, 70, 96, 130], XM_X = 60, XM_FRONT = XM_BOX[1] + 9, XM_PUPS = [[33, 192], [86, 192]];      // what the view goes in to; the middle of the present; the top of the box's front; where the pups sit to help
const XM_HOWS = ['“To you, from Alec.” Give the bow a tap!', 'Now the paper. Yuuki would love to help.', 'And the rest of it!', 'Just a box, with a smile on it. Off with the lid!'];
function xmOpen(again) {
  if (MG || CU.on) return;
  if (!HX.j || !nearReady()) { artWait('hearth ' + NEAR_ART, () => xmOpen(again), () => again || xmWait()); return; }
  hxArt(Z);
  if (G.way && G.way.key === 'xmas') { G.way = null; show('#goal', false); }
  const U = XM.U = {step: again ? 5 : 0, t: G.t, again: !!again, wob: -9, bits: [], globe: again ? G.t - 9 : 0, power: again ? 1 : 0, shakes: 0, sx: 0, sy: 0, sway: 0, flakes: [], sat: 0, cat: 0, card: false, last: null,
                    who: [nearWho('grey'), nearWho('blonde'), nearWho('cat')], P: [nearPose(), nearPose(), nearPose()]};
  U.P[1].flip = true;
  for (let i = 0; i < 66; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 31; U.flakes.push({x: Math.cos(a) * r, y: Math.sin(a) * r, vx: 0, vy: 0, s: .6 + Math.random() * .8, rest: true, big: i % 5 === 0}); }
  if (!again) { XM.box = 'hush'; xmDress(); }
  mgStart({k: 'xmas', how: again ? 'It’s always snowing in there. Give it a shake!' : XM_HOWS[0], tap: xmTap, drag: xmDrag, drop: () => { XM.U.last = null; }, tick: xmUTick, items: xmItems, fx: xmFx, abort: xmAbort,
    cu: {live: XM_LIVE, hide: ['grey', 'blonde', 'cat', 'alec'], place: again ? 'On the mantel' : 'Christmas Day', panel: 190}});
  if (again) { XM.box = 'play'; MUS.rest = 0; xmPanel(); }
}
const xmGlobe = () => xmOpen(true);
function xmPrep() {                                                        // the music box is wound while she's busy with the paper
  if (SND.live && SND.mode === 'all' && XM.box === 'hush') { musPrep('xmbox'); musBake(3); }
}
MUS_PIECES.xmbox = Object.assign({}, MUS_PIECES.waltz, {vol: 1.05, form: [['A', 16, {lead: 'box', tones: 'sine'}], ['A', 16, {lead: 'box', tones: 'sine', hold: 'pad'}], ['end', 2, {bell: 'box', hold: 'pad'}]]});
const _musicWantedXM = musicWanted;
musicWanted = function () { return XM.U ? (XM.box === 'play' ? 'xmbox' : XM.box === 'hush' ? null : _musicWantedXM()) : _musicWantedXM(); };

const XM_SCRAPS = ['#fffdf4', '#faf0e0', '#f8b0c8', '#ffdee8'], XM_RIBBON = ['#f88c8a', '#de5862', '#b83c54'];
function xmBits(cols, n, x, y) {
  for (let i = 0; i < n; i++) toss({x: x + (Math.random() - .5) * 20, y: y + (Math.random() - .5) * 12, vx: (Math.random() - .5) * 64, vy: -28 - Math.random() * 40, g: 85, life: .7 + Math.random() * .5, c: cols[i % cols.length], big: i % 2 === 0});
}
function xmTap(x, y) {
  const U = XM.U;
  if (U.step < 4) {
    const i = XM_PUPS.findIndex(([px, py]) => Math.abs(x - px) < 13 && y > py - 24 && y < py + 6);
    if (i >= 0 && !xmNear(x, y, XM_HERS, 20, 21, 0)) { jump(U.P[i], 2); U.who[i].voice(); hearts.push({x: XM_PUPS[i][0], y: XM_PUPS[i][1] - 26, t: G.t}); return; }      // one of the pups: she says hello
    if (G.t - U.wob < .3) return;
    U.wob = G.t; U.step++;
    if (U.step === 1) { xmBits(XM_RIBBON, 10, XM_X, 174); rxSound('paper', {k: .5}); ckNote(1); doing(U.P[0], 'down_blep', 1); }
    else if (U.step === 2) { xmBits(XM_SCRAPS, 18, XM_X + 5, 182); rxSound('paper'); ckNote(3); jump(U.P[1]); }
    else if (U.step === 3) { xmBits(XM_SCRAPS, 24, XM_X - 4, 182); rxSound('paper'); ckNote(4); jump(U.P[0], 3); U.who[0].voice(); }
    else {                                                                   // the lid: and up it comes
      U.globe = G.t + .35;
      xmS().open = xmCal().y; persist();
      rxSound('door', {k: .4}); ckJingle('home'); glints(XM_X, 176, 9, 18);
      jump(U.P[0], 3); jump(U.P[1], 2);
      XM.box = 'play'; MUS.rest = SND.live ? SND.now() + 1.4 : 0;
      U.sat = G.t + 2.4;
    }
    cuHow(U.step < 4 ? XM_HOWS[U.step] : 'Oh!');
    return;
  }
  if (!U.globe || G.t < U.globe + 1.6) return;
  U.sx += (Math.random() - .5) * 8; xmShake(1.2, (Math.random() - .5) * 60, -30);
}
function xmDrag(x, y) {
  const U = XM.U;
  if (U.step < 4 || !U.globe || G.t < U.globe + 1.6) return;
  if (U.last) {
    const dx = x - U.last[0], dy = y - U.last[1], d = Math.hypot(dx, dy);
    U.sx = clamp(U.sx + dx * .6, -11, 11); U.sy = clamp(U.sy + dy * .5, -8, 8);
    U.run = (U.run || 0) + d;
    if (U.run > 15) { U.run = 0; xmShake(.5, dx * 12, dy * 12); }
  }
  U.last = [x, y];
}
function xmShake(p, vx, vy) {
  const U = XM.U;
  U.power = Math.min(3, U.power + p); U.shakes += p; U.wob = G.t;
  for (const f of U.flakes) { f.rest = false; f.vx += vx * (.4 + Math.random()) + (Math.random() - .5) * 90; f.vy += vy * (.4 + Math.random()) - Math.random() * 70; }
  if (G.t - (U.rang || 0) > .22) { U.rang = G.t; rxSound('chime', {note: oneOf([86, 90, 93, 98]), k: .4}); }
}
// where the globe is: up out of the box, then hanging there, turning a little
function xmAt() {
  const U = XM.U, k = U.again ? 1 : clamp((G.t - U.globe) / 1.5, 0, 1), e = 1 - (1 - k) ** 3, by = 184 + (109 - 184) * e;
  return [XM_X + U.sx + Math.sin(G.t * 26) * 1.6 * Math.max(0, .35 - (G.t - U.wob)) / .35, by + U.sy + (k >= 1 ? Math.sin(G.t * 1.3) * 1.4 : 0), k, .16 + .84 * e];
}
function xmUTick(dt) {
  const U = XM.U;
  for (let i = 0; i < 3; i++) poseTick(U.P[i], dt, U.who[i]);
  U.power = Math.max(0, U.power - dt * .55);
  if (!MGP) { U.sx -= U.sx * Math.min(1, dt * 7); U.sy -= U.sy * Math.min(1, dt * 7); }
  if (U.globe && G.t > U.globe) {
    for (const f of U.flakes) {                                              // each flake: tossed about, then drifting down onto the snow
      if (f.rest) { if (Math.random() < dt * .03) Object.assign(f, {x: (Math.random() - .5) * 40, y: -28, vx: 0, vy: 2, rest: false}); continue; }
      const sw = U.power * 34;
      f.vx += (Math.sin(G.t * 3 + f.s * 40 + f.y * .1) * (6 + sw) - f.vx * 1.6) * dt * 1.8; f.vy += (7 * f.s - f.vy * 1.5 + Math.cos(G.t * 2.4 + f.s * 60 + f.x * .12) * sw * .8) * dt * 1.8;
      f.x += f.vx * dt; f.y += f.vy * dt;
      const r = Math.hypot(f.x, f.y);
      if (r > 31.5) { f.x *= 31.5 / r; f.y *= 31.5 / r; const n = (f.vx * f.x + f.vy * f.y) / 992; f.vx -= n * f.x * 1.3; f.vy -= n * f.y * 1.3; }
      if (f.y > 18 + f.s * 9 && U.power < .5) f.rest = true;
    }
    if (U.step === 4 && G.t > U.sat) { U.step = 5; cuHow('It’s the ranch! And you two, and all three of them. Give it a shake!'); }
    if (U.step === 5 && !U.again && !U.cat && (U.shakes > 3.4 || G.t > U.sat + 14)) { U.cat = G.t; U.who[2].voice(); jump(U.P[2]); feel(U.P[2], 'joy', 1.6); xmBits(['#dfb985', '#f0ce9e'], 6, XM_X, 180); cuHow('Queso! …Well. It’s his box now.'); }
    if (U.cat && !U.card && G.t - U.cat > 2) { U.card = true; xmPanel(); }
  }
}
function xmPanel() {
  ckPanel({form: `<button type="button" class="btn" data-xm="done">${XM.U.again ? 'Back on the mantel' : 'Put it on the mantel'}</button>`});
}
$('#cu-extra').addEventListener('click', e => {
  const b = e.target.closest('[data-xm]'), U = XM.U;
  if (!b || !U) return;
  xmDone();
});
function xmDone() {
  const again = XM.U.again;
  mgEnd(); XM.U = null; XM.box = null; PART.length = 0; GLINTS.length = 0; xmDress();
  if (again) return;
  xmAfter();
}
function xmAbort() { const opened = XM.U.step >= 4 && !XM.U.again; XM.U = null; XM.box = null; PART.length = 0; GLINTS.length = 0; xmDress(); if (opened) xmAfter(); }
// back in the room: Queso in his box, the globe on the mantel, and a hug
function xmAfter() {
  XM.stay = G.t + 45;
  xmDress();
  const q = mates.find(m => m.key === 'cat'), h = HABITS.cat.find(h => h.id === 'xbox');
  if (q) { Object.assign(q, {plan: [], path: [], hop: null, arrive: null, fit: null}); settle(q, h); q.until = G.t + 80; }
  LEAF.due = Math.max(LEAF.due, G.t + 9); XM.hold = 1;
  alec.look = G.t + 8;
  setTimeoutGame(() => {
    if (G.zone !== 'cabin' || modal() || alec.zone !== 'cabin') return;
    const side = witch.x < alec.x ? -1 : 1, spot = nearestFree(alec.x + 11 * side, alec.y), hug = () => {
      witch.dir = 'side'; witch.flip = side < 0; alec.dir = 'side'; alec.flip = side > 0; alec.hug = G.t + 2.6;
      const mx = (witch.x + alec.x) / 2;
      for (let k = 0; k < 6; k++) hearts.push({x: mx + (k % 3 - 1) * 6, y: alec.y - 56 - k * 2, t: G.t + .2 + k * .24});
      setTimeoutGame(() => { if (G.zone === 'cabin') bubble('“It plays when you shake it. I wound it about four hundred times, making sure.”', alec.x, alec.y - 58, 5, 'Alec'); }, 1.5);
      alecSaid();
    };
    if (!spot || Math.hypot(witch.x - spot[0], witch.y - spot[1]) < 4 || !walkTo(spot[0], spot[1], hug)) hug();
  }, .7);
}

// ------------------------------------------------------------------ drawing it
function xmPet(i) {
  const U = XM.U, P = U.P[i], o = poseOf(P, U.who[i]), k = clamp((G.t - U.t - .1 - i * .15) / .5, 0, 1), [x, y] = XM_PUPS[i];
  if (k <= 0) return;
  if (!U.again && !P.act) o.lean += (i ? -1 : 1) * (U.globe ? 0 : 2);
  const X = x + (i ? 1 : -1) * Math.round((1 - ease(k)) * 34);            // in they come, one from each side
  if (k < 1) o.hop = Math.abs(Math.sin(k * Math.PI * 2)) * 4;
  nearShadow(U.who[i], X, y, o);
  nearDraw(U.who[i], X, y, o);
}
const xmWrap = (n, x, y) => { if (n) nb('nb_unwrap' + n, x, y); else sprite('xm_gift', x, y); };
function xmItems(items, t) {
  const U = XM.U, sq = Math.max(0, .3 - (G.t - U.wob)) / .3;
  items.push([XM_PUPS[0][1], () => xmPet(0)], [XM_PUPS[1][1], () => xmPet(1)]);
  if (U.again) return;
  if (U.step < 4) items.push([191.2, () => xmWrap(U.step, XM_HERS[0] + (sq > 0 ? Math.round(Math.sin(sq * 18) * sq * 1.6) : 0), XM_HERS[1])]);
  else items.push([191, () => sprite('xm_box_b', XM_BOX[0], XM_BOX[1])], [191.4, () => sprite('xm_box_f', XM_BOX[0], XM_BOX[1])]);
  if (U.cat) items.push([191.2, () => {                                      // up out of the box, head first
    const k = clamp((G.t - U.cat) / .5, 0, 1), o = poseOf(U.P[2], U.who[2]);
    ctx.save(); ctx.beginPath(); ctx.rect(XM_BOX[0] - 10, 130, 46, XM_BOX[1] + 15 - 130); ctx.clip();
    nearDraw(U.who[2], XM_BOX[0] + 13, 187 + Math.round((1 - k) ** 3 * 22), o);
    ctx.restore();
  }]);
}
function xmFx(t) {
  const U = XM.U;
  if (!U) return;
  if (!U.globe && !U.again && MGP === null && t - U.wob > 4 && t - U.t > 3) nb('nb_hand', XM_X - 1, 180 - Math.abs(Math.sin(t * 4)) * 3, .95);
  if (U.globe && G.t > U.globe) {
    const [x, y, k, z] = xmAt();
    if (k < 1 && !U.again) {                                                 // still rising: up from behind the front of the box, and nearer as it comes
      ctx.save();
      if (k < .35) { ctx.beginPath(); ctx.rect(XM_LIVE[0] - 60, 0, 220, XM_FRONT); ctx.clip(); }
      ctx.translate(x, y); ctx.scale(z, z); ctx.translate(-Math.round(x), -bq(y)); xmGlass(x, y); ctx.restore();
      cuGlow(XM_X, 176, 30, .5 * (1 - k), '255,240,180');
    } else xmGlass(x, y);
  }
  drawParts(); drawGlints();
}
function xmGlass(x, y) {
  const U = XM.U, gx = Math.round(x), gy = bq(y);
  cuGlow(gx, gy, 56, .2, '255,236,200');
  sprite('xm_gl_in', gx - 36, gy - 36);
  for (const f of U.flakes) {
    const c = f.y < 6 || !f.rest ? '#ffffff' : '#f2f6ff';
    dot(gx + f.x, gy + f.y, c); if (f.big) { dot(gx + f.x + 1, gy + f.y, c); dot(gx + f.x, gy + f.y + 1, c); dot(gx + f.x + 1, gy + f.y + 1, c); }
  }
  sprite('xm_gl_out', gx - 36, gy - 36);
  sprite('xm_gl_base', gx - 31, gy + 31);
}

// ------------------------------------------------------------------ the neighbours, those three days: a merry Christmas before anything else
const XM_HELLO = {
  mari: '“Merry Christmas! Pip’s eaten the wreath off the surgery door. I’m calling it a tradition.”',
  rosie: '“Merry Christmas, love! There’s a mince pie with your name on. Actually there’s nine.”',
  bram: '“Merry Christmas.” Bram has a bit of tinsel round his hat. He’d rather you didn’t mention it.',
  june: '“Merry Christmas! I’ve pressed you a snowdrop. It’s the first one.”',
  theo: '“MERRY CHRISTMAS! I got a kite! And a torch! And a kite!”',
  felix: '“A very merry Christmas to you! Everything’s half price! …It isn’t. But merry Christmas!”',
  pearl: '“Merry Christmas, dear. I’ve knitted everybody a hat. Nobody’s been spared.”',
  ada: '“Merry Christmas! Theo was up at four. I was up at four and one minute.”',
  basil: '“Merry Christmas! I’ve painted the tree eleven times. It keeps coming out green.”',
};
const _lineForXM = lineFor;
lineFor = function (k, f) {
  if (save && !G.intro && XM_HELLO[k] && f && f.met && Math.abs(xmCal().day) <= 1) {
    const X = xmS(), y = xmCal().y;
    if (X.hiy !== y) { X.hiy = y; X.hi = []; }
    if (!X.hi.includes(k)) { X.hi.push(k); return XM_HELLO[k]; }
  }
  return _lineForXM(k, f);
};
