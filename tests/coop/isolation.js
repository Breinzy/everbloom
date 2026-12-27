// Our Ranch and her own story, on the same phone at the same address (as close as they could
// ever be): whatever's done at one, the other's untouched.
//   node tests/coop/isolation.js [part of a name]
const {run, build, inside, at, watch, serve, sleep, LATE, KEY, HERE} = require('./lib.js');
const {spawnSync, execSync} = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');

const PHOTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const EXTRA = {'everbloom.photo.0': PHOTO, 'everbloom.look.v2': JSON.stringify({style: 'bob', hatOn: true, name: 'Someone'}), 'everbloom.sound': 'off', 'everbloom.open': JSON.stringify({id: 'another-tab', at: 1}), 'everbloom.dev': '1'};
// her story, a photo, her looks, her sound, the tab that has it open, and the second copy
async function fill(ctx, url) {
  const p = await ctx.newPage();
  await p.route('**/seed', r => r.fulfill({contentType: 'text/html', body: 'seed'}));
  await p.goto(url + 'seed');
  await p.evaluate(async ([k, t, m]) => {
    localStorage.setItem(k, t); for (const x in m) localStorage.setItem(x, m[x]);
    await new Promise((ok, no) => {
      const q = indexedDB.open('everbloom', 1);
      q.onupgradeneeded = () => { q.result.createObjectStore('games', {keyPath: 'gid'}); q.result.createObjectStore('photos'); };
      q.onsuccess = () => { const d = q.result, w = d.transaction(['games', 'photos'], 'readwrite'); w.objectStore('games').put({gid: 'hers', n: 41, text: t}); w.objectStore('photos').put(m['everbloom.photo.0'], 'hers:0'); w.oncomplete = () => { d.close(); ok(); }; };
      q.onerror = no;
    });
  }, [KEY, LATE[KEY], EXTRA]);
  await p.close();
}
async function look(ctx, url) {                                              // everything of hers, read by a page that has nothing to do with either
  const p = await ctx.newPage();
  await p.route('**/seed', r => r.fulfill({contentType: 'text/html', body: 'seed'}));
  await p.goto(url + 'seed');
  const all = await p.evaluate(async () => {
    const o = {ls: {}, db: {}};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('everbloom')) o.ls[k] = localStorage.getItem(k); }
    o.dbs = (await indexedDB.databases()).map(d => d.name + d.version);
    await new Promise((ok, no) => {
      const q = indexedDB.open('everbloom');
      q.onsuccess = () => { const d = q.result, w = d.transaction([...d.objectStoreNames]); for (const n of d.objectStoreNames) { const r = w.objectStore(n).getAll(); r.onsuccess = () => { o.db[n] = r.result; }; } w.oncomplete = () => { d.close(); ok(); }; };
      q.onerror = no;
    });
    return o;
  });
  await p.close();
  return JSON.stringify(all);
}

run({
  'her story, photo, looks, sound, tab and second copy are untouched by a visit': async ({ctx, url, is}) => {
    const c = await ctx(); await fill(c, url);
    const was = await look(c, url);
    let p = watch(await c.newPage());
    await p.goto(url + 'our-ranch.html?zone=town&dev=1&intro=1&weather=storm'); await inside(p);
    const s = await p.evaluate(() => ({zone: G.zone, intro: !!G.intro, rescued: save.rescued.length, w: weatherNow(), dev: location.search}));
    is('it opens at the ranch, whatever the address says', s.zone === 'home' && !s.intro && !s.rescued && s.w === 'sunny' && s.dev === '', s);
    await p.evaluate(() => EB.tap(witch.x + 40, witch.y + 30)); await sleep(900);
    is('she walks', await p.evaluate(() => Math.hypot(witch.x - 297, witch.y - 205) > 12));
    // out by the woods, by the door, and by the old functions themselves
    await p.evaluate(() => { [witch.x, witch.y] = [495, 60]; walkTo(495, 30); });
    await p.waitForFunction(() => sheetOpen() === 'edge', null, {timeout: 6000});
    // the farmhouse is open to both of them. In there, too, nothing of hers is reached: not her furniture, her aquarium, or her bed
    await p.evaluate(() => { closeSheet(); lookAt(Z.spots.find(s => s.id === 'door')); }); is('the door goes in', await p.waitForFunction(() => G.zone === 'cabin' && !G.fade, null, {timeout: 6000}).then(() => true, () => false));
    is('and it’s not her own she’s in', await p.evaluate(() => { for (const s of Z.spots) { lookAt(s); closeSheet(); } persist(); return !save.decor && !save.aquarium && !Z.spots.some(s => s.go && s.go.to !== 'home') && G.zone === 'cabin'; }));
    await p.evaluate(() => enterZone('home', 'door')); is('and out again', await p.evaluate(() => G.zone === 'home' && Math.hypot(witch.x - 297, witch.y - 205) < 26));
    await p.evaluate(() => { closeSheet(); enterZone('whisperwood', 'south'); }); is('and nothing goes there', await p.evaluate(() => G.zone === 'home'));
    // every old way of getting, giving or saving, called straight
    const had = await p.evaluate(() => {
      const bag = JSON.stringify(save.bag), beds = JSON.stringify(save.beds.map(b => b && [b.id, b.crop, b.ripe]));
      closeSheet();
      gain('honey', 5); take('seed_radish', 1); harvest(5); plant(7, 'radish'); water(6); tend(5); markSpot(Z.spots[1]); rescue('fox'); brew('tart'); persist(); saveFailed(); throwBall(); zoomies(true); startCast(685, 470); together(() => persist());
      for (const s of Z.spots) if (s.give) lookAt(s);
      dispatchEvent(new Event('pagehide')); dispatchEvent(new Event('visibilitychange'));
      localStorage.setItem('everbloom.save.v1', 'gone'); localStorage.removeItem('everbloom.photo.0'); localStorage.clear(); sessionStorage.setItem('everbloom.trial', 1);
      let db = 'opened'; try { indexedDB.open('everbloom', 1); } catch (e) { db = 'no'; }
      try { indexedDB.deleteDatabase('everbloom'); } catch (e) { db += ' no'; }
      return {same: bag === JSON.stringify(save.bag) && beds === JSON.stringify(save.beds.map(b => b && [b.id, b.crop, b.ripe])), db, blocked: EBShared.blocked.length, guarded: EBShared.guarded.length, ball: BALL.state};
    });
    is('nothing changed hands', had.same && had.blocked >= 12 && had.ball === 'ground', had);
    is('the second copy can’t be opened from here', had.db === 'no no' && had.guarded >= 5, had);
    await p.evaluate(() => document.querySelector('#sound').click()); await sleep(200);
    is('sound here is its own', await p.evaluate(() => localStorage.getItem('ebranch.sound')) !== null);
    await p.reload(); await inside(p);
    await p.evaluate(() => EBShared.story()); await at(p, 'mine');
    is('her story’s offered, as it’s here', await p.evaluate(() => /Go to My Ranch/.test(document.querySelector('#door').textContent)));
    await p.close();
    const now = await look(c, url);
    is('all of hers is just as it was', now === was, {was: was.length, now: now.length});
  },
  'then her own ranch opens as she left it': async ({ctx, url, is}) => {
    const c = await ctx(); await fill(c, url);
    let p = watch(await c.newPage());
    await p.goto(url + 'our-ranch.html'); await inside(p);
    await p.evaluate(() => { EBShared.story(); document.querySelector('#door [data-do=solo]').click(); });
    await p.waitForFunction(() => window.EB && EB.ready && !window.EBShared, null, {timeout: 25000});
    const s = await p.evaluate(k => ({r: save.rescued.length, bag: Object.keys(save.bag).length, gate: !!document.querySelector('#door'), ours: !!document.querySelector('#eb-ours')}), KEY), L = JSON.parse(LATE[KEY]);
    is('the same story', s.r === L.rescued.length && s.r > 3 && !s.gate && s.ours, s);
    await p.evaluate(() => document.querySelector('#eb-ours').click()); await inside(p);
    const h = await p.evaluate(() => [Math.round(witch.x), Math.round(witch.y), save.rescued.length]);
    is('and back, at the front door, with none of it', h[0] === 270 && h[1] === 214 && h[2] === 0, h);
  },
  'no story at this address: none is started': async ({ctx, url, is}) => {
    const c = await ctx(), p = watch(await c.newPage());
    await p.goto(url + 'our-ranch.html'); await inside(p);
    await p.evaluate(() => EBShared.story()); await at(p, 'mine');
    const t = await p.evaluate(() => document.querySelector('#door').textContent);
    is('she’s told where it is', /Home Screen/.test(t) && !/Go to My Ranch/.test(t), t);
    await p.goto(url); await p.waitForSelector('#door'); await sleep(1500);
    const q = await p.evaluate(() => [!!window.EB, typeof G, Object.keys(localStorage).filter(k => k.startsWith('everbloom'))]);
    is('the page asks first, with no game running', !q[0] && q[1] === 'undefined' && !q[2].length, q);
    await p.evaluate(() => document.querySelector('#door [data-do=new]').click()); await p.waitForFunction(() => window.EB && EB.ready && G.intro, null, {timeout: 25000});
  },
  'not set up: it says so, and her own is a tap away': async ({ctx, is, b}) => {
    const site = build([]), srv = await serve(site.dir), c = await ctx(); await fill(c, srv.url);
    const p = watch(await c.newPage()); await p.goto(srv.url + 'our-ranch.html'); await at(p, 'unavailable');
    is('unavailable', await p.evaluate(() => /Shared ranch unavailable/.test(document.querySelector('#door').textContent) && !window.EB && typeof save === 'undefined'));
    is('no pretend ranch in it', !fs.existsSync(path.join(site.dir, 'coop/fake.js')));
    await p.evaluate(() => document.querySelector('#door [data-do=mine]').click());
    await p.evaluate(() => document.querySelector('#door [data-do=solo]').click());
    await p.waitForFunction(() => window.EB && EB.ready && !window.EBShared, null, {timeout: 25000});
    is('her own', await p.evaluate(() => save.rescued.length > 3));
    await p.close(); srv.close();
  },
  'half a ranch, or none, is never an empty new one': async ({ctx, url, is}) => {
    for (const [what, how, door] of [['no answer', 'throw', 'trouble'], ['nothing in it', 'empty', 'trouble'], ['someone else', 'stranger', 'stranger'], ['switched off', 'shut', 'shut']]) {
      const c = await ctx(), p = watch(await c.newPage());
      await c.exposeBinding('ebBridge', async (_, w) => w === 'join' ? (how === 'throw' ? {code: 'offline'} : how === 'empty' ? {value: {seat: 'her'}} : {code: how}) : {value: null});
      await p.addInitScript(() => localStorage.setItem('ebranch.fake.user', '"her"'));
      await p.goto(url + 'our-ranch.html'); await at(p, door);
      is(what + ': the gate, and no game behind it', await p.evaluate(() => !window.EB && typeof save === 'undefined' && !EBShared.parts.world));
    }
  },
  'the solo build is the one that’s live, file for file, and still plays without signal': async ({ctx, is}) => {
    const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ebapp-')), 'app');
    const r = spawnSync('python3', [path.join(HERE, 'tools/app/build.py'), dir], {encoding: 'utf8'}), v = (/version (\w+)/.exec(r.stdout) || [])[1];
    const live = (/app build `(\w+)`/.exec(fs.readFileSync(path.join(HERE, 'docs/coop-progress.md'), 'utf8')) || [])[1];
    is('the same fingerprint', v === live, {built: v, live});
    const mix = execSync(`grep -rlE "EBShared|EB_COOP|coop/" ${dir} || true`, {encoding: 'utf8'}); is('nothing of the shared ranch in it', mix === '', mix);
    // the app at the top of an address and the preview under it: the app's worker is over both
    const site = build(['--fake']); fs.cpSync(site.dir, path.join(dir, 'p'), {recursive: true});
    const srv = await serve(dir), c = await ctx(); await fill(c, srv.url);
    let p = watch(await c.newPage()); await p.goto(srv.url); await p.waitForFunction(() => window.EB && EB.ready, null, {timeout: 25000});
    await p.waitForFunction(() => APP.kept, null, {timeout: 40000});        // (never an async condition here: Playwright doesn't wait for those)
    const had = await p.evaluate(async () => (await caches.keys()).join()); await p.close();
    p = watch(await c.newPage()); await p.goto(srv.url + 'p/our-ranch.html'); await inside(p); await p.evaluate(() => EB.tap(320, 240)); await sleep(500);
    is('no worker of its own', await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length) === 1); await p.close();
    srv.down = true;
    p = watch(await c.newPage()); await p.goto(srv.url); await p.waitForFunction(() => window.EB && EB.ready, null, {timeout: 25000});
    const s = await p.evaluate(async () => ({r: save.rescued.length, c: (await caches.keys()).join()}));
    is('no signal, and her story opens', s.r > 3 && s.c === had, s); await p.close(); srv.close(); fs.rmSync(path.dirname(dir), {recursive: true, force: true});
  },
  'a production build won’t make one, and no flag means none': async ({is}) => {
    const a = build(['--fake'], {VERCEL_ENV: 'production'}); is('stops', a.code === 1 && /never goes in a production/.test(a.said) && !fs.existsSync(a.dir), a);
    // what Vercel runs, word for word, set the ways it could be
    const cmd = JSON.parse(fs.readFileSync(path.join(HERE, 'vercel.json'), 'utf8')).buildCommand, live = (/app build `(\w+)`/.exec(fs.readFileSync(path.join(HERE, 'docs/coop-progress.md'), 'utf8')) || [])[1];
    const made = env => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ebvercel-')), r = spawnSync('sh', ['-c', cmd.replace(/\bpublic\b/g, dir + '/public').replace(/tools\/app/g, HERE + '/tools/app')], {encoding: 'utf8', env: {PATH: process.env.PATH, HOME: process.env.HOME, ...env}}); const has = f => fs.existsSync(path.join(dir, 'public', f)), o = {v: (/version (\w+)/.exec(r.stdout) || [])[1], ours: has('our-ranch.html'), fake: has('coop/fake.js'), worker: has('sw.js'), code: r.status}; fs.rmSync(dir, {recursive: true, force: true}); return o; };
    for (const [what, env] of [['production', {VERCEL_ENV: 'production'}], ['production, with the switch left on', {VERCEL_ENV: 'production', EB_COOP_PREVIEW: '1', EB_COOP_PRETEND: '1'}], ['a preview with nothing set', {VERCEL_ENV: 'preview'}]]) { const o = made(env); is(what + ': the game as it’s live', o.code === 0 && o.v === live && !o.ours && !o.fake && o.worker, o); }
    let o = made({VERCEL_ENV: 'preview', EB_COOP_PREVIEW: '1'}); is('a preview, switched on, with nowhere to go: the page that says so', o.code === 0 && o.ours && !o.fake && !o.worker, o);
    o = made({VERCEL_ENV: 'preview', EB_COOP_PREVIEW: '1', EB_COOP_PRETEND: '1'}); is('and a pretend one', o.code === 0 && o.ours && o.fake && !o.worker, o);
    o = made({VERCEL_ENV: 'preview', EB_COOP_PREVIEW: '1', EB_COOP_PRETEND: '1', EB_COOP_URL: 'https://x.example', EB_COOP_KEY: 'sb_publishable_x'}); is('never both', o.code !== 0 && !o.fake, o);
    // a real one has the practice ranch beside it, on a page of its own: neither page knows how to be the other
    const r = build([], {EB_COOP_URL: 'https://x.example', EB_COOP_KEY: 'sb_publishable_x'}), read = f => fs.readFileSync(path.join(r.dir, f), 'utf8'), ours = r.code ? '' : read('our-ranch.html'), alone = r.code ? '' : read('practice-ranch.html');
    is('the shared one has no pretend ranch on its page', /coop\/real\.js/.test(ours) && !/coop\/fake\.js|"fake"/.test(ours), r.said); is('and the practice one no address', /coop\/fake\.js/.test(alone) && !/x\.example|sb_publishable|real\.js|vendor\.js/.test(alone));
    is('the file for the online project is up to date', spawnSync('node', [path.join(HERE, 'tools/coop/hosted.mjs'), '--check']).status === 0);
    const n = build(['--fake'], {EB_COOP_PREVIEW: ''}); is('does nothing', n.code === 0 && !fs.existsSync(n.dir), n);
  },
}, 2);
