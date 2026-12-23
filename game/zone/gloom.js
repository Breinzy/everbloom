'use strict';
// Gloom and the broom. The cave critters are gentle, but since Hazel stopped
// sweeping, a purple gloom has crept up from the deep and made them grumpy.
// Tap one and she steps into reach and swings Hazel's broom: each sweep knocks
// some gloom off and pushes it back a step, and holding a finger on it keeps her
// sweeping. When the last of it goes, the gloom pops off in a puff; the critter,
// bright again, blinks at her and scurries home, sometimes leaving a find.
// Every critter warns before it moves: a moss mite squashes down before it hops
// at her, a puffcap wobbles before it puffs out spores; in the Old Workings a dust
// bunny crouches with its ears back before it hops twice, and a rail beetle
// rattles its shell before it charges in a straight line; in the Crystal Caves a glimmer
// slug rears up before it slides at her, leaving a glittery trail that's sticky to walk
// through, and a crystal bat spreads its wings and squeaks before it swoops down through
// where she stands and up again beyond; in the Ember Deep an ember beetle glows hotter and
// hotter before it charges along the line it picked, and a cinder puff drifts over her,
// swelling and glowing a ring on the ground, before it drops its sparks there; in the Frost
// Vaults a frost wisp drifts close and puffs up its cheeks, a pale fan frosting over on
// the ground where it's looking, before it breathes a chilly gust that doesn't hurt but
// slows her for a few seconds, and a snowballer tucks itself up, wobbling, a line of snow
// dots showing where it's aimed, before it rolls along it. A bump costs half a heart
// and she blinks safe for a moment after. She has five hearts; anything she eats
// mends some (cooked dishes more), Hazel's bench at a landing mends them all, a soak in
// an Ember Deep hot spring mends one, and if they run out she wakes at the cave mouth
// with the pups, keeping everything.
// Loaded after mine.js; shares its globals.

const GL = {
  REACH: 17,                    // art px from her feet to a critter that the broom reaches
  SWING: .36, HIT: .15,         // a sweep, and when in it the bristles land
  fx: [],
  foe: null, want: 0, hold: null, sweep: null, chaseAt: 0,
  safeUntil: 0, calmUntil: 0, knock: null, faint: null, lastZone: null, hpShown: '', saidLow: false,
};
// half hearts: five hearts to start (heart crystals add one each, one day)
const glMax = () => 10;
const glCrits = () => { const m = mm(); return (m && m.crits) || []; };
const glHp = () => { const S = mineS(); return S.hp === undefined ? glMax() : S.hp; };

// ------------------------------------------------------------------ the critters
// Each has one simple move. gloom: sweeps to brighten one (more on deeper floors);
// sense: how near she has to be before it notices; warn: how long it warns for.
const GL_KINDS = {
  mite: {name: 'moss mite', gloom: 2, speed: 12, sense: 50, warn: .55, rest: [.9, 1.5], reach: 28,
         finds: {glowcap: 3, quartz: 2, geode: 2, coal: 2}, odds: .4},
  puff: {name: 'puffcap', gloom: 3, speed: 5, sense: 34, warn: .8, rest: [1.4, 2.2], cloud: 18,
         finds: {glowcap: 5, geode: 2, quartz: 1}, odds: .45},
  // the Old Workings: a dust bunny hops at her twice; a rail beetle runs at her in a straight line
  dbun: {name: 'dust bunny', gloom: 2, speed: 11, sense: 48, warn: .55, rest: [1, 1.6], reach: 22,
         finds: {coal: 3, geode: 2, shellfossil: .4}, odds: .4},
  rbtl: {name: 'rail beetle', gloom: 3, speed: 14, sense: 56, warn: .7, rest: [1.2, 1.9], reach: 72, run: 96,
         finds: {coal: 3, geode: 2, amber: .6}, odds: .45},
  // the Crystal Caves: a glimmer slug slides at her and leaves a sticky trail; a crystal bat swoops through where she stands
  slug: {name: 'glimmer slug', gloom: 3, speed: 4.5, sense: 46, warn: .75, rest: [1.4, 2.2], reach: 30, run: 70, home: 15,
         finds: {quartz: 2, glowcap: 2, geode: 2, amethyst: .5}, odds: .45},
  cbat: {name: 'crystal bat', gloom: 2, speed: 18, sense: 64, warn: .6, rest: [.9, 1.5], reach: 20,
         finds: {quartz: 2, geode: 2, amethyst: .6}, odds: .45},
  // the Ember Deep: an ember beetle glows hot, then charges at her; a cinder puff floats over her and drops sparks
  ebtl: {name: 'ember beetle', gloom: 3, speed: 9, sense: 58, warn: .85, rest: [1.2, 1.9], reach: 66, run: 104,
         finds: {coal: 3, geode: 2, fireopal: .5}, odds: .45},
  cpuf: {name: 'cinder puff', gloom: 3, speed: 7, sense: 56, warn: 1.05, rest: [1.3, 2.1], drift: 26, drop: 13,
         finds: {coal: 3, geode: 2, fireopal: .5}, odds: .45},
  // the Frost Vaults: a frost wisp breathes a chilly gust that slows her down; a snowballer tucks up and rolls at her
  fwsp: {name: 'frost wisp', gloom: 3, speed: 7, sense: 60, warn: 1, rest: [1.3, 2.1], drift: 24, near: 20, gust: 40, chill: 3.5,
         finds: {geode: 3, quartz: 2, frostpearl: .5}, odds: .45},
  snbl: {name: 'snowballer', gloom: 3, speed: 10, sense: 58, warn: .8, rest: [1.2, 1.8], reach: 84, run: 112,
         finds: {geode: 3, coal: 2, frostpearl: .5}, odds: .45},
};
const GL_WARN = {mite: 'squish', puff: 'wobble', dbun: 'thump', rbtl: 'rattle', slug: 'squelch', cbat: 'squeak', ebtl: 'kindle', cpuf: 'swell', fwsp: 'shiver', snbl: 'tuck'};
const GL_TELL = {mite: 'a moss mite squashes down before it hops', puff: 'a puffcap wobbles before it puffs spores',
                 dbun: 'a dust bunny crouches before it hops, twice', rbtl: 'a rail beetle rattles before it charges, straight as a rail',
                 slug: 'a glimmer slug rears up before it slides at you', cbat: 'a crystal bat spreads its wings and squeaks before it swoops',
                 ebtl: 'an ember beetle glows hotter and hotter before it charges', cpuf: 'a cinder puff floats over you and glows before it drops its sparks',
                 fwsp: 'a frost wisp puffs up its cheeks before it breathes a chilly gust', snbl: 'a snowballer tucks itself up into a ball before it rolls at you'};
const GL_TIP = {rbtl: ' Step out of its line!', slug: ' Its glittery trail is sticky, and slows you down.', cbat: ' Step aside as it comes!',
                ebtl: ' Step out of its way!', cpuf: ' Step out from under it!',
                fwsp: ' Its breath won’t hurt, but it chills you slow for a bit. Step out of the gust!', snbl: ' Step out of its way as it lines up!'};
// Their pictures, gloomy and bright: [ground row, middle column, rows]. Drawn as
// grids so they stay crisp; a gloomy puffcap wears its cap pulled down low.
const GL_FRAMES = {
  mite_g: {
    idle0: [14, 7, ["....v...V.....", "....vv.V......", "....k.q..k....", "..kktkqkkMkk..", "..tLLLLLMMMM..", ".kLtLLtMMtMMk.", "kLtMMtMMMMMMMk", "kMMbMMMMMMbMmk", "kMMbbMMMMbbmmk", "kMMeebMmbeemmk", ".kMMmmmmmmddk.", "..kddddddddk..", "...kklkkkkkl..", "..l.....l....."]],
    idle1: [14, 7, ["....v..V......", "....vv.V......", "......q.......", "..k.kkqkkk.k..", "..tktLLLLMkM..", ".kLtLLtMMtMMk.", "kLtLMtMMMMMMMk", "kLMbMMMMMMbMMk", "kMMbbMMMMbbmmk", "kMMeebMmbeemmk", ".kMMMmmmmmmdk.", "..kddddddddk..", "...kklkkkkkl..", "..l.....l....."]],
    walk0: [14, 7, ["....v...V.....", "....vv.V......", "....k.q..k....", "..kktkqkkMkk..", "..tLLLLLMMMM..", ".kLtLLtMMtMMk.", "kLtMMtMMMMMMMk", "kMMbMMMMMMbMmk", "kMMbbMMMMbbmmk", "kMMeebMmbeemmk", ".kMMmmmmmmddk.", "..kddddddddk..", "...kklkkkkkl..", "..l.....l....."]],
    walk1: [14, 7, ["......v..V....", "......v.V.....", "....k..q.k....", "..k.tkkqkM.k..", "..tkLLLLLMkM..", ".kLtLLtMMtMMk.", ".ktLMtMMMMMMk.", "kMMbMMMMMMbMmk", "kMMbbMMMMbbmmk", "kMMeebMmbeemmk", ".kMMmmmmmmddk.", "..kddddddddk..", "..lkkkkklkk...", ".....l.....l.."]],
    squash: [12, 8, [".....v..V.......", ".....vv.V.......", "...k.k.q..k.k...", "...tktkqkkMkM...", "..kLLLLLLMMMMk..", ".kLLtMMtMMtMMtk.", "kMMtbMtMMMMbMMmk", "kMMMbbMMMMbbmmmk", ".kMMeebmmbeemdk.", "..kddddddddddk..", "...kkkkkkkkkk...", "..l..l....l..l.."]],
    hop: [18, 6, [".....v.V....", "......q.....", "...k.kq.k...", "...tkLLkM...", "..kLLtLMtk..", ".kLLtMMMMMk.", "kLLMMMMMMMMk", "kMbMMMMMMbMk", "kMbbMMMMbbmk", "kMeebMMbeemk", "kMMMMmmmmmdk", ".kMmmmmmddk.", "..kddddddk..", "...kkkkkk..."]],
    blink: [14, 7, ["....v...V.....", "....vv.V......", "....k.q..k....", "..kktkqkkMkk..", "..tLLLLLMMMM..", ".kLtLLtMMtMMk.", "kLtMMtMMMMMMMk", "kMMMMMMMMMMMmk", "kMMMMMMMMmmmmk", "kMMppMMmmppmmk", ".kMMmmmmmmddk.", "..kddddddddk..", "...kklkkkkkl..", "..l.....l....."]],
    happy: [15, 7, ["....v...V.....", "....vv.V......", "......q.......", "....kkqkkk....", "...ktLLLLMk...", "..ktLLtMMtMk..", ".ktLLtMMMMMMk.", "kLLMMMMMMMMMMk", "kMMMMMMMMMMmmk", "kMMMpMMMMpmmmk", "kMMpMpmmpmpmdk", ".kcMmmmmmmdck.", "..kddddddddk..", "...kklkkkkkl..", "..l.....l....."]],
    dizzy: [13, 8, [".....v...V......", ".....vv.V.......", ".....k.q..k.....", "...kktkqkkMkk...", "..ktLLLLLLMMMk..", ".kLLtLMtMMtMMtk.", ".kLtMMtMMMMMMMk.", "kMMMpMMMMMpMmmmk", ".kMMhpMMMmhpmmk.", ".kMMMMmmmmmmddk.", "..kkddddddddkk..", "....kkkkkkkk....", "..l..l....l..l.."]],
  },
  mite_b: {
    idle0: [14, 7, ["....v...V.....", "....vv.V......", "....k.q..k....", "..kktkqkkMkk..", "..tLLLLLMMMM..", ".kLtLLtMMtMMk.", "kLtMMtMMMMMMMk", "kMMMMMMMMMMMmk", "kMMhpMMMMhpmmk", "kMMppMMmmppmmk", ".kcMmmmmmmdck.", "..kddddddddk..", "...kklkkkkkl..", "..l.....l....."]],
    idle1: [14, 7, ["....v..V......", "....vv.V......", "......q.......", "..k.kkqkkk.k..", "..tktLLLLMkM..", ".kLtLLtMMtMMk.", "kLtLMtMMMMMMMk", "kLMMMMMMMMMMMk", "kMMhpMMMMhpmmk", "kMMppMMmmppmmk", ".kcMMmmmmmmck.", "..kddddddddk..", "...kklkkkkkl..", "..l.....l....."]],
    walk0: [14, 7, ["....v...V.....", "....vv.V......", "....k.q..k....", "..kktkqkkMkk..", "..tLLLLLMMMM..", ".kLtLLtMMtMMk.", "kLtMMtMMMMMMMk", "kMMMMMMMMMMMmk", "kMMhpMMMMhpmmk", "kMMppMMmmppmmk", ".kcMmmmmmmdck.", "..kddddddddk..", "...kklkkkkkl..", "..l.....l....."]],
    walk1: [14, 7, ["......v..V....", "......v.V.....", "....k..q.k....", "..k.tkkqkM.k..", "..tkLLLLLMkM..", ".kLtLLtMMtMMk.", ".ktLMtMMMMMMk.", "kMMMMMMMMMMMmk", "kMMhpMMMMhpmmk", "kMMppMMmmppmmk", ".kcMmmmmmmdck.", "..kddddddddk..", "..lkkkkklkk...", ".....l.....l.."]],
    squash: [12, 8, [".....v..V.......", ".....vv.V.......", "...k.k.q..k.k...", "...tktkqkkMkM...", "..kLLLLLLMMMMk..", ".kLLtMMtMMtMMtk.", "kMMtMMtMMMMMMMmk", "kMMMhpMMMMhpmmmk", ".kMMppmmmmppmdk.", "..kcddddddddck..", "...kkkkkkkkkk...", "..l..l....l..l.."]],
    hop: [18, 6, [".....v.V....", "......q.....", "...k.kq.k...", "...tkLLkM...", "..kLLtLMtk..", ".kLLtMMMMMk.", "kLLMMMMMMMMk", "kMMMMMMMMMMk", "kMhpMMMMhpmk", "kMppMMMmppmk", "kcMMMmmmmmck", ".kMmmmmmddk.", "..kddddddk..", "...kkkkkk..."]],
    blink: [14, 7, ["....v...V.....", "....vv.V......", "....k.q..k....", "..kktkqkkMkk..", "..tLLLLLMMMM..", ".kLtLLtMMtMMk.", "kLtMMtMMMMMMMk", "kMMMMMMMMMMMmk", "kMMMMMMMMmmmmk", "kMMppMMmmppmmk", ".kMMmmmmmmddk.", "..kddddddddk..", "...kklkkkkkl..", "..l.....l....."]],
    happy: [15, 7, ["....v...V.....", "....vv.V......", "......q.......", "....kkqkkk....", "...ktLLLLMk...", "..ktLLtMMtMk..", ".ktLLtMMMMMMk.", "kLLMMMMMMMMMMk", "kMMMMMMMMMMmmk", "kMMMpMMMMpmmmk", "kMMpMpmmpmpmdk", ".kcMmmmmmmdck.", "..kddddddddk..", "...kklkkkkkl..", "..l.....l....."]],
    dizzy: [13, 8, [".....v...V......", ".....vv.V.......", ".....k.q..k.....", "...kktkqkkMkk...", "..ktLLLLLLMMMk..", ".kLLtLMtMMtMMtk.", ".kLtMMtMMMMMMMk.", "kMMMpMMMMMpMmmmk", ".kMMhpMMMmhpmmk.", ".kMMMMmmmmmmddk.", "..kkddddddddkk..", "....kkkkkkkk....", "..l..l....l..l.."]],
  },
  puff_g: {
    idle0: [10, 7, ["......kk......", "...kkkRRkkk...", "..kSSRRRRRRk..", ".kRRRRRRRRrrk.", "kRRRRSRRrSrSrk", "kRRRRrrrrrrrrk", ".kggggggggggk.", "..kkbebbebkk..", "...kWWWWWwk...", "...kwwwwwwk...", "....kfkkfk...."]],
    idle1: [9, 7, ["...kkkkkkkk...", "..kSSRRRRRRk..", ".kRRRRRRRRrrk.", "kRRRRSRRrSrSrk", "kRRRRrrrrrrrrk", ".kggggggggggk.", "..kkbebbebkk..", "...kWWWWWwk...", "...kwwwwwwk...", "....kfkkfk...."]],
    walk0: [10, 7, ["......kk......", "...kkkRRkkk...", "..kSSRRRRRRk..", ".kRRRRRRRRrrk.", "kRRRRSRRrSrSrk", "kRRRRrrrrrrrrk", ".kggggggggggk.", "..kkbebbebkk..", "...kWWWWWwk...", "...kwwwwfwk...", "....kfkkkk...."]],
    walk1: [10, 7, ["......kk......", "...kkkRRkkk...", "..kSSRRRRRRk..", ".kRRRRRRRRrrk.", "kRRRRSRRrSrSrk", "kRRRRrrrrrrrrk", ".kggggggggggk.", "..kkbebbebkk..", "...kWWWWWwk...", "...kwfwwwwk...", "....kkkkfk...."]],
    wobL: [10, 8, [".....kk.......", "..kkkRRkkk....", "..kSSRRRRRRk..", ".kRRRRRRRRrrk.", "kRRRRSRRrSrSrk", "kRRRRrrrrrrrrk", "..kggggggggggk", "...kkbebbebkk.", "....kWWWWWwk..", "....kwwwwwwk..", ".....kfkkfk..."]],
    wobR: [10, 6, [".......kk.....", "....kkkRRkkk..", "..kSSRRRRRRk..", ".kRRRRRRRRrrk.", "kRRRRSRRrSrSrk", "kRRRRrrrrrrrrk", "kggggggggggk..", ".kkbebbebkk...", "..kWWWWWwk....", "..kwwwwwwk....", "...kfkkfk....."]],
    puff: [8, 8, ["...kkkkkkkkkk...", "..kRSSRRRRRRRk..", ".kRRRRRRRRSrrrk.", "kRRRRRSrrrrrSrrk", "kRRRrrrrrrrrrrrk", ".kggggggggggggk.", "..kkkbebbebkkk..", "....kwwwwwwk....", ".....kfkkfk....."]],
    blink: [11, 7, ["......kk......", "...kkkRRkkk...", "..kRRRRRRRRk..", ".kRSSRRRRSrrk.", "kRRRRRRRrrrrrk", "kRRRRSrrrrrSrk", ".kggggggggggk.", "..kkWWWWWwkk..", "...kWWWWWwk...", "...kWpWWpwk...", "...kwwwwwwk...", "....kfkkfk...."]],
    happy: [11, 7, ["......kk......", "...kkkRRkkk...", "..kRRRRRRRRk..", ".kRSSRRRRSrrk.", "kRRRRRRRrrrrrk", "kRRRRSrrrrrSrk", ".kggggggggggk.", "..kkWWWWWwkk..", "...kWhWWhwk...", "...kcpWWpck...", "...kwwwwwwk...", "....kfkkfk...."]],
    dizzy: [8, 8, ["...kkkkkkkkkk...", "..kRSSRRRRRRRk..", ".kRRRRRRRRSrrrk.", "kRRRRRSrrrrrSrrk", "kRRRrrrrrrrrrrrk", ".kggggggggggggk.", "..kkkWpWWWwkkk..", "....kwwwwpwk....", ".....kfkkfk....."]],
  },
  puff_b: {
    idle0: [11, 7, ["......kk......", "...kkkRRkkk...", "..kRRRRRRRRk..", ".kRSSRRRRSrrk.", "kRRRRRRRrrrrrk", "kRRRRSrrrrrSrk", ".kggggggggggk.", "..kkWWWWWwkk..", "...kWpWWpwk...", "...kcpWWpck...", "...kwwwwwwk...", "....kfkkfk...."]],
    idle1: [10, 7, ["...kkkkkkkk...", "..kRRRRRRRRk..", ".kRSSRRRRSrrk.", "kRRRRRRRrrrrrk", "kRRRRSrrrrrSrk", ".kggggggggggk.", "..kkWWWWWwkk..", "...kWpWWpwk...", "...kcpWWpck...", "...kwwwwwwk...", "....kfkkfk...."]],
    walk0: [11, 7, ["......kk......", "...kkkRRkkk...", "..kRRRRRRRRk..", ".kRSSRRRRSrrk.", "kRRRRRRRrrrrrk", "kRRRRSrrrrrSrk", ".kggggggggggk.", "..kkWWWWWwkk..", "...kWpWWpwk...", "...kcpWWpck...", "...kwwwwfwk...", "....kfkkkk...."]],
    walk1: [11, 7, ["......kk......", "...kkkRRkkk...", "..kRRRRRRRRk..", ".kRSSRRRRSrrk.", "kRRRRRRRrrrrrk", "kRRRRSrrrrrSrk", ".kggggggggggk.", "..kkWWWWWwkk..", "...kWpWWpwk...", "...kcpWWpck...", "...kwfwwwwk...", "....kkkkfk...."]],
    wobL: [11, 8, [".....kk.......", "..kkkRRkkk....", "..kRRRRRRRRk..", ".kRSSRRRRSrrk.", "kRRRRRRRrrrrrk", "kRRRRSrrrrrSrk", "..kggggggggggk", "...kkWWWWWwkk.", "....kWpWWpwk..", "....kcpWWpck..", "....kwwwwwwk..", ".....kfkkfk..."]],
    wobR: [11, 6, [".......kk.....", "....kkkRRkkk..", "..kRRRRRRRRk..", ".kRSSRRRRSrrk.", "kRRRRRRRrrrrrk", "kRRRRSrrrrrSrk", "kggggggggggk..", ".kkWWWWWwkk...", "..kWpWWpwk....", "..kcpWWpck....", "..kwwwwwwk....", "...kfkkfk....."]],
    puff: [9, 8, ["...kkkkkkkkkk...", "..kRSSRRRRRRRk..", ".kRRRRRRRRSrrrk.", "kRRRRRSrrrrrSrrk", "kRRRrrrrrrrrrrrk", ".kggggggggggggk.", "..kkkWpWWpwkkk..", "....kcWWWWck....", "....kwwwwwwk....", ".....kfkkfk....."]],
    blink: [11, 7, ["......kk......", "...kkkRRkkk...", "..kRRRRRRRRk..", ".kRSSRRRRSrrk.", "kRRRRRRRrrrrrk", "kRRRRSrrrrrSrk", ".kggggggggggk.", "..kkWWWWWwkk..", "...kWWWWWwk...", "...kWpWWpwk...", "...kwwwwwwk...", "....kfkkfk...."]],
    happy: [11, 7, ["......kk......", "...kkkRRkkk...", "..kRRRRRRRRk..", ".kRSSRRRRSrrk.", "kRRRRRRRrrrrrk", "kRRRRSrrrrrSrk", ".kggggggggggk.", "..kkWWWWWwkk..", "...kWhWWhwk...", "...kcpWWpck...", "...kwwwwwwk...", "....kfkkfk...."]],
    dizzy: [8, 8, ["...kkkkkkkkkk...", "..kRSSRRRRRRRk..", ".kRRRRRRRRSrrrk.", "kRRRRRSrrrrrSrrk", "kRRRrrrrrrrrrrrk", ".kggggggggggggk.", "..kkkWpWWWwkkk..", "....kwwwwpwk....", ".....kfkkfk....."]],
  },
};
const GL_PAL = {
  mite_g: {k: '#1d1726', L: '#9e94b6', M: '#756b93', m: '#564d73', d: '#3b3454', t: '#b6acd0', q: '#3b3454', v: '#8d7fae', V: '#6c5f8c', l: '#1d1726', h: '#e7dcf2', p: '#1a1222', b: '#1d1726', c: '#9e94b6', e: '#f3e2ff'},
  mite_b: {k: '#2a3322', L: '#c4e092', M: '#8bb860', m: '#628d45', d: '#3f5e2f', t: '#dff2ae', q: '#3f5e2f', v: '#9fe07a', V: '#6cbf4e', l: '#2a3322', h: '#ffffff', p: '#1e1f26', b: '#2a3322', c: '#f2a08a'},
  puff_g: {k: '#1d1726', L: '#b39cc9', R: '#8268a0', r: '#5c4878', S: '#cdbfe0', g: '#3b3050', W: '#c0b4cf', w: '#9689aa', p: '#1a1222', h: '#e7dcf2', b: '#3b3050', c: '#8268a0', f: '#1d1726', e: '#f3e2ff'},
  puff_b: {k: '#3a2228', L: '#ffc2b0', R: '#e8877c', r: '#b95f62', S: '#fff3df', g: '#c49a8a', W: '#f6e8cf', w: '#d9c2a4', p: '#2a1c22', h: '#ffffff', b: '#3a2228', c: '#f4a0a0', f: '#3a2228'},
};
// The Old Workings' critters, drawn the same way (their own sheet: a dust bunny, a puff
// of fluff with long ears; a rail beetle seen from above, its shell riveted like the rails)
Object.assign(GL_FRAMES, {
  dbun_g: {
    idle0: [17, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLbLLLLLLbMMk", "kLLbbLLLLbbMmk", "kLLeebLLbeeMmk", "kLtLLLLLLLMMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    idle1: [17, 7, ["..kk.....kk...", ".kLik...kiLk..", ".kLik...kiLkk.", "..kLik..kkiMk.", "...kLk.....kk.", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLbLLLLLLbMMk", "kLLbbLLLLbbMmk", "kLLeebLLbeeMmk", "kLtLLLLLLLMMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    walk0: [17, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLbLLLLLLbMMk", "kLLbbLLLLbbMmk", "kLLeebLLbeeMmk", "kLtLLLLLLLMMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    walk1: [18, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLbLLLLLLbMMk", "kLLbbLLLLbbMmk", "kLLeebLLbeeMmk", "kLtLLLLLLLMMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", ".kfk......kfk."]],
    squash: [15, 7, ["..............", "..............", "kkkk......kkkk", "kLiikk..kkiiMk", ".kkkLk..kMkkk.", "..kkLLkkMMkk..", "kLLLtLLLLtLMMk", "kLLbLLLLLLbMMk", "kLLbbLLLLbbMmk", "kLLeebLLbeeMmk", "kLtLLLLLLLMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    hop: [21, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLbLLLLLLbMMk", "kLLbbLLLLbbMmk", "kLLeebLLbeeMmk", "kLtLLLLLLLMMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "...kk....kk..."]],
    blink: [17, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLbLLLLLLbMmk", "kLLbbbLLbbbMmk", "kLtLLLLLLLMMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    happy: [18, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLLpLLLLpLMmk", "kLLpLpLLpLpMmk", "kLcLLLwwLLcMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    dizzy: [17, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLhpLLLLphMmk", "kLLppLLLLppMmk", "kLtLLLLLLLMMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
  },
  dbun_b: {
    idle0: [17, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLhpLLLLhpMmk", "kLLppLLLLppMmk", "kLcLLLwwLLcMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    idle1: [17, 7, ["..kk.....kk...", ".kLik...kiLk..", ".kLik...kiLkk.", "..kLik..kkiMk.", "...kLk.....kk.", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLhpLLLLhpMmk", "kLLppLLLLppMmk", "kLcLLLwwLLcMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    walk0: [17, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLhpLLLLhpMmk", "kLLppLLLLppMmk", "kLcLLLwwLLcMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    walk1: [18, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLhpLLLLhpMmk", "kLLppLLLLppMmk", "kLcLLLwwLLcMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", ".kfk......kfk."]],
    squash: [15, 7, ["..............", "..............", "kkkk......kkkk", "kLiikk..kkiiMk", ".kkkLk..kMkkk.", "..kkLLkkMMkk..", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLhpLLLLhpMmk", "kLLppLLLLppMmk", "kLcLLLwwLLcMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    hop: [21, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLhpLLLLhpMmk", "kLLppLLLLppMmk", "kLcLLLwwLLcMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "...kk....kk..."]],
    blink: [17, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLLLLLLLLLMmk", "kLLppLLLLppMmk", "kLcLLLwwLLcMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    happy: [18, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLLpLLLLpLMmk", "kLLpLpLLpLpMmk", "kLcLLLwwLLcMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
    dizzy: [17, 7, ["...kk....kk...", "..kLik..kiLk..", "..kLik..kiLk..", "..kLik..kiMk..", "...kLk..kMk...", "..kkLLkkMMkk..", ".ktLLLtLLLMMk.", "kLLLtLLLLtLMMk", "kLLLLLLLLLLMMk", "kLLhpLLLLphMmk", "kLLppLLLLppMmk", "kLtLLLLLLLMMmk", "kLLLLtLLLMMMmk", ".kMLLLLLMMMmk.", ".kkMMtMMmmmkk.", "..kkddddddkk..", "..kfk....kfk.."]],
  },
  rbtl_g: {
    idle0: [15, 7, ["..a........a..", "...a......a...", "....akkkka....", "...kHHHHHHk...", "..kHbHHHHbHk..", "..kHeeHHeeHk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", "l..kkkkkkkk..l", ".l..l....l..l."]],
    idle1: [15, 7, [".a..........a.", "..a........a..", "...aakkkkaa...", "...kHHHHHHk...", "..kHbHHHHbHk..", "..kHeeHHeeHk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", "l..kkkkkkkk..l", ".l..l....l..l."]],
    walk0: [15, 7, ["..a........a..", "...a......a...", "....akkkka....", "...kHHHHHHk...", "..kHbHHHHbHk..", "..kHeeHHeeHk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", ".lkkssskssskl.", "l..kkkkkkkk..l", "l...l....l...l"]],
    walk1: [15, 7, ["..a........a..", "...a......a...", "....akkkka....", "...kHHHHHHk...", "..kHbHHHHbHk..", "..kHeeHHeeHk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", ".l.kkkkkkkk.l.", "..l..l..l..l.."]],
    wobL: [15, 7, ["a..........a..", ".a........a...", "..aakkkkaa....", "..kHHHHHHk....", ".kHbHHHHbHk...", ".kHeeHHeeHk...", "kkkkkkkkkkkk..", "SSWSSSkSSSssk.", "SWSuSSkSSusSk.", "SSSSSSkSSsssk.", "SuSSSSkSssusk.", "ksSSSSkSsssk..", "kkkssskssskkl.", "..kkkkkkkk..l.", "l..l....l..l.."]],
    wobR: [15, 7, ["..a..........a", "...a........a.", "....aakkkkaa..", "....kHHHHHHk..", "...kHbHHHHbHk.", "...kHeeHHeeHk.", "..kkkkkkkkkkkk", ".kSSWSSSkSSSss", ".kSWSuSSkSSusS", ".kSSSSSSkSSsss", ".kSuSSSSkSssus", "..ksSSSSkSsssk", ".lkkkssskssskk", ".l..kkkkkkkk..", "..l..l....l..l"]],
    run0: [15, 7, [".a..........a.", "..a........a..", "...aakkkkaa...", "...kHHHHHHk...", "..kHbHHHHbHk..", "..kHeeHHeeHk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", ".lkkssskssskl.", "l..kkkkkkkk..l", "l...l....l...l"]],
    run1: [15, 7, [".a..........a.", "..a........a..", "...aakkkkaa...", "...kHHHHHHk...", "..kHbHHHHbHk..", "..kHeeHHeeHk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", ".l.kkkkkkkk.l.", "..l..l..l..l.."]],
    blink: [15, 7, ["..a........a..", "...a......a...", "....akkkka....", "...kHHHHHHk...", "..kHbHHHHbHk..", "..kHbbHHbbHk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", "l..kkkkkkkk..l", ".l..l....l..l."]],
    happy: [15, 7, [".a..........a.", "..a........a..", "...aakkkkaa...", "...kHHHHHHk...", "..kHpHHHHpHk..", "..kpcpHHpcpk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", "l..kkkkkkkk..l", ".l..l....l..l."]],
    dizzy: [15, 7, [".a..........a.", "..a........a..", "...aakkkkaa...", "...kHHHHHHk...", "..kHhpHHphHk..", "..kHppHHppHk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", "l..kkkkkkkk..l", ".l..l....l..l."]],
  },
  rbtl_b: {
    idle0: [15, 7, ["..a........a..", "...a......a...", "....akkkka....", "...kHHHHHHk...", "..kHhpHHhpHk..", "..kcppHHppck..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", "l..kkkkkkkk..l", ".l..l....l..l."]],
    idle1: [15, 7, [".a..........a.", "..a........a..", "...aakkkkaa...", "...kHHHHHHk...", "..kHhpHHhpHk..", "..kcppHHppck..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", "l..kkkkkkkk..l", ".l..l....l..l."]],
    walk0: [15, 7, ["..a........a..", "...a......a...", "....akkkka....", "...kHHHHHHk...", "..kHhpHHhpHk..", "..kcppHHppck..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", ".lkkssskssskl.", "l..kkkkkkkk..l", "l...l....l...l"]],
    walk1: [15, 7, ["..a........a..", "...a......a...", "....akkkka....", "...kHHHHHHk...", "..kHhpHHhpHk..", "..kcppHHppck..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", ".l.kkkkkkkk.l.", "..l..l..l..l.."]],
    wobL: [15, 7, ["a..........a..", ".a........a...", "..aakkkkaa....", "..kHHHHHHk....", ".kHhpHHhpHk...", ".kcppHHppck...", "kkkkkkkkkkkk..", "SSWSSSkSSSssk.", "SWSuSSkSSusSk.", "SSSSSSkSSsssk.", "SuSSSSkSssusk.", "ksSSSSkSsssk..", "kkkssskssskkl.", "..kkkkkkkk..l.", "l..l....l..l.."]],
    wobR: [15, 7, ["..a..........a", "...a........a.", "....aakkkkaa..", "....kHHHHHHk..", "...kHhpHHhpHk.", "...kcppHHppck.", "..kkkkkkkkkkkk", ".kSSWSSSkSSSss", ".kSWSuSSkSSusS", ".kSSSSSSkSSsss", ".kSuSSSSkSssus", "..ksSSSSkSsssk", ".lkkkssskssskk", ".l..kkkkkkkk..", "..l..l....l..l"]],
    run0: [15, 7, [".a..........a.", "..a........a..", "...aakkkkaa...", "...kHHHHHHk...", "..kHhpHHhpHk..", "..kcppHHppck..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", ".lkkssskssskl.", "l..kkkkkkkk..l", "l...l....l...l"]],
    run1: [15, 7, [".a..........a.", "..a........a..", "...aakkkkaa...", "...kHHHHHHk...", "..kHhpHHhpHk..", "..kcppHHppck..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", ".l.kkkkkkkk.l.", "..l..l..l..l.."]],
    blink: [15, 7, ["..a........a..", "...a......a...", "....akkkka....", "...kHHHHHHk...", "..kHHHHHHHHk..", "..kcppHHppck..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", "l..kkkkkkkk..l", ".l..l....l..l."]],
    happy: [15, 7, [".a..........a.", "..a........a..", "...aakkkkaa...", "...kHHHHHHk...", "..kHpHHHHpHk..", "..kpcpHHpcpk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", "l..kkkkkkkk..l", ".l..l....l..l."]],
    dizzy: [15, 7, [".a..........a.", "..a........a..", "...aakkkkaa...", "...kHHHHHHk...", "..kHhpHHphHk..", "..kHppHHppHk..", ".kkkkkkkkkkkk.", "kSSWSSSkSSSssk", "kSWSuSSkSSusSk", "kSSSSSSkSSsssk", "kSuSSSSkSssusk", ".ksSSSSkSsssk.", "lkkkssskssskkl", "l..kkkkkkkk..l", ".l..l....l..l."]],
  },
});
Object.assign(GL_PAL, {
  dbun_g: {"k":"#1d1726", "L":"#a89cba", "M":"#7f7396", "m":"#5d5476", "d":"#3d3654", "t":"#c4b9d4", "i":"#6c5f8c", "b":"#1d1726", "e":"#f3e2ff", "f":"#1d1726", "p":"#1a1222", "h":"#e7dcf2", "c":"#a89cba", "w":"#1d1726"},
  dbun_b: {"k":"#3a2e2c", "L":"#efe6d8", "M":"#cfc3b2", "m":"#a99c8b", "d":"#7c705f", "t":"#fffaf0", "i":"#f2a6a6", "b":"#3a2e2c", "e":"#ffffff", "f":"#3a2e2c", "p":"#2a201e", "h":"#ffffff", "c":"#f6a8a0", "w":"#5a3a34"},
  rbtl_g: {"k":"#1d1726", "S":"#7a64a0", "s":"#544476", "W":"#b6a2d8", "H":"#5a4c78", "l":"#1d1726", "a":"#1d1726", "e":"#f3e2ff", "b":"#8d7fae", "p":"#1a1222", "h":"#e7dcf2", "c":"#7a64a0", "u":"#3e3158"},
  rbtl_b: {"k":"#33221c", "S":"#d28a4c", "s":"#9c5a34", "W":"#ffd7a6", "H":"#6e4a36", "w":"#5a3a2c", "l":"#33221c", "a":"#33221c", "e":"#ffffff", "b":"#4e3428", "p":"#1e1614", "h":"#ffffff", "c":"#f2a0a0", "u":"#7c4a2c"},
});
// The Crystal Caves' critters (their own sheet: a glimmer slug, seen from the side, with crystals
// growing on its back and its eyes up on stalks; a little crystal bat, seen from the front)
Object.assign(GL_FRAMES, {
  slug_g: {
    idle0: [16, 13, ["................kk...kk...", "...............kebk.kebk..", "...............keek.keek..", "................kk...kk...", "................s....s....", "........k........skks.....", ".......kgk......kLLLLk....", ".......kNok.k..kLttLLLk...", ".......kNnokgkkLLLLLLLLk..", ".......kNnokNokLLLLLLLLk..", "......kgNnoNnotLLLLLLLLLk.", "....kkNnNnoNnoLLLLLLLLLMk.", "..kkLtNnLLLLLLLLLLLLLLLMLk", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    idle1: [15, 13, ["................kk...kk...", "...............kbbk.kbbk..", "................kk...kk...", "................s....s....", "........k........skks.....", ".......kgk......kLLLLk....", ".......kNok.k..kLttLLLk...", ".......kNnokgkkLLLLLLLLk..", ".......kNnokNokLLLLLLLLk..", "......kgNnoNnotLLLLLLLLLk.", "....kkNnNnoNnoLLLLLLLLLMk.", "..kkLtNnLLLLLLLLLLLLLLLMLk", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    walk0: [16, 13, ["................kk...kk...", "...............kebk.kebk..", "...............keek.keek..", "................kk...kk...", "................s....s....", "........k........skks.....", ".......kgk......kLLLLk....", ".......kNok.k..kLttLLLk...", ".......kNnokgkkLLLLLLLLk..", ".......kNnokNokLLLLLLLLk..", "......kgNnoNnotLLLLLLLLLk.", "....kkNnNnoNnoLLLLLLLLLMk.", "..kkLtNnLLLLLLLLLLLLLLLMLk", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    walk1: [16, 12, ["...............kk...kk...", "..............kebk.kebk..", "..............keek.keek..", "...............kk...kk...", "...............s....s....", ".......k........skks.....", "......kgk..k...kLLLLk....", "......kNokkgk.kLttLLLk...", "......kNnokNokLLLLLLLLk..", "......kNnoNnokLLLLLLLLk..", ".....kgNnoNnoLLLLLLLLLLk.", "...kkNnNnoLLLLLLLLLLLLMk.", ".kkLLNnLLLLLLLLLLLLLLLMLk", "kMMMMMMMMMMMMMMMMMMwwMMMk", "kfffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkk."]],
    rear: [19, 13, ["................kk...kk...", "...............kebk.kebk..", "...............keek.keek..", "................kk...kk...", "................s....s....", "................s....s....", ".................skks.....", "........k.......kLLLLk....", ".......kgk.k...kLttLLLk...", ".......kNokgkkkLLLLLLLLk..", "......kNnokkNotLLLLLLLLk..", ".......kNnoNnoLLLLLLLLLLk.", "......kgNnoNnoLLLLLLLLLMk.", ".....kNnNnoNnoLLLLLLLLLMk.", "....kkNnNnoLLLLLLLLLLLLMLk", "..kkLtNnLLLLLLLLLLLLwwLMMk", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    slide: [13, 15, ["...................kk.kk....", "..................kebkebk...", "..................keekeek...", ".........k.........kk.kk....", "........kgk........skksk....", "........kNok.k.....kLLLLk...", "........kNnokgk...kLttLLLk..", "........kNnokNokkkLLLLLLLLk.", ".....kkkgNnoNnoLLtLLLLLLLMk.", "...kktLNnNnoNnoLLLLLLLLLLMLk", ".kkMMMMNnMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkkkk."]],
    dizzy: [14, 13, ["................kk...kk...", "...............khpk.khpk..", "...............kpek.kpek..", "................kk...kk...", "........k.......s....s....", ".......kgk.......skksk....", ".......kNok.k...kLLLLLk...", ".......kNnokgk.kLttLLLLk..", "......kgNnokNokLLLLLLLLk..", "....kkNnNnoNnotLLLLLLLLLk.", "..kkLtNnNnoNnoLLLLLLLLLMk.", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    blink: [15, 13, ["................kk...kk...", "...............kbbk.kbbk..", "................kk...kk...", "................s....s....", "........k........skks.....", ".......kgk......kLLLLk....", ".......kNok.k..kLttLLLk...", ".......kNnokgkkLLLLLLLLk..", ".......kNnokNokLLLLLLLLk..", "......kgNnoNnotLLLLLLLLLk.", "....kkNnNnoNnoLLLLLLLLLMk.", "..kkLtNnLLLLLLLLLLLLLLLMLk", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    happy: [15, 12, ["...............kk...kk...", "..............kppk.kppk..", "..............k..k.k..k..", "...............s....s....", ".......k........skks.....", "......kgk..k...kLLLLk....", "......kNokkgk.kLttLLLk...", "......kNnokNokLLLLLLLLk..", "......kNnoNnokLLLLLLLLk..", ".....kgNnoNnoLLLLLLLLLLk.", "...kkNnNnoLLLLLLLLLLLLMk.", ".kkLLNnLLLLLLLLLLLcLLwMLk", "kMMMMMMMMMMMMMMMMMMwwMMMk", "kfffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkk."]],
  },
  slug_b: {
    idle0: [16, 13, ["................kk...kk...", "...............khpk.khpk..", "...............kppk.kppk..", "................kk...kk...", "................s....s....", "........k........skks.....", ".......kgk......kLLLLk....", ".......kNok.k..kLttLLLk...", ".......kNnokgkkLLLLLLLLk..", ".......kNnokNokLLLLLLLLk..", "......kgNnoNnotLLLLLLLLLk.", "....kkNnNnoNnoLLLLLLLLLMk.", "..kkLtNnLLLLLLLLLLLcLLwMLk", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    idle1: [15, 13, ["................kk...kk...", "...............kkkk.kkkk..", "..........................", "................s....s....", "........k........skks.....", ".......kgk......kLLLLk....", ".......kNok.k..kLttLLLk...", ".......kNnokgkkLLLLLLLLk..", ".......kNnokNokLLLLLLLLk..", "......kgNnoNnotLLLLLLLLLk.", "....kkNnNnoNnoLLLLLLLLLMk.", "..kkLtNnLLLLLLLLLLLcLLwMLk", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    walk0: [16, 13, ["................kk...kk...", "...............khpk.khpk..", "...............kppk.kppk..", "................kk...kk...", "................s....s....", "........k........skks.....", ".......kgk......kLLLLk....", ".......kNok.k..kLttLLLk...", ".......kNnokgkkLLLLLLLLk..", ".......kNnokNokLLLLLLLLk..", "......kgNnoNnotLLLLLLLLLk.", "....kkNnNnoNnoLLLLLLLLLMk.", "..kkLtNnLLLLLLLLLLLcLLwMLk", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    walk1: [16, 12, ["...............kk...kk...", "..............khpk.khpk..", "..............kppk.kppk..", "...............kk...kk...", "...............s....s....", ".......k........skks.....", "......kgk..k...kLLLLk....", "......kNokkgk.kLttLLLk...", "......kNnokNokLLLLLLLLk..", "......kNnoNnokLLLLLLLLk..", ".....kgNnoNnoLLLLLLLLLLk.", "...kkNnNnoLLLLLLLLLLLLMk.", ".kkLLNnLLLLLLLLLLLcLLwMLk", "kMMMMMMMMMMMMMMMMMMwwMMMk", "kfffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkk."]],
    rear: [19, 13, ["................kk...kk...", "...............khpk.khpk..", "...............kppk.kppk..", "................kk...kk...", "................s....s....", "................s....s....", ".................skks.....", "........k.......kLLLLk....", ".......kgk.k...kLttLLLk...", ".......kNokgkkkLLLLLLLLk..", "......kNnokkNotLLLLLLLLk..", ".......kNnoNnoLLLLLLLLLLk.", "......kgNnoNnoLLLLLLLLLMk.", ".....kNnNnoNnoLLLLLLLLLMk.", "....kkNnNnoLLLLLLLLLLLLMLk", "..kkLtNnLLLLLLLLLLLcwwLMMk", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    slide: [13, 15, ["...................kk.kk....", "..................khpkhpk...", "..................kppkppk...", ".........k.........kk.kk....", "........kgk........skksk....", "........kNok.k.....kLLLLk...", "........kNnokgk...kLttLLLk..", "........kNnokNokkkLLLLLLLLk.", ".....kkkgNnoNnoLLtLLLLLLLMk.", "...kktLNnNnoNnoLLLLLLcLLwMLk", ".kkMMMMNnMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkkkk."]],
    dizzy: [14, 13, ["................kk...kk...", "...............khpk.khpk..", "...............kpek.kpek..", "................kk...kk...", "........k.......s....s....", ".......kgk.......skksk....", ".......kNok.k...kLLLLLk...", ".......kNnokgk.kLttLLLLk..", "......kgNnokNokLLLLLLLLk..", "....kkNnNnoNnotLLLLLLLLLk.", "..kkLtNnNnoNnoLLLLLLLLLMk.", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    blink: [15, 13, ["................kk...kk...", "...............kkkk.kkkk..", "..........................", "................s....s....", "........k........skks.....", ".......kgk......kLLLLk....", ".......kNok.k..kLttLLLk...", ".......kNnokgkkLLLLLLLLk..", ".......kNnokNokLLLLLLLLk..", "......kgNnoNnotLLLLLLLLLk.", "....kkNnNnoNnoLLLLLLLLLMk.", "..kkLtNnLLLLLLLLLLLcLLwMLk", ".kMMMMMMMMMMMMMMMMMMwwMMMk", "kffffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkkk."]],
    happy: [15, 12, ["...............kk...kk...", "..............kppk.kppk..", "..............k..k.k..k..", "...............s....s....", ".......k........skks.....", "......kgk..k...kLLLLk....", "......kNokkgk.kLttLLLk...", "......kNnokNokLLLLLLLLk..", "......kNnoNnokLLLLLLLLk..", ".....kgNnoNnoLLLLLLLLLLk.", "...kkNnNnoLLLLLLLLLLLLMk.", ".kkLLNnLLLLLLLLLLLcLLwMLk", "kMMMMMMMMMMMMMMMMMMwwMMMk", "kfffffffffffffffffffffffk", ".kkkkkkkkkkkkkkkkkkkkkkk."]],
  },
  cbat_g: {
    idle0: [17, 12, ["..kkRk.k.........k.kRkk..", "kkvVRRkgkk......kgkRRvvkk", "vvvRRRkkNok....kNokRRRvvv", "kkvRRVRNnok...kNnoRvRRvkk", ".kRvRVRRNnokkkNnoRRvRvRk.", ".kRvvRVRNnotLLNnoRvRvvRk.", "kRvvvRVRttLLLLLLLRvRvvvRk", "kvkkkRVVtbLLLLLbMvvRkkkvk", ".k..kvvLLLbbLbbMMMvvk..k.", ".....kkLLLebLbeMMMkk.....", "......kLLLeeMeeMMmk......", ".......kLLMMwMMmmk.......", ".......kLMMLFLmmmk.......", "........kMMMLmmmk........", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", ".........................", "........................."]],
    idle1: [17, 12, [".........................", ".......k.........k.......", "......kgkk......kgk......", ".......kNok....kNok......", "..kk..kNnok...kNnok..kk..", ".kRRkkkkNnokkkNnokkkkRRk.", "kVRRRRRkNnotLLNnokRRRRRvk", "kvRRVVRRttLLLLLLLRRvvRRvk", "vvRRVVVRtbLLLLLbMRvvvRRvv", "kRvvRvVLLLbbLbbMMMvvRvvRk", "kRvvRvvLLLebLbeMMMvvRvvRk", "kRvvRvvLLLeeMeeMMmvvRvvRk", "kvkkvRkkLLMMwMMmmkkRvkkvk", ".k..kvkkLMMLFLmmmkkvk..k.", ".....k..kMMMLmmmk..k.....", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", "........................."]],
    walk0: [17, 12, [".........................", ".........................", ".......k.........k.......", "......kgkk......kgk......", ".......kNok....kNok......", "......kNnok...kNnok......", ".......kNnokkkNnok.......", ".......kNnotLLNnok.......", "......kkttLLLLLLLkk......", "....kkRRtbLLLLLbMRRkk....", "...kRRRLLLbbLbbMMMRRRk...", "..kRRVVLLLebLbeMMMvvRRk..", "..kRRVVLLLeeMeeMMmvvRRk..", ".kvRRvvvLLMMwMMmmvvvRRvk.", ".kvRvRvkLMMLFLmmmkvRvRvk.", "kvvRvRvkkMMMLmmmkkvRvRvvk", ".kkRkkvk.kdkkkdk.kvkkRkk.", "..kvk.k...k...k...k.kvk..", "...k.................k...", "........................."]],
    walk1: [17, 12, [".........................", ".......k.........k.......", "......kgkk......kgk......", ".......kNok....kNok......", "..kk..kNnok...kNnok..kk..", ".kRRkkkkNnokkkNnokkkkRRk.", "kVRRRRRkNnotLLNnokRRRRRvk", "kvRRVVRRttLLLLLLLRRvvRRvk", "vvRRVVVRtbLLLLLbMRvvvRRvv", "kRvvRvVLLLbbLbbMMMvvRvvRk", "kRvvRvvLLLebLbeMMMvvRvvRk", "kRvvRvvLLLeeMeeMMmvvRvvRk", "kvkkvRkkLLMMwMMmmkkRvkkvk", ".k..kvkkLMMLFLmmmkkvk..k.", ".....k..kMMMLmmmk..k.....", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", "........................."]],
    wobL: [17, 12, [".........................", ".......k.........k.......", "......kgkk......kgk......", ".kk....kNok....kNok...kk.", "kRRkk.kNnok...kNnok.kkRRk", "kRRRRkkkNnokkkNnokkkRRRRk", "vRRVRRRkNnotLLNnokRRRvRRv", "vRRVVVRRttLLLLLLLRRvvvRRv", "RvRvVVVVtbLLLLLbMvvvvvRvR", "RvvRvvVLLLbbLbbMMMvvvRvvR", "RvvRvvvLLLebLbeMMMvvvRvvR", "vvvRvvvLLLeeMeeMMmvvvRvvv", "kkkvRkkkLLMwwwMmmkkkRvkkk", "...kvk.kLMMFLFmmmk.kvk...", "....k...kMMMLmmmk...k....", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", "........................."]],
    wobR: [17, 12, [".......k.........k.......", "......kgkk......kgk......", ".kk....kNok....kNok...kk.", "kRRkk.kNnok...kNnok.kkRRk", "kRRRRkkkNnokkkNnokkkRRRRk", "vRRVRRRkNnotLLNnokRRRvRRv", "vRRVVVRRttLLLLLLLRRvvvRRv", "RvRvVVVVtbLLLLLbMvvvvvRvR", "RvvRvvVLLLbbLbbMMMvvvRvvR", "RvvRvvvLLLebLbeMMMvvvRvvR", "vvvRvvvLLLeeMeeMMmvvvRvvv", "kkkvRkkkLLMMwMMmmkkkRvkkk", "...kvk.kLMMLFLmmmk.kvk...", "....k...kMMMLmmmk...k....", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", ".........................", "........................."]],
    dive: [17, 12, [".....k.............k.....", "....kRkk.........kkRk....", "...kVRRgkk......kgRRvk...", "...kVRRkNok....kNoRRvk...", "..kvVRRNnok...kNnoRRvvk..", "...kRRVRNnokkkNnoRvRRk...", "...kRVRRNnotLLNnoRRvRk...", "...kRvRVttLLLLLLLvRvRk...", "...kRvRVtbLLLLLbMvRvRk...", "...kvvRLLLbbLbbMMMRvvk...", "....kkRLLLebLbeMMMRkk....", ".....kvLLLeeMeeMMmvk.....", "......kkLLMwwwMmmkk......", ".......kLMMFLFmmmk.......", "........kMMMLmmmk........", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", "........................."]],
    dizzy: [17, 12, [".........................", ".........................", ".......k.........k.......", "......kgkk......kgk......", ".......kNok....kNok......", "......kNnok...kNnok......", ".......kNnokkkNnok.......", ".......kNnotLLNnok.......", ".......kttLLLLLLLk.......", "......kRtLLLLLLLMRk......", ".....kRLLLhpLphMMMRk.....", ".....kRLLLppLppMMMRk.....", "....kRVLLLLLMMMMMmvRk....", "....kRVvLLMwMwMmmvvRk....", "...kvRRvLMMLLLmmmvRRvk...", "...kvRRvkMMMLmmmkvRRvk...", "..kvvRvRkkdkkkdkkRvRvvk..", "..kvvRvvk.k...k.kvvRvvk..", "...kkRkk.........kkRkk...", "....kvk...........kvk...."]],
    blink: [17, 12, [".........................", ".......k.........k.......", "......kgkk......kgk......", ".......kNok....kNok......", "..kk..kNnok...kNnok..kk..", ".kRRkkkkNnokkkNnokkkkRRk.", "kVRRRRRkNnotLLNnokRRRRRvk", "kvRRVVRRttLLLLLLLRRvvRRvk", "vvRRVVVRtLLLLLLLMRvvvRRvv", "kRvvRvVLLbLLLLLbMMvvRvvRk", "kRvvRvvLLLbbLbbMMMvvRvvRk", "kRvvRvvLLLLLMMMMMmvvRvvRk", "kvkkvRkkLLMMwMMmmkkRvkkvk", ".k..kvkkLMMLFLmmmkkvk..k.", ".....k..kMMMLmmmk..k.....", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", "........................."]],
    happy: [17, 12, ["..kkRk.k.........k.kRkk..", "kkvVRRkgkk......kgkRRvvkk", "vvvRRRkkNok....kNokRRRvvv", "kkvRRVRNnok...kNnoRvRRvkk", ".kRvRVRRNnokkkNnoRRvRvRk.", ".kRvvRVRNnotLLNnoRvRvvRk.", "kRvvvRVRttLLLLLLLRvRvvvRk", "kvkkkRVVtLLLLLLLMvvRkkkvk", ".k..kvvLLLpLLLpMMMvvk..k.", ".....kkLLpLpLpMpMMkk.....", "......kLLcLLMMMcMmk......", ".......kLLMwwwMmmk.......", ".......kLMMLFLmmmk.......", "........kMMMLmmmk........", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", ".........................", "........................."]],
  },
  cbat_b: {
    idle0: [17, 12, ["..kkRk.k.........k.kRkk..", "kkvVRRkgkk......kgkRRvvkk", "vvvRRRkkNok....kNokRRRvvv", "kkvRRVRNnok...kNnoRvRRvkk", ".kRvRVRRNnokkkNnoRRvRvRk.", ".kRvvRVRNnotLLNnoRvRvvRk.", "kRvvvRVRttLLLLLLLRvRvvvRk", "kvkkkRVVtLLLLLLLMvvRkkkvk", ".k..kvvLLLhpLhpMMMvvk..k.", ".....kkLLLppLppMMMkk.....", "......kLLcLLMMMcMmk......", ".......kLLMwMwMmmk.......", ".......kLMMLFLmmmk.......", "........kMMMLmmmk........", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", ".........................", "........................."]],
    idle1: [17, 12, [".........................", ".......k.........k.......", "......kgkk......kgk......", ".......kNok....kNok......", "..kk..kNnok...kNnok..kk..", ".kRRkkkkNnokkkNnokkkkRRk.", "kVRRRRRkNnotLLNnokRRRRRvk", "kvRRVVRRttLLLLLLLRRvvRRvk", "vvRRVVVRtLLLLLLLMRvvvRRvv", "kRvvRvVLLLhpLhpMMMvvRvvRk", "kRvvRvvLLLppLppMMMvvRvvRk", "kRvvRvvLLcLLMMMcMmvvRvvRk", "kvkkvRkkLLMwMwMmmkkRvkkvk", ".k..kvkkLMMLFLmmmkkvk..k.", ".....k..kMMMLmmmk..k.....", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", "........................."]],
    walk0: [17, 12, [".........................", ".........................", ".......k.........k.......", "......kgkk......kgk......", ".......kNok....kNok......", "......kNnok...kNnok......", ".......kNnokkkNnok.......", ".......kNnotLLNnok.......", "......kkttLLLLLLLkk......", "....kkRRtLLLLLLLMRRkk....", "...kRRRLLLhpLhpMMMRRRk...", "..kRRVVLLLppLppMMMvvRRk..", "..kRRVVLLcLLMMMcMmvvRRk..", ".kvRRvvvLLMwMwMmmvvvRRvk.", ".kvRvRvkLMMLFLmmmkvRvRvk.", "kvvRvRvkkMMMLmmmkkvRvRvvk", ".kkRkkvk.kdkkkdk.kvkkRkk.", "..kvk.k...k...k...k.kvk..", "...k.................k...", "........................."]],
    walk1: [17, 12, [".........................", ".......k.........k.......", "......kgkk......kgk......", ".......kNok....kNok......", "..kk..kNnok...kNnok..kk..", ".kRRkkkkNnokkkNnokkkkRRk.", "kVRRRRRkNnotLLNnokRRRRRvk", "kvRRVVRRttLLLLLLLRRvvRRvk", "vvRRVVVRtLLLLLLLMRvvvRRvv", "kRvvRvVLLLhpLhpMMMvvRvvRk", "kRvvRvvLLLppLppMMMvvRvvRk", "kRvvRvvLLcLLMMMcMmvvRvvRk", "kvkkvRkkLLMwMwMmmkkRvkkvk", ".k..kvkkLMMLFLmmmkkvk..k.", ".....k..kMMMLmmmk..k.....", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", "........................."]],
    wobL: [17, 12, [".........................", ".......k.........k.......", "......kgkk......kgk......", ".kk....kNok....kNok...kk.", "kRRkk.kNnok...kNnok.kkRRk", "kRRRRkkkNnokkkNnokkkRRRRk", "vRRVRRRkNnotLLNnokRRRvRRv", "vRRVVVRRttLLLLLLLRRvvvRRv", "RvRvVVVVtLLLLLLLMvvvvvRvR", "RvvRvvVLLLhpLhpMMMvvvRvvR", "RvvRvvvLLLppLppMMMvvvRvvR", "vvvRvvvLLcLLwMMcMmvvvRvvv", "kkkvRkkkLLMwwwMmmkkkRvkkk", "...kvk.kLMMLFLmmmk.kvk...", "....k...kMMMLmmmk...k....", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", "........................."]],
    wobR: [17, 12, [".......k.........k.......", "......kgkk......kgk......", ".kk....kNok....kNok...kk.", "kRRkk.kNnok...kNnok.kkRRk", "kRRRRkkkNnokkkNnokkkRRRRk", "vRRVRRRkNnotLLNnokRRRvRRv", "vRRVVVRRttLLLLLLLRRvvvRRv", "RvRvVVVVtLLLLLLLMvvvvvRvR", "RvvRvvVLLLhpLhpMMMvvvRvvR", "RvvRvvvLLLppLppMMMvvvRvvR", "vvvRvvvLLcLLMMMcMmvvvRvvv", "kkkvRkkkLLMwMwMmmkkkRvkkk", "...kvk.kLMMLFLmmmk.kvk...", "....k...kMMMLmmmk...k....", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", ".........................", "........................."]],
    dive: [17, 12, [".....k.............k.....", "....kRkk.........kkRk....", "...kVRRgkk......kgRRvk...", "...kVRRkNok....kNoRRvk...", "..kvVRRNnok...kNnoRRvvk..", "...kRRVRNnokkkNnoRvRRk...", "...kRVRRNnotLLNnoRRvRk...", "...kRvRVttLLLLLLLvRvRk...", "...kRvRVtLLLLLLLMvRvRk...", "...kvvRLLLhpLhpMMMRvvk...", "....kkRLLLppLppMMMRkk....", ".....kvLLcLLwMMcMmvk.....", "......kkLLMwwwMmmkk......", ".......kLMMLFLmmmk.......", "........kMMMLmmmk........", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", "........................."]],
    dizzy: [17, 12, [".........................", ".........................", ".......k.........k.......", "......kgkk......kgk......", ".......kNok....kNok......", "......kNnok...kNnok......", ".......kNnokkkNnok.......", ".......kNnotLLNnok.......", ".......kttLLLLLLLk.......", "......kRtLLLLLLLMRk......", ".....kRLLLhpLphMMMRk.....", ".....kRLLLppLppMMMRk.....", "....kRVLLLLLMMMMMmvRk....", "....kRVvLLMwMwMmmvvRk....", "...kvRRvLMMLLLmmmvRRvk...", "...kvRRvkMMMLmmmkvRRvk...", "..kvvRvRkkdkkkdkkRvRvvk..", "..kvvRvvk.k...k.kvvRvvk..", "...kkRkk.........kkRkk...", "....kvk...........kvk...."]],
    blink: [17, 12, [".........................", ".......k.........k.......", "......kgkk......kgk......", ".......kNok....kNok......", "..kk..kNnok...kNnok..kk..", ".kRRkkkkNnokkkNnokkkkRRk.", "kVRRRRRkNnotLLNnokRRRRRvk", "kvRRVVRRttLLLLLLLRRvvRRvk", "vvRRVVVRtLLLLLLLMRvvvRRvv", "kRvvRvVLLLLLLLLMMMvvRvvRk", "kRvvRvvLLLppLppMMMvvRvvRk", "kRvvRvvLLcLLMMMcMmvvRvvRk", "kvkkvRkkLLMwMwMmmkkRvkkvk", ".k..kvkkLMMLFLmmmkkvk..k.", ".....k..kMMMLmmmk..k.....", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", "........................."]],
    happy: [17, 12, ["..kkRk.k.........k.kRkk..", "kkvVRRkgkk......kgkRRvvkk", "vvvRRRkkNok....kNokRRRvvv", "kkvRRVRNnok...kNnoRvRRvkk", ".kRvRVRRNnokkkNnoRRvRvRk.", ".kRvvRVRNnotLLNnoRvRvvRk.", "kRvvvRVRttLLLLLLLRvRvvvRk", "kvkkkRVVtLLLLLLLMvvRkkkvk", ".k..kvvLLLpLLLpMMMvvk..k.", ".....kkLLpLpLpMpMMkk.....", "......kLLcLLMMMcMmk......", ".......kLLMwwwMmmk.......", ".......kLMMLFLmmmk.......", "........kMMMLmmmk........", ".........kdkkkdk.........", "..........k...k..........", ".........................", ".........................", ".........................", "........................."]],
  },
});
Object.assign(GL_PAL, {
  slug_g: {"k":"#1d1726", "L":"#a59bbf", "M":"#7d7399", "m":"#5d5479", "d":"#3f3858", "t":"#c4bbdb", "f":"#4c4468", "N":"#b8a2e8", "n":"#7c64b0", "o":"#4e3c78", "g":"#ece0ff", "s":"#5d5479", "e":"#f3e2ff", "b":"#1d1726", "p":"#1a1222", "h":"#e7dcf2", "c":"#a59bbf", "w":"#1d1726"},
  slug_b: {"k":"#1f3036", "L":"#c2f0e6", "M":"#94d8cd", "m":"#69b4ad", "d":"#47878c", "t":"#f0fffb", "f":"#7cc4bc", "N":"#f2d4ff", "n":"#c595f0", "o":"#8a5cc8", "g":"#ffffff", "s":"#69b4ad", "e":"#ffffff", "b":"#1f3036", "p":"#1f1a28", "h":"#ffffff", "c":"#f5a6c4", "w":"#2a2a36"},
  cbat_g: {"k":"#1d1726", "L":"#8b80a8", "M":"#675d86", "m":"#4b4366", "d":"#352e4c", "t":"#a69cc4", "V":"#6a5e8e", "v":"#4c4270", "R":"#2e2648", "N":"#b8a2e8", "n":"#7c64b0", "o":"#4e3c78", "g":"#ece0ff", "e":"#f3e2ff", "b":"#1d1726", "p":"#1a1222", "h":"#e7dcf2", "c":"#8b80a8", "w":"#1d1726", "F":"#f3e2ff"},
  cbat_b: {"k":"#2a2240", "L":"#efe6fb", "M":"#d2c4ee", "m":"#ad9cd6", "d":"#8676b8", "t":"#ffffff", "V":"#a89ee0", "v":"#7f74c2", "R":"#5a4e96", "N":"#d4f6fa", "n":"#82cfdc", "o":"#4a9ab0", "g":"#ffffff", "e":"#ffffff", "b":"#2a2240", "p":"#211a30", "h":"#ffffff", "c":"#f6a6c6", "w":"#5a2a40", "F":"#ffffff"},
});
const GL_IMG = new Map();
// the Ember Deep's
Object.assign(GL_FRAMES, {
  ebtl_g: {
    idle0: [10, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSssqkkakk..", ".kLSSSSSSsssqhhHHk..", ".kSSSSSsssssqhbbHHk.", ".kSSQSssQsssdHHebHk.", "kSSSSsssssdddHHeeHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk.....", "...k.........k......"]],
    idle1: [9, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSsqskkakk..", ".kLSSSSSSssqshhHHk..", ".kSSSSSsssssqhbbHHk.", ".kSSQSssQsssqHHebHk.", "kSSSSsssssddqHHeeHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk....."]],
    walk0: [10, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSssqkkakk..", ".kLSSSSSSsssqhhHHk..", ".kSSSSSsssssqhbbHHk.", ".kSSQSssQsssdHHebHk.", "kSSSSsssssdddHHeeHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk.....", "...k.........k......"]],
    walk1: [10, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSssqkkakk..", ".kLSSSSSSsssqhhHHk..", ".kSSSSSsssssqhbbHHk.", ".kSSQSssQsssdHHebHk.", "kSSSSsssssdddHHeeHk.", "kSdddddddddddHHHHk..", ".kkllkkklkkkllkkk...", "...kk..klk..kk......", "........k..........."]],
    glow: [11, 10, [".....kkkkkk.....kk..", "....kLLLSSSk...kaAk.", "...kLLSSSQSqkkkakk..", "..kLSQSSSSsqshhHHk..", ".kLSSSSSSsssqhhHHHk.", ".kSSSSSsssssqHbeeHk.", ".kSSQSssQsssqHHeeHk.", "kSSSSsssssdddHHHHk..", "kSdddddddddddqdkk...", ".kkllkkklkkkllk.....", "...kk..klk..kk......", "........k..........."]],
    run0: [9, 10, ["......kk............", ".....kLLkkk.....kk..", "....kLLSSQSk...kaAk.", "...kLQSSSSSqkkkakk..", "..kLSSSSSSsqshhHHk..", ".kLSSSSSssssqhhHHHk.", ".kSSQSSsQsssqHbeeHk.", "kSSSSssssssdqHHeeHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk....."]],
    run1: [9, 10, ["......kk............", ".....kLLkkk.....kk..", "....kLLSSQSk...kaAk.", "...kLQSSSSSqkkkakk..", "..kLSSSSSSsqshhHHk..", ".kLSSSSSssssqhhHHHk.", ".kSSQSSsQsssqHbeeHk.", "kSSSSssssssdqHHeeHk.", "kSdddddddddddHHHHk..", ".kkllkkklkkkllkkk...", "...kk..klk..kk......"]],
    dizzy: [9, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSsqskkakk..", ".kLSSSSSSssqshhHHk..", ".kSSSSSsssssqhhHHHk.", ".kSSQSssQsssqHpwHHk.", "kSSSSsssssddqHppHHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk....."]],
    blink: [10, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSssqkkakk..", ".kLSSSSSSsssqhhHHk..", ".kSSSSSsssssqhhHHHk.", ".kSSQSssQsssdHbbbHk.", "kSSSSsssssdddHHHHHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk.....", "...k.........k......"]],
    happy: [11, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSsqskkakk..", ".kLSSSSSSsssqhhHHk..", ".kSSSSSsssssqhhHHHk.", ".kSSQSssQsssqHHpHHk.", "kSSSSsssssdddHpHpHk.", "kSdddddddddddHHHHk..", ".kkllkkklkkkllkkk...", "...kk..klk..kk......", "........k..........."]],
  },
  ebtl_b: {
    idle0: [10, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSssqkkakk..", ".kLSSSSSSsssqhhHHk..", ".kSSSSSsssssqhhHHHk.", ".kSSQSssQsssdHwpHHk.", "kSSSSsssssdddHppHHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk.....", "...k.........k......"]],
    idle1: [9, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSsqskkakk..", ".kLSSSSSSssqshhHHk..", ".kSSSSSsssssqhhHHHk.", ".kSSQSssQsssqHwpHHk.", "kSSSSsssssddqHppHHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk....."]],
    walk0: [10, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSssqkkakk..", ".kLSSSSSSsssqhhHHk..", ".kSSSSSsssssqhhHHHk.", ".kSSQSssQsssdHwpHHk.", "kSSSSsssssdddHppHHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk.....", "...k.........k......"]],
    walk1: [10, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSssqkkakk..", ".kLSSSSSSsssqhhHHk..", ".kSSSSSsssssqhhHHHk.", ".kSSQSssQsssdHwpHHk.", "kSSSSsssssdddHppHHk.", "kSdddddddddddHHHHk..", ".kkllkkklkkkllkkk...", "...kk..klk..kk......", "........k..........."]],
    glow: [11, 10, [".....kkkkkk.....kk..", "....kLLLSSSk...kaAk.", "...kLLSSSQSqkkkakk..", "..kLSQSSSSsqshhHHk..", ".kLSSSSSSsssqhhHHHk.", ".kSSSSSsssssqHwpHHk.", ".kSSQSssQsssqHppHHk.", "kSSSSsssssdddHHHHk..", "kSdddddddddddqdkk...", ".kkllkkklkkkllk.....", "...kk..klk..kk......", "........k..........."]],
    run0: [9, 10, ["......kk............", ".....kLLkkk.....kk..", "....kLLSSQSk...kaAk.", "...kLQSSSSSqkkkakk..", "..kLSSSSSSsqshhHHk..", ".kLSSSSSssssqhhHHHk.", ".kSSQSSsQsssqHwpHHk.", "kSSSSssssssdqHppHHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk....."]],
    run1: [9, 10, ["......kk............", ".....kLLkkk.....kk..", "....kLLSSQSk...kaAk.", "...kLQSSSSSqkkkakk..", "..kLSSSSSSsqshhHHk..", ".kLSSSSSssssqhhHHHk.", ".kSSQSSsQsssqHwpHHk.", "kSSSSssssssdqHppHHk.", "kSdddddddddddHHHHk..", ".kkllkkklkkkllkkk...", "...kk..klk..kk......"]],
    dizzy: [9, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSsqskkakk..", ".kLSSSSSSssqshhHHk..", ".kSSSSSsssssqhhHHHk.", ".kSSQSssQsssqHpwHHk.", "kSSSSsssssddqHppHHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk....."]],
    blink: [10, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSssqkkakk..", ".kLSSSSSSsssqhhHHk..", ".kSSSSSsssssqhhHHHk.", ".kSSQSssQsssdHHHHHk.", "kSSSSsssssdddHppHHk.", "kSdddddddddddHHHHk..", ".kkklkkklkkklkkkk...", "..klk...k...klk.....", "...k.........k......"]],
    happy: [11, 10, [".....kkkkkk.........", "....kLLLSSSk....kk..", "...kLLSSSQSqk..kaAk.", "..kLSQSSSSsqskkakk..", ".kLSSSSSSsssqhhHHk..", ".kSSSSSsssssqhhHHHk.", ".kSSQSssQsssqHHpHHk.", "kSSSSsssssdddHpHpHk.", "kSdddddddddddHHHHk..", ".kkllkkklkkkllkkk...", "...kk..klk..kk......", "........k..........."]],
  },
  cpuf_g: {
    idle0: [13, 8, [".......kkkk.......", "......kLLLMk......", "...kkkLLMMMMk.....", "..kLLMMMMMMmmkk...", ".kLLMLLLLLMLLMMk..", ".kMMLLbLMMLbMMMk..", ".kMLLLMbMMbMMMmmk.", ".kLLMMeeMMeemmmdk.", ".kMMMMMMwwmmmmmk..", ".kMMMMMMmmmmmmdk..", "..krMmmmmmmmdrk...", "...krdrrrrrdrk....", "....krRRRRRrk.....", ".....kkkkkkk......"]],
    idle1: [14, 8, ["........kk........", "......kkLLkk......", ".....kLLLMMMk.....", "...kkkLMMMMMk.....", "..kLLLMMMMmmmkk...", ".kLLLLLLLLMLLMMk..", ".kLMLLbLMMLbMMMk..", ".kMLLLMbMMbMMMmmk.", ".kLLMMeeMMeemmmdk.", ".kMMMMMMwwmmmmmk..", ".kMMMMMMmmmmmmdk..", "..krMmmmmmmmdrk...", "...krdrrrrrdrk....", "....krRRRRRrk.....", ".....kkkkkkk......"]],
    walk0: [14, 8, ["........kk........", "......kkLLkk......", ".....kLLLMMMk.....", "...kkkLMMMMMk.....", "..kLLLMMMMmmmkk...", ".kLLLLLLLLMLLMMk..", ".kLMLLbLMMLbMMMk..", ".kMLLLMbMMbMMMmmk.", ".kLLMMeeMMeemmmdk.", ".kMMMMMMwwmmmmmk..", ".kMMMMMMmmmmmmdk..", "..krMmmmmmmmdrk...", "...krdrrrrrdrk....", "....krRRRRRrk.....", ".....kkkkkkk......"]],
    walk1: [13, 8, ["........kk........", "......kkLLkk......", "...kkkLLLMMMk.....", "..kLLLLMMMMMk.....", ".kLLLMMMMMmmLkk...", ".kLMMMLLLLLLMMMk..", ".kMMLLbLLMLbMMMmk.", ".kMLLLMbMMbMMMmmk.", ".kLMMMeeMMeemmmk..", ".kMMMMMMwwmmmmmk..", "..krdrdddddrdrk...", "...krrrrrrrrrk....", "....kkRRRRRkk.....", "......kkkkk......."]],
    swell0: [13, 8, ["......kkkkkk......", "...kkkLLLLMMk.....", ".kkLLLLLMMMMMk....", "kLLLLLLLLLLMmkkk..", "kLLLLLLLLMMLLLMMk.", "kMLLLLbMMMLbMMMMk.", "kMLLLMebMMbeMMmmmk", "kLLMMMeeMMeemmmmk.", "kMMMMMMMwwMmmmmmk.", "kMMMMMMMmmmmmmmdk.", ".kMMMMmmmmmmmddk..", ".kMMmmmmmmmddddk..", "..krrrdRRRdrrrk...", "...kkrRYYYRrkk....", ".....kkkkkkk......"]],
    swell1: [14, 8, [".......kkkk.......", "......kLLLLk......", ".....kLLLMMMk.....", "..kkkLLMMMMMmk....", ".kLLLLLLLLLMmkkk..", "kLLLLLLLLMMLLLMMk.", "kLLLLLbMMMLbMMMMk.", "kMLLLMebMMbeMMmmmk", "kLLMMMeeMMeemmmmk.", "kMMMMMMMwwMmmmmmk.", "kMMMMMMMmmmmmmmdk.", ".kMMMMmmmmmmmddk..", ".kMMmmmmmmmddddk..", "..krrrdrrrdrrrk...", "...kkrRRRRRrkk....", ".....kkkkkkk......"]],
    drop: [13, 8, ["........kk........", "......kkLLkk......", "...kkkLLLMMMk.....", "..kLLLLMMMMMk.....", ".kLLLMMMMMmmLkk...", ".kLMMMLLLLLLMMMk..", ".kMMLLbLLMLbMMMmk.", ".kMLLLebMMbeMMmmk.", ".kLMMMeeMMeemmmk..", ".kMMMMMMwwmmmmmk..", "..krdrdddddrdrk...", "...krrrRRRrrrk....", "....kkRYYYRkk.....", "......kkkkk......."]],
    dizzy: [13, 8, ["........kk........", "......kkLLkk......", "...kkkLLLMMMk.....", "..kLLLLMMMMMk.....", ".kLLLMMMMMmmLkk...", ".kLMMMLLLLLLMMMk..", ".kMMLLLLLMLMMMMmk.", ".kMLLLhpMMphMMmmk.", ".kLMMMppMMppmmmk..", ".kMMMMMMwwmmmmmk..", "..krdrdddddrdrk...", "...krrrrrrrrrk....", "....kkrrrrrkk.....", "......kkkkk......."]],
    blink: [13, 8, [".......kkkk.......", "......kLLLMk......", "...kkkLLMMMMk.....", "..kLLMMMMMMmmkk...", ".kLLMLLLLLMLLMMk..", ".kMMLLLLMMLLMMMk..", ".kMLLLbbMMbbMMmmk.", ".kLLMMMMMMMMmmmdk.", ".kMMMMMMwwmmmmmk..", ".kMMMMMMmmmmmmdk..", "..krMmmmmmmmdrk...", "...krdrrrrrdrk....", "....krRRRRRrk.....", ".....kkkkkkk......"]],
    happy: [14, 8, ["........kk........", "......kkLLkk......", ".....kLLLMMMk.....", "...kkkLMMMMMk.....", "..kLLLMMMMmmmkk...", ".kLLLLLLLLMLLMMk..", ".kLMLLLLMMLLMMMk..", ".kMLLLMpMMpMMMmmk.", ".kLLMMpMppMpmmmdk.", ".kMMMMcMMMmcmmmk..", ".kMMMMMMmmmmmmdk..", "..krMmmmmmmmdrk...", "...krdrrrrrdrk....", "....krRRRRRrk.....", ".....kkkkkkk......"]],
  },
  cpuf_b: {
    idle0: [13, 8, [".......kkkk.......", "......kLLLMk......", "...kkkLLMMMMk.....", "..kLLMMMMMMmmkk...", ".kLLMLLLLLMLLMMk..", ".kMMLLLLMMLLMMMk..", ".kMLLLhpMMhpMMmmk.", ".kLLMMppMMppmmmdk.", ".kMMMMcMwwmcmmmk..", ".kMMMMMMmmmmmmdk..", "..krMmmmmmmmdrk...", "...krdrrrrrdrk....", "....krRRRRRrk.....", ".....kkkkkkk......"]],
    idle1: [14, 8, ["........kk........", "......kkLLkk......", ".....kLLLMMMk.....", "...kkkLMMMMMk.....", "..kLLLMMMMmmmkk...", ".kLLLLLLLLMLLMMk..", ".kLMLLLLMMLLMMMk..", ".kMLLLhpMMhpMMmmk.", ".kLLMMppMMppmmmdk.", ".kMMMMcMwwmcmmmk..", ".kMMMMMMmmmmmmdk..", "..krMmmmmmmmdrk...", "...krdrrrrrdrk....", "....krRRRRRrk.....", ".....kkkkkkk......"]],
    walk0: [14, 8, ["........kk........", "......kkLLkk......", ".....kLLLMMMk.....", "...kkkLMMMMMk.....", "..kLLLMMMMmmmkk...", ".kLLLLLLLLMLLMMk..", ".kLMLLLLMMLLMMMk..", ".kMLLLhpMMhpMMmmk.", ".kLLMMppMMppmmmdk.", ".kMMMMcMwwmcmmmk..", ".kMMMMMMmmmmmmdk..", "..krMmmmmmmmdrk...", "...krdrrrrrdrk....", "....krRRRRRrk.....", ".....kkkkkkk......"]],
    walk1: [13, 8, ["........kk........", "......kkLLkk......", "...kkkLLLMMMk.....", "..kLLLLMMMMMk.....", ".kLLLMMMMMmmLkk...", ".kLMMMLLLLLLMMMk..", ".kMMLLLLLMLMMMMmk.", ".kMLLLhpMMhpMMmmk.", ".kLMMMppMMppmmmk..", ".kMMMMcMwwmcmmmk..", "..krdrdddddrdrk...", "...krrrrrrrrrk....", "....kkRRRRRkk.....", "......kkkkk......."]],
    swell0: [13, 8, ["......kkkkkk......", "...kkkLLLLMMk.....", ".kkLLLLLMMMMMk....", "kLLLLLLLLLLMmkkk..", "kLLLLLLLLMMLLLMMk.", "kMLLLLLMMMLLMMMMk.", "kMLLLMhpMMhpMMmmmk", "kLLMMMppMMppmmmmk.", "kMMMMMcMwwMcmmmmk.", "kMMMMMMMmmmmmmmdk.", ".kMMMMmmmmmmmddk..", ".kMMmmmmmmmddddk..", "..krrrdRRRdrrrk...", "...kkrRYYYRrkk....", ".....kkkkkkk......"]],
    swell1: [14, 8, [".......kkkk.......", "......kLLLLk......", ".....kLLLMMMk.....", "..kkkLLMMMMMmk....", ".kLLLLLLLLLMmkkk..", "kLLLLLLLLMMLLLMMk.", "kLLLLLLMMMLLMMMMk.", "kMLLLMhpMMhpMMmmmk", "kLLMMMppMMppmmmmk.", "kMMMMMcMwwMcmmmmk.", "kMMMMMMMmmmmmmmdk.", ".kMMMMmmmmmmmddk..", ".kMMmmmmmmmddddk..", "..krrrdrrrdrrrk...", "...kkrRRRRRrkk....", ".....kkkkkkk......"]],
    drop: [13, 8, ["........kk........", "......kkLLkk......", "...kkkLLLMMMk.....", "..kLLLLMMMMMk.....", ".kLLLMMMMMmmLkk...", ".kLMMMLLLLLLMMMk..", ".kMMLLLLLMLMMMMmk.", ".kMLLLhpMMhpMMmmk.", ".kLMMMppMMppmmmk..", ".kMMMMcMwwmcmmmk..", "..krdrdddddrdrk...", "...krrrRRRrrrk....", "....kkRYYYRkk.....", "......kkkkk......."]],
    dizzy: [13, 8, ["........kk........", "......kkLLkk......", "...kkkLLLMMMk.....", "..kLLLLMMMMMk.....", ".kLLLMMMMMmmLkk...", ".kLMMMLLLLLLMMMk..", ".kMMLLLLLMLMMMMmk.", ".kMLLLhpMMphMMmmk.", ".kLMMMppMMppmmmk..", ".kMMMMMMwwmmmmmk..", "..krdrdddddrdrk...", "...krrrrrrrrrk....", "....kkrrrrrkk.....", "......kkkkk......."]],
    blink: [13, 8, [".......kkkk.......", "......kLLLMk......", "...kkkLLMMMMk.....", "..kLLMMMMMMmmkk...", ".kLLMLLLLLMLLMMk..", ".kMMLLLLMMLLMMMk..", ".kMLLLMMMMMMMMmmk.", ".kLLMMppMMppmmmdk.", ".kMMMMcMwwmcmmmk..", ".kMMMMMMmmmmmmdk..", "..krMmmmmmmmdrk...", "...krdrrrrrdrk....", "....krRRRRRrk.....", ".....kkkkkkk......"]],
    happy: [14, 8, ["........kk........", "......kkLLkk......", ".....kLLLMMMk.....", "...kkkLMMMMMk.....", "..kLLLMMMMmmmkk...", ".kLLLLLLLLMLLMMk..", ".kLMLLLLMMLLMMMk..", ".kMLLLMpMMpMMMmmk.", ".kLLMMpMppMpmmmdk.", ".kMMMMcMMMmcmmmk..", ".kMMMMMMmmmmmmdk..", "..krMmmmmmmmdrk...", "...krdrrrrrdrk....", "....krRRRRRrk.....", ".....kkkkkkk......"]],
  },
});
Object.assign(GL_PAL, {
  ebtl_g: {"k":"#1d1726", "L":"#7d6f92", "S":"#5a4d70", "s":"#43385a", "d":"#302843", "q":"#5c2a34", "Q":"#a8443a", "H":"#3a3050", "h":"#5a4e72", "l":"#1d1726", "a":"#3a3050", "A":"#c05a3a", "e":"#ffb38a", "b":"#1d1726", "p":"#1a1222", "w":"#e7dcf2", "c":"#7d6f92"},
  ebtl_h: {"k":"#1d1726", "L":"#8f7a96", "S":"#6a5170", "s":"#523a5a", "d":"#3a2a43", "q":"#e0602a", "Q":"#ffd890", "H":"#3a3050", "h":"#5a4e72", "l":"#1d1726", "a":"#3a3050", "A":"#ffb050", "e":"#fff0c0", "b":"#1d1726", "p":"#1a1222", "w":"#e7dcf2", "c":"#8f7a96"},
  ebtl_b: {"k":"#3a1c1c", "L":"#ff9a6a", "S":"#e0583c", "s":"#b03c30", "d":"#7c2a26", "q":"#f6b04a", "Q":"#fff0b0", "H":"#4a2a2a", "h":"#7a4a40", "l":"#3a1c1c", "a":"#4a2a2a", "A":"#ffd070", "e":"#ffffff", "b":"#3a1c1c", "p":"#22120f", "w":"#ffffff", "c":"#ffa0a0", "o":"#fff0d8"},
  cpuf_g: {"k":"#1d1726", "L":"#8a8098", "M":"#6a6080", "m":"#4e4664", "d":"#3a3350", "r":"#7a3040", "R":"#c0503a", "Y":"#ff9a50", "e":"#ffb38a", "b":"#1d1726", "p":"#1a1222", "h":"#e7dcf2", "c":"#8a8098", "w":"#1d1726"},
  cpuf_h: {"k":"#1d1726", "L":"#9a8a98", "M":"#7a6a80", "m":"#5e4e64", "d":"#4a3a50", "r":"#d05a36", "R":"#ff9a48", "Y":"#fff0b0", "e":"#fff0c0", "b":"#1d1726", "p":"#1a1222", "h":"#e7dcf2", "c":"#9a8a98", "w":"#1d1726"},
  cpuf_b: {"k":"#3a2a2c", "L":"#fbf4ec", "M":"#e4d8cc", "m":"#c2b2a6", "d":"#9a887e", "r":"#f0884a", "R":"#ffc070", "Y":"#fff4c8", "e":"#ffffff", "b":"#3a2a2c", "p":"#2a1c1c", "h":"#ffffff", "c":"#ffa8a0", "w":"#5a3a34"},
});
GL_FRAMES.ebtl_h = GL_FRAMES.ebtl_g; GL_FRAMES.cpuf_h = GL_FRAMES.cpuf_g;      // hot: the same pictures, glowing
// the Frost Vaults': a frost wisp with an icy crown and a curl of mist for a tail;
// a snowballer, a round fluffy snow critter that tucks up and rolls
Object.assign(GL_FRAMES, {
  fwsp_g: {
    idle0: [17, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMbMMMMbmmk..", "..kMMMbMMbmmmk..", "..kMMeemmeemdk..", "...kMmmmmmmdk...", "...kmmmmmddk....", "...kmmmmddk.....", "....kmdddk......", "....kmddk.......", "...kdddk........", "...kdkk.........", "....k..........."]],
    idle1: [17, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMbMMMMbmmk..", "..kMMMbMMbmmmk..", "..kMMeemmeemdk..", "...kMmmmmmmdk...", "....kmmmmdddk...", ".....kmmddddk...", "......kmmddk....", ".......kmddk....", "........kdddk...", ".........kkdk...", "...........k...."]],
    walk0: [17, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMbMMMMbmmk..", "..kMMMbMMbmmmk..", "..kMMeemmeemdk..", "...kMmmmmmmdk...", "...kmmmmmddk....", "...kmmmmddk.....", "....kmdddk......", "....kmddk.......", "...kdddk........", "...kdkk.........", "....k..........."]],
    walk1: [16, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMbMMMMbmmk..", "..kMMMbMMbmmmk..", "..kMMeemmeemdk..", "...kMmmmmmmdk...", "....kmmmmddk....", "....kmmmdddk....", ".....kmdddk.....", ".....kmdddk.....", "......kddk......", "......kddk......", ".......kk......."]],
    swell0: [17, 8, [".......k........", ".....kkCkk......", "....kCkCkCk.....", "....kCLCcCkk....", "...kLLLLLMMMk...", "..kLLLLMMMMMMk..", "..kLLMMMMMMMmk..", ".kLLMbMMMMbmmmk.", ".kMMMMbMMbmmmmk.", "..kMMeemmeemmk..", "..kMMmmppmmmdk..", "...kmmmmmmddk...", "...kmmmggdkk....", "....kmdggk......", "....kmddk.......", "...kdddk........", "...kdkk.........", "....k..........."]],
    swell1: [17, 8, [".......k........", ".....kkCkk......", "....kCkCkCk.....", "....kCLCcCkk....", "...kLLLLLMMMk...", "..kLLLLMMMMMMk..", "..kLLMMMMMMMmk..", ".kLLMbMMMMbmmmk.", ".kMMMMbMMbmmmmk.", "..kMMeemmeemmk..", "..kMMmmppmmmdk..", "...kmmmmmmddk...", "....kkmGGdddk...", "......kggddk....", ".......kmddk....", "........kdddk...", ".........kkdk...", "...........k...."]],
    blow: [17, 8, [".......k........", ".....kkCkk......", "....kCkCkCk.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMbMMMMbmmk..", "..kMMbbMMbbmmk..", "..kMMMMmmmmmdk..", "...kMmmoommdk...", "....kmmooddk....", "....kmmGGddk....", ".....kmggdk.....", ".....kmdddk.....", "......kddk......", "......kddk......", ".......kk......."]],
    dizzy: [16, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMhpMMphmmk..", "..kMMppmmppmdk..", "...kMmmppmmdk...", "....kmmmmdddk...", ".....kmmddddk...", "......kmmddk....", ".......kmddk....", "........kdddk...", ".........kkdk...", "...........k...."]],
    blink: [17, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMbbMMbbmmk..", "..kMMMMmmmmmdk..", "...kMmmmmmmdk...", "....kmmmmddk....", "....kmmmdddk....", ".....kmdddk.....", ".....kmdddk.....", "......kddk......", "......kddk......", ".......kk......."]],
    happy: [17, 8, [".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMMpMMpmmmk..", "..kMMpMppmpmdk..", "...kMrmmmmrdk...", "....kmmmmddk....", "....kmmmdddk....", ".....kmdddk.....", ".....kmdddk.....", "......kddk......", "......kddk......", ".......kk.......", "................"]],
  },
  fwsp_b: {
    idle0: [17, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMhpMMhpmmk..", "..kMMppmmppmdk..", "...kMrmmmmrdk...", "...kmmmmmddk....", "...kmmmmddk.....", "....kmdddk......", "....kmddk.......", "...kdddk........", "...kdkk.........", "....k..........."]],
    idle1: [17, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMhpMMhpmmk..", "..kMMppmmppmdk..", "...kMrmmmmrdk...", "....kmmmmdddk...", ".....kmmddddk...", "......kmmddk....", ".......kmddk....", "........kdddk...", ".........kkdk...", "...........k...."]],
    walk0: [17, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMhpMMhpmmk..", "..kMMppmmppmdk..", "...kMrmmmmrdk...", "...kmmmmmddk....", "...kmmmmddk.....", "....kmdddk......", "....kmddk.......", "...kdddk........", "...kdkk.........", "....k..........."]],
    walk1: [16, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMhpMMhpmmk..", "..kMMppmmppmdk..", "...kMrmmmmrdk...", "....kmmmmddk....", "....kmmmdddk....", ".....kmdddk.....", ".....kmdddk.....", "......kddk......", "......kddk......", ".......kk......."]],
    swell0: [17, 8, [".......k........", ".....kkCkk......", "....kCkCkCk.....", "....kCLCcCkk....", "...kLLLLLMMMk...", "..kLLLLMMMMMMk..", "..kLLMMMMMMMmk..", ".kLLMMMMMMmmmmk.", ".kMMMhpMMhpmmmk.", "..kMMppmmppmmk..", "..kMMrmmmmrmdk..", "...kmmmmmmddk...", "...kmmmggdkk....", "....kmdggk......", "....kmddk.......", "...kdddk........", "...kdkk.........", "....k..........."]],
    swell1: [17, 8, [".......k........", ".....kkCkk......", "....kCkCkCk.....", "....kCLCcCkk....", "...kLLLLLMMMk...", "..kLLLLMMMMMMk..", "..kLLMMMMMMMmk..", ".kLLMMMMMMmmmmk.", ".kMMMhpMMhpmmmk.", "..kMMppmmppmmk..", "..kMMrmmmmrmdk..", "...kmmmmmmddk...", "....kkmGGdddk...", "......kggddk....", ".......kmddk....", "........kdddk...", ".........kkdk...", "...........k...."]],
    blow: [17, 8, [".......k........", ".....kkCkk......", "....kCkCkCk.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMhpMMhpmmk..", "..kMMppmmppmdk..", "...kMrmmmmrdk...", "....kmmmmddk....", "....kmmGGddk....", ".....kmggdk.....", ".....kmdddk.....", "......kddk......", "......kddk......", ".......kk......."]],
    dizzy: [16, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMhpMMphmmk..", "..kMMppmmppmdk..", "...kMmmppmmdk...", "....kmmmmdddk...", ".....kmmddddk...", "......kmmddk....", ".......kmddk....", "........kdddk...", ".........kkdk...", "...........k...."]],
    blink: [17, 8, [".......k........", ".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMMMMMmmmmk..", "..kMMppmmppmdk..", "...kMrmmmmrdk...", "....kmmmmddk....", "....kmmmdddk....", ".....kmdddk.....", ".....kmdddk.....", "......kddk......", "......kddk......", ".......kk......."]],
    happy: [17, 8, [".....kkckk......", "....kckCkck.....", "....kCkCcCk.....", "....kLLLLMMk....", "...kLLLMMMMMk...", "..kLLLMMMMMMmk..", "..kLMMMMMMmmmk..", "..kMMMpMMpmmmk..", "..kMMpMppmpmdk..", "...kMrmmmmrdk...", "....kmmmmddk....", "....kmmmdddk....", ".....kmdddk.....", ".....kmdddk.....", "......kddk......", "......kddk......", ".......kk.......", "................"]],
  },
  snbl_g: {
    idle0: [14, 8, ["........kk.......", ".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "...kLLLLLMMMMk...", "..kLLLbMMMbMMMk..", "..kLLMebMbeMMmk..", "..kLMMeMMMemmmk..", "..kMMMMMnMmmmmk..", "..kMMMMMmmmmmmk..", "..kMMMmmmmmmddk..", "...kMmmmmmdddk...", "....kmmmmdddk....", "....kffkdkffk....", ".....kk.k.kk....."]],
    idle1: [13, 8, ["........kk.......", ".......kLLk......", "....kkkLLkkkk....", "...kMMLLLLLmmk...", "...kELLLLLMMEk...", "..kLLLLLMMMMMMk..", "..kLLLbMMMbMMMk..", ".kLLMMebMbeMmmmk.", ".kMMMMeMMMemmmmk.", ".kMMMMMMnmmmmmdk.", "..kMMMMmmmmmddk..", "...kMmmmmmmddk...", "....kffmmdffk....", ".....kkkkkkk....."]],
    walk0: [14, 8, [".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "...kLLLLLMMMMk...", "..kLLLbMMMbMMMk..", "..kLLMebMbeMMmk..", "..kLMMeMMMemmmk..", "..kMMMMMnMmmmmk..", "..kMMMMMmmmmmmk..", "..kMMMmmmmmmddk..", "...kMmmmmmdddk...", "....kffmmdddk....", ".....kkkdkffk....", "........k.kk....."]],
    walk1: [14, 8, ["........kk.......", ".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "...kLLLLLMMMMk...", "..kLLLbMMMbMMMk..", "..kLLMebMbeMMmk..", "..kLMMeMMMemmmk..", "..kMMMMMnMmmmmk..", "..kMMMMMmmmmmmk..", "..kMMMmmmmmmddk..", "...kMmmmmmdddk...", "....kmmmmdffk....", "....kffkdkkk.....", ".....kk.k........"]],
    tuckL: [11, 8, ["........kk.......", ".......kLLk......", "....kkkLLkkk.....", "..kkLLLLLLMMkk...", ".kLLLLLLMMMMMMk..", ".kLELMbMMMbMEMk..", "kLLMMMMbMbMmmmmk.", "kMMMMMMMnmmmmmmk.", ".kMMMMmmmmmmmdk..", "..kMmmmmmmdddk...", "...kmffmddffk....", "....kkkkkkkk....."]],
    tuckR: [11, 8, [".........kk......", "........kLLk.....", ".....kkkLLkkk....", "...kkLLLLLLMMkk..", "..kLLLLLLMMMMMMk.", "..kLELMbMMMbMEMk.", ".kLLMMMMbMbMmmmmk", ".kMMMMMMMnmmmmmmk", "..kMMMMmmmmmmmdk.", "...kMmmmmmmdddk..", "....kmffmddffk...", ".....kkkkkkkk...."]],
    roll0: [11, 8, ["......kkkkk......", "....kkLLLLLkkk...", "...kLLLLLLMEMLk..", "...kLLLLMMMMEk...", "..kLLLLMMMMMMmk..", "..kLLMMMMMMmmmk..", "..kMMMMMMMmsmmk..", "..kMMMMMmmmsmdk..", "...kfMMmmmsmdk...", "...kMmmsssdddk...", "....kfmmmdddk....", ".....kkkdkkk.....", "........k........"]],
    roll1: [11, 8, ["......kkkkk......", "....kkfLLLLkk....", "...kLLLLLLMMMk...", "...kfLLLMMMMMk...", "..kLLLLMMMMMMmk..", "..kLLsMMMMMmmmk..", "..kMMsMMMMmmmmk..", "..kMMsMMmmmmmdk..", "...kMssmmmmmdk...", "...kMmmssmddEk...", "....kmmmmdEdLk...", ".....kkkdkkkk....", "........k........"]],
    roll2: [11, 8, ["......kkkkk......", "....kkLLLLLkk....", "...kLLLsssMfMk...", "...kLLsLMMMMMk...", "..kLLsLMMMMMfmk..", "..kLLsMMMMMmmmk..", "..kMMsMMMMmmmmk..", "..kMMMMMmmmmmdk..", "...kEMMmmmmmdk...", "..kLMEmmmmdddk...", "...kkmmmmdddk....", ".....kkkdkkk.....", "........k........"]],
    roll3: [11, 8, ["....k.kkkkk......", "...kLkELLLLkk....", "...kLLLLssMMMk...", "...kELLLMMsMMk...", "..kLLLLMMMMsMmk..", "..kLLMMMMMMsmmk..", "..kMMMMMMMmsmmk..", "..kMMMMMmmmmmdk..", "...kMMMmmmmmfk...", "...kMmmmmmdddk...", "....kmmmmdfdk....", ".....kkkdkkk.....", "........k........"]],
    dizzy: [13, 8, ["........kk.......", ".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "..kLLLLLMMMMMMk..", "..kLLLMMMMMMMMk..", ".kLLMMhMMMhMMmmk.", ".kMMMMpMMMpmmmmk.", ".kMMMMMMnmmmmmmk.", "..kMMMMmmmmmmdk..", "...kMmmmmmmddk...", "....kffmmdffk....", ".....kkkkkkk....."]],
    blink: [14, 8, ["........kk.......", ".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "...kLLLLLMMMMk...", "..kLLLLMMMMMMMk..", "..kLLMbMMMbMMmk..", "..kLMMMMMMMmmmk..", "..kMMMMMnMmmmmk..", "..kMMMMMmmmmmmk..", "..kMMMmmmmmmddk..", "...kMmmmmmdddk...", "....kmmmmdddk....", "....kffkdkffk....", ".....kk.k.kk....."]],
    happy: [14, 8, [".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "...kLLLLLMMMMk...", "..kLLLLMMMMMMMk..", "..kLLMpMMMpMMmk..", "..kLMMMMMMMmmmk..", "..kMMMrpnprmmmk..", "..kMMMMMmmmmmmk..", "..kMMMmmmmmmddk..", "...kMmmmmmdddk...", "....kmmmmdddk....", "....kffkdkffk....", ".....kk.k.kk....."]],
  },
  snbl_b: {
    idle0: [14, 8, ["........kk.......", ".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "...kLLLLLMMMMk...", "..kLLLLMMMMMMMk..", "..kLLMhMMMhMMmk..", "..kLMMpMMMpmmmk..", "..kMMMrMnMrmmmk..", "..kMMMMMmmmmmmk..", "..kMMMmmmmmmddk..", "...kMmmmmmdddk...", "....kmmmmdddk....", "....kffkdkffk....", ".....kk.k.kk....."]],
    idle1: [13, 8, ["........kk.......", ".......kLLk......", "....kkkLLkkkk....", "...kMMLLLLLmmk...", "...kELLLLLMMEk...", "..kLLLLLMMMMMMk..", "..kLLLMMMMMMMMk..", ".kLLMMhMMMhMmmmk.", ".kMMMMpMMMpmmmmk.", ".kMMMMrMnmrmmmdk.", "..kMMMMmmmmmddk..", "...kMmmmmmmddk...", "....kffmmdffk....", ".....kkkkkkk....."]],
    walk0: [14, 8, [".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "...kLLLLLMMMMk...", "..kLLLLMMMMMMMk..", "..kLLMhMMMhMMmk..", "..kLMMpMMMpmmmk..", "..kMMMrMnMrmmmk..", "..kMMMMMmmmmmmk..", "..kMMMmmmmmmddk..", "...kMmmmmmdddk...", "....kffmmdddk....", ".....kkkdkffk....", "........k.kk....."]],
    walk1: [14, 8, ["........kk.......", ".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "...kLLLLLMMMMk...", "..kLLLLMMMMMMMk..", "..kLLMhMMMhMMmk..", "..kLMMpMMMpmmmk..", "..kMMMrMnMrmmmk..", "..kMMMMMmmmmmmk..", "..kMMMmmmmmmddk..", "...kMmmmmmdddk...", "....kmmmmdffk....", "....kffkdkkk.....", ".....kk.k........"]],
    tuckL: [11, 8, ["........kk.......", ".......kLLk......", "....kkkLLkkk.....", "..kkLLLLLLMMkk...", ".kLLLLLLMMMMMMk..", ".kLELMhMMMhMEMk..", "kLLMMMpMMMpmmmmk.", "kMMMMMrMnmrmmmmk.", ".kMMMMmmmmmmmdk..", "..kMmmmmmmdddk...", "...kmffmddffk....", "....kkkkkkkk....."]],
    tuckR: [11, 8, [".........kk......", "........kLLk.....", ".....kkkLLkkk....", "...kkLLLLLLMMkk..", "..kLLLLLLMMMMMMk.", "..kLELMhMMMhMEMk.", ".kLLMMMpMMMpmmmmk", ".kMMMMMrMnmrmmmmk", "..kMMMMmmmmmmmdk.", "...kMmmmmmmdddk..", "....kmffmddffk...", ".....kkkkkkkk...."]],
    roll0: [11, 8, ["......kkkkk......", "....kkLLLLLkkk...", "...kLLLLLLMEMLk..", "...kLLLLMMMMEk...", "..kLLLLMMMMMMmk..", "..kLLMMMMMMmmmk..", "..kMMMMMMMmsmmk..", "..kMMMMMmmmsmdk..", "...kfMMmmmsmdk...", "...kMmmsssdddk...", "....kfmmmdddk....", ".....kkkdkkk.....", "........k........"]],
    roll1: [11, 8, ["......kkkkk......", "....kkfLLLLkk....", "...kLLLLLLMMMk...", "...kfLLLMMMMMk...", "..kLLLLMMMMMMmk..", "..kLLsMMMMMmmmk..", "..kMMsMMMMmmmmk..", "..kMMsMMmmmmmdk..", "...kMssmmmmmdk...", "...kMmmssmddEk...", "....kmmmmdEdLk...", ".....kkkdkkkk....", "........k........"]],
    roll2: [11, 8, ["......kkkkk......", "....kkLLLLLkk....", "...kLLLsssMfMk...", "...kLLsLMMMMMk...", "..kLLsLMMMMMfmk..", "..kLLsMMMMMmmmk..", "..kMMsMMMMmmmmk..", "..kMMMMMmmmmmdk..", "...kEMMmmmmmdk...", "..kLMEmmmmdddk...", "...kkmmmmdddk....", ".....kkkdkkk.....", "........k........"]],
    roll3: [11, 8, ["....k.kkkkk......", "...kLkELLLLkk....", "...kLLLLssMMMk...", "...kELLLMMsMMk...", "..kLLLLMMMMsMmk..", "..kLLMMMMMMsmmk..", "..kMMMMMMMmsmmk..", "..kMMMMMmmmmmdk..", "...kMMMmmmmmfk...", "...kMmmmmmdddk...", "....kmmmmdfdk....", ".....kkkdkkk.....", "........k........"]],
    dizzy: [13, 8, ["........kk.......", ".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "..kLLLLLMMMMMMk..", "..kLLLMMMMMMMMk..", ".kLLMMhMMMhMMmmk.", ".kMMMMpMMMpmmmmk.", ".kMMMMMMnmmmmmmk.", "..kMMMMmmmmmmdk..", "...kMmmmmmmddk...", "....kffmmdffk....", ".....kkkkkkk....."]],
    blink: [14, 8, ["........kk.......", ".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "...kLLLLLMMMMk...", "..kLLLLMMMMMMMk..", "..kLLMMMMMMMMmk..", "..kLMMpMMMpmmmk..", "..kMMMrMnMrmmmk..", "..kMMMMMmmmmmmk..", "..kMMMmmmmmmddk..", "...kMmmmmmdddk...", "....kmmmmdddk....", "....kffkdkffk....", ".....kk.k.kk....."]],
    happy: [14, 8, [".......kLLk......", "....k.kLLk..k....", "...kMkkLLLkkmk...", "...kELLLLLMMEk...", "...kLLLLLMMMMk...", "..kLLLLMMMMMMMk..", "..kLLMpMMMpMMmk..", "..kLMMMMMMMmmmk..", "..kMMMrpnprmmmk..", "..kMMMMMmmmmmmk..", "..kMMMmmmmmmddk..", "...kMmmmmmdddk...", "....kmmmmdddk....", "....kffkdkffk....", ".....kk.k.kk....."]],
  },
});
Object.assign(GL_PAL, {
  fwsp_g: {"k":"#1b1a2c", "L":"#a9b0cf", "M":"#838aae", "m":"#646a90", "d":"#4a4e72", "C":"#7d86b0", "c":"#5a6090", "g":"#6f8cb8", "G":"#9ec0e6", "e":"#a8d8ff", "b":"#1b1a2c", "p":"#15142a", "h":"#e3eefc", "r":"#838aae", "o":"#15142a"},
  fwsp_h: {"k":"#1b1a2c", "L":"#c4d4ef", "M":"#98aad0", "m":"#7484b0", "d":"#55628e", "C":"#d8f4ff", "c":"#8ccaf0", "g":"#9fe0ff", "G":"#f2fdff", "e":"#e8fbff", "b":"#1b1a2c", "p":"#15142a", "h":"#ffffff", "r":"#98aad0", "o":"#15142a"},
  fwsp_b: {"k":"#2c3150", "L":"#ffffff", "M":"#e6f0fb", "m":"#bdd0ea", "d":"#8ea6cc", "C":"#bfeaff", "c":"#7cc4ec", "g":"#cdeeff", "G":"#ffffff", "e":"#ffffff", "b":"#2c3150", "p":"#22263e", "h":"#ffffff", "r":"#ffb0c4", "o":"#7a3a52"},
  snbl_g: {"k":"#1b1a2c", "L":"#b9a9da", "M":"#9585bd", "m":"#71649a", "d":"#54497c", "E":"#71649a", "n":"#3a3452", "f":"#3a3458", "e":"#a8e0ff", "b":"#1b1a2c", "p":"#15142a", "h":"#e3eefc", "r":"#9585bd", "s":"#4a4070"},
  snbl_h: {"k":"#1b1a2c", "L":"#c6bce4", "M":"#a598ca", "m":"#8174aa", "d":"#62578c", "E":"#8174aa", "n":"#3a3452", "f":"#3a3458", "e":"#e8fbff", "b":"#1b1a2c", "p":"#15142a", "h":"#ffffff", "r":"#a598ca", "s":"#56497c"},
  snbl_b: {"k":"#2c3150", "L":"#ffffff", "M":"#eef4fc", "m":"#c8d6ec", "d":"#98aacb", "E":"#ffa8bc", "n":"#e0708e", "f":"#7c8cb0", "e":"#ffffff", "b":"#2c3150", "p":"#22263e", "h":"#ffffff", "r":"#ffb0c4", "s":"#b0c0dc"},
});
GL_FRAMES.fwsp_h = GL_FRAMES.fwsp_g; GL_FRAMES.snbl_h = GL_FRAMES.snbl_g;      // cold: the same pictures, glowing ice-white
function glImg(set, f, white) {
  const key = set + ':' + f + (white ? ':w' : '');
  let c = GL_IMG.get(key);
  if (!c) {
    const [foot, mid, rows] = GL_FRAMES[set][f];
    const pal = white ? Object.fromEntries(Object.keys(GL_PAL[set]).map(k => [k, '#fff8ff'])) : GL_PAL[set];
    c = mnGrid(rows, pal, rows[0].length, rows.length);
    c.foot = foot; c.mid = mid;
    GL_IMG.set(key, c);
  }
  return c;
}
const GL_GLOOM = ['#3b2a52', '#55397a', '#6e4a9c', '#2c2040'];      // the gloom itself: smoky purples
const GL_SPORE = ['#b08ad8', '#8d66bb', '#d6b8f2', '#6e4a9c'];

// A new floor: three to six critters in the Mossy Hollows, spread out, well away
// from the rope. Some wait in pockets the rocks close off, to be dug out to.
function glSpawn(m) {
  m.crits = []; m.slime = []; GL.fx = []; GL.foe = null; GL.want = 0; GL.sweep = null; GL.knock = null;
  GL.chillUntil = 0;
  if (m.plan || m.depth > 4) return;
  const R = mnRandom((m.seed ^ 0x5eed) >>> 0), {TW, tiles, rocks} = m;
  const dist = mnSteps(tiles, TW, m.rope + TW), things = new Set(m.things.flatMap(t => t.tiles));
  const open = [];
  for (let i = 0; i < tiles.length; i++) if (tiles[i] === MN_FLOOR && !rocks.has(i) && !things.has(i) && dist[i] >= 7 && tiles[i + TW] === MN_FLOOR) open.push(i);
  const want = 3 + Math.floor(R() * 4) + Math.min(2, m.round), taken = [];
  for (const i of open.sort(() => R() - .5)) {
    if (taken.length >= want) break;
    if (taken.some(j => Math.abs(j % TW - i % TW) + Math.abs(Math.floor(j / TW) - Math.floor(i / TW)) < 4)) continue;
    taken.push(i);
  }
  const extra = Math.floor((m.n % 50) / 4) + Math.min(m.round, 2) * 2;         // sturdier further down
  for (const i of taken) {
    const kind = [R() < .58 ? 'mite' : 'puff', R() < .55 ? 'dbun' : 'rbtl', R() < .55 ? 'slug' : 'cbat', R() < .55 ? 'ebtl' : 'cpuf', R() < .5 ? 'fwsp' : 'snbl'][m.depth], [x, y] = mnCentre(m, i), max = GL_KINDS[kind].gloom + extra;
    m.crits.push({kind, x: x + Math.round((R() - .5) * 6), y: y + 4, gloom: max, max, state: 'wander', at: G.t, seed: R() * 10,
                   goal: null, wait: R() * 2, hop: null, push: null, lift: 0, fade: 1, hurtAt: -9, moving: false, wisp: 0,
                   face: kind === 'slug' || kind === 'ebtl' ? (R() < .5 ? 'left' : 'right') : 'down', hover: kind === 'cbat' ? 11 : kind === 'cpuf' || kind === 'fwsp' ? 10 : 0});
  }
}
const glGloomy = c => c.gloom > 0 && c.state !== 'pop' && c.state !== 'home' && c.state !== 'gone';
const glLift = c => c.lift + (c.hover || 0);          // how high it's drawn: a hop, or a bat on the wing
function glState(c, s) { c.state = s; c.at = G.t; }
// is the way from one spot to another open floor all along?
function glClear(x0, y0, x1, y1) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 3);
  for (let k = 1; k <= n; k++) if (!free(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n)) return false;
  return true;
}
function glWanderGoal(c) {
  if (c.kind === 'rbtl') {                            // a rail beetle only goes in straight lines, along and across
    for (let k = 0; k < 6; k++) {
      const [ux, uy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)], r = 10 + Math.random() * 22, x = c.x + ux * r, y = c.y + uy * r;
      if (free(x, y) && glClear(c.x, c.y, x, y)) return [x, y];
    }
    return null;
  }
  const [r0, r1, sy] = {slug: [5, 12, .45], cbat: [14, 34, .9], ebtl: [8, 22, .6], cpuf: [10, 26, .8], fwsp: [10, 26, .8], snbl: [8, 24, .7]}[c.kind] || [8, 26, .8];      // a slug creeps a little way, mostly along; a bat flits about
  for (let k = 0; k < 6; k++) {
    const a = Math.random() * Math.PI * 2, r = r0 + Math.random() * (r1 - r0), x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r * sy;
    if (free(x, y) && glClear(c.x, c.y, x, y)) return [x, y];
  }
  return null;
}
// the way home: away from her, or any way that's open
function glHomeWay(c) {
  const dx = c.x - witch.x, dy = c.y - witch.y, d = Math.hypot(dx, dy) || 1, a0 = Math.atan2(dy / d, dx / d);
  for (const da of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI]) {
    const a = a0 + da;
    if (free(c.x + Math.cos(a) * 8, c.y + Math.sin(a) * 8)) return [Math.cos(a), Math.sin(a)];
  }
  return [0, 0];
}

// ------------------------------------------------------------------ what they do, every frame
function glCrit(c, dt) {
  const K = GL_KINDS[c.kind], age = G.t - c.at, dx = witch.x - c.x, dy = witch.y - c.y, d = Math.hypot(dx, dy);
  if (c.push) {                                     // knocked back a step by the broom
    const k = Math.min(1, (G.t - c.push.t) / .16), e = 1 - (1 - k) * (1 - k);
    const x = c.push.x0 + c.push.dx * e, y = c.push.y0 + c.push.dy * e;
    if (free(x, y)) { c.x = x; c.y = y; } else c.push = null;
    if (k >= 1) c.push = null;
  }
  // gloom drifts up off a gloomy critter, thinner as it's swept away
  if (glGloomy(c) && inView(c.x, c.y, 20)) {
    c.wisp -= dt * (2 + 6 * c.gloom / c.max);
    if (c.wisp <= 0) {
      c.wisp = 1;
      GL.fx.push({kind: 'wisp', x: c.x + (Math.random() - .5) * 9, y: c.y - 6 - Math.random() * 5 - glLift(c), vx: (Math.random() - .5) * 4, vy: -7 - Math.random() * 6,
                  t: 0, life: .9 + Math.random() * .6, c: GL_GLOOM[Math.floor(Math.random() * 3)]});
    }
  }
  if (c.kind === 'cbat' && c.state !== 'swoop') {     // a bat bobs on the wing: up as it warns, low when dizzy, away up when it's off home
    const want = c.state === 'stun' ? 6 : c.state === 'warn' ? 14 : c.state === 'home' ? 11 + age * 16 : 11 + Math.sin((G.t + c.seed) * 3.1) * 1.6;
    c.hover += (want - c.hover) * Math.min(1, dt * 6);
  }
  if (c.kind === 'cpuf') {                            // a cinder puff bobs slowly: a little higher as it swells, a little lower as it drops its sparks
    const want = c.state === 'stun' ? 5 : c.state === 'warn' ? 13 : c.state === 'drop' ? 8 : c.state === 'home' ? 10 + age * 10 : 10 + Math.sin((G.t + c.seed) * 1.7) * 1.3;
    c.hover += (want - c.hover) * Math.min(1, dt * 4);
    if (glGloomy(c) && inView(c.x, c.y, 20) && Math.random() < dt * (c.state === 'warn' ? 9 : 2))      // a spark or two drifting up off it
      GL.fx.push({kind: 'ember', x: c.x + (Math.random() - .5) * 8, y: c.y - c.hover - 10, vx: (Math.random() - .5) * 5, vy: -8 - Math.random() * 6, t: 0, life: .6 + Math.random() * .4});
  }
  if (c.kind === 'fwsp') {                            // a frost wisp bobs like a puff, and sheds little specks of frost
    const want = c.state === 'stun' ? 5 : c.state === 'warn' || c.state === 'gust' ? 12 : c.state === 'home' ? 10 + age * 10 : 10 + Math.sin((G.t + c.seed) * 1.9) * 1.4;
    c.hover += (want - c.hover) * Math.min(1, dt * 4);
    if (glGloomy(c) && inView(c.x, c.y, 20) && Math.random() < dt * (c.state === 'warn' ? 10 : 3))
      GL.fx.push({kind: 'rime', x: c.x + (Math.random() - .5) * 8, y: c.y - c.hover - 4 - Math.random() * 6, vx: (Math.random() - .5) * 4, vy: 5 + Math.random() * 5, t: 0, life: .9 + Math.random() * .5});
  }
  if (c.kind === 'slug') glSlime(c);
  switch (c.state) {
    case 'wander': {
      // close enough, and nothing between them: it notices her, and warns
      if (d < K.sense && age > .3 && G.t > GL.calmUntil && !GL.faint && glClear(c.x, c.y, witch.x, witch.y)) {
        glState(c, 'warn'); c.moving = false;
        if (c.kind === 'rbtl') c.face = glFace(witch.x - c.x, witch.y - c.y);
        if (c.kind === 'slug' || c.kind === 'ebtl') c.face = witch.x > c.x ? 'right' : 'left';
        if (c.kind === 'ebtl' || c.kind === 'fwsp' || c.kind === 'snbl') { const dd = d || 1; c.aim = [dx / dd, dy / dd]; }      // it picks its line as it starts to glow
        mnFX(GL_WARN[c.kind], {x: c.x, y: c.y});
        break;
      }
      if (c.wait > 0) { c.wait -= dt; c.moving = false; break; }
      if (!c.goal) c.goal = glWanderGoal(c);
      if (!c.goal) { c.wait = .8; break; }
      const gx = c.goal[0] - c.x, gy = c.goal[1] - c.y, gd = Math.hypot(gx, gy), sp = K.speed * dt;
      if (gd <= sp) { [c.x, c.y] = c.goal; c.goal = null; c.wait = .6 + Math.random() * 1.4; c.moving = false; break; }
      const nx = c.x + gx / gd * sp, ny = c.y + gy / gd * sp;
      if (!free(nx, ny)) { c.goal = null; c.wait = .4; c.moving = false; break; }
      c.x = nx; c.y = ny; c.moving = true;
      if (c.kind === 'rbtl') c.face = glFace(gx, gy);
      if ((c.kind === 'slug' || c.kind === 'ebtl') && Math.abs(gx) > .5) c.face = gx > 0 ? 'right' : 'left';
      break;
    }
    case 'warn':
      if (c.kind === 'cpuf') glDrift(c, dt);
      if (c.kind === 'fwsp') glNear(c, dt);
      if ((c.kind === 'fwsp' && age < K.warn * .7) || (c.kind === 'snbl' && age < K.warn * .55)) {     // it follows her with its eyes, then settles on its line
        const dd = d || 1; c.aim = [dx / dd, dy / dd];
      }
      if (c.kind === 'ebtl' && Math.random() < dt * (4 + 22 * age / K.warn))        // sparks off its back, faster as it heats up
        GL.fx.push({kind: 'ember', x: c.x + (Math.random() - .5) * 10, y: c.y - 9 - Math.random() * 3, vx: (Math.random() - .5) * 8, vy: -10 - Math.random() * 8, t: 0, life: .5 + Math.random() * .3});
      if (age >= K.warn) ({mite: glHop, dbun: glHop, rbtl: glCharge, puff: glPuff, slug: glSlide, cbat: glSwoop, ebtl: glRush, cpuf: glDrop, fwsp: glGust, snbl: glRoll})[c.kind](c);
      break;
    case 'gust': {                                  // a frost wisp's breath: a cone of flurries along its line
      const g = c.gust, reach = K.gust * Math.min(1, age / .25);
      if (age < .45 && inView(c.x, c.y, 40)) for (let k = 0, n = Math.random() < dt * 70 ? 2 : 1; k < n; k++) {
        const a = Math.atan2(g.uy, g.ux) + (Math.random() - .5) * .62, v = 70 + Math.random() * 40;
        GL.fx.push({kind: 'flurry', x: c.x + g.ux * 3, y: c.y + g.uy * 3, h: c.hover + 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: -(c.hover + 3) * 2.4, t: 0, life: .42 + Math.random() * .2, big: Math.random() < .25});
      }
      if (!g.hit && age > .08 && age < .5) {
        const vx = witch.x - c.x, vy = witch.y - c.y, along = vx * g.ux + vy * g.uy, across = Math.abs(vx * g.uy - vy * g.ux);
        if (along > -4 && along < reach && across < 4 + Math.max(0, along) * .3) { g.hit = true; glChill(c); }
      }
      if (age >= .7) { c.gust = null; glState(c, 'rest'); c.wait = K.rest[0] + Math.random() * (K.rest[1] - K.rest[0]); }
      break;
    }
    case 'drop': {                                  // a cinder puff's sparks: they fall, land in a ring, and glow out
      const dr = c.drop;
      if (!dr.hit && age > .2 && age < .42 && Math.hypot(witch.x - dr.x, (witch.y - dr.y) * 1.25) < K.drop) { dr.hit = true; glBump(dr.x, dr.y); }
      if (age >= .75) { c.drop = null; glState(c, 'rest'); c.wait = K.rest[0] + Math.random() * (K.rest[1] - K.rest[0]); }
      break;
    }
    case 'slide': {                                 // a glimmer slug's slide: quick and low, along its own slime
      const sl = c.slide, k = Math.min(1, age / sl.T), e = 1 - (1 - k) * (1 - k);
      c.x = sl.x0 + (sl.x1 - sl.x0) * e; c.y = sl.y0 + (sl.y1 - sl.y0) * e; c.moving = true;
      if (!sl.hit && Math.hypot((witch.x - c.x) / 1.5, witch.y - c.y) < 8) { sl.hit = true; glBump(c.x, c.y); }
      if (k >= 1) { c.slide = null; c.moving = false; glState(c, 'rest'); c.wait = K.rest[0] + Math.random() * (K.rest[1] - K.rest[0]); }
      break;
    }
    case 'swoop': {                                 // a crystal bat's swoop: down low through where she stood, and up again beyond
      const sw = c.swoop, k = Math.min(1, age / sw.T), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), lo = sw.low;
      c.x = sw.x0 + (sw.x1 - sw.x0) * e; c.y = sw.y0 + (sw.y1 - sw.y0) * e;
      c.hover = e < lo ? 2 + (sw.h0 - 2) * (.5 + .5 * Math.cos(Math.PI * e / lo)) : 2 + 9 * (.5 - .5 * Math.cos(Math.PI * (e - lo) / (1 - lo)));
      if (!sw.hit && c.hover < 7 && Math.hypot(witch.x - c.x, witch.y - c.y) < 9) { sw.hit = true; glBump(c.x, c.y); }
      if (Math.random() < dt * 30) GL.fx.push({kind: 'dust', x: c.x + (Math.random() - .5) * 8, y: c.y - c.hover - 6, vx: (sw.x0 - sw.x1) * .3, vy: -4, t: 0, life: .4, c: ['#d6c2ff', '#b8f0ff', '#ffffff'][Math.floor(Math.random() * 3)]});
      if (k >= 1) { c.swoop = null; glState(c, 'rest'); c.wait = K.rest[0] + Math.random() * (K.rest[1] - K.rest[0]); }
      break;
    }
    case 'hop': {                                   // a moss mite's hop (a dust bunny's two), at where she stood
      const h = c.hop, k = Math.min(1, age / h.T);
      c.x = h.x0 + (h.x1 - h.x0) * k; c.y = h.y0 + (h.y1 - h.y0) * k; c.lift = Math.sin(k * Math.PI) * (h.second ? 5 : 7);
      if (k > .4 && !h.hit && Math.hypot(witch.x - c.x, witch.y - c.y) < 8) { h.hit = true; glBump(c.x, c.y); }
      if (k >= 1) {
        c.lift = 0; mnFX('land', {x: c.x, y: c.y});
        if (c.kind === 'dbun') for (let j = 0; j < 4; j++) GL.fx.push({kind: 'dust', x: c.x + (j - 1.5) * 3, y: c.y - 1, vx: (j - 1.5) * 14, vy: -8 - Math.random() * 6, t: 0, life: .35, c: ['#c8b8a8', '#a89888'][j % 2]});
        if (c.kind === 'dbun' && !h.second && !h.hit) { glHop(c, true); break; }
        c.hop = null; glState(c, 'rest'); c.wait = K.rest[0] + Math.random() * (K.rest[1] - K.rest[0]);
      }
      break;
    }
    case 'charge': {                                // a rail beetle's run: straight on, until something stops it
      const ch = c.charge, sp = K.run * dt * Math.min(1, age / .12), nx = c.x + ch.ux * sp, ny = c.y + ch.uy * sp;
      c.moving = true;
      if (!ch.hit && Math.hypot(witch.x - c.x, witch.y - c.y) < 9) { ch.hit = true; glBump(c.x, c.y); }
      if (Math.random() < dt * 22) GL.fx.push({kind: 'dust', x: c.x - ch.ux * 5 + (Math.random() - .5) * 4, y: c.y - 1, vx: -ch.ux * 12 + (Math.random() - .5) * 8, vy: -6 - Math.random() * 6, t: 0, life: .3,
        c: c.kind === 'ebtl' ? ['#ffb050', '#ff7a30', '#ffe0a0'][Math.floor(Math.random() * 3)] : c.kind === 'snbl' ? ['#eef4fc', '#d6e1f2', '#ffffff'][Math.floor(Math.random() * 3)] : ['#c8b8a8', '#a89888'][Math.floor(Math.random() * 2)]});
      if (c.kind === 'snbl' && Math.floor((ch.gone + sp) / 3) > Math.floor(ch.gone / 3))      // a snowballer leaves a little track behind it
        GL.fx.push({kind: 'track', x: c.x, y: c.y, ux: ch.ux, uy: ch.uy, t: 0, life: 2.2});
      ch.gone += sp;
      if (ch.gone >= K.reach || ch.hit || !free(nx, ny)) {
        const wall = !free(nx, ny);
        c.moving = false; c.charge = null; glState(c, 'rest'); c.wait = K.rest[0] + Math.random() * (K.rest[1] - K.rest[0]);
        if (c.kind === 'snbl') {                        // it uncurls, a bit dizzy, in a puff of snow
          c.dizzy = true; c.wait += .3;
          mnFX('flump', {x: c.x, y: c.y, k: wall || ch.hit ? 1 : .6});
          for (let j = 0; j < (wall || ch.hit ? 9 : 5); j++) GL.fx.push({kind: 'dust', x: c.x + (Math.random() - .5) * 8, y: c.y - 2 - Math.random() * 6, vx: (Math.random() - .5) * 34 + ch.ux * 10, vy: -12 - Math.random() * 14, t: 0, life: .4 + Math.random() * .2, c: ['#eef4fc', '#d6e1f2', '#ffffff', '#b7c5e0'][j % 4]});
        } else if (wall) mnFX('land', {x: c.x, y: c.y});
        break;
      }
      c.x = nx; c.y = ny;
      break;
    }
    case 'puff':                                    // a puffcap's spores: a ring that spreads and settles
      if (age > .04 && age < .5 && !c.hit && Math.hypot(witch.x - c.x, (witch.y - c.y) * 1.25) < K.cloud * Math.min(1, age / .22)) { c.hit = true; glBump(c.x, c.y - 3); }
      if (age >= .6) { glState(c, 'rest'); c.wait = K.rest[0] + Math.random() * (K.rest[1] - K.rest[0]); }
      break;
    case 'rest':
      if (age >= c.wait) { glState(c, 'wander'); c.wait = .2; c.dizzy = false; }
      break;
    case 'stun':                                    // swept: dizzy for a moment
      if (age >= .5) { glState(c, 'rest'); c.wait = .45; }
      break;
    case 'pop':                                     // bright again: it blinks at her, and gives a happy hop
      c.lift = age > .45 && age < .75 ? Math.sin((age - .45) / .3 * Math.PI) * 4 : 0;
      if (age >= 1.15) { glState(c, 'home'); c.home = glHomeWay(c); }
      break;
    case 'home': {                                  // and scurries off home
      const sp = (K.home || 42) * dt, nx = c.x + c.home[0] * sp, ny = c.y + c.home[1] * sp;
      if (c.kind === 'slug' && Math.abs(c.home[0]) > .2) c.face = c.home[0] > 0 ? 'right' : 'left';
      c.moving = true;
      if (free(nx, ny)) { c.x = nx; c.y = ny; } else c.home = glHomeWay(c);
      c.fade = Math.max(0, 1 - Math.max(0, age - .45) / .6);
      if (c.fade <= 0) c.state = 'gone';
      break;
    }
  }
}
// a moss mite hops at the spot she's standing on, as far as it can reach (a dust
// bunny lands and springs again, a smaller hop)
function glHop(c, second) {
  const dx = witch.x - c.x, dy = witch.y - c.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  let len = Math.min(GL_KINDS[c.kind].reach * (second ? .7 : 1), d + 3);
  while (len > 4 && !(free(c.x + ux * len, c.y + uy * len) && glClear(c.x, c.y, c.x + ux * len, c.y + uy * len))) len -= 3;
  c.hop = {x0: c.x, y0: c.y, x1: c.x + ux * Math.max(0, len), y1: c.y + uy * Math.max(0, len), T: second ? .32 : .42, hit: false, second};
  glState(c, 'hop');
  mnFX('hop', {x: c.x, y: c.y, k: second ? .8 : 1});
}
// which way a rail beetle faces: along or across, whichever is more
const glFace = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
// a rail beetle charges: straight along the way it's facing, which it chose as it warned
function glCharge(c) {
  const [ux, uy] = {right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1]}[c.face];
  c.charge = {ux, uy, gone: 0, hit: false};
  glState(c, 'charge');
  mnFX('skitter', {x: c.x, y: c.y});
}
// an ember beetle charges along the line it picked as it started to glow
function glRush(c) {
  const [ux, uy] = c.aim || [c.face === 'left' ? -1 : 1, 0];
  c.charge = {ux, uy, gone: 0, hit: false};
  if (Math.abs(ux) > .2) c.face = ux > 0 ? 'right' : 'left';
  glState(c, 'charge');
  mnFX('skitter', {x: c.x, y: c.y});
  mnFX('whumph', {x: c.x, y: c.y});
}
// a cinder puff, swelling, drifts over to float above her...
function glDrift(c, dt) {
  const dx = witch.x - c.x, dy = witch.y - c.y, d = Math.hypot(dx, dy);
  if (d < 1.5) return;
  const sp = Math.min(d, GL_KINDS.cpuf.drift * dt), nx = c.x + dx / d * sp, ny = c.y + dy / d * sp;
  if (free(nx, ny)) { c.x = nx; c.y = ny; }
}
// ...and drops its sparks: they shower down round the spot under it, wherever she is
function glDrop(c) {
  const R = GL_KINDS.cpuf.drop;
  c.drop = {x: c.x, y: c.y, hit: false};
  glState(c, 'drop');
  mnFX('cinders', {x: c.x, y: c.y});
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2 + Math.random() * .4, r = R * (.35 + Math.random() * .65), gx = c.x + Math.cos(a) * r, gy = c.y + Math.sin(a) * r * .8;
    GL.fx.push({kind: 'cinder', x: c.x + (Math.random() - .5) * 8, y: c.y - c.hover - 6, gx, gy, t: -Math.random() * .08, life: 1 + Math.random() * .4});
  }
  GL.fx.push({kind: 'ring', x: c.x, y: c.y, t: -.2, life: .55, r: R});
}
// a frost wisp, puffing up, drifts in close enough for its breath to reach her
function glNear(c, dt) {
  const K = GL_KINDS.fwsp, dx = witch.x - c.x, dy = witch.y - c.y, d = Math.hypot(dx, dy);
  if (d <= K.near) return;
  const sp = Math.min(d - K.near, K.drift * dt), nx = c.x + dx / d * sp, ny = c.y + dy / d * sp;
  if (free(nx, ny)) { c.x = nx; c.y = ny; }
}
// and breathes out: a gust of flurries along the line it settled on
function glGust(c) {
  const [ux, uy] = c.aim || [0, 1];
  c.gust = {ux, uy, hit: false};
  glState(c, 'gust');
  mnFX('gust', {x: c.x, y: c.y});
}
// a snowballer rolls along the line it settled on as it tucked up
function glRoll(c) {
  const [ux, uy] = c.aim || [0, 1];
  c.charge = {ux, uy, gone: 0, hit: false};
  c.dizzy = false;
  glState(c, 'charge');
  mnFX('roll', {x: c.x, y: c.y});
}
// the wisp's breath catches her: it doesn't hurt, but she's chilled, and slow for a little while
function glChill(c) {
  if (GL.faint || !mm()) return;
  const K = GL_KINDS.fwsp;
  GL.chillUntil = G.t + K.chill; GL.chillAt = G.t;
  mnFX('chill', {x: witch.x, y: witch.y});
  for (let k = 0; k < 10; k++) GL.fx.push({kind: 'rime', x: witch.x + (Math.random() - .5) * 12, y: witch.y - 4 - Math.random() * 20, vx: (Math.random() - .5) * 10, vy: 4 + Math.random() * 8, t: 0, life: .8 + Math.random() * .6});
  const S = mineS();
  if (!S.chilled) { S.chilled = 1; persist(); bubble('Brrr! Its breath went right through me. My boots feel like ice: slow going for a moment.', witch.x, witch.y - 60, 3.4); }
  else if (Math.random() < .35) bubble(['Brrr!', 'So cold!', 'Chilly!', 'My toes!'][Math.floor(Math.random() * 4)], witch.x, witch.y - 54, 1.4);
}
// a glimmer slug slides at her, low and quick, as far as it can reach
function glSlide(c) {
  const K = GL_KINDS.slug, dx = witch.x - c.x, dy = witch.y - c.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  let len = Math.min(K.reach, d + 4);
  while (len > 4 && !(free(c.x + ux * len, c.y + uy * len) && glClear(c.x, c.y, c.x + ux * len, c.y + uy * len))) len -= 3;
  len = Math.max(0, len);
  c.slide = {x0: c.x, y0: c.y, x1: c.x + ux * len, y1: c.y + uy * len, T: Math.max(.22, len / K.run), hit: false};
  if (Math.abs(ux) > .2) c.face = ux > 0 ? 'right' : 'left';
  glState(c, 'slide');
  mnFX('slither', {x: c.x, y: c.y});
}
// a crystal bat swoops through the spot she's standing on and out the other side
function glSwoop(c) {
  const dx = witch.x - c.x, dy = witch.y - c.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  let len = d + GL_KINDS.cbat.reach;
  while (len > 6 && !(free(c.x + ux * len, c.y + uy * len) && glClear(c.x, c.y, c.x + ux * len, c.y + uy * len))) len -= 3;
  len = Math.max(6, len);
  c.swoop = {x0: c.x, y0: c.y, x1: c.x + ux * len, y1: c.y + uy * len, T: .32 + len / 160, hit: false, h0: c.hover, low: Math.max(.3, Math.min(.85, d / len))};
  glState(c, 'swoop');
  mnFX('swoop', {x: c.x, y: c.y});
}
// a glimmer slug leaves a trail of glittery slime behind it: sticky for a while, then it dries
const GL_SLIME = 12, GL_STICKY = 10;
function glSlime(c) {
  const m = mm();
  if (!m || c.state === 'gone') return;
  if (c.dropX !== undefined && Math.hypot(c.x - c.dropX, c.y - c.dropY) < 3) return;
  c.dropX = c.x; c.dropY = c.y;
  (m.slime = m.slime || []).push({x: c.x - (c.face === 'left' ? -1 : 1) * 4, y: c.y, t: G.t, n: Math.random()});
}
const glSticky = (x, y) => { const m = mm(); return !!(m && m.slime && m.slime.some(p => G.t - p.t < GL_STICKY && Math.abs(p.x - x) < 5 && Math.abs(p.y - y) < 3.5)); };
function glDrawSlime() {
  const m = mm();
  if (!m || !m.slime) return;
  for (const p of m.slime) {
    if (!inView(p.x, p.y, 8)) continue;
    const a = G.t - p.t, al = Math.min(1, a * 4) * (a < GL_STICKY ? 1 : Math.max(0, 1 - (a - GL_STICKY) / (GL_SLIME - GL_STICKY)));
    ctx.globalAlpha = .2 * al; ctx.fillStyle = '#1e1830'; ctx.fillRect(q(p.x - 1), q(p.y + 1), 3, 1);     // wet underneath
    ctx.globalAlpha = .46 * al; ctx.fillStyle = '#c4b2ff'; ctx.fillRect(q(p.x - 1), q(p.y - 1), 3, 2);
    ctx.globalAlpha = .6 * al; ctx.fillStyle = '#f2ecff'; ctx.fillRect(q(p.x), q(p.y - 1), 1, 1);
  }
  ctx.globalAlpha = 1;
}
function glPuff(c) {
  glState(c, 'puff'); c.hit = false;
  mnFX('spores', {x: c.x, y: c.y});
  for (let k = 0; k < 20; k++) {
    const a = k / 20 * Math.PI * 2 + Math.random() * .3, v = 24 + Math.random() * 16;
    GL.fx.push({kind: 'spore', x: c.x, y: c.y - 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75, t: 0, life: .65 + Math.random() * .4, c: GL_SPORE[k % 4]});
  }
  GL.fx.push({kind: 'cloud', x: c.x, y: c.y - 3, t: 0, life: .62, r: GL_KINDS.puff.cloud});
}

// ------------------------------------------------------------------ the broom
const glCritAt = (x, y) => {
  let best = null, bd = 13;
  for (const c of glCrits()) {
    if (!glGloomy(c)) continue;
    const d = Math.hypot(x - c.x, y - (c.y - 6 - glLift(c)));
    if (d < bd) { bd = d; best = c; }
  }
  return best;
};
function glTarget(c, n) {
  if (GL.foe !== c) { GL.foe = c; GL.want = 0; GL.chaseAt = 0; }
  GL.chaseFrom = G.t;                                 // each tap keeps her after it
  GL.want = Math.min(2, GL.want + n);
  MN.queue = null;
  if (!mineS().seenGloom) {
    mineS().seenGloom = 1; persist();
    setTimeoutGame(() => toast('Hazel’s broom', `Tap a gloomy critter to sweep the gloom off it. Hold your finger on it to keep sweeping. Watch for its warning: ${GL_TELL[c.kind]}.`, 'heart'), .2);
  } else if (c.kind !== 'mite' && c.kind !== 'puff' && !mineS()['seen_' + c.kind]) {
    mineS()['seen_' + c.kind] = 1; persist();
    setTimeoutGame(() => toast(`A ${GL_KINDS[c.kind].name}`, `Watch for its warning: ${GL_TELL[c.kind]}.${GL_TIP[c.kind] || ''}`, 'heart'), .2);
  }
}
// Every frame: the swing in hand, then the one she's after: in reach, a sweep;
// out of reach, she heads for a spot beside it (and keeps heading as it moves).
function glSweepTick() {
  const s = GL.sweep;
  if (s) {
    const k = G.t - s.t;
    if (!s.hit && k >= GL.HIT) { s.hit = true; glSweepHit(s); }
    if (k >= GL.SWING) GL.sweep = null;
  }
  const c = GL.foe;
  if (!c) return;
  if (!glGloomy(c) || witch.steered || (STICK.p && STICK.p.live)) { GL.foe = null; GL.want = 0; return; }
  const holding = GL.hold && GL.hold.c === c;
  if (!holding && GL.want <= 0) { GL.foe = null; return; }
  if (GL.sweep || MN.swing || GL.knock) return;
  const d = Math.hypot(c.x - witch.x, c.y - witch.y);
  if (d <= GL.REACH) {
    witch.path = []; witch.arrive = null;
    faceToward(witch, c.x - witch.x, c.y - witch.y);
    witch.anim = `${witch.dir}_idle`;
    GL.sweep = {c, t: G.t, hit: false, dir: witch.dir, flip: witch.flip};
    GL.want = Math.max(0, GL.want - 1); GL.chaseFrom = G.t;
    mnFX('sweep', {x: witch.x, y: witch.y});
    return;
  }
  if (G.t < GL.chaseAt) return;
  if (G.t - GL.chaseFrom > 5 && !holding) { GL.foe = null; GL.want = 0; witch.path = []; return; }    // it keeps slipping away: let it be
  GL.chaseAt = G.t + .22;
  const ux = (witch.x - c.x) / d, uy = (witch.y - c.y) / d;
  if (walkTo(c.x + ux * 11, c.y + uy * 8) || walkTo(c.x, c.y)) { witch.arrive = null; return; }
  GL.foe = null; GL.want = 0;
  bubble('Can’t get to that one from here.', witch.x, witch.y - 60, 2);
}
// the bristles land: every gloomy critter in reach, in front of her
function glSweepHit(s) {
  const f = s.dir === 'side' ? [s.flip ? 1 : -1, 0] : s.dir === 'down' ? [0, 1] : [0, -1];
  let any = false;
  for (const c of glCrits()) {
    if (!glGloomy(c)) continue;
    const dx = c.x - witch.x, dy = c.y - witch.y, d = Math.hypot(dx, dy);
    if (d > GL.REACH + 4 || (d > 6 && (dx * f[0] + dy * f[1]) / d < -.1 && c !== s.c)) continue;
    glStrike(c); any = true;
  }
  const [bx, by] = glBristles(s, 1);
  for (let k = 0; k < (any ? 4 : 6); k++) GL.fx.push({kind: 'dust', x: bx + (Math.random() - .5) * 6, y: by - Math.random() * 2, vx: (Math.random() - .5) * 30 + f[0] * 20, vy: -10 - Math.random() * 14,
    t: 0, life: .35 + Math.random() * .25, c: ['#d8c8a8', '#b8a888', '#f0e4c8'][k % 3]});
}
function glStrike(c) {
  const power = 1 + (mineS().broom || 0);
  c.gloom = Math.max(0, c.gloom - power);
  c.hurtAt = G.t; c.hop = null; c.lift = 0; c.goal = null; c.slide = null; c.swoop = null;
  const dx = c.x - witch.x, dy = c.y - witch.y, d = Math.hypot(dx, dy) || 1;
  c.push = {x0: c.x, y0: c.y, dx: dx / d * 9, dy: dy / d * 9, t: G.t};
  for (let k = 0; k < 7; k++) {                    // a sweep's worth of gloom knocked off
    const a = Math.atan2(dy, dx) + (Math.random() - .5) * 1.6, v = 18 + Math.random() * 22;
    GL.fx.push({kind: 'wisp', x: c.x, y: c.y - 6 - (c.hover || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, t: 0, life: .5 + Math.random() * .4, c: GL_GLOOM[k % 4]});
  }
  mnFX('swat', {x: c.x, y: c.y, last: c.gloom <= 0});
  if (c.gloom <= 0) glBrighten(c); else glState(c, 'stun');
}
// the last of the gloom pops off in a puff, and it's itself again
function glBrighten(c) {
  glState(c, 'pop');
  c.push = null;
  mnFX('gloompop', {x: c.x, y: c.y});
  for (let k = 0; k < 14; k++) {
    const a = k / 14 * Math.PI * 2, v = 26 + Math.random() * 20;          // it bursts off from the rim, clear of its face
    GL.fx.push({kind: 'puff', x: c.x + Math.cos(a) * 6, y: c.y - 6 - (c.hover || 0) + Math.sin(a) * 5, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - 8, t: 0, life: .45 + Math.random() * .3, c: GL_SPORE[k % 4], r: 1 + Math.random() * 1.5});
  }
  for (let k = 0; k < 5; k++) GL.fx.push({kind: 'spark', x: c.x + (Math.random() - .5) * 14, y: c.y - 8 - Math.random() * 10, vx: 0, vy: -6, t: -k * .07, life: .7});
  setTimeoutGame(() => hearts.push({x: c.x, y: c.y - 18, t: G.t}), .4);
  const K = GL_KINDS[c.kind];
  if (Math.random() < K.odds) setTimeoutGame(() => mnFind(mnRoll(K.finds), 1, c.x, c.y - 2), .5);
  if (GL.foe === c) { GL.foe = null; GL.want = 0; }
  const S = mineS();
  S.swept = (S.swept || 0) + 1;
  if (S.swept === 1) setTimeoutGame(() => toast('Bright again!', `The gloom puffed away, and the ${K.name} is just a ${K.name} again. It’s off home.`, 'heart'), .9);
  persist();
  if (!glCrits().some(glGloomy)) setTimeoutGame(() => bubble('Not a speck of gloom left on this floor.', witch.x, witch.y - 60, 2.6), 1.3);
}

// The broom in her hands, mid-sweep: a handle, a red binding and a fan of straw,
// plotted pixel by pixel along the line of the sweep, low across the ground.
function glArc(s) {
  const p = Math.min(1, (G.t - s.t) / GL.SWING);
  // a little wind-up, a quick sweep across, and it rests at the end
  return p < .2 ? -.15 * (p / .2) : p < .5 ? -.15 + 1.15 * (1 - (1 - (p - .2) / .3) ** 2) : 1;
}
function glHands(s) {
  const fx = s.dir === 'side' ? (s.flip ? 1 : -1) : 1;
  if (s.dir === 'side') return [witch.x + fx * 2, witch.y - 15];
  if (s.dir === 'down') return [witch.x + 4, witch.y - 14];
  return [witch.x - 3, witch.y - 16];
}
// where the bristles' tips are, k along the sweep (0 at the start, 1 at the end)
function glBristles(s, k) {
  const fx = s.flip ? 1 : -1, sn = Math.sin(Math.max(0, Math.min(1, k)) * Math.PI);
  if (s.dir === 'side') return [witch.x + fx * (-8 + 26 * k), witch.y - 1 + sn * 2];
  if (s.dir === 'down') return [witch.x - 13 + 26 * k, witch.y + 2 + sn * 4];
  return [witch.x + 13 - 26 * k, witch.y - 8 - sn * 3];
}
function glBroom(s) {
  const k = glArc(s), [hx, hy] = glHands(s), [tx, ty] = glBristles(s, k);
  const L = Math.hypot(tx - hx, ty - hy) || 1, ux = (tx - hx) / L, uy = (ty - hy) / L, nx = -uy, ny = ux;
  const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const at = (i, j, c) => dot(hx + ux * i + nx * j, hy + uy * i + ny * j, c);
  const p = (G.t - s.t) / GL.SWING;
  if (p > .2 && p < .75) {                          // the swoosh: a pale arc behind the bristles
    for (let j = 1; j <= 8; j++) {
      const [ax, ay] = glBristles(s, k - j * .065);
      ctx.globalAlpha = (1 - j / 9) * .6 * Math.min(1, (.75 - p) * 6);
      dot(ax, ay - 1, '#fff6dc'); dot(ax, ay, '#fff6dc'); if (j < 5) dot(ax, ay + 1, '#f3e6ff');
    }
    ctx.globalAlpha = 1;
  }
  const head = Math.max(6, Math.min(8, L * .4)), stick = L - head;
  for (let i = -1; i <= stick; i += .5) {           // the handle: two pixels thick, shaded on one side
    at(i, 0, i < 1.5 ? '#5a3a28' : '#b07a45');
    at(i, 1, i < 1.5 ? '#46301f' : '#7e5434');
  }
  for (let j = -2; j <= 3; j += .5) at(stick + .5, j, Math.abs(j - .5) < 1.6 ? '#d2624f' : '#a8443c');   // the red binding
  for (let i = stick + 1; i <= L + .5; i += .5) {   // the straw, fanning out
    const u = (i - stick - 1) / (head - .5), w = 2.2 + u * 2.6;
    for (let j = -w; j <= w + 1; j += .5) {
      const edge = j < -w + .8 || j > w + .2, tip = i > L - .6;
      at(i, j, tip ? '#f6e2a0' : edge ? '#a87e36' : (Math.round(j * 2) + Math.round(i)) % 3 === 0 ? '#c99f4f' : '#e6c26a');
    }
  }
}

// ------------------------------------------------------------------ bumps, hearts, waking up
function glBump(x, y) {
  if (G.t < GL.safeUntil || GL.faint || !mm()) return;
  const S = mineS();
  S.hp = Math.max(0, glHp() - 1); persist();
  GL.safeUntil = G.t + 1.4; GL.calmUntil = G.t + 1; GL.hurtAt = G.t;
  const dx = witch.x - x, dy = witch.y - y, d = Math.hypot(dx, dy) || 1;
  GL.knock = {x0: witch.x, y0: witch.y, dx: dx / d * 7, dy: dy / d * 7, t: G.t};
  witch.path = []; witch.arrive = null; witch.steered = false;
  MN.swing = MN.queue = null; GL.sweep = null;
  mnFX('bump', {x: witch.x, y: witch.y});
  const el = $('#hearts');
  el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
  if (S.hp <= 0) { glFaint(); return; }
  if (!S.bumped) {
    S.bumped = 1; persist();
    setTimeoutGame(() => toast('Bumped!', 'That cost half a heart. Tap your hearts for a snack from your bag to mend them, or sit on Hazel’s bench at a landing.', 'heart_half'), .4);
  } else if (S.hp <= 3 && !GL.saidLow) {
    GL.saidLow = true;
    setTimeoutGame(() => bubble('Running low. A snack would help: tap your hearts.', witch.x, witch.y - 60, 3), .5);
  }
}
function glKnockTick() {
  const n = GL.knock;
  if (!n) return;
  const k = Math.min(1, (G.t - n.t) / .14), e = 1 - (1 - k) * (1 - k), x = n.x0 + n.dx * e, y = n.y0 + n.dy * e;
  if (free(x, y)) { witch.x = x; witch.y = y; }
  if (k >= 1 || !free(x, y)) GL.knock = null;
}
// half hearts in words, for the snack list
const glHalves = v => v === 1 ? 'half a heart' : v % 2 ? `${(v - 1) / 2}½ hearts` : v === 2 ? '1 heart' : `${v / 2} hearts`;
// what mends how much: anything she'd eat from the bag, cooked dishes most of all
const GL_EAT = {berries: 1, mint: 1, glowcap: 1, strawberry: 1, honey: 2, apple: 2, pear: 2, plum: 2, peach: 2, porcini: 2, mushroom: 2,
                radish: 2, carrot: 2, dewberry: 2, truffle: 4, pumpkin: 4, honeymelon: 6,
                skewer: 6, glazed: 6, chowder: 8, trout_herb: 8, stew: 10, fishpie: 12};
const glEats = item => GL_EAT[item] || (ITEMS[item] && ITEMS[item].kind === 'dish' ? 6 : 0);
function glSnack() {
  const hp = glHp(), max = glMax();
  const foods = Object.keys(save.bag).filter(k => save.bag[k] > 0 && ITEMS[k] && glEats(k)).sort((a, b) => glEats(a) - glEats(b));
  const rows = foods.map(k => `<button class="pick" data-eat="${k}">${img(ITEMS[k].icon, Math.min(.6, 40 / iconSize(ITEMS[k].icon)[0]))}` +
    `<div><b>${ITEMS[k].name} <span class="have">×${save.bag[k]}</span></b><small>Mends ${glHalves(glEats(k))}</small></div></button>`).join('');
  const lede = hp >= max ? 'Your hearts are all full.' : `You have ${glHalves(hp)} of ${max / 2}.`;
  openSheet('snack', 'A snack', hp >= max ? 'heart' : 'heart_half',
    `<p class="lede">${lede} Anything you eat mends a little; cooked dishes mend the most. Hazel’s bench at a landing mends them all.</p>` +
    (rows ? `<div class="picks">${rows}</div>` : '<p class="lede">Nothing to eat in your bag. Berries, fruit, crops and cooked dishes all mend hearts.</p>'));
  $('#sheet-body').querySelectorAll('[data-eat]').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); glEat(el.dataset.eat, true); }));
}
function glEat(item, fromSnack) {
  const v = glEats(item), max = glMax();
  if (!v || !has(item)) return;
  if (glHp() >= max) { toast('Not hungry', 'Your hearts are all full.', 'heart'); return; }
  together(() => { const S = mineS(); take(item, 1); S.hp = Math.min(max, glHp() + v); });
  mnFX('munch', {x: witch.x, y: witch.y});
  setTimeoutGame(() => mnFX('mend', {}), .45);
  hearts.push({x: witch.x, y: witch.y - 50, t: G.t});
  if (fromSnack) glSnack(); else openBag(has(item) ? item : undefined);
}
// her hearts, up by the clock, down the mine only
function glHud() {
  const el = $('#hearts');
  if (!el) return;
  const on = !!mm() && !G.intro;
  el.classList.toggle('gone', !on);
  document.body.classList.toggle('hearts-on', on);         // toasts sit below the hearts
  if (!on) return;
  const hp = glHp(), max = glMax(), key = hp + '/' + max;
  if (key === GL.hpShown) return;
  const was = GL.hpShown ? +GL.hpShown.split('/')[0] : hp;
  GL.hpShown = key;
  let html = '';
  for (let i = 0; i < max / 2; i++) {
    const v = hp - i * 2, name = v >= 2 ? 'heart' : v === 1 ? 'heart_half' : 'heart_spent';
    const fresh = hp > was && i * 2 < hp && i * 2 + 2 > was;           // just mended: a little pop
    html += `<img src="${icoURL(name)}" alt="" width="18" height="16"${fresh ? ' class="pop"' : ''}>`;
  }
  el.innerHTML = html;
  el.classList.toggle('low', hp <= 3);
  el.setAttribute('aria-label', `${glHalves(hp)} left. Tap for a snack.`);
}
// out of hearts: she sits down hard, everything goes soft and dark, and she
// wakes at the cave mouth with the pups licking her face. She keeps everything.
// how far over she's toppled (0 upright … 1 flat on her side): a wobble first, then down she goes
const glToppled = () => { const u = GL.faint ? Math.max(0, Math.min(1, (G.t - GL.faint.t - .7) / .25)) : 0; return u * u; };
function glFaint() {
  GL.faint = {t: G.t, side: free(witch.x - 30, witch.y - 2) ? -1 : 1};    // she topples toward open floor
  witch.dir = 'down'; witch.anim = 'down_idle'; witch.flip = false;
  G.busy = true;
  witch.path = []; witch.arrive = null; GL.foe = null; GL.sweep = null; GL.hold = null; GL.want = 0;
  mnFX('faint', {});
  setTimeoutGame(() => { G.veil = {a: 0, to: 1, rate: .8, then: glWake}; }, 1.3);
}
function glWake() {
  GL.faint = null;
  MN.up = false; MN.swing = MN.queue = null;
  const S = mineS();
  S.hp = glMax(); S.fainted = (S.fainted || 0) + 1; persist();
  if (!G.titled.includes('ridge')) G.titled.push('ridge');   // she wakes there: no grand title over it
  enterZone('ridge', 'cave');
  // the pups right up close, pleased as anything
  const side = free(witch.x + 13, witch.y + 2) ? 1 : -1;
  [pup.x, pup.y] = [witch.x + side * 13, witch.y + 2]; pup.dir = 'down'; pupLook('down_love'); pup.happy = 3;
  if (tag.on) { [tag.x, tag.y] = [witch.x - side * 12, witch.y + 3]; tag.path = []; tag.act = 'down_happy'; tag.actUntil = G.t + 4; tag.happy = 3; }
  witch.dir = 'down'; witch.anim = 'down_idle';
  GL.dazed = G.t;
  const names = tag.on ? 'Yuuki and Pika' : pup.key === 'grey' ? 'Yuuki' : 'Pika';
  G.veil = {a: 1, to: 0, rate: .55, then: () => {
    G.busy = false;
    pupLook(null);
    hearts.push({x: pup.x, y: pup.y - 26, t: G.t});
    if (tag.on) setTimeoutGame(() => hearts.push({x: tag.x, y: tag.y - 26, t: G.t}), .3);
    mnFX('yip', {x: pup.x, y: pup.y});
    bubble(`Wet noses and warm licks. ${names} must have run for help: someone carried you up to the cave mouth and left a note: “Mind the gloom. R.”`, witch.x, witch.y - 60, 5.5);
    if (S.fainted === 1) setTimeoutGame(() => toast('Back at the cave mouth', 'When your hearts run out down there, you wake up here, hearts mended, with everything you found.', 'heart'), 5.8);
  }};
}

// ------------------------------------------------------------------ drawing
function glDrawCrit(c) {
  const bright = c.state === 'pop' || c.state === 'home', age = G.t - c.at, s = c.seed;
  // an ember beetle or a cinder puff glows hot as it warns: in flickers at first, then steady
  const u = c.state === 'warn' ? age / GL_KINDS[c.kind].warn : 0;
  const hot = !bright && (c.kind === 'ebtl' || c.kind === 'cpuf' || c.kind === 'fwsp') && (c.state === 'charge' || c.state === 'drop' || c.state === 'gust' || (c.state === 'warn' && (u > .75 || (age * (6 + 16 * u)) % 1 < u)));
  const set = c.kind + (bright ? '_b' : hot ? '_h' : '_g');
  const flap = n => ['idle0', 'idle1', 'walk0', 'walk1'][Math.floor((G.t + s) * n) % 4];      // a bat's wings: up, out, down, out
  let f;
  switch (c.state) {
    case 'warn': f = c.kind === 'mite' || c.kind === 'dbun' ? 'squash' : c.kind === 'slug' ? 'rear' : c.kind === 'ebtl' ? 'glow' : c.kind === 'cpuf' || c.kind === 'fwsp' ? (Math.floor(age * 5) % 2 ? 'swell0' : 'swell1')
      : c.kind === 'snbl' ? (Math.floor(age * (8 + 10 * u)) % 2 ? 'tuckL' : 'tuckR') : Math.floor(age * (c.kind === 'rbtl' ? 20 : 14)) % 2 ? 'wobL' : 'wobR'; break;
    case 'drop': f = 'drop'; break;
    case 'gust': f = 'blow'; break;
    case 'hop': f = 'hop'; break;
    case 'slide': f = 'slide'; break;
    case 'swoop': f = 'dive'; break;
    case 'charge':
      if (c.kind === 'snbl') { const ch = c.charge, n = ch ? Math.floor(ch.gone / 4) : 0, dir = ch && (ch.ux < -.2 || (Math.abs(ch.ux) <= .2 && ch.uy < 0)) ? -1 : 1; f = 'roll' + (((n * dir) % 4) + 4) % 4; }
      else f = Math.floor(G.t * 18) % 2 ? 'run0' : 'run1';
      break;
    case 'puff': f = 'puff'; break;
    case 'stun': f = 'dizzy'; break;
    case 'pop': f = age < .4 ? 'blink' : 'happy'; break;
    case 'home': f = c.kind === 'cbat' ? flap(16) : Math.floor(G.t * (c.kind === 'slug' ? 5 : c.kind === 'cpuf' || c.kind === 'fwsp' ? 4 : 12)) % 2 ? 'walk0' : 'walk1'; break;
    default:
      if (c.kind === 'cbat') f = flap(11);
      else if (c.dizzy && c.state === 'rest' && age < .9) f = 'dizzy';
      else if (c.kind === 'cpuf' || c.kind === 'fwsp') f = Math.floor((G.t + s) * (c.moving ? 3 : 1.4)) % 2 ? (c.moving ? 'walk0' : 'idle0') : (c.moving ? 'walk1' : 'idle1');
      else if (c.kind === 'slug') f = c.moving ? (Math.floor((G.t + s) * 2.4) % 2 ? 'walk0' : 'walk1') : (G.t + s) % 3.4 < .14 ? 'idle1' : 'idle0';
      else f = c.moving ? (Math.floor((G.t + s) * 7) % 2 ? 'walk0' : 'walk1') : Math.floor((G.t + s) * 1.7) % 2 ? 'idle0' : 'idle1';
  }
  const white = G.t - c.hurtAt < .07, im = glImg(set, f, white);
  const jit = c.state === 'warn' && (c.kind === 'mite' || c.kind === 'dbun' || c.kind === 'slug' || (c.kind === 'fwsp' && u > .6)) ? (Math.floor(age * 30) % 2 ? 1 : 0) : 0, L = glLift(c);
  if (c.kind === 'cbat' || c.kind === 'cpuf' || c.kind === 'fwsp') footShadow(c.x, c.y, (c.kind === 'cbat' ? 5 : 6) - Math.min(2, L / 8), 1.3, 0, .24 * c.fade * (1 - Math.min(.6, L / 30)));
  else footShadow(c.x, c.y, c.kind === 'puff' ? 5 : c.kind === 'slug' ? 11 : c.kind === 'ebtl' ? 8 : c.kind === 'snbl' ? 7 : 6, 1.5, 0, .28 * c.fade * (1 - Math.min(.6, c.lift / 10)));
  if (c.kind === 'cpuf' && c.state === 'warn') {     // where its sparks will fall: a warm glow on the ground under it, brighter as it swells
    ctx.globalAlpha = (.06 + .14 * u) * (.8 + .2 * Math.sin(age * 18)); ctx.fillStyle = '#ff8a40';
    ctx.beginPath(); ctx.ellipse(c.x, c.y, GL_KINDS.cpuf.drop, GL_KINDS.cpuf.drop * .8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = .12 + .3 * u; ctx.strokeStyle = '#ffb060'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(c.x, c.y, GL_KINDS.cpuf.drop, GL_KINDS.cpuf.drop * .8, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = c.fade;
  if (c.kind === 'rbtl') {                          // seen from above, it turns to face the way it goes
    const turn = {up: 0, right: 1, down: 2, left: 3}[c.face || 'down'];
    ctx.save();
    ctx.translate(q(c.x), q(c.y - 7 - Math.round(c.lift)));
    ctx.rotate(turn * Math.PI / 2);
    ctx.drawImage(im, -7, -8);
    ctx.restore();
  } else if ((c.kind === 'slug' || c.kind === 'ebtl') && c.face === 'left') {   // drawn facing right; turned round when it goes left
    ctx.save();
    ctx.translate(q(c.x), 0); ctx.scale(-1, 1);
    ctx.drawImage(im, -im.mid + jit, q(c.y - im.foot - 1 - Math.round(L)));
    ctx.restore();
  } else ctx.drawImage(im, q(c.x - im.mid + jit), q(c.y - im.foot - 1 - Math.round(L)));
  ctx.globalAlpha = 1;
}
function glFx(dt) {
  for (const p of GL.fx) {
    p.t += dt;
    if (p.t < 0) continue;
    if (p.kind === 'dust') { p.vy += 120 * dt; p.vx *= .9; }
    else if (p.kind === 'spore') { p.vx *= .9; p.vy = p.vy * .9 - 6 * dt; }
    else if (p.kind === 'puff') { p.vx *= .9; p.vy = p.vy * .9 - 10 * dt; }
    else if (p.kind === 'wisp') { p.vx *= .97; p.vy *= .96; p.x += Math.sin((p.t + p.y) * 5) * .12; }
    else if (p.kind === 'ember') { p.vx *= .95; p.vy *= .97; p.x += Math.sin((p.t + p.y) * 6) * .1; }
    else if (p.kind === 'rime') { p.vx *= .95; p.x += Math.sin((p.t * 4 + p.y * .3)) * .08; }
    else if (p.kind === 'flurry') { p.vx *= .965; p.vy *= .965; p.h = Math.max(1, p.h + p.vh * dt); p.x += Math.sin(p.t * 14 + p.y) * .15; }
    else if (p.kind === 'track') continue;
    else if (p.kind === 'cinder') {                 // falling to its spot on the ground, then lying there glowing
      if (!p.landed) { const k = Math.min(1, p.t / .26); p.cx = p.x + (p.gx - p.x) * k; p.cy = p.y + (p.gy - p.y) * k * k; if (k >= 1) p.landed = true; }
      continue;
    }
    p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
  }
  GL.fx = GL.fx.filter(p => p.t < p.life);
}
function glDrawFx() {
  for (const p of GL.fx) {
    if (p.t < 0) continue;
    const u = p.t / p.life;
    if (p.kind === 'cloud') {                       // the spores' reach: a soft ring, spreading
      const r = p.r * Math.min(1, p.t / .22);
      ctx.globalAlpha = .28 * (1 - u);
      ctx.fillStyle = '#8d66bb';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * .8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = .55 * (1 - u); ctx.strokeStyle = '#d6b8f2'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * .8, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (p.kind === 'spark') {
      ctx.globalAlpha = 1;
      drawSparkle(p.x, p.y - p.t * 6, p.t * 1.4 + .2);
    } else if (p.kind === 'cinder') {               // a falling spark with a little tail; once down, a glowing dot that fades
      if (p.cx === undefined) continue;
      if (!p.landed) {
        ctx.globalAlpha = 1; ctx.fillStyle = '#fff0b0'; ctx.fillRect(q(p.cx), q(p.cy), 1, 1);
        ctx.globalAlpha = .6; ctx.fillStyle = '#ff9a48'; ctx.fillRect(q(p.cx), q(p.cy - 1), 1, 1); ctx.fillRect(q(p.cx), q(p.cy - 2), 1, 1);
      } else {
        const v = (p.t - .26) / (p.life - .26);
        ctx.globalAlpha = Math.max(0, 1 - v) * (.75 + .25 * Math.sin(p.t * 30 + p.gx)); ctx.fillStyle = v < .3 ? '#ffd080' : '#ff7a30';
        ctx.fillRect(q(p.gx), q(p.gy), 1, 1);
      }
    } else if (p.kind === 'ring') {                 // where the sparks land: a warm ring, flaring and fading
      const r = p.r * (.85 + .15 * u);
      ctx.globalAlpha = .2 * (1 - u); ctx.fillStyle = '#ff8a40';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * .8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = .5 * (1 - u); ctx.strokeStyle = '#ffc070'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * .8, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (p.kind === 'ember') {
      ctx.globalAlpha = Math.min(1, (1 - u) * 2); ctx.fillStyle = u < .4 ? '#ffe0a0' : '#ff8a40';
      ctx.fillRect(q(p.x), q(p.y), 1, 1);
    } else if (p.kind === 'rime') {                 // a speck of frost, drifting down and winking out
      ctx.globalAlpha = Math.min(1, (1 - u) * 2.2) * (.7 + .3 * Math.sin(p.t * 20 + p.x)); ctx.fillStyle = u < .5 ? '#ffffff' : '#bfe0ff';
      ctx.fillRect(q(p.x), q(p.y), 1, 1);
    } else if (p.kind === 'flurry') {               // a frost wisp's breath: flakes blowing along low over the ground
      const y = p.y - p.h;
      ctx.globalAlpha = Math.min(1, (1 - u) * 2.5); ctx.fillStyle = u < .35 ? '#ffffff' : '#d8eeff';
      ctx.fillRect(q(p.x), q(y), 1, 1);
      if (p.big && u < .6) { ctx.globalAlpha *= .6; ctx.fillRect(q(p.x) - 1, q(y), 3, 1); ctx.fillRect(q(p.x), q(y) - 1, 1, 3); }
    } else if (p.kind === 'track') {
    } else if (p.kind === 'puff') {
      ctx.globalAlpha = .6 * (1 - u);
      ctx.fillStyle = p.c;
      const r = Math.round(p.r + u * 2);
      ctx.fillRect(q(p.x - r / 2), q(p.y - r / 2), r, r);
    } else {
      ctx.globalAlpha = (p.kind === 'wisp' ? .75 : .9) * Math.min(1, (1 - u) * 2.5);
      ctx.fillStyle = p.c;
      ctx.fillRect(q(p.x), q(p.y), 1, 1);
    }
  }
  ctx.globalAlpha = 1;
  if (GL.faint || (GL.dazed && G.t - GL.dazed < 4.5 && G.zone === 'ridge')) {     // little stars round her head
    const t = G.t * 2.4, e = glToppled() * Math.PI / 2, side = GL.faint ? GL.faint.side : 0;
    const hx = witch.x + side * Math.sin(e) * 40, hy = witch.y - Math.cos(e) * 40 - 4;     // round her head, wherever it's got to
    for (let k = 0; k < 3; k++) {
      const a = t + k * 2.094, x = hx + Math.cos(a) * 7, y = hy + Math.sin(a) * 2.2;
      ctx.fillStyle = Math.sin(a) > 0 ? '#fff4b0' : '#e8c860';
      ctx.fillRect(q(x), q(y), 1, 1); ctx.fillRect(q(x - 1), q(y), 1, 1); ctx.fillRect(q(x + 1), q(y), 1, 1); ctx.fillRect(q(x), q(y - 1), 1, 1); ctx.fillRect(q(x), q(y + 1), 1, 1);
    }
  }
}

// ------------------------------------------------------------------ the sounds of it
// All soft: a bump is an "oof", not a hurt, and the gloom leaving is the bright part.
// a moss mite notices her: a small cross squeak
FX.squish = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now(), f = rr(560, 640);
  SND.tone({t, f, f2: f * 1.5, glide: .07, type: 'triangle', d: .08, peak: .05 * k, pan, lp: 2600});
  SND.tone({t: t + .1, f: f * 1.3, f2: f * 1.05, glide: .06, type: 'triangle', d: .07, peak: .035 * k, pan, lp: 2600});
};
// a puffcap swells up: a slow wobbly "bwom"
FX.wobble = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 190, f2: 260, glide: .5, a: .06, hold: .2, d: .25, peak: .042 * k, pan, lp: 900, vib: .06, vibHz: 7});
};
// a dust bunny crouches: a soft double thump of its back feet
FX.thump = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (const [dt, kk] of [[0, 1], [.13, .8]]) {
    SND.tone({t: t + dt, f: 150, f2: 85, glide: .06, d: .08, peak: .07 * k * kk, pan});
    SND.hiss({kind: 'pink', t: t + dt, type: 'lowpass', f: 600, d: .05, peak: .03 * k * kk, pan});
  }
};
// a rail beetle rattles its shell: a quick tick-tick-tick, like a cart on old rails
FX.rattle = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 5; i++) SND.tone({t: t + i * .055, f: rr(1500, 1700), f2: rr(1100, 1300), glide: .02, type: 'triangle', d: .025, peak: .028 * k, pan, lp: 3200});
};
// and runs: a skittering patter that fades off
FX.skitter = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 8; i++) SND.tone({t: t + i * .045, f: rr(900, 1150), d: .02, type: 'triangle', peak: .022 * k * (1 - i / 9), pan, lp: 2600});
};
// a glimmer slug rears up: a soft wet "blup", and the crystals on its back clink
FX.squelch = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 360, f2: 210, glide: .09, d: .1, peak: .05 * k, pan, lp: 1100});
  SND.tone({t: t + .13, f: 440, f2: 290, glide: .08, d: .09, peak: .04 * k, pan, lp: 1100});
  bell(91, t + .06, .012 * k, .7, {pan, send: .45});
  bell(95, t + .19, .009 * k, .6, {pan, send: .45});
};
// and slides: a slick, soft swoosh
FX.slither = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: 420, f2: 900, q: 1.2, a: .06, d: .3, peak: .045 * k, pan, send: .2});
  SND.tone({t, f: 210, f2: 150, glide: .25, d: .28, a: .03, peak: .03 * k, pan, lp: 700});
  bell(93, t + .1, .008 * k, .5, {pan, send: .5});
};
// a crystal bat spreads its wings: two tiny high squeaks
FX.squeak = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 1900, f2: 2450, glide: .05, d: .06, peak: .03 * k, pan, lp: 4200});
  SND.tone({t: t + .11, f: 2100, f2: 2650, glide: .05, d: .07, peak: .026 * k, pan, lp: 4200});
};
// and swoops: a rush of air, and a flap or two of soft wings
FX.swoop = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: 380, f2: 1200, q: 1.4, a: .16, d: .26, peak: .06 * k, pan, send: .2});
  for (const dt of [0, .13]) SND.tone({t: t + dt, f: 130, f2: 85, glide: .05, d: .05, peak: .025 * k, pan, lp: 500});
};
// her boots in the slime: a little "schlp"
FX.sticky = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 290, f2: 170, glide: .06, d: .07, peak: .028 * k, pan, lp: 900});
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 500, d: .05, peak: .012 * k, pan});
};
// an ember beetle heats up: a low warm swell, with a few soft pops like a stove ticking
FX.kindle = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 150, f2: 250, glide: .7, a: .2, hold: .35, d: .3, peak: .036 * k, pan, lp: 800, vib: .04, vibHz: 9});
  for (let i = 0; i < 4; i++) SND.tone({t: t + .15 + i * .16 + rr(0, .05), f: rr(700, 900), f2: rr(420, 520), glide: .02, type: 'triangle', d: .03, peak: .02 * k * (.6 + i * .15), pan, lp: 1800});
};
// and charges: a soft "whumph" of warm air
FX.whumph = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 650, f2: 300, a: .02, d: .22, peak: .05 * k, pan, send: .15});
  SND.tone({t, f: 115, f2: 70, glide: .12, d: .16, peak: .05 * k, pan, lp: 500});
};
// a cinder puff swells: a breathy rising "hooo", warm and round
FX.swell = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: 280, f2: 560, q: 2.2, a: .4, hold: .3, d: .3, peak: .05 * k, pan, send: .2});
  SND.tone({t, f: 200, f2: 290, glide: .8, a: .25, hold: .3, d: .35, peak: .03 * k, pan, lp: 800, vib: .05, vibHz: 6});
};
// and drops its sparks: a soft patter, like a handful of warm sand
FX.cinders = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 9; i++) SND.tone({t: t + .2 + i * .035 + rr(0, .02), f: rr(650, 950), f2: rr(400, 560), glide: .02, type: 'triangle', d: .03, peak: .02 * k * (1 - i / 12), pan, lp: 1900});
  SND.hiss({kind: 'pink', t: t + .18, type: 'lowpass', f: 900, f2: 500, a: .02, d: .3, peak: .025 * k, pan, send: .2});
  SND.tone({t, f: 180, f2: 120, glide: .2, d: .2, peak: .025 * k, pan, lp: 600});
};
// a frost wisp puffs up: a thin glassy shiver, rising
FX.shiver = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 620, f2: 880, glide: .8, a: .25, hold: .4, d: .35, peak: .018 * k, pan, lp: 2400, vib: .03, vibHz: 13, send: .3});
  SND.tone({t: t + .05, f: 930, f2: 1320, glide: .8, a: .3, hold: .35, d: .3, peak: .008 * k, pan, lp: 2600, vib: .03, vibHz: 11, send: .4});
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: 700, f2: 1100, q: 3, a: .5, hold: .2, d: .3, peak: .02 * k, pan, send: .2});
};
// and breathes out: a soft cold "fwoo", with a tinkle of frost in it
FX.gust = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: 1100, f2: 520, q: 1.3, a: .05, d: .5, peak: .06 * k, pan, send: .25});
  SND.tone({t, f: 420, f2: 260, glide: .4, a: .03, d: .4, peak: .02 * k, pan, lp: 1200});
  for (let i = 0; i < 4; i++) bell([88, 83, 80, 76][i], t + .1 + i * .07, .006 * k, .5, {pan: pan + rr(-.2, .2), send: .5});
};
// she's chilled: a shiver of high bells going down, and a little "brrr"
FX.chill = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  for (let i = 0; i < 5; i++) bell([95, 90, 86, 83, 78][i], t + i * .05, .007 * k * (1 - i * .12), .6, {pan, send: .5});
  SND.tone({t: t + .12, f: 210, f2: 190, glide: .4, type: 'triangle', a: .03, hold: .25, d: .15, peak: .022 * k, pan, lp: 700, vib: .08, vibHz: 24});
};
// and thaws again: two warm notes, rising
FX.thaw = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  bell(79, t, .008 * k, .5, {pan, send: .4}); bell(84, t + .09, .008 * k, .6, {pan, send: .4});
};
// a snowballer tucks itself up: a squeak, and a crunch of snow
FX.tuck = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 1250, f2: 1700, glide: .06, d: .07, peak: .026 * k, pan, lp: 3600});
  for (let i = 0; i < 3; i++) SND.hiss({kind: 'pink', t: t + .1 + i * .06, type: 'bandpass', f: rr(900, 1300), q: 1.6, d: .05, peak: .03 * k, pan});
};
// and rolls: a soft low tumble over the snow
FX.roll = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 120, f2: 85, glide: .6, type: 'triangle', a: .04, hold: .3, d: .3, peak: .04 * k, pan, lp: 380, vib: .06, vibHz: 9});
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 650, f2: 420, a: .05, hold: .3, d: .3, peak: .035 * k, pan, send: .1});
};
// and stops: "flump", into a puff of snow
FX.flump = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now(), w = o.k || 1;
  SND.tone({t, f: 150, f2: 72, glide: .12, d: .16, peak: .06 * k * w, pan, lp: 500});
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 1100, f2: 500, a: .01, d: .2, peak: .045 * k * w, pan, send: .15});
};
// a mite springs: a little boing
FX.hop = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 300, f2: 760, glide: .11, d: .1, peak: .06 * k, pan, lp: 2200});
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: 1800, q: .8, d: .05, peak: .02 * k, pan});
};
// and lands: a soft pat on the moss
FX.land = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 170, f2: 90, glide: .07, d: .08, peak: .07 * k, pan});
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 900, d: .07, peak: .04 * k, pan});
};
// a puffcap lets go: "pfff", a puff of dust with a glitter in it
FX.spores = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: 1100, f2: 380, q: 1, a: .02, d: .4, peak: .1 * k, pan, send: .35});
  for (let i = 0; i < 4; i++) SND.tone({t: t + .08 + i * rr(.05, .09), f: rr(1800, 2600), d: .05, peak: .008 * k, pan: pan + rr(-.3, .3), send: .5});
};
// the broom: a swish of straw
FX.sweep = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.hiss({kind: 'pink', t, type: 'bandpass', f: rr(620, 760), f2: rr(1700, 2000), q: 1.3, a: .05, d: .13, peak: .13 * k, pan, send: .2});
  SND.hiss({kind: 'pink', t: t + .04, type: 'bandpass', f: 2400, q: 2, a: .02, d: .06, peak: .025 * k, pan});
};
// straw meets critter: a soft "boff" (o.last: the last of the gloom, a touch brighter)
FX.swat = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now(), up = o.last ? 1.25 : 1;
  SND.tone({t, f: 280 * up, f2: 170 * up, glide: .06, d: .08, peak: .07 * k, pan, lp: 1400});
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 1800, d: .06, peak: .05 * k, pan});
};
// the gloom lifts off: a pop, a rising breath, little bells
FX.gloompop = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 300, f2: 900, glide: .05, d: .08, peak: .07 * k, pan});
  SND.hiss({t, type: 'bandpass', f: 600, f2: 3200, q: 1, a: .05, d: .3, peak: .035 * k, pan, send: .4});
  [84, 88, 91, 96].forEach((n, i) => bell(n, t + .1 + i * .07, .03 * k, 1.1, {pan, send: .5}));
};
// she's bumped: an "oof" and a little falling two-note sigh, never a buzzer
FX.bump = (o = {}) => {
  const {pan, k} = spotOf(o), t = SND.now();
  SND.tone({t, f: 150, f2: 80, glide: .08, d: .1, peak: .08 * k, pan});
  SND.hiss({kind: 'pink', t, type: 'lowpass', f: 700, d: .08, peak: .05 * k, pan});
  SND.tone({t: t + .05, f: 520, f2: 500, glide: .05, type: 'triangle', d: .1, peak: .025 * k, pan, lp: 1800});
  SND.tone({t: t + .16, f: 410, f2: 390, glide: .05, type: 'triangle', d: .16, peak: .022 * k, pan, lp: 1800});
};
// hearts mend: a warm rising chime
FX.mend = () => {
  const t = SND.now();
  [72, 76, 79, 84].forEach((n, i) => bell(n, t + i * .09, .035, 1.4, {send: .45}));
  SND.tone({t, f: 262, d: .6, a: .08, peak: .02, lp: 1200, send: .3});
};
// she faints: a slow sinking wobble, a soft sit-down, and birdie stars
FX.faint = () => {
  const t = SND.now();
  SND.tone({t, f: 520, f2: 190, glide: .9, a: .04, hold: .5, d: .4, type: 'triangle', peak: .04, lp: 1600, vib: .03, vibHz: 6});
  SND.tone({t: t + .95, f: 130, f2: 70, glide: .08, d: .12, peak: .07});
  SND.hiss({kind: 'pink', t: t + .95, type: 'lowpass', f: 700, d: .1, peak: .04});
  [91, 95, 91, 95].forEach((n, i) => bell(n, t + 1.15 + i * .14, .016, .7, {send: .5}));
};

// ------------------------------------------------------------------ hooking in
const _mnPrepGL = mnPrep;
mnPrep = function (n, seed) { const z = _mnPrepGL(n, seed); glSpawn(z.mine); return z; };
const _mineTapGL = mineTap;
mineTap = function (x, y) {
  if (!mm()) return _mineTapGL(x, y);
  if (GL.faint) return true;
  const c = glCritAt(x, y);
  if (c) { glTarget(c, 1); return true; }
  GL.foe = null; GL.want = 0;
  return _mineTapGL(x, y);
};
const _mineTickGL = mineTick;
mineTick = function (dt) {
  _mineTickGL(dt);
  glFx(dt);
  glHud();
  witch.slow = 1;
  if (!mm() || GL.faint || modal()) return;
  glKnockTick();
  const m = mm();
  for (const c of m.crits || []) glCrit(c, dt);
  if (m.crits) m.crits = m.crits.filter(c => c.state !== 'gone');
  if (m.slime && m.slime.length) m.slime = m.slime.filter(p => G.t - p.t < GL_SLIME);
  if (glSticky(witch.x, witch.y)) glStuck(dt);
  if (G.t < (GL.chillUntil || 0)) glChilly(dt);
  glSweepTick();
};
// she's walking through a glimmer slug's trail: it's sticky, and slows her right down
function glStuck(dt) {
  witch.slow = .45;
  if (!witch.moving) return;
  if (G.t - (GL.stuckAt || 0) > .42) { GL.stuckAt = G.t; mnFX('sticky', {x: witch.x, y: witch.y}); }
  if (Math.random() < dt * 9) GL.fx.push({kind: 'dust', x: witch.x + (Math.random() - .5) * 6, y: witch.y - 1, vx: (Math.random() - .5) * 8, vy: -10 - Math.random() * 6, t: 0, life: .35, c: ['#d6c2ff', '#e8e0ff', '#b9a6f0'][Math.floor(Math.random() * 3)]});
  const S = mineS();
  if (!S.stuck) { S.stuck = 1; persist(); bubble('Ooh, sticky! The slug’s trail glitters, but it’s like wading through honey.', witch.x, witch.y - 60, 3.2); }
}
// chilled by a frost wisp: slower, frost glittering on her, for a little while
function glChilly(dt) {
  witch.slow = Math.min(witch.slow, .55);
  const left = GL.chillUntil - G.t;
  if (Math.random() < dt * (witch.moving ? 12 : 5) * Math.min(1, left / 1.2)) GL.fx.push({kind: 'rime', x: witch.x + (Math.random() - .5) * 12, y: witch.y - 4 - Math.random() * 22, vx: (Math.random() - .5) * 6, vy: 3 + Math.random() * 6, t: 0, life: .7 + Math.random() * .5});
  if (left < dt * 1.5) mnFX('thaw', {x: witch.x, y: witch.y});
}
const _mineItemsGL = mineItems;
mineItems = function (items, t) {
  _mineItemsGL(items, t);
  if (!mm()) return;
  if (mm().slime && mm().slime.length) items.push([-1e9, glDrawSlime]);       // on the ground, under everything
  if (mm().depth === 4) items.push([-1e9 + 1, glDrawFrostGround]);
  for (const c of glCrits()) if (inView(c.x, c.y, 24)) items.push([c.y, () => glDrawCrit(c)]);
  if (GL.sweep) items.push([witch.y + (GL.sweep.dir === 'up' ? -.1 : .1), () => glBroom(GL.sweep)]);
};
// on the ground in the Frost Vaults: a snowballer's track, and the warnings of what's coming
function glDrawFrostGround() {
  for (const p of GL.fx) {                          // its track: little pressed dents in a row, fading
    if (p.kind !== 'track' || !inView(p.x, p.y, 6)) continue;
    const u = p.t / p.life, a = Math.min(1, (1 - u) * 1.6);
    ctx.globalAlpha = .35 * a; ctx.fillStyle = '#2a3348'; ctx.fillRect(q(p.x - 1), q(p.y), 3, 1);
    ctx.globalAlpha = .55 * a; ctx.fillStyle = '#e2ecf8'; ctx.fillRect(q(p.x - 1 + Math.round(p.uy)), q(p.y - 1), 2, 1);
  }
  for (const c of glCrits()) {
    if (!glGloomy(c) || c.state !== 'warn' || !c.aim || !inView(c.x, c.y, 48)) continue;
    const K = GL_KINDS[c.kind], age = G.t - c.at, u = Math.min(1, age / K.warn), [ux, uy] = c.aim;
    if (c.kind === 'fwsp') {                        // where its breath will blow: a soft cold fan on the ground, frost glittering in it as it firms up
      const L = K.gust, w0 = 4, w1 = 4 + L * .3, set = age >= K.warn * .7, fl = .85 + .15 * Math.sin(age * 20);
      const g = ctx.createLinearGradient(c.x, c.y, c.x + ux * L, c.y + uy * L);
      g.addColorStop(0, `rgba(191,230,255,${((.12 + .2 * u) * fl).toFixed(3)})`); g.addColorStop(.75, `rgba(191,230,255,${((.06 + .12 * u) * fl).toFixed(3)})`); g.addColorStop(1, 'rgba(191,230,255,0)');
      ctx.beginPath();
      ctx.moveTo(c.x - uy * w0, c.y + ux * w0); ctx.lineTo(c.x + ux * L - uy * w1, c.y + uy * L + ux * w1);
      ctx.lineTo(c.x + ux * L + uy * w1, c.y + uy * L - ux * w1); ctx.lineTo(c.x + uy * w0, c.y - ux * w0); ctx.closePath();
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fill();
      const n = Math.floor(4 + 14 * u);             // frost glints settling in the fan, more as it puffs up, steady once it's chosen
      for (let k = 0; k < n; k++) {
        const h1 = mnHash(k * 7 + 1, Math.floor(c.seed * 100)), h2 = mnHash(k * 13 + 5, Math.floor(c.seed * 100) + 3), d = 4 + h1 * (L - 6), sd = (h2 - .5) * 2 * (w0 + (w1 - w0) * d / L) * .9;
        const tw = (G.t * (set ? 2 : 5) + h1 * 7) % 1;
        const x = q(c.x + ux * d - uy * sd), y = q(c.y + uy * d + ux * sd);
        ctx.globalAlpha = (set ? .95 : .6) * (1 - d / L * .5) * (tw < .5 ? 1 : .5); ctx.fillStyle = h2 > .6 ? '#ffffff' : '#d6f0ff';
        ctx.fillRect(x, y, 1, 1);
        if (h2 > .8 && tw < .5) { ctx.globalAlpha *= .5; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
      }
      if (set) for (let d = 6; d < L; d += 4) for (const sgn of [-1, 1]) {      // and once it's chosen, its edges frost over
        const w = (w0 + (w1 - w0) * d / L) * sgn;
        ctx.globalAlpha = .5 * (1 - d / L * .7) * fl; ctx.fillStyle = '#e8f8ff';
        ctx.fillRect(q(c.x + ux * d - uy * w), q(c.y + uy * d + ux * w), 1, 1);
      }
    } else if (c.kind === 'snbl' && u > .3) {       // the line it'll roll along: a few dots of snow, filling in
      const n = Math.min(6, Math.floor((u - .3) / .7 * 7) + 1), set = age >= K.warn * .55;
      for (let k = 1; k <= n; k++) {
        const x = c.x + ux * (8 + k * 9), y = c.y + uy * (8 + k * 9);
        if (!free(x, y)) break;
        ctx.globalAlpha = (set ? .6 : .3) * (1 - k / 9); ctx.fillStyle = '#eef6ff'; ctx.fillRect(q(x), q(y), 2, 1);
      }
    }
  }
  ctx.globalAlpha = 1;
}
const _drawMineFxGL = drawMineFx;
drawMineFx = function (t) { _drawMineFxGL(t); if (mm() || GL.dazed) glDrawFx(); };
// in the dark, a gloomy critter's eyes glow a faint lilac, so she can see where they are
const _caveSkyGL = caveSky;
caveSky = function () {
  _caveSkyGL();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const c of glCrits()) {
    if (!glGloomy(c) || !inView(c.x, c.y, 16)) continue;
    const y = c.y - 7 - glLift(c), warn = c.state === 'warn' ? .1 : 0, g = ctx.createRadialGradient(c.x, y, 0, c.x, y, 12);
    g.addColorStop(0, `rgba(176,130,255,${.16 + warn})`); g.addColorStop(1, 'rgba(176,130,255,0)');
    ctx.fillStyle = g; ctx.fillRect(c.x - 12, y - 12, 24, 24);
  }
  for (const c of glCrits()) {                        // an ember critter heating up glows warm, and a puff lights the ring where its sparks will fall
    if ((c.kind !== 'ebtl' && c.kind !== 'cpuf') || !glGloomy(c) || !inView(c.x, c.y, 20)) continue;
    const age = G.t - c.at, u = c.state === 'warn' ? Math.min(1, age / GL_KINDS[c.kind].warn) : c.state === 'charge' || c.state === 'drop' ? 1 : 0;
    if (!u) continue;
    const y = c.y - 6 - glLift(c), g = ctx.createRadialGradient(c.x, y, 0, c.x, y, 14);
    g.addColorStop(0, `rgba(255,140,60,${(.22 * u).toFixed(3)})`); g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = g; ctx.fillRect(c.x - 14, y - 14, 28, 28);
    if (c.kind === 'cpuf' && c.state === 'warn') {
      const R = GL_KINDS.cpuf.drop, w = .8 + .2 * Math.sin(age * 18);
      ctx.globalAlpha = (.05 + .1 * u) * w; ctx.fillStyle = '#ff8a40';
      ctx.beginPath(); ctx.ellipse(c.x, c.y, R, R * .8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = (.12 + .38 * u) * w; ctx.strokeStyle = '#ffa050'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(c.x, c.y, R, R * .8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  for (const c of glCrits()) {                        // a frost wisp drawing breath glows cold, and so does its fan of breath
    if (c.kind !== 'fwsp' || !glGloomy(c) || !inView(c.x, c.y, 44)) continue;
    const age = G.t - c.at, u = c.state === 'warn' ? Math.min(1, age / GL_KINDS.fwsp.warn) : c.state === 'gust' ? Math.max(0, 1 - age / .7) : 0;
    if (!u) continue;
    const y = c.y - 8 - glLift(c), g = ctx.createRadialGradient(c.x, y, 0, c.x, y, 15);
    g.addColorStop(0, `rgba(170,220,255,${(.24 * u).toFixed(3)})`); g.addColorStop(1, 'rgba(170,220,255,0)');
    ctx.fillStyle = g; ctx.fillRect(c.x - 15, y - 15, 30, 30);
  }
  for (const p of GL.fx) {                            // the flakes of its breath catch the light
    if (p.t < 0 || p.kind !== 'flurry' || !inView(p.x, p.y, 4)) continue;
    const a = Math.min(1, (1 - p.t / p.life) * 2.5) * .5;
    ctx.fillStyle = `rgba(200,235,255,${a.toFixed(3)})`; ctx.fillRect(q(p.x), q(p.y - p.h), 1, 1);
  }
  for (const p of GL.fx) {                            // and its sparks glow as they fall and lie there
    if (p.t < 0 || (p.kind !== 'cinder' && p.kind !== 'ember')) continue;
    const u = p.t / p.life, x = p.kind === 'ember' ? p.x : p.landed ? p.gx : p.cx, y = p.kind === 'ember' ? p.y : p.landed ? p.gy : p.cy;
    if (x === undefined || !inView(x, y, 4)) continue;
    const a = p.kind === 'ember' ? Math.min(1, (1 - u) * 2) * .6 : p.landed ? Math.max(0, 1 - (p.t - .26) / (p.life - .26)) * .5 : .7;
    ctx.fillStyle = `rgba(255,170,80,${a.toFixed(3)})`; ctx.fillRect(q(x), q(y), 1, 1);
    ctx.fillStyle = `rgba(255,130,50,${(a * .35).toFixed(3)})`; ctx.fillRect(q(x) - 1, q(y), 3, 1); ctx.fillRect(q(x), q(y) - 1, 1, 3);
  }
  const m = mm();                                     // a slug's trail glints in the dark, here and there
  if (m && m.slime) for (const p of m.slime) {
    const a = G.t - p.t, w = (p.n * 13.7 + G.t * .9) % 1;
    if (w > .09 || !inView(p.x, p.y, 6) || a > GL_SLIME - 1) continue;
    const k = Math.sin(w / .09 * Math.PI) * Math.min(1, (GL_SLIME - a) / 2);
    ctx.fillStyle = `rgba(226,214,255,${(.75 * k).toFixed(3)})`;
    ctx.fillRect(q(p.x), q(p.y - 1), 1, 1);
    if (k > .6) { ctx.globalAlpha = .5; ctx.fillRect(q(p.x) - 1, q(p.y - 1), 3, 1); ctx.fillRect(q(p.x), q(p.y - 2), 1, 3); ctx.globalAlpha = 1; }
  }
  ctx.restore();
};
// she blinks for a moment after a bump
const _drawWitchGL = drawWitch;
drawWitch = function () {
  const blink = mm() && !GL.faint && G.t < GL.safeUntil && Math.floor((GL.safeUntil - G.t) * 12) % 2;
  if (blink) ctx.globalAlpha = .35;
  if (GL.faint) {                                     // she wobbles, then topples over onto her side (a square quarter turn: crisp pixels)
    const k = Math.min(1, (G.t - GL.faint.t) / .25), e = glToppled();
    ctx.save(); ctx.translate(q(witch.x), q(witch.y));
    if (e > 0) ctx.rotate(GL.faint.side * Math.PI / 2 * e);
    else { ctx.scale(1 + .06 * k, 1 - .1 * k); ctx.rotate(Math.sin((G.t - GL.faint.t) * 7) * .07 * k); }
    ctx.translate(-q(witch.x), -q(witch.y));
    _drawWitchGL(); ctx.restore();
  } else _drawWitchGL();
  ctx.globalAlpha = 1;
};
// when she faints, the pups hurry round to her feet, out from under where she's toppling
function glFaintSpot(n) {
  const s = GL.faint.side;
  for (const [ox, oy] of n ? [[-12, 18], [-32, 8], [-6, 26]] : [[-21, 3], [-16, 11], [-28, 0]]) {
    const x = witch.x + ox * s, y = witch.y + oy;
    if (free(x, y) && free(x - 5, y) && free(x + 5, y)) return [x, y];
  }
  return null;
}
const _pupGoalGL = pupGoal;
pupGoal = function () { return (GL.faint && mm() && glFaintSpot(0)) || _pupGoalGL(); };
const _tagGoalGL = tagGoal;
tagGoal = function () { return (GL.faint && mm() && glFaintSpot(1)) || _tagGoalGL(); };
// a press that starts on a gloomy critter is a sweep, and holding it keeps her sweeping
const _stickDownGL = stickDown;
stickDown = function (e, wx, wy) {
  const c = mm() && roamFree() && !GL.faint ? glCritAt(wx, wy) : null;
  if (c) { GL.hold = {id: e.pointerId, c}; glTarget(c, 1); return true; }
  return _stickDownGL(e, wx, wy);
};
const glLetGo = e => { if (GL.hold && GL.hold.id === e.pointerId) GL.hold = null; };
stage.addEventListener('pointerup', glLetGo);
stage.addEventListener('pointercancel', glLetGo);
// Hazel's bench mends every heart
const _mnThingGL = mnThing;
mnThing = function (t) {
  _mnThingGL(t);
  if (t.id !== 'bench') return;
  const f = witch.arrive;
  witch.arrive = () => {
    if (f) f();
    if (glHp() < glMax()) {
      mineS().hp = glMax(); persist();
      setTimeoutGame(() => { mnFX('mend', {}); bubble('A sit on Hazel’s bench. Down here it’s quiet as snow, and your hearts are all mended.', witch.x, witch.y - 60, 3.4); }, .3);
    }
  };
};
// hearts full each time she climbs down from the cave mouth
const _zoneEnteredGL = zoneEntered;
zoneEntered = function (id) {
  if (id === 'mine' && GL.lastZone !== 'mine') { mineS().hp = glMax(); GL.saidLow = false; persist(); }
  if (id !== 'mine') witch.slow = 1;
  if (id === 'mine') {                                // a critter that sat on the walk grid's edge moves onto open floor
    for (const c of glCrits()) if (!free(c.x, c.y)) { const p = nearestFree(c.x, c.y); if (p) [c.x, c.y] = p; }
  } else GL.fx = [];
  GL.lastZone = id;
  _zoneEnteredGL(id);
};
// eating from the bag, down the mine
const _itemDetailGL = itemDetail;
itemDetail = function (item) {
  const html = _itemDetailGL(item);
  if (!mm() || !glEats(item) || !has(item)) return html;
  const btn = `<button class="btn sm" data-eat="${item}">Eat one · mends ${glHalves(glEats(item))}</button>`;
  return /<p class="acts">/.test(html) ? html.replace('<p class="acts">', `<p class="acts">${btn} `) : html.replace(/<\/div><\/div>$/, `<p class="acts">${btn}</p></div></div>`);
};
const _openBagGL = openBag;
openBag = function (sel) {
  _openBagGL(sel);
  const b = $('#sheet-body') && $('#sheet-body').querySelector('.detail [data-eat]');
  if (b) b.addEventListener('click', e => { e.stopPropagation(); glEat(b.dataset.eat, false); });
};
$('#hearts').addEventListener('click', e => { e.stopPropagation(); if (GL.faint || G.busy) return; sheetOpen() === 'snack' ? closeSheet() : glSnack(); });
window.EB = window.EB || {};
window.EB.gloom = {GL, crits: glCrits, hp: glHp, bump: glBump, eat: glEat, snack: glSnack, faint: glFaint,
                   tap: c => glTarget(c, 1), strike: glStrike};
