// Who moves in at the ranch by themselves, and when: never somebody who'd pass for a friend she's still to find,
// and nobody at all while she's learning, on her way to somebody, or in the middle of something else.
//   node tests/newcomers.js [part of a check's name]        under a minute, four at once
const {run, start, open, ready, sleep, clock} = require('./lib');
const FRIENDS = ['fox', 'bunny', 'hedgehog', 'otter', 'fawn', 'redpanda', 'goat', 'owl', 'stag', 'dragon'];
const DOGS = ['biscuit', 'clementine', 'juniper', 'domino'];
const LOOKS_LIKE = {cottontail: 'bunny', hoglet: 'hedgehog', kid: 'goat', corgi: 'biscuit', beagle: 'clementine', husky: 'juniper', dalmatian: 'domino'};
const till = (p, f, a = null, secs = 25) => p.waitForFunction(f, a, {timeout: secs * 1000, polling: 100});
// tap one thing after another at the ranch, for real, putting away whatever comes up, and give each a moment: did anybody move in?
const poke = (p, ids, wait) => p.evaluate(([ids, wait]) => {
  LEAF.due = 1e9; const out = [], on = Object.values(Z.patches).map((P, i) => ['woods ' + i, P.tag, P.stand]);
  const all = Z.spots.filter(s => s.stand && !/^(door|arch|brambles_s|green_tree)$/.test(s.id)).map(s => [s.id, s.at, s.stand]).concat(on);
  for (const [id, at, stand] of all.filter(a => !ids || ids.includes(a[0]) || ids.includes(a[0].split(' ')[0]))) {
    const g = nearestFree(stand[0], stand[1] + 6) || stand; Object.assign(witch, {x: g[0], y: g[1], path: [], arrive: null}); updateCamera(0, true);
    EB.step(33); EB.tap(...at);
    for (const t = G.t; G.t - t < wait;) {
      EB.step(33);
      if (HC.k) { out.push(`${id}: ${$('#scene-t').textContent}`); return out; }
      if (uiOn('#loot')) document.querySelector('#loot button').click();
      if (G.dmCard) dmClose(); if (sheetOpen()) closeSheet();
      if (G.zone !== 'home') { out.push(id + ' went to ' + G.zone); return out; }
    }
  }
  return out;
}, [ids, wait]);
const early = (homes, call) => async t => {
  const {is} = t, p = await start(t, homes, 'home');
  await p.evaluate(call => { for (const w of NC_KEYS) save.glimpsed[w] = 1; save.glimpseDay = storyKey(); if (call) giveCall(call); }, call);      // (all of them seen peeking out already)
  const a = await poke(p, ['hive', 'berrybush'], 14); is('the hive, and a good while after', !a.length, a);
  const b = await poke(p, null, 2.5); is('everything else', !b.length, b);
  const r = await p.evaluate(() => ({nc: save.ncOrder, hab: save.habOrder})); is('nobody new, and no woods gone', !r.nc.length && !r.hab.length, r); is('no errors', !p.errs.length, p.errs);
};
run({
  'the whole story, a few weeks at every step: nobody who could be taken for somebody she’s still to find': async t => {
    const {is} = t, p = await start(t, ['fox'], 'home');
    const r = await p.evaluate(([FRIENDS, DOGS, LIKE]) => {
      homecoming = () => {}; const bad = [], who = {}, steps = FRIENDS.map(k => [k]).concat(DOGS.flatMap(d => [[d, 'asked'], [d, 'found'], [d, 'home']]));
      const home = w => LIKE[w].length > 5 && DOGS.includes(LIKE[w]) ? (save.dogs || {})[LIKE[w]] === 'home' : save.rescued.includes(LIKE[w]);
      const look = (w, how, at) => { if (w && LIKE[w] && !home(w)) bad.push(`${how} ${w} at ${at}`); };
      steps.forEach(([k, dog], n) => {
        if (dog) (save.dogs || (save.dogs = {}))[k] = dog; else if (!save.rescued.includes(k)) save.rescued.push(k);
        const fires = eveHome(); eveS().n = EVE_NEED.filter(x => fires >= x).length;
        for (let day = 0; day < 24; day++) {
          const at = k + (dog || ''), was = save.ncOrder.length; Object.assign(save, {ncDay: null, ranchDay: null, glimpseDay: null}); G.visitor = null;
          const v = visitorToday(); if (v) { look(v.who, 'peeking:', at); save.glimpsed[v.who] = 1 + day; }
          ranchMorning(); if (save.ncOrder.length === was) { const w = whoNeedsRoom(); if (w) newcomerComes(w); }
          for (const w of save.ncOrder.slice(was)) { look(w, 'moved in:', at); who[w] = at; if (fires < 3) bad.push(`${w} before the first fire`); }
          for (const w of NC_KEYS) save.glimpsed[w] = (save.glimpsed[w] || 0) + 1;                // (whoever’s been spotted goes first: the worst there could be)
        }
      });
      return {bad, who, left: NC_KEYS.filter(w => !save.nc[w]), slots: save.ncOrder.filter(w => !slotOf(w) && LAYERS[NC[w].kind] && LAYERS[NC[w].kind].data), room: MINE_HAB && Object.keys(MINE_HAB).filter(k => !builtKinds().has(MINE_HAB[k]) && !roomFor(MINE_HAB[k]))};
    }, [FRIENDS, DOGS, LOOKS_LIKE]);
    is('nobody out of turn', !r.bad.length, r.bad.slice(0, 6)); is('and everybody’s here in the end', !r.left.length, r); is('with a place each', !r.slots.length, r.slots); is('and room kept for the mine’s', !r.room.length, r.room);
  },
  'one friend home: tapping all over the ranch brings nobody': early(['fox'], 'bunny'),
  'two home, off to find the hedgehog: the hive’s only honey': early(['fox', 'bunny'], 'hedgehog'),
  'three home, the fire still to come': early(['fox', 'bunny', 'hedgehog'], null),
  'later on: off to find Pip, nobody; having a potter, somebody moves in, and it isn’t a goat kid': async t => {
    const {is} = t, p = await start(t, FRIENDS.slice(0, 6), 'home', {knows: 1, rest: {s: 0, n: 0}});
    await p.evaluate(() => { save.glimpsed.kid = 5; save.glimpseDay = storyKey(); giveCall('goat'); follow(pathStep('goat')); });
    const a = await poke(p, ['hive'], 40); is('not while she’s on her way', !a.length, a);
    await p.evaluate(() => { goalOff(); G.way = null; leafS().now = null; leafS().rest = {s: 0, n: 0}; });
    const b = await poke(p, ['hive'], 90); is('then somebody does', b.length === 1 && /moved in/.test(b[0]) && !/goat/i.test(b[0]), b);
    is('and it says who', await p.evaluate(() => save.ncOrder.length === 1 && !['kid', 'corgi', 'beagle', 'husky', 'dalmatian'].includes(save.ncOrder[0])), await p.evaluate(() => save.ncOrder)); is('no errors', !p.errs.length, p.errs);
  },
  'a hoglet who came too soon stays, and the hedgehog’s still there to be found': async t => {
    const {is, ctx, url} = t; let p = await start(t, ['fox', 'bunny'], 'home');
    await p.evaluate(() => { LEAF.due = 1e9; openWoods('glade', 'w1'); save.nc.hoglet = {stage: 'home', day: storyKey()}; save.ncOrder.push('hoglet'); trustOf('hoglet').pts = 2; save.names.hoglet = 'Snowy'; persist(); });
    await p.close(); p = await open(ctx, url, clock, '2026-06-10T10:20:00'); await ready(p); await till(p, () => save && !G.fade && LAYERS.glade && LAYERS.glade.data);
    const q = await p.evaluate(() => ({nc: save.nc.hoglet, name: givenName('hoglet'), hog: rescued('hedgehog'), step: pathStep('hedgehog'), slot: !!slotOf('hoglet')})); is('she’s still here', q.nc && q.name === 'Snowy' && q.slot, q); is('and somebody still needs help', !q.hog && q.step && q.step.zone === 'meadow', q.step);
    await p.evaluate(() => { LEAF.due = 1e9; giveCall('hedgehog'); enterZone('meadow', 'start'); }); await till(p, () => G.zone === 'meadow' && !G.fade); await sleep(400);
    await p.evaluate(() => { const r = Z.rescues.hedgehog; Object.assign(witch, {x: r.at[0], y: r.at[1] + 24, path: []}); hogGame(); }); await till(p, () => MG, null, 12); is('the leaf pile’s game opens', true); await p.evaluate(() => { mgEnd(); }); await sleep(600);
    await p.evaluate(() => { together(() => { if (!save.met.includes('hedgehog')) save.met.push('hedgehog'); rescue('hedgehog'); }); }); await till(p, () => uiOn('#gift')); await sleep(300); await p.evaluate(() => $('#gift-ok').click()); await till(p, () => HC.k === 'hedgehog');
    await till(p, () => CK && CK.naming, null, 40); await p.evaluate(() => { $('#fam-input').value = 'Conker'; $('#ck-named').click(); }); await till(p, () => !CK && !MG && !G.busy);
    const r = await p.evaluate(() => ({both: ranchFriends().filter(k => /hog/.test(k)), names: [givenName('hedgehog'), givenName('hoglet')], zone: G.zone, hab: save.habitats, n: homesUp()})); is('both of them at home', r.both.length === 2 && r.zone === 'home' && r.n === 3, r); is('each with her own name', r.names.join() === 'Conker,Snowy', r.names); is('no errors', !p.errs.length, p.errs);
  },
}, 4);
