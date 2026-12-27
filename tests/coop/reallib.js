// The checks that need the real thing: a real database, sign-in and live channels, on this
// computer (supabase start, in the repo). Every check makes its own two people and their own ranch.
const lib = require('./lib.js'), path = require('path');
const dev = () => import(path.join(lib.HERE, 'tools/coop/dev.mjs'));
const {createClient} = require(path.join(lib.HERE, 'tools/coop/node_modules/@supabase/supabase-js'));
// one phone with no game on it: signed in (or not), asking for things straight
async function hand(who, o = {}) {
  const D = await dev(), s = D.stack(), sb = createClient(s.url, s.key, {auth: {persistSession: false, autoRefreshToken: false}});
  if (who) { const {error} = await sb.auth.signInWithPassword(who); if (error) throw new Error('sign in: ' + error.message); }
  const h = {sb, who, async rpc(fn, args) { const r = await sb.rpc(fn, args); return r.error ? {no: r.error.message, code: r.error.code, status: r.status} : {ok: r.data === null ? true : r.data}; },
    async join() { const r = await h.rpc('ranch_join', {client: 1}); if (r.ok) Object.assign(h, {world: r.ok.world, session: r.ok.session, seat: r.ok.seat, key: r.ok.key, snap: r.ok.snapshot}); return r; },
    act: (request, over = {}) => h.rpc('ranch_act', {world: h.world, session: h.session, request, ...over}),
    look: async () => (await h.rpc('ranch_snapshot', {world: h.world, session: h.session})).ok,
    // can they get onto a channel? 'in' or 'no', and what they hear on it
    async listen(topic, opts = {}) {
      const heard = [], c = sb.channel(topic, {config: {private: true, broadcast: {self: false, ack: true}, ...opts}});
      c.on('broadcast', {event: '*'}, m => heard.push([m.event, m.payload]));
      await sb.realtime.setAuth();
      const how = await new Promise(ok => { c.subscribe(s => { if (s === 'SUBSCRIBED') ok('in'); else if (s !== 'CLOSED') ok('no'); }); setTimeout(ok, 6000, 'no'); });
      return {how, heard, c, say: (event, payload) => c.send({type: 'broadcast', event, payload})};
    },
    async close() { await sb.removeAllChannels(); sb.realtime.disconnect(); }};
  return h;
}
// the preview for this database, and both of them on it, signed in as people do: at the gate
async function run(tests, n = 2) {
  const D = await dev(), s = D.stack();
  const site = {args: [], env: {EB_COOP_URL: s.url, EB_COOP_KEY: s.key}};
  const wrap = Object.fromEntries(Object.entries(tests).map(([k, f]) => [k, async t => {
    const hands = [], P = await D.pair();
    const inn = async (who, c) => {
      const ctx = c || await t.ctx(), p = lib.watch(await ctx.newPage());
      await p.goto(t.url + 'our-ranch.html');
      await lib.at(p, 'hello');
      await p.fill('#door [name=email]', who.email); await p.fill('#door [name=password]', who.password); await p.click('#door [type=submit]');
      await lib.inside(p);
      return p;
    };
    // both of them there, on their own phones
    const two = async () => {
      const one = async (uid, who) => { const c = await t.ctx(), p = await inn(who, c); return {p, c, uid, act: a => p.evaluate(a => EBShared.net.submit(a).then(r => r.result, e => ({no: e.code})), a),
        cut: async on => { await c.setOffline(on); if (on) await p.evaluate(() => EBShared.net.sb.realtime.disconnect()); }}; };
      const [her, alec] = await Promise.all([one('her', P.her), one('alec', P.alec)]);
      return {her, alec, all: [her, alec]};
    };
    try { await f({...t, two, D, db: D.db, P, hand: async who => { const h = await hand(who); hands.push(h); return h; }, inn}); }
    finally { for (const h of hands) await h.close().catch(() => {}); }
  }]));
  await lib.run(wrap, n, {...site});
}
module.exports = {...lib, run, hand, dev};
