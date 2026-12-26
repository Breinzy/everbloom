// It has to be light: a phone should hardly notice it. What made it slow once can't come back.
//   node tests/speed.js [part of a name]
const fs = require('fs'), path = require('path');
const {run, open, ready, sleep, seed, LATE, KEY, ROOT} = require('./lib');
const at = when => { const D = Date, off = new D(when).getTime() - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; };
// an iPhone 15's screen, on Christmas morning, with a game that's well under way
async function phone15({url, b}) {
  const ctx = await b.newContext({viewport: {width: 393, height: 852}, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
  const s = JSON.parse(LATE[KEY]); s.zone = 'home'; delete s.seen; delete s.clock; await seed(ctx, url, JSON.stringify(s));
  const p = await open(ctx, url, at, '2026-12-25T10:00:00'); await ready(p); await sleep(1200);
  await p.evaluate(() => { while (G.dmCard) dmClose(); LEAF.due = 1e9; }); await p.waitForFunction(() => !G.busy && !leaves.length, null, {timeout: 25000}).catch(() => {});
  return p;
}
// what's painted in a picture, on average over a second: from what, and how much
const count = p => p.evaluate(async () => {
  const C = CanvasRenderingContext2D.prototype, keep = {drawImage: C.drawImage, fillRect: C.fillRect}, n = {pictures: 0, draws: 0, fromCanvas: 0, big: 0, rects: 0, steps: 0}, d = draw, u = update;
  C.drawImage = function (i, ...a) { if (this === ctx) { n.draws++; if (!(i instanceof HTMLImageElement)) { n.fromCanvas++; if (i.width * i.height > 40000) n.big++; } } return keep.drawImage.call(this, i, ...a); };
  C.fillRect = function (...a) { if (this === ctx) n.rects++; return keep.fillRect.apply(this, a); };
  draw = t => { n.pictures++; d(t); }; update = dt => { n.steps++; u(dt); };
  const t0 = performance.now(); await new Promise(ok => setTimeout(ok, 1500)); const secs = (performance.now() - t0) / 1000;
  Object.assign(C, keep); draw = d; update = u;
  return {rate: n.pictures / secs, steps: n.steps / secs, ...Object.fromEntries(['draws', 'fromCanvas', 'big', 'rects'].map(k => [k, n[k] / n.pictures]))};
});
run({
  'every picture has had its inks and its colour': async ({is}) => {
    const zone = path.join(ROOT, 'zone'), ls = d => fs.readdirSync(path.join(zone, d)).map(f => d + '/' + f);
    const all = [...fs.readdirSync(path.join(zone, 'zones')).flatMap(z => ls('zones/' + z)), ...ls('wild'), ...ls('intro'), 'people/people.png'].filter(f => f.endsWith('.png'));
    const says = (f, w) => fs.readFileSync(path.join(zone, f)).includes(Buffer.from(`tEXt${w}\0done`));
    is('there are some', all.length > 40, all.length);
    is('colour (python3 tools/art/ink.py)', all.every(f => says(f, 'colour')), all.filter(f => !says(f, 'colour')));
    is('inks', all.filter(f => /atlas|hab_|^wild/.test(f)).every(f => says(f, 'inks')), all.filter(f => /atlas|hab_|^wild/.test(f) && !says(f, 'inks')));
  },
  'painted small, and nothing laid over the whole screen': async o => {
    const p = await phone15(o), {is} = o;
    const r = await p.evaluate(() => ({px: cv.width * cv.height, filter: getComputedStyle(cv).filter, w: Math.round(cv.getBoundingClientRect().width), blurs: [...document.querySelectorAll('#stage *')].filter(e => { const c = getComputedStyle(e); return (c.backdropFilter || 'none') !== 'none' || c.mixBlendMode !== 'normal'; }).length}));
    is('no more than half a million pixels', r.px < 5e5, r.px); is('no filter', r.filter === 'none', r.filter); is('and it still fills the screen', r.w === 393, r.w); is('no blurs or blends', r.blurs === 0, r.blurs);
    await p.evaluate(() => { save.rescued = []; enterZone('whisperwood', 'start'); }); await sleep(1800); await p.evaluate(() => foxGame()); await sleep(900);
    const g = await p.evaluate(() => ({on: CU.on, px: cv.width * cv.height, wide: CU.spec.w * CU.k / cv.width})); is('nor a rescue', g.on && g.px < 5e5, g); is('which is as wide as the screen', g.wide > .85, g.wide);
  },
  'by day at the ranch and in the woods': async o => {
    const p = await phone15(o), {is} = o;
    for (const z of ['home', 'whisperwood', 'town']) {
      await p.evaluate(z => { closeSheet(); if (G.zone !== z) enterZone(z, 'start'); }, z); await sleep(2200);
      const r = await count(p);
      is(`${z}: from plain images, but for the ground and who's drawn here`, r.big <= 1.01 && r.fromCanvas < 14, r); is(`${z}: not too many of them`, r.draws < 200, r); is(`${z}: nor little squares`, r.rects < 1000, r);
      is(`${z}: a step at a time`, r.steps < 72, r);
    }
  },
  'whatever the weather, much the same': async o => {
    const p = await phone15(o), {is} = o; await p.evaluate(() => { closeSheet(); enterZone('whisperwood', 'start'); }); await sleep(2200);
    const all = {}; for (const w of ['sunny', 'rain', 'storm', 'fog', 'snow']) { await p.evaluate(w => EB.weather(w), w); await sleep(300); all[w] = await count(p); }
    for (const w of ['fog', 'snow']) is(`${w}: next to nothing on top of a sunny day`, all[w].draws + all[w].rects < all.sunny.draws + all.sunny.rects + 220, all);
    for (const w of ['rain', 'storm']) is(`${w}: a drop at a time`, all[w].draws + all[w].rects < all.sunny.draws + all.sunny.rects + 420, all);
  },
  'it rests when nothing much is happening': async o => {
    const p = await phone15(o), {is} = o;
    await p.evaluate(() => { enterZone('cabin', 'start'); }); await sleep(3200);
    const still = await count(p); is('thirty a second, standing still', still.rate < 40, still.rate);
    await p.evaluate(() => { openBag(); }); await sleep(900); const card = await count(p); is('twenty, behind a card', card.rate < 26, card.rate); await p.evaluate(() => closeSheet());
    await p.evaluate(() => { enterZone('town', 'start'); }); await sleep(1500); await p.evaluate(() => { const c = nearestFree(W / 2, H / 2); walkTo(c[0], c[1]); }); await sleep(200);
    const go = await count(p); is('and as many as there are, walking', go.rate > still.rate * 1.25, go.rate);
  },
}, 2);
