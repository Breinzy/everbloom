// The garden: picked once however it's asked, planted by one and watered by the other, and
// growing with nobody there.
//   node tests/coop/garden.js [part of a name]        on the pretend ranch
//   REAL=1 node tests/coop/garden.js                  on the real one here (supabase start)
const REAL = !!process.env.REAL, {run, sleep, inside, at, lock, till} = REAL ? require('./reallib.js') : require('./lib.js');
const id = () => crypto.randomUUID();
const tapBed = (p, i) => p.evaluate(i => { const [x, y] = bedXY(i); EB.tap(x, y - 4); }, i);
const see = p => p.evaluate(() => ({basket: save.bag, beds: save.beds.map(b => b && [b.id, b.crop, bedState(b)]), rev: EBShared.parts.world.rev, cheered: EBShared.parts.garden.cheered, toast: document.querySelector('#toast-title').textContent, pending: EBShared.parts.world.pending()}));
const bubbleIs = (p, re) => till(p, s => new RegExp(s).test(document.querySelector('#bubble').textContent), re.source, 7000);
const caught = (p, rev) => till(p, r => EBShared.parts.world.rev >= r, rev, 5000);
const again = x => x.p.reload().then(() => inside(x.p));
const card = p => p.evaluate(() => sheetOpen() === 'since' ? [...document.querySelectorAll('#sheet-body .pick b')].map(e => e.textContent) : null);

run({
  'she picks Hazel’s strawberries: three and a seed or two, once, and he sees the bed empty': async ({two, is}) => {
    const {her, alec, ranch} = await two();
    await tapBed(her.p, 5); is('picked', await till(her.p, () => !save.beds[5] && EBShared.parts.garden.cheered === 1, null, 9000));
    const b = await ranch.basket(), h = await see(her.p);
    is('three, and a seed or two', b.strawberry === 3 && [3, 4].includes(b.seed_strawberry), b); is('she’s told', /\+3/.test(h.toast), h.toast);
    is('his ranch has it too', await till(alec.p, () => !save.beds[5] && save.bag.strawberry === 3)); is('without a cheer of his own', (await see(alec.p)).cheered === 0);
    is('one line in the book', (await ranch.events()).length === 1, await ranch.events()); is('nothing left waiting', !h.pending);
  },
  'both at once: one harvest': async ({two, is}) => {
    const {her, alec, ranch} = await two();
    const r = await Promise.all([her, alec].map(x => x.p.evaluate(() => EBShared.parts.world.act('harvest', {bedId: 5, plantingId: save.beds[5].id}))));
    is('one yes', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'picked').length === 1, r); is('three', (await ranch.basket()).strawberry === 3);
    // and by hand: whoever's tap is late is told kindly
    await ranch.put(5, {id: 'second-lot', crop: 'strawberry', wet: true}); await Promise.all([till(her.p, () => save.beds[5]), till(alec.p, () => save.beds[5])].map(p => p)); await her.p.evaluate(() => EBShared.parts.world.refresh()); await alec.p.evaluate(() => EBShared.parts.world.refresh());
    await alec.p.evaluate(() => { EBShared.net.on('news', () => {}); }); await tapBed(her.p, 5); await till(her.p, () => !save.beds[5]); await tapBed(alec.p, 5);
    is('“Already picked”', await bubbleIs(alec.p, /Already picked\. They’re in our basket/)); is('and still only the one', (await ranch.basket()).strawberry === 6, await ranch.basket());
  },
  'the answer’s lost and the game’s closed: it’s asked for again, and it’s the same one harvest': async ({two, is}) => {
    const {her, alec, ranch} = await two();
    await her.lose(99);                                                      // whatever she sends gets there, and nothing gets back
    await tapBed(her.p, 5); is('written down on her phone', await till(her.p, () => EBShared.parts.world.pending(), null, 6000));
    const a = await her.p.evaluate(() => EBShared.parts.world.pending()); await sleep(400);
    is('the ranch has it', (await ranch.bed(5)).id === null && (await ranch.basket()).strawberry === 3); is('she’s not been told so', (await see(her.p)).cheered === 0);
    await her.lose(0); await again(her);
    is('found out as she comes back', await till(her.p, () => EBShared.parts.garden.cheered === 1 && !EBShared.parts.world.pending())); is('three, still', (await see(her.p)).basket.strawberry === 3 && (await ranch.basket()).strawberry === 3);
    const r = await her.act(a), r2 = await her.act(a); is('asked again: the same answer', r.ok && JSON.stringify(r) === JSON.stringify(r2) && (await ranch.basket()).strawberry === 3, [r, r2]);
    is('the same name for a different tap: no', (await her.act({...a, bedId: 6})).no === 'reused'); is('somebody else’s use of it is their own', (await alec.act(a)).code === 'picked');
  },
  'a flaky line: tried again by itself, one harvest, one cheer': async ({two, is}) => {
    const {her, ranch} = await two();
    await her.lose(2); await tapBed(her.p, 5); is('it gets there', await till(her.p, () => EBShared.parts.garden.cheered === 1, null, 15000)); await sleep(600);
    const h = await see(her.p); is('once', h.cheered === 1 && h.basket.strawberry === 3 && (await ranch.basket()).strawberry === 3 && (await ranch.events()).length === 1, h);
  },
  'something new’s growing there: an old tap leaves it be': async ({two, is}) => {
    const {her, ranch} = await two(), old = {kind: 'harvest', bedId: 5, plantingId: 'hazel-ripe'};
    is('picked', (await her.act({...old, actionId: id()})).ok); await ranch.put(5, {id: 'new-ones', crop: 'strawberry', wet: true});
    is('an old tap, sent again as a new one', (await her.act({...old, actionId: id()})).code === 'picked'); is('they’re still there', (await ranch.bed(5)).id === 'new-ones' && (await ranch.basket()).strawberry === 3);
  },
  'it breaks halfway: all of it’s undone': async ({two, is}) => {
    const {her, ranch} = await two(), was = [await ranch.basket(), await ranch.bed(5), await ranch.rev()], a = {kind: 'harvest', bedId: 5, plantingId: 'hazel-ripe', actionId: id()};
    await ranch.failing(true); const r = await her.act(a); is('no', r.no === 'broken', r);
    is('basket, bed and count as they were', JSON.stringify([await ranch.basket(), await ranch.bed(5), await ranch.rev()]) === JSON.stringify(was));
    await ranch.failing(false); is('and the same tap can still go in', (await her.act(a)).ok);
  },
  'nothing but the tap’s taken from the phone': async ({two, is}) => {
    const {her, ranch} = await two(), was = JSON.stringify([await ranch.basket(), await ranch.rev()]), a = {kind: 'harvest', bedId: 5, plantingId: 'hazel-ripe', actionId: id()};
    for (const bad of [{seat: 'alec'}, {got: {strawberry: 99}}, {at: 1}, {n: 99}, {t: Date.now()}, {bedId: 99}, {bedId: -1}, {bedId: '5; drop'}, {bedId: null}, {actionId: ''}, {actionId: 5}, {kind: 'gain'}, {kind: 'fund2'}]) { const r = await her.act({...a, ...bad}); is('refused: ' + JSON.stringify(bad), r.no === 'bad_request', r); }
    is('nothing moved', JSON.stringify([await ranch.basket(), await ranch.rev()]) === was);
    is('half-grown and dry isn’t ripe', (await her.act({kind: 'harvest', bedId: 6, plantingId: 'hazel-half', actionId: id()})).code === 'not_ripe');
  },
  'she plants and goes; he waters and goes; it grows; she picks: and the other way round': async ({two, is}) => {
    const {her, alec, ranch} = await two();
    for (const [a, b, bed, crop, n] of [[her, alec, 9, 'radish', 2], [alec, her, 10, 'carrot', 2]]) {
      await tapBed(a.p, bed); is('the seeds', await till(a.p, () => sheetOpen() === 'seeds', null, 9000)); const had = (await ranch.basket())['seed_' + crop];
      await a.p.evaluate(c => document.querySelector(`[data-seed=${c}]`).click(), crop); is(`${a.uid} plants`, await till(a.p, i => save.beds[i], bed)); is('one seed fewer', ((await ranch.basket())['seed_' + crop] || 0) === had - 1);
      await sleep(700); await a.p.goto('about:blank');
      await till(b.p, i => save.beds[i], bed); await tapBed(b.p, bed); is(`${b.uid} waters`, await till(b.p, i => save.beds[i] && bedState(save.beds[i]) === 'growing', bed, 9000)); await sleep(300); await b.p.goto('about:blank');
      await ranch.pass(3600); is('nobody touched it', (await ranch.bed(bed)).crop === crop);
      await a.p.goto(a.home); await inside(a.p); is(`ripe when ${a.uid}’s back`, await till(a.p, i => bedState(save.beds[i]) === 'ripe', bed));
      is('and told who watered', await till(a.p, s => sheetOpen() === 'since' && new RegExp(s).test(document.querySelector('#sheet-body').textContent), `${b.uid === 'her' ? 'Wren' : 'Alec'} watered your ${crop === 'radish' ? 'radishes' : 'carrots'}`), await card(a.p));
      await a.p.evaluate(() => document.querySelector('#sheet-x').click()); await tapBed(a.p, bed); is('picked', await till(a.p, i => !save.beds[i], bed, 9000));
      await b.p.goto(b.home); await inside(b.p); await sleep(600); const s = await see(b.p); is(`${b.uid} finds the bed empty and it all in the basket`, !s.beds[bed] && s.basket[crop] === n && JSON.stringify(s.basket) === JSON.stringify((await see(a.p)).basket), s); await b.p.evaluate(() => sheetOpen() && closeSheet());
    }
  },
  'a second drink doesn’t start it over, and Hazel’s other bed is half an hour off': async ({two, is}) => {
    const {her, alec, ranch} = await two(), w = () => ({kind: 'water', bedId: 6, plantingId: 'hazel-half', actionId: id()});
    const r = await Promise.all([her.act(w()), alec.act(w())]); is('both at once: one drink', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'wet').length === 1, r);
    await ranch.pass(1500); await her.p.evaluate(() => EBShared.parts.world.refresh()); is('and later', (await her.act(w())).code === 'wet');
    is('five minutes to go', await till(her.p, () => /[45] min/.test(growLine(save.beds[6])), null, 3000), await her.p.evaluate(() => growLine(save.beds[6])));
    is('not yet', (await her.act({...w(), kind: 'harvest'})).code === 'not_ripe'); await ranch.pass(302); is('and now it is', (await her.act({...w(), kind: 'harvest'})).ok === true);
  },
  'a bed that isn’t open, a crop there isn’t, a seed we haven’t got, a bed just taken': async ({two, is}) => {
    const {her, alec} = await two(), p = (bedId, crop) => ({kind: 'plant', bedId, crop, actionId: id()});
    is('closed', (await her.act(p(0, 'radish'))).code === 'closed'); is('no such crop', (await her.act(p(9, 'gold'))).no === 'bad_request'); is('no seeds', (await her.act(p(9, 'dewberry'))).code === 'no_seeds'); is('taken', (await her.act(p(5, 'radish'))).code === 'taken_bed');
    // she's choosing; he plants there; nobody's stopped
    await tapBed(her.p, 9); await till(her.p, () => sheetOpen() === 'seeds', null, 9000); is('he can plant while she’s choosing', (await alec.act(p(9, 'carrot'))).ok); is('and she’s told', await bubbleIs(her.p, /Alec just planted something here/));
  },
  'a missed notice: caught up with by itself': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await sleep(1000);
    await alec.p.evaluate(() => EBShared.net.on('news', () => {}));
    await her.act({kind: 'harvest', bedId: 5, plantingId: 'hazel-ripe', actionId: id()}); await sleep(1500); is('he’s missed it', await alec.p.evaluate(() => !!save.beds[5])); is('not for long', await till(alec.p, () => !save.beds[5], null, 24000));
  },
  'no signal: nothing’s changed, nothing’s saved up, and it says so': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await her.cut(true); await till(her.p, () => !EBShared.parts.world.live(), null, 25000); const rev = await ranch.rev();
    is('told', await till(her.p, () => !document.querySelector('#ebnet').classList.contains('hide') && /Reconnecting/.test(document.querySelector('#ebnet').textContent))); is('the ranch is still there to look at', await her.p.evaluate(() => !!save.beds[5]));
    await tapBed(her.p, 5); await sleep(4500); is('nothing written down for later', !(await see(her.p)).pending);
    await her.cut(false); await till(her.p, () => EBShared.parts.world.live(), null, 20000); await sleep(800); is('and nothing done', await ranch.rev() === rev);
    await tapBed(her.p, 5); is('a tap works again', await till(her.p, () => !save.beds[5], null, 9000));
  },
  'an old build that’s already in is stopped before it changes anything': async ({two, is}) => {
    const {her, ranch} = await two(); await sleep(500); await ranch.need(99); const was = await ranch.rev();
    await tapBed(her.p, 5); await at(her.p, 'update'); is('nothing changed', await ranch.rev() === was); is('and it isn’t saved up', !(await see(her.p)).pending);
  },
  'since you were here: his doing, told once, each their own, a tap from where it is': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await sleep(400);
    await her.act({kind: 'plant', bedId: 9, crop: 'strawberry', actionId: id()}); await her.act({kind: 'plant', bedId: 10, crop: 'radish', actionId: id()});
    await sleep(500); await her.p.goto('about:blank'); await alec.p.evaluate(() => EBShared.parts.world.refresh());
    const b = [await ranch.bed(9), await ranch.bed(10)];
    await alec.act({kind: 'water', bedId: 9, plantingId: b[0].id, actionId: id()}); await alec.act({kind: 'harvest', bedId: 5, plantingId: 'hazel-ripe', actionId: id()});
    await her.p.goto(her.home); await inside(her.p); is('the card', await till(her.p, () => sheetOpen() === 'since')); const c = await card(her.p);
    is('what he did, and no list of chores', c.length === 2 && c[0] === 'Alec watered your strawberries' && c[1] === 'Alec picked the strawberries', c);
    await alec.act({kind: 'water', bedId: 10, plantingId: b[1].id, actionId: id()}); await sleep(900);                 // while she's reading it
    await her.p.evaluate(() => document.querySelector('[data-since="0"]').click()); const m = await her.p.evaluate(() => { const m = EBShared.parts.people.pointing(); return m && [m.x, m.y, sheetOpen()]; }); is('to the bed itself', m && m[0] === (await her.p.evaluate(() => Z.farm.beds[9].stand[0])) && !m[2], m);
    await sleep(700); await again(her); is('next time, only what came after', await till(her.p, () => sheetOpen() === 'since') && JSON.stringify(await card(her.p)) === '["Alec watered your radishes"]', await card(her.p));
    await her.p.evaluate(() => document.querySelector('#sheet-x').click()); await sleep(700); await again(her); await sleep(2600); is('and then nothing', !await card(her.p));
    await again(alec); await sleep(2600); is('his is his own', JSON.stringify(await card(alec.p)) === '["Wren planted 2 beds"]' || !(await card(alec.p)), await card(alec.p));
  },
  'one goes off to their own story; the other gardens on': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await sleep(500);
    await her.p.evaluate(() => EBShared.story()); await sleep(300); await her.p.evaluate(() => document.querySelector('#door [data-do=rest]').click()); await at(her.p, 'rest'); is('gone', await till(alec.p, () => !EBShared.parts.people.him.here));
    await tapBed(alec.p, 5); is('he picks', await till(alec.p, () => !save.beds[5], null, 9000)); const said = await alec.p.evaluate(() => [document.querySelector('#eb-note').textContent.replace('✕', ''), EBShared.parts.world.snap.events.map(e => e.seat + ' ' + e.kind)]); is('nothing’s said of where she is', ['', 'Wren’s here'].includes(said[0]) && said[1].join() === 'alec harvest', said);
    await her.p.evaluate(() => document.querySelector('#door [data-do=again]').click()); await inside(her.p); is('and she comes back to it', await till(her.p, () => !save.beds[5] && save.bag.strawberry === 3)); is('one line about it', await till(her.p, () => sheetOpen() === 'since') && (await card(her.p)).length === 1, await card(her.p));
  },
}, 2);
