// Everbloom on her Home Screen: kept on the phone so it plays without signal, brought up to
// date between visits and never during one, and how to put it there. Only where it's been
// built as an app (tools/app/build.py sets EB_APP); anywhere else this does nothing.
const APP = {v: window.EB_APP || '', on: !!window.EB_APP && 'serviceWorker' in navigator, files: 0, of: 0, kept: false, reg: null, ask: null, hid: 0, looked: 0};
const appHome = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const appApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const soon = (p, ms, or) => Promise.race([p, new Promise(ok => setTimeout(() => ok(or), ms))]);

// ------------------------------------------------------------------ up to date
// Before the game opens (game.js asks): if a newer one has come in since last time, it's
// changed over now, behind the loading screen.
async function appFresh() {
  if (!APP.on) return;
  try {
    const reg = await soon(navigator.serviceWorker.getRegistration(), 1200);
    if (reg && reg.waiting && navigator.serviceWorker.controller) await appChange(reg);
  } catch (e) {}
}
async function appChange(reg) {
  if (sessionStorage.getItem('everbloom.changed') === APP.v) return;       // (tried from this one already: play on)
  sessionStorage.setItem('everbloom.changed', APP.v);
  const over = new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', () => ok(true), {once: true}));
  reg.waiting.postMessage('go');
  if (await soon(over, 4000)) { location.reload(); await new Promise(() => {}); }
}
// Once the game's up: look for a new one, and get it (or the first one) in quietly
async function appStart() {
  if (!APP.on) return;
  const sw = navigator.serviceWorker;
  sw.addEventListener('message', e => { if (e.data && e.data.of) { APP.files = e.data.files; APP.of = e.data.of; appLine(); } });
  try {
    const reg = APP.reg = await sw.register('sw.js', {updateViaCache: 'none'});
    APP.looked = Date.now();
    await sw.ready;
    APP.kept = true; appLine();
    if (appHome && !save.tut.offline) appSay();
    if (!sw.controller) return;
  } catch (e) { console.warn('not kept on the phone:', e && e.message); }
}
// a word about it, once: not on her first morning, but when she knows her way about, and nobody else is talking
function appSay() {
  if (Store.asleep) return;
  if (howFar() < 3 || modal() || MG || CU.on || !lull(8)) { setTimeout(appSay, 1000); return; }
  save.tut.offline = 1; persist();
  toast('Everbloom’s all here now', 'It plays without signal, wherever you are.', 'heart');
}
document.addEventListener('visibilitychange', async () => {
  if (!APP.reg) return;
  if (document.hidden) { APP.hid = Date.now(); return; }
  const away = Date.now() - APP.hid;
  // she's been gone a good while, and a new one's in: change over as she comes back, unless she's in the middle of something
  if (APP.reg.waiting && away > 3e5 && !Store.asleep && !modal() && !MG) { persist(); await Store.flush(); await appChange(APP.reg); return; }
  if (Date.now() - APP.looked > 36e5) { APP.looked = Date.now(); APP.reg.update().catch(() => {}); }
});

// ------------------------------------------------------------------ putting it on the Home Screen
addEventListener('beforeinstallprompt', e => { e.preventDefault(); APP.ask = e; if (KP.page === 'main') openKeep(); });
addEventListener('appinstalled', () => { APP.ask = null; if (KP.page === 'install') closeKeep(); });
const appLineText = () => APP.kept ? 'Works without signal.' : APP.of ? `Getting ready to play without signal: ${Math.floor(100 * APP.files / APP.of)}%` : '';
function appLine() { const e = $('#app-line'); if (e) e.textContent = appLineText(); }
function appRow(el) {                                                       // in “Your game” (keep.js)
  if (!APP.on) return;
  el.innerHTML = (appHome ? '' : kpRow('install', 'ck_home', 'Put it on your Home Screen', 'Full screen, and it plays without signal.')) + `<p class="keepsay quiet" id="app-line"></p>`;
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
KP_DO.add = async () => { const a = APP.ask; APP.ask = null; try { a.prompt(); const r = await a.userChoice; if (r.outcome === 'accepted') { closeKeep(); return; } } catch (e) {} kpBack(); };
// A new game on an iPhone, in Safari: what's played there stays there, so it's said before she starts
function appTitle() { if (APP.on && appApple && !appHome) openInstall(true); }
