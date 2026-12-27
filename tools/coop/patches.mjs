// Where Yuuki's ball can land at home, worked out from the map's own walk grid: points on
// open ground with room round them, each reached from the front door, and for each one the
// places a throw toward it can come down (all of them tested: a straight enough run, both
// ways). Writes game/coop/patches.json, and the same list for the database.
//   node tools/coop/patches.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const Z = JSON.parse(fs.readFileSync(path.join(ROOT, 'game/zone/zones/home/zone.json'), 'utf8'));
const C = Z.cell, GH = Z.grid.length, GW = Z.grid[0].length, STEP = 15, NEAR = 45, FAR = 90, LANDS = 8;
const cell = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH && Z.grid[y][x] !== '1';
const free = (x, y) => cell(Math.floor(x / C), Math.floor(y / C));
const roomy = (x, y) => free(x, y) && free(x - 6, y) && free(x + 6, y) && free(x, y - 6) && free(x, y + 5) && free(x - 5, y - 4) && free(x + 5, y - 4);
const tall = new Set(['barn', 'house']);
// behind a tree or a roof, it couldn't be seen (or tapped)
const hidden = (x, y) => Z.props.some(p => { const r = Z.sprites[p.sprite]; return r && (p.fade || tall.has(p.sprite)) && x > p.x - 4 && x < p.x + r[2] + 4 && y > p.y && y < p.base + 6; });
const F = Z.farm.field, S = Z.exits.map(e => e.box);
const kept = (x, y) => (x > F[0] - 6 && x < F[2] + 6 && y > F[1] - 4 && y < F[3] + 4)              // the garden
  || S.some(b => x > b[0] - 34 && x < b[2] + 34 && y > b[1] - 34 && y < b[3] + 34)                  // the ways out
  || (x > 636 && x < 716 && y > 492 && y < 540);                                                     // the fishing spot
function steps(from) {                                                                               // how far to everywhere, along the ground
  const d = new Float32Array(GW * GH).fill(Infinity), s = Math.floor(from[1] / C) * GW + Math.floor(from[0] / C); d[s] = 0;
  let edge = [s];
  while (edge.length) {
    const next = new Set();
    for (const i of edge) { const x = i % GW, y = (i - x) / GW;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dy) || !cell(x + dx, y + dy) || (dx && dy && (!cell(x + dx, y) || !cell(x, y + dy)))) continue;
        const j = (y + dy) * GW + x + dx, n = d[i] + (dx && dy ? 1.414 : 1) * C;
        if (n < d[j] - .01) { d[j] = n; next.add(j); }
      } }
    edge = [...next];
  }
  return d;
}
const at = (d, p) => d[Math.floor(p[1] / C) * GW + Math.floor(p[0] / C)];
const door = steps(Z.entries.start.witch);
let pts = [];
for (let y = STEP; y < Z.size[1]; y += STEP) for (let x = STEP; x < Z.size[0]; x += STEP) if (roomy(x, y) && !hidden(x, y) && !kept(x, y) && at(door, [x, y]) < Infinity) pts.push([x, y]);
const lands = pts.map(p => {
  const d = steps(p), ok = pts.map((o, i) => [i, Math.hypot(o[0] - p[0], o[1] - p[1])]).filter(([i, r]) => r >= NEAR && r <= FAR && at(d, pts[i]) <= r * 1.22 + 4);
  const out = [];                                                                                    // one from each way round, so a throw can go anywhere
  for (let k = 0; k < LANDS; k++) {
    const a = -Math.PI + (k + .5) * 2 * Math.PI / LANDS, near = ok.filter(([i]) => Math.abs(Math.atan2(Math.sin(Math.atan2(pts[i][1] - p[1], pts[i][0] - p[0]) - a), Math.cos(Math.atan2(pts[i][1] - p[1], pts[i][0] - p[0]) - a))) < Math.PI / LANDS);
    if (near.length) out.push(near[(k * 7 + p[0] + p[1]) % near.length][0]);
  }
  return out;
});
// a place with nowhere to throw from is no place to leave a ball: drop it, and look again till they're all good
let keep = pts.map((_, i) => i);
for (let was = -1; was !== keep.length;) { was = keep.length; const s = new Set(keep); keep = keep.filter(i => lands[i].filter(j => s.has(j)).length >= 3); }
const at2 = new Map(keep.map((i, k) => [i, k])), out = keep.map(i => [...pts[i], lands[i].filter(j => at2.has(j)).map(j => at2.get(j))]);
fs.writeFileSync(path.join(ROOT, 'game/coop/patches.json'), '[' + out.map(p => JSON.stringify(p)).join(',\n') + ']\n');
console.log(out.length, 'places,', out.reduce((a, p) => a + p[2].length, 0), 'throws');
