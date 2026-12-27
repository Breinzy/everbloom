// Shared by the checks of Our Ranch. They play a private build of it (tools/app/coop.py), made
// fresh for each run and thrown away after, never the game's own files.
//
// Two phones on a pretend ranch: the ranch (game/coop/fake.js, the same rules as the real one)
// lives here, outside both phones, and each phone reaches it over a bridge that can be cut,
// slowed, or made to lose an answer.
const {spawnSync} = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const {chromium} = require('playwright');
const base = require('../lib.js');
const HERE = path.join(__dirname, '..', '..'), {sleep} = base;
const PATCHES = JSON.parse(fs.readFileSync(path.join(HERE, 'game/coop/patches.json'), 'utf8'));
const made = [];
function build(args = ['--fake'], env = {}) {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ebcoop-')), 'site');
  const r = spawnSync('python3', [path.join(HERE, 'tools/app/coop.py'), dir, ...args], {env: {...process.env, EB_COOP_PREVIEW: '1', EB_COOP_URL: '', EB_COOP_KEY: '', VERCEL_ENV: '', ...env}, encoding: 'utf8'});
  made.push(path.dirname(dir));
  return {dir, code: r.status, said: r.stdout + r.stderr};
}
process.on('exit', () => made.forEach(d => fs.rmSync(d, {recursive: true, force: true})));

// a pretend ranch both phones can reach
function ranch(o = {}) {
  const {FakeWorld} = require(path.join(HERE, 'game/coop/fake.js'));
  const R = {skip: 0, pages: new Map(), log: []};
  R.world = new FakeWorld({patches: PATCHES, now: () => Date.now() + R.skip, ...o});
  // one phone's bridge: down (nothing gets through), late (ms), lose (what to do for real and then lose the answer to: the next one)
  R.join = async (ctx, uid) => {
    const L = {down: false, late: 0, lose: 0, uid, calls: []};
    const send = (p, k, m) => { if (!L.down) p.evaluate(([k, m]) => window.ebHear && ebHear(k, m), [k, m]).catch(() => {}); };
    await ctx.exposeBinding('ebBridge', async ({page}, what, args) => {
      L.calls.push(what);
      if (L.late) await sleep(L.late);
      if (L.down) return {code: 'offline'};
      try {
        if (what === 'listen') { const [u, s] = args; L.session = s; L.page = page; R.pages.set(s, {L, page}); R.world.ears.set(s, m => send(page, 'news', m)); return {value: 1}; }
        if (what === 'pose' || what === 'note') {                             // straight across to the other one, if this one may still speak
          const [s, key, m] = args, seat = Object.keys(R.world.people).find(k => R.world.people[k].session === s);
          if (seat && key === R.world.key) for (const [os, o] of R.pages) if (os !== s && R.world.people[seat === 'her' ? 'alec' : 'her'].session === os) o.L.down || o.page.evaluate(([k, m, seat]) => window.ebHear && ebHear(k, m, seat), [what, m, seat]).catch(() => {});
          return {value: 1};
        }
        const v = R.world[what](...args);
        R.log.push([uid, what, args[2]]);
        if (what === 'submit' && L.lose) { L.lose--; return {code: 'offline'}; }
        return {value: v === undefined ? null : JSON.parse(JSON.stringify(v))};
      } catch (e) { return {code: e.code || 'broken', why: String(e.message)}; }
    });
    return L;
  };
  return R;
}
const watch = p => { p.errs = []; p.on('pageerror', e => p.errs.push(String(e.stack || e).slice(0, 300))); return p; };
const phone = (b, o = {}) => b.newContext({viewport: {width: 393, height: 852}, deviceScaleFactor: 1, hasTouch: true, ...o});
const inside = p => p.waitForFunction(() => window.EBShared && EBShared.ready && !EBShared.at && !document.querySelector('#loading'), null, {timeout: 25000});
const at = (p, door) => p.waitForFunction(d => window.EBShared && EBShared.at === d, door, {timeout: 12000});

// the screen goes off (or on again), as the page would see it
const lock = (p, off = true) => p.evaluate(off => { Object.defineProperty(document, 'hidden', {configurable: true, get: () => off}); Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => off ? 'hidden' : 'visible'}); document.dispatchEvent(new Event('visibilitychange')); }, off);
// wait for something to be so on a page, and say if it never was
const till = (p, f, arg = null, ms = 8000) => p.waitForFunction(f, arg, {timeout: ms, polling: 50}).then(() => true, () => false);
async function run(tests, n = 2, o = {}) {
  const want = process.argv[2], b = await chromium.launch(), site = o.site === null ? null : build(o.args, o.env);
  if (site && site.code) { console.log(site.said); process.exit(1); }
  const srv = site && await base.serve(site.dir), [part, of] = (process.env.PART || '1/1').split('/').map(Number), list = Object.entries(tests).filter(([k]) => !want || k.includes(want)).filter((_, i) => i % of === part - 1);        // PART=1/2 and PART=2/2: two halves, to run side by side
  let bad = 0, i = 0;
  await Promise.all(Array.from({length: n}, async () => {
    while (i < list.length) {
      const [name, f] = list[i++], said = [], open = [];
      const is = (what, ok, got) => { if (!ok) said.push(`${what}${got === undefined ? '' : ' (got ' + JSON.stringify(got) + ')'}`); return ok; };
      const ctx = async c => { const x = await phone(b, c); open.push(x); return x; };
      // both of them, at the ranch, each on their own phone
      const two = async (R = ranch(), who = ['her', 'alec']) => {
        const out = [];
        for (const uid of who) { const c = await ctx(), L = await R.join(c, uid), p = watch(await c.newPage()); await p.addInitScript(u => { if (location.protocol !== 'about:' && !localStorage.getItem('ebranch.fake.user')) localStorage.setItem('ebranch.fake.user', JSON.stringify(u)); }, uid); out.push({p, L, c, uid, home: srv.url + 'our-ranch.html', act: a => p.evaluate(a => EBShared.net.submit(a).then(r => r.result, e => ({no: e.code})), a), lose: async n => { L.lose = n; }, cut: async on => { L.down = on; if (on) await p.evaluate(() => dispatchEvent(new Event('offline'))); else await p.evaluate(() => dispatchEvent(new Event('online'))); }}); }
        await Promise.all(out.map(async x => { await x.p.goto(srv.url + 'our-ranch.html'); await inside(x.p); }));
        const w = R.world;
        // the ranch itself, from behind
        const srv_ = {basket: async () => ({...w.basket}), bed: async i => ({id: w.beds[i].id, crop: w.beds[i].crop, wet: w.beds[i].at !== null, left: w.beds[i].left}), rev: async () => w.rev, events: async () => w.events.map(e => ({rev: e.rev, seat: e.seat, kind: e.kind, subject: e.subject, data: e.data})),
          pass: async secs => { R.skip += secs * 1000; }, need: async n => { w.need = n; }, failing: async on => { w.fail = on ? 'event' : null; }, put: async (i, o) => { Object.assign(w.beds[i], {v: w.beds[i].v + 1, id: o.id, crop: o.crop, left: o.left || 0, at: o.wet ? w.clock() : null}); w.bump(); },
          give: async (item, n) => { w.basket[item] = n; w.bump(); },
          // a fish that was landed; the ball back down; and the last game of fetch so much longer ago
          caught: async (species, size, seat, helper = null) => { const t = w.clock(); w.catches.push({species, size, seat, helper, t, id: 'c' + w.catches.length}); const g = w.guide[species]; w.guide[species] = g ? {...g, n: g.n + 1, big: Math.max(g.big, size)} : {by: seat, spot: helper, t, n: 1, big: size}; w.bump(); },
          down: async () => { w.ball.end = Math.min(w.ball.end, w.clock()); w.settle(); w.bump(); }, since: async secs => { w.goes.t -= secs * 1000; },
          // what the pups are used to by now
          used: async (games, throws, secs = 600) => { Object.assign(w.carrot, {games, t: w.carrot.t - secs * 1000}); w.throws = throws; w.bump(); },
          // what they've taken to: {cat: {chair: 3}}, and so many of one's own hellos, all of it a while ago
          habits: async (fond, seat, hello = {}) => { const t = w.clock() - 9e7; for (const p in fond) for (const k in fond[p]) (w.fond[p] = w.fond[p] || {})[k] = {n: fond[p][k], t}; for (const p in hello) w.hellos[seat][p] = {n: hello[p], t}; w.bump(); },
          // the quiet corner as it might be: what's in it, and who's there (come so many seconds ago; or yet to, if it's less than none). And so many seconds on
          corner: async (n, v = null, secs = 0) => { Object.assign(w.nook, {food: null, ...n, has: [n.plants, n.shelter].filter(Boolean), visit: v && {id: crypto.randomUUID(), her: null, alec: null, comes: w.clock() - secs * 1e3, ...v}}); w.bump(); },
          on: async secs => { const v = w.nook.visit; if (v) for (const k of ['comes', 'her', 'alec']) if (v[k]) v[k] -= secs * 1e3; w.bump(); },
          later: async mins => { for (const p in w.fond) for (const k in w.fond[p]) w.fond[p][k].t -= mins * 60e3; for (const s in w.hellos) for (const p in w.hellos[s]) w.hellos[s][p].t -= mins * 60e3; w.bump(); }};
        return {R, ranch: srv_, all: out, her: out.find(x => x.uid === 'her'), alec: out.find(x => x.uid === 'alec')};
      };
      try { await f({b, ctx, is, srv, url: srv && srv.url, two, site}); } catch (e) { said.push('stopped: ' + String(e.stack || e).split('\n').slice(0, 2).join(' ')); }
      for (const c of open) { for (const p of c.pages()) if (p.errs && p.errs.length) said.push('errors: ' + p.errs.slice(0, 2).join(' | ')); await c.close().catch(() => {}); }
      bad += !!said.length;
      console.log((said.length ? 'FAIL ' : 'ok   ') + name + said.map(s => '\n       ' + s).join(''));
    }
  }));
  await b.close(); if (srv) srv.close();
  console.log(bad ? `${bad} of ${list.length} failed` : `all ${list.length} ok`);
  process.exit(bad ? 1 : 0);
}
module.exports = {...base, build, ranch, run, inside, at, watch, phone, lock, till, HERE, PATCHES};
