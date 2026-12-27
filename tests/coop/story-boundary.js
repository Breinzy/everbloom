// Two people with stories of their own, wherever they've got to in them, and one ranch. What
// happens in a story stays in it.
//   node tests/coop/story-boundary.js [part of a name]        on the pretend ranch
//   REAL=1 node tests/coop/story-boundary.js                  on the real one here (supabase start)
const REAL = !!process.env.REAL, {run, sleep, inside, till, LATE, KEY} = REAL ? require('./reallib.js') : require('./lib.js');
const id = () => crypto.randomUUID();
// a spot in a close-up, tapped (as tests/puzzles.js does it)
const tapAt = async (p, x, y) => { const [sx, sy] = await p.evaluate(([x, y]) => { const r = cuRect(), c = cv.getBoundingClientRect(); return [c.left + (r.x + x * r.k) / r.sx, c.top + (r.y + y * r.k) / r.sx]; }, [x, y]); await p.touchscreen.tap(sx, sy); await sleep(140); };
// a story put on this phone, before the game's opened on it
const story = async (x, s) => { const p = await x.c.newPage(); await p.route('**/seed', r => r.fulfill({contentType: 'text/html', body: 'seed'})); await p.goto(new URL('seed', x.home).href); await p.evaluate(([k, t]) => { if (t) localStorage.setItem(k, t); }, [KEY, s && JSON.stringify(s)]); await p.close(); };
const mine = x => x.p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('everbloom')).sort().map(k => [k, localStorage.getItem(k)])));
const theRanch = async r => JSON.stringify([await r.basket(), await r.rev(), (await r.events()).length, await r.bed(5), await r.bed(6)]);
const late = more => { const s = JSON.parse(LATE[KEY]); delete s.seen; return Object.assign(s, more); };
const solo = async x => { await x.p.goto(new URL('index.html', x.home).href); return till(x.p, () => typeof save !== 'undefined' && save && !G.fade && document.querySelector('#loading') === null || (typeof save !== 'undefined' && save && !G.fade && document.querySelector('#loading') && document.querySelector('#loading').classList.contains('out')), null, 25000); };

run({
  'she’s nearly done with hers, he’s never opened his: the same ranch, all of it': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await story(her, late({})); const was = await mine(her), none = await mine(alec);
    for (const x of [her, alec]) { await x.p.reload(); await inside(x.p); }
    is('they see each other', await till(her.p, () => EBShared.parts.people.him.here) && await till(alec.p, () => EBShared.parts.people.him.here));
    const see = x => x.p.evaluate(() => { const {me, other, now, cast, ...s} = EBShared.parts.world.snap; return JSON.stringify([s.beds.map(b => [b.b, b.id, b.crop]), s.basket, s.site, s.guide, s.open, save.rescued || null, !!save.hats, Object.keys(save.bag)]); });
    is('the same, and none of her rescues in it', await see(her) === await see(alec), [await see(her), await see(alec)]); const h = JSON.parse(await see(her)); is('no rescue asked for or shown', !h[5] || !h[5].length, h[5]);
    await ranch.give('strawberry', 3); for (const k of ['fund', 'unpack']) is(`he can ${k}, with no story at all`, (await alec.act({kind: k, actionId: id()})).ok); let r = await alec.act({kind: 'cast', actionId: id(), rod: 0, at: [660, 472], spot: 'reeds'}); is('and fish', r.ok); r = await alec.act({kind: 'land', actionId: id(), castId: r.cast.id}); is('and it counts', r.first);
    is('her story’s as it was', JSON.stringify(await mine(her)) === JSON.stringify(was)); is('his is still nothing', JSON.stringify(await mine(alec)) === JSON.stringify(none), await mine(alec));
  },
  'she goes and rescues somebody; he’s fishing: nothing of it reaches him or the ranch': async ({two, is}) => {
    const {her, alec, ranch} = await two(), s = late({zone: 'meadow'}); s.rescued = s.rescued.filter(k => k !== 'hedgehog'); if (s.rx) delete s.rx.hedgehog; await story(her, s);
    await ranch.give('strawberry', 3); for (const k of ['fund', 'unpack']) await alec.act({kind: k, actionId: id()}); await alec.p.evaluate(() => EBShared.parts.world.refresh()); await alec.p.evaluate(() => { witch.x = 700; witch.y = 536; }); await till(alec.p, () => EBShared.parts.pond.built());
    await alec.p.evaluate(() => { EB.tap(686, 484); }); is('he’s fishing', await till(alec.p, () => (EBShared.parts.fishing.me || {}).s === 'wait', null, 9000)); await alec.p.evaluate(() => { window.SEEN_ = []; const o = openSheet, t = toast; openSheet = (...a) => { SEEN_.push(a[1]); return o(...a); }; toast = (...a) => { SEEN_.push(a[0]); return t(...a); }; EBShared.on('event', e => SEEN_.push(e.kind)); });
    await till(alec.p, () => !EBShared.parts.world.busy && !!EBShared.parts.world.snap.cast); await her.p.evaluate(() => EBShared.parts.world.leave()); const was = await theRanch(ranch), before = await mine(her);
    is('to her own story', await solo(her)); await her.p.evaluate(() => { homecoming = () => {}; leafTick = () => {}; famTick = () => {}; if (G.dmCard) dmClose(); }); await sleep(500);
    await her.p.evaluate(() => hogGame()); is('the hedgehog', await till(her.p, () => mgOn('hedgehog') && CU.on, null, 20000)); await sleep(700);
    // played through as she would: each leaf picked up, turned till it fits, and put in its gap
    const touch = async (l, i) => { const [x, y] = await her.p.evaluate(([l, i]) => { const o = (l === 'leaf' ? NS_PILE : NS_GAPS)[i]; return [o.x, o.y]; }, [l, i]); await tapAt(her.p, x, y); };
    for (let i = 0; i < 8; i++) { await touch('leaf', i); for (let n = 0; n < 5 && !await her.p.evaluate(i => nsFits(NS_PILE[i].g, NSS().rot[i]), i); n++) await touch('leaf', i); await touch('gap', await her.p.evaluate(i => NS_PILE[i].g, i)); }
    is('she’s warm, in her story', await till(her.p, () => rescued('hedgehog'))); await her.p.evaluate(async () => { persist(); await Store.flush(); }); const after = await mine(her); is('and it’s written down there', after[KEY] !== before[KEY] && JSON.parse(after[KEY]).rescued.includes('hedgehog'));
    is('the ranch is as it was', await theRanch(ranch) === was); is('he’s heard nothing of it', await alec.p.evaluate(() => SEEN_.length === 0), await alec.p.evaluate(() => SEEN_)); is('and his line’s still in', await alec.p.evaluate(() => !!EBShared.parts.fishing.me));
    is('nobody new on his ranch', await alec.p.evaluate(() => !(save.rescued || []).length && (typeof mates === 'undefined' || !mates.length)));
    await alec.act({kind: 'harvest', actionId: id(), bedId: 5, plantingId: 'hazel-ripe'}); const b = await ranch.basket();
    await her.p.goto(her.home); await inside(her.p); is('back: the ranch he’s been in, not hers', await till(her.p, () => !save.beds[5] && !(save.rescued || []).length) && JSON.stringify(await ranch.basket()) === JSON.stringify(b)); const kept = await mine(her); is('and her rescue’s still hers', JSON.parse(kept[KEY]).rescued.includes('hedgehog')); await her.p.evaluate(() => EB.tap(420, 262)); await sleep(1500); is('and nothing here writes on it', JSON.stringify(await mine(her)) === JSON.stringify(kept));
  },
});
