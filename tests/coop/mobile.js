// On a phone, held either way: what a finger really lands on, how finely and how often it's
// painted, what's said, and nothing at all with the screen off.
//   node tests/coop/mobile.js [part of a name]        on the pretend ranch
//   REAL=1 node tests/coop/mobile.js                  on the real one here (supabase start)
// (How warm the phone gets, and whether it holds up for ten minutes, only a phone can say.)
const REAL = !!process.env.REAL, {run, sleep, inside, lock, till} = REAL ? require('./reallib.js') : require('./lib.js');
const id = () => crypto.randomUUID();
const act = async (x, kind, o = {}) => { const r = await x.act({kind, actionId: id(), ...o}); await x.p.evaluate(() => EBShared.parts.world.refresh()).catch(() => {}); return r; };
const put = (x, px, py) => x.p.evaluate(([a, b]) => { witch.x = a; witch.y = b; witch.path = []; EBShared.parts.people.say(true); }, [px, py]);
const met = async (a, b) => { for (const x of [a, b]) await till(x.p, () => EBShared.parts.people.him.here && EBShared.parts.people.him.a > .9); };
// a real finger on the glass, where that bit of the world is showing
const finger = async (x, wx, wy) => { const [sx, sy] = await x.p.evaluate(([a, b]) => { const r = cv.getBoundingClientRect(); return [r.left + (a - cam.x) / VW * r.width, r.top + (b - cam.y) / VH * r.height]; }, [wx, wy]); await x.p.touchscreen.tap(sx, sy); return [sx, sy]; };
const still = async x => { await sleep(300); return till(x.p, () => !witch.moving && Math.abs(camV.x) + Math.abs(camV.y) < .5, null, 9000); };
const chips = x => x.p.evaluate(() => document.querySelector('#ebchip').classList.contains('hide') ? [] : [...document.querySelectorAll('#ebchip button')].map(b => b.textContent));
const press = async (x, re) => { const b = await x.p.evaluate(s => { const e = [...document.querySelectorAll('#ebchip button, #sheet button, #eb-reel button')].find(b => new RegExp(s).test(b.textContent) && b.offsetWidth), r = e && e.getBoundingClientRect(); return r && [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; }, re.source); if (b) await x.p.touchscreen.tap(b[0], b[1]); return b; };
const paints = (x, ms) => x.p.evaluate(ms => new Promise(ok => { const f = frame; let n = 0; frame = dt => { n++; f(dt); }; setTimeout(() => { frame = f; ok(Math.round(n / ms * 10000) / 10); }, ms); }), ms);

const SIZES = {'held up, 393 by 852': [393, 852], 'on its side, 852 by 393': [852, 393], 'a small one, 375 by 667': [375, 667]}, tests = {};
for (const [k, [w, h]] of Object.entries(SIZES)) tests[`${k}: a finger on them, on the ball, on a bed, on the pond`] = async ({two, is}) => {
  const {her, alec, ranch} = await two(); for (const x of [her, alec]) await x.p.setViewportSize({width: w, height: h}); await met(her, alec);
  for (const x of [her, alec]) await till(x.p, h => Math.abs(cv.getBoundingClientRect().height - h) < 3, h, 3000);      // (a browser has its new size a moment before it tells the page)
  const c = await her.p.evaluate(() => ({cw: cv.width, ch: cv.height, css: [innerWidth, innerHeight], r: (r => [Math.round(r.width), Math.round(r.height)])(cv.getBoundingClientRect())}));
  is('one dot painted for each of the art’s: 422 down, whatever the glass', c.ch <= 428 && c.cw <= (w > h ? 680 : 240), c); is('and fills the glass, or as wide as it goes', Math.abs(c.r[1] - h) < 3 && (Math.abs(c.r[0] - w) < 3 || w > h), c);
  const big = w > h ? 18 : w < 390 ? 34 : 44;                                // (on its side it's all smaller, as solo's is)
 
  await put(her, 300, 262); await put(alec, 340, 262); await still(her); await till(her.p, () => Math.abs(EBShared.parts.people.him.x - 340) < 2); await sleep(700);
  for (const dy of [-44, -30]) { await finger(her, 340, 262 + dy); await sleep(250); is(`on him, ${-dy} up`, (await chips(her)).includes('Wave'), await chips(her)); const b = await press(her, /Wave/); is('a button big enough to hit', b && b[2] >= big && b[3] >= big, b); is('and it’s pressed', await till(alec.p, () => document.querySelector('#ebchip button') && /Wave back/.test(document.querySelector('#ebchip').textContent), null, 5000)); await sleep(300); }
  await put(alec, 480, 330); await sleep(900); const ball = await her.p.evaluate(() => [BALL.x, BALL.y]); await put(her, ball[0] - 34, ball[1] + 6); await still(her); await sleep(500); const v = await her.p.evaluate(() => EBShared.parts.world.ball.v); await finger(her, ball[0], ball[1] - 2); is('on the ball: it’s thrown', await till(her.p, v => EBShared.parts.world.ball.v > v || /Fetch/.test(document.querySelector('#ebchip').textContent), v, 6000), await her.p.evaluate(() => [BALL.x, BALL.y, BALL.state, witch.x, witch.y, document.querySelector('#ebchip').textContent]));
  // a ripe bed with the ball lying by it: the Fetch button keeps off
  await sleep(300); await till(her.p, () => !EBShared.parts.dogs.run && BALL.state === 'ground', null, 16000); const bed = await her.p.evaluate(() => { const b = Z.farm.beds[5].stand; return b; }); await put(her, 297, 266); await still(her); const [bx, by] = await her.p.evaluate(() => bedXY(5)); await finger(her, bx, by - 4); is('on a bed: picked', await till(her.p, () => !save.beds[5], null, 9000), await her.p.evaluate(() => [save.beds[5], witch.x, witch.y, document.querySelector('#ebchip').textContent, bedXY(5), sheetOpen()]));
  await ranch.give('strawberry', 3); await act(her, 'fund'); await act(her, 'unpack'); await put(her, 650, 535); await put(alec, 706, 535); await still(her); await sleep(600);
  await finger(her, 656, 511); is('on a cushion: down she sits', await till(her.p, () => witch.sit, null, 8000)); await still(her); await alec.p.evaluate(() => EBShared.parts.world.refresh()); await still(alec); await finger(alec, 692, 511); await till(alec.p, () => witch.sit, null, 8000); await still(alec);
  await finger(her, 672, 484); is('on the water: in goes the line', await till(her.p, () => EBShared.parts.fishing.me, null, 6000)); await finger(alec, 700, 486); is('and his', await till(alec.p, () => EBShared.parts.fishing.me, null, 6000)); is('two rods, both drawn', await till(her.p, () => EBShared.parts.fishing.theirs() && EBShared.parts.fishing.me, null, 6000));
  await till(her.p, () => EBShared.parts.fishing.me.s === 'bite', null, 12000); await finger(her, 672, 520); is('a bite: anywhere will do', await till(her.p, () => EBShared.parts.fishing.me.s === 'reel', null, 4000)); await sleep(500); const b = await press(her, /Reel it in/); is('the button’s on the glass', b && b[1] + b[3] / 2 < h && b[0] > 0, b); is('landed', await till(her.p, () => EBShared.parts.fishing.landed === 1, null, 8000), await her.p.evaluate(() => [EBShared.parts.fishing.me, document.querySelector('#eb-reel').className, EBShared.parts.world.live(), document.querySelector('#bubble').textContent]));
};
Object.assign(tests, {
  'nothing to tap is ever up in the corner, from the first picture on': async ({ctx, url, is}) => {
    // (the practice ranch: no other phone, no help from the test)
    const c = await ctx(), p = await c.newPage(); await p.addInitScript(() => { window.STRAY = []; const look = () => { const e = document.querySelector('#ebchip'); if (e && e.offsetWidth && !e.classList.contains('hide') && +getComputedStyle(e).opacity > .02) { const r = e.getBoundingClientRect(); if (r.top < 60) STRAY.push([Math.round(r.left), Math.round(r.top), e.textContent]); } requestAnimationFrame(look); }; requestAnimationFrame(look); });
    await p.goto(url + 'our-ranch.html'); is('in, with nobody signing in', await till(p, () => window.EBShared && EBShared.ready, null, 25000)); await till(p, () => /Fetch/.test(document.querySelector('#ebchip').textContent), null, 9000); await sleep(1500);
    is('never', await p.evaluate(() => STRAY.length === 0), await p.evaluate(() => STRAY.slice(0, 3))); is('and it says what it is', await till(p, () => /practice ranch/.test(document.querySelector('#bubble').textContent), null, 6000));
  },
  'painted thirty times a second walking, twelve standing, ten behind a card, and the switch turns it off': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec); await alec.p.evaluate(() => EBShared.parts.world.leave()); await alec.p.goto('about:blank'); await sleep(2500);
    await put(her, 240, 262); await still(her); await her.p.evaluate(() => { EBShared.parts.stage.unchip(); fx.puffs.length = fx.clouds.length = 0; }); await sleep(1500); const idle = await paints(her, 2500); is('standing', idle >= 9 && idle <= 14, idle);
    await her.p.evaluate(() => EB.tap(420, 268)); await sleep(500); const walk = await paints(her, 2000); is('walking', walk >= 24 && walk <= 32, walk); await still(her); await her.p.evaluate(() => EBShared.parts.stage.book()); await sleep(900); const card = await paints(her, 2000); is('behind a card', card >= 7 && card <= 11, card);
    is('the switch says so', await her.p.evaluate(() => { const e = document.querySelector('[data-set=saver]'); return e.checked && e.getAttribute('role') === 'switch' && !!e.closest('label').textContent.trim(); })); const was = await her.p.evaluate(() => cv.width); await her.p.evaluate(() => document.querySelector('[data-set=saver]').click()); is('off: finer', await till(her.p, w => cv.width > w * 1.8, was)); await her.p.evaluate(() => { document.querySelector('[data-set=saver]').click(); document.querySelector('[data-set=meter]').click(); closeSheet(); });
    is('the meter', await till(her.p, () => /\d+\/\d+ fps · p95 \d+ ms · [\d.]+ out [\d.]+ in/.test(document.querySelector('#eb-meter').textContent)), await her.p.evaluate(() => document.querySelector('#eb-meter').textContent)); is('nobody’s finger’s on it', await her.p.evaluate(() => getComputedStyle(document.querySelector('#eb-meter')).pointerEvents === 'none')); await her.p.reload(); await inside(her.p); is('remembered', await her.p.evaluate(() => EBShared.device.meter && EBShared.device.saver));
  },
  'ten times off and on: one of each of them, and no more said for it': async ({two, is}) => {
    const {her, alec} = await two(); await met(her, alec); const count = () => alec.p.evaluate(() => JSON.stringify(EBShared.net.count())), was = await count();
    for (let i = 0; i < 10; i++) { await lock(alec.p); await sleep(REAL ? 350 : 200); await lock(alec.p, false); await sleep(REAL ? 700 : 300); }
    is('back', await till(her.p, () => EBShared.parts.people.him.here, null, 12000) && await till(alec.p, () => EBShared.parts.people.him.here && EBShared.parts.world.live(), null, 12000)); is('as many lines as before', await till(alec.p, w => JSON.stringify(EBShared.net.count()) === w, was), [was, await count()]);
    const n = await alec.p.evaluate(() => EBShared.parts.people.sent); await alec.p.evaluate(() => EB.tap(420, 262)); await sleep(3000); const m = await alec.p.evaluate(() => EBShared.parts.people.sent) - n; is('six a second, walking', m <= 21, m); is('one walk, seen once', await her.p.evaluate(() => EBShared.parts.people.him.here));
    await lock(alec.p); await sleep(400); const a = await alec.p.evaluate(() => [EBShared.parts.people.sent, EBShared.parts.world.polls]); await sleep(4000); is('off: nothing said, nothing asked', JSON.stringify(await alec.p.evaluate(() => [EBShared.parts.people.sent, EBShared.parts.world.polls])) === JSON.stringify(a), a);
  },
});
if (REAL) delete tests['nothing to tap is ever up in the corner, from the first picture on'];      // (that one's about the practice ranch)
run(tests);
