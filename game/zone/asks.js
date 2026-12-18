// Only when she asks.
//
// Tips: off unless she turns them on (Journal, Up next). The how-tos, the
// little pointing tips and the Up next nudges all stay quiet until then; the
// journal's Up next page and its arrow are always there when she wants an idea.
//
// The paw: a tap opens a little menu, Yuuki: dig or Pika: sniff. Each pup does
// her own job, and says so plainly when there's nothing about for it.

// ------------------------------------------------------------------ tips, on request
const tipsOn = () => !!(save && save.opts && save.opts.tips);
const _setHintAsk = setHint;
setHint = function (html, secs) { if (tipsOn()) _setHintAsk(html, secs); };
const _tipTickAsk = tipTick;
tipTick = function () {
  if (tipsOn()) { _tipTickAsk(); return; }
  if (tipNow) { show('#tip', false); tipNow = null; }
};
const _barTickAsk = barTick;
barTick = function (dt) { if (tipsOn()) _barTickAsk(dt); };

const _upNextHtmlAsk = upNextHtml;
upNextHtml = function () {
  const on = tipsOn();
  return _upNextHtmlAsk() +
    `<div class="need tips"><div style="flex: 1">Tips as you play<small>${on ? 'Little how-tos pop up as you go.' : 'Off. Turn them on for little how-tos as you go.'}</small></div>` +
    `<button class="btn sm${on ? '' : ' ghost'}" data-tips="1">${on ? 'On' : 'Off'}</button></div>`;
};
const _bindUpNextAsk = bindUpNext;
bindUpNext = function () {
  _bindUpNextAsk();
  const b = $('#sheet-body').querySelector('[data-tips]');
  if (b) b.addEventListener('click', () => {
    save.opts = save.opts || {};
    save.opts.tips = !save.opts.tips;
    if (!save.opts.tips) { hideHint(); G.nxBar = null; }
    else for (const k of Object.keys(save.tut)) if (k.startsWith('tip_')) delete save.tut[k];   // fresh: each one shows again, once
    persist();
    const top = $('#sheet-body').scrollTop; openJournal('next'); $('#sheet-body').scrollTop = top;
  });
};

// ------------------------------------------------------------------ the paw menu
const PAW = {open: false};
function pupFace(key) {
  const c = document.createElement('canvas'), f = petFrame(key, 'down_idle', 0);
  const g0 = f.getContext('2d'), d = g0.getImageData(0, 0, f.width, f.height).data;
  let x0 = f.width, y0 = f.height, x1 = 0, y1 = 0;
  for (let y = 0; y < f.height; y++) for (let x = 0; x < f.width; x++) if (d[(y * f.width + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(f, x0, y0, w, h, 0, 0, w, h);
  c.style.width = w * 2 + 'px'; c.style.height = h * 2 + 'px';
  return c;
}
function pawMenu(on) {
  const m = $('#pawmenu');
  if (on && !m.dataset.faces) {
    m.dataset.faces = 1;
    m.querySelector('[data-paw="dig"] .face').appendChild(pupFace('grey'));
    m.querySelector('[data-paw="sniff"] .face').appendChild(pupFace('blonde'));
  }
  PAW.open = on;
  show(m, on);
  $('#sniff').classList.toggle('on', on);
}
function pawOpen() {
  if (!save || G.intro || G.fade) return;
  if (PAW.open) { pawMenu(false); return; }
  if (G.busy || G.card || sheetOpen() || G.talk) return;
  pawMenu(true);
}
$('#sniff').removeEventListener('click', pawTap);
$('#sniff').addEventListener('click', pawOpen);
$('#pawmenu').querySelectorAll('[data-paw]').forEach(b => b.addEventListener('click', () => {
  pawMenu(false);
  if (b.dataset.paw === 'dig') yuukiAsk(); else pikaAsk();
}));
// a tap anywhere else puts it away (and does nothing else)
const _tapWorldAsk = tapWorld;
tapWorld = function (x, y) { if (PAW.open) { pawMenu(false); return; } _tapWorldAsk(x, y); };
for (const sel of ['#bag', '#journal']) $(sel).addEventListener('click', () => { if (PAW.open) pawMenu(false); });

const pawSay = (text, secs = 2.8) => bubble(text, witch.x, witch.y - 60, secs);
const lostNeeding = key => { const k = typeof lostHere === 'function' && lostHere(); return k && DOGS[k].pup === key ? k : null; };
const lostOther = key => { const k = typeof lostHere === 'function' && lostHere(); return k && DOGS[k].pup !== key ? k : null; };
// the pup asked for, up front and free to go: or a word on why not
function ready(key) {
  const name = key === 'grey' ? 'Yuuki' : 'Pika';
  if (G.busy || G.card || G.fade || G.intro) return false;
  if (onJob() || (pup.mode !== 'follow' && pup.mode !== 'ball')) { pawSay(`${name} is busy just now. Ask again in a moment.`, 2.4); return false; }
  if (!upFront(key)) { pawSay(`${name} is busy just now. Ask again in a moment.`, 2.4); return false; }
  if (pup.napping) { pawSay(`${name} is fast asleep.`, 2.4); return false; }
  save.tut.sniffed = 1;
  return true;
}
function yuukiAsk() {
  if (G.zone === 'cabin') { pawSay('Nothing to dig up in here. (Please don’t dig the rug.)'); return; }
  if (!ready('grey')) return;
  if (mineDig()) return;                                               // down the mine (mine.js)
  if (lostNeeding('grey') && dogPaw()) return;                         // a neighbour's dog, stuck fast (lostdogs.js)
  if (buriedToday() && yuukiDig()) return;
  if (lostOther('grey')) { pawSay(DOGS[lostOther('grey')].wrong, 4.2); return; }
  pup.happy = .8;
  pawSay(pupsOf().dug[G.zone] === dayKey() ? 'Yuuki has already dug up today’s treasure here. Nothing else nearby to dig.' : 'Nothing nearby for Yuuki to dig up.');
}
function pikaAsk() {
  if (G.zone === 'cabin') { callPika(); return; }
  if (!ready('blonde')) return;
  if (mineSniff()) return;                                             // the way down (mine.js)
  if ((Z.clues || []).some(c => !G.found.includes(c.id))) {             // the fox kit's clues, first time out
    const before = pup.mode;
    _pawSniff();
    if (pup.mode !== before) return;
  }
  if (lostNeeding('blonde') && dogPaw()) return;
  if (hiddenToday() && pikaSniff()) return;
  if (wildSniff()) return;                                               // someone in trouble nearby (wild.js)
  if (Z.farm && pikaFarm()) return;
  if (lostOther('blonde')) { pawSay(DOGS[lostOther('blonde')].wrong, 4.2); return; }
  pup.dir = 'side'; pupLook('side_snuffle');
  setTimeoutGame(() => { if (pup.act === 'side_snuffle') { pup.act = null; pup.happy = .8; } }, 1.4);
  pawSay(pupsOf().sniffed[G.zone] === dayKey() ? 'Pika has sniffed out everything here today. Nothing else nearby.' : 'Nothing nearby for Pika to sniff out.');
}
// at home: she noses over to a bed that wants something, if one does
function pikaFarm() {
  const want = save.beds.some((b, i) => b && isOpen(i) && ['ripe', 'thirsty'].includes(bedState(b)));
  if (!want) return false;
  pupFarmHint();
  return true;
}
