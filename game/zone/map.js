'use strict';
// ------------------------------------------------------------------ the valley map
// The map button in the bottom bar opens the whole valley on a sheet of parchment
// (map/valley.png, drawn by tools/art/world/valleymap.py), north up. Tap a place
// and a marker goes up over it, with gold paw prints to follow: she walks there, and
// sees what there is to see on the way (it's under half a minute from one end of the valley
// to the other, at a run). Home's different: one tap on "Go home" (or the ranch, or the
// cabin) and she's there, from anywhere, any time.
// A place still behind the brambles says what's in the way instead. A pink pin marks
// where she is. The clock stands still while the map is open.
// Down in the mine the map works too: "Climb out" takes her up to the cave mouth, with
// everything she found, and so does "Go home", all the way.
// Loaded after sleep.js; shares the page's globals.

// where each place sits on the 160 x 240 map: its name's spot, and the patch a tap can land on
const MAP_PLACES = [
  {zone: 'cabin', entry: 'door', name: 'Your cabin', at: [47, 133], box: [36, 114, 58, 137], small: true},
  {zone: 'lake', entry: 'south', at: [44, 31], box: [4, 4, 86, 60]},
  {zone: 'ridge', entry: 'west', at: [122, 58], box: [86, 4, 156, 72]},
  {zone: 'whisperwood', entry: 'south', at: [60, 89], box: [4, 60, 132, 114]},
  {zone: 'home', entry: 'start', name: 'Everbloom Ranch', at: [91, 146], box: [4, 112, 120, 157]},
  {zone: 'town', entry: 'north', at: [66, 177], box: [4, 157, 116, 200]},
  {zone: 'cove', entry: 'boat', at: [140, 228], box: [118, 192, 156, 236]},
  {zone: 'island', entry: 'boat', at: [132, 176], box: [122, 148, 156, 184]},
  {zone: 'meadow', entry: 'north', at: [74, 217], box: [4, 200, 118, 236]},
];
const MAP_W = 160, MAP_H = 240;
const placeName = p => p.name || (zones[p.zone] ? zones[p.zone].Z.name : p.zone);
const placeHere = p => p.zone === (['glasshouse', 'longacre'].includes(G.zone) || inRoom() ? 'home' : G.zone);   // (the Butterfly House, the Long Acre and the farmhouse's other rooms are at the ranch)
const inMine = () => G.zone === 'mine';
const mapFrom = () => inMine() ? 'ridge' : Z.id;           // the mine's way out is the cave mouth on the ridge

// what's in the way, or null when she can go
function placeLock(p) {
  if (placeHere(p) || !zones[p.zone]) return null;
  const from = mapFrom();
  if (p.zone === from || nxRoute(from, p.zone)) return null;
  const south = ['town', 'meadow', 'cove', 'island'].includes(p.zone), north = ['lake', 'ridge'].includes(p.zone);
  if (south && !save.rescued.includes('fox')) return 'Brambles block the lane south of the ranch, for now. Something small might find a way through…';
  if (north && !has('rod')) return 'Brambles block the trail north of Whisperwood. Bram the fisherman goes up that way. He might know how to get through.';
  if (p.zone === 'cove') return 'Gull Cove is across the water. Bram rows out there; once he’s lent you his rod, he’ll take you along.';
  if (p.zone === 'island') return !has('rod') ? 'That’s a long way out to sea. You’d need to borrow a boat.' : 'Coconut Island’s a long row. Bram says he’ll show you the way once a few more animals are safely home.';
  return 'You can’t get there from here just yet.';
}

function mapHtml() {
  const pct = (v, of) => `${(v / of * 100).toFixed(2)}%`;
  const labels = MAP_PLACES.map((p, i) => {
    const cls = ['mplace', p.small ? 'small' : '', placeHere(p) ? 'here' : '', placeLock(p) ? 'shut' : ''].join(' ');
    return `<button class="${cls}" data-place="${i}" style="left: ${pct(p.at[0], MAP_W)}; top: ${pct(p.at[1], MAP_H)}">${placeHere(p) ? '<img class="mpin" src="map/pin.png" alt="You are here">' : ''}${placeName(p)}</button>`;
  }).join('');
  return `<img class="mapimg" src="map/valley.png" alt="">${labels}`;
}
function mapNote(text) { $('#map-note').textContent = text; }
// the two that take her there and then: home, and (down in the mine) back up into the daylight
document.head.insertAdjacentHTML('beforeend', `<style>
#map-go { display: flex; justify-content: center; gap: 10px; margin-top: 8px; }
#map-go:empty { display: none; }
#map-go .btn { display: inline-flex; align-items: center; gap: 7px; }
</style>`);
$('#map-note').insertAdjacentHTML('afterend', '<div id="map-go"></div>');
const atHome = () => ['home', 'cabin', 'glasshouse', 'longacre'].includes(G.zone) || inRoom();
function mapGo() {
  $('#map-go').innerHTML = (inMine() ? '<button type="button" class="btn ghost" id="map-leave">Climb out</button>' : '') + (atHome() ? '' : '<button type="button" class="btn" id="map-home">Go home</button>');
  if ($('#map-leave')) $('#map-leave').addEventListener('click', leaveMine);
  if ($('#map-home')) $('#map-home').addEventListener('click', () => goHome());
}
function openMap() {
  if (!save || G.intro || G.fade || G.sleeping) return;
  if (sheetOpen()) closeSheet();
  if (uiOn('#pawmenu')) show('#pawmenu', false);
  if (modal()) return;
  witch.path = []; witch.arrive = null;
  $('#map-art').innerHTML = mapHtml();
  mapGo();
  sizeMap();
  const here = MAP_PLACES.find(placeHere);
  const where = here && ({cabin: 'at home in your cabin', home: 'at the ranch', ridge: 'up on Mistpine Ridge', cove: 'at Gull Cove', island: 'on Coconut Island', wanderfield: 'out in Wanderfield', longacre: 'out on the Long Acre'}[here.zone] || `in ${placeName(here)}`);
  if (inMine()) mapNote('You’re down in the mine, under Mistpine Ridge. Everything you’ve found comes with you.');
  else mapNote(`${here ? `You’re ${where}. ` : ''}Tap a place, and the paw prints will show you the way.`);
  show('#map', true);
}
// up the rope to the cave mouth (mine.js)
function leaveMine() {
  if (!inMine() || G.fade) return;
  closeMap();
  setTimeoutGame(() => mineUp('rope'), .15);
}
function closeMap() { show('#map', false); }
// the map at the game's own pixel size where it fits, smaller where it doesn't
function sizeMap() {
  const w = stage.offsetWidth, h = stage.offsetHeight;
  const m = Math.min(3, (w - 40) / MAP_W, (h - VIEW.st - VIEW.sb - 92 - (VIEW.st ? 212 : 150) - (inMine() ? 150 : atHome() ? 0 : 50)) / MAP_H);   // room for the buttons, and in the mine for the hearts
  const art = $('#map-art');
  art.style.width = `${Math.floor(MAP_W * m)}px`; art.style.height = `${Math.floor(MAP_H * m)}px`;
  art.style.fontSize = `${Math.max(10, Math.round(5.4 * m))}px`;
}
function goPlace(p) {
  const lock = placeLock(p);
  if (lock) { mapNote(lock); return; }
  if (['home', 'cabin'].includes(p.zone)) { goHome(p); return; }
  save.tut.mapped = 1;
  if (inMine()) { leaveMine(); if (p.zone === 'ridge') return; } else closeMap();
  if (!placeHere(p)) pointTo(p);
}
// home, from wherever she is
function goHome(p = MAP_PLACES.find(p => p.zone === 'home')) {
  if (G.fade || !save) return;
  closeMap();
  if (placeHere(p)) return;
  save.tut.mapped = 1; save.tut.homed = 1;
  if (inMine()) { MN.up = false; MN.swing = MN.queue = null; }
  setTimeoutGame(() => travel({to: p.zone, entry: p.entry}), .15);
}
// a marker over a place, till she's there. (If somebody's waiting for her there, theirs is up
// already, and it's a better one. And if somebody's waiting somewhere else, theirs comes back after.)
function pointTo(p) {
  if (G.way && G.way.zone === p.zone) return;
  G.way = {key: 'map:' + p.zone, zone: p.zone, at: null, text: placeName(p), since: G.t, map: true, art: {icon: 'paw'}};
}
// a tap anywhere on a place counts, not just on its name
$('#map-art').addEventListener('click', e => {
  const b = e.target.closest('[data-place]');
  if (b) { goPlace(MAP_PLACES[+b.dataset.place]); return; }
  const r = $('#map-art').getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * MAP_W, y = (e.clientY - r.top) / r.height * MAP_H;
  const p = MAP_PLACES.find(p => x >= p.box[0] && x <= p.box[2] && y >= p.box[1] && y <= p.box[3]);
  if (p) goPlace(p);
});
$('#map-x').addEventListener('click', closeMap);
$('#mapbtn').addEventListener('click', () => uiOn('#map') ? closeMap() : openMap());
TIPS.push({key: 'map', text: 'The map shows the way', at: '#mapbtn', when: () => !G.intro && G.t > 90 && idleFor(4) && save.tut.picked,
           done: () => save.tut.mapped, secs: 8});
