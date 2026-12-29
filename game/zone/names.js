'use strict';
// What they're called: she names every friend who comes to live at the ranch.
//
// As soon as one's settled in (homecoming.js) the picture goes in close, and it's
// "What will you call it?", with a few ideas to tap or the letters to write her own. One
// that came home before there were names, or that she wasn't ready to name, is asked about
// the next time she sits with it; after that there's a little button beside its name, there
// for good, to give it one or to change it. (The ones hatched under the tree have been hers
// to name all along, eggs.js; they've got the button now too.)
// Pip, the lost dogs and Dragon live with people in town, and came with names. Yuuki, Pika
// and Queso are Yuuki, Pika and Queso.
// save.names: {fox: 'Maple', …}; save.unnamed: {fox: 1}, "not yet" said, so it doesn't ask again
// Loaded after the rest of the ranch; shares the page's globals.

Object.assign(KIN_NAMES, {
  cottontail: ['Hazel', 'Bracken', 'Thistle', 'Oatmeal', 'Barley', 'Pudding', 'Sorrel', 'Nibbles', 'Tuppence', 'Moss', 'Teacup', 'Dandelion'],
  hoglet: ['Snowflake', 'Pearl', 'Meringue', 'Cotton', 'Marshmallow', 'Pebble', 'Sugar', 'Coconut', 'Button', 'Bristle', 'Frosting', 'Daisy'],
  duckling: ['Puddles', 'Buttercup', 'Custard', 'Waddle', 'Lemon', 'Bubbles', 'Dumpling', 'Paddle', 'Primrose', 'Noodle', 'Sunny', 'Quackers'],
  capybara: ['Potato', 'Mango', 'Coco', 'Waffles', 'Mellow', 'Bagel', 'Papaya', 'Pancake', 'Tofu', 'Peanut', 'Chestnut', 'Soup'],
  corgi: ['Waffles', 'Crumpet', 'Toast', 'Peanut', 'Pudding', 'Marmalade', 'Tater', 'Loaf', 'Honey', 'Pancake', 'Nugget', 'Scout'],
  dalmatian: ['Speckle', 'Oreo', 'Dot', 'Pepper', 'Inky', 'Freckles', 'Dice', 'Patches', 'Poppyseed', 'Splash', 'Checkers', 'Dottie'],
  beagle: ['Copper', 'Bagel', 'Daisy', 'Scout', 'Snoot', 'Maple', 'Hunter', 'Penny', 'Gravy', 'Poppy', 'Toffee', 'Ziggy'],
  husky: ['Frost', 'Nova', 'Storm', 'Misty', 'Blizzard', 'Sky', 'Luna', 'Denali', 'Echo', 'Flurry', 'Aspen', 'Comet'],
  shiba: ['Mochi', 'Miso', 'Sesame', 'Kuma', 'Taro', 'Yuzu', 'Suki', 'Toast', 'Udon', 'Ginger', 'Hana', 'Peanut'],
  golden: ['Honey', 'Sunny', 'Biscotti', 'Goldie', 'Butters', 'Waffles', 'Nacho', 'Caramel', 'Marigold', 'Teddy', 'Mango', 'Barley'],
  alpaca: ['Cloud', 'Fluff', 'Marshmallow', 'Woolly', 'Latte', 'Meringue', 'Cashmere', 'Noodle', 'Cotton', 'Popcorn', 'Truffle', 'Bonnet'],
  kid: ['Clover', 'Buttons', 'Hopper', 'Nettle', 'Thistle', 'Skipper', 'Turnip', 'Billie', 'Bramble', 'Scamper', 'Daisy', 'Pogo'],
  seal: ['Pebble', 'Bubbles', 'Blubber', 'Skipper', 'Splash', 'Marina', 'Pearl', 'Flop', 'Drizzle', 'Finn', 'Wavey', 'Gumdrop'],
  penguin: ['Waddles', 'Tux', 'Pebbles', 'Snowball', 'Pudge', 'Flipper', 'Domingo', 'Frosty', 'Igloo', 'Skates', 'Pepper', 'Nugget'],
  sloth: ['Dozer', 'Mellow', 'Moss', 'Snooze', 'Pokey', 'Hammock', 'Fern', 'Noodle', 'Mango', 'Slowpoke', 'Flash', 'Sunday'],
  batpup: ['Dusk', 'Echo', 'Velvet', 'Fig', 'Plum', 'Shadow', 'Moth', 'Midnight', 'Flutter', 'Umbra', 'Nightcap', 'Biscotti'],
  mole: ['Digby', 'Velvet', 'Truffle', 'Spud', 'Pebble', 'Tunnel', 'Turnip', 'Mudpie', 'Doug', 'Clod', 'Potato', 'Whiskers'],
  axolotl: ['Bubblegum', 'Coral', 'Frilly', 'Peaches', 'Lotus', 'Guppy', 'Sherbet', 'Blossom', 'Noodle', 'Puddle', 'Wiggles', 'Taffy'],
  tortoise: ['Pebble', 'Shelly', 'Sheldon', 'Turbo', 'Moss', 'Marble', 'Acorn', 'Rocky', 'Dash', 'Cobble', 'Clover', 'Pancake'],
  monkey: ['Coco', 'Biscuits', 'Monty', 'Figgy', 'Chips', 'Pickle', 'Mango', 'Rascal', 'Peanut', 'Swing', 'Bingo', 'Banjo'],
  piglet: ['Truffles', 'Hamlet', 'Pudding', 'Dumpling', 'Pickles', 'Rosie', 'Turnip', 'Wellington', 'Muddy', 'Clover', 'Snuffles', 'Radish'],
  cockatoo: ['Disco', 'Elvis', 'Ginger', 'Tango', 'Custard', 'Boogie', 'Rumba', 'Lemon', 'Mambo', 'Feathers', 'Jive', 'Groove'],
  turtle: ['Shelby', 'Pebble', 'Compass', 'Nori', 'Bubbles', 'Atlas', 'Coral', 'Drift', 'Pickle', 'Squirt', 'Marina', 'Olive'],
  snowleopard: ['Frost', 'Misty', 'Pearl', 'Flurry', 'Luna', 'Ghost', 'Snowdrop', 'Willow', 'Smokey', 'Aurora', 'Pebbles', 'Echo'],
});
const TAKEN = ['Biscuit', 'Clementine', 'Juniper', 'Domino', 'Dragon', 'Pip', 'Yuuki', 'Pika', 'Queso'];
const givenName = k => (save && save.names && Object.hasOwn(save.names, k) && String(save.names[k]).replace(/[<>&"]/g, '').slice(0, 12)) || null;
const kindName = friendName;                                               // 'Fox kit', whatever she calls it
friendName = k => givenName(k) || kindName(k);
theName = k => givenName(k) || 'the ' + lc(kindName(k));                    // for the middle of a sentence
const nameable = k => isKin(k) ? !!(kinOf(k) && kinOf(k).name) : !PETS[k] && !!KIN_NAMES[k] && ranchFriends().includes(k);

// ideas for one: none that anybody has already
const _nameBoxNM = nameBox;
nameBox = function (k, ph) {
  const all = KIN_NAMES[k], used = new Set([...TAKEN, ...Object.values(save.names || {})]), left = all.filter(n => !used.has(n));
  KIN_NAMES[k] = left.length > 4 ? left : all;
  try { return _nameBoxNM(k, ph); } finally { KIN_NAMES[k] = all; }
};

// ------------------------------------------------------------------ the button beside its name
document.head.insertAdjacentHTML('beforeend', '<style>' +
  '#cu-name { display: none; margin: -6px auto -6px 9px; padding: 3px 11px 4px; border: 2px solid var(--line); border-radius: 12px; background: var(--well); color: var(--ink); font: 600 13px/18px Nunito, system-ui, sans-serif; cursor: pointer; pointer-events: auto; position: relative; }' +
  '#cu-name::after { content: ""; position: absolute; inset: -9px -8px; }' +
  '#cu-card.ck.nm:not(.form) #cu-name { display: block; }' +
  '</style>');
$('#cu-place').insertAdjacentHTML('afterend', '<button id="cu-name" type="button"></button>');
for (const ev of ['pointerdown', 'pointerup']) $('#cu-name').addEventListener(ev, e => e.stopPropagation());
$('#cu-name').addEventListener('click', () => { if (CK && !CK.naming && nameable(CK.w.id)) nameNow(); });

const _ckToolsNM = ckTools;
ckTools = function () {
  if (CK.naming) return;                                                   // (the letters are up: the rest of it can wait)
  _ckToolsNM();
  const id = CK.w.id, can = nameable(id);
  $('#cu-card').classList.toggle('nm', can);
  $('#cu-name').textContent = CK.w.kin || givenName(id) ? 'Rename' : 'Name it';
};
const _ckSayNM = ckSay;
ckSay = function () { if (!CK.naming) _ckSayNM(); };

// ------------------------------------------------------------------ what will you call it?
function nameNow(home) {
  const C = CK, w = C.w, id = w.id, had = w.kin ? w.kin.name : givenName(id);
  C.naming = true; C.food = null; C.toy = null;
  $('#cu-card').classList.remove('nm');
  CU.hintUntil = 0; cuHow(had ? `What will you call ${had}?` : 'What will you call it?');
  ckPanel({form: nameBox(w.kind, 'Its name') + ckBtns([['ck-later', had ? `Keep ${had}` : 'Not yet', true], ['ck-named', 'That’s its name']])});
  bindNames($('#cu-extra'));
  const done = () => { keysClose(); C.naming = false; if (home) { mgAbort(); return; } C.t0 = C.touched = G.t; const k = C.tool || 'pet'; C.tool = null; ckTool(k); };
  $('#ck-later').addEventListener('click', () => {
    if (CK !== C) return;
    if (!had) { (save.unnamed = save.unnamed || {})[id] = 1; persist(); }
    done();
  });
  $('#ck-named').addEventListener('click', () => {
    if (CK !== C) return;
    const n = nameFrom();
    if (!n) return;
    if (w.kin) w.kin.name = n; else { (save.names = save.names || {})[id] = n; if (save.unnamed) delete save.unnamed[id]; }
    persist();
    w.name = n; $('#cu-place').textContent = n;
    feel(C.P, 'love', 1.6); jump(C.P, 2); w.voice(); heartsAt(C.x, C.y - w.h, 5); ckJingle('done');
    if (!home) { done(); cuHint(`${n}. Yes, that’s just right.`, 3); return; }
    keysClose(); ckPanel({hearts: ckRow(w)}); cuHow(`${n}. Yes, that’s just right.`);
    setTimeoutGame(() => { if (CK === C) mgAbort(); }, 2);
  });
}

// one that hasn't got a name yet: she's asked as soon as they've sat down
const _sitWithNM = sitWith;
sitWith = function (id, tool, home) {
  const ok = _sitWithNM(id, tool);
  if (ok && CK && CK.w.id === id && !CK.w.kin && nameable(id) && !givenName(id) && (home || !(save.unnamed || {})[id])) nameNow(home);
  return ok;
};

// home, and settled in: in close, for its name, and then on with the day
nameFirst = function (k, then) {
  if (HOMING[k] && HOMING[k].zone && HOMING[k].zone !== Z.id || !nameable(k) || givenName(k) || isKin(k) || !nearReady() || modal() || !sitWith(k, null, true) || !CK) { then(); return; }
  CK.after = then;
};
