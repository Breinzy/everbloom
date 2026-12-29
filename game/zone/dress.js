'use strict';
// Dressing up. Hats and bows, scarves and bow ties, and glasses, for every animal she
// has: the pets, everybody at the ranch, and all the little ones. Pearl knits them.
//   Dress   on an animal's own screen (cuddle.js): everything she has, a tap to put it on
//   Pearl's basket   where they come from: at her rocker in town, or from the Dress tray,
//           wherever she is. She tries a thing on somebody first, then buys it.
// Once she has a thing, anybody can wear it, as many as she likes at once: Pearl makes
// one in every size. There's a bit more in the basket every day, and nothing ever goes.
//
// They're one small picture each, laid over the animal's own (wild/wear.png, from
// tools/art/world/wear.py, which also says where the head, neck and eyes are on every
// picture there is), so a hat walks, naps and hangs upside down with whoever's in it.
//   save.dress: {own: {id: 1}, on: {animal: {head, neck, eyes}}, from: the first day, seen: how many she's looked through}
// Loaded after names.js; shares the page's globals.

const DR = {j: null, sheet: -1, who: null, spots: new Map(), names: new Map(), at: 'grey', tab: 'head', pick: null, pics: {}};
artSheet('wear', ['wild/wear.png', 'wild/wear.json'], (i, j) => { DR.sheet = SHEETS.push(i) - 1; DR.j = j; DR.spots.clear(); });
// [what it's called, what Pearl asks for it]; in the order they turn up in her basket
const WEAR = {
  bow_red: ['Red bow', 90], beanie_mustard: ['Bobble hat', 160], bandana_red: ['Red bandana', 90], straw: ['Straw hat', 220], bowtie_sky: ['Blue bow tie', 90], round_red: ['Red specs', 180],
  daisy_white: ['Daisy', 80], beret_red: ['Beret', 200], scarf_red: ['Stripy scarf', 150], bow_sky: ['Blue bow', 90], santa: ['Father Christmas hat', 240], ears: ['Bunny ears', 220],
  witch: ['Witch’s hat', 380], bell_red: ['Collar and bell', 130], party_pink: ['Party hat', 140], flowers: ['Flower crown', 300], shades: ['Sunglasses', 350], tophat: ['Top hat', 420],
  toadstool: ['Toadstool cap', 280], beanie_teal: ['Teal bobble hat', 160], bow_lemon: ['Yellow bow', 90], frog: ['Frog hat', 320], leaf: ['A leaf', 60], bandana_sky: ['Blue bandana', 90],
  acorn: ['Acorn cap', 150], hearts: ['Heart glasses', 300], cowboy: ['Cowboy hat', 320], scarf_rose: ['Pink scarf', 150], nightcap: ['Nightcap', 240], bow_rose: ['Pink bow', 90],
  pirate: ['Pirate hat', 450], lei: ['Flower necklace', 200], chef: ['Chef’s hat', 260], daisy_pink: ['Pink daisy', 80], bowtie_red: ['Red bow tie', 90], rain: ['Sou’wester', 240],
  strawb: ['Strawberry hat', 360], party_blue: ['Blue party hat', 140], round_teal: ['Teal specs', 180], birdie: ['A small bird', 600], beanie_lilac: ['Lilac bobble hat', 160], bandana_mint: ['Green bandana', 90],
  propeller: ['Propeller cap', 420], bow_mint: ['Green bow', 90], scarf_teal: ['Teal scarf', 150], cupcake: ['Cupcake hat', 480], bell_sky: ['Blue collar and bell', 130], stars: ['Star glasses', 300],
  flowerpot: ['Flowerpot', 380], beret_ink: ['Black beret', 200], bowtie_lemon: ['Yellow bow tie', 90], daisy_sun: ['Sunflower', 120], boppers: ['Bobbly antennae', 300], medal: ['Medal', 400],
  beanie_red: ['Red bobble hat', 160], party_green: ['Green party hat', 140], gold: ['Gold specs', 500], bow_lilac: ['Lilac bow', 90], bandana_mustard: ['Yellow bandana', 90], pearls: ['Pearl necklace', 650],
  bowtie_ink: ['Black bow tie', 120], halo: ['Halo', 750], tiara: ['Tiara', 900], crown: ['Crown', 1500],
};
const WEAR_IDS = Object.keys(WEAR), WEAR_NECK = /^(bowtie|bandana|scarf|bell|pearls|medal|lei)/, WEAR_EYES = /^(round|shades|hearts|stars|gold)/;
const wearSlot = id => WEAR_NECK.test(id) ? 'neck' : WEAR_EYES.test(id) ? 'eyes' : 'head';
const WEAR_TABS = [['head', 'Hats', 'bow_red'], ['neck', 'Scarves', 'scarf_red'], ['eyes', 'Glasses', 'hearts']];
const WEAR_BRIDGE = {round_red: '#e24648', round_teal: '#46aaaa', shades: '#3e2638', hearts: '#3e2638', stars: '#3e2638', gold: '#ffd254'};      // what joins one lens to the other
const WEAR_FIRST = 18, WEAR_DAILY = 2;                                     // in the basket to begin with, and what's new each day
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
  if (o === undefined) { const p = name.split('_'); o = /^(coat|kit|roam)$/.test(p[0]) ? '' : p[0] === 'nf' ? p[1] : DR_ART[p[0]] || null; DR.names.set(name, o); }
  return o === '' ? DR.who : o;
}
function wearer(id, draw) { const was = DR.who; DR.who = id; draw(); DR.who = was; }
const wearOf = name => {
  if (!DR.j || !save || !save.dress) return null;
  const o = dressOwner(name), on = o && save.dress.on[o];
  return on && dressSpot(name) ? on : null;
};
let wearPut = (g, id, x, y, up) => {
  const r = DR.j.pics['w_' + id];
  if (!r) return;
  if (!up) { g.drawImage(SHEETS[DR.sheet], r[0], r[1], r[2], r[3], x, y, r[2], r[3]); return; }
  g.save(); g.translate(x, y + r[3]); g.scale(1, -1); g.drawImage(SHEETS[DR.sheet], r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); g.restore();
};
// what it has on, over a picture whose top left corner is (x, y); hx, hy: its head's moved that much, ex: its eyes
function wearDraw(g, on, s, x = 0, y = 0, hx = 0, hy = 0, ex = hx) {
  if (!on || !s || !DR.j) return;
  const P = DR.j.pics;
  if (on.neck && s.n && P['w_' + on.neck]) wearPut(g, on.neck, x + s.n[0] - (P['w_' + on.neck][2] >> 1), y + s.n[1]);
  if (on.eyes && s.e) {
    const [[a, b], [c]] = s.e;
    g.fillStyle = WEAR_BRIDGE[on.eyes] || '#3e2638';
    if (c - a > 5) g.fillRect(x + a + 3 + ex, y + b + hy, c - a - 5, 1);
    for (const [u, v] of s.e) wearPut(g, on.eyes, x + u - 2 + ex, y + v - 1 + hy);
  }
  if (on.head && s.h && P['w_' + on.head]) {
    const r = P['w_' + on.head], row = DR.j.row[on.head];
    wearPut(g, on.head, x + s.h[0] - (r[2] >> 1) + hx, y + s.h[1] + hy - (s.v ? r[3] - 1 - row : row), s.v);
  }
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
  g.drawImage(zones.home.base.ground, 280, 618, 90, 44, 0, 0, 90, 44);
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
// a thing by itself, for a button (as big as fits, in whole pixels)
function wearImg(id, w, h) {
  if (!DR.j) return '';
  const r = DR.j.pics['w_' + id], two = wearSlot(id) === 'eyes', W = two ? 11 : r[2];
  if (!DR.pics[id]) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = W; c.height = r[3];
    if (two) { g.fillStyle = WEAR_BRIDGE[id]; g.fillRect(5, 1, 1, 1); wearPut(g, id, 0, 0); wearPut(g, id, 6, 0); } else wearPut(g, id, 0, 0);
    DR.pics[id] = c.toDataURL();
  }
  const k = Math.max(1, Math.min(4, Math.floor(Math.min(w / W, h / r[3]) * 2) / 2));
  return `<img src="${DR.pics[id]}" alt="" width="${W * k}" height="${r[3] * k}" style="image-rendering: pixelated">`;
}

// ------------------------------------------------------------------ putting it on, and taking it off
function dressPut(who, id) {                                                // the same again takes it off
  const S = dressS(), on = S.on[who] || (S.on[who] = {}), slot = wearSlot(id), off = on[slot] === id;
  if (off) delete on[slot]; else on[slot] = id;
  if (!Object.keys(on).length) delete S.on[who];
  if (!off) { S.worn = S.worn || {}; S.worn[who] = 1; }
  persist();
  return !off;
}
const dressNews = () => { const S = save.dress; return !!S && S.from > 0 && inBasket().length > S.seen; };
// the tray on an animal's own screen: what she has, and the basket at the end of it
function dressTray(w) {
  const on = wearing(w.id) || {}, own = WEAR_IDS.filter(hasWear).sort((a, b) => 'hne'.indexOf(wearSlot(a)[0]) - 'hne'.indexOf(wearSlot(b)[0]));
  return own.map(id => `<button type="button" data-wear="${id}" class="${on[wearSlot(id)] === id ? 'on' : ''}" aria-label="${WEAR[id][0]}">${wearImg(id, 38, 36)}</button>`).join('') +
    `<button type="button" data-basket class="more" aria-label="Pearl’s basket"><span>${dressNews() ? 'New!' : 'More'}</span></button>`;
}
const DRESS_SAY = ['%n has a look at %r. Very smart.', '%n is going to wear it to bed.', '%n turns round, slowly, so you can see the back.', '%n thinks everybody should see this.', 'It suits %n. It really does.'];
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
.dr-buy { position: sticky; bottom: -2px; display: flex; align-items: center; gap: 10px; padding: 8px 10px; border: 2px solid var(--line); border-radius: 14px; background: var(--paper); box-shadow: var(--lift); }
.dr-buy div { flex: 1; min-width: 0; font: 500 15px/18px Nunito, system-ui, sans-serif; } .dr-buy small { display: block; font: 400 12.5px/16px Nunito, system-ui, sans-serif; color: var(--muted); } .dr-buy .btn { flex: none; white-space: nowrap; }
</style>`);
// everybody who'd wear one: her own three, then whoever's come home, then the little ones
const dressFolk = () => ['grey', 'blonde', 'cat'].concat(ranchFriends().filter(k => PETS[k] || CARE[k] || NC[k] || MF[k]), kinAll().filter(K => K.name && rescued(K.kind)).map(K => K.id));
const dressCalled = id => PETS[id] ? PETS[id].name : isKin(id) ? kinOf(id).name : givenName(id) || cap(theName(id));
function openBasket(who, keep) {
  if (!DR.j) { artWait('wear', () => openBasket(who, keep), () => true); return; }
  const S = dressS(), folk = dressFolk();
  if (!S.from) { S.from = dressDay(); persist(); }
  if (who && folk.includes(who)) DR.at = who;
  if (!folk.includes(DR.at)) DR.at = 'grey';
  if (!keep) DR.pick = null;
  const all = inBasket(), fresh = keep ? DR.fresh : S.seen ? all.slice(S.seen) : [];
  DR.fresh = fresh;
  if (S.seen !== all.length) { S.seen = all.length; persist(); }
  if (!keep && fresh.length) DR.tab = wearSlot(fresh[0]);
  const list = all.filter(id => wearSlot(id) === DR.tab), on = Object.assign({}, wearing(DR.at));
  list.sort((a, b) => fresh.includes(b) - fresh.includes(a));
  if (DR.pick) on[wearSlot(DR.pick)] = DR.pick;
  const p = DR.pick, mine = p && hasWear(p), worn = p && (wearing(DR.at) || {})[wearSlot(p)] === p, poor = p && !mine && (save.coins || 0) < WEAR[p][1], name = dressCalled(DR.at);
  const buy = !p ? `<div>Tap something to try it on ${name}.<small>${all.length < WEAR_IDS.length ? 'She’s always knitting: there’s more in here tomorrow.' : 'That’s everything she knows how to make.'}</small></div>`
    : `<div>${WEAR[p][0]}<small>${mine ? 'Yours, in everybody’s size.' : poor ? `${WEAR[p][1] - (save.coins || 0)} more coins.` : 'One of these fits everybody.'}</small></div>` +
      (mine ? `<button class="btn sm${worn ? ' ghost' : ''}" data-put>${worn ? 'Take it off' : 'Put it on'}</button>` : `<button class="btn sm" data-get${poor ? ' disabled' : ''}>${img('coin', .4)} ${WEAR[p][1]}</button>`);
  const top = keep ? $('#sheet-body').scrollTop : 0;
  openSheet('basket', `Pearl’s basket <small class="purse-sm">${img('coin', .4)} ${save.coins || 0}</small>`, null,
    `<div class="dr-stage"><b>${name}</b><button type="button" data-turn="-1" aria-label="Somebody else">‹</button><button type="button" data-turn="1" aria-label="Somebody else">›</button></div>` +
    `<div class="tabs">${WEAR_TABS.map(([k, t]) => `<button class="tabbtn${DR.tab === k ? ' on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>` +
    `<div class="dr-grid">${list.map(id => `<button type="button" data-wear="${id}" class="${p === id ? 'on' : ''}${hasWear(id) || (save.coins || 0) >= WEAR[id][1] ? '' : ' short'}" aria-label="${WEAR[id][0]}">` +
      `${fresh.includes(id) ? '<i>New</i>' : ''}${wearImg(id, 58, 46)}<small>${hasWear(id) ? 'Yours' : `${img('coin', .3)}${WEAR[id][1]}`}</small></button>`).join('')}</div><div class="dr-buy">${buy}</div>`);
  const b = $('#sheet-body');
  b.scrollTop = top;
  const c = dressCanvas(DR.at, on, keep === 'hop' ? 'joy' : 'open');
  b.querySelector('.dr-stage').prepend(c);
  b.querySelectorAll('[data-turn]').forEach(el => el.addEventListener('click', () => { const i = folk.indexOf(DR.at); DR.at = folk[(i + +el.dataset.turn + folk.length) % folk.length]; rxSound('boop', {k: .4}); openBasket(null, 'turn'); }));
  b.querySelectorAll('[data-tab]').forEach(el => el.addEventListener('click', () => { DR.tab = el.dataset.tab; DR.pick = null; openBasket(null, 'tab'); $('#sheet-body').scrollTop = 0; }));
  b.querySelectorAll('[data-wear]').forEach(el => el.addEventListener('click', () => { DR.pick = DR.pick === el.dataset.wear ? null : el.dataset.wear; rxSound('boop', {k: .5}); openBasket(null, 'pick'); }));
  const get = b.querySelector('[data-get]'), put = b.querySelector('[data-put]');
  if (get) get.addEventListener('click', () => {
    if (hasWear(p) || (save.coins || 0) < WEAR[p][1]) return;
    together(() => { coins(-WEAR[p][1]); dressGet(p); if ((wearing(DR.at) || {})[wearSlot(p)] !== p) dressPut(DR.at, p); });
    rxSound('sparkle', {k: .8}); openBasket(null, 'hop');
  });
  if (put) put.addEventListener('click', () => { const did = dressPut(DR.at, p); rxSound(did ? 'pop' : 'boop', {k: .7}); DR.pick = did ? p : null; openBasket(null, did ? 'hop' : 'pick'); });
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
// The first two are a present, and come with a letter that says what they're for: once
// there's a few of them home, or straight away for a game that's long past that.
MAIL.wear = {from: 'Pearl', icon: 'heart', wear: ['bow_red', 'beanie_mustard'], after: () => false,
  text: 'Pearl here, dear. I’ve knitted for everybody in Bramblebrook twice over, so I’ve started on your animals.\n\nHere’s a bow and a bobble hat to begin with. One size fits all of them, from the hedgehog up. ' +
        'Sit down with anybody you like and you’ll see a button for dressing up.',
  ps: 'P.S. There’s more in my basket. Rummage any time: Felix brings it over, so you needn’t come all the way into town.'};
let dressTickAt = 0;
function dressTick(dt) {
  if (!save || G.intro || (dressTickAt -= dt) > 0) return;
  dressTickAt = 1.5;
  const m = mailOf();
  if (dressS().from || m.box.includes('wear') || m.read.includes('wear') || save.rescued.length < 3) return;
  m.box.push('wear'); persist();
}
const _cabinTickDR = cabinTick;
cabinTick = function (dt) { _cabinTickDR(dt); dressTick(dt); };
