// Real taps, on what she can see: every button opens its thing, and nothing invisible is ever in the way.
//   node tests/touch.js [part of a check's name]
const {run, seed, open, ready, sleep, LATE, KEY} = require('./lib');
const till = (p, f, a = null, secs = 12) => p.waitForFunction(f, a, {timeout: secs * 1000, polling: 100});
const day = () => new Date().setHours(10, 0, 0, 0);
// everything that would catch a tap somewhere on the screen though she can't see it: [what, how many places, one of them]
const ghosts = p => p.evaluate(() => {
  const out = {}, W = innerWidth, H = innerHeight;
  for (let y = 5; y < H; y += 10) for (let x = 5; x < W; x += 10) {
    const el = document.elementFromPoint(x, y);
    let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= +getComputedStyle(e).opacity;
    if (!el || o > .04 || el.id === 'stage' || el.tagName === 'CANVAS' || el.closest('#scene')) continue;     // (a scene's on: all of it is one big thing to tap)
    const h = el.closest('.hide, .off, .out') || el, k = `${el.id || el.className || el.tagName} in ${h.id || h.className || h.tagName}`;
    (out[k] = out[k] || [0, x, y])[0]++;
  }
  return out;
});
const tap = async (p, sel) => { const r = await p.locator(sel).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2, at = await p.evaluate(([x, y, s]) => { const e = document.elementFromPoint(x, y), b = document.querySelector(s); return b.contains(e) || e.contains(b) && e.id !== 'stage' ? '' : e.id || e.className || e.tagName; }, [x, y, sel]); await p.touchscreen.tap(x, y); return at; };
// a game that's a good way on, at the ranch in the morning, with nobody talking
const late = async ({ctx, url}, zone = 'home') => { const s = JSON.parse(LATE[KEY]); Object.assign(s, {zone, clock: day(), names: {tortoise: 'Dot'}}); delete s.seen; await seed(ctx, url, JSON.stringify(s)); const p = await open(ctx, url); await ready(p);
  await till(p, () => save && !modal() && !G.dmCard && !MG && !G.fade); await p.evaluate(() => { leafTick = () => {}; famTick = () => {}; LEAF.due = 1e9; }); await till(p, () => HC.k, null, 6).catch(() => {}); await till(p, () => !$('#stage').classList.contains('scene') && !HC.k && !HC.next && !modal() && !G.busy, null, 30);     // (the tortoise is only just settling in)
  await sleep(500); return p; };
const BUTTONS = {leaf: [() => !!G.dmCard, '#dm-btns button'], bag: [() => sheetOpen() || uiOn('#bag-sheet'), '#sheet-x'], mapbtn: [() => uiOn('#map'), '#map-x'], journal: [() => sheetOpen(), '#sheet-x'], sniff: [() => PAW.open || uiOn('#pawmenu') || VS.on, null]};
const everyButton = async (p, is, when) => {
  for (const [k, [open, shut]] of Object.entries(BUTTONS)) {
    if (!await p.evaluate(k => { const e = document.getElementById(k), r = e.getBoundingClientRect(); return r.width > 0; }, k)) { is(`${when}: ${k} is there`, false); continue; }
    const over = await tap(p, '#' + k); is(`${when}: nothing on top of ${k}`, !over, over);
    is(`${when}: ${k} opens`, await till(p, open, null, 2).then(() => 1, () => 0)); await sleep(350);
    const g = await ghosts(p); is(`${when}, ${k} open: nothing invisible in the way`, !Object.keys(g).length, g);
    if (shut) await p.evaluate(s => { const b = document.querySelector(s); if (b) b.click(); if (sheetOpen()) closeSheet(); if (uiOn('#map')) mapClose(); if (G.dmCard) dmClose(); }, shut); else { await p.evaluate(() => { if (PAW.open) pawMenu(false); }); }
    await sleep(500);
  }
};
// open one of the close-ups, look, and leave by the little x
const GAMES = {fox: ['whisperwood', 'foxGame()'], bunny: ['meadow', 'threadGame()'], hedgehog: ['meadow', 'hogGame()'], otter: ['town', 'otterGame()'], redpanda: ['ridge', 'pandaGame()'], biscuit: ['meadow', 'warrenGame()'], domino: ['cove', 'planksGame()']};
const inAndOut = async (p, is, k, go) => {
  await p.evaluate(go); await till(p, () => MG && CU.on); await sleep(700); let g = await ghosts(p); is(`${k}: nothing invisible in the way of the game`, !Object.keys(g).length, g);
  is(`${k}: the way out works`, !await tap(p, '#cu-x') && await till(p, () => !MG, null, 3).then(() => 1, () => 0)); await sleep(700); g = await ghosts(p); is(`${k}: nor once it’s shut`, !Object.keys(g).length, g);
};
const list = {};
for (const [w, h] of [[375, 667], [390, 844], [430, 932]]) list[`${w} by ${h}: all five buttons, on a game opened again, and after a puzzle`] = async t => {
  const {is, b} = t, ctx = await b.newContext({viewport: {width: w, height: h}, hasTouch: true}), p = await late({...t, ctx});
  const g = await ghosts(p); is('opened again: nothing invisible in the way', !Object.keys(g).length, g); await everyButton(p, is, 'opened again');
  await p.evaluate(() => enterZone('whisperwood', 'start')); await till(p, () => G.zone === 'whisperwood' && !G.fade); await sleep(300); await inAndOut(p, is, 'the fox’s puzzle', 'foxGame()'); await everyButton(p, is, 'after a puzzle'); is('no errors', !p.errs.length, p.errs); await ctx.close();
};
// the marker, at the edge of the screen by the paintbrush: any bit of it that's tapped is a tap on it
for (const [w, h] of [[375, 667], [390, 844], [430, 932]]) list[`${w} by ${h}: the marker keeps clear of the paintbrush`] = async t => {
  const {is, b} = t, ctx = await b.newContext({viewport: {width: w, height: h}, hasTouch: true}), p = await late({...t, ctx});
  await p.evaluate(() => { save.rescued = save.rescued.filter(k => k !== 'hedgehog'); pikaS().on = false; ranchTick = () => {}; wildTick = () => {}; $('#deco').classList.remove('gone', 'off'); });
  const stand = (x, y) => p.evaluate(([x, y]) => { STICK.p = null; stopWay(); if (G.dmCard) dmClose(); [witch.x, witch.y] = nearestFree(x, y); witch.path = []; witch.arrive = null; witch.moving = false; follow({key: 'meet:hedgehog', icon: 'hedgehog', text: 'x', zone: 'meadow', at: [200, 200], who: 'hedgehog'}); G.way.goal = true; updateCamera(0, true); MK.on = false; }, [x, y]);
  const look = () => p.evaluate(() => { const R = e => { const r = $(e).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, m = markAt(wayAnchor()), st = stage.getBoundingClientRect(), k = st.width / VIEW.w || 1; return {m: R('#mark-ic'), l: $('#mark-l').classList.contains('gone') ? null : R('#mark-l'), d: R('#deco'), at: [m.x * k + st.left, m.y * k + st.top], k, shy: $('#mark').classList.contains('shy')}; });
  const hit = (a, b) => a && a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  await stand(150, 202); await sleep(700); const r = await look(); is('not on it', !hit(r.m, r.d) && !hit(r.l, r.d), r); is('it’s in that corner', r.at[0] > w - 110 && r.at[1] > h - 240, r);
  if (process.env.SHOTS) await p.screenshot({path: `${process.env.SHOTS}/mark${w}.png`});
  for (const [what, dy] of [['the middle', 0], ['the bottom rim', 23]]) {
    await stand(150, 202); await sleep(500); const {at} = await look(); await p.touchscreen.tap(at[0], at[1] + dy * w / 390); await sleep(350); const g = await p.evaluate(() => ({deco: !!G.deco, off: witch.path.length > 0 || G.fade, run: witch.run})); is(`${what}: off she goes`, !g.deco && g.off, g);
  }
  // and from everywhere on the ranch, for whatever it's pointing at
  const bad = await p.evaluate(() => { const D = $('#deco'), out = []; let n = 0; G.way.zone = 'home';
    for (let x = 30; x < W - 20; x += 60) for (let y = 60; y < H - 20; y += 60) { const f = nearestFree(x, y); if (!f) continue; [witch.x, witch.y] = f; updateCamera(0, true); for (let ax = 20; ax < W; ax += 90) for (let ay = 40; ay < H; ay += 90) { const m = markAt({x: ax, y: ay, dir: 'down'}), dx = Math.max(D.offsetLeft - m.x, 0, m.x - D.offsetLeft - 46), dy = Math.max(D.offsetTop - m.y, 0, m.y - D.offsetTop - 46); n++; if (Math.max(dx, dy) < 38) out.push([f, ax, ay, m.x, m.y]); } }
    return {n, bad: out.length, one: out[0]}; });
  is('from anywhere, pointing anywhere', bad.n > 1000 && !bad.bad, bad); is('no errors', !p.errs.length, p.errs); await ctx.close();
};
list['every kind of close-up, opened and shut'] = async t => {
  const {is} = t, p = await late(t);
  for (const [k, [z, go]] of Object.entries(GAMES)) { await p.evaluate(z => { if (G.zone !== z) enterZone(z, 'start'); }, z); await till(p, z => G.zone === z && !G.fade, z); await sleep(300); await inAndOut(p, is, k, go); }
  is('no errors', !p.errs.length, p.errs);
};
list['a tip, a talk, a card, a letter: once they’re gone, they’re gone'] = async t => {
  const {is} = t, p = await late(t); let g;
  const clear = async what => { await sleep(600); g = await ghosts(p); is(`${what}: nothing left in the way`, !Object.keys(g).length, g); };
  await p.evaluate(() => { const L = LESSONS.find(l => l.k === 'door') || LESSONS[0]; $('#tip-text').innerHTML = '<div class="lt"><b>Outside</b>Tap the mat.</div>'; show('#tip', true); }); await sleep(300); await p.evaluate(() => show('#tip', false)); await clear('a tip');
  await p.evaluate(() => { enterZone('town', 'start'); }); await till(p, () => G.zone === 'town' && !G.fade && folk.length); await p.evaluate(() => { G.busy = false; openTalk(npc('rosie') || folk[0]); }); await sleep(500); g = await ghosts(p); is('talking: nothing invisible in the way', !Object.keys(g).length, g); await p.evaluate(() => $('#talk-bye').click()); await clear('a talk');
  await p.evaluate(() => toast('Hello', 'There.', 'leaf')); await sleep(300); await p.evaluate(() => hideToast()); await clear('a toast'); is('no errors', !p.errs.length, p.errs);
};
list['a brand-new game: nothing in the way of the story, the present, the way out or the first steps'] = async t => {
  const {is, ctx, url} = t, p = await open(ctx, url); await ready(p); let g; const clear = async what => { g = await ghosts(p); is(`${what}: nothing invisible in the way`, !Object.keys(g).length, g); };
  await sleep(500); await clear('the first screen'); await tap(p, '#ld-go'); await sleep(1500); await clear('the story'); is('Skip is there to tap', !await tap(p, '#story-skip'));
  await till(p, () => !G.intro && !G.busy && !$('#chapter').classList.contains('on'), null, 15); await sleep(900); await clear('in the cabin');
  await p.evaluate(() => { save.xm = {open: 2026, sock: 2026, y: 2026}; save.tut.ls_walk = save.tut.ls_door = 9; show('#tip', false); }); await sleep(400);
  const at = await p.evaluate(() => { const [a, b, c, d] = Z.exits[0].box; return [((a + c) / 2 - cam.x) * PXK(), ((b + d) / 2 - cam.y) * PXK() - 6]; }); if (at[1] < 840) { await p.touchscreen.tap(...at); } else await p.evaluate(() => { const [a, b, c, d] = Z.exits[0].box; walkTo((a + c) / 2, (b + d) / 2); });
  is('a tap on the mat takes her outside', await till(p, () => G.zone === 'home' && !G.fade, null, 12).then(() => 1, () => 0)); await clear('outside'); is('no errors', !p.errs.length, p.errs);
};
// An iPhone can draw a game on the Home Screen under its clock and battery and not say so, and make the page that much too short
// (iOS 26 and 27). Nothing she has to tap may be up there; and the way out of a close-up is down in its bubble, whatever the phone says.
const BAR = 59, underBar = p => p.evaluate(bar => [...document.querySelectorAll('button, #clock, #purse')].filter(e => { const r = e.getBoundingClientRect(); let o = r.width && r.height && r.bottom > 0 && r.top < bar ? 1 : 0;
  for (let x = e; o && x && x.nodeType === 1; x = x.parentElement) { const c = getComputedStyle(x); o = c.visibility === 'hidden' ? 0 : o * +c.opacity; } return o > .1; }).map(e => e.id || e.className || e.innerText), BAR);
const iphone = (b, h) => b.newContext({viewport: {width: 393, height: h}, screen: {width: 393, height: 852}, hasTouch: true}), onHome = p => p.addInitScript(() => Object.defineProperty(navigator, 'standalone', {get: () => true}));
for (const [what, h] of [['and the page is short', 852 - BAR], ['and the page is all there', 852]]) list[`under the phone’s own clock, ${what}: she can reach everything, and get out of everything`] = async t => {
  const {is, b} = t, ctx = await iphone(b, h); await onHome(ctx); const p = await late({...t, ctx});
  const bar = await p.evaluate(() => VIEW.st * stage.getBoundingClientRect().width / VIEW.w); is('it’s worked out how tall the bar is', bar >= BAR - 1 && bar < 64, bar);
  const clear = async w => { const u = await underBar(p); is(`${w}: nothing under the bar`, !u.length, u); };
  const out = async w => { await clear(w); const r = await p.locator('#cu-x').boundingBox(); is(`${w}: the way out’s low down, and big enough`, r.y > h / 2 && r.width > 40 && r.height > 40, r);
    is(`${w}: and out she gets`, !await tap(p, '#cu-x') && await till(p, () => !MG && !CU.on, null, 3).then(() => 1, () => 0)); await sleep(500); };
  await clear('the ranch'); for (const [k, [open]] of Object.entries(BUTTONS)) { await tap(p, '#' + k); await till(p, open, null, 3).catch(() => {}); await sleep(350); await clear(k); await p.evaluate(() => { if (sheetOpen()) closeSheet(); if (uiOn('#map')) closeMap(); if (G.dmCard) dmClose(); if (PAW.open) pawMenu(false); }); await sleep(400); }
  await p.evaluate(() => sitWith('blonde')); await till(p, () => CK); await sleep(700); await out('Pika, at the ranch');
  await p.evaluate(() => taleStart()); await till(p, () => MG && MG.k === 'tale'); await sleep(700); await out('Pearl’s story');
  // where it happened: down the mine, with a beetle beside them
  await p.evaluate(() => EB.mine.go(13)); await till(p, () => G.zone === 'mine' && !G.fade && petAt('grey')); await sleep(900);
  await p.evaluate(() => { const m = EB.mine.m(), c = m.crits[0]; if (c) { c.x = witch.x + 6; c.y = witch.y + 6; } window.HP = EB.gloom.hp(); sitWith('grey'); }); await till(p, () => CK); await sleep(4000);
  is('no bumps while they’re sat down', await p.evaluate(() => EB.gloom.hp() === HP && !!CK)); await out('Yuuki, down the mine'); is('and she’s up and about', await p.evaluate(() => !modal() && G.zone === 'mine')); is('no errors', !p.errs.length, p.errs); await ctx.close();
};
run(list, 3);
