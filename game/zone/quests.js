'use strict';
// Favours: every neighbour has three things they'd love a hand with, asked one
// at a time as the friendship grows (the first at one heart, the next at two,
// the last at three, and never two on the same day). When one is ready to
// ask, a little yellow "!" bobs over their head; she taps them, they ask, and
// it shows on their talk card (and in the journal) until she brings what they
// need and taps Hand over. Each one done pays in coins or seeds, a good lump
// of friendship, and the last of each run in something to keep.
// A few of them finish threads from town: June's pressed flower, Bram's otter
// pup, the something under Theo's bridge and Ada's secret doghouse.
// Loaded after forage.js (the wild finds) and before asks.js; shares the page's globals.

Object.assign(ITEMS, {
  pressed: {name: 'Pressed star lily', plural: 'Pressed star lily', kind: 'keep', icon: 'pressed',
            note: 'June pressed it in her best book, next to the first lavender of the year.'},
  painting: {name: 'Basil\'s painting', plural: 'Basil\'s painting', kind: 'keep', icon: 'painting',
             note: 'You, the pups and the ranch at sunset. Queso is in the window, if you look.'},
  scarf: {name: 'Pearl\'s scarf', plural: 'Pearl\'s scarf', kind: 'keep', icon: 'scarf',
          note: 'Knitted in lavender and rose. Scarves are never really finished, they just get warmer.'},
});

const QUESTS = {
  rosie: [
    {need: {strawberry: 3}, coins: 60,
     ask: "Could I ask a favour, love? I'm baking for Saturday's sale and I'm clean out of strawberries. Three would do it.",
     done: "Perfect! These are going straight in the jam tarts. Here, for your trouble, and don't argue."},
    {need: {apple: 4}, coins: 70, give: ['seed_strawberry', 3],
     ask: "I promised Theo an apple turnover the size of his head. Could you find me four apples? There's a tree up by the clinic.",
     done: "Lovely and crisp! Theo is going to be unbearable. Take these."},
    {need: {pumpkin: 1, honey: 2}, coins: 150,
     ask: 'Every autumn Hazel and I baked one enormous honey pumpkin pie for the whole town. Help me bake one for her? A pumpkin and two jars of honey.',
     done: "There. A slice for every soul in Bramblebrook, and the first one's yours. She'd have loved this."},
  ],
  bram: [
    {need: {anyfish: 2}, coins: 60,
     ask: "Smokehouse is empty. Catch me two fish? Any kind. Don't tell anyone I asked.",
     done: "Hm. Good ones. You're a natural. Here."},
    {need: {minnow: 3}, coins: 80,
     ask: "That otter pup's thin as a reed. Bring me three minnows from the brook and we'll leave them on the bank for it. Quietly.",
     done: "On the stones by the boathouse. There. Now we wait. That's a kindness, that is."},
    {need: {chowder: 1}, coins: 160,
     ask: "Haven't had a proper chowder since my mum made them. Don't suppose you could... no. Forget it. Unless you could.",
     done: "...That's her recipe. How did you... never mind. Thank you. Really."},
  ],
  june: [
    {need: {daisy: 3}, coins: 30, give: ['seed_sunflower', 3],
     ask: 'Could you help me fill the window boxes? Three daisies, the little white ones from the grass. They are so cheerful.',
     done: "Oh, they're perfect! The window looks like it's smiling. Here, seeds for your garden."},
    {need: {lavender: 3}, coins: 90,
     ask: "Pearl's knitting circle wants lavender bundles for their drawers. Could you grow me three sprigs?",
     done: 'Smell that! The whole glasshouse has gone sleepy. Thank you!'},
    {need: {starlily: 1}, coins: 100, keep: 'pressed',
     ask: "Remember the flower I've been pressing for you? It needs one last bloom to finish the page. A star lily. They only open by moonlight.",
     done: "There. It's finished: your star lily, pressed in my best book next to the first lavender of the year. It's yours. Keep it somewhere safe."},
  ],
  theo: [
    {need: {feather: 2}, give: ['shiny', 1],
     ask: "I'm making a treasure box and it needs feathers. Two! Real ones, not chicken ones. Well. Chicken ones are okay.",
     done: "WHOA. These are the best feathers. You can have my shiny marble. It's okay, I have another one. Somewhere."},
    {need: {berries: 3}, coins: 40,
     ask: "The something under the bridge is hungry, I can tell. Can you bring berries? Three. It doesn't like crusts any more.",
     done: "I put them under the bridge and they were GONE in the morning! And I heard a little sneeze. A PUPPY sneeze."},
    {need: {pinecone: 3, acorn: 2}, give: ['seed_strawberry', 3],
     ask: "I'm building a bug hotel by the hens. It needs three pine cones and two acorns. Mum's helping. Gran's supervising.",
     done: "It's open! The first guest is a woodlouse called Gerald. Here, my secret seeds. Don't tell Gran."},
  ],
  mari: [
    {need: {carrot: 3}, coins: 60,
     ask: "Could you spare three carrots? I've a rabbit in the clinic who's off her food, and carrots are the only thing she'll look at.",
     done: 'She is eating! Look at those little cheeks go. Thank you.'},
    {need: {mint: 3}, coins: 70, give: ['seed_moonbloom', 2],
     ask: 'Wild mint settles a nervy tummy, for animals too. Could you find me three bunches? It grows in damp spots, by the lake and in the woods.',
     done: 'Wonderful. My nervous patients thank you. So does the duck.'},
    {need: {clover: 1}, coins: 150,
     ask: "Silly, I know, but I'd love a four-leaf clover for the clinic door. For luck. We could all use some.",
     done: "It's perfect. It's going in a little frame by the door, so every patient walks past a bit of luck you found."},
  ],
  felix: [
    {need: {sunflower: 2}, coins: 90,
     ask: 'Window display emergency! I need two sunflowers or the store looks sad. Can you grow some? I will pay handsomely. Moderately. Fairly.',
     done: 'Gorgeous! Business is booming already. Well, Bram walked past. Here.'},
    {need: {seashell: 3}, coins: 100,
     ask: "I'm starting a shell jar on the counter. Three seashells from the cove to get it going? Customers guess how many.",
     done: "The jar is open for business! First guess was Theo's: 'a million'. Here's your cut."},
    {need: {seaglass: 2}, coins: 160,
     ask: "Between us, I'm making Rosie a little window hanging out of sea glass. For no reason. Two pieces from the cove would do it.",
     done: 'Look at the light come through it! Not a word to Rosie. Or Bram. ESPECIALLY Bram.'},
  ],
  pearl: [
    {need: {mint: 3}, coins: 50,
     ask: "I've run out of mint for my tea, and I'm too creaky for scrambling about. Three bunches, dear? It likes the damp spots.",
     done: 'Lovely, it smells like spring. Sit down while it brews. Here, for your trouble.'},
    {need: {plum: 4}, coins: 90, give: ['honey', 1],
     ask: 'Hazel and I made plum jam every year. I would like to make one more batch, for her. Could you bring me four plums?',
     done: 'Look at that colour. She always said you could tell a good plum by how it makes you feel. Take these.'},
    {need: {lavender: 2}, keep: 'scarf',
     ask: "I'm finishing something for you, and I need lavender to keep the moths off it while it waits. Two sprigs?",
     done: "Now then. Close your eyes. ...A scarf, in your colours. Scarves are never really finished, dear. They just get warmer."},
  ],
  ada: [
    {need: {wood: 4}, coins: 80,
     ask: "I'm short on timber for the footbridge rail. Four bits of wood from round your ranch? It's lovely straight stuff.",
     done: "Look at that grain! Hazel's trees always were the best. I owe you."},
    {need: {wood: 6}, coins: 100,
     ask: "Okay. Secret project. A proper doghouse, for whatever Theo's feeding under the bridge. Six bits of wood. Don't tell Theo.",
     done: "It'll have a little porch and a name sign. If that pup ever comes out, it'll have somewhere to go. Thank you."},
    {need: {stew: 1}, coins: 140,
     ask: "I've eaten sandwiches over the workbench all week. Could you bring me a hot stew? Bram's recipe. I'd owe you forever.",
     done: "Oh, that's good. That is SO good. If anything at the ranch ever needs fixing, I'm there. Free. Forever."},
  ],
  basil: [
    {need: {poppy: 3}, coins: 60,
     ask: "I've run out of red. Could you find me three poppies? I grind the petals for paint. It's a very old way. Possibly a made-up way.",
     done: "Look at that red! It's practically shouting. Thank you."},
    {need: {bluebell: 3}, coins: 80,
     ask: 'Now I need blue. Three bluebells, from the shady woods, for the sky in my painting of the pond.',
     done: 'There is the sky. Forty-two paintings of the pond, and this is the first one that looks wet.'},
    {need: {sunflower: 1, seaglass: 1}, coins: 60, keep: 'painting',
     ask: "One last thing for my big painting: a sunflower for the gold, and a bit of sea glass to look through for the light. What it's of is a secret.",
     done: "It's done. You, the pups and the ranch at sunset. I put Queso in the window. Please take it. It was always for you."},
  ],
};
const QUEST_TOTAL = Object.values(QUESTS).reduce((a, l) => a + l.length, 0);

// ------------------------------------------------------------------ where each run of favours is up to
function questOf(k) {
  save.quests = save.quests || {};
  return save.quests[k] || (save.quests[k] = {i: 0, seen: false, day: ''});
}
// a favour waits until she could get what it needs: wood's left behind when the woods round the ranch move over
const FAVOUR_WAITS = {wood: () => countOf('wood') > 0 || save.habOrder.length > 0};
// the favour they have for her now, if any: asked or waiting to be
function favour(k) {
  const st = questOf(k), q = (QUESTS[k] || [])[st.i], f = save.folk && save.folk[k];
  if (!q || !f || !f.met) return null;
  if (st.seen) return q;
  if (Object.keys(q.need).some(i => FAVOUR_WAITS[i] && !FAVOUR_WAITS[i]())) return null;
  return heartsOf(f.pts) >= st.i + 1 && st.day !== storyKey() ? q : null;
}
const asked = k => !!favour(k) && questOf(k).seen;
const fresh = k => !!favour(k) && !questOf(k).seen;
const canHand = k => { const q = favour(k); return !!q && Object.entries(q.need).every(([i, n]) => countOf(i) >= n); };
const needText = q => Object.entries(q.need).map(([i, n]) => i === 'anyfish' ? `${n} fish, any kind` : `${n} ${lc(itemName(i, n))}`).join(' and ');
const doneCount = () => Object.keys(QUESTS).reduce((a, k) => a + questOf(k).i, 0);

// ------------------------------------------------------------------ the "!" over a neighbour with something to ask, or ready to be handed over
const ASK_MARK = ['.kkkkkkk.', 'kyyykyyyk', 'kyyykyyyk', 'kyyykyyyk', 'kyyyyyyyk', 'kyyykyyyk', '.kkkkkkk.', '..kk.....', '..k......'];
const ASK_PAL = {k: '#3b1d3a', y: '#ffd45e'};
folkMark = n => (fresh(n.key) || (asked(n.key) && canHand(n.key))) ? [ASK_MARK, ASK_PAL] : null;

// ------------------------------------------------------------------ on the talk card
const _openTalkQ = openTalk;
openTalk = function (n, said, mood) {
  const k = n.key, f = friend(k);
  // Bram's rod, Nora's thank-you and the very first hello come first
  const special = !f.met || (k === 'bram' && !has('rod')) || (k === 'mari' && rescued('goat') && !save.goatThanked);
  const ask = !said && !special && fresh(k);
  _openTalkQ(n, said, mood);
  if (ask) {
    const st = questOf(k);
    st.seen = true; persist();
    $('#talk-line').textContent = favour(k).ask;
  }
  askBox(k);
};
function askBox(k) {
  const box = $('#talk-ask'), q = asked(k) ? favour(k) : null;
  if (!q) { box.classList.add('gone'); return; }
  const icons = Object.keys(q.need).map(i => img(ITEMS[i].icon, Math.min(.5, 24 / iconSize(ITEMS[i].icon)[0]))).join('');
  const have = Object.entries(q.need).map(([i, n]) => `${Math.min(countOf(i), n)}/${n}`).join(', '), ok = canHand(k);
  box.innerHTML = `<div class="ask-icons">${icons}</div><div class="ask-text"><small>A favour</small>${needText(q)}<small>${ok ? 'You have everything!' : 'You have ' + have}</small></div>` +
    `<button class="btn sm" id="ask-give"${ok ? '' : ' disabled'}>Hand over</button>`;
  box.classList.remove('gone');
  $('#ask-give').addEventListener('click', () => handOver(k));
}
function handOver(k) {
  const q = favour(k), n = npc(k), F = FOLK[k], f = friend(k), st = questOf(k);
  if (!q || !canHand(k) || !n) return;
  const before = heartsOf(f.pts);
  together(() => {                                                 // what she hands over, and all she gets for it
    for (const [i, c] of Object.entries(q.need)) {
      if (i !== 'anyfish') { take(i, c); continue; }
      let left = c;                                                  // any fish: the cheapest first
      for (const id of FOOD_FISH.slice().sort((a, b) => FISH[a].price - FISH[b].price)) {
        const m = Math.min(left, save.bag[id] || 0);
        if (m) { take(id, m); left -= m; }
        if (!left) break;
      }
    }
    f.pts += 6;
    st.i++; st.seen = false; st.day = storyKey();
    if (q.coins) coins(q.coins, n.x, n.y - 30, .5);
    if (q.give) gain(q.give[0], q.give[1], n.x, n.y - 30, .5);
    if (q.keep) gain(q.keep, 1, n.x, n.y - 30, .5);
  });
  for (let i = 0; i < 4; i++) hearts.push({x: n.x - 6 + i * 4, y: n.y - 52, t: G.t + i * .15});
  const bits = [];
  if (q.coins) bits.push(`+${q.coins} coins`);
  if (q.give) bits.push(`+${q.give[1]} ${lc(itemName(q.give[0], q.give[1]))}`);
  if (q.keep) bits.push(ITEMS[q.keep].name);
  _openTalkQ(n, q.done, 'joy');
  askBox(k);
  setTimeoutGame(() => toast(q.keep ? `${ITEMS[q.keep].name}!` : `A favour for ${F.name}`, `${bits.join(', ')}. ${F.name} ♥ ${heartsOf(f.pts)}.`, q.keep || 'heart'), 1);
  if (heartsOf(f.pts) > before && !q.keep) setTimeoutGame(() => toast(`${F.name} ♥ ${heartsOf(f.pts)}`, 'Your friendship grew!', 'heart'), 3.4);
}

// ------------------------------------------------------------------ in Up next: someone with a favour to ask, things to gather, ready to hand over
const _readyIdeasQ = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasQ();
  if (!zones.town) return out;
  for (const k of FOLK_KEYS) {
    if (!asked(k) || !canHand(k) || !scheduled(k) || !nxReach('town')) continue;
    const q = favour(k), i0 = Object.keys(q.need)[0];
    out.unshift({key: 'favour:' + k, icon: ITEMS[i0].icon, text: `Bring ${FOLK[k].name} ${needText(q)}`, zone: 'town', at: folkSpot(k),
      plain: `You have everything ${FOLK[k].name} asked for. Find them in Bramblebrook (${lc(whereNow(k))}), tap them and Hand over.`});
  }
  return out;
};
const _newIdeasQ = newIdeas;
newIdeas = function () {
  const out = _newIdeasQ();
  if (!zones.town || !nxReach('town')) return out;
  const asker = FOLK_KEYS.find(k => fresh(k) && scheduled(k));
  if (asker) out.unshift({key: 'ask:' + asker, icon: 'heart', text: `${FOLK[asker].name} has a favour to ask`, zone: 'town', at: folkSpot(asker),
    plain: `Look for the yellow "!" over ${FOLK[asker].name} in Bramblebrook (${lc(whereNow(asker))}) and say hello.`});
  for (const k of FOLK_KEYS) {
    if (!asked(k) || canHand(k)) continue;
    const q = favour(k), miss = Object.keys(q.need).find(i => countOf(i) < q.need[i]);
    (G.nxTapped = G.nxTapped || {})['gather:' + k] = 1;               // nowhere to point: the first tap opens the hint
    out.push({key: 'gather:' + k, icon: ITEMS[miss].icon, text: `${FOLK[k].name} would love ${needText(q)}`, zone: Z.id, at: null,
      plain: miss === 'anyfish' ? 'Any everyday fish will do. Tap any water to cast.' : (ITEMS[miss].note || 'Keep an eye out.')});
  }
  return out;
};

// ------------------------------------------------------------------ in the journal: the favours so far
const _openJournalQ = openJournal;
openJournal = function (tab = 'next', sel) {
  _openJournalQ(tab, sel);
  if (tab !== 'story') return;
  const head = [...$('#sheet-body').querySelectorAll('h4')].find(h => h.textContent.startsWith('Bramblebrook friends'));
  if (!head) return;
  const rows = FOLK_KEYS.filter(asked).map(k => {
    const q = favour(k), ok = canHand(k), i0 = Object.keys(q.need)[0];
    return `<div class="friend"><div class="tile">${img(ITEMS[i0].icon, .75)}</div><div><b>${FOLK[k].name}</b><small>${needText(q)}${ok ? ' · <b>ready to hand over</b>' : ''}</small></div></div>`;
  }).join('');
  const done = doneCount();
  if (!rows && !done) return;
  head.insertAdjacentHTML('beforebegin', `<h4>Favours <small>${done} of ${QUEST_TOTAL} done</small></h4>` +
    (rows || '<p class="lede">Nobody needs a hand right now. Keep saying hello!</p>'));
};
