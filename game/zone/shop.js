'use strict';
// Coins, Felix's shop, cooking, and the aquarium at home.
//
// Felix buys anything she grows, finds, catches or cooks, and sells seeds
// for the crops she's already growing, plus bits for the aquarium. Fish
// dishes are cooked in the cauldron, and sell for more than what went in.
// The aquarium sits in the cabin kitchen: put fish in it from the bag, take them
// out again, and watch them swim (in the world too, small).
// Loaded after fish.js.

const SELL = {radish: 6, carrot: 10, strawberry: 16, pumpkin: 40, lavender: 14, sunflower: 28, dewberry: 30, moonbloom: 40,
              honeymelon: 110, starlily: 160, berries: 3, honey: 12};
const SEED_PRICE = {radish: 4, carrot: 6, strawberry: 10, pumpkin: 20, lavender: 9, sunflower: 15, dewberry: 18, moonbloom: 22,
                    honeymelon: 55, starlily: 90};
const DISHES = [
  {id: 'skewer', name: 'Fish skewer', needs: {anyfish: 1, radish: 1}, price: 45, note: 'Charred, salty and perfect on a stick.'},
  {id: 'glazed', name: 'Honey-glazed carp', needs: {carp: 1, honey: 1}, price: 64, note: 'Sticky, golden and a little bit sweet.'},
  {id: 'chowder', name: 'Cove chowder', needs: {sardine: 2, carrot: 1}, price: 70, note: 'Creamy, peppery, warm all the way down.'},
  {id: 'trout_herb', name: 'Lavender trout', needs: {brooktrout: 1, lavender: 1}, price: 90, note: 'Fancy. June would approve.'},
  {id: 'stew', name: 'Fisherman\'s stew', needs: {anyfish: 2, carrot: 1, radish: 1}, price: 95, note: 'Bram\'s recipe, he says.'},
  {id: 'fishpie', name: 'Stargazy pie', needs: {perch: 2, pumpkin: 1}, price: 160, note: 'The fish peek out to look at the stars.'},
];
for (const d of DISHES) ITEMS[d.id] = {name: d.name, plural: d.name + (d.id === 'stew' || d.id === 'chowder' ? '' : 's'), kind: 'dish', icon: d.id, note: d.note};
ITEMS.anyfish = {name: 'Any fish', plural: 'Any fish', kind: 'none', icon: 'anyfish', note: 'Any everyday fish will do.'};
KINDS.splice(3, 0, ['dish', 'Dishes']);
const DECOR = {
  shell: {name: 'Pink shell', price: 30, note: 'Hold it to your ear.'},
  kelp: {name: 'Swaying kelp', price: 40, note: 'Waves about even when nothing else does.'},
  castle: {name: 'Little castle', price: 120, note: 'For a very small, very brave fish.'},
  chest: {name: 'Treasure chest', price: 200, note: 'Opens a crack every few seconds. Bubbles!'},
};
const TANK_ROOM = 12;
// everyday fish, for 'any fish' in a recipe (not the pretty ones, not the puffer, not the legends)
const FOOD_FISH = FISH_IDS.filter(id => ['common', 'uncommon'].includes(FISH[id].rarity) && !['goldfish', 'shiner', 'puffer', 'seahorse'].includes(id));
const priceOf = item => FISH[item] ? FISH[item].price : ITEMS[item] && ITEMS[item].kind === 'dish' ? DISHES.find(d => d.id === item).price : SELL[item] || 0;
const countOf = item => item === 'anyfish' ? FOOD_FISH.reduce((a, id) => a + (save.bag[id] || 0), 0) : save.bag[item] || 0;

// what the folk think of fish and fish dishes
Object.entries({
  rosie: [['fishpie'], ['chowder', 'glazed']], bram: [['stew', 'chowder', 'pike', 'sturgeon'], ['perch', 'brooktrout', 'mackerel', 'skewer']],
  june: [['trout_herb'], ['shiner', 'goldfish']], theo: [['crayfish', 'crab', 'skewer'], ['minnow', 'goldfish', 'puffer']],
  mari: [['trout_herb'], ['sardine', 'glazed', 'smelt']], felix: [['glazed', 'puffer'], ['fishpie', 'mackerel', 'stew']],
}).forEach(([k, [loves, likes]]) => { FOLK[k].loves.push(...loves); FOLK[k].likes.push(...likes); });

// ------------------------------------------------------------------ coins
function coins(n, wx, wy) {
  save.coins = (save.coins || 0) + n;
  persist();
  purse(true);
  if (wx !== undefined) for (let k = 0; k < Math.min(4, Math.ceil(n / 30)); k++) flyToBag('coin', wx + k * 3, wy - k * 2, k * .1);
}
function purse(bump) {
  const on = (save.coins || 0) > 0 || has('rod');
  $('#purse').classList.toggle('gone', !on);
  $('#coin-n').textContent = save.coins || 0;
  if (bump) G.purseBump = G.t;
}

// ------------------------------------------------------------------ Felix's shop
// Open 8 till 6 with Felix at the counter. After hours there's an honesty box by
// the door (a seed rack, a coin tin), so the store is never shut to her.
function shopOpen() { const h = new Date(clockNow()).getHours(); return h >= 8 && h < 18; }
let shopHonest = false;
// what the friends she's met still need for their lures, so selling warns her first
function wanted(item) {
  const by = [];
  let n = 0;
  for (const l of LURES) {
    if (!lureReady(l) || !l.needs[item] || !save.met.includes(l.animal) || save.rescued.includes(l.animal) || has(l.id) || paid(l.animal)) continue;
    n += l.needs[item]; by.push(l.name.toLowerCase());
  }
  if (item === 'carrot' && save.met.includes('goat') && !save.rescued.includes('goat') && !paid('goat')) { n += 3; by.push("Nora's goat kid"); }
  return {n, by};
}
// seeds Felix stocks: any crop she's grown or had seeds for, and any crop a friend she's met is waiting on
function stocked() {
  const need = new Set();
  for (const l of LURES) if (lureReady(l) && save.met.includes(l.animal) && !save.rescued.includes(l.animal)) Object.keys(l.needs).forEach(i => CROPS[i] && need.add(i));
  return Object.keys(CROPS).filter(c => cropKnown(c) || has('seed_' + c) || (save.everSeed || {})[c] || need.has(c));
}
function openShop(tab = 'sell', keep, honest = shopHonest) {
  shopHonest = honest;
  const top = keep ? $('#sheet-body').scrollTop : 0;
  const tabs = `<div class="tabs"><button class="tabbtn${tab === 'sell' ? ' on' : ''}" data-tab="sell">Sell</button><button class="tabbtn${tab === 'buy' ? ' on' : ''}" data-tab="buy">Buy</button></div>`;
  const lede = honest ? '<p class="lede">The store\'s shut, but there\'s a seed rack and a coin tin by the door, with a note: <i>"Take what you need, leave what\'s fair. F."</i></p>'
    : tab === 'sell' ? '<p class="lede">"I\'ll buy anything. Within reason. Mostly within reason."</p>' : '<p class="lede">"Seeds for anything you\'re growing, and anything a friend of yours is hungry for."</p>';
  let body = '';
  if (tab === 'sell') {
    const order = Object.keys(ITEMS);
    const items = Object.keys(save.bag).filter(i => save.bag[i] > 0 && priceOf(i) > 0).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    body = items.length ? items.map(i => {
      const have = save.bag[i], w = wanted(i), spare = have - w.n;
      const keepLine = w.n ? `<small class="keep">Keep ${w.n} for the ${w.by.join(' and ')}</small>` : '';
      const all = w.n ? (spare >= 2 ? `<button class="btn sm ghost" data-sell="${i}" data-n="${spare}">Sell ${spare}</button>` : '')
        : have > 1 ? `<button class="btn sm ghost" data-sell="${i}" data-n="${have}">All</button>` : '';
      return `<div class="pick row-sell">${img(ITEMS[i].icon, Math.min(.75, 48 / iconSize(ITEMS[i].icon)[0]))}<div><b>${ITEMS[i].name}</b>` +
        `<small>${img('coin', .4)} ${priceOf(i)} each · you have ${have}</small>${keepLine}</div>` +
        `<button class="btn sm${w.n && spare < 1 ? ' ghost' : ''}" data-sell="${i}" data-n="1">Sell</button>${all}</div>`;
    }).join('') : '<p class="lede">Nothing to sell yet. Felix buys fish, crops, berries and honey, and anything you cook.</p>';
    body = `${lede}<div class="picks">${body}</div>`;
  } else {
    const seeds = stocked().map(c => {
      const p = SEED_PRICE[c], who = LURES.find(l => lureReady(l) && l.needs[c] && save.met.includes(l.animal) && !save.rescued.includes(l.animal));
      const note = who ? `<small class="keep">For the ${who.name.toLowerCase()}</small>` : '';
      return `<div class="pick row-sell">${img('seed_' + c, .75)}<div><b>${CROPS[c].name} seeds</b><small>${img('coin', .4)} ${p} · ${span(CROPS[c].grow)} · you have ${save.bag['seed_' + c] || 0}</small>${note}</div>` +
        `<button class="btn sm" data-buy="${c}" data-n="1"${save.coins >= p ? '' : ' disabled'}>Buy</button>` +
        `<button class="btn sm ghost" data-buy="${c}" data-n="5"${save.coins >= p * 5 ? '' : ' disabled'}>Buy 5</button></div>`;
    }).join('');
    const decor = Object.entries(DECOR).map(([id, d]) => {
      const own = fishSave().decor.includes(id);
      return `<div class="pick row-sell">${img(id, .75)}<div><b>${d.name}</b><small>${own ? 'In your aquarium' : `${img('coin', .4)} ${d.price} · ${d.note}`}</small></div>` +
        (own ? '<span class="tag">Yours</span>' : `<button class="btn sm" data-decor="${id}"${save.coins >= d.price ? '' : ' disabled'}>Buy</button>`) + '</div>';
    }).join('');
    body = `${lede}<h4>Seeds</h4><div class="picks">${seeds}</div>` + (honest ? '' : `<h4>For your aquarium</h4><div class="picks">${decor}</div>`);
  }
  openSheet('shop', `${honest ? 'Honesty box' : 'General Store'} <small class="purse-sm">${img('coin', .4)} ${save.coins || 0}</small>`, 'coin', tabs + body);
  const b = $('#sheet-body');
  b.scrollTop = top;
  b.querySelectorAll('[data-tab]').forEach(el => el.addEventListener('click', () => openShop(el.dataset.tab)));
  b.querySelectorAll('[data-sell]').forEach(el => el.addEventListener('click', () => sell(el.dataset.sell, +el.dataset.n)));
  b.querySelectorAll('[data-buy]').forEach(el => el.addEventListener('click', () => buySeed(el.dataset.buy, +el.dataset.n)));
  b.querySelectorAll('[data-decor]').forEach(el => el.addEventListener('click', () => buyDecor(el.dataset.decor)));
}
function sell(item, n) {
  n = Math.min(n, save.bag[item] || 0);
  if (!n) return;
  take(item, n);
  const got = priceOf(item) * n, f = npc('felix');
  coins(got);
  if (f && !shopHonest) hearts.push({x: f.x, y: f.y - 52, t: G.t});
  openShop('sell', true);
  toast(`+${got} coins`, `Sold ${n} ${itemName(item, n).toLowerCase()}.`, 'coin');
}
function buySeed(c, n = 1) {
  const cost = SEED_PRICE[c] * n;
  if ((save.coins || 0) < cost) return;
  save.coins -= cost;
  gain('seed_' + c, n);
  purse(true);
  openShop('buy', true);
  toast(`${n} ${CROPS[c].name.toLowerCase()} seed${n > 1 ? 's' : ''}`, 'Into your bag. Plant them in any empty bed at home.', 'seed_' + c);
}
// the store front: tap the door or the window and she walks up to it
function storeAt(x, y) {                       // anywhere on the store's front, below the roof
  const p = Z.doors && Z.doors.store && Z.sprites.store && props.find(p => p.sprite === 'store');
  if (!p) return false;
  const [, , w, h] = Z.sprites.store;
  return x > p.x && x < p.x + w && y > p.y + h * .35 && y < p.base + 2;
}
function storeTap() {
  const d = Z.doors.store, f = npc('felix');
  walkTo(d[0], d[1] + 14, () => {
    witch.dir = 'up';
    setTimeoutGame(() => {
      if (shopOpen() && f && !f.inside) { faceToward(f, witch.x - f.x, witch.y - f.y); openShop('sell', false, false); }
      else openShop('sell', false, true);
    }, .2);
  });
  return true;
}
function buyDecor(id) {
  const d = DECOR[id];
  if (save.coins < d.price || fishSave().decor.includes(id)) return;
  save.coins -= d.price;
  save.fish.decor.push(id);
  persist(); purse(true);
  openShop('buy', true);
  toast(`${d.name}, bought!`, 'Felix will drop it round. It\'s in your aquarium at home.', id);
}

// ------------------------------------------------------------------ cooking at the cauldron
function canCook(d) { return Object.entries(d.needs).every(([i, n]) => countOf(i) >= n); }
function kitchenHtml() {
  if (!has('rod') && !Object.keys(fishSave().log).length) return '';
  const rows = DISHES.map(d => {
    const chips = Object.entries(d.needs).map(([i, n]) => {
      const have = countOf(i), known = i === 'anyfish' || !FISH[i] || caught(i) || ITEMS[i].kind !== 'fish';
      return `<span class="chip${have >= n ? ' ok' : ''}${known ? '' : ' unknown'}" title="${ITEMS[i].plural}">${img(ITEMS[i].icon, Math.min(.5, 30 / iconSize(ITEMS[i].icon)[0]))}${Math.min(have, n)}/${n}</span>`;
    }).join('');
    return `<div class="recipe"><div class="tile sm">${img(d.id, Math.min(.75, 42 / iconSize(d.id)[0]))}</div><div class="rbody"><b>${d.name}</b>` +
      `<small>${img('coin', .4)} ${d.price} at Felix's</small><div class="chips">${chips}</div></div><button class="btn sm" data-cook="${d.id}"${canCook(d) ? '' : ' disabled'}>Cook</button></div>`;
  }).join('');
  return `<h4>Kitchen</h4><p class="lede">Fish dishes sell for more, and make lovely gifts.</p>${rows}`;
}
function cook(id) {
  const d = DISHES.find(x => x.id === id);
  if (!canCook(d)) return;
  closeSheet();
  for (const [i, n] of Object.entries(d.needs)) {
    if (i !== 'anyfish') { take(i, n); continue; }
    let left = n;
    const pool = FOOD_FISH.filter(f => save.bag[f]).sort((a, b) => FISH[a].price - FISH[b].price);   // the cheapest go first
    for (const f of pool) { const k = Math.min(left, save.bag[f]); take(f, k); left -= k; if (!left) break; }
  }
  save.cooked = save.cooked || {};
  save.cooked[id] = (save.cooked[id] || 0) + 1;
  fx.brew = G.t;
  G.acting = true;
  const [bx, by] = Z.cauldron.bubble;
  setTimeoutGame(() => {
    gain(id, 1, bx - 6, by - 10);
    G.acting = false;
    hearts.push({x: witch.x, y: witch.y - 58, t: G.t});
    toast(`${d.name}, cooked!`, `Sell it at Felix's for ${d.price}, or give it to a friend.`, id);
  }, 1.5);
}

// ------------------------------------------------------------------ the aquarium
const swimmers = [];         // the fish in the tank as they swim: {id, x, y, vx, ty, ph}
let tankCv = null, tankSel = null;
const TW = 170, TH = 92;     // the tank's water, in art pixels
function tankFish() {
  const ids = fishSave().tank;
  while (swimmers.length > ids.length) swimmers.pop();
  ids.forEach((id, i) => {
    const s = swimmers[i];
    if (s && s.id === id) return;
    const r = fishRects && fishRects[id] || [0, 0, 12, 6];
    swimmers[i] = {id, x: 12 + rand() * (TW - 24), y: 14 + rand() * (TH - 40), vx: (rand() < .5 ? -1 : 1) * (5 + rand() * 6), ty: 14 + rand() * (TH - 40),
                   ph: rand() * 6, w: r[2], h: r[3]};
  });
}
function swim(dt) {
  for (const s of swimmers) {
    const f = FISH[s.id], slow = ['seahorse', 'sunmola', 'starray', 'flounder', 'crab', 'crayfish'].includes(s.id) ? .45 : 1;
    s.x += s.vx * slow * dt;
    if (s.x < s.w / 2 + 2 || s.x > TW - s.w / 2 - 2) { s.vx = -s.vx; s.x = clamp(s.x, s.w / 2 + 2, TW - s.w / 2 - 2); }
    if (rand() < dt * .15) s.ty = 10 + rand() * (TH - 34);
    if (['crab', 'crayfish', 'flounder'].includes(s.id)) s.ty = TH - 14 - s.h / 2;          // bottom dwellers
    s.y += (s.ty - s.y) * Math.min(1, dt * .6);
    if (rand() < dt * .08) s.vx = -s.vx;
    s.ph += dt * (f.special ? 5 : 8);
  }
}
function drawTank(c, t, k) {
  const g = c.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.imageSmoothingEnabled = false;
  const bands = ['#bfe8f6', '#a6dcf0', '#8ccfe8', '#74c0e0', '#62b0d6'];
  bands.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, Math.round(i * TH / bands.length), TW, Math.ceil(TH / bands.length)); });
  g.fillStyle = 'rgba(255,255,255,.12)';                     // sunbeams, drifting
  for (let i = 0; i < 4; i++) {
    const x0 = ((i * 53 + t * 4) % (TW + 60)) - 30;
    for (let y = 0; y < TH - 10; y++) g.fillRect(Math.round(x0 + y * .35), y, 6, 1);
  }
  g.fillStyle = '#ecd9a8'; g.fillRect(0, TH - 9, TW, 9);     // the sand
  g.fillStyle = '#d9c08a';
  for (let x = 0; x < TW; x++) if ((x * 7) % 11 < 3) g.fillRect(x, TH - 9 + ((x * 13) % 5), 1, 1);
  g.fillStyle = '#f6ead0'; for (let x = 0; x < TW; x++) if (Math.sin(x * .31) > .7) g.fillRect(x, TH - 10, 1, 1);
  const decor = fishSave().decor, place = {shell: [70, 0], kelp: [18, 0], castle: [128, 0], chest: [96, 0]};
  for (const id of ['kelp', 'castle', 'chest', 'shell']) {
    if (!decor.includes(id) || !fishRects || !fishRects[id]) continue;
    const r = fishRects[id], [x] = place[id];
    if (id === 'kelp') {                                      // two fronds, swaying
      for (const [dx, ph] of [[0, 0], [130, 2]]) {
        for (let y = 0; y < r[3]; y++) {
          const sway = Math.round(Math.sin(t * 1.4 + ph + y * .25) * (1 - y / r[3]) * 2);
          g.drawImage(fishImg, r[0], r[1] + y, r[2], 1, x + dx + sway, TH - 7 - r[3] + y, r[2], 1);
        }
      }
    } else g.drawImage(fishImg, r[0], r[1], r[2], r[3], x, TH - 6 - r[3], r[2], r[3]);
  }
  g.fillStyle = 'rgba(255,255,255,.8)';                       // bubbles
  const src = decor.includes('chest') ? [[102, TH - 12]] : [];
  src.push([150, TH - 9], [40, TH - 9]);
  src.forEach(([bx, by], j) => {
    for (let i = 0; i < 4; i++) {
      const ph = (t * .35 + i / 4 + j * .3) % 1, y = by - ph * (TH - 10), x = bx + Math.sin(t * 2 + i + j) * 2;
      g.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (i % 2) { g.fillRect(Math.round(x) + 1, Math.round(y), 1, 1); }
    }
  });
  if (!fishImg) return;
  for (const s of swimmers) {                                // each fish, its tail swinging
    const r = fishRects[s.id];
    if (!r) continue;
    const left = s.vx < 0, x = Math.round(s.x - r[2] / 2), y = Math.round(s.y - r[3] / 2 + Math.sin(s.ph * .4) * 1.2);
    const tail = Math.max(2, Math.round(r[2] * .3)), wag = Math.round(Math.sin(s.ph) * 1);
    g.save();
    if (left) { g.translate(x * 2 + r[2], 0); g.scale(-1, 1); }
    g.drawImage(fishImg, r[0] + tail, r[1], r[2] - tail, r[3], x + tail, y, r[2] - tail, r[3]);
    g.drawImage(fishImg, r[0], r[1], tail, r[3], x, y + wag, tail, r[3]);
    g.restore();
    if (FISH[s.id].special && Math.floor(t * 3 + s.ph) % 4 === 0) { g.fillStyle = '#fffbe0'; g.fillRect(x + ((s.ph * 7) % r[2] | 0), y - 1, 1, 1); }
  }
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, TW, 1);
}
function openAquarium(sel) {
  const A = fishSave(), inBag = FISH_IDS.filter(id => save.bag[id] > 0);
  tankSel = sel || null;
  const tank = A.tank.map((id, i) => `<button class="slot${tankSel === i ? ' on' : ''}${FISH[id].special ? ' gold' : ''}" data-tank="${i}">${img('f_' + id, Math.min(.75, 50 / iconSize('f_' + id)[0]))}</button>`).join('');
  const detail = tankSel !== null && A.tank[tankSel] ? (() => { const id = A.tank[tankSel]; return `<div class="detail">${img('f_' + id, Math.min(1, 90 / iconSize('f_' + id)[0]))}<div><b>${FISH[id].name}</b><p>${FISH[id].note}</p></div><button class="btn sm ghost" data-out="${tankSel}">Take out</button></div>`; })() : '';
  const add = inBag.map(id => `<button class="pick" data-in="${id}">${img('f_' + id, Math.min(.75, 48 / iconSize('f_' + id)[0]))}<div><b>${FISH[id].name}</b><small>${FISH[id].note}</small></div><span class="count">×${save.bag[id]}</span></button>`).join('');
  openSheet('aquarium', `Aquarium <small>${A.tank.length} of ${TANK_ROOM} fish</small>`, 'tank',
    `<div class="tankwrap"><canvas id="tank" width="${TW}" height="${TH}"></canvas></div>${detail}` +
    (A.tank.length ? `<h4>In the tank</h4><div class="slots">${tank}</div>` : '<p class="lede">Empty, for now. Catch something and pop it in!</p>') +
    (inBag.length && A.tank.length < TANK_ROOM ? `<h4>Add from your bag</h4><div class="picks">${add}</div>` : '') +
    (A.tank.length >= TANK_ROOM ? '<p class="lede">The tank is full. Take one out to make room.</p>' : '') +
    (A.decor.length < Object.keys(DECOR).length ? '<p class="lede">Felix sells things to brighten up the tank.</p>' : ''));
  tankCv = $('#tank');
  const k = 2 * (window.devicePixelRatio || 1);
  tankCv.width = TW * k; tankCv.height = TH * k;
  tankFish();
  drawTank(tankCv, G.t, k);
  const b = $('#sheet-body');
  b.querySelectorAll('[data-tank]').forEach(el => el.addEventListener('click', () => openAquarium(+el.dataset.tank)));
  b.querySelectorAll('[data-out]').forEach(el => el.addEventListener('click', () => {
    const id = A.tank.splice(+el.dataset.out, 1)[0];
    save.bag[id] = (save.bag[id] || 0) + 1; persist(); openAquarium();
  }));
  b.querySelectorAll('[data-in]').forEach(el => el.addEventListener('click', () => {
    if (A.tank.length >= TANK_ROOM || !has(el.dataset.in)) return;
    take(el.dataset.in, 1); A.tank.push(el.dataset.in); persist();
    openAquarium(A.tank.length - 1);
  }));
}
function aquariumTick(dt) {
  if (!swimmers.length && fishSave().tank.length) tankFish();
  swim(dt);
  if (G.sheet === 'aquarium' && tankCv && tankCv.isConnected) drawTank(tankCv, G.t, tankCv.width / TW);
}
// the tank by the porch: little fish, swimming, in the world
function drawHomeTank(t) {
  const a = Z.aquarium;
  if (!a || !inView(a.water[0], a.water[1], 40)) return;
  const [x0, y0, w, h] = a.water, A = fishSave();
  A.tank.forEach((id, i) => {
    const s = swimmers[i];
    if (!s) return;
    const x = x0 + 1 + (s.x / TW) * (w - 3), y = y0 + 1 + (s.y / TH) * (h - 3);
    const [c1, c2] = tankColour(id);
    pix(x, y, c1); pix(x + (s.vx < 0 ? 1 : -1), y, c2);
  });
  if (A.decor.includes('kelp')) { pix(x0 + 2, y0 + h - 2, '#5ab07c'); pix(x0 + 2, y0 + h - 3, '#82d28c'); }
  if (Math.floor(t * 2) % 3 === 0) pix(x0 + w - 3, y0 + h - 2 - (Math.floor(t * 6) % (h - 2)), '#ffffff');
}
const TANK_COLOURS = {};
function tankColour(id) {      // a fish's own colours, picked off its sprite, for the tiny ones by the porch
  if (TANK_COLOURS[id]) return TANK_COLOURS[id];
  if (!fishImg || !fishRects[id]) return ['#ffb060', '#ffd9a0'];
  const [x, y, w, h] = fishRects[id], c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.drawImage(fishImg, x, y, w, h, 0, 0, w, h);
  const at = (u, v) => { const d = g.getImageData(Math.floor(w * u), Math.floor(h * v), 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
  return (TANK_COLOURS[id] = [at(.6, .45), at(.3, .5)]);
}
function aquariumTap(x, y) {
  const a = Z.aquarium;
  if (!a || Math.hypot(x - a.at[0], y - a.at[1]) > a.r) return false;
  walkTo(a.stand[0], a.stand[1], () => { witch.dir = 'up'; setTimeoutGame(() => openAquarium(), .15); });
  return true;
}
