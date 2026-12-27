// What a room will hold and where, worked out from the solo game's own farmhouse: its walk grid
// (zones/cabin/zone.json), its walls, tables and shelves, and the size and feet of each piece of
// furniture (decor.js). Writes game/coop/rooms.js, for the phones and the pretend ranch, and
// prints the same for the database, so all three go by the same numbers.
//   node tools/coop/rooms.mjs            writes game/coop/rooms.js
//   node tools/coop/rooms.mjs --check    says whether it's up to date
//   node tools/coop/rooms.mjs --sql      prints the rows a migration needs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), OUT = path.join(ROOT, 'game/coop/rooms.js');
const Z = JSON.parse(read('game/zone/zones/cabin/zone.json')), SHEET = JSON.parse(read('game/zone/wild/decor.json')), DECOR = read('game/zone/decor.js');
const cut = (from, to) => { const a = DECOR.indexOf(from), b = DECOR.indexOf(to, a); if (a < 0 || b < 0) throw new Error('decor.js has changed: ' + from); return DECOR.slice(a + from.length, b + to.length); };
const DCP = Function(`return ${cut('const DCP = ', '\n};').slice(0, -1)}`)();
const TOPS = Function('xmS', `return ${cut('const DC_TOPS = ', '}];').slice(0, -1)}`)(() => ({}));
const WALLS = Function(`return ${cut("if (zone === 'cabin') return ", '}];').slice(0, -1)}`)();

// ---------------------------------------------------------------- the furniture
// k: stand (on the floor, solid), small (on a table, or the floor), flat (a rug: under everything),
// mat (a cushion or a blanket: on the floor, walked on, but nothing stands on it), wall
// cost: what Felix swaps it for. (None: it's from the boxes, or was here)
const PICK = {
  lamp: {carrot: 3}, monstera: {carrot: 2}, beanbag: {strawberry: 3}, cattree: {carrot: 3, radish: 3},
  rug_heart: {strawberry: 4}, rug_cloud: {radish: 4},
  fairy: {radish: 3}, bunting: {carrot: 1, radish: 1}, moon: {radish: 2}, fox: {carrot: 2}, mirror: {strawberry: 2}, shelf: {carrot: 1, strawberry: 1}, hanging: {radish: 2},
  cactus: {radish: 1}, books: {carrot: 1}, candles: {radish: 1}, vase: {strawberry: 1}, teaset: {carrot: 2},
};
const kinds = {
  chair: {k: 'stand', w: 24, h: 26, d: 18, foot: [[-12, 12]]},                 // the armchair by the fire: it was nailed down in solo
  blanket: {k: 'mat', w: 28, h: 11, d: 9, foot: [[-11, 11]]},
  cushion: {k: 'mat', w: 17, h: 7, d: 6, foot: [[-7, 7]], cost: {radish: 1, strawberry: 1}},
  picture: {k: 'wall', w: 32, h: 26, d: 4, foot: [[-14, 14]]},                 // out of the album, in its frame (album.js): made, never swapped for
};
for (const [id, cost] of Object.entries(PICK)) {
  const p = DCP[id], r = SHEET['d_' + id + (p.n ? 0 : '')], [w, h] = [r[2], r[3]];
  kinds[id] = {k: p.k, w, h, d: p.d || 4, foot: p.foot || [[-w / 2 + 2, w / 2 - 2]], cost};
}

// ---------------------------------------------------------------- the farmhouse
const C = Z.cell, GH = Z.grid.length, GW = Z.grid[0].length, solid = Z.grid.map(r => [...r].map(c => +c)).flat();
const cells = ([x0, y0, x1, y1]) => { const l = []; for (let y = Math.floor(y0 / C); y <= Math.floor((y1 - .01) / C); y++) for (let x = Math.floor(x0 / C); x <= Math.floor((x1 - .01) / C); x++) l.push(y * GW + x); return l; };
const chair = Z.props.find(p => p.sprite === 'c_chair'), CHAIR = [chair.x + 12, chair.base];
const under = cells([CHAIR[0] - 15, CHAIR[1] - 18, CHAIR[0] + 12, CHAIR[1]]);  // (solo's is a cell wider than the chair)
// nobody can get at what's behind it, or anywhere else that's shut in: that's wall, whatever's moved
const door = Math.floor(Z.entries.door.witch[1] / C) * GW + Math.floor(Z.entries.door.witch[0] / C), boxes = Object.values(Z.boxes).flat(), seen = new Set([door]), todo = [door];
const open = solid.slice(); for (const i of boxes) open[i] = 0;
while (todo.length) { const i = todo.pop(), x = i % GW; for (const j of [x ? i - 1 : -1, x < GW - 1 ? i + 1 : -1, i - GW, i + GW]) if (j >= 0 && j < open.length && !open[j] && !seen.has(j)) { seen.add(j); todo.push(j); } }
const floor = solid.map((_, i) => seen.has(i) || under.includes(i) ? 0 : 1);
const hex = floor.join('').replace(/.{1,4}/g, b => parseInt(b.padEnd(4, '1'), 2).toString(16));
const stands = [...Z.spots.filter(s => s.id !== 'chair').map(s => s.stand), Z.aquarium.stand], way = Z.exits[0].box;
const cabin = {
  size: Z.size, cell: C, gw: GW, gh: GH, floor: hex, door: Z.entries.door.witch,
  boxes: Z.boxes,
  // nothing stands in the way out, or just where somebody stands to look at things
  keep: [[way[0] - 8, way[1] - 14, way[2] + 8, way[3] + 14], [88, 356, 118, 374], ...stands.map(([x, y]) => [x - 4, y - 4, x + 4, y + 4])],
  // and all of these can always be walked to
  reach: [...stands, [(way[0] + way[2]) / 2, way[1] - 8]],
  walls: WALLS.map(({m, x0, x1, y0, y1, b}) => ({m, x0, x1, y0, y1, b})),
  tops: TOPS.map(({m, x0, x1, y0, y1, b, full}) => ({m, x0, x1, y0, y1, b, full: full ? full() : []})),
};
// what's in the moving boxes, and what was here
const packed = {1: ['lamp', 'books', 'candles'], 2: ['blanket', 'teaset', 'vase'], 3: ['cushion', 'cushion', 'bunting']}, start = [{kind: 'chair', x: CHAIR[0], y: CHAIR[1]}];
// what a phone wants to know as well: what it's called, what there is to say about it, its light and how it moves
const looks = {
  chair: {t: 'Armchair', say: ['The comfiest chair in the house. It has a you-shaped dip.', 'Whoever sits down first gets it. Those are the rules. Queso made them.']},
  blanket: {t: 'Pink blanket', say: ['Soft, pink, and already covered in cat.']},
  cushion: {t: 'Floor cushion'},
  picture: {t: 'Picture', say: ['That was a good one.']},
};
for (const id in PICK) { const {t, say, n, p, seq, g} = DCP[id]; looks[id] = {t, say, n, p, seq, g}; }
const data = {rooms: {cabin}, kinds, packed, start, most: 4, all: 60};

const lines = (o, pad) => `{\n${Object.entries(o).map(([k, v]) => `${pad}  ${k}: ${JSON.stringify(v)}`).join(',\n')},\n${pad}}`;
const js = `'use strict';
// Made by tools/coop/rooms.mjs from the solo farmhouse and its furniture: change that, not this.
(() => {
  const R = {
    rooms: {cabin: ${lines(cabin, '    ')}},
    kinds: ${lines(kinds, '    ')},
    looks: ${lines(looks, '    ')},
    packed: ${JSON.stringify(packed)}, start: ${JSON.stringify(start)}, most: ${data.most}, all: ${data.all},
  };
  if (typeof module !== 'undefined') module.exports = R;
  if (typeof window !== 'undefined') window.EBRooms = R;
})();
`;
const q = s => `'${String(s).replace(/'/g, "''")}'`, j = o => `${q(JSON.stringify(o))}`;
export function sql() {
  const rows = Object.entries(kinds).map(([id, p]) => `(${q(id)}, ${q(p.k)}, ${p.w}, ${p.h}, ${p.d}, ${j(p.foot)}, ${p.cost ? j(p.cost) : 'null'})`);
  return `insert into ranch.rooms (room, w, h, cell, gw, gh, floor, door, boxes, keep, reach, walls, tops) values ('cabin', ${cabin.size.join(', ')}, ${C}, ${GW}, ${GH},
  ${q(hex)},
  ${j(cabin.door)}, ${j(cabin.boxes)},
  ${j(cabin.keep)},
  ${j(cabin.reach)},
  ${j(cabin.walls.map(({b, ...w}) => w))},
  ${j(cabin.tops.map(({b, ...t}) => t))});
insert into ranch.kinds (kind, k, w, h, d, foot, cost) values
  ${rows.join(',\n  ')};
insert into ranch.packed (box, kind) values ${Object.entries(packed).flatMap(([b, l]) => l.map(k => `(${b}, ${q(k)})`)).join(', ')};
`;
}
export {data};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === '--sql') process.stdout.write(sql());
  else if (process.argv[2] === '--check') { const ok = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === js; console.log(ok ? 'up to date' : 'out of date: node tools/coop/rooms.mjs'); process.exitCode = ok ? 0 : 1; }
  else { fs.writeFileSync(OUT, js); console.log('game/coop/rooms.js:', Object.keys(kinds).length, 'kinds of furniture,', floor.filter(f => !f).length, 'cells of floor'); }
}
