'use strict';
// The flower field on the Long Acre: ninety-six little plots of earth, and a finger to sow them with.
//
//   Sow      pick a colour and draw. Then drag the watering can over it, and up they come, there and
//            then. They stay till she digs them up, so whatever she draws is there every time she visits
//   The stall   three orders a day, from three of the neighbours: two bunches to pick (so many of
//            these; all different; "the one that looks like a fried egg"), and a picture to grow.
//            What's picked is back by the next day
//   Seeds    three kinds she can't have to begin with: for bunches, and for pictures
//
// Nothing here is ever waited for: if there aren't enough marigolds out, she can sow some.
//
// save.acre: {bed: 96 letters (small: a sprout; capital: in flower), cut: {day, at: [cells]},
//             orders: {day, done: [0, 1, 2]}, bunches: n, pics: {id: 1}}
// Loaded after acre.js; shares the page's globals.

const FL_W = 12, FL_H = 8, FL_C = 12;
const FL = {
  p: {k: 'poppy', n: 'poppy', ns: 'poppies', set: 'warm red'}, m: {k: 'marigold', n: 'marigold', ns: 'marigolds', set: 'warm orange'}, d: {k: 'daffodil', n: 'daffodil', ns: 'daffodils', set: 'warm yellow'},
  y: {k: 'daisy', n: 'daisy', ns: 'daisies', set: 'white'}, t: {k: 'tulip', n: 'tulip', ns: 'tulips', set: 'pink'}, a: {k: 'allium', n: 'allium', ns: 'alliums', set: 'cool purple'}, c: {k: 'cornflower', n: 'cornflower', ns: 'cornflowers', set: 'cool blue'},
  r: {k: 'rose', n: 'red rose', ns: 'red roses', set: 'warm red', won: ['pics', 3], how: 'For growing three pictures.'}, b: {k: 'moonbell', n: 'moonbell', ns: 'moonbells', set: 'cool white blue', won: ['bunches', 10], how: 'For picking ten bunches.'},
  w: {k: 'rainbow', n: 'rainbow daisy', ns: 'rainbow daisies', set: '', won: ['pics', 10], how: 'For growing ten pictures.'},
};
const FL_ALL = Object.keys(FL), FL_BASIC = FL_ALL.filter(l => !FL[l].won);
const FF = {cv: null, sig: '', pops: [], fly: [], tint: 'p', tool: 'sow', last: null, order: null, got: null, note: 0};
const flBed = () => { const a = acreS(); if (typeof a.bed !== 'string' || a.bed.length !== FL_W * FL_H) a.bed = '.'.repeat(FL_W * FL_H); return a.bed; };
const flSet = (i, ch) => { const b = flBed(); acreS().bed = b.slice(0, i) + ch + b.slice(i + 1); };
const flCut = () => { const a = acreS(); if (!a.cut || a.cut.day !== dayKey()) a.cut = {day: dayKey(), at: []}; return a.cut.at; };
const flPics = () => Object.keys(acreS().pics || {}).length;
const flHas = l => { const w = FL[l].won; return !w || (w[0] === 'pics' ? flPics() : acreS().bunches || 0) >= w[1]; };
const flOut = i => { const c = flBed()[i]; return c !== '.' && c === c.toUpperCase() && !flCut().includes(i) ? c.toLowerCase() : null; };      // in flower, and not picked
const flAt = i => { const [x, y] = zones.longacre.Z.bed; return [x + (i % FL_W) * FL_C + 6, y + (Math.floor(i / FL_W) + 1) * FL_C - 1]; };
function flCell(x, y) {
  const [x0, y0] = zones.longacre.Z.bed, c = Math.floor((x - x0) / FL_C), r = Math.floor((y - y0) / FL_C);
  return c >= 0 && r >= 0 && c < FL_W && r < FL_H ? r * FL_W + c : -1;
}

// ------------------------------------------------------------------ the bed, drawn a row at a time from one picture of it
function flPaint() {
  const bed = flBed(), cut = flCut(), sig = bed + cut.join() + !!AC.j;
  if (FF.sig === sig || !AC.j) return;
  FF.sig = sig;
  const c = FF.cv || (FF.cv = document.createElement('canvas')); c.width = FL_W * FL_C + 4; c.height = FL_H * 17;
  const g = c.getContext('2d');
  for (let i = 0; i < bed.length; i++) {
    const ch = bed[i];
    if (ch === '.') continue;
    const up = ch === ch.toUpperCase(), r = AC.j[up ? cut.includes(i) ? 'fl_cut' : 'fl_' + FL[ch.toLowerCase()].k : 'fs_' + FL[ch].k];
    if (r) g.drawImage(AC.img, r[0], r[1], r[2], r[3], (i % FL_W) * FL_C + 2, Math.floor(i / FL_W) * 17, r[2], r[3]);
  }
}
function flDraw(t) {
  if (!AC.j || !plotMine('flowers')) return;
  flPaint();
  const [x0, y0, x1] = zones.longacre.Z.bed, close = mgOn('flowers');
  if (close && FF.pic && FF.tool !== 'water') flGuide(x0, y0);
  if (!inView((x0 + x1) / 2, y0 + 48, 110) || !FF.cv) return;
  for (let r = 0; r < FL_H; r++) {
    const y = y0 + r * FL_C + FL_C - 17, dx = q(Math.sin(t * 1.1 + r * .9) * .7);                      // heads nod, feet stay where they are
    ctx.drawImage(FF.cv, 0, r * 17, FF.cv.width, 10, q(x0 - 2) + dx, q(y), FF.cv.width, 10);
    ctx.drawImage(FF.cv, 0, r * 17 + 10, FF.cv.width, 7, q(x0 - 2), q(y + 10), FF.cv.width, 7);
    for (const p of FF.pops) if (Math.floor(p.i / FL_W) === r) { const k = (t - p.t) / .34; if (k >= 0 && k < 1) { const [fx, fy] = flAt(p.i); acSprite('fl_' + FL[p.l].k, fx, fy + 1, {k: k < .5 ? .5 + k * 1.7 : 1.35 - (k - .5) * .7}); } }
  }
  FF.pops = FF.pops.filter(p => t - p.t < .4);
}
// what goes where, for a picture she's growing: a dab of each colour on the earth
const FL_DAB = {p: '#f0544c', m: '#ffa438', d: '#ffe668', y: '#ffffff', t: '#ff96be', a: '#b07ee2', c: '#74a0f8', r: '#ce284a', b: '#aaf0ec', w: '#f682be'};
function flGuide(x0, y0) {
  const P = FL_PICS[FF.pic].d, bed = flBed();
  P.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === '.' || bed[r * FL_W + c].toLowerCase() === ch) return;
    ctx.globalAlpha = .55; ctx.fillStyle = FL_DAB[ch]; ctx.fillRect(q(x0 + c * FL_C + 3), q(y0 + r * FL_C + 4), 6, 6); ctx.fillRect(q(x0 + c * FL_C + 4), q(y0 + r * FL_C + 3), 4, 8); ctx.globalAlpha = 1;
  }));
}
const _packItemsFF = packItems;
packItems = function (items, t) { _packItemsFF(items, t); if (inAcre() && save && plotMine('flowers')) items.push([zones.longacre.Z.bed[1] + 1, () => flDraw(t)]); };
AC.enter.push(() => {                                                      // whatever she sowed and never watered has come up by itself since
  const a = acreS(), b = flBed();
  if (a.sown && a.sown !== dayKey() && /[a-z]/.test(b)) { a.bed = b.toUpperCase(); persist(); }
});

// ------------------------------------------------------------------ pictures to grow
const FL_PICS = {
  heart: {n: 'a heart', d: ['...pp..pp...', '..pttppttp..', '..ptttttpp..', '..pttttttp..', '...pttttp...', '....pttp....', '.....pp.....', '............']},
  sun: {n: 'the sun', d: ['.....mm.....', '..m..dd..m..', '...dddddd...', '...dddddd...', '.mmdddddmm..', '...dddddd...', '..m..dd..m..', '.....mm.....']},
  smile: {n: 'a smile', d: ['...dddddd...', '..dddddddd..', '..ddcddcdd..', '..dddddddd..', '..dpddddpd..', '..ddppppdd..', '...dddddd...', '............']},
  fish: {n: 'a goldfish', d: ['............', '.m...mmmm...', '.mm.mmmmmm..', '.mmmmmmmcmm.', '.mmmmmmmmmm.', '.mm.mmmmmm..', '.m...mmmm...', '............']},
  paw: {n: 'a paw print', d: ['...tt.tt....', '.t.tt.tt.t..', '.tt......tt.', '.tt.tttt.tt.', '...tttttt...', '..tttttttt..', '..tttttttt..', '...tt..tt...']},
  bee: {n: 'a bee', d: ['....yy.yy...', '....yyyyy...', '..ddaddadd..', '.dcdaddaddd.', '.dddaddadda.', '..ddaddadd..', '............', '............']},
  house: {n: 'your house', d: ['.....cc.....', '...cccccc...', '..cccccccc..', '.cccccccccc.', '..yyyyyyyy..', '..yyayyddy..', '..yyayyddy..', '..yyayyyyy..']},
  fox: {n: 'a fox', d: ['.m........m.', '.mm......mm.', '.mmmmmmmmmm.', '.mmammmmamm.', '.ymmmmmmmmy.', '..yymmmmyy..', '....yaay....', '............']},
  star: {n: 'a star', d: ['.....dd.....', '.....dd.....', '.dddddddddd.', '..dddddddd..', '...dddddd...', '...dddddd...', '..ddd..ddd..', '..d......d..']},
  boat: {n: 'Bram’s boat', d: ['.....yy.....', '.....yyy....', '.....yyyy...', '.....yyyyy..', '.....m......', '.pppppppppp.', '..pppppppp..', 'cccccccccccc']},
  mushroom: {n: 'a toadstool', d: ['....pppp....', '..ppyppppp..', '.ppppppypyp.', '.pyppypppppp', '.ppppppppyp.', '....yyyy....', '....yyyy....', '....yyyy....']},
  rainbow: {n: 'a rainbow', d: ['...pppppp...', '..pmmmmmmp..', '.pmddddddmp.', 'pmdccccccdmp', 'pmdcaaaacdmp', 'pmdca..acdmp', 'yyyy....yyyy', 'yyyy....yyyy']},
  butterfly: {n: 'a butterfly', d: ['.aa......aa.', 'atta.dd.atta', 'atttaddattta', '.attaddatta.', '..aaaddaaa..', '.attaddatta.', '.atta..atta.', '..aa....aa..']},
  cat: {n: 'Queso', d: ['..y......y..', '..ym....my..', '..yyyyyyyy..', '..ycyyyycy..', '..yyyttyyy..', '..yyyyyyyy..', '...yyyyyy...', '............']},
  tulips: {n: 'tulips, in tulips', d: ['.t.t....t.t.', '.ttt....ttt.', '.ttt.tt.ttt.', '..c..tt..c..', '.cc..tt..cc.', '..c..cc..c..', '..c..cc..c..', '............']},
  cherries: {n: 'some cherries', d: ['......cc....', '.....c.cc...', '....c...c...', '..ppp...c...', '.ppppp.ppp..', '.pypppppppp.', '..ppp.pyppp.', '.......ppp..']},
};
const FL_PIC_IDS = Object.keys(FL_PICS);
// a picture of the picture, for its order
function flPicImg(id, k = 4) {
  const c = document.createElement('canvas'); c.width = FL_W * k; c.height = FL_H * k;
  const g = c.getContext('2d');
  g.fillStyle = '#6b463c'; g.fillRect(0, 0, c.width, c.height);
  FL_PICS[id].d.forEach((row, r) => [...row].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = FL_DAB[ch]; g.fillRect(x * k, r * k, k, k); } }));
  return `<img src="${c.toDataURL()}" width="${FL_W * 7}" height="${FL_H * 7}" alt="">`;
}

// ------------------------------------------------------------------ the orders
const FL_WHO = {
  rosie: ['for the bakery window', 'to go by the till', 'for a birthday cake'], bram: ['for the boat. Don’t tell the lads', 'for my sister', 'to cheer up the kitchen'], june: ['to copy. Purely professional', 'I’ve run out, and it’s embarrassing', 'for the shop window'],
  theo: ['for Gran. It’s a surprise', 'for a science thing', 'because I broke a vase'], mari: ['for the waiting room', 'for a very brave tortoise', 'for my desk'], felix: ['for the counter. Tax deductible', 'for a customer I’m a bit scared of', 'for the Post Office half'],
  pearl: ['for the kitchen table', 'to go with my new wool', 'for a friend’s birthday'], ada: ['for the workshop. It wants cheering up', 'to say sorry about the noise', 'for the hall'], basil: ['to paint', 'to paint, again. The last lot wilted', 'for inspiration'],
};
const FL_RIDDLE = {y: 'the one that looks like a fried egg', a: 'the one that looks like a firework', t: 'the one you could drink your tea out of', d: 'the one with a trumpet', m: 'the one like a very small, cross lion', c: 'the one that’s as blue as the sky', p: 'the red one, that looks made of paper'};
const flList = need => listAnd(Object.entries(need).map(([l, n]) => `${lc(NUM[n] || String(n))} ${n === 1 ? FL[l].n : FL[l].ns}`));
function flOrders() {
  const a = acreS();
  if (a.orders && a.orders.day === dayKey() && a.orders.list) return a.orders;
  const r = famRng(hashStr('flowers:' + dayKey())), pick = l => l[Math.floor(r() * l.length)], who = Object.keys(FL_WHO).map(k => [r(), k]).sort((x, y) => x[0] - y[0]).map(e => e[1]);
  const kinds = FL_ALL.filter(flHas), two = () => { const s = kinds.map(l => [r(), l]).sort((x, y) => x[0] - y[0]).map(e => e[1]); return s; };
  const make = {
    exact: () => { const [x, y, z] = two(), n = 2 + Math.floor(r() * 3), m = 2 + Math.floor(r() * 2), need = r() < .45 ? {[x]: n, [y]: m, [z]: 1} : {[x]: n + 1, [y]: m + 1}; return {need, n: Object.values(need).reduce((s, v) => s + v, 0), say: `${cap(flList(need))}`}; },
    each: () => { const n = Math.min(kinds.length, 5 + Math.floor(r() * 2)); return {each: 1, n, say: `${NUM[n]} flowers, and no two the same`}; },
    set: () => { const [set, say] = pick([['warm', 'all sunset colours: red, orange and yellow'], ['cool', 'all blues and purples'], ['pink|white', 'nothing but pink and white'], ['red|yellow', 'red and yellow, and nothing else']]), n = 6 + Math.floor(r() * 3); return {set, n, say: `${NUM[n] || n} flowers, ${say}`}; },
    riddle: () => { const l = pick(Object.keys(FL_RIDDLE)), n = 4 + Math.floor(r() * 3); return {need: {[l]: n}, dark: 1, n, say: `${NUM[n]} of ${FL_RIDDLE[l]}`}; },
    not: () => { const [set, say] = pick([['yellow', 'No yellow. It makes the cat sneeze'], ['red', 'No red. We’ve a red wall'], ['white', 'No white. It shows the dirt']]), n = 7; return {not: set, n, say: `${NUM[n]} flowers, any you like. ${say}`}; },
  };
  const types = Object.keys(make).map(k => [r(), k]).sort((x, y) => x[0] - y[0]).slice(0, 2).map(e => e[1]);
  const list = types.map((t, i) => { const o = make[t](); return Object.assign(o, {who: who[i], why: pick(FL_WHO[who[i]]), pay: 45 + o.n * 7 + (o.dark ? 12 : 0)}); });
  const left = FL_PIC_IDS.filter(id => !(a.pics || {})[id]), id = pick(left.length ? left : FL_PIC_IDS);
  list.push({pic: id, who: who[2], pay: 130});
  a.orders = {day: dayKey(), list, done: []};
  persist();
  return a.orders;
}
const flFits = (o, l, got) => {                                            // would this one do, next to what she's picked already?
  if (o.need) return (got[l] || 0) < (o.need[l] || 0);
  if (o.each) return !got[l];
  const s = FL[l].set.split(' ');
  return o.set ? o.set.split('|').some(x => s.includes(x)) : !s.includes(o.not);
};
function flCanDo(o) {                                                      // is there enough out there?
  const n = {}; let left = 0;
  for (let i = 0; i < FL_W * FL_H; i++) { const l = flOut(i); if (l && flFits(o, l, n)) { n[l] = (n[l] || 0) + 1; left++; } }
  return left >= o.n;
}
function openStall() {
  const O = flOrders(), a = acreS(), next = FL_ALL.find(l => !flHas(l)), full = O.done.length >= O.list.length;
  openSheet('stall', 'The flower stall', 'fl_tulip', `<p class="lede">${full ? 'That’s everybody. More orders tomorrow!' : 'Today’s orders. Take them in any order you like.'}</p>` + O.list.map((o, i) => {
    const done = O.done.includes(i), nm = FOLK[o.who].name;
    return `<div class="flo${done ? ' done' : ''}">${o.pic ? flPicImg(o.pic) : `<span class="flo-ic">${o.need && !o.dark ? Object.keys(o.need).map(l => img('fl_' + FL[l].k, .5)).join('') : o.dark ? '<b>?</b>' : FL_ALL.filter(l => flHas(l) && flFits(o, l, {})).slice(0, 3).map(l => img('fl_' + FL[l].k, .5)).join('')}</span>`}` +
      `<div><b>${nm}</b><p>${o.pic ? `Could you grow ${FL_PICS[o.pic].n}? I’ll come and look at it from the lane.` : `${o.say}, please, ${o.why}.`}</p>` +
      (done ? '<small>Done. They love it.</small>' : `<button type="button" class="btn small" data-flo="${i}">${o.pic ? 'Grow it' : 'Pick it'} ${img('coin', .32)} ${o.pay}</button>`) + '</div></div>';
  }).join('') + (next ? `<p class="uses flo-next">${img('fl_' + FL[next].k, .5).replace('class="', 'class="sil ')} New seeds: ${lc(FL[next].how)} ${FL[next].won[0] === 'pics' ? `${flPics()} of ${FL[next].won[1]} so far.` : `${a.bunches || 0} of ${FL[next].won[1]} so far.`}</p>` : ''));
  $('#sheet-body').querySelectorAll('[data-flo]').forEach(el => el.addEventListener('click', () => { const i = +el.dataset.flo; closeSheet(); O.list[i].pic ? openBed(O.list[i].pic) : pickBunch(i); }));
}
document.head.insertAdjacentHTML('beforeend', `<style>
.flo { display: flex; gap: 12px; align-items: center; padding: 10px 0; border-top: 2px dashed var(--hair); } .flo:first-of-type { border-top: 0; }
.flo > img, .flo-ic { flex: none; width: 84px; height: 56px; border-radius: 10px; image-rendering: pixelated; } .flo-ic { display: flex; align-items: center; justify-content: center; gap: 1px; background: var(--well); border: 2px solid var(--hair); box-sizing: border-box; }
.flo-ic b { font-size: 26px; } .flo p { margin: 2px 0 6px; } .flo.done { opacity: .62; } .flo .btn.small { padding: 6px 12px; font-size: 14px; display: inline-flex; align-items: center; gap: 5px; }
.flo-next { display: flex; align-items: center; gap: 8px; margin-top: 8px; } .sil { filter: brightness(0) opacity(.45); }
#cu-card.both.acp #cu-how { min-height: 24px; } #cu-card.acp #cu-tray { margin-top: 5px; }
#cu-tray button.shut img { filter: brightness(0) opacity(.35); } #cu-tray .want { flex: none; display: flex; align-items: center; justify-content: center; width: 36px; height: 44px; border-radius: 10px; border: 2px dashed var(--hair); font: 600 17px Nunito, sans-serif; color: var(--soft, #a98a7c); }
#cu-tray .want.got { border: 2px solid var(--hair); background: #fff; } #cu-tray .want img { max-height: 36px; image-rendering: pixelated; } #cu-tray .want.no { opacity: .4; }
</style>`);

// ------------------------------------------------------------------ sowing it: draw with a finger, then the can
const FL_VIEW = () => { const [x0, y0, x1, y1] = zones.longacre.Z.bed; return [x0 - 5, y0 - 10, x1 - x0 + 10, y1 - y0 + 15]; };
const flDry = () => /[a-z]/.test(flBed());
function openBed(pic) {
  if (!AC.j || MG) return;
  FF.tool = flDry() && !pic ? 'water' : 'sow'; FF.last = null; FF.pic = pic || null; FF.can = null; FF.undo = null;
  if (pic) FF.tint = [...FL_PICS[pic].d.join('')].find(c => c !== '.');
  else if (!flHas(FF.tint)) FF.tint = 'p';
  mgStart({k: 'flowers', cu: {live: FL_VIEW(), place: pic ? `Growing ${FL_PICS[pic].n}` : 'The Flower Field', panel: 186, trim: 0}, how: '', tap: flTouch, drag: flDrag, drop: flDrop, tick: flTick, fx: flFx, abort: flDone});
  flPanel();
}
function flPanel() {
  const T = FF.tool, need = FF.pic && new Set(FL_PICS[FF.pic].d.join('').replace(/\./g, ''));
  const seeds = FL_ALL.filter(l => !need || need.has(l) || flHas(l)).sort((x, y) => need ? need.has(y) - need.has(x) : 0);
  ckPanel({tray: T === 'sow' ? seeds.map(l => `<button type="button" class="${l === FF.tint ? 'on' : ''}${flHas(l) ? '' : ' shut'}" data-fl="${l}" aria-label="${FL[l].ns}">${fitImg('fl_' + FL[l].k, 34, 38)}</button>`).join('') : T === 'water' ? '<p>Up they come, as soon as they’ve had a drink.</p>' : '<p>Nothing’s lost. There are always more seeds.</p>',
    tools: [{k: 'sow', icon: 'fl_' + FL[FF.tint].k, label: 'Sow', on: T === 'sow'}, {k: 'water', icon: 'ac_can', label: 'Water', on: T === 'water', go: T !== 'water' && flDry()}, {k: 'dig', icon: 'ac_spade', label: 'Dig up', on: T === 'dig'}]});
  $('#cu-card').classList.add('both', 'acp');
  cuHow(T === 'sow' ? (FF.pic ? 'Match the colours, then water it.' : 'Draw with your finger.') : T === 'water' ? 'Drag the can over them.' : 'Rub out whatever you like.');
  $('#cu-tools').querySelectorAll('[data-ck]').forEach(el => el.addEventListener('click', () => { if (!mgOn('flowers')) return; FF.tool = el.dataset.ck; lfFx('tick'); flPanel(); }));
  const row = $('#cu-tray');
  row.querySelectorAll('[data-fl]').forEach(el => el.addEventListener('click', () => {
    const l = el.dataset.fl;
    if (!flHas(l)) { cuHint(FL[l].how, 2.6); return; }
    FF.tint = l; lfFx('tick'); const left = row.scrollLeft; flPanel(); $('#cu-tray').scrollLeft = left;
  }));
}
function flDab(x, y) {                                                     // what the finger's over, with whatever's in her hand
  const bed = flBed();
  if (FF.tool === 'water') {
    FF.can = [x, y, G.t];
    if (G.t - FF.note > .22) { FF.note = G.t; lfFx('water', {k: .35}); }
    for (let i = 0; i < bed.length; i++) {
      const [fx, fy] = flAt(i), ch = flBed()[i];
      if (ch === '.' || ch === ch.toUpperCase() || Math.abs(fx - x) > 13 || Math.abs(fy - 5 - y) > 12) continue;
      flSet(i, ch.toUpperCase()); FF.n = (FF.n || 0) + 1;
      FF.pops.push({i, l: ch, t: G.t + Math.random() * .08}); lfFx('chime', {note: 72 + [0, 2, 4, 7, 9, 12, 14, 16][FF.n % 8], k: .5});
    }
    return;
  }
  const i = flCell(x, y);
  if (i < 0) return;
  if (FF.tool === 'dig') { if (bed[i] !== '.') { flSet(i, '.'); const [fx, fy] = flAt(i); acreDust(fx, fy, '#8a5a48'); lfFx('dig', {k: .35}); } return; }
  if (bed[i].toLowerCase() === FF.tint && !flCut().includes(i)) return;
  flSet(i, FF.tint); acreS().sown = dayKey();
  const c = flCut(), at = c.indexOf(i); if (at >= 0) c.splice(at, 1);
  lfFx('plant', {k: .4});
}
function flTouch(x, y) { FF.last = [x, y]; flDab(x, y); if (FF.tool === 'water') flGrown(); }
function flDrag(x, y) {
  const [a, b] = FF.last || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 5));
  for (let k = 1; k <= n; k++) flDab(a + (x - a) * k / n, b + (y - b) * k / n);
  FF.last = [x, y];
}
function flDrop() {
  FF.can = null; FF.last = null; persist();
  if (FF.tool === 'water') flGrown();
  else if (FF.tool === 'sow' && FF.pic && flMatches(FF.pic)) { FF.tool = 'water'; flPanel(); cuHint('That’s all of it. Now give it a drink.', 3); }
  else if (FF.tool === 'sow') { const b = $('#cu-tools [data-ck="water"]'); if (b) b.classList.toggle('go', flDry()); }
}
function flTick() { if (FF.can && !MGP) FF.can = null; }
function flFx(t) {
  if (FF.can) {
    const [x, y] = FF.can, r = zones.longacre.Z.sprites.la_can;
    if (r) { ctx.save(); ctx.translate(q(x + 12), q(y - 16 + Math.sin(t * 9))); ctx.rotate(-.42); ctx.drawImage(zones.longacre.atlas, r[0], r[1], r[2], r[3], -r[2] / 2, -r[3] / 2, r[2], r[3]); ctx.restore(); }
    for (let k = 0; k < 9; k++) { const u = (t * 2.6 + k * .37) % 1; ctx.fillStyle = k % 2 ? '#bfe6ff' : '#7fc4f4'; ctx.fillRect(q(x - 9 + (k * 5) % 13 - u * 3), q(y - 12 + u * 17), 1, 2); }
  }
  for (const f of FF.fly) { const k = clamp((t - f.t) / .45, 0, 1); acSprite('fl_' + FL[f.l].k, f.x, f.y - 26 * k, {a: 1 - k * k, k: 1 + k * .5}); }
  FF.fly = FF.fly.filter(f => t - f.t < .45);
}
const flMatches = (id, up) => FL_PICS[id].d.join('').split('').every((ch, i) => ch === '.' || (up ? flOut(i) === ch : flBed()[i].toLowerCase() === ch));
function flGrown() {                                                       // it's had its drink
  persist();
  if (flDry()) return;
  did('flowers');
  if (FF.pic && flMatches(FF.pic, true)) { flPicDone(FF.pic); return; }
  if (FF.n) { FF.n = 0; cuHint(oneOf(['Look at that!', 'Oh, that’s lovely.', 'You can see it from the house, that.']), 2.4); }
}
function flPicDone(id) {
  const a = acreS(), O = flOrders(), i = O.list.findIndex(o => o.pic === id), pay = i >= 0 && !O.done.includes(i) ? O.list[i].pay : 0, was = FL_ALL.filter(flHas);
  FF.pic = null;
  together(() => { (a.pics = a.pics || {})[id] = 1; if (pay) { O.done.push(i); save.coins = (save.coins || 0) + pay; } });
  purse(true);
  if (sfxOn()) FX.jingle('home');
  FL_PICS[id].d.join('').split('').forEach((ch, c) => { if (ch !== '.') FF.pops.push({i: c, l: ch, t: G.t + .1 + (c % FL_W) * .05 + Math.floor(c / FL_W) * .04}); });
  cuHow('');
  setTimeoutGame(() => {
    if (mgOn('flowers')) mgEnd();
    const nm = i >= 0 ? FOLK[O.list[i].who].name : 'Everybody';
    flNew(was) || toast(`That’s ${FL_PICS[id].n}!`, pay ? `${nm} came to look, and left ${pay} coins on the stall.` : `${nm} can see it from the lane.`, 'plot_flowers');
  }, 2.4);
}
// new seeds: said once, when they come
function flNew(was) {
  const l = FL_ALL.find(l => flHas(l) && !was.includes(l));
  if (l) toast(`New seeds: ${FL[l].ns}!`, `${FL[l].how} They’re with the others now.`, 'fl_' + FL[l].k);
  return !!l;
}
function flDone() { FF.pic = null; FF.can = null; persist(); }

// ------------------------------------------------------------------ picking a bunch
function pickBunch(i) {
  const o = flOrders().list[i];
  if (!AC.j || MG) return;
  if (!flCanDo(o)) {                                                       // not enough out: she can sow some, there and then
    openBed();
    FF.tool = 'sow'; if (o.need && !o.dark) FF.tint = Object.keys(o.need).find(l => flHas(l)) || FF.tint;
    flPanel(); cuHint(o.need && !o.dark ? `Not enough of them out. Sow ${flList(o.need)}, and water them.` : 'There aren’t enough out for that one. Sow a few more first.', 6);
    return;
  }
  FF.order = o; FF.oi = i; FF.got = {}; FF.seq = []; FF.pic = null;
  mgStart({k: 'bunch', cu: {live: FL_VIEW(), place: `For ${FOLK[o.who].name}`, panel: 120, trim: 0}, how: `${o.say}.`, tap: flPick, fx: flFx});
  flBunch();
}
function flBunch() {                                                       // the bunch so far, and what's still to find
  const o = FF.order, slots = [];
  if (o.need && !o.dark) for (const [l, n] of Object.entries(o.need)) for (let k = 0; k < n; k++) slots.push(k < (FF.got[l] || 0) ? [l, 1] : [l, 0]);
  else for (let k = 0; k < o.n; k++) slots.push(FF.seq[k] ? [FF.seq[k], 1] : [null, 0]);
  ckPanel({tray: slots.map(([l, got]) => `<span class="want${got ? ' got' : l ? ' no' : ''}">${l ? fitImg('fl_' + FL[l].k, 28, 36) : '?'}</span>`).join('')});
  $('#cu-card').classList.add('both', 'acp');
}
function flPick(x, y) {
  let i = flCell(x, y + 2);
  if (i < 0 || !flOut(i)) { const near = [...Array(FL_W * FL_H).keys()].filter(flOut).map(j => { const [a, b] = flAt(j); return [Math.hypot(a - x, b - 9 - y), j]; }).sort((a, b) => a[0] - b[0])[0]; if (!near || near[0] > 13) return; i = near[1]; }
  const o = FF.order, l = flOut(i), [fx, fy] = flAt(i);
  if (FF.seq.length >= o.n) return;
  if (!flFits(o, l, FF.got)) {
    lfFx('boop'); mgMiss();
    cuHint(o.need && !o.dark && o.need[l] ? `That’s enough ${FL[l].ns}.` : o.each ? 'You’ve got one of those already.' : o.dark ? 'Hmm. Not that one.' : 'Not that colour, for this one.', 1.8);
    return;
  }
  FF.got[l] = (FF.got[l] || 0) + 1; FF.seq.push(l); flCut().push(i);
  FF.fly.push({l, x: fx, y: fy, t: G.t}); lfFx('snip', {k: .6}); lfFx('chime', {note: 74 + FF.seq.length * 2, k: .4});
  flBunch();
  if (FF.seq.length >= o.n) flTied();
}
function flTied() {
  const o = FF.order, a = acreS(), was = FL_ALL.filter(flHas), pay = o.pay + (MG.misses ? 0 : 15), clean = !MG.misses;
  together(() => { a.bunches = (a.bunches || 0) + 1; flOrders().done.push(FF.oi); save.coins = (save.coins || 0) + pay; });
  purse(true); did('bunch');
  cuHow('Tied up with string. Lovely.');
  setTimeoutGame(() => { if (sfxOn()) FX.jingle('home'); }, .3);
  setTimeoutGame(() => {
    if (mgOn('bunch')) mgEnd();
    for (let k = 0; k < 3; k++) flyToBag('coin', witch.x + k * 3, witch.y - 30, k * .1);
    if (!flNew(was)) toast(`${FOLK[o.who].name}’s bunch: ${pay} coins`, clean ? 'Picked it right first time, so there’s a bit extra in there.' : oneOf(['Straight into a vase.', 'They went home smelling it.', 'It’s nicer than the picture.']), 'fl_' + FL[FF.seq[0]].k);
  }, 1.5);
}

// ------------------------------------------------------------------ on the acre
AC.taps.flowers = (x, y) => {
  const [x0, y0, x1, y1] = zones.longacre.Z.bed;
  if (x > 90 && x < 142 && y > 385 && y < 436) return acreGo([[80, 436], [150, 436], [118, 382]], [118, 425], openStall);
  if (x > x0 - 4 && x < x1 + 4 && y > y0 - 8 && y < y1 + 4 || x > 162 && x < 188 && y > 412 && y < 434)
    return acreGo([[clamp(x, x0 + 6, x1 - 6), y1 + 8], [x1 + 9, clamp(y, y0 + 4, y1)], [x0 - 8, clamp(y, y0 + 4, y1)]], [clamp(x, x0, x1), clamp(y, y0, y1)], () => openBed());
  return false;
};
