'use strict';
// Where furniture may go is worked out twice: by a phone (game/coop/fits.js) and by the database
// (ranch.fits). This furnishes a lot of rooms at random and asks both about the same places.
//   node tests/coop/rooms.js             the phones' rules on their own
//   REAL=1 node tests/coop/rooms.js      and the same questions put to the database on this computer
const {execFileSync} = require('child_process'), path = require('path');
const F = require('../../game/coop/fits.js'), {kinds, rooms, start} = F.data, ROOT = path.join(__dirname, '..', '..');
let failed = 0; const ok = (what, yes, more = '') => { if (!yes) failed++; console.log(`  ${yes ? 'ok  ' : 'FAIL'} ${what}${yes ? '' : ' ' + more}`); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = l => l[int(0, l.length - 1)];
const R = rooms.cabin, ids = Object.keys(kinds), spots = [null, null, null, ...R.walls.map(w => w.m), ...R.tops.map(t => t.m)];
// somewhere to ask about: about half of them on or near a wall or a table a thing like that could really go
function ask(kind) {
  const k = kinds[kind].k, m = rnd() < .15 ? pick(spots) : k === 'wall' ? pick(R.walls).m : k === 'small' && rnd() < .6 ? pick(R.tops).m : null, q = [...R.walls, ...R.tops].find(q => q.m === m);
  return q ? {kind, m, x: int(q.x0 - 6, q.x1 + 6), y: int(q.y0 - 3, q.y1 + 8)} : {kind, m, x: int(0, R.size[0]), y: int(60, R.size[1])};
}
function furnish(opened) {
  const pieces = [{n: 1, room: 'cabin', m: null, ...start[0]}];
  for (let n = 2, most = int(3, 26); n < most; n++) {
    const kind = pick(ids), at = F.near(F.plan('cabin', opened, pieces), kind, int(10, 185), int(80, 400));
    if (at) pieces.push({n, kind, room: 'cabin', x: at.x, y: at.y, m: at.m});
  }
  return pieces;
}
(async () => {
  execFileSync('node', [path.join(ROOT, 'tools/coop/rooms.mjs'), '--check'], {stdio: 'pipe'});
  ok('the room’s numbers are the ones made from the solo farmhouse', true);
  const sets = [];
  for (let s = 0; s < 40; s++) {
    const opened = [1, 2, 3].filter(() => rnd() < .6), pieces = furnish(opened), asks = [];
    for (let i = 0; i < 60; i++) {
      const skip = rnd() < .5 ? pick(pieces).n : 0, a = skip ? {...ask(pieces.find(p => p.n === skip).kind), skip} : {...ask(pick(ids)), skip};
      asks.push({...a, js: F.fits(F.plan('cabin', opened, pieces, skip), a.kind, a)});
    }
    // and some that would shut a bit of the room off: there aren't many, so they're looked for
    const P = F.plan('cabin', opened, pieces), odd = [];
    for (let i = 0; i < 900 && odd.length < 8; i++) { const a = {kind: pick(['beanbag', 'cattree', 'chair', 'monstera', 'lamp', 'cactus']), m: null, x: int(8, 187), y: int(90, 415), skip: 0}, js = F.fits(P, a.kind, a); if (js === 'walled') odd.push({...a, js}); }
    asks.push(...odd);
    sets.push({opened, pieces, asks});
  }
  // whatever's been put where, everything can still be got to
  let shut = 0, over = 0;
  for (const {opened, pieces} of sets) {
    const P = F.plan('cabin', opened, pieces), empty = F.plan('cabin', opened, []);
    for (const [x, y] of R.reach) { const i = Math.floor(y / R.cell) * R.gw + Math.floor(x / R.cell); if (empty.reach.seen[i] && !P.reach.seen[i]) shut++; }
    const used = new Set(); for (const p of pieces) if (F.stands(p) || kinds[p.kind].k === 'mat') for (const r of F.feet(p.kind, p.x, p.y)) F.cells(R, r, i => { if (used.has(i) || P.floor[i]) over++; used.add(i); });
  }
  ok('forty rooms furnished at random: the door and every place to stand can still be walked to', !shut, shut);
  ok('and nothing’s standing in anything else', !over, over);
  if (process.env.REAL) {
    const {db, done, pair} = await import('../../tools/coop/dev.mjs'), {world} = await pair(), count = {}; let wrong = [];
    const [is] = await db(`select keep, reach, door, boxes, floor, gw, gh, cell from ranch.rooms where room = 'cabin'`), odd = Object.keys(is).filter(k => JSON.stringify(is[k]) !== JSON.stringify(R[k]));
    ok('and the database’s room is the same room', !odd.length, odd.join());
    for (const {opened, pieces, asks} of sets) {
      await db('delete from ranch.pieces where world_id = $1', [world]); await db('delete from ranch.boxes where world_id = $1', [world]);
      await db(`insert into ranch.pieces (world_id, n, kind, room, x, y, m) select $1, n, kind, room, x, y, m from jsonb_to_recordset($2) as t(n int, kind text, room text, x int, y int, m text)`, [world, JSON.stringify(pieces)]);
      if (opened.length) await db(`insert into ranch.boxes (world_id, box, by_seat) select $1, unnest($2::int[]), 'her'`, [world, opened]);
      const rows = await db(`select ranch.fits($1, kind, 'cabin', x, y, m, skip) as no from jsonb_to_recordset($2) as t(i int, kind text, x int, y int, m text, skip int) order by i`, [world, JSON.stringify(asks.map((a, i) => ({i, ...a})))]);
      rows.forEach((r, i) => { count[r.no] = (count[r.no] || 0) + 1; if (r.no !== asks[i].js) wrong.push({db: r.no, ...asks[i]}); });
    }
    ok(`the database says the same about all ${sets.reduce((n, s) => n + s.asks.length, 0)} places (${Object.entries(count).map(([k, n]) => `${k === 'null' ? 'fine' : k} ${n}`).join(', ')})`, !wrong.length && count.walled > 25, `${wrong.length} differ: ${JSON.stringify(wrong.slice(0, 4))}`);
    const t = Date.now(); for (let i = 0; i < 20; i++) await db(`select ranch.fits($1, 'cattree', 'cabin', 60, 140, null, 0)`, [world]);
    ok(`and takes ${(Date.now() - t) / 20} ms to say so`, (Date.now() - t) / 20 < 60);
    await done();
  }
  process.exit(failed ? 1 : 0);
})();
