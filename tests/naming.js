// Giving somebody a name on a phone: the game's own keys, and nothing goes out of sight.
//   node tests/naming.js [part of a check's name]
const {run, open, ready, seed, sleep} = require('./lib');
const type = async (p, s) => { for (const k of s) { await p.tap(`#keys [data-key="${k}"]`); await sleep(40); } };
const quiet = p => p.evaluate(() => { LEAF.due = 1e9; leafTick = () => {}; closeSheet(); });
// all of the card that matters is on the screen, above the keys
const inSight = p => p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(), k = r('#keys').top, box = r('.namebox'), b = r(document.querySelector('#ck-named') ? '#ck-named' : '#dm-btns .btn:last-child'); return box.top >= 0 && b.bottom <= k && k < innerHeight && r('#keys').bottom <= innerHeight + 1 ? true : [box.top, b.bottom, k, innerHeight]; });
const dormouse = async p => { await quiet(p); await p.evaluate(() => { save.dm.name = ''; dmIntro(DM_INTRO.length - 1); }); await sleep(500); };
const list = {
  'the dormouse, typed: in sight, capitals, rub out, Done': async ({ctx, url, is}) => {
    await seed(ctx, url); const p = await open(ctx, url); await ready(p); await dormouse(p);
    is('the phone isn’t asked for its keyboard', await p.evaluate(() => $('#dm-input').readOnly)); await p.tap('.nameline'); await sleep(400);
    let r = await inSight(p); is('in sight', r === true, r); await type(p, 'pipp-jj<<ax'); is('typed', await p.evaluate(() => $('#dm-input').value) === 'Pipp-Ax', await p.evaluate(() => $('#dm-input').value));
    await type(p, 'abcdefghi'); is('twelve at most', await p.evaluate(() => $('#dm-input').value.length) === 12); await type(p, '<<<<<<<<<<<<<'); is('all gone', await p.evaluate(() => $('#dm-input').value) === '');
    await type(p, '!'); await sleep(200); is('Done with nothing in it asks', /or type one/.test(await p.evaluate(() => $('#dm-input').placeholder))); await type(p, 'bean!'); await sleep(400);
    is('named', await p.evaluate(() => save.dm.name) === 'Bean', await p.evaluate(() => save.dm.name)); is('keys away, card back', await p.evaluate(() => $('#keys').classList.contains('hide') && !$('#dm').style.translate)); is('no errors', !p.errs.length, p.errs);
  },
  'an idea tapped, and a tap outside puts the keys away': async ({ctx, url, is}) => {
    await seed(ctx, url); const p = await open(ctx, url); await ready(p); await dormouse(p); await p.tap('.nameline'); await sleep(300); await p.tap('.namebox .chip >> nth=1'); await sleep(100);
    is('it’s in the box', (await p.evaluate(() => $('#dm-input').value)).length > 2); await p.touchscreen.tap(200, 90); await sleep(350); is('away', await p.evaluate(() => $('#keys').classList.contains('hide') && !$('#dm').style.translate)); is('and the name’s still there', (await p.evaluate(() => $('#dm-input').value)).length > 2);
  },
  'a new little one, close up': async ({ctx, url, is}) => {
    await seed(ctx, url); const p = await open(ctx, url); await ready(p); await quiet(p);
    await p.evaluate(() => sitWith('grey')); await sleep(1200); await p.evaluate(() => { window.GOT = null; ckNameForm('fox', 'Its name', 'That’s its name', n => { GOT = n; }); }); await sleep(200);
    await p.tap('.nameline'); await sleep(400); const r = await inSight(p); is('in sight', r === true, r); await type(p, 'mo'); await p.tap('#ck-named'); await sleep(200); is('named', await p.evaluate(() => GOT) === 'Mo', await p.evaluate(() => GOT)); is('no errors', !p.errs.length, p.errs);
  },
  'pasting a game: the phone’s keyboard makes the page shorter, and the picture stays put': async ({ctx, url, is}) => {
    const p = await open(ctx, url); await ready(p); await p.evaluate(() => kpBring()); await sleep(200); const at = () => p.evaluate(() => $('#keep-in').getBoundingClientRect().top), a = await at(), v = p.viewportSize();
    await p.tap('#keep-in'); await p.setViewportSize({width: v.width, height: Math.round(v.height * .56)}); await sleep(500); is('where it was', Math.abs(await at() - a) < 2, [a, await at()]); is('in sight', await at() > 0 && await at() < v.height * .5);
    await p.evaluate(() => document.activeElement.blur()); await p.setViewportSize(v); await sleep(600); is('and after', Math.abs(await at() - a) < 2, [a, await at()]);
  },
};
run(list);
