'use strict';
// Hats, for every animal she has: the pets, everybody at the ranch, and all the little
// ones. Pearl knits them.
//   Dress   on an animal's own screen (cuddle.js): everything she has, a tap to put it on
//   Pearl's basket   where they come from: at her rocker in town, or from the Dress tray,
//           wherever she is. She tries a thing on somebody first, then buys it.
// Once she has a hat, anybody can wear it, as many as she likes at once: Pearl makes
// one in every size. There's a bit more in the basket every day, and nothing ever goes.
// Some can't be bought at all: those are for doing something (outfits.js, which also has
// the clothes she can wear herself, on the basket's other pages).
//
// They're one small picture each, laid over the animal's own (wild/wear.png, from
// tools/art/world/wear.py, which also says where the middle of the head is on every
// picture there is), so a hat walks, naps and hangs upside down with whoever's in it.
// Small heads have a small one, drawn for them.
//   save.dress: {own: {id: 1}, on: {animal: {head: id}}, from: the first day, seen: how many she's looked through}
// Loaded after names.js; shares the page's globals.

const DR = {j: null, sheet: -1, who: null, spots: new Map(), names: new Map(), at: 'grey', tab: 'hats', pick: null, pics: {}};
artSheet('wear', ['wild/wear.png', 'wild/wear.json'], (i, j) => { DR.sheet = SHEETS.push(i) - 1; DR.j = j; DR.spots.clear(); });
// [what it's called, what Pearl asks for it]; in the order they turn up in her basket
const WEAR = {
  beanie_mustard: ['Bobble hat', 180], party_blue: ['Party hat', 150], straw: ['Straw hat', 220], beret_red: ['Beret', 220], ears: ['Bunny ears', 260], leaf: ['A leaf', 60],
  toadstool: ['Toadstool cap', 300], beanie_teal: ['Teal bobble hat', 180], flowers: ['Flower crown', 340], cowboy: ['Cowboy hat', 340], santa: ['Father Christmas hat', 240], frog: ['Frog hat', 360],
  witch: ['Witch’s hat', 400], acorn: ['Acorn cap', 160], party_pink: ['Pink party hat', 150], tophat: ['Top hat', 450], rain: ['Sou’wester', 280], strawb: ['Strawberry hat', 380],
  chef: ['Chef’s hat', 300], beanie_lilac: ['Lilac bobble hat', 180], pirate: ['Pirate hat', 480], nightcap: ['Nightcap', 260], birdie: ['A small bird', 600], propeller: ['Propeller cap', 450],
  cupcake: ['Cupcake hat', 500], flowerpot: ['Flowerpot', 400], beret_ink: ['Black beret', 220], boppers: ['Bobbly antennae', 320], beanie_red: ['Red bobble hat', 180], party_green: ['Green party hat', 150],
  halo: ['Halo', 800], tiara: ['Tiara', 950], crown: ['Crown', 1500],
};
// and the ones that are never in it: what for is in outfits.js
const WEAR_WON = {angler: 'Angler’s hat', koi: 'A fish', flutter: 'Butterfly crown', lamp: 'Miner’s lamp', crystal: 'Crystal crown', antlers: 'Antlers', eggshell: 'Eggshell', starhat: 'Star hat', pumpkin: 'Pumpkin hat', rider: 'Riding hat', goldapple: 'Golden apple', sunflower: 'Sunflower hat', showercap: 'Shower cap', balloon: 'Balloon', camera: 'Camera', crescent: 'The moon', bananapeel: 'Banana skin', sailor: 'Sailor hat', crest: 'Feather crown', seashell: 'Seashell hat'};
const WEAR_IDS = Object.keys(WEAR), HAT_IDS = Object.keys(WEAR_WON).concat(WEAR_IDS), wearName = id => WEAR_WON[id] || WEAR[id][0];
const WEAR_FIRST = 14, WEAR_DAILY = 2;                                     // in the basket to begin with, and what's new each day
const dressS = () => save.dress || (save.dress = {own: {}, on: {}, from: 0, seen: 0});
const hasWear = id => !!(save.dress && save.dress.own[id]);
const dressDay = () => Math.floor((realNow() - DAWN) / 864e5);               // whole days, turning over when hers do
const inBasket = () => WEAR_IDS.slice(0, WEAR_FIRST + WEAR_DAILY * Math.max(0, dressDay() - (dressS().from || dressDay())));
function dressGet(id) { const S = dressS(); if (!S.from) S.from = dressDay(); S.own[id] = 1; }
const wearing = id => (save && save.dress && save.dress.on[id]) || null;

// ------------------------------------------------------------------ whose picture is it, and where's its head
const DR_ART = {hog: 'hedgehog', panda: 'redpanda', bat: 'batpup', axo: 'axolotl', tort: 'tortoise', leo: 'snowleopard', fox: 'fox', bunny: 'bunny', fawn: 'fawn', owl: 'owl', otter: 'otter', mole: 'mole'};
const dressSpot = name => {
  let s = DR.spots.get(name);
  if (s === undefined) { s = DR.j ? DR.j.at[name.replace(/^(coat|kit|roam)_([a-z]+)_[a-z]+_/, '$1_$2_')] || null : null; if (DR.j) DR.spots.set(name, s); }
  return s;
};
// (the little ones share a coat between them, so whoever's drawing one says which it is: wearer())
function dressOwner(name) {
  let o = DR.names.get(name);
  if (o === undefined) { const p = name.split('_'); o = /^(coat|kit|roam)$/.test(p[0]) ? '' : p[0] === 'nf' || p[0] === 'il' ? p[1] : DR_ART[p[0]] || null; DR.names.set(name, o); }
  return o === '' ? DR.who : o;
}
function wearer(id, draw) { const was = DR.who; DR.who = id; draw(); DR.who = was; }
const wearOf = name => {
  if (!DR.j || !save || !save.dress) return null;
  const o = dressOwner(name), on = o && save.dress.on[o];
  return on && dressSpot(name) ? on : null;
};
let wearPut = (g, pic, x, y, up) => {
  const r = DR.j.pics[pic];
  if (!r) return;
  if (!up) { g.drawImage(SHEETS[DR.sheet], r[0], r[1], r[2], r[3], x, y, r[2], r[3]); return; }
  g.save(); g.translate(x, y + r[3]); g.scale(1, -1); g.drawImage(SHEETS[DR.sheet], r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); g.restore();
};
// what it has on, over a picture whose top left corner is (x, y); hx, hy: its head's moved that much
// (a spot: h, the middle of its head and the row a brim sits on; s, it's a small one; v, it's upside down)
function wearDraw(g, on, s, x = 0, y = 0, hx = 0, hy = 0) {
  const id = on && on.head;
  if (!id || !s || !s.h || !DR.j || !DR.j.fit[id]) return;
  const [row, mid] = DR.j.fit[id][s.s ? 1 : 0], pic = (s.s ? 's_' : 'w_') + id;
  wearPut(g, pic, x + s.h[0] - mid + hx, y + s.h[1] + hy - (s.v ? DR.j.pics[pic][3] - 1 - row : row), s.v);
}
const _spriteDR = sprite;
sprite = function (name, x, y, alpha = 1) {
  _spriteDR(name, x, y, alpha);
  const on = wearOf(name);
  if (!on) return;
  if (alpha < 1) ctx.globalAlpha = alpha;
  wearDraw(ctx, on, dressSpot(name), q(x), q(y));
  ctx.globalAlpha = 1;
};
const _feetFlipDR = feetFlip;
feetFlip = function (name, x, base, flip, alpha = 1) {
  _feetFlipDR(name, x, base, flip, alpha);
  const on = flip && wearOf(name);                                         // (the right way round, it's been through sprite() already)
  if (!on) return;
  const r = Z.sprites[name];
  if (!r) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x - r[2] / 2) + r[2], Math.round(base - r[3] + 1)); ctx.scale(-1, 1);
  wearDraw(ctx, on, dressSpot(name));
  ctx.restore();
};
// Queso, Yuuki and Pika: a different place in every frame of everything they do
const petSpot = (key, anim, i) => { const A = DR.j && DR.j.pets[key] && DR.j.pets[key][anim]; return A ? A[i % A.length] : null; };
const petWear = (g, key, anim, i, x, y) => { const on = wearing(key); if (on) wearDraw(g, on, petSpot(key, anim, i), x, y); };

// ------------------------------------------------------------------ somebody, on a little canvas of their own (the basket, and its tray)
const DR_HOME = name => { const r = zones.home && zones.home.Z.sprites[name]; return r && [r[4] !== undefined ? SHEETS[r[4]] : zones.home.atlas, r]; };
const dressPic = id => PETS[id] ? null : isKin(id) ? `${kinOf(id).role === 'kit' && stageOf(kinOf(id)) !== 'grown' ? 'kit' : 'coat'}_${kinOf(id).kind}_${kinOf(id).coat}_open`
  : COAT_OWN.has(id) ? `coat_${id}_${firstCoat(id)}_open` : id === 'axolotl' ? 'axo_open' : (MF_PIC[id] || `nf_${id}_`) + 'open';
function dressCanvas(id, on, look = 'open') {                               // out on the grass, with room for a tall hat
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 90; c.height = 44;
  g.imageSmoothingEnabled = false;
  g.drawImage((zones.home.base || zones.home).ground, 280, 618, 90, 44, 0, 0, 90, 44);                 // (a game opened somewhere else hasn't laid the ranch out yet)
  g.fillStyle = 'rgba(40,60,30,.22)'; g.fillRect(36, 39, 18, 2); g.fillRect(38, 38, 14, 4);
  g.translate(25, 0);
  if (PETS[id]) {
    const anim = look === 'joy' ? 'down_happy' : 'down_idle', x = 20 - P.feet[0], y = 40 - P.feet[1];
    g.drawImage(petFrame(id, anim, 0), x, y); wearDraw(g, on, petSpot(id, anim, 0), x, y);
    return c;
  }
  famArt(zones.home.Z); mfArt(zones.home.Z);
  const name = dressPic(id).replace(/open$/, look), A = DR_HOME(name) || DR_HOME(dressPic(id));
  if (!A) return c;
  const [im, r] = A, x = 20 - (r[2] >> 1), y = 41 - r[3];
  g.drawImage(im, r[0], r[1], r[2], r[3], x, y, r[2], r[3]); wearDraw(g, on, dressSpot(name), x, y);
  return c;
}
// a hat by itself, for a button (as big as fits, in whole pixels)
function wearImg(id, w, h) {
  if (!DR.j) return '';
  const r = DR.j.pics['w_' + id];
  if (!DR.pics[id]) {
    const c = document.createElement('canvas');
    c.width = r[2]; c.height = r[3];
    wearPut(c.getContext('2d'), 'w_' + id, 0, 0);
    DR.pics[id] = c.toDataURL();
  }
  const k = Math.max(1, Math.min(4, Math.floor(Math.min(w / r[2], h / r[3]) * 2) / 2));
  return `<img src="${DR.pics[id]}" alt="" width="${r[2] * k}" height="${r[3] * k}" style="image-rendering: pixelated">`;
}

// ------------------------------------------------------------------ putting it on, and taking it off
function dressPut(who, id) {                                                // the same again takes it off
  const S = dressS(), off = !!S.on[who] && S.on[who].head === id;
  if (off) delete S.on[who]; else S.on[who] = {head: id};
  persist();
  return !off;
}
const dressNews = () => { const S = save.dress; return !!S && S.from > 0 && inBasket().length + inWardrobe().length > S.seen; };
// the tray on an animal's own screen: what she has, and the basket at the end of it
function dressTray(w) {
  const on = wearing(w.id) || {};
  return HAT_IDS.filter(hasWear).map(id => `<button type="button" data-wear="${id}" class="${on.head === id ? 'on' : ''}" aria-label="${wearName(id)}">${wearImg(id, 38, 36)}</button>`).join('') +
    `<button type="button" data-basket class="more" aria-label="Pearl’s basket"><span>${dressNews() ? 'New!' : 'More'}</span></button>`;
}
const DRESS_SAY = ['%n has a look at %r. Very smart.', '%n is going to wear it to bed.', '%n won’t be taking that off again.', '%n turns round, slowly, so you can see the back.', '%n thinks everybody should see this.', 'It suits %n. It really does.'];
function dressTap(id) {
  const C = CK, w = C.w, put = dressPut(w.id, id), [, him] = pron(w);
  C.touched = G.t; C.did = 1;
  if (put) {
    rxSound('pop', {k: .8}); jump(C.P); feel(C.P, 'joy', 1.2); glints(C.x + faceX(w), C.y - w.h, 5, 9);
    if (Math.random() < .5) w.voice();
    cuHint(oneOf(DRESS_SAY).replace('%n', w.name).replace('%r', w.pet ? him + 'self' : 'itself'), 2.6);
    $('#cu-card').classList.add('both');
  } else rxSound('boop', {k: .5});
  const top = $('#cu-tray').scrollLeft;
  ckTools();
  $('#cu-tray').scrollLeft = top;
}

// ------------------------------------------------------------------ Pearl's basket
document.head.insertAdjacentHTML('beforeend', `<style>
#cu-tray button.more { border-style: dashed; background: var(--paper); } #cu-tray button.more span { font: 500 13px/16px Nunito, system-ui, sans-serif; color: var(--rose); }
.dr-stage { position: relative; display: flex; align-items: flex-end; justify-content: center; height: 176px; margin: 2px 0 10px; border: 2px solid var(--line); border-radius: 14px; background: #93cf5c; overflow: hidden; }
.dr-stage canvas { flex: none; width: 360px; height: 176px; image-rendering: pixelated; }
.dr-stage b { position: absolute; left: 8px; top: 8px; padding: 2px 10px; border: 2px solid var(--line); border-radius: 11px; background: var(--paper); font: 500 14px/18px Nunito, system-ui, sans-serif; color: var(--ink); }
.dr-stage button { position: absolute; top: 66px; width: 44px; height: 44px; padding: 0 0 4px; border: 2px solid var(--line); border-radius: 50%; background: var(--paper); box-shadow: var(--drop); font: 500 30px/1 Nunito, system-ui, sans-serif; color: var(--rose); cursor: pointer; }
.dr-stage button[data-turn="-1"] { left: 8px; } .dr-stage button[data-turn="1"] { right: 10px; }
.dr-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 8px 0 74px; }
.dr-grid button { position: relative; height: 82px; min-width: 0; padding: 0 0 5px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; border: 2px solid var(--hair); border-radius: 12px; background: var(--well); cursor: pointer; }
.dr-grid button.on { border-color: var(--line); background: var(--blush); }
.dr-grid button img { margin: auto; } .dr-grid small { font: 500 12.5px/15px Nunito, system-ui, sans-serif; color: var(--soft); white-space: nowrap; } .dr-grid small img { display: inline-block; margin: 0 2px -2px 0; }
.dr-grid button.short small { color: #b08f86; } .dr-grid i { position: absolute; left: 5px; top: 3px; font: 500 11px/14px Nunito, system-ui, sans-serif; color: var(--rose); }
.dr-fits { grid-template-columns: repeat(3, 1fr); } .dr-fits button { height: 134px; }
.dr-tops { display: flex; align-items: center; gap: 6px; margin: 8px 0 0; overflow-x: auto; } .dr-tops span { flex: none; font: 500 13px/16px Nunito, system-ui, sans-serif; color: var(--muted); }
.dr-tops button { flex: none; min-width: 50px; padding: 0 7px; height: 46px; display: grid; place-items: center; border: 2px solid var(--hair); border-radius: 12px; background: var(--well); font: 500 12.5px/15px Nunito, system-ui, sans-serif; color: var(--soft); cursor: pointer; } .dr-tops button.on { border-color: var(--line); background: var(--blush); }
.bagfit { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 0 10px; font: 500 14px/18px Nunito, system-ui, sans-serif; color: var(--muted); }
.dr-won { margin: 8px 0 74px; } .dr-won section { margin: 0 0 8px; padding: 8px 10px 10px; border: 2px solid var(--hair); border-radius: 14px; background: var(--well); } .dr-won h5 { display: flex; justify-content: space-between; gap: 8px; margin: 0 0 6px; font: 500 14.5px/18px Nunito, system-ui, sans-serif; color: var(--ink); } .dr-won h5 span { flex: none; color: var(--muted); }
.dr-won .steps { display: flex; gap: 8px; } .dr-won .steps button { flex: 1; min-width: 0; height: 96px; padding: 0 0 4px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; border: 2px solid var(--hair); border-radius: 12px; background: var(--paper); cursor: pointer; }
.dr-won .steps button.on { border-color: var(--line); background: var(--blush); } .dr-won .steps img { margin: auto; } .dr-won .steps small { font: 500 12.5px/15px Nunito, system-ui, sans-serif; color: var(--soft); } .dr-won .steps button.got small { color: var(--rose); }
.dr-won .bar { height: 8px; margin: 0 0 8px; border: 2px solid var(--line); border-radius: 6px; background: var(--paper); overflow: hidden; } .dr-won .bar i { display: block; height: 100%; background: #f2a3b5; }
.dr-buy { position: sticky; bottom: -2px; display: flex; align-items: center; gap: 10px; padding: 8px 10px; border: 2px solid var(--line); border-radius: 14px; background: var(--paper); box-shadow: var(--lift); }
.dr-buy div { flex: 1; min-width: 0; font: 500 15px/18px Nunito, system-ui, sans-serif; } .dr-buy small { display: block; font: 400 12.5px/16px Nunito, system-ui, sans-serif; color: var(--muted); } .dr-buy .btn { flex: none; white-space: nowrap; }
</style>`);
// everybody who'd wear one: her own three, then whoever's come home, then the little ones
const dressFolk = () => ['grey', 'blonde', 'cat'].concat(ranchFriends().filter(k => PETS[k] || CARE[k] || NC[k] || MF[k]), kinAll().filter(K => K.name && rescued(K.kind)).map(K => K.id));
const dressCalled = id => PETS[id] ? PETS[id].name : isKin(id) ? kinOf(id).name : givenName(id) || cap(theName(id));
// Three pages: hats, for the animals; clothes, for her; and the ones that have to be earned.
// Whatever's tapped goes on whoever's standing at the top, to see. (keep: it's open already)
function openBasket(who, keep, tab) {
  if (!DR.j || !FT.j) { artWait(DR.j ? 'fits' : 'wear', () => openBasket(who, keep, tab), () => true); return; }
  const S = dressS(), folk = dressFolk();
  if (!S.from) { S.from = dressDay(); persist(); }
  if (who && folk.includes(who)) DR.at = who;
  if (!folk.includes(DR.at)) DR.at = 'grey';
  if (!keep) { DR.pick = null; FT.turn = 0; }
  const hats = inBasket(), fits = inWardrobe(), n = hats.length + fits.length;
  if (!keep) DR.fresh = S.seen && n > S.seen ? hats.slice(S.hats || 0).concat(fits.slice(S.fits || 0).map(f => 'f_' + f)) : [];
  if (S.seen !== n) { S.seen = n; S.hats = hats.length; S.fits = fits.length; persist(); }
  if (tab || !keep) DR.tab = tab || (DR.fresh.length && DR.fresh.every(f => f.startsWith('f_')) ? 'fits' : 'hats');
  const fresh = DR.fresh, first = (a, b) => fresh.includes(b) - fresh.includes(a), purse = save.coins || 0;
  const p = DR.pick, fit = p && p.startsWith('f_') ? p.slice(2) : null, hat = p && !fit ? p : null, her = DR.tab === 'fits' || !!fit;
  const name = her ? 'You' : dressCalled(DR.at), price = hat ? (WEAR[hat] || [])[1] : fit ? (FITS[fit] || [])[1] : 0, mine = hat ? hasWear(hat) : fit ? hasFit(fit) : false;
  const worn = hat ? (wearing(DR.at) || {}).head === hat : fit ? fitNow() === fit : false, short = price - purse;
  // the bar along the bottom: what it is, and what can be done about it
  const more = hats.length < WEAR_IDS.length || fits.length < FIT_IDS.length;
  const bar = !p ? `<div>${DR.tab === 'won' ? 'You can’t buy these. Tap one to see it on.' : `Tap something to try it on${her ? '' : ' ' + name}.`}<small>${DR.tab === 'won' ? 'Pearl makes one up when it’s earned, and not before.' : more ? 'She’s always sewing: there’s more in here tomorrow.' : 'That’s everything she knows how to make.'}</small></div>`
    : `<div>${hat ? wearName(hat) : fitName(fit)}<small>${mine ? hat ? 'Yours, in everybody’s size.' : worn ? 'You’ve got it on.' : 'Yours.' : !price ? wonHow(p) : short > 0 ? `${short} more coins.` : hat ? 'One of these fits everybody.' : FITS[fit][2] || 'Made to measure.'}</small></div>` +
      (mine ? `<button class="btn sm${worn ? ' ghost' : ''}" data-put>${worn ? 'Take it off' : 'Put it on'}</button>` : price ? `<button class="btn sm" data-get${short > 0 ? ' disabled' : ''}>${img('coin', .4)} ${price}</button>` : '');
  const tag = (id, own, cost) => `<small>${own ? 'Yours' : cost ? `${img('coin', .3)}${cost}` : ''}</small>`, neu = id => fresh.includes(id) ? '<i>New</i>' : '';
  const page = DR.tab === 'hats' ? `<div class="dr-grid">${hats.slice().sort(first).map(id => `<button type="button" data-pick="${id}" class="${p === id ? 'on' : ''}${hasWear(id) || purse >= WEAR[id][1] ? '' : ' short'}" aria-label="${wearName(id)}">${neu(id)}${wearImg(id, 58, 46)}${tag(id, hasWear(id), WEAR[id][1])}</button>`).join('')}</div>`
    : DR.tab === 'fits' ? fitsPage(p, fits.slice().sort((a, b) => first('f_' + a, 'f_' + b)), neu, tag, purse) : wonPage(p);
  const top = keep ? $('#sheet-body').scrollTop : 0;
  openSheet('basket', `Pearl’s basket <small class="purse-sm">${img('coin', .4)} ${purse}</small>`, null,
    `<div class="dr-stage"><b>${name}</b><button type="button" data-turn="-1" aria-label="${her ? 'Turn round' : 'Somebody else'}">‹</button><button type="button" data-turn="1" aria-label="${her ? 'Turn round' : 'Somebody else'}">›</button></div>` +
    `<div class="tabs">${[['hats', 'Hats'], ['fits', 'Your clothes'], ['won', 'Special']].map(([k, t]) => `<button class="tabbtn${DR.tab === k ? ' on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>` + page + `<div class="dr-buy">${bar}</div>`);
  const b = $('#sheet-body'), all = (sel, f) => b.querySelectorAll(sel).forEach(el => el.addEventListener('click', () => f(el.dataset)));
  b.scrollTop = top;
  b.querySelector('.dr-stage').prepend(her ? herCanvas(fit, fit ? undefined : null) : dressCanvas(DR.at, hat ? {head: hat} : wearing(DR.at), keep === 'hop' ? 'joy' : 'open'));
  all('[data-turn]', d => {
    rxSound('boop', {k: .4});
    if (her) FT.turn = (FT.turn + +d.turn + 4) % 4; else DR.at = folk[(folk.indexOf(DR.at) + +d.turn + folk.length) % folk.length];
    openBasket(null, 'turn');
  });
  all('[data-tab]', d => { DR.pick = null; openBasket(null, 'tab', d.tab); $('#sheet-body').scrollTop = 0; });
  all('[data-pick]', d => { DR.pick = DR.pick === d.pick ? null : d.pick; rxSound('boop', {k: .5}); openBasket(null, 'pick'); });
  all('[data-top]', d => { fitS().hat = d.top; persist(); rxSound('pop', {k: .6}); DR.pick = null; openBasket(null, 'pick'); });
  all('[data-own]', () => { fitPut(null); rxSound('pop', {k: .7}); DR.pick = null; openBasket(null, 'pick'); });
  all('[data-get]', () => {
    if (mine || !price || (hat ? hasWear(hat) : hasFit(fit)) || (save.coins || 0) < price) return;
    together(() => { coins(-price); if (hat) { dressGet(hat); if (!worn) dressPut(DR.at, hat); } else { fitGet(fit); fitPut(fit); } });
    rxSound('sparkle', {k: .8}); openBasket(null, 'hop');
  });
  all('[data-put]', () => { const did = hat ? dressPut(DR.at, hat) : fitPut(worn ? null : fit); rxSound(did ? 'pop' : 'boop', {k: .7}); DR.pick = did ? p : null; openBasket(null, did ? 'hop' : 'pick'); });
}
// back to whoever she was sitting with, or to Pearl
const _closeSheetDR = closeSheet;
closeSheet = function () {
  const was = G.sheet, back = DR.back;
  _closeSheetDR();
  if (was !== 'basket') return;
  DR.back = null;
  if (G.talk) show('#talk', true); else if (back && !MG && !modal()) sitWith(back, 'dress');
};

// ------------------------------------------------------------------ Pearl herself, and her letter
const _openTalkDR = openTalk;
openTalk = function (n, said, mood) {
  _openTalkDR(n, said, mood);
  if (n.key !== 'pearl' || !save) return;
  const sh = $('#talk-shop');
  sh.classList.remove('gone'); sh.disabled = false; sh.textContent = 'Her basket';
};
$('#talk-shop').addEventListener('click', e => {                             // (before town.js's own, which is Felix's)
  if (!G.talk || G.talk.key !== 'pearl') return;
  e.stopImmediatePropagation();
  show('#talk', false); openBasket();
}, true);
// The first two are a present, and so are the dungarees. They come with a letter that says what they're
// for: once there's a few of them home, or straight away for a game that's long past that.
MAIL.wear = {from: 'Pearl', icon: 'heart', wear: ['beanie_mustard', 'party_blue'], fit: 'dungarees', after: () => false,
  text: 'Pearl here, dear. I’ve run out of people to knit for, so I’ve started on your animals.\n\nSit down with any of them and there’s a button for dressing up. One size fits all, from the hedgehog up.\n\n' +
        'The dungarees are for you. There’s more in my basket, any time you like.',
  ps: 'P.S. Your own things are on the hooks by the cabin door.'};
let dressTickAt = 0;
function dressTick(dt) {
  if (!save || G.intro || (dressTickAt -= dt) > 0) return;
  dressTickAt = 1.5;
  const m = mailOf();
  if (m.box.includes('wear') || m.read.includes('wear') || save.rescued.length < 3) return;
  m.box.push('wear'); persist();
}
const _cabinTickDR = cabinTick;
cabinTick = function (dt) { _cabinTickDR(dt); dressTick(dt); };
