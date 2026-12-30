'use strict';
// Finding them homes. With three nests on the go there are soon a lot of them, and Bramblebrook would love some.
//
// Neighbours ask for what they'd like: any fox, or a fox with a certain coat, and the rarer it is the better
// they pay. Two new ones a day, three at the most, and they don't mind waiting. She always picks who goes (the
// ones she's got two of come first), and she can always say no. Whoever goes is only down the road: there it is
// in town, by its new front door, and she can sit with it as before.
//
// They're on the leaf, and in the book at Wanderfield's gate. Nora writes first (nests.js: BUILD.homes).
//
// save.homes: {day: when anybody last asked, n: how many so far, seen: how many she's been told about, asks: [{id, folk, k: the kind, coat, pay}]}
// A grown one that's gone: K.where = 'town', K.folk, K.saw = the last day she called round.
// Loaded after herd.js; shares the page's globals.

const HOMES_FROM = 6, HOME_PAY = {common: 260, rare: 550, sky: 950, bloom: 1500}, HOME_ANY = 200, HOME_EACH = 3;
const homesOn = () => bdDone('homes');
const homeS = () => save.homes || (save.homes = {n: 0, asks: []});
const inTown = () => kinAll().filter(K => K.where === 'town' && FOLK[K.folk]);
const homeless = () => kinAll().filter(K => K.role === 'grown' && K.name && (K.where === 'field' || K.where === 'barn') && rescued(K.kind));
const homeFits = a => homeless().filter(K => K.kind === a.k && (!a.coat || K.coat === a.coat));
const homeWant = a => a.coat ? `${lc(coatOf(a.k, a.coat).name)} ${kinWord(a.k)}` : kinWord(a.k);
const homeWho = () => ASKERS.filter(k => FOLK[k] && save.folk && save.folk[k] && save.folk[k].met);
BUILD.homes = {letter: 1, mail: 'homes', when: () => homeless().length >= HOMES_FROM && homeWho().length > 1};

// ------------------------------------------------------------------ who's asking
function homeMore() {
  const S = homeS(), folk = homeWho().filter(f => !S.asks.some(a => a.folk === f)), kinds = FAM_KINDS.filter(rescued);
  if (!folk.length || !kinds.length || !FAM_.coats) return false;
  const lives = f => inTown().filter(K => K.folk === f).length, least = Math.min(...folk.map(lives)), f = oneOf(folk.filter(x => lives(x) <= least + 1));
  const n = k => homeless().filter(K => K.kind === k).length, pool = kinds.flatMap(k => S.asks.some(a => a.k === k) ? [k] : Array(n(k) > 1 ? 5 : n(k) ? 3 : 1).fill(k)), k = oneOf(pool);
  const r = Math.random(), found = coatsOf(k).filter(c => coatFound(k, c.id) && homeless().some(K => K.kind === k && K.coat === c.id)), odd = coatsOf(k).filter(c => c.tier !== 'common');
  const C = r < .5 ? null : r < .78 && found.length ? oneOf(found) : oneOf(odd.filter(c => c.tier !== 'bloom' || coatFound(k, c.id)));
  S.asks.push({id: S.n * 10 + S.asks.length + Math.floor(Math.random() * 1e6) * 1000, folk: f, k, ...(C ? {coat: C.id} : {}), pay: C ? HOME_PAY[C.tier] : HOME_ANY});
  return true;
}
function homeTick() {
  if (!save || G.intro || !homesOn() || !FAM_.coats) return;
  const S = homeS();
  if (S.day !== dayKey()) { S.day = dayKey(); let was = S.asks.length; for (let i = 0; i < 2 && S.asks.length < 3; i++) homeMore(); if (S.asks.length > was) S.tell = 1; persist(); }
  if (S.tell && quiet() && lull(3)) {
    delete S.tell; persist();
    const a = S.asks[S.asks.length - 1];
    leafNote('newhome', `${FOLK[a.folk].name} would love ${aThe(homeWant(a)).toLowerCase()}`, S.asks.length > 1 ? 'They’re not the only one asking. It’s all on the leaf.' : 'It’s on the leaf, whenever you like.', true, .4);
  }
}

// ------------------------------------------------------------------ the list, who'll go, and are you sure?
const ASK_WANT = {
  theo: 'Mum says I can have %a if I’m responsible. I’m SO responsible.', pearl: 'There’s a window seat here with nobody on it, dear. I’d like %a for it.',
  june: 'Something keeps eating my marigolds. I think %a would put a stop to it. Or join in.', ada: 'I could do with some company in the workshop. %A, if there’s one going.',
  rosie: 'The bakery’s warm all night, and there are always crumbs. I’ve always wanted %a.', basil: 'I’ve painted every cloud there is. I should like to paint %a now, please.',
  bram: 'Boat’s quiet. %A’d be good company. No fuss if not.', felix: 'The counter wants somebody on it with a kind face. %A would do. I pay well.', mari: 'I’ve got room at the clinic for %a, to sit with the nervous ones.',
};
const homeLine = a => { const w = aThe(homeWant(a)); return ASK_WANT[a.folk].replace('%a', w.toLowerCase()).replace('%A', cap(w.toLowerCase())); };
const homeIcon = a => a.coat ? `coat_${a.k}_${a.coat}` : friendIcon(a.k);
function openHomes() {
  const S = homeS(), town = inTown().length;
  if (!S.asks.length) { openSheet('homes', 'Looking for a friend', 'newhome', `<p>Nobody’s asking just now. Somebody will be by tomorrow.</p>${town ? `<p class="uses">${town} of yours live in Bramblebrook. They’re by their own front doors, if you’re passing.</p>` : ''}`); return; }
  openSheet('homes', 'Looking for a friend', 'newhome', '<p class="lede">It’s always up to you who goes, and nobody has to.</p><div class="picks">' + S.asks.map(a => {
    const n = homeFits(a).length;
    return `<button class="pick" data-ask="${a.id}"><span class="pi">${fitImg(homeIcon(a), 46, 42)}</span><div style="flex: 1"><b>${aThe(homeWant(a))}, for ${FOLK[a.folk].name}</b><small>${a.coat ? '' : 'Any coat. '}${n ? `You’ve got ${n}` : 'You haven’t got one yet'}</small></div><span class="hpay">${img('coin', .4)} ${matN(a.pay)}</span></button>`;
  }).join('') + '</div>');
  $('#sheet-body').querySelectorAll('[data-ask]').forEach(el => el.addEventListener('click', () => homePick(S.asks.find(a => String(a.id) === el.dataset.ask))));
}
function homePick(a) {
  if (!a) return;
  const like = K => homeless().filter(B => B.kind === K.kind && B.coat === K.coat).length, list = homeFits(a).sort((x, y) => like(y) - like(x) || trustOf(x.id).pts - trustOf(y.id).pts);
  openSheet('homes', `${aThe(homeWant(a))} for ${FOLK[a.folk].name}`, 'newhome', `<p>“${homeLine(a)}”</p>` + (list.length ? '<div class="picks">' + list.map(K => {
    const n = like(K);
    return `<button class="pick" data-kin="${K.id}"><span class="pi">${fitImg(kinIcon(K), 46, 42)}</span><div style="flex: 1"><b>${K.name}</b><small>${coatOf(K.kind, K.coat).name}. ${n > 1 ? `You’ve got ${n} like this` : 'The only one like it'}</small></div></button>`;
  }).join('') + '</div>' : `<p class="uses">You haven’t got one just now. They’ll wait, and you never know what’ll hatch.</p>`) +
    `<div class="orrow"><button type="button" class="btn ghost" data-not>Turn it down</button><button type="button" class="btn ghost" data-back>Back</button></div>`);
  const B = $('#sheet-body');
  B.querySelector('[data-back]').addEventListener('click', openHomes);
  B.querySelector('[data-not]').addEventListener('click', () => { const S = homeS(); S.asks = S.asks.filter(o => o !== a); persist(); closeSheet(); toast(`${FOLK[a.folk].name} doesn’t mind a bit`, 'Somebody else will ask tomorrow.', 'newhome'); });
  B.querySelectorAll('[data-kin]').forEach(el => el.addEventListener('click', () => { closeSheet(); homeSure(a, kinOf(el.dataset.kin)); }));
}
function homeSure(a, K) {
  famCard({icon: kinIcon(K), kicker: `A home with ${FOLK[a.folk].name}`, title: `${K.name} and ${FOLK[a.folk].name}?`, stay: true, text: `It’ll live in Bramblebrook, by ${FOLK[a.folk].name}’s front door. You can go and see it whenever you like.`,
    btns: [{label: `${K.name} stays`, ghost: true, on: () => { famClose(); homePick(a); }}, {label: 'Off it goes', on: () => { famClose(); homeGo(a, K); }}]});
}
function homeGo(a, K) {
  const S = homeS(), f = a.folk, [item, n] = ASK_GIFT[f], first = !inTown().some(B => B.folk === f);
  if (!S.asks.includes(a) || K.where === 'town') return;
  together(() => {
    S.asks = S.asks.filter(o => o !== a); S.n++;
    K.where = 'town'; K.folk = f; K.saw = dayKey(); famS().adopt = (famS().adopt || 0) + 1; friend(f).pts += 6;
    coins(a.pay); if (first && item) gain(item, n);
    did('homed');
  });
  HM.at = null; if (typeof FD !== 'undefined') FD.day = null;
  if (sfxOn()) FX.jingle('home');
  toast(`${K.name} goes home with ${FOLK[f].name}`, first ? ASK_THANKS[f] : oneOf(['It’s asleep on something it shouldn’t be already.', 'It’s eaten half a cushion. They don’t mind.', 'It’s had two suppers, and it’s only been there five minutes.']), kinIcon(K));
}

// ------------------------------------------------------------------ in town: by its own front door, all day
const HM = {at: null, day: null};
const HOME_AT = {rosie: [[80, 198], [120, 196], [58, 206]], june: [[506, 514], [546, 516], [534, 574]], theo: [[498, 744], [462, 750], [526, 728]], pearl: [[432, 724], [474, 728], [412, 736]], ada: [[194, 394], [158, 426], [208, 408]],
  basil: [[118, 792], [160, 794], [102, 780]], bram: [[222, 706], [240, 714], [186, 700]], felix: [[370, 566], [442, 566], [352, 576]], mari: [[436, 196], [476, 196], [422, 204]]};
function homesOut() {                                                       // three to a door; if there are more than that, they take it in turns
  if (HM.at && HM.day === dayKey()) return HM.at;
  const out = [], used = [];
  for (const f of Object.keys(HOME_AT)) {
    const l = inTown().filter(K => K.folk === f), d = l.length > HOME_EACH ? dayNum() % l.length : 0;
    l.slice(d).concat(l.slice(0, d)).slice(0, HOME_EACH).forEach((K, i) => {
      const [x, y] = HOME_AT[f][i], p = nearestFree(x, y) || [x, y];
      while (used.some(u => Math.abs(u[0] - p[0]) < 14 && Math.abs(u[1] - p[1]) < 6)) p[0] += 15;
      used.push(p); out.push({K, x: p[0], y: p[1], ph: i * 1.7 + l.length});
    });
  }
  HM.day = dayKey();
  return HM.at = out;
}
const homeAt = K => homesOut().find(o => o.K === K);
const homesHere = () => Z.id === 'town' && !!save && !night() && famArt(Z) ? homesOut() : [];
const _packItemsHM = packItems;
packItems = function (items, t) {
  _packItemsHM(items, t);
  if (Z.id !== 'town') return;
  for (const o of homesHere()) {
    const K = o.K, joy = K.joy > G.t, blink = (t + o.ph) % 3.8 < .15, hop = joy ? Math.round(Math.abs(Math.sin(t * 9)) * 2) : 0;
    if (hidden(K.id) || !inView(o.x, o.y, 30)) continue;
    items.push([o.y, () => { footShadow(o.x, o.y, 8, 2, 0, .24); wearer(K.id, () => feetFlip(`coat_${K.kind}_${K.coat}_${blink ? 'closed' : joy ? 'joy' : 'open'}`, o.x, o.y - hop, Math.floor(t / 6 + o.ph) % 2 === 0)); }]);
  }
};
const HOME_SAY = {
  rosie: ['%n’s had flour on its nose since Tuesday.', 'Rosie says %n is the official taster.'], june: ['%n’s been asleep in the flower cart.', 'June’s given up on the marigolds.'], theo: ['Theo’s teaching %n to sit. %n’s teaching Theo to dig.', 'Theo’s told the whole school about %n.'],
  pearl: ['Pearl reads to %n in the afternoons. It’s on chapter nine.', '%n’s got its own cushion, and most of Pearl’s.'], ada: ['%n’s got sawdust in its ears.', 'Ada built it a house. %n sleeps on the roof.'], basil: ['Basil’s painted %n eleven times.', '%n’s got a blue foot. Nobody’s said why.'],
  bram: ['%n’s been out in the boat. It didn’t like it. It’d go again.', 'Bram says %n’s no trouble. He said it twice.'], felix: ['%n sleeps on the till. Felix just adds it up in his head.', 'Felix says sales are up.'], mari: ['%n sat with a poorly kitten all morning.', 'Nora says %n’s better than most of the medicine.'],
};
function homeSit(o) {
  const K = o.K, first = K.saw !== dayKey();
  K.joy = G.t + 1.5;
  if (!sitWith(K.id) || !first || !CK) return;
  const pool = FOUND_BY[K.kind], item = oneOf(pool)[0];
  together(() => { K.saw = dayKey(); friend(K.folk).pts++; gain(item, 1); });
  ckLater(`${K.name} kept you ${aThe(itemName(item, 1)).toLowerCase()}`, oneOf(HOME_SAY[K.folk]).replace(/%n/g, K.name), kinIcon(K));
}
const _wildTapHM = wildTap;
wildTap = function (x, y) {
  if (Z.id === 'town' && !modal() && !MG) {
    const o = homesHere().map(o => [Math.hypot(x - o.x, y - (o.y - 9)), o]).filter(e => e[0] < 14).sort((a, b) => a[0] - b[0])[0];
    if (o) {
      const h = o[1], go = () => { faceToward(witch, h.x - witch.x, h.y - witch.y); homeSit(h); }, n = nearestFree(h.x + (witch.x < h.x ? -17 : 17), h.y + 5) || nearestFree(h.x, h.y + 14);
      if (!n || Math.hypot(witch.x - h.x, witch.y - h.y) < 24 || !walkTo(n[0], n[1], go)) go();
      return true;
    }
  }
  return _wildTapHM(x, y);
};
const _nearAtHM = nearAt;
nearAt = function (w) { if (w.kin && w.kin.where === 'town') { const o = Z.id === 'town' && homeAt(w.kin); return o ? [o.x, o.y, o.y] : null; } return _nearAtHM(w); };
const _famNewsHM = famNews;
famNews = function (w) { return w.kin && w.kin.where === 'town' ? `Lives with ${FOLK[w.kin.folk].name} now. It’s still pleased to see you.` : _famNewsHM(w); };

// ------------------------------------------------------------------ on the leaf, and in the book at the gate
const _pjHtmlHM = pjHtml;
pjHtml = function () {
  const was = _pjHtmlHM(), n = homesOn() ? homeS().asks.length : 0;
  if (!n) return was;
  const row = `<button type="button" class="need tap callrow" data-pj="homes"><span class="cring sm">${fitImg('newhome', 32, 30)}</span><div style="flex: 1">Looking for a friend<small>${n > 1 ? `${cap(NUMS[n] || String(n))} neighbours are asking` : `${FOLK[homeS().asks[0].folk].name}’s asking for ${aThe(homeWant(homeS().asks[0])).toLowerCase()}`}</small></div><span class="go">›</span></button>`;
  return was ? was.replace(/<\/div>$/, row + '</div>') : `<div class="lth">What you’re up to<small>there’s no hurry</small></div><div class="pjrows">${row}</div>`;
};
const _pjTapHM = pjTap;
pjTap = function (k) { if (k === 'homes') openHomes(); else _pjTapHM(k); };
const _openFieldBookHM = openFieldBook;
openFieldBook = function (tab) {
  _openFieldBookHM(tab);
  const n = homesOn() ? homeS().asks.length : 0, b = $('#sheet-body');
  if (!n || !b.querySelector('.lede')) return;
  b.querySelector('.lede').insertAdjacentHTML('afterend', `<button type="button" class="pick hbook"><span class="pi">${fitImg('newhome', 34, 32)}</span><div style="flex: 1"><b>Looking for a friend</b><small>${n > 1 ? `${cap(NUMS[n])} neighbours are asking` : 'One neighbour’s asking'}</small></div></button>`);
  b.querySelector('.hbook').addEventListener('click', openHomes);
};
const _ranchTickHM = ranchTick;
let hmAt = 0;
ranchTick = function (dt) { _ranchTickHM(dt); if ((hmAt -= dt) < 0) { hmAt = 1; homeTick(); } };
document.head.insertAdjacentHTML('beforeend', `<style>
.hpay { flex: none; display: inline-flex; align-items: center; gap: 4px; font: 600 15px/18px Nunito, system-ui, sans-serif; } .hpay img { image-rendering: pixelated; } .hbook { width: 100%; margin-bottom: 12px; }
</style>`);
MAIL.homes = {from: 'Nora', icon: 'newhome', after: () => false,
  text: 'Nora here. Word’s got about. Four people came into the clinic this week, and none of them had anything the matter. They wanted to know if any of yours were looking for a home.\n\nI’ve told them to ask you. It’s all on your leaf. You pick who goes, and nobody has to.\n\nThey’d only be down the road, so you can come and see them any time.',
  ps: 'P.S. The rarer the coat, the better they pay. I had nothing to do with it.'};
