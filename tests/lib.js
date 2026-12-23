// Shared by the checks: serve the game from this repo, open it in a phone-sized browser,
// with a game that's well under way (late.json) on the phone, or none.
//   node tests/saves.js [part of a name]       GAME=/some/other/game/folder to check another copy
const http = require('http'), fs = require('fs'), path = require('path');
const {chromium} = require('playwright');
const ROOT = path.resolve(process.env.GAME || path.join(__dirname, '..', 'game'));
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain'};
const LATE = JSON.parse(fs.readFileSync(path.join(__dirname, 'late.json'), 'utf8'));
const KEY = 'everbloom.save.v1', sleep = ms => new Promise(r => setTimeout(r, ms));

function serve(root = ROOT) {
  const s = {down: false, log: []};
  const srv = http.createServer((q, r) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    s.log.push(p);
    if (s.down) { q.socket.destroy(); return; }
    let f = path.join(root, p);
    if (!f.startsWith(root)) { r.writeHead(403); r.end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end('no'); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=0'}); r.end(b); });
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => { s.port = srv.address().port; s.url = `http://127.0.0.1:${s.port}/`; s.close = () => { srv.closeAllConnections(); srv.close(); }; ok(s); }));
}
const phone = (b, o = {}) => b.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 1, hasTouch: true, ...o});
// put a game on the phone (as text), before anything's opened
async function seed(ctx, url, text = LATE[KEY], more = {}) {
  const p = await ctx.newPage();
  await p.route('**/seed', r => r.fulfill({contentType: 'text/html', body: 'seed'}));
  await p.goto(url + 'seed');
  await p.evaluate(([k, t, m]) => { if (t !== null) localStorage.setItem(k, t); for (const x in m) localStorage.setItem(x, m[x]); }, [KEY, text, more]);
  await p.close();
}
async function open(ctx, url, init, arg) {
  const p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', e => p.errs.push(String(e)));
  if (init) await p.addInitScript(init, arg);
  await p.goto(url);
  return p;
}
const ready = p => p.waitForFunction(() => window.EB && EB.ready, null, {timeout: 25000});
const main = p => p.evaluate(k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return String(e); } }, KEY);
const seen = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return false; const c = getComputedStyle(e); return c.display !== 'none' && +c.opacity > .5 && c.visibility !== 'hidden'; }, sel);

async function run(tests, n = 3) {
  const want = process.argv[2], b = await chromium.launch(), srv = await serve();
  const list = Object.entries(tests).filter(([k]) => !want || k.includes(want));
  let bad = 0, i = 0;
  await Promise.all(Array.from({length: n}, async () => {
    while (i < list.length) {
      const [name, f] = list[i++], said = [];
      const is = (what, ok, got) => { if (!ok) said.push(`${what}${got === undefined ? '' : ' (got ' + JSON.stringify(got) + ')'}`); };
      const ctx = await phone(b);
      try { await f({ctx, url: srv.url + (process.env.PAGE ?? 'zone/'), srv, is, b}); } catch (e) { said.push('stopped: ' + String(e.message || e).split('\n')[0]); }
      await ctx.close();
      bad += !!said.length;
      console.log((said.length ? 'FAIL ' : 'ok   ') + name + said.map(s => '\n       ' + s).join(''));
    }
  }));
  await b.close(); srv.close();
  console.log(bad ? `${bad} of ${list.length} failed` : `all ${list.length} ok`);
  process.exit(bad ? 1 : 0);
}
module.exports = {serve, phone, seed, open, ready, main, seen, run, sleep, KEY, LATE, ROOT};
