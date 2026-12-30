'use strict';
// While you were away. The garden grows and an egg warms by the real clock (game.js),
// so there's usually something to come home to. When she opens the game again after
// half an hour or more, one small card says what: what's ripe, who's left a present,
// what came in the post. A tap on a line and the pink arrow shows the way (upnext.js).
// Nothing to tell, no card. Loaded after leafpost.js; shares the page's globals.

const AWAY_MIN = 30 * 60e3;
const AWAY_HI = ['Welcome back! The pups heard you coming ages ago.', 'There you are! Yuuki has told absolutely everyone.', 'Welcome home. Pika knew you’d be back about now.',
                 'Oh, good, you’re back! Queso kept your seat warm. He’d like to keep it.'];
// each: {key: the idea the arrow follows (nxAll), icon, text, small}
const AWAY_NEWS = [
  () => {
    eggTick();
    const out = eggsWaiting().filter(eggDone), e = out[0];
    return e ? {key: 'fam:hatch', icon: `egg_${e.k}_${e.coat}`, text: out.length > 1 ? `${cap(NUMS[out.length] || 'All those')} eggs are wobbling!` : 'The egg is wobbling!', small: 'Under the Everbloom. Somebody wants to come out'} : null;
  },
  () => {
    const ripe = save.beds.filter((b, i) => b && b.ripe && isOpen(i)), kinds = [...new Set(ripe.map(b => b.crop))];
    if (!ripe.length) return null;
    const names = kinds.slice(0, 3).map(c => lc(CROPS[c].plural)).concat(kinds.length > 3 ? ['more'] : []);
    return {key: 'ripe', icon: kinds[0], text: `${cap(listAnd(names))}, ready to pick`, small: `${ripe.length} bed${ripe.length > 1 ? 's' : ''} in the garden`};
  },
  () => {
    const g = giftsWaiting();
    if (!g.length) return null;
    return {key: 'gift:' + g[0], icon: friendIcon(g[0]), text: g.length > 3 ? `${g.length} friends left you presents` : `${cap(listAnd(g.map(theName)))} left you ${g.length > 1 ? 'presents' : 'a present'}`, small: 'By their homes at the ranch'};
  },
  () => mailWaiting() ? {key: 'mail', icon: 'mail', text: 'There’s a letter for you', small: 'In the mailbox', zone: 'home', at: [MB.x + 9, MB.base]} : null,
  () => {                                                               // whoever grew up in the meantime
    const big = littleOnes().filter(K => K.name && stageOf(K) === 'grown');
    big.forEach(K => growUp(K, true));
    return big.length ? {key: null, icon: kinIcon(big[0]), text: `${listAnd(big.map(K => K.name))} grew up`, small: fieldOpen() ? 'Off in Wanderfield now, running about with the others' : 'And off to see what’s behind that old gate at the top of the ranch'} : null;
  },
  a => a.newDay ? {key: null, icon: 'berry', text: 'The berries and the honey are back', small: 'A new day: something to dig up everywhere, too'} : null,
  () => {
    const n = save.beds.filter((b, i) => b && !b.wet && !b.ripe && isOpen(i)).length;
    return n ? {key: 'dry', icon: 'w_rain', text: `${n} bed${n > 1 ? 's' : ''} would like a drink`, small: 'One watering, and they grow by themselves'} : null;
  },
];
const AW = {since: null, day: null, hid: null};
function awayRows() {
  const a = {newDay: AW.day !== null && AW.day !== dayKey() && save.rescued.length > 0};
  return AWAY_NEWS.map(f => f(a)).filter(Boolean).slice(0, 6);
}
function openAway() {
  const rows = awayRows();
  if (!rows.length) return false;
  openSheet('away', 'While you were away', 'sun', `<p class="lede">${oneOf(AWAY_HI)}</p><div class="picks">` + rows.map((r, i) =>
    `<button class="pick nx" data-away="${i}"><span class="nxi">${fitImg(ITEMS[r.icon] ? ITEMS[r.icon].icon : r.icon, 40, 40)}</span><div><b>${r.text}</b><small>${r.small}</small></div></button>`).join('') + '</div>');
  $('#sheet-body').querySelectorAll('[data-away]').forEach(el => el.addEventListener('click', () => {
    const r = rows[+el.dataset.away], o = r.key && nxAll().find(o => o.key === r.key);
    closeSheet();
    if (o) follow(o);
  }));
  return true;
}
// how long it's been: from the save when the game opens, and from when it was put away when it's only been in her pocket
const _loadSaveAw = loadSave;
loadSave = function () {
  const s = Store.found, seen = s && s.seen && {...s.seen};
  _loadSaveAw();
  if (!RECORD && seen) { AW.since = seen.at; AW.day = seen.day; }
};
const _persistAw = persist;
persist = function () {
  if (save && !RECORD) save.seen = {at: realNow(), day: dayKey()};
  _persistAw();
};
document.addEventListener('visibilitychange', () => {
  if (RECORD || !save) return;
  if (document.hidden) AW.hid = {at: realNow(), day: dayKey()};
  else if (AW.hid) { AW.since = AW.hid.at; AW.day = AW.hid.day; AW.hid = null; }
});
let awAcc = 1.6;
const _ranchTickAw = ranchTick;
ranchTick = function (dt) {
  _ranchTickAw(dt);
  if (AW.since === null || !save || STICK.p || G.intro || G.fade || G.busy || modal() || G.sleeping || G.camFocus || MG || (awAcc -= dt) > 0) return;
  const gone = realNow() - AW.since;
  AW.since = null; awAcc = .8;
  if (gone >= AWAY_MIN && dmAwake()) openAway();
};
// the letter in the mailbox, for the arrow
const _readyIdeasAw = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasAw();
  if (save && zones.home && mailWaiting() && nxReach('home')) out.push({key: 'mail', icon: 'mail', text: 'A letter in the mailbox', zone: 'home', at: [MB.x + 9, MB.base], plain: 'By the front path at home, with its flag up. Tap it.'});
  return out;
};
