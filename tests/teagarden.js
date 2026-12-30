// The tea garden on the Long Acre: the hut, a round of teas, the recipes, the tip jar, and doing it up.
//   node tests/teagarden.js [part of a name]
const {run, start, ready, sleep, main} = require('./lib');
const go = async (t, tea = {}, more = {}) => {
  const p = await start(t, ['fox', 'bunny', 'hedgehog', 'fawn'], 'longacre', {knows: 1});
  await p.waitForFunction(() => AC.j && TG.j && WL.img && DR.j && peopleImg, null, {timeout: 9000});
  await p.evaluate(([tea, more]) => {
    LEAF.due = 1e9; G.lessonsOff = 1; Object.assign(save, {coins: 9000}, more); mailOf().read.push('wear', 'acre');
    acreS().got.tea = dayKey(); Object.assign(teaS(), tea); acreAgain(); persist();
  }, [tea, more]);
  await p.waitForFunction(() => fieldArt(Z) && mfArt(Z) && ringArt(), null, {timeout: 9000});
  return p;
};
const until = (p, f, a, ms = 9000) => p.waitForFunction(f, a, {timeout: ms}).then(() => 1, () => 0);
// somebody who knows what they're doing, a good deal faster than life; stop: how many guests to leave it at
const play = (p, {stop = 99, bad = 0} = {}) => p.evaluate(({stop, bad}) => {
  const S = TG.s, at = (c, k) => teaCols(teaMenu(c)).find(q => q[0] === k)[1]; let next = 1, hold = 0;
  for (let n = 0; n < 9000 && !S.over && S.done < stop; n++) {
    teaTick(1 / 30); const t = S.t, tr = S.tray;
    if (hold) { if (t > hold) { MGP = null; hold = 0; next = t + .3; } continue; }
    if (t < next) continue; next = t + .3;
    if (S.w.st === 'sniff') { teaTap(S.w.x, 85); continue; }
    if (!tr || bad && t - tr.t < bad) continue;
    if (!tr.teaOk) { MGP = {id: 1, x: 0, y: 0}; teaTap(at('t', tr.g.o.t), 113); hold = t + .2 + (7 - tr.tea) / S.T.pour; continue; }
    if (!tr.cake) { teaTap(at('b', tr.g.o.b), 170); continue; }
    const w = tr.g.o.o.slice(); for (const k of tr.on) w.splice(w.indexOf(k), 1); teaTap(at('o', w[0]), 170);
  }
  MGP = null; return {done: S.done, hearts: S.hearts, tips: S.tips, over: !!S.over, n: S.T.n};
}, {stop, bad});

run({
  'the hut: a tap on it, who’s waiting on, and only the first round to begin with': async t => {
    const p = await go(t), {is} = t;
    is('the leaf knows about it', await p.evaluate(() => readyIdeas().some(o => o.key === 'acre:tea')));
    await p.evaluate(() => { [witch.x, witch.y] = nearestFree(346, 490); witch.path = []; tapWorld(346, 440); });
    is('she goes and opens up', await until(p, () => G.sheet === 'tea'));
    is('everybody she’s got can wait on', await p.evaluate(() => document.querySelectorAll('#sheet-body [data-who]').length === dressFolk().length));
    is('the other two aren’t open', await p.evaluate(() => [...document.querySelectorAll('#sheet-body [data-tier]')].map(b => b.disabled).join()) === 'false,true,true');
    await p.evaluate(() => $('#sheet-body [data-who=fox]').click());
    is('and off it goes', await until(p, () => mgOn('tea') && TG.s.who === 'fox'));
    await p.reload(); await ready(p);
    is('closing the game in the middle: nothing gained, nothing lost', await p.evaluate(() => !MG && !teaGuests() && save.coins === 9000));
    is('no errors', !p.errs.length, p.errs);
  },
  'a cup of tea, with a finger: hold to pour, let go at the line; too much is a spill': async t => {
    const p = await go(t), {is} = t;
    await p.evaluate(() => teaStart('bunny', 0));
    const spot = (x, y) => p.evaluate(([x, y]) => { const b = cv.getBoundingClientRect(), f = b.width / cv.width; return [b.left + (CU.x + x * CU.k) * f, b.top + (CU.y + y * CU.k) * f]; }, [x, y]);
    const pour = async (want) => { const [x, y] = await spot(...await p.evaluate(() => [teaCols(teaMenu('t')).find(q => q[0] === TG.s.tray.g.o.t)[1], 113])); await p.mouse.move(x, y); await p.mouse.down(); const r = await until(p, want, null, 5000); await p.mouse.up(); return r; };
    is('somebody sits down', await until(p, () => TG.s.tray && TG.s.tray.g.o.t));
    const other = await p.evaluate(() => teaMenu('t').findIndex(k => k !== TG.s.tray.g.o.t)); const [ox, oy] = await spot(...await p.evaluate(i => [teaCols(teaMenu('t'))[i][1], 113], other));
    await p.mouse.move(ox, oy); await p.mouse.down(); await sleep(500); await p.mouse.up();
    is('the wrong pot doesn’t pour', await p.evaluate(() => TG.s.tray.tea === 0 && !TG.s.pot));
    is('it fills while she holds', await pour(() => TG.s.tray && TG.s.tray.tea > 2 && TG.s.tray.tea < 6));
    await sleep(150); is('let go early: she can top it up', await p.evaluate(() => TG.s.tray && !TG.s.tray.teaOk && TG.s.tray.tea > 1));
    is('up to the line', await pour(() => !TG.s.tray || TG.s.tray.tea >= 6.3));
    is('and it goes off on its own, to whoever wanted it', await until(p, () => TG.s.done === 1));
    is('three hearts and a tip', await p.evaluate(() => TG.s.hearts === 3 && TG.s.tips > 3));
    is('the next one', await until(p, () => TG.s.tray && TG.s.tray.g.o.t && !TG.s.tray.teaOk));
    await pour(() => TG.s.done === 1 && (!TG.s.tray || TG.s.tray.teaOk));
    is('over the top still counts as tea', await until(p, () => TG.s.done === 2));
    is('but not as three hearts', await p.evaluate(() => TG.s.hearts < 6));
    is('no errors', !p.errs.length, p.errs);
  },
  'a whole round: the cups, the tips, and the next one opens; paid for once': async t => {
    const p = await go(t), {is} = t;
    await p.evaluate(() => teaStart('bunny', 0)); const r = await play(p);
    is('everybody’s been seen to', r.over && r.done === r.n, r);
    is('and all is saved before the cheering’s done', await p.evaluate(() => JSON.parse(localStorage.getItem('everbloom.save.v1')).acre.tea.cups[0] === 3));
    is('a card', await until(p, () => G.sheet === 'teawon' && !MG));
    let m = await main(p); const first = m.coins - 9000;
    is('three cups, and tips on top', m.acre.tea.cups[0] === 3 && m.acre.tea.n === 12 && first === r.tips + 60, [first, r]);
    is('what’s next is one tap away', await p.evaluate(() => /is open now/.test($('#sheet').innerText) && teaTier(1) && !teaTier(2)));
    await p.evaluate(() => $('#sheet-body [data-again]').click()); is('and there it is', await until(p, () => mgOn('tea') && TG.s.tier === 1));
    await p.evaluate(() => { mgAbort(); teaStart('bunny', 0); }); const again = await play(p); await until(p, () => G.sheet === 'teawon' && !MG);
    is('the second time it’s only the tips', (await main(p)).coins === m.coins + again.tips);
    await p.evaluate(() => { closeSheet(); teaStart('bunny', 0); }); await play(p, {bad: 9}); await until(p, () => G.sheet === 'teawon' && !MG);
    is('a slow one never takes cups away, and nobody’s gone home', await p.evaluate(() => teaS().cups[0] === 3 && teaS().n === 36));
    is('no errors', !p.errs.length, p.errs);
  },
  'the later rounds: the same again, please, and whoever’s carrying it likes cake': async t => {
    const p = await go(t, {cups: [3, 3, 0], n: 95, menu: {'o:dewberry': 1, 't:berry': 1, 'b:scone': 1, 'o:cherry': 1, 'b:pancakes': 1, 't:dewberry': 1}}), {is} = t;
    is('the same again is what they had the last time, and that wasn’t long ago', await p.evaluate(() => { for (let i = 0; i < 60; i++) { const T = TG_TIERS[2], l = teaGuestList(T, 'fox'), a = l.filter(g => g.again); if (l.length !== T.n || !a.length) return false; for (const g of a) { const i = l.indexOf(g), w = l.slice(0, i).map((x, n) => x.id === g.id ? n : -1).filter(n => n >= 0).pop(); if (w === undefined || JSON.stringify(l[w].o) !== JSON.stringify(g.o) || i - w > 4 || i - w < 2) return false; } } return true; }));
    is('nobody’s sat at two tables', await p.evaluate(() => { for (let i = 0; i < 60; i++) { const l = teaGuestList(TG_TIERS[2], 'fox'); for (let j = 1; j < l.length; j++) if (l[j].id === l[j - 1].id) return false; } return true; }));
    is('they only ask for what’s on the menu', await p.evaluate(() => { const m = teaS().menu; teaS().menu = {}; const ok = Array.from({length: 40}, () => teaGuestList(TG_TIERS[2], 'fox')).flat().every(g => (!g.o.t || teaMenu('t').includes(g.o.t)) && (!g.o.b || teaMenu('b').includes(g.o.b)) && (g.o.o || []).every(k => teaMenu('o').includes(k))); teaS().menu = m; return ok; }));
    await p.evaluate(() => teaStart('grey', 2)); await play(p, {stop: 4});
    await p.evaluate(() => { const S = TG.s; S.sniffs = 1; window.r0 = Math.random; Math.random = () => .1; });
    is('she stops for a look', await p.evaluate(() => { const S = TG.s; const g = {i: 2, to: 110, x: 110, st: 'wait', pat: 1, made: 1, since: 0, sat: 0, ph: 0, id: 'rosie', o: {b: 'tart', o: ['cream']}}; S.seats[2] = g; S.w.load = null; S.w.st = 'wait'; S.w.x = 44; S.queue = [{g, ready: -9, teaOk: true, cake: true, on: ['cream'], at: [0], bad: 0}]; for (let i = 0; i < 90 && S.w.st !== 'sniff'; i++) teaTick(1 / 30); Math.random = window.r0; return S.w.st === 'sniff'; }));
    is('a tap, and she’s off again', await p.evaluate(() => { const S = TG.s; teaTap(S.w.x, 85); const st = S.w.st; for (let i = 0; i < 90 && S.w.load; i++) teaTick(1 / 30); return st === 'go' && !S.w.load; }));
    is('no errors', !p.errs.length, p.errs);
  },
  'recipes: so many guests, then a swap; and what’s learned is asked for': async t => {
    const p = await go(t, {n: 7}), {is} = t;
    await p.evaluate(() => { save.bag.dewberry = 4; openTeaMenu(); });
    is('not yet', await p.evaluate(() => !$('#sheet-body [data-swap]') && /One more guest first/.test($('#sheet').innerText)));
    await p.evaluate(() => { teaS().n = 8; save.bag.dewberry = 1; openTeaMenu(); });
    is('short of dewberries: it says so', await p.evaluate(() => $('#sheet-body [data-swap]').disabled && /You’ve 1/.test($('#sheet').innerText)));
    await p.evaluate(() => { save.bag.dewberry = 4; openTea(); }); is('a dot on the menu', await p.evaluate(() => !!$('#sheet-body .tgdot')));
    await p.evaluate(() => { openTeaMenu(); $('#sheet-body [data-swap]').click(); }); const m = await main(p);
    is('swapped, once, and saved', m.acre.tea.menu['o:dewberry'] === 1 && m.bag.dewberry === 1);
    is('and they want it', await p.evaluate(() => teaMenu('o').includes('dewberry') && Array.from({length: 40}, () => teaGuestList(TG_TIERS[0], 'fox')).flat().some(g => (g.o.o || []).includes('dewberry'))));
    is('everything a recipe wants is real', await p.evaluate(() => TG_SWAP.every(r => FOLK[r.who] && Object.keys(r.needs).every(i => ITEMS[i]) && TG.j[teaPic(r.k)])));
    is('no errors', !p.errs.length, p.errs);
  },
  'doing it up: paid once, there in the garden, a bigger jar; and the jar’s got a bottom': async t => {
    const p = await go(t, {}, {coins: 2400}), {is} = t;
    const has = n => p.evaluate(n => props.some(q => q.sprite === n), n);
    is('pink to begin with', await has('tea_t_rose'));
    await p.evaluate(() => { openTeaShop(); $('#sheet-body [data-buy=sky]').click(); });
    let m = await main(p); is('blue ones, paid for', m.coins === 1900 && m.acre.tea.own.sky === 1 && await has('tea_t_sky') && !await has('tea_t_rose'));
    await p.evaluate(() => { $('#sheet-body [data-buy=rose]').click(); $('#sheet-body [data-buy=sky]').click(); }); is('back and forth is free', (await main(p)).coins === 1900);
    await p.evaluate(() => $('#sheet-body [data-buy=fount]').click()); is('a fountain, where the bush was', (await main(p)).coins === 100 && await p.evaluate(() => props.some(q => /tea_fount/.test(q.sprite)) && !props.some(q => q.middle)));
    await p.evaluate(() => $('#sheet-body [data-buy=gram]').click()); is('not with a hundred', await p.evaluate(() => !teaS().own.gram && save.coins === 100));
    is('the jar’s bigger', await p.evaluate(() => teaJar() === 600));
    await p.evaluate(() => { closeSheet(); teaTips().n = 590; teaS().cups[0] = 3; teaStart('bunny', 0); }); await play(p); await until(p, () => G.sheet === 'teawon' && !MG);
    is('ten more, and that’s it for today', (await main(p)).coins === 110 && await p.evaluate(() => /till tomorrow/.test($('#sheet').innerText)));
    await p.evaluate(() => { closeSheet(); teaS().tips.day = 'yesterday'; }); is('empty again in the morning', await p.evaluate(() => teaTips().n === 0));
    await p.reload(); await ready(p); await p.waitForFunction(() => G.zone === 'longacre' && props.some(q => q.sprite === 'tea_t_sky')); is('all still there', await p.evaluate(() => props.some(q => /tea_fount/.test(q.sprite))));
    is('she can still get to every table', await p.evaluate(() => { [witch.x, witch.y] = nearestFree(346, 466); return Z.tables.every(([x, y]) => { const n = nearestFree(x, y + 14); return !!n && Math.hypot(n[0] - x, n[1] - y) < 40 && !!walkTo(n[0], n[1], () => {}); }); }));
    is('cups for the hat, and the dress', await p.evaluate(() => { teaS().cups = [3, 1, 0]; const F = FEATS.find(f => f.k === 'tea'); return F.have() === 4 && F.steps[0][1] === 'teapot' && F.steps[1][0] === 9; }));
    is('no errors', !p.errs.length, p.errs);
  },
});
