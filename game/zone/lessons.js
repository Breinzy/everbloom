'use strict';
// Little lessons: a word about each thing she can do, the first time it matters.
//
// Never forced. A small card points at the thing, says what it's for, and goes by
// itself after a few seconds; or as soon as she's tried it; or if she taps it away.
// Nothing waits for her, nothing's locked behind one, and she can walk about, tap and
// play right through them. One at a time, with a breather in between. What she's found
// out for herself she's never told.
//
// They're all kept in the journal too (Up next, "How everything works"), with
// everything there is to do in the valley, and where.
//
// save.tut.l_<key>: how many times she's been shown it (9: she knows)
// save.opts.learn: false, if she's turned them off
// Loaded after homecoming.js; shares the page's globals.

const LS = {now: null, gap: 0, at: {}};
const learnOn = () => !(save && save.opts && save.opts.learn === false);
const oldTip = key => TIPS.find(t => t.key === key) || {};
const herHead = () => [witch.x, witch.y - 58];
const byHer = (p, r) => !!p && Math.hypot(witch.x - p[0], witch.y - p[1]) < r;
const nearestOf = (list, xy, r = 150) => { let b = null, bd = r; for (const e of list) { const p = xy(e), d = p ? Math.hypot(p[0] - witch.x, p[1] - witch.y) : 1e9; if (d < bd) { bd = d; b = p; } } return b; };
const wildHere = () => !!Z && !Z.indoor && !mm() && G.zone !== 'home' && G.zone !== 'town';
const someFriend = () => nearestOf(['fox', 'bunny', 'hedgehog', 'redpanda', 'fawn', 'otter'].filter(k => rescued(k)), k => whereIs(k), 130);
const someNeighbour = () => nearestOf(folk.filter(n => !n.inside && !n.moving), n => [n.x, n.y], 170);
const someFind = () => nearestOf(groundFinds().filter(f => !foraged(f.key)), f => [f.x, f.y], 120);
const inTrouble = () => Z.rescues && nearestOf(Object.keys(Z.rescues).filter(k => k !== 'fox' && !rescued(k) && !save.met.includes(k) && (!RESCUE_HERE[k] || RESCUE_HERE[k]())), k => Z.rescues[k].at, 150);
const someRock = () => { const m = mm(); return m && nearestOf([...m.rocks.values()].filter(r => tipPoint({at: [r.tx * MN_T + 8, r.ty * MN_T - 4]})), r => [r.tx * MN_T + 8, r.ty * MN_T + 2], 130); };

// k; pic: an icon, or a pup's face; t: what it's called; say: the card; at, when, done: as in TIPS
// (or from: the old tip that knows its moment); max: how many times, at most
const LESSONS = [
  {k: 'walk', pic: 'finger', t: 'Walk', say: 'Tap anywhere, and off you go.', from: 'walk', secs: 9},
  {k: 'hello', pic: 'finger', t: 'Say hello', say: 'Tap anybody, person or pet. Alec would love a hug!', from: 'alec'},
  {k: 'door', pic: 'door', t: 'Outside', say: 'The door’s down here. The ranch is waiting.', max: 4, again: 26, at: () => [97, 356], when: () => Z.id === 'cabin' && G.t - G.enteredAt > (howFar() ? 24 : 14) && idleFor(2) && !night(), done: () => !!Z && Z.id !== 'cabin'},
  {k: 'leaf', pic: 'leaf', t: 'The leaf post', say: 'Not sure where you were off to? Whatever the dormouse tells you is kept in here.', at: '#leaf', secs: 9, when: () => !!callNow() && !mm() && !Z.indoor && idleFor(howFar() < 2 ? 15 : 4), done: () => !!save.tut.leafed},
  {k: 'pika', pic: 'blonde', t: 'Ask Pika', say: 'Lost the way? Tap the paw. Pika can see who needs you, and she’ll put the marker back up.', at: '#sniff', max: 2, secs: 11,
    when: () => !Z.indoor && !!callNow() && !G.way && !mm() && G.t - G.enteredAt > 3.5 && idleFor(.6), done: () => !!(save.pika && save.pika.asked)},
  {k: 'ball', pic: 'grey', t: 'Yuuki’s ball', say: 'She wants to play! Tap the ball to throw it.', from: 'ball', quick: true},
  {k: 'help', pic: 'finger', t: 'Somebody needs you', say: 'Tap them to help. There’s no rush, and you can’t get it wrong.', at: () => { const p = inTrouble(); return p && [p[0], p[1] - 26]; }, when: () => wildHere() && idleFor(.8), done: () => save.met.some(k => k !== 'fox') || save.rescued.length > 1, quick: true},
  {k: 'mail', pic: 'mail', t: 'Mail!', say: 'Something’s come for you. Tap the mailbox.', from: 'mail'},
  {k: 'pick', pic: 'strawberry', t: 'The garden', say: 'It’s ripe! Tap it to pick it.', from: 'pick'},
  {k: 'plant', pic: 'bag', t: 'Plant a seed', say: 'Tap an empty bed. It’ll grow while you’re off having adventures.', from: 'plant'},
  {k: 'journal', pic: 'book', t: 'Your journal', say: 'Friends, fish, and what to do next. How everything works is in here too.', at: '#journal', max: 2, when: () => G.done && !MG && idleFor(1) && !Z.indoor, done: () => !!save.tut.journal},
  {k: 'map', pic: 'map', t: 'The map', say: 'Tap a place, and the paw prints show the way. And home’s one tap, from anywhere.', at: '#mapbtn', max: 2, when: () => !mm() && !Z.indoor && (save.rescued.length > 0 || G.zone !== 'home') && G.t - G.enteredAt > 12 && idleFor(1.5), done: () => !!save.tut.mapped},
  {k: 'gift', pic: 'heart', t: 'A present!', say: 'One of your friends left you something. Tap it.', from: 'gift'},
  {k: 'care', pic: 'heart', t: 'Look after them', say: 'Tap a friend to sit down with it: a rub, a snack, a brush, a game. Happy friends bring you presents.', at: () => { const p = someFriend(); return p && [p[0], p[1] - 24]; }, max: 2, when: () => Z.id === 'home' && idleFor(1.5), done: () => Object.values(save.trust).some(t => t.pts > 0)},
  {k: 'find', pic: 'berry', t: 'Little finds', say: 'If it glints, it’s yours. Tap it to pick it up.', at: () => { const p = someFind(); return p && [p[0], p[1] - 12]; }, when: () => !Z.indoor && !mm() && idleFor(1), done: () => !!save.forage && Object.keys(save.forage.ever || {}).length > 0},
  {k: 'bag', pic: 'bag', t: 'Your bag', say: 'Everything you find goes in here. Tap a thing to see what it’s for.', at: '#bag', when: () => save.tut.picked && G.t - (G.pickedAt || 0) > 9 && idleFor(1), done: () => !!save.tut.bagged},
  {k: 'yuuki', pic: 'grey', t: 'Yuuki smells treasure', say: 'There’s something hidden near here. Tap the paw, then Yuuki.', at: '#sniff', max: 2, when: () => G.done && (buriedToday() || hiddenToday()) && G.t - G.enteredAt > 14 && idleFor(2), done: () => pupsOf().digs > 0 || pupsOf().sniffs > 0},
  {k: 'run', pic: 'boots', t: 'Run', say: 'Double tap where you’re going, and she’ll run there.', from: 'run'},
  {k: 'steer', pic: 'finger', t: 'Or steer', say: 'Hold your finger down anywhere, and drag.', from: 'stick'},
  {k: 'chat', pic: 'heart', t: 'The neighbours', say: 'Tap somebody to chat. Bring a little present, and you’ll be friends in no time.', at: () => { const p = someNeighbour(); return p && [p[0], p[1] - 56]; }, when: () => Z.id === 'town' && G.t - G.enteredAt > 3.5 && idleFor(.6), done: () => FOLK_KEYS.some(k => k !== 'nora' && metFolk(k))},
  {k: 'shop', pic: 'coin', t: 'Felix’s shop', say: 'He buys what you grow and catch, and he sells seeds.', at: () => Z.doors && Z.doors.store && byHer(Z.doors.store, 150) && [Z.doors.store[0], Z.doors.store[1] - 30], when: () => Z.id === 'town' && idleFor(1), done: () => !!save.tut.shopped || !!save.tut.sell},
  {k: 'board', pic: 'book', t: 'The notice board', say: 'A new wish every day, and a thank-you for whoever helps.', at: () => byHer(BOARD.at, 130) && [BOARD.at[0], BOARD.at[1] - 20], when: () => Z.id === 'town' && idleFor(1), done: () => !!(save.board && (save.board.seen || save.board.done))},
  {k: 'fish', pic: 'rod', t: 'Go fishing', say: 'You’ve got Bram’s rod. Stand by the water and tap it, then tap again when the float dips.', at: herHead, when: () => has('rod') && ['lake', 'cove', 'town', 'island'].includes(G.zone) && G.t - G.enteredAt > 8 && idleFor(2), done: () => !!save.tut.fish},
  {k: 'cook', pic: 'pot', t: 'Hazel’s cauldron', say: 'Cook a treat here for a friend, two legs or four.', at: () => Z.cauldron && byHer(Z.cauldron.bubble, 110) && [Z.cauldron.bubble[0], Z.cauldron.bubble[1] - 8], when: () => Z.id === 'home' && save.rescued.length > 0 && idleFor(1), done: () => Object.keys(save.cooked || {}).length > 0 || !!save.tut.brewed},
  {k: 'tree', pic: 'bundle', t: 'The Everbloom', say: 'It’s growing again. Tap it to see what it’s hoping for.', from: 'bundles'},
  {k: 'bed', pic: 'moon', t: 'Sleep', say: 'Tap your bed, and sleep as long as you like. Some friends only come out at night, or in the rain.', from: 'bed'},
  {k: 'tank', pic: 'fish', t: 'The aquarium', say: 'Fish you catch can come and live in here.', at: () => Z.aquarium && byHer(Z.aquarium.at, 110) && [Z.aquarium.at[0], Z.aquarium.at[1] - 22], when: () => Z.id === 'cabin' && !!save.tut.fish && idleFor(1)},
  {k: 'sky', pic: 'sun', t: 'The weather', say: 'Tap the sky for today’s forecast. Rain waters the garden for you.', at: '#sky', when: () => G.t > 200 && !Z.indoor && !mm() && idleFor(2.5), done: () => !!save.tut.forecast},
  {k: 'rock', pic: 'pickaxe', t: 'Hazel’s pickaxe', say: 'Tap a rock and she’ll break it. The ladder down is under one of them.', at: () => { const p = someRock(); return p && [p[0], p[1] - 6]; }, when: () => { const m = mm(); if (m && !m.r0) m.r0 = m.rocks.size; return !!m && idleFor(.6); }, done: () => { const m = mm(); return !!m && !!m.r0 && m.rocks.size < m.r0; }, quick: true},
  {k: 'rope', pic: 'boots', t: 'The rope up', say: 'Had enough? It takes you back out, any time. So does the map.', at: () => { const m = mm(), p = m && mnCentre(m, m.rope); return p && [p[0], p[1] + 10, 'below']; }, when: () => !!mm() && G.t - G.enteredAt > 30 && idleFor(1.5)},
  {k: 'sound', pic: 'heart', t: 'Music and sounds', say: 'Tap for music, just the sounds, or peace and quiet.', at: '#sound', when: () => G.t > 420 && !mm() && !Z.indoor && idleFor(4)},
];
// what isn't about a moment, but is about the valley: for the journal's page
const HOWTO = [
  ['Getting about', [
    ['boots', 'Walk', 'Tap anywhere. Double tap to run. Or hold your finger down and drag.'],
    ['map', 'The map', 'Tap a place, and gold paw prints lead there. “Go home” takes you straight home, from anywhere.'],
    ['leaf', 'The leaf post', 'The dormouse hears who needs help, and sends word wherever you are. In between, have a wander. Tap the leaf to read it again, or to ask who’s next.', () => dmAwake(), 'Somebody’s snoring in the old stump at the ranch.'],
    ['blonde', 'Ask Pika', 'Lost the way? Tap the paw, then Pika. A gold marker goes up over whoever needs you.'],
    ['grey', 'Yuuki’s treasure', 'Tap the paw, then Yuuki. Every place hides something new each day.'],
    ['sun', 'The weather', 'Tap the sky for the forecast. Some friends and fish only come out in the rain, or at night.'],
    ['moon', 'Sleep', 'Tap your bed, and sleep till whenever you like.'],
  ]],
  ['Friends', [
    ['paw', 'Rescues', 'Find somebody who’s stuck, and tap them. No rush, and you can’t get it wrong.'],
    ['heart', 'Sit with a friend', 'Tap anyone at the ranch: a rub, a snack, a brush, a game. At 2 hearts it brings you presents. At 3 it helps out.'],
    ['cat', 'Your own three', 'Tap Yuuki, Pika or Queso, then tap again to sit down with them.'],
    ['egg', 'Eggs', 'Tap the nest under the Everbloom, and share a treat with a friend who has 3 hearts. There’ll be an egg! It hatches by itself in about four hours, real time.', () => taleHeard() && FAM_KINDS.some(rescued), 'Pearl, in Bramblebrook, has a story about your tree.'],
    ['nestbasket', 'More nests', 'Two more, either side of the tree, so there can be three eggs at once. Tap the pegs and string to build one.', () => bdDone('nest1') || bdUp() === 'nest1', 'Nora will write, once a couple of eggs have hatched.'],
    ['jar_snow', 'Weather in a jar', 'Some coats only come in snow, fog, a storm or moonlight. Cook the weather up in the cauldron, and open it when you share a treat.', () => jarsKnown(), 'Pearl will write, once a few eggs have hatched.'],
    ['dinnerbell', 'The dinner bell', 'One ring, and it’s supper for everybody. Tip it all in, or serve them yourself for a few feathers.', () => bellMine(), 'Alec will write, once there are ten animals to feed.'],
    ['newhome', 'Looking for a friend', 'Neighbours ask for an animal, and pay well for a rare one. You pick who goes. They live by their new front door in town, and you can sit with them there. Somebody indoors? Tap the door, or their name in the book, and out they come.', () => homesOn(), 'Nora will write, once there are plenty grown up.'],
    ['wood', 'More room', 'When somebody needs a home, the woods round the ranch make room for it by themselves. Nothing to pay, and nothing to do.', () => save.rescued.length > 0, 'Once there’s a friend at the ranch.'],
    ['bundle', 'The Everbloom', 'Bring it what it’s hoping for, and it grows. The dormouse who lives there swaps things, too.', () => treeOpen(), 'Once the fox kit is home.'],
  ]],
  ['The ranch', [
    ['strawberry', 'The garden', 'Tap an empty bed to plant, tap it again to water, and tap it when it’s ripe. Nothing ever wilts.'],
    ['pot', 'Hazel’s cauldron', 'Cook treats for friends, two legs or four.'],
    ['mail', 'The mailbox', 'Letters and little parcels. Tap it when the flag’s up.'],
    ['fish', 'The aquarium', 'In the cabin. Fish you catch can live in it.'],
    ['glasshouse3', 'The Butterfly House', 'Catch a bug and you can keep it. It’ll be flying about in there next time you look in.', () => glassOpen(), 'It’s the old glasshouse, by the garden. It wants mending.'],
    ['plot_flowers', 'The Long Acre', 'Hazel’s old land, through the gate behind the farmhouse. Buy it back a piece at a time: flowers, fruit trees, a tea garden and a show ring.', () => acreOpen(), 'Felix will write, when it’s time.'],
    ['room_attic', 'More rooms', 'Alec’s got plans for a bathroom, a playroom, a dressing room and the attic, one at a time. Tap the blue plan on the farmhouse wall to see what it wants. They’re built out of wood and stone: branches lie about in the woods, and stone’s in the mine.', () => roomsOpen(), 'Alec will write, when he’s had an idea.'],
  ]],
  ['Bramblebrook', [
    ['heart', 'The neighbours', 'Tap somebody to chat. A present a day, and you’ll be friends in no time.', () => rescued('fox'), 'Once the fox kit clears the path south.'],
    ['coin', 'Felix’s shop', 'He buys what you grow and catch, and he sells seeds.', () => rescued('fox'), 'Once the fox kit clears the path south.'],
    ['book', 'The notice board', 'A new wish every day, and a thank-you for whoever helps.', () => rescued('fox'), 'Once the fox kit clears the path south.'],
  ]],
  ['Out and about', [
    ['leaf', 'Little things', 'Every place has three little things to do, new each day: they’re on your leaf. Each one’s ten coins, and all three is a present.', () => howFar() > 1, 'Once the fox kit is home.'],
    ['berry', 'Little finds', 'If it glints, it’s yours. Fruit trees fill up again every day.'],
    ['rod', 'Fishing', 'Stand by water and tap it to cast. When the float dips, tap!', () => has('rod'), 'Bram, in Bramblebrook, has an old rod he never uses.'],
    ['pickaxe', 'Hazel’s mine', 'Tap rocks to break them, and find the ladder down. Every few floors there’s a lift, a bench and a lantern.', () => mineOpen(), 'Up on Mistpine Ridge, once three friends are home.'],
    ['pick_copper', 'A better pickaxe', 'Ten copper ore makes one, at Hazel’s bench on any landing in the mine. Iron, silver and gold come after.', () => mineOpen(), 'Down in Hazel’s mine.'],
    ['broom', 'Gloomy critters', 'Tap one to sweep the gloom off it. A snack, or Hazel’s bench, mends your hearts.', () => mineOpen(), 'Down in Hazel’s mine.'],
  ]],
];

// ------------------------------------------------------------------ the pictures
function lessonPic(pic, w = 34, h = 32) {
  if (['grey', 'blonde', 'cat'].includes(pic)) return `<canvas class="pupic" data-pup="${pic}"></canvas>`;
  const n = ITEMS[pic] ? ITEMS[pic].icon : pic;
  return fitImg(n, w, h);
}
function fillPups(el) {
  el.querySelectorAll('canvas[data-pup]').forEach(c => {
    const f = pupFace(c.dataset.pup);
    c.width = f.width; c.height = f.height; c.getContext('2d').drawImage(f, 0, 0);
    const k = Math.min(36 / f.width, 34 / f.height); c.style.width = f.width * k + 'px'; c.style.height = f.height * k + 'px';
  });
}

// ------------------------------------------------------------------ showing one
const knows = L => { const t = L.from ? oldTip(L.from) : L, f = L.done || t.done; return !!(f && f()); };
const lessonAt = L => tipPoint({at: L.at || oldTip(L.from).at});
// over the thing it's about; or under it, if she's standing where the card would go
function placeLesson(L, p) {
  const at = L.at || oldTip(L.from).at, el = $('#tip'), w = el.offsetWidth, h = el.offsetHeight, k = PXK();
  const hides = (x, y) => { const hx = (witch.x - cam.x) * k, hy = (witch.y - cam.y) * k; return x < hx + 11 * k && x + w > hx - 11 * k && y < hy && y + h > hy - 52 * k; };
  if (typeof at !== 'string' && !p.up && hides(clamp(p.x - w / 2, 10, VIEW.w - 10 - w), p.y - h - 9)) {
    const y = p.y + (L.under || 34) * k;
    if (y + h < VIEW.h - VIEW.sb - 104 && !hides(clamp(p.x - w / 2, 10, VIEW.w - 10 - w), y + 9)) p = {x: p.x, y, up: true};
  }
  placeTip(p);
}
const lessonWhen = L => { const t = L.from ? oldTip(L.from) : L, f = L.when || t.when; return !!(f && f()); };
function lessonOff(said) {
  const L = LS.now;
  if (!L) return;
  LS.now = null;
  show('#tip', false);
  document.querySelectorAll('.round.learn').forEach(e => e.classList.remove('learn'));
  LS.gap = G.t + (said === 'cut' ? 3 : lessonGap());
}
function lessonTick() {
  if (RECORD || !save) return;
  const L = LS.now;
  if (L) {
    const p = !modal() && Z.id === L.zone && !uiOn('#goal') && lessonAt(L), key = 'l_' + L.k, age = G.t - L.t;
    if (knows(L)) { save.tut[key] = 9; persist(); lessonOff('done'); return; }
    if (!p) { if (age > 3) { save.tut[key] = (save.tut[key] || 0) + 1; persist(); } lessonOff('cut'); return; }   // cut short: she'll see it again
    if (age > (L.secs || 8)) { save.tut[key] = (save.tut[key] || 0) + 1; persist(); lessonOff('time'); return; }
    placeLesson(L, p);
    if (!L.quick && age > 2.5 && G.t > (LS.look || 0)) {                     // something that can't wait steps in front; this one gets another go
      LS.look = G.t + .3;
      if (LESSONS.some(o => o.quick && lessonDue(o) && (save.tut['l_' + o.k] || 0) < (o.max || 1) && lessonWhen(o) && !knows(o) && lessonAt(o))) { delete LS.at[L.k]; lessonOff('cut'); LS.look = 0; }
    }
    return;
  }
  if (!learnOn() || G.t < (G.tipsFrom || 0) || modal() || MG || uiOn('#goal') || (typeof PV !== 'undefined' && PV.t0)) return;
  if (LS.look && G.t < LS.look || !$('#title').classList.contains('hide')) return;
  LS.look = G.t + .25;
  for (const L of LESSONS) {
    const key = 'l_' + L.k, n = save.tut[key] || 0;
    if (n >= (L.max || 1) || !lessonDue(L) || (!L.quick && (G.t < LS.gap || !lull(howFar() ? 5 : 2))) || (L.quick && !lull(1.5)) || (LS.at[L.k] && G.t - LS.at[L.k] < (L.again || 150))) continue;
    if (!lessonWhen(L)) continue;
    if (knows(L)) { save.tut[key] = 9; persist(); continue; }                // she found out by herself
    const p = lessonAt(L);
    if (!p || (p.y < 260 && uiOn('#toast'))) continue;
    LS.at[L.k] = G.t;
    LS.now = Object.assign({}, L, {t: G.t, zone: Z.id});
    $('#tip-text').innerHTML = `<span class="lp">${lessonPic(L.pic)}</span><span class="lt"><b>${L.t}</b>${L.say}</span>`;
    fillPups($('#tip-text'));
    const at = L.at || oldTip(L.from).at;
    if (typeof at === 'string') { const b = $(at).closest('.round'); if (b) b.classList.add('learn'); }
    show('#tip', true);
    placeLesson(LS.now, p);
    if (sfxOn()) FX.tick();
    return;
  }
}
tipTick = lessonTick;                                                        // in place of the old one-line tips
$('#tip .in').addEventListener('pointerdown', e => {                         // tapped away
  e.stopPropagation(); e.preventDefault();
  if (!LS.now) return;
  save.tut['l_' + LS.now.k] = 9; persist();
  lessonOff('time');
});

// a game from before the lessons: she knows her way about already
const _enterZoneLS = enterZone;
enterZone = function (...a) { _enterZoneLS(...a); lessonsFor(); };
function lessonsFor() {
  if (!save || save.lessons) return;
  save.lessons = 1;
  if (save.rescued.length || (save.pika && save.pika.asked)) for (const k of ['walk', 'hello', 'door', 'pick', 'plant', 'journal', 'bag', 'map', 'run', 'steer', 'sky', 'sound', 'find', 'help']) save.tut['l_' + k] = save.tut['l_' + k] || 9;
}
$('#bag').addEventListener('click', () => { if (save) save.tut.bagged = 1; });
const _openShopLS = openShop;
openShop = function (...a) { save.tut.shopped = 1; return _openShopLS(...a); };

// ------------------------------------------------------------------ how everything works: a page in the journal
function openHowto() {
  const row = ([pic, t, text, open, later]) => {
    const ok = !open || open();
    return `<div class="need how${ok ? '' : ' far'}"><span class="hp">${lessonPic(pic, 36, 34)}</span><div style="flex: 1">${t}<small>${ok ? text : later}</small></div></div>`;
  };
  openSheet('howto', 'How everything works', 'book', `<p class="lede">Everything there is to do, any time you want a look. None of it’s a must.</p>` +
    HOWTO.map(([g, rows]) => `<h4>${g}</h4>${rows.map(row).join('')}`).join('') +
    `<div class="row" style="justify-content: flex-end; margin-top: 14px"><button class="btn" data-howback="1">Back to the journal</button></div>`);
  fillPups($('#sheet-body'));
  $('#sheet-body [data-howback]').addEventListener('click', () => openJournal('next'));
}
