// Everbloom on her Home Screen: kept on the phone so it plays without signal, brought up to
// date as it opens (or when she says so), and how to put it there. Only where it's been
// built as an app (tools/app/build.py sets EB_APP); anywhere else this does nothing.
const APP = {v: window.EB_APP || '', on: !!window.EB_APP && 'serviceWorker' in navigator, files: 0, of: 0, got: 0, need: 0, heard: 0, kept: false, reg: null, ask: null, hid: 0, looked: 0, looking: false, fresh: false, news: false, later: false, busy: false, shown: -1e9};
const appHome = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const appApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const soon = (p, ms, or) => Promise.race([p, new Promise(ok => setTimeout(() => ok(or), ms))]);
const appKept = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; };
const CHANGED = 'everbloom.changed', APP_AT = 'everbloom.at', APP_LAST = 'everbloom.version';     // the version it was changing over from; where she was standing; the one she last played

// ------------------------------------------------------------------ up to date
// As the game opens (game.js asks), behind the loading screen: is there a newer one? Then it's
// downloaded there and then, the screen says so and how far it's got, and that's the one that opens.
// It never keeps her long: with no signal, or a slow one, she's in with the one she's got, and
// the new one carries on coming in behind.
const APP_LOOK = 2500, APP_STALL = 7000, APP_LONGEST = 30000;
if (APP.on) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.of) { Object.assign(APP, e.data); APP.heard = Date.now(); appLine(); } });
if (APP.on && appKept(CHANGED) && appKept(CHANGED) !== APP.v) { APP.fresh = true; appKept(CHANGED, null); }
// (it can change over between visits as well, with nobody looking: she's told all the same)
if (APP.on) try { const last = localStorage.getItem(APP_LAST); APP.news = last ? last !== APP.v : !!localStorage.getItem(SAVE_KEY); } catch (e) {}
if (APP.news) appBar('All up to date!');
function appBar(text, k) {                                                 // the loading screen's own line and bar (game.js), for as long as there's something to say
  clearInterval(loading.timer);
  loading.hold = k !== undefined;
  $('#ld-line').textContent = text; $('#loading').classList.add('up');
  if (loading.hold) $('#ld-fill').style.width = `${Math.max(4, 100 * k)}%`;
}
async function appFresh() {
  if (!APP.on || APP.fresh) return;                                        // (fresh: it's only just been changed over)
  const sw = navigator.serviceWorker;
  try {
    if (!sw.controller) return;                                            // (her first time: it's all just come)
    const reg = await soon(sw.getRegistration(), 1200);
    if (!reg || appKept(CHANGED) === APP.v) return;                        // (tried from this one already: play on)
    if (!reg.waiting && navigator.onLine !== false) {
      await soon(reg.update(), APP_LOOK);
      APP.looked = Date.now();
      if (reg.installing) await appGet(reg.installing);
    }
    if (reg.waiting) { appBar('Opening the update…', 1); await appChange(reg); }
  } catch (e) {}
  if (loading.hold) appBar('In we go…');
}
// it's coming in: say how far it's got, till it's in, or it's taking too long
async function appGet(sw) {
  const began = APP.heard = Date.now();
  APP.got = APP.need = 0;
  for (; sw.state === 'installing' && Date.now() - APP.heard < APP_STALL && Date.now() - began < APP_LONGEST; await new Promise(ok => setTimeout(ok, 80))) {
    const k = APP.need ? APP.got / APP.need : 0;
    appBar(`Downloading an update… ${Math.floor(100 * k)}%`, k);
  }
}
async function appChange(reg) {
  appKept(CHANGED, APP.v);
  const over = new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', () => ok(true), {once: true}));
  reg.waiting.postMessage('go');
  if (await soon(over, 4000)) { location.reload(); await new Promise(() => {}); }
}
// Once the game's up: keep it (the first time), and go on looking for a new one: now and then, and whenever she comes back to it
async function appStart() {
  if (!APP.on) return;
  try { localStorage.setItem(APP_LAST, APP.v); } catch (e) {}
  if (APP.fresh) appBack();
  if (APP.news) appWord(4, () => toast('Everbloom’s been updated', 'You’ve got the newest one, and your game’s just as you left it.', 'heart'));
  const sw = navigator.serviceWorker;
  try {
    const reg = APP.reg = await sw.register('sw.js', {updateViaCache: 'none'});
    APP.looked = Date.now();
    const watch = () => { appLine(); if (reg.installing) reg.installing.addEventListener('statechange', appLine); };
    reg.addEventListener('updatefound', watch); watch();
    setInterval(appNewTick, 1000);
    await sw.ready;
    APP.kept = true; appLine();
    if (appHome && !save.tut.offline) appWord(8, () => { save.tut.offline = 1; persist(); toast('Everbloom’s all here now', 'It plays without signal, wherever you are.', 'heart'); }, 3);
  } catch (e) { console.warn('not kept on the phone:', e && e.message); }
}
// a word about it, once: when she knows her way about (far), and nobody else is talking
function appWord(secs, say, far = 1) {
  if (Store.asleep) return;
  if (howFar() < far || modal() || MG || CU.on || speaking() || !lull(secs)) { setTimeout(() => appWord(secs, say, far), 1000); return; }
  say();
}
async function appLook() {
  if (!APP.reg || APP.looking) return;
  APP.looking = true; appLine();
  const ok = await soon(APP.reg.update().then(() => true, () => false), 8000, false);
  APP.looking = false; APP.looked = Date.now(); APP.none = !ok; appLine();
}
// Is this a good moment to change over? Not in the middle of anything, not down the mine (a floor isn't kept), and never with something unsaved
const appCan = () => !!APP.reg && !!APP.reg.waiting && !APP.busy && !Store.asleep && !!save && !SAVING.tries && !G.intro && !modal() && !MG && !CU.on && G.zone !== 'mine';
document.addEventListener('visibilitychange', () => {
  if (!APP.reg) return;
  if (document.hidden) { APP.hid = Date.now(); return; }
  if (Date.now() - APP.hid > 3e5 && appCan()) { appNow(); return; }         // she's been gone a good while, and it's in: change over as she comes back
  if (Date.now() - APP.looked > 6e4) appLook();
});
// she's said yes, or she's only just come back: put everything away, and open the new one where she was
async function appNow() {
  if (APP.busy || !APP.reg || !APP.reg.waiting) return;
  APP.busy = true; show('#newer', false); $('#updating').classList.remove('hide');
  appKept(APP_AT, JSON.stringify({z: G.zone, x: witch.x, y: witch.y, t: Date.now()}));
  persist(); await soon(Store.flush(), 3000);
  await appChange(APP.reg);
  APP.busy = false; APP.later = true; appKept(APP_AT, null); $('#updating').classList.add('hide');       // (it wouldn't, this time. it'll go in when she next opens the game)
}
function appBack() {
  let a; try { a = JSON.parse(appKept(APP_AT)); } catch (e) {}
  appKept(APP_AT, null);
  if (!a || a.z !== G.zone || Date.now() - a.t > 6e4) return;
  const f = nearestFree(a.x, a.y);
  if (!f) return;
  [witch.x, witch.y] = f; witch.path = []; witch.trail = [];
  for (const p of [pup, tag]) { const at = nearestFree(f[0] + (p === pup ? -16 : 16), f[1] + 4); if (at) { [p.x, p.y] = at; p.path = []; } }
  updateCamera(0, true);
}

// ------------------------------------------------------------------ one came in while she was playing: a small note, when it's quiet, and she can say when
document.head.insertAdjacentHTML('beforeend', `<style>
#newer { position: absolute; z-index: 24; top: calc(78px + var(--st)); left: 0; right: 0; width: fit-content; max-width: calc(100% - 20px); margin: 0 auto; display: flex; align-items: center; gap: 8px; padding: 6px 6px 6px 15px; border-radius: 999px; font: 500 14.5px/18px Nunito, system-ui, sans-serif; white-space: nowrap; }
#newer.hide { display: none; } body.hearts-on #newer { top: calc(106px + var(--st)); }
#newer .btn { min-height: 38px; padding: 3px 15px; font-size: 14.5px; }
#newer-x { width: 38px; height: 38px; margin-left: -4px; padding: 0; border: 0; background: none; color: var(--muted); font: 500 17px/1 Nunito, system-ui, sans-serif; cursor: pointer; }
#updating { position: absolute; inset: 0; z-index: 90; display: flex; align-items: center; justify-content: center; background: linear-gradient(#1a1733 0%, #262a4a 34%, #1f3a2c 74%, #172d22 100%); color: #fff6e8; font: 400 21px/28px 'Pixelify Sans', sans-serif; }
#updating.hide { display: none; }
</style>`);
stage.insertAdjacentHTML('beforeend', '<div id="newer" class="panel hide" role="status"><span>There’s an update</span><button id="newer-go" class="btn" type="button">Update</button><button id="newer-x" type="button" aria-label="Later">✕</button></div><div id="updating" class="hide" role="status">Updating Everbloom…</div>');
for (const id of ['#newer', '#updating']) $(id).addEventListener('pointerdown', e => e.stopPropagation());
$('#newer-go').addEventListener('click', () => { if (appCan()) appNow(); });
$('#newer-x').addEventListener('click', () => { APP.later = true; show('#newer', false); });          // (it goes in by itself next time she opens the game)
VOICES.push('newer'); WORDS.push('#newer');
function appNewTick() {
  if (document.hidden || Store.asleep) return;
  if (Date.now() - APP.looked > 6e5) { APP.looked = Date.now(); appLook(); }
  if (uiOn('#newer')) { if (!appCan() || G.t - APP.shown > 20) show('#newer', false); return; }
  if (APP.later || !appCan() || howFar() < 1 || G.t - APP.shown < 300 || speaking() || !lull(3)) return;
  APP.shown = G.t; show('#newer', true); rxSound('pop', {k: .4});
}

// ------------------------------------------------------------------ putting it on the Home Screen
addEventListener('beforeinstallprompt', e => { e.preventDefault(); APP.ask = e; if (KP.page === 'main') openKeep(); });
addEventListener('appinstalled', () => { APP.ask = null; if (KP.page === 'install') closeKeep(); });
const appLineText = () => APP.kept ? 'Works without signal.' : APP.of ? `Getting ready to play without signal: ${Math.floor(100 * APP.files / APP.of)}%` : '';
// the same page says how it stands with updates, and she can look for one there
const appUp = () => APP.reg.waiting ? ['There’s an update', 'Tap to open it. It only takes a moment.'] : APP.reg.installing ? ['Downloading an update…', APP.need ? `${Math.floor(100 * APP.got / APP.need)}%` : 'It won’t be long.']
  : APP.looking ? ['Look for an update', 'Looking…'] : ['Look for an update', APP.none ? 'Couldn’t look just now. Is there any signal?' : 'You’ve got the newest one.'];
function appLine() {
  const e = $('#app-line'), u = $('#app-up');
  if (e) e.textContent = appLineText();
  if (!u) return;
  const on = !!APP.reg && APP.kept && !kpTitle();
  if (!on) { u.innerHTML = ''; return; }
  const [t, small] = appUp();
  if (!u.firstChild) u.innerHTML = kpRow('update', 'heart', '<span id="app-up-t"></span>', '<span id="app-up-s"></span>');
  $('#app-up-t').textContent = t; $('#app-up-s').textContent = small;
}
function appRow(el) {                                                       // in “Your game” (keep.js)
  if (!APP.on) return;
  el.innerHTML = (appHome ? '' : kpRow('install', 'ck_home', 'Put it on your Home Screen', 'Full screen, and it plays without signal.')) + `<div id="app-up"></div><p class="keepsay quiet" id="app-line"></p>`;
  appLine();
}
const SHARE = '<svg viewBox="0 0 20 24" width="17" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 15V2M6 5.6 10 2l4 3.6M6.4 9H3v13h14V9h-3.4"/></svg>';
function openInstall(first) {
  const has = !first && !!keepHome(save), li = t => `<li><span>${t}</span></li>`;
  const steps = APP.ask ? '' : appApple
    ? li(`Tap <b>Share</b> ${SHARE}. If you can’t see it, it’s behind the <b>•••</b> button.`) + li('Choose <b>Add to Home Screen</b>, then <b>Add</b>.') +
      li(has ? 'Open Everbloom from there, tap <b>I already have a game</b>, and paste.' : 'Open Everbloom from there.')
    : li('Open your browser’s menu.') + li('Choose <b>Install</b> or <b>Add to Home Screen</b>.');
  kpShow('install', first ? 'Everbloom on your Home Screen' : 'Put it on your Home Screen',
    `<div class="appcard"><img src="app/home-180.png" width="84" height="84" alt=""><p class="body">It opens like any other game, fills the whole screen and plays without signal.${first ? ' Best done before you start.' : ''}</p></div>` +
    (has && appApple ? `<p class="body">An iPhone keeps the two apart, so take your game with you: copy it first.</p><button type="button" class="btn wide" data-kp="copy">Copy my game</button><p class="keepsay" id="keep-say" role="status"></p>` : '') +
    (steps ? `<ol class="steps">${steps}</ol>` : '') +
    `<div class="row">${first ? '<button type="button" class="btn ghost" data-kp="here">Play here for now</button>' : '<button type="button" class="btn ghost" data-kp="back">Back</button>'}${APP.ask ? '<button type="button" class="btn" data-kp="add">Add it</button>' : ''}</div>`);
  if (has && appApple && !KP.code) keepCode(true).then(c => { KP.code = c; }, () => {});
}
KP_DO.install = () => { KP.code = ''; openInstall(); };
KP_DO.here = () => closeKeep();
KP_DO.update = () => { if (!APP.reg || APP.reg.installing) return; if (!APP.reg.waiting) { appLook(); return; } if (SAVING.tries || G.zone === 'mine') { kpSay(SAVING.tries ? 'Your game hasn’t saved yet. Try again once it has.' : 'Best once you’re out of the mine.'); return; } closeKeep(); appNow(); };
KP_DO.add = async () => { const a = APP.ask; APP.ask = null; try { a.prompt(); const r = await a.userChoice; if (r.outcome === 'accepted') { closeKeep(); return; } } catch (e) {} kpBack(); };
// A new game on an iPhone, in Safari: what's played there stays there, so it's said before she starts
function appTitle() { if (APP.on && appApple && !appHome) openInstall(true); }
