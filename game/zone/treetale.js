'use strict';
// What the tree does, and who tells her.
//
// The Everbloom's eggs aren't hers for the asking the minute the fox kit's home. First she
// hears about them, from somebody who was there: Pearl, in Bramblebrook, who went to school
// with Hazel. It's one of the things to do on her first look round the town (roam.js), and there's
// a "!" over Pearl till she's told it. Tap her, tap "The old tree?", and it's five short pages
// over a picture that tells it too: Hazel's first fox, half a jam tart, the whole tree lit up,
// and an egg in the roots. The last one is the tree as it is now, with the hollow glowing, so
// she knows where to tap when she gets home: "Show me the tree", and the marker's up. (Heard it
// later on, once she knows her way about? Then there's "Stay in town" too, and it goes up once
// she's done there.)
//
// Till then there's no nest under the tree, no "Egg" on anybody's screen, nothing glowing and
// nothing in the journal: they all ask taleHeard() (families.js). Closing the story before the
// last page is the same as not having heard it. A game that's had an egg already knows.
//
// save.fam.tale: 1 once she's heard it
// save.fam.trip: her first trip home to the tree, kept so it's still on next time she opens the
//                game: 1 she's on her way (till she's there, or goes somewhere else instead), 2 once
//                she's finished in town. save.fam.back: who the marker was up for before that
// Loaded after roam.js; shares the page's globals.

const TT = {on: null, sheet: -1, acc: 0};
const taleDue = () => !!save && !G.intro && !taleHeard() && FAM_KINDS.some(rescued) && nxReach('town');
const taleOpen = () => taleDue() && (!!leafS().wel || metFolk('mari'));                        // (she's been told there's a town)

// ------------------------------------------------------------------ what Pearl says
const TALE = [
  ['open', 'Sit down, dear, and I’ll tell you about that tree of yours. Hazel and I were nine. She’d just got her very first fox, and we had one jam tart between us.'],
  ['joy', 'Hazel gave the fox her half, right there under the branches. And the whole tree lit up! We thought we’d broken it.'],
  ['open', 'In the morning there was an egg in the roots. A red one. We told our teacher, and she sent us both home for fibbing.'],
  ['joy', 'And out came a fox. Not a chick. A fox kit, with a bit of shell on its head! After that it was bunnies, and owls, and nobody believed a word of it.'],
  ['joy', () => `Share a treat with a friend under the Everbloom, and it gives you an egg. ${bloomOf().shown < 1 ? 'It’s only a stump these days, but' : 'It’s been asleep a long time, but'} there’s a fox up there again. Go and look at those roots, dear.`],
];
const TALE_AT = {fox: [108, 171], rug: [62, 157], tart: [82, 170], nest: [74, 131]};
const TALE_KITS = [['fox', 'amber', 100, 156], ['bunny', 0, 54, 166], ['owl', 0, 122, 172], ['hedgehog', 0, 83, 178], ['otter', 0, 136, 152]];    // everybody who came after: a coat's name, or which one
const taleRnd = (i, n) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1;
// lights all over the branches, nearest the trunk first
const TALE_LIGHTS = Array.from({length: 34}, (_, i) => { const a = taleRnd(i, 1) * 6.283, r = Math.sqrt(taleRnd(i, 2)); return [Math.round(86 + Math.cos(a) * r * 78), Math.round(24 + Math.sin(a) * r * 34), r * 1.5 + taleRnd(i, 3) * .4, i % 3]; });

function taleArt() {                                                       // the tree grows at the ranch, so its pictures live there too
  famArt(Z); hxArt(Z);
  if (TT.sheet < 0) TT.sheet = SHEETS.push(zones.home.atlas) - 1;
  SHEETS[TT.sheet] = zones.home.atlas;                                     // (it's another one in the snow)
  zones.home.Z.everbloom.stages.forEach((s, i) => { Z.sprites['tt_' + i] = zones.home.Z.sprites[s.sprite].slice(0, 4).concat(TT.sheet); });
}
const TALE_ART = NEAR_ART + ' hearth closeup';
function taleStart() {
  if (MG || TT.on) return;
  if (!TALE_ART.split(' ').every(n => ART[n].state === 'ready')) { artWait(TALE_ART, taleStart, taleDue); return; }
  taleArt();
  PART.length = GLINTS.length = 0;
  TT.on = {page: 0, at: G.t, hop: {}, lit: 0};
  mgStart({k: 'tale', how: '', items: taleItems, under: taleUnder, fx: taleFx, tick: taleTick, tap: taleTap, abort: taleOver,
    cu: {w: 172, h: 222, bg: xmSnowy() ? 'ev_snow' : 'ev_dusk', place: 'A long time ago', panel: 200}});
  talePage(0);
}
function taleOver() { TT.on = null; PART.length = GLINTS.length = 0; }
function talePage(i) {
  const S = TT.on, [, line] = TALE[i], last = i === TALE.length - 1;
  S.page = i; S.at = G.t; S.said = 0;
  $('#cu-place').textContent = last ? 'Under your tree' : 'A long time ago';
  ckPanel({form: `<div class="evs"><img src="${facePic('pearl')}" alt=""><p>“${typeof line === 'function' ? line() : line}”</p></div>` +
    (last && !learning() ? `<div class="ttb"><button type="button" class="btn ghost" id="tt-stay">${G.zone === 'town' ? 'Stay in town' : 'In a bit'}</button><button type="button" class="btn" id="tt-next">Show me the tree</button></div>` : `<button type="button" class="btn" id="tt-next">${last ? 'Show me the tree' : 'Go on'}</button>`)});
  $('#cu-card').classList.add('evst');
  $('#tt-next').addEventListener('click', () => { if (TT.on !== S || S.page !== i || G.t - S.at < .35) return; if (last) taleDone(true); else talePage(i + 1); });
  if ($('#tt-stay')) $('#tt-stay').addEventListener('click', () => { if (TT.on === S && G.t - S.at >= .35) taleDone(); });
  rxSound('page', {k: .5});
  if (last && !taleHeard()) { Object.assign(famS(), {tale: 1, told: 0, trip: learning() ? 1 : welOn() ? 2 : 0}); if (learning()) { delete leafS().led; if (G.way && !G.way.who) G.way = null; } persist(); }        // she's heard it now (and the tree can say so itself, when she's home)
}
function taleDone(go) {
  mgEnd(); taleOver();
  if (go) treeGo();
  hearts.push({x: npc('pearl') ? npc('pearl').x : witch.x, y: (npc('pearl') || witch).y - 52, t: G.t + .3});
}

const FACE_PIC = {};
function facePic(k) {                                                      // the whole of somebody's portrait (roam.js's faceIcon is only their face)
  if (FACE_PIC[k]) return FACE_PIC[k];
  const [x, y, w, h] = PE.folk[k].portrait.joy, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = w * 2; c.height = h * 2; g.imageSmoothingEnabled = false; g.drawImage(peopleImg, x, y, w, h, 0, 0, w * 2, h * 2);
  return FACE_PIC[k] = c.toDataURL();
}

// ------------------------------------------------------------------ the picture
function taleTick(dt) {
  const S = TT.on, k = G.t - S.at;
  if (!S) return;
  const once = (n, t, f) => { if (S.said < n && k > t) { S.said = n; f(); } };
  if (S.page === 0) once(1, .7, () => { S.hop.fox = G.t; say1.yap(); });
  if (S.page === 1) {
    once(1, .15, () => rxSound('munch', {k: .5}));
    once(2, .6, () => { rxSound('shimmer', {k: .7}); S.hop.fox = G.t; });
    once(3, 1.5, () => { ckJingle('item'); heartsAt(TALE_AT.fox[0], TALE_AT.fox[1] - 22, 3); });
  }
  if (S.page === 2) once(1, .5, () => { rxSound('chime', {k: .6}); glints(TALE_AT.nest[0], TALE_AT.nest[1] - 12, 8, 11); });
  if (S.page === 3) {
    once(1, .35, () => { rxSound('crack', {k: .6}); for (let i = 0; i < 10; i++) toss({x: TALE_AT.nest[0] + (Math.random() - .5) * 12, y: TALE_AT.nest[1] - 13, vx: (Math.random() - .5) * 48, vy: -34 - Math.random() * 18, g: 110, life: .8, c: ['#fff6e2', '#e8cebe', '#e8744a'][i % 3]}); });
    once(2, .8, () => say1.yap());
    TALE_KITS.forEach((q, i) => once(3 + i, 2.4 + i * .45, () => { S.hop['k' + i] = G.t; ckNote(i + 1); }));
  }
  if (S.page === 4) once(1, .5, () => { rxSound('shimmer', {k: .6}); glints(TALE_AT.nest[0], TALE_AT.nest[1] - 10, 8, 12); });
  const want = S.page === 1 ? 1 : S.page > 1 && S.page < 4 ? .12 : 0;
  S.lit += (want - S.lit) * Math.min(1, dt * (S.page === 1 ? 1.4 : 3));
}
const taleHop = (S, k) => { const a = (G.t - (S.hop[k] ?? -9)) / .34; return a > 0 && a < 1 ? Math.round(Math.sin(a * Math.PI) * 4) : 0; };
function taleUnder() {
  const S = TT.on, day = S.page === 2 || S.page === 3;
  if (day) {                                                               // the morning after: no stars, and mist along the hedges
    const g = ctx.createLinearGradient(0, -90, 0, 90);
    [[0, '#9cc9ec'], [.55, '#c9dff0'], [.82, 'rgba(252,226,206,.94)'], [.93, 'rgba(255,220,190,.6)'], [1, 'rgba(255,224,196,0)']].forEach(([at, c]) => g.addColorStop(at, c));
    ctx.fillStyle = g; ctx.fillRect(-400, -400, 1200, 490);
  }
  const n = S.page === 4 ? bloomOf().shown : zones.home.Z.everbloom.stages.length - 1, r = Z.sprites['tt_' + n];
  sprite('tt_' + n, Math.round(86 - r[2] / 2), 121 - r[3]);
}
function taleItems(items) {
  const S = TT.on, k = G.t - S.at, A = TALE_AT, [nx, ny] = A.nest;
  const fox = (x, y, joy) => items.push([y, () => { footShadow(x, y, 10, 1.8, 0, .2); evePut(`coat_fox_red_${(G.t % 3.6) < .14 ? 'closed' : joy ? 'joy' : 'open'}`, x, y - taleHop(S, 'fox'), x > nx); }]);
  if (S.page < 2) {
    items.push([A.rug[1], () => nb('nb_rug', A.rug[0], A.rug[1])]);
    fox(A.fox[0], A.fox[1], S.page === 1);
    const im = giftImg('tart'), left = S.page ? 1 - Math.min(1, Math.max(0, k - .1) / .7) : 1;
    if (im && left > 0) items.push([A.tart[1], () => { const w = im.width, h = im.height, top = Math.round(h * (1 - left)); footShadow(A.tart[0], A.tart[1], w * .4, 1.4, 0, .2); ctx.drawImage(im, 0, top, w, h - top, Math.round(A.tart[0] - w / 2), A.tart[1] - h + top, w, h - top); }]);
    return;
  }
  items.push([ny - 1, () => sprite('eggnest_back', nx - 13, ny - 15)]);
  items.push([ny + .2, () => sprite('eggnest_front', nx - 13, ny - 12)]);
  if (S.page === 2) {
    const up = Math.min(1, Math.max(0, k - .25) / .5), rock = (G.t % 3) < .5 && k > 1.4 ? Math.round(Math.sin(G.t * 26)) : 0;
    items.push([ny, () => { ctx.save(); ctx.beginPath(); ctx.rect(nx - 20, ny - 40, 40, 34); ctx.clip(); sprite('egg_fox_red', nx - 7 + rock + (G.t - (S.hop.egg ?? -9) < .3 ? Math.round(Math.sin(G.t * 50)) : 0), ny - 22 + Math.round(12 * (1 - easeOutBack(up)))); ctx.restore(); }]);
    fox(A.fox[0] + 8, A.fox[1] - 6, k > .9);
  }
  if (S.page === 3) {
    items.push([ny, () => {
      if (k < .35) { sprite('egg_fox_red', nx - 7 + Math.round(Math.sin(G.t * 40)), ny - 22); return; }
      const up = Math.min(1, (k - .35) / .4), y = ny - 8 + Math.round((1 - easeOutBack(up)) * 8) - taleHop(S, 'kit'), r = Z.sprites.kit_fox_red_open, e = Z.sprites.egg_fox_red;
      evePut(`kit_fox_red_${(G.t % 3.1) < .14 ? 'closed' : 'joy'}`, nx, y);
      ctx.drawImage(sheetOf(e), e[0], e[1], 14, 6, nx - 7, y - r[3] - 1, 14, 6);
    }]);
    TALE_KITS.forEach(([kind, coat, x, y], i) => {
      const a = k - 2.4 - i * .45, id = coat || (coatsOf(kind)[i % 2] || {}).id;
      if (a < 0) return;
      items.push([y, () => { ctx.globalAlpha = Math.min(1, a * 5); footShadow(x, y, 7, 1.6, 0, .2); evePut(`kit_${kind}_${id}_${(G.t + i) % 3.4 < .14 ? 'closed' : 'joy'}`, x, y - taleHop(S, 'k' + i), x > 86); ctx.globalAlpha = 1; }]);
    });
  }
}
function taleFx(t) {
  const S = TT.on, k = t - S.at, [nx, ny] = TALE_AT.nest;
  cuTint(S.page < 2 ? '#a9a0d2' : S.page < 4 ? '#fff6ec' : '#c3b4dc');      // that night, the morning after, and now
  if (S.page === 2 || S.page === 3) cuGlow(nx, ny - 10, 30, .26 + .05 * Math.sin(t * 2.2), '255,206,150', true);
  if (S.page === 4) {                                                      // there: that's where to look
    cuGlow(nx, ny - 9, 34, (.5 + .12 * Math.sin(t * 2.4)) * Math.min(1, k / .8), '255,196,130', true);
    for (let i = 0; i < 4; i++) { const q = (t * .35 + i / 4) % 1; ctx.globalAlpha = Math.sin(q * Math.PI); dot(Math.round(nx - 9 + i * 6 + Math.sin(t + i * 2) * 3), Math.round(ny - 12 - q * 28), i % 2 ? '#ffe9a8' : '#ffc4da'); ctx.globalAlpha = 1; }
  }
  if (S.lit > .02 && S.page < 4) {
    cuGlow(86, 30, 92, .3 * S.lit, '255,214,170', true);
    for (const [x, y, wait, c] of TALE_LIGHTS) {
      const on = S.page === 1 ? Math.max(0, Math.min(1, (k - .6 - wait) * 4)) : S.lit;
      if (on <= 0) continue;
      const tw = .75 + .25 * Math.sin(t * 2.6 + x);
      cuGlow(x, y, 8, .42 * on * tw, ['255,206,110', '255,150,170', '255,226,160'][c]);
      ctx.globalAlpha = on; dot(x, y, '#fffbe6'); dot(x + 1, y, '#fffbe6'); dot(x, y + 1, '#ffe39a'); dot(x + 1, y + 1, '#ffe39a'); ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 16; i++) {                                         // blossom, coming down
      const q = (t * .13 + i * .377) % 1; ctx.globalAlpha = S.lit * Math.min(1, (1 - q) * 4);
      dot(Math.round(86 + (taleRnd(i, 5) - .5) * 150 + Math.sin(t + i) * 5), Math.round(40 + q * 128), ['#ffe8f0', '#fccde0', '#f0a8c8'][i % 3]); ctx.globalAlpha = 1;
    }
  }
  drawParts(); drawGlints();
}
// nothing to do here but listen, though anybody who's tapped says hello
function taleTap(x, y) {
  const S = TT.on, near = (p, r) => Math.hypot(x - p[0], y - (p[1] - 9)) < r, A = TALE_AT;
  if (S.page < 2 && near(A.fox, 15) || S.page === 2 && near([A.fox[0] + 8, A.fox[1] - 6], 15)) { S.hop.fox = G.t; say1.yap(); heartsAt(x, A.fox[1] - 24, 1); return; }
  if (S.page === 2 && near(A.nest, 14)) { S.hop.egg = G.t; rxSound('tick', {k: .8}); return; }
  if (S.page === 3) {
    if (near(A.nest, 13)) { S.hop.kit = G.t; say1.yap(); heartsAt(A.nest[0], A.nest[1] - 28, 1); return; }
    const i = TALE_KITS.findIndex(q => near([q[2], q[3]], 11));
    if (i >= 0) { S.hop['k' + i] = G.t; (say1[VOICE_OF[TALE_KITS[i][0]]] || say1.squeak)(); heartsAt(TALE_KITS[i][2], TALE_KITS[i][3] - 20, 1); return; }
  }
  if (y < 70 && S.page < 4) { rxSound('rustle', {k: .5}); for (let i = 0; i < 6; i++) toss({x: x + (Math.random() - .5) * 14, y: y + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 14, vy: 4, g: 14, life: 1.6, c: i % 2 ? '#fccde0' : '#fff0f6'}); }
}

// ------------------------------------------------------------------ on Pearl's card, and over her head
document.head.insertAdjacentHTML('beforeend', '<style>#talk-tale.gone, #talk-gift.gone { display: none; } .ttb { display: flex; gap: 10px; } .ttb .btn { flex: 1; padding-left: 8px; padding-right: 8px; white-space: nowrap; }</style>');
$('#talk-gift').insertAdjacentHTML('beforebegin', '<button id="talk-tale" class="btn gone">The old tree?</button>');
$('#talk-tale').addEventListener('click', () => { if (!G.talk) return; closeTalk(); taleStart(); });
const _openTalkTT = openTalk;
openTalk = function (n, said, mood) {
  const first = !friend(n.key).met;
  _openTalkTT(n, said, mood);
  const on = n.key === 'pearl' && taleDue();
  $('#talk-tale').classList.toggle('gone', !on);
  $('#talk-gift').classList.toggle('gone', on);                            // (one thing at a time: she can bring her a plum tomorrow)
  if (on && !first && !said && $('#talk-ask').classList.contains('gone')) $('#talk-line').textContent = 'There you are, dear. Has anybody told you about that tree of yours? No? Oh, you’d better sit down.';
};
const _folkMarkTT = folkMark;
folkMark = n => n.key === 'pearl' && taleDue() ? [ASK_MARK, ASK_PAL] : _folkMarkTT(n);

// ------------------------------------------------------------------ where to go: to Pearl, and then home to the tree
function taleIdea() {
  if (!taleOpen()) return null;
  return {key: 'tale', icon: faceIcon('pearl'), text: 'Ask Pearl about the old tree', zone: 'town', at: scheduled('pearl') ? folkSpot('pearl') : null,
    plain: 'Pearl’s Theo’s gran, in Bramblebrook. She went to school with Hazel, and she knows something about your tree. She’s out and about from seven till nine in the evening.'};
}
const _newIdeasTT = newIdeas;
newIdeas = function () { const out = _newIdeasTT(), o = taleIdea(); return o ? [o].concat(out) : out; };
const _pikaSeesTT = pikaSees;
pikaSees = function (o) {
  return o.key === 'tale' ? 'Two little girls and a fox, a long time ago. One of them’s got a rocking chair now.' : o.key === 'fam:treat' && !famS().eggs ? 'Something warm, down in the roots. It’s waiting for you.' : _pikaSeesTT(o);
};
// her very first treat under the tree, if it's there for the having
const treeIdea = () => save && save.fam && save.fam.tale && !save.fam.eggs && !save.fam.egg ? nxAll().find(o => o.key === 'fam:treat') || null : null;
function treeGo() {
  const F = famS(), o = treeIdea();
  if (!o) { F.trip = 0; persist(); return; }
  if (save.pika && save.pika.on && save.pika.who) F.back = save.pika.who;     // somebody's marker was up: it'll be back after
  F.trip = 1; delete leafS().led;
  goalSet(o); goalCard(o, 9, 'Under your tree', 'Something warm, down in the roots.');
}
const treeFar = () => G.zone === 'home' ? Math.hypot(witch.x - EGG_AT[0], witch.y - EGG_AT[1]) : 1e9;
const byTree = () => treeFar() < 60 && !witch.moving && !witch.path.length;      // stood there (not just on her way past)
// she's been, and had a look: that's what the marker was for. The egg'll keep, and it's on her leaf
function treeSeen() {
  TT.there = false;
  if (save.fam && save.fam.trip === 1) save.fam.trip = 0;
  if (G.way && G.way.key === 'fam:treat') goalOff(); else persist();
}
const _treatLeaveTT = treatLeave;
treatLeave = function () { _treatLeaveTT(); treeSeen(); };
const _ranchTickTT = ranchTick;
ranchTick = function (dt) {
  _ranchTickTT(dt);
  if (!save || G.intro || (TT.acc -= dt) > 0) return;
  TT.acc = .4;
  const F = save.fam;
  if (modal() || MG || G.fade) return;
  if (!G.way || G.way.key !== 'fam:treat') TT.there = false;
  else if (byTree()) TT.there = true;
  else if (TT.there && treeFar() > 110) treeSeen();                        // off again
  if (!F || !(F.trip || F.back)) return;
  if (F.trip === 2 && !welOn() && !prOwed()) { F.trip = 1; persist(); }
  if (F.trip === 1 && (byTree() || !treeIdea() && (F.eggs || F.egg))) { F.trip = 0; persist(); }      // there she is
  if (G.way || save.pika && save.pika.on) return;                          // (never instead of somebody who's waiting for her)
  if (F.trip === 1) { const o = treeIdea(); if (o) goalSet(o); return; }
  if (F.back && !F.trip) { const who = F.back; delete F.back; persist(); if (who === callNow()) callGoal(); }
};
// off somewhere else instead: then that's that, and it's on her leaf if she'd like it after all
function treeNot(key) {
  const F = save && save.fam;
  if (key === 'fam:treat') { if (F && F.tale && !F.eggs && !F.egg && F.trip !== 1) { F.trip = 1; persist(); } return; }       // (off her leaf, or the journal)
  if (!F || F.trip !== 1 || key === 'xmas' || learning()) return;             // (while it's all new, it comes back after)
  F.trip = 0; delete F.back; persist();
}
const _followTT = follow;
follow = function (s) { _followTT(s); treeNot(s.key); };
const _pointToTT = pointTo;
pointTo = function (p) { _pointToTT(p); treeNot('map'); };
$('#goal-x').addEventListener('click', () => { if (G.goalNow && G.goalNow.key === 'fam:treat') treeNot('x'); });
