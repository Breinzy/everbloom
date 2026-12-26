// Her game, to keep or to take with her: a file (everything, photos too), or some text to
// paste, that any other Everbloom can open: another phone, the one on her Home Screen, or an
// app one day. What's in them is written down in SAVE_FORMAT.md. From the journal, and from
// the title screen of a game that hasn't started yet.
const KP = {page: null, text: '', code: '', got: null, up: null};
const KP_KIND = 'everbloom-save', KP_FORMAT = 1, KP_CODE = 'EVERBLOOM1';

// ------------------------------------------------------------------ what goes in it
const CRC = Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
function crc32(bytes) { let c = ~0; for (const b of bytes) c = CRC[(c ^ b) & 255] ^ c >>> 8; return (~c >>> 0).toString(16).padStart(8, '0'); }
const utf8 = s => new TextEncoder().encode(s);
function b64(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); }
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const through = async (bytes, by) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(by)).arrayBuffer());

function keepData(photos) {
  const d = {save};
  try { const l = JSON.parse(localStorage.getItem(STORE)); if (l && l.style) d.look = l; } catch (e) {}
  try { const m = localStorage.getItem(SOUND_KEY); if (m) d.sound = m; } catch (e) {}
  if (photos) { const p = Store.photosHere(); if (Object.keys(p).length) d.photos = p; }
  return JSON.stringify(d);
}
function keepFile() {
  const data = keepData(true);
  return JSON.stringify({kind: KP_KIND, format: KP_FORMAT, made: new Date(realNow()).toISOString(), about: keepSay(save), crc32: crc32(utf8(data)), data}, null, 1);
}
async function keepCode(photos) {
  const bytes = utf8(keepData(photos)), sum = crc32(bytes);
  if (typeof CompressionStream !== 'function') return `${KP_CODE}r.${sum}.${b64(bytes)}`;
  return `${KP_CODE}z.${sum}.${b64(await through(bytes, new CompressionStream('deflate')))}`;
}

// ------------------------------------------------------------------ reading one back
// Answers {save, look, sound, photos}, or throws a sentence to say.
async function readKept(text) {
  text = String(text).replace(/^\uFEFF/, '').trim();
  if (!text) throw 'There’s nothing in it yet.';
  let data, sum;
  if (text[0] === '{') {
    let o; try { o = JSON.parse(text); } catch (e) { throw 'Some of that file is missing. Try keeping a fresh copy.'; }
    if (o.kind !== KP_KIND || typeof o.data !== 'string') throw 'That isn’t an Everbloom game.';
    if (o.format > KP_FORMAT) throw 'That’s from a newer Everbloom than this one. Close this and open it again to get the new one, then try once more.';
    data = o.data; sum = o.crc32;
  } else {
    const m = text.replace(/\s+/g, '').match(/EVERBLOOM(\d+)([rz])\.([0-9a-f]{8})\.([A-Za-z0-9+/=]+)/);
    if (!m) throw /EVERBLOOM/.test(text) ? 'Some of that text is missing. Copy all of it, and try again.' : 'That isn’t an Everbloom game. The text starts with EVERBLOOM.';
    if (+m[1] > KP_FORMAT) throw 'That’s from a newer Everbloom than this one. Close this and open it again to get the new one, then try once more.';
    if (m[2] === 'z' && typeof DecompressionStream !== 'function') throw 'This phone can’t open the text kind. The file will work.';
    try {
      let b = unb64(m[4]);
      if (m[2] === 'z') b = await through(b, new DecompressionStream('deflate'));
      data = new TextDecoder().decode(b); sum = m[3];
    } catch (e) { throw 'Some of that text is missing. Copy all of it, and try again.'; }
  }
  if (crc32(utf8(data)) !== sum) throw 'Something in that copy has changed since it was made, so it can’t be trusted. Try keeping a fresh one.';
  let d; try { d = JSON.parse(data); } catch (e) { throw 'That copy is damaged.'; }
  return keepCheck(d);
}
// Only what a game can have in it, of the kind it should be. Names are only ever words.
function keepCheck(d) {
  const j = Store.judge(JSON.stringify(d && d.save || null));
  if (j.state === 'newer') throw 'That’s from a newer Everbloom than this one. Close this and open it again to get the new one, then try once more.';
  if (j.state !== 'ok') throw 'There’s no game in that copy.';
  const words = v => typeof v === 'string' ? v.replace(/[<>]/g, '') : Array.isArray(v) ? v.map(words) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== '__proto__').map(([k, x]) => [k.replace(/[<>"]/g, ''), words(x)])) : v;
  const s = words(j.game), plain = freshSave();
  for (const k in plain) if (k !== 'v' && (s[k] === undefined || s[k] === null || Array.isArray(s[k]) !== Array.isArray(plain[k]) || typeof s[k] !== typeof plain[k])) s[k] = plain[k];
  s.beds = plain.beds.map((_, i) => { const b = s.beds[i]; return b && typeof b === 'object' && CROPS[b.crop] ? b : null; });
  for (const k in s.bag) if (!ITEMS[k] || !(s.bag[k] > 0)) delete s.bag[k];
  s.met = s.met.filter(k => typeof k === 'string'); s.rescued = s.rescued.filter(k => typeof k === 'string');
  if (!ZONE_IDS.includes(s.zone) && s.zone !== 'mine') s.zone = 'home';
  if (s.clock !== undefined && !Number.isFinite(s.clock)) delete s.clock;
  if (s.coins !== undefined && !Number.isFinite(s.coins)) s.coins = 0;
  const out = {save: s}, l = d.look && words(d.look);
  if (l && typeof l === 'object' && l.style) out.look = l;
  if (['all', 'sounds', 'off'].includes(d.sound)) out.sound = d.sound;
  out.photos = {};
  for (const [n, u] of Object.entries(d.photos || {})) if (/^\d{1,2}$/.test(n) && +n < 24 && typeof u === 'string' && u.length < 4e5 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(u)) out.photos[n] = u;
  return out;
}
const keepHome = s => (s.rescued || []).length + Object.values(s.dogs || {}).filter(d => d === 'home').length + (s.brook && s.brook.pup === 'home' ? 1 : 0);
function keepSay(s) {
  const n = keepHome(s), f = (s.eve || {}).n || 0, l = [n ? `${n} friend${n > 1 ? 's' : ''} home` : 'Just started'];
  if (f) l.push(`${f} evening${f > 1 ? 's' : ''} by the fire`);
  if (s.coins) l.push(`${s.coins} coins`);
  return l.join(', ');
}
function keepWhen(at) {
  if (!at) return '';
  const d = new Date(at), time = d.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
  if (d.toDateString() === new Date(realNow()).toDateString()) return `Saved today at ${time}`;
  return `Saved ${d.toLocaleDateString([], {weekday: 'short', day: 'numeric', month: 'short'})}, ${time}`;
}

// ------------------------------------------------------------------ the card
const kpTitle = () => !!$('#loading') && !$('#loading').classList.contains('out');       // still on the title screen
const kpRow = (act, icon, t, small, more = '') => `<button type="button" class="need tap" data-kp="${act}"${more}><span class="kpi">${fitImg(icon, 38, 34)}</span><div style="flex: 1; text-align: left">${t}<small>${small}</small></div><span class="go">›</span></button>`;
function kpShow(page, title, html) {
  KP.page = page;
  $('#keep-t').textContent = title; $('#keep-b').innerHTML = html; $('#keep-b').scrollTop = 0;
  $('#keep').classList.remove('hide'); $('#keep').classList.toggle('typing', page === 'bring');
}
function closeKeep() { KP.page = null; KP.got = null; $('#keep').classList.add('hide'); if (TYPING === $('#keep')) { TYPING = null; fit(); } }
function openKeep() {
  const n = keepHome(save), more = !!window.claude && !KP.dl;                 // (in a frame that may not hand out files)
  persist();
  kpShow('main', 'Your game',
    `<p class="body">${keepSay(save)}. ${SAVING.tries ? 'It hasn’t saved yet.' : 'All saved on this phone.'}</p>` +
    (more ? '' : kpRow('file', 'chest', 'Keep a copy', 'A file with everything in it, your photos too.')) +
    kpRow('copy', 'eb_letter', 'Copy it as text', `To paste into Everbloom on another phone.${more ? '' : ' Everything but the photos.'}`) +
    kpRow('bring', 'bag', 'Bring a game in', 'From a copy you’ve kept.') +
    `<div id="keep-aside"></div><div id="keep-app"></div><p class="keepsay" id="keep-say" role="status"></p>`);
  // made ready now, so that the tap itself can hand them over (a phone won't wait)
  KP.file = keepFile(); KP.code = '';
  keepCode(more).then(c => { KP.code = c; }, () => {});
  Store.aside().then(l => { KP.aside = l; if (KP.page === 'main' && l.length) $('#keep-aside').innerHTML = kpRow('aside', 'book', 'Games put aside', `${l.length === 1 ? 'The one' : 'The ' + l.length} that made way for another.`); });
  appRow($('#keep-app'));                                                     // (app.js)
}
const kpSay = t => { const e = $('#keep-say'); if (e) e.textContent = t; };
async function kpFile() {
  const d = new Date(realNow()), name = `Everbloom ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  try {
    if (KP.dl) { await KP.dl.save({filename: name, data: KP.file}); kpSay('Kept. It’s with your downloads.'); return; }
    const f = new File([KP.file], name, {type: 'application/json'});
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({files: [f]})) {
      await navigator.share({files: [f]}); kpSay('Kept. Look for it wherever you put it.'); return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
    kpSay('Kept. It’s with your downloads.');
  } catch (e) { if (!e || e.name !== 'AbortError') kpSay('The file wouldn’t go. The text works just as well.'); }
}
async function kpCopy() {
  if (!KP.code) { kpSay('Just a moment…'); for (let i = 0; i < 40 && !KP.code; i++) await new Promise(ok => setTimeout(ok, 50)); }
  try { await navigator.clipboard.writeText(KP.code); kpSay('Copied. Paste it into Everbloom on the other phone, or into a note to keep.'); }
  catch (e) {
    kpShow('text', 'Your game as text', `<p class="body">Press and hold to copy all of it.</p><textarea id="keep-in" readonly rows="5"></textarea><div class="row"><button type="button" class="btn ghost" data-kp="back">Back</button></div>`);
    $('#keep-in').value = KP.code; $('#keep-in').select();
  }
}
function kpBring(text = '') {
  kpShow('bring', 'Bring a game in',
    `<p class="body">In your other Everbloom: the journal, then “Your game”. Keep a copy there, and open it here.</p>
     <label class="btn" id="keep-pick">Choose the file<input type="file" id="keep-file" accept=".json,.txt,application/json,text/plain"></label>
     <p class="body or">or paste the text</p>
     <textarea id="keep-in" rows="3" placeholder="EVERBLOOM1…" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="The text of your game"></textarea>
     <p class="keepsay" id="keep-say" role="alert"></p>
     <div class="row"><button type="button" class="btn ghost" data-kp="back">${kpTitle() ? 'Close' : 'Back'}</button><button type="button" class="btn" data-kp="read">Open it</button></div>`);
  $('#keep-in').value = text;
  $('#keep-file').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (f.size > 8e6) { kpSay('That file’s too big to be a game.'); return; }
    kpRead(await f.text().catch(() => ''));
  });
}
async function kpRead(text) {
  kpSay('');
  try { KP.got = await readKept(text); } catch (e) { kpSay(typeof e === 'string' ? e : 'That didn’t open. Try keeping a fresh copy.'); return; }
  kpAsk('That’s a good copy');
}
function kpAsk(title) {
  const g = KP.got.save, here = kpTitle() || !save || (G.fresh && !keepHome(save)) ? null : save;
  const side = (k, s) => `<div class="need"><div style="flex: 1"><b>${k}</b><small>${keepSay(s)}</small><small>${keepWhen(s.at || s.seen && s.seen.at)}</small></div></div>`;
  kpShow('ask', title, side('The game you’re bringing in', g) + (here ? side('The game that’s here now', here) + `<p class="body">The one that’s here will be put aside, not lost. You can go back to it from here.</p>` : '') +
    `<p class="keepsay" id="keep-say" role="alert"></p><div class="row"><button type="button" class="btn ghost" data-kp="back">Not now</button><button type="button" class="btn" data-kp="go">Bring it in</button></div>`);
  KP.keep = !!here;
}
async function kpGo() {
  if (KP.busy) return;
  KP.busy = true; kpSay('Bringing it in…');
  const ok = await Store.replace(KP.got, KP.keep).catch(() => false);
  KP.busy = false;
  if (ok) location.reload();
  else kpSay('This phone isn’t letting it in just now. Nothing’s changed. Try again in a moment.');
}
function kpAside() {
  kpShow('aside', 'Games put aside', (KP.aside || []).map((c, i) => { const s = JSON.parse(c.text); return kpRow('back1', 'book', keepSay(s), keepWhen(s.at || c.at), ` data-n="${i}"`); }).join('') +
    `<div class="row"><button type="button" class="btn ghost" data-kp="back">Back</button></div>`);
}
const kpBack = () => { KP.got = null; if (kpTitle()) closeKeep(); else openKeep(); };
const KP_DO = {
  file: kpFile, copy: kpCopy, bring: () => kpBring(), read: () => kpRead($('#keep-in').value), go: kpGo, aside: kpAside, back: kpBack,
  back1: async b => { KP.got = await Store.asideData(KP.aside[+b.dataset.n]); kpAsk('Go back to this one?'); },
};
$('#keep').addEventListener('click', e => {
  const b = e.target.closest('[data-kp]');
  if (b && KP_DO[b.dataset.kp]) KP_DO[b.dataset.kp](b);
  else if (e.target.closest('#keep-x') || e.target === $('#keep')) closeKeep();
});
for (const n of ['pointerdown', 'pointermove', 'pointerup']) $('#keep').addEventListener(n, e => { if (n !== 'pointerup') e.stopPropagation(); });   // nothing behind it hears
// the keyboard coming up over a card that's at the top anyway: the picture stays as it is
$('#keep').addEventListener('focusin', e => { if (e.target.tagName === 'TEXTAREA') TYPING = $('#keep'); });
$('#keep').addEventListener('focusout', () => setTimeout(() => { if (TYPING === $('#keep') && document.activeElement?.tagName !== 'TEXTAREA') { TYPING = null; scrollTo(0, 0); fit(); } }, 250));
if (window.claude && claude.use) claude.use('downloads').then(d => { KP.dl = d; if (d && KP.page === 'main') openKeep(); }, () => {});

// ------------------------------------------------------------------ the ways in
const _upNextHtmlKP = upNextHtml;
upNextHtml = () => _upNextHtmlKP() + `<button type="button" class="need tap" data-keep="1">${img('heart', .75)}<div style="flex: 1; text-align: left">Your game<small>Keep a copy, or take it to another phone.</small></div><span class="go">›</span></button>`;
const _bindUpNextKP = bindUpNext;
bindUpNext = function () { _bindUpNextKP(); $('#sheet-body [data-keep]')?.addEventListener('click', () => { closeSheet(); openKeep(); }); };
// Before the journal's come (calm.js), it's under his leaf: whatever she's played so far can go to her own phone.
const _dmCardKP = dmCard;
dmCard = function (o) { $('#dm-keep').classList.add('hide'); _dmCardKP(o); };
$('#dm-keep').addEventListener('click', () => { dmClose(); openKeep(); });
$('#leaf').addEventListener('click', () => { if (G.dmCard && !hudOf().includes('journal')) $('#dm-keep').classList.remove('hide'); });
// on the title screen of a new game: she may have one already
function keepOffer() {
  const l = $('#loading'), b = $('#ld-or');
  if (!l || !b) return;
  b.textContent = 'I already have a game'; l.classList.add('or');
  b.onclick = e => { e.stopPropagation(); kpBring(); };
  appTitle();
}
