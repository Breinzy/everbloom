// The small pictures: every one she can see comes ready-made in a file. The iPhone has handed back
// empty ones when the game cut them out for itself (no daisies, no bundles, and a decoration that
// vanished when it was turned round), so this is played on a phone that always does that.
// It looks at the game as it's really sent out, not at this folder, where every icon is there on its own.
//   node tests/pictures.js [part of a name]
const {seed, open, ready, sleep, run, LATE, KEY} = require('./lib'), {execFileSync} = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const TMP = process.env.BUILT || fs.mkdtempSync(path.join(os.tmpdir(), 'everbloom-'));
if (!process.env.BUILT) execFileSync('python3', [path.join(__dirname, '../tools/app/build.py'), TMP]);

// what's cut out of a picture that's been decode()d is empty, and so is anything the page paints and asks for as a picture
const POOR = () => {
  const C = HTMLCanvasElement.prototype, X = CanvasRenderingContext2D.prototype, I = HTMLImageElement.prototype;
  const real = window.REAL = {read: X.getImageData, draw: X.drawImage}, decode = I.decode, url = C.toDataURL, blob = C.toBlob, seen = new WeakSet();
  const none = c => { const e = document.createElement('canvas'); e.width = c.width; e.height = c.height; return e; };
  I.decode = function () { seen.add(this); return decode.call(this); };
  X.drawImage = function (i, ...a) { if (this.canvas.id !== 'view' && seen.has(i)) return; return real.draw.call(this, i, ...a); };
  C.toDataURL = function (...a) { return url.apply(none(this), a); };
  C.toBlob = function (f, ...a) { return blob.call(none(this), f, ...a); };
  X.getImageData = function (x, y, w, h, o) { return new ImageData(w, h); };
};
// the pictures on the page inside this, and which of them have nothing in them
const look = (p, sel) => p.evaluate(async sel => {
  const all = [...document.querySelectorAll(sel + ' img')].filter(i => i.getAttribute('src') && i.offsetParent), empty = [];
  for (const i of all) {
    if (!i.complete) await new Promise(ok => { i.onload = i.onerror = ok; });
    const c = document.createElement('canvas'), w = c.width = i.naturalWidth, h = c.height = i.naturalHeight, g = c.getContext('2d');
    if (w) REAL.draw.call(g, i, 0, 0);
    if (!w || !REAL.read.call(g, 0, 0, w, h).data.some(v => v)) empty.push((i.closest('[data-ii],button,li,div') || i).textContent.trim().slice(0, 24) + ' ' + i.getAttribute('src').slice(0, 40));
  }
  return {n: all.length, empty};
}, sel);
const well = is => async (what, p, sel, least) => { await sleep(350); const r = await look(p, sel); is(`${what}: pictures`, r.n >= least, r.n); is(`${what}: none empty`, !r.empty.length, r.empty.slice(0, 6)); };
async function play({ctx, srv}, init, zone = 'home') {
  const url = srv.url, s = JSON.parse(LATE[KEY]); s.zone = zone; delete s.seen; s.names = {tortoise: 'Dot'};
  await seed(ctx, url, JSON.stringify(s));
  const p = await open(ctx, url, init); await ready(p);
  await p.evaluate(() => { const e = $('#ld-go'); if (e && !e.hidden) e.click(); LEAF.due = 1e9; leafTick = () => {}; });
  await p.waitForFunction(() => !G.busy && !G.intro && !HC.k && Object.values(ART).every(a => a.state === 'ready'), null, {timeout: 30000}); await sleep(600);
  await p.evaluate(() => { closeSheet(); while (G.dmCard) dmClose(); });
  return p;
}
const T = {
  'every item, animal, bug, gnome, neighbour and decoration has one': async t => {
    const p = await play(t), {is} = t;
    const r = await p.evaluate(async () => {
      const names = new Set([...Object.values(ITEMS).map(i => i.icon), ...BUG_IDS.map(b => 'bug_' + b), ...GNO_IDS.map(g => 'gn_' + g), ...FOLK_KEYS.map(faceIcon), ...Object.keys(ICON_SIZES), 'net', 'squirrel', 'crab', 'robin', 'gnome', 'folk_pearl']);
      const bad = [], size = [];
      for (const n of names) {
        if (n.startsWith('f_') && !ICO[n]) continue;
        if (!icoURL(n).startsWith('data:')) { bad.push(n); continue; }
        const i = new Image(); i.src = icoURL(n); await i.decode();
        if (ICON_SIZES[n] && i.naturalWidth * ICON_SIZES[n][1] !== i.naturalHeight * ICON_SIZES[n][0]) size.push(n);
      }
      return {n: names.size, bad, size, dec: Object.keys(DCP).filter(id => !/^photo/.test(id) && !dcThumb(id).startsWith('data:'))};
    });
    is('looked at', r.n > 400, r.n); is('all in the file', !r.bad.length, r.bad); is('the sizes they say', !r.size.length, r.size); is('decorations', !r.dec.length, r.dec);
  },
  'a phone that hands back empty pictures: her bag, the bundles, the journal, the shops': async t => {
    const p = await play(t, POOR), see = well(t.is);
    await p.evaluate(() => { for (const k in ITEMS) if (!save.bag[k]) save.bag[k] = 1; save.bugs = Object.fromEntries(BUG_IDS.map(b => [b, 1])); save.gnomes = GNO_IDS.slice(0, 5); openBundles(); }); await see('bundles', p, '#sheet', 12);
    await p.evaluate(() => { closeSheet(); openBag(); }); await see('bag', p, '#sheet', 40);
    await p.evaluate(() => { closeSheet(); openJournal(); });

    for (const n of ['next', 'story', 'fish', 'bugs', 'family', 'tree']) { await p.evaluate(n => openJournal(n), n); await see('journal, ' + n, p, '#sheet', n === 'bugs' ? 15 : 1); }
    await p.evaluate(() => { closeSheet(); dcOpen(); $('[data-dct="shop"]').click(); }); await see('decorating', p, '#dc-row', 20);
    t.is('nothing broke', !p.errs.length, p.errs);
  },
  'there too: a decoration turned round is still there, on the ranch and indoors': async t => {
    for (const zone of ['home', 'cabin']) {
      const p = await play(t, POOR, zone), {is} = t;
      const n = await p.evaluate(async () => {
        const id = G.zone === 'home' ? 'bench' : 'bear', at = nearestFree(witch.x + 34, witch.y + 6), [w, h] = dcSize(id), one = {z: G.zone, i: id, x: at[0], y: at[1]}, wait = () => new Promise(ok => setTimeout(ok, 500));
        dcS().put.push(one); G.deco = true; dcLay(G.zone); await wait();
        const o = props.find(q => q.dc === one);
        // (drawn on its own, by the game's own hand, onto a clean bit of the view)
        const count = name => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#123456'; ctx.fillRect(0, 0, w, h); const r = Z.sprites[name]; ctx.drawImage(sheetOf(r), r[0], r[1], r[2], r[3], 0, 0, w, h); const d = REAL.read.call(ctx, 0, 0, w, h).data; ctx.restore(); const rows = []; for (let y = 0; y < h; y++) { const row = []; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; row.push(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); } rows.push(row); } return rows; };
        const a = count(o.sprite); one.f = 1; dcLay(G.zone); await wait();
        const b = count(props.find(q => q.dc === one).sprite), bare = 0x123456;
        return {name: props.find(q => q.dc === one).sprite, there: a.flat().filter(v => v !== bare).length, turned: b.flat().filter(v => v !== bare).length, mirror: a.every((r, y) => r.every((v, x) => v === b[y][w - 1 - x]))};
      });
      is(zone + ': there', n.there > 80, n); is(zone + ': and turned', n.turned === n.there && /_f$/.test(n.name), n); is(zone + ': the other way about', n.mirror, n);
      is(zone + ': nothing broke', !p.errs.length, p.errs); await p.close();
    }
  },
  'there too: things still grow in the grass, and lie on it': async t => {
    const p = await play(t, POOR, 'meadow');
    const n = await p.evaluate(() => ({finds: groundFinds().length, pic: !!FG.img && groundFinds().every(f => FG.rects[f.item])}));
    t.is('finds', n.finds >= 3 && n.pic, n);
  },
};
process.env.PAGE = '';
if (!process.env.GAME) { process.env.GAME = TMP; const {spawnSync} = require('child_process'); const r = spawnSync(process.execPath, [__filename, ...process.argv.slice(2)], {stdio: 'inherit', env: {...process.env, BUILT: TMP}}); if (!process.env.BUILT) fs.rmSync(TMP, {recursive: true, force: true}); process.exit(r.status); }
run(T, 2);
