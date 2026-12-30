// In between rescues: she's left to wander, nothing takes her anywhere but home, and there's plenty to find.
//   node tests/roam.js [part of a check's name]        about a minute, four at once
const {run, start, open, ready, sleep, clock, KEY} = require('./lib');
const till = (p, f, a = null, secs = 25) => p.waitForFunction(f, a, {timeout: secs * 1000, polling: 100});
// the game run on, faster than it plays: till something's so, or for so many of its own seconds (how many it took, or -1)
const skip = (p, f, secs = 60) => p.evaluate(([f, secs]) => { const g = eval(f), t = G.t; while (G.t - t < secs) { if (g()) return +(G.t - t).toFixed(1); EB.step(33); } return -1; }, [`(${f})`, secs]);
const hush = p => p.evaluate(() => { LEAF.due = 1e9; });
// Pearl’s story about the tree, all the way through (treetale.js)
const story = async (p, go = false) => {
  await p.evaluate(() => { openTalk(npc('pearl')); $('#talk-tale').click(); }); await till(p, () => MG && MG.k === 'tale');
  for (let i = 0; i < 5; i++) { await sleep(450); await p.evaluate(s => $(s).click(), i < 4 || go || await p.evaluate(() => learning()) ? '#tt-next' : '#tt-stay'); }
  await till(p, () => !MG);
};
// home, and what will she call it? (or not yet)
const named = async (p, name) => {
  await till(p, () => CK && CK.naming, null, 40); await sleep(500);
  if (name) { await p.evaluate(n => { $('#fam-input').value = n; $('#ck-named').click(); }, name); } else await p.evaluate(() => $('#ck-later').click());
  await till(p, () => !CK && !MG && !G.busy); await sleep(1500);
};
const list = {
  'somebody’s come home: she stays there, and nobody else calls': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny'], 'meadow'); await hush(p);
    await p.evaluate(() => { giveCall('hedgehog'); together(() => { save.met.push('hedgehog'); rescue('hedgehog'); }); });
    await till(p, () => uiOn('#gift')); await sleep(300); is('it says so', await p.evaluate(() => $('#gift-ok').textContent) === 'Home we go!', await p.evaluate(() => $('#gift-ok').textContent)); await p.evaluate(() => $('#gift-ok').click());
    await till(p, () => HC.k); await named(p, 'Conker');
    const r = await p.evaluate(() => ({z: G.zone, h: HOMING.hedgehog && 1, d: Math.round(Math.min(...Object.values(GIFT_AT).slice(0, 4).map(([x, y]) => Math.hypot(x - witch.x, y - witch.y)))), rest: resting(), call: callNow(), next: callNext()}));
    is('at the ranch', r.z === 'home', r); is('by the new home', r.d < 120, r); is('nobody calling', r.rest && !r.call && !!r.next, r);
    await p.evaluate(() => { LEAF.due = 0; }); await sleep(9000); is('nor in a bit', await p.evaluate(() => !G.dmCard && resting() && G.zone === 'home'), await p.evaluate(() => $('#dm-line').innerText));
    await p.evaluate(() => { save.leaf.rest.s = 500; }); await till(p, () => G.dmCard, null, 20); is('when she’s had a look round, the next one: three home, so it’s a fire', await p.evaluate(() => $('#dm-btns').innerText) === 'Home to the fire', await p.evaluate(() => $('#dm-btns').innerText));
    const z = await p.evaluate(() => { $('#dm-btns').lastElementChild.click(); return G.zone; }); await sleep(1800); is('and she’s not whisked off', await p.evaluate(z => G.zone === z && !G.fade && !!G.way, z)); is('no errors', !p.errs.length, p.errs);
  },
  'whoever she likes, whenever she likes: “Who’s next?” is on the leaf': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny'], 'home', {rest: {s: 5, n: 0}}); await hush(p);
    await p.evaluate(() => leafOpen()); const a = await p.evaluate(() => $('#dm').innerText); is('nobody’s calling', /Nobody|quiet|peep/.test(a) && /Who’s next/.test(a), a);
    await p.evaluate(() => [...document.querySelectorAll('#dm-btns button')].find(b => /next/.test(b.innerText)).click()); await till(p, () => G.dmCard && /Show me the way/.test($('#dm-btns').innerText)); is('no more resting', await p.evaluate(() => !resting()));
  },
  'the map: a tap puts a marker up, and only home is a hop': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny'], 'meadow'); await hush(p); const at = await p.evaluate(() => [witch.x, witch.y]);
    await p.evaluate(() => { openMap(); document.querySelector('[data-place="' + MAP_PLACES.findIndex(p => p.zone === 'whisperwood') + '"]').click(); }); await sleep(1500);
    const r = await p.evaluate(() => ({z: G.zone, w: G.way && G.way.zone, at: [witch.x, witch.y], open: sheetOpen()})); is('still where she was', r.z === 'meadow' && Math.hypot(r.at[0] - at[0], r.at[1] - at[1]) < 3 && !r.open, r); is('a marker for there', r.w === 'whisperwood', r);
    for (const z of ['meadow', 'ridge', 'mine']) {
      if (z !== 'meadow') { await p.evaluate(z => z === 'mine' ? mineGo(5) : enterZone(z, 'start'), z); await till(p, z => G.zone === z && !G.fade, z); await sleep(400); }
      await p.evaluate(() => { openMap(); $('#map-home').click(); }); await till(p, () => G.zone === 'home' && !G.fade); is(`home, from the ${z}`, true); await sleep(300);
    }
    is('and there’s no button at home', await p.evaluate(() => { openMap(); return !uiOn('#map-home') || !$('#map-home').offsetParent; }));
  },
  'the marker’s never on top of what’s being said': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny'], 'meadow'); await hush(p);
    await p.evaluate(() => { giveCall('hedgehog'); callGoal(); const [x, y] = nxAt(G.way); [witch.x, witch.y] = [x - 30, y + 60]; pup.x = tag.x = x - 40; pup.y = tag.y = y + 70; }); await sleep(1500);
    const over = () => p.evaluate(async () => { if (uiOn('#loot')) { closeLoot(true); await new Promise(ok => setTimeout(ok, 700)); }          // (a feather out of a tree, now and then: its card’s in front of everything)
      const m = $('#mark'), a = m.getBoundingClientRect(), b = $('#bubble').getBoundingClientRect(); return {on: +getComputedStyle(m).opacity, hit: a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top, said: uiOn('#bubble')}; });
    is('it’s up', (await over()).on > .9, await over());
    await p.evaluate(() => { const [x, y] = nxAt(G.way); bubble('A little hedgehog, curled up tight and shivering by the leaves. Poor thing.', x, y - 26, 7, ''); }); let o; for (let i = 0; i < 25; i++) { await sleep(200); o = await over(); if (o.hit && o.on < .1) break; }
    is('they’re in the same place', o.said && o.hit, o); is('so it’s stepped aside', o.on < .1, o); await till(p, () => !uiOn('#bubble')); await sleep(900); const e = await over(); is('and it’s back after', e.on > .9, e);
  },
  'Bramblebrook, the first time: everybody’s little something, and a present for doing it all': async t => {
    const {is} = t, p = await start(t, ['fox'], 'town', {wel: 1}); await hush(p); await till(p, () => folk.length > 5);
    const greet_ = async k => { const r = await p.evaluate(k => { const was = {...save.bag}, c = save.coins; openTalk(folk.find(n => n.key === k)); const got = Object.keys(save.bag).filter(i => save.bag[i] > (was[i] || 0)); return {t: $('#talk').innerText, got, c: save.coins - c}; }, k); await sleep(350); await p.evaluate(() => $('#talk-bye').click()); await sleep(900); return r; };
    const nora = await greet_('mari'); is('Nora’s glad about the fox', /fox kit/.test(nora.t) && /For you: 3 wild berries/.test(nora.t) && nora.got.includes('berries'), nora); const again = await greet_('mari'); is('once', !/For you/.test(again.t), again);
    for (const k of ['theo', 'june', 'rosie']) { const r = await greet_(k); is(`${k} gives her something`, /For you:/.test(r.t) && r.got.length === 1, r); }
    await greet_('bram'); is('Bram’s old rod', await p.evaluate(() => has('rod'))); await sleep(1500); is('Pearl’s still to come', await p.evaluate(() => save.leaf.wel === 1 && littleLeft('town') === 1)); await story(p); await sleep(1200); is('that’s all of it', await p.evaluate(() => save.leaf.wel === 2 && save.leaf.box.includes('town')), await p.evaluate(() => save.leaf)); is('the lake’s open', await p.evaluate(() => nxReach('lake')));
    await p.evaluate(() => { LEAF.due = 0; }); await till(p, () => PRS.z, null, 30); await p.evaluate(() => presPull()); is('and it’s hers', await p.evaluate(() => save.decor.own.streetlamp === 1)); is('no errors', !p.errs.length, p.errs);
  },
  'the tree’s eggs: nobody knows about them till Pearl’s told her': async t => {
    const {is} = t, p = await start(t, ['fox'], 'town', {wel: 1, rest: {s: 5, n: 0}}); await hush(p); await till(p, () => folk.length > 5);
    const now = () => p.evaluate(() => ({glows: treeGlows(), can: canTreat('fox'), tab: famOn(), tale: !!famS().tale, ideas: nxAll().map(o => o.key).filter(k => /^(tale|fam|hello:mari|rod)/.test(k))}));
    let r = await now(); is('no eggs yet', !r.glows && !r.can && !r.tab && r.ideas.includes('tale') && !r.ideas.includes('fam:treat'), r); is('a “!” over Pearl', await p.evaluate(() => !!folkMark(npc('pearl'))));
    // “Show me the way” goes on from one of them to the next
    await p.evaluate(() => { leafOpen(); [...$('#dm-btns').children].find(b => /Show me the way/.test(b.textContent)).click(); }); await till(p, () => G.way && G.way.key === 'hello:mari');
    const greet = async k => { await p.evaluate(k => openTalk(npc(k)), k); await sleep(300); await p.evaluate(() => $('#talk-bye').click()); };
    await greet('mari'); await till(p, () => G.way && G.way.key === 'rod'); await greet('bram'); await till(p, () => G.way && G.way.key === 'tale'); is('Nora, then Bram, then Pearl', true);
    // shut halfway, it’s as if she’d not heard it
    await p.evaluate(() => { openTalk(npc('pearl')); $('#talk-tale').click(); }); await till(p, () => MG && MG.k === 'tale'); for (let i = 0; i < 2; i++) { await sleep(450); await p.evaluate(() => $('#tt-next').click()); }
    await p.evaluate(() => $('#cu-x').click()); await sleep(500); r = await now(); is('stopped halfway: not heard', !r.tale && !r.can && r.ideas.includes('tale'), r); is('and she can hear it again', await p.evaluate(() => { openTalk(npc('pearl')); const ok = !$('#talk-tale').classList.contains('gone') && /tree/.test($('#talk-line').textContent); $('#talk-bye').click(); return ok; }));
    await sleep(700); await story(p); r = await now(); is('now she knows', r.tale && r.glows && r.can && !r.ideas.includes('tale') && r.ideas.includes('fam:treat'), r); is('and it’s saved', await p.evaluate(k => JSON.parse(localStorage.getItem(k)).fam.tale === 1, KEY)); is('Pearl’s herself again', await p.evaluate(() => { openTalk(npc('pearl')); const ok = $('#talk-tale').classList.contains('gone') && !$('#talk-gift').classList.contains('gone'); $('#talk-bye').click(); return ok; }));
    await p.evaluate(() => { for (const k of ['theo', 'june']) friend(k).met = true; }); await till(p, () => save.leaf.wel === 2); await p.evaluate(() => { LEAF.due = 0; }); await till(p, () => PRS.z, null, 30); await p.evaluate(() => presPull()); await sleep(900); await p.evaluate(() => { $('#pres-ok').click(); LEAF.due = 1e9; });
    await till(p, () => G.way && G.way.key === 'fam:treat' && G.way.zone === 'home'); is('and then the marker’s for the tree', true);
    await p.evaluate(() => { G.busy = false; enterZone('home', 'start'); }); await till(p, () => uiOn('#toast') && /roots are glowing/.test($('#toast').innerText), null, 20); is('the roots are glowing', true); is('no errors', !p.errs.length, p.errs);
  },
  'home to the tree: straight off, or once she’s done in town; still on next time; and never instead of somebody': async t => {
    const {is, ctx, url} = t; let p = await start(t, ['fox'], 'town', {knows: 1, wel: 1, rest: {s: 5, n: 0}}); await hush(p); await till(p, () => folk.length > 5);
    const again = async () => { await p.evaluate(() => persist()); await p.close(); p = await open(ctx, url, clock, '2026-06-10T10:20:00'); await ready(p); await till(p, () => save && !G.fade && FAM_.coats && folk); await hush(p); };
    const way = () => p.evaluate(() => ({way: G.way && G.way.key, trip: famS().trip, z: G.zone}));
    await story(p, true); let r = await way(); is('Show me the tree: the marker’s up', r.way === 'fam:treat' && r.trip === 1, r); is('with one tap home', await p.evaluate(() => uiOn('#goal') && !$('#goal-go').classList.contains('gone')));
    await again(); await till(p, () => G.way && G.way.key === 'fam:treat'); is('and next time', true);
    await p.evaluate(() => { openMap(); document.querySelector('[data-place="' + MAP_PLACES.findIndex(p => p.zone === 'whisperwood') + '"]').click(); }); await sleep(900); r = await way(); is('off somewhere else instead: that’s that', r.way === 'map:whisperwood' && !r.trip, r);
    await p.evaluate(() => { stopWay(); leafOpen(); }); is('it’s on her leaf', await p.evaluate(() => !!document.querySelector('[data-roam="fam:treat"]'))); await p.evaluate(() => document.querySelector('[data-roam="fam:treat"]').click()); await sleep(600); r = await way(); is('and it’s back', r.way === 'fam:treat' && r.trip === 1, r);
    await p.evaluate(() => { G.busy = false; enterZone('home', 'start'); }); await till(p, () => G.zone === 'home' && !G.fade); await p.evaluate(() => { [witch.x, witch.y] = nearestFree(EGG_AT[0], EGG_AT[1] + 20); }); await till(p, () => !famS().trip); is('there she is', true);
    // the other way about: she stays, and opens the game again before the last two hellos
    await p.evaluate(() => { stopWay(); delete save.fam.tale; delete save.fam.trip; enterZone('town', 'start'); }); await till(p, () => G.zone === 'town' && !G.fade && folk.length > 5); await story(p); r = await way(); is('Stay in town: no marker yet', r.way !== 'fam:treat' && r.trip === 2, r);
    is('how many are left', await p.evaluate(() => { leafOpen(); const t = $('#dm').innerText; dmClose(); return /two more neighbours/.test(t) && /1\/3/.test(t); })); await again();
    await p.evaluate(() => { friend('mari').met = true; gain('rod', 1); for (const k of ['theo', 'june']) friend(k).met = true; }); await till(p, () => save.leaf.wel === 2); await p.evaluate(() => { LEAF.due = 0; }); await till(p, () => PRS.z, null, 30); await p.evaluate(() => presPull()); await sleep(900); await p.evaluate(() => { $('#pres-ok').click(); LEAF.due = 1e9; });
    await till(p, () => G.way && G.way.key === 'fam:treat'); is('and then it’s up', true);
    // somebody’s waiting for her: theirs stays up, and comes back after a trip she asks for
    await p.evaluate(() => { giveCall('bunny'); callGoal(); famS().trip = 2; }); await sleep(1500); r = await way(); is('never instead of somebody', r.way !== 'fam:treat' && !!r.way, r); const was = r.way;
    await p.evaluate(() => treeGo()); await sleep(700); r = await way(); is('unless she asks', r.way === 'fam:treat', r); await p.evaluate(() => { layEgg('fox', false, 'berries'); }).catch(() => p.evaluate(() => { famS().eggs = 1; })); await till(p, w => G.way && G.way.key === w, was); is('and theirs is back after', true); is('no errors', !p.errs.length, p.errs);
  },
  'past the town, straight on to somebody: she’s never left wondering what to do': async t => {
    const {is} = t, p = await start(t, ['fox'], 'home', {rest: {s: 5, n: 0}, homes: 1}); await till(p, () => G.dmCard, null, 20); const card = await p.evaluate(() => $('#dm').innerText); is('the town, and only the way there', /Bramblebrook/.test(card) && !/In a bit/.test(card), card); await hush(p);
    await p.evaluate(() => $('#dm-btns').firstElementChild.click()); await sleep(600);
    const tapLeaf = async () => { const b = await p.locator('#leaf').boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await till(p, () => G.dmCard, null, 4); };
    await tapLeaf(); await sleep(400); await p.evaluate(() => $('#dm-btns').firstElementChild.click()); await till(p, () => G.dmCard && callNow() === 'bunny'); await p.evaluate(() => $('#dm-btns').lastElementChild.click()); is('Who’s next: the bunny', true);
    await p.evaluate(() => { together(() => { save.met.push('bunny'); rescue('bunny'); }); }); await till(p, () => uiOn('#gift')); await sleep(900); await p.locator('#gift-ok').tap(); await till(p, () => HC.k); await named(p); await till(p, () => resting());
    await till(p, () => uiOn('#leafnote') && /ask who’s next/.test($('#leafnote').innerText), null, 15); is('told again, once the bunny’s home', true); await till(p, () => !uiOn('#leafnote'), null, 12);
    is('no glint yet', await p.evaluate(() => !$('#leaf').classList.contains('cue'))); await p.evaluate(() => { save.leaf.rest.s = 76; CALM.last = -99; }); await till(p, () => $('#leaf').classList.contains('cue'), null, 40); await till(p, () => uiOn('#leafnote') && /Whenever you’re ready/.test($('#leafnote').innerText)); is('a minute and a bit on, the leaf glints', true);
    await sleep(500); await tapLeaf(); is('seen', await p.evaluate(() => save.leaf.rest.seen !== undefined)); await sleep(500); is('and it stops', await p.evaluate(() => !$('#leaf').classList.contains('cue'))); await p.evaluate(() => $('#dm-btns').firstElementChild.click()); await till(p, () => G.dmCard && callNow() === 'hedgehog'); is('the hedgehog, without doing the town', await p.evaluate(() => save.leaf.wel === 1)); is('no errors', !p.errs.length, p.errs);
  },
  'while it’s all new: one clear thing to do, and no losing it by accident': async t => {
    const {is, ctx, url} = t; let p = await start(t, ['fox'], 'home', {rest: {s: 5, n: 0}, homes: 1}); const btns = () => p.evaluate(() => [...document.querySelectorAll('#dm-btns button')].map(b => b.innerText).join()), way = () => p.evaluate(() => G.way && (G.way.who || G.way.key));
    const again = async () => { await p.evaluate(() => persist()); await p.close(); p = await open(ctx, url, clock, '2026-06-10T10:20:00'); await ready(p); await till(p, () => save && !G.fade && FAM_.coats && folk); await hush(p); };
    const tap = async s => { const b = await p.locator(s).boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await sleep(500); };
    await till(p, () => G.dmCard, null, 20); await hush(p); await sleep(400); is('the town: only the way there', await btns() === 'Show me the way', await btns());
    await p.touchscreen.tap(30, 300); await sleep(400); is('a tap beside it doesn’t lose it', await p.evaluate(() => !!G.dmCard)); for (const b of await p.evaluate(() => [...document.querySelectorAll('#bar .round')].filter(e => e.offsetParent).map(e => '#' + e.id))) { await tap(b); is(`nor ${b}`, await p.evaluate(() => !!G.dmCard && !sheetOpen() && !uiOn('#map'))); }
    await again(); await till(p, () => G.way && G.way.zone === 'town'); is('closed the game on it: the marker’s up when she’s back', true);
    await p.evaluate(() => { openMap(); document.querySelector('[data-place="' + MAP_PLACES.findIndex(p => p.zone === 'whisperwood') + '"]').click(); }); await sleep(500); is('somewhere else first', await way() === 'map:whisperwood', await way()); await p.evaluate(() => stopWay()); await till(p, () => G.way && G.way.zone === 'town', null, 8); is('and it’s back after', true);
    // Pearl, then the tree
    await p.evaluate(() => { G.busy = false; enterZone('town', 'start'); }); await till(p, () => G.zone === 'town' && !G.fade && folk.length > 5); await p.evaluate(() => { openTalk(npc('pearl')); $('#talk-tale').click(); }); await till(p, () => MG && MG.k === 'tale'); for (let i = 0; i < 4; i++) { await sleep(450); await p.evaluate(() => $('#tt-next').click()); } await sleep(450);
    is('Pearl’s last page: just the tree', await p.evaluate(() => [...document.querySelectorAll('#cu-panel button:not(#cu-x)')].filter(b => b.offsetParent).map(b => b.innerText).join()) === 'Show me the tree', await p.evaluate(() => $('#cu-panel').innerText)); await tap('#cu-x'); await till(p, () => !MG); await till(p, () => G.way && G.way.key === 'fam:treat', null, 8); is('even if it’s closed', true);
    await p.evaluate(() => { const o = nxAll().find(o => o.key !== 'fam:treat' && !o.who); follow(o); }); await sleep(300); await p.evaluate(() => stopWay()); await till(p, () => G.way && G.way.key === 'fam:treat', null, 8); is('something else first, and it’s back', true);
    await p.evaluate(() => { famS().eggs = 1; famS().trip = 0; }); await till(p, () => !G.way || G.way.key !== 'fam:treat');
    // somebody calls
    await p.evaluate(() => openCall('bunny', 'leaf')); await sleep(400); is('the bunny: only the way there', await btns() === 'Show me the way', await btns()); await p.touchscreen.tap(30, 300); await sleep(300); is('and it stays put', await p.evaluate(() => !!G.dmCard)); await tap('#dm-btns button'); is('the marker’s up', await way() === 'bunny', await way());
    await p.evaluate(() => goalCard(rescueIdea(), 9)); await sleep(400); await tap('#goal-x'); is('✕ puts the card away, not the marker', await p.evaluate(() => !uiOn('#goal')) && await way() === 'bunny', await way()); await p.evaluate(() => { const o = nxAll().find(o => !o.who); follow(o); }); await sleep(300); await p.evaluate(() => stopWay()); await till(p, () => G.way && G.way.who === 'bunny', null, 8); is('and it’s back after anything else', true);
    await p.evaluate(() => { openJournal('next'); }); await sleep(300); is('no Stop in the journal', await p.evaluate(() => !document.querySelector('[data-nxstop]'))); await p.evaluate(() => closeSheet()); is('no errors', !p.errs.length, p.errs);
  },
  'once she’s had her first fire: anything can wait, and it’s in the journal when she wants it': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny', 'hedgehog'], 'home', {rest: {s: 5, n: 0}}); await hush(p); const btns = () => p.evaluate(() => [...document.querySelectorAll('#dm-btns button')].map(b => b.innerText).join()), tap = async s => { await p.locator(s).first().tap(); await sleep(600); };
    await p.evaluate(() => { save.hud = ['leaf', 'bag', 'journal', 'mapbtn', 'sniff']; }); await sleep(2500); await till(p, () => !HC.k && !G.scene && !G.busy && !G.camFocus, null, 40); await p.evaluate(() => openCall('eve', 'leaf')); await sleep(400); is('the first fire: only the way there', await btns() === 'Home to the fire', await btns()); await p.evaluate(() => { dmClose(); eveS().n = 1; delete leafS().now; goalOff(); });
    const k = await p.evaluate(() => { const k = callNext(); openCall(k, 'leaf'); return k; }); await sleep(400); is('and after it, a choice', await btns() === 'In a bit,Show me the way', [k, await btns()]); await tap('#dm-btns .ghost'); await sleep(5000); is('no marker, if she’d rather not', await p.evaluate(() => !G.way && !G.dmCard));
    await till(p, () => !HC.k && !G.scene && !G.camFocus && !$('#stage').classList.contains('scene') && !$('#journal').classList.contains('yet'), null, 40); await tap('#journal'); is('it’s in the journal', await p.evaluate(k => $('#sheet-body [data-call]').innerText.includes(HEARD[k].t), k)); await tap('#sheet-body [data-call]'); await till(p, () => G.dmCard); await sleep(300); await tap('#dm-btns button:last-child'); is('and there’s the way', await p.evaluate(k => !!G.way && G.way.who === k, k)); is('no errors', !p.errs.length, p.errs);
  },
  'the first fire, whichever way she comes to it: the next friend calls in the morning, and there’s only a marker if she wants one': async t => {
    const {is, b, url} = t, main = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY), btn = (p, l) => p.evaluate(l => { const b = [...$('#dm-btns').children].find(b => b.textContent === l); if (b) b.click(); return !!b; }, l);
    // [how she comes to it, what she says to the next one]
    const go = async (how, then) => {
      const ctx = await b.newContext({viewport: {width: 390, height: 844}, hasTouch: true}); let p = await start({...t, ctx}, ['fox', 'bunny', 'hedgehog'], 'home', {wel: 2, rest: {s: how === 'asked' ? 22 : 49, n: 1}});
      if (how === 'asked') { await hush(p); await p.evaluate(() => leafOpen()); is('she asks', await btn(p, 'Who’s next?')); }
      await till(p, () => G.dmCard && callNow() === 'eve', null, 30); is(`${how}: the fire`, await btn(p, 'Home to the fire')); await till(p, () => EV.on && MG, null, 20); await sleep(1200);
      // shut before the story's over: it's still to come
      if (then === 'In a bit') { await p.evaluate(() => mgAbort()); await sleep(500); is(`${how}: closed early, he’s still asking`, await p.evaluate(() => callNow() === 'eve' && !eveS().n)); await till(p, () => G.way && G.way.key === 'eve'); await p.evaluate(() => { leafOpen(); }); is('and it’s on the leaf', await btn(p, 'Home to the fire')); await till(p, () => EV.on && MG, null, 20); await sleep(1200); }
      await p.evaluate(() => { const E = EV.on; E.lit = G.t - 3; eveSnap(); }); await sleep(400); await p.evaluate(() => { evePage(0, EVES[0].tale.length - 1); document.querySelector('[data-ev="next"]').click(); });
      let r = await p.evaluate(() => ({n: eveS().n, now: callNow(), rest: leafS().rest || null, pika: save.pika, way: G.way && G.way.key})); is(`${how}: told, and nothing’s left over from before`, r.n === 1 && !r.now && !r.rest && !r.pika.on && !r.way, r);
      await p.evaluate(() => { LEAF.due = 0; document.querySelector('[data-ev="bed"]').click(); }); await till(p, () => G.dmCard && callNow() === 'otter', null, 45); is(`${how}: in the cabin, in the morning`, await p.evaluate(() => G.zone === 'cabin' && new Date(clockNow()).getHours() === 7), await p.evaluate(() => [G.zone, new Date(clockNow()).getHours()]));
      is(then, await btn(p, then)); await sleep(1700); const want = then === 'Show me the way', way = p => p.evaluate(() => ({way: !!G.way, on: !!save.pika.on, now: callNow()})); r = await way(p); is(`${how}, ${then}: the marker`, r.way === want && r.on === want && r.now === 'otter', r);
      await p.evaluate(() => persist()); await p.close(); p = await open(ctx, url, clock, '2026-06-11T10:20:00'); await ready(p); await till(p, () => save && !G.fade && FAM_.coats && folk); await sleep(2600); r = await way(p); is(`${how}, ${then}: and next time`, r.way === want && r.now === 'otter', r); is('with the photo', !!await p.evaluate(() => evePhotoOf(0)) && (await main(p)).eve.n === 1); is('no errors', !p.errs.length, p.errs); await ctx.close();
    };
    await go('asked', 'In a bit'); await go('sent for', 'Show me the way'); await go('sent for', 'In a bit');
  },
  'looking at the leaf, over and over, never makes anybody wait': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny'], 'home', {rest: {s: 0, n: 0}}); await p.evaluate(() => { LEAF.due = 0; });
    const look = () => p.evaluate(() => { leafOpen(); const b = [...$('#dm-btns').children].map(b => b.textContent).join(); [...$('#dm-btns').children].find(b => b.textContent === 'Lovely').click(); return b; }), R = () => p.evaluate(() => ({...save.leaf.rest, cue_: $('#leaf').classList.contains('cue')}));
    is('half a minute', await skip(p, () => save.leaf.rest.s > 33) > 0); is('Who’s next? is on it', /Who’s next/.test(await look()));
    is('and a while later it glints', await skip(p, () => save.leaf.rest.cue, 100) > 0, await R()); let r = await R(); is('not straight after she’s looked', r.cue >= 78 && r.cue < 140, r); await skip(p, () => 0, 1); is('there', (await R()).cue_); await look(); await skip(p, () => 0, 1); is('a look, and it stops', !(await R()).cue_);
    is('and again', await skip(p, () => save.leaf.rest.s > 142, 90) >= 0); await look(); is('nobody yet', await p.evaluate(() => resting() && !restOver(save.leaf.rest))); await skip(p, () => save.leaf.rest.s > 149, 20); await look();
    const n = await skip(p, () => callNow() === 'hedgehog' && G.dmCard, 60); is('and he calls when he would have', n >= 0 && n < 40, n); is('no errors', !p.errs.length, p.errs);
  },
  'the tree: she’s been, and left it for now. No marker, nothing spent, and somebody still calls': async t => {
    const {is} = t, p = await start(t, ['fox'], 'home', {wel: 2, rest: {s: 20, n: 0, tick: 0}}); await hush(p); await p.evaluate(() => { Object.assign(famS(), {tale: 1, told: 0, trip: 0}); gain('berries', 2); treeGo(); });
    const now = () => p.evaluate(() => ({way: G.way && G.way.key, trip: famS().trip, bag: {...save.bag}, eggs: famS().eggs || 0, there: TT.there})); let r = await now(); const bag = JSON.stringify(r.bag); is('the marker’s up', r.way === 'fam:treat' && r.trip === 1, r);
    await p.evaluate(() => { save.leaf.rest.s = 200; }); is('nobody interrupts her on the way', !await p.evaluate(() => restOver(save.leaf.rest))); await p.evaluate(() => { [witch.x, witch.y] = nearestFree(EGG_AT[0] + 130, EGG_AT[1] + 60); }); await sleep(900); r = await now(); is('still up on the way', r.way === 'fam:treat' && !r.there, r);
    // a tap on the marker, and on the nest: then the little x
    await p.evaluate(() => tapWorld(EGG_AT[0], EGG_AT[1] - 4)); await till(p, () => MG && TS, null, 25); await sleep(500); await p.locator('#cu-x').tap(); await till(p, () => !MG); await sleep(700); r = await now(); is('closed: the marker’s done its job', !r.way && !r.trip && !r.eggs, r); is('nothing’s been eaten', JSON.stringify(r.bag) === bag, [bag, r.bag]);
    await skip(p, () => !save.leaf.rest, 5); is('somebody can call', await p.evaluate(() => callNext()) === 'bunny'); is('it’s on her leaf', await p.evaluate(() => { save.leaf.rest = {s: 20, n: 0}; leafOpen(); const e = !!document.querySelector('[data-roam="fam:treat"]'); return e; })); await p.evaluate(() => document.querySelector('[data-roam="fam:treat"]').click()); await till(p, () => G.way && G.way.key === 'fam:treat');
    // stood there, and then off again without a look inside
    await till(p, () => TT.there); is('stood there: nobody’s held up', await p.evaluate(() => { const R = {s: 200, n: 0}, a = restOver(R); TT.there = false; const b = restOver(R); TT.there = true; return a && !b; })); await p.evaluate(() => { [witch.x, witch.y] = nearestFree(EGG_AT[0] - 40, EGG_AT[1] + 130); }); await till(p, () => !G.way); r = await now(); is('off again: no marker', !r.way && !r.trip, r);
    await p.evaluate(() => { LEAF.due = 0; }); is('and he calls', await skip(p, () => callNow() === 'bunny' && G.dmCard, 190) >= 0, await p.evaluate(() => save.leaf)); await p.evaluate(() => { dmClose(); LEAF.due = 1e9; callTake('bunny'); }); is('hers is up', await p.evaluate(() => /bunny/.test(G.way.key))); is('the tree’s still on her leaf', await p.evaluate(() => { leafOpen(); return !!document.querySelector('[data-roam="fam:treat"]'); })); is('no errors', !p.errs.length, p.errs);
  },
  'how long it’s left: a glint first, then he calls': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny'], 'home', {knows: 1, rest: {s: 5, n: 0}}); await hush(p);
    const at = (L, R) => p.evaluate(([L, R]) => { const l = leafS(), keep = {...l}, got = save.rescued.slice(); if (L.one) save.rescued = ['fox']; eveS().n = L.one || L.fresh ? 0 : 1; delete l.asked; Object.assign(l, L); const o = {}; for (let s = 0; s <= 1000 && !(o.call && (o.cue || s > 600)); s++) { const r = {n: 0, ...R, s}; if (!o.cue && cueDue(r)) o.cue = s; if (!o.call && restOver(r)) o.call = s; } save.rescued = got; eveS().n = 1; for (const k in l) if (!(k in keep)) delete l[k]; Object.assign(l, keep); return o; }, [L, R]);
    const eq = (what, r, cue, call) => is(what, r.cue === cue && r.call === call, r);
    eq('her first look round the town', await at({one: 1, wel: 1}, {}), 181, 421); eq('ticking things off', await at({one: 1, wel: 1}, {tick: 400}), 461, 551); eq('she asked who’s next instead', await at({one: 1, wel: 1, asked: 1}, {}), 76, 151); eq('two home, and still learning', await at({fresh: 1, wel: 1}, {n: 1}), 76, 151); eq('town not done, two home', await at({wel: 1}, {n: 5}), 91, 201);
    eq('the town just done', await at({wel: 2}, {wel: 100}), 176, 251); eq('five things found', await at({wel: 2}, {n: 5}), 91, 201); eq('not much found', await at({wel: 2}, {n: 1}), 181, 301); eq('a look at the leaf doesn’t put it off', await at({wel: 2}, {n: 5, seen: 30}), 91, 201); is('no errors', !p.errs.length, p.errs);
  },
  'the leaf’s card and its badge are about the same place, and the town’s one tap away': async t => {
    const {is} = t, p = await start(t, ['fox'], 'whisperwood', {wel: 1, rest: {s: 5, n: 0}}); await hush(p);
    const card = () => p.evaluate(() => { leafOpen(); const r = {t: $('#dm').innerText, b: $('#leaf-n').textContent, town: !!document.querySelector('[data-town]')}; return r; });
    let r = await card(); is('nothing begun here: the town', /In Bramblebrook/.test(r.t) && !r.town && !r.b, r); await p.evaluate(() => dmClose()); await sleep(400);
    const ids = await p.evaluate(() => littleList('whisperwood').map(e => [e.id, e.c, e.n]));
    is('three things', ids.length === 3, ids); await p.evaluate(() => { const _l = littleList; littleList = z => _l(z).map((e, i) => z === 'whisperwood' && !i ? {...e, c: e.n} : e); }); await till(p, () => $('#leaf-n').textContent === '1/3');
    r = await card(); is('begun here: this list, as the badge says', !/In Bramblebrook/.test(r.t) && r.town && r.b === '1/3', r); await p.locator('[data-town]').tap(); await sleep(700); is('and the town’s a tap away', await p.evaluate(() => !G.dmCard && !!G.way && G.way.zone === 'town'), await p.evaluate(() => G.way && G.way.key)); is('no errors', !p.errs.length, p.errs);
  },
  'an egg: closed partway through, it never happened': async t => {
    const {is, ctx, url} = t; let p = await start(t, ['fox'], 'home', {wel: 2}); await hush(p); await p.evaluate(() => { famS().tale = famS().told = 1; gain('berries', 3); });
    const now = () => p.evaluate(() => ({egg: eggOf(), eggs: famS().eggs, berries: save.bag.berries, glows: treeGlows(), fav: trustOf('fox').fav}));
    const share = async () => { await p.evaluate(() => treat('fox')); await till(p, () => TS && MG); await sleep(200); await p.evaluate(() => { document.querySelector('[data-food="berries"]').click(); $('#sp-serve').click(); }); };
    const hearts = async n => { for (let i = 0; i < n; i++) { await till(p, () => TS && TS.s === 'hearts' && TS.halves.some(h => h.side === 'l' && G.t > h.t + .4)); await p.evaluate(() => { const l = TS.halves.find(h => h.side === 'l'); supTry(l, TS.halves.find(h => h.side === 'r' && h.c === l.c)); }); } };
    const none = r => !r.egg && !r.eggs && r.berries === 3 && r.glows && !r.fav;
    await share(); await hearts(4); let r = await now(); is('nothing’s settled in the middle', none(r), r); await p.close();
    p = await open(ctx, url, clock, '2026-06-10T10:20:00'); await ready(p); await till(p, () => save && !G.fade && FAM_.coats); await hush(p); r = await now(); is('closed, and opened again: as it was before', none(r), r);
    await p.evaluate(() => { if (G.zone !== 'home') enterZone('home', 'start'); }); await till(p, () => G.zone === 'home' && !G.fade); await share(); await hearts(2); await p.evaluate(() => $('#cu-x').click()); await sleep(700); r = await now(); is('or left by the little x', none(r) && !(await p.evaluate(() => uiOn('#toast') && /egg/.test($('#toast').innerText))), r);
    await share(); await hearts(9); await till(p, () => TS && TS.s === 'egg'); r = await p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); return {egg: s.fam.egg && s.fam.egg.k, eggs: s.fam.eggs, berries: s.bag.berries, on: /An egg/.test($('#cu-how').textContent)}; }, KEY); is('seen to the end: an egg, and it’s saved', r.egg === 'fox' && r.eggs === 1 && r.berries === 2 && r.on, r);
    await p.evaluate(() => { mgEnd(); TS = null; save.fam.egg = null; save.fam.eggs = 0; save.bag.berries = 3; }); await share(); await hearts(9); await p.evaluate(() => $('#cu-x').click()); await sleep(900); r = await now(); is('left once every lantern’s lit: it’s hers, and it says so', !!r.egg && r.berries === 2 && await p.evaluate(() => /An egg/.test($('#toast').innerText)), r); is('no errors', !p.errs.length, p.errs);
  },
  'looking for a pointy hat: the marker goes right to him, one place at a time, and never back and forth': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny', 'hedgehog'], 'home', {knows: 1, rest: {s: 0, n: 0}}); await hush(p);
    await p.evaluate(() => { save.gnomes = ['burdock']; for (const z of ['home', 'whisperwood', 'town', 'meadow', 'lake', 'ridge', 'cove', 'longacre']) visitedOf()[z] = 1; gain('rod', 1); Object.assign(famS(), {told: 1, tale: 1}); leafS().wel = 2; for (const k of FOLK_KEYS) Object.assign(friend(k), {met: true, n: 1}); persist(); });
    // asked for off her leaf, and from then on only ever a tap on the marker
    const r = await p.evaluate(async () => {
      const been = [G.zone], found = [], bad = [], nap = ms => new Promise(r => setTimeout(r, ms)), t0 = performance.now(); let asked = 0;
      while (gnomesFound().length < 12 && performance.now() - t0 < 75000) {
        if (!G.way && !G.fade && !modal()) { asked++; openRest(); const b = document.querySelector('[data-roam^="gnome"]'); if (!b) { bad.push('nothing offered in ' + G.zone); break; } b.click(); if (!nxAt(G.way)) { bad.push('no spot to go to'); break; } }
        const n = gnomesFound().length, id = G.way.key.slice(6), g0 = G.t;
        while (gnomesFound().length === n && G.t - g0 < 240) {
          if (G.zone !== been[been.length - 1]) been.push(G.zone);
          if (!G.fade && !G.way) { bad.push(`no marker for ${id} in ${G.zone}`); break; }
          if (uiOn('#pres')) show('#pres', false); if (G.dmCard) dmClose(); if (uiOn('#loot')) document.querySelector('#loot button').click();
          if (!G.fade && !witch.path.length && !modal() && !wayHidden()) { const a = wayAnchor(); if (a) tapWorld(...wayOnScreen(a)); }
          for (let i = 0; i < 12; i++) EB.step(33); await nap(G.fade ? 30 : 0);
        }
        if (gnomesFound().length === n) { bad.push('never got to ' + id); break; }
        found.push(id); if (gnomesFound()[n] !== id) bad.push(`${id} was who she was after, ${gnomesFound()[n]} was who she got`);
        for (let i = 0; i < 90; i++) EB.step(33);
      }
      return {been, found, bad, asked};
    });
    is('all of them', r.found.length === 11 && !r.bad.length, r); const calls = r.been.filter((z, i) => i && z === r.been[i - 2]); is('never the same two places over and over', r.been.length <= 11 && calls.length <= 3, r.been);
    is('and one ask does a whole place', r.asked <= 7, r); is('no errors', !p.errs.length, p.errs);
  },
  'looking for a pointy hat, from the journal: she picks which, and is shown the way': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny', 'hedgehog'], 'home', {knows: 1, rest: {s: 0, n: 0}}); await hush(p);
    await p.evaluate(() => { save.gnomes = ['fern']; for (const z of ['home', 'whisperwood', 'town']) visitedOf()[z] = 1; openJournal('next'); });
    const say = id => p.evaluate(id => { document.querySelector(`[data-gno="${id}"]`).click(); return [$('#gnsay').innerText, !!document.querySelector('#gnshow')]; }, id);
    const far = await say('yarrow'); is('not somewhere she’s never been', /haven’t been/.test(far[0]) && !far[1], far); const home = await say('fern'); is('not one who’s home', /Home at the ranch/.test(home[0]) && !home[1], home);
    const s = await say('tansy'); is('one she could go to', /June/.test(s[0]) && s[1], s); await p.locator('#gnshow').scrollIntoViewIfNeeded(); await p.locator('#gnshow').click(); await sleep(500);
    is('up goes the marker', await p.evaluate(() => !sheetOpen() && G.way && G.way.key === 'gnome:tansy' && G.way.zone === 'town')); await p.evaluate(() => enterZone('town', 'start')); await till(p, () => G.zone === 'town' && !G.fade); await sleep(1800);
    const w = await p.evaluate(() => ({k: G.way && G.way.key, a: G.way && wayAnchor(), trail: TRL.pts.length, idea: nxAll().filter(o => o.key.startsWith('gnome:')).map(o => o.key)})); is('still up when she’s there, and it’s on him', w.k === 'gnome:tansy' && w.a && Math.hypot(w.a.x - 474, w.a.y + 26 - 588) < 3 && w.trail > 0 && w.idea.join() === 'gnome:tansy', w); is('no errors', !p.errs.length, p.errs);
  },
  'Hazel’s gnomes: every one can be got to, and four’s a present': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny'], 'home'); await hush(p); const ids = await p.evaluate(() => GNO_IDS); let zone = 'home';
    is('twelve', ids.length === 12); is('nobody at home yet', await p.evaluate(() => !gnomesHere().some(e => e[4])));
    for (const id of ids) {
      const z = await p.evaluate(id => GNO[id].z, id); if (z !== zone) { await p.evaluate(z => { G.busy = false; enterZone(z, 'start'); }, z); await till(p, z => G.zone === z && !G.fade, z); zone = z; await sleep(150); }
      const r = await p.evaluate(id => { closeSheet(); show('#bubble', false); const e = gnomesHere().find(e => e[0] === id), [, x, y] = e, s = lfStand([[x - 19, y + 4], [x + 19, y + 4], [x, y + 15]]); if (!s) return 'nowhere to stand'; [witch.x, witch.y] = s; const c = save.coins; const ok = goGnome(e); return {ok, c: save.coins - c, there: gnomeIs(id)}; }, id); is(id, r.ok && r.there && r.c === 15, r); await sleep(120);
    }
    is('three presents owed', await p.evaluate(() => save.leaf.box.filter(b => b === 'gnomes').length) === 3, await p.evaluate(() => save.leaf.box)); await p.evaluate(() => { G.busy = false; enterZone('home', 'start'); }); await till(p, () => G.zone === 'home' && !G.fade && !GN.off);
    { const g = await p.evaluate(() => gnomesHere().filter(e => e[4]).map(e => e[0])); is('all home', g.length === 12, [g, await p.evaluate(() => save.gnomes)]); } await p.evaluate(() => { for (let i = 0; i < 3; i++) prGive('gnomes'); }); is('all three things', await p.evaluate(() => ['gnometea', 'gnomeline', 'gnomehome'].every(k => save.decor.own[k] === 1)), await p.evaluate(() => save.decor.own));
    await p.evaluate(k => { persist(); }, KEY); is('kept', await p.evaluate(k => JSON.parse(localStorage.getItem(k)).gnomes.length, KEY) === 12); is('no errors', !p.errs.length, p.errs);
  },
};
run(list, 4);
