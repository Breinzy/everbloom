// The whole of Everbloom, kept on the phone: once it's in, it opens and plays without signal.
// tools/app/build.py fills in the two lines below (every file, and a fingerprint of what's in it).
//
// One version at a time: a page only ever gets files from the version it started with. A new
// version comes in beside the old one, taking only what's changed, and is put to use as
// the game opens, or when she says so (app.js), never by itself while she's playing.
// Her saved game isn't in here. That's store.js's, and nothing here touches it.
const VERSION = '__VERSION__';
const FILES = {/*FILES*/};
const NAME = 'everbloom-files-', CACHE = NAME + VERSION, ROOT = new URL('./', self.location).href, LIST = ROOT + '__files';

const tell = async m => { for (const c of await self.clients.matchAll({includeUncontrolled: true, type: 'window'})) c.postMessage(m); };
const print = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
const at = p => ROOT + p.split('/').map(encodeURIComponent).join('/');

// one file, fresh, and exactly the one this version means (a server can be halfway through changing over)
async function get(p) {
  let why;
  for (const [i, cache] of ['default', 'reload', 'reload', 'reload'].entries()) {
    if (i > 1) await new Promise(ok => setTimeout(ok, 1500 * i));
    try {
      const r = await fetch(at(p), {cache, credentials: 'same-origin'});
      if (!r.ok) throw new Error(r.status);
      const b = await r.arrayBuffer();
      if (await print(b) !== FILES[p]) throw new Error('not this version’s');
      return new Response(b, {headers: {'content-type': r.headers.get('content-type') || 'application/octet-stream', 'content-length': String(b.byteLength)}});
    } catch (e) { why = e; }
  }
  throw new Error(`${p}: ${why && why.message}`);
}
async function fill() {
  const c = await caches.open(CACHE), here = new Set((await c.keys()).map(r => r.url)), old = [];
  for (const n of await caches.keys()) if (n.startsWith(NAME) && n !== CACHE) {
    const o = await caches.open(n), l = await o.match(LIST);
    if (l) old.push([o, await l.json()]);
  }
  const all = Object.keys(FILES), left = all.filter(p => !here.has(at(p)));         // (what an earlier try got is kept)
  // (how much of it has to come down the line: that's what takes the time, so that's what she's told)
  const has = p => old.find(([, l]) => l[p] === FILES[p]), need = left.filter(p => !has(p)).length;
  let done = all.length - left.length, got = 0, said = 0;
  const say = () => { said = Date.now(); return tell({files: done, of: all.length, got, need}); };
  await say();
  const one = async p => {
    const same = has(p), had = same && await same[0].match(at(p));
    await c.put(at(p), had || await get(p));
    done++;
    if (!same) got++;
    if (!same && need < 40 || Date.now() - said > 400) say();
  };
  await Promise.all(Array.from({length: 5}, async () => { while (left.length) await one(left.shift()); }));
  await c.put(LIST, new Response(JSON.stringify(FILES), {headers: {'content-type': 'application/json'}}));
  say();
}
self.addEventListener('install', e => e.waitUntil(fill()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith(NAME) && n !== CACHE) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('message', e => {
  if (e.data === 'go') self.skipWaiting();
  if (e.data === 'who' && e.source) e.source.postMessage({version: VERSION});
});
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith(ROOT)) return;
  let p = decodeURIComponent(new URL(q.url).pathname.slice(new URL(ROOT).pathname.length));
  if (q.mode === 'navigate' && (p === '' || p === 'index.html')) p = 'index.html';
  if (!Object.prototype.hasOwnProperty.call(FILES, p)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), r = await c.match(at(p));
    if (r) return r;
    const f = await get(p);                                                        // the phone had cleared it away: get it, and keep it again
    c.put(at(p), f.clone()).catch(() => {});
    return f;
  })().catch(() => fetch(q)));
});
