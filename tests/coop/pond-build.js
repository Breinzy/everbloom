// Our Fishing Spot: paid for once, put up once by either of them, done up by both, sat at together.
//   node tests/coop/pond-build.js [part of a name]        on the pretend ranch
//   REAL=1 node tests/coop/pond-build.js                  on the real one here (supabase start)
const REAL = !!process.env.REAL, {run, sleep, inside, till} = REAL ? require('./reallib.js') : require('./lib.js');
const id = () => crypto.randomUUID();
// (sent straight, then a look: what the game does after every tap of its own)
const act = async (x, kind, o = {}) => { const r = await x.act({kind, actionId: id(), ...o}); await x.p.evaluate(() => EBShared.parts.world.refresh()).catch(() => {}); return r; };
const tap = (x, px, py) => x.p.evaluate(([a, b]) => { EB.tap(a, b); }, [px, py]);
const site = (x, state) => till(x.p, s => EBShared.parts.world.snap.site.state === s, state, 9000);
const fixed = (x, slot, c) => till(x.p, ([s, c]) => ((EBShared.parts.world.snap.fix || {})[s] || {}).c === c, [slot, c], 6000);
const put = (x, px, py) => x.p.evaluate(([a, b]) => { witch.x = a; witch.y = b; witch.path = []; EBShared.parts.people.say(true); }, [px, py]);
const click = (x, sel) => x.p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);
const chip = (x, re) => x.p.evaluate(s => { const e = [...document.querySelectorAll('#ebchip button')].find(b => new RegExp(s).test(b.textContent)); if (e) e.click(); return !!e; }, re.source);
const again = x => x.p.goto(x.home).then(() => inside(x.p));
const seat = x => x.p.evaluate(() => { const P = EBShared.parts.pond, O = EBShared.parts.people; return {me: witch.sit ? P.sat : null, him: O.him.here && O.him.sit ? O.him.does.sit : null, at: [Math.round(witch.x), Math.round(witch.y)], him_at: [Math.round(O.him.x), Math.round(O.him.y)]}; });
const berries = async r => (await r.basket()).strawberry || 0;
const ready = async (two, built) => { const t = await two(); await t.ranch.give('strawberry', 3); await act(t.her, 'fund'); if (built) await act(t.alec, 'unpack'); await Promise.all(t.all.map(x => site(x, built ? 'built' : 'ready'))); return t; };

run({
  'both pay at once, twice over: three strawberries, one kit': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('strawberry', 7);
    const r = await Promise.all([her, alec, her, alec].map(x => act(x, 'fund')));
    is('one yes', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'have_it').length === 3, r); is('four left', await berries(ranch) === 4, await ranch.basket());
    is('one line in the book', (await ranch.events()).filter(e => e.kind === 'fund').length === 1); is('both see the kit', await site(her, 'ready') && await site(alec, 'ready'));
  },
  'not enough, or nothing to unpack: nothing moves': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('strawberry', 2); const rev = await ranch.rev();
    is('short', (await act(her, 'fund')).code === 'short'); is('nothing to unpack', (await act(alec, 'unpack')).code === 'unbuilt'); is('nothing to do up', (await act(her, 'decorate', {slot: 'glow', choice: 'moon', v: 1})).code === 'unbuilt');
    is('as it was', await berries(ranch) === 2 && await ranch.rev() === rev);
    for (const bad of [{cost: 0}, {state: 'built'}, {seat: 'alec'}, {paid: 'alec'}]) is('refused: ' + JSON.stringify(bad), (await act(her, 'fund', bad)).no === 'bad_request');
  },
  'it breaks halfway: the strawberries are still in the basket': async ({two, is}) => {
    const {her, ranch} = await two(); await ranch.give('strawberry', 3); const a = {kind: 'fund', actionId: id()};
    await ranch.failing(true); is('no', (await her.act(a)).no === 'broken'); is('three, still', await berries(ranch) === 3); await ranch.failing(false); is('and then it goes in', (await her.act(a)).ok && await berries(ranch) === 0);
    is('the same tap again: the same answer', (await her.act(a)).ok && await berries(ranch) === 0);
  },
  'from the first strawberries to the finished spot, by hand and alone': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await alec.p.goto('about:blank');
    await tap(her, 673, 511); is('the plan', await till(her.p, () => sheetOpen() === 'plan', null, 14000)); const said = await her.p.evaluate(() => document.querySelector('#sheet-body').textContent);
    is('what it costs, up front', /3 strawberries/.test(said) && /None in our basket yet/.test(said) && !/coin|gold/i.test(said), said); is('nothing to press she can’t have', !await click(her, '[data-pond=fund]'));
    await ranch.put(5, {id: 'first', crop: 'strawberry', wet: true}); is('she picks', (await act(her, 'harvest', {bedId: 5, plantingId: 'first'})).ok); await her.p.evaluate(() => EBShared.parts.world.refresh());
    is('the button’s there at once', await till(her.p, () => !!document.querySelector('[data-pond=fund]'))); await click(her, '[data-pond=fund]');
    is('the kit', await site(her, 'ready')); await tap(her, 693, 515); is('up it goes', await site(her, 'built')); is('three, spent', await berries(ranch) === 0);
    is('with a bit of a flourish', await her.p.evaluate(() => G.t - EBShared.parts.pond.builtAt < 6)); is('who did it', /Wren got the kit and put it up/.test(await her.p.evaluate(() => { EBShared.parts.stage.book(); return document.querySelector('#sheet-body').textContent; })));
    await her.p.evaluate(() => document.querySelector('#sheet-x').click()); await tap(her, 656, 511); is('and she can sit down there', await till(her.p, () => witch.sit, null, 8000)); await again(alec); is('there for him too, later', await site(alec, 'built'));
  },
  'she pays and goes, he goes too; the kit’s still there, and he finishes it': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('strawberry', 3); await act(her, 'fund'); for (const x of [her, alec]) await x.p.goto('about:blank'); await sleep(300);
    await again(alec); is('the kit', await site(alec, 'ready')); is('and who got it', await till(alec.p, () => sheetOpen() === 'since' && /Wren got the kit/.test(document.querySelector('#sheet-body').textContent))); await click(alec, '#sheet-x'); await put(alec, 640, 545); await tap(alec, 693, 515); is('he puts it up', await site(alec, 'built'));
    await alec.p.goto('about:blank'); await again(her); is('it’s there for her', await site(her, 'built'));
    is('and she’s told', await till(her.p, () => sheetOpen() === 'since' && /Alec put up our fishing spot/.test(document.querySelector('#sheet-body').textContent) && /With the kit you got/.test(document.querySelector('#sheet-body').textContent)), await her.p.evaluate(() => document.querySelector('#sheet-body').textContent));
    await again(alec); is('and still there for him', await site(alec, 'built')); is('put up once', (await ranch.events()).filter(e => e.kind === 'build').length === 1);
  },
  'both unpack at once: it goes up once': async ({two, is}) => {
    const {her, alec, ranch} = await ready(two); const r = await Promise.all([act(her, 'unpack'), act(alec, 'unpack')]);
    is('one yes', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'built').length === 1, r); is('one line', (await ranch.events()).filter(e => e.kind === 'build').length === 1); is('both see it', await site(her, 'built') && await site(alec, 'built'));
  },
  'she does the cushions as he does the lantern: both get their way': async ({two, is}) => {
    const {her, alec} = await ready(two, true); const r = await Promise.all([act(her, 'decorate', {slot: 'cushion', choice: 'meadow', v: 1}), act(alec, 'decorate', {slot: 'glow', choice: 'moon', v: 1})]);
    is('two yeses', r.every(x => x.ok), r); for (const x of [her, alec]) is(`${x.uid} sees both`, await fixed(x, 'cushion', 'meadow') && await fixed(x, 'glow', 'moon'));
    for (const bad of [{slot: 'cushion', choice: 'moon', v: 2}, {slot: 'roof', choice: 'rose', v: 1}, {slot: 'glow', choice: 'honey'}, {slot: 'glow', choice: 'honey', v: 2, x: 3}]) is('refused: ' + JSON.stringify(bad), (await act(her, 'decorate', bad)).no === 'bad_request');
  },
  'both do the lantern: the first stands, the second’s shown it and asked again': async ({two, is}) => {
    const {her, alec} = await ready(two, true); await put(her, 640, 530); await put(alec, 710, 535);
    await tap(her, 673, 507); await sleep(300); is('what to change', await chip(her, /Lantern/)); await click(her, '[data-try=moon]');
    is('tried on her phone only', await her.p.evaluate(() => EBShared.parts.pond.tried.glow === 'moon' && EBShared.parts.world.snap.fix.glow.c === 'honey'));
    const was = await alec.p.evaluate(() => witch.x); await tap(alec, 740, 560 - 30); await sleep(900); is('he’s walking about meanwhile', Math.abs(await alec.p.evaluate(() => witch.x) - was) > 4);
    is('he changes it first', (await act(alec, 'decorate', {slot: 'glow', choice: 'moon', v: 1})).ok && (await act(alec, 'decorate', {slot: 'glow', choice: 'honey', v: 2})).ok); await till(her.p, () => EBShared.parts.world.snap.fix.glow.v === 3);
    await click(her, '[data-keep]'); is('she’s shown his', await till(her.p, () => /Alec just chose Honey\. Still want yours\?/.test(document.querySelector('#sheet-body').textContent)), await her.p.evaluate(() => document.querySelector('#sheet-body').textContent));
    await click(her, '[data-keep]'); is('and gets hers', await fixed(alec, 'glow', 'moon') && await till(her.p, () => !sheetOpen()));
    await tap(her, 673, 507); await sleep(300); await chip(her, /Cushions/); await click(her, '[data-try=meadow]'); await click(her, '#sheet-x'); is('looked, and thought better of it', await her.p.evaluate(() => !EBShared.parts.pond.tried.cushion) && await fixed(her, 'cushion', 'rose'));
  },
  'they sit down together, in two places, whoever’s quicker': async ({two, is}) => {
    const {her, alec} = await ready(two, true); await put(her, 625, 540); await put(alec, 682, 548);
    await Promise.all([tap(her, 656, 511), tap(alec, 656, 511)]);                                       // the same seat
    is('both down', await till(her.p, () => witch.sit && EBShared.parts.people.him.sit, null, 9000) && await till(alec.p, () => witch.sit && EBShared.parts.people.him.sit, null, 9000)); await sleep(900);
    const [h, a] = [await seat(her), await seat(alec)]; is('a place each, the same on both', h.me !== null && a.me !== null && h.me !== a.me && h.him === a.me && a.him === h.me, [h, a]);
    is('Pika comes over', await till(her.p, () => Math.hypot(tag.x - 630, tag.y - 519) < 20, null, 9000));
    await click(her, '#btn-bag'); await sleep(300); is('a bag open moves nobody', JSON.stringify(await seat(alec)) === JSON.stringify(a)); await click(her, '#sheet-x');
    await tap(alec, ...h.at.map((v, i) => i ? v - 25 : v)); is('he can still wave at her', await till(alec.p, () => /wave/i.test((document.querySelector('#ebchip') || {}).textContent || ''))); is('and stays put', (await seat(alec)).me === a.me);
    await tap(her, 640, 545); is('a tap to walk: she’s up', await till(her.p, () => !witch.sit)); await sleep(700); const b = await seat(alec); is('he isn’t', b.me === a.me && b.him === null && JSON.stringify(b.at) === JSON.stringify(a.at), b);
  },
  'one goes: no ghost in the seat, and the other carries on': async ({two, is}) => {
    const {her, alec} = await ready(two, true); await put(her, 656, 520); await put(alec, 692, 520); await tap(her, 656, 511); await tap(alec, 692, 511); await till(her.p, () => witch.sit && EBShared.parts.people.him.sit, null, 9000);
    await alec.cut(true); is('she sees him gone', await till(her.p, () => !EBShared.parts.people.him.here, null, 45000)); is('both seats are hers to choose', await her.p.evaluate(() => !EBShared.parts.pond.taken(1)));
    is('she can change the cushions', (await act(her, 'decorate', {slot: 'cushion', choice: 'meadow', v: 1})).ok && await fixed(her, 'cushion', 'meadow')); await tap(her, 640, 545); is('and get up', await till(her.p, () => !witch.sit));
    await alec.cut(false); await again(alec); is('back again: the real cushions', await fixed(alec, 'cushion', 'meadow')); is('and he’s standing', (await seat(alec)).me === null); await sleep(600); is('nobody’s ghost', (await seat(her)).him === null && (await seat(alec)).him === null);
  },
});
