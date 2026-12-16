'use strict';
// What the ranch friends give back. At two hearts a friend leaves a little
// gift by its home every morning: the fox kit's berries (and now and then its
// best shiny marble), the bunny's carrots, the hedgehog's mushrooms, the red
// panda's pine cone. At three hearts it helps out: the fox digs up something
// it buried somewhere on the green, the bunny digs open an overgrown garden
// bed, the hedgehog eats the slugs so the crops grow a little faster, and the
// red panda drags over some wood with its gift. One gift a day, never stacking,
// never lost for good: tomorrow there's another. Loaded after dormouse.js;
// shares the page's globals.

// ------------------------------------------------------------------ new things to find
ITEMS.mushroom = {name: 'Mushroom', plural: 'Mushrooms', kind: 'found', icon: 'mushroom', note: 'The hedgehog snuffles them up from under the leaves. Felix buys them, and the neighbours like them too.'};
ITEMS.pinecone = {name: 'Pine cone', plural: 'Pine cones', kind: 'found', icon: 'pinecone', note: 'The red panda\'s favourite toy. It saves you the very best ones.'};
ITEMS.shiny = {name: 'Shiny marble', plural: 'Shiny marbles', kind: 'found', icon: 'shiny', note: 'Foxes love shiny things, and the fox kit gave this one to you. Felix would pay a lot for it.'};
SELL.mushroom = 8; SELL.pinecone = 4; SELL.shiny = 60;

const PERKS = {
  fox: {gift: 'Berries, and now and then its shiniest treasure', help: 'Digs up something it buried on the green, once a day'},
  bunny: {gift: 'Carrots on the doorstep', help: 'Digs open an overgrown garden bed each morning'},
  hedgehog: {gift: 'Mushrooms from under the leaves', help: 'Eats the slugs at night, so your crops grow a little faster'},
  redpanda: {gift: 'Its best pine cone', help: 'Drags over some wood with its gift'},
};
const GIFT_AT = {fox: [306, 481], bunny: [366, 568], hedgehog: [641, 566], redpanda: [612, 424]};   // a step from each home, on open ground
// where the fox might have buried something: open green, off the paths, clear of the homes
const DIG_SPOTS = [[420, 318], [575, 322], [420, 525], [565, 520], [372, 510], [545, 545], [440, 410], [585, 405], [395, 455], [585, 470]];

// ------------------------------------------------------------------ the save
const giftsOf = () => save.gifts || (save.gifts = {got: {}, dug: null, bedDay: null, bed: null, seen: {}});
const _ranchSaveGift = ranchSave;
ranchSave = function () { _ranchSaveGift(); giftsOf(); };
const friendHearts = k => heartsOfTrust(trustOf(k).pts);
const giftFriend = k => !!PERKS[k] && save.rescued.includes(k);
const helps = k => giftFriend(k) && friendHearts(k) >= 3;
const awakeDay = () => new Date(clockNow()).getHours() >= 6;          // a new day's gifts appear at 6 am

// the hedgehog's help: a fifth faster. Safe before the ranch's save is set up.
growBoost = crop => save && save.trust && save.rescued && save.rescued.includes('hedgehog') && heartsOfTrust((save.trust.hedgehog || {}).pts || 0) >= 3 ? 1.2 : 1;

// what a new heart brings, said in the heart's toast
perkLine = (k, n) => {
  if (!PERKS[k] || (n !== 2 && n !== 3)) return '';
  const g = giftsOf(), today = dayKey();                          // what it unlocks starts tomorrow morning
  if (n === 2) g.got[k] = today;
  if (n === 3 && k === 'fox') g.dug = today;
  if (n === 3 && k === 'bunny') g.bedDay = today;
  persist();
  return {2: ' From tomorrow, it leaves you a little gift by its home each morning.',
          3: {fox: ' Now it helps out: from tomorrow, look for a spot on the green where it dug something up.',
              bunny: ' Now it helps out: from tomorrow, it digs open an overgrown garden bed each morning.',
              hedgehog: ' Now it helps out: it eats the slugs at night, so your crops grow a little faster.',
              redpanda: ' Now it helps out: from tomorrow, it drags over some wood with its gift.'}[k]}[n];
};

// ------------------------------------------------------------------ the day's gifts
function giftFor(k) {
  const r = hashStr(dayKey() + ':' + k), h = friendHearts(k);
  if (k === 'fox') return r % 4 === 0 ? {shiny: 1} : {berries: 2 + (r >>> 4) % 2};
  if (k === 'bunny') {
    const extra = h >= 3 && save.open >= farmZ().beds.length ? 1 : 0;     // nothing left to dig: an extra carrot instead
    return (r >>> 2) % 3 === 0 ? {carrot: 1 + extra, radish: 1} : {carrot: 2 + extra};
  }
  if (k === 'hedgehog') return {mushroom: 2 + ((r >>> 3) % 3 === 0 ? 1 : 0)};
  return h >= 3 ? {pinecone: 1, wood: 3} : {pinecone: 1};
}
const giftWaiting = k => giftFriend(k) && friendHearts(k) >= 2 && giftsOf().got[k] !== dayKey() && awakeDay();
const giftsWaiting = () => save && save.rescued ? Object.keys(PERKS).filter(giftWaiting) : [];
function giftLine(k, g) {
  if (k === 'fox') return g.shiny ? 'A shiny marble! The fox kit\'s very best treasure, and it gave it to you.'
    : `The fox kit saved you ${g.berries} berries. Its nose is all purple.`;
  if (k === 'bunny') return g.radish ? 'A carrot and a radish on the doorstep, with one tiny bite out of the radish.'
    : `${g.carrot} carrots, lined up neatly on the doorstep. The bunny looks very pleased with itself.`;
  if (k === 'hedgehog') return `${g.mushroom} mushrooms, snuffled up from under the leaves last night.`;
  return g.wood ? `A perfect pine cone, and a little pile of sticks it dragged over: ${g.wood} wood!` : 'A perfect pine cone. The red panda\'s very favourite kind.';
}
function collect(k) {
  const g = giftFor(k), [x, y] = GIFT_AT[k], G_ = giftsOf();
  G_.got[k] = dayKey(); G_.n = (G_.n || 0) + 1;
  Object.entries(g).forEach(([item, n], i) => setTimeoutGame(() => gain(item, n, x, y - 6), i * .18));
  const [hx, hy] = whereIs(k);
  hearts.push({x: hx, y: hy - 22, t: G.t});
  say(giftLine(k, g), 3.8);
  const fresh = Object.keys(g).find(i => ['mushroom', 'pinecone', 'shiny'].includes(i) && !G_.seen[i]);
  if (fresh) { G_.seen[fresh] = 1; setTimeoutGame(() => toast(`New: ${ITEMS[fresh].name.toLowerCase()}`, ITEMS[fresh].note, ITEMS[fresh].icon), 4); }
  persist();
}

// ------------------------------------------------------------------ the fox's dig
// today's spot, the same wherever she asks from (the journal can point at it from town)
function digSpot(anywhere) {
  if ((Z.id !== 'home' && !anywhere) || !save || !zones.home || !helps('fox') || giftsOf().dug === dayKey() || !awakeDay()) return null;
  const zs = zones.home, Zh = zs.Z, E = Zh.everbloom, n = save.bloom ? save.bloom.shown : 0;
  const st = E && E.stages[n], r = st && Zh.sprites[st.sprite];
  const open = (x, y) => !zs.solid[Math.floor(y / zs.C) * zs.GW + Math.floor(x / zs.C)];
  const ok = DIG_SPOTS.filter(([x, y]) => open(x, y + 3) &&
    !(r && x > st.x - 6 && x < st.x + r[2] + 6 && y > st.y && y < st.base + 4));   // not under the tree, however big it's grown
  return ok.length ? ok[hashStr('dig:' + dayKey()) % ok.length] : null;
}
function digUp() {
  const at = digSpot();
  if (!at) return;
  const [x, y] = at, r = hashStr('find:' + dayKey()) % 100, seeds = Object.keys(save.everSeed || {});
  giftsOf().dug = dayKey(); giftsOf().digs = (giftsOf().digs || 0) + 1;
  fx.puffs.push({x, y: y - 2, t: G.t, c: '#8a5a3c'});
  fx.puffs.push({x: x + 2, y: y - 4, t: G.t + .12, c: '#c49a6c'});
  let line;
  if (r < 14) {
    setTimeoutGame(() => gain('shiny', 1, x, y - 8), .25);
    line = 'Something glints in the dirt… a shiny marble! The fox kit must have buried it here.';
    if (!giftsOf().seen.shiny) { giftsOf().seen.shiny = 1; setTimeoutGame(() => toast('New: shiny marble', ITEMS.shiny.note, 'shiny'), 4); }
  } else if (r < 42 && seeds.length) {
    const c = seeds[(r >>> 1) % seeds.length], n = 2;
    setTimeoutGame(() => gain('seed_' + c, n, x, y - 8), .25);
    line = `The fox kit dug up an old seed packet: ${n} ${itemName('seed_' + c, n).toLowerCase()}!`;
  } else {
    const n = 20 + (hashStr('coins:' + dayKey()) % 41);
    setTimeoutGame(() => coins(n, x, y - 8), .25);
    line = `The fox kit buried treasure here! An old tin with ${n} coins inside.`;
  }
  hearts.push({x: Z.basket[0] + 10, y: Z.basket[1] - 22, t: G.t + .4});
  say(line, 3.8);
  persist();
}

// ------------------------------------------------------------------ the bunny's digging
// each morning, one overgrown bed in the garden, until they're all open
function bunnyDig() {
  const g = giftsOf(), today = dayKey();
  if (g.bedDay === today || !helps('bunny') || !awakeDay()) return;
  g.bedDay = today;
  const F = farmZ();
  if (F && save.open < F.beds.length) {
    g.bed = {i: F.order[save.open], day: today, told: false};
    save.open++;
  }
  persist();
}
function bunnyNews() {
  const b = giftsOf().bed;
  if (!b || b.told || b.day !== dayKey() || G.zone !== 'home' || modal() || uiOn('#toast') || G.camFocus) return;
  b.told = true;
  persist();
  toast('A new garden bed!', 'The bunny dug open an overgrown bed in the garden. Plant something in it!', 'a_bunny');
}

// ------------------------------------------------------------------ drawing
// The gifts are the bag icons, drawn at the world's own scale (the icons are
// exported at 4x, so a quarter-size copy is exactly the art's pixels).
const GIMG = {};
const GIFT_ICONS = ['gift_berries', 'shiny', 'carrot', 'radish', 'mushroom', 'pinecone', 'wood', 'dig'];
function giftImg(name) {
  if (name in GIMG) return GIMG[name];
  GIMG[name] = null;
  loadImage(`icons/${name}.png`).then(im => {
    const c = document.createElement('canvas');
    c.width = im.width / 4; c.height = im.height / 4;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(im, 0, 0, c.width, c.height);
    GIMG[name] = c;
  }).catch(() => {});
  return null;
}
GIFT_ICONS.forEach(giftImg);
function giftIcon(name, x, base) {
  const c = giftImg(name);
  if (c) ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(base - c.height + 1));
}
function giftShadow(x, y, w) { ctx.fillStyle = 'rgba(30,60,20,.18)'; ctx.fillRect(Math.round(x - w / 2), Math.round(y), w, 1); ctx.fillRect(Math.round(x - w / 2 + 1), Math.round(y + 1), w - 2, 1); }
function drawGift(k, t) {
  const g = giftFor(k), [x, y] = GIFT_AT[k];
  if (k === 'fox') { giftShadow(x, y - 1, g.shiny ? 7 : 11); giftIcon(g.shiny ? 'shiny' : 'gift_berries', x, y); }
  else if (k === 'bunny') {
    giftShadow(x, y - 1, 15);
    if (g.radish) { giftIcon('radish', x - 4, y); giftIcon('carrot', x + 4, y + 1); }
    else { giftIcon('carrot', x - 4, y); giftIcon('carrot', x + 4, y + 1); }
  } else if (k === 'hedgehog') { giftShadow(x, y - 1, 15); giftIcon('mushroom', x - 4, y); giftIcon('mushroom', x + 4, y + 1); }
  else {
    giftShadow(x, y - 1, g.wood ? 20 : 9);
    if (g.wood) giftIcon('wood', x + 6, y);
    giftIcon('pinecone', g.wood ? x - 5 : x, y + 1);
  }
  const ph = (t + (hashStr(k) % 10) * .31) % 2.8;
  if (ph < .85) drawSparkle(x + 5, y - 12, ph, true);                  // a twinkle now and then, so it's noticed
}
function giftItems(items, t) {
  if (Z.id !== 'home' || !save) return;
  for (const k of giftsWaiting()) items.push([GIFT_AT[k][1], () => drawGift(k, t)]);
  const d = digSpot();
  if (d) {
    const [x, y] = d, ph = (t + 1.3) % 3.1;
    items.push([y - 4, () => {
      if (Z.sprites.tracks_paw) for (const [dx, dy] of [[-20, 3], [-13, 6], [-7, 2]]) feetFlip('tracks_paw', x + dx, y + dy, false, .7);
      giftIcon('dig', x, y);
      if (ph < .85) drawSparkle(x + 3, y - 9, ph, true);
    }]);
  }
  const b = giftsOf().bed;                                        // the bed the bunny opened, until something's planted
  if (b && b.day === dayKey() && !save.beds[b.i] && Z.farm) {
    const [bx, by] = bedXY(b.i), ph = (t * .8) % 2.2;
    items.push([by, () => { if (ph < .85) drawSparkle(bx + 6, by - 8, ph, true); if (((t + 1.1) * .8) % 2.2 < .85) drawSparkle(bx - 7, by - 3, ((t + 1.1) * .8) % 2.2, true); }]);
  }
}
const _ranchItemsGift = ranchItems;
ranchItems = function (items, t) { _ranchItemsGift(items, t); giftItems(items, t); };

// ------------------------------------------------------------------ taps
// checked before the garden's beds, so a gift beside a bed is never missed
function giftTap(x, y) {
  if (Z.id !== 'home' || !save) return false;
  for (const k of giftsWaiting()) {
    const [gx, gy] = GIFT_AT[k];
    if (Math.hypot(x - gx, y - (gy - 5)) > 11) continue;
    walkTo(gx, gy + 7, () => { faceToward(witch, gx - witch.x, gy - 3 - witch.y); setTimeoutGame(() => collect(k), .2); });
    return true;
  }
  const d = digSpot();
  if (d && Math.hypot(x - d[0], y - (d[1] - 3)) < 12) {
    walkTo(d[0] + 2, d[1] + 8, () => { faceToward(witch, d[0] - witch.x, d[1] - 3 - witch.y); setTimeoutGame(digUp, .2); });
    return true;
  }
  return false;
}
const _farmTapGift = farmTap;
farmTap = function (x, y) { return giftTap(x, y) || _farmTapGift(x, y); };

// ------------------------------------------------------------------ mornings
let giftAcc = 0;
const _ranchTickGift = ranchTick;
ranchTick = function (dt) {
  _ranchTickGift(dt);
  if (!save || !zones.home || (giftAcc -= dt) > 0) return;
  giftAcc = 1;
  bunnyDig();
  bunnyNews();
};

// ------------------------------------------------------------------ the care card: what trust brings
const _openCareGift = openCare;
openCare = function (k) {
  _openCareGift(k);
  if (!PERKS[k]) return;
  const n = friendHearts(k), P = PERKS[k];
  const row = (need, title, text) => `<div class="need${n >= need ? '' : ' far'}">${img(n >= need ? 'heart' : 'heart_empty', .6)}` +
    `<div style="flex: 1">${title}<small>${text}</small></div>${n >= need ? '<span class="tag">✓</span>' : `<span class="tag lock">♥ ${need}</span>`}</div>`;
  $('#sheet-body').insertAdjacentHTML('beforeend', `<h4>What trust brings</h4>` + row(2, 'A gift each morning', P.gift + '.') + row(3, 'Help on the ranch', P.help + '.'));
};

// ------------------------------------------------------------------ tips
TIPS.push(
  {key: 'gift', text: 'A gift! Tap it', at: () => { const k = giftsWaiting()[0]; return k && [GIFT_AT[k][0], GIFT_AT[k][1] - 12]; },
   when: () => Z.id === 'home' && giftsWaiting().length && idleFor(1.5), done: () => giftsOf().n > 0},
  {key: 'dig', text: 'The fox kit dug here. Tap it', at: () => { const d = digSpot(); return d && [d[0], d[1] - 10]; },
   when: () => Z.id === 'home' && !!digSpot() && idleFor(1.5), done: () => giftsOf().digs > 0},
);
