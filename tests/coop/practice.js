// The practice ranch: one person, one phone, no signing in. It's kept, and it can be seen as either of them.
//   node tests/coop/practice.js
const {run, inside, till} = require('./lib.js');
const btn = (p, s) => p.evaluate(s => { const b = document.querySelector(s); if (b) b.click(); return !!b; }, s);

run({
  'he does something, and it’s there when he’s back, and when he’s her': async ({ctx, url, is}) => {
    const c = await ctx(), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e))); await p.goto(url + 'our-ranch.html'); await inside(p);
    is('he’s Alec, and alone', await p.evaluate(() => EBShared.seat === 'alec' && !EBShared.parts.people.him.about));
    const r = await p.evaluate(async () => { const W = EBShared.parts.world, a = await W.act('unbox', {box: 2}), b = W.snap.pieces.find(p => p.kind === 'blanket'); return [a, await W.act('place', {n: b.n, v: b.v, room: 'cabin', x: 108, y: 124, f: false, m: null}), await W.act('water', {bedId: 6, plantingId: save.beds[6].id})]; }); is('three things done', r.every(x => x.ok), r);
    await p.reload(); await inside(p); is('all there', await p.evaluate(() => EBShared.parts.world.snap.boxes[2] === 'alec' && EBShared.parts.world.snap.pieces.some(p => p.kind === 'blanket' && p.x === 108)));
    await p.evaluate(() => EBShared.parts.stage.book()); is('the book has the way to be her', await btn(p, '[data-pr=be]')); await p.waitForFunction(() => window.EBShared && EBShared.seat === 'her', null, {timeout: 15000}); await inside(p);
    is('and she’s told what he did', await till(p, () => sheetOpen() === 'since' && /Alec put out the pink blanket/.test(document.querySelector('#sheet-body').textContent)));
    await btn(p, '#sheet-x'); await p.evaluate(() => EBShared.parts.stage.book()); await btn(p, '[data-pr=later]'); is('an hour later, the strawberries are ready', await till(p, () => bedState(save.beds[6]) === 'ripe', null, 9000));
    await p.evaluate(() => EBShared.parts.stage.book()); await btn(p, '[data-pr=again]'); is('it asks first', await p.evaluate(() => EBShared.parts.world.snap.rev > 3 && document.querySelector('[data-pr=again]').textContent === 'All of it?')); await btn(p, '[data-pr=again]');
    await p.waitForFunction(() => window.EBShared && EBShared.ready && EBShared.parts.world.rev === 1, null, {timeout: 15000}); await inside(p); is('a new one', await p.evaluate(() => !Object.keys(EBShared.parts.world.snap.boxes).length)); is('no errors', !errs.length, errs);
  },
  'something odd kept from before: a new one, not a broken one': async ({ctx, url, is}) => {
    for (const odd of ['"what"', '{"rev":9}', '{"rev":9,"beds":[]', 'null']) { const c = await ctx(), p = await c.newPage(); await p.addInitScript(o => localStorage.setItem('ebranch.practice', o), odd); await p.goto(url + 'our-ranch.html'); await inside(p); is(odd, await p.evaluate(() => save.beds.length === 16 && EBShared.parts.world.live())); await c.close(); }
  },
}, 2);
