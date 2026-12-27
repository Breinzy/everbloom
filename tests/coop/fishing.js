// Two rods, a way to point one out, and the page of what's in the pond.
//   node tests/coop/fishing.js [part of a name]        on the pretend ranch
//   REAL=1 node tests/coop/fishing.js                  on the real one here (supabase start)
const REAL = !!process.env.REAL, {run, sleep, inside, till} = REAL ? require('./reallib.js') : require('./lib.js');
const id = () => crypto.randomUUID();
const act = async (x, kind, o = {}) => { const r = await x.act({kind, actionId: id(), ...o}); await x.p.evaluate(() => EBShared.parts.world.refresh()).catch(() => {}); return r; };
const tap = (x, px, py) => x.p.evaluate(([a, b]) => { EB.tap(a, b); }, [px, py]);
const put = (x, px, py) => x.p.evaluate(([a, b]) => { witch.x = a; witch.y = b; witch.path = []; EBShared.parts.people.say(true); }, [px, py]);
const click = (x, sel) => x.p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);
const chip = async (x, re) => { await till(x.p, s => [...document.querySelectorAll('#ebchip button')].some(b => new RegExp(s).test(b.textContent)), re.source, 4000); return x.p.evaluate(s => { const e = [...document.querySelectorAll('#ebchip button')].find(b => new RegExp(s).test(b.textContent)); if (e) e.click(); return !!e; }, re.source); };
const again = x => x.p.goto(x.home).then(() => inside(x.p));
const line = (x, s, ms = 12000) => till(x.p, s => ((EBShared.parts.fishing.me || {}).s || null) === s, s, ms);
const sees = (x, s, ms = 9000) => till(x.p, s => ((EBShared.parts.fishing.theirs() || {}).s || null) === s, s, ms);
const told = (x, re, ms = 9000) => till(x.p, s => new RegExp(s).test(document.querySelector('#toast').textContent), re.source, ms);
const snap = (x, k) => x.p.evaluate(k => EBShared.parts.world.snap[k], k);
const REEDS = [660, 472], OPEN = [703, 475], MID = [686, 482];
// the spot, up already, and both of them by it
const spot = async two => {
  const t = await two(); await t.ranch.give('strawberry', 3); await act(t.her, 'fund'); await act(t.her, 'unpack');
  await Promise.all(t.all.map(async x => { await x.p.evaluate(() => EBShared.parts.world.refresh()); await till(x.p, () => EBShared.parts.pond.built()); }));
  await put(t.her, 648, 532); await put(t.alec, 700, 536); await Promise.all([till(t.her.p, () => EBShared.parts.people.him.here), till(t.alec.p, () => EBShared.parts.people.him.here)]); return t;
};
const reel = async x => { await line(x, 'bite'); await tap(x, 640, 560); await line(x, 'reel'); await click(x, '[data-r=auto]'); };
const landed = x => x.p.evaluate(() => EBShared.parts.fishing.landed);
const catches = async r => (await r.events()).filter(e => e.kind === 'catch').length;

run({
  'two lines at once, each their own; a bite waits, and one leaving doesn’t touch the other’s': async ({two, is}) => {
    const {her, alec, ranch} = await spot(two); is('neither has a rod in their own story', await her.p.evaluate(() => !has('rod')) && await alec.p.evaluate(() => !has('rod')));
    await Promise.all([tap(her, ...MID), tap(alec, ...MID)]); is('both fishing', await line(her, 'wait') && await line(alec, 'wait')); is('both seen', await sees(her, 'wait') || await sees(her, 'bite'));
    const s = await Promise.all([her, alec].map(x => x.p.evaluate(() => [EBShared.parts.fishing.me.seat, EBShared.parts.fishing.theirs().seat]))); is('two rods', s[0][0] !== s[0][1] && s[0][0] === s[1][1] && s[0][1] === s[1][0], s);
    is('a bite', await line(her, 'bite') && await line(alec, 'bite')); await sleep(4000); is('still there, four seconds on', await line(her, 'bite', 100) && await line(alec, 'bite', 100));
    is('nobody’s in the other’s game', await alec.p.evaluate(() => document.querySelector('#eb-reel').classList.contains('hide') || getComputedStyle(document.querySelector('#eb-reel')).opacity === '0'));
    await tap(her, 640, 560); is('she’s reeling', await line(her, 'reel')); is('he sees that', await sees(alec, 'reel')); is('and isn’t', await line(alec, 'bite', 100));
    await tap(alec, 640, 560); await line(alec, 'reel'); await click(alec, '[data-r=stop]'); await tap(alec, 720, 545); is('he’s up and off', await till(alec.p, () => !witch.sit)); is('her line’s still in', await line(her, 'reel', 100));
    for (let i = 0; i < 6; i++) { await tap(her, 640, 560); await sleep(90); } is('a tap at a time, and it’s hers', await till(her.p, () => EBShared.parts.fishing.landed === 1)); is('one catch', await catches(ranch) === 1);
    is('he sees it come out of the water', await sees(alec, 'land')); is('and back it goes', await line(her, null)); const bag = await ranch.basket(); is('she’s still sat there', await her.p.evaluate(() => witch.sit)); is('nothing in the bag', !['goldfish', 'bluegill', 'carp'].some(k => bag[k]), bag); is('she can go again', await tap(her, ...MID).then(() => line(her, 'wait')));
  },
  'he points one out, she catches it: his spotting, hers the catch, on both phones': async ({two, is}) => {
    const {her, alec, ranch} = await spot(two); await tap(alec, ...REEDS); is('two things to do', await chip(alec, /Show Wren/)); is('she’s told', await till(her.p, () => /Alec spotted something in the pond/.test(document.querySelector('#eb-note').textContent)));
    await sleep(500); is('it’s still there', await her.p.evaluate(() => !!EBShared.parts.fishing.hisMark())); await tap(her, ...REEDS); is('in it goes', await line(her, 'wait')); is('used up', Object.keys(await snap(her, 'marks')).length === 0);
    await reel(her); is('she’s told who', await told(her, /Goldfish.*Alec spotted it\. You caught it\./s)); is('and he is', await told(alec, /Goldfish.*You spotted it\. Wren caught it\./s));
    const g = await snap(alec, 'guide'); is('in the book', g.goldfish.by === 'her' && g.goldfish.spot === 'alec', g); await click(alec, '#btn-journal'); 
    // and the other way about
    await line(her, null); await act(her, 'mark', {spot: 'open'}); await till(alec.p, () => !!EBShared.parts.fishing.hisMark()); await alec.p.evaluate(() => { closeSheet(); }); await tap(alec, ...OPEN); await line(alec, 'wait'); await reel(alec); is('he’s told', await told(alec, /Bluegill.*Wren spotted it\. You caught it\./s)); is('and she is', await told(her, /Bluegill.*You spotted it\. Alec caught it\./s));
    is('two catches', await catches(ranch) === 2);
  },
  'pointing: hers to use, put away, change or take with her, and never somebody who isn’t there': async ({two, is}) => {
    const {her, alec, ranch} = await spot(two); const m = await act(alec, 'mark', {spot: 'reeds'}), at = REEDS;
    const both = await Promise.all([act(her, 'cast', {rod: 0, at, markId: m.id}), act(her, 'cast', {rod: 0, at, markId: m.id})]); is('used once', both.filter(r => r.ok).length === 1 && both.filter(r => r.code === 'gone').length === 1, both);
    const m2 = await act(alec, 'mark', {spot: 'reeds'}), m3 = await act(alec, 'mark', {spot: 'open'}); is('a new one takes its place', (await act(her, 'cast', {rod: 0, at, markId: m2.id})).code === 'gone'); const r = await act(her, 'cast', {rod: 0, at, markId: m3.id}); is('and it’s that fish, from him', r.ok && r.cast.species === 'bluegill' && r.cast.helper === 'alec', r);
    const own = await act(her, 'mark', {spot: 'reeds'}), o = await act(her, 'cast', {rod: 0, at, markId: own.id}); is('your own spotting: nobody to thank', o.ok && o.cast.helper === null && o.cast.species === 'goldfish', o);
    for (const bad of [{helper: 'alec'}, {species: 'carp'}, {spot: 'reeds', markId: own.id}, {spot: 'mud'}, {rod: 2}, {at: [10, 10]}, {at: 'x'}, {size: 99}]) is('refused: ' + JSON.stringify(bad), (await act(her, 'cast', {rod: 0, at, ...bad})).no === 'bad_request');
    await act(alec, 'mark', {spot: 'reeds'}); is('she sees it', await till(her.p, () => !!EBShared.parts.fishing.hisMark())); await click(her, '#eb-note .x'); is('no thank you', await her.p.evaluate(() => !EBShared.parts.fishing.hisMark()));
    const m4 = await act(alec, 'mark', {spot: 'open'}); await till(her.p, () => !!EBShared.parts.fishing.hisMark()); await alec.p.evaluate(() => EBShared.parts.world.leave()); is('it goes with him', await till(her.p, () => !Object.keys(EBShared.parts.world.snap.marks).length)); is('and can’t be used', (await act(her, 'cast', {rod: 0, at, markId: m4.id})).code === 'gone');
    is('nothing caught by any of that', await catches(ranch) === 0);
  },
  'he points one out just as his signal dips: she’s told when he’s back': async ({two, is}) => {
    const {her, alec} = await spot(two), noted = () => /Alec spotted something in the pond/.test(document.querySelector('#eb-note').textContent) && !document.querySelector('#eb-note').classList.contains('hide');
    await alec.cut(true); is('he’s faded', await till(her.p, () => !EBShared.parts.people.him.here, null, 25000));
    await alec.cut(false);
    // the ranch hears it before she can see him again
    await her.p.evaluate(() => { EBShared.parts.people.him.here = false; }); await act(alec, 'mark', {spot: 'reeds'}); await her.p.evaluate(() => EBShared.parts.world.refresh());
    is('he’s back', await till(her.p, () => EBShared.parts.people.him.here && !!EBShared.parts.fishing.hisMark(), null, 25000)); is('she’s told', await till(her.p, noted, null, 5000));
    await click(her, '#eb-note .x'); is('and can say no thank you', await her.p.evaluate(() => !EBShared.parts.fishing.hisMark()));
  },
  'her signal goes as it lands, and the game’s closed: one fish, told once': async ({two, is}) => {
    const {her, alec, ranch} = await spot(two); await tap(her, ...OPEN); await chip(her, /Fish here/); await line(her, 'wait'); await line(her, 'bite'); await tap(her, 640, 560); await line(her, 'reel');
    await her.lose(99); await click(her, '[data-r=auto]'); await till(her.p, () => (EBShared.parts.world.pending() || {}).kind === 'land'); await sleep(500); is('the ranch has it', await catches(ranch) === 1); is('she hasn’t heard', await landed(her) === 0);
    const a = await her.p.evaluate(() => EBShared.parts.world.pending()); await her.lose(0); await again(her); is('told as she comes back', await till(her.p, () => EBShared.parts.fishing.landed === 1) && await told(her, /Bluegill/));
    const [r1, r2] = [await her.act(a), await her.act(a)]; is('asked again: the same answer', r1.ok && JSON.stringify(r1) === JSON.stringify(r2)); is('one fish, still', await catches(ranch) === 1 && (await snap(her, 'guide')).bluegill.n === 1); is('no line left behind', await her.p.evaluate(() => !EBShared.parts.fishing.left()));
    is('he has it too', await till(alec.p, () => EBShared.parts.world.snap.guide.bluegill));
  },
  'closed with a line in: it’s there when she’s back, or she lets it go': async ({two, is}) => {
    const {her, alec, ranch} = await spot(two); await tap(her, ...MID); await line(her, 'wait'); await till(her.p, () => EBShared.parts.fishing.me.id); const c = await snap(her, 'cast'); is('the ranch has it', c && c.id);
    await tap(alec, 676, 490); await line(alec, 'wait'); await again(her);      // (not where she's sat in the way: that would be a tap on her)
    is('his isn’t bothered', await alec.p.evaluate(() => !!EBShared.parts.fishing.me)); is('hers is offered back', await till(her.p, () => /Your line’s still in the pond/.test(document.querySelector('#eb-note').textContent)));
    // his turning up just then used to put his note over it, and hers was never seen again
    await her.p.evaluate(() => EBShared.emit('came')); await sleep(400); is('and he can’t cover it by turning up', await her.p.evaluate(() => /Your line’s still in the pond/.test(document.querySelector('#eb-note').textContent)));
    await put(her, 648, 532); await tap(her, ...MID); is('the same line', await till(her.p, id => (EBShared.parts.fishing.me || {}).id === id, c.id, 9000)); await reel(her); is('and the same fish', await till(her.p, () => EBShared.parts.fishing.landed === 1)); is('that one', !!(await snap(her, 'guide'))[c.species]);
    await line(her, null); await tap(her, ...MID); await line(her, 'wait'); await till(her.p, () => (EBShared.parts.fishing.me || {}).id); await tap(her, 640, 545); is('a walk: the line’s in', await till(her.p, () => !witch.sit && !EBShared.parts.fishing.me) && await till(her.p, () => !EBShared.parts.world.snap.cast)); is('and only the one fish', await catches(ranch) === 1);
  },
  'alone, with nobody to help: all three, and the fish on the lantern': async ({two, is}) => {
    const {her, alec, ranch} = await spot(two); await alec.p.evaluate(() => EBShared.parts.world.leave()); await alec.p.goto('about:blank'); await till(her.p, () => !EBShared.parts.people.him.here);
    await tap(her, ...REEDS); is('straight in: nobody to show', await line(her, 'wait')); await reel(her); await till(her.p, () => EBShared.parts.fishing.landed === 1); await line(her, null); await click(her, '#sheet-x'); await her.p.evaluate(() => EBShared.parts.fishing.page());
    is('a page of three, one filled', await her.p.evaluate(() => { const l = [...document.querySelectorAll('.ebfish > div')]; return l.length === 3 && l.filter(e => e.className === 'no').length === 2 && /Goldfish/.test(l[0].textContent) && /First caught by you/.test(l[0].textContent) && !/spotted/.test(l[0].textContent); })); await click(her, '#sheet-x');
    let r = await act(her, 'cast', {rod: 0, at: OPEN, spot: 'open'}); r = await act(her, 'land', {castId: r.cast.id}); is('two', r.first && !r.all, r); is('not yet', !(await snap(her, 'motif')));
    for (let i = 0; i < 80 && !(await snap(her, 'guide')).carp; i++) { r = await act(her, 'cast', {rod: 0, at: MID}); if (r.cast.species !== 'carp') continue; const a = {kind: 'land', actionId: id(), castId: r.cast.id}; if (i % 2) await ranch.failing(true); if (i % 2) { is('halfway: none of it', (await her.act(a)).no === 'broken' && !(await snap(her, 'motif'))); await ranch.failing(false); } r = await her.act(a); is('the last one, and the lantern with it', r.first && r.all, r); const s = await her.act(a); is('asked again, no second time', JSON.stringify(s) === JSON.stringify(r)); await her.p.evaluate(() => EBShared.parts.world.refresh()); }
    const at = await snap(her, 'motif'); is('there on hers', at > 0); is('her light’s as it was', (await snap(her, 'fix')).glow.c === 'honey');
    r = await act(her, 'cast', {rod: 0, at: REEDS, spot: 'reeds'}); r = await act(her, 'land', {castId: r.cast.id}); is('another goldfish: not a first', r.ok && !r.first && !r.all && await snap(her, 'motif') === at);
    await again(alec); is('and he’s told', await till(alec.p, () => sheetOpen() === 'since' && /Wren found the last fish/.test(document.querySelector('#sheet-body').textContent)), await alec.p.evaluate(() => document.querySelector('#sheet-body').textContent)); is('the same page and lantern', JSON.stringify([await snap(alec, 'guide'), await snap(alec, 'motif')]) === JSON.stringify([await snap(her, 'guide'), at]));
    is('hers alone', Object.values(await snap(alec, 'guide')).every(g => g.by === 'her' && !g.spot));
  },
  'both find the same one together: two catches, one first': async ({two, is}) => {
    const {her, alec, ranch} = await spot(two); const c = await Promise.all([her, alec].map((x, i) => act(x, 'cast', {rod: i, at: REEDS, spot: 'reeds'}))); is('two lines', c.every(r => r.ok));
    const r = await Promise.all([her, alec].map((x, i) => act(x, 'land', {castId: c[i].cast.id}))); is('both landed', r.every(x => x.ok)); is('one first', r.filter(x => x.first).length === 1, r); is('two on the page', (await snap(her, 'guide')).goldfish.n === 2 || (await act(her, 'unmark'), (await snap(her, 'guide')).goldfish.n === 2)); is('written down twice', await catches(ranch) === 2);
    is('somebody else’s line isn’t yours to land', (await act(her, 'land', {castId: (await act(alec, 'cast', {rod: 1, at: MID})).cast.id})).code === 'gone');
  },
});
