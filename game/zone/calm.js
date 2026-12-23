'use strict';
// Settling in. She's only just got here, so the valley doesn't all talk at once.
//
// One thing at a time, and a good bit of quiet in between. On her first morning there's
// a marker, some paw prints, and one small somebody snoring at the end of them. He asks
// her one thing. She walks there. That's all, till the fox kit's home. Everything else
// (the bag, the map, the paw, the journal, the little things to do, most of the wildlife)
// turns up a piece at a time, once there's a use for it.
//
// howFar(): how far along she is
//   0  just got here, nobody met       2  the fox kit's home, and there's a valley to look round
//   1  off to find her first friend    3  she's met the town (roam.js), or two friends are home: she knows her way about
// lull(secs): nothing has said anything for that long. Whatever isn't an answer to
// something she's just done asks this first (lessons.js, leafpost.js, upnext.js).
//
// save.hud: the buttons along the bottom she's been given so far
// Loaded after keys.js; shares the page's globals.

const CALM = {last: 0, acc: 0, gave: -99};
function howFar() {
  if (!save) return 3;
  const n = save.rescued.length;
  return n > 1 || n && save.leaf && (save.leaf.wel === 2 || PATH.filter(pathDone).length > 1) ? 3 : n ? 2 : dmAwake() ? 1 : 0;
}
// ------------------------------------------------------------------ the quiet in between
const VOICES = ['toast', 'title', 'bubble', 'tip', 'vision', 'goal', 'leafnote', 'gift', 'talk', 'dm', 'loot', 'pres', 'map', 'sheet', 'hintbar', 'pawmenu', 'closeup', 'iteminfo'];
const speaking = () => VOICES.some(k => uiOn('#' + k)) || G.dmCard || G.dmScene || G.scene || VS.on || MG || CU.on || !!LEAF.fall || !!LEAF.run;
const lull = secs => G.t - Math.max(CALM.last, G.enteredAt || 0) >= secs;
// how long it's left between one word of advice and the next
const lessonGap = () => howFar() < 3 ? 16 : 10;

// ------------------------------------------------------------------ the first thread: outside, and there's somebody snoring
function firstThread() {
  if (howFar() || G.zone !== 'home' || G.way || G.busy || G.fade || modal() || !lull(1.6)) return;
  const o = rescueIdea();
  if (o && o.key === 'wake') goalSet(o);
}
const _dmWokenCM = dmWoken;
dmWoken = function () { if (G.way && G.way.key === 'wake') { G.way = null; } _dmWokenCM(); };
LESSONS.splice(1, 0, {k: 'snore', pic: 'dm_curl', t: 'Is somebody snoring?', say: 'Follow the gold paw prints, and see.', at: herHead, secs: 8,
  when: () => !dmAwake() && G.zone === 'home' && !!G.way && G.way.key === 'wake' && idleFor(.4), done: () => dmAwake()});
// which lessons can wait till she's a bit further on (the rest wait till two friends are home)
const EARLY = {walk: 0, door: 0, snore: 0, leaf: 1, help: 1, run: 2, map: 2, pika: 2, bag: 2, journal: 2, pick: 2, plant: 2, care: 2, ball: 2, mail: 2};
// and with a marker up, only if she's stopped to look about: she's on her way somewhere
const lessonDue = L => howFar() >= (EARLY[L.k] ?? 3) && (L.k in EARLY || L.quick || !G.way || idleFor(4));

// ------------------------------------------------------------------ the buttons: one at a time, as there's a use for them
const HUD_ALL = ['bag', 'sniff', 'mapbtn', 'journal'];
document.head.insertAdjacentHTML('beforeend', `<style>
#bar .round.yet { display: none; }
#bar.few { justify-content: center; gap: 26px; }
@keyframes hudpop { 0% { transform: translateY(26px) scale(.6); opacity: 0; } 60% { transform: translateY(-4px) scale(1.06); opacity: 1; } 100% { transform: none; } }
#bar .round.pop { animation: hudpop .55s ease-out; }
#title span:empty { display: none; }
</style>`);
function hudOf() {
  if (!save.hud) {
    const T = save.tut || {};
    save.hud = howFar() > 2 ? HUD_ALL.slice() : HUD_ALL.filter(k => ({bag: T.bagged, sniff: save.pika && save.pika.asked, mapbtn: T.mapped, journal: T.journal})[k]);    // a game from before: whatever she's used already
  }
  return save.hud;
}
function hudGive(k) {
  const H = hudOf();
  if (H.includes(k)) return;
  H.push(k); CALM.gave = G.t;
  persist(); hudShow(k);
}
function hudShow(pop) {
  const H = save && !G.intro ? hudOf() : [];
  let n = $('#leaf').classList.contains('gone') ? 0 : 1;
  for (const k of HUD_ALL) {
    const e = $('#' + k), on = H.includes(k);
    e.classList.toggle('yet', !on);
    if (on) n++;
    if (on && k === pop) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
  }
  $('#bar').classList.toggle('few', n < 4);
}
const bagHas = () => Object.values(save.bag || {}).some(n => n > 0);
function hudTick() {
  if (!save || G.intro) return;
  const H = hudOf(), lv = howFar();
  if (!H.includes('bag') && bagHas()) { hudGive('bag'); return; }          // there's something in it
  if (lv > 1 && H.length < HUD_ALL.length && !G.busy && !G.fade && !modal() && !MG && !G.scene && G.t - CALM.gave > (lv > 2 ? 5 : 14) && lull(lv > 2 ? 2 : 4)) {
    const k = !H.includes('mapbtn') ? 'mapbtn' : !H.includes('sniff') ? 'sniff' : lv > 2 ? HUD_ALL.find(k => !H.includes(k)) : null;
    if (k) { hudGive(k); if (sfxOn()) FX.tick(); return; }
  }
  hudShow();
}
const _gainCM = gain;
gain = function (...a) { const r = _gainCM(...a); if (save && !G.intro && !hudOf().includes('bag') && bagHas()) hudGive('bag'); return r; };    // (before anything flies into it)

const _ranchTickCM = ranchTick;
ranchTick = function (dt) {
  if (speaking()) CALM.last = G.t;
  _ranchTickCM(dt);
  if ((CALM.acc -= dt) > 0) return;
  CALM.acc = .25;
  if (!save || G.intro) return;
  firstThread(); hudTick();
};

// ------------------------------------------------------------------ the pups and everybody else, on their best behaviour
const _canGoofCM = canGoof, _canZoomCM = canZoom, _asideCM = aside;
canGoof = () => howFar() > 1 && _canGoofCM();
canZoom = () => howFar() > 1 && _canZoomCM();
aside = function (...a) { return howFar() > 1 && _asideCM(...a); };
// how much of what lives in a place is out and about
const lifeRoom = n => { const lv = howFar(); return lv > 2 ? n : lv > 1 ? Math.ceil(n / 2) : Math.min(1, n); };
