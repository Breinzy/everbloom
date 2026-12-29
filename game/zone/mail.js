// ------------------------------------------------------------------ the mailbox, by the farmhouse door
// A periwinkle mailbox with a pink flag, on the grass beside the porch steps.
// Letters come in the morning: on a new game Nora's letter is waiting, with all
// she knows about Hazel's animals and June's seeds to start the garden, and
// later the neighbours write when news of a rescue reaches town: Nora for the
// fox kit, Felix for the bunny, June for the hedgehog, Basil for the fawn, Nora
// again for the owl, Ada for the red panda, Rosie for the otter pup, Pearl for
// Dragon, and Nora once more for the white stag (that letter is in stag.js). Nora's
// goat kid and the lost dogs get their thanks in person. The flag is up while there's
// something in it; tap the mailbox, read the letter, and whatever came with it goes
// into the bag.
// Loaded after cabin.js, farm.js and upnext.js; shares the page's globals.

const MAIL = {
  welcome: {from: 'Nora', icon: 'seed_radish',
    text: 'Good morning, and welcome home!\n\nThose little eyes last night? One of Hazel’s animals, I’d bet. They went all over the valley when she left, and they’re still out there, ' +
          'waiting for somebody to come and find them.\n\nSeeds from June at the flower cart!',
    ps: 'P.S. Hazel used to say the dormouse in the old stump knew who needed help before anybody did. If he’s ever awake, do listen to him.',
    gifts: {seed_radish: 3, seed_carrot: 3}},
  fox: {from: 'Nora', icon: 'honey', after: () => rescued('fox'),
    text: 'You found Hazel’s fox kit! Theo saw it asleep at your ranch, and now the whole of Bramblebrook knows. You’ve made a little boy very happy, and a vet too.\n\n' +
          'The brambles on the south lane are gone, so come down any time you like. The clinic is just off the square.\n\n' +
          'Here’s some honey from the hives behind the clinic. Hazel’s bees, once upon a time.',
    gifts: {honey: 2}},
  bunny: {from: 'Felix', icon: 'coin', after: () => rescued('bunny'),
    text: 'Dear customer,\n\nFelix here, of the General Store & Post. Heard you got that bunny out of the old berry cage in Clover Meadow. ' +
          'The whole town’s talking about it. Well, I am.\n\nEnclosed: a neighbour’s discount. Spend it at Felix’s, obviously.',
    ps: 'P.S. Don’t tell Theo. He’ll want one too.',
    gifts: {coins: 60}},
  hedgehog: {from: 'June', icon: 'seed_lavender', after: () => rescued('hedgehog'),
    text: 'I heard the hedgehog found its way to your ranch! They eat the slugs, you know. Hazel’s garden never had a single nibbled leaf.\n\n' +
          'Here are some lavender seeds. The bees go silly for it, and so does everyone else.',
    ps: 'P.S. If it snores, that’s normal. I looked it up.',
    gifts: {seed_lavender: 3}},
  fawn: {from: 'Basil', icon: 'coin', after: () => rescued('fawn'),
    text: 'Basil here, the painter. I was out at Lakeside trying to paint the mist, and there you were in the reeds, playing hide-and-seek with a fawn!\n\n' +
          'I painted it from memory, and a visitor bought it before it was dry. Half of that is yours, I think.',
    ps: 'P.S. I gave the fawn slightly bigger ears. Artistic licence.',
    gifts: {coins: 60}},
  owl: {from: 'Nora', icon: 'seed_moonbloom', after: () => rescued('owl'),
    text: 'Nora here. Felix says he saw an owl fly over the store last night, low and sure, heading for Everbloom Ranch. I knew it was yours.\n\n' +
          'You wrapped that wing just right: you’ll have other wings to mend, I’m sure. Here are some moonbloom seeds. They open at night, same as owls.',
    ps: 'P.S. You sang it a song of your own and never once fussed it. Hazel would have been proud. I am.',
    gifts: {seed_moonbloom: 2}},
  redpanda: {from: 'Ada', icon: 'apple', after: () => rescued('redpanda'),
    text: 'Ada here, Theo’s mum. He came home with pine needles in his hair, talking about a red panda that came all the way down off Mistpine with you. He hasn’t stopped since.\n\n' +
          'Some apples for it, from the trees in town. Theo swears red pandas love fruit. He also swears they can fly, so.',
    ps: 'P.S. If it ever wants a bigger tree house, you know where the workshop is.',
    gifts: {apple: 3}},
  otter: {from: 'Rosie', icon: 'minnow', after: () => rescued('otter'),
    text: 'Bram came in for his loaf this morning and told the whole queue about your otter pup. Twice. He did the little squeak it makes and everything.\n\n' +
          'I’ve never seen him smile so much. He asked me to send these on, for its supper.',
    ps: 'P.S. They’re wrapped. Mostly.',
    gifts: {minnow: 3}},
  dragon: {from: 'Pearl', icon: 'honey', after: () => !!(save.brook && save.brook.pup === 'home' && save.brook.named),
    text: 'Pearl here, Theo’s gran. Thank you for Dragon. Theo says you found him under the bridge. Dragon says nothing at all, but he follows that boy everywhere, so I think he agrees.\n\n' +
          'Once Theo’s jumper is done I’m starting a smaller one, with a hole for a tail. Here’s a little honey for your tea, from the jar I hide from Theo.',
    ps: 'P.S. Ada pretends she doesn’t like him. She does.',
    gifts: {honey: 2}},
};
const MAIL_BEFORE = ['welcome', 'fox', 'bunny'];      // the letters a save could already know about
const MB = {x: 254, base: 216};                       // the mailbox's left edge and the foot of its post: left of the porch steps
const mbAt = () => [MB.x + 9, MB.base - 12];
let mailImg = null;
artSheet('mailbox', ['mail/mailbox.png'], i => { mailImg = i; });

function mailOf() {
  if (!save.mail) {
    const m = save.mail = {box: ['welcome'], read: [], due: {}, known: Object.keys(MAIL)};
    for (const [id, L] of Object.entries(MAIL)) if (L.after && L.after()) m.read.push(id);   // a game from before: old news
    return m;
  }
  const m = save.mail;
  if (!m.known || m.known.length < Object.keys(MAIL).length) {      // letters new since this game began: news it already had is old news
    m.known = m.known || MAIL_BEFORE.slice();
    for (const [id, L] of Object.entries(MAIL)) {
      if (m.known.includes(id)) continue;
      m.known.push(id);
      if (L.after && L.after() && !m.box.includes(id) && !m.read.includes(id) && !(id in m.due)) m.read.push(id);
    }
  }
  return m;
}
const mailWaiting = () => !!(save && mailOf().box.length);

// news reaches town, and a letter comes the next morning
let mailCheck = 0;
function mailTick(dt) {
  if (!save || G.intro) return;
  if ((mailCheck -= dt) <= 0) {
    mailCheck = 1;
    const m = mailOf(), today = storyKey();
    for (const [id, L] of Object.entries(MAIL))
      if (L.after && !m.box.includes(id) && !m.read.includes(id) && !(id in m.due) && L.after()) { m.due[id] = today; persist(); }
    for (const id of Object.keys(m.due)) if (m.due[id] !== today) { delete m.due[id]; m.box.push(id); persist(); }
  }
  if (G.zone !== 'home' || !mailWaiting()) return;
  const m = mailOf();
  if (m.noticed !== m.box[0] && dmAwake() && (resting() || !callNext()) && !LEAF.run && !LEAF.fall && !modal() && !uiOn('#title') && !uiOn('#tip') && !uiOn('#bubble') && G.t - (G.enteredAt || 0) > 1.4 && Math.hypot(witch.x - MB.x, witch.y - MB.base) < 260) {
    m.noticed = m.box[0]; persist();
    bubble('Oh! The flag’s up on the mailbox.', witch.x, witch.y - 60, 3);
  }
  if (Math.random() < dt * 1.6)                        // a little sparkle by the flag
    glimmers.push({x: MB.x + 13 + Math.random() * 4, y: MB.base - 27 + Math.random() * 3, t: 0, life: .9 + Math.random() * .5,
                   vx: (Math.random() - .5) * 6, vy: -8, ph: Math.random() * 6, c: Math.random() < .5 ? '#ffd6e4' : '#fff6d8'});
}

function drawMailbox() {
  const x = q(MB.x), y = q(MB.base - 23);
  ctx.fillStyle = 'rgba(60,30,40,.2)';
  ctx.fillRect(x + 5, q(MB.base) + 1, 8, 1); ctx.fillRect(x + 7, q(MB.base) + 2, 4, 1);
  ctx.drawImage(mailImg, mailWaiting() ? 18 : 0, 0, 18, 24, x, y, 18, 24);
}

function openMail() {
  const m = mailOf(), id = m.box[0];
  if (!id) { bubble(['Nothing today. Just a snail.', 'Empty. Felix brings the post in the mornings.', 'Nothing yet.'][Math.floor(Math.random() * 3)], witch.x, witch.y - 60, 2.6); return; }
  const L = MAIL[id];
  // what came with it, on one line
  const g = Object.entries(L.gifts || {}), coin = g.some(([item]) => item === 'coins');
  const gifts = g.length ? `<div class="need"><span class="ics">${g.map(([item]) => img(item === 'coins' ? 'coin' : ITEMS[item].icon, .6)).join('')}</span>` +
    `<div style="flex: 1">${listAnd(g.map(([item, n]) => item === 'coins' ? `${n} coins` : `${n} ${lc(itemName(item, n))}`))}` +
    `<small>${coin && g.length === 1 ? 'Into your purse.' : 'Into your bag.'}</small></div></div>` : L.wear ? `<div class="need"><span class="ics">${L.wear.map(id => wearImg(id, 30, 26)).join('')}</span>` +
    `<div style="flex: 1">${cap(listAnd(L.wear.map(id => 'a ' + lc(wearName(id)))))}, for any of the animals.${L.fit ? `<small>And ${lc(fitName(L.fit))}, for you.</small>` : ''}</div>${L.fit ? herPic(L.fit) : ''}</div>` : '';
  $('#gift .kicker').textContent = 'In the mailbox';
  $('#gift-icon').innerHTML = fitImg('mail', 60, 50);
  $('#gift-title').textContent = `A letter from ${L.from}`;
  $('#gift-text').textContent = '';
  $('#gift-list').innerHTML = `<div class="letter">${L.text}${L.ps ? `<div class="ps">${L.ps}</div>` : ''}<div class="sig">${L.from}</div></div>${gifts}`;
  $('#gift-ok').textContent = 'Thank you!';
  $('#gift').classList.add('low', 'mail');
  G.giftNC = 'mail'; G.mailCard = id;
  show('#gift', true);
}
$('#gift-ok').addEventListener('click', () => {
  const id = G.mailCard;
  if (!id) return;
  G.mailCard = null;
  $('#gift').classList.remove('mail');
  const m = mailOf(), L = MAIL[id], [wx, wy] = mbAt();
  m.box = m.box.filter(x => x !== id);
  if (!m.read.includes(id)) m.read.push(id);
  for (const [item, n] of Object.entries(L.gifts || {})) item === 'coins' ? coins(n, wx, wy) : gain(item, n, wx, wy);
  for (const id of L.wear || []) dressGet(id);
  if (L.fit) fitGet(L.fit);
  persist();
  if (m.box.length) setTimeoutGame(openMail, 1.4);
});

// ------------------------------------------------------------------ hooks: drawn with the car, solid like it, tapped before the garden
const _cabinItemsMail = cabinItems;
cabinItems = function (items) {
  _cabinItemsMail(items);
  if (G.zone === 'home' && mailImg) items.push([MB.base, drawMailbox]);
};
const _cabinTickMail = cabinTick;
cabinTick = function (dt) { _cabinTickMail(dt); mailTick(dt); };
const _parkCarMail = parkCar;
parkCar = function (zs) {
  _parkCarMail(zs);
  for (let gy = 0; gy < zs.GH; gy++) for (let gx = 0; gx < zs.GW; gx++) {
    const x = (gx + .5) * zs.C, y = (gy + .5) * zs.C;
    if (x >= MB.x + 5 && x <= MB.x + 13 && y >= MB.base - 4 && y <= MB.base + 1) zs.solid[gy * zs.GW + gx] = 1;
  }
};
const _farmTapMail = farmTap;
farmTap = function (x, y) {
  if (G.zone === 'home' && x >= MB.x - 3 && x <= MB.x + 21 && y >= MB.base - 30 && y <= MB.base + 3) {
    const [sx, sy] = nearestFree(MB.x + 9, MB.base + 8);
    walkTo(sx, sy, () => { witch.dir = 'up'; setTimeoutGame(openMail, .2); });
    return true;
  }
  return _farmTapMail(x, y);
};

// the journal's Up next: the mail comes first
const _readyIdeasMail = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasMail();
  if (mailWaiting()) out.unshift({key: 'mail', icon: 'mail', text: 'Something in the mailbox', zone: 'home', at: mbAt(),
    plain: 'The flag is up on the mailbox, by the farmhouse steps. Tap it to see what came.'});
  return out;
};
const _nxAllMail = nxAll;
nxAll = function () {
  const all = _nxAllMail(), i = all.findIndex(o => o.key === 'mail');
  if (i > 0) all.unshift(all.splice(i, 1)[0]);
  return all;
};
TIPS.splice(1, 0, {key: 'mail', text: 'Mail! Tap the mailbox', at: () => [MB.x + 9, MB.base - 30],
                   when: () => Z.id === 'home' && mailWaiting() && idleFor(1.5), done: () => !mailWaiting(), secs: 9});
