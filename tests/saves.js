// Her game is never lost: two tabs, a phone that won't read or write, a damaged save, a full phone.
const {seed, open, ready, main, seen, run, sleep, KEY, LATE} = require('./lib');
const WAS = JSON.parse(LATE[KEY]);
const mark = (p, n) => p.evaluate(n => { save.bag.apple = n; persist(); }, n);
const same = s => s && s.bag && s.rescued && s.rescued.length === WAS.rescued.length;
// what the phone does, from the very start of the page: window.PHONE says what's refused
const flaky = o => {
  window.PHONE = {...o};
  const {getItem, setItem} = Storage.prototype, idb = indexedDB.open;
  Storage.prototype.getItem = function (k) { if (PHONE.read && k === 'everbloom.save.v1') { PHONE.asked = (PHONE.asked || 0) + 1; if (PHONE.asked === PHONE.first) PHONE.read = false; throw new DOMException('refused', 'UnknownError'); } return getItem.call(this, k); };
  Storage.prototype.setItem = function (k, v) { if (PHONE.write && k === 'everbloom.save.v1') throw new DOMException('full', 'QuotaExceededError'); return setItem.call(this, k, v); };
  IDBFactory.prototype.open = function (...a) { if (PHONE.db) throw new DOMException('refused', 'SecurityError'); return idb.apply(this, a); };
};
// a game that's been opened and played, so it has its second copy
async function played(ctx, url, apples = 40) {
  await seed(ctx, url);
  const p = await open(ctx, url); await ready(p); await mark(p, apples); await p.evaluate(() => Store.flush()); await p.close();
}

run({
  'two tabs: the older one stops writing, and picks up the newest': async ({ctx, url, is}) => {
    await seed(ctx, url);
    const a = await open(ctx, url); await ready(a); await mark(a, 11);
    const b = await open(ctx, url); await ready(b); await sleep(200);
    is('the newer tab has what the older one did', await b.evaluate(() => save.bag.apple) === 11);
    is('the older tab says so', await seen(a, '#asleep')); is('the newer one doesn’t', !await seen(b, '#asleep'));
    await mark(b, 22);
    await mark(a, 5); await sleep(300);                                   // something still running in the old tab
    const s = await main(b);
    is('the newest progress is still there', s.bag.apple === 22, s.bag.apple);
    await Promise.all([a.waitForNavigation(), a.click('#asleep-go')]); await ready(a); await sleep(300);
    is('played here instead: it’s the newest', await a.evaluate(() => save.bag.apple) === 22);
    is('and now the other one sleeps', await seen(b, '#asleep')); is('not this one', !await seen(a, '#asleep'));
    await mark(a, 33); await mark(b, 6);
    is('it writes', (await main(a)).bag.apple === 33);
    is('no errors', !a.errs.length && !b.errs.length, [a.errs, b.errs]);
  },
  'two tabs: without any word between them (older phones), it still won’t write over': async ({ctx, url, is}) => {
    await seed(ctx, url);
    const mute = () => { delete window.BroadcastChannel; window.addEventListener('storage', e => e.stopImmediatePropagation(), true); };
    const a = await open(ctx, url, mute); await ready(a); await mark(a, 11);
    const b = await open(ctx, url, mute); await ready(b); await mark(b, 22);
    await mark(a, 5);
    is('the newest progress is still there', (await main(b)).bag.apple === 22);
    is('and the old tab has stopped', await seen(a, '#asleep'));
  },
  'two tabs: three quick ones at once end with one that plays': async ({ctx, url, is}) => {
    await seed(ctx, url);
    const l = await Promise.all([open(ctx, url), open(ctx, url), open(ctx, url)]);
    await Promise.all(l.map(ready)); await sleep(600);
    const on = await Promise.all(l.map(p => seen(p, '#asleep')));
    is('two asleep, one awake', on.filter(x => x).length === 2, on);
    for (const [i, p] of l.entries()) await mark(p, 50 + i);
    is('only the awake one wrote', (await main(l[0])).bag.apple === 50 + on.indexOf(false));
  },
  'a hidden tab that’s come back to reads the newest by itself': async ({ctx, url, is}) => {
    await seed(ctx, url);
    const a = await open(ctx, url); await ready(a);
    const b = await open(ctx, url); await ready(b); await mark(b, 22);
    await Promise.all([a.waitForNavigation(), a.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))]); await ready(a);
    is('it has it', await a.evaluate(() => save.bag.apple) === 22); is('and plays', !await seen(a, '#asleep'));
  },
  'startup: a moment’s refusal isn’t a new game': async ({ctx, url, is}) => {
    await seed(ctx, url);
    const p = await open(ctx, url, flaky, {read: true, first: 4}); await ready(p); await sleep(500);
    is('it was refused', await p.evaluate(() => PHONE.asked) === 4);
    is('it’s her game', same(await p.evaluate(() => save))); is('on the phone too', same(await main(p)));
  },
  'startup: refused for good, with a second copy, it plays from the copy': async ({ctx, url, is}) => {
    await played(ctx, url);
    const p = await open(ctx, url, flaky, {read: true}); await ready(p);
    is('it’s her game', await p.evaluate(() => save.bag.apple) === 40);
    await mark(p, 41); await p.evaluate(() => Store.flush());
    is('no fuss about it', !await seen(p, '#unsaved'));
    await p.close();
    const q = await open(ctx, url); await ready(q);
    is('and what she did then is kept', await q.evaluate(() => save.bag.apple) === 41, await q.evaluate(() => save.bag.apple));
  },
  'startup: everything refused, she’s told, and nothing’s written': async ({ctx, url, is}) => {
    await seed(ctx, url);
    const p = await open(ctx, url, flaky, {read: true, db: true});
    await p.waitForSelector('#loading.ask', {timeout: 15000});
    is('it hasn’t started a new game', !await p.evaluate(() => !!save));
    is('two ways on', await seen(p, '#ld-go') && await seen(p, '#ld-or'));
    await p.evaluate(() => { PHONE.read = PHONE.db = false; });
    await p.click('#ld-go'); await ready(p);
    is('then it’s her game', same(await p.evaluate(() => save)));
  },
  'startup: played without saving, her old game comes back whole': async ({ctx, url, is}) => {
    await seed(ctx, url);
    const p = await open(ctx, url, flaky, {read: true, db: true});
    await p.waitForSelector('#loading.ask', {timeout: 15000}); await p.click('#ld-or'); await ready(p); await sleep(400);
    is('a new one, for now', await p.evaluate(() => save.rescued.length) === 0);
    await p.evaluate(() => persist()); await sleep(300);
    is('and it says it isn’t saving', await seen(p, '#unsaved'));
    await p.evaluate(() => { PHONE.read = false; persist(); }); await sleep(200);
    is('it wasn’t written over', same(await main(p))); is('she’s told it’s back', await seen(p, '#asleep'));
    await Promise.all([p.waitForNavigation(), p.click('#asleep-go')]);
    await p.evaluate(() => { window.PHONE && (PHONE.read = PHONE.db = false); }); await ready(p);
    is('her game', same(await p.evaluate(() => save)));
  },
  'the save’s gone from the phone, but the second copy isn’t: game and photos back': async ({ctx, url, is}) => {
    await seed(ctx, url, undefined, {'everbloom.photo.0': 'data:image/png;base64,AAAA'}); await played(ctx, url, 44);
    const w = await ctx.newPage(); await w.route('**/seed', r => r.fulfill({contentType: 'text/html', body: 'x'})); await w.goto(url + 'seed'); await w.evaluate(() => localStorage.clear()); await w.close();
    const p = await open(ctx, url); await ready(p);
    is('her game', await p.evaluate(() => save.bag.apple) === 44); is('her photo', await p.evaluate(() => Store.photo(0)) === 'data:image/png;base64,AAAA');
  },
  'a slow second copy that turns up late is still found': async ({ctx, url, is}) => {
    await played(ctx, url, 45);
    const slow = () => { localStorage.removeItem('everbloom.save.v1'); const o = IDBFactory.prototype.open; const t = Date.now(); let n = 0; IDBFactory.prototype.open = function (...a) { const real = o.apply(this, a); if (n++) return real; const fake = {}; for (const k of ['onsuccess', 'onerror', 'onupgradeneeded']) Object.defineProperty(fake, k, {set(f) { real[k] = e => setTimeout(() => f && f(e), Math.max(0, 6000 - (Date.now() - t))); }}); Object.defineProperty(fake, 'result', {get: () => real.result}); return fake; }; };
    const p = await ctx.newPage(); let first = true;
    await p.exposeFunction('firstTime', () => { const f = first; first = false; return f; });
    await p.route('**/seed', r => r.fulfill({contentType: 'text/html', body: 'x'})); await p.goto(url + 'seed');
    await p.close();
    const q = await open(ctx, url, `if (!sessionStorage.getItem('slowed')) { sessionStorage.setItem('slowed', '1'); (${slow})(); }`); await ready(q);
    is('a new game, as far as it knows', await q.evaluate(() => save.rescued.length) === 0);
    await q.waitForFunction(() => Store.asleep === 'other', null, {timeout: 9000});
    await Promise.all([q.waitForNavigation(), q.click('#asleep-go')]); await ready(q);
    is('her game', await q.evaluate(() => save.bag.apple) === 45);
  },
  'a damaged save, with a second copy: nothing to notice': async ({ctx, url, is}) => {
    await played(ctx, url, 46); await seed(ctx, url, '{"v":1,"bag":{"app');
    const p = await open(ctx, url); await ready(p);
    is('her game', await p.evaluate(() => save.bag.apple) === 46); await mark(p, 47);
    is('mended', (await main(p)).bag.apple === 47); is('the damaged one’s kept', await p.evaluate(() => localStorage.getItem('everbloom.save.damaged').startsWith('{"v":1')));
  },
  'a damaged save and no copy: she’s asked': async ({ctx, url, is}) => {
    await seed(ctx, url, '{"v":1,"bag":{"app');
    const p = await open(ctx, url); await p.waitForSelector('#loading.ask', {timeout: 15000});
    is('not touched', await p.evaluate(k => localStorage.getItem(k), KEY) === '{"v":1,"bag":{"app');
    await p.click('#ld-or'); await ready(p); await p.evaluate(() => persist());
    is('a new one, that she chose', (await main(p)).v === 1); is('the damaged one’s kept', await p.evaluate(() => localStorage.getItem('everbloom.save.damaged').startsWith('{"v":1')));
  },
  'a save from a newer Everbloom isn’t touched': async ({ctx, url, is}) => {
    const t = LATE[KEY].replace('"v":1', '"v":2'); await seed(ctx, url, t);
    const p = await open(ctx, url); await p.waitForSelector('#loading.ask', {timeout: 15000}); await sleep(300);
    is('not touched', await p.evaluate(k => localStorage.getItem(k), KEY) === t); is('one way on', await seen(p, '#ld-go') && !await seen(p, '#ld-or'));
  },
  'a full phone: the second copy has it, and it’s there next time': async ({ctx, url, is}) => {
    await seed(ctx, url);
    const p = await open(ctx, url, flaky, {}); await ready(p); await mark(p, 7); await p.evaluate(() => { PHONE.write = true; }); await mark(p, 48); await sleep(500);
    is('no fuss', !await seen(p, '#unsaved')); is('the old one’s whole', (await main(p)).bag.apple === 7);
    await p.close(); const q = await open(ctx, url); await ready(q);
    is('it’s there', await q.evaluate(() => save.bag.apple) === 48);
  },
  'neither will take it: she’s told, and it goes in when it can': async ({ctx, url, is}) => {
    await seed(ctx, url);
    const p = await open(ctx, url, flaky, {db: true}); await ready(p); await p.evaluate(() => { PHONE.write = true; }); await mark(p, 49); await sleep(400);
    is('the note’s up', await seen(p, '#unsaved'));
    await p.evaluate(() => { PHONE.write = false; }); await p.click('#unsaved-try'); await sleep(500);
    is('it’s in', (await main(p)).bag.apple === 49); is('and the note’s gone', !await seen(p, '#unsaved'));
  },
  'nobody’s played here: a new game, straight away': async ({ctx, url, is}) => {
    const t = Date.now(), p = await open(ctx, url); await ready(p);
    is('new', await p.evaluate(() => G.fresh)); is('quick', Date.now() - t < 6000, Date.now() - t);
    is('and it’s kept', (await main(p)).v === 1, await main(p)); is('no errors', !p.errs.length, p.errs);
  },
  'starting again keeps the old one aside': async ({ctx, url, is}) => {
    await played(ctx, url, 51); const p = await open(ctx, url); await ready(p);
    is('it said it had', await p.evaluate(() => Store.startOver())); await p.reload(); await ready(p);
    is('new', await p.evaluate(() => G.fresh)); const l = await p.evaluate(async () => (await Store.aside()).map(c => JSON.parse(c.text).bag.apple));
    is('the old one’s aside', l.length === 1 && l[0] === 51, l);
  },
}, 3);
