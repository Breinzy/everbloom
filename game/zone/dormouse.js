'use strict';
// Hazel's dormouse, who lives in the Everbloom. On a new game he's curled up
// asleep in the old stump's roots, as he has been for forty years. The first
// time she comes home with a rescued friend, he wakes, and she gives him a
// name. He knows what the tree needs to grow, and tucks her bundles into its
// roots (bundles.js). He never follows her; he stays by the tree, in a leaf
// nest and later behind his own little door in the roots. Tap him for a gentle
// tip about what to do next (and "Show me", when it's here at the ranch: he
// scurries there and waits), or for the day's swap: a treat he's craving for
// something from Hazel's old things, hoarded under the roots. When the tree is
// full grown he gives her the tin Hazel left in the hollow. Loaded after
// ranch.js; shares the page's globals.

// ------------------------------------------------------------------ Hazel's keepsakes, one every other swap
const DM_KEEPS = {
  photo: {name: 'A faded photo', note: 'Young Hazel under the Everbloom, grinning, with a fox kit asleep in her lap. On the back, in pencil: "Our very first."',
          line: 'That\'s Hazel! And that\'s the very first fox. Doesn\'t she look happy?'},
  bell: {name: 'Hazel\'s supper bell', note: 'A little brass bell on a pink ribbon. She rang it every evening, and every animal on the ranch came running.',
         line: 'Ring it at suppertime. Go on. Oh, I\'ve missed that sound.'},
  recipe: {name: 'A recipe card', note: 'Hazel\'s honey-berry tart, in loopy handwriting, with a sticky thumbprint in the corner.',
           line: 'She always licked the spoon. Always. Hence the thumbprint.'},
  blossom: {name: 'A pressed blossom', note: 'An Everbloom flower, pressed flat in a book a long time ago. It still smells faintly sweet.',
            line: 'She pressed one every spring. I saved the best.'},
  bowl: {name: 'A painted bowl', note: 'A dented feeding bowl with little pink flowers painted round it. "Always a full bowl," Hazel used to say.',
         line: 'That dent? A goat. We don\'t talk about the goat.'},
  rosette: {name: 'A prize rosette', note: 'First prize, Best Pumpkin, Bramblebrook Fair. It was a very big pumpkin.',
            line: 'She talked about that pumpkin for a whole year. A whole year!'},
};
const DM_ORDER = Object.keys(DM_KEEPS);
for (const [k, v] of Object.entries(DM_KEEPS)) ITEMS['ks_' + k] = {name: v.name, plural: v.name, kind: 'keep', icon: 'ks_' + k, note: v.note};
const DM_NAMES = ['Nutmeg', 'Biscuit', 'Toffee', 'Conker', 'Mochi'];
const DM_DOOR = [485, 459];

const dmOf = () => save.dm || (save.dm = {awake: false, name: null, n: 0, keeps: [], trade: null});
const dmName = () => dmOf().name || 'Dormouse';
const dmAwake = () => !!(save && dmOf().awake);
const dmBed = () => { const h = new Date(clockNow()).getHours(); return h >= 21 || h < 6; };      // his bedtime: later than the lamps
// where he lives as the tree grows: curled in the stump's roots, then a leaf nest, then beside his door
function dmHome() {
  const n = save && save.bloom ? bloomOf().shown : 0;
  if (n >= 4) return {x: 517, base: 473, door: true, bed: [517, 474]};
  if (n >= 1) return {x: 523, base: 474, nest: [509, 474], bed: [509, 474]};
  return {x: 507, base: 474, bed: [507, 474]};
}
// he's tucked up inside, behind his door, at night once he has one
const dmInside = () => dmAwake() && dmBed() && dmHome().door && dm.mode === 'home' && !G.dmCard;
const dm = {x: 0, y: 0, path: [], dir: 'down', flip: false, mode: 'home', until: 0};

const _ranchSaveDm = ranchSave;
ranchSave = function () { _ranchSaveDm(); dmOf(); };

// ------------------------------------------------------------------ drawing
function dmItems(items, t) {
  if (Z.id !== 'home' || !save || !Z.everbloom) return;
  const H = dmHome(), n = bloomOf().shown;
  if (H.door) items.push([470.3, () => sprite('dm_door', DM_DOOR[0], DM_DOOR[1])]);
  if (H.nest) items.push([H.nest[1] - 1.5, () => sprite('dm_nest', H.nest[0] - 11, H.nest[1] - 7)]);
  if (dm.mode === 'home') { dm.x = H.x; dm.y = H.base; }
  if (dmInside()) return;
  const sc = G.dmScene, blink = (t % 4.1) < .14;
  const asleep = !dmAwake() && !(sc && sc.yawn) || (dmAwake() && dmBed() && dm.mode === 'home' && !G.dmCard);
  if (asleep) {
    const stir = sc && G.t > sc.at + 1.4;                   // waking: a wriggle before he sits up
    const out = stir ? Math.floor(G.t * 7) % 2 : Math.floor(t / 1.3) % 2;
    const [bx, bb] = H.bed;
    items.push([bb - 1, () => {
      sprite(out ? 'dm_curl_out' : 'dm_curl', Math.round(bx - 9), bb - 13);
      if (stir) return;
      for (let i = 0; i < 2; i++) {                          // little z's drifting up
        const k = ((t + i * 1.6) % 3.2) / 3.2;
        sprite('dm_z', Math.round(bx + 4 + k * 8 + Math.sin(k * 6) * 1.5), Math.round(bb - 17 - k * 16), k < .7 ? 1 : (1 - k) / .3);
      }
    }]);
    return;
  }
  if (dm.mode === 'go' || dm.mode === 'back') {
    const f = Math.floor(t / .09) % 2;
    items.push([dm.y, () => feetFlip('dm_run' + f, dm.x, dm.y, !dm.flip)]);
    return;
  }
  let mood = blink ? 'closed' : 'open';
  if (sc && !sc.awake) mood = 'yawn';
  else if (G.dmCard) mood = dmBed() ? (Math.floor(t / .9) % 3 ? 'closed' : 'yawn') : G.dmTalk > G.t && Math.floor(t / .14) % 2 ? 'talk' : G.dmFace || 'open';
  else if ((G.dmJoy || 0) > G.t) mood = 'joy';
  const hop = (G.dmJoy || 0) > G.t ? Math.round(Math.abs(Math.sin((G.dmJoy - G.t) * 9)) * 2) : 0;
  const flip = dm.mode === 'wait' ? witch.x < dm.x : false;
  items.push([dm.y, () => {
    feetFlip('dm_' + mood, dm.x + (flip ? -3 : 3), dm.y - hop, flip);
    if (dm.mode === 'wait' && G.t < dm.bang) drawBang(Math.round(dm.x), Math.round(dm.y - 30));
  }]);
}
const _ranchItemsDm = ranchItems;
ranchItems = function (items, t) { _ranchItemsDm(items, t); dmItems(items, t); };
// his window glows at night, once he has a door
const _bloomPropDm = bloomProp;
bloomProp = function (Zh, n) {
  const p = _bloomPropDm(Zh, n), h = Zh.everbloom.stages[n].hollow;
  if (n >= 4 && h) p.glow = (p.glow || []).concat([[h[0], h[1] + 1, 12, .5], [h[0], h[1], 2.5, .9]]);
  return p;
};

// ------------------------------------------------------------------ moving: home, out to show her something, and back
function dmTick(dt) {
  if (G.dmCard) {                                           // his face in the card moves as he talks
    const f = G.dmTalk > G.t && G.dmFace !== 'yawn' && Math.floor(G.t / .14) % 2 ? 'talk' : G.dmFace;
    if (f !== G.dmShown) { $('#dm-face').src = `icons/dm_${f}.png`; G.dmShown = f; }
  }
  if (!save || !zones.home) return;
  if (G.zone !== 'home') { dm.mode = 'home'; dm.path = []; G.dmScene = null; return; }
  if (!Z.everbloom) return;
  if (!dmAwake()) { dmMaybeWake(); return; }
  if (dm.mode === 'go' || dm.mode === 'back') {
    step(dm, dt, 88);
    if (dm.mode === 'go' && G.dmCam) G.camFocus = [dm.x, dm.y - 12];
    if (!dm.path.length) {
      if (dm.mode === 'back') { dm.mode = 'home'; return; }
      dm.mode = 'wait'; dm.until = G.t + 9; dm.bang = G.t + 2.4;
      G.dmJoy = G.t + .8;
      setTimeoutGame(() => { if (G.dmCam) { G.dmCam = false; G.camFocus = null; } }, 1.6);
    }
  } else if (dm.mode === 'wait' && G.t > dm.until && !G.dmCard) dmGoHome();
}
const _ranchTickDm = ranchTick;
ranchTick = function (dt) { _ranchTickDm(dt); dmTick(dt); };
function dmGo(to) {
  const dest = nearestFree(to[0], to[1]) || to;
  const path = findPath([dm.x, dm.y], dest);
  if (!path) { say(`${dmName()} squeaks and points. Over there!`); return; }
  dm.path = path; dm.mode = 'go';
  G.dmCam = true;
}
function dmGoHome() {
  const H = dmHome();
  dm.path = findPath([dm.x, dm.y], [H.x, H.base]) || [[H.x, H.base]];
  dm.mode = 'back';
}

// ------------------------------------------------------------------ waking up, the first time she brings a friend home
function dmMaybeWake() {
  const b = bloomOf();
  if (G.dmScene || !save.rescued.includes('fox') || b.shown < b.stage || dmBed() || modal() || uiOn('#toast') || G.revealNext || G.camFocus || G.bloomFx ||
      G.t < (G.calm || 0) || G.fade || G.intro) return;
  const H = dmHome();
  G.dmScene = {at: G.t};
  G.busy = true;
  G.camFocus = [H.x - 14, H.base - 24];
  const st = dmStand();
  walkTo(st[0], st[1], () => faceToward(witch, H.x - witch.x, H.base - 8 - witch.y));
  setTimeoutGame(() => { if (G.dmScene) G.dmScene.yawn = G.t; }, 2.6);
  setTimeoutGame(() => {
    if (!G.dmScene) return;
    G.dmScene.awake = G.t; G.dmJoy = G.t + .7;
    hearts.push({x: H.x, y: H.base - 26, t: G.t});
  }, 4.4);
  setTimeoutGame(() => dmIntro(0), 5.4);
}
const DM_INTRO = [
  ['yawn', 'Yaaawn… Oh! Hello. Is it spring already?'],
  ['open', 'I\'m a dormouse. Hazel\'s dormouse, really. When the animals went away and the tree went quiet, I curled up in its roots to wait.'],
  ['joy', 'Dormice sleep all winter, you know. Mine just went on rather a long time.'],
  ['joy', 'But then I heard a little fox, yipping, right here at the ranch. Somebody\'s come home at last! That\'s you, isn\'t it?'],
  ['open', 'Hazel had a name for me, but I\'ve slept so long I\'ve forgotten it. Would you give me a new one?'],
];
function dmIntro(i) {
  const [face, line] = DM_INTRO[i];
  if (i < DM_INTRO.length - 1) { dmCard({face, line, btns: [{label: 'Next', on: () => dmIntro(i + 1)}], intro: true}); return; }
  const chips = DM_NAMES.map(n => `<button class="chip" data-name="${n}">${n}</button>`).join('');
  dmCard({face, line, intro: true,
          extra: `<div class="namebox"><input id="dm-input" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="His name"><div class="chips">${chips}</div></div>`,
          btns: [{label: 'That\'s his name', on: dmNamed}]});
  $('#dm-extra').querySelectorAll('[data-name]').forEach(el => el.addEventListener('click', () => { $('#dm-input').value = el.dataset.name; }));
}
function dmNamed() {
  const v = ($('#dm-input').value || '').trim().replace(/\s+/g, ' ').slice(0, 12);
  if (!v) { $('#dm-input').focus(); $('#dm-input').placeholder = 'Tap a name, or type one'; return; }
  const d = dmOf();
  d.name = v[0].toUpperCase() + v.slice(1);
  $('#dm-input').blur();
  persist();
  G.dmJoy = G.t + 1.4;
  hearts.push({x: dm.x - 4, y: dm.y - 26, t: G.t}); hearts.push({x: dm.x + 4, y: dm.y - 30, t: G.t + .2});
  $('#dm-name').textContent = d.name;
  const next = (face, line, label, on) => dmCard({face, line, intro: true, btns: [{label, on}]});
  next('joy', `${d.name}! Oh, I like that very much.`, 'Next', () =>
    next('open', `Now. ${bloomOf().shown ? 'This is the Everbloom, and it\'s only just waking up.' : 'This old stump is the Everbloom, and it isn\'t gone, only sleeping.'} Hazel used to bring it a little of everything the valley gives, and it grew and grew.`, 'Next', () =>
      next('talk', 'Bring me what it needs, and I\'ll tuck it into the roots for you. Tap the tree any time to see what that is.', 'Next', () =>
        next('open', 'And I\'ll be right here. Ask me for a tip whenever you like. Oh, and bring me a treat now and then: I\'ve a stash of Hazel\'s old things to swap.', 'See you soon!', dmWoken))));
}
function dmWoken() {
  const d = dmOf();
  d.awake = dayKey();
  persist();
  dmClose();
  G.dmScene = null; G.camFocus = null;
  setTimeoutGame(() => toast(`${d.name} lives in the Everbloom`, 'Tap the tree to see what it needs. Tap him for a tip or a swap.', 'dm_joy'), .5);
}

// ------------------------------------------------------------------ his card
function dmCard({face = 'open', line, extra = '', btns, intro}) {
  $('#dm-face').src = `icons/dm_${face}.png`; G.dmShown = face;
  $('#dm-name').textContent = dmOf().name || 'A dormouse';
  $('#dm-job').textContent = dmOf().name ? 'LIVES IN THE EVERBLOOM' : 'HAZEL\'S DORMOUSE';
  $('#dm-line').textContent = line;
  $('#dm-extra').innerHTML = extra;
  const row = $('#dm-btns');
  row.innerHTML = btns.map((b, i) => `<button class="btn${b.ghost ? ' ghost' : ''}" data-i="${i}"${b.off ? ' disabled' : ''}>${b.label}</button>`).join('');
  row.querySelectorAll('button').forEach(el => el.addEventListener('click', () => btns[+el.dataset.i].on()));
  G.dmFace = face === 'talk' ? 'open' : face;
  G.dmTalk = G.t + Math.min(2.2, .5 + line.length * .02);
  G.dmIntro = !!intro;
  G.dmCard = true; G.busy = true;
  show('#toast', false); show('#bubble', false);
  show('#dm', true);
}
function dmClose() {
  if (!G.dmCard) return;
  show('#dm', false);
  G.dmCard = false; G.dmIntro = false; G.busy = false;
  if (dm.mode === 'wait') dm.until = Math.min(dm.until, G.t + 1.5);
}
const _tapWorldDm = tapWorld;
tapWorld = function (x, y) {
  if (G.dmCard) { if (!G.dmIntro) dmClose(); return; }
  _tapWorldDm(x, y);
};
const DM_HI = {
  morning: ['Morning! The dew\'s still on the clover.', 'Good morning! I\'ve been up for ages. Well, minutes.', 'Morning! The bees are already busy.'],
  day: ['Hello again! Lovely day for it.', 'Oh, hello! I was just counting petals.', 'Hello! Everyone seems very happy today.'],
  evening: ['Evening! The lanterns will be on soon.', 'Hello! Nearly my bedtime. Nearly.', 'Evening. The sky\'s going all pink.'],
  night: ['Mmh? Oh, it\'s you… yaaawn… what is it?', 'Zzz… oh! Hello. I was dreaming about hazelnuts.'],
};
function dmGreet() {
  const h = new Date(clockNow()).getHours(), d = dmOf();
  const set = dmBed() ? DM_HI.night : h < 11 ? DM_HI.morning : h < 17 ? DM_HI.day : DM_HI.evening;
  G.dmHi = (G.dmHi || 0) + 1;
  return set[(dayNum() + G.dmHi + d.n) % set.length];
}
function dmTalk() {
  if (bloomOf().shown === 5 && !bloomOf().letter) { dmTin(); return; }
  const t = dmTrade();
  dmCard({face: dmBed() ? 'yawn' : 'joy', line: dmGreet(), extra: dmTradeHtml(), btns: dmBtns(t)});
}
function dmBtns(t, tip) {
  const [item, n] = t.want, can = !t.done && countOf(item) >= n;
  const b = [{label: 'Bye!', ghost: true, on: dmClose}, {label: t.done ? 'Swapped' : 'Swap', off: !can, on: dmSwap}];
  if (tip && tip.at) b.push({label: 'Show me', on: () => { dmClose(); dmGo(tip.at); }});
  else b.push({label: tip ? 'Another tip' : 'Any tips?', on: dmTip});
  return b;
}

// ------------------------------------------------------------------ tips: one gentle nudge at a time, the most pressing first
function dmTip() {
  const list = dmHints(), i = G.dmTipN = (G.dmTipN || 0) + 1, tip = list[(i - 1) % list.length];
  dmCard({face: 'talk', line: tip.text, extra: '', btns: dmBtns(dmTrade(), tip)});
}
const DM_DREAM = {glade: 'ferns and a shady log', pond: 'water to splash about in', pups: 'room to run and something to dig',
                  paddock: 'sweet grass and a good fence', frost: 'snow, of all things', sunny: 'warm sand and sunshine'};
function dmHints() {
  const out = [], tip = (text, at) => out.push({text, at: at || null});
  const today = dayKey(), lower = s => s.toLowerCase();
  // someone new, waiting to be won over
  for (const w of save.ncOrder) {
    const n = save.nc[w], N = NC[w], s = slotOf(w);
    if (!s || n.stage === 'home') continue;
    const hab = lower(HAB[N.kind].name);
    if (n.stage === 'tracks') tip(`Little tracks in your ${hab}! Someone came sniffing round last night. I bet they'll be back tomorrow.`, [s.x, s.base]);
    else {
      const [item, k] = N.want, got = countOf(item) >= k;
      tip(got ? `There's a shy ${lower(N.name)} in your ${hab}, and you've got just what it's hoping for. Go and say hello!`
              : `There's a shy ${lower(N.name)} in your ${hab}. I think ${k > 1 ? `${k} ${lower(itemName(item, k))}` : `some ${lower(itemName(item, 1))}`} might win it over.`, [s.x, s.base]);
    }
  }
  const v = visitorToday();
  if (v && !v.leaving) tip('Psst. Someone\'s peeking out of the woods today. Go and look, quietly!', [v.x, v.y]);
  // the friends, the garden
  const lonely = ranchFriends().find(k => trustOf(k).pet !== today);
  if (lonely) tip(`The ${lower(friendName(lonely))} hasn't had a cuddle yet today.`, whereIs(lonely));
  const hungry = ranchFriends().find(k => trustOf(k).fed !== today);
  if (hungry && hungry !== lonely) tip(`I think the ${lower(friendName(hungry))} is hoping for a snack.`, whereIs(hungry));
  const ripe = save.beds.findIndex((b, i) => b && b.ripe && isOpen(i));
  if (ripe >= 0) tip(`Your ${lower(CROPS[save.beds[ripe].crop].plural)} look ready to pick!`, bedXY(ripe));
  const dry = save.beds.findIndex((b, i) => b && !b.wet && !b.ripe && isOpen(i));
  if (dry >= 0) tip('Some of your garden looks thirsty.', bedXY(dry));
  // the next rescue
  const r = dmRescueTip();
  if (r) tip(r.text, r.at);
  // the woods, and who'd come if there were somewhere for them
  const next = nextStep(), h = totalHearts();
  const open = Object.keys(Z.patches).find(clearable);
  if (open) tip(`Your friends' hearts add up to ${h} now! The neighbours would help clear more of the woods, for ${next[1]} coins.`, Z.patches[open].stand);
  else if (next && !save.clearing && save.rescued.length) tip(`When your friends' hearts add up to ${next[0]}, the neighbours can clear more woods. ${h} so far. Cuddles and treats help!`);
  const seen = NC_KEYS.find(w => save.glimpsed[w] && !save.nc[w] && !builtKinds().has(NC[w].kind));
  if (seen) tip(`That ${lower(NC[seen].name)} you saw at the edge of the woods… it looked like it was dreaming of ${DM_DREAM[NC[seen].kind]}.`);
  if (!has('rod')) tip('Bram, the fisherman in town, has an old rod he never uses. I\'d ask him!');
  const wish = Object.keys(FOLK).find(k => !friend(k).wished && wishOf(k));
  if (wish) tip(`A little bird told me ${FOLK[wish].name} is hoping for ${lower(itemName(wishOf(wish), 2))} today.`);
  const b = bloomOf();
  if (b.shown < 5) tip(bloomMerit() > b.shown ? 'The tree\'s ready to grow. I can feel it humming! It grows in the night.'
    : givable().length ? 'You\'ve got something the tree needs! Tap it, and I\'ll tuck it into the roots.'
    : `The tree's still waiting on ${lower2(partNow().name)}. Tap it to see what it needs.`);
  if (!out.length) tip('Everything looks lovely. Maybe just sit with the animals a while?');
  return out;
}
function dmRescueTip() {
  const k = SPINE.filter(k => !ANIMALS[k].soon).find(k => !rescued(k));
  if (!k) return null;
  const A = ANIMALS[k], L = LURES.find(l => l.animal === k), where = A.where;
  if (!save.met.includes(k)) return {text: `I keep hearing about someone small who needs help, in ${where}. Maybe go and have a look?`};
  if (k === 'fawn') return {text: 'The fawn in the Misty Reeds wants to play hide-and-seek. Watch for its ears! Pika will help.'};
  if (paid(k)) return {text: `The ${lower2(A.name)} in ${where} is nearly ready to come home. Go back and see!`};
  if (has(L.id)) return {text: `You've got a ${lower2(L.name)}! Take it to the ${lower2(A.name)} in ${where}.`};
  const miss = Object.entries(L.needs).filter(([i, n]) => countOf(i) < n);
  if (!miss.length) return {text: `You've everything for a ${lower2(L.name)}, for the ${lower2(A.name)}. The cauldron's waiting!`, at: Z.cauldron.stand};
  const list = miss.map(([i, n]) => `${n - countOf(i)} more ${lower2(itemName(i, n - countOf(i)))}`);
  return {text: `The ${lower2(A.name)} in ${where.split(',')[0]} would love a ${lower2(L.name)}. ` +
                `You'll need ${list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list.slice(-1) : list[0]}.`};
}
const lower2 = s => s.toLowerCase();

// ------------------------------------------------------------------ the day's swap
function dmWants() {
  const crops = new Set(Object.keys(save.everSeed || {}));
  for (const c of Object.keys(CROPS)) if (has('seed_' + c)) crops.add(c);
  const out = [...crops].map(c => [c, CROPS[c].grow <= 8 * HOUR ? 3 : CROPS[c].grow <= 24 * HOUR && !CROPS[c].rule ? 2 : 1]);
  out.push(['berries', 3]);
  if (save.rescued.length) out.push(['honey', 1]);
  if (has('rod')) out.push(['anyfish', 1]);
  return out;
}
function dmBundle(h, want) {
  const crops = Object.keys(save.everSeed || {}).filter(c => c !== want).sort((a, b) => CROPS[b].grow - CROPS[a].grow).slice(0, 3);
  const r = h % 4;
  if (crops.length && r < 2) { const c = crops[h % crops.length]; return {seed: c, n: CROPS[c].grow > 48 * HOUR || CROPS[c].rule ? 2 : 3}; }
  if (r === 2 && want !== 'honey') return {item: 'honey', n: 2};
  return {coins: 40 + (h >>> 3) % 5 * 10};
}
function dmTrade() {
  const d = dmOf(), today = dayKey();
  if (d.trade && d.trade.day === today) return d.trade;
  const h = hashStr(today + ':dm:' + d.n), wants = dmWants(), want = wants[h % wants.length];
  const keep = DM_ORDER.find(k => !d.keeps.includes(k));
  const give = keep && d.n % 2 === 0 ? {keep} : dmBundle(h >>> 5, want[0]);
  d.trade = {day: today, want, give, done: false};
  persist();
  return d.trade;
}
function dmGiveLabel(g) {
  if (g.keep) return 'something of Hazel\'s';
  if (g.seed) return `${g.n} ${lower2(ITEMS['seed_' + g.seed].plural)}`;
  if (g.item) return `${g.n} ${lower2(itemName(g.item, g.n))}`;
  return `${g.coins} old coins`;
}
function dmTradeHtml() {
  const t = dmTrade(), [item, n] = t.want, have = countOf(item);
  const icon = img(ITEMS[item].icon, Math.min(.6, 30 / iconSize(ITEMS[item].icon)[0]));
  if (t.done) return `<div class="need">${img('dm_joy', .36)}<div style="flex: 1">All swapped for today<small>He'll have something new tomorrow.</small></div></div>`;
  return `<div class="need">${icon}<div style="flex: 1">He's craving ${n === 1 && item !== 'anyfish' ? 'a' : n} ${lower2(itemName(item, n))}` +
    `<small>He'll swap you ${dmGiveLabel(t.give)}. You have ${have}.</small></div></div>`;
}
function dmSwap() {
  const t = dmTrade(), d = dmOf(), [item, n] = t.want;
  if (t.done || countOf(item) < n) return;
  takeFood(item, n);
  t.done = true; d.n++;
  G.dmJoy = G.t + 1.6;
  for (let i = 0; i < 3; i++) hearts.push({x: dm.x - 5 + i * 5, y: dm.y - 26, t: G.t + i * .15});
  const g = t.give, x = dm.x, y = dm.y - 20;
  const yum = item === 'anyfish' ? 'Ooh, fish!' : `Mmm, ${lower2(itemName(item, n))}!`;
  if (g.keep) {
    d.keeps.push(g.keep);
    gain('ks_' + g.keep, 1);
    persist();
    dmCard({face: 'joy', line: `${yum} Thank you. And this is for you. I've been keeping it safe.`,
            btns: [{label: 'Oh!', on: () => { dmClose(); dmKeepCard(g.keep); }}]});
    return;
  }
  if (g.seed) gain('seed_' + g.seed, g.n, x, y);
  else if (g.item) gain(g.item, g.n, x, y);
  else coins(g.coins, x, y);
  persist();
  const what = g.seed ? `Here are some of Hazel's ${lower2(ITEMS['seed_' + g.seed].plural)}. She'd want them planted.`
    : g.item ? 'Here\'s honey from Hazel\'s old pantry. Still good!' : 'Here, some old coins I found in the roots. No use to a dormouse!';
  dmCard({face: 'joy', line: `${yum} Thank you! ${what}`, extra: dmTradeHtml(), btns: dmBtns(t)});
  setTimeoutGame(() => toast(`+${dmGiveLabel(g)}`, `A swap with ${dmName()}.`, g.seed ? 'seed_' + g.seed : g.item ? ITEMS[g.item].icon : 'coin'), .6);
}
function dmKeepCard(k) {
  const K = DM_KEEPS[k];
  $('#gift .kicker').textContent = 'HAZEL\'S KEEPSAKE';
  $('#gift-icon').innerHTML = fitImg('ks_' + k, 60, 54);
  $('#gift-title').textContent = K.name;
  $('#gift-text').textContent = K.note;
  $('#gift-list').innerHTML = `<p class="tale">${dmName()}: "${K.line}"</p>`;
  $('#gift-ok').textContent = 'Treasure it';
  G.giftNC = 'keep'; G.dmGift = true;
  show('#gift', true);
}
$('#gift-ok').addEventListener('click', () => {
  G.calm = Math.max(G.calm || 0, G.t + 1.5);                       // a breath between one card and the next
  if (!G.dmGift) return;
  G.dmGift = false;
  const left = DM_ORDER.length - dmOf().keeps.length;
  setTimeoutGame(() => toast('Kept in your bag', left ? `Under Keepsakes. ${dmName()} has ${left} more of Hazel's things tucked away.` : 'Under Keepsakes. That\'s all of Hazel\'s things!', 'book'), .5);
});

// ------------------------------------------------------------------ the tin in the hollow, once the tree is full grown
function dmTin() {
  dmCard({face: 'talk', line: 'Oh! The hollow! On her very last day, Hazel tucked something in there. She asked me to keep it safe for whoever woke the tree.',
          btns: [{label: 'Bye!', ghost: true, on: dmClose}, {label: 'Who woke it?', on: () =>
            dmCard({face: 'joy', line: 'You did, silly. Here. It\'s a bit dusty.', btns: [{label: 'Thank you', on: () => {
              dmClose();
              const b = bloomOf(); b.letter = dayKey(); persist();
              G.busy = true;
              setTimeoutGame(() => letterCard(true), .4);
            }}]})}]});
}
const _bloomLookDm = bloomLook;
bloomLook = function () {
  const b = bloomOf();
  if (b.shown === 5 && !b.letter && dmAwake()) {
    witch.dir = 'up';
    say('Something glints inside the hollow…', 2);
    G.busy = true;
    setTimeoutGame(() => { G.busy = false; dmTin(); }, 1.8);
    return;
  }
  _bloomLookDm();
};

// ------------------------------------------------------------------ taps
function dmStand() {
  const H = dmHome();
  for (const [dx, dy] of [[23, 3], [24, 8], [-23, 3], [22, 13]]) if (free(H.x + dx, H.base + dy) && free(H.x + dx * .7, H.base + dy)) return [H.x + dx, H.base + dy];
  return nearestFree(H.x, H.base + 16) || [H.x, H.base + 16];
}
function dmAt(x, y) {
  if (Z.id !== 'home' || !save || !Z.everbloom) return false;
  const H = dmHome(), px = dm.mode === 'wait' ? dm.x : H.x, pb = dm.mode === 'wait' ? dm.y : H.base;
  if (dm.mode === 'go' || dm.mode === 'back') return false;
  if (Math.hypot(x - px, y - (pb - 8)) < 13) return true;
  if (Math.hypot(x - H.bed[0], y - (H.bed[1] - 6)) < 12 && (!dmAwake() || dmBed())) return true;
  return !!(H.door && x >= DM_DOOR[0] - 2 && x <= DM_DOOR[0] + 11 && y >= DM_DOOR[1] - 2 && y <= DM_DOOR[1] + 12);
}
const DM_SLEEP = ['A tiny dormouse, curled up fast asleep in the roots. Shh…', 'He\'s snoring. A teeny, tiny snore.',
                  'He\'s hugging a hazelnut in his sleep.', 'Still fast asleep. He looks like he\'s been here a long, long time.'];
const _ranchTapDm = ranchTap;
ranchTap = function (x, y) {
  if (!dmAt(x, y)) return _ranchTapDm(x, y);
  const H = dmHome(), px = dm.mode === 'wait' ? dm.x : H.x, pb = dm.mode === 'wait' ? dm.y : H.base;
  const face = () => faceToward(witch, px - witch.x, pb - 8 - witch.y);
  if (!dmAwake()) {
    const st = dmStand();
    walkTo(st[0], st[1], () => { face(); setTimeoutGame(() => { G.dmZzz = (G.dmZzz || 0) + 1; say(DM_SLEEP[(G.dmZzz - 1) % DM_SLEEP.length]); }, .2); });
    return true;
  }
  const st = dm.mode === 'wait' ? (nearestFree(px + (witch.x < px ? -23 : 23), pb + 3) || [px, pb + 14]) : dmStand();
  if (dm.mode === 'wait') dm.until = G.t + 30;
  walkTo(st[0], st[1], () => { face(); setTimeoutGame(dmTalk, .2); });
  return true;
};

// ------------------------------------------------------------------ the journal: him, and Hazel's things
const _bloomLogDm = bloomLog;
bloomLog = function () {
  const base = _bloomLogDm(), d = dmOf();
  if (!d.awake) return base;
  const rows = d.keeps.map(k => `<div class="chapter"><div class="pic">${fitImg('ks_' + k, 52, 48)}</div><div><b>${DM_KEEPS[k].name}</b><small>${DM_KEEPS[k].note}</small></div></div>`);
  const left = DM_ORDER.length - d.keeps.length;
  if (left) rows.push(`<div class="chapter"><div class="pic">${img('heart_empty', .9)}</div><div><b>${left} more in his stash</b><small>Swap ${d.name} a treat now and then.</small></div></div>`);
  return base + `<h4>${d.name}</h4><div class="chapter"><div class="pic">${img('dm_open', .6)}</div><div><b>Hazel's dormouse</b>` +
    `<small>He slept in the roots for forty years, waiting for the tree to wake. Now he lives in the Everbloom, and knows everything that goes on at the ranch.</small></div></div>` +
    `<h4>Hazel's keepsakes</h4>${rows.join('')}`;
};
