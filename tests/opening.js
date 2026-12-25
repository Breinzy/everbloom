// The first few minutes of a new game are quiet: one thing at a time, and nothing she didn't ask for.
//   node tests/opening.js [part of a check's name]        about a minute, four at once
// It's always a morning in June, except where it's Christmas (24 Dec to 6 Jan has its own beginning).
const {run, open, ready, sleep} = require('./lib');
// a new game, past the story, with a note kept of everything that speaks up
const clock = at => { const D = Date, off = new D(at).getTime() - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; };
async function start(ctx, url, then, at = '2026-06-10T10:00:00') {
  const p = await open(ctx, url, clock, at); await ready(p); await sleep(400);
  await p.evaluate(() => { $('#ld-go').click(); }); await sleep(900); await p.evaluate(() => $('#story-skip').click());
  await p.waitForFunction(() => !G.intro && !G.busy && $('#chapter').classList.contains('on') === false, null, {timeout: 12000});
  if (then) await p.evaluate(then);
  await p.evaluate(() => {
    const T0 = performance.now(), was = {}; window.SAID = []; window.MOST = 0; window.BARS = []; window.WENT_ = [];
    const IDS = ['toast', 'title', 'bubble', 'tip', 'goal', 'leafnote', 'dm', 'gift', 'hintbar'];
    window.LOG_ = setInterval(() => {
      const t = (performance.now() - T0) / 1000, on = IDS.filter(k => uiOn('#' + k)); if (on.length > MOST) { window.MOST = on.length; window.BOTH = on.join(); }
      for (const k of IDS) { const v = on.includes(k) ? document.getElementById(k).innerText.replace(/\s+/g, ' ') : ''; if (v && v !== was[k]) SAID.push({t, k, v}); was[k] = v; }
      const bar = ['journal', 'bag', 'leaf', 'mapbtn', 'sniff'].filter(k => document.getElementById(k).offsetParent).join(' '); if (bar !== BARS[BARS.length - 1]) BARS.push(bar);
      if (G.zone !== WENT_[WENT_.length - 1]) WENT_.push(G.zone);
    }, 100);
  });
  return p;
}
const till = (p, f, secs = 25, a = null) => p.waitForFunction(f, a, {timeout: secs * 1000, polling: 100});
const outside = async p => { await p.evaluate(() => { const [a, b, c, d] = Z.exits[0].box; walkTo((a + c) / 2, (b + d) / 2); }); await till(p, () => G.zone === 'home'); };
// through his cards to the end, giving him a name: how many there were
const named = async (p, said = []) => { let n = 0; for (; n < 9 && await p.evaluate(() => G.dmCard); n++) { said.push(await p.evaluate(() => $('#dm').innerText)); await p.evaluate(() => { const i = $('#dm-input'); if (i) i.value = 'Bean'; $('#dm-btns').lastElementChild.click(); }); await sleep(350); } return n; };
const kinds = (said, ...k) => said.filter(s => k.includes(s.k)).map(s => s.v);
const list = {
  'she steps outside, the dormouse wakes and comes running, he tells her who he is and who needs her, and she walks there': async ({ctx, url, is}) => {
    const p = await start(ctx, url);
    is('no buttons yet', await p.evaluate(() => BARS.join()) === '', await p.evaluate(() => BARS));
    await outside(p); const t = Date.now(); await till(p, () => G.dmScene, 6); is('straight away', Date.now() - t < 4000, Date.now() - t);
    is('the car’s been put away', await p.evaluate(() => { for (let x = 402; x < 463; x += 6) if (!free(x, 230)) return false; return true; }));
    const at = await p.evaluate(() => [witch.x, witch.y]); is('he’s in the picture', await till(p, () => G.dmScene.yawn && inView(dm.x, dm.y, -20), 6).then(() => true, () => false), await p.evaluate(() => [dm.x, dm.y, cam]));
    await p.mouse.move(195, 420); await p.mouse.down(); await p.mouse.move(120, 420, {steps: 4}); await sleep(600); await p.mouse.up();
    await till(p, () => G.dmCard, 12); is('he comes to her', await p.evaluate(() => Math.hypot(dm.x - witch.x, dm.y - witch.y) < 60)); is('she’s stayed put', await p.evaluate(([x, y]) => Math.hypot(witch.x - x, witch.y - y) < 3, at));
    const said = []; is('all he’s got to say', await named(p, said) === 6, said); is('who he is, why he’s there, and who needs her', /I’m a dormouse/.test(said[1]) && /to wait for somebody/.test(said[1]) && /hear the whole valley/.test(said[4]) && /fox kit/.test(said[5]), said); is('where she was', await p.evaluate(() => G.zone === 'home' && !G.fade && !G.camFocus)); is('the marker’s for the fox', await p.evaluate(() => G.way && G.way.who === 'fox'));
    await till(p, () => uiOn('#goal'), 4); is('one line on how it works', /Tap the fox’s picture/.test(await p.evaluate(() => $('#goal').innerText)), await p.evaluate(() => $('#goal').innerText)); await sleep(500); await p.locator('#goal-x').tap(); await sleep(400); is('put away, and the marker stays', await p.evaluate(() => !uiOn('#goal') && G.way && G.way.who === 'fox'));
    const m = await p.locator('#mark-ic').boundingBox(); await p.touchscreen.tap(m.x + m.width / 2, m.y + m.height / 2); await till(p, () => G.zone === 'whisperwood'); await sleep(9000);
    const r = await p.evaluate(() => ({SAID, MOST, BARS, WENT_, bugs: WL.bugs.length + WL.sqs.length + new Set(WL.birds.map(b => b.f && b.f.id)).size, bush: !!WL.bush}));
    is('one at a time', r.MOST <= 1, r.MOST); is('nothing but where she is, once she’s there', !r.SAID.some(s => s.k !== 'title' && s.t > r.SAID.find(e => e.v === 'Whisperwood').t), r.SAID.slice(-3));
    is('no more than two lessons', kinds(r.SAID, 'tip').length <= 2, kinds(r.SAID, 'tip')); is('no notes, and only the one card', !kinds(r.SAID, 'toast', 'leafnote', 'hintbar').length && kinds(r.SAID, 'goal').length === 1, r.SAID); is('just the leaf', r.BARS.join('|') === '|leaf', r.BARS); is('hardly anybody about', r.bugs <= 2 && !r.bush, r.bugs);
  },
  'closed halfway through: he does it again next time, and only ever once after that': async ({ctx, url, is}) => {
    let p = await start(ctx, url); await outside(p); await till(p, () => G.dmScene && G.dmScene.run); await p.evaluate(() => { persist(); }); await p.close();
    p = await open(ctx, url, clock, '2026-06-10T10:20:00'); await ready(p); await till(p, () => $('#ld-go') === null || !$('#loading') || $('#ld-go').offsetParent); await p.evaluate(() => { const g = $('#ld-go'); if (g) g.click(); });
    await till(p, () => !G.intro && G.zone); if (await p.evaluate(() => G.zone === 'cabin')) await outside(p); await till(p, () => G.dmCard, 20); is('all he’s got to say', await named(p) === 6); is('awake', await p.evaluate(() => dmAwake() && dmName() === 'Bean'));
    await p.evaluate(() => enterZone('cabin', 'start')); await till(p, () => G.zone === 'cabin' && !G.fade); await sleep(500); await outside(p); await sleep(4000); is('not again', await p.evaluate(() => !G.dmScene && !G.dmCard));
  },
  'left alone in the cabin: how to walk, then where the door is, and that’s all': async ({ctx, url, is}) => {
    const p = await start(ctx, url); await sleep(30000); const r = await p.evaluate(() => ({SAID, MOST, BARS}));
    is('walk, then the door', kinds(r.SAID, 'tip').map(s => s.split(' ')[0]).join() === 'Walk,Outside', kinds(r.SAID, 'tip')); is('nothing else', r.SAID.length === 2, r.SAID); is('one at a time', r.MOST <= 1); is('no buttons', r.BARS.join() === '', r.BARS);
    const [a, b] = r.SAID; is('with a gap', b && b.t - a.t > 14, r.SAID.map(s => s.t));
  },
  'Christmas morning: the present, and only the present': async ({ctx, url, is}) => {
    const p = await start(ctx, url, null, '2026-12-25T09:00:00'); await sleep(20000); const r = await p.evaluate(() => ({SAID, MOST, BARS, way: !!G.way}));
    is('Alec says so', /Merry Christmas/.test(kinds(r.SAID, 'bubble')[0] || ''), r.SAID); is('one at a time', r.MOST <= 1, r.MOST); is('and there’s a marker on it', r.way); is('no lessons on top', !kinds(r.SAID, 'tip', 'toast', 'leafnote').length, r.SAID);
    is('no buttons, not even the paintbrush', r.BARS.join() === '' && await p.evaluate(() => !document.querySelector('#deco').offsetParent), r.BARS);
  },
  'the 24th or the 25th, it’s Christmas Day: nobody says it’s the Eve': async ({ctx, url, is}) => {
    for (const at of ['2026-12-24T00:10:00', '2026-12-24T21:00:00', '2026-12-25T00:10:00', '2026-12-25T21:00:00']) {
      const p = await start(ctx, url, null, at); await till(p, () => SAID.some(s => s.k === 'bubble'), 20); const said = kinds(await p.evaluate(() => SAID), 'bubble')[0]; is(`${at}: Alec’s merry Christmas`, /^Alec “Merry Christmas, you\./.test(said), said);
      await p.evaluate(() => xmOpen()); await till(p, () => CU.on && $('#cu-place').innerText, 12); const t = await p.evaluate(() => $('#cu-place').innerText); is(`${at}: over the present`, t === 'Christmas Day', t);
      is(`${at}: nowhere at all`, !/christmas eve|not till morning/i.test(await p.evaluate(() => document.body.textContent + JSON.stringify(SAID)))); if (at.endsWith('24T21:00:00') && process.env.SHOTS) { await sleep(900); await p.screenshot({path: process.env.SHOTS + '/xday.png'}); } is('no errors', !p.errs.length, p.errs); await p.close();
    }
  },
  'Christmas morning, straight past the present: the dormouse, the fox, and no card about the tree on top': async ({ctx, url, is}) => {
    const p = await start(ctx, url, null, '2026-12-25T09:00:00'); await outside(p); await till(p, () => G.dmCard, 15); is('all he’s got to say', await named(p) === 6); await sleep(9000);
    const r = await p.evaluate(() => ({SAID, MOST, who: G.way && G.way.who, snow: SNOW.on})); is('it’s snowed', r.snow); is('the marker’s for the fox, and stays', r.who === 'fox', r.who); is('one at a time', r.MOST <= 1, r.MOST); is('no cards but how the marker works', !kinds(r.SAID, 'toast', 'leafnote').length && kinds(r.SAID, 'goal').every(s => /Follow the marker/i.test(s)), r.SAID);
    await p.evaluate(() => { SAID.length = 0; window.MOST = 0; G.way = null; save.met.push('fox'); save.rescued.push('fox'); leafS().got.fox = dayKey(); leafS().homes = 0; enterZone('home', 'door'); }); await till(p, () => SAID.some(s => s.k === 'goal'), 25);
    const q = await p.evaluate(() => ({SAID, MOST, key: G.way && G.way.key})); is('with the fox home, word of the present', /tree/.test(kinds(q.SAID, 'goal')[0]) && q.key === 'xmas', q); is('still one at a time', q.MOST <= 1, [q.MOST, await p.evaluate(() => BOTH), q.SAID]);
  },
  'one friend home: nobody calls, there’s the town to see, and the buttons come one by one': async ({ctx, url, is}) => {
    const p = await start(ctx, url, () => { Object.assign(dmOf(), {awake: dayKey(), name: 'Bean'}); leafS().homes = 0; save.met.push('fox'); save.rescued.push('fox'); gain('seed_strawberry', 3, 0, 0); leafS().got.fox = dayKey(); enterZone('home', 'door'); });
    await till(p, () => G.dmCard); const card = await p.evaluate(() => $('#dm').innerText); is('the town, and only the town', /Bramblebrook/.test(card) && !/bunny|While you|present|fire/.test(card), card);
    await p.evaluate(() => $('#dm-btns').lastElementChild.click()); await sleep(1500); is('she’s where she was, with a marker up', await p.evaluate(() => G.zone === 'home' && !G.fade && G.way && G.way.zone === 'town'));
    await p.evaluate(() => { const [x, y] = wayOnScreen(wayAnchor()); arrowTap(x, y); }); await till(p, () => G.zone === 'town'); await sleep(9500);
    const r = await p.evaluate(() => ({SAID, MOST, BARS}));
    is('one at a time', r.MOST <= 1, await p.evaluate(() => BOTH)); is('a button at a time', r.BARS.every((b, i) => !i || !b || !r.BARS[i - 1] || b.split(' ').length - r.BARS[i - 1].split(' ').length <= 1), r.BARS); is('the journal hasn’t come', !/journal/.test(r.BARS.join()), r.BARS);
    is('quiet on the way in', !r.SAID.some(s => s.t > r.SAID.find(e => /^Bramble/.test(e.v)).t && s.k !== 'tip'), r.SAID);
  },
  'two friends home: all her buttons, and the little things, after a while': async ({ctx, url, is}) => {
    const p = await start(ctx, url, () => { Object.assign(dmOf(), {awake: dayKey(), name: 'Bean'}); for (const k of ['fox', 'bunny']) { save.met.push(k); save.rescued.push(k); leafS().got[k] = dayKey(); } Object.assign(leafS(), {homes: 2, wel: 2}); gain('seed_strawberry', 3, 0, 0); giveCall('hedgehog'); callGoal(); enterZone('meadow', 'start'); });
    await sleep(34000); const r = await p.evaluate(() => ({SAID, MOST, BARS, at: performance.now()}));
    is('all five', r.BARS[r.BARS.length - 1] === 'journal bag leaf mapbtn sniff', r.BARS); is('one at a time', r.MOST <= 1, r.MOST);
    const n = r.SAID.find(s => s.k === 'leafnote'); is('the little things, once she’s had a look round', n && n.t > 19, r.SAID); const own = r.SAID.filter(s => s.k !== 'bubble'); is('with room between', own.every((s, i) => !i || s.t - own[i - 1].t > 4.5), own.map(s => [s.t.toFixed(1), s.k]));
  },
  'Christmas: snow over the whole valley, under her feet and out of the sky; and all of it gone on 2 January': async ({ctx, url, is}) => {
    for (const [at, white] of [['2026-12-25T09:00:00', true], ['2027-01-02T09:00:00', false]]) {
      const c = await ctx.browser().newContext({viewport: {width: 390, height: 844}}), p = await start(c, url, null, at);
      for (const z of ['whisperwood', 'town', 'meadow', 'lake', 'ridge', 'cove', 'moonglade', 'wanderfield', 'home']) {
        await p.evaluate(z => enterZone(z, 'start'), z); await till(p, z => G.zone === z && !G.fade, 9, z); await sleep(200);
        const r = await p.evaluate(() => { const n = {}; for (let y = 60; y < H - 20; y += 23) for (let x = 20; x < W - 20; x += 29) if (free(x, y)) { const g = groundUnder(x, y); n[g] = (n[g] || 0) + 1; } return {snow: n.snow || 0, grass: n.grass || 0, rain: wxHere('rain'), pick: groundPixels() !== null && snowHere(), finds: GROUND[G.zone] ? (FG.cache = {}, groundFinds().length) : 1}; });
        is(z + (white ? ' is white' : ' is green'), white ? r.snow > r.grass * 10 && r.rain === 'snow' && r.pick : r.grass > r.snow * 2 && r.rain === 'rain' && !r.pick, r); is('things still grow in ' + z, r.finds > 0, r);
      }
      is('and in the rescues close up', await p.evaluate(() => CU.edges.cu_wood && !!snowBack('cu_wood', SHEETS[CU.edges.cu_wood.sheet], CU.edges.cu_wood.r)) === white);
      is('nothing broke', !p.errs.length, p.errs); await c.close();
    }
  },
};
run(list, 4);
