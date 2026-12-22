'use strict';
// The fawn: hide-and-seek in the Misty Reeds at Lakeside. Its hoofprints go into
// the thick reed beds by the marsh pools. Tap them and it peeks at you over the
// reeds, and ducks: it thinks it's a game. The game itself is reeds.js: find it
// by its ears, its prints, and what the water can see, till it's hiding behind the
// thinnest tree in the marsh; and then it comes home.
// At the ranch it lives in the straw shelter, curls up there at night, and at
// two hearts leaves wildflowers by it each morning; at three, now and then a
// four-leaf clover. Loaded after pack.js; shares the page's globals.

// ------------------------------------------------------------------ the art: a sheet of its own (tools/art/world/fawn.py)
const FW = {img: null, rects: null, sheet: -1};
Promise.all([loadImage('wild/fawn.png'), fetch('wild/fawn.json').then(r => r.json())])
  .then(([i, j]) => { FW.img = i; FW.rects = j; FW.sheet = SHEETS.push(i) - 1; fawnInit(); })
  .catch(e => console.error(e));
// its sprites, in a zone's own list, once the sheet's in
function fawnArt(zone) {
  if (!FW.rects) return false;
  if (!zone.sprites.fawn_open) for (const [n, r] of Object.entries(FW.rects)) zone.sprites[n] = r.concat(FW.sheet);
  return true;
}
// the reed beds round the marsh pools: [the middle, the base]
const FAWN_BEDS = [[300, 297], [318, 270], [336, 238], [368, 268], [364, 309]];
// at the ranch: by day beside its straw shelter, at night curled up in the doorway
const FAWN_HOME = [746, 336], FAWN_BED = [724, 329];
// the lake's rescue spot (its hoofprints), the beds as scenery, and its place at the ranch
function fawnInit() {
  const lake = zones.lake, home = zones.home;
  if (lake) {
    lake.Z.rescues = lake.Z.rescues || {};
    lake.Z.rescues.fawn = lake.Z.rescues.fawn || {at: [326, 287], stand: [334, 345], r: 18, face: 'up'};   // stood back, so she can see every clump
    if (!lake.fawnBeds && fawnArt(lake.Z)) {
      lake.fawnBeds = FAWN_BEDS.map(([x, base], i) => {
        const [, , w, h] = FW.rects['fawn_bed' + i];
        return {sprite: 'fawn_bed' + i, x: x - (w >> 1), y: base - h + 1, base, wind: [h - 5, 1.1, 2.7], alpha: 1, fawnBed: i};
      });
      lake.props.push(...lake.fawnBeds);
    }
  }
  if (home) {
    home.Z.homes = home.Z.homes || {}; home.Z.homes.fawn = FAWN_HOME; fawnArt(home.Z);
    const s = home.Z.spots.find(s => s.id === 'shelter');        // she stands to the side, so it's not hidden behind her
    if (s) { s.stand = [712, 340]; s.r = 28; }
  }
}
const fawnBed = i => zones.lake && zones.lake.fawnBeds && zones.lake.fawnBeds[i];
function fawnBedAt(x, y) {
  let best = -1, bd = 1e9;
  FAWN_BEDS.forEach(([bx, base], i) => {
    if (Math.abs(x - bx) > 15 || y < base - 24 || y > base + 4) return;
    const d = Math.hypot(x - bx, y - (base - 9));
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}
// a shake through a clump: quick, and dying away
const RUSTLE = .55;
function reedRustle(i, secs = RUSTLE) { const p = fawnBed(i); if (p) p.rustle = G.t + secs; }
const _windyFawn = windy;
windy = function (p, name, t, alpha) {
  if (p.fawnBed === undefined || !(p.rustle > G.t)) return _windyFawn(p, name, t, alpha);
  const gust = .6 + .4 * Math.sin(t * .55 - p.x * .018 + p.y * .006), k = Math.min(1, (p.rustle - G.t) / .3);
  const amp = 2.4 * k / Math.max(.25, G.wind * gust);                 // undoes the breeze's own scaling
  _windyFawn({x: p.x, y: p.y, wind: [p.wind[0], amp, .2]}, name, t, alpha);
};

// ------------------------------------------------------------------ the fawn among the reeds
// How far it's up out of a clump: hid (none of it), ears (the tips over the
// top), peek (its eyes too), up (sprung right out). It's drawn behind the
// clump, cut off below the clump's top, so only what's over the reeds shows.
const SINK = {hid: 12, ears: 5, peek: 0, up: -3};
function fawnInReeds(items, i, sink, name, at) {
  const [bx, base] = FAWN_BEDS[i], [x, y] = at || [bx, base - 2 + sink];
  if (y >= base - 2 + SINK.hid) return;
  items.push([base - .5, () => {
    ctx.save(); ctx.beginPath(); ctx.rect(bx - 15, base - 60, 31, 54); ctx.clip();
    feet(name, x, Math.round(y));
    ctx.restore();
  }]);
}
const lerp = (a, b, k) => a + (b - a) * k;
// rising (k 0..1 over up), holding, then ducking back down
function bob(k, from, to, up = .22, hold = 1, down = .22) {
  if (k < up) return lerp(from, to, ease(k / up));
  if (k < up + hold) return to;
  return lerp(to, from, ease(Math.min(1, (k - up - hold) / down)));
}

// the state outside the game: its first peek, and after the game, by her feet till the card's gone
const FWS = {peek: null};

// her words, said just below her, so the reeds stay in sight
function fsay(text, secs = 2.2) {
  bubble(text, witch.x, witch.y + 8, secs);
  G.bubbleAt[1] += $('#bubble').offsetHeight / 2;
  placeBubble();
}

// ------------------------------------------------------------------ meeting it
function fawnTap(x, y) {
  if (!save || Z.id !== 'lake' || rescued('fawn') || MG) return false;
  const r = R('fawn');
  if (!r || (fawnBedAt(x, y) < 0 && !near(x, y, r.at, r.r))) return false;
  walkTo(r.stand[0], r.stand[1], () => { faceTo(r); setTimeoutGame(fawnMeet, .2); });
  return true;
}
const _wildTapFawn = wildTap;
wildTap = function (x, y) { return fawnTap(x, y) || _wildTapFawn(x, y); };

function fawnMeet() {
  if (MG || rescued('fawn') || Z.id !== 'lake' || G.busy) return;
  const first = !save.met.includes('fawn'), i = 1, k = first ? 1 : .35;
  G.busy = true;
  if (first) fsay('Hoofprints… They go right into the reeds.', 2.2);
  setTimeoutGame(() => { if (Z.id !== 'lake') return; reedRustle(i); FWS.peek = {i, t0: G.t}; }, 1.2 * k);
  setTimeoutGame(() => { if (Z.id !== 'lake') return; G.bangUntil = G.t + 1.2; }, 1.7 * k);
  setTimeoutGame(() => {
    if (Z.id !== 'lake') return;
    fsay(first ? 'A fawn! It thinks you can’t see it… It wants to play!' : 'There it is! Ready or not…', first ? 3 : 2);
    tracked('fawn', 'Play hide-and-seek with the fawn in the Misty Reeds.');
  }, 2.4 * k);
  setTimeoutGame(() => {
    FWS.peek = null;
    if (Z.id !== 'lake') { G.busy = false; return; }
    fawnGame();
  }, first ? 4.4 : 2.2);
}

// ------------------------------------------------------------------ drawing: its first peek, and by her feet after
function fawnItems(items, t) {
  if (!save || !FW.rects) return;
  if (Z.id === 'lake') {
    fawnArt(Z);
    const p = FWS.peek;
    if (p) fawnInReeds(items, p.i, bob(G.t - p.t0, SINK.hid, SINK.peek, .3, 1.6, .3), 'fawn_teary');
    if (W_.fawn && W_.fawn.at && !MG) { const [x, y] = W_.fawn.at; items.push([y, () => feet(Math.floor(t * 2.5) % 4 ? 'fawn_joy' : 'fawn_closed', x, y)]); }
  }
  if (Z.homes && rescued('fawn')) {                                // at home in front of the shelter: lying down at night
    fawnArt(Z);
    const [x, y] = night() ? FAWN_BED : Z.homes.fawn, blink = (t % 3.9) < .14;
    const hid = fawnHiding(), tree = (memOf('fawn') || {}).hide && cuArt(Z);
    if (tree) items.push([FN_SAPLING[1], () => { giftShadow(FN_SAPLING[0], FN_SAPLING[1], 7); feet('cu_skinny', ...FN_SAPLING); }]);
    if (hid && tree) items.push([FN_SAPLING[1] - .5, () => feet(hid === 'hid' ? 'fawn_closed' : 'fawn_joy', FN_SAPLING[0], FN_SAPLING[1] - 1 - (hid === 'found' ? Math.round(Math.abs(Math.sin(G.t * 9)) * 2) : 0))]);
    else items.push([y, () => feet(night() ? 'fawn_lie' : blink ? 'fawn_closed' : 'fawn_open', x, y)]);
  }
}
const _wildItemsFawn = wildItems;
wildItems = function (items, t) { _wildItemsFawn(items, t); fawnItems(items, t); };
$('#gift-ok').addEventListener('click', () => { if (rescued('fawn')) delete W_.fawn; });

// ------------------------------------------------------------------ when she's at the lake
const _wildEnteredFawn = wildEntered;
wildEntered = function (id) {
  _wildEnteredFawn(id);
  fawnInit();
  if (id === 'lake') {
    const s = Z.spots.find(s => s.id === 'prints');
    if (s && rescued('fawn')) s.text = 'The fawn’s little hoofprints, going into the reeds. It lives at the ranch now.';
  }
};
const _hintForFawn = hintFor;
hintFor = function () {
  if (Z.id === 'lake' && save && !rescued('fawn')) return ['Something shy is hiding<br>in the Misty Reeds.', true];
  return _hintForFawn();
};

// ------------------------------------------------------------------ at the ranch: what it loves, and what it gives back
CARE.fawn = {fav: ['lavender', 'sunflower', 'carrot'], pet: 'The fawn leans its head into your hand. Its ears go all soft.'};
PERKS.fawn = {gift: 'Wildflowers from its morning walk', help: 'Brings you a four-leaf clover now and then'};
GIFT_AT.fawn = [696, 338];
['bluebell', 'daisy', 'clover'].forEach(giftImg);
const _giftForFawn = giftFor;
giftFor = function (k) {
  if (k !== 'fawn') return _giftForFawn(k);
  const r = hashStr(dayKey() + ':fawn');
  const g = r % 2 ? {bluebell: 2} : {daisy: 2};
  if (friendHearts('fawn') >= 3 && (r >>> 3) % 3 === 0) g.clover = 1;
  return g;
};
const _giftLineFawn = giftLine;
giftLine = function (k, g) {
  if (k !== 'fawn') return _giftLineFawn(k, g);
  const f = g.bluebell ? 'Two bluebells' : 'Two daisies';
  return g.clover ? `${f}, and a four-leaf clover! The fawn looks very proud.` : `${f}, laid by the shelter. One's a little nibbled.`;
};
const _drawGiftFawn = drawGift;
drawGift = function (k, t) {
  if (k !== 'fawn') return _drawGiftFawn(k, t);
  const g = giftFor(k), [x, y] = GIFT_AT[k], fl = g.bluebell ? 'bluebell' : 'daisy';
  giftShadow(x, y - 1, g.clover ? 20 : 14);
  giftIcon(fl, x - 4, y); giftIcon(fl, x + 3, y + 1);
  if (g.clover) giftIcon('clover', x + 10, y);
  const ph = (t + (hashStr(k) % 10) * .31) % 2.8;
  if (ph < .85) drawSparkle(x + 5, y - 12, ph, true);
};
const _perkLineFawn = perkLine;
perkLine = (k, n) => k === 'fawn' && n === 3 ? (giftsOf(), ' Now it helps out: now and then it brings a four-leaf clover with its gift.') : _perkLineFawn(k, n);
