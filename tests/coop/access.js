// Who can get in, on the real database: the two it belongs to, and nobody else by any way there is.
//   node tests/coop/access.js [part of a name]      (needs: supabase start)
const {run, sleep, inside, at, watch} = require('./reallib.js');
const NOBODY = '00000000-0000-0000-0000-000000000000';

run({
  'either of them opens the same ranch, with the other one off': async ({P, inn, is, db}) => {
    const see = p => p.evaluate(() => { const W = EBShared.parts.world, n = W.snap; return {w: W.world, seat: E_seat(), rev: n.rev, beds: JSON.stringify(n.beds), basket: JSON.stringify(n.basket), me: n.me.name}; function E_seat() { return EBShared.seat; } });
    const a = await inn(P.her), A = await see(a); await a.context().close();
    const b = await inn(P.alec), B = await see(b);
    is('the same one', A.w === P.world && B.w === P.world && A.beds === B.beds && A.basket === B.basket && A.rev === B.rev, [A.w, B.w]);
    is('each as themselves', A.seat === 'her' && B.seat === 'alec' && A.me === 'Wren' && B.me === 'Alec', [A.seat, B.seat]);
    is('drawn as themselves', await b.evaluate(() => look.name === 'Alec'));
    await b.reload(); await inside(b); is('still signed in after closing', await b.evaluate(() => EBShared.seat) === 'alec');
  },
  'a wrong password stops at the gate, and so does somebody else': async ({P, D, ctx, url, is, db}) => {
    const c = await ctx(), p = watch(await c.newPage()); await p.goto(url + 'our-ranch.html'); await at(p, 'hello');
    await p.fill('#door [name=email]', P.her.email); await p.fill('#door [name=password]', 'not-this-one'); await p.click('#door [type=submit]');
    await p.waitForFunction(() => document.querySelector('#door .no').textContent, null, {timeout: 9000});
    is('told so, kindly', /not it/.test(await p.evaluate(() => document.querySelector('#door .no').textContent)));
    const x = await D.person('third');
    await p.fill('#door [name=email]', x.email); await p.fill('#door [name=password]', x.password); await p.click('#door [type=submit]'); await at(p, 'stranger');
    is('not theirs, and no game behind it', await p.evaluate(() => !window.EB));
    is('no ranch was made for them', (await db('select count(*)::int n from ranch.members where user_id = $1', [x.id]))[0].n === 0);
  },
  'no sign-in, or a third account: nothing, even knowing the ranch’s number': async ({P, D, hand, is, db}) => {
    const her = await hand(P.her); await her.join();
    const none = await hand(null), x = await hand(await D.person('third'));
    const calls = [['ranch_join', {client: 1}], ['ranch_snapshot', {world: P.world, session: her.session}], ['ranch_check', {world: P.world, session: her.session}], ['ranch_leave', {world: P.world, session: her.session}]];
    for (const [fn, args] of calls) {
      const a = await none.rpc(fn, args), b = await x.rpc(fn, args);
      is(fn + ' without signing in', !!a.no && a.code === '42501', a); is(fn + ' as somebody else', b.no === 'stranger', b);
    }
    // the tables themselves, and the private functions, by every name the API might know them
    for (const h of [none, x, her]) for (const t of ['worlds', 'members', 'beds', 'basket', 'crops']) {
      const r = await h.sb.from(t).select('*'), r2 = await h.sb.schema('ranch').from(t).select('*');
      is(`${t} can't be read (${h.who ? 'signed in' : 'not'})`, !!r.error && !!r2.error, [r.data, r2.data]);
    }
    const w = await her.sb.schema('ranch').rpc('make_world', {her: her.world, alec: her.world, her_name: 'a', alec_name: 'b'}); is('no making a ranch', !!w.error, w.data);
    // the live channels
    for (const h of [none, x]) for (const last of ['her', 'alec', 'news']) { const l = await h.listen(`ranch:${P.world}:${her.key}:${last}`); is(`${h.who ? 'a third account' : 'nobody'} can't hear ${last}`, l.how === 'no', l.how); }
    const pub = her.sb.channel('ranch:lobby', {config: {private: true}}); is('nor any other channel for one of the two', await new Promise(ok => { pub.subscribe(s => ok(s)); setTimeout(ok, 5000, 'nothing'); }) !== 'SUBSCRIBED');
    is('and it’s all as it was', (await db('select rev::int, (select count(*)::int from ranch.members where world_id = w.id) m from ranch.worlds w where id = $1', [P.world]))[0].rev === 1);
  },
  'one who lives here still can’t change a bed, a coin or a place by hand': async ({P, hand, is, db}) => {
    const her = await hand(P.her); await her.join();
    for (const sch of ['public', 'ranch']) {
      const s = her.sb.schema(sch);
      for (const [t, how] of [['beds', q => q.update({crop: 'starlily', left_s: 0}).eq('bed', 7)], ['basket', q => q.insert({world_id: P.world, item: 'coin', n: 999})], ['basket', q => q.update({n: 999}).eq('item', 'seed_radish')], ['members', q => q.update({seat: 'alec'}).eq('user_id', P.her.id)], ['members', q => q.insert({world_id: P.world, user_id: P.her.id, seat: 'alec', name: 'x'})], ['worlds', q => q.delete().eq('id', P.world)]]) {
        const r = await how(s.from(t)); is(`${sch}.${t}`, !!r.error, r);
      }
    }
    const d = await db('select (select n from ranch.basket where world_id = $1 and item = \'seed_radish\') n, (select count(*)::int from ranch.basket where world_id = $1) k, (select crop from ranch.beds where world_id = $1 and bed = 7) c', [P.world]);
    is('nothing moved', d[0].n === 4 && d[0].k === 3 && d[0].c === null, d[0]);
    // and in the database itself, whatever the API does: signed in, no right to any table there
    const g = await db("select table_name, privilege_type, grantee from information_schema.role_table_grants where table_schema = 'ranch' and grantee in ('anon', 'authenticated', 'PUBLIC')"); is('no rights to any table', g.length === 0, g);
    const f = await db("select p.proname, p.pronamespace::regnamespace::text s from pg_proc p where p.pronamespace in ('ranch'::regnamespace, 'public'::regnamespace) and has_function_privilege('anon', p.oid, 'execute')"); is('nothing at all for someone not signed in', f.length === 0, f);
    const open = await db("select proname from pg_proc where pronamespace = 'ranch'::regnamespace and has_function_privilege('authenticated', oid, 'execute') order by 1"); is('only the few', open.every(o => /^(do_|may$)/.test(o.proname)), open.map(o => o.proname));
    const path0 = await db("select proname from pg_proc where pronamespace in ('ranch'::regnamespace, 'public'::regnamespace) and not coalesce(proconfig::text like '%search_path=\"\"%' or proconfig::text like '%search_path=%', false)"); is('every one with a set search path', path0.length === 0, path0);
    const rls = await db("select relname from pg_class where relnamespace = 'ranch'::regnamespace and relkind = 'r' and not relrowsecurity"); is('every table locked by row as well', rls.length === 0, rls);
  },
  'one phone at a time in each seat: the newer one has it': async ({P, hand, inn, is}) => {
    const p = await inn(P.her);
    const old = await p.evaluate(() => ({world: EBShared.parts.world.world, key: EBShared.parts.world.key}));
    const h = await hand(P.her); await h.join();
    await at(p, 'taken'); is('the first is told', true);
    is('and is out of it', await p.evaluate(() => { const W = EBShared.parts.world; return !W.live() && EBShared.net.count().channels; }) <= 3);
    is('new channels', h.key !== old.key);
    const alec = await hand(P.alec); await alec.join();
    is('the old channel’s no way in', (await alec.listen(`ranch:${old.world}:${old.key}:her`)).how === 'no');
    is('nor one that’s only just been', (await alec.listen(`ranch:${old.world}:${h.key}:her`)).how === 'no');
    is('the one there is, is', (await alec.listen(`ranch:${old.world}:${alec.key}:her`)).how === 'in');
    is('hearing her channel isn’t speaking on it', await (async () => { const her = await hand(P.alec); her.key = alec.key; const l = await alec.listen(`ranch:${old.world}:${alec.key}:news`); const r = await l.say('news', {kind: 'rev', rev: 99, key: alec.key}); return r; })() !== 'ok');
    await p.evaluate(() => document.querySelector('#door [data-do=again]').click()); await inside(p); is('and back, by asking', await p.evaluate(() => EBShared.parts.world.live()));
  },
  'an old build is asked to update, and changes nothing': async ({P, db, ctx, url, is}) => {
    await db('update ranch.worlds set need = 99 where id = $1', [P.world]);
    const c = await ctx(), p = watch(await c.newPage()); await p.goto(url + 'our-ranch.html'); await at(p, 'hello');
    await p.fill('#door [name=email]', P.her.email); await p.fill('#door [name=password]', P.her.password); await p.click('#door [type=submit]'); await at(p, 'update');
    is('nobody’s in', (await db('select count(*)::int n from ranch.members where world_id = $1 and session is not null', [P.world]))[0].n === 0);
  },
  'no signal is not an empty ranch': async ({P, inn, is, url}) => {
    const p = await inn(P.her);
    await p.context().route('**/rest/v1/**', r => r.abort()); await p.reload(); await at(p, 'trouble');
    is('it says so, with no game behind it', await p.evaluate(() => !window.EB && !EBShared.parts.world));
    await p.context().unroute('**/rest/v1/**'); await p.evaluate(() => document.querySelector('#door [data-do=again]').click()); await inside(p); is('and in, when there is one', await p.evaluate(() => save.beds[5].ripe));
  },
}, 2);
