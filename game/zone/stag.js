'use strict';
// The white stag: the valley's oldest friend, and the last of Hazel's. Once the owl
// and the red panda are home, Hazel's dormouse tells her the story: above the Old
// Oak in Whisperwood two stones with stars carved on them stand either side of a
// deer path, and a silver mist hangs in it that never lifts, except on a clear
// night, for someone every animal trusts. Past it is the Moonlit Glade. Every year
// Hazel wove the stag a starlight wreath (star lilies, moonblooms, sunflowers).
// So: three hearts from every friend at the ranch, a starlight wreath, a clear night.
// The mist parts, and in the glade he waits across the moon pool, in a ring of six
// star stones. The game: stars light on the stones in turn, and she taps them back
// in the same order: three, then four, then five. Each round he steps closer, and
// two of her friends from the ranch come to watch. A miss shows it again, slower
// (and after two, with numbers). Then he walks to her across the water, bows his
// head for the wreath, and from then on he comes to the ranch on clear nights, to
// stand by the Everbloom. The glade stays open.
// save.stag: {legend}. Loaded after owl.js; shares the page's globals.

// ------------------------------------------------------------------ the art: a sheet of his own (tools/art/world/stag.py)
const STAG_ = {rects: null, sheet: -1, home: -1, scene: null, watch: [], lit: [], motes: [], part: -9, card: false};
Promise.all([loadImage('wild/stag.png'), fetch('wild/stag.json').then(r => r.json())])
  .then(([i, j]) => { STAG_.rects = j; STAG_.sheet = SHEETS.push(i) - 1; stagInit(); })
  .catch(e => console.error(e));
function stagArt(zone) {
  if (!STAG_.rects || !zone) return false;
  if (!zone.sprites.stag_open) for (const [n, r] of Object.entries(STAG_.rects)) zone.sprites[n] = r.concat(STAG_.sheet);
  return true;
}
// the ranch friends' own faces, borrowed for the glade so they can come and watch
const WATCH_LOOK = {fox: 'fox', bunny: 'bunny', hedgehog: 'hog', redpanda: 'panda', fawn: 'fawn', owl: 'owl', otter: 'otter'};
function watchArt() {
  const zg = zones.moonglade, zh = zones.home;
  if (!zg || !zh) return;
  for (const look of Object.values(WATCH_LOOK)) for (const m of ['open', 'joy', 'closed']) {
    const n = `${look}_${m}`, r = zh.Z.sprites[n];
    if (!r || zg.Z.sprites[n]) continue;
    if (r[4] === undefined && STAG_.home < 0) STAG_.home = SHEETS.push(zh.atlas) - 1;
    zg.Z.sprites[n] = r[4] === undefined ? r.slice(0, 4).concat(STAG_.home) : r.slice();
  }
}

delete ANIMALS.stag.soon;
ANIMALS.stag.where = 'the Moonlit Glade, on a clear night';
COST.stag = ['wreath', 1];
RESCUE_MEET.stag = 'Hazel’s dormouse, in the Everbloom, has a story to tell you. Tap him and say hello.';
// the six digits the numbers need, once it's showing them (owl.js has 1 to 3)
GLYPH[4] = ['x.x', 'x.x', 'xxx', '..x', '..x'];
GLYPH[5] = ['xxx', 'x..', 'xx.', '..x', 'xx.'];

const STAG_FRIENDS = ['fox', 'bunny', 'hedgehog', 'fawn', 'owl', 'redpanda', 'otter'];
const stagS = () => save.stag || (save.stag = {legend: false});
const stagHere = () => !!save && rescued('owl') && rescued('redpanda') && !rescued('stag');
const stagFriends = () => STAG_FRIENDS.filter(k => rescued(k));
const shyOnes = () => stagFriends().filter(k => heartsOfTrust(trustOf(k).pts) < 3);
const clearNight = () => night() && weatherNow() === 'sunny';
// He doesn't make her wait for ever: once she's ready (the story heard, every friend's
// trust won), after two nights any dry night will do, and after four, any night at all.
const SKY_IS = {sunny: 'clear', cloudy: 'cloudy', rain: 'raining', storm: 'stormy', fog: 'foggy', snow: 'snowing'};
const nightNum = () => { const d = new Date(clockNow() - 6 * 3600e3); return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const stagReady = () => stagHere() && stagS().legend && !shyOnes().length;
const waited = () => stagS().ready == null ? 0 : nightNum() - stagS().ready;
function stagSky() {
  if (!night()) return false;
  const w = weatherNow(), n = waited();
  return w === 'sunny' || (n >= 2 && !['rain', 'storm', 'snow'].includes(w)) || n >= 4;
}
// he's awake and waiting: everything she needs, but the wreath
const stagAwake = () => stagReady() && stagSky();
const veilOpen = () => !!save && (rescued('stag') || stagAwake());
// where he is: across the pool on his moss bed, and a step nearer each round
const STAG_STEPS = [[130, 132], [130, 160], [130, 188], [130, 214]];
const STAG_END = [155, 314];                    // over the water, to stand by her
const STAG_HOME = [452, 494];                   // at the ranch on clear nights, by the Everbloom
// tonight's weather, whatever the time now
function tonightWx() {
  if (wxFixed) return wxFixed;
  const d = new Date(clockNow());
  if (d.getHours() >= 5) d.setHours(21, 0, 0, 0);
  return weatherOf(spellOf(d.getTime()));
}

function stagInit() {
  const g = zones.moonglade;
  if (g) {
    g.Z.rescues = g.Z.rescues || {};
    g.Z.rescues.stag = g.Z.rescues.stag || {at: STAG_STEPS[0], stand: g.Z.stand, r: 18, face: 'up'};
    stagArt(g.Z);
    watchArt();
  }
  if (zones.home) stagArt(zones.home.Z);
}

// ------------------------------------------------------------------ the mist on the deer path
// It parts while he's waiting (and for good once he's home): its cells open and
// the way through to the glade is there. It never shuts on her while she's in it.
function veilSync() {
  const zs = zones.whisperwood, V = zs && zs.Z.veil;
  if (!V) return;
  if (stagS().ready == null && stagReady()) { stagS().ready = nightNum(); persist(); }
  const open = veilOpen();
  if (zs.veilOpen === open) return;
  if (!open && G.zone === 'whisperwood' && witch.x > V.box[0] - 4 && witch.x < V.box[2] + 4 && witch.y < V.box[3] + 6) return;
  const was = zs.veilOpen;
  zs.veilOpen = open;
  for (const i of V.cells) zs.solid[i] = open ? 0 : 1;
  zs.Z.exits = zs.Z.exits.filter(e => e.to !== 'moonglade');
  if (open) zs.Z.exits.push(V.exit);
  if (was !== undefined && open) STAG_.part = G.t;
  else STAG_.part = open ? G.t - 9 : -9;
  if (G.zone === 'whisperwood') { stonesText(); areaHint(); }
}
const _exitTickStag = exitTick;
exitTick = function () { if (save && !G.intro) veilSync(); _exitTickStag(); };
function stonesText() {
  const s = zones.whisperwood && zones.whisperwood.Z.spots.find(s => s.id === 'moonstones');
  if (!s) return;
  const S = save.stag || {}, shy = stagHere() ? shyOnes() : [];
  s.text = rescued('stag') ? 'The star stones, either side of the deer path to the Moonlit Glade. The mist has gone for good.'
    : veilOpen() ? (weatherNow() === 'sunny' ? 'The mist has parted! The stars on the stones are glowing, and the deer path shines silver. Go on through.'
      : 'The clouds have opened over the deer path, just for tonight, and the mist has parted! Go on through.')
    : stagHere() && !S.legend && dmOf().name ? `Two old stones with a star carved on each, and a cold silver mist between them, thick as a curtain. ${dmName()} might know about them.`
    : !stagHere() || !S.legend ? 'Two old stones with a star carved on each, either side of a deer path. A cold silver mist hangs in it, thick as a curtain.'
    : shy.length ? `The mist doesn’t stir. Not every friend trusts you yet: ${listAnd(shy.map(k => 'the ' + lc(friendName(k))))} ${shy.length > 1 ? 'still need' : 'still needs'} three hearts.`
    : !night() ? 'Cold silver mist, thick as a curtain. It only parts on a clear night.'
    : `The mist is as thick as ever. Not tonight: it has to be a clear night, and it’s ${SKY_IS[weatherNow()]}. He won’t make you wait long.`;
}
// a tap on the stones before she's heard the story: Hazel's own note, if the dormouse is still asleep
const _lookAtStag = lookAt;
lookAt = function (s) {
  if (s.id === 'moonstones' && save) {
    stonesText();
    if (stagHere() && !stagS().legend && !dmOf().name) {
      witch.dir = 'up';
      stagS().legend = true; persist();
      say('A note in Hazel’s recipe book: “The star stones. On a clear night they part for one every animal trusts. Bring him a starlight wreath.”', 5);
      tracked('stag', 'Three hearts from every friend at the ranch, a starlight wreath, and a clear night.');
      return;
    }
  }
  _lookAtStag(s);
};

// ------------------------------------------------------------------ the story, from Hazel's dormouse
const _dmTalkStag = dmTalk;
dmTalk = function () {
  if (stagHere() && !stagS().legend && dmOf().name && !(bloomOf().shown === 5 && !bloomOf().letter)) { stagLegend(); return; }
  _dmTalkStag();
};
function stagLegend() {
  const next = (face, line, label, on) => dmCard({face, line, intro: true, btns: [{label, on}]});
  const shy = shyOnes(), need = shy.length ? ` Right now ${listAnd(shy.map(k => 'the ' + lc(friendName(k))))} ${shy.length > 1 ? 'need' : 'needs'} a few more cuddles.` : ' And every one of them already adores you.';
  next('open', 'Oh, sit with me a moment. There’s one more friend I should tell you about. The oldest one of all.', 'Go on', () =>
    next('talk', 'Above the Old Oak in Whisperwood there are two stones with stars carved on them, and a deer path between, full of silver mist. It never lifts.', 'Never?', () =>
      next('open', 'Well. Hardly ever. Hazel said it parts on a clear night, for someone every animal trusts. Past it is the Moonlit Glade. And the white stag.', 'A white stag?', () =>
        next('joy', 'White as frost, with little stars on his antlers! Every year Hazel wove him a starlight wreath, from star lilies, moonblooms and sunflowers.', 'And then?', () =>
          next('talk', `So: three hearts from every friend at the ranch, a starlight wreath, and a clear night.${need}`, 'I’ll find him', () => {
            stagS().legend = true; persist();
            dmClose();
            tracked('stag', 'Three hearts from every friend at the ranch, a starlight wreath, and a clear night.');
          })))));
}

// ------------------------------------------------------------------ in the glade: tapping him, or a stone
function stoneAt(x, y, r = 13) {
  let best = -1, bd = r;
  (Z.stones || []).forEach(([sx, sy], i) => { const d = Math.hypot(x - sx, y - (sy - 6)); if (d < bd) { bd = d; best = i; } });
  return best;
}
function stagTap(x, y) {
  if (Z.id !== 'moonglade' || !save || MG || STAG_.scene) return false;
  const [sx, sy] = stagHome(), onHim = Math.hypot(x - sx, y - (sy - 16)) < 18;
  if (rescued('stag')) {
    if (!onHim || stagAtRanch()) return false;
    const [fx, fy] = nearestFree(sx, sy + 16) || [sx, sy + 16];
    walkTo(fx, fy, () => { witch.dir = 'up'; setTimeoutGame(() => say(oneOf(STAG_PATS), 3.2), .2); });
    return true;
  }
  if (!onHim && stoneAt(x, y) < 0) return false;
  const st = Z.stand;
  walkTo(st[0], st[1], () => { witch.dir = 'up'; setTimeoutGame(stagApproach, .2); });
  return true;
}
const _wildTapStag = wildTap;
wildTap = function (x, y) { return stagTap(x, y) || ranchStagTap(x, y) || _wildTapStag(x, y); };
function stagApproach() {
  if (G.busy || MG || !stagHere() || Z.id !== 'moonglade') return;
  if (!stagAwake()) {
    say(!night() ? 'He’s asleep on his bed of moss, white as frost. He wakes on clear nights.'
      : 'He’s watching you, very still. Not tonight…', 3.4);
    return;
  }
  if (!afford('stag')) { say('He’s watching you across the pool, ears up, waiting… Hazel always brought him a starlight wreath.', 3.8); return; }
  pay('stag');
  stagGame();
}

// ------------------------------------------------------------------ the game: the stars on the stones
const STAG_LENS = [3, 4, 5];
const STAG_WATCH_AT = [5, 4, 0, 3, 1, 2];       // which stone each friend sits by, as they come: the far ones first
function stagSeq(n) {
  const out = [];
  while (out.length < n) { const i = Math.floor(rand() * 6); if (i !== out[out.length - 1]) out.push(i); }
  return out;
}
function stagGame() {
  hideToast();
  G.camFocus = [Z.pool[0], 222];
  STAG_.watch = []; STAG_.lit = [];
  mgStart({k: 'stag', need: 3, how: 'Watch the stars light on the stones, then tap the stones in the same order.',
    phase: 'wait', ph0: G.t, waitFor: 2.4, seq: stagSeq(3), shown: 0, pos: 0, slow: 0, misses: 0, last: 0,
    pos2: STAG_STEPS[0].slice(), walk: null,
    on() { return this.slow ? .85 : .6; },
    gap() { return this.slow ? .5 : .28; },
    show() { this.phase = 'show'; this.ph0 = G.t; this.shown = 0; },
    tick() {
      const k = G.t - this.ph0;
      if (this.walk) {                                                  // a step nearer
        const w = this.walk, f = Math.min(1, (G.t - w.t) / w.d);
        this.pos2 = [w.a[0] + (w.b[0] - w.a[0]) * ease(f), w.a[1] + (w.b[1] - w.a[1]) * ease(f)];
        if (f >= 1) this.walk = null;
      }
      if (this.phase === 'wait' && k > this.waitFor) this.show();
      else if (this.phase === 'show') {
        const step = this.on() + this.gap();
        while (this.shown < this.seq.length && k >= .2 + this.shown * step) {
          const i = this.seq[this.shown++];
          STAG_.lit.push({i, t: G.t, d: this.on(), n: this.misses > 1 ? this.shown : 0});
        }
        if (this.shown >= this.seq.length && k >= .2 + this.seq.length * step) { this.phase = 'answer'; this.ph0 = G.t; this.pos = 0; this.last = G.t; }
      } else if (this.phase === 'answer') {
        if (G.t - this.last > 9) { this.slow = 1; mgSay('Watch again… then tap the stones in the same order.', 2.6); this.phase = 'wait'; this.ph0 = G.t; this.waitFor = .6; }
      } else if (this.phase === 'huh' && k > 1.8) { this.phase = 'wait'; this.ph0 = G.t; this.waitFor = .3; }
      else if (this.phase === 'happy' && k > 3) {
        if (this.n >= this.need) { this.done(); return; }
        this.seq = stagSeq(STAG_LENS[this.n]); this.slow = 0; this.misses = 0;
        this.phase = 'wait'; this.ph0 = G.t; this.waitFor = .4;
      }
    },
    tap(x, y) {
      if (this.phase !== 'answer') { if (this.phase === 'show' || this.phase === 'wait') mgSay('Shh… watch the stones first.', 1.6); return; }
      const i = stoneAt(x, y, 16);
      if (i < 0) return;
      STAG_.lit.push({i, t: G.t, d: .45, mine: true});
      this.last = G.t;
      if (i !== this.seq[this.pos]) {
        this.phase = 'huh'; this.ph0 = G.t; this.misses++; this.slow = 1;
        MG.sayAt = 0;
        mgSay(this.misses > 1 ? 'Let’s count them: watch the numbers, and follow along.' : 'Not quite. He waits… watch again, a little slower.', 2.6);
        return;
      }
      if (++this.pos < this.seq.length) return;
      this.n++; mgHint(); this.phase = 'happy'; this.ph0 = G.t;
      const [sx, sy] = this.pos2;
      heartsAt(sx, sy - 40, this.n >= this.need ? 3 : 2);
      MG.sayAt = 0; mgSay(['He took a step closer!', 'Closer still… look who came to watch!', 'He’s right by the water!'][this.n - 1], 2);
      const fr = stagFriends(), from = STAG_.watch.length;
      fr.slice(from, from + (this.n >= this.need ? 9 : 2)).forEach((k, j) => {
        const i = STAG_WATCH_AT[(from + j) % 6], s = Z.stones[i], out = Math.sign(s[0] - Z.pool[0]);
        const want = i === 0 || i === 3 ? [s[0] - out * 3, s[1] + 14] : [s[0] + out * 15, s[1] + 4];
        STAG_.watch.push({k, at: nearestFree(...want) || want, t: G.t + .4 + j * .5, flip: out > 0});
      });
      setTimeoutGame(() => { if (mgOn('stag')) this.walk = {a: this.pos2.slice(), b: STAG_STEPS[this.n].slice(), t: G.t, d: 1.6}; }, .9);
    },
    done() { mgEnd(); stagFinale(this.pos2); },
    items(items, t) { stagDraw(items, t, this.pos2, this.walk ? 'walk' : this.phase === 'happy' ? 'joy' : 'open'); },
    abort() { G.busy = false; G.camFocus = null; STAG_.lit = []; },
  });
  say('He’s watching the stones… Watch closely.', 2.6);
}

// ------------------------------------------------------------------ the finale: across the water, and the wreath
function stagFinale(from) {
  const S = {k: 'finale', t0: G.t, pos: from.slice(), look: 'stag_open'}, at = (s, f) => setTimeoutGame(() => { if (STAG_.scene === S) f(); }, s);
  STAG_.scene = S; G.busy = true;
  const CROSS = 3.6;
  at(.3, () => say('He’s coming… across the water!', 2.4));
  at(.6, () => { S.walk = {a: from.slice(), b: STAG_END.slice(), t: G.t, d: CROSS}; });
  at(.6 + CROSS, () => {
    S.walk = null; S.pos = STAG_END.slice(); S.look = 'stag_open';
    witch.dir = 'side'; witch.flip = true;
    say('Hello, you. Hazel sent me… in a way. This is for you.', 3);
  });
  at(3.8 + CROSS, () => { S.hold = G.t; });
  at(4.8 + CROSS, () => { S.look = 'stag_bow'; });
  at(5.6 + CROSS, () => { S.fly = G.t; });
  at(6.5 + CROSS, () => {
    S.fly = 0; S.hold = 0; S.look = 'stag_wreath';
    for (let i = 0; i < 6; i++) fx.puffs.push({x: S.pos[0] - 8 + i * 3, y: S.pos[1] - 16 - (i % 2) * 3, t: G.t + i * .05, c: i % 2 ? '#fff3b0' : '#ffffff'});
    heartsAt(S.pos[0], S.pos[1] - 44, 3);
    S.cheer = G.t;
  });
  at(7.6 + CROSS, () => say('Oh… he’s beautiful.', 2.2));
  at(9.6 + CROSS, () => say('Will you come and visit us? On clear nights, by the Everbloom?', 3));
  at(11.4 + CROSS, () => { S.look = 'stag_bow'; });
  at(12.2 + CROSS, () => { S.look = 'stag_wreath'; heartsAt(witch.x, witch.y - 58, 2); heartsAt(S.pos[0], S.pos[1] - 44, 2); });
  at(13.6 + CROSS, () => {
    STAG_.scene = null; G.camFocus = null; STAG_.lit = [];
    STAG_.after = {pos: S.pos.slice()};
    rescue('stag');
  });
}
const _rescueStag = rescue;
rescue = function (animal) {
  _rescueStag(animal);
  if (animal !== 'stag') return;
  STAG_.card = true;
  $('#gift-title').textContent = 'The white stag will come home!';
  $('#gift-text').textContent = 'He bowed his head for Hazel’s wreath. On clear nights he’ll come to the ranch, and stand by the Everbloom.';
  $('#gift-list').innerHTML = `<div class="need">${img('moon', .75)}<div style="flex: 1">The Moonlit Glade stays open<small>The mist has gone for good. Come any time.</small></div></div>`;
};
$('#gift-ok').addEventListener('click', () => {
  if (!STAG_.card) return;
  STAG_.card = false;
  toast('Rescued: the white stag', 'Look for him by the Everbloom on clear nights.', 'a_stag');
  if (G.zone === 'moonglade') areaHint();
});

// ------------------------------------------------------------------ drawing him
const stagFrame = (look, t) => look === 'walk' ? (Math.floor(t * 6) % 2 ? 'stag_step1' : 'stag_step0') : look;
function stagDraw(items, t, [x, y], mood) {
  const blink = (t % 4.3) < .14;
  let look = mood === 'walk' ? 'walk' : mood === 'joy' ? 'stag_joy' : blink ? 'stag_closed' : 'stag_open';
  items.push([y, () => feet(stagFrame(look, t), x, y - (mood === 'walk' ? Math.round(Math.abs(Math.sin(t * 6 * Math.PI)) ) : 0))]);
}
// where he is when nothing's happening: on his bed, or at the ranch on a clear night
const stagAtRanch = () => rescued('stag') && clearNight();
function stagHome() { return STAG_.after ? STAG_.after.pos : STAG_STEPS[0]; }
function stagGladeItems(items, t) {
  if (!STAG_.rects) return;
  stagArt(Z); watchArt();
  // the friends who came to watch
  for (const w of STAG_.watch) {
    const k = G.t - w.t;
    if (k < 0) continue;
    const look = WATCH_LOOK[w.k], cheer = STAG_.scene && STAG_.scene.cheer && G.t - STAG_.scene.cheer < 2.4;
    const name = `${look}_${cheer || k < .8 ? 'joy' : (t + w.at[0]) % 3.9 < .14 ? 'closed' : 'open'}`;
    if (!Z.sprites[name]) continue;
    const hop = k < .8 ? Math.round(Math.abs(Math.sin(k * 8)) * 3) : cheer ? Math.round(Math.abs(Math.sin((G.t - STAG_.scene.cheer) * 9)) * 2) : 0;
    items.push([w.at[1], () => feetFlip(name, w.at[0], w.at[1] - hop, w.flip, Math.min(1, k / .5))]);
  }
  if (mgOn('stag')) { MG.items(items, t); return; }
  const S = STAG_.scene;
  if (S && S.k === 'finale') {
    if (S.walk) {
      const w = S.walk, f = Math.min(1, (G.t - w.t) / w.d);
      S.pos = [w.a[0] + (w.b[0] - w.a[0]) * f, w.a[1] + (w.b[1] - w.a[1]) * f];
      if (Z.water && waterKind(S.pos[0], S.pos[1] - 1) && (G.t - (S.ring || 0)) > .32) { S.ring = G.t; rings.push({x: S.pos[0] + (Math.floor(G.t * 3) % 2 ? 3 : -3), y: S.pos[1], t: G.t}); }
      items.push([S.pos[1], () => feet(stagFrame('walk', t), S.pos[0], S.pos[1])]);
    } else items.push([S.pos[1], () => feet(S.look, S.pos[0], S.pos[1])]);
    if (S.hold || S.fly) {
      const hand = [witch.x + 7, witch.y - 20], neck = [S.pos[0], S.pos[1] - 15];
      const p = S.fly ? arc(hand, neck, Math.min(1, (G.t - S.fly) / .9), 10) : hand;
      items.push([S.fly ? 9999 : witch.y + 1, () => giftIcon('wreath', p[0], p[1] + 6)]);
    }
    return;
  }
  if (stagAtRanch() && !STAG_.after) return;                          // out visiting (but not the night he's won)
  const [x, y] = stagHome(), blink = (t % 4.3) < .14;
  let look;
  if (rescued('stag')) look = !night() && (t % 9) < 3.2 ? 'stag_graze' : blink ? 'stag_wreath_closed' : 'stag_wreath';
  else if (!night()) look = 'stag_closed';
  else look = stagAwake() ? (blink ? 'stag_closed' : 'stag_open') : (t % 11) < 4 ? 'stag_graze' : 'stag_open';
  items.push([y, () => feet(look, x, y)]);
}
const waterKind = (x, y) => { const row = Z.water && Z.water[Math.floor(y / C)]; return row && row[Math.floor(x / C)] !== '.' && row[Math.floor(x / C)]; };
// at the ranch: by the Everbloom, wreath and all, on clear nights
function stagRanchItems(items, t) {
  if (!stagAtRanch() || !STAG_.rects) return;
  stagArt(Z);
  const [x, y] = STAG_HOME, blink = (t % 4.7) < .14;
  items.push([y, () => feet((t % 12) < 3.4 ? 'stag_graze' : blink ? 'stag_wreath_closed' : 'stag_wreath', x, y)]);
}
const STAG_PATS = ['He lowers his head so you can scratch between his antlers. The wreath is still blooming.',
  'He breathes out, slow and warm, right into your hair.', 'The stars on his antlers twinkle when he’s happy. They’re twinkling now.',
  'He rests his nose on your shoulder for a long moment. He smells of moonblooms.'];
function ranchStagTap(x, y) {
  if (Z.id !== 'home' || !stagAtRanch() || G.busy) return false;
  const [sx, sy] = STAG_HOME;
  if (Math.hypot(x - sx, y - (sy - 16)) > 18) return false;
  const [fx, fy] = nearestFree(sx + 21, sy + 4) || [sx + 21, sy + 4];
  walkTo(fx, fy, () => { witch.dir = 'side'; witch.flip = false; setTimeoutGame(() => { say(oneOf(STAG_PATS), 3.4); heartsAt(sx, sy - 44, 1); }, .2); });
  return true;
}
const _wildItemsStag = wildItems;
wildItems = function (items, t) {
  _wildItemsStag(items, t);
  if (!save) return;
  if (Z.id === 'moonglade') stagGladeItems(items, t);
  if (Z.id === 'whisperwood' && Z.veil) items.push([87, () => drawDeerMist(t)]);
  if (Z.id === 'home') stagRanchItems(items, t);
};

// ------------------------------------------------------------------ the light: drawn after the sky, so it glows in the dark
function glowAt(x, y, r, a, col) {
  if (!inView(x, y, r) || a <= 0) return;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalCompositeOperation = 'source-over';
}
// the star carved on a stone (the stone sprite's top left), shining
const STAR_PX = [[8, 4], [6, 5], [7, 5], [8, 5], [9, 5], [10, 5], [7, 6], [8, 6], [9, 6], [7, 7], [9, 7]];
function starShine(px, py, a, col = '255,206,110', ink = '#ffd768', core = '#fff8d8') {
  if (a <= 0) return;
  glowAt(px + 8.5, py + 5.5, 9, .34 * a, col);
  ctx.globalAlpha = Math.min(1, a);
  for (const [dx, dy] of STAR_PX) dot(px + dx, py + dy, ink);
  dot(px + 8, py + 5, core); dot(px + 8, py + 6, core);
  ctx.globalAlpha = 1;
}
const stoneProp = (prefix, i) => props.find(p => p.sprite === prefix + i);
// antler tips, in the sprite (21 x 39, stood on its feet), and a little moon in the pool
const ANTLER_TIPS = [[2, 0], [18, 0], [6, 1], [14, 1], [8, 4], [12, 4]];
function stagGlow(x, y, t, k = 1) {
  glowAt(x, y - 18, 30, .1 * k, '220,232,255');
  const i = Math.floor(t * 1.3) % 6, ph = (t * 1.3) % 1;
  if (ph < .6) drawSparkle(Math.round(x - 10) + ANTLER_TIPS[i][0], Math.round(y - 38) + ANTLER_TIPS[i][1], ph, true);
}
function gladeLight(t) {
  const dark = night(), k = dark ? 1 : .35;
  if (dark) glowAt(Z.pool[0] + 8, Z.pool[1] - 4, 34, .16, '230,236,255');      // the moon in the pool
  // the stones as they light: gold for his, pink for hers
  STAG_.lit = STAG_.lit.filter(l => G.t - l.t < l.d + .4);
  for (const l of STAG_.lit) {
    const p = stoneProp('stone', l.i), e = G.t - l.t;
    if (!p) continue;
    const a = e < .08 ? e / .08 : e < l.d ? 1 : 1 - (e - l.d) / .4;
    if (l.mine) starShine(p.x, p.y, a, '255,150,200', '#ff9fd0', '#fff0f7');
    else {
      starShine(p.x, p.y, a);
      if (e < .5) drawSparkle(p.x + 8, p.y - 4 - Math.round(e * 10), e, true);
    }
    if (l.n) glyphs(String(l.n), p.x + 8.5, p.y - 4, '#fff4cc', a);
  }
  // when he's waiting, the stones hum faintly
  if ((mgOn('stag') || STAG_.scene) && dark) for (let i = 0; i < 6; i++) { const p = stoneProp('stone', i); if (p) starShine(p.x, p.y, .3 + .1 * Math.sin(t * 2 + i), '190,206,255', '#c8d6ff', '#e8eeff'); }
  // him
  const S = STAG_.scene;
  if (S && S.pos) stagGlow(S.pos[0], S.pos[1], t);
  else if (mgOn('stag')) stagGlow(MG.pos2[0], MG.pos2[1], t);
  else if (!stagAtRanch() && (rescued('stag') || stagHere())) stagGlow(...stagHome(), t, k);
  if (mgOn('stag') && MG.phase === 'answer' && !MG.pos && (G.t % 1.2) < .8) drawSparkle(witch.x + 9, witch.y - 54, G.t, true);
  if (S && S.cheer && G.t - S.cheer < 3) for (let i = 0; i < 8; i++) {          // a swirl of fireflies round him
    const a = G.t * 1.6 + i * Math.PI / 4, r = 16 + 4 * Math.sin(G.t * 2 + i);
    glowAt(S.pos[0] + Math.cos(a) * r, S.pos[1] - 18 + Math.sin(a) * r * .6, 4, .6, '255,250,190');
  }
}
// The mist in the deer path: a soft curtain between the star stones, drawn in among
// the trees so she stands in front of it. Parted, it drifts aside and fades; once
// he's home it's gone for good.
function drawDeerMist(t) {
  const V = Z.veil, zs = zones.whisperwood;
  if (!V || rescued('stag') || !inView(69, 44, 60)) return;
  const k = zs.veilOpen ? Math.min(1, (G.t - STAG_.part) / 2.6) : 0;
  if (k >= 1) return;
  for (let i = 0; i < 26; i++) {
    const row = Math.floor(i / 2), side = i % 2 ? 1 : -1, low = row >= 10;    // between the stones it's narrower
    const y = 8 + row * 6.2 + Math.sin(t * .41 + i * 1.3) * 1.2;
    const x = 69 + side * ((low ? 3.5 : 4.5) + Math.sin(t * .27 + i * 1.7) * 1.5) + side * ease(k) * 20;
    const r = low ? 7 : 8.5 + (row % 2), sx = low ? 1.05 : 1.3, a = (low ? .4 : .3) * (1 - k);
    ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(232,238,255,${a})`); g.addColorStop(.5, `rgba(232,238,255,${a * .6})`); g.addColorStop(1, 'rgba(232,238,255,0)');
    ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
}
// parted: the stars on the stones alight, and silver motes rising up the path
function mistLight(t) {
  const zs = zones.whisperwood;
  if (!zs.veilOpen || !inView(69, 44, 60)) return;
  const k = Math.min(1, (G.t - STAG_.part) / 2.6), dark = night();
  for (let i = 0; i < 2; i++) {
    const p = stoneProp('moonstone', i);
    if (p) starShine(p.x, p.y, (dark ? 1 : .6) * k * (.85 + .15 * Math.sin(t * 2 + i)));
  }
  if (!dark) return;
  glowAt(69, 44, 24, .1 * k, '210,224,255');
  if (rand() < G.dt * 5) STAG_.motes.push({x: 69 + (rand() - .5) * 14, y: 80, t: G.t});
  STAG_.motes = STAG_.motes.filter(m => G.t - m.t < 2.6);
  for (const m of STAG_.motes) {
    const e = G.t - m.t, a = e < .4 ? e / .4 : 1 - (e - .4) / 2.2;
    ctx.globalAlpha = Math.max(0, a) * k;
    dot(m.x + Math.sin(e * 3 + m.x) * 2, m.y - e * 24, '#f4f8ff');
    ctx.globalAlpha = 1;
  }
}
const _drawHeartsStag = drawHearts;
drawHearts = function (t) {
  _drawHeartsStag(t);
  if (!save || !STAG_.rects) return;
  if (Z.id === 'whisperwood') mistLight(t);
  if (Z.id === 'moonglade') gladeLight(t);
  if (Z.id === 'home' && stagAtRanch()) stagGlow(...STAG_HOME, t);
};
// moonlight: the night is never so dark in the glade
const _skyNowStag = skyNow;
skyNow = function () {
  const s = _skyNowStag();
  return Z && Z.id === 'moonglade' && !G.sky ? {n: s.n * .62, warm: s.warm * .4} : s;
};

// ------------------------------------------------------------------ the pups keep back while he's near
const stagPark = () => Z.id === 'moonglade' && (mgOn('stag') || STAG_.scene) && witch.still >= .45;
const _pupGoalStag = pupGoal;
pupGoal = function () { return (stagPark() && parkAt([[-14, 14], [-20, 8], [-8, 18]])) || _pupGoalStag(); };
const _tagGoalStag = tagGoal;
tagGoal = function () {
  if (!stagPark()) return _tagGoalStag();
  const a = pup.mode === 'follow' ? pupGoal() : [pup.x, pup.y];
  return parkAt([[12, 16], [0, 20], [-24, 18]], a) || _tagGoalStag();
};

// ------------------------------------------------------------------ arriving
const _wildEnteredStag = wildEntered;
wildEntered = function (id) {
  _wildEnteredStag(id);
  stagInit();
  if (id === 'whisperwood') {
    veilSync(); stonesText();
    if (veilOpen() && !rescued('stag') && !save.tut.veilSeen) {
      save.tut.veilSeen = 1; persist();
      setTimeoutGame(() => toast('Whisperwood, by starlight', 'Up above the Old Oak, the silver mist between the star stones is parting…', 'a_stag'), 3);
    }
  }
  if (id === 'moonglade') {
    STAG_.watch = []; STAG_.lit = []; STAG_.after = null;
    if (stagAwake() && !save.tut.gladeSeen) {
      save.tut.gladeSeen = 1; persist();
      setTimeoutGame(() => toast('The Moonlit Glade', 'He’s real! When you’re ready, tap a star stone, or him.', 'a_stag'), 3);
    }
  }
};
const _hintForStag = hintFor;
hintFor = function () {
  if (Z.id === 'moonglade' && !MG && !STAG_.scene) {
    if (rescued('stag')) return [stagAtRanch() && !STAG_.after ? 'His bed of moss is empty.<br>He’s at the ranch tonight.' : 'The white stag is home<br>in his glade.', false];
    if (stagAwake()) return [afford('stag') ? 'Tap a star stone<br>when you’re ready.' : 'He’s waiting for<br>a starlight wreath.', true];
  }
  if (Z.id === 'whisperwood' && veilOpen() && !rescued('stag')) return ['The mist has parted<br>above the Old Oak.', true];
  return _hintForStag();
};

// ------------------------------------------------------------------ the journal, Up next, the dormouse's tips
HOME_LINE.stag = 'In his Moonlit Glade. On clear nights he comes to stand by the Everbloom.';
RESCUE_LINE.stag = () => {
  if (!stagS().legend) return 'Hazel’s dormouse knows a story about the last friend.';
  const need = [], shy = shyOnes();
  if (!afford('stag')) need.push('a starlight wreath');
  if (shy.length) need.push(`three hearts from ${listAnd(shy.map(k => 'the ' + lc(friendName(k))))}`);
  if (need.length) return `Past the star stones above the Old Oak, on a clear night. Still to do: ${need.join(', and ')}.`;
  return stagSky() ? 'The mist has parted! Go to the star stones above the Old Oak.' : 'All ready. Wait for a clear night, then go to the star stones above the Old Oak.';
};
const STONES_AT = [69, 76];
function stagIdea() {
  const S = stagS(), dm = dmOf();
  if (!S.legend) {
    if (dm.name && dm.awake) {
      const H = dmHome();
      return {key: 'stag:legend', icon: 'dm_open', text: `${dmName()} has a story for you`, zone: 'home', at: [H.x, H.base],
        plain: 'Tap Hazel’s dormouse in the Everbloom and say hello. He remembers one more friend: the oldest one.'};
    }
    return {key: 'stag:stones', icon: 'paw', text: 'Look at the star stones above the Old Oak', zone: 'whisperwood', at: STONES_AT,
      plain: 'Two old stones in the top corner of Whisperwood, with mist between them. Tap them.'};
  }
  if (!afford('stag')) return lureIdea(LURES.find(l => l.animal === 'stag'), 'stag');
  const shy = shyOnes();
  if (shy.length) {
    const k = shy[0], n = heartsOfTrust(trustOf(k).pts);
    return {key: 'stag:trust:' + k, icon: friendIcon(k), text: `Win the ${lc(friendName(k))}’s trust: ${n} of 3 hearts`, zone: 'home', at: nxWhere(k),
      plain: `The mist only parts for someone every friend trusts. Still short of three hearts: ${listAnd(shy.map(k => 'the ' + lc(friendName(k))))}. A cuddle and a favourite treat every day.`};
  }
  if (G.zone === 'moonglade' && stagAwake()) return {key: 'stag:play', icon: 'a_stag', text: 'Tap a star stone', zone: 'moonglade', at: Z.stand,
    plain: 'Watch the stars light on the stones, then tap them in the same order.'};
  if (stagSky()) return {key: 'stag:go', icon: 'a_stag', text: 'Go through the mist to the Moonlit Glade', zone: 'whisperwood', at: [STONES_AT[0], 40],
    plain: `${weatherNow() === 'sunny' ? 'It’s a clear night' : 'The clouds have opened, just for tonight'}, and the mist between the star stones has parted. Take the starlight wreath.`};
  const clear = tonightWx() === 'sunny';
  return {key: 'stag:wait', icon: 'moon', text: night() ? 'Wait for a clear night' : clear ? 'Tonight looks clear!' : 'Wait for a clear night', zone: 'whisperwood', at: STONES_AT,
    plain: night() ? `Not tonight: it’s ${SKY_IS[weatherNow()]}. Sleep, and try another night. He won’t make you wait long.`
      : clear ? 'After dark, go to the star stones above the Old Oak. To skip ahead to evening, nap in your bed in the cabin.'
      : 'Tonight won’t be clear. Tap the clock for the forecast, and go on a clear night.'};
}
const _rescueIdeaStag = rescueIdea;
rescueIdea = function () {
  if (save.rescued.includes('fox') && SPINE.filter(k => !ANIMALS[k].soon).find(k => !rescued(k)) === 'stag' && stagHere()) return stagIdea();
  return _rescueIdeaStag();
};
const _dmRescueTipStag = dmRescueTip;
dmRescueTip = function () {
  const k = SPINE.filter(k => !ANIMALS[k].soon).find(k => !rescued(k));
  if (k !== 'stag' || !stagHere()) return _dmRescueTipStag();
  if (!stagS().legend) return {text: 'There’s one more friend. The oldest. Ask me about him!'};
  if (!afford('stag')) return _dmRescueTipStag();
  const shy = shyOnes();
  if (shy.length) return {text: `The mist won’t part till every friend trusts you. Give ${listAnd(shy.map(k => 'the ' + lc(friendName(k))))} a few more cuddles.`, at: nxWhere(shy[0])};
  return {text: stagSky() ? 'The mist will be parting right now. Go, go!' : 'Everything’s ready. Wait for a clear night, then up past the Old Oak you go.'};
};

// ------------------------------------------------------------------ news of him
MAIL.stag = {from: 'Nora', icon: 'seed_starlily', after: () => rescued('stag'),
  text: 'Nora here. Bram swears he saw a white stag standing by your tree last night, in the starlight, wearing flowers. Bram doesn’t make things up. He hasn’t the patience.\n\n' +
        'Hazel used to tell me about him when I was small. I thought it was a bedtime story. I’m so glad it wasn’t.',
  ps: 'P.S. Star lily seeds, for next year’s wreath.',
  gifts: {seed_starlily: 2}};
ALEC_NEWS.stag = '“There was a white deer by the tree last night. Antlers like starlight. I just stood there in my socks. Tell me you saw it too.”';
