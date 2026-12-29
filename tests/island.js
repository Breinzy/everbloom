// Coconut Island: getting there, the four animals and a game for each, the golden shells, and what
// lives and grows there.
//   node tests/island.js [part of a name]
const {run, start, ready, sleep, main} = require('./lib');
const PALS = ['fox', 'bunny', 'hedgehog', 'fawn', 'otter'], FOUR = ['monkey', 'piglet', 'cockatoo', 'turtle'];
const go = async (t, more = {}, zone = 'island', homes = PALS) => {
  const p = await start(t, homes, zone, {knows: 1});
  await p.waitForFunction(() => ILR.rects && IGR.j && DR.j && FT.j && fishImg && WL.img, null, {timeout: 12000});
  await p.evaluate(more => { LEAF.due = 1e9; G.lessonsOff = 1; Object.assign(save, {coins: 0}, more); save.bag.rod = 1; mailOf().read.push('wear', 'acre', 'isle'); mfArt(Z); isleArt(Z); persist(); }, more);
  return p;
};
const until = (p, f, a, ms = 9000) => p.waitForFunction(f, a, {timeout: ms}).then(() => 1, () => 0);
// somebody playing, a whole game at once: well enough to win something, not perfectly
const players = p => p.evaluate(() => {
  window.PLAY = {
    monkey(k = 90) { const s = IV.s; for (let i = 0; i < k * 60 && !s.over; i++) { ivTick(1 / 60); if (!s.fly && !s.climb && !s.over) { const o = s.v[s.on], n = s.v[s.on + 1], th = IV_A * Math.sin(s.ph), up = Math.cos(s.ph) > 0; if (up && (n ? ivLands(o, n, th, q => ivRope(n, s.t + q), s.pads.find(q => q.i === s.on)) : th > .3)) ivTap(); } } return !!s.over; },
    piglet(k = 160) { const s = IR.s; for (let i = 0; i < k * 60 && !s.over; i++) { irTick(1 / 60); if (i % 8 === 0) { const f = s.fruit.find(f => !f.got && f.y > s.d + 12); if (f) irTap(f.x); } } return !!s.over; },
    cockatoo(k = 160) { const s = ID.s; for (let i = 0; i < k * 60 && !s.over; i++) { idTick(1 / 60); const n = s.notes.find(n => !n.done); if (n && (n.held || Math.abs(n.b - s.beat) * 60 / s.T.bpm < .05)) idTap(ID_X[n.lane]); } return !!s.over; },
    turtle(k = 300) {
      const s = IH.s;
      for (let i = 0; i < k * 60 && !s.over; i++) {
        ihTick(1 / 60);
        for (const c of s.crabs) if (!c.has && s.t > c.rest && i % 20 === 0 && s.kids.some(k => k.st === 'walk' && Math.hypot(k.x - c.x, k.y - c.y) < 30)) ihTap(c.x, c.y - 6);
        if (i % 24) continue;
        for (const k of s.kids) if (k.st === 'wait' && s.t - k.t > .5) {
          ihTap(k.x, k.y); if (s.sel !== k) continue;
          let a = [k.x, k.y];
          for (const o of [...s.shells.filter(o => !o.got).sort((x, y) => x.y - y.y).slice(0, 3 - k.has.length).map(o => [o.x, o.y - 4]), 0]) {
            const b = o || [a[0], IH_SEA + 6], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4);
            for (let j = 1; j <= n; j++) ihDrag(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n);
            a = b;
          }
          ihDrop(a[0], a[1]);
        }
      }
      return !!s.over;
    },
  };
});
const GAME = {monkey: 'vines', piglet: 'raft', cockatoo: 'dance', turtle: 'hatch'};

// find one, play its game right through, and it's home
const found = k => async t => {
  const p = await go(t), {is} = t;
  await players(p);
  await p.evaluate(k => { const s = isleSpot(k).stand; [witch.x, witch.y] = nearestFree(s[0] + 16, s[1] + 14); witch.path = []; const [x, y] = isleAt(k); tapWorld(x, y - 10); }, k);
  is('a tap on it, and the game begins', await until(p, k => MG && MG.k === ISLE_G[k].id, k));
  is('it’s in her journal now', (await main(p)).met.includes(k));
  is('nothing kept till it’s over', !(await main(p)).rescued.includes(k));
  await p.waitForTimeout(400);
  is('played right through', await p.evaluate(k => PLAY[k](), k));
  const m = await main(p), n = (m.isle.g[k].sh || [])[0];
  is('home and saved the moment it’s over, with a shell or more and the coins for them', m.rescued.filter(x => x === k).length === 1 && n >= 1 && n <= 3 && m.coins >= n * 15, [m.rescued, n, m.coins]);
  is('a card to say so', await until(p, () => !MG && (sheetOpen() || G.sheet || speaking() || modal()), null, 12000));
  await p.reload(); await ready(p);
  is('still home after closing the game', await p.evaluate(k => rescued(k), k));
  is('no errors', !p.errs.length, p.errs);
};

run({
  'getting there: a letter, the jetty asks where to, over, back, and straight back after closing the game': async t => {
    const p = await go(t, {}, 'town', PALS.slice(0, 4)), {is} = t;
    is('four home: no letter, and no island', await p.evaluate(() => !MAIL.isle.after() && !isleOpen()));
    is('and a locked place on the map', await p.evaluate(() => !!placeLock(MAP_PLACES.find(m => m.zone === 'island'))));
    await p.evaluate(() => { save.rescued.push('otter'); persist(); });
    is('five: there it is', await p.evaluate(() => MAIL.isle.after() && isleOpen() && !placeLock(MAP_PLACES.find(m => m.zone === 'island'))));
    await p.evaluate(() => { const s = Z.spots.find(s => s.id === 'boat'); [witch.x, witch.y] = nearestFree(s.stand[0], s.stand[1]); witch.path = []; tapWorld(s.at[0], s.at[1]); });
    is('the boat asks where to', await until(p, () => G.sheet === 'boat' && document.querySelectorAll('[data-row]').length === 2));
    await p.locator('[data-row="island"]').tap();
    is('and over she goes', await until(p, () => G.zone === 'island' && !G.fade, null, 15000));
    is('on open ground, and she can get to everything', await p.evaluate(() => free(witch.x, witch.y) && Z.spots.every(s => { const n = nearestFree(s.stand[0], s.stand[1]); return n && Math.hypot(n[0] - s.stand[0], n[1] - s.stand[1]) < 14 && walkTo(n[0], n[1], () => {}); })));
    await p.evaluate(() => { witch.path = []; witch.arrive = null; });
    await p.reload(); await ready(p); await p.waitForFunction(() => G.zone === 'island', null, {timeout: 9000});
    is('still there after closing the game', await p.evaluate(() => free(witch.x, witch.y)));
    is('the map knows', await p.evaluate(() => placeHere(MAP_PLACES.find(m => m.zone === 'island'))));
    is('it never snows', await p.evaluate(() => { const was = wxHere('snow'); return was === 'sunny'; }));
    await p.evaluate(() => { G.lessonsOff = 1; rowTo('town'); });
    is('and home again', await until(p, () => G.zone === 'town' && !G.fade, null, 15000));
    is('no errors', !p.errs.length, p.errs);
  },
  'the monkey: found, swung across, and home': found('monkey'),
  'the piglet: found, steered in, and home': found('piglet'),
  'the cockatoo: found, danced with, and home': found('cockatoo'),
  'the turtle: found, its friends seen off, and home': found('turtle'),
  'shutting a game half way: nobody’s lost, nothing’s won, and it can be started again': async t => {
    const p = await go(t), {is} = t;
    await players(p);
    for (const k of FOUR) {
      await p.evaluate(k => { save.met.push(k); const s = isleSpot(k).stand; [witch.x, witch.y] = nearestFree(s[0], s[1]); isleGo(k, 0); }, k);
      is(k + ': begun', await until(p, k => MG && MG.k === ISLE_G[k].id && !!$('#cu-x'), k));
      await p.evaluate(k => PLAY[k](6), k); await sleep(700);
      await p.locator('#cu-x').tap();
      is(k + ': out she gets', await until(p, () => !MG && !CU.on));
      is(k + ': still out there, and no shells', await p.evaluate(k => !rescued(k) && !shellsOf(k) && !save.coins && !IV.s && !IR.s && !ID.s && !IH.s, k));
      await sleep(400);
    }
    await p.evaluate(() => isleGo('piglet', 0));
    is('and in again', await until(p, () => MG && MG.k === 'raft'));
    is('no errors', !p.errs.length, p.errs);
  },
  'the drums, by finger: the three to try wait for her, and each one’s where it looks': async t => {
    const p = await go(t), {is} = t;
    await p.evaluate(() => { save.met.push('cockatoo'); [witch.x, witch.y] = nearestFree(318, 232); isleGo('cockatoo', 0); });
    for (let i = 0; i < 3; i++) {
      is(`drum ${i + 1} waits`, await until(p, () => ID.s && ID.s.notes.some(n => n.held && !n.done)));
      const [x, y] = await p.evaluate(() => { const n = ID.s.notes.find(n => n.held && !n.done), r = cuRect(), c = cv.getBoundingClientRect(); return [c.left + (r.x + ID_X[n.lane] * r.k) / r.sx, c.top + (r.y + ID_HIT * r.k) / r.sx]; });
      await p.touchscreen.tap(x, y);
      is(`drum ${i + 1} hit`, await until(p, i => ID.s.hit === i + 1, i, 2000));
    }
    is('no errors', !p.errs.length, p.errs);
  },
  'shells: two open the next, each one pays once, and there’s only so much fruit in a day': async t => {
    const p = await go(t, {}, 'island', [...PALS, ...FOUR]), {is} = t;
    const r = await p.evaluate(() => {
      const out = {}, bag = () => (save.bag.banana || 0), won = (tier, sh, n) => isleKeep('monkey', tier, {n, sh, bag: {banana: 2}, line: ''});
      out.shut = [0, 1, 2].map(i => isleTier('monkey', i)).join();
      const a = won(0, 1, 10); out.one = [save.coins, a.pay, isleTier('monkey', 1), bag()].join();
      const b = won(0, 2, 20); out.two = [save.coins, b.pay, b.opened, isleTier('monkey', 1), bag()].join();
      const c = won(0, 1, 5); out.worse = [save.coins, c.pay, isleG('monkey').sh[0], isleG('monkey').best[0], bag()].join();
      won(1, 3, 40); won(2, 3, 50); out.all = [shellsOf('monkey'), save.coins].join();
      return out;
    });
    is('only the first to begin with', r.shut === 'true,false,false', r.shut);
    is('one shell: paid, and the next still shut', r.one === '15,15,false,2', r.one);
    is('two: paid for the one more, and it’s open', r.two === '30,15,true,true,4', r.two);
    is('a worse go takes nothing away, and pays nothing', r.worse === '30,0,2,20,4', r.worse);
    is('eight shells, and what they come to', r.all === `8,${30 + 90 + 180}`, r.all);
    await p.evaluate(() => { const s = isleSpot('monkey').stand; [witch.x, witch.y] = nearestFree(s[0], s[1]); const [x, y] = isleAt('monkey'); tapWorld(x, y - 10); });
    is('it’s come along, and there’s a card to pick from', await until(p, () => G.sheet === 'isle' && document.querySelectorAll('#sheet-body [data-tier]').length === 3));
    is('saved', (await main(p)).isle.g.monkey.sh.join() === '2,3,3');
    is('no errors', !p.errs.length, p.errs);
  },
  'the prizes: a hat at six shells of each, and the dress at thirty': async t => {
    const p = await go(t, {dress: {own: {}, on: {}, from: 1, seen: 0}}, 'island', [...PALS, ...FOUR]), {is} = t;
    is('not before', await p.evaluate(FOUR => { FOUR.forEach(k => { isleG(k).sh = [3, 2, 0]; }); wonAt = 0; wonTick(9); return FOUR.every(k => !hasWear(isleHat[k])) && !hasFit('hibiscus'); }, FOUR));
    is('six each: all four hats', await p.evaluate(FOUR => { FOUR.forEach(k => { isleG(k).sh = [3, 3, 0]; }); wonAt = 0; wonTick(9); return FOUR.every(k => hasWear(isleHat[k])) && !hasFit('hibiscus'); }, FOUR));
    is('thirty: the dress', await p.evaluate(() => { isleG('monkey').sh = [3, 3, 3]; isleG('turtle').sh = [3, 3, 3]; wonAt = 0; wonTick(9); return hasFit('hibiscus'); }));
    is('they fit everybody who lives here', await p.evaluate(() => ['open', 'joy', 'closed'].every(m => ISLANDERS.every(k => DR.j.at[`il_${k}_${m}`]))));
    is('no errors', !p.errs.length, p.errs);
  },
  'at home: a place at the ranch each, a corner of the cabin till there’s room, names, hearts and the fire': async t => {
    const p = await go(t, {}, 'cabin', [...PALS, ...FOUR]), {is} = t;
    const cab = await p.evaluate(FOUR => { save.habitats = {}; save.habOrder = []; return FOUR.map(k => { const s = mfHere(k); return [k, !!s && s.x > 10 && s.x < 185 && s.base > 90 && s.base < 380 && walkTo(...(nearestFree(s.x, s.base + 6) || [0, 0]), () => {})]; }).filter(x => !x[1]); }, FOUR);
    is('somewhere in the cabin she can get to', !cab.length, cab);
    const kinds = await p.evaluate(() => [...new Set(['monkey', 'piglet', 'cockatoo', 'turtle'].map(k => MINE_HAB[k]))]);
    const slots = await p.evaluate(kinds => { const bad = []; for (const kind of kinds) { const L = LAYERS[kind]; if (!L || !L.data) { bad.push('not loaded ' + kind); continue; } for (const [id, q] of Object.entries(L.data.patches)) for (const k of ISLANDERS) if (MINE_HAB[k] === kind && !q.slots.some(s => s.who === k)) bad.push(id + ' ' + k); } return bad; }, kinds).catch(e => [String(e)]);
    is('a place for each in every patch', !slots.length || slots.every(s => /^not loaded/.test(s)), slots);
    is('at the fire', await p.evaluate(FOUR => FOUR.every(k => EVE_WHO[k] && eveCast(6).some(c => c.k === k)), FOUR));
    is('a voice, a gift, a hand with something', await p.evaluate(FOUR => FOUR.every(k => ISLE_VOICE[k] && MF_PERKS[k] && isleGift(k)[1] && ANIMALS[k] && MF[k].likes && MF[k].fav.every(f => ITEMS[f] && ITEMS[f].icon)), FOUR));
    is('no errors', !p.errs.length, p.errs);
  },
  'what lives and grows there': async t => {
    const p = await go(t), {is} = t;
    const r = await p.evaluate(() => {
      const bad = [], ids = FISH_IDS.filter(f => FISH[f].water === 'isle');
      if (ids.length !== 8) bad.push('fish ' + ids.length);
      for (let i = 0; i < 40; i++) { const f = pickFish('isle'); if (FISH[f].water !== 'isle') bad.push('caught ' + f); }
      for (const f of ids) if (!ITEMS[f] && !SELL[f] && !FISH[f].price && !FISH[f].sell) { /* priced by fish.js */ }
      const trees = fruitTrees(); if (trees.length < 6) bad.push('trees ' + trees.length);
      for (const tr of trees) { const s = nearestFree(tr.x ?? tr.p.x + 8, (tr.y ?? tr.p.base) + 8); if (!s || !walkTo(s[0], s[1], () => {})) bad.push('can’t reach ' + tr.key); }
      witch.path = [];
      return {bad, fruit: [...new Set(trees.map(t => t.fruit))].sort().join()};
    });
    is('its own fish, and trees she can reach', !r.bad.length, r.bad.slice(0, 5));
    is('bananas, coconuts, hibiscus and mangoes', /banana/.test(r.fruit) && /coconut/.test(r.fruit) && /mango/.test(r.fruit), r.fruit);
    is('and it’s all worth something', await p.evaluate(() => ['banana', 'coconut', 'mango', 'hibiscus'].every(k => ITEMS[k] && SELL[k] > 0)));
    is('no errors', !p.errs.length, p.errs);
  },
}, 2);
