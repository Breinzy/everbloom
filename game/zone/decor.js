'use strict';
// Decorating the cabin and the ranch.
//
// A paintbrush button, at home and in the cabin, once there's something to put out. Tap
// it, and the world holds still: what she owns is in a tray along the bottom, and
// everything she's put out can be dragged about. A tap on something in the tray puts it
// down in the middle of the view; a tap on something already out turns it round or puts
// it away. Felix's shop is the other half of the tray.
//
// It can't go wrong. Whatever's let go of hops to the nearest place it fits: never on
// somebody, never over a door, never where it'd wall something off. Pictures find the
// nearest wall, little things the nearest table or shelf, rugs go under everything.
//
// What she has to start with comes out of the moving boxes. Every evening by the fire
// leaves a photograph to hang. And at Christmas (christmas.js knows when) Alec's already
// been round the whole place with a box of his own: that set comes down by itself on
// Twelfth Night, and goes back up next year, just where she left it.
//
// save.decor: {own: {id: how many are in the tray}, put: [{i: id, z: zone, x, y, f, m, s}],
//              box: moving boxes emptied, ph: photographs given, xm: 1 once Alec's been round, on, used, wish, gn}
//   x, y: the middle of its foot; f: turned round; m: the wall or table it's on; s: 1, Alec's Christmas things
// Loaded after evenings.js; shares the page's globals.

// ------------------------------------------------------------------ everything there is
// k: stand, flat (under everything), wall, small (goes on tables). at: in, out or both.
// n: how many pictures it moves through, p seconds each (seq: in what order). foot: what's solid of it, as
// [from, to] either side of its middle, and d deep. g: its light after dark, from its top left corner.
const DCP = {
  bench: {t: 'Bench', c: 120, at: 'out', k: 'stand', foot: [[-15, 15]], d: 7, say: ['The bench is warm from the sun. Room for two, or for one and a dog.', 'You sit for a minute. Nobody needs anything. It’s lovely.']},
  swing: {t: 'Swing seat', c: 260, at: 'out', k: 'stand', n: 3, p: .5, foot: [[-21, 21]], d: 6, say: ['It creaks a little on the way back. That’s the best bit.', 'Yuuki’s tried it. She’d rather not talk about it.']},
  lights: {t: 'Lights', c: 90, at: 'out', k: 'stand', n: 2, p: .9, foot: [[-32, -28], [28, 32]], d: 3, g: [[12, 14, 15, .4], [33, 18, 17, .4], [54, 14, 15, .4]], say: ['They come on by themselves at dusk.']},
  gnome: {t: 'Gnome', c: 40, at: 'out', k: 'stand', foot: [[-5, 5]], d: 4, say: ['You’re fairly sure he was looking the other way yesterday.', 'He was over there before. He was definitely over there.', 'The gnome says nothing. He never does, when you’re looking.']},
  pinwheel: {t: 'Pinwheel', c: 25, at: 'out', k: 'stand', n: 3, p: .12, foot: [[-2, 2]], d: 3, say: ['It never stops. There’s always a bit of breeze up here.']},
  birdbath: {t: 'Birdbath', c: 110, at: 'out', k: 'stand', foot: [[-6, 6]], d: 5, say: ['The birds have very strong opinions about whose turn it is.', 'There’s one feather in it. Somebody’s had a good wash.']},
  fountain: {t: 'Fountain', c: 400, at: 'out', k: 'stand', n: 3, p: .16, foot: [[-18, 18]], d: 14, say: ['It sounds like rain on a good day.', 'There’s a coin at the bottom already. Not yours.']},
  barrel: {t: 'Barrel', c: 45, at: 'out', k: 'stand', foot: [[-10, 10]], d: 6, say: ['It used to have apples in. Now it has bees.']},
  tulips: {t: 'Tulips', c: 25, at: 'out', k: 'stand', foot: [[-14, 14]], d: 5, say: ['Pink ones, yellow ones, and one that hasn’t decided.']},
  arch: {t: 'Rose arch', c: 180, at: 'out', k: 'stand', foot: [[-22, -16], [16, 22]], d: 5, say: ['You could walk through this all day. You might.']},
  picnic: {t: 'Picnic', c: 70, at: 'out', k: 'flat', say: ['Somebody’s already had the corner off that sandwich. Somebody grey.']},
  stones: {t: 'Stones', c: 15, at: 'out', k: 'flat', say: ['You have to do them without touching the grass. Those are the rules.']},
  toadstools: {t: 'Toadstools', c: 35, at: 'out', k: 'stand', foot: [[-10, 10]], d: 5, say: ['Just the right height for a hedgehog.']},
  flamingo: {t: 'Flamingo', c: 50, at: 'out', k: 'stand', foot: [[-3, 3]], d: 3, say: ['Alec’s idea.', 'It’s plastic. The owl still hasn’t forgiven it.']},
  picket: {t: 'Fence', c: 15, at: 'out', k: 'stand', foot: [[-15.5, 15.5]], d: 3, say: ['Nice and straight. Well. Nearly.']},
  well: {t: 'Wishing well', c: 350, at: 'out', k: 'stand', foot: [[-16, 16]], d: 12, say: ['One wish a day. Those are its rules, not yours.']},
  tent: {t: 'Tent', c: 300, at: 'out', k: 'stand', foot: [[-20, 20]], d: 12, say: ['It smells of grass and torches. There’s a very small sleeping bag in there.', 'Somebody’s been asleep in here. There’s fluff.']},

  monstera: {t: 'Monstera', c: 60, at: 'in', k: 'stand', foot: [[-6, 6]], d: 5, say: ['A new leaf! It’s still all rolled up.', 'You tell it it’s doing very well. It is.']},
  lamp: {t: 'Lamp', c: 90, at: 'in', k: 'stand', foot: [[-5, 5]], d: 4, g: [[10, 14, 34, .5], [10, 14, 15, .4]], say: ['The good sort of light. The going-nowhere sort.']},
  beanbag: {t: 'Beanbag', c: 90, at: 'in', k: 'stand', foot: [[-13, 13]], d: 8, say: ['You sit down. You may never get up.', 'There’s a dent in it exactly the shape of a shih tzu.']},
  cattree: {t: 'Cat tree', c: 160, at: 'in', k: 'stand', foot: [[-15, 15]], d: 8, say: ['It’s got a top deck, a middle deck, and a cave. He’ll sleep in the box it came in.', 'Queso’s tested every level. The top one’s his. They’re all his.']},
  gramophone: {t: 'Gramophone', c: 220, at: 'in', k: 'stand', foot: [[-11, 11]], d: 7},
  rug_heart: {t: 'Heart rug', c: 80, at: 'in', k: 'flat', say: ['Pink, soft, and already full of dog hair.']},
  rug_cloud: {t: 'Cloud rug', c: 80, at: 'in', k: 'flat', say: ['It’s like standing on nothing at all.']},
  fairy: {t: 'Fairy lights', c: 40, at: 'in', k: 'wall', n: 2, p: .8, g: [[10, 10, 14, .4], [29, 12, 16, .4], [48, 10, 14, .4]], say: ['Once these are up, they’re never coming down. Everyone knows that.']},
  moon: {t: 'Moonlit lake', c: 60, at: 'in', k: 'wall', say: ['It’s Lakeside, on a clear night. You can almost hear it.']},
  fox: {t: 'Fox picture', c: 60, at: 'in', k: 'wall', say: ['He wouldn’t sit still for it. It’s a very good likeness.']},
  mirror: {t: 'Mirror', c: 70, at: 'in', k: 'wall', say: ['You look like somebody who lives here.']},
  shelf: {t: 'Plant shelf', c: 55, at: 'in', k: 'wall', say: ['Water the middle one. The cactus will let you know.']},
  hanging: {t: 'Hanging pot', c: 35, at: 'in', k: 'wall', say: ['Queso’s been looking at the bit that dangles.']},
  bunting: {t: 'Bunting', c: 35, at: 'both', k: 'wall', say: ['No reason. It’s just a nice day.']},
  cactus: {t: 'Cactus', c: 25, at: 'in', k: 'small', say: ['It’s in flower! Don’t hug it.']},
  books: {t: 'Books', c: 20, at: 'in', k: 'small', say: ['You’re halfway through the bottom one. You have been since March.']},
  candles: {t: 'Candles', c: 30, at: 'in', k: 'small', g: [[9, 4, 18, .5]], say: ['Vanilla, and something Alec calls “forest”.']},
  vase: {t: 'Flowers', c: 25, at: 'in', k: 'small', say: ['They’re from the meadow. They always are.']},
  teaset: {t: 'Tea set', c: 30, at: 'in', k: 'small', say: ['Two cups. Alec has his with far too much sugar.']},

  candy: {t: 'Candy cane', c: 20, at: 'both', k: 'stand', foot: [[-4, 4]], d: 3, x: 1, say: ['Not a real one. Yuuki’s checked.']},
  reindeer: {t: 'Reindeer', c: 90, at: 'out', k: 'stand', n: 2, p: .9, foot: [[-11, 12]], d: 5, x: 1, g: [[19, 24, 24, .4]], say: ['The real deer came up and had a good look at it. It wasn’t impressed.']},
  sleigh: {t: 'Sleigh', c: 140, at: 'out', k: 'stand', foot: [[-23, 23]], d: 9, x: 1, say: ['It’s for show. Dragon’s offered to pull it, though.', 'Pika sat in it for ten minutes this morning, looking important.']},
  snowlan: {t: 'Red lantern', c: 30, at: 'both', k: 'stand', foot: [[-6, 6]], d: 4, x: 1, g: [[7, 12, 22, .5]], say: ['There’s a real candle in it. It hasn’t gone out once.']},
  potfir: {t: 'Little fir', c: 45, at: 'both', k: 'stand', n: 2, p: .9, foot: [[-7, 7]], d: 5, x: 1, g: [[13, 20, 22, .35]], say: ['Too small for a star. It got one anyway.']},
  nut: {t: 'Nutcracker', c: 50, at: 'both', k: 'stand', foot: [[-5, 5]], d: 4, x: 1, say: ['He takes his job extremely seriously. Nobody knows what it is.']},
  gifts: {t: 'Presents', c: 40, at: 'both', k: 'stand', foot: [[-17, 17]], d: 6, x: 1, say: ['They’re empty. You’ve shaken every one of them to be sure.']},
  wreath: {t: 'Wreath', c: 35, at: 'both', k: 'wall', x: 1, say: ['Holly, a bit of fir, and a very big bow.']},
  garland: {t: 'Garland', c: 40, at: 'both', k: 'wall', n: 2, p: .9, x: 1, g: [[12, 9, 14, .35], [30, 13, 14, .35], [48, 9, 14, .35]], say: ['There was more of it. The goat got to it first.']},
  chain: {t: 'Paper chain', c: 15, at: 'in', k: 'wall', x: 1, say: ['Alec made every link. It took him two evenings, and he’d like that known.']},
  star: {t: 'Paper star', c: 25, at: 'in', k: 'wall', x: 1, g: [[12, 15, 20, .4]], say: ['It turns, very slowly, all by itself.']},
  advent: {t: 'Candle ring', c: 40, at: 'in', k: 'small', x: 1, g: [[15, 5, 22, .5]], say: ['Four candles, and Alec lit every one of them with the same match. He’s still talking about it.']},
  ginger: {t: 'Gingerbread', c: 45, at: 'in', k: 'small', x: 1, say: ['There’s a bite out of the chimney. There are two suspects, and they’re both looking at the ceiling.']},
  cocoa: {t: 'Cocoa', c: 20, at: 'in', k: 'small', x: 1, say: ['One with marshmallows, one with nearly all the marshmallows.']},
  bear: {t: 'Teddy bear', c: 35, at: 'in', k: 'small', x: 1, say: ['He’s been here longer than you have. He says you can stay.']},
};
const dcDef = id => DCP[id] || (/^photo\d$/.test(id) ? {t: `Photo ${+id[5] + 1}`, c: 0, at: 'in', k: 'wall', photo: +id[5]} : /^shot\d\d?$/.test(id) ? {t: 'Your photo', c: 0, at: 'in', k: 'wall', shot: +id.slice(4)} : null);      // (shots: hers, from the studio: roomstudio.js)
const dcFits = (id, zone) => { const d = dcDef(id); return !!d && !(zone === 'longacre' && d.k === 'wall') && (d.at === 'both' || d.at === (dcIn(zone) ? 'in' : 'out')); };
const dcIn = zone => zone === 'cabin' || !!ROOMS[zone];                       // indoors: the farmhouse, and the rooms she's had put on it (rooms.js)

// what comes out of each moving box
const DC_BOX = {1: ['books', 'candles', 'lamp'], 2: ['teaset', 'vase', 'cactus'], 3: ['beanbag', 'bunting', 'gnome']};
// where Alec puts his Christmas things: inside, and out
const DC_XMAS = [
  ['wreath', 'cabin', 166, 56], ['garland', 'cabin', 81, 52], ['star', 'cabin', 25, 64], ['chain', 'cabin', 118, 216], ['ginger', 'cabin', 64, 304], ['cocoa', 'cabin', 30, 243],
  ['bear', 'cabin', 27, 127], ['nut', 'cabin', 122, 373], ['snowlan', 'cabin', 183, 262],
  ['potfir', 'home', 368, 208], ['snowlan', 'home', 272, 250], ['snowlan', 'home', 324, 250], ['reindeer', 'home', 393, 332], ['sleigh', 'home', 440, 334], ['gifts', 'home', 440, 356],
  ['wreath', 'home', 695, 160], ['garland', 'home', 668, 157], ['garland', 'home', 722, 157], ['potfir', 'home', 660, 217], ['potfir', 'home', 730, 217],
  ['nut', 'home', 463, 629], ['nut', 'home', 515, 629], ['candy', 'home', 466, 662], ['candy', 'home', 512, 662], ['candy', 'home', 466, 722], ['candy', 'home', 512, 722], ['candy', 'home', 466, 746], ['candy', 'home', 512, 746],
];

// ------------------------------------------------------------------ the art (tools/art/world/decor.py: the sheet has everything on it twice, the lower half facing the other way)
const DC = {j: null, img: null, at: {}, sig: null, tab: 'mine', hold: null, sel: null, pick: null, pan: null, tile: null, cx: 0, cy: 0, tray: 100, acc: 0, wake: 0, notes: [], thumbs: {}, bird: null, ph: null};
artSheet('decor', ['wild/decor.png', 'wild/decor.json'], (i, j) => {
  DC.at.plain = SHEETS.push(i) - 1;
  // the photographs: six frames, and sixteen for the studio's, filled in as the pictures load
  const c = document.createElement('canvas'), [fx, fy, w, h] = j.d_photo;
  c.width = 22 * w; c.height = h;
  for (let n = 0; n < 22; n++) c.getContext('2d').drawImage(i, fx, fy, w, h, n * w, 0, w, h);
  DC.ph = {c, sheet: SHEETS.push(c) - 1, w, h, got: {}};
  DC.img = i; DC.j = j;
});
function dcArt(zs) {                                                       // the pieces' pictures, in a zone's list: with snow on them, if it's snowed
  const white = zs === zones.home && SNOW.on, half = DC.img.height / 2;
  const both = Object.entries(DC.j).flatMap(([n, [x, y, w, h]]) => [[n, [x, y, w, h]], [n + '_f', [x, y + half, w, h]]]);
  if (white && !DC.at.white) DC.at.white = SHEETS.push(snowSheet(DC.img, Object.fromEntries(both.filter(([n]) => { const d = DCP[n.slice(2).replace(/_f$/, '').replace(/\d$/, '')]; return d && !d.x && d.k === 'stand' && d.at === 'out'; })), [])) - 1;
  const S = white ? DC.at.white : DC.at.plain;
  if (zs.dcSheet === S) return;
  zs.dcSheet = S;
  for (const [n, r] of both) zs.Z.sprites[n] = [...r, S];
  for (let n = 0; n < 22; n++) { const k = n < 6 ? 'd_photo' + n : 'd_shot' + (n - 6); zs.Z.sprites[k] = zs.Z.sprites[k + '_f'] = [n * DC.ph.w, 0, DC.ph.w, DC.ph.h, DC.ph.sheet]; }
}
function dcPhotos() {                                                      // each evening's photograph, made small enough for its frame
  if (!DC.ph) return;
  for (let n = 0; n < 6; n++) {
    const src = !DC.ph.got[n] && evePhotoOf(n);
    if (!src) continue;
    DC.ph.got[n] = 1;
    const im = new Image();
    im.onload = () => {
      const s = document.createElement('canvas'), k = s.getContext('2d');
      s.width = 72; s.height = 52; k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high';
      k.drawImage(im, 14, 82, 144, 104, 0, 0, 72, 52);
      const g = DC.ph.c.getContext('2d');
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(s, n * DC.ph.w + 3, 3, 18, 13);
      delete DC.thumbs['photo' + n];
    };
    im.src = src;
  }
  for (let n = 0; n < 16; n++) {                                          // and hers, off the middle of each
    const src = !DC.ph.got[n + 6] && Store.photo(8 + n);
    if (!src) continue;
    DC.ph.got[n + 6] = 1;
    const im = new Image();
    im.onload = () => { const g = DC.ph.c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, 1, 15, 76, 55, (n + 6) * DC.ph.w + 3, 3, 18, 13); delete DC.thumbs['shot' + n]; };
    im.src = src;
  }
}
function shotFresh(n) { if (DC.ph) { delete DC.ph.got[n + 6]; delete DC.thumbs['shot' + n]; dcPhotos(); } }      // a new one in that place
const dcName = (id, frame) => { const d = dcDef(id); return 'd_' + id + (d.n ? frame || 0 : ''); };
const dcShot = id => /^photo/.test(id) ? +id[5] : /^shot\d/.test(id) ? 6 + +id.slice(4) : -1;                   // which frame it's in, if it's a photograph
const dcSize = id => { const r = dcShot(id) >= 0 ? DC.j.d_photo : DC.j[dcName(id)]; return [r[2], r[3]]; };
function dcThumb(id) {                                                     // for the cards: a photograph's own is made here, once it's in its frame
  const ph = dcShot(id);
  if (ph < 0) return icoURL('dc_' + dcName(id).slice(2));
  if (!DC.ph.got[ph]) return icoURL('dc_photo');
  if (DC.thumbs[id]) return DC.thumbs[id];
  const c = document.createElement('canvas'), [w, h] = dcSize(id);
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(DC.ph.c, ph * DC.ph.w, 0, w, h, 0, 0, w, h);
  return (DC.thumbs[id] = c.toDataURL());
}
const dcPic = (id, box = 64) => { const [w, h] = dcSize(id), k = w * 2 <= box + 10 && h * 2 <= box + 10 ? 2 : 1; return `<img src="${dcThumb(id)}" alt="" width="${w * k}" height="${h * k}">`; };

// ------------------------------------------------------------------ what's hers
const dcS = () => save.decor || (save.decor = {own: {}, put: [], box: [], ph: []});
const dcUp = p => !p.s || xmTree();                                         // Alec's Christmas things: only at Christmas
const dcHere = zone => dcS().put.filter(p => p.z === zone && dcUp(p) && dcDef(p.i));
const dcOwn = zone => Object.entries(dcS().own).filter(([id, n]) => n > 0 && dcFits(id, zone));
function dcGive(id, n = 1) { const s = dcS(); s.own[id] = (s.own[id] || 0) + n; s.on = 1; }
const dcFx = (k, ...a) => { if (sfxOn() && FX[k]) FX[k](...a); };
const dcHome = () => ['home', 'longacre'].includes(G.zone) || dcIn(G.zone);

// ------------------------------------------------------------------ walls, tables and shelves
// b: just in front of what's behind it, so it's drawn over that and under everybody
function dcWalls(zone) {
  if (zone === 'cabin') return [{m: 'back', x0: 8, x1: 141, y0: 33, y1: 65, b: 83.4}, {m: 'chimney', x0: 142, x1: 187, y0: 31, y1: 57, b: 98.3}, {m: 'kitchen', x0: 8, x1: 149, y0: 198, y1: 231, b: 248.5}];
  if (ROOMS[zone]) { const [x0, x1, y0, y1] = zones[zone].Z.wall; return [{m: 'back', x0, x1, y0, y1, b: 83.4}]; }
  if (zone !== 'home') return [];                                          // (nothing to hang a wreath on)
  const P = zones.home.Z.props, barn = P.find(p => p.sprite === 'barn'), house = P.find(p => p.sprite === 'house');
  return [{m: 'barn', x0: barn.x + 16, x1: barn.x + 116, y0: barn.y + 66, y1: barn.y + 162, b: barn.base + .4, on: 'barn'},
          {m: 'house', x0: house.x + 4, x1: house.x + 149, y0: house.y + 55, y1: house.y + 96, b: house.base + .4, on: 'house'}];
}
const DC_TOPS = [{m: 'mantel', x0: 144, x1: 187, y0: 55, y1: 55, b: 98.9, full: () => [[145, 152], [173, 182]].concat(xmS().open ? [[149, 161]] : [])},
                 {m: 'table', x0: 48, x1: 79, y0: 299, y1: 304, b: 319.2}, {m: 'chest', x0: 13, x1: 41, y0: 124, y1: 128, b: 137.2},
                 {m: 'counter', x0: 16, x1: 45, y0: 240, y1: 243, b: 263.2}, {m: 'dresser', x0: 93, x1: 117, y0: 208, y1: 208, b: 262.2}];
const dcTop = m => DC_TOPS.find(t => t.m === m);
const dcBase = (p, i = 0) => { const d = dcDef(p.i); return d.k === 'flat' ? -900 + i : d.k === 'wall' ? (dcWalls(p.z).find(w => w.m === p.m) || dcWalls(p.z)[0]).b + i * .001 : p.m && dcTop(p.m) ? dcTop(p.m).b + (p.y - dcTop(p.m).y0) * .02 : p.y; };

// ------------------------------------------------------------------ putting it all in the world
const dcFeet = (id, x, y) => { const d = dcDef(id), [w] = dcSize(id), D = d.d || 4; return (d.foot || [[-w / 2 + 2, w / 2 - 2]]).map(([a, b]) => [x + a, y - D, x + b, y]); };
function dcCells(zs, rects, f) {
  for (const [x0, y0, x1, y1] of rects)
    for (let gy = Math.max(0, Math.floor(y0 / zs.C)); gy <= Math.min(zs.GH - 1, Math.floor((y1 - .01) / zs.C)); gy++)
      for (let gx = Math.max(0, Math.floor(x0 / zs.C)); gx <= Math.min(zs.GW - 1, Math.floor((x1 - .01) / zs.C)); gx++) if (f(gy * zs.GW + gx, gx, gy) === false) return false;
  return true;
}
const dcOnFloor = p => { const k = dcDef(p.i).k; return k === 'stand' || k === 'small' && !p.m; };
function dcLift(zone) {                                                    // everything of hers up out of the way, and the floor as it was
  const zs = zones[zone];
  if (!zs) return;
  if (zs.dcOn && zs.dcOn === zs.solid) for (const i of zs.dcSet) zs.solid[i] = 0;
  zs.dcOn = null; zs.dcSet = [];
}
function dcLay(zone) {
  const zs = zones[zone];
  if (!zs || !DC.j || !save) return;
  dcLift(zone); dcArt(zs);
  zs.props = zs.props.filter(p => !p.dc);
  dcXmas(zone, zs);
  zs.dcOn = zs.solid; zs.dcSet = [];
  dcHere(zone).forEach((p, i) => {
    if (DC.hold && DC.hold.p === p) return;
    const d = dcDef(p.i), [w, h] = dcSize(p.i), off = p.i === 'gnome' && !G.deco ? dcGnome(p) : [0, 0], x = Math.round(p.x - w / 2) + off[0], y = Math.round(p.y - h) + off[1], f = p.f || off[2] ? '_f' : '';
    const o = {sprite: dcName(p.i) + f, x, y, base: dcBase(p, i) + off[1], alpha: 1, dc: p, y0: y};
    if (d.n) { o.anim = (d.seq || Array.from({length: d.n}, (_, k) => k)).map(k => dcName(p.i, k) + f); o.period = d.p; }
    if (d.g) o.glow = d.g.map(([gx, gy, r, a]) => [x + (f ? w - gx : gx), y + gy, r, a]);
    const wall = d.k === 'wall' && dcWalls(zone).find(q => q.m === p.m);
    if (wall && wall.on) o.host = wall.on;
    zs.props.push(o);
    if (dcOnFloor(p)) dcCells(zs, dcFeet(p.i, p.x, p.y), i => { if (!zs.solid[i]) { zs.solid[i] = 1; zs.dcSet.push(i); } });
  });
  if (G.zone === zone && Z === zs.Z) props = zs.props;
  dcPets();
}
// the gnome's never quite where he was the day before
function dcGnome(p) { const n = Math.floor(realNow() / 864e5) + Math.round(p.x); return [[-4, 3, -1, 4, 0][n % 5], 0, n % 2 > 0]; }

const _homeLayersDC = homeLayers;
homeLayers = function (zs) { zs.dcOn = null; _homeLayersDC(zs); if (save && DC.j && !G.intro) { dcByFire(zs); dcLay('home'); } };
// room for the campfire, and the Butterfly House: anything of hers that's where they go hops to the nearest place that's free
const GH_ROUND = [248, 384, 344, 450];                                     // (glasshouse.js, and its doorstep)
const EVE_ROUND = [EVE_PIT[0] - 54, EVE_PIT[1] - 48, EVE_PIT[0] + 40, EVE_PIT[1] + 10];
function dcByFire(zs) { dcMakeWay('home', [zs.props.some(p => p.eve) && EVE_ROUND, zs.props.some(p => p.glass) && GH_ROUND, zs.props.some(p => p.acre) && ACRE_ROUND, ...bdBoxes()].filter(Boolean)); }
function dcMakeWay(zone, rects) {
  const s = dcS();
  let moved = 0;
  for (const R of rects) {
    const [x0, y0, x1, y1] = R;
    for (const p of s.put.filter(p => p.z === zone && dcDef(p.i) && dcDef(p.i).k !== 'wall' && !p.m)) {
      const w = dcSize(p.i)[0] / 2;
      if (p.x + w <= x0 || p.x - w >= x1 || p.y <= y0 || p.y - 4 >= y1) continue;
      const at = dcFind(zone, p.i, p.x, p.y, null, {skip: p, clear: {list: [R]}});
      if (at) { p.x = at.x; p.y = at.y; moved++; }
    }
  }
  if (moved) persist();
}
const _xmDressDC = xmDress;                                                 // (the tree goes up and comes down on the bare floor)
xmDress = function () {
  const was = XM.key, zs = zones.cabin, on = zs && zs.dcOn, set = zs && zs.dcSet;
  dcLift('cabin');
  _xmDressDC();
  if (XM.key === was && on && on === zs.solid) { for (const i of set) zs.solid[i] = 1; zs.dcOn = on; zs.dcSet = set; }      // nothing's changed: as you were
  else dcLay('cabin');
  dcCheck();
};
function dcCheck() {                                                       // Christmas came or went with her in the room
  if (!DC.j || !save || G.intro) return;
  const sig = [xmTree(), SNOW.on].join();
  if (sig === DC.sig) return;
  DC.sig = sig;
  dcLay('home');
}
// Alec's been round: once, and wherever something's in his way, the nearest place that isn't
function dcXmas(zone, zs) {
  const s = dcS();
  if (!xmTree() || (s.xm || []).includes(zone)) return;
  s.xm = (s.xm || []).concat(zone); s.on = 1;
  for (const [i, z, x, y] of DC_XMAS) {
    if (z !== zone) continue;
    const at = dcFind(zone, i, x, y, null, {free: 1});
    if (at) s.put.push({i, z, x: at.x, y: at.y, s: 1, ...(at.m ? {m: at.m} : {}), ...(i === 'nut' && x > 489 || i === 'candy' && x > 489 ? {f: 1} : {})});
  }
  persist();
}

// ------------------------------------------------------------------ where a thing will go
// Places nobody may block: doors and ways out, where she stands to do things, the beds
// in the garden, the ring round the Everbloom (it's still growing), the fire pit.
function dcKeep(zone, zs) {
  const Zz = zs.Z, out = [], pt = (x, y, r = 4) => out.push([x - r, y - r, x + r, y + r]);
  for (const s of Zz.spots || []) pt(s.stand[0], s.stand[1]);
  for (const e of Zz.exits || []) out.push([e.box[0] - 8, e.box[1] - 14, e.box[2] + 8, e.box[3] + 14]);
  for (const e of Object.values(Zz.entries || {})) { pt(e.witch[0], e.witch[1], 9); pt(e.pup[0], e.pup[1], 5); }
  for (const P of Object.values(ALEC_PLACES)) if (P.zone === zone) pt(P.stand[0], P.stand[1], 5);
  if (zone === 'cabin') for (const k in HABITS) for (const h of HABITS[k]) if (h.at && !h.perch && !h.dc) pt(h.at[0], h.at[1], 5);
  if (zone === 'longacre') out.push([...Zz.bed.slice(0, 2).map(v => v - 6), Zz.bed[2] + 6, Zz.bed[3] + 6], [224, 0, 236, 680]);      // the bed, and the way through
  if (zone === 'home') {
    for (const b of Zz.farm.beds) { pt(b.stand[0], b.stand[1], 5); out.push([b.at[0] - 3, b.at[1] - 8, b.at[0] + 25, b.at[1] + 16]); }
    out.push([436, 398, 542, 502], ...bdBoxes(), EVE_ROUND, [XM_MAN[0] - 12, XM_MAN[1] - 8, XM_MAN[0] + 12, XM_MAN[1] + 6], [286, 196, 310, 214], [284, 246, 312, 268], [250, 196, 275, 210]);
    for (const [k, P] of Object.entries(Zz.patches)) if (!save.habitats[k]) out.push(P.box);
  }
  return out;
}
// the floor plan for one zone: what's taken, and what she can get to now. skip: the piece in her hand
function dcPlan(zone, skip) {
  const zs = zones[zone], lifted = zs.dcOn === zs.solid ? new Set(zs.dcSet) : new Set(), solid0 = zs.solid.slice();
  for (const i of lifted) solid0[i] = 0;
  for (const p of dcHere(zone)) if (p !== skip && dcOnFloor(p)) dcCells(zs, dcFeet(p.i, p.x, p.y), i => { solid0[i] = 1; });
  const no = solid0.slice();
  dcCells(zs, dcKeep(zone, zs), i => { no[i] = 1; });
  let from = null;
  if (G.zone === zone && !G.intro) { dcCells(zs, [[witch.x - 6, witch.y - 4, witch.x + 6, witch.y + 5]], i => { no[i] = 1; }); from = [witch.x, witch.y]; }
  const e = Object.values(zs.Z.entries)[0].witch, start = [from, e].filter(Boolean).map(([x, y]) => Math.floor(y / zs.C) * zs.GW + Math.floor(x / zs.C)).find(i => !solid0[i]);
  const plan = {zs, solid: solid0, no, start, stands: (zs.Z.spots || []).map(s => s.stand).concat((zs.Z.exits || []).map(x => [(x.box[0] + x.box[2]) / 2, (x.box[1] + x.box[3]) / 2]))};
  plan.reach = dcFlood(plan, null);
  return plan;
}
function dcFlood(P, more) {                                                // how much floor she can get to, and which
  const {zs, solid, start} = P, W0 = zs.GW, seen = new Uint8Array(solid.length), st = [];
  if (more) for (const i of more) seen[i] = 2;
  let n = 0;
  if (start !== undefined && !seen[start]) { seen[start] = 1; st.push(start); }
  while (st.length) {
    const i = st.pop(), x = i % W0;
    n++;
    for (const j of [x ? i - 1 : -1, x < W0 - 1 ? i + 1 : -1, i - W0, i + W0]) if (j >= 0 && j < solid.length && !seen[j] && !solid[j]) { seen[j] = 1; st.push(j); }
  }
  return {n, seen};
}
function dcWalled(P, id, x, y) {                                           // would it wall anything off?
  const cells = [];
  dcCells(P.zs, dcFeet(id, x, y), i => { if (P.reach.seen[i] === 1) cells.push(i); });
  const after = dcFlood(P, cells);
  if (P.reach.n - after.n - cells.length > 12) return true;
  return P.stands.some(([sx, sy]) => { const i = Math.floor(sy / P.zs.C) * P.zs.GW + Math.floor(sx / P.zs.C); return P.reach.seen[i] === 1 && after.seen[i] !== 1; });
}
const DC_RINGS = (() => { const l = []; for (let y = -45; y <= 45; y++) for (let x = -45; x <= 45; x++) { const d = Math.hypot(x, y); if (d <= 45) l.push([x * 3, y * 3, d]); } return l.sort((a, b) => a[2] - b[2]); })();
// the nearest place to x, y (the middle of its foot) that it'll go: {x, y, m}
function dcFind(zone, id, x, y, plan, o = {}) {
  const d = dcDef(id), zs = zones[zone], [w, h] = dcSize(id);
  x = Math.round(x); y = Math.round(y);
  if (d.k === 'wall') {
    let best = null;
    for (const q of dcWalls(zone)) {
      const nx = w > q.x1 - q.x0 ? null : clamp(x, q.x0 + w / 2, q.x1 - w / 2), ny = clamp(y, q.y0 + h, Math.max(q.y1, q.y0 + h));
      if (nx === null) continue;
      const far = Math.hypot(nx - x, ny - y);
      if (!best || far < best.far) best = {x: Math.round(nx), y: Math.round(ny), m: q.m, far};
    }
    return best;
  }
  if (d.k === 'small' && zone === 'cabin') {                                // a table or a shelf, if there's one near
    let best = null;
    for (const t of DC_TOPS) {
      const full = (t.full ? t.full() : []).concat(dcHere(zone).filter(p => p.m === t.m && !(o.skip === p)).map(p => { const n = dcSize(p.i)[0] / 2 - 2; return [p.x - n, p.x + n]; }));
      const a = t.x0 + w / 2 - 3, b = Math.max(a, t.x1 - w / 2 + 3), ny = clamp(y, t.y0, t.y1);
      for (let nx = Math.ceil(a); nx <= b; nx++) {
        if (full.some(([p, q]) => nx + w / 2 - 2 > p && nx - w / 2 + 2 < q)) continue;
        const far = Math.hypot(nx - x, (ny - y) * .8);
        if (far < 16 && (!best || far < best.far)) best = {x: nx, y: ny, m: t.m, far};
      }
    }
    if (best) return best;
  }
  const P = plan || dcPlan(zone, o.skip);
  if (o.clear) for (const q of dcHere(zone)) if (d.k !== 'flat' && dcOnFloor(q)) { const [a, b] = dcSize(q.i); o.clear.list.push([q.x - a / 2, q.y - b, q.x + a / 2, q.y]); }
  if (d.k === 'flat') {                                                     // a rug: anywhere there's floor under most of it
    const ok = (nx, ny) => { let n = 0, all = 0; dcCells(zs, [[nx - w / 2 + 2, ny - h + 2, nx + w / 2 - 2, ny - 2]], i => { all++; if (!P.solid[i]) n++; }); return nx - w / 2 > 6 && nx + w / 2 < zs.Z.size[0] - 6 && ny - h > 0 && ny < zs.Z.size[1] - 4 && all && n / all > .62; };
    for (const [dx, dy] of DC_RINGS) if (ok(x + dx, y + dy)) return {x: x + dx, y: y + dy};
    return null;
  }
  if (id === 'picket') for (const q of dcHere(zone)) {                      // fences join up
    if (q.i !== 'picket' || q === o.skip || Math.abs(q.y - y) > 6) continue;
    for (const s of [-1, 1]) if (Math.abs(q.x + s * 30 - x) < 9) { x = q.x + s * 30; y = q.y; }
  }
  let tries = 0;
  const [W0, H0] = zs.Z.size;
  for (const [dx, dy, r] of DC_RINGS) {
    const nx = x + dx, ny = y + dy;
    if (nx - w / 2 < 2 || nx + w / 2 > W0 - 2 || ny > H0 - 4 || ny < 40) continue;
    if (o.clear && (nx - w / 2 < o.clear.x0 || nx + w / 2 > o.clear.x1 || ny - h < o.clear.y0 || ny > o.clear.y1 || o.clear.list.some(([a, b, c, e]) => nx - w / 2 < c && nx + w / 2 > a && ny - h < e && ny > b))) continue;
    if (!dcCells(zs, dcFeet(id, nx, ny).map(q => id === 'picket' ? [q[0] + 3.5, q[1], q[2] - 3.5, q[3]] : q), i => !P.no[i])) continue;
    if (++tries > 14) return null;
    if (dcWalled(P, id, nx, ny)) continue;
    return {x: nx, y: ny, far: r * 3};
  }
  return null;
}

// ------------------------------------------------------------------ drawing: lights, birds, shadows, and what's in her hand
const _cabinItemsDC = cabinItems;
cabinItems = function (items, t) {
  _cabinItemsDC(items, t);
  if (!DC.j || !save || !dcHome()) return;
  for (const p of props) {
    if (!p.dc) continue;
    const d = dcDef(p.dc.i), [w] = dcSize(p.dc.i);
    if (p.host) { const o = props.find(q => q.sprite === p.host || q.sprite === p.host + '_glow'); if (o) p.alpha = o.alpha; }
    if (p.hop) { const k = (G.t - p.hop) / .34; p.y = k >= 1 ? p.y0 : p.y0 - Math.round(Math.sin(Math.min(1, k * 1.25) * Math.PI) * (k < .8 ? 9 : 2)); if (k >= 1) p.hop = 0; }
    if (!inView(p.x + w / 2, p.base, w / 2 + 20)) continue;
    if (dcOnFloor(p.dc)) items.push([p.base - .02, () => { for (const [a, b] of d.foot || [[-w / 2 + 1, w / 2 - 1]]) footShadow(p.x + w / 2 + (a + b) / 2, p.base + .5, (b - a) / 2 + 2, 2.4, 0, .22); }]);
    if (DC.sel === p.dc) items.push([p.base + .02, () => dcCorners(p)]);
    if (p.dc.i === 'birdbath' && !night()) items.push([p.base + .1, () => dcBird(p, t)]);
    if (p.dc.i === 'gramophone' && G.record && G.zone === 'cabin') items.push([p.base + .1, () => dcNotes(p, t)]);
  }
  const H = DC.hold;
  if (H && H.x !== undefined) items.push([1e6, () => dcDrawHeld(H)]);
};
function dcCorners(p) {
  const [w, h] = dcSize(p.dc.i), o = 2 + Math.round(Math.sin(G.t * 5) * .5 + .5), x0 = p.x - o, y0 = p.y - o, x1 = p.x + w + o - 1, y1 = p.y + h + o - 1;
  for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    ctx.fillStyle = '#492c41';
    for (let k = -1; k < 5; k++) { ctx.fillRect(x + sx * k, y - 1, 1, 3); ctx.fillRect(x - 1, y + sy * k, 3, 1); }
    ctx.fillStyle = '#fff8ec';
    for (let k = 0; k < 4; k++) { ctx.fillRect(x + sx * k, y, 1, 1); ctx.fillRect(x, y + sy * k, 1, 1); }
  }
}
function dcDrawHeld(H) {
  const [w, h] = dcSize(H.id), name = dcName(H.id) + (H.f ? '_f' : ''), L = H.land;
  if (L && !H.away) {
    if (Math.hypot(L.x - H.x, L.y - H.y) > 7) sprite(name, Math.round(L.x - w / 2), Math.round(L.y - h), .45);
    if (dcDef(H.id).k !== 'wall') footShadow(L.x, L.y, w / 2, 3, 0, .3);
  }
  sprite(name, Math.round(H.x - w / 2), Math.round(H.y - h) - 3, H.away ? .5 : 1);
}
// a small bird, in for a wash; it's off if she comes too near
function dcBird(p, t) {
  const cyc = Math.floor((t + p.x) / 34), k = (t + p.x) % 34, near = Math.hypot(witch.x - p.x - 11, witch.y - p.base) < 34;
  if (wxRand(cyc, 3) < .25 || k > 17) return;
  const B = DC.bird && DC.bird.cyc === cyc ? DC.bird : (DC.bird = {cyc, off: 0});
  if (near && k > 1.4 && !B.off) { B.off = t; dcFx('flap', {x: p.x, y: p.y, k: .6}); }
  const out = B.off ? Math.min(1, (t - B.off) / 1.2) : k > 15.8 ? (k - 15.8) / 1.2 : 0, on = Math.min(1, k / 1.2);
  if (out >= 1) return;
  const fly = Math.max(1 - on, out), x = p.x + 7 + fly * 46, y = p.y - 3 - fly * 40 - (fly ? 0 : Math.floor(t * 2.2) % 7 === 0 ? 1 : 0);
  sprite(fly ? 'd_bird' + Math.floor(t * 12) % 2 : 'd_bird0', x, y, 1 - Math.max(0, fly - .7) * 3.3);
}
const DC_NOTE = ['..aa', '..a.', '..a.', 'aaa.', 'aaa.'];
function dcNotes(p, t) {
  for (let i = 0; i < 3; i++) {
    const k = (t * .3 + i / 3) % 1;
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.4, k * 8);
    grid(DC_NOTE, Math.round(p.x + (p.dc.f ? 20 : 4) + Math.sin(k * 7 + i * 2) * 5 + i * 3), Math.round(p.y - 2 - k * 26), {a: ['#c2477a', '#7a63b8', '#d99a3c'][i]});
    ctx.globalAlpha = 1;
  }
}

// ------------------------------------------------------------------ the button, the tray, and the little pair of buttons by a piece
document.head.insertAdjacentHTML('beforeend', `<style>
#deco { position: absolute; right: 21px; bottom: calc(90px + var(--sb)); width: 46px; height: 46px; transition: opacity .25s; }
#deco.gone { display: none; }
#stage.tipping #mark { opacity: 0 !important; pointer-events: none !important; }
#deco .badge { right: -5px; top: -5px; }
#stage.scene #deco, #stage.cu #deco, #stage.intro #deco, #stage.deco #deco, #deco.off { opacity: 0 !important; pointer-events: none !important; }
#stage.deco #bar, #stage.deco #clock, #stage.deco #hearts, #stage.deco #sound, #stage.deco #hintbar, #stage.deco #toast, #stage.deco #bubble, #stage.deco #tip, #stage.deco #mark, #stage.deco #vision, #stage.deco #goal, #stage.deco #leafnote, #stage.deco #area, #stage.deco #title { opacity: 0 !important; pointer-events: none !important; }
#stage.deco #purse { display: flex !important; margin-right: -48px; }
#dc-tray { position: absolute; left: max(0px, calc(50% - 240px)); right: max(0px, calc(50% - 240px)); bottom: 0; padding: 10px 0 calc(14px + var(--sb)); background: var(--paper); border: 2px solid var(--line); border-bottom: 0; border-radius: 22px 22px 0 0; transform: translateY(105%); transition: transform .28s cubic-bezier(.2,.9,.3,1); touch-action: none; user-select: none; -webkit-user-select: none; }
#stage.deco #dc-tray { transform: none; }
#stage.deco #dc-tray.low { transform: translateY(46%); }
#dc-tray.away { background: #f6e3ea; }
.dc-head { display: flex; align-items: center; gap: 8px; padding: 0 12px; }
.dc-tab { min-height: 40px; padding: 6px 13px; border: 2px solid var(--hair); border-radius: 12px; background: var(--well); color: var(--muted); font: 500 14.5px/20px Nunito, system-ui, sans-serif; cursor: pointer; }
.dc-tab.on { border: 2px solid var(--line); background: var(--blush); color: var(--ink); }
.dc-head .btn { margin-left: auto; }
#dc-info { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 7px 14px 5px; font: 400 14px/18px Nunito, sans-serif; color: var(--ink); }
#dc-info p { flex: 1; margin: 0; text-wrap: pretty; }
#dc-info b { font: 500 14.5px/19px Nunito, system-ui, sans-serif; }
#dc-info .btn img { margin-right: -3px; }
#dc-row { display: flex; gap: 8px; padding: 2px 12px 4px; overflow-x: auto; overscroll-behavior: contain; touch-action: pan-x; scrollbar-width: none; }
#dc-row::-webkit-scrollbar { display: none; }
.dc-tile { position: relative; flex: none; width: 88px; height: 98px; padding: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; background: var(--well); border: 2px solid var(--hair); border-radius: 14px; color: var(--ink); cursor: pointer; touch-action: pan-x; }
.dc-tile.on { border: 2px solid var(--line); background: var(--blush); }
.dc-tile img { image-rendering: pixelated; pointer-events: none; margin: auto; -webkit-user-drag: none; }
.dc-tile small { font: 500 12.5px/14px Nunito, system-ui, sans-serif; padding: 0 1px 6px; max-width: 84px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dc-tile .n { position: absolute; right: 5px; top: 3px; font: 500 13px/16px Nunito, system-ui, sans-serif; color: var(--plum); }
.dc-tile.short small { color: #b08f86; }
.dc-tile small img { display: inline-block; margin: 0 2px -2px 0; }
#dc-pop { position: absolute; display: flex; gap: 6px; transform: translate(-50%, 0); }
#dc-pop.hide { display: none; }
#dc-pop button { min-height: 42px; padding: 6px 12px; border: 2px solid var(--line); border-radius: 13px; background: var(--paper); color: var(--ink); font: 500 14px/18px Nunito, system-ui, sans-serif; box-shadow: var(--drop); white-space: nowrap; cursor: pointer; }
</style>`);
stage.insertAdjacentHTML('beforeend', `<button id="deco" class="round gone" type="button" aria-label="Decorate"><svg viewBox="0 0 14 14" width="34" height="34" shape-rendering="crispEdges" aria-hidden="true">${(() => {
  const P = ['..........kkk.', '.........kYyok', '........kYyok.', '.......kYyok..', '......kYyok...', '.....kYyok....', '....kSsok.....', '...kSssk......', '..kPpkk.......', '.kPppk........', '.kPpdk........', 'kPpdk.........', 'kpdk..........', '.kk...........'];
  const C0 = {k: '#492c41', Y: '#ffe3a6', y: '#eebb6c', o: '#c98a48', S: '#e8e4f0', s: '#b9b0cc', P: '#ffb3c7', p: '#f47494', d: '#c94a78'};
  return P.map((r, y) => [...r].map((c, x) => C0[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${C0[c]}"/>` : '').join('')).join('');
})()}</svg><span id="deco-n" class="badge hide"></span></button>
<div id="dc-tray" aria-label="Decorating"><div class="dc-head"><button type="button" class="dc-tab" data-dct="mine">Yours</button><button type="button" class="dc-tab" data-dct="shop">Felix’s shop</button><button type="button" class="btn sm" data-dct="done">Done</button></div><div id="dc-info"></div><div id="dc-row"></div></div>
<div id="dc-pop" class="hide"><button type="button" data-dcp="turn">Turn it</button><button type="button" data-dcp="away">Put away</button></div>`);

function dcOpen() {
  if (modal() || MG || CAST || !dcHome() || !DC.j) return;
  hideToast(); hideHint();
  witch.path = []; witch.arrive = null;
  G.deco = true; stage.classList.add('deco');
  dcS().used = 1; DC.sel = null; DC.hold = null; DC.pick = null; DC.cx = cam.x; DC.cy = cam.y;
  DC.tab = dcOwn(G.zone).length ? 'mine' : 'shop';
  dcPhotos(); dcLay(G.zone);
  dcTray(true);
  DC.tray = $('#dc-tray').offsetHeight / PXK();
  dcFx('page');
  persist();
}
function dcClose() {
  if (!G.deco) return;
  dcDrop(true);
  G.deco = false; DC.sel = null; DC.pan = null; DC.tile = null;
  stage.classList.remove('deco'); $('#dc-pop').classList.add('hide');
  dcLay(G.zone);
  for (const a of [witch, pup, tag].concat(G.zone === 'cabin' ? mates.filter(m => !m.perch) : [], alec.pose ? [] : [alec])) {   // nobody's left standing in the furniture
    if (!a || a.x === undefined || (a === alec && alec.zone !== G.zone) || free(a.x, a.y)) continue;
    const s = nearestFree(a.x, a.y);
    if (s) [a.x, a.y] = s;
    if (a.path) a.path = []; if (a.plan) a.plan = [];
  }
  camV.x = camV.y = 0;
  dcFx('card');
  persist();
}
function dcTray(fresh) {
  const here = G.zone, own = dcOwn(here), shop = DC.tab === 'shop', row = $('#dc-row'), left = row.scrollLeft;
  document.querySelectorAll('.dc-tab').forEach(b => b.classList.toggle('on', b.dataset.dct === DC.tab));
  if (shop) {
    const xm = xmTree() || new Date(realNow()).getMonth() === 11, list = Object.keys(DCP).filter(id => dcFits(id, here) && !DCP[id].won && (!DCP[id].x || xm)).sort((a, b) => (DCP[b].x || 0) - (DCP[a].x || 0) || DCP[a].c - DCP[b].c);
    row.innerHTML = list.map(id => `<button type="button" class="dc-tile${DC.pick === id ? ' on' : ''}${(save.coins || 0) < DCP[id].c ? ' short' : ''}" data-shop="${id}" aria-label="${DCP[id].t}, ${DCP[id].c} coins">${dcPic(id)}<small><img src="${icoURL('coin')}" alt="" width="14" height="14">${DCP[id].c}</small></button>`).join('');
  } else row.innerHTML = own.map(([id, n]) => `<button type="button" class="dc-tile" data-own="${id}" aria-label="${dcDef(id).t}">${dcPic(id)}<small>${dcDef(id).t}</small>${n > 1 ? `<span class="n">×${n}</span>` : ''}</button>`).join('');
  row.style.minHeight = row.children.length ? '104px' : '0';
  DC.tray = $('#dc-tray').offsetHeight / PXK();
  row.scrollLeft = fresh ? 0 : left;
  dcInfo();
}
function dcInfo(text) {
  const el = $('#dc-info'), id = DC.tab === 'shop' && DC.pick;
  if (text) { el.innerHTML = `<p>${text}</p>`; return; }
  if (id) {
    const d = DCP[id], short = d.c - (save.coins || 0), has1 = dcS().put.filter(p => p.i === id).length + (dcS().own[id] || 0);
    el.innerHTML = `<p><b>${d.t}</b>${short > 0 ? `<br>${short} more coin${short > 1 ? 's' : ''}, and it’s yours.` : has1 ? `<br>You’ve got ${has1 > 1 ? NUM[has1] ? NUM[has1].toLowerCase() : has1 : 'one'} already.` : ''}</p><button type="button" class="btn sm" data-dcbuy="${id}"${short > 0 ? ' disabled style="opacity:.45"' : ''}>Buy ${d.c}</button>`;
  } else if (DC.tab === 'shop') el.innerHTML = `<p>Tap something to see it. Felix sends it straight up${dcIn(G.zone) ? ', and there’s more for outside when you’re outside' : ', and there’s more for the cabin when you’re indoors'}.</p>`;
  else el.innerHTML = `<p>${dcOwn(G.zone).length ? 'Tap something to put it out. Drag it anywhere.' : dcHere(G.zone).length ? 'Everything’s out! Drag things about, or tap one to put it away.' : 'Nothing in here yet. Have a look in Felix’s shop.'}</p>`;
}
function dcBuy(id) {
  const d = DCP[id];
  if ((save.coins || 0) < d.c) return;
  together(() => { coins(-d.c); dcGive(id); }); dcFx('coins');
  dcOut(id);
}
// one out of the tray, down in the middle of the view
function dcOut(id, x, y) {
  const s = dcS(), [, h] = dcSize(id), open = (VH - DC.tray) / 2, d = dcDef(id);
  const tx = x ?? DC.cx + VW / 2, ty = y ?? DC.cy + (d.k === 'wall' ? open * .8 : open + h / 2);
  let at = null;
  if (x === undefined && (d.k === 'stand' || d.k === 'small')) {            // somewhere in view with nothing behind it or in front, if there is one
    const list = props.filter(p => !p.dc && p.base > 0).map(p => { const [, , a, b] = Z.sprites[p.sprite]; return p.fade || roofs.has(p.sprite) ? [p.x + a * .2, p.y + b * .3, p.x + a * .8, p.base] : [p.x, p.y, p.x + a, p.y + b]; });
    list.push([witch.x - 10, witch.y - 50, witch.x + 10, witch.y]);
    for (const m of [pup, tag].concat(G.zone === 'cabin' ? mates : [])) if (m && m.x !== undefined) list.push([m.x - 10, m.y - 18, m.x + 10, m.y]);
    at = dcFind(G.zone, id, tx, ty, null, {clear: {list, x0: DC.cx + 3, x1: DC.cx + VW - 3, y0: DC.cy + 24, y1: DC.cy + VH - DC.tray - 3}});
  }
  if (x === undefined && d.k === 'wall') at = dcBareWall(id, tx, ty);
  at = at || dcFind(G.zone, id, tx, ty, null, {});
  if (!at) { dcInfo('There’s no room for that just here. Try somewhere with a bit more floor.'); dcFx('boop'); return null; }
  if (!--s.own[id]) delete s.own[id];
  const p = {i: id, z: G.zone, x: at.x, y: at.y, ...(at.m ? {m: at.m} : {})};
  s.put.push(p);
  dcSet(p);
  DC.sel = p;
  dcSee(p);
  dcTray();
  return p;
}
// the barest bit of wall in view: not over the window, the clock, or a picture, if it can be helped
const DC_HUNG = {cabin: [[47, 35, 63, 56], [64, 36, 98, 74], [101, 35, 115, 55], [119, 38, 139, 56], [100, 50, 122, 90], [11, 198, 54, 217], [59, 198, 88, 262], [92, 206, 118, 262], [118, 198, 147, 214], [144, 40, 187, 60]], home: []};
function dcBareWall(id, tx, ty) {
  const [w, h] = dcSize(id), full = DC_HUNG[G.zone].concat(dcHere(G.zone).filter(p => dcDef(p.i).k === 'wall').map(p => { const [a, b] = dcSize(p.i); return [p.x - a / 2, p.y - b, p.x + a / 2, p.y]; }));
  let best = null;
  for (const q of dcWalls(G.zone)) {
    if (w > q.x1 - q.x0) continue;
    for (let y = q.y0 + h; y <= Math.max(q.y1, q.y0 + h); y += 3) for (let x = Math.ceil(q.x0 + w / 2); x <= q.x1 - w / 2; x += 3) {
      let over = 0;
      for (const [a, b, c, e] of full) over += Math.max(0, Math.min(c, x + w / 2) - Math.max(a, x - w / 2)) * Math.max(0, Math.min(e, y) - Math.max(b, y - h));
      const seen = y - h > DC.cy && y < DC.cy + VH - DC.tray && x > DC.cx && x < DC.cx + VW, v = over + Math.hypot(x - tx, y - ty) * .3 + (seen ? 0 : 400);
      if (!best || v < best.v) best = {x, y, m: q.m, v};
    }
  }
  return best;
}
// down it goes: a hop, a puff, a small sound
function dcSet(p) {
  dcLay(G.zone); persist();
  const o = props.find(q => q.dc === p), [w] = dcSize(p.i);
  if (o) o.hop = G.t;
  setTimeoutGame(() => {
    dcDef(p.i).k === 'wall' ? dcFx('knock', {x: p.x, y: p.y, k: .5}) : dcFx('land', {x: p.x, y: p.y});
    for (let k = 0; k < 5; k++) glimmers.push({x: p.x + (k - 2) * w / 5, y: p.y - 1, t: 0, life: .5 + k % 3 * .14, vx: (k - 2) * 9, vy: -5, ph: k, c: '#fff6d8'});
  }, .2);
}
function dcSee(p) {                                                        // if it landed out of sight, the view goes to it
  const [, h] = dcSize(p.i), low = VH - DC.tray;
  if (p.y - h < DC.cy + 36) DC.cy = p.y - h - 60; else if (p.y > DC.cy + low - 6) DC.cy = p.y - low + 40;
  if (p.x < DC.cx + 16 || p.x > DC.cx + VW - 16) DC.cx = p.x - VW / 2;
}
function dcAway(p) {
  const s = dcS();
  s.put = s.put.filter(q => q !== p);
  s.own[p.i] = (s.own[p.i] || 0) + 1;
  if (DC.sel === p) DC.sel = null;
  dcLay(G.zone); persist(); dcFx('bag');
  DC.tab = 'mine'; DC.pick = null;
  dcTray();
}

// ------------------------------------------------------------------ the finger
const dcTrayTop = () => VIEW.h - $('#dc-tray').offsetHeight;
const dcPieceAt = (x, y) => props.filter(p => p.dc && (() => { const [w, h] = dcSize(p.dc.i), m = w < 20 ? 4 : 1; return x >= p.x - m && x <= p.x + w + m && y >= p.y0 - m && y <= p.y0 + h + m; })()).sort((a, b) => b.base - a.base)[0];
function dcDown(e) {                                                       // (game.js, before anything else)
  if (e.target.closest('#dc-tray') || e.target.closest('#dc-pop')) return;
  if (DC.hold && DC.hold.id !== undefined || DC.pan) return;               // a second finger: ignored
  const [x, y] = toWorld(e), p = dcPieceAt(x, y);
  try { stage.setPointerCapture(e.pointerId); } catch (err) { /* a finger already gone */ }
  DC.pan = {id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: DC.cx, cy: DC.cy, p: p && p.dc, dx: p ? p.dc.x - x : 0, dy: p ? p.dc.y - y : 0, touch: e.pointerType !== 'mouse', moved: false};
}
function dcTake(id, p, e, o) {                                              // up off the floor (or out of the tray)
  const H = DC.hold = {id, p, f: p && p.f, dx: o.dx, dy: o.dy, touch: o.touch, pid: e.pointerId, land: null, away: false, plan: null, key: null};
  DC.sel = null; $('#dc-pop').classList.add('hide');
  if (p) dcLay(G.zone);
  H.plan = dcPlan(G.zone, p);
  $('#dc-tray').classList.add('low');
  dcFx('pop', {k: .5});
  dcMove(e);
}
function dcMove(e) {
  const H = DC.hold, [x, y] = toWorld(e), [, cy] = stagePoint(e), [, h] = dcSize(H.id);
  H.e = {clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId};
  H.x = x + H.dx; H.y = y + H.dy - (H.touch ? Math.min(14, h * .4) : 0);
  const away = cy > VIEW.h - $('#dc-tray').offsetHeight * .54 + 4;
  if (away !== H.away) { H.away = away; $('#dc-tray').classList.toggle('away', away); dcInfo(away ? 'Let go, and it’s put away.' : ''); }
  const key = [Math.round(H.x / 2), Math.round(H.y / 2)].join();
  if (!away && key !== H.key) { H.key = key; H.land = dcFind(G.zone, H.id, H.x, H.y, H.plan, {skip: H.p}); }
}
function dcDrop(cancel) {
  const H = DC.hold;
  if (!H) return;
  DC.hold = null;
  $('#dc-tray').classList.remove('low', 'away');
  const s = dcS();
  if (H.away && !cancel) {
    if (H.p) dcAway(H.p); else { dcFx('bag'); dcTray(); }
    return;
  }
  const L = H.land;
  if (H.p) {
    if (L && !cancel) { H.p.x = L.x; H.p.y = L.y; if (L.m) H.p.m = L.m; else delete H.p.m; }
    dcSet(H.p); DC.sel = H.p; dcSee(H.p);
  } else if (L && !cancel) {
    if (!--s.own[H.id]) delete s.own[H.id];
    const p = {i: H.id, z: G.zone, x: L.x, y: L.y, ...(L.m ? {m: L.m} : {})};
    s.put.push(p); dcSet(p); DC.sel = p; dcSee(p);
  } else if (!cancel) dcFx('boop');
  dcTray();
}
stage.addEventListener('pointermove', e => {
  if (!G.deco) return;
  const T = DC.tile, D = DC.pan, k = stage.getBoundingClientRect().width / stage.offsetWidth || 1;
  if (T && e.pointerId === T.id && !DC.hold) {                              // up out of the tray
    const dx = (e.clientX - T.sx) / k, dy = (e.clientY - T.sy) / k;
    if (dy < -9 && -dy > Math.abs(dx) || dy < -30) {
      DC.tile = null; T.el.dataset.gone = 1;
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* gone */ }
      dcTake(T.own, null, e, {dx: 0, dy: dcSize(T.own)[1] / 2, touch: T.touch});
    }
    return;
  }
  if (DC.hold && DC.hold.pid === e.pointerId) { dcMove(e); return; }
  if (!D || D.id !== e.pointerId) return;
  if (!D.moved && Math.hypot(e.clientX - D.sx, e.clientY - D.sy) / k < 7) return;
  D.moved = true;
  if (D.p) { DC.pan = null; dcTake(D.p.i, D.p, e, D); return; }
  DC.cx = D.cx - (e.clientX - D.sx) / k / PXK(); DC.cy = D.cy - (e.clientY - D.sy) / k / PXK();
  dcClampCam();
});
for (const ev of ['pointerup', 'pointercancel']) stage.addEventListener(ev, e => {
  if (!G.deco) return;
  if (DC.tile && DC.tile.id === e.pointerId) DC.tile = null;
  if (DC.hold && DC.hold.pid === e.pointerId) { dcDrop(ev === 'pointercancel'); return; }
  const D = DC.pan;
  if (!D || D.id !== e.pointerId) return;
  DC.pan = null;
  if (D.moved || ev === 'pointercancel') return;
  const was = DC.sel;
  DC.sel = D.p && D.p !== was ? D.p : null;
  if (DC.sel) dcFx('tick');
});
$('#dc-row').addEventListener('pointerdown', e => { const el = e.target.closest('[data-own]'); if (el) DC.tile = {id: e.pointerId, own: el.dataset.own, el, sx: e.clientX, sy: e.clientY, touch: e.pointerType !== 'mouse'}; });
$('#dc-row').addEventListener('click', e => {
  const o = e.target.closest('[data-own]'), s = e.target.closest('[data-shop]');
  if (o && !o.dataset.gone) dcOut(o.dataset.own);
  if (s) { DC.pick = DC.pick === s.dataset.shop ? null : s.dataset.shop; DC.sel = null; dcFx('tick'); $('#dc-row').querySelectorAll('.dc-tile').forEach(t => t.classList.toggle('on', t.dataset.shop === DC.pick)); dcInfo(); }
});
$('#dc-tray').addEventListener('click', e => {
  const t = e.target.closest('[data-dct]'), b = e.target.closest('[data-dcbuy]');
  if (b) { dcBuy(b.dataset.dcbuy); return; }
  if (!t) return;
  if (t.dataset.dct === 'done') { dcClose(); return; }
  DC.tab = t.dataset.dct; DC.pick = null; DC.sel = null; dcFx('tick'); dcTray(true);
});
$('#dc-pop').addEventListener('click', e => {
  const b = e.target.closest('[data-dcp]'), p = DC.sel;
  if (!b || !p) return;
  if (b.dataset.dcp === 'away') { dcAway(p); return; }
  if (p.f) delete p.f; else p.f = 1;
  dcSet(p);
});
$('#deco').addEventListener('click', dcOpen);
$('#gift').before($('#deco'));                                              // under every card and letter, never on top of their buttons

// ------------------------------------------------------------------ the view: hers to slide about
function dcClampCam() {
  DC.cx = camSpan(DC.cx, W, VW);
  const more = DC.tray;
  DC.cy = H + more <= VH ? -(VH - more - H) / 2 : clamp(DC.cy, H - VH < 0 ? (H - VH) / 2 : 0, H - VH + more);
}
const _updateCameraDC = updateCamera;
updateCamera = function (dt, snap) {
  if (!G.deco) { _updateCameraDC(dt, snap); return; }
  const Hd = DC.hold;
  if (Hd && Hd.e) {                                                         // near the edge of the view with something in hand: the view follows
    const [sx, sy] = stagePoint(Hd.e), low = VIEW.h - $('#dc-tray').offsetHeight * .54, v = 95 * dt;
    if (sx < 30) DC.cx -= v; else if (sx > VIEW.w - 30) DC.cx += v;
    if (sy < 80) DC.cy -= v; else if (sy > low - 46 && sy < low) DC.cy += v;
  }
  dcClampCam();
  const k = DC.pan && DC.pan.moved ? 1 : 1 - Math.exp(-dt * 12), x0 = cam.x, y0 = cam.y;
  cam.x += (DC.cx - cam.x) * k; cam.y += (DC.cy - cam.y) * k;
  if (Hd && Hd.e && (Math.abs(cam.x - x0) > .01 || Math.abs(cam.y - y0) > .01)) dcMove(Hd.e);
  dcPop();
};
function dcPop() {
  const el = $('#dc-pop'), p = DC.sel;
  el.classList.toggle('hide', !p);
  if (!p) return;
  const [, h] = dcSize(p.i), x = (p.x - cam.x) * PXK(), top = (p.y - h - cam.y) * PXK() - 58, under = (p.y - cam.y) * PXK() + 12;
  el.style.left = clamp(x, 92, VIEW.w - 92) + 'px';
  el.style.top = (top > 62 + VIEW.st ? top : Math.min(under, dcTrayTop() - 54)) + 'px';
}

// ------------------------------------------------------------------ the rest of the time
const _unpackDC = unpack;
unpack = function (b) { _unpackDC(b); dcBoxes(); };
function dcBoxes() {
  const s = dcS();
  let any = false;
  for (const n of cabinSave().unpacked) if (!s.box.includes(n)) { s.box.push(n); for (const id of DC_BOX[n] || []) dcGive(id); any = true; }
  const n = eveS().n || 0;
  for (let i = 0; i < n; i++) if (!s.ph.includes(i) && evePhotoOf(i)) { s.ph.push(i); dcGive('photo' + i); any = true; }
  if (any) persist();
}
function dcTick(dt) {
  if ((DC.acc -= dt) > 0) return;
  DC.acc = .5;
  if (!save || !DC.j) return;
  const btn = $('#deco');
  if (G.intro || RECORD || !dcHome()) { btn.classList.add('gone'); return; }
  dcBoxes();
  if (DC.zone !== G.zone) { DC.zone = G.zone; dcPhotos(); }
  const s = dcS(), n = dcOwn(G.zone).reduce((a, [, c]) => a + c, 0);
  if (!s.on && save.rescued.length) s.on = 1;                                // (boxes or no boxes, by the first rescue she's got somewhere to spend a coin)
  btn.classList.toggle('gone', !s.on || howFar() < 2);                       // (Christmas brings things to put out before she's met anybody: they'll keep)
  btn.classList.toggle('off', !!(G.deco || sheetOpen() || G.talk || G.dmCard || G.sleeping || MG || uiOn('#pawmenu') || uiOn('#map') || uiOn('#gift') || uiOn('#catch') || uiOn('#loot')));
  $('#deco-n').textContent = n; $('#deco-n').classList.toggle('hide', !n || !!s.seen && s.seen >= n);
  if (G.deco) s.seen = n; else if (s.seen > n) s.seen = n;
}
const _ranchTickDC = ranchTick;
ranchTick = function (dt) { _ranchTickDC(dt); dcTick(dt); };

// the pets have views on the furniture
const DC_PERCH = {
  cat: [{id: 'dc_tree', on: 'cattree', up: 45, anim: 'down_idle', secs: [30, 60], w: 5, say: ['Queso’s on the top deck. He can see everything from up there. Mostly you.', 'Queso looks down on you. Kindly, but down.']},
        {id: 'dc_tree2', on: 'cattree', up: 45, anim: 'down_sleep', secs: [40, 80], w: 4, say: ['Queso’s asleep on the top deck, with one paw hanging over the edge.']},
        {id: 'dc_bag', on: 'beanbag', up: 8, anim: 'down_sleep', secs: [30, 60], w: 2, say: ['Queso has the beanbag. You could ask. It won’t help.']}],
  grey: [{id: 'dc_bag', on: 'beanbag', up: 7, anim: 'down_sleep', secs: [24, 50], w: 4, say: ['Yuuki’s sunk so far into the beanbag that it’s mostly ears.']}],
  blonde: [{id: 'dc_bag', on: 'beanbag', up: 7, anim: 'down_poise', secs: [14, 30], w: 3, say: ['Pika sits on the beanbag as if it were made for her. It fits her very well.']}],
};
for (const k in DC_PERCH) for (const h of DC_PERCH[k]) { h.dc = 1; h.perch = true; h.at = [0, 0]; h.base = 0; HABITS[k].push(h); }
function dcPets() {
  const put = save ? dcHere('cabin') : [];
  for (const k in DC_PERCH) for (const h of DC_PERCH[k]) {
    const p = put.find(p => p.i === h.on);
    h.there = !!p && !(DC.hold && DC.hold.p === p);
    if (h.there) { h.at = [p.x + (h.on === 'cattree' ? (p.f ? -4 : 4) : 0), p.y - h.up]; h.base = p.y + .3; h.floor = [p.x, p.y + 8]; }
    const m = mates.find(m => m.key === k && m.habit === h && m.perch);
    if (!m) continue;
    if (h.there) { [m.x, m.y] = h.at; m.base = h.base; } else { const s = nearestFree(h.floor[0], h.floor[1]); m.perch = false; m.base = null; if (s) [m.x, m.y] = s; m.until = 0; }
  }
}
const _pickDC = pick;
pick = function (m, still) {
  for (let i = 0; i < 14; i++) { const h = _pickDC(m, still); if (!h.dc || h.there && !mates.some(o => o !== m && o.habit && o.habit.on === h.on)) return h; }
  return HABITS[m.key][0];
};

// ------------------------------------------------------------------ a tap on something she's put out
const DC_TUNES = [['hearth', 'By the fire'], ['waltz', 'The ranch waltz'], ['bramble', 'Morning in Bramblebrook'], ['wood', 'Whisperwood'], ['starlight', 'Starlight']];
const _musicWantedDC = musicWanted;
musicWanted = function () { return G.record && G.zone === 'cabin' && dcHere('cabin').some(p => p.i === 'gramophone') ? G.record : _musicWantedDC(); };
function dcUse(p) {
  const d = dcDef(p.i);
  if (d.photo !== undefined) { openPhoto(d.photo); return; }
  if (d.shot !== undefined) { shotTap(d.shot); return; }
  if (p.i === 'gramophone') {
    if (SND.mode !== 'all') { say('The music’s off. It’s the button in the corner, when you want it.', 3); return; }
    const i = DC_TUNES.findIndex(q => q[0] === G.record) + 1;
    G.record = DC_TUNES[i] ? DC_TUNES[i][0] : null;
    dcFx('tick');
    say(DC_TUNES[i] ? `The needle comes down. It’s “${DC_TUNES[i][1]}”.` : 'You lift the needle. Just the fire, for a while.', 3);
    return;
  }
  if (p.i === 'well') {
    if (dcS().wish === dayKey()) { say(d.say[0], 3); return; }
    if (!(save.coins > 0)) { say('You’d need a coin for that. Even a small one.', 3); return; }
    const [x, y] = [p.x, p.y - 30], luck = Math.random() < .55, n = luck ? 12 + Math.floor(Math.random() * 5) * 4 : 2;
    const l = Object.keys(CROPS).filter(c => cropKnown(c)), seed = 'seed_' + (l.length ? oneOf(l) : 'strawberry');
    together(() => { dcS().wish = dayKey(); save.coins--; if (luck) coins(n, x, y, .7); else { purse(true); gain(seed, n, x, y, .7); } });
    dcFx('plop', {x: p.x, y: p.y});
    setTimeoutGame(() => {
      for (let k = 0; k < 9; k++) glimmers.push({x: x + (k - 4) * 3, y: y + 8, t: 0, life: 1 + k % 3 * .3, vx: (k - 4) * 2.4, vy: -16 - k % 3 * 5, ph: k, c: k % 2 ? '#fff6d8' : '#cfe6ff'});
      dcFx('sparkle', {x, y});
      if (luck) say(`Plop. A second goes by. Then ${n} coins come back up. You’re not going to ask.`, 4);
      else say(`Plop. And up in the bucket come two packets of ${(ITEMS[seed] || {name: 'seeds'}).name.toLowerCase()}.`, 4);
    }, .7);
    return;
  }
  say(oneOf(d.say), 3.2);
}
const _cabinTapDC = cabinTap;
cabinTap = function (x, y) {
  const o = save && DC.j && dcHome() && !G.intro && dcPieceAt(x, y);
  if (o) {
    const p = o.dc, d = dcDef(p.i), pet = G.zone === 'cabin' && mates.some(m => Math.abs(x - m.x) < 11 && y > m.y - 20 && y < m.y + 4);
    if (!pet && !((d.k === 'wall' || d.k === 'flat') && spotAt(x, y))) {
      const near = d.k === 'wall' ? [p.x, G.zone === 'cabin' ? (p.m === 'kitchen' ? 268 : 100) : dcBase(p) + 8] : [p.x, (p.m ? dcTop(p.m).b : p.y) + (d.k === 'flat' ? -4 : 7)], s = nearestFree(near[0], near[1]);
      const go = () => { if (d.k !== 'flat') witch.dir = 'up'; setTimeoutGame(() => dcUse(p), .15); };
      if (!s || Math.hypot(witch.x - s[0], witch.y - s[1]) < 5 || !walkTo(s[0], s[1], go)) go();
      return true;
    }
  }
  return _cabinTapDC(x, y);
};

// ------------------------------------------------------------------ a word about it, once
LESSONS.splice(LESSONS.findIndex(l => l.k === 'door') + 1, 0, {k: 'deco', pic: 'heart', t: 'Make it yours', say: 'Tap the paintbrush to decorate. Everything can be dragged wherever you like it.', at: '#deco', max: 2, secs: 11,
  when: () => dcHome() && !!save && !!dcS().on && !$('#deco').classList.contains('gone') && G.t - G.enteredAt > 5 && idleFor(1.5) && !night(), done: () => !!(save.decor && save.decor.used)});
XM_ALEC2.push('“I got a bit carried away with the decorations. Move anything you like.”', '“There were going to be more reindeer. I was talked out of it. By the goat.”');
// (and while a lesson's up, the marker stands aside: one thing at a time)
const _tipTickDC = tipTick;
tipTick = function (...a) { _tipTickDC(...a); stage.classList.toggle('tipping', uiOn('#tip')); };
