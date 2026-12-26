// Her game taken from one phone to another: the file, the text, what's refused, and going back.
const {phone, seed, open, ready, main, seen, run, sleep, KEY, LATE} = require('./lib');
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
async function owner(ctx, url, n = 61) {
  await seed(ctx, url, undefined, {'everbloom.photo.0': PNG, 'everbloom.photo.2': PNG});
  const p = await open(ctx, url); await ready(p); await p.evaluate(n => { save.bag.apple = n; persist(); }, n);
  return p;
}
const bring = async (p, text) => { await p.fill('#keep-in', text); await p.click('[data-kp=read]'); await sleep(250); };
const took = async p => { await Promise.all([p.waitForNavigation(), p.click('[data-kp=go]')]); await ready(p); await sleep(200); };

run({
  'by file, to a new phone, from its title screen': async ({ctx, url, is, b}) => {
    const a = await owner(ctx, url), file = await a.evaluate(() => keepFile()), was = await a.evaluate(() => JSON.stringify({...save, rev: 0, at: 0, seen: 0, clock: 0}));
    const c2 = await phone(b), p = await open(c2, url); await ready(p); await p.waitForSelector('#loading.ready.or');
    await p.click('#ld-or'); await sleep(200); is('the card’s up', await seen(p, '#keep')); is('the story hasn’t begun', await seen(p, '#loading'));
    await p.setInputFiles('#keep-file', {name: 'Everbloom 2026-12-23.json', mimeType: 'application/json', buffer: Buffer.from(file)}); await p.waitForSelector('[data-kp=go]');
    is('says what it is', /friends? home/.test(await p.textContent('#keep-b')), await p.textContent('#keep-b'));
    await took(p);
    const now = await p.evaluate(() => JSON.stringify({...save, rev: 0, at: 0, seen: 0, clock: 0}));
    is('the same game', JSON.parse(now).bag.apple === 61 && JSON.parse(now).rescued.join() === JSON.parse(was).rescued.join() && JSON.stringify(JSON.parse(now).fam) === JSON.stringify(JSON.parse(was).fam));
    is('photos too', await p.evaluate(() => Object.keys(Store.photosHere()).join()) === '0,2'); is('no errors', !p.errs.length, p.errs);
    await p.evaluate(() => { save.bag.apple = 62; persist(); }); is('and it carries on', (await main(p)).bag.apple === 62);
    await c2.close();
  },
  'one rescue in, on somebody else’s phone: under the leaf, copied, and pasted on her own': async ({ctx, url, is, b}) => {
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
    const p = await open(ctx, url); await ready(p); await sleep(500); p.setDefaultTimeout(8000); await p.evaluate(() => $('#ld-go').click()); await sleep(900); await p.evaluate(() => $('#story-skip').click()); await p.waitForFunction(() => !G.intro && !G.busy);
    await p.evaluate(() => { Object.assign(dmOf(), {awake: dayKey(), name: 'Bean'}); save.met.push('fox'); save.rescued.push('fox'); leafS().got.fox = dayKey(); leafS().homes = 0; leafS().rest = null; gain('apple', 9, 0, 0); G.calm = 1e9; persist(); enterZone('home', 'door'); });
    await p.waitForFunction(() => G.zone === 'home' && !G.fade && document.querySelector('#leaf').offsetParent); is('no journal yet', await p.evaluate(() => !$('#journal').offsetParent));
    is('nothing about it till she looks', !await seen(p, '#dm-keep')); if (!await p.evaluate(() => G.dmCard)) await p.tap('#leaf'); else { await p.evaluate(() => dmClose()); await sleep(300); await p.tap('#leaf'); }
    await sleep(400); is('it’s under his leaf', await seen(p, '#dm-keep')); if (process.env.SHOTS) await p.screenshot({path: process.env.SHOTS + '/leafkeep.png'});
    await p.tap('#dm-keep'); await sleep(400); is('her game', await seen(p, '#keep') && !await p.evaluate(() => G.dmCard)); if (process.env.SHOTS) await p.screenshot({path: process.env.SHOTS + '/keep1.png'});
    await p.tap('[data-kp=copy]'); await sleep(400); const code = await p.evaluate(() => navigator.clipboard.readText()); is('copied', /^EVERBLOOM1z\./.test(code), code.slice(0, 40));
    await p.tap('#keep-x'); await sleep(300); is('and she carries on', await p.evaluate(() => !modal())); await p.evaluate(() => callGoal()); await p.evaluate(() => { hudGive('journal'); }); await sleep(300); await p.tap('#leaf'); await sleep(300); is('once she has the journal, it’s in there', await p.evaluate(() => G.dmCard) && !await seen(p, '#dm-keep'));
    const c2 = await phone(b), q = await open(c2, url); await ready(q); await q.waitForSelector('#loading.ready.or'); await q.tap('#ld-or'); await sleep(200); await bring(q, code); await q.waitForSelector('[data-kp=go]'); is('says what it is', /1 friend home/.test(await q.textContent('#keep-b')), await q.textContent('#keep-b')); await took(q);
    is('the same game, on hers', await q.evaluate(() => save.bag.apple === 9 && save.rescued.join() === 'fox' && dmName() === 'Bean' && !G.intro)); is('no errors', !p.errs.length && !q.errs.length, [p.errs, q.errs]); await c2.close();
  },
  'by text, over a game that’s already there, and back again': async ({ctx, url, is, b}) => {
    const a = await owner(ctx, url, 63), code = await a.evaluate(() => keepCode());
    is('short enough to paste', code.length < 12000, code.length);
    const c2 = await phone(b); const o = await owner(c2, url, 7);
    await o.evaluate(() => openKeep()); await o.click('[data-kp=bring]');
    await bring(o, 'here you go:\n' + code.replace(/(.{70})/g, '$1\n') + '\n'); await took(o);
    is('it’s the other game', await o.evaluate(() => save.bag.apple) === 63);
    await o.evaluate(() => openKeep()); await o.waitForSelector('[data-kp=aside]'); await o.click('[data-kp=aside]'); await o.click('[data-kp=back1]'); await o.waitForSelector('[data-kp=go]'); await took(o);
    is('and back to her own', await o.evaluate(() => save.bag.apple) === 7); is('with its photos', await o.evaluate(() => Object.keys(Store.photosHere()).join()) === '0,2');
    await c2.close();
  },
  'by the buttons: the clipboard and a download': async ({ctx, url, is}) => {
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
    const p = await owner(ctx, url, 64); await p.evaluate(() => { navigator.canShare = undefined; openKeep(); });
    await p.click('[data-kp=copy]'); await sleep(300);
    is('copied', /^EVERBLOOM1z\.[0-9a-f]{8}\./.test(await p.evaluate(() => navigator.clipboard.readText())), await p.textContent('#keep-say'));
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-kp=file]')]);
    is('named', /^Everbloom \d{4}-\d\d-\d\d\.json$/.test(d.suggestedFilename()), d.suggestedFilename());
    const s = JSON.parse(require('fs').readFileSync(await d.path(), 'utf8')); is('whole', JSON.parse(JSON.parse(JSON.stringify(s)).data).save.bag.apple === 64);
  },
  'what isn’t a good copy is refused, and nothing changes': async ({ctx, url, is}) => {
    const p = await owner(ctx, url, 65), code = await p.evaluate(() => keepCode()), file = await p.evaluate(() => keepFile());
    await p.evaluate(() => { openKeep(); kpBring(); });
    for (const [what, t] of Object.entries({
      nothing: '', words: 'hello', 'half the text': code.slice(0, code.length / 2), 'one letter changed': code.slice(0, 90) + (code[90] === 'A' ? 'B' : 'A') + code.slice(91), 'half the file': file.slice(0, 900),
      'another file': '{"name":"x"}', 'a file someone’s edited': file.replace(/\\"apple\\":65/, '\\"apple\\":9999'), 'a newer kind of file': file.replace('"format": 1', '"format": 2'), 'a newer kind of text': code.replace('BLOOM1', 'BLOOM2')})) {
      await bring(p, t); is(what + ' is refused, and says so', await p.evaluate(() => KP.page === 'bring' && $('#keep-say').textContent.length > 10), await p.evaluate(() => KP.page + ': ' + ($('#keep-say') || {}).textContent));
    }
    is('nothing’s changed', (await main(p)).bag.apple === 65);
  },
  'what’s inside is cleaned: names are only words, odd things are left out': async ({ctx, url, is}) => {
    const p = await owner(ctx, url, 66);
    const d = await p.evaluate(async () => {
      const s = JSON.parse(JSON.stringify(save)); s.dm = {name: '<img src=x onerror=alert(1)>'}; s.bag.nonsense = 4; s.bag.apple = -3; s.beds = [{crop: 'pizza'}]; s.zone = 'nowhere'; s.met = 'fox';
      const data = JSON.stringify({save: s, look: {style: 'x"><b>'}, sound: 'loud', photos: {0: 'javascript:alert(1)', 99: 'x'}});
      return readKept(JSON.stringify({kind: 'everbloom-save', format: 1, crc32: crc32(utf8(data)), data}));
    });
    is('no markup', !/[<>]/.test(JSON.stringify(d)), JSON.stringify(d).match(/.{20}[<>].{20}/)); is('no odd items', !d.save.bag.nonsense && !d.save.bag.apple); is('beds', d.save.beds.length > 3 && !d.save.beds[0]);
    is('somewhere real', d.save.zone === 'home'); is('lists', Array.isArray(d.save.met)); is('no odd sound or photos', !d.sound && !Object.keys(d.photos).length);
  },
  'a copy that opens but won’t play: her own game’s back by itself': async ({ctx, url, is}) => {
    const p = await owner(ctx, url, 67);
    await p.evaluate(async () => { const s = JSON.parse(JSON.stringify(save)); s.bag.apple = 1; await Store.replace({save: s, photos: {}}); });
    await p.addInitScript(() => { if (!sessionStorage.getItem('once')) { sessionStorage.setItem('once', '1'); addEventListener('DOMContentLoaded', () => { loadSave = () => { throw new Error('broken'); }; }); } });
    await p.goto(url); await p.waitForFunction(() => window.EB && EB.ready && save, null, {timeout: 20000}); await sleep(200);
    is('hers', await p.evaluate(() => save.bag.apple) === 67, await p.evaluate(() => save.bag.apple)); is('and her photos', await p.evaluate(() => Object.keys(Store.photosHere()).join()) === '0,2');
  },
  'two tabs: bringing a game in puts the other to sleep, and it stays in': async ({ctx, url, is}) => {
    const a = await owner(ctx, url, 68); const b2 = await open(ctx, url); await ready(b2);
    const code = await b2.evaluate(() => { save.bag.apple = 69; return keepCode(); }); await b2.evaluate(() => openKeep()); await b2.click('[data-kp=bring]'); await bring(b2, code); await took(b2);
    await a.evaluate(() => { save.bag.apple = 1; persist(); }); is('it’s in', (await main(b2)).bag.apple === 69);
  },
}, 3);
