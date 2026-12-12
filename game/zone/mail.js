// ------------------------------------------------------------------ the mailbox, by the lane at home
// A periwinkle mailbox with a pink flag, across the lane from the house path.
// Letters come in the morning: on a new game June's welcome (with the seeds to
// start the garden) is waiting, and later the neighbours write when news of a
// rescue reaches town. The flag is up while there's something in it; tap the
// mailbox, read the letter, and whatever came with it goes into the bag.
// Loaded after cabin.js, farm.js and upnext.js; shares the page's globals.

const MAIL = {
  welcome: {from: 'June', icon: 'seed_radish',
    text: 'Hello, neighbour!\n\nI’m June, I keep the flower cart in Bramblebrook. Nora told me someone kind was staying up at Everbloom Ranch, ' +
          'and I couldn’t wait to say hello.\n\nHere are a few seeds from my glasshouse, so the garden has something growing while you’re here. Radishes are quick, ' +
          'and carrots are a bunny’s favourite.\n\nCome and find me in town once the lane is clear. I’ll be the one talking to the daisies.',
    ps: 'P.S. Hazel’s strawberry patch is still growing by your house! She used to bake honey-berry tarts for the foxes in Whisperwood.',
    gifts: {seed_radish: 3, seed_carrot: 3}},
  fox: {from: 'Nora', icon: 'honey', after: () => rescued('fox'),
    text: 'Theo says he saw a fox kit at your ranch, and now the whole of Bramblebrook knows. You’ve made a little boy very happy, and a vet too.\n\n' +
          'The brambles on the south lane are gone, so come down and see us! The clinic is just off the square.\n\n' +
          'Here’s some honey from the hives behind the clinic. Hazel’s bees, once upon a time.',
    gifts: {honey: 2}},
  bunny: {from: 'Felix', icon: 'coin', after: () => rescued('bunny'),
    text: 'Dear customer,\n\nFelix here, of the General Store & Post. Heard you got that bunny out of the netting in Clover Meadow. ' +
          'The whole town’s talking about it. Well, I am.\n\nEnclosed: a neighbour’s discount. Spend it at Felix’s, obviously.',
    ps: 'P.S. Don’t tell Theo. He’ll want one too.',
    gifts: {coins: 60}},
};
const MB = {x: 498, base: 207};                       // the mailbox's left edge and the foot of its post
const mbAt = () => [MB.x + 9, MB.base - 12];
let mailImg = null;
loadImage('mail/mailbox.png').then(i => { mailImg = i; }).catch(e => console.error(e));

function mailOf() {
  if (save.mail) return save.mail;
  const m = save.mail = {box: ['welcome'], read: [], due: {}};
  for (const [id, L] of Object.entries(MAIL)) if (L.after && L.after()) m.read.push(id);   // a game from before: old news
  return m;
}
const mailWaiting = () => !!(save && mailOf().box.length);

// news reaches town, and a letter comes the next morning
let mailCheck = 0;
function mailTick(dt) {
  if (!save || G.intro) return;
  if ((mailCheck -= dt) <= 0) {
    mailCheck = 1;
    const m = mailOf(), today = dayKey();
    for (const [id, L] of Object.entries(MAIL))
      if (L.after && !m.box.includes(id) && !m.read.includes(id) && !(id in m.due) && L.after()) { m.due[id] = today; persist(); }
    for (const id of Object.keys(m.due)) if (m.due[id] !== today) { delete m.due[id]; m.box.push(id); persist(); }
  }
  if (G.zone !== 'home' || !mailWaiting()) return;
  const m = mailOf();
  if (m.noticed !== m.box[0] && !modal() && G.t - (G.enteredAt || 0) > 1.4 && Math.hypot(witch.x - MB.x, witch.y - MB.base) < 260) {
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
    `<small>${coin && g.length === 1 ? 'Into your purse.' : 'Into your bag.'}</small></div></div>` : '';
  $('#gift .kicker').textContent = 'IN THE MAILBOX';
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
  if (zs.mailbox) return;
  zs.mailbox = true;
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
    plain: 'The flag is up on the mailbox, across the lane from the house. Tap it to see what came.'});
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
