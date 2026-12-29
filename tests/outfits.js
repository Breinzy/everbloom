// Her own clothes, and what can't be bought: every outfit in every frame of every walk, the
// hooks and the bag, and the hats and outfits she earns.
//   node tests/outfits.js [part of a name]
const {run, start, ready, sleep, main} = require('./lib');
const go = async (t, more = {}) => {
  const p = await start(t, ['fox', 'bunny', 'hedgehog', 'fawn'], 'home', {knows: 1});
  await p.waitForFunction(() => DR.j && FT.j && FAM_.coats, null, {timeout: 9000});
  await p.evaluate(more => { LEAF.due = 1e9; G.lessonsOff = 1; Object.assign(save, {dress: {own: {party_blue: 1}, on: {}, from: 1, seen: 21}}, more); mailOf().read.push('wear'); [witch.x, witch.y] = nearestFree(420, 520); witch.path = []; }, more);
  return p;
};

run({
  'every outfit, from every side, in every step': async t => {
    const p = await go(t), {is} = t;
    const bad = await p.evaluate(() => {
      const out = [], size = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 0; return n; };
      for (const id of Object.keys(FT.j.fits)) if (!FIT_ALL.includes(id)) out.push('nobody can have ' + id);
      for (const id of FIT_ALL) {
        const F = FT.j.fits[id];
        if (!F) { out.push('no such outfit: ' + id); continue; }
        if (F.n !== fitName(id) && !FITS[id]) out.push(`${id}: ${F.n} or ${fitName(id)}?`);
        for (const [a, A] of Object.entries(D.anims)) for (let i = 0; i < A.frames.length; i++) {
          const cut = FT.j.cuts[F.cut][a][i], plain = size(_witchFrameFT(a, i)), n = size(herFrame(id, hatOf(id), a, i));
          if (!cut || !cut.some(l => l[0] === 'body')) out.push(`${id} ${a} ${i}: no body`);
          if (n < plain * .9) out.push(`${id} ${a} ${i}: ${n} pixels of her, and ${plain} in her own dress`);
          for (const l of cut) for (const k of ftPic(l[1]).d) if (k && !ftPal(id)[k]) { out.push(`${id} ${a} ${i}: no colour for ${String.fromCharCode(k)}`); break; }
        }
      }
      return [...new Set(out)];
    });
    is('all there', !bad.length, bad.slice(0, 10));
  },
  'bought once, put on, taken off, and the hats go with anything': async t => {
    const p = await go(t, {coins: 2000}), {is} = t;
    const tap = s => p.evaluate(s => $('#sheet-body ' + s).click(), s), fit = async () => (await main(p)).fit;
    await p.evaluate(() => openBasket(null, null, 'fits'));
    await tap('[data-pick="f_coat"]');
    is('trying it on costs nothing, and she isn’t in it yet', await p.evaluate(() => [save.coins, fitNow()].join()) === '2000,');
    await p.evaluate(() => { const b = $('#sheet-body [data-get]'); b.click(); b.click(); });
    is('paid for once, and she’s in it', (await main(p)).coins === 800 && (await fit()).on === 'coat', [(await main(p)).coins, await fit()]);
    const same = () => p.evaluate(() => { const px = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.join(); return px(witchFrame('down_idle', 0)) === px(_witchFrameFT('down_idle', 0)); });
    is('and it shows', !(await same()));
    await tap('[data-pick="f_sundress"]'); await tap('[data-get]');
    await tap('[data-top="coat"]');
    is('a sundress and a bobble hat', await p.evaluate(() => [fitNow(), hatNow()].join()) === 'sundress,coat');
    await tap('[data-top=""]');
    is('or no hat', await p.evaluate(() => [fitNow(), hatNow()].join()) === 'sundress,');
    await p.reload(); await ready(p);
    is('just the same after closing the game', await p.evaluate(() => [fitNow(), hatNow()].join()) === 'sundress,');
    await p.waitForFunction(() => DR.j && FT.j); await p.evaluate(() => { G.lessonsOff = 1; openBasket(null, null, 'fits'); });
    await tap('[data-own]');
    is('back in her own dress', await p.evaluate(() => fitNow()) === null && await same());
    is('no errors', !p.errs.length, p.errs);
  },
  'the hooks by the door, and the bag': async t => {
    const p = await go(t, {fit: {own: {dungarees: 1}, on: 'dungarees'}}), {is} = t;
    await p.evaluate(() => openBag());
    is('the bag says what she’s wearing', /You’re in the dungarees/.test(await p.evaluate(() => $('#sheet-body').innerText)));
    await p.evaluate(() => $('[data-clothes]').click());
    is('and gets her changed', await p.evaluate(() => [G.sheet, DR.tab].join()) === 'basket,fits');
    await p.evaluate(() => { closeSheet(); enterZone('cabin', 'start'); }); await sleep(600);
    await p.evaluate(() => lookAt(Z.spots.find(s => s.id === 'coats')));
    is('so do the hooks', await p.evaluate(() => [G.sheet, DR.tab].join()) === 'basket,fits');
    is('no errors', !p.errs.length, p.errs);
  },
  'earned: hers at once, a card when it’s quiet, and never for sale': async t => {
    const p = await go(t, {coins: 99999}), {is} = t;
    await p.evaluate(() => { openBasket(null, null, 'won'); $('[data-pick="f_butterfly"]').click(); });
    is('it can be tried on, with how far along she is', await p.evaluate(() => !$('#sheet-body [data-get]') && !$('#sheet-body [data-put]') && /18 kinds of bug\. 0 of 18/.test($('.dr-buy').innerText)), await p.evaluate(() => $('.dr-buy').innerText));
    is('none of them are in the shop', await p.evaluate(() => { save.dress.from = -999; const all = inBasket().concat(inWardrobe().map(f => 'f_' + f)); return FEATS.every(f => f.steps.every(([, p]) => !all.includes(p))); }));
    is('every special one can be earned', await p.evaluate(() => { const all = FEATS.flatMap(f => f.steps.map(s => s[1])); return Object.keys(WEAR_WON).every(h => all.includes(h)) && Object.keys(FIT_WON).every(f => f === 'dungarees' || all.includes('f_' + f)) && new Set(all).size === all.length; }));
    await p.evaluate(() => { closeSheet(); FEATS.forEach(f => f.have()); const L = lifeS(); BUG_IDS.slice(0, 7).forEach(k => { L.bugs[k] = 1; }); wonAt = 0; wonTick(9); });
    is('seven bugs: not yet', await p.evaluate(() => hasWear('flutter')) === false);
    await p.evaluate(() => { lifeS().bugs[BUG_IDS[7]] = 1; openBag(); wonAt = 0; wonTick(9); });
    is('eight: hers, and saved, though there’s no card over the bag', (await main(p)).dress.own.flutter === 1 && await p.evaluate(() => G.sheet) === 'bag', (await main(p)).dress);
    await p.evaluate(() => closeSheet());
    await p.waitForFunction(() => G.sheet === 'won', null, {timeout: 12000});
    is('the card says what for', /Butterfly crown/.test(await p.evaluate(() => $('#sheet').innerText)) && /catching 8 kinds of bug/.test(await p.evaluate(() => $('#sheet').innerText)), await p.evaluate(() => $('#sheet').innerText));
    await p.evaluate(() => $('#sheet-body [data-see]').click());
    is('one tap and it’s on', await p.evaluate(() => Object.values(save.dress.on).some(o => o.head === 'flutter')));
    await p.evaluate(() => { closeSheet(); for (const k of BUG_IDS) lifeS().bugs[k] = 1; for (const f of FISH_IDS) fishSave().log[f] = {n: 1, best: 10}; mineS().deepest = 50; wonAt = 0; wonTick(9); });
    await p.waitForFunction(() => G.sheet === 'won', null, {timeout: 12000});
    is('a lot at once is one card', await p.evaluate(() => document.querySelectorAll('#sheet-body .dr-grid [data-see]').length) === 9, await p.evaluate(() => save.fit.news));
    await p.evaluate(() => $('#sheet-body [data-later]').click()); await sleep(200);
    is('and it’s only said once', !(await main(p)).fit.news && await p.evaluate(() => { wonAt = 0; wonTick(9); return !G.sheet; }));
    is('no errors', !p.errs.length, p.errs);
  },
  'a game from before all this opens as it was': async t => {
    const p = await go(t), {is} = t;
    await p.evaluate(() => { delete save.dress; delete save.fit; delete save.helped; mailOf().read = mailOf().read.filter(x => x !== 'wear'); persist(); });
    await p.reload(); await ready(p); await sleep(2500);
    is('in her own dress, with a letter on its way', await p.evaluate(() => [fitNow(), hatNow(), mailOf().box.includes('wear') || mailOf().read.includes('wear')].join()) === ',,true');
    is('and nothing’s sprung on her before she’s read it', await p.evaluate(() => { wonAt = 0; wonTick(9); return !G.sheet && !(save.fit && Object.keys(save.fit.own).length); }));
    is('no errors', !p.errs.length, p.errs);
  },
});
