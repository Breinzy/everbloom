'use strict';
// Evenings by the fire: the end of each chapter.
//
// The fourteen rescues up in the valley come in six chapters (EVE_NEED). At the end of each
// the dormouse doesn't send her out for the next one: he asks her to sit down. There's a
// fire at the ranch that night, and everyone she's brought home is round it, more of them
// each time (anyone from the mine as well), with the neighbours whose dogs she found. It's a close-up: she lights the fire (three taps), and
// then it's hers: tap anybody to say hello, toast a marshmallow and give it to someone.
// When she's ready he takes everybody's photograph and tells a story about Hazel, and the
// sparks draw it in the sky. Then bed, a new chapter in the morning, and a new friend to find.
//
// It's his next call like any other (leafpost.js, as 'eve'): a card with "Home to the fire".
// She can leave it, and it'll keep; a friend she finds by herself meanwhile still counts.
//
// From the first one on there's a fire pit by the Everbloom. Tap it any night to sit there
// again, with everybody, and hear any of the stories. The photographs are in the journal.
//
// save.eve: {n: evenings had, day: {n: the day}, mm: marshmallows}; each photo is its own
// key in the browser's storage (everbloom.photo.0 to .5), so the save stays small
// Loaded after christmas.js; shares the page's globals.

const EVE_NEED = [3, 6, 9, 11, 13, 14];                                    // of the fourteen: the ones down the mine don't hurry it, or hold it up
const CHAPTERS = ['Little Eyes in the Dark', 'Past the Brambles', 'The Quiet Woods', 'Lost and Found', 'Follow That Nose', 'The Last One Home'];
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty', 'Twenty-one', 'Twenty-two', 'Twenty-three', 'Twenty-four'];
const eveHome = () => PATH.filter(pathDone).length;
const eveExtra = () => CAVERS.concat(ISLANDERS).filter(rescued);          // the ones from down the mine, and from the island
const eveGuests = () => eveHome() + eveExtra().length;                     // everybody she's brought home, wherever from
const eveTale = i => EVES[i].tale.map(p => typeof p === 'function' ? p() : p);
function eveS() {
  if (!save.eve) {                                                        // a game from before the evenings: only the latest one's still to come
    const d = eveHome();
    save.eve = {n: Math.max(0, EVE_NEED.filter(n => d >= n).length - 1), day: {}, mm: 0};
  }
  return save.eve;
}
const eveDue = () => !!save && !G.intro && eveS().n < 6 && eveHome() >= EVE_NEED[eveS().n];
const eveLeft = () => eveS().n < 6 ? Math.max(0, EVE_NEED[eveS().n] - eveHome()) : 0;    // how many more, till the next fire

// ------------------------------------------------------------------ what he says, and what he tells
// ask: his card; tale: the pages; sky: what the sparks draw, as lines through points in a box 100 by 62
const EVES = [
  {ask: 'Three home already! Come and sit down tonight. There’s going to be a fire, by the old stump. I’ve asked everybody, and everybody said yes.',
    title: 'The first fox',
    tale: ['Shall I tell you about the very first one? Hazel was nine. She’d been sent to stay with her gran, right here, and she was cross about it.',
           'It snowed. And there under the Everbloom was a fox kit, no bigger than a mitten. It wouldn’t come to anybody. So Hazel sat down.',
           'She didn’t call it, and she didn’t chase it. She only sat, till her nose went blue. And in the end it walked up and got into her lap.',
           'Her gran came out with a blanket, and took one look. “Well,” she said. “That’s two of you staying, then.”',
           'And it was. She stayed for good. It always starts with one fox, you know.'],
    sky: [[[12, 4], [30, 20], [50, 16], [70, 20], [88, 4], [90, 32], [70, 52], [50, 62], [30, 52], [10, 32], [12, 4]], [[32, 34], [38, 31]], [[62, 31], [68, 34]], [[46, 48], [54, 48], [50, 53], [46, 48]]]},
  {ask: 'Six of them! We ought to have a fire tonight. Everybody keeps asking me, and I’ve put some lights up now, so we’ll have to.',
    title: 'The supper bell',
    tale: ['Hazel had a bell by the back door. Ding, ding, ding, and everybody came running. You could feel the hooves from down in the roots.',
           'One winter there was one supper too few. She counted heads. She counted bowls. The next night, it was the same again.',
           'So she put an extra bowl out on the step. In the morning it was licked clean, and there was one small paw print in the butter.',
           'It took three weeks before it let her see it. She never went looking. She just went on putting out the bowl.',
           'That’s the trick with shy ones. You don’t chase them. You leave a light on, and something nice on the step.'],
    sky: [[[50, 8], [66, 15], [72, 36], [86, 50], [14, 50], [28, 36], [34, 15], [50, 8]], [[50, 8], [37, 0], [36, 10], [50, 8], [64, 0], [63, 10], [50, 8]], [[50, 50], [46, 58], [54, 58], [50, 50]]]},
  {ask: 'Nine friends home! Did you feel how quiet the woods went, just now? The good kind of quiet. I think it’s a night for a fire.',
    title: 'The stag at the window',
    tale: ['One January, Hazel was poorly. No bell. No boots on the step. We all sat in a row on the landing and worried.',
           'At midnight I looked out. And there he was in the snow, right under her window. The white stag. He’d never once come down from his glade.',
           'He stayed all that night. And the next one, and the next. He didn’t do anything. He only stood where she could see him.',
           'On the fourth morning she got up and made porridge. “Well,” she said, “I couldn’t leave him standing out there.”',
           'Sometimes that’s all there is to do for somebody. Stand where they can see you. It’s more than you’d think.'],
    sky: [[[50, 62], [40, 48], [36, 36], [22, 31], [35, 28], [65, 28], [78, 31], [64, 36], [60, 48], [50, 62]], [[42, 28], [34, 16], [16, 12]], [[34, 16], [30, 0]], [[24, 14], [18, 2]], [[58, 28], [66, 16], [84, 12]], [[66, 16], [70, 0]], [[76, 14], [82, 2]]]},
  {ask: 'Eleven! And I can smell buns coming up the lane, which means company. Light the fire, would you? I’ll budge everybody up.',
    title: 'The lantern on the gatepost',
    tale: ['People lose things. Gloves. Dogs. The way home. So Hazel hung a lantern on the gatepost, and she lit it every single night.',
           '“You never know who’s running late,” she’d say. We had a postman once. We had a duck. We had the same duck again, on the Tuesday.',
           'One night the wind blew it out, and Hazel was fast asleep. So I climbed up the post myself, and I asked a firefly. Nicely.',
           'He wasn’t best pleased. But he sat in there till morning, being a lantern, and two lambs and a bicycle came home by him.',
           'Being a light for somebody doesn’t take much, you see. You only have to be where they’re looking.'],
    sky: [[[50, 8], [43, 3], [50, 0], [57, 3], [50, 8]], [[50, 8], [28, 18], [72, 18], [50, 8]], [[34, 18], [34, 50], [66, 50], [66, 18]], [[26, 57], [74, 57], [66, 50], [34, 50], [26, 57]], [[50, 44], [43, 36], [50, 24], [57, 36], [50, 44]]]},
  {ask: 'Thirteen! We’re going to need a bigger log. Come and get warm tonight. You’ve earned it, after all that walking.',
    title: 'Hazel’s basket',
    tale: ['When the miners went home, they left the dark behind them, and little things got lost in it. So Hazel packed a basket.',
           'Sandwiches, a broom, and a ball of wool, so she could find her way back. Every Sunday, one floor further than the last.',
           'When her knees got tired she put in a bench. And then one on the next landing. “Somebody else’ll want a sit down,” she said.',
           'She never did get to the bottom. She used to say it was a pity, and that somebody ought to. She’d look at me when she said it. I’m a dormouse.',
           () => mineS().deepest > 0 ? 'And then along came you, with a pickaxe and two dogs. Oh, she’d have laughed. She’d have had to sit down on her own bench.'
             : 'It’s all still down there, benches and all, if you ever fancy a look. Take a broom. And a sandwich. And then come and tell me.'],
    sky: [[[14, 28], [22, 9], [50, 0], [78, 9], [86, 28]], [[6, 28], [94, 28], [90, 36], [10, 36], [6, 28]], [[14, 36], [24, 62], [76, 62], [86, 36]], [[34, 36], [38, 62]], [[50, 36], [50, 62]], [[66, 36], [62, 62]]]},
  {ask: 'Not one. You’ve brought every last one of them home. So there’s a fire tonight, and I’ve asked the whole valley. And I do mean the whole valley.',
    title: 'The ribbon',
    tale: ['I’ve been saving this one. It’s the last evening. Hazel was sitting just there, where you are, with a blanket and a cup of tea.',
           'She was too old to keep the ranch by then. The animals had gone off into the woods, and the tree had gone quiet. She tied her ribbon round it, in a bow.',
           '“Somebody’ll come,” she said. I said, who? She thought about it. “Somebody who’d sit down in the snow for a fox,” she said.',
           'So I curled up in the roots to wait. I’m very good at it. I waited forty years. And one night there was a car at the gate.',
           'Two dogs, one cat, a great many boxes. And in the morning, up in Whisperwood, by a hollow log, I heard somebody stop. And it was you.'],
    sky: [[[50, 62], [18, 34], [9, 18], [18, 4], [35, 3], [50, 17], [65, 3], [82, 4], [91, 18], [82, 34], [50, 62]], [[50, 48], [32, 32], [28, 23], [36, 15], [50, 27], [64, 15], [72, 23], [68, 32], [50, 48]]]},
];

// ------------------------------------------------------------------ everyone's place round the fire: x, and where their feet are
// art: the sprite's name, without its mood; say: what happens when she says hello
const EVE_WHO = {
  her: {at: [75, 148], say: ['You lean on Alec’s shoulder. It’s exactly the right height.', 'Warm toes, cold nose. This is the life you wished for.']},
  alec: {at: [97, 148], say: ['“Best seat in the valley,” says Alec. He isn’t looking at the fire.', '“Remember the flat?” says Alec. “You couldn’t even have a candle.”', 'Alec tucks the blanket round your feet without being asked.', '“I’m not crying. It’s the smoke,” says Alec. There isn’t any smoke.']},
  dm: {at: [133, 147], voice: 'squeak', say: ['“I like to count everybody,” he says. “I’ve lost count twice. Isn’t it wonderful?”', '“Ready when you are for the story. No hurry. I’m a dormouse.”']},
  cat: {pet: true, at: [54, 137], voice: 'mrrp', say: ['Queso is on the log because the log is warm. It’s nothing to do with you. He’s purring.', 'Queso has decided the blanket is his. You may use a corner of it.']},
  grey: {pet: true, at: [27, 162], voice: 'arf', say: ['Yuuki’s watching the marshmallows very, very hard.', 'Yuuki sneezes at a spark, and is extremely proud of herself.', 'Yuuki’s brought a stick for the fire. She’s changed her mind. It’s her stick.']},
  blonde: {pet: true, at: [150, 167], voice: 'yip', say: ['Pika sits very straight, and looks into the fire. She knew you’d all be here.', 'Pika lets you scratch her chin. Just the once. Well, twice.']},
  fox: {art: 'fox', at: [52, 172], voice: 'yap', nm: 'The fox kit', say: ['It’s curled up on your foot. You can’t move now. Those are the rules.', 'It turned around three times. It’s about to lie down. Any minute now.']},
  bunny: {art: 'bunny', at: [121, 173], voice: 'squeak', nm: 'The bunny', say: ['Thump, thump, thump. That’s a happy one.', 'It’s eating somebody’s bootlace. It might be Alec’s.']},
  hedgehog: {art: 'hog', at: [104, 199], voice: 'sniff', nm: 'The hedgehog', say: ['It’s so warm that it’s gone nearly flat.', 'It has a leaf on. It says that’s its blanket.']},
  otter: {art: 'otter', at: [66, 203], voice: 'squeak', nm: 'The otter pup', say: ['It keeps moving the logs. It’s learned a lot about logs.', 'It’s holding hands with the hedgehog. Carefully.']},
  fawn: {art: 'fawn', at: [15, 184], voice: 'huff', nm: 'The fawn', say: ['It thinks you can’t see it. You’re very good at pretending.', 'It’s braver than it was at the lake. It came all the way to the light.']},
  redpanda: {art: 'panda', at: [155, 186], voice: 'squeak', nm: 'The red panda', say: ['It’s found the highest cushion. It’s sitting on two.', 'It has its tail over its feet, like a very good scarf.']},
  goat: {art: 'evg', at: [38, 192], voice: 'bleat', nm: 'Pip', say: ['Pip has eaten the end off the kindling. And the string.', 'Pip hopped over the whole fire. Nora’s pretending that she didn’t see.']},
  owl: {art: 'owl', at: [9, 62], voice: 'hoot', nm: 'The owl', say: ['It’s humming the song you two made up. It’s got the hard bit right.', 'It’s keeping a lookout. All’s well. Hoo.']},
  stag: {art: 'stag', at: [160, 134], voice: 'huff', nm: 'The white stag', say: ['He’s standing right at the edge of the light, where everyone can see him.', 'He bows his head to you. The stars on his antlers are the real ones, tonight.']},
  dragon: {art: 'dragon_home', at: [134, 193], voice: 'arf', nm: 'Dragon', say: ['Theo says he lit the fire himself, with his breath. Dragon looks very modest.', 'Dragon’s asleep on Theo’s kite. Nobody’s flying anything tonight.']},
  'dog:biscuit': {art: 'nf_corgi', at: [60, 218], voice: 'arf', nm: 'Biscuit', say: ['Biscuit has had one bun. And another. And that was somebody’s hat.', 'Biscuit wiggles her whole back half at you.']},
  batpup: {art: 'bat_hang', at: [108, 101], voice: 'squeak', nm: 'The bat pup', say: ['It’s hanging off the lights by both feet. It lets go with one. It’s waving!', 'From up there you’re all upside down. It thinks that’s very funny.']},
  'dog:clementine': {art: 'nf_beagle', at: [123, 208], voice: 'whine', nm: 'Clementine', say: ['Clementine’s nose is going like anything. So many marshmallows. Only one nose.', 'Clementine puts her chin on your knee, and sighs.']},
  mole: {art: 'mole', at: [85, 214], voice: 'sniff', nm: 'The mole', say: ['It came the straight way, underground. It’s only a bit late.', 'It can’t see the stars. So you tell it about them.']},
  'dog:juniper': {art: 'nf_husky', at: [155, 208], voice: 'arf', nm: 'Juniper', say: ['Juniper is much too warm. She won’t move for anything, though.', 'Juniper howls, once, at the moon. Everyone claps.']},
  axolotl: {art: 'axo', at: [14, 206], tub: true, voice: 'squeak', nm: 'The axolotl', say: ['It came in a bucket, so as not to miss anything. It’s smiling. It means it.', 'It waves at everybody. Everybody waves back.']},
  'dog:domino': {art: 'nf_dalmatian', at: [139, 221], voice: 'yip', nm: 'Domino', say: ['Domino has soot on her spots. Or spots on her soot.', 'Felix has brought her a very small, very smart bow tie. She’s eaten it.']},
  tortoise: {art: 'tort', at: [109, 220], voice: 'huff', nm: 'The tortoise', say: ['It’s been walking towards the fire since teatime. Nearly there!', 'It’s met everybody now. It started with nobody at all.']},
  snowleopard: {art: 'leo', at: [34, 221], voice: 'mrrp', nm: 'The snow leopard cub', say: ['It’s hiding behind its own tail. You’d never find it. (It’s right there.)', 'It’s never been this warm. It keeps checking that it’s allowed.']},
  monkey: {art: 'il_monkey_hang', hang: 1, at: [58, 104], voice: 'eek', nm: 'The monkey', say: ['It’s hanging off the lights by one hand. It has a marshmallow in the other three.', 'It’s going through Alec’s hair. It’s found a twig.']},
  piglet: {art: 'il_piglet', at: [84, 232], voice: 'oink', nm: 'The piglet', say: ['It’s had eleven marshmallows. It’s looking at yours.', 'It’s brought its own mud.']},
  cockatoo: {art: 'il_cockatoo', at: [162, 84], perch: 1, voice: 'squawk', nm: 'The cockatoo', say: ['It’s doing the dance. Everybody’s being very polite about it.', '“Once upon a time,” it says. That’s all it knows so far.']},
  turtle: {art: 'il_turtle', at: [15, 226], voice: 'huff', nm: 'The turtle', say: ['It’s facing away from the fire. It’ll work it out.', 'It’s walked here from the pond. It set off on Thursday.']},
  mari: {folk: true, at: [12, 137], say: ['“I used to see lights up here when I was little,” says Nora. “I’d forgotten that. Thank you.”']},
  theo: {folk: true, at: [141, 141], say: ['“Can we do this EVERY night?” says Theo. “Can I LIVE here?”']},
  rosie: {folk: true, at: [32, 134], say: ['“I’ve brought buns,” says Rosie. “I’ve brought all the buns.”']},
  june: {folk: true, at: [50, 131], say: ['June’s made everyone a daisy chain. Even the stag. He’s wearing it.']},
  bram: {folk: true, at: [120, 131], say: ['“Good fire,” says Bram. From Bram, that’s a speech.']},
  felix: {folk: true, at: [22, 114], say: ['“I’m not selling anything tonight,” says Felix. “…Marshmallow? Half price?”']},
  pearl: {folk: true, at: [42, 112], say: ['“She’d have loved this, you know,” says Pearl. “She’d have complained about the noise, and loved it.”']},
  ada: {folk: true, at: [130, 112], say: ['“Theo’s asleep on his feet,” whispers Ada. “Don’t tell him. He’ll wake up to argue.”']},
  basil: {folk: true, at: [148, 112], say: ['“Nobody move,” says Basil. “It’s perfect. I’m painting all of it. …The goat’s moved.”']},
};
const EVE_FOLK = {mari: 'goat', theo: 'dragon', rosie: 'dog:biscuit', june: 'dog:clementine', bram: 'dog:juniper', felix: 'dog:domino'};     // who comes along with whom
const EVE_YUM = [
  ['Still cold in the middle! Nobody minds a bit.', 'Hardly toasted, and gone in one.'],
  ['Warm, and a bit squashy. Gone in one!', 'Mmm! Is there another?'],
  ['Golden all over. That’s the best marshmallow in the valley.', 'Perfect! There’s a very happy noise, and then a sticky silence.', 'Golden! It’s stuck to a nose now. That nose has never been happier.'],
  ['Extra crispy. Some people like them best that way.', 'Crunch! A marshmallow with a crust. Very grown-up.'],
];

function eveCast(n, all) {
  const up = PATH.filter((k, i) => all ? i < EVE_NEED[n] : pathDone(k)), last = up.length === PATH.length, home = up.concat(eveExtra());
  const folks = Object.keys(EVE_FOLK).filter(f => home.includes(EVE_FOLK[f])).concat(last ? ['pearl', 'ada', 'basil'] : []);
  return ['her', 'alec', 'dm', 'cat', 'grey', 'blonde'].concat(home.filter(k => EVE_WHO[k]), folks)
    .map((k, i) => ({k, W: EVE_WHO[k], hop: -9, joy: 0, blink: G.t + 1 + Math.random() * 4, ph: i * 1.7, x: EVE_WHO[k].at[0], y: EVE_WHO[k].at[1], next: G.t + 4 + Math.random() * 14, i: 0}));
}

// ------------------------------------------------------------------ he asks her: his next call, like any other
const EVE_PIT = [556, 558];                                                // the fire pit at the ranch: its middle, and where it stands (off the path, and clear of the little ones round the tree)
HEARD.eve = {t: 'A fire at the ranch tonight', say: ''};
const eveIdea = () => ({key: 'eve', icon: 'campfire', text: 'A fire at the ranch tonight', zone: 'home', at: [EVE_PIT[0], EVE_PIT[1] - 8], who: 'eve',
  plain: 'At the ranch, by the Everbloom. Everybody’s coming. Tap the leaf whenever you’re ready.'});
const _pikaSeesEv = pikaSees;
pikaSees = function (o) { return o.key === 'eve' ? 'Something warm, with everybody in it. They’re saving you the middle.' : _pikaSeesEv(o); };
function openEveCall(how) {
  const n = eveS().n, job = how === 'leaf' ? `A leaf from ${dmName()}` : how === 'him' ? undefined : 'On your leaf';
  const card = () => dmCard({face: 'joy', job, line: n < 5 ? EVES[n].ask.replace(/^(Three|Six|Nine|Eleven|Thirteen)\b/, NUM[eveGuests()]) : EVES[n].ask,   // (an old game can have more)
   
    extra: `<div class="call"><span class="cring">${fitImg('campfire', 46, 42)}</span><div><b>A fire at the ranch tonight</b><small>${NUM[eveGuests()]} friends, and you two</small></div></div>` + (how ? '' : hereHtml(G.zone)),
    btns: [...laterBtn('In a bit'), {label: 'Home to the fire', way: 1, on: () => { dmClose(); eveStart(); }}]});
  if (leafS().now !== 'eve') { leafS().now = 'eve'; leafS().got.eve = dayKey(); persist(); }
  goalSet(eveIdea());
  if (sfxOn()) FX.jingle('leaf');
  if (n < 5) { card(); return; }
  const next = (face, line, label, on) => dmCard({face, line, job, intro: true, btns: [{label, on}]});
  next('open', 'Shh. Listen.', 'I’m listening', () => next('closed', 'Nothing! Nobody crying, nobody cold, nobody lost. Not anywhere, not in the whole valley.', 'Nobody?', card));
}

// ------------------------------------------------------------------ the chapter's title, on the dark
document.body.insertAdjacentHTML('beforeend', '<div id="chapter" aria-hidden="true"><small></small><b></b><i></i></div>');
document.head.insertAdjacentHTML('beforeend', `<style>
#chapter, .evlist .btn, .photo { font-variant-ligatures: none; }
#chapter { position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 24px; text-align: center; background: #1b1420; color: #fff6e6; opacity: 0; pointer-events: none; transition: opacity .7s; }
#chapter.on { opacity: 1; pointer-events: auto; }
#chapter small { font-size: 13px; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; color: #ffc98a; }
#chapter b { font-family: 'Pixelify Sans', sans-serif; font-weight: 500; font-size: 30px; line-height: 38px; }
#chapter i { font-style: normal; font-size: 15px; color: #cbb6d8; }
#cu-card.evst #cu-how, #cu-card.evst #cu-top { display: none; }
.evs { display: flex; gap: 12px; align-items: flex-start; text-align: left; min-height: 92px; }
.evs img { width: 58px; height: auto; image-rendering: pixelated; flex: none; margin-top: 2px; }
.evs p { margin: 0; font-size: 15px; line-height: 20.5px; font-weight: 400; }
#cu-card .evs p::before { content: ''; float: right; width: 24px; height: 20px; }   /* (round the little x) */
.evlist { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .evlist .btn { font-size: 14px; padding: 9px 6px; }
.chapline { display: flex; gap: 12px; align-items: center; margin: 2px 0 12px; } .chapline b { display: block; } .chapline small { display: block; opacity: .75; } .chapline .cring { flex: none; }
.photos { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin: 6px 0 14px; }
.photo { appearance: none; border: 0; background: #fff; padding: 6px 6px 7px; border-radius: 5px; box-shadow: 0 2px 6px rgba(60, 30, 60, .28); font: inherit; font-size: 12px; line-height: 15px; font-weight: 400; color: inherit; transform: rotate(-1.4deg); }
.photo:nth-child(even) { transform: rotate(1.6deg); } .photo img { display: block; width: 100%; aspect-ratio: 172 / 200; object-fit: cover; image-rendering: pixelated; border-radius: 3px; margin-bottom: 5px; background: #4b4a85; }
.photo.big { display: block; width: min(100%, 300px); margin: 4px auto 14px; padding: 10px 10px 12px; font-size: 14px; transform: none; text-align: center; } .photo.big img { aspect-ratio: auto; }
.till { display: flex; gap: 8px; align-items: center; margin: 10px 0 0; font-size: 13px; font-weight: 400; opacity: .85; }
</style>`);
const CH = {then: null, till: 0};
function chapterCard(kick, title, sub, then) {
  const c = $('#chapter');
  c.children[0].textContent = kick; c.children[1].textContent = title; c.children[2].textContent = sub || '';
  c.classList.add('on');
  CH.then = then; CH.till = performance.now() + 3400; CH.from = performance.now();
  if (sfxOn()) FX.jingle('chapter');
  setTimeout(chapterOff, 3400);
}
function chapterOff() {
  if (!CH.then || performance.now() < CH.till - 40) return;
  const f = CH.then;
  CH.then = null;
  f();
  setTimeout(() => $('#chapter').classList.remove('on'), 120);
}
$('#chapter').addEventListener('click', () => { if (CH.then && performance.now() - CH.from > 700) { CH.till = 0; chapterOff(); } });
// a flint, the fire catching (a warm low breath, no hiss), and an old camera
FX.flint = (o = {}) => { const k = o.k ?? 1, t = SND.now(); SND.tone({t, f: 2100, f2: 1500, type: 'triangle', d: .05, peak: .035 * k}); FX.crackle({k, t}); FX.crackle({k: k * .7, t: t + .09}); };
FX.catches = (o = {}) => { const k = o.k ?? 1, t = SND.now(); SND.tone({t, f: 90, f2: 170, d: .7, peak: .07 * k, lp: 420}); for (let i = 0; i < 6; i++) FX.crackle({k, t: t + .06 + i * .11}); };
FX.shutter = (o = {}) => { const k = o.k ?? 1, t = SND.now(); SND.tone({t, f: 900, f2: 500, type: 'triangle', d: .03, peak: .05 * k}); SND.tone({t: t + .12, f: 620, f2: 380, type: 'triangle', d: .05, peak: .045 * k}); };
JINGLES.chapter = [[64, 0, 2, .5], [71, .28, 2, .5], [76, .56, 2.6, .6], [80, .84, 3, .5]];
const chapterName = n => n < 6 ? [`Chapter ${NUM[n + 1].toLowerCase()}`, CHAPTERS[n]] : ['And after that', 'Everybody Home'];

// ------------------------------------------------------------------ the evening itself
const EV = {on: null, town: null}, EV_SHEETS = ['hearth', 'closeup', 'fawn', 'owl', 'brook', 'minefriends', 'islanders', 'stag'];
function eveArt() {
  hxArt(Z); fawnArt(Z); owlArt(Z); brookArt(Z); mfArt(Z); stagArt(Z); cuArt(Z);
  if (!Z.sprites.evg_open && zones.town) {                                // Pip lives in town, so his pictures do too
    EV.town = EV.town ?? SHEETS.push(zones.town.atlas) - 1;
    for (const m of ['open', 'closed', 'joy']) Z.sprites['evg_' + m] = zones.town.Z.sprites['goat_' + m].slice(0, 4).concat(EV.town);
  }
}
// o: {again} an ordinary night by the fire, no chapter in it; {peek: n} the playtest panel's look at any of them
function eveStart(o = {}) {
  if (EV.on || MG || G.sleeping) return;
  if (EV_SHEETS.some(n => ART[n].state !== 'ready')) { artWait(EV_SHEETS.join(' '), () => eveStart(o), () => true); return; }      // (everybody's picture, before anybody sits down)
  closeSheet(); show('#goal', false); show('#bubble', false); hideToast();
  G.busy = true;
  veil(1, .7, () => {
    enterZone('home', 'start');
    const f = nearestFree(EVE_PIT[0] - 4, EVE_PIT[1] + 16) || [witch.x, witch.y];
    Object.assign(witch, {x: f[0], y: f[1], path: [], arrive: null, dir: 'up'});
    updateCamera(0, true);
    if (o.peek === undefined) {                                           // the sun goes down (and the garden gets whatever rain was coming)
      const now = clockNow(), h = new Date(now).getHours();
      if (h >= 5 && h < 20) { const t = nextAt(20, now); passTime(now, t); G.clock = t; save.clock = t; refreshDaily(); persist(); }
    }
    setTimeoutGame(() => { G.busy = false; eveOpen(o); G.veil = {a: 0, to: 0, rate: 1}; }, .25);
  });
}
function eveOpen(o) {
  eveArt();
  const n = o.peek ?? (o.again ? Math.max(0, eveS().n - 1) : eveS().n);
  EV.on = {n, again: !!o.again, peek: o.peek !== undefined, t: G.t, step: 'light', taps: 0, lit: 0, cast: eveCast(n, o.peek !== undefined), mm: null, sparks: [], tale: n, page: 0, flash: -9, told: false, given: 0, snap: false};
  mgStart({k: 'evening', how: o.again ? 'Everybody’s here already. Light the fire! Three taps should do it.' : 'You’re the guest of honour, so you get to light it. Three taps should do it!',
    tap: eveTap, drag: eveDrag, drop: eveDrop, tick: eveTick, under: eveUnder, items: eveItems, fx: eveFx, abort: eveAbort,
    cu: {w: 172, h: 222, bg: xmSnowy() ? 'ev_snow' : 'ev_dusk', place: o.again ? 'By the fire' : n === 5 ? 'The whole valley' : `${NUM[o.peek !== undefined ? EVE_NEED[n] : eveGuests()]} friends home`, panel: 184}});
}
const eveAt = k => EV.on.cast.find(c => c.k === k);
const eveJump = (c, secs = 1.6) => { c.hop = G.t; c.joy = G.t + secs; };
function eveTools() {
  const E = EV.on;
  $('#cu-card').classList.remove('evst');
  ckPanel({tools: [{k: 'mm', label: E.mm ? 'Put it back' : 'Marshmallow', icon: 'mallow', on: !!E.mm}, {k: 'tale', label: E.told && !E.again ? 'Goodnight' : 'Story time', icon: E.told && !E.again ? 'moon' : 'campfire', go: E.told || G.t - E.lit > 25}].concat(E.again ? [{k: 'bed', label: 'Goodnight', icon: 'moon'}] : [])});
}
$('#cu-tools').addEventListener('click', e => {
  const b = e.target.closest('[data-ck]'), E = EV.on;
  if (!b || !E || !MG || MG.k !== 'evening') return;
  if (b.dataset.ck === 'mm') { E.mm = E.mm ? null : {x: 120, y: 196, tx: 120, ty: 196, d: 0}; rxSound('pop', {k: .5}); cuHow(E.mm ? 'Hold it over the fire. Golden’s best, but nobody’s fussy.' : eveFreeHow()); eveTools(); }
  else if (b.dataset.ck === 'tale') { E.mm = null; E.told && !E.again ? eveBed() : E.again ? eveList() : evePhoto(); }
  else if (b.dataset.ck === 'bed') eveBed();
});
const eveFreeHow = () => EV.on.told ? 'Stay as long as you like. Nobody’s in a hurry.' : 'Everyone’s here! Tap anybody to say hello, and ask for the story when you’re ready.';

function eveTap(x, y) {
  const E = EV.on;
  if (E.step === 'light') {
    if (Math.hypot(x - 86, (y - 168) * 1.2) < 42) {
      E.taps++;
      for (let i = 0; i < 9; i++) E.sparks.push({x: 80 + Math.random() * 12, y: 170, vx: (Math.random() - .5) * 34, vy: -24 - Math.random() * 34, t: G.t, life: .5 + Math.random() * .5});
      rxSound(E.taps < 3 ? 'flint' : 'catches', {k: .8});
      if (E.taps < 3) { ckNote(E.taps); cuHow(E.taps === 1 ? 'Ooh, a spark! Again!' : 'It’s caught! Once more…'); }
      else { E.lit = G.t; E.step = 'free'; ckJingle('done'); E.cast.forEach((c, i) => setTimeoutGame(() => { if (EV.on === E) eveJump(c); }, .2 + i * .05)); cuHow(eveFreeHow()); eveTools(); }
      return;
    }
  }
  const c = eveHit(x, y);
  if (E.mm) {
    if (c && !eveOverFire(x, y)) { eveGive(c); return; }
    E.mm.tx = x; E.mm.ty = y - 6; return;
  }
  if (!c) { if (E.step !== 'light' && eveOverFire(x, y)) { for (let i = 0; i < 6; i++) E.sparks.push(eveSpark()); rxSound('crackle', {k: .8}); } return; }
  eveJump(c);
  hearts.push({x: c.x, y: c.top - 2, t: G.t});
  if (c.W.voice && say1[c.W.voice]) say1[c.W.voice](); else ckNote(2 + c.i % 4);
  if (E.step !== 'tale') cuHint(c.W.say[c.i++ % c.W.say.length], 5);
}
const eveOverFire = (x, y) => Math.abs(x - 86) < 17 && y > 134 && y < 186;
function eveHit(x, y) {
  let best = null;
  for (const c of EV.on.cast) if (c.top !== undefined && Math.abs(x - c.x) < c.hw + 3 && y > c.top - 3 && y < c.y + 4 && (!best || c.y > best.y || Math.abs(x - c.x) < Math.abs(x - best.x) - 6)) best = c;
  return best;
}
function eveDrag(x, y) { const m = EV.on.mm; if (m) { m.tx = x; m.ty = y - 12; m.drag = true; } }
function eveDrop() {
  const E = EV.on, m = E.mm;
  if (!m || !m.drag) return;
  m.drag = false;
  const c = eveHit(m.tx, m.ty + 6);
  if (c && !eveOverFire(m.tx, m.ty)) eveGive(c);
}
const eveDone = d => d < .16 ? 0 : d < .45 ? 1 : d < .86 ? 2 : 3;
function eveGive(c) {
  const E = EV.on, lv = eveDone(E.mm.d);
  E.mm = null; E.given++;
  if (!E.peek) { eveS().mm = (eveS().mm || 0) + 1; persist(); }
  eveJump(c, 2.4);
  for (let i = 0; i < 4; i++) hearts.push({x: c.x + (i % 2 ? 5 : -5), y: c.top - 2 - i * 2, t: G.t + i * .16});
  rxSound('munch', {k: .6}); ckJingle('done');
  if (c.W.voice && say1[c.W.voice]) say1[c.W.voice]();
  cuHint(c.k === 'her' ? 'This one’s yours. You’ve earned it.' : c.k === 'alec' ? ['“Thank you,” says Alec, who’d have eaten it raw.', '“Oh, that’s good,” says Alec, with his mouth full.', '“Marry that marshmallow,” says Alec. “Actually, don’t.”', '“Crunchy,” says Alec bravely.'][lv] : oneOf(EVE_YUM[lv]), 4.5);
  eveTools();
}

// the photograph, and the story: his pages, with the sparks drawing it as he goes
function evePanel(face, line, btns) {
  $('#cu-card').classList.add('evst');
  ckPanel({form: `<div class="evs"><img src="${icoURL('dm_' + face)}" alt=""><p>“${line.replace(/“/g, '‘').replace(/”/g, '’')}”</p></div><div class="${btns.length > 1 ? 'row2' : ''}">` +
    btns.map(([k, l, ghost]) => `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-ev="${k}">${l}</button>`).join('') + '</div>'});
  $('#cu-card').classList.add('evst');
}
function evePhoto() {
  const E = EV.on;
  E.step = 'photo'; E.shot = G.t + 1.5;
  evePanel('joy', `Before we start, hold still, everybody! It’s Hazel’s old camera. Look at the birdie.${eveAt('owl') ? ' No, not you, owl.' : ' There isn’t one. Look at me.'}`, [['begin', 'Cheese!']]);
}
function evePage(i, page) {
  const E = EV.on, T = eveTale(i);
  E.step = 'tale'; E.tale = i; E.page = page; E.pageAt = G.t;
  if (!page) E.drawn = 0;
  evePanel(page % 2 ? 'talk' : page === T.length - 1 ? 'joy' : 'open', T[page], [['next', page < T.length - 1 ? 'Go on' : 'The end']]);
  rxSound('page', {k: .5});
}
function eveList() {
  EV.on.step = 'free';
  $('#cu-card').classList.add('evst');
  ckPanel({form: `<div class="evlist">${EVES.slice(0, Math.max(1, eveS().n)).map((T, i) => `<button type="button" class="btn ghost" data-ev="t${i}">${T.title}</button>`).join('')}</div>`});
  $('#cu-card').classList.add('evst');
}
function eveEnd() {                                                         // the last page: the chapter's done, whatever she does now
  const E = EV.on;
  E.told = true; E.step = 'free';
  if (E.again) { cuHow(eveFreeHow()); eveTools(); return; }
  if (!E.peek) {
    const S = eveS();
    S.day[E.n] = dayKey(); S.n = Math.max(S.n, E.n + 1);
    if (leafS().now === 'eve') leafS().now = null;
    if (E.n === 5) leafS().all = 1;
    if (G.way && G.way.key === 'eve') G.way = null;
    delete leafS().rest;                                                   // however she came to it, that's the breather over: whoever's next calls in the morning
    if (save.pika && save.pika.who === 'eve') { save.pika.on = false; save.pika.who = null; }      // and its marker doesn't go on to them by itself
    persist();
  }
  evePanel('yawn', E.n === 5 ? 'And that’s all of them. That’s every story I’ve got. You’ll have to start making them now.' : 'Yaaawn. That’s all of that one. Off to bed, the lot of you. There’s somebody new to find in the morning.', [['stay', 'Stay a bit', true], ['bed', 'Goodnight']]);
}
$('#cu-extra').addEventListener('click', e => {
  const b = e.target.closest('[data-ev]'), E = EV.on;
  if (!b || !E) return;
  const k = b.dataset.ev;
  if (k === 'begin') { if (!E.snapped) eveSnap(); setTimeoutGame(() => { if (EV.on === E) evePage(E.n, 0); }, .55); b.disabled = true; }
  else if (k === 'next') E.page < EVES[E.tale].tale.length - 1 ? evePage(E.tale, E.page + 1) : eveEnd();
  else if (k[0] === 't') evePage(+k.slice(1), 0);
  else if (k === 'stay') { cuHow(eveFreeHow()); eveTools(); }
  else if (k === 'bed') eveBed();
});
function eveSnap() {
  const E = EV.on;
  E.snapped = true; E.flash = G.t; E.snap = !E.again;
  rxSound('shutter', {k: .7});
  E.cast.forEach(c => { c.joy = G.t + 1.2; });
}
const evePhotoOf = Store.photo;
function eveKeep() {                                                       // the scene as it is, at its own size, before the flash goes over it
  const E = EV.on, r = cuRect(), c = document.createElement('canvas');
  E.snap = false;
  c.width = 172; c.height = 222;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#4b4a85'; g.fillRect(0, 0, 172, 222);
  g.drawImage(cv, r.x, r.y, 172 * r.k, 222 * r.k, 0, 0, 172, 222);
  Store.keepPhoto(E.peek ? 'peek' : E.n, c.toDataURL('image/png'));
}

function eveBed() {
  const E = EV.on;
  G.veil = {a: 1, to: 1, rate: 9};
  mgEnd(); EV.on = null; PART.length = 0;
  const sleep = () => { G.busy = false; if (E.peek) veil(0, .8); else sleepUntil(nextAt(7)); };
  if (E.again) { sleep(); return; }
  G.busy = true;
  const all = PATH.length, home = E.peek ? EVE_NEED[E.n] : eveGuests(), left = all - (E.peek ? EVE_NEED[E.n] : eveHome()), [kick, title] = chapterName(E.n + 1);
  chapterCard(kick, title, E.n === 5 ? 'Breakfast for thirty, please.' : `${NUM[home]} friends home, ${left ? NUM[left].toLowerCase() : 'nobody'} to find`, sleep);
  LEAF.due = G.t + 9;
}
function eveAbort() { EV.on = null; PART.length = 0; }
// (the morning after, he lets her put the kettle on first)
const _wakeEv = wake;
wake = function (...a) { _wakeEv(...a); LEAF.due = Math.max(LEAF.due, G.t + 6); };

// ------------------------------------------------------------------ drawing it
const eveNight = () => { const E = EV.on; return E.lit ? Math.min(1, .42 + (G.t - E.lit) / 5) : .42; };
const eveSpark = () => ({x: 78 + Math.random() * 16, y: 150 + Math.random() * 12, vx: (Math.random() - .5) * 8, vy: -14 - Math.random() * 16, t: G.t, life: 1.4 + Math.random() * 1.8, up: true});
const EVE_STR = x => 63 + 13 * (1 - ((x - 86) / 78) ** 2);                  // the string of lights, how low it hangs
function eveTick(dt) {
  const E = EV.on;
  if (E.lit && Math.random() < dt * 9) E.sparks.push(eveSpark());
  E.sparks = E.sparks.filter(s => G.t - s.t < s.life);
  for (const c of E.cast) {
    if (G.t > c.blink + .14) c.blink = G.t + 1.6 + Math.random() * 4;
    if (E.lit && E.step === 'free' && G.t > c.next) { c.next = G.t + 9 + Math.random() * 16; if (!['her', 'alec', 'stag'].includes(c.k)) { c.hop = G.t; c.joy = G.t + .9; } }
  }
  if (E.step === 'photo' && !E.snapped && G.t > E.shot + 6) eveSnap();
  if (E.step === 'tale') E.drawn = Math.min((E.page + 1) / EVES[E.tale].tale.length, (E.drawn || 0) + dt * .09);
  const m = E.mm;
  if (m) {
    const e = Math.min(1, dt * 11);
    m.x += (clamp(m.tx, 6, 166) - m.x) * e; m.y += (clamp(m.ty, 24, 212) - m.y) * e;
    const was = eveDone(m.d);
    if (Math.abs(m.x - 86) < 21 && m.y > 126 && m.y < 180) m.d = Math.min(1, m.d + dt / 8);
    const now = eveDone(m.d);
    if (now !== was) { ckNote(1 + now); cuHow(['', 'Warming up nicely…', 'Golden! Now tap whoever ought to have it.', 'Extra crispy! Somebody’ll love that. Tap them.'][now]); }
  }
  if (E.lit && !E.go && G.t - E.lit > 25 && E.step === 'free' && !E.told && !E.mm) { E.go = true; eveTools(); }
}
function eveUnder(t) {
  const E = EV.on, st = Z.everbloom.stages[E.peek ? E.n : bloomOf().shown], [, , w, h] = Z.sprites[st.sprite];
  sprite(st.sprite, Math.round(86 - w / 2), 121 - h);
  if (E.n > 0 || E.again) {
    sprite('ev_pole', 4, 60); sprite('ev_pole', 159, 60);
    ctx.fillStyle = '#4b4468';
    for (let x = 9; x < 164; x++) ctx.fillRect(x, Math.round(EVE_STR(x)), 1, 1);
  }
}
const evePut = (name, x, y, flip) => {
  const r = Z.sprites[name];
  if (!r) return;
  const X = Math.round(x - r[2] / 2), Y = Math.round(y - r[3] + 1);
  if (!flip) { sprite(name, X, Y); return; }
  ctx.save(); ctx.translate(2 * X + r[2], 0); ctx.scale(-1, 1); sprite(name, X, Y); ctx.restore();
};
function evePerson(c, t) {
  const [cw, ch] = PE.cell, [ax, ay] = PE.feet, sit = c.k === 'alec', A = PE.folk[c.k].anims[sit ? (G.t < c.joy ? 'down_sitgrin' : 'down_sit') : 'down_idle'];
  const [sx, sy] = A.frames[poseFrame(A, t + c.ph) % A.frames.length], k = clamp((G.t - c.hop) / .34, 0, 1), up = sit ? 0 : Math.round(Math.sin(k * Math.PI) * 3);
  if (!sit) footShadow(c.x, c.y, 8, 1.8, 0, .2);
  ctx.drawImage(peopleImg, sx, sy, cw, ch, c.x - ax, c.y - ay - up, cw, ch);
  c.top = c.y - headOf(c.k, sit ? 'down_sit' : 'down_idle'); c.hw = 9;
}
function eveHer(c, t) {                                                    // only as much of her as shows over the blanket
  const [ax, ay] = D.feet;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 172, 138); ctx.clip();
  ctx.drawImage(witchFrame('down_idle', Math.floor(t * 1.6) % decoded.down_idle.length), c.x - ax, c.y - ay);
  ctx.restore();
  c.top = c.y - 46; c.hw = 9;
}
function evePetDraw(c, t) {
  const A = P.pets[c.k].anims, joy = G.t < c.joy, anim = joy ? 'down_happy' : 'down_idle', F = A[anim], i = Math.floor(t * (joy ? 8 : 2.4) + c.ph) % F.frames.length, [ax, ay] = P.feet;
  const k = clamp((G.t - c.hop) / .34, 0, 1), up = Math.round(Math.sin(k * Math.PI) * 4);
  if (c.k !== 'cat') footShadow(c.x, c.y, 10, 1.8, 0, .2);
  ctx.drawImage(petFrame(c.k, anim, i), c.x - ax, c.y - ay - up); petWear(ctx, c.k, anim, i, c.x - ax, c.y - ay - up);
  c.top = c.y - 21; c.hw = 11;
}
function eveBeast(c, t) {
  const E = EV.on, W = c.W, joy = G.t < c.joy, shut = G.t > c.blink && G.t < c.blink + .14 || E.step === 'tale' && Math.sin(t * .7 + c.ph) > .75;
  const S = m => Z.sprites[`${W.art}_${m}`] ? `${W.art}_${m}` : `${W.art}_open`, name = S(joy ? 'joy' : shut ? 'closed' : 'open'), r = Z.sprites[name];
  if (!r) return;
  const k = clamp((G.t - c.hop) / .34, 0, 1), up = Math.round(Math.sin(k * Math.PI) * 4), hang = W.art === 'bat_hang' || W.hang, flip = c.x > 90;
  if (W.tub) {                                                              // the axolotl, in its bucket: chin on the rim
    footShadow(c.x, c.y, 12, 1.8, 0, .2);
    ctx.save(); ctx.beginPath(); ctx.rect(c.x - 20, c.y - 40, 40, 29); ctx.clip(); evePut(name, c.x, c.y - 6 - up, flip); ctx.restore();
    sprite('ev_bucket', Math.round(c.x - 13), c.y - 14);
    c.top = c.y - 23; c.hw = 13; return;
  }
  if (hang) { evePut(name, c.x + Math.sin(t * 1.4) * .6, EVE_STR(c.x) + r[3] - 1 + up, flip); c.top = c.y - r[3]; c.hw = 9; return; }
  if (c.k !== 'owl') footShadow(c.x, c.y, Math.round(r[2] * .4), 1.8, 0, .2);
  evePut(name, c.x, c.y - up, flip);
  c.top = c.y - r[3] + 2; c.hw = r[2] / 2;
}
function eveItems(items, t) {
  const E = EV.on;
  items.push([145, () => sprite('ev_log', 49, 129)]);
  items.push([150.5, () => sprite('ev_quilt', 63, 128)]);
  items.push([146, () => sprite('ev_seat', 124, 144)]);
  for (const c of E.cast) {
    const f = c.k === 'her' ? eveHer : c.k === 'dm' ? eveDm : c.W.pet ? evePetDraw : c.W.folk || c.k === 'alec' ? evePerson : eveBeast;
    items.push([c.k === 'dm' ? 147.5 : c.k === 'cat' ? 147 : c.y + c.x * .001, () => f(c, t)]);
  }
  items.push([176, () => {
    sprite('ev_pit', 63, 161);
    if (!E.lit) return;
    const k = Math.min(1, (G.t - E.lit) / .8), h = Math.round(38 * (1 - (1 - k) ** 3));
    sprite('ev_ember', 77, 172);
    ctx.save(); ctx.beginPath(); ctx.rect(60, 175 - h, 52, h); ctx.clip();
    sprite('ev_fire' + Math.floor(t * 9) % 4, 71, 137 + (38 - h));
    ctx.restore();
  }]);
}
function eveDm(c, t) {
  const E = EV.on, talk = E.step === 'tale' && G.t - E.pageAt < 3.2, joy = G.t < c.joy, k = clamp((G.t - c.hop) / .34, 0, 1);
  evePut(joy ? 'dm_joy' : talk && Math.sin(t * 13) > 0 ? 'dm_talk' : G.t > c.blink && G.t < c.blink + .14 ? 'dm_closed' : 'dm_open', c.x, c.y - Math.round(Math.sin(k * Math.PI) * 4));
  c.top = c.y - 19; c.hw = 12;
}
function eveFx(t) {
  const E = EV.on, n = eveNight(), fl = 1 + .05 * Math.sin(t * 9.3) * Math.sin(t * 4.1) + .03 * Math.sin(t * 21);
  // the dark, with the fire's light in the middle of it
  const lit = E.lit ? Math.min(1, (G.t - E.lit) / 1.2) : 0, mix = (a, b, k) => Math.round(a + (b - a) * k);
  const g = ctx.createRadialGradient(86, 164, 8, 86, 160, 150 * fl), dark = [mix(255, 104, n), mix(255, 96, n), mix(255, 166, n)], mid = lit ? [mix(dark[0], 236, lit), mix(dark[1], 190, lit), mix(dark[2], 176, lit)] : dark;
  g.addColorStop(0, `rgb(${lit ? [255, mix(dark[1], 244, lit), mix(dark[2], 214, lit)] : dark})`); g.addColorStop(.36, `rgb(${mid})`); g.addColorStop(.62, `rgb(${dark.map((v, i) => mix(v, mid[i], .42))})`); g.addColorStop(1, `rgb(${dark})`);
  cuTint(g);
  if (E.n < 5) { cuGlow(26, 23, 26, .3 * n, '255,240,205'); cuGlow(25, 22, 9, .45 * n, '255,240,205'); }      // the moon keeps its own light
  if (E.lit) { cuGlow(86, 152, 58 * fl, .3 * lit, '255,160,70'); cuGlow(86, 158, 26 * fl, .3 * lit, '255,214,130'); }
  if (E.n > 0 || E.again) for (let i = 0; i < 14; i++) {                   // the lights he put up
    const x = 15 + i * 11, y = Math.round(EVE_STR(x)) + 1, on = Math.sin(t * 1.3 + i * 2.2) > -.6, c = i % 3;
    ctx.fillStyle = on ? ['#ffe08a', '#ffb3c4', '#a9dcff'][c] : '#8a7f9c'; ctx.fillRect(x, y, 2, 3);
    if (on) cuGlow(x + 1, y + 1, 9, .34 * n, ['255,214,120', '255,150,180', '150,210,255'][c]);
  }
  if (E.cast.some(c => c.k === 'stag')) { const c = eveAt('stag'); cuGlow(c.x, c.y - 20, 26, .2, '200,220,255'); }
  if (xmSnowy()) for (let i = 0; i < 64; i++) {                             // snow, coming down slowly, and never quite reaching the fire
    const k = (t * (.055 + i % 5 * .008) + i * .381) % 1, x = (i * 47 % 210 + Math.sin(t * .5 + i) * 7 + 210) % 210 - 19, y = k * 410 - 100;
    if (Math.hypot(x - 86, (y - 150) * .8) < 34) continue;
    ctx.globalAlpha = .75 * Math.min(1, (1 - k) * 5); dot(x, y, i % 3 ? '#dfe6ff' : '#ffffff'); ctx.globalAlpha = 1;
  }
  else for (let i = 0; i < 6; i++) {                                        // fireflies, out past the edge of the light
    const a = t * .23 + i * 2.1, x = 86 + Math.cos(a) * (62 + i * 5), y = 118 + Math.sin(a * 1.7 + i) * 26, b = Math.max(0, Math.sin(t * 1.6 + i * 2.4));
    if (b > .2) { dot(x, y, '#f6ffb0'); cuGlow(x, y, 5, .4 * b * n, '220,255,130'); }
  }
  for (const s of E.sparks) {
    const a = G.t - s.t, x = s.x + s.vx * a + (s.up ? Math.sin(a * 3 + s.life * 9) * 3 : 0), y = s.y + s.vy * a + (s.up ? 0 : 70 * a * a / 2);
    ctx.globalAlpha = Math.min(1, (s.life - a) * 2); dot(x, y, a < .3 ? '#fff6c8' : a < s.life * .6 ? '#ffc060' : '#f08040'); ctx.globalAlpha = 1;
  }
  if (E.step === 'tale' || E.told && E.step === 'free' && !E.again) eveSky(t, E.step === 'tale' ? 1 : .5);
  if (E.mm) eveMallow(E.mm);
  if (E.snap) eveKeep();
  const f = G.t - E.flash;
  if (f < .7) { ctx.globalAlpha = Math.max(0, 1 - f / .7); ctx.fillStyle = '#fffdf4'; ctx.fillRect(-400, -400, 1200, 1200); ctx.globalAlpha = 1; }
}
// the story, in sparks: as much of it as he's told so far
function eveSky(t, al) {
  const E = EV.on, L = EVES[E.tale].sky, X = p => 36 + p[0], Y = p => 5 + p[1];
  let total = 0;
  for (const l of L) for (let i = 1; i < l.length; i++) total += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
  let left = total * (E.drawn || 0), tip = null;
  ctx.globalAlpha = al;
  for (const l of L) {
    if (left <= 0) break;
    eveStar(X(l[0]), Y(l[0]), t);
    for (let i = 1; i < l.length && left > 0; i++) {
      const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1, left / d);
      for (let s = 1; s < d * k; s += 1) { const x = X(a) + (b[0] - a[0]) * s / d, y = Y(a) + (b[1] - a[1]) * s / d; pix(x, y, Math.round(s) % 3 ? '#ffd98a' : '#fff6d0'); }
      left -= d;
      if (k >= 1) eveStar(X(b), Y(b), t); else tip = [X(a) + (b[0] - a[0]) * k, Y(a) + (b[1] - a[1]) * k];
    }
  }
  ctx.globalAlpha = 1;
  cuGlow(86, 36, 60, .1 * al, '255,220,140');
  if (tip) { cuGlow(tip[0], tip[1], 7, .5, '255,214,130'); eveStar(tip[0], tip[1], t * 3); if (Math.random() < .5) E.sparks.push({x: tip[0], y: tip[1], vx: (Math.random() - .5) * 10, vy: 4, t: G.t, life: .5 + Math.random() * .6}); }
}
function eveStar(x, y, t) {
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x, y - 1, 1, 1); ctx.fillRect(x, y + 1, 1, 1);
  if (Math.sin(t * 2.6 + x * 1.3 + y) > .7) { ctx.fillRect(x - 2, y, 1, 1); ctx.fillRect(x + 2, y, 1, 1); ctx.fillRect(x, y - 2, 1, 1); ctx.fillRect(x, y + 2, 1, 1); }
}
function eveMallow(m) {                                                    // on its stick, from down where she's sitting
  const x0 = Math.round(m.x), y0 = Math.round(m.y), x1 = x0 + (x0 > 86 ? 48 : 56), y1 = y0 + 190;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 4; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); ctx.fillStyle = '#5a3a3a'; ctx.fillRect(x - 1, y, 3, 1); ctx.fillStyle = '#b98558'; ctx.fillRect(x, y, 1, 1); }
  sprite('ev_mm' + eveDone(m.d), x0 - 6, y0 - 6);
  if (m.d > .16 && Math.random() < .12) EV.on.sparks.push({x: x0, y: y0 - 6, vx: 0, vy: -9, t: G.t, life: .8, up: true});
}

// ------------------------------------------------------------------ the fire pit at the ranch, from then on
const _homeLayersEv = homeLayers;
homeLayers = function (zs) {
  _homeLayersEv(zs);
  if (!save || !HX.j || !(eveS().n > 0 || eveDue())) return;
  hxArt(zs.Z);
  const S = zs.Z.sprites, [cx, b] = EVE_PIT;
  if (!S.firepit) S.firepit = S.ev_pit;
  const lie = (sprite, x, y, base) => ({sprite, x, y, base, alpha: 1, eve: true});
  zs.props = zs.props.concat(lie('ev_pit', cx - 23, b - 23, b), lie('ev_log', cx - 37, b - 47, b - 31), lie('ev_seat', cx - 52, b - 20, b - 10));
  for (let gy = 0; gy < zs.GH; gy++) for (let gx = 0; gx < zs.GW; gx++) {
    const x = (gx + .5) * zs.C, y = (gy + .5) * zs.C;
    if (Math.abs(x - cx) < 23 && y > b - 14 && y < b + 1 || Math.abs(x - cx) < 37 && y > b - 41 && y < b - 31 || Math.abs(x - cx + 43) < 9 && y > b - 15 && y < b - 9) zs.solid[gy * zs.GW + gx] = 1;
  }
};
const evePit = () => G.zone === 'home' && props.find(p => p.eve && (p.sprite === 'ev_pit' || p.sprite === 'firepit'));
const _cabinItemsEv = cabinItems;
cabinItems = function (items, t) {
  _cabinItemsEv(items, t);
  const p = evePit();
  if (!p) return;
  const lit = skyNow().n > .5;
  p.glow = lit ? [[p.x + 23, p.y + 2, 46, .5], [p.x + 23, p.y - 4, 17, .55]] : undefined;
  p.sprite = lit ? 'firepit' : 'ev_pit';                                  // (by that name it glows and crackles: game.js, ambience.js)
  if (lit) items.push([p.base + .1, () => { ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y - 20, 46, 35); ctx.clip(); sprite('ev_ember', p.x + 14, p.y + 11); sprite('ev_fire' + Math.floor(t * 9) % 4, p.x + 8, p.y - 22); ctx.restore(); }]);
};
// an animal by the fire is who she's tapping, never the fire
function eveInFront(x, y) {
  const at = (ax, ay) => Math.abs(x - ax) < 12 && y > ay - 21 && y < ay + 4;
  return [pup, tag.on ? tag : null].some(a => a && at(a.x, a.y)) || kinAll().some(K => (K.role === 'kit' || K.where === 'barn') && at(...kinPos(K)));
}
const _farmTapEv = farmTap;
farmTap = function (x, y) {
  const [cx, b] = EVE_PIT;
  if (evePit() && !modal() && Math.abs(x - cx) < 25 && y > b - 28 && y < b + 5 && !eveInFront(x, y)) {   // the fire itself: not the log, nor the stump
    const s = nearestFree(cx, b + 9);
    const go = () => { witch.dir = 'up'; setTimeoutGame(eveSit, .15); };
    if (!s || Math.hypot(witch.x - s[0], witch.y - s[1]) < 4 || !walkTo(s[0], s[1], go)) go();
    return true;
  }
  return _farmTapEv(x, y);
};
function eveSit() {
  if (modal() || MG) return;
  if (eveDue()) { openEveCall('him'); return; }
  const h = new Date(clockNow()).getHours();
  dmCard({face: 'joy', line: h >= 18 || h < 5 ? 'Shall we light it? I’ll fetch everybody. They won’t need asking twice.' : 'Fancy a fire tonight? Say the word, and I’ll have everybody here by dark.',
    btns: [{label: 'Not now', ghost: true, on: dmClose}, {label: 'Yes, let’s', on: () => { dmClose(); eveStart({again: true}); }}]});
}

// ------------------------------------------------------------------ the journal: which chapter it is, and the photographs
function chapLine() {
  const S = eveS(), left = eveLeft();
  if (S.n >= 6 || !dmAwake()) return '';
  return `<div class="chapline"><span class="cring sm">${fitImg('campfire', 32, 30)}</span><div><b>Chapter ${NUM[S.n + 1].toLowerCase()}: ${CHAPTERS[S.n]}</b><small>${left ? `${NUM[left]} more friend${left > 1 ? 's' : ''} in the valley, and there’ll be a fire at the ranch.` : 'There’s a fire at the ranch tonight!'}</small></div></div>`;
}
const _upNextHtmlEv = upNextHtml;
upNextHtml = function () { return chapLine() + _upNextHtmlEv(); };
const _callHtmlEv = callHtml;
callHtml = function (k, place, brief) {
  const left = eveLeft();
  return _callHtmlEv(k, place, brief) + (howFar() > 2 && left && left < (brief ? 2 : 4) && PATH.includes(k) ? `<p class="till">${fitImg('campfire', 24, 22)}${left === 1 ? 'Home this one, and there’ll be a fire tonight!' : `${NUM[left]} more friends in the valley, and there’ll be a fire at the ranch.`}</p>` : '');
};
const _openJournalEv = openJournal;
openJournal = function (tab = 'next', sel) {
  _openJournalEv(tab, sel);
  const n = save ? eveS().n : 0, b = $('#sheet-body');
  if (tab !== 'story' || !n) return;
  const h = b.querySelector('h4'), html = `<h4>Evenings by the fire <small>${n} of 6</small></h4><div class="photos">` +
    Array.from({length: n}, (_, i) => { const src = evePhotoOf(i); return `<button type="button" class="photo" data-eve="${i}">${src ? `<img src="${src}" alt="">` : `<img src="${icoURL('campfire')}" alt="" style="object-fit: contain; padding: 14px; box-sizing: border-box">`}${EVES[i].title}</button>`; }).join('') + '</div>';
  if (h) h.insertAdjacentHTML('beforebegin', html); else b.insertAdjacentHTML('beforeend', html);
  b.querySelectorAll('[data-eve]').forEach(el => el.addEventListener('click', () => openPhoto(+el.dataset.eve)));
};
function openPhoto(i) {
  const src = evePhotoOf(i);
  openSheet('journal', EVES[i].title, 'book', `<p class="lede">Chapter ${NUM[i + 1].toLowerCase()}: ${CHAPTERS[i]}</p>` + (src ? `<div class="photo big"><img src="${src}" alt="">Taken by ${dmName()}, with Hazel’s camera</div>` : '') +
    eveTale(i).map(p => `<p>${p}</p>`).join('') + '<button type="button" class="btn ghost" data-back="1">Back to the journal</button>');
  $('#sheet-body [data-back]').addEventListener('click', () => openJournal('story'));
}
