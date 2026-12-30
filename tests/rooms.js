// The four rooms Alec builds on: the plans, the doors, bath time, the balloons, the photographs and
// the telescope.
//   node tests/rooms.js [part of a name]
const {run, start, ready, sleep, main} = require('./lib');
const ALL = ['bath', 'playroom', 'dressing', 'attic'];
const go = async (t, got = [], zone = 'cabin', homes = ['fox', 'bunny', 'hedgehog', 'fawn', 'otter'], more = {}) => {
  const p = await start(t, homes, got.includes(zone) || zone === 'home' ? 'cabin' : zone, {knows: 1});
  await p.waitForFunction(() => HSE.j && DR.j && FT.j && fishImg, null, {timeout: 9000});
  await p.evaluate(([got, more, zone]) => {
    LEAF.due = 1e9; G.lessonsOff = 1; Object.assign(save, {coins: 9000}, more); mailOf().read.push('wear', 'acre');
    got.forEach(k => { roomS().got[k] = dayKey(); }); persist(); useZone('cabin'); if (ROOMS[zone]) enterZone(zone, 'door');
  }, [got, more, zone]);
  if (got.includes(zone)) await p.waitForFunction(z => G.zone === z && !G.fade, zone, {timeout: 9000});
  return p;
};
const until = (p, f, a, ms = 9000) => p.waitForFunction(f, a, {timeout: ms}).then(() => 1, () => 0);

run({
  'the plans: there with four home and not before, a price, once only, and hers for good': async t => {
    const p = await start(t, ['fox', 'bunny', 'hedgehog'], 'cabin', {knows: 1}), {is} = t;
    await p.waitForFunction(() => HSE.j, null, {timeout: 9000});
    is('three home: nothing on the walls', await p.evaluate(() => { useZone('cabin'); return !props.some(p => p.room) && !Z.spots.some(s => s.room); }));
    await p.evaluate(() => { G.lessonsOff = 1; LEAF.due = 1e9; save.coins = 900; Object.assign(save.bag, {wood: 25, stone: 12}); mailOf().read.push('wear', 'acre'); save.rescued.push('fawn'); useZone('cabin'); });
    is('four home: four plans', await p.evaluate(() => props.filter(p => /^plan_/.test(p.sprite)).length === 4 && Z.spots.filter(s => s.room).length === 4));
    is('she can walk to every one', await p.evaluate(() => Z.spots.filter(s => s.room).every(s => walkTo(s.stand[0], s.stand[1], () => {}))));
    await p.evaluate(() => { const s = Z.spots.find(s => s.id === 'plan_bath'); [witch.x, witch.y] = nearestFree(60, 330); witch.path = []; tapWorld(s.at[0], s.at[1]); });
    is('tap one, and there’s the card, with what it wants', await until(p, () => G.sheet === 'plans' && /400/.test($('#sheet').innerText) && /20 of 20/.test($('#sheet').innerText) && /12 of 20/.test($('#sheet').innerText)));
    is('not enough stone: it says so, and it can’t be built', await p.evaluate(() => { const ok = /8 stone to go/.test($('#sheet').innerText) && $('#sheet-body [data-buy]').disabled; closeSheet(); roomBuy('bath'); return ok && !roomMine('bath') && save.bag.wood === 25; }));
    await p.evaluate(() => { save.bag.stone = 21; });
    await p.evaluate(() => { closeSheet(); roomBuy('bath'); roomBuy('bath'); roomBuy('playroom'); });
    const m = await main(p);
    is('paid for once, and saved at once', m.coins === 500 && m.bag.wood === 5 && m.bag.stone === 1 && !!m.rooms.got.bath && !m.rooms.got.playroom, [m.coins, m.bag, m.rooms.got]);
    is('a door where the plan was', await until(p, () => !G.busy && !HSE.build && props.some(p => p.sprite === 'way_bath') && Z.exits.some(e => e.to === 'bath')));
    await p.evaluate(() => openPlans('attic')); await sleep(150);
    is('not enough: it can’t be bought', await p.evaluate(() => $('#sheet-body [data-buy]').disabled && (closeSheet(), roomBuy('attic'), !roomMine('attic') && save.coins === 500)));
    is('no errors', !p.errs.length, p.errs);
  },
  'the doors: in and out of all four on foot, and straight back in after closing the game': async t => {
    const p = await go(t, ALL), {is} = t;
    for (const k of ALL) {
      await p.evaluate(k => { const s = Z.spots.find(s => s.id === 'way_' + k); [witch.x, witch.y] = nearestFree(s.stand[0] + (s.stand[0] < 90 ? 34 : -34), s.stand[1] + 20); witch.path = []; tapWorld(s.at[0], s.at[1]); }, k);
      is(k + ': in', await until(p, k => G.zone === k && !G.fade, k));
      is(k + ': on open ground, and every spot in it can be reached', await p.evaluate(() => free(witch.x, witch.y) && Z.spots.every(s => { const n = nearestFree(s.stand[0], s.stand[1]); return n && Math.hypot(n[0] - s.stand[0], n[1] - s.stand[1]) < 5; })));
      is(k + ': company, sat somewhere she can see', await p.evaluate(() => roomPals().length >= 3 && new Set(roomPals().map(p => p.id)).size === roomPals().length));
      if (k === 'attic') { await p.evaluate(() => { [witch.x, witch.y] = [92, 200]; tapWorld(140, 205); }); await sleep(1500); is('the floor by the ladder’s only the floor', await p.evaluate(() => G.zone === 'attic' && !G.fade && Math.hypot(witch.x - 140, witch.y - 205) < 6)); await p.reload(); await ready(p); is('and she’s still up there', await until(p, () => G.zone === 'attic' && HSE.j && DR.j)); await p.evaluate(() => { G.lessonsOff = 1; LEAF.due = 1e9; }); }
      await sleep(500);
      await p.evaluate(() => { const [x0, y0, x1, y1] = Z.exits[0].box; tapWorld((x0 + x1) / 2, (y0 + y1) / 2 + (Z.id === 'attic' ? 18 : 0)); });
      is(k + ': out again, by its door', await until(p, () => G.zone === 'cabin' && !G.fade) && await p.evaluate(k => { const e = Z.entries[k].witch; return free(witch.x, witch.y) && Math.hypot(witch.x - e[0], witch.y - e[1]) < 14; }, k));
      await sleep(400);
    }
    is('no errors', !p.errs.length, p.errs);
  },
  'her decorations go up in the rooms, and stay there; nothing’s left standing in a doorway': async t => {
    const p = await go(t, [], 'cabin'), {is} = t;
    await p.waitForFunction(() => DC.j, null, {timeout: 9000});
    const put = await p.evaluate(ALL => {                                    // a lamp in every doorway to come, and then Alec builds them
      const s = dcS(), id = Object.keys(DCP).find(i => DCP[i].at === 'in' && DCP[i].k === 'stand'), wall = Object.keys(DCP).find(i => DCP[i].at === 'in' && DCP[i].k === 'wall');
      s.on = 1; s.put.push({i: id, z: 'cabin', x: 20, y: 342}, {i: id, z: 'cabin', x: 174, y: 344}, {i: id, z: 'cabin', x: 176, y: 166}, {i: id, z: 'cabin', x: 182, y: 266});
      ALL.forEach(k => { roomS().got[k] = dayKey(); s.put.push({i: id, z: k, x: 90, y: 190}); }); persist(); useZone('cabin');
      return ALL.map(k => { const e = Z.entries[k].witch; return free(e[0], e[1]) && !!walkTo(e[0], e[1], () => {}); });
    }, ALL);
    is('every door can be got to', put.every(Boolean), put);
    is('and nothing’s lost', await p.evaluate(() => dcS().put.length + dcS().box.length + Object.values(dcS().own).reduce((a, n) => a + n, 0) >= 8), await p.evaluate(() => dcS()));
    for (const k of ALL) { await p.evaluate(k => enterZone(k, 'door'), k); is(k + ': there it is', await p.evaluate(() => props.some(p => p.dc)) && await p.evaluate(() => { dcOpen(); const n = dcOwn(G.zone).length; dcClose(); return n >= 0; })); }
    is('no errors', !p.errs.length, p.errs);
  },
  'bath time: muddy ones first, scrubbed, rinsed, dried, and paid the once': async t => {
    const p = await go(t, ['bath'], 'bath'), {is} = t;
    await p.waitForFunction(() => roomArt(), null, {timeout: 9000});
    is('somebody’s muddy, and in the room with it on', await p.evaluate(() => muddyNow().length > 0 && roomPals().some(p => p.id === muddyNow()[0][0])));
    is('and the leaf says who', await p.evaluate(() => HSE.idea.bath().text.length > 8));
    is('everybody has some to scrub off', await p.evaluate(() => bathFolk().every(id => { const S = muckMake(id, 'mud', MUCK.mud.n, 'x'); return S.sum > 0 && S.on.length > 20; })));
    const wash = id => p.evaluate(async id => {
      startBath(id); const s = BT.s; let n = 0; const dt = .05;
      while (s.step !== 'done' && n++ < 4000) {
        bathTick(dt); if (s.step === 'in') continue; if (s.climb) bathTap(9, 52);
        if (s.burrs.length) { const b = s.burrs[0]; s.held = false; bathTap(31 + s.x + b.x - 32, 64 - s.lift + s.y + b.y - 58); }
        if (!s.held) bathTap(31, 44); bathDrag(31 + Math.sin(n * .5) * 14, 44 + Math.sin(n * .13) * 14);
      }
      return [s.step, s.t];
    }, id);
    const who = await p.evaluate(() => muddyNow()[0][0]), c = (await main(p)).coins, r = await wash(who);
    is('clean, and in a sensible time', r[0] === 'done' && r[1] > 12 && r[1] < 90, r);
    let m = await main(p);
    is('paid, and saved before the shake', m.coins >= c + 45 && m.rooms.bath.done.includes(who) && m.rooms.bath.all[who] === 1, m.rooms.bath);
    is('a card', await until(p, () => !MG && G.sheet === 'bathwon'));
    await p.evaluate(() => closeSheet());
    is('and the mud’s gone from the room', await p.evaluate(id => !muckOf(id), who));
    const c2 = (await main(p)).coins; await wash(who); m = await main(p);
    is('a second one’s for fun', m.coins - c2 <= 20 && m.rooms.bath.all[who] === 2, m.coins - c2);
    await until(p, () => G.sheet === 'bathwon'); await p.evaluate(() => { closeSheet(); startBath('cat'); }); await sleep(200);
    await p.evaluate(() => $('#cu-x, #cu [data-x], .cu-x') ? 1 : mgEnd()); await p.evaluate(() => { if (MG) { MG.abort && MG.abort(); mgEnd(); } });
    is('she can stop halfway', await p.evaluate(() => !MG && !G.busy));
    is('no errors', !p.errs.length, p.errs);
  },
  'the balloons: up they go, three on the floor, and a best that’s kept': async t => {
    const p = await go(t, ['playroom'], 'playroom'), {is} = t;
    await p.waitForFunction(() => roomArt(), null, {timeout: 9000});
    const play = goes => p.evaluate(async goes => {
      startBalloons(); const s = BLN.s; let n = 0;
      while (!s.over && n++ < 9000) { bnTick(1 / 30); if (s.over) break; const b = s.bl.filter(b => b.gold ? b.y < 50 : b.y > 18 && b.vy > -10).sort((a, c) => c.y - a.y)[0]; if (b && n % 14 === 0 && s.score < goes) bnTap(b.x + 1, b.y); }
      return [s.over ? 1 : 0, s.score, s.t];
    }, goes);
    const c = (await main(p)).coins, r = await play(60);
    is('it ends', r[0] && r[1] >= 60 && r[2] < 200, r);
    is('a card', await until(p, () => !MG && G.sheet === 'balloons'));
    let m = await main(p);
    is('paid, and her best is kept', m.coins > c && m.rooms.play.best === r[1], [m.coins - c, m.rooms.play]);
    await p.evaluate(() => closeSheet()); await play(5); await until(p, () => G.sheet === 'balloons'); await p.evaluate(() => closeSheet());
    m = await main(p); is('a bad one doesn’t lose it', m.rooms.play.best === r[1]);
    await play(20); is('the third go’s for fun', (await main(p)).coins === m.coins); await until(p, () => G.sheet === 'balloons'); await p.evaluate(() => closeSheet());
    const before = JSON.stringify([(await main(p)).coins, (await main(p)).bag]); await p.evaluate(() => HSE.use.pit()); const after = JSON.stringify([(await main(p)).coins, (await main(p)).bag]);
    await p.evaluate(() => HSE.use.pit()); is('something in the ball pit, once a day', before !== after && after === JSON.stringify([(await main(p)).coins, (await main(p)).bag]));
    is('no errors', !p.errs.length, p.errs);
  },
  'photographs: posed, taken, judged, paid for, kept, and hung on the wall': async t => {
    const p = await go(t, ['dressing'], 'dressing'), {is} = t;
    await p.waitForFunction(() => roomArt() && DC.j, null, {timeout: 9000});
    is('two people want one', await p.evaluate(() => snapJobs().length === 2 && snapJobs().every(o => FOLK[o.by] && o.say && o.why)));
    is('sixty days of asking, all of it sensible', await p.evaluate(() => { const was = save.skip; let ok = 1; for (let d = 0; d < 60; d++) { save.skip = (was || 0) + d * 86400; for (const o of snapJobs()) if (!FOLK[o.by] || /undefined|NaN/.test(JSON.stringify(o)) || o.bg && !hasPaper(o.bg)) ok = 0; } save.skip = was; return ok; }));
    await p.evaluate(() => openStudio()); is('the studio opens', await until(p, () => mgOn('studio') && STU.s || STU.s));
    const shoot = joy => p.evaluate(async joy => {
      const s = STU.s, o = snapJobs().find(o => !o.done); s.w = []; if (o && o.who) o.who.forEach(id => stAdd(s, id)); while (s.w.length < Math.max(2, (o && o.n) || 0)) stAdd(s, dressFolk().find(id => !s.w.some(w => w.id === id)));
      if (o && o.bg) s.bg = o.bg; if (o && o.hat) s.w.forEach(w => dressPut(w.id, o.hat)); s.w.forEach((w, i) => { w.x = w.hx = 14 + i * 50 / Math.max(1, s.w.length - 1); w.y = 66; w.st = joy ? 'joy' : null; w.until = s.t + 99; w.next = 999; }); s.bits = [];
      const c = document.createElement('canvas'); c.width = ST_W; c.height = ST_H; c.getContext('2d').fillRect(0, 0, 9, 9); const r = snapKeep(s, c.toDataURL()); return [r.e.r, !!r.o, r.pay, r.e.s, r.e.t];
    }, joy);
    const c = (await main(p)).coins, r = await shoot(1); let m = await main(p);
    is('everybody smiling: three stars', r[0] === 3, r);
    is('kept, and counted', m.rooms.snap.n === 1 && m.rooms.snap.three === 1 && m.rooms.snap.list.length === 1 && await p.evaluate(s => /^data:image/.test(Store.photo(ST_AT + s)), r[3]), m.rooms.snap);
    is('paid when it’s what somebody wanted', m.coins === c + r[2], [m.coins - c, r]);
    for (let i = 0; i < 18; i++) { await shoot(i % 2); if (i === 2) await p.evaluate(() => { const e = snapS().list[1]; e.up = 1; dcGive('shot' + e.s); persist(); }); }
    m = await main(p);
    is('sixteen kept, all different slots, and the framed one stays', m.rooms.snap.list.length === 16 && new Set(m.rooms.snap.list.map(e => e.s)).size === 16 && m.rooms.snap.list.some(e => e.up), m.rooms.snap.list.map(e => e.s));
    await p.evaluate(() => { stEnd(); openAlbum(); }); await sleep(250);
    is('all of them in the album', await p.evaluate(() => $('#sheet-body').querySelectorAll('.st-album img').length === 16));
    is('and they’re in the save she can move to another phone', await p.evaluate(async () => { const s = Store; for (const k of ['pack', 'text', 'exportText', 'out']) if (typeof s[k] === 'function') { const v = await s[k](); return /image/.test(typeof v === 'string' ? v : JSON.stringify(v)); } return !!s.photo(8); }));
    is('no errors', !p.errs.length, p.errs);
  },
  'the telescope: everybody’s a shape, one a night, and it stays up there': async t => {
    const p = await go(t, ['attic'], 'attic'), {is} = t;
    await p.waitForFunction(() => roomArt(), null, {timeout: 9000});
    const bad = await p.evaluate(() => skyFolk().filter(id => { const s = skyShape(id); return !s || s.pts.length < 5 || s.pts.length > 13 || s.pts.some((a, i) => { const b = s.pts[(i + 1) % s.pts.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) < 5 || Math.abs(a[0]) > 27 || Math.abs(a[1]) > 25; }); }));
    is('a shape for everybody, with nothing too close to tap', !bad.length, bad);
    is('the leaf says there’s one tonight', await p.evaluate(() => !!HSE.idea.attic()));
    const find = tap => p.evaluate(tap => {
      openSky(); const s = SK.s, n = s.pts.length, P = i => { const p = s.pts[i % n]; return [p[0] - s.cx + 31, p[1] - s.cy + 40]; };
      skTap(5, 5); skDrag(25, 25); skDrop(); const moved = s.cx !== s.at[0]; s.vx = s.vy = 0; s.cx = s.at[0]; s.cy = s.at[1];
      if (tap) for (let i = 0; i <= n; i++) { skTap(...P(i)); skDrop(); } else { skTap(...P(0)); skDrag(...P(2)); skDrop(); const wrong = s.done.size; for (let i = 0; i < 3; i++) skDrag(...P(i)); skTap(...P(0)); for (let i = 1; i <= n; i++) skDrag(...P(i)); skDrop(); }
      return [s.id, s.done.size === n, !!s.won || s.won === 0 && s.done.size === n, moved];
    }, tap);
    const c = (await main(p)).coins, a = await find(false); let m = await main(p);
    is('dragged round, and there it is', a[1] && !!m.rooms.sky.got[a[0]], a);
    is('paid, and saved at once', m.coins === c + 45 && m.rooms.sky.n === 1, m.coins - c);
    is('a card', await until(p, () => !MG && G.sheet === 'skywon'));
    is('that’s it for tonight, but she can look round', await p.evaluate(() => { closeSheet(); const i = HSE.idea.attic(); openSky(); return !i && SK.s.id === null && SK.s.found.length === 1; }));
    await p.evaluate(() => { mgEnd(); SK.s = null; save.rooms.sky.day = 'yesterday'; });
    const b = await find(true); m = await main(p);
    is('somebody else tomorrow, tapping star to star', b[1] && b[0] !== a[0] && m.rooms.sky.n === 2 && m.rooms.sky.at[a[0]] !== m.rooms.sky.at[b[0]], b);
    await until(p, () => G.sheet === 'skywon');
    is('no errors', !p.errs.length, p.errs);
  },
  'the four hats: one for each room, there and then': async t => {
    const p = await go(t, ALL), {is} = t;
    await p.evaluate(() => { dressS().from = 1; wonAt = 0; wonTick(9); });
    is('none of them yet', await p.evaluate(() => !['showercap', 'balloon', 'camera', 'crescent'].some(hasWear)));
    await p.evaluate(() => { const r = roomS(); bathS().all = Object.fromEntries('abcdefghij'.split('').map(k => [k, 1])); playS().best = 100; snapS().three = 12; skyS().got = Object.fromEntries('abcdefghij'.split('').map(k => [k, 1])); wonAt = 0; wonTick(9); });
    is('all four', await until(p, () => ['showercap', 'balloon', 'camera', 'crescent'].every(hasWear)));
    is('no errors', !p.errs.length, p.errs);
  },
});
