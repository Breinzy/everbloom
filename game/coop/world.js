'use strict';
// Our Ranch, as this phone knows it: the last picture of it the server gave, and the one way
// to change it. A tap is sent as a request with a name of its own, kept on the phone till
// there's an answer, so a lost answer is asked for again and never done twice. What comes
// back is the whole ranch as it now stands: this phone works nothing out for itself, and
// an older picture never goes over a newer one.
(() => {
  const E = window.EBShared, W = E.parts.world = {snap: null, rev: 0, off: 0, on: false, lost: false, left: true, busy: 0, ok: 0, tries: 0, timer: 0, polls: 0};
  const POLL = 20, WAIT = 9;
  const ears = {};
  E.on = (k, f) => { (ears[k] = ears[k] || []).push(f); };
  E.emit = (k, ...a) => { for (const f of ears[k] || []) try { f(...a); } catch (e) { console.error(e); } };
  W.now = () => Date.now() + W.off;                                         // the server's clock
  const soon = (p, secs) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('no answer'), {code: 'late'})), secs * 1000))]);
  // answers that are an answer, and not the signal dropping
  const SAID = new Set(['taken', 'stranger', 'signed_out', 'update', 'shut', 'bad_request', 'reused', 'broken']);
  const pendKey = () => `${W.world || 'home'}.${E.seat}.pending`;
  W.pending = () => E.keep.get(pendKey());

  // ---------------------------------------------------------------- the picture
  W.apply = snap => {
    if (!snap) return false;
    const t = performance.now();
    if (typeof snap.now === 'number') W.off = snap.now - Date.now();
    const old = W.snap, older = old && snap.rev < W.rev;
    if (snap.ball && (!W.ball || snap.ball.v >= W.ball.v)) { const same = W.ball && snap.ball.v === W.ball.v; W.ball = snap.ball; if (!same) E.emit('ball', W.ball, !old); }
    if (older) return false;
    const from = W.rev;
    W.snap = snap; W.rev = snap.rev; W.at = t;
    E.emit('snap', snap, !old);
    if (old) for (const ev of snap.events) if (ev.rev > from) E.emit('event', ev);
    return true;
  };
  W.refresh = async () => { W.apply(await soon(E.net.snapshot(), WAIT)); };

  // ---------------------------------------------------------------- is it there?
  W.live = () => W.on && !W.lost && !W.left;
  function state() { const s = W.left ? 'left' : W.lost ? 'lost' : 'live'; if (s !== W.state) { W.state = s; E.emit('state', s); } }
  function fine() { W.lost = false; W.tries = 0; W.ok = performance.now(); state(); }
  function gone(e) {
    if (W.left) return;
    if (SAID.has(e && e.code) && e.code !== 'bad_request' && e.code !== 'reused' && e.code !== 'broken') {
      W.stop();
      E.door({taken: 'taken', update: 'update', stranger: 'stranger', shut: 'shut', signed_out: 'hello'}[e.code]);
      return;
    }
    W.lost = true; state();
    clearTimeout(W.timer);
    if (!document.hidden) W.timer = setTimeout(W.look, Math.min(15, 1.5 * 2 ** W.tries++) * 1000);
  }
  // one look: am I still in, has anything changed, and is there a tap I never heard back about?
  let looking = null;
  W.look = () => looking || (looking = (async () => {
    clearTimeout(W.timer);
    if (W.left || document.hidden) return;
    try {
      const c = await soon(E.net.check(), WAIT);
      W.polls++;
      W.off = c.now - Date.now();
      if (c.key !== W.key) { W.key = c.key; await E.net.listen(c.key); } else if (E.net.mend) await E.net.mend();
      E.emit('gen', c.gen);
      if (!W.busy && W.pending()) await W.settle();
      if (c.rev > W.rev || (W.ball && c.ball > W.ball.v)) await W.refresh();
      fine();
    } catch (e) { gone(e); }
    finally { if (!W.left && !W.lost && !document.hidden) W.timer = setTimeout(W.look, POLL * 1000); }
  })().finally(() => { looking = null; }));
  // a tap from before (the phone went off, or the answer never came): did it go in? If it
  // never got there, it's let go of: nothing's done now that she tapped an hour ago
  W.settle = async () => {
    const a = W.pending();
    if (!a) return;
    const r = await soon(E.net.receipt(a.actionId), WAIT);
    E.keep.set(pendKey(), null);
    if (r) await W.refresh();
    E.emit('settled', a, r ? r.result : null);
  };

  // ---------------------------------------------------------------- changing something
  const ALLOWED = new Set(['harvest', 'plant', 'water', 'fund', 'unpack', 'decorate', 'mark', 'unmark', 'cast', 'drop', 'land', 'throw', 'recall', 'unbox', 'place', 'stow', 'swap', 'bring', 'knock', 'tank', 'post', 'unpost', 'open', 'heart', 'keep', 'reframe', 'unkeep', 'hide', 'find', 'pat', 'nook', 'feed', 'spot']);
  let line = Promise.resolve();
  W.act = (kind, data = {}) => {
    if (!ALLOWED.has(kind)) { E.blocked.push(kind); return Promise.resolve({ok: false, code: 'not_here'}); }
    if (!W.live()) return Promise.resolve({ok: false, code: 'away'});
    const quick = kind === 'throw' || kind === 'recall';
    const a = quick ? {kind, ...data} : {actionId: crypto.randomUUID(), kind, ...data};
    W.busy++;
    const mine = line.then(() => send(a, quick)).finally(() => { W.busy--; });
    line = mine.catch(() => {});
    return mine;
  };
  async function send(a, quick) {
    if (!W.live()) return {ok: false, code: 'away'};                         // it dropped while this one was waiting its turn: never saved up for later
    if (!quick) E.keep.set(pendKey(), a);
    for (let go = 0; ; go++) {
      try {
        const r = await soon(E.net.submit(a), WAIT);
        if (!quick) E.keep.set(pendKey(), null);
        W.apply(r.snapshot); fine();
        return quick ? r.result : {...r.result, actionId: a.actionId};
      } catch (e) {
        if (SAID.has(e.code)) { if (!quick) E.keep.set(pendKey(), null); gone(e); return {ok: false, code: e.code}; }
        W.lost = true; state();
        if (quick || go >= 3 || document.hidden || W.left) { gone(e); return {ok: false, code: 'unsure'}; }     // still written down: looked up as soon as there's an answer to be had
        await new Promise(ok => setTimeout(ok, [600, 1800, 4000][go]));
      }
    }
  }
  W.ack = async rev => { try { const n = await soon(E.net.ack(rev), WAIT); if (W.snap) W.snap.me.seen = Math.max(W.snap.me.seen, n || rev); } catch (e) { /* it'll be offered again next time */ } };

  // ---------------------------------------------------------------- coming, going, and the screen locking
  function begin(got) {
    W.world = got.world || 'home'; W.key = got.key; W.left = false; W.on = true; W.lost = false; W.tries = 0;
    W.gen = got.gen;
    if (W.snap && got.snapshot.rev >= W.rev) W.snap.me = got.snapshot.me;
    W.apply(got.snapshot); fine();
    E.emit('joined', got);
    clearTimeout(W.timer); W.timer = setTimeout(W.look, 50);                 // (listening first, then one more look: nothing that happened in between is missed)
  }
  W.start = got => {
    E.net.on('news', m => {
      if (W.left) return;
      if (m.kind === 'ball') { if (m.ball.v > W.ball.v) { if (m.now) W.off = m.now - Date.now(); W.ball = m.ball; E.emit('ball', W.ball); } return; }
      if (m.kind === 'rev' && m.rev <= W.rev) return;
      if (looking) looking.then(W.look); else W.look();
    });
    E.net.on('status', s => { if (W.left) return; if (s === 'live') W.look(); else gone({code: s}); });
    E.net.on('key', k => { W.key = k; });
    E.net.on('speaking', () => E.emit('speaking'));
    E.net.on('pose', (p, seat) => E.emit('pose', p, seat));
    E.net.on('note', (n, seat) => E.emit('note', n, seat));
    E.net.on('there', (ids, seat) => E.emit('there', ids, seat));
    begin(got);
  };
  W.rejoin = begin;
  W.stop = () => { W.left = true; W.on = false; clearTimeout(W.timer); state(); if (E.net.quit) E.net.quit().catch(() => {}); };
  W.leave = async () => { if (W.left) { return; } E.emit('leaving'); const bye = soon(E.net.leave(), 4); W.stop(); try { await bye; } catch (e) { /* it'll be noticed */ } };
  document.addEventListener('visibilitychange', () => {
    if (W.left || !W.on) return;
    if (document.hidden) { clearTimeout(W.timer); E.emit('hidden'); E.net.pause(); }
    else { E.emit('shown'); E.net.resume().catch(gone); W.look(); }
  });
  addEventListener('online', () => { if (!W.left && W.on) { W.tries = 0; W.look(); } });
  addEventListener('offline', () => { if (!W.left && W.on) gone({code: 'offline'}); });
  addEventListener('pagehide', () => { if (!W.left && W.on) E.emit('hidden'); });
})();
