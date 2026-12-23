// Writing a name on a phone: the game's own keys, along the bottom of the screen. The
// phone's keyboard comes up a different way in every place Everbloom can be opened (over
// the page, or making it shorter, or pushing it up), and any of them could take the card
// she's writing on out of sight. These never move anything but that card, and only as far
// as it takes to keep all of it showing. With a real keyboard (a computer) the box is an
// ordinary one; a keyboard joined to a phone or tablet works with these too.
const KEYS = {el: null, up: true, held: 0, x: ''};
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', '^zxcvbnm<', '’- !'];         // ^ capitals, < rub out, ! done
const keysOwn = () => matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(any-pointer: fine)').matches);

// the box for a name: where it's the game's keys, the phone's keyboard is never asked for
function nameLine(id, ph) {
  const own = keysOwn();
  return `<div class="nameline${own ? ' own' : ''}"><input id="${id}" maxlength="12" enterkeyhint="done" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="${ph}" aria-label="${ph}"${own ? ' readonly inputmode="none" tabindex="-1"' : ''}><i></i></div>`;
}
// somebody tapped "That's his name" with nothing in it
function nameAsk(el) {
  el.placeholder = 'Tap a name, or type one';
  if (el.readOnly) keysOpen(el); else el.focus();
}

const KEY_ART = {                                                          // drawn a pixel at a time, like everything else
  '^': ['....#....', '...###...', '..#####..', '.#######.', '#########', '...###...', '...###...', '...###...'],
  '<': ['....########', '...#########', '..###.##.###', '.#####..####', '#######.####', '.#####..####', '..###.##.###', '...#########', '....########'],
};
KEY_ART['<'][4] = '######..####';
const keyArt = k => { const a = KEY_ART[k], w = a[0].length; return `<svg viewBox="0 0 ${w} ${a.length}" width="${w * 2}" height="${a.length * 2}" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${a.flatMap((r, y) => [...r].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/></svg>`; };
const KEY_SAY = {'^': 'Capitals', '<': 'Rub out', ' ': 'Space', '!': 'Done', '’': 'Apostrophe', '-': 'Dash'};
document.head.insertAdjacentHTML('beforeend', `<style>
.nameline { position: relative; }
.nameline.own { cursor: text; }
.nameline.own input { pointer-events: none; -webkit-user-select: none; user-select: none; caret-color: transparent; }
.nameline i { display: none; position: absolute; top: 50%; left: 14px; width: 2px; height: 22px; margin-top: -11px; background: var(--rose); animation: caret 1.1s steps(1) infinite; }
.nameline.on i { display: block; } .nameline.on input { border-color: var(--rose); }
@keyframes caret { 55%, 100% { opacity: 0; } }
#keys { position: absolute; left: 0; right: 0; bottom: 0; z-index: 70; padding: 11px 5px calc(12px + var(--sb)); background: #ead9c6; border-top: 2px solid var(--line); border-radius: 18px 18px 0 0; box-shadow: 0 -3px 0 rgba(39, 38, 45, .35); transition: translate .2s ease-out; touch-action: none; user-select: none; -webkit-user-select: none; }
#keys.hide { opacity: 1; translate: 0 105%; visibility: hidden; transition: translate .2s ease-in, visibility 0s .2s; }
#keys div { display: flex; justify-content: center; max-width: 500px; margin: 0 auto; }
#keys button { flex: 1 1 0; max-width: 50px; height: 52px; padding: 0 2.5px 7px; border: 0; background: none; color: var(--ink); font: 600 20px/1 Nunito, system-ui, sans-serif; touch-action: none; cursor: pointer; }   /* (the whole of its patch counts, gaps and all) */
#keys button span { display: flex; align-items: center; justify-content: center; height: 100%; background: var(--well); border: 2px solid var(--line); border-radius: 10px; box-shadow: 1px 2px 0 var(--line); }
#keys button.down span { translate: 1px 2px; box-shadow: none; background: #f9ccd2; }
#keys button.wide { flex-grow: 1.45; max-width: 74px; } #keys button.wide span { background: #f3e6d6; }
#keys button.wide.on span { background: #f9ccd2; }
#keys button.space { flex-grow: 5; max-width: 260px; font-size: 14px; } #keys button.space span { color: var(--muted); }
#keys button.done { flex-grow: 2.4; max-width: 124px; font-size: 16px; } #keys button.done span { background: #f9ccd2; color: #5b3640; }
</style>`);
stage.insertAdjacentHTML('beforeend', `<div id="keys" class="hide" role="group" aria-label="Letters">${KEY_ROWS.map(r => `<div>${[...r].map(k =>
  `<button type="button" tabindex="-1" data-key="${k}" class="${{'^': 'wide', '<': 'wide', ' ': 'space', '!': 'done'}[k] || ''}"${KEY_SAY[k] ? ` aria-label="${KEY_SAY[k]}"` : ''}><span>${KEY_ART[k] ? keyArt(k) : {' ': 'space', '!': 'Done'}[k] || k}</span></button>`).join('')}</div>`).join('')}</div>`);

function keysOpen(el) {
  if (KEYS.el === el) return;
  if (KEYS.el) keysClose();
  KEYS.el = el; KEYS.card = el.closest('#dm, #cu-panel');
  el.parentNode.classList.add('on');
  show('#keys', true);
  keysLook(); keysLift();
  clearInterval(KEYS.watch);
  KEYS.watch = setInterval(() => { if (!KEYS.el.isConnected || KEYS.card.closest('.hide')) keysClose(); }, 120);     // the card's moved on without them
}
function keysClose() {
  if (!KEYS.el) return;
  clearInterval(KEYS.watch); keysUp();
  KEYS.el.parentNode && KEYS.el.parentNode.classList.remove('on');
  KEYS.card.style.translate = '';
  KEYS.el = KEYS.card = null;
  show('#keys', false);
}
// up just far enough that the bottom of the card, button and all, is above the keys
function keysLift() {
  if (!KEYS.el) return;
  const c = KEYS.card, was = c.style.translate; let y = 0;
  for (let n = c; n && n !== stage; n = n.offsetParent) y += n.offsetTop;    // (where it lies when it hasn't been moved)
  const over = y + c.offsetHeight + 10 - $('#keys').offsetTop, to = over > 0 ? `0 ${-Math.round(over)}px` : '';
  if (to !== was) c.style.translate = to;
}
addEventListener('resize', () => setTimeout(keysLift, 0));
// the capitals, and the little line she's writing at
const keysAuto = () => { KEYS.up = !KEYS.el.value || /[ -]$/.test(KEYS.el.value); };
function keysLook(auto = true) {
  const el = KEYS.el; if (!el) return;
  if (auto) keysAuto();
  for (const b of $('#keys').querySelectorAll('[data-key]')) if (/[a-z]/.test(b.dataset.key)) b.firstChild.textContent = KEYS.up ? b.dataset.key.toUpperCase() : b.dataset.key;
  $('#keys [data-key="^"]').classList.toggle('on', KEYS.up);
  const cs = getComputedStyle(el), g = KEYS.ruler = KEYS.ruler || document.createElement('canvas').getContext('2d');
  g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  el.nextElementSibling.style.left = 14 + g.measureText(el.value).width + 'px';
}
function keysType(k) {
  const el = KEYS.el; if (!el) return;
  if (k === '!') { nameDone(el); return; }
  if (k === '^') { KEYS.up = !KEYS.up; keysLook(false); return; }
  if (k === '<') el.value = [...el.value].slice(0, -1).join('');
  else if (el.value.length < 12 && !(k === ' ' && (!el.value || el.value.endsWith(' ')))) el.value += KEYS.up ? k.toUpperCase() : k;
  if (sfxOn()) SND.tone({f: SND.midi(k === '<' ? 67 : [72, 74, 76, 79, 81][k.charCodeAt(0) % 5]), d: .09, peak: .03});
  keysLook();
}
// Done, or Enter: the same as the button under the box
function nameDone(el) { const b = el.closest('#dm') ? $('#dm-btns').lastElementChild : $('#ck-named'); if (b) b.click(); }

function keysUp() { clearTimeout(KEYS.held); for (const b of $('#keys').querySelectorAll('.down')) b.classList.remove('down'); }
$('#keys').addEventListener('pointerdown', e => {
  e.stopPropagation(); e.preventDefault();
  const b = e.target.closest('[data-key]'); if (!b || !KEYS.el) return;
  keysUp(); b.classList.add('down');
  if (b.dataset.key === '!') return;                                       // (on the way up, so the tap doesn't land on what comes next)
  keysType(b.dataset.key);
  if (b.dataset.key === '<') KEYS.held = setTimeout(function more() { keysType('<'); KEYS.held = setTimeout(more, 90); }, 420);
});
for (const n of ['pointermove', 'pointerup', 'pointercancel']) $('#keys').addEventListener(n, e => { e.stopPropagation(); if (n !== 'pointermove') keysUp(); });
$('#keys').addEventListener('click', e => {                                 // Done; and any key, for somebody using it by voice
  const b = e.target.closest('[data-key]'); if (!b) return;
  if (b.dataset.key === '!' || (e.detail === 0 && !e.pointerType)) keysType(b.dataset.key);
});
document.addEventListener('click', e => {
  const line = e.target.closest && e.target.closest('.nameline.own');
  if (line) keysOpen(line.firstElementChild);
  else if (KEYS.el && e.target.closest && e.target.closest('.namebox .chip')) keysLook();         // one of the ideas: it's in the box now
});
document.addEventListener('pointerdown', e => {                             // anywhere else puts them away
  if (KEYS.el && !e.target.closest('#keys, .namebox, #dm, #cu-extra')) keysClose();
}, true);
document.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (KEYS.el) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') keysClose();
    else if (e.key === 'Enter') keysType('!');
    else if (e.key === 'Backspace') keysType('<');
    else if (e.key.length === 1 && /[\p{L} '’-]/u.test(e.key)) { KEYS.up = false; keysType(e.key === '\'' ? '’' : e.key); }
    else return;
    e.preventDefault(); return;
  }
  if (e.key !== 'Enter' || !e.target.closest || !e.target.closest('.namebox input')) return;
  e.preventDefault(); nameDone(e.target);
});
