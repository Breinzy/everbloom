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
      const one = async (uid, who) => { const c = await t.ctx(), p = await inn(who, c); return {p, c, uid, home: t.url + 'our-ranch.html', act: a => p.evaluate(a => EBShared.net.submit(a).then(r => r.result, e => ({no: e.code})), a),
        // the ranch hears it and does it, and the answer never gets back (the next n of them)
        lose: async n => { let k = n; await c.route('**/rpc/ranch_act', async r => { if (k > 0) { k--; await r.fetch(); await r.abort(); } else await r.continue(); }); },
        cut: async on => { await c.setOffline(on); if (on) await p.evaluate(() => EBShared.net.sb.realtime.disconnect()); }}; };
      const [her, alec] = await Promise.all([one('her', P.her), one('alec', P.alec)]);
      const w = P.world, q = D.db, one1 = async (s, v = []) => (await q(s, [w, ...v]))[0], bump = () => q('update ranch.worlds set rev = rev + 1 where id = $1', [w]);
      const ranch = {basket: async () => Object.fromEntries((await q('select item, n from ranch.basket where world_id = $1 and n > 0', [w])).map(r => [r.item, r.n])), bed: async i => { const b = await one1('select * from ranch.beds where world_id = $1 and bed = $2', [i]); return {id: b.planting, crop: b.crop, wet: !!b.watered, left: b.left_s}; },
        rev: async () => +(await one1('select rev from ranch.worlds where id = $1')).rev, events: async () => (await q('select rev::int, seat, kind, subject, data from ranch.events where world_id = $1 order by rev', [w])),
        // time going by: everything that was, was that much longer ago
        pass: async secs => { await q('update ranch.beds set watered = watered - make_interval(secs => $2) where world_id = $1', [w, secs]); await bump(); },
        need: n => q('update ranch.worlds set need = $2 where id = $1', [w, n]),
        failing: async on => { const n = 'fail_' + w.replace(/-/g, ''); if (on) { await q(`create function ranch.${n}() returns trigger language plpgsql as $f$ begin raise exception 'the event book is jammed'; end $f$`); await q(`create trigger ${n} before insert on ranch.events for each row when (new.world_id = '${w}') execute function ranch.${n}()`); } else await q(`drop function ranch.${n}() cascade`); },
        put: async (i, o) => { await q('update ranch.beds set v = v + 1, planting = $3, crop = $4, left_s = $5, watered = case when $6 then now() end where world_id = $1 and bed = $2', [w, i, o.id, o.crop, o.left || 0, !!o.wet]); await bump(); },
        give: async (item, n) => { await q('insert into ranch.basket values ($1, $2, $3) on conflict (world_id, item) do update set n = $3', [w, item, n]); await bump(); },
        caught: async (species, size, seat, helper = null) => { await q('insert into ranch.catches values (gen_random_uuid(), $1, $4, $2, $5, $3, clock_timestamp())', [w, species, size, seat, helper]); await q('insert into ranch.discoveries values ($1, $2, $3, $4, clock_timestamp()) on conflict do nothing', [w, species, seat, helper]); await bump(); },
        down: async () => { await q('update ranch.play_ball set ends = least(ends, now()) where world_id = $1', [w]); await bump(); }, since: secs => q('update ranch.goes set t = t - make_interval(secs => $2) where world_id = $1', [w, secs]),
        used: async (games, throws, secs = 600) => { await q('update ranch.carrot set games = $2, throws = $3, t = t - make_interval(secs => $4) where world_id = $1', [w, games, throws, secs]); await bump(); },
        habits: async (fond, seat, hello = {}) => { for (const p in fond) for (const k in fond[p]) await q("insert into ranch.fond values ($1, $2, $3, $4, now() - interval '25 hours') on conflict (world_id, pet, place) do update set n = $4, t = excluded.t", [w, p, k, fond[p][k]]); for (const p in hello) await q("insert into ranch.hellos values ($1, $2, $3, $4, now() - interval '25 hours') on conflict (world_id, seat, pet) do update set n = $4, t = excluded.t", [w, seat, p, hello[p]]); await bump(); },
        corner: async (n, v = null, secs = 0) => { await q('delete from ranch.nook_has where world_id = $1', [w]); for (const k of [n.plants, n.shelter].filter(Boolean)) await q("insert into ranch.nook_has values ($1, $2, 'her', now())", [w, k]);
          await q(`insert into ranch.nooks (world_id, plants, shelter, food, visit, who, coat, trait, comes) values ($1, $2, $3, $4, case when $5::text is not null then gen_random_uuid() end, $5, $6, $7, clock_timestamp() - make_interval(secs => $8))
            on conflict (world_id) do update set plants = $2, shelter = $3, food = $4, visit = excluded.visit, who = $5, coat = $6, trait = $7, comes = excluded.comes, her = null, alec = null`, [w, n.plants || null, n.shelter || null, n.food || null, v && v.who, v && v.coat, v && v.trait, secs]); await bump(); },
        on: async secs => { await q('update ranch.nooks set comes = comes - make_interval(secs => $2), her = her - make_interval(secs => $2), alec = alec - make_interval(secs => $2) where world_id = $1', [w, secs]); await bump(); },
        later: async mins => { for (const t of ['fond', 'hellos']) await q(`update ranch.${t} set t = t - make_interval(mins => $2) where world_id = $1`, [w, mins]); await bump(); }};
      return {her, alec, ranch, all: [her, alec]};
    };
    try { await f({...t, two, D, db: D.db, P, hand: async who => { const h = await hand(who); hands.push(h); return h; }, inn}); }
    finally { for (const h of hands) await h.close().catch(() => {}); }
  }]));
  await lib.run(wrap, n, {...site});
}
module.exports = {...lib, run, hand, dev};
