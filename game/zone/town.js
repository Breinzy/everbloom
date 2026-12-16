'use strict';
// Bramblebrook's folk: nine neighbours who keep to the valley's clock. Each has
// a day: where they stand in the morning, the afternoon and the evening, and
// when they go indoors to sleep. Tap someone to say hello: she walks over,
// they turn to face her, and they chat. Friendship grows a little every day
// she talks to them, more with a gift (one a day each), and most with the
// thing they're wishing for today. Hearts open up new things to say, and
// (as hearts grow) the worries they'd only tell a friend: the pets they've
// lost, for rescues to come.
// Loaded after game.js and farm.js; all three share the page's globals.

const FOLK = {
  rosie: {
    name: 'Rosie', job: 'the baker', home: 'bakery',
    sched: [[7, 15, 'bakery_front'], [15, 16, 'bench_w'], [16, 17, 'cafe_l'], [17, 18, 'bench_w'], [18, 21, 'bakery_door']],
    loves: ['strawberry', 'honey', 'pumpkin'], likes: ['berries', 'carrot', 'honeymelon', 'dewberry'],
    lines: [
      ["Oh! A new face! I'm Rosie, I run the Honey Bun. If you smell cinnamon, that's me.",
       'Welcome to Bramblebrook, love. Mind the flour, it gets everywhere.'],
      ['The secret to a good bun? Patience. And butter. Mostly butter.',
       "Up at five kneading dough. My arms are stronger than Bram's, you know.",
       'My corgi Biscuit used to nap in the bread window. The window looks empty without her.'],
      ["I saved you the crusty end. Everyone knows it's the best bit.",
       "You've got a gardener's hands now. I can tell by the dirt under your nails!",
       'Biscuit\'s been gone since Tuesday. Fawn and white, a bit round, mad about rabbits. If you see her…'],
      ['You\'re family now, dear. Family gets the first bun out of the oven.',
       'Whenever you visit, the whole bakery smells a little sweeter. Funny, that.'],
    ],
    night: "Ovens are cooling. Best time of the day, this.",
    react: {love: "Oh, you angel! That's going straight into a pie!", like: 'How thoughtful! Thank you, love.',
            ok: "Well, isn't that kind. Thank you!", wish: "That's exactly what I was hoping for! Here, take these, I insist."},
    shut: 'The Honey Bun opens at seven. Rosie is fast asleep upstairs.',
  },
  bram: {
    name: 'Bram', job: 'the fisherman', home: 'boathouse',
    sched: [[5, 12, 'jetty'], [12, 16, 'fountain_s'], [16, 17, 'cafe_r'], [17, 23, 'jetty']],          // tea with Rosie at four
    loves: ['pumpkin', 'honeymelon', 'radish'], likes: ['carrot', 'honey', 'berries'],
    lines: [
      ['Hm. Bram. I fish.', "New, are you? Mind my lines."],
      ['Caught a perch this big yesterday. Let it go. It had a family.',
       'Fog rolls in off the pond most mornings. Good for thinking.',
       "There's an otter pup about at dawn. Thin little thing. Keeps pinching my bait.",
       'My husky Juniper went up the ridge after the snow hares. Old girl. She always comes back. Mostly.'],
      ["You're alright, you know. For a landlubber.",
       "My Dumpling's older than I am. The boat, I mean.",
       "That otter pup's on its own. Haven't seen its mother in weeks. Worries me.",
       "Juniper's still up the mountain. Copper red, blue collar. The snow's come in deep up there."],
      ["Sit a while. Fish aren't biting, but the company's good.",
       "Hazel brewed stew for every stray in the valley in that cauldron of yours. Folk called her a witch. She liked that.",
       'If you ever need anything, you know where my jetty is.'],
    ],
    night: 'Best fishing is at night. Quiet. Stars on the water.',
    react: {love: "Well now. That's a proper gift. Thank you.", like: 'Hm. Good. Thanks.',
            ok: 'Thank you kindly.', wish: "Ha! Just what I was after. Here, take these."},
    shut: "Bram's boathouse is dark. You can hear snoring.",
  },
  june: {
    name: 'June', job: 'the florist', home: 'glasshouse',
    sched: [[8, 17, 'cart'], [17, 23, 'glasshouse']],
    loves: ['lavender', 'sunflower', 'moonbloom', 'starlily'], likes: ['strawberry', 'dewberry', 'honey', 'radish'],
    lines: [
      ["Oh, hello! Are you here for flowers? Everyone's here for flowers, really.",
       "I'm June. These are my friends. The flowers, I mean. Well, and you now."],
      ['Lavender means devotion. Sunflowers mean you are my sunshine.',
       'I talk to my plants every morning. They are very good listeners.',
       "My beagle Clementine has wandered off again. She follows her nose and forgets to come home."],
      ['Your garden must be lovely. Flowers can always tell a kind gardener.',
       "I've pressed a flower for you in my best book. I'll give it to you one day.",
       "Clementine's been gone for days now. Lemon and white, ears like velvet. Her nose always leads her into the woods…"],
      ['You\'re my favourite person to see on a Tuesday. And all the other days.',
       'If I were a flower, I would want you to grow me.'],
    ],
    night: 'The glasshouse glows at night. The moonblooms like it.',
    react: {love: "Oh! It's beautiful. I'm going to cry a tiny bit.", like: 'How lovely! It smells like sunshine.',
            ok: "Thank you! I'll find a nice spot for it.", wish: 'You remembered! Here, seeds from my glasshouse, for your garden.'},
    shut: "The glasshouse is dark. June's asleep among the ferns.",
  },
  theo: {
    name: 'Theo', job: 'the kid next door', home: 'house',
    sched: [[8, 12, ['square_n', 'square_w', 'fountain_e', 'fountain_s']], [12, 17, 'bridge'], [17, 20, 'porch']],
    loves: ['strawberry', 'berries', 'honeymelon'], likes: ['radish', 'carrot', 'honey'],
    lines: [
      ['Whoa, are you a real witch?! Gran says the lady at the ranch had a cauldron and EVERYTHING. Can you turn Felix into a frog?', "I'm Theo! I'm seven and three quarters."],
      ['I found a beetle that was SHINY. Shinier than a coin!',
       "Mum says I can't have a dog. But Mum hasn't met the right dog.",
       "Don't tell anyone, but I leave crusts under the bridge. Something eats them!"],
      ["You're my second best friend. First is the something under the bridge.",
       'I can whistle now! Listen… okay, nearly.',
       "I heard it whimper under the bridge. I think it's a puppy! It's scared of me though."],
      ["When I grow up I'm gonna be a ranch witch like you and Hazel. Or a dinosaur.",
       "You're the best. Don't tell Felix, he thinks HE's the best."],
    ],
    night: "I'm not tired. I'm just resting my eyes.",
    react: {love: 'NO WAY! This is the best thing EVER!!', like: 'Cool! Thanks!',
            ok: "Um… thanks! I'll show my mum.", wish: 'How did you know?! Here, you can have my secret seeds!'},
    shut: "Theo's window is dark. Someone's snoring very small snores.",
  },
  mari: {
    name: 'Nora', job: 'the vet', home: 'clinic',
    sched: [[8, 12, 'clinic_door'], [12, 14, 'paddock'], [14, 18, 'clinic_door'], [18, 21, 'bench_e']],
    loves: ['dewberry', 'moonbloom', 'honey'], likes: ['carrot', 'radish', 'lavender', 'berries'],
    lines: [
      ["You came! I'm Nora, the vet. I put up the notice for Everbloom. Hazel would be so glad. And this must be Yuuki! What a healthy coat.",
       "Welcome! If any creature needs looking after, you'll find me here."],
      ['You took in a fox kit? Good for you. Keep it warm and keep it fed.',
       'Most of my patients are hedgehogs. Very prickly about check-ups.',
       "Hazel used to say the animals choose their keeper. I think they've chosen you.",
       'I built that paddock for a goat kid that was meant to come to me. She ran off into the hills.'],
      ['You have a gift with animals. They trust you. That is rare.',
       'I studied in the city, but I like the little patients here better.',
       "There's a goat kid up in the hills alone, bleating at night. She won't let me near."],
      ['If I ever open a sanctuary, I want you as my partner.',
       'You make this town kinder just by being in it.'],
    ],
    night: 'Long day. Three hedgehogs and a very offended duck.',
    react: {love: "Oh, that's my favourite! You're too kind.", like: "Thank you, that's lovely.",
            ok: "That's sweet of you. Thanks!", wish: "Just what I needed today. Here, I've been saving these."},
    shut: "The Critter Clinic is closed. A note says: 'Emergencies, knock loudly.'",
  },
  felix: {
    name: 'Felix', job: 'the shopkeeper', home: 'store',
    sched: [[8, 18, 'counter'], [18, 21, 'board']],
    loves: ['carrot', 'honey', 'sunflower'], likes: ['strawberry', 'pumpkin', 'berries', 'radish'],
    lines: [
      ["Welcome to the General Store & Post! If we don't have it, you don't need it.",
       'Felix, at your service. Letters, parcels, gossip. Mostly gossip.'],
      ['Did you hear? Bram smiled on Tuesday. Twice!',
       "I'd tell you a joke about the post, but you might not get it.",
       'My dalmatian Domino slipped her lead at the beach. She\'s never been gone this long.'],
      ["I've started saving the best gossip for you first.",
       "Rosie and Bram had tea together. Don't say I told you.",
       "Domino's still missing. Spots, red collar, can't resist a gull. If you see her, she's mine."],
      ["You're the most interesting thing to happen to this town in years.",
       "I'd deliver your letters for free. Forever. Probably."],
    ],
    night: "Shop's shut, but the gossip never sleeps.",
    react: {love: "For me? Stop it. No, don't stop. I love it!", like: 'Ooh, very nice. Thank you!',
            ok: "Oh! Thanks! I'll put it in the window.", wish: 'Exactly what I needed! Have these, fresh off the shelf.'},
    shut: "The store's shut. A sign says: 'Back at 8. Probably.'",
  },
  pearl: {
    name: 'Pearl', job: "Theo's gran", home: 'house',
    sched: [[7, 10, 'hens'], [10, 12, 'rocker'], [12, 13, 'oak'], [13, 16, 'cafe_seat'], [16, 20, 'rocker']],
    loves: ['lavender', 'plum', 'honey'], likes: ['mint', 'apple', 'daisy', 'strawberry'],
    lines: [
      ["So you're the one keeping Hazel's ranch. I'm Pearl, Theo's gran. Sit down, dear, you look like you need a scarf.",
       'Mind the hens. Mrs Beaks bites, and she knows exactly what she is doing.'],
      ['Hazel and I went to school together. She was trouble. The best kind.',
       "I'm knitting Theo a jumper. He grows faster than I can purl.",
       "The hens lay better if you sing to them. Don't ask me how I know.",
       'Every spring Hazel brought me the first lavender off her hill. I still keep a sprig in my button tin.'],
      ["You remind me of her, you know. You both talk to animals like they're answering.",
       "Ada works too hard. Don't tell her I said so. Tell her to eat something.",
       "I've started a scarf in your colours. No peeking."],
      ["Here, it's finished. Well, nearly. Scarves are never really finished, they just get warmer.",
       'Hazel would be so proud of what you have done up there. I know I am.'],
    ],
    night: 'Cocoa and one more row. Just one. Possibly two.',
    react: {love: "Oh, my favourite! You've been asking around, haven't you?", like: "That's very thoughtful, dear. Thank you.",
            ok: "How kind. I'll find a use for it, I always do.", wish: "Just what I was after! Take these. No, I insist. I'm old, I get to insist."},
    shut: "Theo's house is quiet. There's a basket of wool on the step.",
  },
  ada: {
    name: 'Ada', job: 'the carpenter', home: 'house',
    sched: [[7, 12, ['workbench', 'sawhorse']], [12, 13, 'oak_e'], [13, 18, ['workbench', 'sawhorse', 'mill_door']], [18, 21, 'yard']],
    loves: ['wood', 'apple', 'stew'], likes: ['carrot', 'pumpkin', 'acorn', 'honey', 'pinecone'],
    lines: [
      ["Hi! Ada. I build things, fix things, and chase Theo. Mostly the last one.",
       'If anything at the ranch creaks, wobbles or falls off, come and find me at the old mill.'],
      ['I built that footbridge over the brook. Took three tries and one swim.',
       "The mill hasn't ground flour in years, but it's the best workshop in the valley. Great light.",
       'Theo says there\'s a puppy under the stone bridge. Theo also says he saw a dragon. So.',
       'Hazel paid me in jam for every fence I ever fixed. Best deal I ever made.'],
      ["You're good for this town. And for Mum. She's knitting in colours again.",
       "I've drawn up plans for a proper doghouse. Theo doesn't know. Yet.",
       'The wood from your clearing is lovely stuff. Straight grain. Hazel\'s trees always were.'],
      ["If you ever want the ranch fixed up, porch, barn, anything, I'm yours. Mates' rates. Free, actually.",
       'You and those pups. Theo wants to be you when he grows up. So do I, a bit.'],
    ],
    night: 'Tools away, boots off, feet up. Bliss.',
    react: {love: "Now that's useful AND lovely. My favourite kind of thing!", like: 'Ha, nice one. Thanks!',
            ok: "Thanks! It can live on the workshop shelf.", wish: "You're a lifesaver! Here, I've got these going spare."},
    shut: "Theo's house is quiet. Someone's left a hammer on the step.",
  },
  basil: {
    name: 'Basil', job: 'the painter', home: 'cottage',
    sched: [[9, 13, 'easel'], [13, 15, 'cafe_l'], [15, 18, ['bridge_n', 'pond_s', 'oak_e']], [18, 22, 'stall']],
    loves: ['sunflower', 'starlily', 'poppy', 'seaglass'], likes: ['bluebell', 'feather', 'peach', 'moonbloom'],
    lines: [
      ["Oh! Hello. Sorry, you were standing in exactly the right light. I'm Basil. I paint.",
       'I came to Bramblebrook for one summer. That was four summers ago.'],
      ['The mill pond is never the same colour twice. I have painted it forty-one times.',
       'Hazel bought my very first painting. She hung it in her barn, which I chose to take as a compliment.',
       'Do you think ducks know they\'re beautiful? I think they do. Look at them.',
       "I'm trying to paint the wind. It's going badly."],
      ['Could I paint you one day? With the pups. Nobody will sit still, I know. That\'s the point.',
       "I put a tiny you in my painting of the square. Don't look for it. Okay, it's by the fountain.",
       "There's a big old tree on your ranch, isn't there? I can feel it from here. Artists can, you know."],
      ["I finished it. You, the pups, the ranch at sunset. It's yours, if you'll have it.",
       'You make this valley look like a painting. I just copy it down.'],
    ],
    night: 'Moonlight is all blues and silvers. Terrible for painting. I love it.',
    react: {love: 'Oh, the COLOUR of it. I have to paint this.', like: 'Lovely. Really lovely. Thank you.',
            ok: "Thank you! It'll be in a still life by Thursday.", wish: 'You found one! Here, these seeds were going in my next painting anyway.'},
    shut: 'Lark Cottage is dark. It smells of turpentine and toast.',
  },
};
const FOLK_KEYS = Object.keys(FOLK);
const PLACES = {
  bakery_front: 'outside the Honey Bun', bakery_door: 'at the bakery door', clinic_door: 'at the Critter Clinic',
  paddock: 'by the paddock', counter: 'at the store counter', store_door: 'at the store', glasshouse: 'at the glasshouse',
  porch: 'on the porch', cart: 'at the flower cart', board: 'by the notice board', bench_w: 'on the Green',
  bench_e: 'on the Green', fountain_s: 'by the fountain', fountain_e: 'by the fountain', bridge: 'on the stone bridge',
  jetty: 'on the jetty', square_n: 'on the Green', square_w: 'on the Green',
  cafe_l: 'at the cafe', cafe_r: 'at the cafe', cafe_seat: 'at the cafe', orchard: 'in the orchard', garden: "in June's garden",
  rocker: 'on the porch', hens: 'with the hens', yard: 'in the garden', stall: 'at the market stall', bridge_n: 'by the brook',
  oak: 'under the old oak', oak_e: 'under the old oak', easel: 'by the mill pond', pond_s: 'by the mill pond',
  workbench: 'at the mill', sawhorse: 'at the mill', mill_door: 'at the mill', allotment: 'at the allotment',
  hives: 'by the beehives', south_road: 'on Market Row',
};
const LEVELS = [4, 10, 18, 28, 40];        // friendship points for each heart
const GIFT_PTS = {wish: 6, love: 5, like: 3, ok: 1};
const WALK_SPEED = 26;

// ------------------------------------------------------------------ friendship in the save
function friend(k) {
  save.folk = save.folk || {};
  const f = save.folk[k] || (save.folk[k] = {pts: 0, met: false, day: '', talked: false, gifted: false, wished: false, n: 0, known: {}});
  if (f.day !== dayKey()) { f.day = dayKey(); f.talked = false; f.gifted = false; f.wished = false; f.n = 0; }
  return f;
}
const heartsOf = pts => LEVELS.filter(v => pts >= v).length;
function hashStr(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
const dayNum = () => Math.floor(new Date(clockNow()).setHours(12, 0, 0, 0) / 864e5);
// what she could have found or grown by now
const knownItem = item => (ITEMS[item].kind === 'found' && (!ITEMS[item].wild || !!(save.forage?.ever || {})[item])) || cropKnown(item) || has('seed_' + item) ||
  (ITEMS[item].kind === 'fish' && caught(item) && !FISH[item].special) || (ITEMS[item].kind === 'dish' && !!(save.cooked || {})[item]);
function wishOf(k) {
  const F = FOLK[k], list = F.loves.concat(F.likes).filter(knownItem);
  return list.length ? list[hashStr(dayKey() + k) % list.length] : null;
}
function thankYou(k) {             // a wish granted earns two seeds of something she can already grow
  const F = FOLK[k], crops = Object.keys(CROPS).filter(c => cropKnown(c) || has('seed_' + c));
  const fav = F.loves.concat(F.likes).filter(c => crops.includes(c));
  const pool = fav.length ? fav : crops.length ? crops : ['radish'];
  return pool[hashStr(dayKey() + k + 'seed') % pool.length];
}

// ------------------------------------------------------------------ the folk in the world
const folk = FOLK_KEYS.map(key => ({key, x: 0, y: 0, path: [], dir: 'down', flip: false, fi: 0, ft: 0, anim: 'down_idle',
                                    moving: false, inside: true, alpha: 1, fade: 0, goal: null, talking: false, wanderAt: 0}));
const npc = k => folk.find(n => n.key === k);
function scheduled(k, ms = clockNow()) {
  const d = new Date(ms), h = d.getHours() + d.getMinutes() / 60;
  const e = FOLK[k].sched.find(([a, b]) => h >= a && h < b);
  return e ? e[2] : null;
}
function pickWander(n, list) {
  const options = list.filter(s => s !== n.goal);
  return options[Math.floor(rand() * options.length)];
}
function faceStand(n, name) {
  const s = Z.stands && Z.stands[name];
  if (!s) return;
  if (s.face === 'left' || s.face === 'right') { n.dir = 'side'; n.flip = s.face === 'right'; }
  else n.dir = s.face;
}
// on arrival in town everyone is already where the clock says
function placeFolk() {
  for (const n of folk) {
    const want = scheduled(n.key);
    n.path = []; n.talking = false; n.fade = 0; n.alpha = 1; n.moving = false;
    if (!want) {
      n.inside = true; n.goal = 'home';
      [n.x, n.y] = Z.stands[FOLK[n.key].home + '_in'].at;
      continue;
    }
    const name = Array.isArray(want) ? want[Math.floor(rand() * want.length)] : want;
    n.inside = false; n.goal = name; n.wanderAt = G.t + 6 + rand() * 14;
    [n.x, n.y] = Z.stands[name].at;
    faceStand(n, name);
    n.fi = Math.floor(rand() * 4);
  }
}
function route(n, name) {
  const to = Z.stands[name].at, path = findPath([n.x, n.y], to);
  n.goal = name;
  if (path) n.path = path;
  else { [n.x, n.y] = to; n.path = []; }      // never stuck: just be there
}
let folkCheck = 0;
function folkTick(dt) {
  if (G.zone !== 'town') return;
  folkCheck -= dt;
  const check = folkCheck <= 0;
  if (check) folkCheck = .5;
  for (const n of folk) {
    if (check && !n.talking) {
      const want = scheduled(n.key), home = FOLK[n.key].home + '_in';
      if (!want) {
        if (!n.inside && n.goal !== 'home') { route(n, home); n.goal = 'home'; }
      } else if (n.inside) {
        n.inside = false; n.alpha = 0; n.fade = 1;
        [n.x, n.y] = Z.stands[home].at;
        route(n, Array.isArray(want) ? want[0] : want);
      } else if (Array.isArray(want)) {
        if (!want.includes(n.goal)) route(n, want[0]);
        else if (!n.path.length && G.t > n.wanderAt) { route(n, pickWander(n, want)); n.wanderAt = G.t + 12 + rand() * 18; }
      } else if (n.goal !== want) route(n, want);
    }
    if (n.inside) continue;
    const was = n.moving;
    n.moving = !n.talking && step(n, dt, WALK_SPEED);
    if (was && !n.moving && !n.talking && !n.path.length) {
      if (n.goal === 'home') n.fade = -1;
      else faceStand(n, n.goal);
    }
    if (n.fade) {
      n.alpha = clamp(n.alpha + n.fade * dt / .4, 0, 1);
      if (n.alpha <= 0) { n.inside = true; n.fade = 0; n.alpha = 1; }
      else if (n.alpha >= 1) n.fade = 0;
    }
    const anim = `${n.dir}_${n.moving ? 'walk' : 'idle'}`, A = PE.folk[n.key].anims[anim];
    animate(n, anim, A.frames.length, i => Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms, dt);
    natter(n);
  }
  if (check) pairUp();
}

// ------------------------------------------------------------------ hanging out
// Neighbours whose spots are side by side (Rosie and Bram's tea at the cafe,
// Pearl and Ada's lunch under the oak, Basil and Nora at the stall of an
// evening) turn to face each other and natter: little bubbles pop up over
// one head, then the other. Tapping either of them still says hello.
const CHAT_NEAR = 42;
function pairUp() {
  const idle = folk.filter(n => !n.inside && !n.moving && !n.talking && !n.fade && !n.path.length && n.goal && n.goal !== 'home');
  for (const n of folk) {
    const was = n.mate;
    n.mate = null;
    if (idle.includes(n)) {
      let bd = CHAT_NEAR;
      for (const m of idle) {
        const d = m === n ? 1e9 : Math.hypot(m.x - n.x, m.y - n.y);
        if (d < bd) { bd = d; n.mate = m; }
      }
    }
    if (n.mate) faceToward(n, n.mate.x - n.x, n.mate.y - n.y);
    else if (was && idle.includes(n)) faceStand(n, n.goal);
  }
}
const SWEET = ['bram', 'rosie'];                      // Felix was right about the tea
function natter(n) {
  if (!n.mate || n.talking || n.moving) { n.emote = null; n.emoteAt = 0; return; }
  if (!n.emoteAt) n.emoteAt = G.t + .4 + rand() * 2.6;
  if (n.emote && G.t - n.emote.t > 1.9) n.emote = null;
  if (G.t < n.emoteAt || (n.mate.emote && !n.emote)) return;
  const sweet = SWEET.includes(n.key) && SWEET.includes(n.mate.key), r = rand();
  const k = r < .42 ? 'chat' : r < .62 ? 'laugh' : r < .76 ? 'note' : r < (sweet ? .98 : .88) ? 'heart' : 'star';
  n.emote = {k, t: G.t};
  n.emoteAt = G.t + 3.2 + rand() * 4;
  n.mate.emoteAt = Math.max(n.mate.emoteAt || 0, G.t + 2.1 + rand() * 1.2);   // and then the other one answers
}

// ------------------------------------------------------------------ drawing them
const SAY = ['.kkkkkkk.', 'kwwwwwwwk', 'kwpwpwpwk', 'kwwwwwwwk', '.kkkkkkk.', '..kk.....', '..k......'];
const SAY_PAL = {k: '#3b1d3a', w: '#fff6e8', p: '#c2477a'};
const BUB = inner => ['.kkkkkkkkk.', ...inner, '.kkkkkkkkk.', '...kk......', '...k.......'];
const EMOTES = {
  chat: [BUB(['kwwwwwwwwwk', 'kwoooowoowk', 'kwoowoooowk', 'kwwwwwwwwwk']), {k: '#3b1d3a', w: '#fff6e8', o: '#a89cb8'}],
  laugh: [BUB(['kwwkwwwkwwk', 'kwkwkwkwkwk', 'kwwpwwwpwwk', 'kwwwpppwwwk']), {k: '#3b1d3a', w: '#fff6e8', p: '#e0607a'}],
  note: [BUB(['kwwwwnnwwwk', 'kwwwwnwnwwk', 'kwwnnnwwwwk', 'kwwwnnwwwwk']), {k: '#3b1d3a', w: '#fff6e8', n: '#7c5cc4'}],
  heart: [BUB(['kwwppwppwwk', 'kwwpppppwwk', 'kwwwpppwwwk', 'kwwwwpwwwwk']), {k: '#3b1d3a', w: '#fff6e8', p: '#f0607e'}],
  star: [BUB(['kwwwwywwwwk', 'kwwyyyyywwk', 'kwwwyyywwwk', 'kwwwywywwwk']), {k: '#3b1d3a', w: '#fff6e8', y: '#f2b532'}],
};
// ------------------------------------------------------------------ sitting down
// Some spots are seats: once Pearl gets to her rocker on the porch, or the stool
// at the cafe, she sits and knits (eyes down at her work, a glance up now and
// then). She puts it in her lap to natter or to say hello, and of an evening in
// the rocker she nods off over it now and again. `at` is where her feet go when
// the seat isn't right on the stand; `yarn` runs a strand down to her basket.
const SEATS = {pearl: {rocker: {yarn: [477, 708]}, cafe_seat: {at: [176, 163]}}};
function seatOf(n) {
  const s = (SEATS[n.key] || {})[n.goal], st = s && Z.stands[n.goal];
  if (!st || n.inside || n.moving || n.path.length || n.fade || Math.hypot(n.x - st.at[0], n.y - st.at[1]) > 2) return null;
  const h = new Date(clockNow()).getHours(), dozy = n.goal === 'rocker' && h >= 17 && (G.t + n.x) % 80 > 46;
  const anim = n.talking || n.mate ? 'down_sit' : dozy ? 'down_doze' : 'down_knit';
  return {at: s.at || st.at, anim, yarn: s.yarn};
}
function poseFrame(A, t) {                 // which frame of a cycle, by the clock rather than a counter
  const ms = Array.isArray(A.ms) ? A.ms : A.frames.map(() => A.ms);
  let x = (t * 1000) % ms.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ms.length; i++) if ((x -= ms[i]) < 0) return i;
  return 0;
}
const ZZ = ['kkkk', '..k.', '.k..', 'kkkk'];
function drawFolk(n, t) {
  const seat = seatOf(n), [px, py] = seat ? seat.at : [n.x, n.y];
  const fx = q(px), fy = q(py), A = (seat && PE.folk[n.key].anims[seat.anim]) || PE.folk[n.key].anims[n.anim] || PE.folk[n.key].anims.down_idle;
  const [sx, sy] = A.frames[(seat ? poseFrame(A, t + n.x * .37) : n.fi) % A.frames.length], [cw, ch] = PE.cell, [ax, ay] = PE.feet;
  ctx.globalAlpha = n.alpha;
  ctx.fillStyle = 'rgba(30,60,20,.28)'; ctx.fillRect(fx - 6, fy, 12, 1); ctx.fillRect(fx - 4, fy + 1, 8, 1);
  ctx.save();
  if (!seat && n.dir === 'side' && n.flip) { ctx.translate(fx * 2, 0); ctx.scale(-1, 1); }
  ctx.drawImage(peopleImg, sx, sy, cw, ch, fx - ax, fy - ay, cw, ch);
  ctx.restore();
  ctx.globalAlpha = 1;
  if (seat && seat.yarn) {                 // a strand of blue from her knitting, sagging down to the ball in her basket
    const [x0, y0] = [px + 2, py - 10 + (seat.anim === 'down_knit' ? 0 : 1)], [x1, y1] = seat.yarn, len = Math.round(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 1; i < len; i++) { const f = i / len; dot(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + Math.sin(Math.PI * f) * 4, i % 4 ? '#96c4ec' : '#6496d2'); }
  }
  if (seat && seat.anim === 'down_doze') {   // little z's drifting up
    for (let k = 0; k < 2; k++) {
      const ph = (t * .45 + k * .5) % 1;
      ctx.globalAlpha = ph < .15 ? ph / .15 : ph > .75 ? (1 - ph) / .25 : 1;
      grid(ZZ, px + 5 + Math.round(ph * 5), py - headOf(n.key, 'down_doze') - 2 - Math.round(ph * 9), {k: '#8a7ab8'});
    }
    ctx.globalAlpha = 1;
  }
  // a little speech bubble over anyone she hasn't said hello to today, or what they're nattering about
  const top = seat ? py - headOf(n.key, seat.anim) : n.y - headOf(n.key);
  if (n.emote && !n.talking && !n.fade) {
    const [rows, pal] = EMOTES[n.emote.k], a = G.t - n.emote.t;
    grid(rows, n.x - 5, top - 11 - Math.round(Math.min(1, a * 8) * 2) + (a > 1.6 ? 1 : 0), pal);
  } else if (!n.talking && !n.fade && (mk = folkMark(n))) grid(mk[0], n.x - 4, top - 12 + Math.round(Math.sin(t * 3.2 + n.x) * 1.5), mk[1]);
  else if (!n.talking && !n.fade && !friend(n.key).talked) grid(SAY, n.x - 4, top - 9 + Math.round(Math.sin(t * 2.4 + n.x) * 1.2), SAY_PAL);
}
// how tall each of them stands, from the top of their head to their feet (read once from the sprite)
const HEADS = {};
function headOf(k, anim = 'down_idle') {
  const id = k + '/' + anim;
  if (HEADS[id]) return HEADS[id];
  const [sx, sy] = PE.folk[k].anims[anim].frames[0], [cw, ch] = PE.cell, c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  g.drawImage(peopleImg, sx, sy, cw, ch, 0, 0, cw, ch);
  const d = g.getImageData(0, 0, cw, ch).data;
  let top = 0;
  while (top < ch - 1 && ![...Array(cw).keys()].some(x => d[(top * cw + x) * 4 + 3])) top++;
  return (HEADS[id] = PE.feet[1] - top);
}
let mk = null, folkMark = () => null;            // quests.js: a "!" over someone with a favour to ask
function townItems(items, t) {
  if (G.zone !== 'town') return;
  for (const n of folk) if (!n.inside && inView(n.x, n.y - 24, 40)) items.push([n.y + .25, () => drawFolk(n, t)]);
  if (Z.fountain) {                       // the fountain's jet, spilling into its bowl
    const [jx, jy] = Z.fountain, base = (props.find(p => p.sprite === 'fountain') || {base: jy + 40}).base;
    if (inView(jx, jy, 40)) items.push([base + .1, () => {
      for (let i = 0; i < 10; i++) {
        const ph = (t * 1.1 + i / 10) % 1, side = i % 2 ? 1 : -1, x = jx + side * ph * (5 + (i % 3)), y = jy + 1 - 8 * ph * (1 - ph) * 1.5 + ph * ph * 10;
        ctx.globalAlpha = ph > .85 ? (1 - ph) / .15 : 1;
        dot(x, y, i % 3 ? '#ffffff' : '#bfe6ff');
      }
      ctx.globalAlpha = 1;
    }]);
  }
}

// ------------------------------------------------------------------ tapping someone: walk over, say hello
function folkAt(x, y) {
  let best = null, bd = 1e9;
  for (const n of folk) {
    if (n.inside || n.fade < 0) continue;
    if (Math.abs(x - n.x) <= 11 && y >= n.y - 48 && y <= n.y + 5) {
      const d = Math.hypot(x - n.x, y - (n.y - 20));
      if (d < bd) { bd = d; best = n; }
    }
  }
  return best;
}
function doorAt(x, y) {
  if (!Z.doors) return null;
  for (const k of FOLK_KEYS) {
    const d = Z.doors[FOLK[k].home];
    if (d && Math.abs(x - d[0]) < 11 && y > d[1] - 30 && y < d[1] + 2) return k;
  }
  return null;
}
let pending = null;
function releaseFolk() {
  if (pending && G.talk !== pending) { pending.talking = false; pending = null; }
}
function townTap(x, y) {
  if (G.zone !== 'town') return false;
  const n = folkAt(x, y);
  if (n) { greet(n); return true; }
  if (storeAt(x, y)) return storeTap();
  const k = doorAt(x, y);
  if (k) {
    const d = Z.doors[FOLK[k].home], n2 = npc(k);
    walkTo(d[0], d[1] + 8, () => {
      witch.dir = 'up';
      setTimeoutGame(() => bubble(n2.inside ? FOLK[k].shut : `Nobody's in. ${FOLK[k].name} is ${PLACES[n2.goal] || 'out and about'}.`,
                                  witch.x, witch.y - 60, 3.4), .2);
    });
    return true;
  }
  return false;
}
function greet(n) {
  n.talking = true; pending = n;
  const face = () => {
    faceToward(witch, n.x - witch.x, n.y - witch.y);
    faceToward(n, witch.x - n.x, witch.y - n.y);
    n.anim = `${n.dir}_idle`;
    setTimeoutGame(() => openTalk(n), .15);
  };
  if (Math.hypot(witch.x - n.x, witch.y - n.y) < 24) { face(); return; }
  const spots = [[0, 15], [-18, 2], [18, 2], [0, -12]].map(([dx, dy]) => [n.x + dx, n.y + dy]).filter(([x, y]) => free(x, y));
  spots.sort((a, b) => Math.hypot(a[0] - witch.x, a[1] - witch.y) - Math.hypot(b[0] - witch.x, b[1] - witch.y));
  const to = spots[0] || [n.x, n.y + 15];
  if (!walkTo(to[0], to[1], face)) face();
}

// ------------------------------------------------------------------ the talk card
function drawFace(cv, k, mood) {
  const c = cv.getContext('2d'), [x, y, w, h] = PE.folk[k].portrait[mood];
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, cv.width, cv.height);
  c.drawImage(peopleImg, x, y, w, h, 0, 0, cv.width, cv.height);
}
const heartRow = pts => { const n = heartsOf(pts); return [0, 1, 2, 3, 4].map(i => img(i < n ? 'heart' : 'heart_empty', .5)).join(''); };
// lines that only fit one stretch of the story: what they say instead, or null to leave it out for now
// (the lost dogs, the otter and the bridge pup have their own, in lostdogs.js and brook.js)
const LINE_NOW = {
  "You took in a fox kit? Good for you. Keep it warm and keep it fed.": () => rescued('fox') ? null : 'skip',
  'I built that paddock for a goat kid that was meant to come to me. She ran off into the hills.':
    () => rescued('goat') && "My goat kid eats everything. Fences, roses, my notes. I've never been happier.",
  "There's a goat kid up in the hills alone, bleating at night. She won't let me near.":
    () => rescued('goat') && 'You brought my goat kid home. Some nights I go out to the paddock just to hear her snore.',
  "I've pressed a flower for you in my best book. I'll give it to you one day.":
    () => questOf('june').i >= 3 && "Do you still have the star lily I pressed? Keep it somewhere dry. And somewhere you'll see it.",
  "I've started a scarf in your colours. No peeking.": () => questOf('pearl').i >= 3 ? 'skip' : null,
  "Here, it's finished. Well, nearly. Scarves are never really finished, they just get warmer.":
    () => questOf('pearl').i >= 3 ? "You're wearing it! Scarves are never really finished, you know. They just get warmer."
                                  : "Your scarf's nearly done. Just the fringe. And a bit more fringe.",
  "I finished it. You, the pups, the ranch at sunset. It's yours, if you'll have it.":
    () => questOf('basil').i >= 3 ? "Every time I walk past the ranch I check the window for Queso. He's always there. Just like I painted him."
                                  : "My big painting's nearly there. I just need the right yellow. And the right blue. And courage.",
  "The wood from your clearing is lovely stuff. Straight grain. Hazel's trees always were.":
    () => !cleared() && "Hazel's woods are full of good straight timber. If you ever clear a patch, save me some?",
  "I've drawn up plans for a proper doghouse. Theo doesn't know. Yet.": () => questOf('ada').i >= 2 ? 'skip' : null,
};
function lineFor(k, f) {
  const F = FOLK[k], h = new Date(clockNow()).getHours(), lv = heartsOf(f.pts);
  if (!f.met) return F.lines[0][0];
  if ((h >= 20 || h < 6) && f.n === 0) return (G.plainLine = F.night);
  const tier = lv === 0 ? 0 : lv <= 2 ? 1 : lv <= 4 ? 2 : 3;
  // the worry they'd only tell a friend comes once they have a heart or two
  const lines = F.lines[tier].map(l => { const now = LINE_NOW[l] && LINE_NOW[l](); return now === 'skip' ? null : now || l; }).filter(Boolean);
  return (G.plainLine = lines.length ? lines[(dayNum() + f.n) % lines.length] : F.lines[tier][0]);   // an everyday line (tales.js)
}
function openTalk(n, said, mood) {
  const k = n.key, F = FOLK[k], f = friend(k);
  pending = null;
  G.talk = n;
  const before = heartsOf(f.pts);
  let line = said;
  if (!line) {
    line = (k === 'bram' && bramRod(n)) || (k === 'mari' && mariThanks()) || lineFor(k, f);
    if (!f.met) { f.met = true; }
    if (!f.talked) { f.talked = true; f.pts += 1; hearts.push({x: n.x, y: n.y - 52, t: G.t}); }
    f.n++;
    persist();
  }
  drawFace($('#talk-face'), k, mood || (heartsOf(f.pts) >= 3 ? 'joy' : 'open'));
  $('#talk-job').textContent = F.job.toUpperCase();
  $('#talk-name').textContent = F.name;
  $('#talk-hearts').innerHTML = heartRow(f.pts);
  $('#talk-line').textContent = line;
  const wish = wishOf(k);
  const w = $('#talk-wish');
  if (wish && !f.wished) {
    w.innerHTML = `${img(ITEMS[wish].icon, .5)}<div>${F.name} is hoping for ${itemName(wish, 2).toLowerCase()} today.</div>`;
    w.classList.remove('gone');
  } else w.classList.add('gone');
  const sh = $('#talk-shop');
  sh.classList.toggle('gone', k !== 'felix');
  sh.disabled = false;
  sh.textContent = 'Shop';
  const g = $('#talk-gift');
  g.disabled = f.gifted;
  g.textContent = f.gifted ? 'Gift given' : 'Give a gift';
  show('#toast', false);
  show('#talk', true);
  if (heartsOf(f.pts) > before) setTimeoutGame(() => toast(`${F.name} ♥ ${heartsOf(f.pts)}`, 'Your friendship grew!', 'heart'), .4);
}
function closeTalk() {
  const n = G.talk;
  if (!n) return;
  show('#talk', false);
  G.talk = null;
  setTimeoutGame(() => { n.talking = false; if (!n.path.length && n.goal && n.goal !== 'home') faceStand(n, n.goal); }, .6);
}
$('#talk-bye').addEventListener('click', closeTalk);
$('#talk-gift').addEventListener('click', () => { if (G.talk) openGifts(G.talk.key); });
$('#talk-shop').addEventListener('click', () => { if (G.talk) { show('#talk', false); openShop('sell', false, false); } });

// ------------------------------------------------------------------ gifts: one a day each, from the bag
function openGifts(k) {
  const F = FOLK[k], f = friend(k), wish = f.wished ? null : wishOf(k);
  const items = Object.keys(save.bag).filter(i => save.bag[i] > 0 && ITEMS[i] && ['harvest', 'found', 'fish', 'dish'].includes(ITEMS[i].kind));
  const order = Object.keys(ITEMS);
  items.sort((a, b) => (b === wish) - (a === wish) || order.indexOf(a) - order.indexOf(b));
  show('#talk', false);
  if (!items.length) {
    openSheet('gift', `A gift for ${F.name}`, 'bag', `<p class="lede">Nothing to give yet. Harvest something at home, or pick berries and honey!</p>`);
    return;
  }
  const mark = i => i === wish ? '<span class="tag">Wished for!</span>' : f.known[i] === 'love' ? `<span class="tag love">${img('heart', .5)} Loves</span>` :
    f.known[i] === 'like' ? '<span class="tag">Likes</span>' : '';
  const rows = items.map(i => `<button class="pick" data-gift="${i}">${img(ITEMS[i].icon, Math.min(.75, 48 / iconSize(ITEMS[i].icon)[0]))}<div><b>${ITEMS[i].name}</b><small>${ITEMS[i].note || ''}</small></div>${mark(i)}<span class="count">×${save.bag[i]}</span></button>`).join('');
  openSheet('gift', `A gift for ${F.name}`, 'heart', `<p class="lede">One gift a day. Find out what ${F.name} loves!</p><div class="picks">${rows}</div>`);
  $('#sheet-body').querySelectorAll('[data-gift]').forEach(el => el.addEventListener('click', () => give(k, el.dataset.gift)));
}
function give(k, item) {
  const F = FOLK[k], f = friend(k), n = npc(k);
  if (f.gifted || !has(item)) return;
  const wish = f.wished ? null : wishOf(k);
  const kind = F.loves.includes(item) ? 'love' : F.likes.includes(item) ? 'like' : 'ok';
  const got = item === wish ? 'wish' : kind;
  G.sheet = null; show('#sheet', false);
  take(item, 1);
  f.gifted = true; f.known[item] = kind;
  const before = heartsOf(f.pts);
  f.pts += GIFT_PTS[got];
  for (let i = 0; i < (got === 'ok' ? 1 : got === 'like' ? 2 : 3); i++) hearts.push({x: n.x - 4 + i * 4, y: n.y - 52, t: G.t + i * .18});
  let thanks = null;
  if (got === 'wish') {
    f.wished = true;
    thanks = thankYou(k);
    setTimeoutGame(() => gain('seed_' + thanks, 2, n.x, n.y - 30), .5);
  }
  persist();
  openTalk(n, F.react[got], got === 'ok' ? 'open' : 'joy');
  if (thanks) setTimeoutGame(() => toast(`+2 ${ITEMS['seed_' + thanks].plural}`, `A thank-you from ${F.name}.`, 'seed_' + thanks), .9);
  else if (heartsOf(f.pts) > before) setTimeoutGame(() => toast(`${F.name} ♥ ${heartsOf(f.pts)}`, 'Your friendship grew!', 'heart'), .6);
}

// ------------------------------------------------------------------ the journal: rescues, and friends in town
function rescueLine() {
  const n = G.found.length;
  if (save.rescued.includes('fox')) return 'The fox kit lives with you now. More friends are out there, waiting.';
  if (G.done && typeof paid === 'function' && paid('fox')) return 'Nearly there! Go back to the hollow log after sunset and finish.';
  if (G.done) return 'Brew a honey-berry tart at home, then leave it by the hollow log after sunset.';
  return n === 3 ? 'All three clues found. Follow Yuuki!' : `${n} of 3 clues found in Whisperwood.`;
}
function whereNow(k) {
  const want = scheduled(k);
  if (!want) return 'Asleep at home';
  if (G.zone === 'town') { const n = npc(k); if (!n.inside) return `Now ${PLACES[n.goal] || 'out and about'}`; }
  return `Now ${PLACES[Array.isArray(want) ? want[0] : want]}`;
}
function openJournal(tab = 'next', sel) {                            // it opens on Up next (upnext.js)
  G.journalTab = tab;
  const tabs = `<div class="tabs"><button class="tabbtn${tab === 'next' ? ' on' : ''}" data-jtab="next">Up next</button>` +
    `<button class="tabbtn${tab === 'story' ? ' on' : ''}" data-jtab="story">Friends</button>` +
    `<button class="tabbtn${tab === 'fish' ? ' on' : ''}" data-jtab="fish">Fish</button>` +
    (save.bloom && save.bloom.shown ? `<button class="tabbtn${tab === 'tree' ? ' on' : ''}" data-jtab="tree">Everbloom</button>` : '') + '</div>';
  const bind = () => {
    $('#sheet-body').querySelectorAll('[data-jtab]').forEach(el => el.addEventListener('click', () => openJournal(el.dataset.jtab)));
    $('#sheet-body').querySelectorAll('[data-fish]').forEach(el => el.addEventListener('click', () => {
      const top = $('#sheet-body').scrollTop; openJournal('fish', el.dataset.fish); $('#sheet-body').scrollTop = top;
    }));
  };
  if (tab === 'next') { openSheet('journal', 'Journal', 'book', tabs + upNextHtml()); bind(); bindUpNext(); return; }
  if (tab === 'fish') { openSheet('journal', 'Journal', 'book', tabs + fishLog(sel)); bind(); return; }
  if (tab === 'tree') { openSheet('journal', 'Journal', 'book', tabs + bloomLog()); bind(); return; }       // ranch.js
  const met = FOLK_KEYS.filter(k => save.folk && save.folk[k] && save.folk[k].met);
  const friends = FOLK_KEYS.map(k => {
    const F = FOLK[k], f = save.folk && save.folk[k];
    if (!f || !f.met) return `<div class="friend locked"><div class="tile face sm"><canvas data-face="${k}" width="120" height="112" class="sil"></canvas></div><div><b>???</b><small>Someone in Bramblebrook</small></div></div>`;
    const loves = Object.keys(f.known).filter(i => f.known[i] === 'love').map(i => img(ITEMS[i].icon, .5)).join('');
    return `<div class="friend"><div class="tile face sm"><canvas data-face="${k}" width="120" height="112"></canvas></div><div><b>${F.name} <span class="job">${F.job}</span></b>` +
      `<div class="hearts">${heartRow(f.pts)}</div><small>${whereNow(k)}${loves ? ` · loves ${loves}` : ''}</small></div></div>`;
  }).join('');
  const town = zones.town && (save.rescued.includes('fox') || met.length);
  openSheet('journal', 'Journal', 'book', tabs + `<h4>Rescues <small>${save.rescued.length} home</small></h4>${friendsHtml()}` +
    (town ? `<h4>Bramblebrook friends <small>${met.length} of ${FOLK_KEYS.length}</small></h4>${friends}` : ''));
  bind();
  $('#sheet-body').querySelectorAll('[data-face]').forEach(cv => drawFace(cv, cv.dataset.face, 'open'));
}

// ------------------------------------------------------------------ arriving
function townEntered(id) {
  if (id !== 'town') return;
  placeFolk();
  if (!save.tut.town) {
    save.tut.town = 1; persist();
    setTimeoutGame(() => toast('Bramblebrook', 'Say hello to the neighbours! Tap someone to chat. A gift a day makes friends faster.', 'heart'), 3);
  }
}
