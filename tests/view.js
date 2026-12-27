// The view's hers: whatever it's turned to, it comes back to her after.
//   node tests/view.js [part of a check's name]        under half a minute
const {run, start, open, ready, sleep, main} = require('./lib');
const till = (p, f, a = null, secs = 12) => p.waitForFunction(f, a, {timeout: secs * 1000, polling: 60}).then(() => 1, () => 0);
const HOMES = ['fox', 'bunny', 'hedgehog', 'fawn'];
const go = async t => { const p = await start(t, HOMES, 'home'); await p.evaluate(() => { LEAF.due = 1e9; G.lessonsOff = 1; [witch.x, witch.y] = nearestFree(420, 520); witch.path = []; }); return p; };
const seen = p => till(p, () => !G.camFocus && !G.fade && witch.x > cam.x && witch.x < cam.x + VW && witch.y > cam.y + 20 && witch.y < cam.y + VH, null, 6);
const roots = async p => { await p.evaluate(() => partFinished(TREE_PARTS[0])); await till(p, () => G.dmCard); await sleep(500); };
run({
  'a part of the tree’s done: Hooray!, or a tap beside it, it’s the same': async t => {
    const {is} = t, p = await go(t);
    for (const how of ['button', 'beside']) {
      await p.evaluate(() => show('#toast', false)); await roots(p); is(`${how}: the view’s on the tree`, await p.evaluate(() => !!G.camFocus));
      if (how === 'button') await p.locator('#dm-btns button').tap(); else await p.touchscreen.tap(200, 250);
      is(`${how}: it’s back on her`, await seen(p)); is(`${how}: and she’s told what it does`, await till(p, () => uiOn('#toast') && /done!/.test($('#toast').innerText), null, 5));
    }
    is('nothing broke', !p.errs.length, p.errs);
  },
  'a view that nobody gave back: she’s seen again by herself, and wherever she walks to': async t => {
    const {is} = t, p = await go(t);
    await p.evaluate(() => { G.camFocus = [489, 450]; [witch.x, witch.y] = nearestFree(200, 230); }); is('in a moment', await seen(p));
    await p.evaluate(() => { G.camFocus = [120, 200]; G.dmCam = true; const e = Z.exits.find(e => e.to === 'town'); [witch.x, witch.y] = [489, 868]; walkTo(489, 878); }); is('in town', await till(p, () => Z.id === 'town') && await seen(p)); is('nothing broke', !p.errs.length, p.errs);
  },
  'the tree still grows in front of her, and the view waits for the card': async t => {
    const {is} = t, p = await go(t);
    await p.evaluate(() => { const b = bloomOf(); b.stage = b.shown + 1; G.calm = 0; show('#toast', false); }); is('the view goes to it', await till(p, () => G.camFocus && G.busy, null, 8)); is('its card', await till(p, () => uiOn('#gift'), null, 8)); await sleep(1500); is('still on it while she reads', await p.evaluate(() => !!G.camFocus));
    await p.locator('#gift-ok').tap(); is('and back', await seen(p)); is('nothing broke', !p.errs.length, p.errs);
  },
});
