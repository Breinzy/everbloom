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
// ------------------------------------------------------------------ the fox
const fox = async ({ctx, url}) => {
  const s = JSON.parse(LATE[KEY]); s.zone = 'whisperwood'; s.rescued = []; delete s.seen; if (s.rx) delete s.rx.fox;
  await seed(ctx, url, JSON.stringify(s)); const p = await open(ctx, url); await ready(p); await till(p, () => save && !G.fade, null, 20);
  await p.evaluate(() => { leafTick = () => {}; famTick = () => {}; LEAF.due = 1e9; if (G.dmCard) dmClose(); }); await sleep(600);
  await p.evaluate(() => foxGame()); await till(p, () => mgOn('fox') && CU.on, null, 20); await sleep(800);
  p.crumb = async (c, r) => { await tap(p, ...await p.evaluate(([c, r]) => { const [x, y] = ftXY(c, r); return [x, y - 4]; }, [c, r])); await sleep(100); await till(p, () => !ftBusy(FTS()) || FTS().ending); };
  p.st = () => p.evaluate(() => ({at: FTS().at, open: FTS().open, bush: FTS().bush, lit: FTS().lit, miss: MG.misses}));
  return p;
};
list['the fox: from every bush there’s a way on, without going back through the log'] = async t => {
  const {is} = t, p = await fox(t);
  const r = await p.evaluate(() => {
    const nb = ([[c, r], o], log) => [[0, 1], [-1, 0], [1, 0], [0, -1]].map(([x, y]) => [c + x, r + y]).filter(n => !'Lrt'.includes(ftAt(...n)) && (log || ftAt(...n) !== 'S')).map(n => [n, ftCover(...n) ? 0 : o + 1]).filter(n => n[1] <= FT_DARE);
    const far = (from, log) => { const q = [[from, 0]], seen = new Set([from + '']); while (q.length) { const [s, d] = q.shift(); if (ftAt(...s[0]) === 'G') return d; for (const n of nb(s, log)) if (!seen.has(n + '')) { seen.add(n + ''); q.push([n, d + 1]); } } return null; };
    const all = [[FT_START, 0]], seen = new Set([all[0] + '']); for (const s of all) for (const n of nb(s, true)) if (!seen.has(n + '') && ftAt(...n[0]) !== 'G') { seen.add(n + ''); all.push(n); }
    return {from: far(all[0], true), bushes: all.filter(s => ftAt(...s[0]) === 'B').map(s => [s[0].join(), far(s, false)])};
  });
  is('every one of them', r.bushes.length > 6 && r.bushes.every(b => b[1] !== null), r.bushes); is('and it’s still a walk', r.from >= 12, r.from);
};
list['the fox: she goes right first, and it’s home'] = async t => {
  const {is} = t, p = await fox(t);
  for (const c of [[3, 1], [4, 1], [5, 1]]) await p.crumb(...c); is('in the bush on the right', '' + (await p.st()).bush === '5,1', await p.st());
  await p.crumb(4, 1); await p.crumb(3, 1); await p.crumb(4, 1); is('one step too many: back to its bush', '' + (await p.st()).at === '5,1', await p.st());
  for (const c of [[4, 1], [4, 2]]) await p.crumb(...c); await p.crumb(4, 3); is('down to the next one', '' + (await p.st()).bush === '4,3', await p.st());
  await p.crumb(4, 2); await p.crumb(4, 1); await p.crumb(5, 1);
  for (const c of [[4, 1], [4, 2], [4, 3], [5, 3], [5, 4], [5, 5], [4, 5], [4, 6], [3, 6], [2, 6]]) await p.crumb(...c); await p.crumb(1, 6);
  await till(p, () => rescued('fox')); is('home', true); is('no errors', !p.errs.length, p.errs);
};
list['the fox: too far from a bush, and the words and the light say how to get back'] = async t => {
  const {is} = t, p = await fox(t);
  await p.crumb(3, 1); await p.crumb(4, 1); await p.crumb(5, 1); await p.crumb(4, 1); await p.crumb(4, 2); await p.crumb(4, 3); await p.crumb(3, 3); await p.crumb(2, 3); let s = await p.st();
  await p.crumb(1, 3); s = await p.st(); if (s.open === 2 && !(await p.evaluate(() => ftNext(FTS().at, FTS().open)))) { is('its bush gleams', '' + s.lit === '' + s.bush, s); is('and it says so', /Tap its last one/.test(await words(p)), await words(p)); }
  const b = await p.evaluate(() => { const st = FTS(); st.at = [5, 6]; st.open = 2; st.bush = [4, 5]; ftLight(st); return [st.lit, CU.how]; }); is('with no bush in reach, it gleams', '' + b[0] === '4,5' && /last one/.test(b[1]), b);
  await p.crumb(4, 5); s = await p.st(); is('one tap, and it’s back', '' + s.at === '4,5' && s.open === 0 && s.miss === 0, s); is('and the words go back', !/last one/.test(await words(p)), await words(p)); is('no errors', !p.errs.length, p.errs);
};
run(list, 3);
