// The pictures the phone shows for the app: what's on the screen while it opens (one for
// every size of iPhone), and two of the game for the card Android shows. Run after the
// title art or the opening screen changes, from the repo:  node tools/app/pictures.js
const {serve, seed, open, ready, sleep} = require('../../tests/lib'), {chromium} = require('playwright'), path = require('path');
const OUT = path.join(__dirname, '..', '..', 'game', 'app');
const PHONES = [[375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3], [390, 844, 3], [393, 852, 3], [402, 874, 3], [420, 912, 3], [428, 926, 3], [430, 932, 3], [440, 956, 3]];
(async () => {
  const b = await chromium.launch(), s = await serve();
  const left = process.argv[2] === 'shots' ? [] : PHONES.slice();
  // two of the game: Bramblebrook in the morning, and the fox's rescue
  const shot = (async () => {
    const c = await b.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 2, hasTouch: true}); await seed(c, s.url);
    const p = await open(c, s.url + 'zone/', () => { const R = Date, off = new R('2027-05-08T10:00:00').getTime() - R.now(); window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + off); } static now() { return R.now() + off; } }; }); await ready(p);
    await p.evaluate(() => { LEAF.due = 1e9; leafTick = () => {}; persist = () => {}; toast = () => {}; G.clock = new Date(G.clock).setHours(10, 0, 0, 0); closeSheet(); travel({to: 'town', entry: 'start'}); }); await sleep(3500);
    await p.evaluate(() => { closeSheet(); for (const e of ['#toast', '#area', '#title', '#leafnote', '#goal', '#tip', '#hintbar', '#bubble', '#dm', '#gift']) $(e).style.visibility = 'hidden'; }); await sleep(2500);
    await p.screenshot({path: path.join(OUT, 'shot-1.png')});
    await p.evaluate(() => { save.rescued = []; travel({to: 'whisperwood', entry: 'start'}); }); await sleep(2200);
    await p.evaluate(() => foxGame()); await sleep(1800);
    await p.screenshot({path: path.join(OUT, 'shot-2.png')}); await c.close();
  })();
  await shot; await Promise.all([0, 1, 2].map(async () => {
    while (left.length) {
      const [w, h, k] = left.shift(), c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: k}), p = await c.newPage();
      await p.route('**/zones/**', () => {});                                 // it never finishes opening
      await p.goto(s.url + 'zone/', {waitUntil: 'commit'}); await p.waitForFunction(() => document.fonts.status === 'loaded' && document.querySelector('#ld-art')?.complete && document.querySelector('#stage').style.transform, null, {timeout: 20000});
      await p.addStyleTag({content: '#ld-foot > * { visibility: hidden !important; } #loading .stars, #loading .flies { display: none; }'}); await sleep(300);
      await p.screenshot({path: path.join(OUT, `launch-${w * k}x${h * k}.png`)}); await c.close();
    }
  }));
  await b.close(); s.close(); process.exit();
})();
