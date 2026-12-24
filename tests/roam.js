// In between rescues: she's left to wander, nothing takes her anywhere but home, and there's plenty to find.
//   node tests/roam.js [part of a check's name]        about a minute, four at once
const {run, open, ready, sleep, KEY} = require('./lib');
const clock = at => { const D = Date, off = new D(at).getTime() - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; };
// a game with so many friends home, in one go, stood somewhere
async function start({ctx, url}, homes, zone, more = {}) {
  const p = await open(ctx, url, clock, '2026-06-10T10:00:00'); await ready(p); await sleep(500);
  await p.evaluate(() => $('#ld-go').click()); await sleep(900); await p.evaluate(() => $('#story-skip').click());
  await p.waitForFunction(() => !G.intro && !G.busy && !$('#chapter').classList.contains('on'), null, {timeout: 12000});
  await p.evaluate(([homes, zone, more]) => {
    Object.assign(dmOf(), {awake: dayKey(), name: 'Bean'}); const L = leafS();
    for (const k of homes) { save.met.push(k); save.rescued.push(k); L.got[k] = dayKey(); }
    Object.assign(L, {homes: homes.length, wel: homes.length > 1 ? 2 : 0}, more); for (const L of LESSONS) save.tut['ls_' + L.k] = 9;
    enterZone(zone, 'start');
  }, [homes, zone, more]);
  await p.waitForFunction(z => G.zone === z && !G.fade, zone, {timeout: 9000}); await sleep(600);
  return p;
}
const till = (p, f, a = null, secs = 25) => p.waitForFunction(f, a, {timeout: secs * 1000, polling: 100});
const hush = p => p.evaluate(() => { LEAF.due = 1e9; });
// Pearl’s story about the tree, all the way through (treetale.js)
const story = async p => {
  await p.evaluate(() => { openTalk(npc('pearl')); $('#talk-tale').click(); }); await till(p, () => MG && MG.k === 'tale');
  for (let i = 0; i < 5; i++) { await sleep(450); await p.evaluate(() => $('#tt-next').click()); }
  await till(p, () => !MG);
};
const list = {
  'somebody’s come home: she stays there, and nobody else calls': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny'], 'meadow'); await hush(p);
    await p.evaluate(() => { giveCall('hedgehog'); together(() => { save.met.push('hedgehog'); rescue('hedgehog'); }); });
    await till(p, () => uiOn('#gift')); is('it says so', await p.evaluate(() => $('#gift-ok').textContent) === 'Home we go!', await p.evaluate(() => $('#gift-ok').textContent)); await p.evaluate(() => $('#gift-ok').click());
    await till(p, () => HC.k); await till(p, () => !HC.k && !G.fade && !G.busy); await sleep(1500);
    const r = await p.evaluate(() => ({z: G.zone, h: HOMING.hedgehog && 1, d: Math.round(Math.min(...Object.values(GIFT_AT).slice(0, 4).map(([x, y]) => Math.hypot(x - witch.x, y - witch.y)))), rest: resting(), call: callNow(), next: callNext()}));
    is('at the ranch', r.z === 'home', r); is('by the new home', r.d < 120, r); is('nobody calling', r.rest && !r.call && !!r.next, r);
    await p.evaluate(() => { LEAF.due = 0; }); await sleep(9000); is('nor in a bit', await p.evaluate(() => !G.dmCard && resting() && G.zone === 'home'), await p.evaluate(() => $('#dm-line').innerText));
    await p.evaluate(() => { save.leaf.rest.s = 500; }); await till(p, () => G.dmCard, null, 20); is('when she’s had a look round, the next one', await p.evaluate(() => /Show me the way|In a bit/.test($('#dm-btns').innerText)));
    const z = await p.evaluate(() => { $('#dm-btns').lastElementChild.click(); return G.zone; }); await sleep(1800); is('and she’s not whisked off', await p.evaluate(z => G.zone === z && !G.fade && !!G.way, z)); is('no errors', !p.errs.length, p.errs);
  },
  'whoever she likes, whenever she likes: “Who’s next?” is on the leaf': async t => {
    const {is} = t, p = await start(t, ['fox', 'bunny'], 'home', {rest: {s: 5, n: 0}}); await hush(p);
    await p.evaluate(() => leafOpen()); const a = await p.evaluate(() => $('#dm').innerText); is('nobody’s calling', /Nobody|quiet|peep/.test(a) && /Who’s next/.test(a), a);
    await p.evaluate(() => $('#dm-btns').firstElementChild.click()); await till(p, () => G.dmCard && /Show me the way/.test($('#dm-btns').innerText)); is('no more resting', await p.evaluate(() => !resting()));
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
    const over = () => p.evaluate(() => { const m = $('#mark'), a = m.getBoundingClientRect(), b = $('#bubble').getBoundingClientRect(); return {on: +getComputedStyle(m).opacity, hit: a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top, said: uiOn('#bubble')}; });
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
