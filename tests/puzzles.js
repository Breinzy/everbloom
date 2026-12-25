// The puzzles' help really helps: played with taps on the screen, doing just what the words say.
//   node tests/puzzles.js [part of a check's name]
const {run, seed, open, ready, sleep, LATE, KEY} = require('./lib');
const till = (p, f, a = null, secs = 12) => p.waitForFunction(f, a, {timeout: secs * 1000, polling: 60});
// a spot in the close-up, tapped
const tap = async (p, x, y) => { const [sx, sy] = await p.evaluate(([x, y]) => { const r = cuRect(), c = cv.getBoundingClientRect(); return [c.left + (r.x + x * r.k) / r.sx, c.top + (r.y + y * r.k) / r.sx]; }, [x, y]); await p.touchscreen.tap(sx, sy); await sleep(140); };
const words = p => p.evaluate(() => $('#cu-how').textContent);
const begin = async ({ctx, url, b}, size) => {
  if (size) ctx = await b.newContext({viewport: {width: size[0], height: size[1]}, hasTouch: true});
  const s = JSON.parse(LATE[KEY]); s.zone = 'meadow'; s.rescued = s.rescued.filter(k => k !== 'hedgehog'); delete s.seen; if (s.rx) delete s.rx.hedgehog;
  await seed(ctx, url, JSON.stringify(s)); const p = await open(ctx, url); await ready(p); await till(p, () => save && !G.fade, null, 20);
  await p.evaluate(() => { leafTick = () => {}; famTick = () => {}; LEAF.due = 1e9; if (G.dmCard) dmClose(); }); await sleep(600);
  await p.evaluate(() => hogGame()); await till(p, () => mgOn('hedgehog') && CU.on, null, 20); await sleep(900);
  p.leaf = async i => tap(p, ...await p.evaluate(i => [NS_PILE[i].x, NS_PILE[i].y], i)); p.gap = async g => tap(p, ...await p.evaluate(g => [NS_GAPS[g].x, NS_GAPS[g].y], g));
  p.at = i => p.evaluate(i => ({sel: NSS().sel, rot: NSS().rot[i], fits: nsFits(NS_PILE[i].g, NSS().rot[i]), show: NSS().show, in: NSS().in.size, miss: MG.misses}), i);
  return p;
};
const list = {};
for (const size of [[375, 667], [390, 844]]) list[`the hedgehog, ${size.join(' by ')}: a third slip the wrong way round, and the help holds`] = async t => {
  const {is} = t, p = await begin(t, size), i = 1, g = await p.evaluate(() => NS_PILE[1].g);       // (one that starts a turn off)
  await p.leaf(i); let r = await p.at(i); is('picked up, not turned', r.sel === i && !r.fits, r);
  await p.gap(g); is('it says what’s wrong', /wrong way round! Tap it to turn it/.test(await words(p)), await words(p)); await p.gap(g); r = await p.at(i); is('two slips: no help yet', !r.show && !r.fits, r);
  await p.gap(g); r = await p.at(i); is('three: turned for her', r.show && r.fits, r); is('and the words say so', /That’s the way round! Tap the glowing space/.test(await words(p)), await words(p));
  await p.leaf(i); r = await p.at(i); is('tapped again, it stays put', r.sel === i && r.fits, r); await sleep(3400); is('the words stay too', /glowing space/.test(await words(p)), await words(p));
  await p.gap(g); r = await p.at(i); is('and in it goes', r.in === 1 && !r.show && r.miss === 0, r); await sleep(200); is('back to how it’s done', /Fit the leaves in/.test(await words(p)), await words(p));
  await p.leaf(3); const a = await p.at(3); await p.leaf(3); r = await p.at(3); is('the next one turns when it’s tapped', r.rot === (a.rot + 1) % 4, [a, r]); is('no errors', !p.errs.length, p.errs); await p.context().close();
};
list['the hedgehog: a third slip in the wrong gap'] = async t => {
  const {is} = t, p = await begin(t), i = 3, g = await p.evaluate(() => NS_PILE[3].g), no = await p.evaluate(g => NS_GAPS.findIndex((e, j) => j !== g && !NSS().in.has(j)), g);
  await p.leaf(i); await p.gap(no); is('it says so', /not its shape/.test(await words(p)), await words(p)); await p.gap(no); await p.gap(no);
  let r = await p.at(i); is('turned, and lit', r.show && r.fits, r); is('the words agree', /glowing space/.test(await words(p)), await words(p)); await p.gap(no); is('a fourth: still the same help', /glowing space/.test(await words(p)) && (await p.at(i)).fits);
  // another one instead: the help goes with it, and it doesn't turn away again
  await p.leaf(4); await p.leaf(4); r = await p.at(4); is('another leaf: turned for her too', r.sel === 4 && r.fits && r.show, r); await p.gap(await p.evaluate(() => NS_PILE[4].g)); is('in', (await p.at(4)).in === 1); is('no errors', !p.errs.length, p.errs);
};
list['the hedgehog: 21 taps, and it’s warm'] = async t => {
  const {is} = t, p = await begin(t); let n = 0; const off = await p.evaluate(() => NS_PILE.filter(q => !nsFits(q.g, q.r)).length); is('three are the right way round to begin with', off === 5, off);
  for (let i = 0; i < 8; i++) { await p.leaf(i); n++; while (!(await p.at(i)).fits && n < 60) { await p.leaf(i); n++; } if (i === 7) is('seven in, and kept', await p.evaluate(() => save.rx.hedgehog.in.length) === 7); await p.gap(await p.evaluate(i => NS_PILE[i].g, i)); n++; }
  is('taps', n === 21, n); is('home', await p.evaluate(() => rescued('hedgehog'))); is('no errors', !p.errs.length, p.errs);
};
list['the hedgehog: carried there with a finger, as before'] = async t => {
  const {is} = t, p = await begin(t);
  const drag = i => p.evaluate(i => { const q = NS_PILE[i], g = NS_GAPS[q.g]; nsTap(q.x, q.y); for (let k = 1; k <= 6; k++) nsDrag(q.x + (g.x - q.x) * k / 6, q.y + (g.y + 4 - q.y) * k / 6); nsDrop(g.x, g.y + 4); return NSS().in.has(q.g); }, i);
  is('one that fits', await drag(0)); await p.leaf(1); const a = await p.at(1); await p.leaf(1); const b = await p.at(1); is('one turn does it', !a.fits && b.fits, [a, b]);
  is('picked up again to carry: not turned by it', await drag(1)); is('no errors', !p.errs.length, p.errs);
};
run(list, 3);
