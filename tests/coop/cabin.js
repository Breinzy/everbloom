// The farmhouse: in and out as each of them likes, one lot of furniture in one place at a time, and one Queso.
//   node tests/coop/cabin.js [part of a name]        on the pretend ranch
//   REAL=1 node tests/coop/cabin.js                  on the real one here (supabase start)
const REAL = !!process.env.REAL, {run, sleep, inside, till} = REAL ? require('./reallib.js') : require('./lib.js'), F = require('../../game/coop/fits.js');
const id = () => crypto.randomUUID();
const look = x => x.p.evaluate(() => EBShared.parts.world.refresh()).catch(() => {});
const act = async (x, kind, o = {}) => { const r = await x.act({kind, actionId: id(), ...o}); await look(x); return r; };
const pieces = async x => { await look(x); return x.p.evaluate(() => EBShared.parts.world.snap.pieces); }, one = async (x, f) => (await pieces(x)).find(typeof f === 'number' ? p => p.n === f : p => p.kind === f);
const place = (x, p, at) => act(x, 'place', {n: p.n, v: p.v, room: 'cabin', x: at[0], y: at[1], f: !!at[3], m: at[2] || null});
const goes = (x, zone) => x.p.evaluate(z => EBShared.parts.stage.goTo(z), zone), isIn = (x, zone) => till(x.p, z => G.zone === z && !G.fade, zone, 14000);
const both = async (t, zone = 'cabin') => { await Promise.all(t.all.map(x => goes(x, zone))); for (const x of t.all) await isIn(x, zone); await Promise.all(t.all.map(x => till(x.p, () => EBShared.parts.people.him.here))); };
const unpacked = async (t, by = t.her) => { for (const box of [1, 2, 3]) await act(by, 'unbox', {box}); await Promise.all(t.all.map(look)); };
const tap = (x, px, py) => x.p.evaluate(([a, b]) => { EB.tap(a, b); }, [px, py]), click = (x, sel) => x.p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);
const him = x => x.p.evaluate(() => { const h = EBShared.parts.people.him; return {about: h.about, here: h.here, zone: h.zone, x: Math.round(h.x), y: Math.round(h.y), sit: h.sit}; });
const me = x => x.p.evaluate(() => ({zone: G.zone, x: Math.round(witch.x), y: Math.round(witch.y), sit: !!witch.sit, on: EBShared.parts.cabin.on}));
const queso = x => x.p.evaluate(() => { const q = EBShared.parts.cabin.queso; return {spot: q.spot && q.spot.id, x: Math.round(q.x), y: Math.round(q.y), still: !q.moving && !q.plan.length}; });
const settled = x => till(x.p, () => { const q = EBShared.parts.cabin.queso; return q.spot && !q.moving && !q.plan.length && !q.path.length && !q.hop; }, null, 20000);
const has = (x, s, ms = 6000) => till(x.p, s => document.body.innerText.includes(s), s, ms), again = x => x.p.goto(x.home).then(() => inside(x.p));
const sound = (is, l, boxes) => {                                           // nothing on top of anything, everything to be got to, and every piece in one place
  const P = F.plan('cabin', boxes, l, 0), used = new Map(); let over = 0;
  for (const p of l) if (p.room === 'cabin' && (F.stands(p) || p.kind === 'blanket' || p.kind === 'cushion')) for (const r of F.feet(p.kind, p.x, p.y)) F.cells(P.R, r, i => { if (used.has(i) || P.floor[i]) over++; used.set(i, 1); });
  is('nothing on top of anything', over === 0, over); is('each piece once', new Set(l.map(p => p.n)).size === l.length);
  is('the way out and everything in there can be got to', P.R.reach.every(([x, y]) => P.reach.seen[Math.floor(y / P.R.cell) * P.R.gw + Math.floor(x / P.R.cell)] === 1));
};

run({
  'she goes in, he stays out; he’s shown where she is, and follows': async ({two, is}) => {
    const {her, alec} = await two(); await tap(her, 297, 190); is('in she goes', await isIn(her, 'cabin')); is('he didn’t', (await me(alec)).zone === 'home');
    is('he’s told she’s indoors', await till(alec.p, () => /indoors/.test(document.querySelector('#eb-who').textContent))); is('and she that he’s outside', await till(her.p, () => /outside/.test(document.querySelector('#eb-who').textContent)));
    is('on the ranch, not in here', (h => h.about && !h.here)(await him(her)) && (h => h.about && !h.here)(await him(alec))); await sleep(500); is('and not drawn', await alec.p.evaluate(() => EBShared.parts.people.him.a === 0));
    await click(alec, '#eb-who'); is('where she is', await has(alec, 'Wren’s in the farmhouse')); await click(alec, '#eb-note .go'); is('and he’s there', await isIn(alec, 'cabin'));
    for (const x of [her, alec]) is(`${x.uid} sees the other`, await till(x.p, () => EBShared.parts.people.him.here && EBShared.parts.people.him.a > .9)); await sleep(300);
    const a = await me(alec), h = await him(her); is('in the same spot on both', Math.hypot(a.x - h.x, a.y - h.y) < 4, [a, h]);
    const b = await me(her); is('not on top of each other', Math.hypot(a.x - b.x, a.y - b.y) > 9, [a, b]);
    await goes(her, 'home'); is('she’s out', await isIn(her, 'home')); is('by the door', (m => Math.hypot(m.x - 297, m.y - 205) < 26)(await me(her)), await me(her)); is('he’s still in', (await me(alec)).zone === 'cabin'); is('and knows it', await till(alec.p, () => { const h = EBShared.parts.people.him; return h.about && !h.here && h.zone === 'home'; }));
  },
  'both move the chair at once: it’s in one place, and the same one on both phones': async ({two, is}) => {
    const t = await two(), {her, alec, ranch} = t, c = await one(her, 'chair');
    const r = await Promise.all([place(her, c, [110, 180]), place(alec, c, [60, 180])]); is('one yes', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'moved').length === 1, r);
    const [a, b] = [await pieces(her), await pieces(alec)]; is('one chair', a.filter(p => p.kind === 'chair').length === 1); is('the same on both', JSON.stringify(a) === JSON.stringify(b)); is('one line in the book', (await ranch.events()).filter(e => e.kind === 'room').length === 1);
    // and by hand: both pick it up, both put it down
    await both(t); const w = await one(her, 'chair'); for (const x of t.all) await x.p.evaluate(() => EBShared.parts.cabin.show());
    const drags = async (x, to) => { const cdp = await x.c.newCDPSession(x.p), at = ([a, b]) => x.p.evaluate(([a, b]) => { const r = stage.getBoundingClientRect(), k = PXK(); return [r.left + (a - cam.x) * k, r.top + (b - cam.y) * k]; }, [a, b]), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: p ? [{x: p[0], y: p[1]}] : []}); return {down: async () => { const a = await at([w.x, w.y - 10]); await touch('touchStart', a); await touch('touchMove', [a[0] + 12, a[1]]); }, over: async () => touch('touchMove', await at(to)), up: () => touch('touchEnd')}; };
    await sleep(700); const H = await drags(her, [140, 170]), A = await drags(alec, [30, 170]); await H.down(); await H.over(); is('he sees her carrying it', await till(alec.p, () => !!EBShared.parts.cabin.theirs()));
    await A.down(); await A.over(); await sleep(200); await H.up(); await sleep(900); await A.up(); await sleep(900);
    const [p, q] = [await one(her, 'chair'), await one(alec, 'chair')]; is('hers', p.by === 'her' && p.v === w.v + 1, p); is('the same for him', JSON.stringify(p) === JSON.stringify(q)); is('and it’s drawn there', await till(alec.p, x => EBShared.parts.cabin.here.find(p => p.kind === 'chair').x === x, p.x));
  },
  'the boxes: opened once each, whoever gets there first, and it’s one tray': async ({two, is}) => {
    const {her, alec, ranch} = await two(), n0 = (await pieces(her)).length; const r = await Promise.all([her, alec, her, alec].map(x => act(x, 'unbox', {box: 2})));
    is('one yes', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'empty').length === 3, r); const l = await pieces(her); is('three things', l.length === n0 + 3 && l.filter(p => p.room === null).length === 3, l); is('the same tray', JSON.stringify(l) === JSON.stringify(await pieces(alec)));
    is('one line', (await ranch.events()).filter(e => e.kind === 'unbox').length === 1); for (const bad of [{box: 4}, {box: 0}, {box: '1'}, {box: 1, got: 1}, {}]) { const r = await act(her, 'unbox', bad); is('refused: ' + JSON.stringify(bad), !r.ok, r); } is('nothing came of those', (await pieces(her)).length === n0 + 3);
  },
  'by hand: a box, the tray, a tap to put out, turn, and away again': async ({two, is}) => {
    const {her, alec} = await two(); await goes(her, 'cabin'); await isIn(her, 'cabin'); await tap(her, 134, 345); is('she opens it', await till(her.p, () => EBShared.parts.world.snap.boxes[1] === 'her', null, 9000)); is('it’s gone from the floor', await till(her.p, () => !props.some(p => p.box === 1)));
    await till(her.p, () => !!document.querySelector('#ebchip button')); is('and there’s the tray', await click(her, '#ebchip button') && await till(her.p, () => EBShared.parts.cabin.open && document.querySelectorAll('[data-ours]').length === 3));
    await click(her, '[data-ours=lamp]'); is('the lamp’s out', await till(her.p, () => EBShared.parts.world.snap.pieces.some(p => p.kind === 'lamp' && p.room === 'cabin'))); is('two left', await till(her.p, () => document.querySelectorAll('[data-ours]').length === 2)); await click(her, '[data-p=turn]'); is('turned', await till(her.p, () => EBShared.parts.world.snap.pieces.find(p => p.kind === 'lamp').f));
    is('it’s there for him', (await one(alec, 'lamp')).f === true); await click(her, '[data-p=away]'); is('and away', await till(her.p, () => EBShared.parts.world.snap.pieces.find(p => p.kind === 'lamp').room === null)); is('three again', await till(her.p, () => document.querySelectorAll('[data-ours]').length === 3));
    is('for him too', (await one(alec, 'lamp')).room === null); await click(her, '[data-t=done]'); is('she can walk again', await till(her.p, () => !G.deco)); await tap(her, 97, 300); is('and does', await till(her.p, () => witch.y < 330));
  },
  'where a thing can’t go, it doesn’t': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await act(her, 'unbox', {box: 1}); const c = await one(her, 'chair'), l = await one(her, 'lamp'), rev = await ranch.rev();
    for (const [what, at, code] of [['in a wall', [97, 210], 'full'], ['half off the edge', [2, 150], 'edge'], ['on the moving boxes', [148, 352], 'full'], ['in the doorway', [97, 372], 'full'], ['on the back wall', [70, 60, 'back'], 'edge'], ['on a wall there isn’t', [70, 60, 'attic'], 'edge']]) { const r = await place(her, l, at); is(what, !r.ok && r.code === code, r); }
    is('on the chair', (await place(alec, l, [132, 113])).code === 'full'); is('a chair on the table', (await place(her, c, [63, 300, 'table'])).code === 'edge');
    for (const bad of [{n: l.n, v: l.v, room: 'attic', x: 90, y: 180, f: false, m: null}, {n: 999, v: 1, room: 'cabin', x: 90, y: 180, f: false, m: null}, {n: l.n, v: l.v, room: 'cabin', x: 90.5, y: 180, f: false, m: null}, {n: l.n, v: l.v, room: 'cabin', x: 90, y: 180, f: false, m: null, by: 'alec'}, {n: l.n, v: l.v, room: 'cabin', y: 180, f: false, m: null}]) is('refused: ' + JSON.stringify(bad), !(await act(her, 'place', bad)).ok);
    is('nothing moved', await ranch.rev() === rev);
  },
  'forty goes each, all at once: nothing’s lost, doubled, stacked or shut in': async ({two, is}) => {
    const t = await two(), {her, alec} = t; await unpacked(t); const n = (await pieces(her)).length; let ok = 0;
    const busy = async (x, seed) => { const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 40; i++) { const l = i % 4 ? await x.p.evaluate(() => EBShared.parts.world.snap.pieces) : await pieces(x), p = l[Math.floor(rnd() * l.length)], k = F.data.kinds[p.kind].k, near = F.near(F.plan('cabin', [1, 2, 3], l, p.n), p.kind, 10 + rnd() * 175, 90 + rnd() * 290); const r = rnd() < .15 || !near ? await x.act({kind: 'stow', actionId: id(), n: p.n, v: p.v}) : await x.act({kind: 'place', actionId: id(), n: p.n, v: p.v, room: 'cabin', x: near.x, y: near.y, f: rnd() < .5, m: near.m}); if (r.ok) ok++; } };
    await Promise.all([busy(her, 11), busy(alec, 77)]); const a = await pieces(her), b = await pieces(alec); is('most of them went in', ok > 30, ok); is('as many as there were', a.length === n, a.length); is('the same on both', JSON.stringify(a) === JSON.stringify(b)); sound(is, a, [1, 2, 3]);
  },
  'one Queso: in the same spot on both phones, all day long': async ({two, is}) => {
    const t = await two(), {her, alec} = t; await unpacked(t, alec); await both(t); const now = await her.p.evaluate(() => EBShared.parts.world.now()), seen = new Set();
    for (let i = 1; i <= 6; i++) {
      for (const x of t.all) await x.p.evaluate(at => { const W = EBShared.parts.world; W.now = () => at; }, now + i * 7 * 3600e3 + i * 6 * 60e3); await sleep(500); for (const x of t.all) await settled(x);
      const [a, b] = [await queso(her), await queso(alec)]; is('the same spot', a.spot === b.spot && Math.hypot(a.x - b.x, a.y - b.y) < 2, [a, b]); seen.add(a.spot);
    }
    is('and he does get about', seen.size > 1, [...seen]);
  },
  'a blanket by the chair, and he’s asleep on it when they come back': async ({two, is}) => {
    const t = await two(), {her, alec} = t; await act(alec, 'unbox', {box: 2}); const b = await one(alec, 'blanket'); is('down it goes', (await place(alec, b, [108, 124])).ok); await alec.p.goto('about:blank'); await her.p.goto('about:blank');
    await again(her); await goes(her, 'cabin'); await isIn(her, 'cabin'); await settled(her); is('there he is', (await queso(her)).spot === 'blanket' + b.n, await queso(her)); is('asleep, or making biscuits', await till(her.p, () => /sleep|knead/.test(EBShared.parts.cabin.queso.anim)));
    const q = await queso(her); await tap(her, q.x, q.y - 6); is('she pats him', await till(her.p, () => EBShared.parts.cabin.queso.purr > G.t, null, 9000)); await again(alec); await goes(alec, 'cabin'); await isIn(alec, 'cabin'); await settled(alec); is('and there for him', (await queso(alec)).spot === 'blanket' + b.n);
    const h = await one(her, 'blanket'); is('she takes it to the kitchen', (await place(her, h, [120, 330])).ok); await look(alec); await sleep(700); for (const x of t.all) await settled(x); const [a, c] = [await queso(her), await queso(alec)]; is('and he goes too', a.spot === 'blanket' + b.n && Math.hypot(a.x - 120, a.y - 327) < 3 && Math.hypot(a.x - c.x, a.y - c.y) < 2, [a, c]);
  },
  'a cushion each: one to a cushion, and up you get if it’s moved': async ({two, is}) => {
    const t = await two(), {her, alec} = t; await act(her, 'unbox', {box: 3}); const [c, d] = (await pieces(her)).filter(p => p.kind === 'cushion'); await place(her, c, [90, 150]); await place(her, d, [120, 150]); await both(t);
    const sit = (x, n) => x.p.evaluate(n => EBShared.parts.cabin.sit(n), n); await Promise.all([sit(her, c.n), sit(alec, c.n)]);
    is('both sat', await till(her.p, () => witch.sit && EBShared.parts.people.him.sit, null, 15000) && await till(alec.p, () => witch.sit && EBShared.parts.people.him.sit, null, 15000)); await sleep(900); const [a, b] = [await me(her), await me(alec)]; is('not on the same one', a.on !== b.on, [a, b]);
    await till(her.p, () => /^by/.test(EBShared.parts.cabin.queso.spot.id)); for (const x of t.all) await settled(x); const [q, r] = [await queso(her), await queso(alec)]; is('and Queso comes to sit by them, the same on both', /^by/.test(q.spot) && q.spot === r.spot, [q, r]);
    const mine = await one(alec, a.on); is('he moves hers', (await place(alec, mine, [60, 175])).ok); await look(her); is('up she gets', await till(her.p, () => !witch.sit)); is('and he sees it', await till(alec.p, () => !EBShared.parts.people.him.sit));
  },
  'something from Felix: what it costs, once, and not more than there’s room for': async ({two, is}) => {
    const {her, alec, ranch} = await two(); is('short', (await act(her, 'swap', {what: 'rug_heart'})).code === 'short'); await ranch.give('strawberry', 5);
    const r = await Promise.all([her, alec].map(x => act(x, 'swap', {what: 'rug_heart'}))); is('one rug', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'short').length === 1, r); is('four strawberries', (await ranch.basket()).strawberry === 1, await ranch.basket()); is('in the tray', (await pieces(alec)).filter(p => p.kind === 'rug_heart' && p.room === null).length === 1);
    await ranch.give('radish', 30); for (let i = 0; i < 4; i++) is('a cactus', (await act(her, 'swap', {what: 'cactus'})).ok); is('that’s plenty', (await act(alec, 'swap', {what: 'cactus'})).code === 'enough'); is('and not paid for', (await ranch.basket()).radish === 26, await ranch.basket());
    for (const bad of ['blanket', 'chair', 'nothing', '']) is('not for swapping: ' + bad, !(await act(her, 'swap', {what: bad})).ok); await ranch.failing(true); is('it breaks halfway', (await act(her, 'swap', {what: 'moon'})).no === 'broken'); await ranch.failing(false); is('and nothing’s spent', (await ranch.basket()).radish === 26 && !(await one(her, 'moon')));
  },
  'the answer gets lost: it’s moved once, and swapped for once': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('carrot', 6); await goes(her, 'cabin'); await isIn(her, 'cabin'); const c = await one(her, 'chair'); await her.lose(1);
    const r = await her.p.evaluate(c => EBShared.parts.world.act('place', {n: c.n, v: c.v, room: 'cabin', x: 60, y: 180, f: false, m: null}).catch(e => ({no: e.code})), c); await till(her.p, () => EBShared.parts.world.live(), null, 15000); await look(her); await till(her.p, () => EBShared.parts.world.snap.pieces.find(p => p.kind === 'chair').x === 60, null, 12000);
    const p = await one(alec, 'chair'); is('there, once', p.x === 60 && p.v === c.v + 1, [r, p]); const s = {kind: 'swap', actionId: id(), what: 'lamp'}, a = await her.act(s), b = await her.act(s); is('the same swap again is the same swap', a.ok && b.ok && a.n === b.n, [a, b]); is('three carrots', (await ranch.basket()).carrot === 3, await ranch.basket());
  },
  'a chair put down where somebody’s standing: they’re beside it, and can still get out': async ({two, is}) => {
    const t = await two(), {her, alec} = t; await both(t); await her.p.evaluate(() => { witch.x = 100; witch.y = 184; witch.path = []; }); const c = await one(alec, 'chair'); is('down it goes', (await place(alec, c, [100, 188])).ok); await look(her); await sleep(300);
    const m = await me(her); is('she’s not in it', !(Math.abs(m.x - 100) < 12 && m.y > 170 && m.y < 188), m); is('nor far off', Math.hypot(m.x - 100, m.y - 184) < 40, m); await goes(her, 'home'); is('and out she goes', await isIn(her, 'home'));
  },
  'what happened indoors while she was away': async ({two, is}) => {
    const t = await two(), {her, alec} = t; await her.p.goto('about:blank'); await sleep(300); await unpacked({all: [alec]}, alec); const b = await one(alec, 'blanket'); await place(alec, b, [108, 124]); await again(her);
    is('she’s told', await till(her.p, () => sheetOpen() === 'since')); const said = await her.p.evaluate(() => document.querySelector('#sheet-body').textContent); is('the boxes', /Alec opened all the moving boxes/.test(said), said); is('the blanket', /Alec put out the pink blanket/.test(said), said); is('and who’s on it', /Queso’s asleep on the blanket/.test(said), said);
    await her.p.evaluate(() => { const b = [...document.querySelectorAll('#sheet-body button')].find(b => /blanket/.test(b.textContent)); b && b.click(); }); await click(her, '#sheet-x'); is('and the ideas have the rest of it', await her.p.evaluate(() => EBShared.parts.book.ideas.some(f => f().some(r => /things to put out/.test(r.text)))));
  },
  'the ball stays out, and is where it got to when she comes back out': async ({two, is}) => {
    const {her, alec} = await two(); await goes(her, 'cabin'); await isIn(her, 'cabin'); is('no pups indoors', await her.p.evaluate(() => pup.x < 0 && tag.x < 0));
    const thrown = await alec.p.evaluate(() => { const b = EBShared.parts.world.ball; return b && b.v; }); await alec.p.evaluate(() => { const T = EBShared.parts.dogs; if (T.throwTo) T.throwTo(300, 260); else EB.tap(300, 262); }); await sleep(2500);
    is('still none', await her.p.evaluate(() => pup.x < 0 && BALL.state === 'none')); await goes(her, 'home'); await isIn(her, 'home'); await sleep(2500); const at = x => x.p.evaluate(() => ({pup: [Math.round(pup.x), Math.round(pup.y)], v: EBShared.parts.world.ball && EBShared.parts.world.ball.v, s: BALL.state})), [a, b] = [await at(her), await at(alec)];
    is('and the same out here', a.v === b.v && a.s === b.s && Math.hypot(a.pup[0] - b.pup[0], a.pup[1] - b.pup[1]) < 40, [thrown, a, b]);
  },
  'a ranch that hasn’t got its furniture yet keeps the door shut': async ({two, is}) => {
    const {her} = await two(); await her.p.evaluate(() => { const W = EBShared.parts.world; delete W.snap.pieces; EB.tap(297, 190); }); is('it says so', await has(her, 'not open yet', 9000)); is('and she’s still outside', (await me(her)).zone === 'home');
  },
}, 2);
