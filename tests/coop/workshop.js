// The workshop: a greenhouse and an aquarium, brought a part at a time and put up by either of them.
//   node tests/coop/workshop.js [part of a name]        on the pretend ranch
//   REAL=1 node tests/coop/workshop.js                  on the real one here (supabase start)
const REAL = !!process.env.REAL, {run, sleep, inside, till, HERE, PATCHES} = REAL ? require('./reallib.js') : require('./lib.js');
const PLANS = require(HERE + '/game/coop/plans.js'), id = () => crypto.randomUUID();
// (sent straight, then a look: what the game does after every tap of its own)
const act = async (x, kind, o = {}) => { const r = await x.act({kind, actionId: id(), ...o}); await x.p.evaluate(() => EBShared.parts.world.refresh()).catch(() => {}); return r; };
const tap = (x, px, py) => x.p.evaluate(([a, b]) => { EB.tap(a, b); }, [px, py]);
const put = (x, px, py) => x.p.evaluate(([a, b]) => { witch.x = a; witch.y = b; witch.path = []; EBShared.parts.people.say(true); }, [px, py]);
const click = (x, sel) => x.p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel), shows = (x, sel) => till(x.p, s => !!document.querySelector(s), sel);
const body = x => x.p.evaluate(() => document.querySelector('#sheet-body').textContent), again = x => x.p.goto(x.home).then(() => inside(x.p));
const works = x => x.p.evaluate(() => EBShared.parts.world.snap.works), done = (x, what, n = 3) => till(x.p, ([w, n]) => EBShared.parts.workshop.built(w, n), [what, n], 9000);
const rich = async (r, n = 20) => { for (const k of ['carrot', 'radish', 'strawberry']) await r.give(k, n); };
const raise = async (x, what, parts = [1, 2, 3]) => { for (const part of parts) { const r = await act(x, 'bring', {what, part}); if (!r.ok) return r; for (let i = 0; i < PLANS.knocks; i++) await act(x, 'knock', {what, part}); } return {ok: true}; };
const goldfish = async x => { await act(x, 'fund'); await act(x, 'unpack'); const c = await act(x, 'cast', {rod: 0, at: [685, 470], spot: 'reeds'}); return act(x, 'land', {castId: c.cast.id}); };
const indoors = async x => { await x.p.evaluate(() => { closeSheet(); enterZone('cabin', 'start'); }); await till(x.p, () => G.zone === 'cabin' && !G.fade); };
const kinds = async (r, k) => (await r.events()).filter(e => e.kind === k).length;

run({
  'both bring the floor at once, twice over: paid for once': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await rich(ranch, 9);
    const r = await Promise.all([her, alec, her, alec].map(x => act(x, 'bring', {what: 'greenhouse', part: 1})));
    is('one yes', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'have_it').length === 3, r); is('four carrots gone, and nothing else', await ranch.basket().then(b => b.carrot === 5 && b.radish === 9 && b.strawberry === 9), await ranch.basket());
    is('one line in the book', await kinds(ranch, 'bring') === 1); for (const x of [her, alec]) is(`${x.uid} sees it waiting`, await till(x.p, () => { const s = EBShared.parts.workshop.next('greenhouse'); return s && s.here && s.n === 1; }));
  },
  'in order, with enough, and only what’s asked for': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await rich(ranch, 3); const rev = await ranch.rev();
    is('not enough', (await act(her, 'bring', {what: 'greenhouse', part: 1})).code === 'short'); is('not the frame first', (await act(alec, 'bring', {what: 'greenhouse', part: 2})).code === 'not_yet');
    is('nothing to knock', (await act(her, 'knock', {what: 'greenhouse', part: 1})).code === 'not_yet'); is('no aquarium to fill', (await act(her, 'tank', {slot: 'kelp', choice: 'out', v: 1})).code === 'not_yet');
    for (const [k, bad] of [['bring', {what: 'castle', part: 1}], ['bring', {what: 'greenhouse', part: 4}], ['bring', {what: 'greenhouse', part: 1, cost: 0}], ['knock', {what: 'greenhouse', part: 1, n: 4}], ['bring', {what: 'greenhouse', part: '1'}], ['tank', {slot: 'shark', choice: 'in', v: 1}], ['bring', {part: 1}], ['bring', {what: 'constructor', part: 1}]]) is('refused: ' + k + JSON.stringify(bad), (await act(her, k, bad)).no === 'bad_request');
    is('as it was', await ranch.rev() === rev && (await ranch.basket()).carrot === 3);
  },
  'seven knocks at once from the two of them: it takes four, and it’s up once': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await rich(ranch); await act(her, 'bring', {what: 'greenhouse', part: 1});
    const r = await Promise.all([her, alec, her, alec, her, alec, her].map(x => act(x, 'knock', {what: 'greenhouse', part: 1})));
    is('four went in', r.filter(x => x.ok).length === 4 && r.filter(x => x.code === 'up').length === 3, r); is('it was the fourth that did it', r.filter(x => x.left === 0).length === 1, r);
    is('one line in the book', await kinds(ranch, 'raise') === 1); is('both see the floor', await done(her, 'greenhouse', 1) && await done(alec, 'greenhouse', 1));
    const w = (await works(her)).greenhouse[0]; is('whose knocks they were', w.her + w.alec === 4 && w.by === 'her', w);
  },
  'it breaks halfway: nothing’s spent; and the same tap twice is one tap': async ({two, is}) => {
    const {her, ranch} = await two(); await rich(ranch, 4); const a = {kind: 'bring', actionId: id(), what: 'greenhouse', part: 1};
    await ranch.failing(true); is('no', (await her.act(a)).no === 'broken'); is('still four', (await ranch.basket()).carrot === 4); await ranch.failing(false);
    is('then it goes in', (await her.act(a)).ok && !(await ranch.basket()).carrot); is('again: the same answer', (await her.act(a)).ok);
    const k = {kind: 'knock', actionId: id(), what: 'greenhouse', part: 1}; await her.act(k); await her.act(k); await her.p.evaluate(() => EBShared.parts.world.refresh()); const w = (await works(her)).greenhouse[0]; is('one knock', w.her === 1, w);
    await her.act({kind: 'knock', actionId: id(), what: 'greenhouse', part: 1}); await her.act({kind: 'knock', actionId: id(), what: 'greenhouse', part: 1}); await ranch.failing(true); is('the last one breaks', (await her.act({kind: 'knock', actionId: id(), what: 'greenhouse', part: 1})).no === 'broken');
    await ranch.failing(false); await her.p.evaluate(() => EBShared.parts.world.refresh()); is('and isn’t half up', (await works(her)).greenhouse[0].done === null && (await works(her)).greenhouse[0].her === 3);
  },
  'from the bench to walking in, by hand and alone': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await alec.p.goto('about:blank'); await rich(ranch, 3); await put(her, 445, 240);
    await tap(her, 445, 190); is('the bench asks what to make', await till(her.p, () => sheetOpen() === 'works', null, 9000) && /What shall we make/.test(await her.p.evaluate(() => document.querySelector('#sheet-title').textContent)));
    is('both, and neither instead of the other', /There’s room for both/.test(await body(her)) && await her.p.evaluate(() => document.querySelectorAll('[data-work]').length === 2));
    await click(her, '[data-work=greenhouse]'); const said = await body(her); is('what it all costs, up front', /4 carrots/.test(said) && /4 radishes/.test(said) && /3 strawberries/.test(said), said); is('no button for what there isn’t enough of', !await click(her, '[data-do=bring]'));
    is('and where it’ll be', await till(her.p, () => G.camFocus && Math.abs(G.camFocus[0] - 424) < 2)); await rich(ranch); await her.p.evaluate(() => EBShared.parts.world.refresh()); is('the button comes', await shows(her, '[data-do=bring]'));
    for (const n of [1, 2, 3]) {
      if (n > 1) { await tap(her, 424, 330); is(`${n}: tapping it asks for the next part`, await shows(her, '[data-do=bring]')); }
      await click(her, '[data-do=bring]'); is(`${n}: brought, and over she goes`, await till(her.p, n => { const s = EBShared.parts.workshop.next('greenhouse'); return s.here && s.n === n && !witch.moving && Math.hypot(witch.x - 410, witch.y - 366) < 14; }, n, 9000));
      for (let i = 0; i < 4; i++) { await tap(her, 424, 330); await sleep(130); } is(`${n}: up`, await done(her, 'greenhouse', n)); is(`${n}: not in a wall`, await her.p.evaluate(() => free(witch.x, witch.y))); await sleep(300);
    }
    const b = await ranch.basket(); is('paid for', b.carrot === 16 && b.radish === 16 && b.strawberry === 17, b); is('with seeds to start it', b.seed_lavender === 2 && b.seed_sunflower === 2 && b.seed_pumpkin === 1, b);
    is('twenty beds', await her.p.evaluate(() => save.beds.length === 20 && Z.farm.beds.length === 20)); is('there are walls', await her.p.evaluate(() => !free(385, 330) && !free(463, 330) && !free(400, 355) && free(424, 355) && free(424, 320) && !free(398, 308)));
    await tap(her, 424, 290); is('and in she goes, by the door', await till(her.p, () => !witch.moving && witch.y < 340 && witch.x > 410 && witch.x < 438, null, 6000), await her.p.evaluate(() => [witch.x, witch.y]));
    await tap(her, 449, 332); is('she can plant in there', await shows(her, '[data-seed=lavender]')); await click(her, '[data-seed=lavender]'); is('lavender', await till(her.p, () => save.beds[19] && save.beds[19].crop === 'lavender'));
    await again(alec); is('he sees all of it, later', await done(alec, 'greenhouse') && await alec.p.evaluate(() => save.beds.length === 20 && save.beds[19].crop === 'lavender' && !free(385, 330)));
  },
  'she brings it and goes; he puts it up; she’s told': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await rich(ranch); await act(her, 'bring', {what: 'greenhouse', part: 1}); for (const x of [her, alec]) await x.p.goto('about:blank'); await sleep(300);
    await again(alec); is('he’s told it’s there', await till(alec.p, () => sheetOpen() === 'since' && /Wren brought the floor/.test(document.querySelector('#sheet-body').textContent))); await click(alec, '#sheet-x'); await put(alec, 438, 366);
    for (let i = 0; i < 4; i++) { await tap(alec, 424, 330); await sleep(150); } is('down it goes', await done(alec, 'greenhouse', 1)); await alec.p.goto('about:blank');
    await again(her); is('and she hears', await till(her.p, () => sheetOpen() === 'since' && /Alec got the floor laid/.test(document.querySelector('#sheet-body').textContent) && /With what you brought/.test(document.querySelector('#sheet-body').textContent)), await body(her));
    await click(her, '#sheet-x'); await her.p.evaluate(() => EBShared.parts.workshop.open('greenhouse')); is('and it’s written down who did what', /You brought it, and Alec did the rest/.test(await body(her)), await body(her));
  },
  'both at once: he sees her knocks, and it says you did it together': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await rich(ranch); await act(her, 'bring', {what: 'greenhouse', part: 1}); await put(her, 410, 366); await put(alec, 438, 366); await sleep(500);
    await tap(her, 424, 330); is('the dust flies on his phone', await till(alec.p, () => (EBShared.parts.workshop.hitAt.greenhouse || 0) > 0)); await tap(alec, 424, 330); await sleep(200); await tap(her, 424, 330); await sleep(200); await tap(alec, 424, 330);
    is('up', await done(her, 'greenhouse', 1) && await done(alec, 'greenhouse', 1)); await alec.p.evaluate(() => EBShared.parts.workshop.open('greenhouse')); is('together', /Wren brought it, and you did it together/.test(await body(alec)), await body(alec));
  },
  'the greenhouse and the aquarium, side by side': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await rich(ranch, 30); const r = await Promise.all([raise(her, 'greenhouse'), raise(alec, 'aquarium')]);
    is('both went in', r.every(x => x.ok), r); for (const x of [her, alec]) is(`${x.uid} has both`, await done(x, 'greenhouse') && await done(x, 'aquarium')); const b = await ranch.basket(); is('each paid for once', b.carrot === 23 && b.radish === 23 && b.strawberry === 25, b);
    is('three lines each', await kinds(ranch, 'raise') === 6 && await kinds(ranch, 'bring') === 6);
  },
  'what likes the warm only grows in there': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('seed_lavender', 2); await ranch.give('seed_radish', 2);
    is('not out in the garden', (await act(her, 'plant', {bedId: 9, crop: 'lavender'})).code === 'cold'); is('and the seed’s still ours', (await ranch.basket()).seed_lavender === 2); is('no such bed yet', (await act(her, 'plant', {bedId: 16, crop: 'lavender'})).no === 'bad_request');
    await her.p.evaluate(() => EBShared.parts.garden.tend(9)); is('she isn’t offered it there', await till(her.p, () => sheetOpen() === 'seeds') && !await her.p.evaluate(() => !!document.querySelector('[data-seed=lavender]'))); await her.p.evaluate(() => closeSheet());
    await rich(ranch); await raise(alec, 'greenhouse'); const p = await act(her, 'plant', {bedId: 16, crop: 'lavender'}); is('in here it goes in', p.ok, p); is('a radish too', (await act(alec, 'plant', {bedId: 17, crop: 'radish'})).ok);
    is('he waters it', (await act(alec, 'water', {bedId: 16, plantingId: p.plantingId})).ok); await ranch.pass(7300); const h = await act(her, 'harvest', {bedId: 16, plantingId: p.plantingId}); is('and she picks it', h.ok && h.got.lavender === 3, h);
  },
  'who’s stood where the walls go steps out of the way': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await rich(ranch); await raise(her, 'greenhouse', [1]); await put(her, 385, 330); await put(alec, 398, 354); await raise(her, 'greenhouse', [2]);
    for (const x of [her, alec]) is(`${x.uid} is on open ground`, await till(x.p, () => free(witch.x, witch.y)), await x.p.evaluate(() => [witch.x, witch.y])); await put(her, 449, 332); await raise(alec, 'greenhouse', [3]); is('and out of the new beds', await till(her.p, () => save.beds.length === 20 && free(witch.x, witch.y)));
    is('and can still get home', await her.p.evaluate(() => walkTo(297, 205)));
  },
  'the aquarium, by hand: whoever they’ve met is in it': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await rich(ranch, 30); is('a goldfish, met', (await goldfish(alec)).ok); await raise(alec, 'aquarium', [1, 2]); await indoors(her); await put(her, 150, 340);
    is('the old tank’s gone', await her.p.evaluate(() => !props.some(p => p.sprite === 'tank_home'))); await tap(her, 171, 308); is('the water’s next', await shows(her, '[data-do=bring]')); await click(her, '[data-do=bring]');
    is('brought', await till(her.p, () => EBShared.parts.workshop.next('aquarium').here)); await sleep(700); for (let i = 0; i < 4; i++) { await tap(her, 171, 308); await sleep(150); } is('finished', await done(her, 'aquarium')); await sleep(400);
    await tap(her, 171, 308); is('it opens', await till(her.p, () => sheetOpen() === 'tank')); is('with the goldfish in it', await her.p.evaluate(() => document.querySelectorAll('[data-out]').length === 1 && EBShared.parts.workshop.swim.length === 1 && EBShared.parts.workshop.swim[0].id === 'goldfish'));
    await click(her, '[data-bit=castle]'); is('a castle', await till(her.p, () => EBShared.parts.world.snap.tank.castle.c === 'in')); await sleep(200); await click(her, '[data-ask=goldfish]'); is('and a friend', await till(her.p, () => EBShared.parts.workshop.swim.length === 2));
    is('the same on his', await till(alec.p, () => { const t = EBShared.parts.world.snap.tank; return t.castle && t.castle.c === 'in' && t.fish2.c === 'goldfish'; })); await sleep(200); await click(her, '[data-out=fish1]'); is('one goes back', await till(her.p, () => EBShared.parts.workshop.swim.length === 1));
    is('one line in the book for all of that', await kinds(ranch, 'tank') === 1, await ranch.events());
  },
  'both change the aquarium: neither undoes the other without seeing it': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await rich(ranch, 30); await goldfish(her); await raise(her, 'aquarium');
    const r = await Promise.all([act(her, 'tank', {slot: 'castle', choice: 'in', v: 1}), act(alec, 'tank', {slot: 'shell', choice: 'in', v: 1})]); is('two things: both', r.every(x => x.ok), r);
    const s = await Promise.all([act(her, 'tank', {slot: 'fish2', choice: 'goldfish', v: 1}), act(alec, 'tank', {slot: 'fish2', choice: 'none', v: 1})]); is('one place: one of them, or nothing to change', s.some(x => x.ok), s);
    is('an old look at it: no', (await act(alec, 'tank', {slot: 'castle', choice: 'out', v: 1})).code === 'changed'); is('somebody they haven’t met: no', (await act(her, 'tank', {slot: 'fish3', choice: 'carp', v: 1})).no === 'bad_request'); is('a fish for a castle: no', (await act(her, 'tank', {slot: 'castle', choice: 'goldfish', v: 2})).no === 'bad_request');
  },
  'the ball keeps clear of it, and the numbers are the same everywhere': async ({two, is, db}) => {
    const shut = (x, y) => PLANS.shut.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
    if (REAL) {
      const rows = await db('select x, y, lands from ranch.patches order by i'), cost = await db('select what, part, cost from ranch.recipes order by what, part'), warm = await db('select crop from ranch.crops where warm order by crop');
      is('no ball lands there', rows.length > 600 && !rows.some(p => shut(p.x, p.y)) && rows.every(p => p.lands.length >= 2), rows.length);
      for (const c of cost) is(`${c.what} ${c.part}`, JSON.stringify(PLANS.works[c.what][c.part - 1].cost) === JSON.stringify(c.cost), c.cost); is('six of them', cost.length === 6); is('what likes the warm', warm.map(w => w.crop).join() === [...PLANS.warm].sort().join(), warm);
      const {FakeWorld} = require(HERE + '/game/coop/fake.js'), f = new FakeWorld({patches: PATCHES}).patches.filter(Boolean); is('the practice ranch has the same places', f.length === rows.length && f.every((p, i) => p[0] === rows[i].x && p[1] === rows[i].y && p[2].join() === rows[i].lands.join()));
    } else {
      const {FakeWorld} = require(HERE + '/game/coop/fake.js'), f = new FakeWorld({patches: PATCHES}).patches.filter(Boolean); is('no ball lands there', f.length > 600 && !f.some(p => shut(p[0], p[1])) && f.every(p => p[2].length >= 2), f.length);
    }
    const {her, ranch} = await two(); await rich(ranch); const said = []; for (const what in PLANS.works) for (let part = 1; part <= 3; part++) { const b = await ranch.basket(), [k, n] = Object.entries(PLANS.works[what][part - 1].cost)[0]; await raise(her, what, [part]); const a = await ranch.basket(); if (b[k] - a[k] !== n) said.push([what, part, b, a]); }
    is('and that’s what it cost', !said.length, said);
  },
  'a ranch that doesn’t know about any of it yet: no bench, and the old tank': async ({two, is}) => {
    const {her} = await two(); await her.p.evaluate(() => { const W = EBShared.parts.world, a = W.apply; W.apply = s => { delete s.works; delete s.tank; a(s); }; delete W.snap.works; delete W.snap.tank; });
    await put(her, 445, 240); await tap(her, 445, 190); await sleep(2500); is('nothing opens', await her.p.evaluate(() => sheetOpen() !== 'works')); await indoors(her); is('the tank’s where it was', await her.p.evaluate(() => props.some(p => p.sprite === 'tank_home')));
    await put(her, 150, 340); await tap(her, 171, 308); await sleep(1500); is('and still just a tank', await her.p.evaluate(() => sheetOpen() !== 'works' && sheetOpen() !== 'tank'));
  },
});
