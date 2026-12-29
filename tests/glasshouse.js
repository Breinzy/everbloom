// The Butterfly House: catching bugs and keeping them, the house on the ranch, everybody who lives
// in it, jars for the cabin, and the harder bugs and fish with hours of their own.
//   node tests/glasshouse.js [part of a name]
const {run, start, ready, sleep, main} = require('./lib');
const go = async (t, more = {}, zone = 'home', opts = {}) => {
  const p = await start(t, ['fox', 'bunny', 'hedgehog', 'fawn'], zone, {knows: 1, ...opts});
  await p.waitForFunction(() => BH.j && WL.img && DC.j, null, {timeout: 9000});
  await p.evaluate(more => { LEAF.due = 1e9; G.lessonsOff = 1; Object.assign(save, more); mailOf().read.push('wear'); }, more);
  return p;
};
const inside = (p, kept) => p.evaluate(async kept => { if (kept) { lifeS().kept = kept; for (const k in kept) lifeS().bugs[k] = lifeS().bugs[k] || 1; } enterZone('glasshouse', 'door'); }, kept)
  .then(() => p.waitForFunction(() => G.zone === 'glasshouse' && !G.fade && BH.of === solid, null, {timeout: 9000}));

run({
  'a catch is hers to keep, or to let go': async t => {
    const p = await go(t, {}, 'meadow'), {is} = t;
    const card = async id => { await p.evaluate(id => { const b = lfBug(id, witch.x + 10, witch.y); b.held = true; bugCard(b); }, id); await sleep(120); };
    await card('peacock');
    is('a card with both on it', await p.evaluate(() => uiOn('#bug') && /Keep it/.test($('#bug').innerText) && /go/.test($('#bug-go').innerText)));
    const c0 = (await main(p)).coins;
    await p.evaluate(() => $('#bug-keep').click());
    is('kept, paid for once, and saved', await p.evaluate(() => keptIn('peacock')) === 1 && (await main(p)).life.kept.peacock === 1 && (await main(p)).coins === c0, await p.evaluate(() => JSON.stringify(lifeS())));
    is('and it says where it’s gone', await p.waitForFunction(() => /Butterfly House/.test($('#toast').innerText), null, {timeout: 4000}).then(() => 1, () => 0));
    await card('peacock'); await p.evaluate(() => $('#bug-go').click());
    is('let go: counted, not kept', await p.evaluate(() => [lifeS().bugs.peacock, keptIn('peacock')].join()) === '2,1');
    await card('snail'); await p.evaluate(() => { $('#bug-keep').click(); $('#bug-keep').click(); });
    is('tapped twice, kept once', await p.evaluate(() => keptIn('snail')) === 1);
    is('no errors', !p.errs.length, p.errs);
  },
  'a game from before: everybody’s already there, and a letter to say so': async t => {
    const p = await go(t, {life: {bugs: {cabbage: 4, snail: 1, firefly: 2}, paid: {}, told: 1}}), {is} = t;
    await p.evaluate(() => { mailOf().box = []; });
    await p.waitForFunction(() => mailOf().box.includes('glass'), null, {timeout: 9000});
    is('one of each', await p.evaluate(() => JSON.stringify(lifeS().kept)) === '{"cabbage":1,"snail":1,"firefly":1}');
    await p.evaluate(() => { mailOf().box = []; mailOf().read.push('glass'); glassMailAt = 0; });
    await sleep(700);
    is('and only the once', !(await p.evaluate(() => mailOf().box.includes('glass'))));
  },
  'and nothing of the sort in a new game': async t => {
    const p = await go(t), {is} = t;
    await p.evaluate(() => { mailOf().box = []; glassMailAt = 0; }); await sleep(900);
    is('no letter', await p.evaluate(() => !mailOf().box.includes('glass') && !lifeS().moved && !keptAll()));
    is('the house is there from the start', await p.evaluate(() => props.some(p => p.glass) && !!Z.spots.find(s => s.id === 'bughouse')));
  },
  'in by the door, out by the door, and straight back in after closing the game': async t => {
    const p = await go(t), {is} = t;
    await p.evaluate(() => { [witch.x, witch.y] = nearestFree(GH_DOOR[0], GH_DOOR[1] + 40); witch.path = []; const s = Z.spots.find(s => s.id === 'bughouse'); tapWorld(s.at[0], s.at[1]); });
    await p.waitForFunction(() => G.zone === 'glasshouse' && !G.fade, null, {timeout: 9000});
    is('stood on the mat, on open ground', await p.evaluate(() => free(witch.x, witch.y)));
    is('Go home works, and the map knows where she is', await p.evaluate(() => atHome() && placeHere(MAP_PLACES.find(m => m.zone === 'home'))));
    const reach = await p.evaluate(() => Z.spots.filter(s => s.stand && !nearestFree(...s.stand)).map(s => s.id));
    is('she can get to everything', !reach.length, reach);
    await p.reload(); await ready(p); await p.waitForFunction(() => G.zone === 'glasshouse');
    await p.evaluate(() => { G.lessonsOff = 1; const [x0, y0, x1, y1] = Z.exits[0].box; tapWorld((x0 + x1) / 2, (y0 + y1) / 2); });
    is('out again', await p.waitForFunction(() => G.zone === 'home' && !G.fade, null, {timeout: 9000}).then(() => 1, () => 0));
    is('on the doorstep', await p.evaluate(() => Math.hypot(witch.x - GH_DOOR[0], witch.y - GH_DOOR[1]) < 40 && free(witch.x, witch.y)));
    is('no errors', !p.errs.length, p.errs);
  },
  'every kind at once: all in, all standing somewhere sensible, all drawn': async t => {
    const p = await go(t), {is} = t;
    await inside(p, await p.evaluate(() => Object.fromEntries(BUG_IDS.map(k => [k, 1]))));
    is('all forty', await p.evaluate(() => BUG_IDS.length === 40 && BH.bugs.length === 40), await p.evaluate(() => BH.bugs.length));
    const bad = await p.evaluate(() => { const out = []; for (const id of BUG_IDS) for (const n of [id + '0', 'b_' + id]) if (!WL.j[n] && !(id === 'firefly')) out.push(n); for (const id of BUG_IDS) { if (!DCP[jarOf(id)]) out.push('no jar: ' + id); else if (!DC.j['d_' + jarOf(id)] && !DC.j['d_' + jarOf(id) + '0']) out.push('no picture of a jar: ' + id); if (!iconSize('bug_' + id)) out.push('no icon ' + id); if (!bugWhen(BUGS[id]) || /undefined/.test(bugWhen(BUGS[id]))) out.push('when? ' + id); } return out; });
    is('a picture for everything', !bad.length, bad);
    await p.evaluate(() => { for (let i = 0; i < 900; i++) { G.t += .05; glassTick(.05); } });
    const lost = await p.evaluate(() => BH.bugs.filter(b => !(b.x > 0 && b.x < 200 && b.y > 60 && b.y < 330) || isNaN(b.z)).map(b => [b.id, b.x | 0, b.y | 0]));
    is('forty-five seconds on, nobody’s got out', !lost.length, lost);
    is('no errors', !p.errs.length, p.errs);
  },
  'over to her hand, into a jar, onto a shelf, and tipped out again': async t => {
    const p = await go(t), {is} = t;
    await inside(p, {peacock: 2, stagbeetle: 1, dragonfly: 1});
    await p.evaluate(() => { const b = BH.bugs.find(b => b.id === 'peacock'); glassTap(b.x, b.y - b.z - 4); });
    is('its card', await p.waitForFunction(() => G.sheet === 'bugcard', null, {timeout: 12000}).then(() => 1, () => 0));
    await p.evaluate(() => { const b = $('#sheet-body [data-jar]'); b.click(); b.click(); });
    is('one in a jar, one still here', await p.evaluate(() => [dcS().own.jar_peacock, keptIn('peacock'), BH.bugs.filter(b => b.id === 'peacock').length].join()) === '1,1,1', await p.evaluate(() => JSON.stringify([dcS(), lifeS().kept, BH.bugs.map(b => b.id)])));
    is('and saved', (await main(p)).life.kept.peacock === 1);
    await p.evaluate(() => { const b = BH.bugs.find(b => b.id === 'stagbeetle'); glassTap(b.x, b.y - (b.up || 0) - 4); });
    is('she walks to the log for a beetle', await p.waitForFunction(() => G.sheet === 'bugcard' && /Stag/.test($('#sheet').innerText), null, {timeout: 12000}).then(() => 1, () => 0));
    await p.evaluate(() => { closeSheet(); openBugBook('peacock'); });
    is('the book says where they are', /1 in here, 1 in a jar/.test(await p.evaluate(() => $('#sheet-body').innerText)));
    await p.evaluate(() => $('#sheet-body [data-tip]').click());
    is('tipped out', await p.evaluate(() => [dcS().own.jar_peacock, keptIn('peacock')].join()) === ',2');
    is('no errors', !p.errs.length, p.errs);
  },
  'orange, and the bench': async t => {
    const p = await go(t), {is} = t;
    await inside(p, {peacock: 3, cabbage: 3, brimstone: 2, moonmoth: 1});
    await p.evaluate(() => glassTea());
    is('round the dish', await p.waitForFunction(() => BH.bugs.filter(b => b.tea && b.st === 'rest').length >= 6, null, {timeout: 14000}).then(() => 1, () => 0));
    await p.evaluate(() => { G.t = BH.orange + 1; });
    await sleep(500);
    is('and off again after', await p.evaluate(() => !BH.bugs.some(b => b.tea)));
    await p.evaluate(() => glassSit());
    is('somebody lands on her', await p.waitForFunction(() => BH.bugs.some(b => b.lap && b.st === 'rest'), null, {timeout: 14000}).then(() => 1, () => 0));
    await p.evaluate(() => { const at = nearestFree(witch.x - 30, witch.y + 30); walkTo(at[0], at[1]); });
    is('and off when she gets up', await p.waitForFunction(() => !BH.sit && !BH.bugs.some(b => b.lap), null, {timeout: 9000}).then(() => 1, () => 0));
    is('no errors', !p.errs.length, p.errs);
  },
  'something she’d already put there moves out of the way': async t => {
    const p = await go(t, {decor: {own: {}, put: [{i: 'bench', x: 296, y: 420, z: 'home'}], from: 1}}), {is} = t;
    await p.evaluate(() => { save.decor.put[0].i = Object.keys(DCP).find(i => DCP[i].at !== 'in' && DCP[i].k === 'stand' && DCP[i].c); refreshHome(); });
    is('nothing of hers inside the wall, and nothing lost', await p.evaluate(() => { const s = dcS(), P = s.put.filter(q => !q.s); return P.length === 1 && !P.some(q => q.x > GH_BOX[0] && q.x < GH_BOX[2] && q.y > GH_BOX[1] + 9 && q.y < GH_BOX[3]); }), await p.evaluate(() => JSON.stringify(dcS())));
    is('no errors', !p.errs.length, p.errs);
  },
  'the harder ones come out when they say they do': async t => {
    const p = await go(t), {is} = t;
    const bad = await p.evaluate(() => {
      const out = [], about = id => { const hours = []; for (let h = 0; h < 24; h++) { const B = BUGS[id]; if (h >= B.h[0] && h < B.h[1] || h + 24 >= B.h[0] && h + 24 < B.h[1]) hours.push(h); } return hours; };
      for (const id of BUG_IDS) { if (!about(id).length) out.push('never: ' + id); if (!BUGS[id].tree && !Object.keys(BUGS[id].z).length) out.push('nowhere: ' + id); for (const z in BUGS[id].z) if (!zones[z]) out.push('no such place: ' + z); }
      for (const id of FISH_IDS) { const f = FISH[id]; if (!fishRects[id]) out.push('no picture: ' + id); if (f.weather && f.weather.some(w => !WEATHERS[w])) out.push('no such weather: ' + id); }
      for (const w of ['river', 'pond', 'lake', 'sea', 'isle']) for (const t of 'man') for (const s of ['sunny', 'cloudy', 'fog', 'rain', 'storm']) if (FISH_IDS.filter(i => FISH[i].water === w && FISH[i].times.includes(t) && (!FISH[i].weather || FISH[i].weather.includes(s))).length < 2) out.push(`hardly anything: ${w} ${t} ${s}`);
      if (about('scarab').join() !== '3,4,5,6' || about('emperor').join() !== '11,12,13,14,15') out.push('hours');
      return out;
    });
    is('somewhere, some time, for every one', !bad.length, bad);
    await p.evaluate(() => { for (const k of BUG_IDS) lifeS().bugs[k] = 1; delete lifeS().bugs.atlas; openJournal('bugs', 'scarab'); });
    is('the journal’s page', /39 of 40/.test(await p.evaluate(() => $('#sheet-body').innerText)) && /Three to seven in the morning/.test(await p.evaluate(() => $('#sheet-body').innerText)), await p.evaluate(() => $('#sheet-body').innerText.slice(0, 300)));
    await p.evaluate(() => { closeSheet(); const b = lfBug('atlas', witch.x + 10, witch.y); b.held = true; bugCard(b); $('#bug-keep').click(); });
    is('and the last one gets her Nora’s golden beetle', await p.evaluate(() => (dcS().own.goldbug || 0)) === 1 && await p.waitForFunction(() => /golden beetle/.test($('#toast').innerText) && /Every last kind/.test($('#toast').innerText), null, {timeout: 6000}).then(() => 1, () => 0));
    is('no errors', !p.errs.length, p.errs);
  },
});
