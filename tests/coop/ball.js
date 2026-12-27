// Fetch: one ball, one Yuuki, and the same throw on both phones.
//   node tests/coop/ball.js [part of a name]        on the pretend ranch
//   REAL=1 node tests/coop/ball.js                  on the real one here (supabase start)
const REAL = !!process.env.REAL, {run, sleep, lock, till, PATCHES} = REAL ? require('./reallib.js') : require('./lib.js');
const now = p => p.evaluate(() => ({ball: [BALL.x, BALL.y].map(Math.round), state: BALL.state, yu: [pup.x, pup.y].map(Math.round), run: !!EBShared.parts.dogs.run, w: EBShared.parts.world.ball, me: [witch.x, witch.y].map(Math.round)}));
const resting = p => till(p, () => !EBShared.parts.dogs.run && BALL.state === 'ground' && EBShared.parts.world.now() > (EBShared.parts.world.ball.end || 0) + 200, null, 20000);
const met = async (...l) => { for (const x of l) if (!await till(x.p, () => EBShared.parts.people.him.here)) throw new Error(x.uid + ' never saw the other'); };
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const stand = (p, x, y) => p.evaluate(([x, y]) => new Promise(ok => { if (!walkTo(x, y, ok)) ok(); }), [x, y]);
const chip = p => p.evaluate(() => { const e = document.querySelector('#ebchip'); return e && !e.classList.contains('hide') ? e.textContent : ''; });

run({
  'alone: there by the house from the start, and fetch works': async ({two, is}) => {
    const {her, alec} = await two(); await alec.p.close();
    is('he’s gone', await till(her.p, () => !EBShared.parts.people.him.here, null, 18000));
    is('it’s by Yuuki, near the door', await her.p.evaluate(() => Math.hypot(BALL.x - 297, BALL.y - 205) < 70 && Math.hypot(BALL.x - pup.x, BALL.y - pup.y) < 20));
    is('she’s told how', await till(her.p, () => /^Fetch$/.test(document.querySelector('#ebchip') ? document.querySelector('#ebchip').textContent : '')), await chip(her.p));
    await her.p.evaluate(() => EB.tap(BALL.x, BALL.y)); is('off it goes', await till(her.p, () => EBShared.parts.dogs.run && BALL.state === 'air', null, 6000));
    is('and she’s back', await resting(her.p)); const n = await now(her.p);
    is('with it at her feet', d(n.ball, n.me) < 32 && d(n.yu, n.ball) < 20, n); is('nothing of solo’s written', await her.p.evaluate(() => !save.tut || !save.tut.threw));
  },
  'there and back between them: the same throw, the same spot, on both': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec);
    await Promise.all([stand(her.p, 312, 236), stand(alec.p, 400, 262)]); await sleep(900);
    is('her chip says whose', /Bring it to Alec/.test(await chip(her.p)), await chip(her.p));
    for (const [a, b] of [[her, alec], [alec, her]]) {
      await a.p.evaluate(() => EB.tap(BALL.x, BALL.y));
      is(`${a.uid} throws, ${b.uid} sees it`, await till(b.p, () => !!EBShared.parts.dogs.run, null, 6000));
      const [r1, r2] = await Promise.all([resting(a.p), resting(b.p)]), [x, y] = [await now(a.p), await now(b.p)];
      is('over on both', r1 && r2); is('the same end to it', d(x.ball, y.ball) < 1 && d(x.yu, y.yu) < 1 && x.w.id === y.w.id, [x, y]); is(`at ${b.uid}’s feet`, d(y.ball, y.me) < 32 && x.w.to === b.uid, y);
      is('somewhere that’s been checked', PATCHES.some(p => p[0] === x.w.back[0] && p[1] === x.w.back[1]) && PATCHES.some(p => p[0] === x.w.land[0] && p[1] === x.w.land[1]), x.w);
      await stand(b.p, x.ball[0] - 10, x.ball[1] + 2); await sleep(300);
    }
  },
  'both throw at once: one throw': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec); const v = (await now(her.p)).w.v;
    const t = p => p.evaluate(v => EBShared.parts.world.act('throw', {id: crypto.randomUUID(), v, to: 'other', me: [320, 242], them: [345, 250]}), v);
    const r = await Promise.all([t(her.p), t(alec.p)]);
    is('one yes, one busy', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'busy').length === 1, r);
    await till(her.p, () => EBShared.parts.dogs.run); await till(alec.p, () => EBShared.parts.dogs.run);
    const [a, b] = await Promise.all([her, alec].map(x => x.p.evaluate(() => [EBShared.parts.world.ball.id, EBShared.parts.world.ball.v]))); is('the same one on both', a[0] === b[0] && a[1] === v + 1, [a, b]);
    // and a second tap while she's off after it does nothing but look
    await her.p.evaluate(() => EBShared.parts.dogs.toss('other')); await sleep(500); is('still that one', await her.p.evaluate(() => EBShared.parts.world.ball.v) === v + 1);
  },
  'asked for twice is the same throw, and nothing odd’s taken': async ({two, is}) => {
    const {her} = await two(), v = (await now(her.p)).w.v, id = crypto.randomUUID(), a = {kind: 'throw', id, v, to: 'me', me: [320, 242], them: null};
    for (const bad of [{...a, from: 'alec'}, {...a, land: [1, 1]}, {...a, end: 1}, {...a, me: [1e9, 0]}, {...a, me: 'x'}, {...a, id: ''}, {kind: 'throw'}, {kind: 'aim', id}, {kind: 'bump'}, {}]) { const r = await her.act(bad); is('refused: ' + JSON.stringify(bad).slice(0, 60), r.no === 'bad_request', r); }
    is('from across the ranch', (await her.act({...a, me: [800, 700]})).code === 'far');
    const r1 = await her.act(a), r2 = await her.act(a), r3 = await her.act({...a, id: crypto.randomUUID()});
    is('one throw', r1.ok && r2.ok && r2.again && JSON.stringify(r1.ball) === JSON.stringify(r2.ball) && r3.code === 'busy', [r1, r2, r3]);
    await sleep(Math.max(0, r1.ball.end - r1.ball.start) + 300); is('even once it’s over', (await her.act(a)).again === true);
  },
  'a phone locked halfway through: the other plays on, and it comes back to one ball, one Yuuki': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec); await Promise.all([stand(her.p, 312, 236), stand(alec.p, 400, 262)]); await sleep(500);
    await her.p.evaluate(() => EBShared.parts.dogs.toss('other')); await till(alec.p, () => EBShared.parts.dogs.run); await sleep(700);
    await lock(alec.p); is('hers finishes', await resting(her.p));
    await her.p.evaluate(() => EBShared.parts.dogs.call()); await sleep(200);
    await stand(her.p, ...(await now(her.p)).ball); await her.p.evaluate(() => EBShared.parts.dogs.toss('me')); await till(her.p, () => EBShared.parts.dogs.run); is('and she can throw it again', await resting(her.p));
    await lock(alec.p, false); is('his catches up', await till(alec.p, v => EBShared.parts.world.ball.v === v && !EBShared.parts.dogs.run && BALL.state === 'ground', (await now(her.p)).w.v, 9000));
    const [x, y] = [await now(her.p), await now(alec.p)]; is('to the same', d(x.ball, y.ball) < 1 && d(x.yu, y.yu) < 1, [x, y]);
  },
  'he’s gone, and the ball’s far off: the paw brings her, ball and all': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec);
    await alec.p.evaluate(() => { [witch.x, witch.y] = [470, 300]; witch.path = []; }); await sleep(600); await stand(her.p, 320, 242); await sleep(300);
    await her.p.evaluate(() => EBShared.parts.dogs.toss('other')); await till(her.p, () => EBShared.parts.dogs.run); await alec.p.close(); await resting(her.p);
    is('it’s over where he was', d((await now(her.p)).ball, [470, 300]) < 34, await now(her.p));
    await stand(her.p, 262, 232); await sleep(200); await her.p.evaluate(() => document.querySelector('#eb-call').click()); is('she’s coming', await till(her.p, () => EBShared.parts.dogs.run, null, 5000)); await resting(her.p);
    const n = await now(her.p); is('here', d(n.ball, n.me) < 34, n);
  },
  'coming in halfway: she’s already running, and ends in the same place': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec); await stand(her.p, 320, 242);
    await her.p.evaluate(() => EBShared.parts.dogs.toss('me')); await till(her.p, () => EBShared.parts.dogs.run); await alec.p.reload(); await alec.p.waitForFunction(() => window.EBShared && EBShared.ready && !EBShared.at, null, {timeout: 25000});
    await Promise.all([resting(her.p), resting(alec.p)]); const [x, y] = [await now(her.p), await now(alec.p)]; is('the same', d(x.ball, y.ball) < 1 && d(x.yu, y.yu) < 1, [x, y]);
  },
}, 2);
