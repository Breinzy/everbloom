'use strict';
// The way to the real ranch: signing in, asking for things, and the live channels where they
// see each other. Everything else only knows join, snapshot, submit, sendPose, leave (and a
// few small ones like them), so the pretend ranch in fake.js can stand in for all of this.
//
// In the page there's the project's address and its publishable key, and those aren't secrets:
// they open nothing by themselves. What anyone may do is settled in the database.
(() => {
  const E = window.EBShared;
  const KNOWN = new Set(['signed_out', 'stranger', 'taken', 'update', 'shut', 'bad_request', 'reused', 'broken']);
  const oops = (code, why) => Object.assign(new Error(why || code), {code});
  E.realNet = config => {
    const sb = window.EB_SUPABASE.createClient(config.url, config.key, {
      auth: {storageKey: 'ebranch.auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false},
      realtime: {params: {eventsPerSecond: 20}},
    });
    const heard = {}, say = (k, ...a) => { if (heard[k]) heard[k](...a); };
    let world = null, session = null, seat = null, key = null, chans = null, gone = false, ours = 0;

    const ask = async (fn, args) => {
      let r;
      try { r = await sb.rpc(fn, args); } catch (e) { throw oops('offline', String(e)); }
      if (!r.error) return r.data;
      const m = r.error.message || '';
      if (KNOWN.has(m)) throw oops(m);
      if (r.status === 403 && /permission denied for function/.test(m)) throw oops('shut', m);      // signed in, and nobody's let in: it's been switched off (docs/coop-setup.md)
      if (r.status === 401 || r.status === 403 || /JWT/.test(m)) throw oops('signed_out', m);
      throw oops(r.status >= 400 && r.status < 500 ? 'broken' : 'offline', m);
    };
    const here = () => ({world, session});

    // ---------------------------------------------------------------- the channels: mine to speak on, theirs to hear, and the ranch's own
    // The ranch's first, as that's where it says the channels have changed. If somebody else came
    // in while this phone was on its way, the ones it was given are already the old ones: the
    // server won't let it on, and makes it wait for asking. So it asks again which they are, and
    // starts over on a new line.
    let wanted = null, latest = null, dropping = Promise.resolve(), cut = () => {};
    const rest = ms => new Promise(ok => setTimeout(ok, ms));
    function drop() {
      const c = chans; chans = null;
      if (!c) return dropping;
      return dropping = dropping.then(async () => {
        const all = Object.values(c), stuck = all.some(x => x.state !== 'joined');
        await Promise.race([Promise.all(all.map(x => sb.removeChannel(x).catch(() => {}))), rest(1500)]);
        if (stuck) await Promise.race([sb.realtime.disconnect(), rest(2500)]);
      });
    }
    let opening = 0;
    const hear = k => { if (wanted === k && k && chans) return latest; opening++; return latest = open(k).finally(() => { opening--; }); };
    const well = () => { const c = chans; return !!c && !!c.mine && !!c.theirs && Object.values(c).every(x => x.state === 'joined') && sb.realtime.isConnected(); };
    // whatever the line's been through, back on it
    const mend = () => { if (gone || !key || well()) return null; if (opening) return latest; wanted = null; return hear(key); };
    async function open(k) {
      wanted = key = k; cut();
      const n = ++ours, stopped = new Promise(ok => { cut = ok; }), off = () => n !== ours;
      await drop();
      if (off()) return latest;
      if (!k) return;
      const other = seat === 'her' ? 'alec' : 'her', at = last => `ranch:${world}:${k}:${last}`;
      await sb.realtime.setAuth().catch(() => {});
      if (off()) return latest;
      const on = (c, f) => Promise.race([stopped, rest(7000), new Promise(ok => c.subscribe(s => {
        if (off()) return;
        if (s === 'SUBSCRIBED') { if (f) f(); ok(); } else { ok(); if (!gone) say('status', s === 'CLOSED' ? 'closed' : 'offline'); }
      }))]);
      const c = chans = {news: sb.channel(at('news'), {config: {private: true}})};
      c.news.on('broadcast', {event: 'news'}, m => { if (m.payload && m.payload.key === key) say('news', m.payload); });
      (async () => {                                                        // is it still the right key, if it's taking its time?
        for (const ms of [900, 2000, 3000]) {
          await rest(ms); if (off() || c.news.state === 'joined') return;
          const now = await ask('ranch_check', here()).catch(() => null);
          if (!off() && now && now.key !== k) { say('key', now.key); hear(now.key); return; }
        }
      })();
      await on(c.news, () => say('status', 'live'));
      if (off()) return latest;
      c.mine = sb.channel(at(seat), {config: {private: true, broadcast: {self: false, ack: false}, presence: {key: session}}});
      c.theirs = sb.channel(at(other), {config: {private: true, broadcast: {self: false}}});
      // who it's from is the channel it came on: what it says about itself isn't asked
      c.theirs.on('broadcast', {event: 'pose'}, m => say('pose', m.payload, other)).on('broadcast', {event: 'note'}, m => say('note', m.payload, other))
        .on('presence', {event: 'sync'}, () => say('there', Object.keys(c.theirs.presenceState()), other));
      await Promise.all([on(c.mine, () => { c.mine.track({gen: 1}).catch(() => {}); say('speaking'); }), on(c.theirs)]);
      if (off()) return latest;
    }
    const speak = (event, payload) => { const c = chans && chans.mine; if (c && c.state === 'joined') c.send({type: 'broadcast', event, payload}).catch(() => {}); };

    return {
      kind: 'real', sb,
      async who() {
        const {data, error} = await sb.auth.getSession();
        if (data && data.session) return data.session.user.id;
        if (error && error.name === 'AuthRetryableFetchError') throw oops('offline', error.message);          // (she's signed in, there's just no signal to say so)
        return null;
      },
      async signIn(email, password) {
        const {data, error} = await sb.auth.signInWithPassword({email, password});
        if (error) throw oops(error.status === 400 || error.status === 422 ? 'wrong' : 'offline', error.message);
        return data.user.id;
      },
      async signOut() { drop(); await sb.auth.signOut({scope: 'local'}); },
      async join(client) {
        const got = await ask('ranch_join', {client});
        world = got.world; session = got.session; seat = got.seat; gone = false; wanted = null;
        await hear(got.key);
        got.key = key;                                                      // (it may have changed on the way in)
        return got;
      },
      listen: hear, mend,
      snapshot: () => ask('ranch_snapshot', here()), check: () => ask('ranch_check', here()),
      submit: request => ask('ranch_act', {...here(), request}), receipt: action => ask('ranch_receipt', {...here(), action}), ack: rev => ask('ranch_ack', {...here(), rev}),
      sendPose: p => speak('pose', p), sendNote: n => speak('note', n),
      // off the line, without a word to anybody: another phone has this seat now
      async quit() { gone = true; ours++; cut(); key = wanted = null; session = null; await drop(); await sb.removeAllChannels(); },
      async leave() { const h = here(); const q = this.quit(); if (h.session) await ask('ranch_leave', h).catch(() => {}); await q; },
      on(k, f) { heard[k] = f; },
      // the screen's off: stop saying we're here, and let the line rest. Back again: whatever dropped is picked up
      pause() { if (chans && chans.mine) chans.mine.untrack().catch(() => {}); sb.auth.stopAutoRefresh(); },
      async resume() {
        sb.auth.startAutoRefresh();
        if (well()) chans.mine.track({gen: 1}).catch(() => {}); else await mend();
      },
      count: () => ({channels: sb.getChannels().length, listeners: Object.keys(heard).length}),
    };
  };
})();
