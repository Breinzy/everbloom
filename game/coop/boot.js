'use strict';
// Our Ranch: the one the two of them share. This file runs first, on our-ranch.html only
// (tools/app/coop.py makes that page; the solo game has none of this in it).
//
// Nothing of the game starts until somebody's signed in and the ranch they share has
// really arrived: so a wrong password, no signal or a server that's down can only ever end
// at the gate, never in an empty new ranch. Once it's here, the same game scripts load as
// solo's (the ones a shared ranch needs), with a store that keeps nothing.
//
// Her own story is on the same phone, perhaps on the same address. It's guarded here: on
// this page nothing can write to it, whoever asks.
//
// EBShared is the one name all of this lives under.
window.EBShared = (() => {
  const E = {config: window.EB_COOP || {}, guarded: [], blocked: [], parts: {}, ready: false};
  // nothing in the address changes anything here: solo's shortcuts (?zone, ?dev, ?record…) are dropped before a script can read them
  if (location.search) history.replaceState(null, '', location.pathname);
  const CLIENT = E.client = 1;                                              // what this build understands of the shared ranch (the server can ask for newer)

  // ---------------------------------------------------------------- the story on this phone: hands off
  const SOLO = /^everbloom\./, SOUND = 'everbloom.sound', OURS = 'ebranch.';
  const raw = {get: Storage.prototype.getItem, set: Storage.prototype.setItem, del: Storage.prototype.removeItem};
  Storage.prototype.getItem = function (k) {
    if (k === SOUND) { const own = raw.get.call(this, OURS + 'sound'); if (own !== null) return own; }      // (quiet here can be quiet only here)
    return raw.get.call(this, k);
  };
  Storage.prototype.setItem = function (k, v) {
    if (k === SOUND) return raw.set.call(this, OURS + 'sound', v);
    if (SOLO.test(k)) { E.guarded.push('set ' + k); return; }
    return raw.set.call(this, k, v);
  };
  Storage.prototype.removeItem = function (k) { if (SOLO.test(k)) { E.guarded.push('remove ' + k); return; } return raw.del.call(this, k); };
  Storage.prototype.clear = function () { E.guarded.push('clear'); };
  if (window.IDBFactory) {
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (name, ...a) { if (name === 'everbloom') { E.guarded.push('idb ' + name); throw new DOMException('not from here', 'SecurityError'); } return open.call(this, name, ...a); };
    IDBFactory.prototype.deleteDatabase = function (name) { E.guarded.push('idb delete ' + name); throw new DOMException('not from here', 'SecurityError'); };
  }
  // is there a story of hers kept at this very address? Only looked at, never opened
  E.storyHere = () => { try { return !!raw.get.call(localStorage, 'everbloom.save.v1'); } catch (e) { return false; } };

  // ---------------------------------------------------------------- what's kept on this phone for the shared ranch: per person, per ranch
  E.keep = {
    get(k) { try { return JSON.parse(raw.get.call(localStorage, OURS + k)); } catch (e) { return null; } },
    set(k, v) { try { v === null ? raw.del.call(localStorage, OURS + k) : raw.set.call(localStorage, OURS + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  };
  E.device = Object.assign({saver: true, meter: false}, E.keep.get('device'));
  E.setDevice = (k, v) => { E.device[k] = v; E.keep.set('device', E.device); if (E.parts.stage) E.parts.stage.device(); };

  // ---------------------------------------------------------------- the store the game sees (in place of store.js): what's on the server, and no pen
  let up; const scripts = new Promise(ok => { up = ok; });
  window.Store = {found: null, asleep: null, writes: 0, peek: () => null, open: () => scripts, opened() {}, write() { this.writes++; return 'ok'; }, flush: () => Promise.resolve(true),
                  undoTrial: () => Promise.resolve(false), photo: () => null};
  window.appFresh = () => scripts;

  // ---------------------------------------------------------------- the gate
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  E.esc = esc;
  const MINE = 'Your own story is in the Everbloom on your Home Screen, saved on this phone. Nothing here changes it.';
  const mine = '<button type="button" class="btn ghost" data-do="mine">My Ranch</button>';
  const DOORS = {
    hello: () => `<h1>Our Ranch</h1><p>One ranch, for the two of you. It stays just as you leave it.</p>
      <form><label>Email<input name="email" type="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required></label>
      <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
      <p class="no" role="alert"></p><div class="row">${mine}<button class="btn" type="submit">Come in</button></div></form>${E.config.practice ? '<p class="or">Just looking? <a href="practice-ranch.html">Try the practice ranch</a></p>' : ''}`,
    busy: t => `<h1>Our Ranch</h1><p class="wait">${esc(t || 'Opening the gate…')}</p>`,
    unavailable: () => `<h1>Shared ranch unavailable</h1><p>This copy of the game isn’t set up for it. Your own ranch is just as you left it.</p><div class="row">${mine}</div>`,
    trouble: t => `<h1>Can’t reach the ranch</h1><p>${esc(t || 'It’s all safe, there’s just no answer. Is there any signal?')}</p><div class="row">${mine}<button type="button" class="btn" data-do="again">Try again</button></div>`,
    stranger: () => `<h1>Not on this ranch</h1><p>That account’s fine, but it isn’t one of the two who live here.</p><div class="row"><button type="button" class="btn ghost" data-do="out">Sign out</button>${mine}</div>`,
    shut: () => `<h1>The gate’s shut for now</h1><p>Our Ranch is having a rest. Everything on it’s kept, and it’ll be here when it opens again.</p><div class="row">${mine}<button type="button" class="btn" data-do="again">Try again</button></div>`,
    taken: () => `<h1>You’re in somewhere else</h1><p>Our Ranch is open as you on another phone or tab. Everything you did here is kept.</p><div class="row">${mine}<button type="button" class="btn" data-do="again">Play here</button></div>`,
    update: () => `<h1>There’s a newer Everbloom</h1><p>The ranch has moved on a little. Load the new one and you’re back in.</p><div class="row">${mine}<button type="button" class="btn" data-do="reload">Get it</button></div>`,
    rest: () => `<h1>See you soon</h1><p>Our Ranch is saved. ${MINE}</p><div class="row"><button type="button" class="btn ghost" data-do="out">Sign out</button><button type="button" class="btn" data-do="again">Back to Our Ranch</button></div>`,
    mine: () => E.storyHere() ? `<h1>My Ranch</h1><p>Your own story, saved on this phone and played without signal. Our Ranch carries on without you, and it’ll be here when you’re back.</p>
      <div class="row"><button type="button" class="btn ghost" data-do="back">Stay</button><button type="button" class="btn" data-do="solo">Go to My Ranch</button></div>`
      : `<h1>My Ranch</h1><p>${MINE}</p><p>Open it from there. This page can’t see it, so it can’t open it for you.</p>
      <div class="row"><button type="button" class="btn ghost" data-do="back">Stay</button><button type="button" class="btn" data-do="rest">Leave for now</button></div>`,
  };
  E.at = null; let was = 'hello';
  E.door = (which, text) => {
    const d = $('#door');
    if (which !== 'mine') was = which;
    E.at = which;
    if (!which) { d.classList.add('hide'); d.innerHTML = ''; return; }
    d.innerHTML = `<div class="gate"><img src="title.png" alt=""><div class="panel card">${DOORS[which](text)}</div></div>`;
    d.classList.remove('hide');
    const f = d.querySelector('form');
    if (f) f.addEventListener('submit', e => { e.preventDefault(); enter(f); });
  };
  // the way back to her own game, from the gate or from inside (the ranch behind it stays put till she says go)
  E.story = () => { was = E.ready && !E.at ? null : E.at; E.door('mine'); };
  E.out = () => DO.out();
  const DO = {
    mine: () => E.story(), back: () => E.door(was || null), again: () => open(), reload: () => location.reload(), solo: async () => { await leave(); location.href = './'; },
    rest: async () => { await leave(); E.door('rest'); }, out: async () => { await leave(); try { await E.net.signOut(); } catch (e) {} E.door('hello'); },
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#door [data-do]'); if (b) DO[b.dataset.do](); });
  async function leave() { if (E.parts.world) await E.parts.world.leave(); else if (E.net) await E.net.leave().catch(() => {}); }

  // ---------------------------------------------------------------- in
  async function enter(f) {
    const no = f.querySelector('.no'), b = f.querySelector('[type=submit]');
    no.textContent = ''; b.disabled = true;
    try { await E.net.signIn(f.email.value.trim(), f.password.value); await open(); }
    catch (e) { if (E.at === 'hello') { no.textContent = e.code === 'wrong' ? 'That’s not it. Check the email and password.' : 'No answer just now. Try again in a moment.'; b.disabled = false; } }
  }
  const FAR = {stranger: 'stranger', shut: 'shut', update: 'update', signed_out: 'hello'};
  // Sign in → the ranch, as it is this moment → the game. Coming back to a game that's already up
  // (after a rest, or another phone had it) only does the first two.
  let opening = null;
  const open = E.open = () => opening || (opening = (async () => {
    E.door('busy');
    try {
      if (!await E.net.who()) { E.door('hello'); return; }
      const got = await E.net.join(CLIENT);
      if (!got || !got.snapshot || !got.seat) throw Object.assign(new Error('half a ranch'), {code: 'broken'});
      E.seat = got.seat; E.other = got.seat === 'her' ? 'alec' : 'her';
      if (E.parts.world) { E.parts.world.rejoin(got); E.door(null); return; }
      E.first = got;
      await load(E.config.scripts || []);
      E.parts.world.start(got);
      up();                                                                 // game.js has been waiting for this: now it boots
    } catch (e) {
      if (!FAR[e.code]) console.warn('not in:', e.code || e.message);
      E.door(FAR[e.code] || 'trouble', e.code === 'broken' ? 'What came back wasn’t the whole ranch, so it’s been left alone.' : undefined);
    }
  })().finally(() => { opening = null; }));
  // the game's scripts, one after another, as the solo page has them
  function load(list) {
    return Promise.all(list.map(src => new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = src; s.async = false; s.onload = ok; s.onerror = () => no(new Error('no ' + src));
      document.body.appendChild(s);
    })));
  }
  // game.js has booted and the first picture's up (it calls this where solo starts its app side)
  window.appStart = () => { E.ready = true; E.parts.stage.opened(); E.door(null); };

  addEventListener('DOMContentLoaded', () => {
    const c = E.config;
    E.net = c.fake ? E.fakeNet && E.fakeNet(c) : c.url && c.key && E.realNet ? E.realNet(c) : null;
    if (!E.net) { E.door('unavailable'); return; }
    open();
  });
  return E;
})();
