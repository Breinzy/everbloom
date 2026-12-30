// Everything that has to be earned (game/zone/projects.js), in a game that's a long way on: the letters come,
// nothing's given away, only what she does from then on counts, and each thing opens the next real day after the last.
//   node tests/projects.js [part of a name]
const {run, start, ready, sleep, main} = require('./lib');
const FAR = ['fox', 'bunny', 'hedgehog', 'otter', 'fawn', 'redpanda', 'goat', 'owl', 'stag', 'dragon', 'batpup', 'mole', 'axolotl', 'tortoise', 'snowleopard'];
const go = async (t, more = {}, zone = 'home', homes = FAR) => {
  const p = await start(t, homes, zone, {knows: 1, proj: null});
  await p.waitForFunction(() => BH.j && AC.j && HSE.j && DR.j && FT.j && WL.img, null, {timeout: 9000});
  await p.evaluate(more => {
    for (const k in BUILD) BUILD[k].when = () => false;                      // (the nests and the bell have tests of their own: nests.js, herd.js)
    // everybody's got a home already, and the lost dogs are found
    for (const kind of new Set(save.rescued.map(k => MINE_HAB[k]).filter(Boolean))) if (!builtKinds().has(kind)) save.habitats[freePatches()[0]] = kind;
    HC.next = null; save.dogs = Object.fromEntries(DOG_KEYS.map(k => [k, 'home'])); refreshHome();
    LEAF.due = 1e9; G.lessonsOff = 1; save.bag.rod = 1; const m = mailOf(); m.box = m.box.filter(k => PJ_IDS.some(p => pjMail(p) === k) || k === 'isle'); m.due = {}; for (const k in MAIL) if (MAIL[k].after && MAIL[k].after()) m.read.push(k);
    for (const k of BUG_IDS.slice(0, 12)) lifeS().bugs[k] = 3; for (const z of ['whisperwood', 'town', 'meadow', 'lake', 'cove', 'ridge']) visitedOf()[z] = 1;
    Object.assign(save, {coins: 20000}, more); persist();
  }, more);
  return p;
};
const until = (p, f, a, ms = 9000) => p.waitForFunction(f, a, {timeout: ms}).then(() => 1, () => 0);
// this one's on, and its letter's read (as many before it as she's done)
const on = (p, k, more = {}) => p.evaluate(([k, more]) => {
  const S = save.proj = {done: {}, map: {n: {}, got: []}}; for (const d of PJ_IDS) { if (d === k) break; S.done[d] = 'rlong ago'; if (PROJ[d].room) roomS().got[d] = 1; if (PROJ[d].plot) acreS().got[d] = 1; if (d === 'basket') pjHats(); }
  mailOf().box = []; Object.assign(save, more); pjOffer(k); mailOf().read.push(pjMail(k), 'isle'); mailOf().box = []; persist(); useZone(G.zone);
}, [k, more]);
const tomorrow = p => p.evaluate(() => { save.skip = (save.skip || 0) + 86400; refreshDaily(); PJ.at = 0; });

run({
  'a game that’s a long way on: two letters, and nothing for nothing': async t => {
    const p = await go(t), {is} = t;
    is('both letters come', await until(p, () => mailOf().box.includes('glass') && mailOf().box.includes('isle')), await p.evaluate(() => mailOf().box));
    is('and nothing’s open', await p.evaluate(() => [glassOpen(), acreOpen(), roomsOpen(), isleOpen(), !!dressS().from, props.some(p => p.acre), !!Z.spots.find(s => s.id === 'bughouse').go].join()) === 'false,false,false,false,false,false,false');
    is('the glasshouse is there, falling to bits', await until(p, () => props.some(p => p.sprite === 'bh_old0')));
    is('none of the bugs has moved in', await p.evaluate(() => !lifeS().kept));
    is('nothing about it till it’s read', await p.evaluate(() => !/glasshouse|map/.test(pjHtml()) && /letter/.test(pjHtml()) && !nxAll().some(o => o.key.startsWith('pj:'))));
    for (let i = 0; i < 2; i++) { await p.evaluate(() => { openMail(); $('#gift-ok').click(); }); await until(p, i => uiOn('#gift') || i, i); }
    is('both read, one after the other', await p.evaluate(() => { if (uiOn('#gift')) $('#gift-ok').click(); return mailOf().read.includes('glass') && mailOf().read.includes('isle') && !mailWaiting(); }));
    is('they’re on the leaf, with a way to go', await p.evaluate(() => { leafOpen(); return /old glasshouse/.test($('#dm-extra').innerText) && /map/.test($('#dm-extra').innerText); }), await p.evaluate(() => $('#dm-extra').innerText));
    await p.evaluate(() => document.querySelector('#dm-extra [data-pj="glass"]').click());
    is('and a tap on one says all about it', await until(p, () => G.sheet === 'proj' && /nine different kinds/.test($('#sheet').innerText)));
    await p.evaluate(() => closeSheet());
    is('in the journal, too, and up next', await p.evaluate(() => { openJournal('next'); const ok = /old glasshouse/.test($('#sheet').innerText); closeSheet(); return ok && nxAll().some(o => o.key === 'pj:glass') && nxAll().some(o => o.key === 'pj:map'); }));
    await p.reload(); await ready(p); await sleep(1500);
    is('no letter twice', await p.evaluate(() => { PJ.at = 0; pjTick(9); return !mailOf().box.some(k => k === 'glass' || k === 'isle') && pjNow().k === 'glass'; }));
    is('no errors', !p.errs.length, p.errs);
  },
  'the glasshouse: nine kinds, a bit more glass for every three, and everybody’s waiting inside': async t => {
    const p = await go(t), {is} = t;
    await on(p, 'glass');
    const card = id => p.evaluate(id => { const b = lfBug(id, witch.x + 10, witch.y); b.held = true; bugCard(b); const keep = $('#bug-keep').style.display; closeBug(); return keep; }, id);
    const ids = await p.evaluate(() => BUG_IDS.slice(0, 9));
    is('no Keep it yet', await card(ids[0]) === 'none');
    await card(ids[0]); await card(ids[1]);
    is('the same kind twice is one', await p.evaluate(() => pjHave('glass')) === 2);
    await card(ids[2]);
    is('three: some of the glass is back', await until(p, () => props.some(p => p.sprite === 'bh_old1')));
    for (const id of ids.slice(3)) await card(id);
    await p.evaluate(() => { [witch.x, witch.y] = nearestFree(GH_DOOR[0], GH_DOOR[1] + 40); witch.path = []; });
    is('nine: done, and hers', await until(p, () => pjDone('glass') && save.proj.done.glass, null, 15000));
    is('a card says so', await until(p, () => G.sheet === 'proj' && /Butterfly House is open/.test($('#sheet').innerText), null, 12000));
    is('one of everything she’s ever caught', await p.evaluate(() => keptAll()) === 12);
    is('mended, with a door that opens', await p.evaluate(() => props.some(p => /^bh_out/.test(p.sprite)) && !!Z.spots.find(s => s.id === 'bughouse').go && !G.busy));
    await p.evaluate(() => $('#sheet-body [data-in]').click());
    is('and in she goes', await until(p, () => G.zone === 'glasshouse' && !G.fade));
    is('now she can keep them', await p.evaluate(() => { const b = lfBug('snail', 99, 200); b.held = true; bugCard(b); const k = $('#bug-keep').style.display; closeBug(); return k; }) === '');
    is('no errors', !p.errs.length, p.errs);
  },
  'one a day: the next letter comes the next morning, in order, and it’s all kept': async t => {
    const p = await go(t), {is} = t;
    await on(p, 'glass');
    await p.evaluate(() => { pjFinish('glass'); PJ.at = 0; pjTick(9); });
    is('nothing more today', await p.evaluate(() => !pjNow() && !mailOf().box.length));
    await tomorrow(p);
    is('Pearl, in the morning', await until(p, () => pjNow() && pjNow().k === 'basket' && mailOf().box.includes('wear')));
    await p.reload(); await ready(p); await sleep(1200);
    is('still there after closing the game', await p.evaluate(() => pjNow().k === 'basket' && pjDone('glass') && glassOpen()));
    is('and the order of the rest', await p.evaluate(() => { const out = []; mailOf().read.push('wear'); pjHats(); for (let i = 0; i < 20 && pjNow(); i++) { const k = pjNow().k; out.push(k); if (PROJ[k].room) roomS().got[k] = 1; if (PROJ[k].plot) acreS().got[k] = 1; if (PROJ[k].item) gain(PROJ[k].item, 20); pjFinish(k); save.proj.last = 'r'; PJ.at = 0; pjTick(9); } return out.join(); }), await p.evaluate(() => JSON.stringify(save.proj)));
    is('and then that’s everything', await p.evaluate(() => PJ_IDS.every(pjDone) && !pjNow()));
    is('every letter there is, and what it’s for', await p.evaluate(() => PJ_IDS.every(k => MAIL[pjMail(k)] && MAIL[pjMail(k)].from === PROJ[k].from && MAIL[pjMail(k)].text.length < 460)), await p.evaluate(() => PJ_IDS.map(k => k + ' ' + (MAIL[pjMail(k)] || {text: ''}).text.length).join()));
    is('no errors', !p.errs.length, p.errs);
  },
  'Pearl’s fluff: six to brush, then hats, and the basket': async t => {
    const p = await go(t), {is} = t;
    await on(p, 'basket'); await p.waitForFunction(() => nearReady(), null, {timeout: 9000});
    is('no button for dressing up', await p.evaluate(() => { sitWith('grey'); const n = $('#cu-tools').querySelectorAll('[data-ck="dress"]').length; mgAbort(); return n; }) === 0);
    for (const id of ['grey', 'fox', 'bunny', 'fawn', 'hedgehog']) await p.evaluate(id => { sitWith(id); ckDone('brush'); ckDone('brush'); mgAbort(); }, id);
    is('five so far, however often', await p.evaluate(() => pjHave('basket')) === 5);
    await p.evaluate(() => { ckTrust({id: 'blonde'}).brush = dayKey(); sitWith('blonde'); ckDone('brush'); mgAbort(); });
    is('one that’s had its brush today counts all the same', await p.evaluate(() => pjCan('basket')));
    await p.evaluate(() => { save.clock = null; enterZone('town', 'start'); }); await until(p, () => G.zone === 'town' && !G.fade);
    await p.evaluate(() => { const n = npc('pearl') || {key: 'pearl', x: witch.x, y: witch.y}; openTalk(n); });
    is('Pearl’s asked for it', await until(p, () => !$('#talk-shop').classList.contains('gone') && /fluff/.test($('#talk-shop').textContent)));
    await p.evaluate(() => $('#talk-shop').click());
    is('hats, one for the stag, and dungarees', await until(p, () => G.sheet === 'fluff') && await p.evaluate(() => [Object.keys(save.dress.own).join(), !!save.fit.own.dungarees, !!save.proj.done.basket].join(' ')) === 'beanie_mustard,party_blue,antlers true true', await p.evaluate(() => JSON.stringify([save.dress, save.fit, save.proj.done])));
    is('none of the special ones with it', await p.evaluate(() => { wonAt = 0; wonTick(9); return !(save.fit.news || []).length; }), await p.evaluate(() => save.fit.news));
    await p.evaluate(() => $('#sheet-body [data-shop]').click());
    is('and there’s her basket', await until(p, () => G.sheet === 'basket'));
    is('no errors', !p.errs.length, p.errs);
  },
  'the rooms: one plan at a time, something to find, then a price': async t => {
    const p = await go(t, {}, 'cabin'), {is} = t;
    await on(p, 'bath'); await p.evaluate(() => { Object.assign(save.bag, {copper: 4, wood: 24, stone: 5}); save.coins = 300; useZone('cabin'); });
    is('only the one plan', await p.evaluate(() => props.filter(p => /^plan_/.test(p.sprite)).map(p => p.sprite).join()) === 'plan_bath');
    is('what it wants is on it, and it can’t be bought', await p.evaluate(() => { openPlans('bath'); const ok = /4 of 10/.test($('#sheet').innerText) && $('#sheet-body [data-buy]').disabled; closeSheet(); roomBuy('bath'); return ok && !roomMine('bath'); }));
    await p.evaluate(() => { gain('copper', 7); PJ.at = 0; pjTick(9); });
    is('ten, but not the stone or the coins: it says how many to go', await p.evaluate(() => { openProj('bath'); const s = $('#sheet').innerText; closeSheet(); roomBuy('bath'); return /15 stone and 100 coins to go/.test(s) && !roomMine('bath'); }));
    is('and where there’s some stone', await p.evaluate(() => { const o = nxAll().find(o => o.key === 'mat:stone'); return !!o && o.zone === 'ridge'; }));
    await p.evaluate(() => { save.coins = 600; save.bag.stone = 20; });
    is('and then the leaf shows the way', await p.evaluate(() => nxAll().some(o => o.key === 'room:bath')));
    await p.evaluate(() => { roomBuy('bath'); roomBuy('bath'); });
    const m = await main(p);
    is('paid for once, and it’s all gone in', m.coins === 200 && m.bag.copper === 1 && m.bag.wood === 4 && !m.bag.stone && !!m.rooms.got.bath && !!m.proj.done.bath && !m.proj.now, [m.coins, m.bag.copper, m.proj]);
    is('no errors', !p.errs.length, p.errs);
  },
  'the land: no gate till Felix writes, a piece at a time, and only what’s picked from then on': async t => {
    const p = await go(t, {bag: {daisy: 40, apple: 30, rod: 1}}), {is} = t;
    await on(p, 'bath'); is('no gate', await p.evaluate(() => { refreshHome(); return !props.some(p => p.acre) && !acreOpen(); }));
    await on(p, 'flowers'); is('there it is', await p.evaluate(() => props.some(p => p.sprite === 'la_out') && acreOpen()));
    is('what’s in the bag already doesn’t count', await p.evaluate(() => pjHave('flowers')) === 0);
    await p.evaluate(() => { gain('daisy', 2); gain('apple', 3); gain('poppy', 1); });
    is('what she picks does', await p.evaluate(() => pjHave('flowers')) === 3);
    await p.evaluate(() => { gain('bluebell', 9); enterZone('longacre', 'gate'); }); await until(p, () => G.zone === 'longacre' && !G.fade && AC.plots);
    is('the orchard’s sign says who’s first', await p.evaluate(() => { plotCard('orchard'); const ok = /One at a time/.test($('#sheet').innerText) && /Flower Field/.test($('#sheet').innerText) && $('#sheet-body [data-buy]').disabled; closeSheet(); plotBuy('orchard'); return ok && !plotMine('orchard'); }));
    is('this one’s for sale', await p.evaluate(() => { plotCard('flowers'); const ok = !$('#sheet-body [data-buy]').disabled; $('#sheet-body [data-buy]').click(); return ok && plotMine('flowers') && !!save.proj.done.flowers; }));
    is('no errors', !p.errs.length, p.errs);
  },
  'the other jobs: fruit, hats, a game of catch, and who’s been played with': async t => {
    const p = await go(t), {is} = t;
    const has = k => p.evaluate(k => pjHave(k), k);
    await p.waitForFunction(() => nearReady(), null, {timeout: 9000});
    await on(p, 'playroom'); await p.evaluate(() => { sitWith('fox'); CK.toy = {run: 5}; pjOn('rally', '', 5); pjOn('rally', '', 3); mgAbort(); }); is('the best so far', await has('playroom') === 5);
    await p.evaluate(() => pjOn('rally', '', 8)); is('eight in a row', await p.evaluate(() => pjCan('playroom')));
    await on(p, 'orchard'); await p.evaluate(() => { gain('apple', 3); gain('mango', 2); gain('daisy', 4); }); is('fruit', await has('orchard') === 5);
    await on(p, 'dressing'); is('hats she’s got count', await has('dressing') === 3); const pearl = at => p.evaluate(at => { G.clock = new Date(G.clock).setHours(at, 0, 0, 0); openProj('dressing'); const t = $('#sheet').innerText; closeSheet(); return t; }, at);
    const by = await pearl(14), dark = await pearl(2); is('where hats come from, by day and by night', /Tap Pearl, in Bramblebrook/.test(by) && !/asleep/.test(by) && /She’s asleep just now\. She’s up at seven/.test(dark) && /her basket, in Bramblebrook/.test(dark), [by, dark]); await pearl(14); await p.evaluate(() => ['straw', 'frog', 'witch', 'leaf', 'chef'].forEach(dressGet)); is('eight of them', await p.evaluate(() => pjCan('dressing')));
    await on(p, 'tea'); await p.evaluate(() => { closeSheet(); [witch.x, witch.y] = nearestFree(Z.cauldron.bubble[0], Z.cauldron.bubble[1] + 40); gain('pumpkin', 1); gain('strawberry', 2); gain('minnow', 1); gain('radish', 1); brew('pie'); cook('skewer'); cook('stew'); }); is('a treat and a dish both count, and one she can’t make doesn’t', await has('tea') === 2);
    await on(p, 'ring'); for (const id of ['fox', 'fox', 'owl', 'grey']) await p.evaluate(id => { sitWith(id); ckDone('play'); mgAbort(); }, id); is('played with', await has('ring') === 3);
    for (const k of ['glass', 'basket', 'bath', 'flowers', 'playroom', 'orchard', 'tea', 'attic', 'ring']) { await on(p, k); is(k + ': somewhere to go, and it’s real', await p.evaluate(k => { save.bag.quartz = save.bag.copper = 0; const o = pjWay(k); return !!o && !!zones[o.zone] && !!o.text && !!o.plain && (o.at === null || !!nxAt(o)); }, k), await p.evaluate(k => JSON.stringify(pjWay(k)), k)); }
    is('no errors', !p.errs.length, p.errs);
  },
  'Bram’s map: a piece from each, and then the Dumpling knows the way': async t => {
    const p = await go(t), {is} = t;
    await on(p, 'glass');
    const land1 = id => p.evaluate(id => { CAST = {state: 'card', fish: id, size: 20, from0: [witch.x, witch.y], x: witch.x, y: witch.y}; openCatch(); closeCatch(true); }, id);
    is('no island yet', await p.evaluate(() => !isleOpen() && !!placeLock(MAP_PLACES.find(m => m.zone === 'island'))));
    for (const [f, n] of [['minnow', 3], ['perch', 3], ['carp', 3]]) for (let i = 0; i < n; i++) await land1(f);
    is('the river’s bit, and the lake’s; ponds don’t count', await p.evaluate(() => save.proj.map.got.join()) === 'river,lake', await p.evaluate(() => JSON.stringify(save.proj.map)));
    is('and she’s shown it', await until(p, () => G.sheet === 'proj' && /map/.test($('#sheet').innerText)));
    await p.evaluate(() => closeSheet()); await land1('sardine'); await land1('sardine');
    is('not whole', await p.evaluate(() => !isleOpen())); await land1('sardine');
    is('whole: there it is on the map', await p.evaluate(() => isleOpen() && !placeLock(MAP_PLACES.find(m => m.zone === 'island'))));
    is('with a card, and the way', await until(p, () => G.sheet === 'proj' && /all of it/.test($('#sheet').innerText) && !!$('#sheet-body [data-way]')));
    await p.evaluate(() => $('#sheet-body [data-way]').click());
    is('the marker’s up', await p.evaluate(() => G.way && G.way.zone === 'island'));
    is('no errors', !p.errs.length, p.errs);
  },
  'the island: they turn up one at a time': async t => {
    const p = await go(t), {is} = t;
    await on(p, 'glass'); await p.evaluate(() => { save.proj.map.whole = 1; save.proj.map.got = ['river', 'lake', 'sea']; enterZone('island', 'start'); }); await until(p, () => G.zone === 'island' && !G.fade);
    const here = () => p.evaluate(() => ISLANDERS.filter(isleHere).join());
    is('only the monkey', await here() === 'monkey' && await p.evaluate(() => { const [x, y] = isleAt('piglet'); return isleHit(x, y - 8) === null; }));
    await p.evaluate(() => { isleKeep('monkey', 0, {n: 5, sh: 2}); });
    is('home, with two shells: not yet', await p.evaluate(() => rescued('monkey')) && await here() === 'monkey');
    await p.evaluate(() => isleKeep('monkey', 0, {n: 9, sh: 3}));
    is('three: here’s the piglet', await here() === 'monkey,piglet' && await p.evaluate(() => isleNext()) === 'piglet');
    await p.evaluate(() => isleKeep('piglet', 0, {n: 1, sh: 0})); is('no shells: not today', await here() === 'monkey,piglet');
    await tomorrow(p); is('but it comes tomorrow, whatever', await here() === 'monkey,piglet,cockatoo');
    is('no errors', !p.errs.length, p.errs);
  },
  'a new game: nothing till three are home': async t => {
    const p = await go(t, {}, 'home', ['fox', 'bunny']), {is} = t;
    await p.evaluate(() => { PJ.at = 0; pjTick(9); });
    is('two home: nothing', await p.evaluate(() => !pjNow() && !mapS()));
    await p.evaluate(() => { save.rescued.push('hedgehog'); PJ.at = 0; pjTick(9); });
    is('three: June writes, and not Bram', await p.evaluate(() => pjNow().k === 'glass' && !mapS()));
    is('a tap on the old glasshouse is all about it', await p.evaluate(() => { lookAt(Z.spots.find(s => s.id === 'bughouse')); return G.sheet; }) === 'proj');
    is('no errors', !p.errs.length, p.errs);
  },
});
