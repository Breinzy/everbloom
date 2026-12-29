'use strict';
// The dressing room. The mirror and the rail are her wardrobe (outfits.js); the rest of it is the
// studio. She says who's in it, what's behind them, what's stood about and what's on their heads,
// drags them where she wants them, and waits for the moment.
//
// They won't sit still for it. They blink, they hop, they wander off out of the picture. A squeak
// gets everybody looking the same way for a second or two, until they've heard it too often.
//
// A photograph's worth up to three stars: everybody in it, everybody looking, and somebody pleased
// about it. Every one she takes is kept, the last sixteen of them, and she can hang any of them up
// or send it to her phone. Two people in the village want one each day, and they pay.
//
// save.rooms.snap: {n: taken, three: with three stars, list: [{s: which place it's kept in, d: day, t: what it says under it, r: stars, up: hung}],
//                   day, done: [today's, sent], own: {paper: 1}, last: {who, bg, bits}}
// The pictures are with the ones from the campfire (Store.photo), from 8 to 23.
// Loaded after roomplay.js; shares the page's globals.

const ST_W = 78, ST_H = 72, ST_KEEP = 16, ST_AT = 8;
const ST_CU = {w: ST_W, h: ST_H + 8, place: 'The studio', panel: 246, trim: 0};
const PAPER = {
  meadow: {t: 'Meadow', c: 0, by: 'in the meadow'}, sea: {t: 'Seaside', c: 0, by: 'at the seaside'}, night: {t: 'Moonlight', c: 0, by: 'under the moon'},
  hearts: {t: 'Rose arch', c: 150, by: 'under the roses'}, autumn: {t: 'Autumn', c: 150, by: 'in the autumn woods'}, snow: {t: 'Snow', c: 150, by: 'in the snow'},
  party: {t: 'Party', c: 200, by: 'at a party'}, deep: {t: 'Under the sea', c: 250, by: 'under the sea'}, space: {t: 'The moon', c: 350, by: 'on the moon'},
};
const ST_FREE = ['rm:rm_duck', 'rm:bl_red', 'rm:bl_blue', 'd:tulips', 'd:toadstools', 'd:teaset'];
const STU = {s: null, j: null, img: null};
artSheet('studio', ['wild/studio.png', 'wild/studio.json'], (i, j) => { STU.img = i; STU.j = j; });
const snapS = () => { const r = roomS(), p = r.snap || (r.snap = {n: 0, three: 0, list: [], own: {}, done: []}); if (p.day !== dayKey()) { p.day = dayKey(); p.done = []; } return p; };
const snapThree = () => (save && save.rooms && save.rooms.snap && save.rooms.snap.three) || 0;
const snapSrc = p => Store.photo(ST_AT + p.s);
const hasPaper = k => !PAPER[k].c || !!snapS().own[k];
const stName = id => id === 'you' ? 'you' : id === 'alec' ? 'Alec' : ringName(id);
// what she's got that would look well in a picture
function snapBits() {
  const S = save.decor || {}, ids = new Set(Object.keys(S.own || {}).concat((S.put || []).filter(p => !p.s).map(p => p.i))), out = ST_FREE.slice();
  for (const id of ids) { const d = DCP[id]; if (!d || d.k === 'wall' || d.k === 'flat' || out.includes('d:' + id)) continue; const r = DC.j && DC.j[dcName(id)]; if (r && r[2] <= 40 && r[3] <= 50) out.push('d:' + id); }
  return out;
}
const bitArt = k => { const [a, id] = k.split(':'); return a === 'rm' ? [HSE.img, HSE.j[id]] : DC.j && DCP[id] ? [DC.img, DC.j[dcName(id)]] : null; };

// ------------------------------------------------------------------ who wants one today
const SNAP_WHO = {mari: 'for the surgery wall', pearl: 'for the shop window', rosie: 'to do in icing', felix: 'for behind the till', theo: 'for his bedroom wall', ada: 'for the mantelpiece', bram: 'for the lid of his tackle box', june: 'for the flower stall', basil: 'to paint from'};
function snapJobs() {
  const S = snapS(), r = famRng(hashStr('snap:' + dayKey())), pick = l => l[Math.floor(r() * l.length)], folk = dressFolk(), own = folk.filter(k => !PETS[k]), out = [];
  const who = Object.keys(SNAP_WHO).filter(k => FOLK[k]).map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(e => e[1]), papers = Object.keys(PAPER).filter(k => !PAPER[k].c);
  const one = pick(own.length ? own : folk), two = pick(folk.filter(k => k !== one));
  const kinds = [{who: [one, two], say: `${cap(ringName(one))} and ${ringName(two)} together`}, {who: [one], bg: pick(papers)}, {who: ['grey', 'blonde', 'cat'], say: 'Yuuki, Pika and Queso, all three'}, {n: 4, say: 'four of them at once'}, {who: ['you', one], say: `you and ${ringName(one)}`}];
  if (HAT_IDS.filter(hasWear).length > 1) kinds.push({hats: 2, say: 'any two of them, in hats'}, {who: [two], hats: 1, say: `${ringName(two)} in a hat`});
  while (out.length < 2) { const k = kinds.splice(Math.floor(r() * kinds.length), 1)[0], w = who[out.length]; out.push({...k, by: w, why: SNAP_WHO[w], say: cap(k.say || `${ringName(k.who[0])} ${PAPER[k.bg].by}`)}); }
  return out.map((o, i) => ({...o, i, done: S.done.includes(i)}));
}
const jobFits = (o, s) => !o.done && (o.who || []).every(id => s.w.some(w => w.id === id)) && (!o.bg || o.bg === s.bg) && (!o.n || s.w.filter(w => !['you', 'alec'].includes(w.id)).length >= o.n) &&
  (!o.hats || s.w.filter(w => wearing(w.id) && (!o.who || o.who.includes(w.id))).length >= o.hats);
HSE.use.mirror = HSE.use.rail = () => openBasket(null, null, 'fits');
HSE.use.studio = HSE.use.camera = () => openStudio();
HSE.idea.dressing = () => { const o = snapJobs().find(o => !o.done); return o && {text: `A photo for ${FOLK[o.by].name}`, at: [134, 214], plain: `${o.say}, ${o.why}. The studio’s in the dressing room.`}; };

// ------------------------------------------------------------------ the studio
function openStudio() {
  if (MG) return;
  if (!roomArt() || !HSE.j || !STU.j || !DC.j || !DR.j) { artWait(['rooms', 'studio', 'decor', 'wear'].filter(k => ART[k].state !== 'ready').join(' ') || 'rooms', openStudio, () => inRoom()); return; }
  const S = snapS(), L = S.last || {}, folk = dressFolk().concat('you', 'alec'), who = (L.who || []).filter(id => folk.includes(id));
  const s = STU.s = {t: 0, w: [], bg: L.bg && hasPaper(L.bg) ? L.bg : 'meadow', bits: [], tab: 'who', at: null, sel: null, toy: [], flash: -9, snap: 0, roll: 0, out: null};
  mgStart({k: 'studio', cu: ST_CU, how: '', tap: stTap, drag: stDrag, drop: stDrop, tick: stTick, under: stUnder, items: () => {}, fx: stFx, abort: () => { STU.s = null; $('#cu-card').classList.remove('st'); }});
  (who.length ? who : ['grey', 'blonde']).forEach(id => stAdd(s, id)); (L.bits || []).filter(b => snapBits().includes(b[0])).forEach(b => s.bits.push({k: b[0], x: b[1], y: b[2]}));
  stPanel();
}
function stAdd(s, id) { s.w.push({id, x: 39, y: 66, hx: null, st: null, until: 0, next: 1.5 + Math.random() * 2, air: 0, joy: 0, ph: Math.random() * 6, S: null, born: s.t}); s.sel = id; stSpread(s); }
function stSpread(s) { const free = s.w.filter(w => !w.put); free.forEach((w, i) => { w.hx = Math.round(ST_W * (i + 1) / (free.length + 1)); w.y = 66 - (w.id === 'you' || w.id === 'alec' ? 4 : i % 2 * 2); }); }
function stPanel() {                                                         // what's in the bubble
  const s = STU.s;
  if (!s) return;
  const o = snapJobs().find(o => !o.done), row = $('#st-row'), was = row ? row.scrollLeft : 0, tabs = [['who', 'Who'], ['bg', 'Behind'], ['bits', 'Bits']].concat(HAT_IDS.some(hasWear) ? [['hats', 'Hats']] : []);
  let html = '';
  if (s.tab === 'who') html = ['you', 'alec'].concat(dressFolk()).map(id => `<button type="button" data-who="${id}" class="${s.w.some(w => w.id === id) ? 'on' : ''}" aria-label="${cap(stName(id))}"></button>`).join('');
  if (s.tab === 'bg') html = Object.keys(PAPER).map(k => `<button type="button" data-bg="${k}" class="${s.bg === k ? 'on' : ''}" aria-label="${PAPER[k].t}">${hasPaper(k) ? '' : `<b>${img('coin', .3)}${PAPER[k].c}</b>`}</button>`).join('');
  if (s.tab === 'bits') html = snapBits().map(k => `<button type="button" data-bit="${k}" class="${s.bits.some(b => b.k === k) ? 'on' : ''}" aria-label="${k.startsWith('d:') ? DCP[k.slice(2)].t : 'Something for the picture'}"></button>`).join('');
  if (s.tab === 'hats') { const w = s.w.find(w => w.id === s.sel && w.id !== 'you' && w.id !== 'alec') || s.w.find(w => !['you', 'alec'].includes(w.id)), on = w && wearing(w.id); html = w ? HAT_IDS.filter(hasWear).map(id => `<button type="button" data-hat="${id}" class="${on && on.head === id ? 'on' : ''}" aria-label="${wearName(id)}">${wearImg(id, 40, 38)}</button>`).join('') : '<p>Put somebody in it first.</p>'; }
  ckPanel({tray: `<div id="st"><p class="st-ask">${o ? `${img('coin', .4)}<span>${FOLK[o.by].name} wants ${lc(o.say[0]) + o.say.slice(1)}</span>` : '<span>Drag them about, and wait for the moment.</span>'}</p><div class="st-tabs">${tabs.map(([k, t]) => `<button type="button" data-tab="${k}" class="${s.tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>` +
    `<div id="st-row">${html}</div><div class="st-go"><button type="button" data-toy aria-label="Squeak">${fitImg('bt_duck', 34, 32)}<span>Squeak</span></button><button type="button" data-snap aria-label="Take it"><i></i></button><button type="button" data-album aria-label="Album">${fitImg('room_dressing', 32, 30)}<span>Album</span></button></div></div>`});
  $('#cu-card').classList.add('st');
  const root = $('#st'), all = (q, f) => root.querySelectorAll(q).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); f(b, b.dataset); }));
  $('#st-row').scrollLeft = was;
  root.querySelectorAll('[data-who]').forEach(b => b.prepend(stFace(b.dataset.who)));
  root.querySelectorAll('[data-bg]').forEach(b => { const c = document.createElement('canvas'), r = STU.j[b.dataset.bg]; c.width = 52; c.height = 44; c.getContext('2d').drawImage(STU.img, r[0] + 13, r[1] + 16, 52, 44, 0, 0, 52, 44); b.prepend(c); });
  root.querySelectorAll('[data-bit]').forEach(b => { const [i, r] = bitArt(b.dataset.bit), c = document.createElement('canvas'); c.width = r[2]; c.height = r[3]; c.getContext('2d').drawImage(i, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); const k = Math.min(1.5, 46 / r[2], 44 / r[3]); c.style.width = r[2] * k + 'px'; c.style.height = r[3] * k + 'px'; b.prepend(c); });
  all('[data-tab]', (b, d) => { s.tab = d.tab; lfFx('plip'); stPanel(); $('#st-row').scrollLeft = 0; });
  all('[data-who]', (b, d) => {
    const i = s.w.findIndex(w => w.id === d.who);
    if (i >= 0) { s.w.splice(i, 1); stSpread(s); lfFx('boop', {k: .5}); } else if (s.w.length >= 5) { lfFx('boop', {k: .4}); stSay('That’s a full house.'); return; } else { stAdd(s, d.who); lfFx('pop', {k: .6}); }
    stPanel();
  });
  all('[data-bg]', (b, d) => {
    const c = PAPER[d.bg].c;
    if (!hasPaper(d.bg)) {
      if ((save.coins || 0) < c) { lfFx('boop', {k: .4}); stSay(`${PAPER[d.bg].t} is ${c} coins.`); return; }
      if (s.want !== d.bg) { s.want = d.bg; stSay(`${PAPER[d.bg].t}, for ${c}? Tap it again.`); return; }
      together(() => { coins(-c); snapS().own[d.bg] = 1; }); lfFx('coins');
    }
    if (s.bg !== d.bg) { s.old = s.bg; s.bg = d.bg; s.roll = s.t; lfFx('page'); }
    stPanel();
  });
  all('[data-bit]', (b, d) => { const i = s.bits.findIndex(o => o.k === d.bit); if (i >= 0) s.bits.splice(i, 1); else if (s.bits.length >= 5) { stSay('There’s no room for them as it is.'); return; } else { const up = /bl_/.test(d.bit); s.bits.push({k: d.bit, x: 12 + Math.random() * 54, y: up ? 40 : 70}); } lfFx('pop', {k: .5}); stPanel(); });
  all('[data-hat]', (b, d) => { const w = s.w.find(w => w.id === s.sel && !['you', 'alec'].includes(w.id)) || s.w.find(w => !['you', 'alec'].includes(w.id)); if (!w) return; const on = dressPut(w.id, d.hat); s.sel = w.id; if (on) w.joy = s.t + 1.2; lfFx(on ? 'pop' : 'boop', {k: .6}); stPanel(); });
  all('[data-toy]', stToy); all('[data-snap]', stSnap); all('[data-album]', () => { stEnd(); openAlbum(true); });
}
const stSay = t => { const p = $('#st .st-ask span'); if (!p) return; p.textContent = t; const s = STU.s; if (s) s.said = s.t + 2.4; };
function stFace(id) {
  if (id !== 'you' && id !== 'alec') return ringFace(id);
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 42; c.height = 38; g.fillStyle = '#93cf5c'; g.fillRect(0, 0, 42, 38);
  if (id === 'you') g.drawImage(witchFrame('down_idle', 0), 21 - D.feet[0], 53 - D.feet[1]);
  else { const [sx, sy] = PE.folk.alec.anims.down_idle.frames[0], [cw, ch] = PE.cell; g.drawImage(peopleImg, sx, sy, cw, ch, 21 - PE.feet[0], 53 - PE.feet[1], cw, ch); }
  return c;
}
document.head.insertAdjacentHTML('beforeend', `<style>
#cu-card.st #cu-tray { display: block; width: 100%; min-width: 0; height: auto; overflow: visible; touch-action: auto; } #cu-card.st #cu-place { display: none; } #cu-card.st #cu-top { min-height: 0; }
#st { width: 100%; min-width: 0; font: 600 14px Nunito, sans-serif; color: var(--ink); } #cu-card.st #cu-tray #st p { display: flex; align-items: center; gap: 7px; min-height: 38px; margin: 0 34px 6px 0; font: 600 15.5px/19px Nunito, sans-serif; } #st p img { flex: none; }
#st .st-tabs { display: flex; gap: 6px; margin-bottom: 7px; } #cu-tray #st .st-tabs button { flex: 1 1 0; min-width: 0; width: auto; height: 34px; border-radius: 11px; font: 600 14px Nunito, sans-serif; color: var(--ink); } #cu-tray #st .st-tabs button.on { background: var(--blush); border-color: var(--line); }
#st-row { display: flex; gap: 7px; height: 58px; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; touch-action: pan-x; align-items: center; } #st-row::-webkit-scrollbar { display: none; }
#cu-tray #st-row button { width: 58px; height: 56px; overflow: hidden; display: grid; place-items: center; } #st-row canvas { display: block; image-rendering: pixelated; } #st-row [data-who] canvas { width: 63px; height: 57px; margin: -2px; } #st-row [data-bg] canvas { width: 62px; height: 53px; }
#cu-tray #st-row button b { left: 2px; right: 2px; bottom: 2px; display: flex; align-items: center; justify-content: center; gap: 2px; border-radius: 8px; background: var(--paper); font: 700 12px/17px Nunito, sans-serif; } #cu-tray #st-row button b img { max-height: 12px; margin: 0; }
#st .st-go { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; } #cu-tray #st .st-go button { width: 92px; height: 52px; display: flex; align-items: center; justify-content: center; gap: 5px; border-radius: 15px; font: 600 13.5px Nunito, sans-serif; color: var(--ink); } #cu-tray #st .st-go button img { margin: 0; }
#cu-tray #st .st-go [data-snap] { width: 64px; height: 64px; border: 3px solid var(--line); border-radius: 50%; background: var(--paper); box-shadow: var(--drop); } #cu-tray #st .st-go [data-snap] i { position: static; width: 46px; height: 46px; border-radius: 50%; background: #f28aa4; } #st [data-snap]:active i { background: #d86482; }
.st-photo { display: block; width: min(74%, 230px); margin: 2px auto 9px; padding: 9px 9px 11px; border-radius: 5px; background: #fff; box-shadow: 0 2px 8px rgba(60, 30, 60, .3); text-align: center; font: 600 15px/19px Nunito, sans-serif; color: #5a4650; } .st-photo img { display: block; width: 100%; aspect-ratio: 78 / 72; border-radius: 2px; margin-bottom: 8px; image-rendering: pixelated; }
.st-stars { display: flex; justify-content: center; gap: 6px; margin: 0 0 6px; } .st-stars i { width: 26px; height: 26px; background: #e6d9cc; clip-path: polygon(50% 2%, 63% 36%, 98% 38%, 70% 60%, 80% 96%, 50% 75%, 20% 96%, 30% 60%, 2% 38%, 37% 36%); } .st-stars i.on { background: #f5bf45; }
.st-album { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin: 6px 0 12px; } .st-album button { min-width: 0; padding: 5px 5px 7px; border: 0; border-radius: 4px; background: #fff; box-shadow: 0 2px 6px rgba(60, 30, 60, .28); font: 600 12px/15px Nunito, sans-serif; color: #5a4650; cursor: pointer; } .st-album img { display: block; width: 100%; aspect-ratio: 78 / 72; margin-bottom: 4px; image-rendering: pixelated; }
</style>`);

function stEnd() { const s = STU.s; if (s) { const S = snapS(); S.last = {who: s.w.map(w => w.id), bg: s.bg, bits: s.bits.map(b => [b.k, Math.round(b.x), Math.round(b.y)])}; persist(); } if (mgOn('studio')) mgEnd(); STU.s = null; $('#cu-card').classList.remove('st'); }
function stToy() {
  const s = STU.s;
  if (!s || s.snap) return;
  s.toy = s.toy.filter(t => s.t - t < 14); s.toy.push(s.t); lfFx('squeak');
  const bored = s.toy.length > 3;
  if (bored) stSay(oneOf(['They’ve heard that one.', 'They’re not falling for it again. Give it a minute.']));
  for (const w of s.w) if (!bored || Math.random() < .3) { const d = .1 + Math.random() * .5; w.st = 'wait'; w.until = s.t + d; w.then = 1.5 + Math.random() * .9; }
}
function stTap(x, y) {
  const s = STU.s;
  if (!s || s.snap) return;
  const hit = [...s.w.map(w => ({o: w, d: Math.hypot(x - w.x, (y - (w.y - (['you', 'alec'].includes(w.id) ? 22 : 9))) * (['you', 'alec'].includes(w.id) ? .5 : 1))})), ...s.bits.map(b => { const r = bitArt(b.k)[1]; return {o: b, bit: 1, d: Math.hypot(x - b.x, y - (b.y - r[3] / 2)) + 2}; })].sort((a, b) => a.d - b.d)[0];
  s.at = hit && hit.d < 14 ? {o: hit.o, bit: hit.bit, dx: hit.o.x - x, dy: hit.o.y - y, x, y, far: 0} : null;
}
function stDrag(x, y) {
  const s = STU.s, a = s && s.at;
  if (!a || s.snap) return;
  a.far += Math.hypot(x - a.x, y - a.y); a.x = x; a.y = y;
  if (a.far < 2.5) return;
  const o = a.o;
  if (a.bit) { o.x = clamp(x + a.dx, -4, ST_W + 4); o.y = clamp(y + a.dy, 12, 78); return; }
  o.put = 1; o.x = o.hx = clamp(x + a.dx, 2, ST_W - 2); o.y = clamp(y + a.dy, 56, 71); o.st = 'held'; o.until = s.t + .3;
}
function stDrop() {
  const s = STU.s, a = s && s.at;
  if (!a) return;
  s.at = null;
  if (a.bit) { if (a.o.x < 1 || a.o.x > ST_W - 1) { s.bits.splice(s.bits.indexOf(a.o), 1); lfFx('boop', {k: .5}); stPanel(); } return; }
  s.sel = a.o.id;
  if (a.far < 2.5) { a.o.st = 'joy'; a.o.until = s.t + 1.4; a.o.next = s.t + 2.5; if (a.o.hx !== null) a.o.back = 1; lfFx('plip'); heartsAt(a.o.x, a.o.y - 24, 1); }
  if (s.tab === 'hats') stPanel();
}
const ST_OWN = {grey: ['down_sneeze', 'sneezed'], blonde: ['down_roll', 'was upside down'], cat: ['down_groom', 'was having a wash']};
const ST_FAULT = {blink: n => `${n} blinked.`, hop: n => `${n} jumped.`, off: n => `${n} was leaving.`, back: n => `That’s the back of ${n}.`};
function stTick(dt) {
  const s = STU.s;
  if (!s) return;
  s.t += dt;
  if (s.said && s.t > s.said) { s.said = 0; stPanel(); }
  for (const w of s.w) {
    const person = w.id === 'you' || w.id === 'alec', to = w.st === 'off' ? w.hx + w.side * 17 : w.hx;
    if (w.st !== 'held' && to !== null) { const d = clamp(to - w.x, -26 * dt, 26 * dt); w.x += d; w.walk = Math.abs(to - w.x) > .5; }
    w.air = w.st === 'hop' ? Math.abs(Math.sin((w.until - s.t) / .62 * Math.PI)) * 8 : 0;
    if (w.st && s.t > w.until) { if (w.st === 'wait') { w.st = 'joy'; w.until = s.t + w.then; } else { w.st = null; w.next = s.t + .9 + Math.random() * 2.4; } }
    if (!w.st && s.t > w.next && !s.snap && s.t - w.born > 1.5) {
      const k = person ? (w.id === 'alec' && Math.random() < .4 ? 'joy' : null) : oneOf(PETS[w.id] ? ['back', 'hop', 'off', 'joy', 'own', 'own'] : ['blink', 'blink', 'hop', 'off', 'joy']);
      if (!k || k === 'off' && s.w.some(o => o.st === 'off')) { w.next = s.t + 1.5; continue; }
      w.st = k; w.from = s.t; w.side = w.hx < ST_W / 2 ? -1 : 1; w.until = s.t + {blink: .55, hop: .62 * (1 + (Math.random() < .4)), off: 2.6 + Math.random() * 2, joy: 1.3, back: 1 + Math.random(), own: 1.5}[k];
    }
  }
  if (s.snap && s.kept && s.t - s.flash > 1.05) { const o = s.kept; stEnd(); snapDone(o); }
}
function stSnap() { const s = STU.s; if (!s || s.snap) return; s.snap = 1; }

// ------------------------------------------------------------------ drawing it
function stWho(s, w) {
  const t = s.t + w.ph, joy = w.st === 'joy' || w.joy > s.t, x = q(w.x), y = q(w.y - w.air - (w.walk && w.st !== 'held' ? Math.abs(Math.sin(s.t * 11)) * 2 : 0) + (w.st === 'held' ? -2 : 0)), k = clamp((s.t - w.born) * 5, .2, 1);
  footShadow(w.x, w.y, 9, 2, 0, .24);
  ctx.save(); ctx.translate(x, y); ctx.scale(1, k);
  if (w.id === 'you') ctx.drawImage(witchFrame('down_idle', Math.floor(t * 2) % D.anims.down_idle.frames.length), -D.feet[0], -D.feet[1]);
  else if (w.id === 'alec') { const A = PE.folk.alec.anims[joy && PE.folk.alec.anims.down_grin ? 'down_grin' : 'down_idle'], [sx, sy] = A.frames[Math.floor(t * 2) % A.frames.length], [cw, ch] = PE.cell; ctx.drawImage(peopleImg, sx, sy, cw, ch, -PE.feet[0], -PE.feet[1], cw, ch); }
  else if (PETS[w.id]) { const an = w.st === 'back' ? 'up_walk' : w.st === 'own' ? ST_OWN[w.id][0] : w.st === 'off' ? 'side_walk' : joy ? 'down_happy' : 'down_idle', i = w.st === 'back' ? 0 : Math.floor((w.st === 'own' ? s.t - w.from : t) * (w.st ? 7 : joy ? 7 : 2)) % P.pets[w.id].anims[an].frames.length; if (w.st === 'off' && w.side > 0) ctx.scale(-1, 1); ctx.drawImage(petFrame(w.id, an, i), -P.feet[0], -P.feet[1]); petWear(ctx, w.id, an, i, -P.feet[0], -P.feet[1]); }
  else { const base = dressPic(w.id).replace(/open$/, ''); wearer(w.id, () => feetFlip(base + (joy ? 'joy' : w.st === 'blink' ? 'closed' : 'open'), 0, 0, w.st === 'off' && w.side > 0)); }
  ctx.restore();
}
function stUnder() {
  const s = STU.s;
  if (!s) return;
  roomBack(60, 9);
  ctx.fillStyle = 'rgba(40,20,40,.18)'; ctx.fillRect(-120, -140, 320, 400);
  ctx.fillStyle = 'rgba(40,20,40,.25)'; ctx.fillRect(2, ST_H, ST_W - 2, 4);
  const put = (k, y) => { const r = STU.j[k]; ctx.drawImage(STU.img, r[0], r[1], ST_W, ST_H, 0, y, ST_W, ST_H); };
  const roll = clamp((s.t - s.roll) / .45, 0, 1);
  if (s.old && roll < 1) { put(s.old, 0); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, ST_W, q(ST_H * roll)); ctx.clip(); put(s.bg, q(-ST_H * (1 - roll))); ctx.restore(); ctx.fillStyle = '#fff4e4'; ctx.fillRect(0, q(ST_H * roll) - 1, ST_W, 2); } else put(s.bg, 0);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, ST_W, ST_H); ctx.clip();
  for (const o of [...s.w.map(w => ({y: w.y, w})), ...s.bits.map(b => ({y: b.y, b}))].sort((a, b) => a.y - b.y)) {
    if (o.w) stWho(s, o.w);
    else { const [i, r] = bitArt(o.b.k), up = /bl_/.test(o.b.k); ctx.drawImage(i, r[0], r[1], r[2], r[3], q(o.b.x - r[2] / 2), q(o.b.y - r[3] + 1 + (up ? Math.sin(s.t * 1.4 + o.b.x) * 1.2 : 0)), r[2], r[3]); }
  }
  ctx.restore();
}
function stFx() {
  const s = STU.s;
  if (!s) return;
  if (s.snap === 1) {                                                        // as it is this very moment, before anything goes over it
    s.snap = 2; s.flash = s.t; rxSound('shutter', {k: .8});
    const r = cuRect(), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = ST_W; c.height = ST_H; g.imageSmoothingEnabled = false; g.drawImage(cv, r.x, r.y, ST_W * r.k, ST_H * r.k, 0, 0, ST_W, ST_H);
    s.kept = snapKeep(s, c.toDataURL('image/png'));
  }
  ctx.fillStyle = '#6b4536'; ctx.fillRect(-4, -5, ST_W + 8, 5); ctx.fillStyle = '#a87350'; ctx.fillRect(-4, -5, ST_W + 8, 2); ctx.fillStyle = '#e8bf5a'; ctx.fillRect(-6, -6, 3, 7); ctx.fillRect(ST_W + 3, -6, 3, 7);
  const c = (x, y, a, b) => { ctx.fillRect(x, y, 7 * a, 1 * b); ctx.fillRect(x, y, 1 * a, 7 * b); };
  ctx.fillStyle = 'rgba(255,255,255,.85)'; c(3, 3, 1, 1); c(ST_W - 3, 3, -1, 1); c(3, ST_H - 3, 1, -1); c(ST_W - 3, ST_H - 3, -1, -1);
  for (const w of s.w) if (w.st === 'joy') { ctx.fillStyle = '#fffbe0'; const x = q(w.x + 11), y = q(w.y - (['you', 'alec'].includes(w.id) ? 44 : 22)); ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
  const f = s.t - s.flash;
  if (f < .5) { ctx.globalAlpha = 1 - f / .5; ctx.fillStyle = '#ffffff'; ctx.fillRect(-120, -140, 320, 420); ctx.globalAlpha = 1; }
}

// ------------------------------------------------------------------ how it came out
function snapKeep(s, src) {                                                  // judged, paid for and put in the album, all at once
  const S = snapS(), an = s.w.filter(w => w.id !== 'you' && w.id !== 'alec'), nm = w => cap(stName(w.id)), bad = [];
  for (const w of an) {
    const hid = s.w.find(o => o !== w && o.y > w.y - .01 && Math.abs(o.x - w.x) < 8 && (o.y > w.y || s.w.indexOf(o) > s.w.indexOf(w)));
    const bit = s.bits.find(b => { const r = bitArt(b.k)[1]; return b.y > w.y && Math.abs(b.x - w.x) < r[2] / 2 + 2 && b.y - r[3] < w.y - 10; });
    if (w.x < 7 || w.x > ST_W - 7) bad.push(ST_FAULT.off(nm(w))); else if (w.st === 'own') bad.push(`${nm(w)} ${ST_OWN[w.id][1]}.`); else if (ST_FAULT[w.st]) bad.push(ST_FAULT[w.st](nm(w))); else if (hid) bad.push(`${nm(w)}’s behind ${stName(hid.id)}.`); else if (bit) bad.push(`${nm(w)}’s behind the ${lc(bit.k.startsWith('d:') ? DCP[bit.k.slice(2)].t : /duck/.test(bit.k) ? 'duck' : 'balloon')}.`);
  }
  const glad = s.w.filter(w => w.st === 'joy').length, stars = !s.w.length ? 0 : bad.length ? (bad.length < an.length ? 1 : 0) + (bad.length === 1 && an.length > 2 ? 1 : 0) || 1 : glad ? 3 : 2;
  const names = s.w.map(w => cap(stName(w.id))), cap1 = !names.length ? `Nobody, ${PAPER[s.bg].by}` : names.length > 3 ? `${NUM[names.length]} of ${s.w.some(w => w.id === 'you') ? 'you' : 'them'}, ${PAPER[s.bg].by}` : `${listAnd(names)}, ${PAPER[s.bg].by}`;
  const say = !names.length ? 'It’s a lovely view, though.' : bad.length ? bad.slice(0, 2).join(' ') : stars > 2 ? oneOf(['Everybody looked. At once.', 'Frame that one.', 'That’s the one.']) : oneOf(['Very nice. Nobody’s actually smiling, mind.', 'All looking the same way, at least.']);
  const o = stars > 1 && snapJobs().find(o => jobFits(o, s)), pay = o ? 40 + stars * 10 : 0;
  // the last sixteen of them, and any that's hung up stays
  let e = null;
  together(() => {
    const used = new Set(S.list.map(p => p.s)); let at = 0;
    while (used.has(at)) at++;
    if (S.list.length >= ST_KEEP) { const old = S.list.find(p => !p.up) || S.list[0]; S.list.splice(S.list.indexOf(old), 1); at = old.s; }
    e = {s: at, d: dayKey(), t: cap1, r: stars}; S.list.push(e); S.n++; if (stars > 2) S.three++;
    if (o) { S.done.push(o.i); coins(pay); }
    Store.keepPhoto(ST_AT + at, src); did('snap'); shotFresh(at);
  });
  return {e, say, o, pay};
}
const snapStars = r => `<div class="st-stars">${[1, 2, 3].map(i => `<i class="${i <= r ? 'on' : ''}"></i>`).join('')}</div>`;
const snapFrame = (e, src) => `<div class="st-photo"><img src="${src || snapSrc(e) || icoURL('room_dressing')}" alt="">${e.t}</div>`;
function snapDone({e, say, o, pay}) {
  if (sfxOn()) FX.jingle(o || e.r > 2 ? 'fish' : 'item');
  openSheet('snap', e.r > 2 ? 'A good one' : 'There it is', 'room_dressing', snapFrame(e) + snapStars(e.r) + `<p style="text-align: center">${say}${o ? `<br>Just what ${FOLK[o.by].name} wanted, ${o.why}.` : ''}</p>` + (pay ? `<div class="orwho"><span>${img('coin', .5)} ${pay}</span></div>` : '') + snapBtns(e, true));
  snapWire(e, true);
}
const snapBtns = (e, fresh) => `<div class="orrow"><button type="button" class="btn ghost" data-hang${e.up ? ' disabled' : ''}>${e.up ? 'It’s framed' : 'Frame it'}</button><button type="button" class="btn ghost" data-send>Save to phone</button></div><div class="orrow"><button type="button" class="btn" data-more>${fresh ? 'Another one' : 'Back to the album'}</button></div>`;
function snapWire(e, fresh) {
  const b = $('#sheet-body'), pic = snapBig(e);
  b.querySelector('[data-hang]').addEventListener('click', ev => { if (e.up) return; together(() => { e.up = 1; dcGive('shot' + e.s); }); ev.currentTarget.disabled = true; ev.currentTarget.textContent = 'It’s framed'; lfFx('pop'); toast('In its frame', 'It’s with your decorations. Tap the paintbrush to hang it.', 'dc_photo'); });
  b.querySelector('[data-send]').addEventListener('click', async () => {      // only ever when she asks: her phone's own menu takes it from there
    const f = await pic;
    if (!f) return;
    try { if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f]}); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  b.querySelector('[data-more]').addEventListener('click', () => { closeSheet(); if (fresh) openStudio(); else openAlbum(); });
}
function snapBig(e) {                                                        // big enough to send: twelve to one, in its white border
  return new Promise(ok => {
    const im = new Image(), src = snapSrc(e);
    if (!src) return ok(null);
    im.onerror = () => ok(null);
    im.onload = () => {
      const K = 12, m = 44, c = document.createElement('canvas'), g = c.getContext('2d');
      c.width = ST_W * K + m * 2; c.height = ST_H * K + m * 2 + 96;
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.drawImage(im, m, m, ST_W * K, ST_H * K);
      g.fillStyle = '#5a4650'; g.textAlign = 'center'; let z = 44; do { g.font = `600 ${z}px Nunito, sans-serif`; z -= 2; } while (g.measureText(e.t).width > c.width - m * 2 && z > 18);
      g.fillText(e.t, c.width / 2, ST_H * K + m + 88);
      c.toBlob(b => ok(b ? new File([b], 'everbloom-photo.png', {type: 'image/png'}) : null), 'image/png');
    };
    im.src = src;
  });
}
// ------------------------------------------------------------------ the album
function openAlbum(from) {
  const L = snapS().list.slice().reverse();
  openSheet('album', 'The album', 'room_dressing', (L.length ? `<p class="lede">The last ${L.length > 1 ? lc(NUM[ST_KEEP] || '16') : 'one'} you took${L.length > 1 ? ', and anything in a frame' : ''}.</p><div class="st-album">${L.map((e, i) => `<button type="button" data-i="${i}" aria-label="${e.t}"><img src="${snapSrc(e) || icoURL('room_dressing')}" alt="">${'★'.repeat(e.r) || '&nbsp;'}</button>`).join('')}</div>` : '<p class="lede">Nothing in it yet. That’s easily fixed.</p>') + '<div class="orrow"><button type="button" class="btn" data-go>Take one</button></div>');
  $('#sheet-body [data-go]').addEventListener('click', () => { closeSheet(); openStudio(); });
  $('#sheet-body').querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => openShot(L[+b.dataset.i])));
}
function openShot(e) { openSheet('snap', 'The album', 'room_dressing', snapFrame(e) + snapStars(e.r) + snapBtns(e, false)); snapWire(e, false); }
function shotTap(n) { const e = snapS().list.find(p => p.s === n); if (e) openShot(e); }        // (one that's hung up: decor.js)
