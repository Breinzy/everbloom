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
// Its art's in layers (tools/art/world/bigpals.py, packed into wild/big.png), so
// here it breathes, wags, perks its ears, leans, chews and blinks. eggs.js
// uses the same animals for a treat under the tree, and for the little ones as they hatch.
// Loaded after homecoming.js; shares the page's globals.

const BIG = {j: null, sheet: -1};
Promise.all([loadImage('wild/big.png'), fetch('wild/big.json').then(r => r.json())])
  .then(([i, j]) => { BIG.sheet = SHEETS.push(i) - 1; BIG.j = j; })
  .catch(e => console.error(e));
const bigReady = () => !!BIG.j;
['ck_pet', 'ck_snack', 'ck_brush', 'ck_play', 'ck_bisc', 'heart'].forEach(giftImg);

// ------------------------------------------------------------------ who's who
const PETS = {grey: {kind: 'yuuki', name: 'Yuuki', she: 1}, blonde: {kind: 'pika', name: 'Pika', she: 1}, cat: {kind: 'queso', name: 'Queso', he: 1}};
const isKin = id => /^k\d+$/.test(id);
const HAB_SCENE = {glade: 'glade', pond: 'pond', pups: 'yard', paddock: 'paddock', frost: 'frost', sunny: 'sunny', grotto: 'grotto'};
const KIND_SCENE = {fox: 'green', bunny: 'green', hedgehog: 'glade', redpanda: 'glade', fawn: 'paddock', owl: 'glade', otter: 'pond'};
const TOY = {cat: 'yarn', snowleopard: 'yarn', hedgehog: 'acorn', hoglet: 'acorn', mole: 'acorn', redpanda: 'apple', bunny: 'apple', cottontail: 'apple', fawn: 'apple',
  kid: 'apple', alpaca: 'apple', capybara: 'apple', tortoise: 'apple', sloth: 'apple', owl: 'feather', batpup: 'feather', penguin: 'snow', seal: 'snow', otter: 'shell',
  axolotl: 'shell', duckling: 'shell'};
const TOY_WORD = {ball: 'ball', yarn: 'yarn', acorn: 'acorn', apple: 'apple', feather: 'feather', snow: 'snowball', shell: 'shell'};
const say1 = {                                                       // each kind's own hello
  yap: () => rxSound('yap', {k: .8}), squeak: () => rxSound('squeak', {k: .9}), sniff: () => rxSound('sniff', {k: .8}), huff: () => rxSound('huff', {k: .7}), hoot: () => rxSound('hoot', {k: .8}),
  arf: () => rxSound('arf', {k: .7}), yip: () => rxSound('yip', {k: .7}), mrrp: () => rxSound('mrrp', {k: .9}), bleat: () => rxSound('bleat', {k: .7}), whine: () => rxSound('whine', {k: .5}),
  quack: () => { if (sfxOn()) FX.bird.quack({k: .7}); },
};
const VOICE_OF = {fox: 'yap', hedgehog: 'sniff', hoglet: 'sniff', fawn: 'huff', owl: 'hoot', grey: 'arf', blonde: 'yip', cat: 'mrrp', corgi: 'arf', dalmatian: 'yip', beagle: 'whine', husky: 'arf', shiba: 'yip',
  golden: 'arf', kid: 'bleat', alpaca: 'huff', seal: 'huff', penguin: 'quack', duckling: 'quack', capybara: 'huff', mole: 'sniff', tortoise: 'huff', snowleopard: 'mrrp', sloth: 'whine'};
function bigWho(id, over) {
  const w = {id, baby: false};
  if (PETS[id]) Object.assign(w, {kind: PETS[id].kind, coat: 'own', name: PETS[id].name, scene: Z.indoor ? 'cabin' : 'green', pet: true});
  else if (isKin(id)) {
    const K = kinOf(id);
    Object.assign(w, {kind: K.kind, coat: K.coat, name: K.name || 'The little one', baby: K.role === 'kit' && stageOf(K) !== 'grown', scene: K.where === 'barn' ? 'barn' : K.where === 'field' ? {otter: 'pond', owl: 'glade', redpanda: 'glade'}[K.kind] || 'field' : KIND_SCENE[K.kind], kin: K});
  } else {
    const hab = NC[id] ? NC[id].kind : MINE_HAB[id];
    w.kind = id; w.coat = COAT_OWN.has(id) ? firstCoat(id) : 'own'; w.name = friendName(id);
    w.scene = MINE_HAB[id] && !mfSlot(id) ? 'cabin' : hab ? HAB_SCENE[hab] : KIND_SCENE[id];
  }
  Object.assign(w, over);
  return bigArt(w);
}
const COAT_OWN = new Set(['fox', 'bunny', 'hedgehog', 'redpanda', 'fawn', 'owl', 'otter']);
function bigArt(w) {
  w.art = `${w.kind}/${w.coat}${w.baby ? '/b' : ''}`; w.face = w.kind + (w.baby ? '/b' : '');
  if (BIG.j && !BIG.j.animals[w.art]) { const any = Object.keys(BIG.j.animals).find(a => a.startsWith(w.kind + '/') && a.endsWith('/b') === !!w.baby); if (any) w.art = any; }
  w.voice = say1[VOICE_OF[w.id] || VOICE_OF[w.kind] || 'squeak'];
  return w;
}
const ckNote = i => rxSound('chime', {note: [72, 74, 76, 79, 81, 84, 86, 88][Math.max(0, Math.min(7, i))]});     // up the scale, as it goes well
const ckJingle = name => { if (sfxOn()) jingle(name); };
const pron = w => w.pet ? (PETS[w.id].she ? ['she', 'her', 'her'] : ['he', 'him', 'his']) : ['it', 'it', 'its'];
const cap = s => s[0].toUpperCase() + s.slice(1);

// ------------------------------------------------------------------ drawing one, in its layers
// x: its middle; y: the floor. p: eyes, mouth, lean (its head, toward her hand), nod, hop,
// wag (how hard), perk (ears), flip, squash, blush, tongue.
const bq = v => Math.round(v * S) / S;
function bigLayer(l, dx, dy, bend) {
  if (!l) return;
  const [sx, sy, w, h] = BIG.j.rects[l[0]], im = SHEETS[BIG.sheet], X = l[1] + dx, Y = l[2] + dy;
  if (!bend) { ctx.drawImage(im, sx, sy, w, h, bq(X), bq(Y), w, h); return; }
  for (let r = 0, from = 0, at = null; r <= h; r++) {                  // rows that move alike go together
    const v = r < h ? bq(X + bend(r / h)) : NaN;
    if (v !== at) { if (at !== null && r > from) ctx.drawImage(im, sx, sy + from, w, r - from, at, bq(Y + from), w, r - from); from = r; at = v; }
  }
}
function bigBit(name, cx, cy, anchor = .5) {
  const r = BIG.j.rects[BIG.j.bits[name]];
  if (r) ctx.drawImage(SHEETS[BIG.sheet], r[0], r[1], r[2], r[3], bq(cx - Math.floor(r[2] / 2)), bq(cy - Math.floor(r[3] * anchor)), r[2], r[3]);
}
function bigSprite(name, x, y, alpha = 1, scenes) {                      // one of the little things, from its top left
  const r = BIG.j.rects[(scenes ? BIG.j.scenes : BIG.j.bits)[name]];
  if (!r) return;
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(SHEETS[BIG.sheet], r[0], r[1], r[2], r[3], bq(x), bq(y), r[2], r[3]);
  ctx.globalAlpha = 1;
}
const bigSize = name => { const r = BIG.j.rects[BIG.j.bits[name]]; return [r[2], r[3]]; };
const FRONT = ['tail', 'body', 'tag', 'head', 'earl', 'earr', 'bow', 'feet'], BEHIND = ['tail', 'body', 'tag', 'earl', 'earr', 'head', 'feet'];
function bigDraw(w, x, y, p = {}, t = G.t) {
  const A = BIG.j.animals[w.art], F = BIG.j.face[w.face];
  if (!A || !F) return;
  const br = Math.sin(t * (F.slow ? 1.3 : 2.2) + (w.ph || 0)) * .6 + .4, ey = F.eyes[1][1], lean = (p.lean || 0) * (p.flip ? -1 : 1), nod = p.nod || 0;
  const hx = lean, hy = nod - br, still = w.kind === 'tortoise', eyes = p.flip ? ({left: 'right', right: 'left'})[p.eyes] || p.eyes || 'open' : p.eyes || 'open';
  ctx.save();
  ctx.translate(Math.round(x), bq(y - (p.hop || 0)));
  if (p.flip) ctx.scale(-1, 1);
  if (p.squash) ctx.scale(1 + p.squash, 1 - p.squash);
  const wag = (p.wag ?? .6) * 1.6 * Math.sin(t * (4 + (p.wag ?? .6) * 7) * (F.slow ? .5 : 1));
  const tw = k => (p.perk || 0) * Math.sin(t * 21 + k * 2) + Math.sin(t * 1.7 + k * 1.3) * .5;
  for (const n of F.front ? FRONT : BEHIND) {
    const l = A[n];
    if (!l) continue;
    const top = l[2], h = BIG.j.rects[l[0]][3];
    if (n === 'tail') { if (still) bigLayer(l, 0, 0); else if (F.flap) bigLayer(l, 0, Math.max(0, -wag) * .6); else bigLayer(l, 0, 0, f => wag * (1 - f) * (1 - f) * 1.6); }
    else if (n === 'body') bigLayer(l, 0, 0, lean ? f => lean * .6 * (1 - f) : null);
    else if (n === 'earl' || n === 'earr') {
      const k = n === 'earl' ? 0 : 1, side = k ? 1 : -1;
      if (top > ey + 4) bigLayer(l, lean * .5, 0, f => side * (Math.max(0, p.perk || 0) * 1.6 + .3 + .3 * Math.sin(t * 2.2)) * f);   // wings, from the shoulder
      else if (top + h / 2 > ey) bigLayer(l, hx, hy, f => (tw(k) * .8 - lean * .5) * f * f);                                    // ears that hang, and swing
      else bigLayer(l, hx, hy, f => (tw(k) + lean * .35) * (1 - f));                                                          // ears that stand up
    } else if (n === 'head' || n === 'bow' || top < ey) bigLayer(l, hx, hy);
    else bigLayer(l, lean * .3, 0);
  }
  if ((eyes === 'closed' || eyes === 'joy') && A.lid) bigLayer(A.lid, hx, hy);
  if (F.bloom && w.coat === 'bloom') bigBit('flower', F.bloom[0] + 3 + hx, F.bloom[1] + 3 + hy);
  if (F.cheeks) for (const s of [-1, 1]) for (let i = 0; i < (p.blush ? 2 : 1); i++) bigBit('blush', s * F.cheeks[0] + hx + (s < 0 ? .5 : 0), F.cheeks[1] + 1 + hy);
  const look = {left: [-2, 0], right: [2, 0], up: [0, -2]}[eyes];
  const e = F.big ? (eyes === 'closed' || eyes === 'joy' ? 'owl_' + eyes : eyes === 'love' ? 'eye_love' : 'owl_open') : eyes === 'open' ? 'eye_open' + (F.iris || '') : 'eye_' + eyes;
  for (const [X, Y] of F.eyes) bigBit(e, X + hx + (F.big && look ? look[0] : 0), Y + hy + (F.big && look ? look[1] : 0));
  if (p.mouth && !F.beak) bigBit('mouth_' + p.mouth, hx, F.mouth[1] - 1 + hy, 0);
  if (p.tongue && !p.mouth && !F.beak) bigBit('tongue', hx, F.mouth[1] + 1 + hy, 0);
  ctx.restore();
}
function bigShadow(x, y, rx, a = .17) {
  ctx.fillStyle = `rgba(48,30,66,${a})`;
  for (let i = -3; i <= 3; i++) { const w = Math.round(rx * Math.sqrt(1 - (i / 3.6) ** 2)); ctx.fillRect(Math.round(x) - w, y + i, w * 2, 1); }
}
const INSIDE = new Set(['cabin', 'barn', 'grotto']);
function bigScene(name) {
  bigSprite(name, 0, 0, 1, true);
  if (night() && !INSIDE.has(name) && name !== 'everbloom') cuTint('#8f8fd2', CU.spec.w, CU.spec.h);       // the evening falls on what's behind; whoever's in front stays bright
}

// ------------------------------------------------------------------ the panel: hearts, a line, a tray, the tools
document.head.insertAdjacentHTML('beforeend', '<style>' +
  '#cu-hearts, #cu-tray, #cu-tools, #cu-extra { display: none; }' +
  '#cu-card.ck #cu-panel { padding: 11px 14px 13px; }' +
  '#cu-card.ck #cu-top { display: flex; align-items: center; justify-content: space-between; min-height: 22px; }' +
  '#cu-card.ck #cu-hearts { display: flex; align-items: center; gap: 1px; padding: 0; border: 0; background: none; pointer-events: auto; cursor: pointer; }' +
  '#cu-card.ck #cu-hearts img.new { animation: ckpop .5s ease-out 2; }' +
  '@keyframes ckpop { 40% { transform: scale(1.5) rotate(-8deg); } }' +
  '#cu-card.ck #cu-how { min-height: 48px; margin-top: 3px; font-size: 18px; line-height: 23px; }' +
  '#cu-card.ck.tray #cu-how { display: none; }' +
  '#cu-card.ck.tray #cu-tray { display: flex; }' +
  '#cu-card.ck.both #cu-how { display: block; }' +
  '#cu-tray { gap: 7px; height: 51px; overflow-x: auto; overflow-y: hidden; pointer-events: auto; align-items: center; scrollbar-width: none; touch-action: pan-x; }' +
  '#cu-tray::-webkit-scrollbar { display: none; }' +
  '#cu-tray button { position: relative; flex: none; width: 48px; height: 47px; padding: 0; border: 2px solid #d9b99b; border-radius: 12px; background: #fff8ec; cursor: pointer; }' +
  '#cu-tray button.on { border-color: var(--rose); background: #ffe6ee; }' +
  '#cu-tray button img { image-rendering: pixelated; display: block; margin: auto; max-width: 38px; max-height: 38px; }' +
  '#cu-tray button b { position: absolute; right: 3px; bottom: 0; font: 400 12px/14px "Pixelify Sans", sans-serif; color: var(--ink); }' +
  '#cu-tray button i { position: absolute; left: 1px; top: 1px; }' +
  '#cu-tray p { margin: 0; font-size: 16px; line-height: 20px; font-weight: 800; color: var(--ink); }' +
  '#cu-card.ck #cu-tools { display: flex; gap: 7px; margin-top: 8px; }' +
  '#cu-tools button { position: relative; flex: 1 1 0; min-width: 0; height: 62px; padding: 5px 0 0; border: 3px solid var(--ink); border-radius: 14px; background: #fff3df; pointer-events: auto; cursor: pointer;' +
  ' font: 900 13px/16px Nunito, sans-serif; color: var(--ink); white-space: nowrap; box-shadow: 0 3px 0 #d9b99b; }' +
  '#cu-tools button.on { background: #ffd9e4; box-shadow: 0 3px 0 #e79ab2; }' +
  '#cu-tools button.go { background: #fff1b8; box-shadow: 0 3px 0 #e2b95a; animation: ckgo 1.6s ease-in-out infinite; }' +
  '@keyframes ckgo { 50% { transform: translateY(-2px); } }' +
  '#cu-tools button span { display: flex; height: 34px; align-items: center; justify-content: center; }' +
  '#cu-tools button img { image-rendering: pixelated; }' +
  '#cu-tools button u { position: absolute; right: -5px; top: -7px; width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--ink); background: #7cc26a; color: #fff; font: 900 13px/16px Nunito, sans-serif; text-decoration: none; }' +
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
    if (p.pic) { const [w, h] = bigSize(p.pic); bigSprite(p.pic, x - w / 2, y - h / 2, al); }
    else { ctx.globalAlpha = al; dot(x, y, p.c); if (p.big) { dot(x + 1, y, p.c); dot(x, y + 1, p.c); dot(x + 1, y + 1, p.c); } ctx.globalAlpha = 1; }
  }
}
function glint(x, y, a, c = '#fff8d8') {                                  // a four-pointed sparkle; a: 0..1 through its life
  const r = Math.round(Math.sin(Math.min(1, a) * Math.PI) * 3);
  for (let i = -r; i <= r; i++) { dot(x + i, y, Math.abs(i) < 2 ? '#ffffff' : c); dot(x, y + i, Math.abs(i) < 2 ? '#ffffff' : c); }
}
const GLINTS = [];
function glints(x, y, n = 6, r = 26) { for (let i = 0; i < n; i++) GLINTS.push({x: x + (Math.random() - .5) * r * 2, y: y + (Math.random() - .5) * r * 1.6, t: G.t + i * .09}); }
function drawGlints() {
  for (let i = GLINTS.length - 1; i >= 0; i--) { const g = GLINTS[i], a = (G.t - g.t) / .6; if (a > 1) GLINTS.splice(i, 1); else if (a >= 0) glint(Math.round(g.x), Math.round(g.y), a); }
}

// ------------------------------------------------------------------ an animal's own little body: how it's feeling, and moving
function bigPose() { return {lean: 0, leanTo: 0, nod: 0, nodTo: 0, hop: 0, hopT: -9, hopN: 1, eyes: 'open', till: {}, wag: .6, perk: 0, idle: G.t + 3, act: null, blink: 0, look: null, lookTill: 0, chew: 0}; }
const feel = (P, what, secs) => { P.till[what] = Math.max(P.till[what] || 0, G.t + secs); };
const feels = (P, what) => (P.till[what] || 0) > G.t;
const jump = (P, n = 1) => { P.hopT = G.t; P.hopN = n; };
function poseTick(P, dt, w) {
  const F = BIG.j.face[w.face], slow = F.slow ? .5 : 1, e = 1 - Math.exp(-dt * 9 * slow);
  P.lean += (P.leanTo - P.lean) * e; P.nod += (P.nodTo - P.nod) * e;
  const hk = (G.t - P.hopT) / (.34 / slow);
  P.hop = hk >= 0 && hk < P.hopN ? Math.abs(Math.sin(hk * Math.PI)) * 5 : 0;
  P.squash = hk >= P.hopN && hk < P.hopN + .35 ? .05 * Math.sin((hk - P.hopN) / .35 * Math.PI) : 0;
  const glad = feels(P, 'love') || feels(P, 'joy') || feels(P, 'rub');
  P.wag += ((glad ? 2.1 : .6) - P.wag) * e * .5;
  P.perk = feels(P, 'perk') ? 1 : 0;
  // idling: a twitch of the ears, a look round, a tilt of the head, a yawn
  if (G.t > P.idle && !glad && !feels(P, 'busy')) {
    const r = Math.random();
    if (r < .3) feel(P, 'perk', .45);
    else if (r < .62) { P.look = Math.random() < .5 ? 'left' : 'right'; P.lookTill = G.t + 1.1; P.leanTo = P.look === 'left' ? -1.2 : 1.2; }
    else if (r < .8) { P.leanTo = (Math.random() < .5 ? -1 : 1) * 2.2; P.look = 'up'; P.lookTill = G.t + 1.2; }
    else if (r < .92) feel(P, 'yawn', 1.3);
    else jump(P);
    P.idle = G.t + 3 + Math.random() * 4;
  }
  if (P.look && G.t > P.lookTill) { P.look = null; if (!feels(P, 'busy')) P.leanTo = 0; }
  if (G.t > P.blink + .13) P.blink = G.t + 1.8 + Math.random() * 3;
}
function poseOf(P, w) {
  const shut = G.t > P.blink && G.t < P.blink + .13, y = feels(P, 'yawn');
  const chew = feels(P, 'chew'), bite = feels(P, 'bite');
  return {lean: P.lean, nod: P.nod + (chew ? Math.abs(Math.sin(G.t * 13)) * 1.2 : 0), hop: P.hop, squash: P.squash, wag: P.wag, perk: P.perk, flip: P.flip,
    eyes: feels(P, 'wow') ? 'wow' : feels(P, 'love') ? 'love' : feels(P, 'rub') ? 'closed' : feels(P, 'joy') ? 'joy' : y || P.asleep ? 'closed' : shut ? 'closed' : P.look || 'open',
    mouth: bite || y ? 'open' : chew ? (Math.sin(G.t * 26) > 0 ? 'chew' : null) : feels(P, 'love') || feels(P, 'joy') ? 'joy' : null,
    tongue: w.id === 'grey' && P.wag > .9, blush: feels(P, 'rub') || feels(P, 'love')};
}

// ------------------------------------------------------------------ the day's care, and what it's worth
const CK_DO = ['pet', 'fed', 'brush', 'play'];
const ckTrust = w => w.pet ? ((save.petcare = save.petcare || {})[w.id] || (save.petcare[w.id] = {pts: 99})) : trustOf(w.id);
const ckGrow = w => w.baby ? 2 : 1;                                        // little ones love her twice as fast
const ckDid = (w, what) => ckTrust(w)[what] === dayKey();
const ckAll = w => CK_DO.every(d => ckDid(w, d));
// its favourite spot, always the same: found by rubbing about
const SPOTS = {ears: 'behind the ears', chin: 'under the chin', cheek: 'on the cheeks', tum: 'on the tummy', head: 'right on top of the head'};
const spotFor = w => ({grey: 'tum', blonde: 'chin', cat: 'cheek', mole: 'head', tortoise: 'chin', axolotl: 'cheek', alpaca: 'chin'})[w.id] || Object.keys(SPOTS)[hashStr('spot:' + w.id) % 5];
function spotUnder(w, x, y) {
  const F = BIG.j.face[w.face], dx = x - 48, dy = y - CK_Y, ey = F.eyes[1][1], m = F.mouth[1];
  if (dy < F.top + 4 && Math.abs(dx) > 8) return 'ears';
  if (dy < ey - 5) return Math.abs(dx) > 15 ? 'ears' : 'head';
  if (dy < m + 3) return Math.abs(dx) > 8 ? 'cheek' : 'nose';
  if (dy < m + 12) return 'chin';
  return 'tum';
}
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
  const C = CK, w = C.w, tr = ckTrust(w), today = dayKey(), was = heartsOfTrust(tr.pts), woods = totalHearts();
  if (tr[what] === today) return 0;
  tr[what] = today;
  let got = pts, wished = C.wish && C.wish.want === what;
  if (wished) { got++; tr.wish = today; C.wishPop = G.t; }
  if (w.kin) { const l = w.kin.likes = w.kin.likes || {}; l[what] = (l[what] || 0) + 1; }
  const best = ckAll(w) && tr.best !== today;
  if (best) { got++; tr.best = today; if (w.baby) w.kin.grew = (w.kin.grew || 0) + 1; }
  if (!w.pet) tr.pts += got * ckGrow(w);
  if (NC[w.id]) save.nc[w.id].joy = G.t + 2;
  if (w.kin) w.kin.joy = G.t + 2;
  persist();
  const now = heartsOfTrust(tr.pts);
  C.new = now > was ? now : 0;
  if (now > was) { rxSound('hearts'); ckLater(`${w.name} ♥ ${now}`, TRUST_LINES[now] + (w.kin ? '' : perkLine(w.id, now)), w.kin ? kinIcon(w.kin) : friendIcon(w.id)); }
  const step = nextStep();
  if (step && woods < step[0] && totalHearts() >= step[0])
    ckLater('The woods are ready', `Your friends' hearts add up to ${totalHearts()}! The neighbours will help clear a patch. Look for a pink tag.`, 'wood');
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
  for (let i = 0; i < 9; i++) hearts.push({x: 20 + (i * 29) % 58, y: 46 + (i * 17) % 34, t: G.t + i * .12});
  glints(48, 60, 9, 34);
  ckJingle('done');
  if (w.pet) {
    const [item, n, line] = PET_GIFT[w.id];
    setTimeoutGame(() => { gain(item, n); }, .6);
    cuHint(`${w.name}’s best day! And look, a present: ${n} ${itemName(item, n).toLowerCase()}. ${line}`, 7);
  } else cuHint(w.baby ? `The best day ever! ${w.name} grew a little, just now. Did you see?` : `Pet, fed, brushed and played with. ${cap(w.name.startsWith('The ') || w.kin ? w.name : 'The ' + w.name.toLowerCase())} has had the best day.`, 6);
}

// ------------------------------------------------------------------ opening it
const CK_Y = 104;                                                        // the floor it sits on, in the scene
let CK = null;
function sitWith(id, tool) {
  if (!save || !bigReady() || MG || (dm && dm.card)) return false;
  const w = bigWho(id);
  if (!BIG.j.animals[w.art]) return false;
  PART.length = GLINTS.length = 0;
  CK = {w, tool: null, P: bigPose(), rub: 0, bliss: 0, blissN: 0, patAt: 0, spotRub: 0, wish: wishFor(w), wishPop: 0, tangles: [], food: null, toy: null, t0: G.t, touched: G.t, best: 0};
  if (!ckDid(w, 'brush')) ckTangle();
  mgStart({k: 'cuddle', cu: {w: 96, h: 124, place: w.name, panel: 192}, how: '',
    under: ckUnder, items: ckItems, fx: ckFx, tap: ckTap, drag: ckDrag, drop: ckDrop, tick: ckTick, abort: ckLeave});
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
  const w = C.w, at = w.pet ? null : w.kin && Z.id === 'wanderfield' ? fieldAt(w.kin) : Z.id !== 'home' ? null : w.kin ? kinPos(w.kin) : whereIs(w.id);
  if (at && C.did) hearts.push({x: at[0], y: at[1] - 22, t: G.t + .2});
  (C.later || []).forEach(([a, b, c], i) => setTimeoutGame(() => toast(a, b, c), .5 + i * 5.2));
  if (C.after) C.after();
}
const ckRow = w => w.pet ? trustRow(99) : trustRow(ckTrust(w).pts);
function ckTools() {
  const C = CK, w = C.w, fam = !w.pet && !w.kin && FAM_KINDS.includes(w.id);
  const tools = [{k: 'pet', label: 'Pet', icon: 'ck_pet', done: ckDid(w, 'pet')}, {k: 'fed', label: 'Snack', icon: 'ck_snack', done: ckDid(w, 'fed')},
    {k: 'brush', label: 'Brush', icon: 'ck_brush', done: ckDid(w, 'brush')}, {k: 'play', label: 'Play', icon: 'ck_play', done: ckDid(w, 'play')}];
  if (w.id === 'owl' && memOf('owl') && memOf('owl').song) tools.push({k: 'song', label: 'Song', icon: 'ck_song'});
  if (fam && !eggOf() && canTreat(w.id)) tools.push({k: 'treat', label: 'Egg', icon: 'ck_egg', go: true});
  const mv = kinMove(w);                                                       // home to the ranch, or back to run about in the field (field.js)
  if (mv) tools.push(mv);
  for (const o of tools) o.on = o.k === C.tool;
  ckPanel({hearts: ckRow(w), tools, tray: C.tool === 'fed' && !(C.food && C.food.eat) ? ckTray() : null});
  if (C.new) { const im = $('#cu-hearts').querySelectorAll('img')[C.new - 1]; if (im) im.classList.add('new'); C.new = 0; }
  $('#cu-tools').querySelectorAll('[data-ck]').forEach(el => el.addEventListener('click', () => { if (CK) ckTool(el.dataset.ck); }));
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
  if (k === 'treat') { C.after = () => treat(w.id); mgAbort(); return; }
  if (k === 'move') { C.after = () => moveKin(w.kin); mgAbort(); return; }
  if (k === 'song') { ckSong(); return; }
  if (C.tool === k && k !== 'fed') return;
  if (C.tool && C.tool !== k) rxSound('boop', {k: .5});
  C.tool = k; C.touched = G.t; C.food = null;
  C.toy = k === 'play' ? {pic: 'ck_toy_' + toyOf(w), x: 48, y: 113, s: 'held', n: 0, run: 0} : null;
  ckTools();
  CU.hintUntil = 0;
  ckSay();
}
const toyOf = w => TOY[w.kin ? w.kind : w.id] || 'ball';
function ckSay() {
  const C = CK, w = C.w, [he, him, his] = pron(w), tr = ckTrust(w), spot = SPOTS[spotFor(w)];
  const fresh = C.tool === 'pet' && !ckDid(w, 'pet');
  const line = {
    pet: tr.spot ? `${cap(he)} loves a rub ${spot}.` : fresh ? `Rub ${w.pet ? w.name : 'it'} gently. Everybody has a favourite spot…` : `Where’s ${his} favourite spot? You haven’t found it yet.`,
    fed: '',
    brush: C.tangles.length ? `Somebody’s been rolling in things. Brush ${him} off!` : 'Not a leaf left. So soft!',
    play: `Tap the ${TOY_WORD[toyOf(w)]} to throw it, and tap again when it comes back.${tr.rally > 4 ? ` Your best: ${tr.rally} in a row.` : ''}`,
  }[C.tool];
  cuHow(line);
}

// ------------------------------------------------------------------ each moment
function ckTick(dt) {
  const C = CK;
  if (!C) return;
  poseTick(C.P, dt, C.w);
  if (C.bestAt && G.t > C.bestAt) { C.bestAt = 0; ckBest(); }
  if (C.rub && G.t - C.patAt > .5) { C.rub = 0; if (!feels(C.P, 'busy')) C.P.leanTo = 0; C.P.nodTo = 0; }
  ckFoodTick(dt);
  ckToyTick(dt);
  if (C.fit) ckFitTick();
  if (C.song) ckSongTick();
}
function ckUnder() {
  bigScene(CK.w.scene);
  bigShadow(48 + ckX(), CK_Y, 27);
}
const ckX = () => (CK.fit ? CK.fit.x : 0);
function ckItems(items) {
  const C = CK, w = C.w;
  items.push([CK_Y, () => {
    const pose = poseOf(C.P, w);
    bigDraw(w, 48 + ckX(), CK_Y, pose);
    for (const g of C.tangles) {                                           // what it's rolled in, moving with it
      const head = g.y < BIG.j.face[w.face].mouth[1] + 4, k = g.shake > G.t ? Math.sin(G.t * 60) : 0;
      const [bw, bh] = bigSize(g.pic);
      bigSprite(g.pic, 48 + ckX() + g.x - bw / 2 + (head ? C.P.lean : 0) + k, CK_Y + g.y - bh / 2 - C.P.hop);
    }
  }]);
}
function ckFx(t) {
  const C = CK, w = C.w;
  drawParts(); drawGlints();
  // what it's dreaming of
  if (C.wish && !(C.food && C.food.eat)) {
    const gone = C.wishPop ? (t - C.wishPop) / .35 : 0, a = Math.min(1, (t - C.t0 - .5) * 3);
    if (gone < 1 && a > 0) {
      const y = 3 + Math.round(Math.sin(t * 1.8) * .8);
      bigSprite('ck_think', 3, y, a * (1 - gone));
      ctx.globalAlpha = a * (1 - gone);
      const c = giftImg(C.wish.icon);
      if (c) ctx.drawImage(c, Math.round(17 - c.width / 2), Math.round(y + 12 - c.height / 2));
      for (const [x, yy, r] of [[29, 28, 2], [33, 33, 1]]) { ctx.fillStyle = '#3a2232'; ctx.fillRect(x - 1, yy, r + 2, r); ctx.fillRect(x, yy - 1, r, r + 2); ctx.fillStyle = '#fffdf8'; ctx.fillRect(x, yy, r, r); }
      ctx.globalAlpha = 1;
    } else if (gone >= 1) { C.wish = null; glints(17, 14, 5, 10); }
  }
  ckFoodDraw(t); ckToyDraw(t);
  if (C.tool === 'brush' && MGP && C.fx !== undefined) { const c = giftImg('ck_brush'); if (c) ctx.drawImage(c, Math.round(C.fx - 6), Math.round(C.fy - 11)); }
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
  const x = 74, y = 27 + Math.round(Math.sin(t * 2)), beat = on && C.gv > .7 ? Math.round(Math.abs(Math.sin(t * 8))) : 0;
  const [X, Y, w, h] = BIG.j.rects[BIG.j.bits.ck_w_pink], im = SHEETS[BIG.sheet], cut = Math.round(h * (1 - Math.min(1, C.gv)));
  ctx.globalAlpha = C.ga * .3; ctx.drawImage(im, X, Y, w, h, x, y - beat, w, h);
  ctx.globalAlpha = C.ga; if (h - cut > 0) ctx.drawImage(im, X, Y + cut, w, h - cut, x, y - beat + cut, w, h - cut);
  ctx.globalAlpha = 1;
}
// she's stopped, and not sure: a little hand shows her
function ckGhost(t) {
  const C = CK, idle = t - C.touched - (save.tut['ck_' + C.tool] ? 7 : 1.4);
  if (idle < 0 || MGP || C.fit || feels(C.P, 'busy')) return;
  const k = (idle % 3.2), a = Math.min(1, k * 3, (3.2 - k) * 3);
  let x = null, y = null;
  if (C.tool === 'pet') { x = 48 + Math.sin(k * 5) * 12; y = CK_Y + BIG.j.face[C.w.face].top + 6; }
  else if (C.tool === 'brush' && C.tangles.length) { const g = C.tangles[0]; x = 48 + g.x + Math.sin(k * 6) * 7; y = CK_Y + g.y; }
  else if (C.tool === 'fed' && C.food && !C.food.eat) { const f = Math.min(1, k / 1.8); x = 48; y = 116 - f * (116 - ckMouth()[1]); }
  else if (C.tool === 'play' && C.toy && C.toy.s === 'held') { x = C.toy.x + 2; y = C.toy.y + 4 + Math.abs(Math.sin(k * 5)) * 3; }
  if (x !== null) bigSprite('ck_hand', Math.round(x - 4), Math.round(y), a * .95);
}

// ------------------------------------------------------------------ a finger on the scene
const ckOver = (x, y) => { const F = BIG.j.face[CK.w.face]; return Math.abs(x - 48) < 36 && y > CK_Y + F.top - 14 && y < CK_Y + 4; };
function ckTap(x, y) {
  const C = CK;
  if (!C) return;
  C.fx = x; C.fy = y; C.lx = x; C.ly = y; C.touched = G.t;
  if (C.fit) return;
  if (C.tool === 'play') { ckHit(x, y); return; }
  if (C.tool === 'fed') { ckFoodTap(x, y); return; }
  if (!ckOver(x, y)) { C.P.look = x < 48 ? 'left' : 'right'; C.P.lookTill = G.t + 1; C.P.leanTo = x < 48 ? -1.5 : 1.5; feel(C.P, 'perk', .3); return; }
  if (C.tool === 'pet') {
    if (spotUnder(C.w, x, y) === 'nose') {                                 // boop
      feel(C.P, 'wow', .45); C.P.nod = 2; rxSound('squeak', {k: .8});
      hearts.push({x, y: y - 8, t: G.t}); ckRub(8, x, y);
    } else { rxSound('pat', {k: .8}); C.P.nod = 1.6; hearts.push({x, y: y - 8, t: G.t}); ckRub(12, x, y); }
  }
}
function ckDrag(x, y) {
  const C = CK;
  if (!C) return;
  const d = Math.min(14, Math.hypot(x - (C.lx ?? x), y - (C.ly ?? y)));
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
  P.leanTo = Math.max(-3.4, Math.min(3.4, (x - 48) / 7)); P.nodTo = y < CK_Y - 40 ? 1.4 : 0;
  P.idle = G.t + 3;
  if (C.rub > 15) {
    C.rub = 1;
    hearts.push({x: x + (Math.random() - .5) * 14, y: y - 9, t: G.t});
    if (G.t > (C.patS || 0)) { C.patS = G.t + .34; rxSound('pat', {k: .6}); }
  }
  C.bliss += d / (fav ? 150 : 260);
  if (fav) {
    C.spotRub += d;
    if (C.spotRub > 34 && !ckTrust(w).spot) {                               // found it!
      ckTrust(w).spot = 1; persist();
      feel(P, 'love', 1.5); jump(P); glints(x, y, 6, 12); w.voice(); rxSound('sparkle', {k: .7});
      cuHint(`Oh! That’s the spot. ${w.pet || w.kin ? w.name : 'It'} loves a rub ${SPOTS[spot]}.`, 4);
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
  heartsAt(48, CK_Y + BIG.j.face[w.face].top - 2, 5);
  if (w.id === 'cat' || w.id === 'snowleopard') rxSound('purr', {secs: 2.4, k: 1}); else w.voice();
  const r = ckDone('pet');
  if (w.id === 'cat' && C.blissN >= 3 && !C.bestAt) { ckFit(); return; }
  const own = w.pet ? {grey: PATS, blonde: ['Pika lifts her chin a little higher. A little to the left, if you’d be so kind.', 'Pika shuts her eyes. She saw this coming, of course.'], cat: CUDDLE}[w.id] : null;
  const line = first ? (own ? oneOf(own) : w.kin ? `${w.name} leans into your hand, eyes half shut.` : (CARE[w.id] || NC[w.id]).pet) : own ? oneOf(own) : oneOf(BLISS).replace('%n', w.kin ? w.name : 'It');
  if (!(r && r.best) && !CU.hintUntil) cuHint((r && r.wished ? 'Just what it was dreaming of! '.replace('it', pron(w)[0]) : '') + line, 4);
}
// Queso, loving it, loving it… and then, suddenly, not: twice round the room, flat out
function ckFit() {
  CK.fit = {t: G.t, x: 0};
  CK.P.till = {}; feel(CK.P, 'wow', 2.6); feel(CK.P, 'busy', 3);
  rxSound('meow', {k: .8});
  cuHint('Queso was loving that. Then, suddenly, he wasn’t.', 3.4);
}
function ckFitTick() {
  const f = CK.fit, k = G.t - f.t;
  if (k < .5) { f.x = Math.sin(k * 60) * .8; return; }
  const legs = (k - .5) / .42, i = Math.floor(legs), u = legs - i;
  if (i >= 4) { CK.fit = null; CK.blissN = 0; feel(CK.P, 'joy', 1); jump(CK.P); cuHint('Queso is very calm now. Very calm.', 3); return; }
  f.x = i === 0 ? u * 100 : i === 3 ? -100 * (1 - u) : -100 + u * 200;
  if (Math.random() < .5) fx.puffs.push({x: 48 + f.x - 12, y: CK_Y - 2, t: G.t, c: '#e8c8a8'});
}

// ------------------------------------------------------------------ a brush
function ckTangle() {
  const w = CK.w, F = BIG.j.face[w.face], r = famRng(hashStr(`mess:${dayKey()}:${w.id}`)), snow = w.scene === 'frost';
  const pts = F.spots.filter(([x, y]) => F.eyes.every(e => Math.hypot(x - e[0], y - e[1]) > 9) && (Math.abs(x) > 9 || y < F.eyes[1][1] - 9 || y > F.mouth[1] + 9));   // never in its eyes, or up its nose
  CK.tangles = [];
  for (let i = 0; i < 5 && pts.length; i++) {
    const [x, y] = pts.splice(Math.floor(r() * pts.length), 1)[0];
    CK.tangles.push({x, y, hp: 11, pic: 'ck_mess' + (w.kind === 'seal' ? [0, 4, 0, 4] : snow ? [3, 3, 4, 0] : [0, 1, 2, 4, 5])[Math.floor(r() * (snow ? 4 : 5))], shake: 0});
  }
}
function ckBrush(x, y, d) {
  const C = CK, P = C.P;
  if (!ckOver(x, y)) return;
  C.patAt = G.t; C.rub = 1;
  P.leanTo = Math.max(-2, Math.min(2, (48 - x) / 14)); P.idle = G.t + 3;
  feel(P, 'joy', .3);
  if (G.t > (C.patS || 0)) { C.patS = G.t + .3; rxSound('pat', {k: .45}); }
  for (const g of C.tangles) {
    if (Math.hypot(48 + g.x - x, CK_Y + g.y - y) > 9) continue;
    g.hp -= d; g.shake = G.t + .12;
    if (g.hp > 0) continue;
    C.tangles.splice(C.tangles.indexOf(g), 1);
    toss({pic: g.pic, x: 48 + g.x, y: CK_Y + g.y, vx: (x < 48 ? -1 : 1) * (18 + Math.random() * 16), vy: -46, g: 170, life: .9});
    fx.puffs.push({x: 48 + g.x, y: CK_Y + g.y, t: G.t, c: '#fff4e0'});
    ckNote(4 - C.tangles.length);
    if (!C.tangles.length) {
      save.tut.ck_brush = 1; C.did = 1;
      feel(P, 'joy', 1.8); feel(P, 'busy', 1.2); jump(P, 2); glints(48, CK_Y - 34, 10, 30); rxSound('sparkle');
      const res = ckDone('brush');
      ckSay();
      if (!(res && res.best)) cuHint(res && res.wished ? `Just what ${pron(C.w)[0]} was dreaming of! So soft, and very pleased about it.` : `Fluffed up twice the size, and very pleased about it.`, 4);
    }
    return;
  }
  if (!C.tangles.length && Math.random() < .12) GLINTS.push({x: x + (Math.random() - .5) * 12, y: y + (Math.random() - .5) * 12, t: G.t});
}

// ------------------------------------------------------------------ a snack
const foodIcon = i => i === 'biscuit' ? 'ck_bisc' : ITEMS[i] && ITEMS[i].icon ? ITEMS[i].icon : 'f_' + i;
const isDish = i => ['dish', 'lure'].includes(ITEMS[i] && ITEMS[i].kind);
const ckMouth = () => [48 + CK.P.lean, CK_Y + BIG.j.face[CK.w.face].mouth[1] + 1];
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
  C.food = {i, x: 48, y: 114, t: G.t, bites: 0};
  C.touched = G.t;
  giftImg(foodIcon(i));
  rxSound('pop', {k: .6});
  feel(C.P, 'perk', .5); C.P.look = 'up'; C.P.lookTill = G.t + .8;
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
  if (Math.hypot(x - f.x, y - f.y) < 16) { f.held = true; return; }
  if (ckOver(x, y)) f.fly = {t: G.t, x: f.x, y: f.y};                        // a tap on the animal: it goes to its mouth by itself
}
function ckFoodDrag(x, y) {
  const f = CK.food;
  if (!f || f.eat || f.fly) return;
  if (!f.held && Math.hypot(x - f.x, y - f.y) > 20) return;
  f.held = true; f.x = x; f.y = y - 4;                                        // a little above her finger, so she can see it
  const [mx, my] = ckMouth(), d = Math.hypot(f.x - mx, f.y - my);
  CK.P.leanTo = Math.max(-3, Math.min(3, (f.x - 48) / 8));
  if (d < 34) feel(CK.P, 'bite', .12);
  if (d < 12) ckEat();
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
  if (f.fly) { const k = Math.min(1, (G.t - f.fly.t) / .4); [f.x, f.y] = arc([f.fly.x, f.fly.y], [mx, my], k, 14); if (k > .5) feel(C.P, 'bite', .1); if (k >= 1) ckEat(); return; }
  if (!f.eat) { if (!f.held) { f.x += (48 - f.x) * Math.min(1, dt * 8); f.y += (114 - f.y) * Math.min(1, dt * 8); } return; }
  f.x = mx; f.y = my + 5;
  const k = (G.t - f.eat) / .5, n = Math.min(3, Math.floor(k) + 1);
  if (n > f.bites && k < 3) {                                                   // three good bites
    f.bites = n; feel(C.P, 'bite', .14);
    setTimeoutGame(() => { if (CK === C) feel(C.P, 'chew', .3); }, .14);
    rxSound('munch', {k: .5});
    for (let i = 0; i < 5; i++) toss({x: mx + (Math.random() - .5) * 8, y: my + 4, vx: (Math.random() - .5) * 34, vy: -18 - Math.random() * 14, g: 130, life: .6, c: i % 2 ? '#e8b060' : '#c9853f'});
  }
  if (k >= 3.1) ckFed(f.i);
}
function ckFed(i) {
  const C = CK, w = C.w, k = w.kin ? w.kind : w.id, first = !ckDid(w, 'fed');
  C.food = null; C.did = 1; save.tut.ck_fed = 1;
  const fav = loves(k, i), dish = isDish(i);
  let line = i === 'biscuit' ? 'Crunch, crunch, gone. Not one crumb left.' : 'It nibbles it up, happy.', res = null;
  if (first) {
    if (i !== 'biscuit') take(i, 1);
    if (fav && !w.pet) {
      const T = trustOf(k), key = FOOD_FISH.includes(i) && favOf(k).includes('anyfish') ? 'anyfish' : i, fresh = !(T.fav || {})[key];
      (T.fav = T.fav || {})[key] = 1;
      line = fresh ? `${cap(itemName(i, 1))}! That must be a favourite.` : 'Its favourite! Gone in a flash.';
    } else if (fav) line = `${cap(pron(w)[2])} favourite! Gone in a flash.`;
    else if (dish) line = 'You cooked it yourself, and every crumb is gone.';
    if (C.wish && C.wish.want === 'fed' && !fav && C.wish.icon !== 'ck_bisc') C.wish = null;      // not quite what it was dreaming of, but lovely all the same
    res = ckDone('fed', dish ? 3 : fav ? 2 : 1);
  }
  feel(C.P, fav ? 'love' : 'joy', fav ? 2 : 1.4); jump(C.P, fav ? 3 : 1);
  heartsAt(48, CK_Y - 44, fav ? 5 : 2);
  w.voice();
  if (fav) glints(48, CK_Y - 40, 6, 26);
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
  const x = Math.round(f.x - w / 2), y = Math.round(f.y - h / 2 + bob), left = f.eat ? Math.max(0, 3 - f.bites) / 3 : 1;
  if (!f.eat && !f.held && !f.fly) bigShadow(f.x, 121, 6, .14);
  if (left > 0) { const top = Math.round(h * (1 - left)); ctx.drawImage(c, 0, top, w, h - top, x, y + top, w, h - top); }
}

// ------------------------------------------------------------------ a game: back and forth
function ckHit(x, y) {
  const C = CK, T = C.toy;
  if (!T) return;
  const near = Math.hypot(x - T.x, y - T.y) < 17;
  if (T.s === 'held' && (near || ckOver(x, y))) { ckThrow(); return; }
  if (T.s === 'back' && near && T.k > .5) { T.run++; ckThrow(); return; }                       // caught it in the air
  if (T.s === 'back' && near) { T.early = G.t; }
}
function ckToyDrag(x, y) { const T = CK.toy; if (T && T.s === 'held' && Math.hypot(x - T.x, y - T.y) < 24) { T.flick = true; } }
function ckToyDrop() { const T = CK.toy; if (T && T.s === 'held' && T.flick) { T.flick = false; ckThrow(); } }
function ckThrow() {
  const C = CK, T = C.toy, F = BIG.j.face[C.w.face];
  T.a = [T.x, T.y]; T.b = [48 + (Math.random() - .5) * 10, CK_Y + F.top + 5]; T.s = 'up'; T.t = G.t; T.d = F.slow ? .7 : Math.max(.36, .5 - T.run * .012); T.h = 16; T.k = 0;
  C.P.look = 'up'; C.P.lookTill = G.t + T.d; feel(C.P, 'perk', T.d);
  if (T.run > 0) { ckNote(T.run - 1); toss({x: T.x, y: T.y, c: '#fff3b0', vy: -20, life: .4}); }
  rxSound('throw', {k: .5});
}
function ckToyTick() {
  const C = CK, T = C.toy;
  if (!T || T.s === 'held') return;
  T.k = Math.min(1, (G.t - T.t) / T.d);
  [T.x, T.y] = arc(T.a, T.b, T.k, T.h);
  if (T.k < 1) return;
  const slow = BIG.j.face[C.w.face].slow;
  if (T.s === 'up') {                                                          // it bops it straight back
    T.n++; C.did = 1;
    C.P.nod = -3; jump(C.P); feel(C.P, 'joy', .55); rxSound('bounce', {k: .8});
    if (T.n % 3 === 1) C.w.voice();
    if (T.n % 2 === 0) hearts.push({x: T.x, y: T.y - 8, t: G.t});
    T.a = [T.x, T.y]; T.b = [18 + Math.random() * 60, 110 + Math.random() * 6]; T.s = 'back'; T.t = G.t; T.d = (slow ? 1.7 : Math.max(.78, 1.25 - T.run * .03)); T.h = 24;
    const tr = ckTrust(C.w), best = tr.rally || 0;
    if (T.run >= 2) cuHint(T.run > best && best > 4 ? `${T.run} in a row! That’s a new best.` : `${T.run} in a row!`, 1.6);
    if (T.run > best) { tr.rally = T.run; if (T.run === best + 1 && best > 4) glints(48, 40, 6, 30); persist(); }
    if (T.n >= 5) {
      const r = ckDone('play');
      if (r) { save.tut.ck_play = 1; feel(C.P, 'love', 1.4); heartsAt(48, CK_Y - 48, 4); if (!r.best) cuHint(r.wished ? `Just what ${pron(C.w)[0]} was dreaming of! Keep going, if you like.` : 'What a game! Keep going, if you like.', 3); }
    }
  } else if (T.s === 'back') {                                                   // missed: it bounces, rolls, and waits for her
    T.s = 'roll'; T.a = [T.x, T.y]; T.b = [Math.max(16, Math.min(80, T.x + (Math.random() - .5) * 26)), 113]; T.t = G.t; T.d = .4; T.h = 7; rxSound('bounce', {k: .4});
    if (T.run >= 3) cuHint(`${T.run} in a row! Again?`, 3);
    T.run = 0;
  } else { T.s = 'held'; T.y = 113; C.touched = G.t - 1; }
}
function ckToyDraw(t) {
  const C = CK, T = C.toy;
  if (!T) return;
  const [w, h] = bigSize(T.pic), high = T.s === 'up' ? T.k : T.s === 'back' ? 1 - T.k : 0;
  bigShadow(T.x, 118 - high * 12, 5 - high * 2, .15);
  if (T.s === 'back' && T.k > .5) {                                             // now: a ring closes in on where it's coming down
    const k = (T.k - .5) / .5, r = Math.round(15 - k * 6);
    ctx.globalAlpha = .75; ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(Math.round(T.x), Math.round(T.y), r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
  }
  const spin = T.s === 'held' ? 0 : Math.floor(t * 12) % 4;
  ctx.save(); ctx.translate(Math.round(T.x), Math.round(T.y + (T.s === 'held' ? Math.sin(t * 3) : 0))); ctx.rotate(spin * Math.PI / 2); bigSprite(T.pic, -Math.floor(w / 2), -Math.floor(h / 2)); ctx.restore();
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
  dotRow(s.song, 48, CK_Y + BIG.j.face.owl.top - 10, i => { const k = G.t - (s.t + i * .8); return k >= 0 && k < .45 ? Math.round(Math.sin(k / .45 * Math.PI) * 2) : 0; }, 1);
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
