'use strict';
// Coconut Island: a long row out past Gull Cove. A waterfall into a warm lagoon, a beach with
// half a boat on it, palms to shake, fruit to pick, fish and bugs that live nowhere else, and
// four animals who could do with a hand (islanders.js, and a game for each of them after it).
//
//   Getting there   Bram writes once a few of them are home and she has the rod. After that the
//                   Dumpling asks where to, wherever it's tied up
//   The weather     its own. It never snows
//   The sea         laps all the way round
//
// The map is tools/art/world/coconut.py; its fruit, fish and bugs are world/islebits.py, in with everybody else's.
// Loaded after acre.js and christmas.js; shares the page's globals.

const ISLE_FROM = 5;                                                       // how many she's rescued before Bram writes
const isleOpen = () => !!save && has('rod') && !!zones.island && (save.rescued.length >= ISLE_FROM || !!visitedOf().island);
const onIsle = () => G.zone === 'island';

// ------------------------------------------------------------------ getting there
MAIL.isle = {from: 'Bram', icon: 'coconut', after: () => has('rod') && save.rescued.length >= ISLE_FROM,
  text: 'It’s Bram. I was out past the cove at first light and there’s an island there. I’ve been fishing these waters forty years and nobody mentioned it.\n\nPalm trees. A waterfall. And I’m nearly certain a monkey threw a banana at me.\n\n' +
        'I’ve marked it on your map. The Dumpling knows the way now, so next time you’re at the jetty, just tell her where to.',
  ps: 'P.S. It was a good shot, to be fair.'};
const BOAT_TO = {
  town: ['Bramblebrook', 'face_bram', () => 'Back to the jetty, and Bram.'],
  cove: ['Gull Cove', 'seashell', () => 'Shells, gulls and a sandcastle.'],
  island: ['Coconut Island', 'coconut', () => { const n = isleLeft().length; return !visitedOf().island ? 'Bram says there’s a monkey.' : n ? `${n > 1 ? `${cap(NUM[n])} animals` : 'Somebody'} there could still do with a hand.` : 'Palm trees, and everybody’s games.'; }],
};
function boatSheet() {
  const way = G.way && G.way.zone !== G.zone && nxRoute(G.zone, G.way.zone), want = way && way.spot && BOAT_TO[way.to] ? way.to : null;
  const list = Object.keys(BOAT_TO).filter(z => z !== G.zone).sort((a, b) => (b === want) - (a === want) || (b === 'island') - (a === 'island'));
  openSheet('boat', 'Where to?', null, list.map(z => { const [n, pic, line] = BOAT_TO[z]; return `<button type="button" class="need tap" data-row="${z}">${fitImg(pic, 44, 40)}<div style="flex: 1; text-align: left"><b>${n}</b><small>${line()}</small></div><span class="go">›</span></button>`; }).join(''));
  $('#sheet-body').querySelectorAll('[data-row]').forEach(b => b.addEventListener('click', () => { closeSheet(); rowTo(b.dataset.row); }));
}

// ------------------------------------------------------------------ what it's like there
wxHere = (was => w => { w = was(w); return onIsle() && w === 'snow' ? 'sunny' : w; })(wxHere);
// the sea washes up the sand and slides back, all the way round (Z.shore: x, y, and which way the beach is, in tenths)
function drawShore(t) {
  const S = Z.shore, x0 = cam.x - 8, x1 = cam.x + VW + 8, y0 = cam.y - 8, y1 = cam.y + VH + 8, foam = [];
  if (cam.y + VH < 360) return;
  ctx.fillStyle = 'rgba(150,216,222,.55)';
  for (let i = 0; i < S.length; i += 4) {
    const x = S[i], y = S[i + 1];
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    const n = i / 4, dx = S[i + 2] / 10, dy = S[i + 3] / 10, w = Math.sin(t * 1.1 - n * .045) * .5 + .5, up = w * w * 5.5;
    for (let k = 1; k < up; k += 2) ctx.fillRect(q(x + dx * k), q(y + dy * k), 2, 2);
    const lace = Math.sin(n * .74 + t * 1.3) + Math.sin(n * .23 - t * .7);           // the foam breaks up into lace
    if (lace > -1.1) foam.push(q(x + dx * up), q(y + dy * up), lace > .3 ? 2 : 1);
    const out = Math.sin(n * .26 + t * .9) + Math.sin(n * .1 - t * .6);              // and a wave further out, in patches
    if (out > .9) { const o = 7 + w * 4; foam.push(q(x - dx * o), q(y - dy * o), 1); }
  }
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < foam.length; i += 3) ctx.fillRect(foam[i], foam[i + 1], foam[i + 2], 1);
  const G_ = Z.pond.glints, tick = Math.floor(t / .4);                               // and it winks in the sun
  for (let k = 0; k < 16; k++) {
    let h = (tick * 131 + k * 197) % 9973; h = (h * 7919) % 9973;
    const [x, y] = G_[h % G_.length];
    if (y < 330 || !inView(x, y, 2)) continue;
    dot(x, y, '#ffffff');
    if ((t / .4) % 1 < .5) { dot(x - 1, y, 'rgba(214,244,246,.8)'); dot(x + 1, y, 'rgba(214,244,246,.8)'); }
  }
}
// a banana plant with no bananas left on it looks like one
function isleTick() {
  if (!onIsle() || !save) return;
  for (const tr of fruitTrees()) if (tr.fruit === 'banana') { tr.p.fruited = tr.p.fruited || tr.p.sprite; tr.p.sprite = foraged(tr.key) ? tr.p.fruited.replace('nana', 'bare') : tr.p.fruited; }
}
const _cabinTickCI = cabinTick;
cabinTick = function (dt) { _cabinTickCI(dt); isleTick(); };
