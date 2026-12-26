// Giving somebody a name on a phone: the game's own keys, and nothing goes out of sight.
//   node tests/naming.js [part of a check's name]
const {run, open, ready, seed, sleep, LATE, KEY} = require('./lib');
const late = () => { const s = JSON.parse(LATE[KEY]); s.zone = 'home'; delete s.seen; delete s.names; return JSON.stringify(s); };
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
  // everybody who comes to live at the ranch (game/zone/names.js)
  'a friend, just home: named with the keys, and it’s called that everywhere, for good': async ({ctx, url, is}) => {
    await seed(ctx, url, late()); let p = await open(ctx, url); await ready(p); await quiet(p); await p.evaluate(() => { while (G.dmCard) dmClose(); }); await p.waitForFunction(() => !G.busy && !HC.k, null, {timeout: 30000}); await sleep(500);
    await p.evaluate(() => { delete save.names; homecoming('fox'); }); await p.waitForFunction(() => CK && CK.naming, null, {timeout: 30000}); await sleep(1300);
    is('it asks', /What will you call it/.test(await p.evaluate(() => $('#cu-how').textContent))); is('nothing else to look at', await p.evaluate(() => $('#cu-tools').innerHTML === '' && !$('#cu-name').offsetParent));
    await p.tap('.nameline'); await sleep(400); const r = await inSight(p); is('in sight', r === true, r); await type(p, 'mr fox!'); await sleep(300);
    is('named', await p.evaluate(() => save.names.fox) === 'Mr Fox', await p.evaluate(() => save.names)); await p.waitForFunction(() => !CK && !MG, null, {timeout: 6000}); is('and on with the day: the next thing’s on its way', await p.evaluate(() => LEAF.due < G.t + 7));
    const n = await p.evaluate(() => save.names.fox); is('a gift from it', await p.evaluate(() => giftLine('fox', {berries: 3})) === `${n} saved you 3 berries. Its nose is all purple.`); await p.evaluate(() => openJournal('people')).catch(() => {}); is('and in the journal', await p.evaluate(() => friendsHtml().includes(`<b>${save.names.fox}</b>`)));
    await p.evaluate(() => { closeSheet(); persist(); }); await p.reload(); await ready(p); await sleep(400); is('the next time she plays', await p.evaluate(() => friendName('fox')) === n); is('no errors', !p.errs.length, p.errs);
  },
  'one from before there were names: asked once, and the button’s there after': async ({ctx, url, is}) => {
    await seed(ctx, url, late()); const p = await open(ctx, url); await ready(p); await quiet(p); await p.evaluate(() => { while (G.dmCard) dmClose(); }); await p.waitForFunction(() => !G.busy && !HC.k, null, {timeout: 30000}); await sleep(500);
    const sit = async id => { await p.evaluate(id => sitWith(id), id); await p.waitForFunction(() => CK, null, {timeout: 9000}); await sleep(1300); }, up = async () => { await p.evaluate(() => mgAbort()); await sleep(500); };
    await sit('bunny'); is('asked', await p.evaluate(() => !!CK.naming)); await p.tap('#ck-later'); await sleep(300); is('not yet: straight on to a cuddle', await p.evaluate(() => !CK.naming && CK.tool === 'pet' && $('#cu-tools').children.length >= 4)); is('Name it', await p.evaluate(() => $('#cu-name').textContent) === 'Name it'); await up();
    await sit('bunny'); is('not asked twice', await p.evaluate(() => !CK.naming)); await p.tap('#cu-name'); await sleep(300); const idea = await p.evaluate(() => $('#cu-extra .chip').textContent); await p.tap('#cu-extra .chip >> nth=0'); await p.tap('#ck-named'); await sleep(300);
    is('an idea, tapped', await p.evaluate(() => save.names.bunny) === idea && await p.evaluate(() => $('#cu-place').textContent) === idea, idea); is('and Rename from now on', await p.evaluate(() => $('#cu-name').textContent) === 'Rename'); is('still there with it', await p.evaluate(() => CK.tool === 'pet' && !CK.naming));
    await p.tap('#cu-name'); await sleep(300); is('or not', await p.evaluate(() => $('#ck-later').textContent) === `Keep ${idea}`); await p.tap('#ck-later'); is('kept', await p.evaluate(() => save.names.bunny) === idea); await up();
    is('nobody else is called that', await p.evaluate(n => { for (let i = 0; i < 30; i++) if (nameBox('bunny', 'x').includes(`data-name="${n}"`)) return false; return true; }, idea));
    await sit('grey'); is('Yuuki’s Yuuki', await p.evaluate(() => !CK.naming && !$('#cu-name').offsetParent)); await up(); is('every kind that lives here has ideas', await p.evaluate(() => [...FAM_KINDS, ...NC_KEYS, ...Object.keys(MF)].filter(k => !(KIN_NAMES[k] || []).length).join()) === '');
    is('no errors', !p.errs.length, p.errs);
  },
};
run(list);
