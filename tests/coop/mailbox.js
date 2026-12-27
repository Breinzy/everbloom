// The mailbox: something from one of them to the other, spent once, opened once, and a heart back.
//   node tests/coop/mailbox.js [part of a name]        on the pretend ranch
//   REAL=1 node tests/coop/mailbox.js                  on the real one here (supabase start)
const REAL = !!process.env.REAL, {run, sleep, inside, till, HERE} = REAL ? require('./reallib.js') : require('./lib.js');
const PLANS = require(HERE + '/game/coop/plans.js'), id = () => crypto.randomUUID();
// (sent straight, then a look: what the game does after every tap of its own)
const act = async (x, kind, o = {}) => { const r = await x.act({kind, actionId: id(), ...o}); await x.p.evaluate(() => EBShared.parts.world.refresh()).catch(() => {}); return r; };
const look = x => x.p.evaluate(() => EBShared.parts.world.refresh());
const tap = (x, px, py) => x.p.evaluate(([a, b]) => { EB.tap(a, b); }, [px, py]);
const click = (x, sel) => x.p.evaluate(s => { const e = document.querySelector(s); if (e && !e.disabled) e.click(); return !!e && !e.disabled; }, sel), shows = (x, sel) => till(x.p, s => !!document.querySelector(s), sel, 9000);
const body = x => x.p.evaluate(() => document.querySelector('#sheet-body').textContent), title = x => x.p.evaluate(() => document.querySelector('#sheet-title').textContent), again = x => x.p.goto(x.home).then(() => inside(x.p));
const mail = x => x.p.evaluate(() => EBShared.parts.world.snap.post), waits = x => x.p.evaluate(() => EBShared.parts.mailbox.mine().length);
const post = (x, what, words = '') => act(x, 'post', {what, words}), kinds = async (r, k) => (await r.events()).filter(e => e.kind === k).length;
const shut = x => x.p.evaluate(() => closeSheet()), said = (x, re) => till(x.p, s => { const n = document.querySelector('#eb-note'); return n && !n.classList.contains('hide') && new RegExp(s).test(n.textContent); }, re, 9000);

run({
  'both want the last two strawberries: one of them gets to give them': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('strawberry', 2);
    const r = await Promise.all([post(her, 'berries'), post(alec, 'berries')]); is('one yes, one short', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'short').length === 1, r);
    is('spent once', !(await ranch.basket()).strawberry); is('one line in the book', await kinds(ranch, 'post') === 1);
  },
  'only what’s asked for, and words that are words': async ({two, is}) => {
    const {her, ranch} = await two(); await ranch.give('carrot', 9); const rev = await ranch.rev();
    for (const bad of [{what: 'car', words: ''}, {what: 'constructor', words: ''}, {what: 'wild'}, {what: 'wild', words: 7}, {what: 'wild', words: null}, {what: 'wild', words: ' hello'}, {what: 'wild', words: 'a\nb'}, {what: 'wild', words: 'x'.repeat(PLANS.words + 1)}, {what: 'wild', words: '', seat: 'alec'}, {what: ['wild'], words: ''}, {words: 'hello'}]) { const r = await post2(her, bad); is('refused: ' + JSON.stringify(bad).slice(0, 60), r.no === 'bad_request', r); }
    for (const k of ['open', 'heart', 'unpost']) for (const bad of [{}, {id: 'x'}, {id: 7}, {id: id().toUpperCase()}, {id: id(), n: 1}]) { const r = await act(her, k, bad); is(`refused: ${k} ${JSON.stringify(bad)}`, r.no === 'bad_request', r); }
    is('nothing there', (await act(her, 'open', {id: id()})).code === 'gone' && (await act(her, 'unpost', {id: id()})).code === 'gone'); is('a note with nothing on it', (await post(her, 'note')).code === 'empty'); is('as it was', await ranch.rev() === rev && (await ranch.basket()).carrot === 9);
    is('as long as it may be', (await post(her, 'note', 'é'.repeat(PLANS.words))).ok); is('and a little face', (await post(her, 'note', '👩‍🌾 ❤️ “quite”')).ok);
  },
  'what it is stays a secret till it’s opened': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('pumpkin', 1); await post(alec, 'pumpkin', 'It fell off a cart'); await look(her);
    const all = JSON.stringify(await her.p.evaluate(() => EBShared.parts.world.snap)); is('her phone doesn’t know', !/fell off/.test(all) && !/"what":"pumpkin"/.test(all) && !/pumpkin/.test(JSON.stringify(await mail(her))), await mail(her));
    const [m] = await mail(her); is('only that there’s a parcel', m.gift === true && m.opened === null && m.by === 'alec' && m.what === undefined, m); is('his does', (await mail(alec))[0].words === 'It fell off a cart');
    is('open', (await act(her, 'open', {id: m.id})).ok); is('now she does', (await mail(her))[0].what === 'pumpkin' && (await mail(her))[0].words === 'It fell off a cart');
  },
  'opened once, by the one it’s for; one heart': async ({two, is}) => {
    const {her, alec, ranch} = await two(); const {id: n} = await post(alec, 'wild', 'For the windowsill');
    is('he can’t open it', (await act(alec, 'open', {id: n})).code === 'gone'); is('no heart for what’s shut', (await act(her, 'heart', {id: n})).code === 'shut'); const o = await Promise.all([1, 2, 3].map(() => act(her, 'open', {id: n}))); is('open is open', o.every(x => x.ok) && o.filter(x => x.same).length === 2, o);
    is('too late to have it back', (await act(alec, 'unpost', {id: n})).code === 'opened'); is('nor thank himself', (await act(alec, 'heart', {id: n})).code === 'gone'); const h = await Promise.all([1, 2, 3].map(() => act(her, 'heart', {id: n}))); is('one heart', h.every(x => x.ok) && h.filter(x => x.same).length === 2, h);
    is('one line for it', await kinds(ranch, 'heart') === 1); is('he sees it', await till(alec.p, () => !!EBShared.parts.world.snap.post[0].heart)); is('and nothing’s in the basket for it', !(await ranch.basket()).daisy);
  },
  'taken back: all of it, once, and nobody’s told': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('lavender', 1); await ranch.give('sunflower', 1); await alec.p.goto('about:blank'); const {id: n} = await post(her, 'posy', 'Hm'); is('spent', !(await ranch.basket()).lavender && !(await ranch.basket()).sunflower);
    const r = await Promise.all([1, 2, 3].map(() => act(her, 'unpost', {id: n}))); is('once', r.filter(x => x.ok).length === 1 && r.filter(x => x.code === 'gone').length === 2, r); const b = await ranch.basket(); is('one of each, back', b.lavender === 1 && b.sunflower === 1, b);
    is('the book’s forgotten it', await kinds(ranch, 'post') === 0); await again(alec); await sleep(2600); is('and he isn’t told', await alec.p.evaluate(() => sheetOpen() !== 'since') && await waits(alec) === 0);
  },
  'she opens it as he takes it back: one or the other': async ({two, is}) => {
    const {her, alec, ranch} = await two();
    for (let i = 0; i < 4; i++) {
      await ranch.give('carrot', 2); const {id: n} = await post(alec, 'carrots', 'No. ' + i), [o, u] = await Promise.all(i % 2 ? [act(her, 'open', {id: n}), act(alec, 'unpost', {id: n})] : [act(alec, 'unpost', {id: n}), act(her, 'open', {id: n})].reverse());
      const b = (await ranch.basket()).carrot || 0; is(`${i}: one of them`, (o.ok && u.code === 'opened' && b === 0) || (u.ok && o.code === 'gone' && b === 2), {o, u, b});
    }
  },
  'three at a time, each': async ({two, is}) => {
    const {her, alec} = await two(); const r = []; for (let i = 0; i < 4; i++) r.push(await post(her, 'note', 'No. ' + i)); is('the fourth waits', r.slice(0, 3).every(x => x.ok) && r[3].code === 'full', r); is('he’s got room of his own', (await post(alec, 'wild')).ok);
    is('all three there for him', await till(alec.p, () => EBShared.parts.mailbox.mine().length === 3)); await her.p.evaluate(() => EBShared.parts.mailbox.open()); is('and it says so', /That’s all it holds/.test(await body(her)) && !await click(her, '[data-post=new]'), await body(her));
    is('he reads one', (await act(alec, 'open', {id: r[0].id})).ok); is('and there’s room', (await post(her, 'note', 'Another')).ok);
  },
  'it breaks halfway: nothing’s spent; and the same tap twice is one': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('strawberry', 2); const a = {kind: 'post', actionId: id(), what: 'berries', words: 'Quick, before the birds'};
    await ranch.failing(true); is('no', (await her.act(a)).no === 'broken'); is('still two', (await ranch.basket()).strawberry === 2); await look(her); is('nothing in the box', (await mail(her)).length === 0); await ranch.failing(false);
    const r = [await her.act(a), await her.act(a)]; is('then it goes, once', r.every(x => x.ok) && r[0].id === r[1].id, r); await look(alec); is('one of them', await waits(alec) === 1 && !(await ranch.basket()).strawberry);
    await act(alec, 'open', {id: r[0].id}); await ranch.failing(true); is('a heart that breaks', (await alec.act({kind: 'heart', actionId: id(), id: r[0].id})).no === 'broken'); await ranch.failing(false); await look(alec); is('isn’t sent', (await mail(alec))[0].heart === null); is('and then it is', (await act(alec, 'heart', {id: r[0].id})).ok);
  },
  'by hand: he leaves her a posy, she opens it, and a heart goes back': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('lavender', 1); await ranch.give('sunflower', 1); await look(alec); for (const x of [her, alec]) await shut(x);
    await tap(alec, 245, 200); is('nothing in it yet', await shows(alec, '[data-post=new]') && await title(alec) === 'Our mailbox'); await click(alec, '[data-post=new]'); is('what to leave', await shows(alec, '[data-gift=posy]')); is('no pumpkin to give', !await click(alec, '[data-gift=pumpkin]')); await click(alec, '[data-gift=posy]');
    await alec.p.focus('#eb-words'); await alec.p.keyboard.type('Found these by the   gate'); is('he isn’t walking about', await alec.p.evaluate(() => sheetOpen() === 'post' && !witch.moving)); await click(alec, '[data-post=post]'); is('left', await till(alec.p, () => sheetOpen() !== 'post' && EBShared.parts.world.snap.post.length === 1));
    is('spent', !(await ranch.basket()).lavender && !(await ranch.basket()).sunflower); is('she’s told', await said(her, 'left you something in the mailbox')); await tap(her, 245, 200); is('a parcel', await shows(her, '.ebgift') && /From Alec/.test(await title(her))); is('and it stops telling her', await her.p.evaluate(() => document.querySelector('#eb-note').classList.contains('hide')));
    await click(her, '.ebgift'); is('a posy', await till(her.p, () => /A posy/.test(document.querySelector('#sheet-title').textContent) && /Found these by the gate/.test(document.querySelector('#sheet-body').textContent)), await body(her)); await click(her, '[data-post=heart]'); is('sent', await till(her.p, () => !!document.querySelector('.ebsent') && !document.querySelector('[data-post=heart]')));
    is('he’s told', await said(alec, 'sent you a heart, for the posy')); await click(her, '[data-post=done]'); is('and she’s back outside', await her.p.evaluate(() => !sheetOpen())); for (const x of [her, alec]) is(`${x.uid} sees it in the jar`, await x.p.evaluate(() => EBShared.parts.mailbox.vase() && EBShared.parts.mailbox.vase().what === 'posy'));
    await tap(her, 245, 200); is('kept', await shows(her, '[data-post=read]') && /Found these by the gate/.test(await body(her)) && /From Alec, today/.test(await body(her)), await body(her)); await click(her, '[data-post=read]'); is('to read again', await till(her.p, () => !!document.querySelector('.ebwords')));
  },
  'one of them at a time: he leaves it and goes, she finds it, and he hears': async ({two, is}) => {
    const {her, alec} = await two(); await her.p.goto('about:blank'); await post(alec, 'wild', 'Morning'); await alec.p.goto('about:blank'); await again(her);
    is('she’s told', await till(her.p, () => sheetOpen() === 'since' && /Alec left you something/.test(document.querySelector('#sheet-body').textContent), null, 9000), await body(her)); is('but not what', !/flowers|Morning/.test(await body(her)), await body(her));
    await click(her, '[data-since="0"]'); is('and shown where', await till(her.p, () => (EBShared.parts.people.pointing() || {}).label === 'The mailbox' || Math.hypot(witch.x - 277, witch.y - 221) < 36)); await tap(her, 245, 200); await shows(her, '[data-post=open]'); await click(her, '.btn[data-post=open]'); await shows(her, '[data-post=heart]'); await click(her, '[data-post=heart]'); await shows(her, '.ebsent');
    await her.p.goto('about:blank'); await again(alec); is('he hears', await till(alec.p, () => sheetOpen() === 'since' && /Wren sent you a heart/.test(document.querySelector('#sheet-body').textContent) && /For the flowers/.test(document.querySelector('#sheet-body').textContent), null, 9000), await body(alec));
  },
  'words are only ever words': async ({two, is}) => {
    const {her, alec} = await two(), nasty = '<img src=x onerror="window.OOPS=1"><b>hi</b>&amp;'; const {id: n} = await post(alec, 'note', nasty); await look(her); await shut(her); await tap(her, 245, 200); is('she reads it as he wrote it', await till(her.p, t => (document.querySelector('.ebwords') || {textContent: ''}).textContent.startsWith(t), nasty, 9000), await body(her));
    await her.p.evaluate(() => EBShared.parts.mailbox.open()); is('and in the list', (await body(her)).includes(nasty)); await alec.p.evaluate(() => EBShared.parts.mailbox.open()); is('and on his', await till(alec.p, t => document.querySelector('#sheet-body').textContent.includes(t), nasty)); await sleep(300);
    for (const x of [her, alec]) is(`${x.uid}: nothing ran`, await x.p.evaluate(() => window.OOPS === undefined && !document.querySelector('#sheet-body b b') && !document.querySelector('#sheet-body img[src=x]'))); is('opened', !!(await mail(her)).find(m => m.id === n).opened);
  },
  'the ranch changes while he’s writing: his words stay': async ({two, is}) => {
    const {her, alec, ranch} = await two(); await ranch.give('strawberry', 2); await look(alec); await alec.p.evaluate(() => { closeSheet(); EBShared.parts.mailbox.fresh(); }); await click(alec, '[data-gift=berries]'); await alec.p.focus('#eb-words'); await alec.p.keyboard.type('These are the last');
    await post(her, 'berries', 'Snap'); is('there aren’t any now', await till(alec.p, () => document.querySelector('[data-gift=berries]').disabled && document.querySelector('.ebgifts .on').dataset.gift === 'wild')); is('what he’s written’s there, and he’s still writing', await alec.p.evaluate(() => document.querySelector('#eb-words').value === 'These are the last' && document.activeElement.id === 'eb-words'));
    await alec.p.evaluate(() => { closeSheet(); EBShared.parts.mailbox.fresh(); }); is('and if he looks away', await alec.p.evaluate(() => document.querySelector('#eb-words').value === 'These are the last')); await click(alec, '[data-post=post]'); is('off it goes', await till(her.p, () => EBShared.parts.mailbox.mine().length === 1));
  },
  'the last twelve are kept, and the newest is first': async ({two, is}) => {
    const {her, alec} = await two(); for (let i = 0; i < 14; i++) { const {id: n} = await post(alec, 'note', 'No. ' + i); await act(her, 'open', {id: n}); } await post(alec, 'wild'); await look(alec);
    for (const x of [her, alec]) { const l = await mail(x); is(`${x.uid}: thirteen`, l.length === 13 && l[0].opened === null && l[1].words === 'No. 13' && l[12].words === 'No. 2', l.map(m => m.words)); }
  },
  'every present costs what it says': async ({two, is, db}) => {
    if (REAL) { const l = await db('select what, cost from ranch.gifts order by what'); is('the database says the same', l.length === Object.keys(PLANS.gifts).length && l.every(g => JSON.stringify(Object.entries(g.cost).sort()) === JSON.stringify(Object.entries(PLANS.gifts[g.what]).sort())), l); }
    const {her, alec, ranch} = await two(); for (const [what, cost] of Object.entries(PLANS.gifts)) { for (const k in cost) await ranch.give(k, 5); const r = await post(her, what, 'Here'), b = await ranch.basket(); is(what, r.ok && Object.entries(cost).every(([k, n]) => b[k] === 5 - n), {r, b}); await act(alec, 'open', {id: r.id}); is('and it isn’t supplies again', JSON.stringify(await ranch.basket()) === JSON.stringify(b)); }
  },
  'a ranch that doesn’t know about it yet: no mailbox': async ({two, is}) => {
    const {her} = await two(); await her.p.evaluate(() => { const W = EBShared.parts.world, a = W.apply; W.apply = s => { delete s.post; a(s); }; delete W.snap.post; closeSheet(); }); await tap(her, 245, 200); await sleep(1500); is('nothing opens', await her.p.evaluate(() => sheetOpen() !== 'post')); await her.p.evaluate(() => EBShared.parts.stage.book()); is('and the book doesn’t mention it', !/mailbox/.test(await body(her)));
  },
});
function post2(x, o) { return act(x, 'post', o); }
