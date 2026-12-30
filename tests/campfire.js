// The campfire at the ranch: out of everybody's way, and only the fire itself asks about a fire.
//   node tests/campfire.js [part of a check's name]        under half a minute
const {run, start, sleep} = require('./lib');
const till = (p, f, a = null, secs = 12) => p.waitForFunction(f, a, {timeout: secs * 1000, polling: 60}).then(() => 1, () => 0);
const HOMES = ['fox', 'bunny', 'hedgehog', 'fawn'];
// eight little ones round the tree, one at every spot they play
const go = async (t, before) => {
  const p = await start(t, HOMES, 'home', {knows: 1});
  await p.evaluate(before => {
    LEAF.due = 1e9; G.lessonsOff = 1; const F = famS();
    KIT_AT.forEach((_, i) => { const id = 'k' + (900 + i), kind = ['hedgehog', 'fox', 'bunny', 'fawn'][i % 4]; F.kin[id] = {id, kind, coat: firstCoat(kind), role: 'kit', name: 'Kit' + i, born: realNow(), where: 'tree', joy: 0}; });
    Object.assign(bdS().done, {nest1: 'x', nest2: 'x', bell: 'x'}); F.nests = [{egg: null}, {egg: null}];                    // (with everything she can build by the tree)
    if (before) dcS().put.push(...before);
    homeLayers(zones.home); useZone('home'); [witch.x, witch.y] = nearestFree(440, 560); witch.path = []; pup.x = 410; pup.y = 565; tag.x = 400; tag.y = 570; updateCamera(0, true);
  }, before);
  await till(p, () => evePit() && famArt(Z)); return p;
};
run({
  'nothing stands in front of a little one, wherever it toddles to': async t => {
    const {is} = t, p = await go(t);
    const r = await p.evaluate(() => {
      const bad = [], kits = littleOnes();
      for (const K of kits) for (let s = 0; s < 400; s += 3) {
        const [x, y] = kinPos(K, s), q = Z.sprites[`kit_${K.kind}_${K.coat}_open`], [, , w, h] = q;
        for (const o of props) {
          const b = Z.sprites[o.sprite]; if (!b || o.base <= y) continue;
          const wide = Math.min(x + w / 2, o.x + b[2]) - Math.max(x - w / 2, o.x), tall = Math.min(y, o.y + b[3]) - Math.max(y - h, o.y);
          if (wide > w * .4 && tall > h * .4) bad.push(`${K.name} at ${Math.round(x)},${Math.round(y)} behind ${o.sprite}`);
        }
      }
      return {n: kits.length, bad: [...new Set(bad)]};
    });
    is('all eight of them', r.n === 8, r.n); is('in plain sight', !r.bad.length, r.bad.slice(0, 4)); is('nothing broke', !p.errs.length, p.errs);
  },
  'a tap on a little one is never a tap on the fire; the fire, the log and the stump': async t => {
    const {is} = t, p = await go(t);
    const r = await p.evaluate(() => {
      const out = {kits: [], fire: 0, log: 0, seat: 0}; let fires = 0, sat = null; const w = walkTo;
      eveSit = () => { fires++; }; sitWith = id => { sat = id; }; setTimeoutGame = f => { f(); }; walkTo = (x, y, f) => { if (f) f(); return true; };
      for (const K of littleOnes()) { const [x, y] = kinPos(K); sat = null; fires = 0; tapWorld(x, y - 6); out.kits.push(sat && !fires ? 1 : `${K.name} ${sat} ${fires}`); }
      const [cx, b] = EVE_PIT, tap = (x, y) => { fires = 0; tapWorld(x, y); return fires; };
      out.fire = tap(cx, b - 10); out.log = tap(cx, b - 40); out.seat = tap(cx - 43, b - 14);
      pup.x = cx - 8; pup.y = b + 4; out.pup = tap(cx - 8, b - 4); pup.x = 410;                                    // (Yuuki, sat in front of it)
      const K = littleOnes()[0], [kx, ky] = kinPos(K); kinPos = () => [cx + 10, b + 3]; out.by = tap(cx + 10, b - 4); return out;
    });
    is('each of them', r.kits.length === 8 && r.kits.every(k => k === 1), r.kits); is('the fire asks', r.fire === 1, r); is('the log and the stump don’t', !r.log && !r.seat, r); is('nor an animal in front of it', !r.pup && !r.by, r); is('nothing broke', !p.errs.length, p.errs);
  },
  'and with a finger: the fire’s card comes up from the fire, and she can walk all the way round the tree': async t => {
    const {is} = t, p = await go(t);
    const at = await p.evaluate(() => { [witch.x, witch.y] = [520, 575]; updateCamera(0, true); const c = cv.getBoundingClientRect(), k = 2 * c.width / VIEW.w; return [c.left + (EVE_PIT[0] - cam.x) * k, c.top + (EVE_PIT[1] - 10 - cam.y) * k]; });
    await p.touchscreen.tap(...at); is('it asks', await till(p, () => G.dmCard && /fire|light/i.test((document.querySelector('#dm-card, #dmcard') || document.body).innerText)));
    await p.evaluate(() => dmClose()); await sleep(200);
    is('the path round the tree’s clear', await p.evaluate(() => { for (let a = 0; a < 6.28; a += .02) { const x = 420 + (a / 6.28) * 140; if (!free(x, x < 480 ? 504 : 503)) return false; } return !!findPath([400, 500], [560, 498]); })); is('nothing broke', !p.errs.length, p.errs);
  },
  'whatever she’d put where it is now has hopped out of the way': async t => {
    const {is} = t, mine = [{i: 'gnome', z: 'home', x: 556, y: 552}, {i: 'bench', z: 'home', x: 545, y: 528}, {i: 'barrel', z: 'home', x: 420, y: 560}], p = await go(t, mine);
    const r = await p.evaluate(() => { const l = dcS().put.filter(p => p.z === 'home' && !p.s); return {l: l.map(p => [p.i, p.x, p.y]), clash: l.filter(p => dcFeet(p.i, p.x, p.y).some(([a, b, c, d]) => { const [cx, y] = EVE_PIT; return c > cx - 23 && a < cx + 23 && d > y - 14 && b < y + 1 || c > cx - 37 && a < cx + 37 && d > y - 41 && b < y - 31; })).map(p => p.i), kept: (JSON.parse(localStorage.getItem(SAVE_KEY)).decor.put || []).length}; });
    is('all three still out', r.l.length === 3, r); is('none of it in the fire', !r.clash.length, r); is('the barrel hasn’t moved', r.l.some(q => q[0] === 'barrel' && q[1] === 420 && q[2] === 560), r); is('nothing broke', !p.errs.length, p.errs);
  },
});
