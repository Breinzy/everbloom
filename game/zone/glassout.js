'use strict';
// The Butterfly House from the outside: a glasshouse on the ranch, between the garden and the
// fox's den, lit up from inside after dark. What's inside it is glasshouse.js. Till she's mended it
// (projects.js) it's boarded up, with ivy on it, and a bit better for every three bugs.
// Loaded after evenings.js and before decor.js (so her decorations keep clear of it); shares the page's globals.

const GH_BOX = [250, 377, 342, 437], GH_DOOR = [296, 437];                 // on the ranch: its corners, and the middle of its doorstep
const BH = {sheet: null, j: null, bugs: [], of: null, orange: 0, sit: null, card: null, inside: 0};
const inGlass = () => G.zone === 'glasshouse';
artSheet('glass', ['wild/glass.png', 'wild/glass.json'], (i, j) => { BH.sheet = SHEETS.push(i) - 1; BH.j = j; if (typeof save !== 'undefined' && save && !G.intro && G.zone === 'home') refreshHome(); });

// ------------------------------------------------------------------ the outside, on the ranch
const _homeLayersGL = homeLayers;
homeLayers = function (zs) {
  _homeLayersGL(zs);
  if (!BH.j) return;
  const S = zs.Z.sprites, [x0, y0, x1, y1] = GH_BOX;
  for (const n in BH.j) S[n] = BH.j[n].concat(BH.sheet);
  if (!zs.Z.spots.some(s => s.id === 'bughouse')) {
    zs.Z.spots.push({id: 'bughouse', at: [GH_DOOR[0], GH_DOOR[1] - 22], r: 25, stand: [GH_DOOR[0], GH_DOOR[1] + 5], face: 'up'});
    zs.Z.entries.bughouse = {witch: [GH_DOOR[0], GH_DOOR[1] + 8], pup: [GH_DOOR[0] + 15, GH_DOOR[1] + 10], dir: 'down'};
  }
  glassSpot(zs);
  zs.props = zs.props.filter(p => !(p.x + 6 > x0 && p.x < x1 && p.base > y0 + 24 && p.base < y1 + 1 && /^(fern|grass|flower|rock|shroom|xa|xd|patch)/.test(p.sprite))).concat({sprite: 'bh_out', x: x0, y: y0, base: y1, alpha: 1, glass: true});
  for (let gy = 0; gy < zs.GH; gy++) for (let gx = 0; gx < zs.GW; gx++) {
    const x = (gx + .5) * zs.C, y = (gy + .5) * zs.C;
    if (x > x0 && x < x1 && y > y0 + 9 && y < y1) zs.solid[gy * zs.GW + gx] = 1;   // (right back to the garden fence: nobody's ever behind it, out of sight)
  }
};
function glassSpot(zs) {                                                   // its door: somewhere to go, once there's a way in
  const s = zs.Z.spots.find(s => s.id === 'bughouse');
  if (!s) return;
  if (glassOpen()) { s.go = {to: 'glasshouse', entry: 'door'}; s.text = 'The Butterfly House.'; } else { delete s.go; s.text = null; }
}
const _lookAtGO = lookAt;
lookAt = function (s) {
  if (s.id !== 'bughouse' || s.go) { _lookAtGO(s); return; }
  witch.dir = 'up';
  if (pjOffered('glass')) openProj('glass'); else bubble('An old glasshouse. It’s mostly holes.', witch.x, witch.y - 60, 3);
};
function glassLight() {                                                    // lit up from inside, after dark
  const dark = skyNow().n > .5, mended = glassStage();
  for (const p of props) {
    if (p.glass && mended < 3) { p.sprite = 'bh_old' + mended; p.glow = undefined; }
    else if (p.glass) { p.sprite = dark ? 'bh_out_n' : 'bh_out'; p.glow = dark ? [[p.x + 46, p.y + 38, 60, .34], [p.x + 46, p.y + 44, 26, .3]] : undefined; }
    else if (p.sprite === 'bh_wall' || p.sprite === 'bh_wall_n') p.sprite = dark ? 'bh_wall_n' : 'bh_wall';
  }
}
