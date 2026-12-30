// A lot of animals (game/zone/herd.js, homes.js): the dinner bell and supper for everybody, and the neighbours
// who'd love one. Nobody goes anywhere she hasn't said they can, and whoever goes can still be visited.
//   node tests/herd.js [part of a name]
const {run, start, ready, sleep, main} = require('./lib');
const HOMES = ['fox', 'bunny', 'hedgehog', 'owl', 'redpanda'];
const go = async (t, {zone = 'home', build = ['nest1', 'jars', 'bell', 'nest2', 'homes'], grown = 12, asks = null} = {}) => {
  const p = await start(t, HOMES, zone, {knows: 1, proj: {done: {}, last: 'x'}});
  await p.waitForFunction(() => NS.j && FAM_.coats && nearReady() && fieldArt(Z), null, {timeout: 12000});
  await p.evaluate(([build, grown, asks]) => {
    for (const kind of new Set(save.rescued.map(k => MINE_HAB[k]).filter(Boolean))) if (!builtKinds().has(kind)) save.habitats[freePatches()[0]] = kind;
    HC.next = null; LEAF.due = 1e9; G.lessonsOff = 1; save.proj = {done: {}, last: dayKey()}; NS.post = -1e9;
    const m = mailOf(); m.box = []; m.due = {}; for (const k in MAIL) if (MAIL[k].after && !m.read.includes(k) && !Object.keys(BUILD).some(b => (BUILD[b].mail || b) === k)) m.read.push(k);
    const S = famS(), ks = ['fox', 'fox', 'bunny', 'owl', 'fox', 'redpanda']; S.told = S.tale = 1; S.eggs = 6;
    for (let i = 0; i < grown; i++) { const k = ks[i % 6], id = 'k' + ++S.n, coat = coatsOf(k).filter(c => c.tier === 'common')[0].id; S.kin[id] = {id, n: S.n, kind: k, coat, role: 'grown', where: i < 5 ? 'barn' : 'field', at: realNow() - 9 * 864e5, name: 'Pip' + S.n, left: 0}; S.coats[k + ':' + coat] = 1; }
    for (const k in FOLK) save.folk[k] = {...(save.folk[k] || {}), met: 1, pts: (save.folk[k] || {}).pts || 0};
    save.build = {done: Object.fromEntries(build.map(k => [k, 'x'])), last: dayKey()}; S.nests = build.filter(k => /^nest/.test(k)).map(() => ({egg: null}));
    save.homes = asks ? {n: 0, day: dayKey(), asks} : undefined;
    save.coins = 500; persist(); useZone(G.zone); if (G.zone === 'home') { refreshHome(); [witch.x, witch.y] = nearestFree(480, 560); } witch.path = [];
  }, [build, grown, asks]);
  return p;
};
const until = (p, f, a, ms = 9000) => p.waitForFunction(f, a, {timeout: ms}).then(() => 1, () => 0);
const FOX = {id: 1, folk: 'rosie', k: 'fox', pay: 200};

run({
  'the bell: once there are ten of them, out of wood and stone': async t => {
    const p = await go(t, {build: ['nest1', 'jars', 'nest2'], grown: 3}), {is} = t;
    is('eight’s not enough to need one', await p.evaluate(() => { save.build.last = 'x'; NS.at = 0; bdTick(2); return herdAll().length === 8 && !mailOf().box.includes('bell'); }), await p.evaluate(() => herdAll().length));
    await p.evaluate(() => { const S = famS(); for (let i = 0; i < 4; i++) { const id = 'k' + ++S.n; S.kin[id] = {id, n: S.n, kind: 'bunny', coat: 'chestnut', role: 'grown', where: 'field', at: 1, name: 'Bit' + i, left: 0}; } });
    is('twelve is, and there’s a letter', await until(p, () => mailOf().box.includes('bell')));
    await p.evaluate(() => { openMail(); $('#gift-ok').click(); }); await until(p, () => bdUp() === 'bell'); await p.evaluate(() => { save.bag.wood = 20; save.bag.stone = 11; bdMake('bell'); });
    is('built, and paid for', await until(p, () => bellMine() && !save.bag.wood && save.bag.stone === 1 && !G.busy));
    is('there it is, with the trough by it, and nobody’s boxed in', await p.evaluate(() => props.some(p => /^bell/.test(p.sprite)) && props.some(p => /^trough/.test(p.sprite)) && [[480, 560], [488, 470], [360, 560]].every(([x, y]) => { const n = nearestFree(x, y); return n && walkTo(n[0], n[1], () => {}); })));
    is('no errors', !p.errs.length, p.errs);
  },
  'supper, tipped in: one ring, everybody’s fed, and that’s it for today': async t => {
    const p = await go(t), {is} = t;
    await p.evaluate(() => tapWorld(BELL[0], BELL[1] - 14));
    is('ring it, and it asks how', await until(p, () => G.sheet === 'supper' && !!$('#sheet-body [data-tip]'), null, 16000));
    const was = await p.evaluate(() => herdAll().map(id => trustOf(id).pts)); await p.evaluate(() => $('#sheet-body [data-tip]').click());
    is('every one of them’s eaten', await p.evaluate(was => herdAll().every((id, i) => trustOf(id).pts > was[i]), was));
    is('and she’s told', await until(p, () => /All 17 of them have eaten/.test($('#toast').innerText)), await p.evaluate(() => $('#toast').innerText));
    await p.reload(); await ready(p); await p.evaluate(() => $('#ld-go') && $('#ld-go').click()); await p.waitForFunction(() => NS.j && nearReady() && G.zone, null, {timeout: 12000});
    is('once a day, and closing the game doesn’t change that', await p.evaluate(() => bellRung()));
    await p.evaluate(() => { save.skip = (save.skip || 0) + 86400; refreshDaily(); }); is('again tomorrow', await p.evaluate(() => !bellRung()));
    is('no errors', !p.errs.length, p.errs);
  },
  'supper, served: five at a time, what each of them’s after, and a few feathers for it': async t => {
    const p = await go(t), {is} = t;
    await p.evaluate(() => { supper(); }); is('it starts', await until(p, () => !!SP && SP.s === 'serve'));
    is('five at once, on the screen, with a thought each', await p.evaluate(() => SP.who.length === 5 && SP.who.every(w => w.wants.length && w.tx > SUPPER_CU.live[0] && w.tx < SUPPER_CU.live[0] + SUPPER_CU.live[2])));
    await p.evaluate(() => { const w = SP.who[0], f = SUP_FOOD.findIndex(o => !w.wants.includes(o)); dnGive(w, f, dnBox(f)); });
    is('the wrong thing’s only a shake of the head', await p.evaluate(() => SP.s === 'serve' && !SP.who[0].got && SP.who[0].miss === 1));
    const all = await p.evaluate(() => SP.all.length);
    for (let i = 0; i < 6; i++) { if (!await until(p, i => !SP || SP.s === 'serve' && SP.lot === i, i, 12000)) break; if (!await p.evaluate(() => !!SP)) break; await p.evaluate(() => { for (const w of SP.who) for (const o of w.wants) dnGive(w, SUP_FOOD.indexOf(o), dnBox(SUP_FOOD.indexOf(o))); }); }
    is('all fed, and a card', await until(p, () => !MG && G.sheet === 'supper' && /All fed/.test($('#sheet').innerText), null, 15000));
    const m = await main(p);
    is('one of them wasn’t first time, so that lot’s no feather', m.herd.best === all - 1 && m.bag.feather >= 1 && m.bag.feather <= 4, [m.herd, m.bag.feather, all]);
    is('no errors', !p.errs.length, p.errs);
  },
  'halfway through supper and off she goes: they’re all still fed': async t => {
    const p = await go(t), {is} = t; await p.evaluate(() => { supper(); }); await until(p, () => !!SP && SP.s === 'serve');
    await p.reload(); await ready(p); await p.evaluate(() => $('#ld-go') && $('#ld-go').click()); await sleep(800);
    is('fed', await p.evaluate(() => bellRung() && herdAll().every(id => trustOf(id).pts > 0))); is('no errors', !p.errs.length, p.errs);
  },
  'neighbours asking: a letter, two a day, three at the most, and it’s all on the leaf': async t => {
    const p = await go(t, {build: ['nest1', 'jars', 'bell', 'nest2']}), {is} = t;
    await p.evaluate(() => { save.build.last = 'x'; NS.at = 0; });
    is('Nora writes', await until(p, () => mailOf().box.includes('homes'))); is('nobody asks till she has', await p.evaluate(() => !homesOn() && !homeS().asks.length));
    await p.evaluate(() => { openMail(); $('#gift-ok').click(); }); is('two of them', await until(p, () => homesOn() && homeS().asks.length === 2), await p.evaluate(() => save.homes));
    is('different people, and kinds she’s got a home for', await p.evaluate(() => { const a = homeS().asks; return a[0].folk !== a[1].folk && a.every(o => rescued(o.k) && o.pay >= 200 && homeLine(o).length > 20); }));
    is('on the leaf', await p.evaluate(() => /Looking for a friend/.test(pjHtml())));
    for (let i = 0; i < 3; i++) await p.evaluate(() => { save.skip = (save.skip || 0) + 86400; refreshDaily(); homeTick(); }); is('never more than three', await p.evaluate(() => homeS().asks.length) === 3);
    is('not one of mine: that one goes', await p.evaluate(() => { const a = homeS().asks[0]; homePick(a); $('#sheet-body [data-not]').click(); return !homeS().asks.includes(a) && homeS().asks.length === 2; }));
    is('what they’d say, whoever it is and whatever it’s for', await p.evaluate(() => ASKERS.filter(f => FOLK[f]).every(f => FAM_KINDS.every(k => [undefined, ...coatsOf(k).map(c => c.id)].every(coat => { const s = homeLine({folk: f, k, coat}); return s && !/%|undefined/.test(s); }))) && ASKERS.filter(f => FOLK[f]).every(f => HOME_AT[f] && HOME_SAY[f] && ASK_THANKS[f])), await p.evaluate(() => ASKERS.filter(f => !HOME_AT[f] || !HOME_SAY[f])));
    is('no errors', !p.errs.length, p.errs);
  },
  'off to Rosie’s: she picks, she’s asked if she’s sure, she’s paid, and it’s only down the road': async t => {
    const p = await go(t, {asks: [FOX]}), {is} = t;
    await p.evaluate(() => openHomes()); is('it says how many she’s got', await p.evaluate(() => /An? fox, for Rosie/i.test($('#sheet').innerText) && /You’ve got 6/.test($('#sheet').innerText)), await p.evaluate(() => $('#sheet').innerText));
    await p.evaluate(() => $('#sheet-body [data-ask]').click());
    is('only the ones that fit', await p.evaluate(() => document.querySelectorAll('#sheet-body [data-kin]').length === 6 && [...document.querySelectorAll('#sheet-body [data-kin]')].every(e => kinOf(e.dataset.kin).kind === 'fox')));
    is('never one she rescued', await p.evaluate(() => homeless().every(K => K.role === 'grown' && !save.rescued.includes(K.id))));
    const id = await p.evaluate(() => { const e = $('#sheet-body [data-kin]'), id = e.dataset.kin; e.click(); return id; });
    is('nothing’s happened yet', await p.evaluate(id => kinOf(id).where !== 'town' && save.coins === 500, id));
    const btn = (p, re) => p.evaluate(re => { const b = [...document.querySelectorAll('#fam button, #famcard button, .famcard button, button')].find(b => new RegExp(re).test(b.textContent) && b.offsetParent); if (b) b.click(); return !!b; }, re);
    is('are you sure?', await btn(p, '^Off it goes')); const m = await main(p);
    is('gone, and paid the once', m.fam.kin[id].where === 'town' && m.fam.kin[id].folk === 'rosie' && m.coins === 700 && !m.homes.asks.length, [m.fam.kin[id], m.coins, m.homes]);
    await p.evaluate(([a, id]) => homeGo(a, kinOf(id)), [FOX, id]); is('not twice', await p.evaluate(() => save.coins) === 700);
    await p.evaluate(() => { save.clock = null; G.clock = new Date(G.clock).setHours(11, 0, 0, 0); enterZone('town', 'start'); }); await until(p, () => G.zone === 'town' && !G.fade); await sleep(500);
    is('there it is, by the bakery', await p.evaluate(id => { const o = homesHere().find(o => o.K.id === id); return !!o && Math.hypot(o.x - 90, o.y - 198) < 60 && free(o.x, o.y); }, id));
    await p.evaluate(id => { const o = homesHere().find(o => o.K.id === id); o.K.saw = 0; [witch.x, witch.y] = nearestFree(o.x + 50, o.y + 20); witch.path = []; }, id); await sleep(700); const bag = await p.evaluate(() => Object.values(save.bag).reduce((a, n) => a + n, 0));
    await p.evaluate(id => { const o = homesHere().find(o => o.K.id === id); tapWorld(o.x, o.y - 8); }, id);
    is('tap it, and there it is up close', await until(p, () => !!CK && !!MG)); await p.evaluate(() => mgAbort());
    is('and it’s kept her something', await p.evaluate(b => Object.values(save.bag).reduce((a, n) => a + n, 0) === b + 1, bag));
    is('just the once a day', await p.evaluate(id => { homeSit(homesHere().find(o => o.K.id === id)); mgAbort(); return Object.values(save.bag).reduce((a, n) => a + n, 0); }, id) === bag + 1);
    is('the book says where it lives', await p.evaluate(() => { openFieldBook(); const ok = /With friends in town/.test($('#sheet').innerText); closeSheet(); return ok; }));
    is('no errors', !p.errs.length, p.errs);
  },
  'a street full of them: three to a door, everybody’s reachable, and all in at night': async t => {
    const p = await go(t, {zone: 'town', grown: 36}), {is} = t;
    await p.evaluate(() => { const g = kinAll(), f = ASKERS.filter(k => FOLK[k]); g.forEach((K, i) => { K.where = 'town'; K.folk = f[i % f.length]; }); HM.at = null; G.clock = new Date(G.clock).setHours(11, 0, 0, 0); });
    is('three to a door at most', await p.evaluate(() => { const o = homesHere(), n = {}; o.forEach(e => { n[e.K.folk] = (n[e.K.folk] || 0) + 1; }); return o.length >= 24 && Object.values(n).every(c => c <= 3); }), await p.evaluate(() => homesHere().length));
    is('none on top of another', await p.evaluate(() => { const o = homesHere(); return o.every((a, i) => o.every((b, j) => i === j || Math.hypot(a.x - b.x, a.y - b.y) > 11)); }), await p.evaluate(() => { const o = homesHere(); return o.flatMap((a, i) => o.slice(i + 1).filter(b => Math.hypot(a.x - b.x, a.y - b.y) <= 11).map(b => [a.K.folk, b.K.folk, a.x, a.y, b.x, b.y])); }));
    is('and she can get to every one', await p.evaluate(() => homesHere().every(o => { const n = nearestFree(o.x, o.y + 6); return n && Math.hypot(n[0] - o.x, n[1] - o.y) < 40; })));
    is('nothing stands in front of one', await p.evaluate(() => homesHere().every(o => { const [, , w, h] = Z.sprites[`coat_${o.K.kind}_${o.K.coat}_open`]; return !props.some(q => { const b = Z.sprites[q.sprite]; return b && q.base > o.y && Math.min(o.x + w / 2, q.x + b[2]) - Math.max(o.x - w / 2, q.x) > w * .3 && Math.min(o.y, q.y + b[3]) - Math.max(o.y - h, q.y) > h * .3; }); })), await p.evaluate(() => homesHere().map(o => [o.K.folk, o.x, o.y])));
    is('all in at night', await p.evaluate(() => { G.clock = new Date(G.clock).setHours(23, 30, 0, 0); return !homesHere().length; }));
    is('no errors', !p.errs.length, p.errs);
  },
  'five to a neighbour: she can have out whoever she likes': async t => {
    const p = await go(t, {zone: 'town', grown: 14}), {is} = t;
    await p.evaluate(() => { kinAll().forEach((K, i) => { K.where = 'town'; K.folk = i < 5 ? 'rosie' : i < 9 ? 'pearl' : i < 11 ? 'theo' : 'felix'; }); HM.at = null; G.clock = new Date(G.clock).setHours(11, 0, 0, 0); [witch.x, witch.y] = nearestFree(130, 215); witch.path = []; persist(); });
    const ins = () => p.evaluate(() => homeKin('rosie').filter(K => !homeIsOut(K)).map(K => K.id));
    const [a, b] = await ins(); is('two of the five are in', !!a && !!b && (await ins()).length === 2);
    await p.evaluate(() => { const d = Z.doors.bakery; tapWorld(d[0], d[1] - 12); }); is('a knock at the door, and there’s everybody', await until(p, () => sheetOpen() && $('#sheet').dataset.kind === 'townkin' || sheetOpen() && /Who’s in at Rosie/.test($('#sheet').innerText)));
    is('five of them, three marked as out', await p.evaluate(() => document.querySelectorAll('#sheet-body [data-kin]').length === 5 && document.querySelectorAll('#sheet-body .hout').length === 3));
    await p.click(`#sheet-body [data-kin="${a}"]`);
    is('out it comes', await until(p, id => !sheetOpen() && homesHere().some(o => o.K.id === id) && !HM.pop, a)); is('three out, still', await p.evaluate(() => homesHere().filter(o => o.K.folk === 'rosie').length === 3));
    await p.evaluate(id => homeCome(kinOf(id)), b); is('and another: the first one stays out', await p.evaluate(([a, b]) => [a, b].every(id => homeIsOut(kinOf(id))) && homeThree('rosie').length === 3, [a, b]));
    const all = await p.evaluate(() => { const l = homeKin('rosie'); l.forEach(homeCall); return [homeThree('rosie').map(K => K.id).sort(), l.slice(-3).map(K => K.id).sort()]; }); is('ask for all five, and it’s the last three she asked for', String(all[0]) === String(all[1]), all);
    is('it’s in her save', await p.evaluate(() => { persist(); const S = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /"homes"/.test(localStorage.getItem(k))))); return JSON.stringify(S).includes('"outDay"'); }));
    is('back to turns tomorrow', await p.evaluate(() => { homeS().outDay = 'yesterday'; HM.at = null; const l = homeKin('rosie'), d = dayNum() % 5; return homeThree('rosie').every((K, i) => K === l[(d + i) % 5]); }));
    const c = (await ins())[0]; await p.evaluate(() => { const n = npc('rosie'); openTalk(n); }); is('Rosie says who’s in', await p.evaluate(() => !$('#talk-kin').classList.contains('gone') && /indoors/.test($('#talk-kin').innerText)));
    await p.click('#talk-kin'); is('and that’s a way in', await until(p, () => sheetOpen() && !G.talk && document.querySelectorAll('#sheet-body [data-kin]').length === 5)); await p.evaluate(() => closeSheet());
    await p.evaluate(() => { openTalk(npc('felix')); }); is('three’s everybody: nothing to say', await p.evaluate(() => $('#talk-kin').classList.contains('gone'))); await p.evaluate(() => closeTalk());
    await p.evaluate(() => { folk.forEach(n => { if (Math.abs(n.x - 492) < 60 && Math.abs(n.y - 706) < 40) { n.x = 300; n.y = 700; } }); [witch.x, witch.y] = nearestFree(492, 730); witch.path = []; const d = Z.doors.house; tapWorld(d[0], d[1] - 12); }); is('Theo and Pearl have the one front door', await until(p, () => sheetOpen() && /Theo/.test($('#sheet').innerText) && /Pearl/.test($('#sheet').innerText))); await p.evaluate(() => closeSheet());
    await p.evaluate(() => enterZone('home', 'start')); await until(p, () => G.zone === 'home' && !G.fade); await sleep(500);
    await p.evaluate(() => openFieldBook()); await p.click(`#sheet-body [data-kin="${c}"]`); await until(p, () => [...document.querySelectorAll('button')].some(b => b.innerText === 'Go and see it' && b.offsetParent)); is('two buttons: Close, and Go and see it', await p.evaluate(() => [...document.querySelectorAll('#fam-btns button')].map(b => b.innerText).join('|') === 'Close|Go and see it'));
    await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === 'Go and see it' && b.offsetParent).click());
    is('from the ranch: a marker to where it’ll be', await until(p, id => { const o = homesOut().find(o => o.K.id === id); return !!o && G.way && G.way.zone === 'town' && G.way.at[0] === o.x && G.way.at[1] === o.y; }, c), await p.evaluate(() => G.way));
    await p.evaluate(() => { enterZone('town', 'start'); }); await until(p, () => G.zone === 'town' && !G.fade); await sleep(400); is('and it is', await p.evaluate(id => homesHere().some(o => o.K.id === id), c));
    await p.evaluate(id => { const o = homeAt(kinOf(id)); [witch.x, witch.y] = nearestFree(o.x + 20, o.y + 12); witch.path = []; }, c); is('the marker’s done with', await until(p, () => !G.way));
    is('at night they’re asleep, and the door says what it always did', await p.evaluate(id => { G.clock = new Date(G.clock).setHours(23, 30, 0, 0); homeCome(kinOf(id)); return !homesHere().length && /asleep/.test($('#toast').innerText); }, c));
    is('nothing broke', !p.errs.length, p.errs);
  },
});
