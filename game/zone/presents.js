'use strict';
// The dormouse's presents: what the little things are for.
//
// Every place has three little things to do each day (leafpost.js). Each one's ten coins
// there and then. All three, wherever she is, and a leaf comes down with a present tied
// under it: one tap opens it. In the first two from every part of the valley there's
// something for the cabin or the ranch that nobody sells, and the card says what before
// she starts. After that there's something of Felix's she hasn't got, one a day at most,
// or else a basket of whatever that place is good for. And always coins, and something the
// Everbloom's hoping for.
//
// What's owed is in the save, so a present can't be lost by closing the game: it comes the
// next time there's a quiet moment. Opening one is what gives it.
//
// save.leaf.box: [the place each present that's still to come is from]
// save.leaf.keep: {place: how many she's had from there}, save.leaf.big: the day of the last one of Felix's
// save.decor.knock, .hive: the day of the last little something from the fairy door, and the beehive
// Loaded after wildlife.js; shares the page's globals.

// ------------------------------------------------------------------ two from every place (tools/art/world/valleygifts.py)
Object.assign(DCP, {
  fairydoor: {t: 'Fairy door', c: 0, won: 'whisperwood', at: 'out', k: 'stand', foot: [[-14, 14]], d: 9, g: [[15, 22, 7, .4], [26, 25, 11, .5]], about: 'There’s a light on in the window. Knock, once a day, and see.'},
  mushlamp: {t: 'Toadstool lamp', c: 0, won: 'whisperwood', at: 'in', k: 'small', g: [[10, 9, 32, .5], [10, 9, 14, .45]], about: 'It glows all night, very softly.', say: ['It’s warm if you put your hands round it.', 'You could read by it. Yuuki could sleep by it. Yuuki does.']},
  skep: {t: 'Beehive', c: 0, won: 'meadow', at: 'out', k: 'stand', n: 3, p: .38, foot: [[-12, 12]], d: 7, about: 'With bees in it. There’s a pot of honey every day.'},
  rug_daisy: {t: 'Daisy rug', c: 0, won: 'meadow', at: 'in', k: 'flat', about: 'The biggest daisy in the valley.', say: ['She loves you, she loves you not, she loves you. It’s got twelve petals. You’ve checked.', 'It’s like standing in the meadow, with a roof on.']},
  streetlamp: {t: 'Village lamp', c: 0, won: 'town', at: 'out', k: 'stand', foot: [[-10, 0]], d: 5, g: [[10, 11, 34, .5], [10, 11, 15, .5]], about: 'A real one, from the square. It lights up at dusk.', say: ['It hums a bit when it comes on.', 'The flowers are June’s doing. Everybody knows that.']},
  cuckoo: {t: 'Cuckoo clock', c: 0, won: 'town', at: 'in', k: 'wall', n: 4, seq: [0, 1, 2, 1], p: .5, about: 'It keeps the valley’s time. Tap it and see who’s home.'},
  boat: {t: 'Flower boat', c: 0, won: 'lake', at: 'out', k: 'stand', foot: [[-20, 20]], d: 9, about: 'She’s done with rowing. She’s taken up gardening.', say: ['There’s a heart on the side where her name was.', 'She’s been round the lake a thousand times. She’s earned a sit down.']},
  fishbowl: {t: 'Goldfish', c: 0, won: 'lake', at: 'in', k: 'small', n: 3, p: 1.1, about: 'He’s got a castle. He’s very proud of it.', say: ['He swims up to say hello. Then he forgets, and swims up to say hello.', 'You give him a pinch of food. He does a lap of honour.', 'Somebody white and fluffy has been watching him all morning. He’s been watching right back.']},
  telescope: {t: 'Telescope', c: 0, won: 'ridge', at: 'both', k: 'stand', foot: [[-11, 11]], d: 6, about: 'For the stars, at night. For the neighbours, never.'},
  moonlamp: {t: 'Moon lamp', c: 0, won: 'ridge', at: 'in', k: 'small', g: [[9, 13, 30, .5], [17, 11, 9, .5]], about: 'Fast asleep, and glowing.', say: ['He’s asleep. Shh.', 'The little star turns, whenever somebody walks past.']},
  lighthouse: {t: 'Lighthouse', c: 0, won: 'cove', at: 'out', k: 'stand', n: 4, p: .5, foot: [[-12, 12]], d: 7, g: [[16, 11, 46, .4], [16, 11, 18, .55]], about: 'As tall as you are, and it works.', say: ['Round it goes. No ships yet.', 'If there’s ever a flood, you’ll be ready.', 'You sat and watched it go round for an hour last night. So did Pika.']},
  shipbottle: {t: 'Ship in a bottle', c: 0, won: 'cove', at: 'in', k: 'small', about: 'Nobody knows how it got in there.', say: ['Her sails are up. She’s going nowhere, very fast.', 'If you hold it to your ear you can hear the sea. Or possibly your ear.']},
  stonehead: {t: 'Big stone face', c: 0, won: 'island', at: 'out', k: 'stand', foot: [[-14, 14]], d: 8, about: 'A smaller one of the big one. It’s got the same look on its face.', say: ['It’s remembered something embarrassing.', 'It’s judging the vegetables.', 'You’ve told it a secret. It’ll never tell.']},
  hammock: {t: 'Hammock', c: 0, won: 'island', at: 'out', k: 'stand', foot: [[-19, -15], [15, 19]], d: 6, about: 'Two posts, and a very long afternoon.', say: ['You were only going to lie down for a minute.', 'Yuuki’s in it already. She doesn’t know how to get out.']},
  crystals: {t: 'Crystals', c: 0, won: 'mine', at: 'both', k: 'stand', n: 2, p: 1.1, foot: [[-13, 13]], d: 6, g: [[16, 13, 30, .45], [16, 13, 13, .4]], glow: '#c9a2ff', about: 'From right down in the Crystal Caves. They hum if you tap them.'},
  minecart: {t: 'Flower cart', c: 0, won: 'mine', at: 'out', k: 'stand', foot: [[-15, 15]], d: 8, about: 'It used to carry coal. It says this is much nicer.', say: ['It smells of daisies, and just a little of coal.', 'The wheels still turn. The goat found that out.']},
});
const PR_KEEP = {whisperwood: ['fairydoor', 'mushlamp'], meadow: ['skep', 'rug_daisy'], town: ['streetlamp', 'cuckoo'], lake: ['boat', 'fishbowl'], ridge: ['telescope', 'moonlamp'], cove: ['lighthouse', 'shipbottle'], island: ['stonehead', 'hammock'], mine: ['crystals', 'minecart']};
const PR_ALL = Object.values(PR_KEEP).flat();
const PR_BASKET = {whisperwood: ['plum', 3], meadow: ['apple', 3], town: ['peach', 3], lake: ['mint', 3], ridge: ['honey', 2], cove: ['seaglass', 3], island: ['mango', 3], mine: ['geode', 1]};
const PR_COINS = 50;
const PRS = {z: null, open: false, t: 0};

const prPlace = z => z === 'mine' ? 'the mine' : z === 'gnomes' ? 'Hazel’s gnomes' : zones[z] ? zones[z].Z.name : '';
const prKept = z => (leafS().keep || {})[z] || 0;
const prHas = id => { const [z, i] = [DCP[id].won, PR_KEEP[DCP[id].won].indexOf(id)]; return prKept(z) > i; };
const prCount = () => PR_ALL.filter(prHas).length;
// what's in the next one from there: one of its two, or null (a surprise)
const prNext = z => PR_KEEP[z][prKept(z) + (leafS().box || []).filter(b => b === z).length] || null;

// ------------------------------------------------------------------ what goes in
// something the Everbloom still hasn't had, that isn't already in her bag. Fish are hers to catch.
const PR_MANY = {wood: 3, berries: 3, radish: 2, carrot: 2, honey: 2, lavender: 2, strawberry: 2, mushroom: 1};
function prWish(h) {
  const p = treeOpen() && partNow();
  if (!p) return null;
  const list = [];
  for (const B of p.bundles) {
    if (bundleDone(B.id)) continue;
    for (const s of slotsOf(B)) {
      if (slotFull(s)) continue;
      if (s.any) { for (const i of s.any) if (ITEMS[i].kind !== 'fish' && !slotGot(B.id, i) && !has(i)) list.push([i, 1]); continue; }
      const left = s.n - s.got - (save.bag[s.item] || 0);
      if (left > 0) list.push([s.item, Math.min(left, PR_MANY[s.item] || 1)]);
    }
  }
  return list.length ? list[h % list.length] : null;
}
function prSeeds(h) {
  const l = Object.keys(CROPS).filter(cropKnown), c = l.length ? l[h % l.length] : 'radish';
  return ['seed_' + c, 3];
}
// one of Felix's she hasn't got: the little things first, then the bigger ones
function prShop(h) {
  if (leafS().big === dayKey()) return null;
  const s = dcS(), xm = xmTree(), got = id => (s.own[id] || 0) > 0 || s.put.some(p => p.i === id && !p.s);
  const l = Object.keys(DCP).filter(id => DCP[id].c > 0 && !DCP[id].won && (!DCP[id].x || xm) && !got(id)).sort((a, b) => DCP[a].c - DCP[b].c).slice(0, 9);
  return l.length ? l[h % l.length] : null;
}
// open it: it's hers from this moment, whatever happens to the card
function prGive(z) {
  const L = leafS(), h = hashStr(dayKey() + z + prKept(z)) >>> 4, id = PR_KEEP[z][prKept(z)] || null, big = id || prShop(h), items = [];
  if (big) { dcGive(big); if (!id) L.big = dayKey(); }
  else items.push(PR_BASKET[z]);
  const wish = prWish(h);
  items.push(wish ? wish.concat(true) : prSeeds(h));
  L.keep = L.keep || {}; L.keep[z] = prKept(z) + 1;
  L.box.splice(L.box.indexOf(z), 1);
  coins(PR_COINS);
  for (const [i, n] of items) gain(i, n);
  persist();
  return {id: big, once: !!id, items};
}

// ------------------------------------------------------------------ down it comes (leafpost.js looks after the leaf)
const prOwed = () => (save && leafS().box && leafS().box.length ? leafS().box[0] : null);
JINGLES.present = [[72, 0, .7, .4], [76, .12, .7, .45], [79, .24, .7, .5], [84, .38, 2, .6], [88, .52, 2.2, .45]];
const PR_SAY = ['“You did all three! I wrapped it myself. Well. Mostly.”', '“All three! This one’s been hidden under my bed. Don’t shake it.”', '“I tied the bow. It took me four goes. Go on, pull it!”', '“All three, and it isn’t even dinner time! This is for you.”', '“I’ve been sitting on this all day. Not on it. Near it.”'];
const GNO_SAY = ['“From all four of us. We each carried a corner.”', '“From the eight of us. Sorry about the bow. Everybody wanted a go.”', '“From all of us, now we’re all here to sign it. There’s nowhere left to look, you’ve found the lot!”'];
function presOpen() {
  const z = prOwed();
  if (!z || PRS.z) return;
  Object.assign(PRS, {z, open: false, t: G.t});
  G.busy = true;
  show('#toast', false); show('#bubble', false);
  const el = $('#pres');
  el.classList.remove('open');
  $('#pres-kick').textContent = z === 'gnomes' ? 'From Hazel’s gnomes' : z === G.zone ? `From ${dmName()}` : `From ${dmName()}, for ${prPlace(z)}`;
  $('#pres-title').textContent = 'A present!';
  $('#pres-lid').src = icoURL('parcel_lid'); $('#pres-low').src = icoURL('parcel_open'); $('#pres-shut').src = icoURL('parcel');
  $('#pres-in').innerHTML = ''; $('#pres-bits').innerHTML = '';
  $('#pres-text').textContent = z === 'gnomes' ? GNO_SAY[Math.min(2, prKept(z))] : z === 'town' && leafS().wel === 2 && !prKept(z) ? '“They’re all talking about you down there! In a nice way. I wrapped it myself. Well. Mostly.”' : PR_SAY[(hashStr(dayKey() + z) >>> 3) % PR_SAY.length];
  $('#pres-also').innerHTML = '';
  $('#pres-ok').textContent = 'Open it';
  show('#pres', true);
  if (sfxOn()) FX.jingle('leaf');
}
function presPull() {
  if (!PRS.z || PRS.open) return;
  const z = PRS.z, P = prGive(z), el = $('#pres'), d = P.id && DCP[P.id];
  PRS.open = true; PRS.t = G.t;
  const [w, h] = P.id ? dcSize(P.id) : [16, 16], k = P.id ? Math.max(1, Math.min(4, Math.floor(Math.min(118 / h, 210 / w)))) : 1;
  $('#pres-in').innerHTML = P.id ? `<img src="${dcThumb(P.id)}" alt="" width="${w * k}" height="${h * k}">` : fitImg(ITEMS[P.items[0][0]].icon, 92, 84);
  const cols = ['#f69abb', '#ffd7e6', '#fff6d8', '#a9d88a', '#ffd46e'];
  $('#pres-bits').innerHTML = Array.from({length: 18}, (_, i) => { const a = -Math.PI * (.06 + .88 * (i + .5) / 18), r = 62 + (i * 37) % 58; return `<i style="--x: ${Math.round(Math.cos(a) * r * 1.25)}px; --y: ${Math.round(Math.sin(a) * r)}px; --r: ${(i * 97) % 360}deg; background: ${cols[i % 5]}; animation-delay: ${(i % 4) * .03}s"></i>`; }).join('');
  $('#pres-kick').textContent = P.once ? `Only from ${prPlace(z)}` : `From ${prPlace(z)}`;
  $('#pres-title').textContent = d ? d.t : ITEMS[P.items[0][0]].plural;
  $('#pres-text').textContent = d ? d.about || (d.x ? 'For Christmas, and every Christmas after.' : 'From Felix’s shop. He helped with the wrapping.') : 'A basketful, fresh today.';
  const cell = (pic, t, s) => `<div class="pcell">${pic}<div><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div></div>`;
  $('#pres-also').innerHTML = cell(fitImg('coin', 26, 24), `${PR_COINS} coins`) + P.items.slice(d ? 0 : 1).map(([i, n, tree]) => cell(fitImg(ITEMS[i].icon, 28, 26), `${n > 1 ? n + ' ' : ''}${n > 1 ? lc(ITEMS[i].plural) : ITEMS[i].name}`, tree ? 'for the Everbloom' : '')).join('') +
    (d ? `<p>It’s in with your decorations. Tap the paintbrush ${d.at === 'in' ? 'in the cabin' : d.at === 'out' ? 'at the ranch' : 'at home'}.</p>` : '');
  $('#pres-ok').textContent = 'Lovely!';
  el.classList.add('open');
  if (sfxOn()) { rxSound('paper'); FX.jingle('present'); setTimeout(() => { if (PRS.open && sfxOn()) FX.sparkle({k: .8}); }, 320); }
}
function presShut() {
  if (!PRS.z || !PRS.open || G.t - PRS.t < .5) return;
  PRS.z = null; PRS.open = false;
  show('#pres', false);
  G.busy = false; G.calm = G.t + 1.5;
  for (let i = 0; i < 4; i++) hearts.push({x: witch.x - 8 + i * 5, y: witch.y - 58, t: G.t + i * .12});
}
const presTap = () => (PRS.open ? presShut() : presPull());
$('#pres').addEventListener('click', presTap);
const _tapWorldPR = tapWorld;
tapWorld = function (x, y) { if (PRS.z) { presTap(); return; } _tapWorldPR(x, y); };

// ------------------------------------------------------------------ the line under the three: what they're for
function prizeHtml(z) {
  if (!PR_KEEP[z] || !DC.j) return '';
  const left = littleLeft(z), owed = (leafS().box || []).includes(z), id = prNext(z);
  if (!left && !owed) return `<div class="prize done">${fitImg('parcel_s', 30, 30)}<div><b>Today’s present is open</b><small>New little things tomorrow.</small></div></div>`;
  if (!left) return `<div class="prize">${fitImg('parcel_s', 30, 30)}<div><b>Your present’s on its way!</b></div></div>`;
  return `<div class="prize">${id ? dcPic(id, 38) : fitImg('parcel_s', 34, 34)}<div><b>All ${NUM[littleList(z).length].toLowerCase()}, and there’s a present</b><small>${id ? `${DCP[id].t}, only from ${prPlace(z)}` : 'Something nice for you, and something for the Everbloom.'}</small></div></div>`;
}

// ------------------------------------------------------------------ the journal: all fourteen
const _upNextHtmlPR = upNextHtml;
upNextHtml = function () {
  if (!dmAwake() || !DC.j || !Object.keys(leafS().got).length) return _upNextHtmlPR();
  const html = _upNextHtmlPR(), at = html.indexOf('<button class="need tap how"'), cut = at < 0 ? html.length : at;             // above the two rows about how things work (asks.js)
  return html.slice(0, cut) + `<h4>Presents from the valley <small>${prCount()} of ${PR_ALL.length}</small></h4><div class="prgrid">` +
    PR_ALL.map(id => { const on = prHas(id); return `<button type="button" class="prs${on ? ' on' : ''}" data-prs="${id}" aria-label="${DCP[id].t}, from ${prPlace(DCP[id].won)}">${dcPic(id, 30)}</button>`; }).join('') +
    `</div><p class="prsay" id="prsay">Do all the little things in a place, and there’s a present from it.</p>` + html.slice(cut);
};
const _bindUpNextPR = bindUpNext;
bindUpNext = function () {
  _bindUpNextPR();
  $('#sheet-body').querySelectorAll('[data-prs]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.prs, z = DCP[id].won;
    $('#sheet-body').querySelectorAll('[data-prs]').forEach(q => q.classList.toggle('sel', q === b));
    $('#prsay').innerHTML = `<b>${DCP[id].t}.</b> ${prHas(id) ? `From ${prPlace(z)}. ${DCP[id].about}` : `Do all three little things ${z === 'mine' ? 'in' : z === 'cove' || z === 'lake' ? 'at' : z === 'ridge' || z === 'island' ? 'on' : 'in'} ${prPlace(z)}${PR_KEEP[z].indexOf(id) > prKept(z) ? ', on two different days' : ''}.`}`;
  }));
};

// ------------------------------------------------------------------ the map: a little parcel wherever one's to be had today
const prWaits = z => PR_KEEP[z] && dmAwake() && Object.keys(leafS().got).length > 0 && littleLeft(z) > 0;
const _mapHtmlPR = mapHtml;
mapHtml = function () {
  let html = _mapHtmlPR();
  MAP_PLACES.forEach((p, i) => { if (prWaits(p.zone) && !placeLock(p)) html = html.replace(new RegExp(`(<button[^>]*data-place="${i}"[^>]*>.*?)(</button>)`), `$1<img class="mgift" src="${icoURL('parcel_s')}" alt="A present to be had">$2`); });
  return html;
};
const _mapNotePR = mapNote;
mapNote = function (text) {
  _mapNotePR(text);
  if (/^You’re |^Tap a place/.test(text) && MAP_PLACES.some(p => prWaits(p.zone) && !placeLock(p))) $('#map-note').insertAdjacentHTML('beforeend', ` <span class="mleg"><img src="${icoURL('parcel_s')}" alt="A parcel"> means a present, for doing the little things there.</span>`);
};

// ------------------------------------------------------------------ what they do, once they're out
const prMid = p => [p.x, p.y - dcSize(p.i)[1] * .5];
const prOnce = k => { if (dcS()[k] === dayKey()) return false; dcS()[k] = dayKey(); persist(); return true; };
const PR_STARS = ['A shooting star! You wish for something. You’re not saying what.', 'There’s the Dormouse. Four stars, and a very small one for the tail.', 'The moon’s got a face, if you look at it sideways. It’s asleep.', 'So many of them. You stop counting at two hundred.'];
const _dcUsePR = dcUse;
dcUse = function (p) {
  const [x, y] = prMid(p);
  if (p.i === 'fairydoor') {
    dcFx('knock', {x, y});
    if (dcS().knock === dayKey()) { say(oneOf(['You knock. There’s a very small “busy!”', 'The light’s on, and somebody’s humming in there.', 'You bend right down and look in at the window. The curtain twitches.']), 3.2); return; }
    const [i, n] = [['daisy', 2], ['bluebell', 2], ['berries', 3], ['acorn', 2], ['mushroom', 1], ['clover', 1]][hashStr(dayKey() + 'knock') % 6];
    together(() => { prOnce('knock'); gain(i, n, x, p.y - 8, .5); });                                    // it's hers from the knock; the door takes a moment
    setTimeoutGame(() => {
      for (let k = 0; k < 8; k++) glimmers.push({x: x - 12 + k * 3.2, y: p.y - 4 - k % 3 * 5, t: 0, life: 1 + k % 3 * .3, vx: (k - 4) * 2, vy: -10 - k % 3 * 4, ph: k, c: k % 2 ? '#fff6d8' : '#ffd0e4'});
      dcFx('sparkle', {x, y});
      say(`You knock. The door’s open and shut before you can see, and on the step: ${n > 1 ? `${NUM[n].toLowerCase()} ${lc(ITEMS[i].plural)}` : `a ${lc(ITEMS[i].name)}`}.`, 4.2);
    }, .5);
    return;
  }
  if (p.i === 'skep') {
    if (!prOnce('hive')) { say(oneOf(['Hmm, say the bees. That’s all of today’s.', 'They’re in and out, in and out. There’s a queue.']), 3); return; }
    gain('honey', 1, x, y); dcFx('sparkle', {x, y});
    say('The bees have left you a pot of honey. They’d like the pot back.', 3.4);
    return;
  }
  if (p.i === 'cuckoo') {
    const o = props.find(q => q.dc === p), t = new Date(clockNow()), h = t.getHours() % 12 || 12, m = t.getMinutes(), f = p.f ? '_f' : '';
    const five = Math.round(m / 5) * 5, W = {5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five', 30: 'half'}, H12 = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
    const time = five === 0 || five === 60 ? `${H12[five ? h % 12 + 1 : h]} o’clock` : five <= 30 ? `${W[five]} past ${H12[h]}` : `${W[60 - five]} to ${H12[h % 12 + 1]}`;
    if (o) { const was = o.anim; o.anim = ['d_cuckoo3' + f]; setTimeoutGame(() => { o.anim = was; }, 2.2); }
    if (sfxOn() && FX.bird && FX.bird.cuckoo) FX.bird.cuckoo({x, y});
    say(`Cuckoo! It’s ${time}${five === m ? '' : ', near enough'}.`, 3.2);
    return;
  }
  if (p.i === 'telescope') { say(night() ? oneOf(PR_STARS) : oneOf(['There’s nothing up there but blue. Try it after dark.', 'You can see all the way to the lighthouse. Somebody’s waving.', 'A very close look at a very surprised pigeon.']), 3.6); return; }
  if (p.i === 'crystals') {
    if (sfxOn()) [76, 79, 83, 88].forEach((n, i) => setTimeout(() => { if (sfxOn()) FX.chime({note: n, k: .5}); }, i * 150));
    for (let k = 0; k < 8; k++) glimmers.push({x: x - 12 + k * 3.4, y: p.y - 8 - k % 4 * 6, t: 0, life: 1.2, vx: 0, vy: -8, ph: k, c: ['#f0dcff', '#ffd6ee', '#cdf6f6'][k % 3]});
    say(oneOf(['You tap one, and they all hum. It goes right up your arm.', 'Four notes, and then a fifth you feel more than hear.']), 3.2);
    return;
  }
  _dcUsePR(p);
};
