'use strict';
// What things are built from. The rooms on the farmhouse, a nest by the Everbloom, the bell in the
// yard: each says what it wants (wood, stone, what's come up out of the mine) and shows what she's
// got of it. Nothing's taken till she says build.
//
// Wood used only to come from the woods moving over. Now there's always a branch or two down
// somewhere: Whisperwood, Lakeside and the ridge, somewhere new every day.
// Loaded after mine.js; shares the page's globals. The branch: tools/art/world/nests.py.

const matN = n => n.toLocaleString('en-GB');
const matName = (i, n) => i === 'wood' || i === 'stone' || i === 'coal' ? lc(ITEMS[i].name) : itemName(i, n).toLowerCase();
// what's still wanted: [[item, how many more]], the coins last
function matShort(needs = {}, coins = 0) {
  const out = Object.entries(needs).map(([i, n]) => [i, n - countOf(i)]).filter(e => e[1] > 0);
  if (coins > (save.coins || 0)) out.push(['coins', coins - (save.coins || 0)]);
  return out;
}
const matOk = (needs, coins = 0) => !matShort(needs, coins).length;
const matList = l => listAnd(l.map(([i, n]) => i === 'coins' ? `${matN(n)} coin${n === 1 ? '' : 's'}` : `${matN(n)} ${matName(i, n)}`));
const matSay = needs => matList(Object.entries(needs));
const matTake = needs => { for (const [i, n] of Object.entries(needs)) take(i, n); };
// a little tile for each: its picture (tap it to hear where it comes from), and how many she's got of how many
const matTiles = needs => `<div class="mats">${Object.entries(needs).map(([i, n]) => { const h = countOf(i); return `<div class="mat${h >= n ? ' ok' : ''}" data-mat="${i}">${fitImg(ITEMS[i].icon, 34, 30)}<b>${ITEMS[i].kind === 'mine' || i === 'wood' ? ITEMS[i].name : ITEMS[i].plural}</b><small>${Math.min(h, n)} of ${n}</small></div>`; }).join('')}</div>`;
const matTap = B => B.querySelectorAll('[data-mat]').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); showInfo(el.dataset.mat, el); }));
document.head.insertAdjacentHTML('beforeend', `<style>
.mats { display: grid; grid-template-columns: repeat(auto-fit, minmax(74px, 1fr)); gap: 8px; margin: 12px 0 4px; }
.mat { cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 8px 4px 7px; border: 2px dashed var(--hair); border-radius: 12px; background: var(--well); text-align: center; }
.mat img { height: 30px; object-fit: contain; image-rendering: pixelated; } .mat b { font: 500 14px/17px Nunito, system-ui, sans-serif; } .mat small { font: 400 13px/16px Nunito, system-ui, sans-serif; color: var(--soft); }
.mat.ok { border: 2px solid var(--line); } .mat.ok small { color: inherit; }
</style>`);

// ------------------------------------------------------------------ where to go for some
const WOODS = ['whisperwood', 'ridge', 'lake'], WOOD_SURE = {whisperwood: 2, ridge: 1, lake: 1}, WOOD_EACH = 5;
const branchesDown = z => WOOD_SURE[z] - Math.min(WOOD_SURE[z], forageSave().got.filter(k => k.startsWith(z + ':w')).length);
function matWay(item, what) {
  const o = (zone, at, plain) => zones[zone] && nxReach(zone) ? {key: 'mat:' + item, icon: ITEMS[item].icon, text: `Fetch some ${matName(item, 2)}, for ${what}`, zone, at, plain} : null;
  if (item === 'wood') {
    const v = visitedOf(), z = WOODS.filter(z => (z === Z.id || v[z]) && branchesDown(z) > 0).sort((a, b) => (b === Z.id) - (a === Z.id))[0];
    if (!z) return null;                                                    // she's had the lot: there'll be more in the morning
    const f = z === Z.id && groundFinds().filter(f => f.item === 'wood' && !foraged(f.key)).sort((a, b) => Math.hypot(a.x - witch.x, a.y - witch.y) - Math.hypot(b.x - witch.x, b.y - witch.y))[0];
    return o(z, f ? [f.x, f.y] : null, 'There’s always a branch or two down in the woods. Look in the grass, and tap one to pick it up.');
  }
  if (ITEMS[item].kind === 'mine') return o('ridge', CAVE_AT(), `${mnWhere(item)}`);
  const gz = pjZones(Object.keys(GROUND).filter(z => GROUND[z].pool.some(p => p[0] === item))).sort((a, b) => (b === Z.id) - (a === Z.id))[0];
  return gz ? o(gz, null, whereFound(item)) : null;
}
const matNext = (needs, what) => { for (const [i] of matShort(needs)) if (i !== 'coins') { const w = matWay(i, what); if (w) return w; } return null; };

// ------------------------------------------------------------------ branches, in the grass
FIND_LINE.wood = 'A good dry branch, down in the grass. That’ll do nicely.';
// (always the same number in the woods, whatever else has turned up: forage.js asks for them first)
for (const z of WOODS) GROUND[z].sure = Array.from({length: WOOD_SURE[z]}, () => ['wood', WOOD_EACH]);
