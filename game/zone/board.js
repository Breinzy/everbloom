'use strict';
// The notice board in the square: help wanted.
//
// Every morning someone she has met pins a little yellow note to the board:
// something they'd love that she can already grow, find, catch or cook, a few
// of it, and what they'll pay. A yellow "!" bobs over the board until she has
// read it, and again once she has everything. Tap the board, read the note,
// and leave the things right there: coins for her, and the neighbour warms to
// her a little (+3). One note a day. Once it's done a pink thank-you note
// takes its place, and the next time she chats with them they say so.
// Loaded after brook.js; shares the page's globals.

const BOARD = {at: [323, 166], stand: [323, 196], x: 306, y: 150, base: 185};
const BOARD_OLD = 'Bake sale Saturday at the Honey Bun. Found: one glove (left). Paintings for sale, ask at Lark Cottage.';
// each neighbour's way of asking: {need} is "3 strawberries", {Need} the same with a capital, {coins} the pay
const BD_ASK = {
  rosie: ['WANTED for the Honey Bun: {need}, for tomorrow’s bake. {coins} coins, and the first bun out of the oven.',
          'Help! I’ve run clean out. {Need} before the ovens are hot, please? {coins} coins!'],
  bram:  ['Need {need}. For the stewpot. {coins} coins.',
          'Wanted: {need}. Can’t leave the jetty. Paying {coins} coins.'],
  june:  ['Wanted for the flower cart: {need}! A big order came in from the city. {coins} coins, with thanks.',
          'Does anyone have {need} to spare? I’m making something lovely. {coins} coins!'],
  theo:  ['HELP WANTED. {Need}. It’s for a SECRET reason. I will pay {coins} coins (Gran is lending me them).',
          'Does anybody have {need}?? It’s for my den. {coins} coins!!!'],
  mari:  ['The clinic could use {need} for my patients. {coins} coins, and thank you from all of us.',
          'Wanted at the Critter Clinic: {need}. A good treat makes a brave patient. {coins} coins.'],
  felix: ['BUYING: {need}. The shelf’s bare. {coins} coins, best price on this board.',
          'The General Store is short of {need}. Fair pay: {coins} coins. (I am always fair.)'],
  pearl: ['Would some kind soul bring me {need}? My knees aren’t what they were. {coins} coins, and a cup of tea.',
          'Wanted: {need}, for a recipe older than I am. {coins} coins. Just leave them here, dear.'],
  ada:   ['Need {need} by the yard. {coins} coins, paid on the nail.',
          'Wanted: {need}. Big job on, no time to fetch them myself. {coins} coins.'],
  basil: ['Seeking {need}, to paint. A still life, you understand. {coins} coins.',
          'The light is just right today. Could someone bring me {need}? {coins} coins.'],
};
const BD_SIG = {rosie: 'Rosie', bram: 'Bram', june: 'June ✿', theo: 'Theo', mari: 'Dr. Nora', felix: 'Felix, General Store & Post',
                pearl: 'Pearl', ada: 'Ada', basil: 'Basil, Lark Cottage'};
// the next chat, once she's answered their note
const BD_THANKS = {
  rosie: 'You answered my note! Tomorrow’s bake is saved. You’re a treasure.',
  bram:  'Found what you left at the board. Good of you.',
  june:  'You answered my note! Oh, the order is going to be beautiful.',
  theo:  'It was YOU who answered my note? I knew someone would! I still can’t tell you what it’s for.',
  mari:  'Thank you for answering my note. The patients are terribly spoiled now.',
  felix: 'Saw you answered my note. Shelf’s looking better already. Don’t tell anyone I said thanks.',
  pearl: 'You brought what I asked for on the board! Come by for that cup of tea, dear.',
  ada:   'That was you, on the board? Saved me a trip. Thanks.',
  basil: 'You answered my note! I’ve already started sketching.',
};

// ------------------------------------------------------------------ today's note
const metFolk = k => !!(save.folk && save.folk[k] && save.folk[k].met);
const bdValue = item => priceOf(item) || (ITEMS[item].kind === 'found' ? 8 : 10);
function boardNote() {
  if (!save || !zones.town || !visitedOf().town) return null;
  const today = dayKey();
  if (save.board && save.board.day === today) return save.board.k ? save.board : null;
  // someone she knows, wanting something she can get (and not just today's wish, if there's a choice)
  const salt = save.boardSalt || 0, h = n => hashStr(today + 'board' + salt + n);
  const who = FOLK_KEYS.filter(metFolk).map(k => [k, FOLK[k].loves.concat(FOLK[k].likes).filter(i => ITEMS[i] && knownItem(i))]).filter(([, l]) => l.length);
  if (!who.length) { save.board = {day: today}; return null; }
  const [k, all] = who[h('who') % who.length], wish = wishOf(k), list = all.length > 1 ? all.filter(i => i !== wish) : all;
  const item = list[h('item') % list.length], v = bdValue(item);
  const n = ITEMS[item].kind === 'dish' ? 1 : v <= 8 ? 3 : v <= 20 ? 2 : 1;
  save.board = {day: today, k, item, n, coins: Math.round((v * n * 1.5 + 15) / 5) * 5, line: h('line') % 2, seen: false, done: false, thanked: false};
  persist();
  return save.board;
}
const bdNeed = b => `${b.n} ${lc(itemName(b.item, b.n))}`;
const bdCan = b => !!b && !b.done && countOf(b.item) >= b.n;
const bdText = b => BD_ASK[b.k][b.line].replace('{need}', bdNeed(b)).replace('{Need}', bdNeed(b).replace(/^./, c => c.toUpperCase())).replace('{coins}', b.coins);
const bdMark = () => { const b = G.zone === 'town' && boardNote(); return !!b && !b.done && (!b.seen || bdCan(b)); };

// ------------------------------------------------------------------ on the board: a yellow note, then a pink thank-you
const BD_PAL = {y: '#ffe27a', s: '#e9be4f', p: '#e25060', g: '#b08a5a', k: '#ffc8dc', K: '#ee9fbb', r: '#e25060'};
const BD_NOTE = ['yypyys', 'yyyyys', 'ygggys', 'yyyyys', 'yggyys', 'ssssss'];
const BD_FLAP = ['yypyys', 'yyyyys', 'ygggys', 'yyyyys', 'yggys.', 'sssss.'];   // the corner lifts in the breeze
const BD_HEART = ['kkpkkK', 'krkrkK', 'krrrkK', 'kkrkkK', 'kkkkkK', 'KKKKKK'];
let bdGlint = 0;
function drawBoardNote(t) {
  const b = boardNote();
  if (!b) return;
  const x = BOARD.x + 8, y = BOARD.y + 15;            // pinned over the old notice on the left, clear of the lamp
  if (b.done) grid(BD_HEART, x, y, BD_PAL);
  else grid((t % 3.4) < .3 ? BD_FLAP : BD_NOTE, x, y, BD_PAL);
  if (bdMark() && !modal()) grid(ASK_MARK, BOARD.at[0] - 4, BOARD.y - 6 + Math.round(Math.sin(t * 3.2) * 1.5), ASK_PAL);
}
const _townItemsBD = townItems;
townItems = function (items, t) {
  _townItemsBD(items, t);
  if (G.zone === 'town' && inView(BOARD.at[0], BOARD.at[1], 40)) items.push([BOARD.base + .2, () => drawBoardNote(t)]);
};
const _folkTickBD = folkTick;
folkTick = function (dt) {
  _folkTickBD(dt);
  if (G.zone !== 'town' || !inView(BOARD.at[0], BOARD.at[1], 40)) return;
  const b = boardNote();
  if (b && !b.done && !b.seen && (bdGlint -= dt) <= 0) {         // a little sparkle while it's new
    bdGlint = .5 + Math.random() * .6;
    glimmers.push({x: BOARD.x + 9 + Math.random() * 5, y: BOARD.y + 14 + Math.random() * 6, t: 0, life: .9 + Math.random() * .5,
                   vx: (Math.random() - .5) * 6, vy: -8, ph: Math.random() * 6, c: Math.random() < .5 ? '#fff6d8' : '#ffe9a0'});
  }
};

// ------------------------------------------------------------------ reading it: the note on a card, and leave the things right there
function boardCard() {
  const b = boardNote(), F = FOLK[b.k], ok = bdCan(b);
  b.seen = true; persist();
  $('#gift .kicker').textContent = 'On the notice board';
  $('#gift-icon').innerHTML = '<canvas width="60" height="56" style="width: 60px; height: 56px; image-rendering: pixelated"></canvas>';
  drawFace($('#gift-icon canvas'), b.k, 'open');
  $('#gift-title').textContent = `Help wanted: ${F.name}`;
  $('#gift-text').textContent = '';
  $('#gift-list').innerHTML = `<div class="letter wanted">${bdText(b)}<div class="sig">${BD_SIG[b.k]}</div></div>` +
    `<div class="need"><span class="ics">${img(ITEMS[b.item].icon, iconSize(ITEMS[b.item].icon)[0] <= 32 ? 1 : .5)}</span>` +
    `<div style="flex: 1">${bdNeed(b).replace(/^./, c => c.toUpperCase())}<small>${ok ? 'You have everything!' : `You have ${Math.min(countOf(b.item), b.n)} of ${b.n}. Up all day.`}</small></div>` +
    `<button class="btn sm" id="board-give"${ok ? '' : ' disabled'}>Leave ${b.n > 1 ? 'them' : 'it'}</button></div>` +
    `<p class="also">Also pinned up: ${BOARD_OLD}</p>`;
  $('#gift-ok').textContent = ok ? 'Not now' : 'Okay';
  $('#gift').classList.add('low', 'mail');
  G.giftNC = 'board'; G.boardCard = true;
  show('#gift', true);
  $('#board-give').addEventListener('click', () => { if (bdCan(b)) { G.boardGive = true; $('#gift-ok').click(); } });
}
$('#gift-ok').addEventListener('click', () => {
  if (!G.boardCard) return;
  G.boardCard = false;
  $('#gift').classList.remove('mail');
  if (!G.boardGive) return;
  G.boardGive = false;
  boardGive();
});
function boardGive() {
  const b = boardNote();
  if (!bdCan(b)) return;
  const F = FOLK[b.k], f = friend(b.k), before = heartsOf(f.pts);
  const [bx, by] = BOARD.at;
  together(() => { take(b.item, b.n); b.done = true; save.helped = (save.helped || 0) + 1; f.pts += 3; coins(b.coins, bx + 6, by + 4, .5); });
  for (let i = 0; i < 3; i++) hearts.push({x: bx - 4 + i * 4, y: by - 14, t: G.t + i * .15});
  bubble(`Tucked under the board for ${F.name}.`, witch.x, witch.y - 60, 2.8);
  setTimeoutGame(() => toast('Help wanted: done!', `+${b.coins} coins. ${F.name} ♥ ${heartsOf(f.pts)}.`, 'coin'), 1);
  if (heartsOf(f.pts) > before) setTimeoutGame(() => toast(`${F.name} ♥ ${heartsOf(f.pts)}`, 'Your friendship grew!', 'heart'), 3.4);
}
const _lookAtBD = lookAt;
lookAt = function (s) {
  if (s.id !== 'board' || G.zone !== 'town') return _lookAtBD(s);
  witch.dir = 'up';
  const b = boardNote();
  if (!b) return _lookAtBD(s);
  if (b.done) { bubble(`A pink note from ${FOLK[b.k].name}: THANK YOU! New notes go up every morning.`, witch.x, witch.y - 60, 3.4); return; }
  boardCard();
};

// ------------------------------------------------------------------ and the next chat, they say thank you
const _lineForBD = lineFor;
lineFor = function (k, f) {
  const b = save.board;
  if (b && b.k === k && b.done && !b.thanked && b.day === dayKey() && f.met && !fresh(k)) { b.thanked = true; persist(); return BD_THANKS[k]; }
  return _lineForBD(k, f);
};

// ------------------------------------------------------------------ Up next
const _readyIdeasBD = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasBD(), b = nxReach('town') && boardNote();
  if (bdCan(b) && b.seen) out.unshift({key: 'board', icon: b.item, text: `Leave ${bdNeed(b)} at the notice board`, zone: 'town', at: BOARD.at,
    plain: `${FOLK[b.k].name} pinned a note on the board in the square. You have everything: tap the board and leave them.`});
  return out;
};
const _newIdeasBD = newIdeas;
newIdeas = function () {
  const out = _newIdeasBD(), b = nxReach('town') && boardNote();
  if (!b || b.done) return out;
  if (!b.seen) out.unshift({key: 'boardnew', icon: 'heart', text: 'A new note on the notice board', zone: 'town', at: BOARD.at,
    plain: 'Someone pinned a help-wanted note on the board in the square. Tap the board to read it.'});
  else if (!bdCan(b)) {
    (G.nxTapped = G.nxTapped || {}).boardgather = 1;              // nowhere to point: the first tap opens the hint
    out.push({key: 'boardgather', icon: b.item, text: `${FOLK[b.k].name}’s note: ${bdNeed(b)}`, zone: Z.id, at: null,
      plain: `${ITEMS[b.item].note || 'Keep an eye out.'} The note stays up all day.`});
  }
  return out;
};

// ------------------------------------------------------------------ playtest tools (dev.js loads after this, so wait for it)
window.addEventListener('load', () => {
  if (typeof openDev !== 'function') return;
  const _openDevBD = openDev, _devDoBD = devDo;
  openDev = function () {
    _openDevBD();
    const h = [...document.querySelectorAll('#sheet-body h4')].find(e => e.textContent === 'Start over');
    if (!h) return;
    const row = document.createElement('div');
    row.innerHTML = `<h4>Notice board</h4><div class="devrow"><button class="btn sm" data-dev="bdfill">Have what it asks</button><button class="btn sm" data-dev="bdnew">Another note</button></div>`;
    [...row.children].forEach(c => h.parentNode.insertBefore(c, h));
    document.querySelectorAll('#sheet-body [data-dev^="bd"]').forEach(el => el.addEventListener('click', () => devDo(el.dataset.dev, el)));
  };
  devDo = function (id, el) {
    const done = (title, text, icon) => { openDev(); toast(title, text, icon); };
    if (id === 'bdfill') {
      const b = boardNote();
      if (!b) return done('No note', 'Meet someone in Bramblebrook first.', 'heart');
      if (countOf(b.item) < b.n) gain(b.item, b.n - countOf(b.item));
      return done('Ready', `You have ${bdNeed(b)} for ${FOLK[b.k].name}.`, ITEMS[b.item].icon);
    }
    if (id === 'bdnew') {
      save.boardSalt = (save.boardSalt || 0) + 1; save.board = null; persist();
      const b = boardNote();
      return b ? done('A new note', `${FOLK[b.k].name} wants ${bdNeed(b)}.`, ITEMS[b.item].icon) : done('No note', 'Meet someone in Bramblebrook first.', 'heart');
    }
    return _devDoBD(id, el);
  };
});
