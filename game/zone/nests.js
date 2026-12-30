'use strict';
// More eggs, and rarer ones.
//
//   Nests     the Everbloom's hollow only holds one egg. Two straw nests can go beside it, one at a time,
//             built of wood and feathers (materials.js), so there can be three on the go. Whatever the tree
//             gives her always turns up in the hollow; if there's a nest free it's tucked in there straight
//             away, and the hollow's ready for the next.
//   Jars      a bit of weather, corked up at Hazel's cauldron: snow, fog, a storm, moonlight. Open one under
//             the tree with the treat, and it's that weather there, whatever it's doing everywhere else. It's
//             how to go after a coat, instead of waiting for the sky.
//   Who       any grown one of a kind can share the treat, not only the friend she rescued. Somebody with a
//             rare coat of its own is likelier to give a rare egg.
//
// And the way things get built round the yard, for these and for the dinner bell (herd.js): a letter first,
// then pegs and string where it's to go; tap that to see what it wants, and to build it. One at a time, and
// the next no sooner than the day after.
//
// save.build: {now: what she's been asked to build, last: the day she last finished one, done: {id: day}}
// Loaded after projects.js; shares the page's globals. The art: tools/art/world/nests.py.

const NS = {j: null, hop: null, at: 0, make: null, post: -1e9};
artSheet('nests', ['wild/nests.png', 'wild/nests.json'], (i, j) => {
  NS.sheet = SHEETS.push(i) - 1; NS.j = j;
  if (typeof save !== 'undefined' && save && !G.intro && G.zone === 'home') refreshHome();
});
const nsArt = () => { if (!NS.j) return false; if (!Z.sprites.basket_back) for (const n in NS.j) Z.sprites[n] = NS.j[n].concat(NS.sheet); return true; };

// ------------------------------------------------------------------ what there is to build, in order
const hatchedN = () => famS().eggs - eggsWaiting().length;
const BUILD = {
  nest1: {t: 'A second nest', icon: 'nestbasket', mat: {wood: 15, feather: 10}, at: NEST_AT[0], when: () => hatchedN() >= 2, mail: 'nest1',
    say: 'Straw round the outside, feathers in the middle, tucked up against the roots. Then there can be two eggs on the go.', made: 'Room for another one!', small: 'Whenever the tree gives you an egg, it’ll go in here, and the hollow’s free again.'},
  jars: {letter: 1, when: () => hatchedN() >= 3 && save.rescued.length >= 3, mail: 'jars'},
  bell: {t: 'The dinner bell', icon: 'dinnerbell', mat: {wood: 20, stone: 10}, at: [440, 530], when: () => herdAll().length >= HERD_FROM, mail: 'bell',
    say: 'One ring, and everybody comes running. Then you can feed the whole lot of them at once.', made: 'Give it a ring!', small: 'Tap the bell once a day, and it’s supper for everybody.'},
  nest2: {t: 'A third nest', icon: 'nestbasket', mat: {wood: 30, feather: 20, stone: 10}, at: NEST_AT[1], when: () => hatchedN() >= 6 && bdDone('nest1'), mail: 'nest2',
    say: 'The other side of the tree this time, on a bit of stone to keep it off the damp.', made: 'Three at once!', small: 'One in the hollow, and one either side.'},
};
const bdS = () => save.build || (save.build = {done: {}});
const bdDone = id => !!(save && save.build && save.build.done[id]);
const bdNow = () => save && save.build && save.build.now || null;
const bdRead = id => mailOf().read.includes(BUILD[id].mail);
const bdUp = () => { const id = bdNow(); return id && !BUILD[id].letter && bdRead(id) ? id : null; };        // it's pegged out, and waiting for her
const jarsKnown = () => bdDone('jars');
const bdWho = id => id === 'bell' ? 'the bell' : id === 'nest2' ? 'the third nest' : 'the second nest';
function bdTick(dt) {
  if (!save || G.intro || !zones.home || (NS.at -= dt) > 0) return;
  NS.at = 1;
  tuckEgg();
  if (mailWaiting()) NS.post = G.t;                                        // (one letter at a time, and a while between them)
  if (pjAll() && !save.build || save.rescued.length < 3 || learning() || !taleHeard()) return;
  const S = bdS();
  if (!S.now) {
    const id = S.last !== dayKey() && G.t - NS.post > 240 && Object.keys(BUILD).find(id => !S.done[id] && BUILD[id].when());
    if (id) { S.now = id; pjPost(BUILD[id].mail); persist(); }
    return;
  }
  const id = S.now, B = BUILD[id];
  if (!bdRead(id)) return;
  if (B.letter) { S.done[id] = S.last = dayKey(); delete S.now; persist(); return; }
  if (!S.room) { S.room = 1; persist(); bdRoom(); }
  const ok = matOk(B.mat);
  if (ok && !S.told && quiet()) { S.told = 1; persist(); leafNote(B.icon, 'That’s everything!', G.zone === 'home' ? `Tap the pegs ${id === 'bell' ? 'in the yard' : 'by the tree'}, and build it.` : `Go home and build ${bdWho(id)}.`, true, .4); }
}
// anything of hers that's stood there shuffles up
const bdBox = ([x, y]) => y > 510 ? [396, 484, 480, 538] : [x - 18, y - 20, x + 18, y + 8];
const bdBoxes = () => !save || !save.build ? [] : Object.keys(BUILD).filter(id => BUILD[id].at && (bdDone(id) || bdUp() === id)).map(id => bdBox(BUILD[id].at));
function bdRoom() { const l = bdBoxes(); if (l.length && DC.j) dcMakeWay('home', l); }

// ------------------------------------------------------------------ the card: what it wants, and the button
function openBuild(id, here) {
  const B = BUILD[id], short = matShort(B.mat), ok = !short.length, way = ok ? here ? null : bdIdea(id) : matNext(B.mat, bdWho(id));
  openSheet('build', B.t, B.icon, `<div class="pjpic">${fitImg(B.icon, 110, 90)}</div><p>${B.say}</p>${matTiles(B.mat)}` + (ok ? '' : `<p class="uses">${cap(matList(short))} to go.${way && way.plain ? ' ' + way.plain : ''}</p>`) +
    `<div class="orrow"><button type="button" class="btn ghost" data-no>${ok ? 'Not yet' : 'Close'}</button>${ok && here ? '<button type="button" class="btn" data-make>Build it</button>' : '<button type="button" class="btn" data-way>Show me the way</button>'}</div>`);
  const b = $('#sheet-body');
  matTap(b);
  if (ok && here) { b.querySelector('[data-no]').addEventListener('click', () => closeSheet()); b.querySelector('[data-make]').addEventListener('click', () => bdMake(id)); return; }
  pjWayOn(way, B.t);
}
function bdMake(id) {
  const B = BUILD[id], S = bdS();
  if (S.now !== id || S.done[id] || !matOk(B.mat) || NS.make) return;
  together(() => {                                                         // (hers from this moment, whatever happens to the show)
    matTake(B.mat); S.done[id] = S.last = dayKey(); delete S.now; delete S.told; delete S.room;
    if (id !== 'bell') (famS().nests = famS().nests || []).push({egg: null});
    persist();
  });
  closeSheet();
  const [x, y] = B.at, own = G.zone;
  NS.make = id; G.busy = true; G.camFocus = [x, y - 12]; witch.path = []; witch.arrive = null; faceToward(witch, x - witch.x, y - witch.y);
  for (let i = 0; i < 5; i++) setTimeoutGame(() => {
    if (G.zone !== own) return;
    lfFx(id === 'bell' ? 'knock' : i % 2 ? 'rustle' : 'knock', {k: .5});
    for (let j = 0; j < 6; j++) acreDust(x + Math.random() * 28 - 14, y - Math.random() * 14, j % 3 ? '#ffecaa' : '#e6cfae');
    if (i === 4) { NS.make = null; bdRoom(); if (id === 'bell') herdYard(); }
  }, .3 + i * .28);
  setTimeoutGame(() => {
    NS.make = null; G.busy = false; G.camFocus = null;
    if (sfxOn()) FX.jingle('item');
    if (G.zone === own) for (let i = 0; i < 16; i++) petals.push({x: x + Math.random() * 60 - 30, y: y - 40 + Math.random() * 20, y0: y + 4 + Math.random() * 20, t: 0, rest: 0, ph: Math.random() * 6.28, vy: 14 + Math.random() * 12, c: ['#ffd9e8', '#fff3b0', '#d8f0ff', '#ffffff'][i % 4]});
    toast(B.made, B.small, B.icon);
  }, 1.9);
}

// ------------------------------------------------------------------ pegs and string, till it's built
const _famItemsNS = famItems;
famItems = function (items, t) {
  if (Z.id === 'home') nsArt();
  _famItemsNS(items, t);
  const id = Z.id === 'home' && NS.j && save && !MG && (NS.make || bdUp());
  if (!id) return;
  const [x, y] = BUILD[id].at, r = NS.j[id === 'bell' ? 'bellplan' : 'nestplan'], up = matOk(BUILD[id].mat) && !NS.make ? Math.round(Math.abs(Math.sin(t * 2.6)) * 1.4) : 0;
  items.push([y - 6, () => sprite(id === 'bell' ? 'bellplan' : 'nestplan', x - (r[2] >> 1), y - r[3] + 4 - up)]);
};
const _wildTapNS = wildTap;
wildTap = function (x, y) {
  const id = Z.id === 'home' && !modal() && !MG && bdUp();
  if (id) {
    const [ex, ey] = BUILD[id].at;
    if (Math.hypot(x - ex, y - (ey - 8)) < 17) {
      const go = () => { faceToward(witch, ex - witch.x, ey - witch.y); setTimeoutGame(() => openBuild(id, true), .15); }, n = nearestFree(ex, ey + 14) || nearestFree(ex + 20, ey);
      if (!n || Math.hypot(witch.x - ex, witch.y - ey) < 22 || !walkTo(n[0], n[1], go)) go();
      return true;
    }
  }
  return _wildTapNS(x, y);
};

// ------------------------------------------------------------------ on the leaf, and in Up next
const bdIdea = id => ({key: 'build:' + id, icon: BUILD[id].icon, text: `Build ${bdWho(id)}`, zone: 'home', at: [BUILD[id].at[0], BUILD[id].at[1] - 8], plain: `You’ve got everything it wants. Tap the pegs ${id === 'bell' ? 'in the yard' : 'by the Everbloom'}.`});
const _readyIdeasNS = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasNS(), id = !PJ.quiet && !G.intro && bdUp();
  if (!id || !zones.home) return out;
  const o = matOk(BUILD[id].mat) ? bdIdea(id) : matNext(BUILD[id].mat, bdWho(id));
  return o ? [o].concat(out) : out;
};
const bdHave = id => { const e = Object.entries(BUILD[id].mat); return e.reduce((a, [i, n]) => a + Math.min(1, countOf(i) / n), 0) / e.length; };
const _pjHtmlNS = pjHtml;
pjHtml = function () {
  const was = _pjHtmlNS(), id = bdUp();
  if (!id) return was;
  const short = matShort(BUILD[id].mat), row = pjRow(id, BUILD[id].icon, BUILD[id].t, short.length ? `${cap(matList(short))} to go` : 'Ready to build', bdHave(id));
  return was ? was.replace('<div class="pjrows">', '<div class="pjrows">' + row) : `<div class="lth">What you’re up to<small>there’s no hurry</small></div><div class="pjrows">${row}</div>`;
};
const _pjTapNS = pjTap;
pjTap = function (k) { if (BUILD[k]) { if (bdUp() === k) openBuild(k); } else _pjTapNS(k); };

// ------------------------------------------------------------------ out of the hollow, and into a nest of its own
function tuckEgg() {
  const e = eggOf(), i = e && e.coat && !MG && !NS.hop ? nestsOf().findIndex(n => !n.egg) : -1;
  if (i < 0 || (Z.id === 'home' && (modal() || G.busy || CU.on || VS.on))) return;
  nestsOf()[i].egg = e; famS().egg = null; persist();
  if (Z.id !== 'home' || !NS.j) return;
  NS.hop = {n: i + 1, t: G.t}; lfFx('rustle', {k: .5});
  setTimeoutGame(() => { NS.hop = null; lfFx('pop', {k: .5}); const [x, y] = NEST_AT[i]; for (let j = 0; j < 5; j++) acreDust(x + j * 5 - 10, y - 4, '#ffecaa'); if (!save.tut.tuck) { save.tut.tuck = 1; persist(); say('That one’s tucked up in here, and the hollow’s free again.', 3.6); } }, .8);
}
// where to draw it: on its way over, or sat in its nest (families.js)
function eggSeat(n) {
  const [x, y] = eggAtSpot(n), H = NS.hop;
  if (!H || H.n !== n) return [x, y];
  const k = Math.min(1, (G.t - H.t) / .8), [ax, ay] = EGG_AT;
  return [ax + (x - ax) * k, ay + (y - ay) * k - Math.sin(k * Math.PI) * 20];
}

// ------------------------------------------------------------------ who'll share a treat: the friend itself, or any of its kind that's grown
const canParent = id => { const K = isKin(id) && kinOf(id); return !!K && K.role === 'grown' && K.where !== 'town' && rescued(K.kind) && taleHeard(); };
const TIER_AT = {common: 0, rare: 1, sky: 2, bloom: 3};
const parentsOf = k => kinAll().filter(K => K.kind === k && canParent(K.id)).sort((a, b) => TIER_AT[tierOf(k, b.coat)] - TIER_AT[tierOf(k, a.coat)] || a.n - b.n);
const SKY_ON = {snow: 'It’s snowing', fog: 'It’s foggy', storm: 'There’s a storm about', moon: 'The moon’s full'};
const skyNew = k => { const s = skyTonight(), c = skyCoat(k, s); return c && !coatFound(k, c) ? s : null; };           // tonight's weather would bring one she hasn't got
function treatWho(fr) {
  if (fr.length === 1 && !parentsOf(fr[0]).some(K => tierOf(fr[0], K.coat) !== 'common')) { treat(fr[0]); return; }
  const list = fr.slice().sort((a, b) => !!skyNew(b) - !!skyNew(a) || coatsLeft(b) - coatsLeft(a));
  openSheet('treat', 'A treat for two', 'egg', '<p class="lede">Share something tasty under the Everbloom, and there’ll be an egg in the roots. Who’ll you ask?</p><div class="picks">' + list.map(k => {
    const all = coatsOf(k).length, got = all - coatsLeft(k), s = skyNew(k);
    return `<button class="pick" data-treat="${k}"><span class="pi">${img(friendIcon(k), 1)}</span><div style="flex: 1"><b>${KIN_PLURAL[k]}</b><small>${got} of ${all} ${kinWord(k)} coats found${s ? `. ${SKY_ON[s]}: just right for a new one` : ''}</small></div></button>`;
  }).join('') + '</div>');
  $('#sheet-body').querySelectorAll('[data-treat]').forEach(el => el.addEventListener('click', () => treatKind(el.dataset.treat)));
}
const TIER_LINE = {common: 'Any coat might turn up', rare: 'A rare coat, so a rare egg’s likelier', sky: 'A coat out of the sky, so a rare egg’s likelier', bloom: 'The tree’s own coat, so a rare egg’s likelier'};
function treatKind(k) {
  const ps = parentsOf(k), fr = canTreat(k);
  if (fr && !ps.some(K => tierOf(k, K.coat) !== 'common')) { closeSheet(); treat(k); return; }      // (nobody it'd make a difference to ask)
  const row = (id, icon, name, small) => `<button class="pick" data-by="${id}"><span class="pi">${fitImg(icon, 46, 42)}</span><div style="flex: 1"><b>${name}</b><small>${small}</small></div></button>`;
  openSheet('treat', 'Who’ll you share it with?', 'egg', '<div class="picks">' + ps.slice(0, 12).map(K => row(K.id, kinIcon(K), K.name, `${coatOf(k, K.coat).name}. ${TIER_LINE[tierOf(k, K.coat)]}`))
    .concat(fr ? row('', friendIcon(k), friendName(k), TIER_LINE.common) : []).join('') + '</div>');
  $('#sheet-body').querySelectorAll('[data-by]').forEach(el => el.addEventListener('click', () => { closeSheet(); treat(k, el.dataset.by || undefined); }));
}

// ------------------------------------------------------------------ weather, in a jar
const JARS = {
  snow: {name: 'Snow in a jar', needs: {snowdrop: 5, quartz: 3}, only: 'snow', out: 'Out it comes, and it’s snowing! Only here.'},
  fog: {name: 'Fog in a jar', needs: {mint: 5, seaglass: 2}, only: 'fog', out: 'It’s pouring out all over the grass.'},
  storm: {name: 'A storm in a jar', needs: {coal: 5, copper: 3}, only: 'a storm', out: 'Hold on to your hat!'},
  moon: {name: 'Moonlight in a jar', needs: {moonbloom: 3, glowcap: 3}, only: 'a full moon', out: 'Oh! It’s bright as anything.'},
};
const JAR_IDS = Object.keys(JARS);
for (const j of JAR_IDS) ITEMS['jar_' + j] = {name: JARS[j].name, plural: JARS[j].name, kind: 'keep', icon: 'jar_' + j, note: `Open it under the Everbloom, when you share a treat. Some coats only come with ${JARS[j].only}. Brewed at the cauldron.`};
const jarKinds = j => FAM_KINDS.filter(k => rescued(k) && skyCoat(k, j)), jarWants = j => jarKinds(j).filter(k => !coatFound(k, skyCoat(k, j)));
const _openBrewNS = openBrew;
openBrew = function (...a) {
  const r = _openBrewNS(...a);
  if (!save || !jarsKnown() || !FAM_.coats) return r;
  const rows = JAR_IDS.filter(j => jarKinds(j).length).map(j => {
    const J = JARS[j], w = jarWants(j), ok = matOk(J.needs), n = countOf('jar_' + j);
    return `<div class="recipe"><div class="tile sm">${fitImg('jar_' + j, 42, 42)}</div><div class="rbody"><b>${J.name}</b><small>${w.length ? `Still to find: ${listAnd(w.map(kinWord))}` : 'You’ve found all of these'}${n ? ` · you have ${n}` : ''}</small><div class="chips">` +
      Object.entries(J.needs).map(([i, c]) => `<span class="chip${countOf(i) >= c ? ' ok' : ''}" title="${ITEMS[i].plural}">${img(ITEMS[i].icon, Math.min(.5, 30 / iconSize(ITEMS[i].icon)[0]))}${Math.min(countOf(i), c)}/${c}</span>`).join('') +
      `</div></div><button class="btn sm" data-jarbrew="${j}"${ok ? '' : ' disabled'}>Brew</button></div>`;
  }).join('');
  if (!rows) return r;
  const b = $('#sheet-body'), h = [...b.querySelectorAll('h4')].find(h => h.textContent === 'Treats'), html = `<h4>Weather</h4><p class="lede">Some coats only come with the right sky. Open one of these under the Everbloom, with a treat, and it is.</p>${rows}`;
  if (h) h.insertAdjacentHTML('beforebegin', html); else b.insertAdjacentHTML('beforeend', html);
  b.querySelectorAll('[data-jarbrew]').forEach(el => el.addEventListener('click', () => jarBrew(el.dataset.jarbrew)));
  return r;
};
function jarBrew(j) {
  const J = JARS[j];
  if (!matOk(J.needs)) return;
  closeSheet();
  together(() => { matTake(J.needs); cauldronMake('jar_' + j, () => toast(`${J.name}!`, 'Cork it, quick. It’s for under the Everbloom, next time you share a treat.', 'jar_' + j)); });
}
// at the treat: whichever of her jars would do something for this kind
const jarsFor = k => JAR_IDS.filter(j => countOf('jar_' + j) > 0 && skyCoat(k, j));
const jarRow = S => { const l = jarsFor(S.k); return l.length ? `<div class="jars">${l.map(j => `<button type="button" class="jarb${S.jar === j ? ' on' : ''}" data-jar="${j}">${fitImg('jar_' + j, 28, 30)}<span>${JARS[j].name}</span></button>`).join('')}</div>` : ''; };
function jarTaps(S) {
  $('#cu-card').querySelectorAll('[data-jar]').forEach(el => el.addEventListener('click', () => {
    if (TS !== S || S.s !== 'choose') return;
    S.jar = S.jar === el.dataset.jar ? null : el.dataset.jar; S.jarAt = G.t; rxSound(S.jar ? 'pop' : 'boop', {k: .6});
    treatChoose();
  }));
}
const jarSay = S => coatFound(S.k, skyCoat(S.k, S.jar)) ? `You’ve got that coat already. This makes another one likelier.` : `There’s ${aThe(kinWord(S.k)).toLowerCase()} coat that only comes with ${JARS[S.jar].only}. This’ll do it.`;
const skyHint = S => { const s = skyNew(S.k); return s ? ` ${SKY_ON[s]}, too: just right for a new coat.` : ''; };
function jarOpen(S) {
  S.jarT = G.t + .5;
  cuHow('Out comes the cork…');
  setTimeoutGame(() => { if (TS !== S) return; rxSound('pop', {k: 1}); rxSound(S.jar === 'moon' || S.jar === 'snow' ? 'shimmer' : 'rustle', {k: .7}); feel(S.A, 'wow', 1.2); jump(S.A, 2); cuHow(JARS[S.jar].out); }, .5);
}
const jarHash = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
function jarSky(S, t) {                                                     // that weather, and only here
  const k = Math.max(0, Math.min(1, (t - S.jarT) / 1.4)), [lx, ly, lw] = TR.live, x0 = lx - lw * .6, w = lw * 2.2, y0 = ly - 40, h = 150;
  if (!k) return;
  if (S.jar === 'snow') for (let i = 0; i < 90 * k; i++) {
    const v = 14 + jarHash(i, 1) * 12, y = y0 + (jarHash(i, 2) * h + t * v) % h, x = x0 + jarHash(i, 3) * w + Math.sin(t * .9 + i) * 4;
    dot(Math.round(x), Math.round(y), i % 3 ? '#ffffff' : '#dcebfb'); if (i % 3 === 0) { dot(Math.round(x) + 1, Math.round(y), '#ffffff'); dot(Math.round(x), Math.round(y) + 1, '#ffffff'); }
  } else if (S.jar === 'fog') for (let i = 0; i < 6; i++) cuGlow(x0 + (jarHash(i, 4) * w + t * (3 + i)) % w, ly + 14 + i * 13, 34 + i * 3, .2 * k, '236,230,246', true);
  else if (S.jar === 'storm') {
    for (let i = 0; i < 40 * k; i++) { const y = y0 + (jarHash(i, 5) * h + t * (120 + jarHash(i, 6) * 40)) % h, x = x0 + (jarHash(i, 7) * w + (y - y0) * -.18 + w) % w; ctx.globalAlpha = .55; dot(Math.round(x), Math.round(y), '#bcd4f4'); dot(Math.round(x), Math.round(y) - 1, '#bcd4f4'); dot(Math.round(x), Math.round(y) - 2, '#9fbce8'); ctx.globalAlpha = 1; }
    const f = (t - S.jarT) % 4.2; if (f < .5) cuGlow(lx + lw / 2, ly + 6, 90, .22 * (1 - f / .5), '255,250,220', true);
  } else {
    cuGlow(lx + lw / 2, ly + 30, 84, .26 * k, '255,246,206', true);
    for (let i = 0; i < 16 * k; i++) { const p = (t * .25 + jarHash(i, 8)) % 1; ctx.globalAlpha = Math.sin(p * Math.PI); dot(Math.round(x0 + jarHash(i, 9) * w), Math.round(ly - 10 + jarHash(i, 10) * 90 - p * 10), i % 2 ? '#fff6ce' : '#ffffff'); ctx.globalAlpha = 1; }
  }
}
document.head.insertAdjacentHTML('beforeend', `<style>
.jars { display: flex; gap: 8px; margin: 0 0 8px; } .jarb { flex: 1; min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 4px 6px; border: 2px dashed var(--hair); border-radius: 12px; background: var(--well); color: inherit; font: 500 14px/17px Nunito, system-ui, sans-serif; text-align: left; }
.jarb img { image-rendering: pixelated; flex: none; } .jarb.on { border: 2px solid var(--line); background: #fff; }
</style>`);

// ------------------------------------------------------------------ the letters
Object.assign(MAIL, {
  nest1: {from: 'Nora', icon: 'nestbasket', after: () => false,
    text: 'Nora here. The hollow under your tree only holds one egg. I’ve been thinking about that.\n\nHazel used to have a straw nest next to it, for a second one. I’ve put some pegs in where it was.\n\nIt wants fifteen wood and ten feathers. There are always branches down in the woods, and birds leave feathers all over the place.',
    ps: 'P.S. Then it’s two at a time. Four hours each, if you’ve noticed they’re quicker these days. I have.'},
  nest2: {from: 'Nora', icon: 'nestbasket', after: () => false,
    text: 'Nora again. Two nests, and they’re never empty. So I’ve pegged out a third, round the other side of the tree.\n\nThirty wood this time, twenty feathers, and ten bits of stone to keep it off the damp.',
    ps: 'P.S. That’s the last one. The tree told me. (It didn’t. There’s no more room.)'},
  jars: {from: 'Pearl', icon: 'jar_snow', after: () => false,
    text: 'Pearl here, dear. Some coats only come when the sky’s right. Snow, fog, a storm, a full moon. I waited a whole winter for a white fox once.\n\nHazel didn’t wait. She kept the weather in jars. I’ve found you the recipes, and they’re in with the others, at the cauldron.\n\nTake one with you when you share a treat under the tree, and open it there.',
    ps: 'P.S. Don’t open the storm indoors.'},
});

const _ranchTickNS = ranchTick;
ranchTick = function (dt) { _ranchTickNS(dt); bdTick(dt); };
