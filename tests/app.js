// The app: it installs, it plays with the server switched off, and a new version comes in
// between visits without mixing with the old one or touching her game.
//   python3 tools/app/build.py && node tests/app.js
const {seed, open, ready, main, seen, sleep, serve, phone, LATE, KEY} = require('./lib'), {execFileSync} = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const {chromium} = require('playwright');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'everbloom-')), HERE = path.join(__dirname, '..');
const build = d => execFileSync('python3', [path.join(HERE, 'tools/app/build.py'), d]).toString();
const kept = p => p.waitForFunction(() => APP.kept, null, {timeout: 40000});
const list = {
  'it can be installed: name, icons of the size they say, start page': async ({ctx, url, is}) => {
    const p = await open(ctx, url); await ready(p);
    const m = await p.evaluate(async () => { const l = document.querySelector('link[rel=manifest]').href, m = await (await fetch(l)).json(); const size = async u => { const i = new Image(); i.src = u; await i.decode(); return i.naturalWidth + 'x' + i.naturalHeight; };
      return {m, icons: await Promise.all(m.icons.concat(m.screenshots).map(async i => [i.sizes, await size(new URL(i.src, l))])), apple: await size(document.querySelector('link[rel=apple-touch-icon]').href), launch: await Promise.all([...document.querySelectorAll('link[rel=apple-touch-startup-image]')].map(async l => [l.href.match(/(\d+x\d+)\.png/)[1], await size(l.href)]))}; });
    is('sizes', m.icons.every(([a, b]) => a === b), m.icons); is('apple’s', m.apple === '180x180', m.apple); is('launch pictures', m.launch.length === 12 && m.launch.every(([a, b]) => a === b), m.launch);
    const c = await ctx.newCDPSession(p), e = await c.send('Page.getInstallabilityErrors'); is('Chrome says it can', e.installabilityErrors.filter(x => x.errorId !== 'in-incognito').length === 0, e.installabilityErrors);
  },
  'with the server off: opened again, every place, the same game': async ({ctx, url, is, srv}) => {
    await seed(ctx, url); let p = await open(ctx, url); await ready(p); await kept(p);
    await p.evaluate(() => { save.bag.apple = 71; persist(); }); await p.close();
    srv.down = true; srv.log.length = 0;
    p = await open(ctx, url + '?again=1'); await ready(p); is('her game', await p.evaluate(() => save.bag.apple) === 71);
    is('every sheet came', await p.evaluate(async () => { for (let i = 0; i < 80 && Object.values(ART).some(a => a.state !== 'ready'); i++) await new Promise(ok => setTimeout(ok, 100)); return Object.entries(ART).filter(([, a]) => a.state !== 'ready').map(([n]) => n); }).then(l => !l.length));
    for (const z of await p.evaluate(() => ZONE_IDS)) { await p.evaluate(z => { closeSheet(); travel({to: z, entry: 'start'}); }, z); is('at ' + z, await p.waitForFunction(z => G.zone === z && !G.fade, z, {timeout: 6000}).then(() => true, () => false)); }
    is('nothing broke', !p.errs.length, p.errs); is('nothing was missing', !(await p.evaluate(() => performance.getEntriesByType('resource').filter(r => r.responseStatus >= 400).map(r => r.name))).length);
    await p.evaluate(() => { save.bag.apple = 72; persist(); }); await p.reload(); await ready(p); is('and it saves', await p.evaluate(() => save.bag.apple) === 72);
  },
  'a first visit cut off halfway carries on from there next time': async ({ctx, url, is, srv}) => {
    const p = await ctx.newPage(); let n = 0; await ctx.route('**/people/people.png', r => r.continue());
    srv.log.length = 0; await p.goto(url); await ready(p); await p.waitForFunction(() => APP.files > 60, null, {timeout: 20000}).catch(() => {}); srv.down = true; await sleep(800); srv.down = false; await p.close(); await sleep(300);
    const q = await open(ctx, url); await ready(q); await kept(q); is('all there', await q.evaluate(async () => { const l = (await caches.keys()).filter(k => k.startsWith('everbloom-files-')); const c = await caches.open(l[0]); return l.length === 1 && (await c.keys()).length > 190; }));
  },
  'Christmas morning, from her Home Screen: nothing on top of what Alec says, and the note about signal can wait': async ({ctx, url, is}) => {
    const p = await open(ctx, url, () => {
      const D = Date, off = new D('2026-12-25T09:00:00').getTime() - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } };
      Object.defineProperty(navigator, 'standalone', {get: () => true});
    });
    await ready(p); await sleep(400); await p.evaluate(() => $('#ld-go').click()); await sleep(900); await p.evaluate(() => $('#story-skip').click());
    await p.waitForFunction(() => !G.intro && !G.busy && !$('#chapter').classList.contains('on'), null, {timeout: 12000});
    await p.evaluate(() => { window.TOLD_ = []; window.SPOKE_ = ''; setInterval(() => { if (uiOn('#toast')) TOLD_.push($('#toast').innerText); if (uiOn('#bubble')) SPOKE_ += $('#bubble').innerText; }, 100); });
    await kept(p); await sleep(12000);
    const r = await p.evaluate(() => ({home: appHome, said: SPOKE_.slice(0, 80), toasts: [...new Set(TOLD_)], offline: save.tut.offline})); is('it’s the app', r.home); is('Alec’s said it', /Merry Christmas/.test(r.said), r.said); is('and nothing over it', !r.toasts.length && !r.offline, r);
    // later on, when she knows her way about and nobody's talking
    await p.evaluate(() => { Object.assign(dmOf(), {awake: dayKey(), name: 'Bean'}); save.xm = {open: 2026, sock: 2026}; for (const k of ['fox', 'bunny', 'hedgehog']) { save.met.push(k); save.rescued.push(k); leafS().got[k] = dayKey(); } leafS().homes = 3; leafS().wel = 2; for (const L of LESSONS) save.tut['ls_' + L.k] = 9; LEAF.due = 1e9; enterZone('town', 'start'); });
    is('then it tells her', await p.waitForFunction(() => TOLD_.some(t => /plays without signal/.test(t)), null, {timeout: 40000}).then(() => true, () => false), await p.evaluate(() => [howFar(), modal(), [...new Set(TOLD_)]])); is('once', await p.evaluate(() => save.tut.offline) === 1); is('nothing broke', !p.errs.length, p.errs);
  },
};
const newer = async ({b, is}) => {                                            // needs a server folder of its own, that changes
  const dir = path.join(TMP, 'live'); build(dir); const srv = await serve(dir), url = srv.url, ctx = await phone(b);
  await seed(ctx, url); let p = await open(ctx, url); await ready(p); await kept(p); const v1 = await p.evaluate(() => APP.v);
  await p.evaluate(() => { save.bag.apple = 81; persist(); });
  // a new version goes up: one file changed
  fs.appendFileSync(path.join(dir, 'lore.js'), '\nwindow.NEWER = 2;\n'); reprint(dir);
  srv.log.length = 0; await p.evaluate(() => APP.reg.update()); await p.waitForFunction(() => APP.reg.waiting, null, {timeout: 20000});
  const took = srv.log.filter(f => !/sw\.js/.test(f)); is('only what’s changed was fetched', took.length <= 4 && took.some(f => /lore/.test(f)), took);
  is('not while she’s playing', await p.evaluate(() => !window.NEWER) && await p.evaluate(async () => !(await (await fetch('lore.js')).text()).includes('NEWER')));
  await p.close(); srv.down = false; p = await open(ctx, url); await p.waitForFunction(() => window.NEWER === 2 && window.EB && EB.ready, null, {timeout: 25000}).catch(() => {});
  is('next time she opens it, it’s the new one', await p.evaluate(() => window.NEWER) === 2 && await p.evaluate(() => APP.v) !== v1, [await p.evaluate(() => window.NEWER), await p.evaluate(() => APP.v), v1]);
  is('with her game', await p.evaluate(() => save.bag.apple) === 81); await sleep(500); is('and the old files are gone', await p.evaluate(async () => (await caches.keys()).length) === 1);
  srv.down = true; await p.reload(); await ready(p); is('and it plays without signal', await p.evaluate(() => window.NEWER) === 2);
  // a server halfway through changing over: a file that isn't what it says
  srv.down = false; const lore = fs.readFileSync(path.join(dir, 'lore.js')); fs.appendFileSync(path.join(dir, 'lore.js'), '\nwindow.NEWER = 3;\n'); reprint(dir); fs.writeFileSync(path.join(dir, 'lore.js'), lore);
  await p.evaluate(() => APP.reg.update().catch(() => {})); await sleep(12000);
  is('a half-changed one isn’t taken', await p.evaluate(() => !APP.reg.waiting)); srv.down = true; await p.reload(); await ready(p); is('and the good one still plays', await p.evaluate(() => window.NEWER) === 2);
  await ctx.close(); srv.close();
};
// the same change to sw.js and index.html that building again would make
function reprint(dir) {
  const crypto = require('crypto'), print = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
  let sw = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8'); const m = sw.match(/const FILES = (\{[\s\S]*?\});/), files = JSON.parse(m[1]), old = sw.match(/VERSION = '(\w+)'/)[1];
  files['lore.js'] = print(fs.readFileSync(path.join(dir, 'lore.js'))); const v = print(JSON.stringify(files)).slice(0, 10);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(old, v); fs.writeFileSync(path.join(dir, 'index.html'), html); files['index.html'] = print(html);
  sw = sw.replace(m[1], JSON.stringify(files)).replace(old, v); fs.writeFileSync(path.join(dir, 'sw.js'), sw);
}
(async () => {
  const want = process.argv[2] || '', b = await chromium.launch(); let bad = 0; const dir = path.join(TMP, 'app'); console.log(build(dir).trim());
  await Promise.all(Object.entries({...list, 'a new version: between visits, never mixed, and never half of one': newer}).filter(([k]) => k.includes(want)).map(async ([name, f]) => {
    const said = [], is = (w, ok, got) => { if (!ok) said.push(w + (got === undefined ? '' : ' (got ' + JSON.stringify(got).slice(0, 600) + ')')); }, srv = await serve(dir), ctx = await phone(b);
    try { await f({ctx, url: srv.url, srv, is, b}); } catch (e) { said.push('stopped: ' + String(e.message || e).split('\n')[0]); }
    await ctx.close(); srv.close(); bad += !!said.length; console.log((said.length ? 'FAIL ' : 'ok   ') + name + said.map(s => '\n       ' + s).join(''));
  }));
  await b.close(); fs.rmSync(TMP, {recursive: true, force: true}); process.exit(bad ? 1 : 0);
})();
