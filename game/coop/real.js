'use strict';
// The way to the real ranch: signing in, asking for things, and the live channels where they
// see each other. Everything else only knows join, snapshot, submit, sendPose, leave (and a
// few small ones like them), so the pretend ranch in fake.js can stand in for all of this.
//
// In the page there's the project's address and its publishable key, and those aren't secrets:
// they open nothing by themselves. What anyone may do is settled in the database.
(() => {
  const E = window.EBShared;
  const KNOWN = new Set(['signed_out', 'stranger', 'taken', 'update', 'bad_request', 'reused', 'broken']);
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
      if (r.status === 401 || r.status === 403 || /JWT/.test(m)) throw oops('signed_out', m);
      throw oops(r.status >= 400 && r.status < 500 ? 'broken' : 'offline', m);
    };
    const here = () => ({world, session});

    // ---------------------------------------------------------------- the channels: mine to speak on, theirs to hear, and the ranch's own
    function drop() { const c = chans; chans = null; if (c) for (const x of [c.mine, c.theirs, c.news]) sb.removeChannel(x); }
    // done when the news can be heard (or it's plain it can't, for now: the ranch can still be asked, just not listened to)
    async function hear(k) {
      if (key === k && chans) return;
      drop(); key = k;
      if (!k) return;
      const n = ++ours, other = seat === 'her' ? 'alec' : 'her', at = last => `ranch:${world}:${k}:${last}`;
      await sb.realtime.setAuth().catch(() => {});
      if (n !== ours) return;
      const mine = sb.channel(at(seat), {config: {private: true, broadcast: {self: false, ack: false}, presence: {key: session}}});
      const theirs = sb.channel(at(other), {config: {private: true, broadcast: {self: false}}}), news = sb.channel(at('news'), {config: {private: true}});
      chans = {mine, theirs, news};
      // who it's from is the channel it came on: what it says about itself isn't asked
      theirs.on('broadcast', {event: 'pose'}, m => say('pose', m.payload, other)).on('broadcast', {event: 'note'}, m => say('note', m.payload, other))
        .on('presence', {event: 'sync'}, () => say('there', Object.keys(theirs.presenceState()), other));
      news.on('broadcast', {event: 'news'}, m => { if (m.payload && m.payload.key === key) say('news', m.payload); });
      const on = (c, f) => new Promise(ok => { c.subscribe(s => { if (!chans || n !== ours) return; if (s === 'SUBSCRIBED') { if (f) f(); ok(true); } else { ok(false); if (!gone) say('status', s === 'CLOSED' ? 'closed' : 'offline'); } }); setTimeout(ok, 7000, false); });
      const all = [on(mine, () => mine.track({gen: 1}).catch(() => {})), on(theirs), on(news, () => say('status', 'live'))];
      await Promise.all(all);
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
        world = got.world; session = got.session; seat = got.seat; gone = false; key = null;
        await hear(got.key);
        return got;
      },
      listen: hear,
      snapshot: () => ask('ranch_snapshot', here()), check: () => ask('ranch_check', here()),
      submit: request => ask('ranch_act', {...here(), request}), receipt: action => ask('ranch_receipt', {...here(), action}), ack: rev => ask('ranch_ack', {...here(), rev}),
      sendPose: p => speak('pose', p), sendNote: n => speak('note', n),
      async leave() { const h = here(); gone = true; ours++; drop(); key = null; session = null; if (h.session) await ask('ranch_leave', h).catch(() => {}); await sb.removeAllChannels(); },
      on(k, f) { heard[k] = f; },
      // the screen's off: stop saying we're here, and let the line rest. Back again: whatever dropped is picked up
      pause() { if (chans) chans.mine.untrack().catch(() => {}); sb.auth.stopAutoRefresh(); },
      async resume() {
        sb.auth.startAutoRefresh();
        if (gone || !key) return;
        const k = key, fine = chans && [chans.mine, chans.theirs, chans.news].every(c => c.state === 'joined') && sb.realtime.isConnected();
        if (fine) { chans.mine.track({gen: 1}).catch(() => {}); return; }
        drop(); key = null; await hear(k);
      },
      count: () => ({channels: sb.getChannels().length, listeners: Object.keys(heard).length}),
    };
  };
})();
