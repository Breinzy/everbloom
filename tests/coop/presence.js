// The two of them at the ranch at once: seeing each other, waving, and nobody's phone moving
// anybody else.
//   node tests/coop/presence.js [part of a name]        on the pretend ranch
//   REAL=1 node tests/coop/presence.js                  on the real one here (supabase start)
const REAL = !!process.env.REAL, {run, sleep, inside, at, lock, till} = REAL ? require('./reallib.js') : require('./lib.js');
const him = p => p.evaluate(() => { const h = EBShared.parts.people.him; return {x: h.x, y: h.y, here: h.here, a: h.a, moving: h.moving, dir: h.dir}; });
const me = p => p.evaluate(() => [witch.x, witch.y]);
const met = async (a, b) => { for (const x of [a, b]) if (!await till(x.p, () => EBShared.parts.people.him.here && EBShared.parts.people.him.a > .9)) throw new Error(x.uid + ' never saw the other'); };
const say = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e && !e.classList.contains('hide') ? e.textContent : ''; }, sel);

const tests = {
  'each sees the other where they are, walks alone, and there’s one of everybody': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec);
    await alec.p.evaluate(() => { EB.tap(400, 262); });
    is('he’s seen walking', await till(her.p, () => EBShared.parts.people.him.moving, null, 2500));
    await sleep(3400);
    const [x, y] = await me(alec.p), h = await him(her.p), H = await me(her.p);
    is('and where he stopped', Math.hypot(x - h.x, y - h.y) < 1.5 && !h.moving, [[x, y], h]);
    is('she hasn’t moved', Math.hypot(H[0] - 297, H[1] - 205) < 1, H);
    is('nor her camera to him', await her.p.evaluate(() => Math.abs(cam.x + VW / 2 - witch.x) < 60));
    const n = await her.p.evaluate(() => ({npc: typeof alecTick !== 'undefined' || typeof drawAlec !== 'undefined' || typeof ALEC !== 'undefined', pups: [typeof pup, pup && pup.key, tag && tag.key], pets: Z.pets ? Z.pets.length : 0}));
    is('no other Alec', !n.npc, n);
    const who = p => p.evaluate(() => { const was = [witchFrame, PE.folk.alec], out = {}; let n = 0; const P = S0().person; S0().person = (seat, a, al) => { out[seat] = (out[seat] || 0) + 1; return P(seat, a, al); }; draw(); S0().person = P; return out; function S0() { return EBShared.parts.stage; } });
    is('each drawn once, by whose seat it is', JSON.stringify([await who(her.p), await who(alec.p)].map(o => Object.entries(o).sort())) === '[[["alec",1],["her",1]],[["alec",1],["her",1]]]', [await who(her.p), await who(alec.p)]);
    await Promise.all([her.p.evaluate(() => EB.tap(250, 235)), alec.p.evaluate(() => EB.tap(470, 300))]); await sleep(4200);
    const [a, b, ha, hb] = await Promise.all([me(her.p), me(alec.p), him(alec.p), him(her.p)]);
    is('both off their own way, seen right on both', Math.hypot(a[0] - ha.x, a[1] - ha.y) < 1.5 && Math.hypot(b[0] - hb.x, b[1] - hb.y) < 1.5 && Math.hypot(a[0] - b[0], a[1] - b[1]) > 150, [a, ha, b, hb]);
  },
  'no more said than needed: six a second walking, next to nothing standing': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec); await sleep(1500);
    const sent = () => her.p.evaluate(() => EBShared.parts.people.sent);
    let a = await sent(); await sleep(6000); let b = await sent();
    is('standing', b - a <= 3, b - a);
    a = await sent(); await her.p.evaluate(() => { walkTo(560, 300); }); await sleep(3000); b = await sent();
    is('walking', b - a >= 12 && b - a <= 21, b - a);
  },
  'late, stale or somebody else’s: not listened to': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec); await sleep(500);
    const r = await her.p.evaluate(async () => {
      const O = EBShared.parts.people, g = O.count().gen, n = O.count().seq, was = [O.him.x, O.him.y], ok = [];
      const p = o => ({n: n + 50, g, z: 'home', t: performance.now(), x: 500, y: 300, d: 0, f: 0, m: 0, ...o});
      const still = () => Math.hypot(O.him.x - was[0], O.him.y - was[1]) < 2 && O.count().seq < n + 40;
      EBShared.emit('pose', p({n: Math.max(0, n - 1)}), 'alec'); ok.push(still());                       // late
      EBShared.emit('pose', p({g: g - 1}), 'alec'); ok.push(still());                                    // from a phone he's put down
      EBShared.emit('pose', p({}), 'her'); ok.push(still());                                             // on her own channel
      EBShared.emit('pose', p({x: 'a'}), 'alec'); EBShared.emit('pose', p({y: null}), 'alec'); EBShared.emit('pose', null, 'alec'); ok.push(still());
      EBShared.emit('pose', p({seat: 'her', name: 'Wren'}), 'alec'); await new Promise(f => setTimeout(f, 600)); ok.push(O.him.x > 480 && O.him.here);  // whatever it calls itself, it's him: there all at once, not gliding across
      return ok;
    });
    is('each', r.every(Boolean), r);
  },
  'she’s stood still, and he’s painted walking all the way: steps, not a slide': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec); await sleep(1500);
    for (const saver of [false, true]) {                                     // (thirty paints a second, and twelve: more than one step of the game to each)
      await her.p.evaluate(on => { EBShared.setDevice('saver', on); const S = EBShared.parts.stage, P = S.was = S.was || S.person; window.PAINTED = []; S.person = (seat, a, al) => { if (seat === EBShared.other) PAINTED.push(a.anim); return P(seat, a, al); }; }, saver);
      await alec.p.evaluate(x => { closeSheet(); EB.tap(x, 262); }, saver ? 290 : 400); await till(alec.p, () => witch.moving); await sleep(500); await her.p.evaluate(() => { PAINTED.length = 0; }); await sleep(900);
      const l = await her.p.evaluate(() => PAINTED.slice()), walk = l.filter(a => /_walk$/.test(a)).length; is(saver ? 'saving the battery' : 'as it comes', l.length > 5 && walk / l.length > .9, `${walk} of ${l.length}`); await till(alec.p, () => !witch.moving); await sleep(600);
      is('and then he’s stood still', await her.p.evaluate(() => /_idle$/.test(EBShared.parts.people.him.anim) && !EBShared.parts.people.him.moving));
    }
  },
  'a wave, a heart, “come see this”: a tap on them, before a walk to where they stand': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec);
    await alec.p.evaluate(() => walkTo(345, 236)); await sleep(1800);
    const w = await me(her.p);
    await her.p.evaluate(() => { const h = EBShared.parts.people.him; EB.tap(h.x, h.y - 20); });
    is('what she can do', /Wave.*♥.*Come see this/.test(await say(her.p, '#ebchip')), await say(her.p, '#ebchip'));
    const w2 = await me(her.p); is('and she’s not walking there', Math.hypot(w[0] - w2[0], w[1] - w2[1]) < 1);
    await her.p.evaluate(() => [...document.querySelectorAll('#ebchip button')].find(b => /Wave/.test(b.textContent)).click());
    is('he can wave back', await till(alec.p, () => /Wave back/.test((document.querySelector('#ebchip') || {}).textContent || '')));
    await alec.p.evaluate(() => document.querySelector('#ebchip button').click()); is('and does', await till(her.p, () => /Wave back/.test((document.querySelector('#ebchip') || {}).textContent || '')));
    // apart: something to come and see
    await alec.p.evaluate(() => { [witch.x, witch.y] = [560, 560]; witch.path = []; snapCam && snapCam(); }).catch(() => {});
    await sleep(900); await alec.p.evaluate(() => EBShared.parts.people.come());
    is('she’s told', await till(her.p, () => /found something/.test(document.querySelector('#eb-note').textContent)));
    const w3 = await me(her.p); await her.p.evaluate(() => document.querySelector('#eb-note .go').click()); await sleep(400);
    is('an arrow, and nobody walks', /spot/.test(await say(her.p, '#eb-arrow')) && Math.hypot(...(await me(her.p)).map((v, i) => v - w3[i])) < 1, await say(her.p, '#eb-arrow'));
    await her.p.evaluate(() => document.querySelector('#eb-arrow').click()); is('put away with a tap', await till(her.p, () => !EBShared.parts.people.pointing() && document.querySelector('#eb-arrow').classList.contains('hide'), null, 2000));
  },
  'the screen goes off: gone at once, and back once': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec);
    await lock(alec.p); is('gone', await till(her.p, () => !EBShared.parts.people.him.here, null, 3000)); await sleep(700);
    is('and not left standing there', (await him(her.p)).a === 0);
    const n = await alec.p.evaluate(() => EBShared.parts.people.sent); await sleep(1500); is('nothing sent with it off', await alec.p.evaluate(() => EBShared.parts.people.sent) === n);
    await lock(alec.p, false); is('back', await till(her.p, () => EBShared.parts.people.him.here, null, 9000)); is('and he sees her', await till(alec.p, () => EBShared.parts.people.him.here, null, 6000));
  },
  'the signal goes: gone in a while, never a ghost, and the one left carries on': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec);
    await alec.cut(true);
    is('his says so, and changes nothing', await till(alec.p, () => !EBShared.parts.world.live() && !document.querySelector('#ebnet').classList.contains('hide'), null, 25000));
    is('hers lets him go', await till(her.p, () => !EBShared.parts.people.him.here, null, 18000));
    is('and she’s fine', await her.p.evaluate(() => EBShared.parts.world.live()));
    await alec.cut(false); is('back again', await till(her.p, () => EBShared.parts.people.him.here, null, 20000)); is('both ways', await till(alec.p, () => EBShared.parts.people.him.here && EBShared.parts.world.live(), null, 9000));
  },
  'going leaves nothing running': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec);
    await alec.p.evaluate(() => EBShared.parts.world.leave()); is('gone', await till(her.p, () => !EBShared.parts.people.him.here, null, 4000)); await sleep(500);
    const n = await alec.p.evaluate(() => [EBShared.net.count().channels, EBShared.parts.people.sent, EBShared.parts.world.polls]); await sleep(2500);
    is('no channels, no poses, no asking', JSON.stringify(await alec.p.evaluate(() => [EBShared.net.count().channels, EBShared.parts.people.sent, EBShared.parts.world.polls])) === JSON.stringify([0, n[1], n[2]]), n);
  },
};
if (REAL) Object.assign(tests, {
  'another phone takes his seat: the first can’t speak, act or hear any more, and there’s still one of him': async ({two, hand, P, is, inn}) => {
    const {her, alec} = await two(); await met(her, alec);
    // his first phone, kept talking by somebody who'd changed it: the game's own goodbye taken out
    const old = await alec.p.evaluate(() => { const N = EBShared.net, W = EBShared.parts.world; window.OLD = {world: W.world, key: W.key, topics: N.sb.getChannels().map(c => c.topic)}; return OLD; });
    const h0 = await hand(P.alec);                                          // a line of his own, from before the takeover
    const j0 = await h0.join(); await at(alec.p, 'taken');
    const mine = await h0.listen(`ranch:${h0.world}:${h0.key}:alec`, {}), theirs = await h0.listen(`ranch:${h0.world}:${h0.key}:her`), news = await h0.listen(`ranch:${h0.world}:${h0.key}:news`);
    is('on the second phone, all’s well', mine.how === 'in' && theirs.how === 'in' && news.how === 'in', [mine.how, theirs.how, news.how]);
    await till(her.p, k => EBShared.parts.world.key === k, h0.key);
    const third = await inn(P.alec); await met(her, {p: third, uid: 'third'});
    is('the second phone can’t do anything now', (await h0.act({kind: 'recall', id: crypto.randomUUID(), v: 1, me: [300, 300]})).no === 'taken');
    theirs.heard.length = news.heard.length = 0;
    const before = await him(her.p);
    await mine.say('pose', {n: 9e6, g: 999, z: 'home', t: 1, x: 700, y: 700, d: 0, f: 0, m: 0}); await mine.say('note', {k: 'wave', g: 999});
    await her.p.evaluate(() => EB.tap(250, 235)); await sleep(1800);
    const after = await him(her.p); is('nor be seen', Math.hypot(before.x - after.x, before.y - after.y) < 3 && after.here, [before, after]);
    is('nor hear her any more', theirs.heard.length === 0 && news.heard.length === 0, [theirs.heard.length, news.heard.length]);
    is('one of him', await her.p.evaluate(() => EBShared.net.count().channels) === 3);
  },
  'speaking on her channel, or as the ranch, is refused': async ({hand, P, is}) => {
    const her = await hand(P.her), alec = await hand(P.alec); await her.join(); await alec.join();
    const t = l => `ranch:${alec.world}:${alec.key}:${l}`, ears = await her.listen(t('her')), ears2 = await her.listen(t('news')), a = await alec.listen(t('her')), n = await alec.listen(t('news')), m = await alec.listen(t('alec')), e3 = await her.listen(t('alec'));
    is('he can hear both', a.how === 'in' && n.how === 'in');
    await a.say('pose', {n: 1}); await n.say('news', {kind: 'rev', rev: 99, key: alec.key}); await m.say('pose', {n: 1}); await sleep(1200);
    is('neither gets through', ears.heard.length === 0 && ears2.heard.length === 0, [ears.heard, ears2.heard]); is('his own does', e3.heard.length === 1, e3.heard);
  },
});
run(tests, 2);
