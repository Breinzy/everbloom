// The joystick: it's set down where the finger is, and it stays there. Only the knob moves.
//   node tests/stick.js [part of a check's name]        with real touches
const {run, open, ready, seed, sleep, LATE, KEY} = require('./lib');
// a finger, as the phone sends it
const finger = async (ctx, p) => { const c = await ctx.newCDPSession(p), t = (type, x, y) => c.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y, id: 1}]});
  return {down: (x, y) => t('touchStart', x, y), up: () => t('touchEnd'), async to(x0, y0, x, y, n = 14) { for (let i = 1; i <= n; i++) { await t('touchMove', x0 + (x - x0) * i / n, y0 + (y - y0) * i / n); await sleep(16); } }}; };
// out on the grass with nobody talking
const morning = () => JSON.stringify({...JSON.parse(LATE[KEY]), clock: new Date().setHours(10, 0, 0, 0)});     // (ten o'clock wherever this is run: at three in the morning she'd be put to bed)
const field = async ({ctx, url}, away) => { await seed(ctx, url, morning()); const p = await open(ctx, url); await ready(p);
  await p.evaluate(away => { if (!away) AW.since = null; LEAF.due = 1e9; leafTick = () => {}; closeSheet(); $('#dm').classList.add('hide'); G.dmCard = null; enterZone('meadow', 'start'); }, !!away); await p.waitForFunction(() => G.zone === 'meadow' && !G.fade && roamFree(), null, {timeout: 9000}); await sleep(300);
  // the roomiest spot, so there's a way to go in every direction
  await p.evaluate(() => { let best = [0]; for (let x = 60; x < GW * C - 60; x += 12) for (let y = 90; y < GH * C - 60; y += 12) { [witch.x, witch.y] = [x, y]; if (!cellFree(Math.floor(x / C), Math.floor(y / C))) continue; const r = Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const t = clearAhead(a, b, 120); return t ? Math.hypot(t[0] - x, t[1] - y) : 0; })); if (r > best[0]) best = [r, x, y]; } [, witch.x, witch.y] = best; witch.path = []; }); await sleep(500);
  return p; };
const look = p => p.evaluate(() => { const r = document.querySelector('#stick .ring').getBoundingClientRect(), k = document.querySelector('#stick .knob').getBoundingClientRect(), c = r => [r.x + r.width / 2, r.y + r.height / 2], a = c(r), b = c(k); return {on: !document.querySelector('#stick').classList.contains('hide'), ring: a, off: [b[0] - a[0], b[1] - a[1]], her: [witch.x, witch.y], run: witch.run, live: !!(STICK.p && STICK.p.live)}; });
const near = (a, b, d = 1) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= d;
const list = {
  'it stays where it was set down, however far the finger goes': async t => {
    const {ctx, is} = t, p = await field(t), f = await finger(ctx, p); await f.down(150, 560); await sleep(400);
    const a = await look(p); is('under her finger', a.on && a.live && near(a.ring, [150, 560]), a); let from = [150, 560];
    for (const [x, y] of [[330, 560], [330, 300], [60, 300], [20, 780], [370, 800], [165, 570]]) { await f.to(...from, x, y); from = [x, y]; const s = await look(p); is(`still there, finger at ${x},${y}`, s.on && near(s.ring, a.ring, .01), s.ring);
      const d = Math.hypot(x - 150, y - 560), l = Math.hypot(...s.off); is('knob towards the finger, no further than the rim', l <= 38.5 && near(s.off, [(x - 150) * Math.min(1, 38 / d), (y - 560) * Math.min(1, 38 / d)]), s.off); }
    await f.up(); await sleep(350); is('gone when let go', !(await look(p)).on);
  },
  'started with a drag, it’s set down where the finger first touched': async t => {
    const {ctx, is} = t, p = await field(t), f = await finger(ctx, p); await f.down(200, 500); await f.to(200, 500, 290, 500, 6); const s = await look(p); is('at the first touch', s.on && near(s.ring, [200, 500]), s.ring); is('knob at the rim', near(s.off, [38, 0]), s.off); await f.up();
  },
  'she goes the way it’s pushed, runs at the rim, and turns when it’s pulled back past the middle': async t => {
    const {ctx, is} = t, p = await field(t), f = await finger(ctx, p); await f.down(195, 560); await sleep(300); let a = (await look(p)).her;
    await f.to(195, 560, 217, 560, 4); await sleep(500); let s = await look(p); is('right, walking', s.her[0] - a[0] > 8 && Math.abs(s.her[1] - a[1]) < 6 && !s.run, [a, s]); a = s.her;
    await f.to(217, 560, 300, 560, 6); await sleep(400); s = await look(p); is('running', s.run && s.her[0] > a[0], [a, s]);
    await f.to(300, 560, 150, 560, 10); await sleep(150); a = (await look(p)).her; await sleep(500); s = await look(p); is('back to the left', s.her[0] - a[0] < -12, [a, s.her]); a = s.her;
    await f.to(150, 560, 195, 560, 4); await sleep(700); a = (await look(p)).her; await sleep(400); s = await look(p); is('stops with the thumb in the middle', near(s.her, a), [a, s.her]); await f.up();
    await sleep(300); await f.down(100, 600); await p.waitForFunction(() => STICK.p && STICK.p.live, null, {timeout: 2000}).catch(() => {}); s = await look(p); is('next time, wherever she touches next', near(s.ring, [100, 600]) && near(s.off, [0, 0]), s); await f.up();
  },
  'started right down by the buttons, or in between two of them, it still steers': async t => {
    const {ctx, is} = t, p = await field(t), f = await finger(ctx, p), B = await p.evaluate(() => [...document.querySelectorAll('#bar .round')].map(e => e.getBoundingClientRect()).filter(r => r.width).map(r => [r.left, r.top, r.right, r.bottom]).sort((a, b) => a[0] - b[0]));
    const top = Math.min(...B.map(b => b[1])), gaps = B.slice(1).map((b, i) => [(B[i][2] + b[0]) / 2, b[0] - B[i][2]]).filter(g => g[1] > 8); is('there are buttons', B.length >= 4, B);
    for (const [x, y] of [[195, top - 24], [40, top - 24], [350, top - 24],      // (any nearer, and the phone takes it for the button)
      ...(gaps.length ? [[gaps[0][0], top + 20]] : [])]) {
      const a = (await look(p)).her, up = await p.evaluate(() => { const c = clearAhead(0, -1, 40); return !!c && witch.y - c[1] > 14; });      // (there's room to go up: she may have walked up to a fence by now)
      await f.down(x, y); await f.to(x, y, x, y - 90, 6); await sleep(450); const s = await look(p); await f.up(); await sleep(350);
      is(`from ${Math.round(x)},${Math.round(y)}`, s.on && s.live && (!up || a[1] - s.her[1] > 8), [a, s]); is('no button pressed', await p.evaluate(() => !sheetOpen() && !uiOn('#map') && !G.dmCard && !uiOn('#pawmenu')));
    }
  },
  'a bird’s first feather comes down while she’s steering: she keeps steering, and the card comes when she lets go': async t => {
    const {ctx, is} = t, p = await field(t), f = await finger(ctx, p), had = await p.evaluate(() => { WL.falls = []; WL.birds = []; delete forageSave().ever.feather; return save.bag.feather || 0; });
    await f.down(195, 560); await f.to(195, 560, 215, 560, 4); await p.evaluate(() => { WL.falls = []; lfFall('feather', witch.x, witch.y - 12, witch.y); }); is('it’s hers already', await p.evaluate(() => save.bag.feather) === had + 1);
    for (let n = 0; n < 5; n++) { await f.to(n % 2 ? 175 : 215, 560, n % 2 ? 215 : 175, 560, 6); await sleep(500); } const s = await look(p); is('still steering, and it’s down', s.on && s.live && await p.evaluate(() => !uiOn('#loot') && WL.falls.some(f => f.down)), s);
    await f.up(); await p.waitForFunction(() => uiOn('#loot'), null, {timeout: 5000}); is('and then the card', /Feather/.test(await p.evaluate(() => $('#loot').innerText)));
    await p.evaluate(() => closeLoot(true)); await sleep(300); is('just the one', await p.evaluate(() => save.bag.feather) === had + 1);
  },
  'nothing opens over her while she’s steering: it waits till she lets go': async t => {
    const {ctx, is} = t, p = await field(t, true), f = await finger(ctx, p); await f.down(195, 560); await sleep(300); await p.evaluate(() => { AW.since = realNow() - 9e7; AW.day = 'x'; awAcc = 0; });
    await f.to(195, 560, 215, 560, 4); await sleep(1500); await f.to(215, 560, 195, 560, 4); await sleep(2500); const s = await look(p); is('still steering', s.on && s.live && !(await p.evaluate(() => sheetOpen())), s);
    await f.up(); await p.waitForFunction(() => sheetOpen(), null, {timeout: 5000}); is('and then the news', /While you were away/.test(await p.evaluate(() => $('#sheet').innerText)));
  },
};
run(list, 4);
