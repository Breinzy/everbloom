// The Long Acre, behind the farmhouse: the gate, buying a piece of it back, the flower field, the
// orchard, her own pond and the show ring.
//   node tests/longacre.js [part of a name]
const {run, start, ready, sleep, main} = require('./lib');
const go = async (t, got = [], more = {}, zone = 'longacre', opts = {}) => {
  const p = await start(t, ['fox', 'bunny', 'hedgehog', 'fawn'], zone, {knows: 1, ...opts});
  await p.waitForFunction(() => AC.j && WL.img && DR.j && fishImg, null, {timeout: 9000});
  await p.evaluate(([got, more]) => {
    LEAF.due = 1e9; G.lessonsOff = 1; Object.assign(save, {coins: 9000}, more); mailOf().read.push('wear', 'acre');
    if (got.length) { got.forEach(k => { acreS().got[k] = dayKey(); }); acreAgain(); }
    persist();
  }, [got, more]);
  return p;
};
const until = (p, f, a, ms = 9000) => p.waitForFunction(f, a, {timeout: ms}).then(() => 1, () => 0);

run({
  'the gate: there with three home, and not before': async t => {
    const p = await start(t, ['fox', 'bunny'], 'home', {knows: 1}), {is} = t;
    await p.waitForFunction(() => AC.j, null, {timeout: 9000});
    is('two home: no gate, and nothing about it', await p.evaluate(() => !props.some(p => p.acre) && !Z.exits.some(e => e.to === 'longacre') && !nxAll().some(o => /longacre/.test(o.zone))));
    await p.evaluate(() => { save.rescued.push('hedgehog'); refreshHome(); });
    is('three home: there it is', await p.evaluate(() => props.some(p => p.sprite === 'la_out') && Z.exits.some(e => e.to === 'longacre') && MAIL.acre.after()));
    is('and the leaf says so', await p.evaluate(() => newIdeas().some(o => o.key === 'go:longacre')));
    is('no errors', !p.errs.length, p.errs);
  },
  'through the gate, about the land, out again, and straight back in after closing the game': async t => {
    const p = await go(t, [], {}, 'home'), {is} = t;
    await p.evaluate(() => { [witch.x, witch.y] = nearestFree(ACRE_GATE[0], ACRE_GATE[1] + 30); witch.path = []; const s = Z.spots.find(s => s.id === 'acregate'); tapWorld(s.at[0], s.at[1]); });
    is('in', await until(p, () => G.zone === 'longacre' && !G.fade));
    is('on open ground', await p.evaluate(() => free(witch.x, witch.y)));
    is('the map knows where she is, and Go home works', await p.evaluate(() => atHome() && placeHere(MAP_PLACES.find(m => m.zone === 'home'))));
    is('she can walk to every sign', await p.evaluate(() => PLOT_IDS.every(k => { const P = Z.plots[k]; return walkTo(P.stand[0], P.stand[1], () => {}); })));
    await p.reload(); await ready(p); await p.waitForFunction(() => G.zone === 'longacre');
    await p.evaluate(() => { G.lessonsOff = 1; const [x0, y0, x1, y1] = Z.exits[0].box; tapWorld((x0 + x1) / 2, (y0 + y1) / 2); });
    is('out again', await until(p, () => G.zone === 'home' && !G.fade));
    is('by the gate, on open ground', await p.evaluate(() => Math.hypot(witch.x - ACRE_GATE[0], witch.y - ACRE_GATE[1]) < 44 && free(witch.x, witch.y)));
    is('no errors', !p.errs.length, p.errs);
  },
  'buying a piece: the price, the coins, once only, and hers for good': async t => {
    const p = await go(t), {is} = t;
    is('all brambles to begin with', await p.evaluate(() => PLOT_IDS.every(k => !plotMine(k)) && Z.spots.filter(s => s.plot).length === 4));
    is('the leaf offers the one she can afford', await p.evaluate(() => { visitedOf().longacre = 1; return newIdeas().some(o => o.key === 'plot:flowers'); }));
    await p.evaluate(() => plotCard('flowers')); await sleep(200);
    is('a card with the price on it', await p.evaluate(() => sheetOpen() && /1,500/.test($('#sheet').innerText)));
    await p.evaluate(() => { closeSheet(); plotBuy('flowers'); plotBuy('flowers'); });
    is('paid for once, and saved at once', (await main(p)).coins === 7500 && !!(await main(p)).acre.got.flowers, (await main(p)).coins);
    is('the brambles go', await until(p, () => !G.busy && !Z.spots.some(s => s.plot === 'flowers') && Z.spots.filter(s => s.plot).length === 3));
    await p.evaluate(() => { save.coins = 100; plotCard('ring'); }); await sleep(200);
    is('not enough: it can’t be bought', await p.evaluate(() => { plotBuy('ring'); return !plotMine('ring') && save.coins === 100; }));
    is('no errors', !p.errs.length, p.errs);
  },
  'the flower field: sow, water, up they come, and a bunch for somebody': async t => {
    const p = await go(t, ['flowers']), {is} = t;
    is('two bunches and a picture wanted', await p.evaluate(() => flOrders().list.length) === 3);
    is('the same all day, whatever she does', await p.evaluate(() => { const a = JSON.stringify(flOrders().list); flOrders(); return a === JSON.stringify(flOrders().list); }));
    const bad = await p.evaluate(() => { const out = [], was = save.skip; for (let d = 0; d < 60; d++) { save.skip = (was || 0) + d * 86400; for (const o of flOrders().list) if (!FOLK[o.who] || /undefined|NaN/.test(JSON.stringify(o))) out.push([d, JSON.stringify(o)]); } save.skip = was; acreS().orders = null; return out; });
    is('sixty days of orders, all of them sensible', !bad.length, bad.slice(0, 3));
    const hand = f => p.evaluate(f);
    await hand(() => { openBed(); FL_ALL.filter(flHas).forEach((l, r) => { FF.tint = l; for (let c = 0; c < FL_W; c++) if (r * FL_W + c < FL_W * FL_H) flDab(...flAt(r * FL_W + c).map((v, k) => v - k * 4)); }); flDrop(); });
    is('drawn on with a finger, and saved', /^[.a-z]{96}$/.test((await main(p)).acre.bed) && /p{12}/.test((await main(p)).acre.bed), (await main(p)).acre.bed);
    await hand(() => { FF.tool = 'water'; const [x0, y0, x1, y1] = Z.bed; flTouch(x0, y0); for (let y = y0; y <= y1 + 8; y += 10) { flDrag(x0, y); flDrag(x1, y); } flDrop(); });
    is('watered, and all of it’s out', !/[a-z]/.test((await main(p)).acre.bed));
    await hand(() => mgEnd());
    const o = await hand(() => { const l = flOrders().list, i = l.findIndex(o => !o.pic && flCanDo(o)); if (i < 0) return null; window.c0 = save.coins; pickBunch(i); return i; });
    if (o !== null) {
      await hand(() => { const o = FF.order; for (let i = 0; i < FL_W * FL_H && FF.seq.length < o.n; i++) { const l = flOut(i); if (l && flFits(o, l, FF.got)) { const [x, y] = flAt(i); flPick(x, y - 6); } } });
      is('a bunch, paid for once', await until(p, () => !MG && flOrders().done.length === 1 && save.coins > window.c0));
    }
    await p.evaluate(() => openStall()); await sleep(250);
    is('the stall says who and what', await p.evaluate(() => sheetOpen() && $('#sheet-body').querySelectorAll('.flo').length === 3 && $('#sheet-body').querySelectorAll('[data-flo]').length === 3 - flOrders().done.length));
    is('no errors', !p.errs.length, p.errs);
  },
  'the orchard: a minute with the basket, and it’s paid the first two times': async t => {
    const p = await go(t, ['orchard']), {is} = t;
    const round = async got => {
      await p.evaluate(() => openOrchard()); await sleep(300);
      await p.evaluate(got => { OR.s.t = 58.5; OR.s.home = 30; OR.s.got = got; OR.s.drops = []; OR.s.next = 99; }, got);
      return until(p, () => !MG && G.sheet === 'orchard');
    };
    is('drags the pup about', await p.evaluate(async () => { openOrchard(); OR.s.next = 99; MG.drag(20, 100); await new Promise(r => setTimeout(r, 1200)); const x = OR.s.x; MG.drag(100, 100); await new Promise(r => setTimeout(r, 1200)); const y = OR.s.x; return x < 34 && y > 86; }));
    is('one that lands in the basket counts', await p.evaluate(async () => { OR.s.drops = [{kind: 'plum', x: OR.s.x, y: OR_TOP - 12, v: 60, vx: 0, rot: 0, at: 0, st: 'fall'}]; await new Promise(r => setTimeout(r, 700)); return OR.s.basket.join() === 'plum'; }));
    await p.evaluate(() => { mgEnd(); OR.s = null; });
    const c = (await main(p)).coins;
    is('the end, and a card', await round({apple: 12, gold: 2}));
    const m = await main(p);
    is('a share in the bag, and golden ones paid', m.bag.apple >= 3 && m.coins === c + 30 && m.acre.fruit.best >= 30, [m.bag.apple, m.coins - c]);
    await p.evaluate(() => closeSheet()); await round({apple: 12}); await p.evaluate(() => closeSheet());
    const n = (await main(p)).bag.apple; await round({apple: 12, gold: 1});
    is('the third’s for fun', (await main(p)).bag.apple === n);
    is('no errors', !p.errs.length, p.errs);
  },
  'her own pond: in they go, fed, a little one in the morning, and out again on a line': async t => {
    const p = await go(t, ['pond']), {is} = t;
    await p.evaluate(() => { gain('minnow', 3); gain('perch', 1); gain('sardine', 1); openPond(); }); await sleep(200);
    is('fresh water only', await p.evaluate(() => [...document.querySelectorAll('#sheet-body [data-put]')].map(e => e.dataset.put).sort().join()) === 'minnow,perch');
    await p.evaluate(() => { for (let i = 0; i < 6; i++) $('#sheet-body [data-put=minnow]') && $('#sheet-body [data-put=minnow]').click(); $('#sheet-body [data-put=perch]').click(); });
    let m = await main(p);
    is('out of the bag, into the pond, and saved', m.acre.pond.fish.minnow === 3 && m.acre.pond.fish.perch === 1 && !m.bag.minnow && !m.bag.perch, m.acre.pond);
    await p.evaluate(() => { closeSheet(); openFeed(); }); await sleep(400);
    await p.evaluate(() => { window.fd = setInterval(() => { if (mgOn('feed')) feedTap(OWP_MID[0] + Math.random() * 40 - 20, OWP_MID[1] + Math.random() * 20 - 10); }, 500); });
    is('all fed, and it closes by itself', await until(p, () => !MG && pondS().fed === dayKey(), null, 25000));
    await p.evaluate(() => { clearInterval(window.fd); Math._r = Math.random; Math.random = () => .1; pondS().day = 'yesterday'; pondS().fed = 'yesterday'; pondNew(); Math.random = Math._r; });
    is('and there’s a little one', await p.evaluate(() => pondCount() === 5 && Object.keys(pondS().small).length === 1));
    is('what bites is what she put in', await p.evaluate(() => { for (let i = 0; i < 60; i++) if (!pondS().fish[pickFish('pond')]) return false; return true; }));
    await p.evaluate(() => { CAST = {state: 'card', fish: 'perch', size: 20, x: OWP_MID[0], y: OWP_MID[1], from0: OWP_MID.slice()}; openCatch(); closeCatch(true); });
    m = await main(p);
    is('kept: out of the pond, in the bag', !m.acre.pond.fish.perch && m.bag.perch === 1);
    await p.evaluate(() => { CAST = {state: 'card', fish: 'minnow', size: 4, x: OWP_MID[0], y: OWP_MID[1], from0: OWP_MID.slice()}; window.was = pondS().fish.minnow; openCatch(); closeCatch(false); });
    is('let go: still in the pond', await p.evaluate(() => pondS().fish.minnow === window.was && !has('minnow')));
    is('anywhere else, it’s as it always was', await p.evaluate(() => { const z = G.zone; G.zone = 'town'; const f = pickFish('river'); G.zone = z; return !!FISH[f] && FISH[f].water === 'river'; }));
    is('no errors', !p.errs.length, p.errs);
  },
  'the show ring: waits for her first tap, a clear round’s a gold, and it pays once': async t => {
    const p = await go(t, ['ring']), {is} = t;
    await p.evaluate(() => openRing()); await sleep(300);
    is('everybody she’s got is on the list', await p.evaluate(() => $('#sheet-body').querySelectorAll('[data-who]').length === dressFolk().length));
    is('only the first course is open', await p.evaluate(() => [...$('#sheet-body').querySelectorAll('[data-tier]')].map(b => +b.disabled).join()) === '0,1,1');
    await p.evaluate(() => $('#sheet-body [data-who=fox]').click());
    is('it stops at the first jump till she taps', await until(p, () => SR.s && SR.s.hold && SR.s.v === 0));
    await p.evaluate(() => { window.bot = setInterval(() => { const s = SR.s; if (!s || s.over) return; if (s.hold) return ringTap(); const n = s.js.find(j => j.st === 'up' && j.x > s.d + SR_X); if (n && !s.air && n.x - s.d - SR_X <= s.v * SR_T / 2 + 1) ringTap(); }, 12); });
    is('over the first two', await until(p, () => SR.s.clean >= 2, null, 9000));
    const skip = () => p.evaluate(() => { const s = SR.s, a = s.js[s.js.length - 2]; s.js.forEach(j => { if (j.x < a.x && j.st === 'up') j.st = 'clear'; }); s.d = a.x - 170; });
    await skip();
    is('a card at the end', await until(p, () => !MG && G.sheet === 'ringwon', null, 14000));
    const m = await main(p);
    is('gold, saved and paid', m.acre.ring.won.fox[0] === 3 && m.coins === 9040, [m.acre.ring, m.coins]);
    is('and the next course is open', await p.evaluate(() => ringOpen(1) && !ringOpen(2)));
    await p.evaluate(() => { closeSheet(); clearInterval(window.bot); startRing('grey', 0); }); await sleep(300); await skip();
    is('nobody tapping: poles down, and still a rosette', await until(p, () => !MG && G.sheet === 'ringwon', null, 14000) && await p.evaluate(() => ringWon('grey', 0)) > 0);
    is('no errors', !p.errs.length, p.errs);
  },
  'every animal there is, once round the ring: nobody’s missing a picture': async t => {
    const p = await go(t, ['ring']), {is} = t;
    await p.evaluate(() => { save.rescued = [...new Set(save.rescued.concat(['owl', 'redpanda', 'otter', 'goat', 'stag'], Object.keys(MF)))]; });
    await until(p, () => fieldArt(Z) && mfArt(Z) && famArt(Z) && ringArt());
    const bad = await p.evaluate(() => {
      const out = [], ids = ['grey', 'blonde', 'cat', ...['fox', 'bunny', 'hedgehog', 'fawn', 'owl', 'redpanda', 'otter'], ...Object.keys(NC), ...Object.keys(MF)];
      for (const id of ids) { const g = ringGait(id); if (g.pet) continue; for (const n of (g.run || []).concat(['open', 'joy', 'closed'].map(m => g.sit + m))) if (!Z.sprites[n]) out.push(id + ':' + n); }
      return out;
    });
    is('all there', !bad.length, bad);
    is('no errors', !p.errs.length, p.errs);
  },
  'prizes for doing well at it': async t => {
    const p = await go(t, ['ring', 'orchard', 'flowers']), {is} = t;
    await p.evaluate(() => { dressS().from = dressDay(); ringS().won = {fox: [3, 3, 0], grey: [3, 0, 0]}; orS().best = 61; acreS().pics = Object.fromEntries(FL_PIC_IDS.slice(0, 8).map(k => [k, 1])); });
    is('two hats and the riding hat, there and then', await until(p, () => ['rider', 'goldapple', 'sunflower'].every(hasWear)));
    is('but not the jacket yet', await p.evaluate(() => !hasFit('rider') && FEATS.find(f => f.k === 'ring').have() === 3));
    is('every prize has a picture', await p.evaluate(() => HAT_IDS.every(id => DR.j.pics['w_' + id] && DR.j.pics['s_' + id]) && Object.keys(FIT_WON).every(id => FT.j.fits[id])));
    is('no errors', !p.errs.length, p.errs);
  },
});
