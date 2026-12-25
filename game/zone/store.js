// Where her game is kept, and the only thing that reads it or writes it.
//
// Three rules, so that nothing she's done is ever lost:
//   1. One Everbloom at a time. The one she opened last has the save; any other tab with the
//      game in it goes to sleep, writes nothing more, and picks up the newest game when she
//      comes back to it.
//   2. "Couldn't read it" isn't "there's nothing there". A new game is only ever started when
//      the phone answered, and the answer was that there's no game. If it won't answer, it's
//      asked again, then there's the second copy, then she's told, and nothing is written.
//   3. Nothing is written over a game that isn't this one, or that's further on than this one.
// The save is in localStorage (written there and then, with the tap), and a second copy with
// her photos goes into IndexedDB a moment later. The format is in SAVE_FORMAT.md.
const SAVE_KEY = 'everbloom.save.v1', SOUND_KEY = 'everbloom.sound', PHOTO_KEY = 'everbloom.photo.';
const Store = (() => {
  const OPEN_KEY = 'everbloom.open', HURT_KEY = 'everbloom.save.damaged', TRIAL_KEY = 'everbloom.trial', AGAIN_KEY = 'everbloom.again';
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const me = id(), wait = ms => new Promise(ok => setTimeout(ok, ms));
  const S = {asleep: false, state: 'new', found: null, copyBad: false};
  let last = null;                                                         // the save on the phone, word for word, as this tab last read it or wrote it
  let base = 0;                                                            // how far on it was when this tab opened it
  let wrote = false;                                                       // has this tab saved anything yet?

  // ---------------------------------------------------------------- reading it
  // What a save's text is: 'none', 'ok', 'damaged' (cut short, or not a save), or from a
  // 'newer' Everbloom than this one
  function judge(text) {
    if (text === null || text === undefined) return {state: 'none'};
    let s;
    try { s = JSON.parse(text); } catch (e) { return {state: 'damaged', text}; }
    if (!s || typeof s !== 'object') return {state: 'damaged', text};
    if (s.v > 1) return {state: 'newer', text};
    if (s.v !== 1 || !Array.isArray(s.beds) || !s.bag || typeof s.bag !== 'object') return {state: 'damaged', text};
    return {state: 'ok', text, game: s};
  }
  const readMain = () => { try { return judge(localStorage.getItem(SAVE_KEY)); } catch (e) { return {state: 'refused', e}; } };
  async function readMainPatiently() {
    let r = readMain();
    for (const ms of [120, 250, 500, 1000]) { if (r.state !== 'refused') break; await wait(ms); r = readMain(); }
    return r;
  }

  // ---------------------------------------------------------------- the second copy (IndexedDB)
  // games: {gid, rev, at, text, left?}. A game's copy is only ever written over by the same
  // game, further on. One she's put aside (left) is kept too, so that bringing another in,
  // or starting again, can always be undone.
  let dbp = null, dbLate = false;
  function openDb() {
    return dbp = dbp || new Promise((ok, no) => {
      const q = indexedDB.open('everbloom', 1);
      q.onupgradeneeded = () => { q.result.createObjectStore('games', {keyPath: 'gid'}); q.result.createObjectStore('photos'); };
      q.onsuccess = () => { const d = q.result; d.onclose = () => { dbp = null; }; d.onversionchange = () => { d.close(); dbp = null; }; ok(d); };
      q.onerror = () => no(q.error);
    }).catch(e => { dbp = null; throw e; });
  }
  const within = (p, ms) => Promise.race([p, wait(ms).then(() => { throw new Error('slow'); })]);
  // f gets the two stores, and answers with a request whose result is wanted (or nothing)
  async function tx(mode, f, ms = 4000) {
    const go = async () => {
      const d = await openDb();
      return new Promise((ok, no) => {
        const t = d.transaction(['games', 'photos'], mode);
        let r; t.oncomplete = () => ok(r && r.result); t.onabort = t.onerror = () => no(t.error || new Error('refused'));
        r = f(t.objectStore('games'), t.objectStore('photos'));
      });
    };
    return within(go().catch(e => { if (e && e.name === 'InvalidStateError') { dbp = null; return go(); } throw e; }), ms);   // (iOS can drop the line while the phone's asleep)
  }
  const copies = ms => tx('readonly', g => g.getAll(), ms);
  const newest = l => l.filter(c => !c.left && judge(c.text).state === 'ok').sort((a, b) => b.at - a.at)[0] || null;

  let pending = null, held = false, copyTimer = 0, copied = 0, copying = Promise.resolve(true);
  function putCopy(gid, rev, text, extra) {
    return tx('readwrite', g => {
      const q = g.get(gid);
      q.onsuccess = () => { if (!q.result || q.result.rev <= rev || extra) g.put({gid, rev, at: Date.now(), text, ...extra}); };
    }).then(() => true, e => { S.copyBad = true; return false; });
  }
  function copyNow() {
    clearTimeout(copyTimer); copyTimer = 0;
    if (!pending || held) return copying;
    const p = pending; pending = null; copied = Date.now();
    return copying = putCopy(p.gid, p.rev, p.text);
  }
  function copySoon(p) {
    pending = p;
    if (!copyTimer) copyTimer = setTimeout(copyNow, Math.max(60, 2000 - (Date.now() - copied)));
  }

  // ---------------------------------------------------------------- whose turn it is
  // The tab she opened last writes its name down, and tells the others.
  let line = null, others = 0, freed = null;
  try {
    line = new BroadcastChannel('everbloom');
    line.onmessage = e => {
      const m = e.data || {};
      if (m.from === me) return;
      if (m.open && !S.asleep && S.state !== 'new') {                      // another tab's opening: put everything away for it, and sleep
        line.postMessage({from: me, here: 1});
        flushFor(); sleep('elsewhere');
        line.postMessage({from: me, done: 1});
      } else if (m.here) others = 1;
      else if (m.done && freed) freed();
    };
  } catch (e) {}
  const owner = () => { try { return localStorage.getItem(OPEN_KEY); } catch (e) { return null; } };
  const mine = () => { const o = owner(); return !o || o === me; };
  async function claim() {
    const gone = new Promise(ok => { freed = ok; });
    try { localStorage.setItem(OPEN_KEY, me); } catch (e) {}
    if (!line) { await wait(60); return; }
    line.postMessage({from: me, open: 1});
    await wait(120);
    if (others) await Promise.race([gone, wait(1200)]);
  }
  // the last of what this tab had, if it's still the newest there is
  function flushFor() {
    if (!save || RECORD) return;
    try {
      const cur = localStorage.getItem(SAVE_KEY);
      if (cur === last && dirty) { stamp(save); const t = JSON.stringify(save); localStorage.setItem(SAVE_KEY, t); last = t; }
    } catch (e) {}
    copyNow();
  }
  // This tab stops: the picture, the sound, and the writing. why: 'elsewhere' (it's open in
  // another tab), 'newer' (there's a game on the phone that's further on), 'other' (there's
  // a different one there).
  const SAYS = {
    elsewhere: ['Open in another tab', 'You’re playing Everbloom over there, and everything’s saved.', 'Play here instead'],
    newer: ['You’ve played since', 'There’s a newer save of your game on this phone. Let’s carry on from that one.', 'Carry on'],
    other: ['Your saved game is back', 'It wasn’t opening before. It’s just as you left it.', 'Open it'],
  };
  function sleep(why) {
    if (S.asleep) return;
    S.asleep = why;
    const [t, p, b] = SAYS[why];
    $('#asleep-t').textContent = t; $('#asleep-p').textContent = p; $('#asleep-go').textContent = b;
    document.body.classList.remove('unsaved'); $('#unsaved').classList.add('hide');
    $('#asleep').classList.remove('hide');
    dispatchEvent(new Event('eb-asleep'));                                 // (audio.js goes quiet)
  }
  const wake = () => location.reload();
  $('#asleep-go').addEventListener('click', wake);
  addEventListener('storage', e => { if (e.key === OPEN_KEY && e.newValue && e.newValue !== me && S.state !== 'new' && !S.asleep) { flushFor(); sleep('elsewhere'); } });
  // she's come back to this tab, and has been playing in another: this is the one she wants
  const lookAgain = () => { if (S.state === 'new' || document.hidden) return; if (S.asleep) wake(); else if (!mine()) { sleep('elsewhere'); wake(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!S.asleep) copyNow(); } else lookAgain(); });
  addEventListener('pageshow', e => { if (e.persisted) lookAgain(); });
  addEventListener('pagehide', () => { if (!S.asleep) copyNow(); });

  // ---------------------------------------------------------------- opening it
  // Answers once there's a game to play (S.found), or there certainly isn't one (null)
  S.open = async function () {
    if (RECORD) { S.state = 'none'; return; }
    if (document.hidden) await new Promise(ok => document.addEventListener('visibilitychange', function f() { if (!document.hidden) { document.removeEventListener('visibilitychange', f); ok(); } }));
    await claim();
    for (;;) {
      const r = await look();
      if (r.state === 'ok' || r.state === 'none' || r.state === 'guest') break;
      if (await stuck(r) === 'go') break;
    }
  };
  async function look() {
    const [m, list] = await Promise.all([readMainPatiently(), copies(2500).catch(() => null)]);
    dbLate = !list; S.main = m.state;
    const take = c => { S.found = JSON.parse(c.text); base = c.rev || 0; S.state = 'ok'; return {state: 'ok'}; };
    if (m.state === 'ok') {
      last = m.text;
      const c = list && m.game.gid && list.find(c => c.gid === m.game.gid && !c.left);
      if (c && c.rev > (m.game.rev || 0) && judge(c.text).state === 'ok') return take(c);      // the last few seconds hadn't got there
      S.found = m.game; base = m.game.rev || 0; S.state = 'ok';
      return {state: 'ok'};
    }
    if (m.state === 'newer') return m;
    const c = list && newest(list);
    if (m.state === 'damaged') {
      try { localStorage.setItem(HURT_KEY, m.text); } catch (e) {}          // kept, in case it can be mended
      if (c) { last = m.text; return take(c); }
      return m;
    }
    if (c) { if (m.state === 'none') await photosBack(c.gid); return take(c); }
    if (m.state === 'refused') return m;
    S.state = 'none'; last = null;
    return {state: 'none'};
  }
  // The loading screen says what's the matter, and she chooses. Nothing's been touched.
  function stuck(r) {
    const say = {
      refused: ['This phone isn’t letting Everbloom open its saved games just now. If there’s one here, it’s safe, and nothing’s been changed.', 'Try again', 'Play without saving'],
      damaged: ['The saved game here is damaged and won’t open. It’s been kept, just as it is.', 'Try again', 'Start a new game'],
      newer: ['This game was saved by a newer Everbloom than this one. It’s safe. Open it again to get the new one.', 'Open again', ''],
    }[r.state];
    return new Promise(ok => {
      clearInterval(loading.timer);
      const l = $('#loading'), go = $('#ld-go'), or = $('#ld-or');
      $('#ld-line').textContent = say[0]; go.textContent = say[1]; or.textContent = say[2];
      l.classList.add('stuck', 'ask'); l.classList.toggle('or', !!say[2]);
      const end = v => { go.onclick = or.onclick = null; l.classList.remove('stuck', 'ask', 'or'); go.textContent = 'Tap to begin'; $('#ld-line').textContent = 'Opening the gate…'; ok(v); };
      go.onclick = () => r.state === 'newer' ? location.reload() : end('again');
      or.onclick = () => {
        if (r.state === 'damaged') { last = r.text; S.state = 'none'; } else S.state = 'guest';
        end('go');
      };
    });
  }
  // the browser took its time over the second copy: is there something in it after all?
  async function lateLook() {
    const list = await copies(60000).catch(() => null);
    if (!list || S.asleep || !save) return;
    const c = newest(list);
    if (c && c.gid === save.gid && c.rev > save.rev) { setMain(c.text); sleep('newer'); }
    else if (c && (S.state === 'none' || S.state === 'guest') && c.gid !== save.gid) { await photosBack(c.gid); setMain(c.text); sleep('other'); }
  }
  const setMain = t => { try { localStorage.setItem(SAVE_KEY, t); last = t; return true; } catch (e) { return false; } };
  // called when the game's up and running
  S.opened = function () {
    if (RECORD) return;
    if (dbLate) lateLook();
    try { sessionStorage.removeItem(TRIAL_KEY); } catch (e) {}
    try { if (navigator.storage && navigator.storage.persist && matchMedia('(display-mode: standalone)').matches) navigator.storage.persist().catch(() => {}); } catch (e) {}
    copyPhotos();
  };

  // The other tab was busy when this one opened, and its last few seconds got here just after
  // this one had read the game (or its name did: an old save's given one the first time it's
  // written). Nothing's been done here yet, so it's read again, and she never has to know.
  // (Three times at the most, there and then: after that she's asked.)
  function readAgain() {
    if (wrote || S.state === 'guest' || !mine()) return false;
    try {
      const l = (sessionStorage.getItem(AGAIN_KEY) || '').split(' ').map(Number).filter(t => t && Date.now() - t < 30000);
      if (l.length > 2) return false;
      sessionStorage.setItem(AGAIN_KEY, l.concat(Date.now()).join(' '));
    } catch (e) { return false; }
    S.asleep = 'again';
    location.reload();
    return true;
  }

  // ---------------------------------------------------------------- writing it
  const stamp = s => { s.gid = s.gid || id(); s.rev = (s.rev || 0) + 1; s.at = Date.now(); };
  // 'ok', 'asleep' (this tab's not the one that writes), or 'late' (the phone wouldn't take
  // it: the second copy might, and S.flush() says)
  S.write = function (s) {
    if (S.asleep || held) return 'asleep';
    if (!mine()) { flushFor(); sleep('elsewhere'); return 'asleep'; }
    let cur;
    try { cur = localStorage.getItem(SAVE_KEY); }
    catch (e) { return S.state === 'guest' ? 'refused' : late(s); }
    if (cur !== last && cur !== null) {                                    // not what this tab left there
      const c = judge(cur);
      if (c.state === 'newer') { sleep('newer'); return 'asleep'; }
      if (c.state === 'ok') {
        const same = c.game.gid ? c.game.gid === s.gid : last !== null;
        if (!same) { if (!readAgain()) sleep('other'); return 'asleep'; }
        if ((c.game.rev || 0) > (last === null ? base : s.rev || 0)) { if (!readAgain()) sleep('newer'); return 'asleep'; }
      } else try { localStorage.setItem(HURT_KEY, cur); } catch (e) {}
    }
    if (S.state === 'guest') S.state = 'none';                             // the phone's answering after all, and there was nothing there
    stamp(s);
    const text = JSON.stringify(s);
    try { localStorage.setItem(SAVE_KEY, text); }
    catch (e) { s.rev--; return late(s); }
    last = text; wrote = true;
    copySoon({gid: s.gid, rev: s.rev, text});
    return 'ok';
  };
  function late(s) { wrote = true; stamp(s); pending = {gid: s.gid, rev: s.rev, text: JSON.stringify(s)}; return 'late'; }
  S.flush = copyNow;

  // ---------------------------------------------------------------- her photos (evenings.js)
  S.photo = n => { try { return localStorage.getItem(PHOTO_KEY + n); } catch (e) { return null; } };
  S.keepPhoto = function (n, url) {
    let kept = true;
    try { localStorage.setItem(PHOTO_KEY + n, url); } catch (e) { kept = false; }      // no room for it: the evening's still hers
    if (save && save.gid && n !== 'peek') tx('readwrite', (g, p) => { p.put(url, save.gid + ':' + n); }).catch(() => {});
    return kept;
  };
  const photosHere = () => { const o = {}; for (let n = 0; n < 24; n++) { const u = S.photo(n); if (u) o[n] = u; } return o; };
  function copyPhotos() {
    const o = photosHere();
    if (save && save.gid && Object.keys(o).length) tx('readwrite', (g, p) => { for (const n in o) p.put(o[n], save.gid + ':' + n); }).catch(() => {});
  }
  const photosOf = gid => tx('readonly', (g, p) => { const o = {}; p.openCursor().onsuccess = e => { const c = e.target.result; if (!c) return; const [k, n] = String(c.key).split(':'); if (k === gid) o[n] = c.value; c.continue(); }; return {result: o}; });
  function setPhotos(o) {
    for (let n = 0; n < 24; n++) try { o[n] ? localStorage.setItem(PHOTO_KEY + n, o[n]) : localStorage.removeItem(PHOTO_KEY + n); } catch (e) {}
  }
  const photosBack = gid => photosOf(gid).then(o => { if (Object.keys(o).length) setPhotos(o); }, () => {});

  // ---------------------------------------------------------------- putting a different game in its place
  // The one that's here is put aside first (kept, with its photos). Answers true if it was.
  async function putAside(why) {
    const m = readMain(), text = S.asleep || !save || S.state === 'new' ? m.text : JSON.stringify(save);
    if (!text) return true;
    const s = judge(text).game, gid = (s && s.gid || 'old') + '~' + id(), ph = photosHere(), due = pending;
    held = true; pending = null;                                           // nothing that's still to be written puts it back as it was
    try {
      await tx('readwrite', (g, p) => {
        g.put({gid, rev: s && s.rev || 0, at: Date.now(), text, left: why});
        for (const n in ph) p.put(ph[n], gid + ':' + n);
        if (s && s.gid) g.delete(s.gid);
      });
      const all = (await copies()).filter(c => c.left).sort((a, b) => b.at - a.at);       // the last five put aside
      if (all.length > 5) await tx('readwrite', (g, p) => { for (const c of all.slice(5)) { g.delete(c.gid); p.delete(IDBKeyRange.bound(c.gid + ':', c.gid + ':\uffff')); } });
      return gid;
    } catch (e) { if (due) pending = due; return false; } finally { held = false; }
  }
  // data: {save, look?, sound?, photos?}. The page is reloaded after.
  S.replace = async function (data, keep = true) {
    const was = readMain(), aside = keep ? await putAside('swapped') : 'none';
    const s = JSON.parse(JSON.stringify(data.save));
    s.gid = s.gid || id(); s.rev = Math.max(s.rev || 0, was.game && was.game.rev || 0, save && save.rev || 0) + 1;
    const text = JSON.stringify(s);
    if (S.state !== 'new' && !mine()) return false;
    if (!setMain(text)) return false;
    S.asleep = S.asleep || 'swapping';                                     // whatever's still running writes nothing over it
    await putCopy(s.gid, s.rev, text, {});
    const ph = data.photos || {};
    setPhotos(ph);
    try {
      if (data.look) localStorage.setItem(STORE, JSON.stringify(data.look));
      if (data.sound) localStorage.setItem(SOUND_KEY, data.sound);
      if (typeof aside === 'string') sessionStorage.setItem(TRIAL_KEY, aside);
    } catch (e) {}
    await tx('readwrite', (g, p) => { for (const n in ph) p.put(ph[n], s.gid + ':' + n); }).catch(() => {});
    return true;
  };
  S.startOver = async function () {
    if (!await putAside('left')) return false;
    S.asleep = S.asleep || 'swapping';
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { return false; }
    setPhotos({});
    return true;
  };
  S.aside = () => copies().then(l => l.filter(c => c.left && judge(c.text).state === 'ok').sort((a, b) => b.at - a.at), () => []);
  S.asideData = async c => ({save: JSON.parse(c.text), photos: await photosOf(c.gid).catch(() => ({}))});
  // The game that was just brought in wouldn't open: the one before it, back again
  S.undoTrial = async function () {
    let gid = null;
    try { gid = sessionStorage.getItem(TRIAL_KEY); sessionStorage.removeItem(TRIAL_KEY); } catch (e) {}
    if (gid === 'none') { S.asleep = 'swapping'; try { localStorage.removeItem(SAVE_KEY); } catch (e) {} setPhotos({}); return true; }   // (there wasn't one)
    const c = gid && (await copies().catch(() => [])).find(c => c.gid === gid);
    if (!c) return false;
    S.asleep = 'swapping';
    const s = JSON.parse(c.text), bad = readMain().game;                    // (further on than the one that wouldn't open, or its copy would be taken for the newer)
    s.gid = s.gid || id(); s.rev = Math.max(s.rev || 0, bad && bad.rev || 0) + 1;
    const text = JSON.stringify(s);
    setMain(text); await putCopy(s.gid, s.rev, text, {}); await photosBack(c.gid);
    return true;
  };
  S.peek = () => readMain().game || null;
  S.photosHere = photosHere; S.judge = judge; S.me = me;
  return S;
})();
