// Her pickaxe, and the better ones: ten ore at a bench in the mine makes the next, and each breaks the next ore down.
//   node tests/picks.js [part of a check's name]        under a minute
const {run, start, open, ready, sleep, main} = require('./lib');
const till = (p, f, a = null, secs = 12) => p.waitForFunction(f, a, {timeout: secs * 1000, polling: 60}).then(() => 1, () => 0);
const HOMES = ['fox', 'bunny', 'hedgehog', 'fawn'];
// down on a floor, with no critters to get in the way, and nobody else talking
const floor = async (p, n) => {
  await p.evaluate(n => { closeSheet(); show('#toast', false); show('#bubble', false); EB.mine.go(n); GL.fx = []; const m = mm(); if (m.crits) m.crits.length = 0; mineS().hp = glMax(); LEAF.due = 1e9; }, n);
  await till(p, () => mm() && !G.fade); await sleep(150);
};
const go = async t => { const p = await start(t, HOMES, 'home'); await p.evaluate(() => { mineS().open = 1; G.lessonsOff = 1; }); return p; };
const bench = async p => { await p.evaluate(() => { const b = mm().things.find(q => q.id === 'bench'); mineTap(b.x, b.base - 5); }); };
// how many knocks a rock of a kind takes, or none if it won't break
const knocks = (p, kind) => p.evaluate(kind => { const m = mm(), r = [...m.rocks.values()].find(r => r.kind === kind && !r.ladder); if (!r) return null; const was = r.hp; for (let i = 1; i < 12; i++) { mnHit(m, r); if (!m.rocks.has(r.i)) return i; } return r.hp === was ? 0 : -1; }, kind);
const said = p => p.evaluate(() => uiOn('#bubble') ? $('#bubble-text').textContent : '');
const ORES = ['copper', 'iron', 'silver', 'gold', 'moonsteel'];
run({
  'from the old one to gold: ten ore each, and each breaks the next ore down': async t => {
    const {is} = t, p = await go(t);
    await floor(p, 3); is('copper breaks with the old one', await knocks(p, 'ore') > 0);
    for (let n = 1; n <= 4; n++) {
      const ore = ORES[n - 1], next = ORES[n];
      await floor(p, n * 10 + 1); is(`${next}: not yet`, await knocks(p, 'ore') === 0); is('and it says what to do', new RegExp(`Too hard for your (old|${ORES[n - 2]}) pickaxe. Ten ${ore} ore makes a better one. Look on floors ${n * 10 - 9} to ${n * 10 - 1}.`).test(await said(p)), await said(p));
      await floor(p, n * 10 - 5); await p.evaluate(o => { save.bag[o] = 9; }, ore); await bench(p); is('nine’s not enough', await till(p, () => uiOn('#bubble') && /You’ve got 9/.test($('#bubble-text').textContent)) && !await p.evaluate(() => sheetOpen()), await said(p));
      await p.evaluate(o => { save.bag[o] = 12; mineS().pickTold = 9; }, ore); await bench(p); is('twelve is: the bench offers it', await till(p, () => sheetOpen() === 'pick'));
      const before = await p.evaluate(() => mineS().pick || 0); await p.locator('#pk-make').tap(); const s = await main(p);
      is('made, paid for and saved there and then', before === n - 1 && s.mine.pick === n && s.bag[ore] === 2, [before, s.mine.pick, s.bag[ore]]);
      is('and she’s told', await till(p, ([a]) => uiOn('#toast') && $('#toast').innerText.includes(a), [`A ${ore} pickaxe!`]));
      await floor(p, n * 10 + 1); is(`${next}: now it breaks`, await knocks(p, 'ore') > 0); is('so do the gems', await p.evaluate(() => { const m = mm(), r = [...m.rocks.values()].find(r => r.kind === 'gem'); if (!r) return true; for (let i = 0; i < 9 && m.rocks.has(r.i); i++) mnHit(m, r); return !m.rocks.has(r.i); }));
    }
    await floor(p, 45); await p.evaluate(() => { save.bag.moonsteel = 30; }); await bench(p); is('gold’s the last: just a bench again', await till(p, () => uiOn('#bubble') && /quiet as snow/.test($('#bubble-text').textContent))); await sleep(900); is('and no card', !await p.evaluate(() => sheetOpen()));
    is('nothing broke', !p.errs.length, p.errs);
  },
  'a better one takes fewer taps, on this floor and the next': async t => {
    const {is} = t, p = await go(t), sum = pick => p.evaluate(pick => { mineS().pick = pick; const out = []; for (const n of [3, 13, 23, 33, 43]) { const m = mnBuild(n, 1234 + n); let s = 0; for (const r of m.rocks.values()) s += r.hp; out.push(s); } return out; }, pick);
    const all = []; for (let n = 0; n <= 4; n++) all.push(await sum(n)); is('every step’s less work, at every depth that isn’t all one tap already', all.every((a, n) => !n || a.every((v, i) => v < all[n - 1][i] || v === all[n][i])) && all[4].every((v, i) => v < all[0][i]), all);
    await p.evaluate(() => { mineS().pick = 0; }); await floor(p, 5); const r = await p.evaluate(() => { const m = mm(); const hp = () => [...m.rocks.values()].map(r => r.hp); save.bag.copper = 10; const a = hp(); pkOpen(); pkMake(); return [a, hp()]; }); is('the rocks round her as well', r[1].every((v, i) => v === Math.max(1, r[0][i] - 1)), r); is('nothing broke', !p.errs.length, p.errs);
  },
  'she’s told once, when there’s enough, and again where she chooses how far down to go': async t => {
    const {is} = t, p = await go(t); await floor(p, 3); await p.evaluate(() => { save.bag.copper = 9; }); await sleep(2500); is('nine: not a word', !await p.evaluate(() => mineS().pickTold));
    await p.evaluate(() => { save.bag.copper = 10; }); is('ten: she’s told, and where', await till(p, () => uiOn('#toast') && /Enough for a copper pickaxe/.test($('#toast').innerText) && /floor 5/.test($('#toast').innerText), null, 25));
    await p.evaluate(() => show('#toast', false)); await floor(p, 4); await sleep(4000); is('once', !await p.evaluate(() => uiOn('#toast') && /Enough/.test($('#toast').innerText)));
    await p.evaluate(() => { const m = mm(); MN.said = {}; m.depth === 0; pkHard(m); }); is('a rock too hard says she’s enough already', /you’ve enough copper ore for a better one! Hazel’s bench is on floor 5/.test(await p.evaluate(() => pkHard(mm()))));
    await p.evaluate(() => { enterZone('ridge', 'cave'); caveMouth(); }); is('at the way in', /Enough for a copper pickaxe/.test(await p.evaluate(() => $('#sheet-body').innerText)), await p.evaluate(() => $('#sheet-body').innerText)); is('and no Rook', !await p.evaluate(() => Object.values(ITEMS).some(I => /Rook\b/.test(I.note || '')) || /\bR\.”/.test($('#sheet-body').innerText)));
    await p.evaluate(() => { save.bag.copper = 3; caveMouth(); }); is('three: nothing there', !/Enough/.test(await p.evaluate(() => $('#sheet-body').innerText))); is('nothing broke', !p.errs.length, p.errs);
  },
  'hearts first, then the card; changing her mind costs nothing; two quick taps make one; and it’s hers after a reload': async t => {
    const {is} = t, p = await go(t); await floor(p, 5); await p.evaluate(() => { save.bag.copper = 25; save.bag.iron = 10; mineS().pickTold = 9; mineS().hp = 2; }); await bench(p);
    is('mended', await till(p, () => glHp() === glMax())); is('then the card', await till(p, () => sheetOpen() === 'pick')); await p.locator('#sheet-x').tap(); is('put away, nothing spent', await p.evaluate(() => save.bag.copper === 25 && !mineS().pick && !sheetOpen()));
    await bench(p); is('there again, stood in the same place', await till(p, () => sheetOpen() === 'pick')); await p.evaluate(() => { const b = $('#pk-make'); b.click(); b.click(); }); const r = await p.evaluate(() => [mineS().pick, save.bag.copper, save.bag.iron]); is('one copper pickaxe, ten copper', r[0] === 1 && r[1] === 15 && r[2] === 10, r);
    await p.reload(); await ready(p); is('still hers', await p.evaluate(() => mineS().pick === 1 && save.bag.copper === 15)); is('nothing broke', !p.errs.length, p.errs);
  },
});
