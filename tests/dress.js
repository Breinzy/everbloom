// Dressing up: Pearl’s letter and basket, the Dress button on an animal's own screen, and that
// everybody she can have has somewhere to put a hat. (Her own clothes: tests/outfits.js.)
//   node tests/dress.js [part of a name]
const {run, start, ready, sleep, main} = require('./lib');
const HOMES = ['fox', 'bunny', 'hedgehog', 'fawn'];
const go = async (t, more = {}) => {
  const p = await start(t, HOMES, 'home', {knows: 1});
  await p.waitForFunction(() => DR.j && FT.j, null, {timeout: 9000});
  await p.evaluate(more => { LEAF.due = 1e9; G.lessonsOff = 1; save.names = Object.assign(save.names || {}, {fox: 'Rusty', bunny: 'Bun', hedgehog: 'Pin', fawn: 'Fern'}); Object.assign(save, more); [witch.x, witch.y] = nearestFree(420, 520); witch.path = []; }, more);
  return p;
};
const sheet = p => p.evaluate(() => G.sheet);

run({
  'Pearl’s letter: two hats and some dungarees, and a button for dressing up': async t => {
    const p = await go(t), {is} = t;
    await p.waitForFunction(() => mailOf().box.includes('wear'), null, {timeout: 9000});
    is('no button before it’s read', await p.evaluate(() => { sitWith('grey'); const n = $('#cu-tools').querySelectorAll('[data-ck="dress"]').length; mgAbort(); return n; }) === 0);
    await p.evaluate(() => { const m = mailOf(); m.box = ['wear']; openMail(); });
    const say = await p.evaluate(() => $('#gift').innerText);
    is('it says who, and what', /Pearl/.test(say) && /bobble hat and a party hat/.test(say) && /dungarees, for you/.test(say), say);
    await p.evaluate(() => $('#gift-ok').click());
    const S = await main(p);
    is('they’re hers at once, and kept', S.dress && Object.keys(S.dress.own).join() === 'beanie_mustard,party_blue' && S.fit.own.dungarees === 1, [S.dress, S.fit]);
    await sleep(400);
    await p.evaluate(() => sitWith('grey', 'dress')); await sleep(700);
    is('two hats and the basket, on the tray', await p.evaluate(() => $('#cu-tray').querySelectorAll('button').length) === 3);
    await p.evaluate(() => $('#cu-tray [data-wear="party_blue"]').click());
    is('it’s on, and saved with the tap', (await main(p)).dress.on.grey.head === 'party_blue', (await main(p)).dress);
    await p.evaluate(() => $('#cu-tray [data-wear="beanie_mustard"]').click());
    is('one hat at a time', (await main(p)).dress.on.grey.head === 'beanie_mustard');
    await p.evaluate(() => $('#cu-tray [data-wear="beanie_mustard"]').click());
    is('a second tap takes it off', !(await main(p)).dress.on.grey);
    await p.evaluate(() => { $('#cu-tray [data-wear="party_blue"]').click(); $('#cu-tray [data-basket]').click(); }); await sleep(500);
    is('the basket’s one tap away', await sheet(p) === 'basket');
    await p.evaluate(() => $('#sheet-x').click()); await sleep(600);
    is('and closing it goes back to her', await p.evaluate(() => CK && CK.w.id === 'grey' && CK.tool === 'dress'));
    is('no letter twice', await p.evaluate(() => { dressTickAt = 0; dressTick(9); return mailOf().box.includes('wear'); }) === false);
    is('no errors', !p.errs.length, p.errs);
  },
  'the basket: try it on, buy it once, and everybody can wear it': async t => {
    const p = await go(t, {coins: 700, dress: {own: {party_blue: 1}, on: {}, from: 0, seen: 0}}), {is} = t;
    await p.evaluate(() => openBasket('blonde'));
    const tap = s => p.evaluate(s => $('#sheet-body ' + s).click(), s);
    await tap('[data-pick="witch"]');
    is('trying it on costs nothing', await p.evaluate(() => [save.coins, !!wearing('blonde')].join()) === '700,false');
    await p.evaluate(() => { const b = $('#sheet-body [data-get]'); b.click(); b.click(); });       // twice, quickly
    is('paid for once, on her, and saved', await main(p).then(s => [s.coins, s.dress.on.blonde.head, s.dress.own.witch].join()) === '300,witch,1', (await main(p)).dress);
    await tap('[data-turn="1"]'); await tap('[data-put]');
    is('and Queso can have one as well, for nothing', await main(p).then(s => [s.coins, s.dress.on.cat.head, s.dress.on.blonde.head].join()) === '300,witch,witch', (await main(p)).dress);
    await tap('[data-pick="flowers"]');
    is('not enough for the flower crown: it says how many more', await p.evaluate(() => $('#sheet-body [data-get]').disabled && /40 more coins/.test($('.dr-buy').innerText)), await p.evaluate(() => $('.dr-buy').innerText));
    is('nothing but hats for them', await p.evaluate(() => HAT_IDS.every(id => /hat|beret|cap\b|crown|ears|leaf|bird|tiara|halo|antennae|flowerpot|wester|lamp|fish|antlers|eggshell|apple|balloon|camera|moon|banana/i.test(wearName(id)))));
    await p.reload(); await ready(p);
    is('still on after closing the game', await p.evaluate(() => save.dress.on.blonde.head) === 'witch');
    is('no errors', !p.errs.length, p.errs);
  },
  'something new in the basket every day, and nothing goes': async t => {
    const p = await go(t, {coins: 0, dress: {own: {party_blue: 1}, on: {}, from: 0, seen: 0}}), {is} = t;
    const look = () => p.evaluate(() => [inBasket(), inWardrobe(), dressNews()]);
    await p.evaluate(() => { openBasket('grey'); closeSheet(); });
    const a = await look();
    await p.evaluate(() => { save.dress.from -= 1; });
    const b = await look();
    is('fourteen hats and seven outfits to begin with, none of them new', a[0].length === 14 && a[1].length === 7 && !a[2], a);
    is('more the next day, and the button says so', b[0].length === 16 && b[1].length === 8 && b[2] && a[0].every(x => b[0].includes(x)), b);
    is('marked new, on the pages they’re on', await p.evaluate(() => { openBasket('grey'); const n = [document.querySelectorAll('.dr-grid i').length]; $('[data-tab="fits"]').click(); n.push(document.querySelectorAll('.dr-grid i').length); return n.join(); }) === '2,1');
    is('in the end it’s everything', await p.evaluate(() => { save.dress.from -= 60; return inBasket().length === WEAR_IDS.length && inWardrobe().length === FIT_IDS.length; }));
  },
  'everybody has somewhere to put a hat': async t => {
    const p = await go(t), {is} = t;
    const bad = await p.evaluate(() => {
      const out = [];
      for (const id of HAT_IDS) for (const [k, s] of [['w_', 0], ['s_', 1]]) { const r = DR.j.pics[k + id], f = DR.j.fit[id]; if (!r) out.push('no picture: ' + k + id); else if (!f || f[s][0] >= r[3] || Math.abs(f[s][1] - r[2] / 2) > 3) out.push('sits badly: ' + k + id); }
      for (const n of Object.keys(DR.j.pics)) if (!HAT_IDS.includes(n.slice(2))) out.push('nobody can have: ' + n);
      // every animal that can live at the ranch, awake, happy and blinking
      famArt(Z); mfArt(Z);
      const all = ['fox', 'bunny', 'hedgehog', 'fawn', 'owl', 'redpanda', 'otter'].concat(NC_KEYS, Object.keys(MF).filter(k => MF_PIC[k] || k === 'axolotl'));
      for (const id of all) for (const m of ['open', 'joy', 'closed']) {
        const pic = dressPic(id).replace(/open$/, m);
        if (!Z.sprites[pic]) { if (m === 'open') out.push('no such picture: ' + pic); continue; }
        const s = dressSpot(pic);
        if (!s || !s.h) out.push('no head: ' + pic);
        if (!/^(coat|kit|roam)_/.test(pic) && dressOwner(pic) !== id) out.push(`${pic} is ${dressOwner(pic)}’s, not ${id}’s`);
      }
      for (const n of Object.keys(Z.sprites)) if (/^(coat|kit|roam)_/.test(n) && !dressSpot(n) && !/curl|nap|sleep|swim/.test(n)) out.push('no head: ' + n);
      for (const k of ['grey', 'blonde', 'cat']) for (const [a, A] of Object.entries(P.pets[k].anims)) { const s = DR.j.pets[k][a]; if (!s || s.length !== A.frames.length) out.push(`${k} ${a}: ${s && s.length} of ${A.frames.length}`); }
      return out;
    });
    is('nobody’s been missed', !bad.length, bad.slice(0, 12));
    // the middle of a hat is the middle of a head: as much of her sticks out on one side as the other, within a pixel or two
    const off = await p.evaluate(() => ['grey', 'blonde', 'cat'].map(k => {
      const c = petFrame(k, 'down_idle', 0), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, h = petSpot(k, 'down_idle', 0).h; let a = 99, b = 0;
      for (let y = h[1]; y < h[1] + 5; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { a = Math.min(a, x); b = Math.max(b, x); }
      return [k, h[0] - (a + b) / 2];
    }).filter(([, o]) => Math.abs(o) > 1));
    is('dead centre, on all three of hers', !off.length, off);
  },
  'a hat’s drawn wherever its owner is, and costs nothing when nobody has one': async t => {
    const p = await go(t), {is} = t;
    const r = await p.evaluate(() => {
      const n = f => { let k = 0; const was = wearPut; wearPut = () => { k++; }; try { f(); } finally { wearPut = was; } return k; };
      const none = n(() => draw(G.t));
      save.dress = {own: {straw: 1}, on: {grey: {head: 'straw'}, blonde: {head: 'straw'}}, from: 1, seen: 21};
      const pets = n(() => draw(G.t));
      const K = famS().kin.k1 = {id: 'k1', kind: 'fox', coat: 'silver', name: 'Pip', role: 'kit', born: Date.now()};
      save.dress.on.k1 = {head: 'straw'};
      const kit = n(() => wearer('k1', () => { sprite('kit_fox_silver_open', 0, 0); feetFlip('kit_fox_silver_open', 9, 9, true); })), other = n(() => sprite('kit_fox_silver_open', 0, 0));
      return {none, pets, kit, other};
    });
    is('none', r.none === 0, r); is('both pups', r.pets === 2, r); is('the kit’s hat, either way round', r.kit === 2, r); is('and nobody else in the same coat', r.other === 0, r);
  },
});
