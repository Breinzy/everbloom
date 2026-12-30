'use strict';
// Sitting down with an animal. Tap any friend at the ranch, a little one, Queso,
// or one of the pups twice, and she gets right down beside it: the animal, big,
// on a screen of its own (closeup.js), with its home behind it and four things
// to do. She's never told to. One quick rub is plenty, any day.
//   Pet     rub it. It leans into her hand; everyone has a favourite spot to find
//   Snack   hold something out, and it comes to her hand. There's always a biscuit
//   Brush   whatever it's rolled in today, out of its fur
//   Play    a toy, back and forth, for as long as they both like
// Each is worth a little trust once a day (the hearts of ranch.js); what it's
// dreaming of in the bubble is worth a bit more; all four in a day is its best day.
// After that it's all just for fun. Nothing's ever hungry, or sad, or waiting.
//
// It's all the world's own: the same little animal, at its own home, with the view
// zoomed right in (closeup.js, cu: {live}). It breathes, leans, hops, chews and shuts its
// eyes in its own pixels; the few things she needs (a ball, a brush's worth of leaves, a
// hand) are the same size as everything else (tools/art/world/near.py, wild/near.png).
// eggs.js uses the same for a treat under the tree, and for the little ones as they hatch.
// Loaded after homecoming.js; shares the page's globals.

const NB = {j: null, sheet: -1};
artSheet('near', ['wild/near.png', 'wild/near.json'], (i, j) => { NB.sheet = SHEETS.push(i) - 1; NB.j = j; });
const NEAR_ART = 'near fam minefriends islanders';                                   // what artWait waits for
const nearReady = () => !!NB.j && famArt(Z) && mfArt(Z);
['ck_pet', 'ck_snack', 'ck_brush', 'ck_play', 'ck_bisc', 'heart'].forEach(giftImg);

// ------------------------------------------------------------------ who's who
const PETS = {grey: {kind: 'yuuki', name: 'Yuuki', she: 1}, blonde: {kind: 'pika', name: 'Pika', she: 1}, cat: {kind: 'queso', name: 'Queso', he: 1}};
const isKin = id => /^k\d+$/.test(id);
const TOY = {cat: 'yarn', snowleopard: 'yarn', hedgehog: 'acorn', hoglet: 'acorn', mole: 'acorn', redpanda: 'apple', bunny: 'apple', cottontail: 'apple', fawn: 'apple',
  kid: 'apple', alpaca: 'apple', capybara: 'apple', tortoise: 'apple', sloth: 'apple', owl: 'feather', batpup: 'feather', penguin: 'snow', seal: 'snow', otter: 'shell',
  axolotl: 'shell', duckling: 'shell', monkey: 'apple', piglet: 'apple', cockatoo: 'feather', turtle: 'shell'};
const TOY_WORD = {ball: 'ball', yarn: 'yarn', acorn: 'acorn', apple: 'apple', feather: 'feather', snow: 'snowball', shell: 'shell'};
const say1 = {                                                       // each kind's own hello
  yap: () => rxSound('yap', {k: .8}), squeak: () => rxSound('squeak', {k: .9}), sniff: () => rxSound('sniff', {k: .8}), huff: () => rxSound('huff', {k: .7}), hoot: () => rxSound('hoot', {k: .8}),
  arf: () => rxSound('arf', {k: .7}), yip: () => rxSound('yip', {k: .7}), mrrp: () => rxSound('mrrp', {k: .9}), bleat: () => rxSound('bleat', {k: .7}), whine: () => rxSound('whine', {k: .5}),
  quack: () => { if (sfxOn()) FX.bird.quack({k: .7}); },
};
const VOICE_OF = {fox: 'yap', hedgehog: 'sniff', hoglet: 'sniff', fawn: 'huff', owl: 'hoot', grey: 'arf', blonde: 'yip', cat: 'mrrp', corgi: 'arf', dalmatian: 'yip', beagle: 'whine', husky: 'arf', shiba: 'yip',
  golden: 'arf', kid: 'bleat', alpaca: 'huff', seal: 'huff', penguin: 'quack', duckling: 'quack', capybara: 'huff', mole: 'sniff', tortoise: 'huff', snowleopard: 'mrrp', sloth: 'whine'};
// each picture of them: [the row its eyes are on, its mouth, how far its face is left or right of the middle]
const FACES = {fox: [9, 12], bunny: [9, 11], hedgehog: [8, 9], redpanda: [9, 12, -2], fawn: [7, 10], owl: [8, 10], otter: [8, 11, -3],
  'fox/b': [7, 9], 'bunny/b': [7, 8], 'hedgehog/b': [5, 7], 'redpanda/b': [7, 9], 'fawn/b': [5, 8], 'owl/b': [4, 6], 'otter/b': [5, 8],
  alpaca: [7, 11], capybara: [6, 13], kid: [6, 10], corgi: [9, 12], husky: [9, 12], shiba: [9, 12], cottontail: [9, 11], sloth: [7, 10], beagle: [6, 11], dalmatian: [6, 11], golden: [6, 11],
  penguin: [7, 9], hoglet: [8, 9], seal: [6, 8], duckling: [3, 4], batpup: [8, 10], mole: [6, 9], axolotl: [5, 7], tortoise: [11, 13], snowleopard: [6, 9, -3],
  yuuki: [9, 11], pika: [9, 11], queso: [9, 11], monkey: [5, 10, -1], piglet: [6, 10, -3], cockatoo: [10, 14, -1], turtle: [10, 13]};
const MF_PIC = {batpup: 'bat_', mole: 'mole_', axolotl: 'axo_float_', tortoise: 'tort_', snowleopard: 'leo_', monkey: 'il_monkey_', piglet: 'il_piglet_', cockatoo: 'il_cockatoo_', turtle: 'il_turtle_'};
const SLOW = new Set(['sloth', 'capybara', 'tortoise', 'turtle']);
const COAT_OWN = new Set(['fox', 'bunny', 'hedgehog', 'redpanda', 'fawn', 'owl', 'otter']);
function nearWho(id, over) {
  const w = {id, baby: false};
  if (PETS[id]) Object.assign(w, {kind: PETS[id].kind, name: PETS[id].name, pet: true});
  else if (isKin(id)) {
    const K = kinOf(id);
    Object.assign(w, {kind: K.kind, coat: K.coat, name: K.name || 'The little one', baby: K.role === 'kit' && stageOf(K) !== 'grown', kin: K});
  } else Object.assign(w, {kind: id, coat: COAT_OWN.has(id) ? firstCoat(id) : null, name: friendName(id)});
  Object.assign(w, over);
  // which of the world's own pictures it is: that, then open, joy or closed
  const slot = NC[id] && slotOf(id);
  w.pic = w.pet ? null : w.coat ? `${w.baby ? 'kit' : 'coat'}_${w.kind}_${w.coat}_` : MF_PIC[id] || (slot && slot.pose === 'bath' ? 'nf_capybara_bath_' : `nf_${id}_`);
  if (id === 'axolotl' && Z.indoor) w.pic = 'axo_';                         // (out of its tank for a minute, on her side of the glass)
  w.wet = w.pic === 'axo_float_' || w.pic === 'nf_capybara_bath_' || id === 'duckling';
  w.slow = SLOW.has(w.kind);
  const f = FACES[w.kind + (w.baby ? '/b' : '')] || [7, 10], r = w.pet ? [0, 0, 20, 19] : Z.sprites[w.pic + 'open'];
  if (!r) return null;
  w.eye = f[0]; w.mouth = f[1]; w.dx = f[2] || 0; w.w = r[2]; w.h = r[3]; w.half = (r[2] >> 1) - Math.abs(w.dx);
  w.voice = say1[VOICE_OF[w.id] || VOICE_OF[w.kind] || 'squeak'];
  return w;
}
const ckNote = i => rxSound('chime', {note: [72, 74, 76, 79, 81, 84, 86, 88][Math.max(0, Math.min(7, i))]});     // up the scale, as it goes well
const ckJingle = name => { if (sfxOn()) jingle(name); };
const pron = w => w.pet ? (PETS[w.id].she ? ['she', 'her', 'her'] : ['he', 'him', 'his']) : ['it', 'it', 'its'];
const cap = s => s[0].toUpperCase() + s.slice(1);

// ------------------------------------------------------------------ drawing one
// (x, y): the middle of its bottom row, as the world has it. p: mood, lean (its head,
// toward her hand), dip (its head down a pixel, or up one), hop, flip.
const bq = v => Math.round(v * S) / S;
// a picture in three bands, each moved by whole pixels of its own: the top of its head, its face, and the rest of it
function nearRows(im, [sx, sy, w, h], X, Y, eye, cut, lean, dip, flip) {
  const put = (a, b, dx, dy) => { if (b > a) ctx.drawImage(im, sx, sy + a, w, b - a, dx, a + dy, w, b - a); };
  ctx.save(); ctx.translate(bq(flip ? X + w : X), bq(Y));
  if (flip) { ctx.scale(-1, 1); lean = -lean; }
  put(0, eye, lean, dip); put(eye, cut, Math.sign(lean), dip); put(cut + dip, h, 0, 0);
  ctx.restore();
}
// Yuuki, Pika and Queso have moves of their own for all of it
const PET_DO = {
  grey: {open: 'down_idle', wow: 'down_bark', love: 'down_love', rub: 'down_love', joy: 'down_happy', bite: 'down_blep', chew: 'down_blep', closed: 'down_sneeze', idle: ['down_blep', 'side_sniff', 'down_paw']},
  blonde: {open: 'down_idle', wow: 'down_poise', love: 'down_love', rub: 'side_rub', joy: 'down_happy', bite: 'down_blep', chew: 'down_blep', closed: 'down_sleep', idle: ['down_poise', 'down_paw', 'down_blep']},
  cat: {open: 'down_idle', wow: 'down_spaz', love: 'down_love', rub: 'down_knead', joy: 'down_happy', bite: 'down_groom', chew: 'down_groom', closed: 'down_sleep', idle: ['down_groom', 'down_knead', 'down_groom']},
};
function nearDraw(w, x, y, p = {}, t = G.t) {
  const lean = Math.sign(p.lean || 0) * Math.min(2, Math.round(Math.abs(p.lean || 0) / 1.7)), dip = p.dip || 0, m = p.mood || 'open';
  if (w.pet) {
    const key = w.id, A = P.pets[key].anims, anim = p.act && A[p.act] ? p.act : PET_DO[key][m], n = A[anim].frames.length, [ax, ay] = P.feet, [cw, ch] = P.cell;
    const f = anim === 'down_bark' || anim === 'down_spaz' ? 0 : Math.floor(t * (n > 2 ? 5 : 3)) % n, busy = !/idle|love|blep/.test(anim);
    nearRows(petFrame(key, anim, f), [0, 0, cw, ch], x - (p.flip ? cw - ax : ax), y - ay - (p.hop || 0), 12, 18, busy ? 0 : lean, busy || dip > 0 ? 0 : dip, p.flip);
    nearWear(w, petSpot(key, anim, f), x - (p.flip ? cw - ax : ax), y - ay - (p.hop || 0), cw, busy ? 0 : lean, busy || dip > 0 ? 0 : dip, p.flip);
    return;
  }
  const name = w.pic + ({love: 'joy', rub: 'joy', joy: 'joy', bite: 'joy', chew: 'closed', closed: 'closed'}[m] || 'open'), r = Z.sprites[name], bob = w.wet ? Math.round(Math.sin(t * 1.6) * .7) : 0;
  const cut = Math.min(w.h - 3, w.mouth + 3);
  nearRows(sheetOf(r), r, Math.round(x - w.w / 2), Math.round(y - w.h + 1) + bob - (p.hop || 0), Math.max(2, w.eye - 2), cut, lean, w.wet ? 0 : dip, p.flip);
  nearWear(w, dressSpot(name), Math.round(x - w.w / 2), Math.round(y - w.h + 1) + bob - (p.hop || 0), w.w, lean, w.wet ? 0 : dip, p.flip);
}
// and what it's wearing, going where its head goes (dress.js)
function nearWear(w, spot, X, Y, W, lean, dip, flip) {
  const on = wearing(w.id);
  if (!on || !spot) return;
  ctx.save(); ctx.translate(bq(flip ? X + W : X), bq(Y));
  if (flip) { ctx.scale(-1, 1); lean = -lean; }
  wearDraw(ctx, on, spot, 0, 0, lean, dip);
  ctx.restore();
}
const nearShadow = (w, x, y, p = {}) => { if (!w.wet) footShadow(x, y, Math.max(5, w.half * (p.hop > 1 ? .8 : 1)), 1.8, 0, p.hop > 1 ? .15 : .22); };
// one of the little things, from its top left
function nb(name, x, y, alpha = 1) {
  const r = NB.j[name];
  if (!r) return;
  if (alpha < 1) ctx.globalAlpha = Math.max(0, alpha);
  ctx.drawImage(SHEETS[NB.sheet], r[0], r[1], r[2], r[3], bq(x), bq(y), r[2], r[3]);
  ctx.globalAlpha = 1;
}
const nbMid = (name, x, y, a) => { const r = NB.j[name]; if (r) nb(name, x - r[2] / 2, y - r[3] / 2, a); };
const nbSize = name => [NB.j[name][2], NB.j[name][3]];

// ------------------------------------------------------------------ the panel: hearts, a line, a tray, the tools
document.head.insertAdjacentHTML('beforeend', '<style>' +
  '#cu-hearts, #cu-tray, #cu-tools, #cu-extra { display: none; }' +
  '#cu-card.ck #cu-panel { padding: 11px 14px 13px; }' +
  '#cu-card.ck #cu-top { display: flex; align-items: center; justify-content: space-between; min-height: 22px; }' +
  '#cu-card.ck #cu-hearts { display: flex; align-items: center; gap: 1px; margin-right: 27px; padding: 0; border: 0; background: none; pointer-events: auto; cursor: pointer; }' +
  '#cu-card.ck #cu-hearts img.new { animation: ckpop .5s ease-out 2; }' +
  '@keyframes ckpop { 40% { transform: scale(1.5) rotate(-8deg); } }' +
  '#cu-card.ck #cu-how { min-height: 48px; margin-top: 3px; font-size: 18px; line-height: 23px; }' +
  '#cu-card.ck.tray #cu-how { display: none; }' +
  '#cu-card.ck.tray #cu-tray { display: flex; }' +
  '#cu-card.ck.both #cu-how { display: block; }' +
  '#cu-tray { gap: 7px; height: 51px; overflow-x: auto; overflow-y: hidden; pointer-events: auto; align-items: center; scrollbar-width: none; touch-action: pan-x; }' +
  '#cu-tray::-webkit-scrollbar { display: none; }' +
  '#cu-tray button { position: relative; flex: none; width: 48px; height: 47px; padding: 0; border: 2px solid var(--hair); border-radius: 12px; background: var(--well); cursor: pointer; }' +
  '#cu-tray button.on { border-color: var(--rose); background: #ffe6ee; }' +
  '#cu-tray button img { image-rendering: pixelated; display: block; margin: auto; max-width: 38px; max-height: 38px; }' +
  '#cu-tray button b { position: absolute; right: 3px; bottom: 0; font: 500 11.5px/14px Nunito, system-ui, sans-serif; color: var(--ink); }' +
  '#cu-tray button i { position: absolute; left: 1px; top: 1px; }' +
  '#cu-tray p { margin: 0; font-size: 16px; line-height: 20px; font-weight: 400; color: var(--ink); }' +
  '#cu-card.ck #cu-tools { display: flex; gap: 7px; margin-top: 8px; }' +
  '#cu-tools button { position: relative; flex: 1 1 0; min-width: 0; height: 62px; padding: 5px 0 0; border: 2px solid var(--line); border-radius: 14px; background: #fff3df; pointer-events: auto; cursor: pointer;' +
  ' font: 500 13px/16px Nunito, sans-serif; color: var(--ink); white-space: nowrap; box-shadow: 0 3px 0 var(--hair); }' +
  '#cu-tools button.on { background: #ffd9e4; box-shadow: 0 3px 0 #e79ab2; }' +
  '#cu-tools button.go { background: #fff1b8; box-shadow: 0 3px 0 #e2b95a; animation: ckgo 1.6s ease-in-out infinite; }' +
  '@keyframes ckgo { 50% { transform: translateY(-2px); } }' +
  '#cu-tools button span { display: flex; height: 34px; align-items: center; justify-content: center; }' +
  '#cu-tools button img { image-rendering: pixelated; }' +
  '#cu-tools button u { position: absolute; right: -5px; top: -7px; width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--line); background: #7cc26a; color: #fff; font: 500 13px/16px Nunito, sans-serif; text-decoration: none; }' +
  '#cu-tools.six { gap: 4px; } #cu-tools.six button { font-size: 12px; }' +
  '#cu-card.ck.form #cu-extra { display: block; }' +
  '#cu-extra { pointer-events: auto; margin-top: 4px; }' +
  '#cu-extra .btn { width: 100%; margin-top: 8px; pointer-events: auto; }' +
  '#cu-extra .row2 { display: flex; gap: 8px; } #cu-extra .row2 .btn { width: auto; flex: 1; }' +
  '</style>');
{
  const p = $('#cu-panel');
  const top = document.createElement('div');
  top.id = 'cu-top';
  p.insertBefore(top, $('#cu-place'));
  top.appendChild($('#cu-place'));
  top.insertAdjacentHTML('beforeend', '<button id="cu-hearts" type="button" aria-label="Hearts"></button>');
  p.insertAdjacentHTML('beforeend', '<div id="cu-tray"></div><div id="cu-extra"></div><div id="cu-tools"></div>');
  for (const id of ['#cu-tray', '#cu-tools', '#cu-hearts', '#cu-extra']) for (const ev of ['pointerdown', 'pointerup']) $(id).addEventListener(ev, e => e.stopPropagation());
}
function ckPanel({hearts, tools = [], tray = null, form = null}) {
  const c = $('#cu-card').classList;
  c.add('ck'); c.remove('both'); c.toggle('tray', tray !== null); c.toggle('form', form !== null);
  $('#cu-hearts').innerHTML = hearts || '';
  $('#cu-tray').innerHTML = tray || '';
  $('#cu-extra').innerHTML = form || '';
  $('#cu-tools').innerHTML = tools.map(o => `<button type="button" data-ck="${o.k}" class="${o.on ? 'on' : ''}${o.go ? ' go' : ''}" aria-label="${o.label}">` +
    `<span>${fitImg(o.icon, 44, 34)}</span>${o.label}${o.done ? '<u>✓</u>' : ''}</button>`).join('');
  $('#cu-tools').style.display = tools.length ? '' : 'none';
  $('#cu-tools').classList.toggle('six', tools.length > 5);
}
const _cuCloseCK = cuClose;
cuClose = function () { _cuCloseCK(); $('#cu-card').className = ''; $('#cu-tools').innerHTML = $('#cu-tray').innerHTML = $('#cu-extra').innerHTML = $('#cu-hearts').innerHTML = ''; };

// ------------------------------------------------------------------ little things that fly about
const PART = [];
function toss(o) { PART.push(Object.assign({t: G.t, vx: 0, vy: 0, g: 60, life: 1}, o)); }
function drawParts() {
  for (let i = PART.length - 1; i >= 0; i--) {
    const p = PART[i], a = G.t - p.t;
    if (a > p.life) { PART.splice(i, 1); continue; }
    if (a < 0) continue;
    const x = p.x + p.vx * a, y = p.y + p.vy * a + p.g * a * a / 2, al = Math.min(1, (p.life - a) * 4);
    if (p.pic) nbMid(p.pic, x, y, al);
    else if (p.draw) { ctx.globalAlpha = al; p.draw(x, y); ctx.globalAlpha = 1; }
    else { ctx.globalAlpha = al; dot(bq(x), bq(y), p.c); if (p.big) { dot(bq(x) + 1, bq(y), p.c); } ctx.globalAlpha = 1; }
  }
}
function glint(x, y, a, c = '#fff8d8', size = 3) {                          // a four-pointed sparkle; a: 0..1 through its life
  const r = Math.round(Math.sin(Math.min(1, a) * Math.PI) * size);
  for (let i = -r; i <= r; i++) { dot(x + i, y, Math.abs(i) < 2 ? '#ffffff' : c); dot(x, y + i, Math.abs(i) < 2 ? '#ffffff' : c); }
}
const GLINTS = [];
function glints(x, y, n = 6, r = 12) { for (let i = 0; i < n; i++) GLINTS.push({x: x + (Math.random() - .5) * r * 2, y: y + (Math.random() - .5) * r * 1.6, t: G.t + i * .09}); }
function drawGlints() {
  for (let i = GLINTS.length - 1; i >= 0; i--) { const g = GLINTS[i], a = (G.t - g.t) / .6; if (a > 1) GLINTS.splice(i, 1); else if (a >= 0) glint(Math.round(g.x), Math.round(g.y), a, '#fff8d8', 2); }
}

// ------------------------------------------------------------------ an animal's own little body: how it's feeling, and moving
function nearPose() { return {lean: 0, leanTo: 0, nod: 0, nodTo: 0, hop: 0, hopT: -9, hopN: 1, land: -9, till: {}, idle: G.t + 3, act: null, actTill: 0, blink: 0, ph: Math.random() * 6}; }
const feel = (P, what, secs) => { P.till[what] = Math.max(P.till[what] || 0, G.t + secs); };
const feels = (P, what) => (P.till[what] || 0) > G.t;
const jump = (P, n = 1) => { P.hopT = G.t; P.hopN = n; };
const doing = (P, act, secs) => { P.act = act; P.actTill = G.t + secs; };       // (a pet's own move, by name)
function poseTick(P, dt, w) {
  const slow = w.slow ? .5 : 1, e = 1 - Math.exp(-dt * 9 * slow);
  P.lean += (P.leanTo - P.lean) * e; P.nod += (P.nodTo - P.nod) * e;
  const hk = (G.t - P.hopT) / (.32 / slow), was = P.hop;
  P.hop = hk >= 0 && hk < P.hopN ? Math.abs(Math.sin(hk * Math.PI)) * (w.baby ? 2.4 : 3.2) : 0;
  if (was && !P.hop) P.land = G.t;
  if (P.act && G.t > P.actTill) P.act = null;
  const glad = feels(P, 'love') || feels(P, 'joy') || feels(P, 'rub');
  // idling: a look round, a tilt of the head, a yawn, a little hop, and each pet's own habits
  if (G.t > P.idle && !glad && !feels(P, 'busy')) {
    const r = Math.random();
    if (w.pet && r < .5) doing(P, oneOf(PET_DO[w.id].idle), 1.6);
    else if (r < .75) { P.leanTo = (Math.random() < .5 ? -1 : 1) * 1.8; P.lookTill = G.t + 1.1; }
    else if (r < .88) feel(P, 'yawn', 1.2);
    else jump(P);
    P.idle = G.t + 3 + Math.random() * 4;
  }
  if (P.lookTill && G.t > P.lookTill) { P.lookTill = 0; if (!feels(P, 'busy')) P.leanTo = 0; }
  if (G.t > P.blink + .13) P.blink = G.t + 1.8 + Math.random() * 3;
}
const lookTo = (P, by, secs) => { P.leanTo = by; P.lookTill = G.t + secs; };
function poseOf(P, w) {
  const t = G.t, chew = feels(P, 'chew'), love = feels(P, 'love'), joy = feels(P, 'joy'), rub = feels(P, 'rub');
  const mood = feels(P, 'bite') ? 'bite' : chew ? (Math.floor(t * 7) % 2 || w.pet ? 'chew' : 'joy') : feels(P, 'wow') ? 'wow' : love ? 'love' : rub ? 'rub' : joy ? 'joy' : feels(P, 'yawn') ? 'closed' : t > P.blink && !w.pet ? 'closed' : 'open';
  const breath = Math.sin(t * (w.slow ? 1.4 : 2.3) + P.ph) > .15 ? 1 : 0;
  const dip = t - P.land < .1 ? 1 : P.nod < -1 ? -1 : P.nod > .9 ? 1 : P.hop ? 0 : chew ? Math.floor(t * 7) % 2 : love || joy ? (Math.floor(t * 5) % 2) : breath;
  return {mood, lean: P.lean + (love && !P.hop && Math.abs(P.lean) < 1 ? Math.sign(Math.sin(t * 9)) : 0), hop: P.hop, dip, act: P.act && !love && !chew ? P.act : null, flip: P.flip};
}

// ------------------------------------------------------------------ the day's care, and what it's worth
const CK_DO = ['pet', 'fed', 'brush', 'play'];
const ckTrust = w => w.pet ? ((save.petcare = save.petcare || {})[w.id] || (save.petcare[w.id] = {pts: 99})) : trustOf(w.id);
const ckGrow = w => w.baby ? 2 : 1;                                        // little ones love her twice as fast
const ckDid = (w, what) => ckTrust(w)[what] === dayKey();
const ckAll = w => CK_DO.every(d => ckDid(w, d));
// its favourite spot, always the same: found by rubbing about
const SPOTS = {ears: 'behind the ears', chin: 'under the chin', cheek: 'on the cheeks', tum: 'on the tummy', head: 'right on top of the head'};
const spotFor = w => ({grey: 'tum', blonde: 'chin', cat: 'cheek', mole: 'head', tortoise: 'chin', axolotl: 'cheek', alpaca: 'chin', monkey: 'tum', piglet: 'ears', turtle: 'chin'})[w.id] || Object.keys(SPOTS)[hashStr('spot:' + w.id) % 5];
function spotUnder(w, x, y) {
  const dx = Math.abs(x - CK.x - faceX(w)), v = y - (CK.y - w.h + 1), chin = Math.max(1, Math.min(3, (w.h - w.mouth - 2) / 2));
  if (v < w.eye - 2) return dx > w.half * .45 ? 'ears' : 'head';
  if (v < w.mouth + 1) return dx > w.half * .5 ? 'cheek' : 'nose';
  return v < w.mouth + 1 + chin ? 'chin' : 'tum';
}
const faceX = w => w.dx * (CK && CK.P.flip ? -1 : 1);
// what it's dreaming of today: something she hasn't done yet
function wishFor(w) {
  const tr = ckTrust(w), today = dayKey();
  if (tr.wish === today) return null;
  const left = CK_DO.filter(d => tr[d] !== today);
  if (!left.length) return null;
  const n = hashStr(`wish:${today}:${w.id}`), d = CK_DO[n % 4], want = left.includes(d) ? d : left[n % left.length];
  const fav = want === 'fed' && !w.pet && favOf(w.kin ? w.kind : w.id).find(i => i !== 'anyfish');
  return {want, icon: want === 'fed' ? (fav ? ITEMS[fav].icon : 'ck_bisc') : want === 'pet' ? 'heart' : 'ck_' + want};
}
// she did it: trust, the wish, the best day of all
function ckDone(what, pts = 1) {
  const C = CK, w = C.w, tr = ckTrust(w), today = dayKey(), was = heartsOfTrust(tr.pts);
  if (tr[what] === today) return 0;
  tr[what] = today;
  let got = pts, wished = C.wish && C.wish.want === what;
  if (wished) { got++; tr.wish = today; C.wishPop = G.t; }
  if (w.kin) { const l = w.kin.likes = w.kin.likes || {}; l[what] = (l[what] || 0) + 1; }
  const best = ckAll(w) && tr.best !== today;
  if (best) { got++; tr.best = today; if (w.baby) w.kin.grew = (w.kin.grew || 0) + .3; }
  if (!w.pet) tr.pts += got * ckGrow(w);
  if (NC[w.id]) save.nc[w.id].joy = G.t + 2;
  if (w.kin) w.kin.joy = G.t + 2;
  if (best && w.pet) gain(PET_GIFT[w.id][0], PET_GIFT[w.id][1]);         // (it says so in a moment: ckBest)
  persist();
  const now = heartsOfTrust(tr.pts);
  C.new = now > was ? now : 0;
  if (now > was) { rxSound('hearts'); ckLater(`${w.name} ♥ ${now}`, TRUST_LINES[now] + (w.kin ? '' : perkLine(w.id, now)), w.kin ? kinIcon(w.kin) : friendIcon(w.id)); }
  if (best) C.bestAt = G.t + 1.5;
  ckTools();
  return {got, wished, best};
}
// news that can wait till she's back on her feet
function ckLater(title, text, icon) { (CK.later = CK.later || []).push([title, text, icon]); }
const PET_GIFT = {grey: ['mushroom', 2, 'Dug up just for you.'], blonde: ['lavender', 2, 'Picked just for you.'],
  cat: ['minnow', 3, 'He caught them himself, he’d like you to know.']};
function ckBest() {
  const C = CK, w = C.w, [he, him, his] = pron(w);
  feel(C.P, 'joy', 3.2); feel(C.P, 'busy', 3.2); jump(C.P, 4);
  for (let i = 0; i < 9; i++) hearts.push({x: C.x - 16 + (i * 29) % 33, y: C.y - w.h + (i * 17) % 16, t: G.t + i * .12});
  glints(C.x, C.y - w.h / 2, 9, 18);
  ckJingle('done');
  if (w.pet) {
    const [item, n, line] = PET_GIFT[w.id];
    cuHint(`${w.name}’s best day! And look, a present: ${n} ${itemName(item, n).toLowerCase()}. ${line}`, 7);
  } else cuHint(w.baby ? `The best day ever! ${w.name} grew a little, just now. Did you see?` : `Pet, fed, brushed and played with. ${w.kin ? w.name : cap(theName(w.id))} has had the best day.`, 6);
}

// ------------------------------------------------------------------ opening it
let CK = null;
// where it is, this moment, in the world: the middle of its feet, and how far in front it's drawn
function nearAt(w) {
  if (w.pet) { const a = petAt(w.id); return a ? [a.x, a.y, a.base || (a.lift ? a.y + a.lift : a.y)] : null; }
  if (w.kin) { const at = Z.id === 'wanderfield' ? fieldAt(w.kin) : Z.id === 'home' ? kinPos(w.kin) : null; return at && [at[0], at[1], at[1]]; }
  const [x, y] = whereIs(w.id);
  if (w.id === 'batpup') return Z.indoor ? [x, y + 12, y + 14] : [x, y + 34, y + 34];      // (down from its perch, to sit with her)
  if (w.id === 'axolotl' && Z.indoor) return [Z.aquarium.at[0] + 4, Z.aquarium.at[1] + 32, Z.aquarium.at[1] + 32];
  if (w.id === 'otter') return [OT_BANK[0], OT_BANK[1], OT_BANK[1]];       // (out it hops, on to the bank)
  if (w.id === 'seal') return [x, y - 10, y - 10];                          // (up on the ice: there's a snowman where it sits)
  return [x, y, w.id === 'redpanda' || w.id === 'owl' ? y + 60 : y];       // (they're up on top of something)
}
// a log, a bush or a sign in front of it, or water under it? Then they sit down together on the nearest open grass
function inTheOpen(w, x, y) {
  if (Z.indoor || !(w.pet || w.kin)) return [x, y];
  const l = x - w.w / 2 + 2, r = x + w.w / 2 - 2, top = y - w.h + 3;
  const near = props.filter(p => !p.gone && Math.abs(p.base - y) < 160 && Math.abs(p.x - x) < 200);
  const ok = (dx, dy) => free(x + dx, y + dy) && !near.some(p => {
    const [, , pw, ph] = Z.sprites[p.sprite];
    return p.base > y + dy && p.x < r + dx && p.x + pw > l + dx && p.y < y + dy && p.y + ph > top + dy;
  });
  for (let d = 0; d <= 96; d += 8) for (let i = 0; i < (d ? 16 : 1); i++) {
    const dx = Math.round(Math.sin(i * Math.PI / 8) * d), dy = Math.round(Math.cos(i * Math.PI / 8) * d);
    if (ok(dx, dy)) return [x + dx, y + dy];
  }
  return [x, y];
}
// that much of the world, round it, is what fills the screen
const nearView = (x, y, h, w = 56) => [Math.round(x - w / 2), Math.round(y - h - 17), w, Math.round(h + 34)];
function sitWith(id, tool) {
  if (!save || MG || (dm && dm.card)) return false;
  if (!nearReady()) { artWait(NEAR_ART, () => sitWith(id, tool), () => true); return true; }
  const w = nearWho(id), at = w && nearAt(w);
  if (!at) return false;
  PART.length = GLINTS.length = 0;
  const [x, y] = inTheOpen(w, ...at.slice(0, 2).map(Math.round)), z = Math.max(at[2], y);
  CK = {w, x, y, z, tool: null, P: nearPose(), rub: 0, bliss: 0, blissN: 0, patAt: 0, spotRub: 0, wish: wishFor(w), wishPop: 0, tangles: [], food: null, toy: null, t0: G.t, touched: G.t, best: 0};
  if (!ckDid(w, 'brush')) ckTangle();
  mgStart({k: 'cuddle', cu: {live: nearView(x, y, w.h, w.baby || w.w < 13 ? 44 : 56), hide: id, place: w.name, panel: 192}, how: '',
    items: ckItems, fx: ckFx, tap: ckTap, drag: ckDrag, drop: ckDrop, tick: ckTick, abort: ckLeave});
  ckTool(tool || 'pet');
  const news = famNews(w);
  if (news) cuHint(news, 5);
  jump(CK.P);
  return true;
}
function ckLeave() {
  const C = CK;
  CK = null; PART.length = GLINTS.length = 0;
  if (!C) return;
  const w = C.w;
  if (C.did) hearts.push({x: C.x, y: C.y - 22, t: G.t + .2});
  (C.later || []).forEach(([a, b, c], i) => setTimeoutGame(() => toast(a, b, c), .5 + i * 5.2));
  if (C.after) C.after();
}
const ckRow = w => w.pet ? trustRow(99) : trustRow(ckTrust(w).pts);
function ckTools() {
  const C = CK, w = C.w, fam = !w.pet && !w.kin && FAM_KINDS.includes(w.id);
  const tools = [{k: 'pet', label: 'Pet', icon: 'ck_pet', done: ckDid(w, 'pet')}, {k: 'fed', label: 'Snack', icon: 'ck_snack', done: ckDid(w, 'fed')},
    {k: 'brush', label: 'Brush', icon: 'ck_brush', done: ckDid(w, 'brush')}, {k: 'play', label: 'Play', icon: 'ck_play', done: ckDid(w, 'play')}];
  if (DR.j && dressS().from) tools.push({k: 'dress', label: 'Dress', icon: 'ck_dress'});
  if (w.id === 'owl' && memOf('owl') && memOf('owl').song) tools.push({k: 'song', label: 'Song', icon: 'ck_song'});
  if (!eggOf() && (fam ? canTreat(w.id) : w.kin && Z.id === 'home' && canParent(w.id))) tools.push({k: 'treat', label: 'Egg', icon: 'ck_egg', go: true});
  const mv = kinMove(w);                                                       // home to the ranch, or back to run about in the field (field.js)
  if (mv) tools.push(mv);
  for (const o of tools) o.on = o.k === C.tool;
  ckPanel({hearts: ckRow(w), tools, tray: C.tool === 'fed' && !(C.food && C.food.eat) ? ckTray() : C.tool === 'dress' ? dressTray(w) : null});
  if (C.new) { const im = $('#cu-hearts').querySelectorAll('img')[C.new - 1]; if (im) im.classList.add('new'); C.new = 0; }
  $('#cu-tools').querySelectorAll('[data-ck]').forEach(el => el.addEventListener('click', () => { if (CK) ckTool(el.dataset.ck); }));
  $('#cu-tray').querySelectorAll('[data-wear]').forEach(el => el.addEventListener('click', () => { if (CK) dressTap(el.dataset.wear); }));
  const more = $('#cu-tray').querySelector('[data-basket]');
  if (more) more.addEventListener('click', () => { if (!CK) return; const id = DR.back = CK.w.id; CK.after = () => openBasket(id); mgAbort(); });
  $('#cu-tray').querySelectorAll('[data-food]').forEach(el => el.addEventListener('click', () => { if (CK) ckHold(el.dataset.food); }));
}
$('#cu-hearts').addEventListener('click', () => {                            // what its hearts bring
  if (!CK) return;
  const w = CK.w, P = PERKS[w.id], n = heartsOfTrust(ckTrust(w).pts);
  if (w.pet) { cuHint(`${w.name} has loved you since the day you met.`, 4); return; }
  $('#cu-card').classList.remove('tray');
  cuHint(P && n < 3 ? `${TRUST_LINES[n]} At ${n < 2 ? '2 hearts, a present every morning. At 3' : '3 hearts'}, it lends a paw round the ranch.` : TRUST_LINES[n], 5);
});
function ckTool(k) {
  const C = CK, w = C.w;
  if (k === 'treat') { C.after = () => w.kin ? treat(w.kind, w.id) : treat(w.id); mgAbort(); return; }
  if (k === 'move') { C.after = () => moveKin(w.kin); mgAbort(); return; }
  if (k === 'song') { ckSong(); return; }
  if (C.tool === k && k !== 'fed') return;
  if (C.tool && C.tool !== k) rxSound('boop', {k: .5});
  C.tool = k; C.touched = G.t; C.food = null;
  C.toy = k === 'play' ? {pic: 'nb_toy_' + toyOf(w), x: C.x, y: C.y + TOY_Y, s: 'held', n: 0, run: 0} : null;
  ckTools();
  CU.hintUntil = 0;
  ckSay();
}
const TOY_Y = 9, FOOD_Y = 9;                                             // on the ground, in front of it
const toyOf = w => TOY[w.kin ? w.kind : w.id] || 'ball';
function ckSay() {
  const C = CK, w = C.w, [he, him, his] = pron(w), tr = ckTrust(w), spot = SPOTS[spotFor(w)];
  const fresh = C.tool === 'pet' && !ckDid(w, 'pet');
  const line = {
    pet: tr.spot ? `${cap(he)} loves a rub ${spot}.` : fresh ? `Rub ${w.pet ? w.name : 'it'} gently. Everybody has a favourite spot…` : `Where’s ${his} favourite spot? You haven’t found it yet.`,
    fed: '', dress: '',
    brush: C.tangles.length ? `Somebody’s been rolling in things. Brush ${him} off!` : 'Not a leaf left. So soft!',
    play: `Tap the ${TOY_WORD[toyOf(w)]} to throw it, and tap again when it comes back.${tr.rally > 4 ? ` Your best: ${tr.rally} in a row.` : ''}`,
  }[C.tool];
  cuHow(line);
}

// ------------------------------------------------------------------ each moment
function ckTick(dt) {
  const C = CK;
  if (!C) return;
  if (C.w.pet) { const a = petAt(C.w.id); if (a) { a.x = C.x; a.y = C.y; a.path = []; } }       // (it's staying right there)
  poseTick(C.P, dt, C.w);
  if (C.bestAt && G.t > C.bestAt) { C.bestAt = 0; ckBest(); }
  if (C.rub && G.t - C.patAt > .5) { C.rub = 0; if (!feels(C.P, 'busy')) C.P.leanTo = 0; C.P.nodTo = 0; }
  ckFoodTick(dt);
  ckToyTick(dt);
  if (C.fit) ckFitTick();
  if (C.song) ckSongTick();
}
const ckX = () => (CK.fit ? CK.fit.x : 0);
function ckItems(items) {
  const C = CK, w = C.w;
  if (!C) return;
  items.push([C.z + .2, () => {
    const p = poseOf(C.P, w), x = C.x + ckX();
    if (C.fit) { p.act = Math.abs(C.fit.x) > 2 ? 'side_zoom' : 'down_spaz'; p.flip = C.fit.right; p.lean = 0; }
    nearShadow(w, x, C.y, p);
    nearDraw(w, x, C.y, p);
    for (const g of C.tangles) nbMid(g.pic, x + g.x + (g.y < w.mouth - w.h ? Math.sign(Math.round(C.P.lean / 1.7)) : 0) + (g.shake > G.t ? Math.sin(G.t * 60) * .6 : 0), C.y + g.y - p.hop);      // what it's rolled in, moving with it
  }]);
}
// what it's dreaming of, over its head
function thinkBubble(x, y, a, icon) {
  const own = {ck_bisc: 'nb_w_bone', heart: 'nb_w_heart', ck_brush: 'nb_w_brush', ck_play: 'nb_w_ball'}[icon], c = !own && giftImg(icon), iw = own ? nbSize(own)[0] : c ? c.width : 9, ih = own ? nbSize(own)[1] : c ? c.height : 6;
  const w = iw + 6, h = ih + 6;
  ctx.globalAlpha = a;
  for (const [i, col] of [[0, '#3a2232'], [1, '#fffdf8']]) { ctx.fillStyle = col; for (const [a, b] of [[3, 0], [1, 1], [0, 3]]) ctx.fillRect(x + a + i, y + b + i, w - 2 * (a + i), h - 2 * (b + i)); }
  for (const [dx, dy, r] of [[w - 2, h + 1, 2], [w + 1, h + 4, 1]]) { ctx.fillStyle = '#3a2232'; ctx.fillRect(x + dx - 1, y + dy, r + 2, r); ctx.fillRect(x + dx, y + dy - 1, r, r + 2); ctx.fillStyle = '#fffdf8'; ctx.fillRect(x + dx, y + dy, r, r); }
  if (own) nb(own, x + 3, y + 3, a); else if (c) ctx.drawImage(c, x + 3, y + 3);
  ctx.globalAlpha = 1;
}
function ckFx(t) {
  const C = CK, w = C && C.w;
  if (!C) return;
  drawParts(); drawGlints();
  if (C.wish && !C.naming && !(C.food && C.food.eat)) {
    const gone = C.wishPop ? (t - C.wishPop) / .35 : 0, a = Math.min(1, (t - C.t0 - .6) * 3), x = C.x - Math.min(24, w.half + 15), y = C.y - w.h - 13;
    if (gone < 1 && a > 0) thinkBubble(x, y + Math.round(Math.sin(t * 1.8) * .8), a * (1 - gone), C.wish.icon);
    else if (gone >= 1) { C.wish = null; glints(x + 8, y + 6, 5, 6); }
  }
  ckFoodDraw(t); ckToyDraw(t);
  if (C.tool === 'brush' && MGP && C.fx !== undefined) nb('nb_w_brush', C.fx - 4, C.fy - 7);
  if (C.song) ckSongDraw(t);
  if (C.tool === 'pet') ckGauge(t);
  ckGhost(t);
}
// a heart that fills as she rubs, and pops when it's full
function ckGauge(t) {
  const C = CK, on = C.bliss > .02 && t - C.patAt < 1.4;
  C.ga = Math.max(0, Math.min(1, (C.ga || 0) + (on ? .12 : -.06)));
  C.gv = (C.gv || 0) + ((C.bliss < (C.gv || 0) - .5 ? 0 : C.bliss) - (C.gv || 0)) * .25;
  if (!C.ga) return;
  const x = C.x + Math.min(16, C.w.half + 5), y = C.y - C.w.h - 8 + Math.round(Math.sin(t * 2)), beat = on && C.gv > .7 ? Math.round(Math.abs(Math.sin(t * 8))) : 0;
  const [X, Y, w, h] = NB.j.nb_h_w_pink, im = SHEETS[NB.sheet], cut = Math.round(h * (1 - Math.min(1, C.gv)));
  ctx.globalAlpha = C.ga * .35; ctx.drawImage(im, X, Y, w, h, x, y - beat, w, h);
  ctx.globalAlpha = C.ga; if (h - cut > 0) ctx.drawImage(im, X, Y + cut, w, h - cut, x, y - beat + cut, w, h - cut);
  ctx.globalAlpha = 1;
}
// she's stopped, and not sure: a little hand shows her
function ckGhost(t) {
  const C = CK, idle = t - C.touched - (save.tut['ck_' + C.tool] ? 7 : 1.4);
  if (idle < 0 || MGP || C.fit || C.naming || feels(C.P, 'busy')) return;
  const k = (idle % 3.2), a = Math.min(1, k * 3, (3.2 - k) * 3);
  let x = null, y = null;
  if (C.tool === 'pet') { x = C.x + faceX(C.w) + Math.sin(k * 5) * 5; y = C.y - C.w.h + 3; }
  else if (C.tool === 'brush' && C.tangles.length) { const g = C.tangles[0]; x = C.x + g.x + Math.sin(k * 6) * 3; y = C.y + g.y; }
  else if (C.tool === 'fed' && C.food && !C.food.eat) { const f = Math.min(1, k / 1.8), m = ckMouth(); x = C.x; y = C.y + FOOD_Y + 1 - f * (C.y + FOOD_Y - m[1]); }
  else if (C.tool === 'play' && C.toy && C.toy.s === 'held') { x = C.toy.x + 1; y = C.toy.y + 2 + Math.abs(Math.sin(k * 5)) * 1.5; }
  if (x !== null) nb('nb_hand', x - 2, y, a * .95);
}

// ------------------------------------------------------------------ a finger on the scene
const ckOver = (x, y) => { const C = CK, w = C.w; return Math.abs(x - C.x) < w.w / 2 + 4 && y > C.y - w.h - 5 && y < C.y + 4; };
function ckTap(x, y) {
  const C = CK;
  if (!C) return;
  C.fx = x; C.fy = y; C.lx = x; C.ly = y; C.touched = G.t;
  if (C.fit) return;
  if (C.tool === 'play') { ckHit(x, y); return; }
  if (C.tool === 'fed') { ckFoodTap(x, y); return; }
  if (!ckOver(x, y)) { lookTo(C.P, x < C.x ? -1.8 : 1.8, 1); return; }
  if (C.tool === 'pet') {
    if (spotUnder(C.w, x, y) === 'nose') {                                 // boop
      feel(C.P, 'wow', .45); C.P.nod = 2; rxSound('squeak', {k: .8});
      hearts.push({x, y: y - 5, t: G.t}); ckRub(5, x, y);
    } else { rxSound('pat', {k: .8}); C.P.nod = 1.6; hearts.push({x, y: y - 5, t: G.t}); ckRub(7, x, y); }
  }
}
function ckDrag(x, y) {
  const C = CK;
  if (!C) return;
  const d = Math.min(8, Math.hypot(x - (C.lx ?? x), y - (C.ly ?? y)));
  C.fx = x; C.fy = y; C.touched = G.t;
  if (C.tool === 'fed') ckFoodDrag(x, y);
  else if (C.tool === 'play') ckToyDrag(x, y);
  else if (C.tool === 'brush') ckBrush(x, y, d);
  else if (C.tool === 'pet' && !C.fit && ckOver(x, y)) ckRub(d, x, y);
  C.lx = x; C.ly = y;
}
function ckDrop(x, y) {
  const C = CK;
  if (!C) return;
  if (C.tool === 'fed') ckFoodDrop(x, y);
  else if (C.tool === 'play') ckToyDrop(x, y);
}

// ------------------------------------------------------------------ a rub
function ckRub(d, x, y) {
  const C = CK, P = C.P, w = C.w, spot = spotUnder(w, x, y), fav = spot === spotFor(w);
  C.rub += d; C.patAt = G.t;
  feel(P, 'rub', .45);
  P.leanTo = Math.max(-3.4, Math.min(3.4, (x - C.x) / 2.4)); P.nodTo = y < C.y - w.h + w.eye ? 1.4 : 0;
  P.idle = G.t + 3;
  if (C.rub > 9) {
    C.rub = 1;
    hearts.push({x: x + (Math.random() - .5) * 8, y: y - 5, t: G.t});
    if (G.t > (C.patS || 0)) { C.patS = G.t + .34; rxSound('pat', {k: .6}); }
  }
  C.bliss += d / (fav ? 86 : 150);
  if (fav) {
    C.spotRub += d;
    if (C.spotRub > 20 && !ckTrust(w).spot) {                               // found it!
      ckTrust(w).spot = 1; persist();
      feel(P, 'love', 1.5); jump(P); glints(x, y, 6, 7); w.voice(); rxSound('sparkle', {k: .7});
      cuHint(`Oh! That’s the spot. ${w.pet || w.kin || givenName(w.id) ? w.name : 'It'} loves a rub ${SPOTS[spot]}.`, 4);
      ckSay();
    }
  }
  if (C.bliss >= 1) ckBliss();
}
const BLISS = ['Eyes shut, not a care in the world.', 'You could do this all day. %n would let you.', 'That’s the happiest little sigh you’ve ever heard.'];
function ckBliss() {
  const C = CK, w = C.w, first = !ckDid(w, 'pet');
  C.bliss = 0; C.blissN++; C.did = 1; save.tut.ck_pet = 1;
  feel(C.P, 'love', 1.7);
  heartsAt(C.x, C.y - w.h - 1, 5);
  if (w.id === 'blonde' && C.blissN % 3 === 2) { C.P.till = {}; feel(C.P, 'busy', 2.2); doing(C.P, 'down_roll', 2.2); }                    // over she goes: tummy, please
  if (w.id === 'cat' || w.id === 'snowleopard') rxSound('purr', {secs: 2.4, k: 1}); else w.voice();
  const r = ckDone('pet');
  if (w.id === 'cat' && C.blissN >= 3 && !C.bestAt) { ckFit(); return; }
  const own = w.pet ? {grey: PATS, blonde: ['Pika lifts her chin a little higher. A little to the left, if you’d be so kind.', 'Pika shuts her eyes. She saw this coming, of course.'], cat: CUDDLE}[w.id] : null;
  const line = first ? (own ? oneOf(own) : w.kin ? `${w.name} leans into your hand, eyes half shut.` : (CARE[w.id] || NC[w.id]).pet) : own ? oneOf(own) : oneOf(BLISS).replace('%n', w.kin || givenName(w.id) ? w.name : 'It');
  if (!(r && r.best) && !CU.hintUntil) cuHint((r && r.wished ? 'Just what it was dreaming of! '.replace('it', pron(w)[0]) : '') + line, 4);
}
// Queso, loving it, loving it… and then, suddenly, not: twice round the room, flat out
function ckFit() {
  CK.fit = {t: G.t, x: 0, right: true};
  CK.P.till = {}; feel(CK.P, 'wow', 2.6); feel(CK.P, 'busy', 3);
  rxSound('meow', {k: .8});
  cuHint('Queso was loving that. Then, suddenly, he wasn’t.', 3.4);
}
function ckFitTick() {
  const f = CK.fit, k = G.t - f.t;
  if (k < .6) { f.x = Math.sin(k * 60) * .8; return; }
  const legs = (k - .6) / .42, i = Math.floor(legs), u = legs - i;
  if (i >= 4) { CK.fit = null; CK.blissN = 0; feel(CK.P, 'joy', 1); jump(CK.P); cuHint('Queso is very calm now. Very calm.', 3); return; }
  f.right = i !== 1; f.x = i === 0 ? u * 48 : i === 1 ? 48 - u * 96 : i === 2 ? -48 + u * 96 : -48 * (1 - u);             // off one side, right across, back, and home
  if (Math.random() < .5) fx.puffs.push({x: CK.x + f.x - (f.right ? 8 : -8), y: CK.y - 1, t: G.t, c: '#e8c8a8'});
}

// ------------------------------------------------------------------ a brush
function ckTangle() {
  const C = CK, w = C.w, r = famRng(hashStr(`mess:${dayKey()}:${w.id}`)), snow = Z.id === 'home' && MINE_HAB[w.id] === 'frost' || w.id === 'penguin' || w.id === 'seal', top = 1 - w.h, h = w.half;
  // by its ears, on its cheeks, its sides, its tummy: never in its eyes, or up its nose
  const pts = [[h * .6, top + 2], [-h * .95, top + w.mouth + 1], [h * .95, top + w.mouth + 1], [-h * .5, -2.5], [h * .55, -3], [-h * .3, top]].map(([x, y]) => [Math.round(x) + w.dx, Math.round(y)]).filter(([, y]) => y > top);
  C.tangles = [];
  for (let i = 0; i < 3 && pts.length; i++) {
    const [x, y] = pts.splice(Math.floor(r() * pts.length), 1)[0];
    C.tangles.push({x, y, hp: 6, pic: 'nb_mess' + (snow ? [3, 3, 4] : [0, 1, 4])[Math.floor(r() * 3)], shake: 0});
  }
}
function ckBrush(x, y, d) {
  const C = CK, P = C.P;
  if (!ckOver(x, y)) return;
  C.patAt = G.t; C.rub = 1;
  P.leanTo = Math.max(-2, Math.min(2, (C.x - x) / 5)); P.idle = G.t + 3;
  feel(P, 'joy', .3);
  if (G.t > (C.patS || 0)) { C.patS = G.t + .3; rxSound('pat', {k: .45}); }
  for (const g of C.tangles) {
    if (Math.hypot(C.x + g.x - x, C.y + g.y - y) > 5.5) continue;
    g.hp -= d; g.shake = G.t + .12;
    if (g.hp > 0) continue;
    C.tangles.splice(C.tangles.indexOf(g), 1);
    toss({pic: g.pic, x: C.x + g.x, y: C.y + g.y, vx: (x < C.x ? -1 : 1) * (10 + Math.random() * 9), vy: -26, g: 95, life: .9});
    fx.puffs.push({x: C.x + g.x, y: C.y + g.y, t: G.t, c: '#fff4e0'});
    ckNote(5 - C.tangles.length * 2);
    if (!C.tangles.length) {
      save.tut.ck_brush = 1; C.did = 1;
      feel(P, 'joy', 1.8); feel(P, 'busy', 1.2); jump(P, 2); glints(C.x, C.y - C.w.h / 2, 10, 14); rxSound('sparkle');
      const res = ckDone('brush');
      ckSay();
      if (!(res && res.best)) cuHint(res && res.wished ? `Just what ${pron(C.w)[0]} was dreaming of! So soft, and very pleased about it.` : `Fluffed up twice the size, and very pleased about it.`, 4);
    }
    return;
  }
  if (!C.tangles.length && Math.random() < .12) GLINTS.push({x: x + (Math.random() - .5) * 7, y: y + (Math.random() - .5) * 7, t: G.t});
}

// ------------------------------------------------------------------ a snack
const foodIcon = i => i === 'biscuit' ? 'ck_bisc' : ITEMS[i] && ITEMS[i].icon ? ITEMS[i].icon : 'f_' + i;
const isDish = i => ['dish', 'lure'].includes(ITEMS[i] && ITEMS[i].kind);
const ckMouth = () => [CK.x + faceX(CK.w), CK.y - CK.w.h + 2 + CK.w.mouth];
function foodsInBag(w) {
  const k = w.kin ? w.kind : w.id, known = i => !w.pet && ((trustOf(k).fav || {})[i] || ((trustOf(k).fav || {}).anyfish && FOOD_FISH.includes(i)));
  return Object.keys(save.bag).filter(i => save.bag[i] > 0 && isFood(i)).sort((a, b) => (known(b) ? 1 : 0) - (known(a) ? 1 : 0) || (priceOf(a) - priceOf(b))).map(i => ({i, love: known(i)}));
}
const foodChip = (o, on) => `<button type="button" data-food="${o.i}" class="${on ? 'on' : ''}" aria-label="${o.i === 'biscuit' ? 'A biscuit' : itemName(o.i, 1)}">${fitImg(foodIcon(o.i), 38, 36)}` +
  `${o.love ? `<i>${img('heart', .36)}</i>` : ''}${o.i === 'biscuit' ? '' : `<b>${save.bag[o.i]}</b>`}</button>`;
function ckTray() {
  const C = CK, w = C.w, on = C.food && C.food.i;
  // fed already: the good things keep for tomorrow, but there's always room for a biscuit
  const list = [{i: 'biscuit'}].concat(ckDid(w, 'fed') ? [] : foodsInBag(w).slice(0, 14));
  return list.map(o => foodChip(o, o.i === on)).join('') + (list.length === 1 && !C.food ? `<p>${ckDid(w, 'fed') ? 'Full up! There’s always room for a biscuit.' : 'You always have a biscuit in your pocket.'}</p>` : '');
}
function ckHold(i) {
  const C = CK;
  if (C.food && C.food.eat) return;
  C.food = {i, x: C.x, y: C.y + FOOD_Y, t: G.t, bites: 0};
  C.touched = G.t;
  giftImg(foodIcon(i));
  rxSound('pop', {k: .6});
  C.P.nod = -2; C.P.idle = G.t + 3;
  if (loves(C.w.kin ? C.w.kind : C.w.id, i)) feel(C.P, 'wow', .7);
  const top = $('#cu-tray').scrollLeft;
  ckTools();
  $('#cu-tray').scrollLeft = top;
}
const _lovesCK = loves;
loves = function (k, item) { return PETS[k] ? {grey: ['skewer', 'carrot', 'biscuit'], blonde: ['honey', 'strawberry'], cat: ['anyfish']}[k].some(f => f === item || (f === 'anyfish' && FOOD_FISH.includes(item))) : _lovesCK(k, item); };
function ckFoodTap(x, y) {
  const f = CK.food;
  if (!f || f.eat) return;
  if (Math.hypot(x - f.x, y - f.y) < 10) { f.held = true; return; }
  if (ckOver(x, y)) f.fly = {t: G.t, x: f.x, y: f.y};                        // a tap on the animal: it goes to its mouth by itself
}
function ckFoodDrag(x, y) {
  const f = CK.food;
  if (!f || f.eat || f.fly) return;
  if (!f.held && Math.hypot(x - f.x, y - f.y) > 12) return;
  f.held = true; f.x = x; f.y = y - 3;                                        // a little above her finger, so she can see it
  const [mx, my] = ckMouth(), d = Math.hypot(f.x - mx, f.y - my);
  CK.P.leanTo = Math.max(-3, Math.min(3, (f.x - CK.x) / 3));
  if (d < 18) feel(CK.P, 'bite', .12);
  if (d < 7) ckEat();
}
function ckFoodDrop() { const f = CK.food; if (f && !f.eat) { f.held = false; f.back = G.t; } }
function ckEat() {
  const C = CK, f = C.food;
  f.eat = G.t; f.held = false; f.fly = null;
  C.P.leanTo = 0;
  feel(C.P, 'busy', 2.2);
  $('#cu-card').classList.remove('tray');
  CU.hintUntil = 0; cuHow(isDish(f.i) ? 'Munch, munch, munch…' : 'Crunch, crunch, crunch…');
}
function ckFoodTick(dt) {
  const C = CK, f = C.food;
  if (!f) return;
  const [mx, my] = ckMouth();
  if (f.fly) { const k = Math.min(1, (G.t - f.fly.t) / .4); [f.x, f.y] = arc([f.fly.x, f.fly.y], [mx, my], k, 7); if (k > .5) feel(C.P, 'bite', .1); if (k >= 1) ckEat(); return; }
  if (!f.eat) { if (!f.held) { f.x += (C.x - f.x) * Math.min(1, dt * 8); f.y += (C.y + FOOD_Y - f.y) * Math.min(1, dt * 8); } return; }
  f.x = mx; f.y = my + 2;
  const k = (G.t - f.eat) / .5, n = Math.min(3, Math.floor(k) + 1);
  if (n > f.bites && k < 3) {                                                   // three good bites
    f.bites = n; feel(C.P, 'bite', .14);
    setTimeoutGame(() => { if (CK === C) feel(C.P, 'chew', .3); }, .14);
    rxSound('munch', {k: .5});
    for (let i = 0; i < 5; i++) toss({x: mx + (Math.random() - .5) * 5, y: my + 2, vx: (Math.random() - .5) * 20, vy: -11 - Math.random() * 8, g: 75, life: .6, c: i % 2 ? '#e8b060' : '#c9853f'});
  }
  if (k >= 3.1) ckFed(f.i);
}
function ckFed(i) {
  const C = CK, w = C.w, k = w.kin ? w.kind : w.id, first = !ckDid(w, 'fed');
  C.food = null; C.did = 1; save.tut.ck_fed = 1;
  const fav = loves(k, i), dish = isDish(i);
  let line = i === 'biscuit' ? 'Crunch, crunch, gone. Not one crumb left.' : 'It nibbles it up, happy.', res = null;
  if (first) together(() => {
    if (i !== 'biscuit') take(i, 1);
    if (fav && !w.pet) {
      const T = trustOf(k), key = FOOD_FISH.includes(i) && favOf(k).includes('anyfish') ? 'anyfish' : i, fresh = !(T.fav || {})[key];
      (T.fav = T.fav || {})[key] = 1;
      line = fresh ? `${cap(itemName(i, 1))}! That must be a favourite.` : 'Its favourite! Gone in a flash.';
    } else if (fav) line = `${cap(pron(w)[2])} favourite! Gone in a flash.`;
    else if (dish) line = 'You cooked it yourself, and every crumb is gone.';
    if (C.wish && C.wish.want === 'fed' && !fav && C.wish.icon !== 'ck_bisc') C.wish = null;      // not quite what it was dreaming of, but lovely all the same
    res = ckDone('fed', dish ? 3 : fav ? 2 : 1);
  });
  feel(C.P, fav ? 'love' : 'joy', fav ? 2 : 1.4); jump(C.P, fav ? 3 : 1);
  heartsAt(C.x, C.y - w.h - 1, fav ? 5 : 2);
  w.voice();
  if (fav) glints(C.x, C.y - w.h + 4, 6, 14);
  ckTools();
  if (!(res && res.best)) { $('#cu-card').classList.remove('tray'); cuHint((res && res.wished ? `Just what ${pron(w)[0]} was dreaming of! ` : '') + (w.pet ? line.replace(/^It /, w.name + ' ') : line), 3.4); C.trayAt = G.t + 3.4; }
}
function ckFoodDraw(t) {
  const C = CK, f = C.food;
  if (C.trayAt && t > C.trayAt) { C.trayAt = 0; if (C.tool === 'fed') { cuHow(''); ckTools(); } }
  if (!f) return;
  const c = giftImg(foodIcon(f.i));
  if (!c) return;
  const w = c.width, h = c.height, bob = f.eat || f.held || f.fly ? 0 : Math.round(Math.sin(t * 3) * 1);
  const x = bq(f.x - w / 2), y = bq(f.y - h / 2 + bob), left = f.eat ? Math.max(0, 3 - f.bites) / 3 : 1;
  if (!f.eat && !f.held && !f.fly) footShadow(f.x, C.y + FOOD_Y + h / 2, w * .4, 1.4, 0, .18);
  if (left > 0) { const cut = Math.round(w * (1 - left)); ctx.drawImage(c, cut, 0, w - cut, h, f.eat ? bq(f.x - 3) : x, y, w - cut, h); }      // (held out sideways, and shorter with every bite)
}

// ------------------------------------------------------------------ a game: back and forth
function ckHit(x, y) {
  const C = CK, T = C.toy;
  if (!T) return;
  const near = Math.hypot(x - T.x, y - T.y) < 10;
  if (T.s === 'held' && (near || ckOver(x, y))) { ckThrow(); return; }
  if (T.s === 'back' && near && T.k > .5) { T.run++; ckThrow(); return; }                       // caught it in the air
  if (T.s === 'back' && near) { T.early = G.t; }
}
function ckToyDrag(x, y) { const T = CK.toy; if (T && T.s === 'held' && Math.hypot(x - T.x, y - T.y) < 14) { T.flick = true; } }
function ckToyDrop() { const T = CK.toy; if (T && T.s === 'held' && T.flick) { T.flick = false; ckThrow(); } }
function ckThrow() {
  const C = CK, T = C.toy;
  T.a = [T.x, T.y]; T.b = [C.x + faceX(C.w) + (Math.random() - .5) * 5, C.y - C.w.h]; T.s = 'up'; T.t = G.t; T.d = C.w.slow ? .7 : Math.max(.36, .5 - T.run * .012); T.h = 9; T.k = 0;
  lookTo(C.P, Math.max(-2, Math.min(2, (T.x - C.x) / 5)), T.d);
  if (T.run > 0) { ckNote(T.run - 1); toss({x: T.x, y: T.y, c: '#fff3b0', vy: -12, life: .4}); }
  rxSound('throw', {k: .5});
}
function ckToyTick() {
  const C = CK, T = C.toy;
  if (!T || T.s === 'held') return;
  T.k = Math.min(1, (G.t - T.t) / T.d);
  [T.x, T.y] = arc(T.a, T.b, T.k, T.h);
  if (T.k < 1) return;
  const slow = C.w.slow;
  if (T.s === 'up') {                                                          // it bops it straight back
    T.n++; C.did = 1;
    C.P.nod = -3; jump(C.P); feel(C.P, 'joy', .55); rxSound('bounce', {k: .8});
    if (T.n % 3 === 1) C.w.voice();
    if (T.n % 2 === 0) hearts.push({x: T.x, y: T.y - 5, t: G.t});
    T.a = [T.x, T.y]; T.b = [C.x + (Math.random() - .5) * 34, C.y + TOY_Y - 2 + Math.random() * 3]; T.s = 'back'; T.t = G.t; T.d = (slow ? 1.7 : Math.max(.78, 1.25 - T.run * .03)); T.h = 13;
    const tr = ckTrust(C.w), best = tr.rally || 0;
    if (T.run >= 2) cuHint(T.run > best && best > 4 ? `${T.run} in a row! That’s a new best.` : `${T.run} in a row!`, 1.6);
    if (T.run > best) { tr.rally = T.run; if (T.run === best + 1 && best > 4) glints(C.x, C.y - C.w.h - 6, 6, 16); persist(); }
    if (T.n >= 5) {
      const r = ckDone('play');
      if (r) { save.tut.ck_play = 1; feel(C.P, 'love', 1.4); heartsAt(C.x, C.y - C.w.h - 1, 4); if (!r.best) cuHint(r.wished ? `Just what ${pron(C.w)[0]} was dreaming of! Keep going, if you like.` : 'What a game! Keep going, if you like.', 3); }
    }
  } else if (T.s === 'back') {                                                   // missed: it bounces, rolls, and waits for her
    T.s = 'roll'; T.a = [T.x, T.y]; T.b = [Math.max(C.x - 18, Math.min(C.x + 18, T.x + (Math.random() - .5) * 15)), C.y + TOY_Y]; T.t = G.t; T.d = .4; T.h = 4; rxSound('bounce', {k: .4});
    if (T.run >= 3) cuHint(`${T.run} in a row! Again?`, 3);
    T.run = 0;
  } else { T.s = 'held'; T.y = C.y + TOY_Y; C.touched = G.t - 1; }
}
function ckToyDraw(t) {
  const C = CK, T = C.toy;
  if (!T) return;
  const [w, h] = nbSize(T.pic), high = T.s === 'up' ? T.k : T.s === 'back' ? 1 - T.k : 0;
  footShadow(T.x, C.y + TOY_Y + 4 - high * 6, 3.4 - high, 1.2, 0, .2);
  if (T.s === 'back' && T.k > .5) {                                             // now: a ring closes in on where it's coming down
    const k = (T.k - .5) / .5, r = Math.round(9 - k * 3);
    ctx.globalAlpha = .75; ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(Math.round(T.x), Math.round(T.y), r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
  }
  const spin = T.s === 'held' ? 0 : Math.floor(t * 12) % 4;
  ctx.save(); ctx.translate(bq(T.x), bq(T.y + (T.s === 'held' ? Math.round(Math.sin(t * 3) * .6) : 0))); ctx.rotate(spin * Math.PI / 2); nb(T.pic, -Math.floor(w / 2), -Math.floor(h / 2)); ctx.restore();
}

// ------------------------------------------------------------------ the owl, and the song she taught it
function ckSong() {
  const m = memOf('owl');
  if (!m || !m.song || CK.song) return;
  CK.song = {n: 0, song: m.song, t: G.t + .3};
  feel(CK.P, 'busy', m.song.length * .8 + 1.2);
  cuHint('It remembers every note.', m.song.length * .8 + 1.4);
}
function ckSongTick() {
  const s = CK.song;
  while (s.n < s.song.length && G.t >= s.t + s.n * .8) { owlNote(s.song[s.n], [0, 0]); feel(CK.P, 'joy', .4); CK.P.nod = -2.4; s.n++; }
  if (G.t > s.t + s.song.length * .8 + 1) CK.song = null;
}
function ckSongDraw() {
  const s = CK.song;
  dotRow(s.song, CK.x, CK.y - CK.w.h - 6, i => { const k = G.t - (s.t + i * .8); return k >= 0 && k < .45 ? Math.round(Math.sin(k / .45 * Math.PI) * 2) : 0; }, 1);
}

// ------------------------------------------------------------------ how she gets there
// a friend at the ranch (ranch.js, minefriends.js, brook.js all ask for openCare)
openCare = function (k) { sitWith(k); };
// one of her own: a pat first, as ever; and while she's down there, another tap and she stays a while
const PAT2 = {key: null, till: 0};
const petAt = key => key === pup.key ? pup : tag.on && key === tag.key ? tag : mates.find(m => m.key === key);
function patted(key) { PAT2.key = key; PAT2.till = G.t + 4.5; }
const _patBounceCK = patBounce;
patBounce = function (a) {
  _patBounceCK(a);
  if (!save || !PETS[a.key]) return;
  patted(a.key);
  if ((save.tut.patHint = (save.tut.patHint || 0)) < 3 && !save.tut.ck_pet2) {
    save.tut.patHint++;
    setTimeoutGame(() => { if (PAT2.key === a.key && !MG && !modal()) bubble(`Tap ${PETS[a.key].name} again to sit down with ${PETS[a.key].she ? 'her' : 'him'}.`, witch.x, witch.y - 60, 3.4); }, 1.4);
  }
};
function sitWithPet(x, y) {
  if (!save || G.intro || G.t > PAT2.till || G.busy || MG) return false;
  const a = petAt(PAT2.key);
  if (!a || Math.abs(x - a.x) > 12 || y < a.y - 25 || y > a.y + 5) return false;
  save.tut.ck_pet2 = 1; PAT2.till = 0;
  witch.path = []; witch.arrive = null;
  return sitWith(a.key);
}
const _tapWorldCK = tapWorld;
tapWorld = function (x, y) { if (!MG && !sheetOpen() && !G.talk && !onArrow(x, y) && sitWithPet(x, y)) return; _tapWorldCK(x, y); };
