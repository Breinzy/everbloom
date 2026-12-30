// More eggs and rarer ones (game/zone/nests.js, eggs.js, families.js, materials.js): branches in the woods, the
// straw nests, four-hour eggs, three at once, weather in jars, and who shares the treat.
//   node tests/nests.js [part of a name]
const {run, start, ready, sleep, main} = require('./lib');
const go = async (t, {homes = ['fox', 'bunny', 'hedgehog', 'owl', 'redpanda'], zone = 'home', build = null, eggs = 6, grown = []} = {}) => {
  const p = await start(t, homes, zone, {knows: 1, proj: {done: {}, last: 'x'}});
  await p.waitForFunction(() => NS.j && FAM_.coats && nearReady() && FG.rects, null, {timeout: 12000});
  await p.evaluate(([build, eggs, grown]) => {
    for (const kind of new Set(save.rescued.map(k => MINE_HAB[k]).filter(Boolean))) if (!builtKinds().has(kind)) save.habitats[freePatches()[0]] = kind;
    HC.next = null; LEAF.due = 1e9; G.lessonsOff = 1; save.proj = {done: {}, last: dayKey()}; NS.post = -1e9; const m = mailOf(); m.box = []; m.due = {}; for (const k in MAIL) if (MAIL[k].after && !m.read.includes(k) && !Object.keys(BUILD).some(b => (BUILD[b].mail || b) === k)) m.read.push(k);
    const S = famS(); S.told = S.tale = 1; S.eggs = eggs; for (const k of FAM_KINDS) if (rescued(k)) trustOf(k).pts = 14;
    for (const [k, coat] of grown) { const id = 'k' + ++S.n; S.kin[id] = {id, n: S.n, kind: k, coat, role: 'grown', where: 'field', at: realNow() - 9 * 864e5, name: 'Pip' + S.n, left: 0}; S.coats[k + ':' + coat] = 1; }
    for (const z of ['whisperwood', 'town', 'meadow', 'lake', 'ridge']) visitedOf()[z] = 1;
    save.build = build ? {done: Object.fromEntries(build.map(k => [k, 'x']))} : undefined; if (build) S.nests = build.filter(k => /^nest/.test(k)).map(() => ({egg: null}));
    save.coins = 500; persist(); refreshHome(); [witch.x, witch.y] = nearestFree(480, 530); witch.path = [];
  }, [build, eggs, grown]);
  return p;
};
const until = (p, f, a, ms = 9000) => p.waitForFunction(f, a, {timeout: ms}).then(() => 1, () => 0);
const treat = (p, k, by, jar) => p.evaluate(async ([k, by, jar]) => {           // the whole of it, quickly
  treat(k, by); if (!TS) return 'no'; const S = TS; if (jar) document.querySelector(`#cu-card [data-jar="${jar}"]`).click(); S.food = 'biscuit'; treatServe(); S.lit = SUP_LIGHTS; treatLay(S); S.s = 'egg'; mgEnd(); TS = null; return S.egg.coat;
}, [k, by, jar]);

run({
  'the first nest: a letter, pegs by the tree, what it wants, and it’s built': async t => {
    const p = await go(t), {is} = t;
    is('Nora writes', await until(p, () => mailOf().box.includes('nest1')));
    is('nothing there till it’s read', await p.evaluate(() => !bdUp() && !/second nest/.test(pjHtml())));
    await p.evaluate(() => { openMail(); $('#gift-ok').click(); }); await until(p, () => bdUp() === 'nest1');
    is('it’s on the leaf, and there’s somewhere to go for wood', await p.evaluate(() => { const o = nxAll().find(o => o.key === 'mat:wood'); return /A second nest/.test(pjHtml()) && /15 wood and 10 feathers to go/.test(pjHtml()) && !!o && ['whisperwood', 'lake', 'ridge'].includes(o.zone); }), await p.evaluate(() => pjHtml()));
    await p.evaluate(() => { save.bag.wood = 15; save.bag.feather = 4; tapWorld(NEST_AT[0][0], NEST_AT[0][1] - 8); });
    is('tap the pegs: a card, and not enough yet', await until(p, () => G.sheet === 'build' && /4 of 10/.test($('#sheet').innerText) && !$('#sheet-body [data-make]')));
    await p.evaluate(() => { closeSheet(); bdMake('nest1'); }); is('so it can’t be built', await p.evaluate(() => !bdDone('nest1') && save.bag.wood === 15));
    await p.evaluate(() => { save.bag.feather = 12; }); await sleep(300); await p.evaluate(() => tapWorld(NEST_AT[0][0], NEST_AT[0][1] - 8));
    is('now it can', await until(p, () => G.sheet === 'build' && !!$('#sheet-body [data-make]')));
    await p.evaluate(() => { $('#sheet-body [data-make]').click(); bdMake('nest1'); });
    const m = await main(p);
    is('paid for once, and hers at once', m.fam.nests.length === 1 && !m.bag.wood && m.bag.feather === 2 && m.build.done.nest1 && !m.build.now, [m.fam.nests, m.bag, m.build]);
    is('and her hands are free again', await until(p, () => !G.busy && !NS.make));
    is('the next thing’s for another day', await p.evaluate(() => { NS.at = 0; bdTick(2); return !bdNow(); }));
    is('the treat’s egg goes in it by itself, and the hollow’s free', (await treat(p, 'fox')) !== 'no' && await until(p, () => !eggOf() && nestsOf()[0].egg && !NS.hop) && await p.evaluate(() => treeGlows()));
    is('no errors', !p.errs.length, p.errs);
  },
  'not enough yet? “Show me the way” stays up till she’s there, from the pegs and from a plan': async t => {
    const p = await go(t), {is} = t;
    const up = async (what, open) => {
      await p.evaluate(open); is(what + ': there’s a button for it', await until(p, () => sheetOpen() && !!$('#sheet-body [data-way]')), await p.evaluate(() => $('#sheet').innerText));
      await p.evaluate(() => $('#sheet-body [data-way]').click()); is(what + ': the card says where', await until(p, () => uiOn('#goal') || uiOn('#toast'), null, 4000)); await sleep(1700);
      is(what + ': still up', await p.evaluate(() => !!G.way && G.way.zone !== Z.id), await p.evaluate(() => [G.way, save.bag]));
    };
    await p.evaluate(() => { NS.post = 1e9; save.bag.wood = 0; save.bag.stone = 0; Object.assign(visitedOf(), {whisperwood: 1, ridge: 1}); });
    await up('the dressing room', () => { pjS().now = {k: 'dressing', n: 0, h: {}}; openProj('dressing'); }); await p.evaluate(() => { G.way = null; delete pjS().now; });
    await up('the nest', () => openBuild('nest1', true));
    const z = await p.evaluate(() => { const z = G.way.zone; enterZone(z, 'start'); return z; }); is('it’s the woods', ['whisperwood', 'ridge', 'lake'].includes(z), z);
    is('there she is: that’s it done', await until(p, z => G.zone === z && !G.fade && !G.way, z)); is('nothing broke', !p.errs.length, p.errs);
  },
  'three at once, four hours each, and any of them hatches where it is': async t => {
    const p = await go(t, {build: ['nest1', 'nest2', 'jars', 'bell']}), {is} = t;
    for (const k of ['fox', 'bunny', 'owl']) { await treat(p, k); await sleep(200); await until(p, () => !eggOf() || nestsOf().every(n => n.egg)); }
    is('three eggs', await p.evaluate(() => eggsWaiting().length) === 3, await p.evaluate(() => famS().nests));
    is('no room for a fourth', await treat(p, 'hedgehog') === 'no');
    is('four hours each', await p.evaluate(() => eggsWaiting().every(e => e.need === 4 * 3600 || e.need === 3 * 3600)));
    await p.reload(); await ready(p); await p.evaluate(() => $('#ld-go') && $('#ld-go').click()); await p.waitForFunction(() => FAM_.coats && nearReady() && NS.j, null, {timeout: 12000});
    is('all still there after closing the game', await p.evaluate(() => eggsWaiting().length) === 3);
    await p.evaluate(() => { save.skip = (save.skip || 0) + 4 * 3600 + 60; eggTick(); });
    is('and four hours later, all three are ready', await p.evaluate(() => eggSpots().every(i => eggDone(eggIn(i))) && nxAll().some(o => o.key === 'fam:hatch')));
    await p.evaluate(() => { if (sheetOpen()) closeSheet(); [witch.x, witch.y] = nearestFree(480, 530); witch.path = []; }); await sleep(300);
    const kind = await p.evaluate(() => eggIn(2).k);
    is('the one in the straw nest, up close', await until(p, () => { if (HS) return EGG_X === NEST_AT[1][0]; if (sheetOpen()) closeSheet(); nestTap(2); return false; }));
    await p.evaluate(() => hatchEgg(EGG_SPOT)); await p.evaluate(() => { HS = null; mgEnd(); });
    is('out it comes, and only that one', await p.evaluate(k => eggsWaiting().length === 2 && !eggIn(2) && littleOnes().some(K => K.kind === k), kind));
    is('no errors', !p.errs.length, p.errs);
  },
  'a game from before: a twenty-hour egg’s only four now, and nobody’s little for long': async t => {
    const p = await go(t, {build: []}), {is} = t;
    await p.evaluate(() => { famS().egg = {k: 'fox', coat: 'amber', sky: null, g: 5 * 3600, need: 20 * 3600, last: realNow(), warm: 0}; delete famS().nests; eggTick(); });
    is('ready', await p.evaluate(() => eggReady() && eggIn(0).need === 4 * 3600 && eggSpots().length === 1));
    await p.evaluate(() => { const S = famS(); for (let i = 0; i < 10; i++) { const id = 'k' + ++S.n; S.kin[id] = {id, n: S.n, kind: 'bunny', coat: 'chestnut', role: 'kit', at: realNow() - (i ? 3600e3 * i : 25 * 3600e3), name: 'Bit' + i}; } });
    is('a day old, and it’s grown', await p.evaluate(() => stageOf(littleOnes()[0]) === 'grown' && stageOf(littleOnes()[1]) === 'baby' && stageOf(littleOnes()[9]) === 'baby'));
    is('and there’s never more than eight about', await until(p, () => { show('#toast', false); G.calm = 0; return littleOnes().length === 8; }, null, 12000), await p.evaluate(() => littleOnes().length));
    is('no errors', !p.errs.length, p.errs);
  },
  'weather in a jar: three things in the pot, and a coat that only comes with it': async t => {
    const p = await go(t, {build: ['nest1']}), {is} = t;
    is('no recipes till Pearl’s written', await p.evaluate(() => { openBrew(); const ok = !/Weather/.test($('#sheet').innerText); closeSheet(); return ok; }));
    is('she writes', await until(p, () => mailOf().box.includes('jars'))); await p.evaluate(() => { openMail(); $('#gift-ok').click(); }); await until(p, () => jarsKnown());
    await p.evaluate(() => { Object.assign(save.bag, {snowdrop: 5, quartz: 4}); openBrew(); });
    is('in with the others, and who they’re for', await p.evaluate(() => /Snow in a jar/.test($('#sheet').innerText) && /Still to find: fox/.test($('#sheet').innerText) && $('[data-jarbrew="storm"]').disabled));
    await p.evaluate(() => { [witch.x, witch.y] = nearestFree(Z.cauldron.bubble[0], Z.cauldron.bubble[1] + 40); $('[data-jarbrew="snow"]').click(); });
    is('brewed', await p.evaluate(() => save.bag.jar_snow === 1 && !save.bag.snowdrop && save.bag.quartz === 1)); await until(p, () => !G.acting);
    is('no use to a bunny, so it’s not there', await p.evaluate(() => { treat('bunny'); const n = document.querySelectorAll('#cu-card [data-jar]').length; mgAbort(); return n; }) === 0);
    is('walk away, and it’s still in the bag', await p.evaluate(() => { treat('fox'); document.querySelector('#cu-card [data-jar]').click(); const on = TS.jar; mgAbort(); return on === 'snow' && save.bag.jar_snow === 1 && !eggOf(); }));
    is('open it: a white fox, for certain', await treat(p, 'fox', undefined, 'snow') === 'arctic');
    is('and the jar’s gone', await p.evaluate(() => !save.bag.jar_snow));
    is('sure every time, till she’s got it, and likelier after', await p.evaluate(() => { let a = 0, b = 0; delete famS().coats['fox:arctic']; for (let i = 0; i < 60; i++) a += eggCoat('fox', 'snow', {jar: true}) === 'arctic'; famS().coats['fox:arctic'] = 1; for (let i = 0; i < 400; i++) b += eggCoat('fox', 'snow', {jar: true}) === 'arctic'; return a === 60 && b > 160 && b < 300; }));
    is('every coat out of the sky has a jar', await p.evaluate(() => FAM_KINDS.every(k => coatsOf(k).filter(c => c.tier === 'sky').every(c => JARS[c.sky]))));
    is('and it all looks right', await p.evaluate(() => JAR_IDS.every(j => ICON_SIZES['jar_' + j] && ITEMS['jar_' + j].name)));
    is('no errors', !p.errs.length, p.errs);
  },
  'who shares it: anybody grown, and a rare coat’s worth asking': async t => {
    const p = await go(t, {build: ['nest1'], grown: [['fox', 'amber'], ['fox', 'cross'], ['bunny', 'chestnut']]}), {is} = t;
    await p.evaluate(() => nestTap(0));
    is('who’ll you ask?', await until(p, () => G.sheet === 'treat' && document.querySelectorAll('[data-treat]').length === 5));
    await p.evaluate(() => $('[data-treat="fox"]').click());
    is('the rare one’s first, and the friend’s there too', await until(p, () => document.querySelectorAll('[data-by]').length === 3) && await p.evaluate(() => /Cross/.test(document.querySelector('[data-by]').innerText)), await p.evaluate(() => $('#sheet').innerText));
    await p.evaluate(() => document.querySelector('[data-by]').click());
    is('there it is on the rug', await until(p, () => TS && TS.by && TS.a.coat === 'cross')); await p.evaluate(() => mgAbort());
    is('a kind with nobody special goes straight in', await p.evaluate(() => { treatWho(treatFriends()); $('[data-treat="bunny"]').click(); const ok = TS && TS.k === 'bunny' && !TS.by; mgAbort(); return ok; }));
    is('and it makes a difference', await p.evaluate(() => { const n = o => { let c = 0; for (let i = 0; i < 1500; i++) c += tierOf('fox', eggCoat('fox', null, o)) === 'rare'; return c / 1500; }; const a = n({}), b = n({rare: true}), c = n({rare: true, dish: true}); return b > a + .15 && c > b; }));
    is('one that’s gone to live in town isn’t asked', await p.evaluate(() => { const K = kinAll().find(K => K.coat === 'cross'); K.where = 'town'; K.folk = 'rosie'; return !canParent(K.id) && parentsOf('fox').length === 1; }));
    is('no errors', !p.errs.length, p.errs);
  },
  'wood: always a branch or two down in the woods, once a day': async t => {
    const p = await go(t, {zone: 'whisperwood', build: []}), {is} = t;
    const f = await p.evaluate(() => groundFinds().filter(f => f.item === 'wood').map(f => [f.x, f.y, f.n, f.key]));
    is('two of them, five in each', f.length === 2 && f.every(f => f[2] === 5), f);
    is('and she can get to them', await p.evaluate(f => f.every(([x, y]) => { const n = nearestFree(x, y); return n && Math.hypot(n[0] - x, n[1] - y) < 14; }), f));
    await p.evaluate(([x, y]) => { [witch.x, witch.y] = nearestFree(x + 20, y + 6); witch.path = []; }, f[0]); await sleep(300); await p.evaluate(([x, y]) => tapWorld(x, y), f[0]);
    is('picked up', await until(p, () => { if (LOOT) closeLoot(true); return save.bag.wood === 5; }));
    is('that one’s gone, and it says where there’s more', await p.evaluate(() => branchesDown('whisperwood') === 1 && matWay('wood', 'x').zone === 'whisperwood' && !!matWay('wood', 'x').at));
    await p.evaluate(() => { save.skip = (save.skip || 0) + 86400; refreshDaily(); });
    is('two more in the morning', await p.evaluate(() => branchesDown('whisperwood')) === 2);
    is('no errors', !p.errs.length, p.errs);
  },
});
