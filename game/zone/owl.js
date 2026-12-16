'use strict';
// The owl: a little tawny owlet at the foot of the Old Oak in Whisperwood, one
// wing hanging limp. It fell from the hollow and can't fly back up. It's there
// once the fawn is home: asleep among the roots by day, awake and frightened at
// night. Nora the vet gives her a wing salve ("dab it on, wrap it snug, three
// nights, and no fuss"), and a moon tea settles it. Then three nights of care,
// each won by hooting back: it hoots, and she taps the same number of times. Get
// it wrong and it tilts its head and says it again, slower, while she counts
// along. Night one, it drinks the tea and she wraps the wing; night two, it's
// stronger and hops right up to her; night three the bandage comes off, it flies
// a loop over the oak and lands by her feet, and comes home to the nest box at
// the ranch: asleep in the hole by day, up on the roof at night, hooting. At two
// hearts it leaves a soft feather each morning; at three it keeps watch over the
// garden at night, so moonblooms and star lilies grow faster.
// save.owl: {salve, nights, last}. Loaded after mail.js; shares the page's globals.

// ------------------------------------------------------------------ the art: a sheet of its own (tools/art/world/owl.py)
const OWL_ = {rects: null, sheet: -1, scene: null, calls: 0, callAt: 9};
Promise.all([loadImage('wild/owl.png'), fetch('wild/owl.json').then(r => r.json())])
  .then(([i, j]) => { OWL_.rects = j; OWL_.sheet = SHEETS.push(i) - 1; owlInit(); })
  .catch(e => console.error(e));
function owlArt(zone) {
  if (!OWL_.rects || !zone) return false;
  if (!zone.sprites.owl_open) for (const [n, r] of Object.entries(OWL_.rects)) zone.sprites[n] = r.concat(OWL_.sheet);
  return true;
}

// at the foot of the Old Oak, among the roots on its sunny side; where she kneels to it
const OWL_AT = [84, 276], OWL_STAND = [112, 284];
// over the oak's crown: the loop it flies when its wing is mended
const OWL_LOOP = [66, 214, 40, 20];
// at the ranch: up on the nest box's roof (night), its face in the hole (day)
const OWL_ROOF = [548, 421], OWL_HOLE = [546, 432], OWL_HOME = [548, 430];

delete ANIMALS.owl.soon;
ANIMALS.owl.where = 'Whisperwood, by the Old Oak at night';
COST.owl = ['moontea', 1];
ITEMS.salve = {name: 'Wing salve', plural: 'Wing salve', kind: 'keep', icon: 'salve',
  note: 'Nora the vet made it for the owl’s hurt wing. A dab each night, and wrap it snug. There’s enough left for other wings, one day.'};
RESCUE_MEET.owl = 'Something small is hooting by the Old Oak, in the top corner of Whisperwood. Go at night, when it’s awake.';

const owlS = () => save.owl || (save.owl = {salve: false, nights: 0, last: ''});
// one key per night, evening to morning (night is 6 pm to 6 am)
const nightKey = () => new Date(clockNow() - 6 * 3600e3).toDateString();
const owlHere = () => !!save && rescued('fawn') && !rescued('owl');
const owlTonight = () => owlS().last === nightKey();               // she's already been tonight
const hasSalve = () => owlS().salve || has('salve');

function owlInit() {
  const ww = zones.whisperwood, home = zones.home;
  if (ww) {
    ww.Z.rescues = ww.Z.rescues || {};
    ww.Z.rescues.owl = ww.Z.rescues.owl || {at: OWL_AT, stand: OWL_STAND, r: 16, face: 'left'};
    owlArt(ww.Z);
  }
  if (home) { home.Z.homes = home.Z.homes || {}; home.Z.homes.owl = OWL_HOME; owlArt(home.Z); }
}

// ------------------------------------------------------------------ "hoo", in little pixel letters
const GLYPH = {
  h: ['x..', 'x..', 'xx.', 'x.x', 'x.x'],
  o: ['...', '...', '.x.', 'x.x', '.x.'],
  '?': ['xx.', '..x', '.x.', '...', '.x.'],
  1: ['.x.', 'xx.', '.x.', '.x.', 'xxx'],
  2: ['xx.', '..x', '.x.', 'x..', 'xxx'],
  3: ['xx.', '..x', '.x.', '..x', 'xx.'],
  z: ['xxx', '..x', '.x.', 'x..', 'xxx'],
};
// a word centred on x, its bottom on y, with a soft shadow so it shows on any ground
function glyphs(word, x, y, col, alpha = 1) {
  const w = word.length * 4 - 1, x0 = Math.round(x - w / 2), y0 = Math.round(y) - 4;
  ctx.globalAlpha = alpha;
  for (const [pass, c] of [[1, 'rgba(40,30,50,.55)'], [0, col]]) {
    [...word].forEach((ch, i) => (GLYPH[ch] || []).forEach((row, yy) => [...row].forEach((p, xx) => {
      if (p === 'x') dot(x0 + i * 4 + xx + pass, y0 + yy + pass, c);
    })));
  }
  ctx.globalAlpha = 1;
}
// a "hoo" floating up and fading; n: a count shown under it, while she counts along
function hooPuff(p, x, y, col) {
  const k = (G.t - p.t) / 1.3;
  if (k < 0 || k > 1) return;
  const a = k < .7 ? 1 : (1 - k) / .3, rise = Math.round(k * 12);
  glyphs('hoo', x + Math.round(Math.sin(k * 5) * 1.5), y - rise, col, a);
  if (p.n) glyphs(String(p.n), x, y - rise + 7, '#ffd36a', a);
}
const OWL_HOO = '#fff4cc', HER_HOO = '#ffc4dc';

// ------------------------------------------------------------------ meeting it
function owlTap(x, y) {
  if (!owlHere() || Z.id !== 'whisperwood' || MG || OWL_.scene) return false;
  const r = R('owl');
  if (!r || !near(x, y, [r.at[0], r.at[1] - 8], r.r)) return false;
  const [sx, sy] = nearestFree(r.stand[0], r.stand[1]) || r.stand;
  walkTo(sx, sy, () => { faceTo(r); setTimeoutGame(owlMeet, .2); });
  return true;
}
// While she's with the owl the pups sit back on her far side, out of its way:
// Pika's usual spot, the other side of her from Yuuki, is right on top of it.
const owlPark = () => Z.id === 'whisperwood' && (owlHere() || W_.owl) && witch.still >= .45 &&
  Math.hypot(witch.x - OWL_STAND[0], witch.y - OWL_STAND[1]) < 16;
function parkAt(spots, avoid) {
  for (const [ox, oy] of spots) {
    const x = witch.x + ox, y = witch.y + oy;
    if (free(x, y) && free(x - 5, y) && free(x + 5, y) && (!avoid || Math.hypot(x - avoid[0], y - avoid[1]) >= 13)) return [x, y];
  }
  return null;
}
const _pupGoalOwl = pupGoal;
pupGoal = function () { return (owlPark() && parkAt([[21, 3], [16, 11], [30, 8]])) || _pupGoalOwl(); };
const _tagGoalOwl = tagGoal;
tagGoal = function () {
  if (!owlPark()) return _tagGoalOwl();
  const a = pup.mode === 'follow' ? pupGoal() : [pup.x, pup.y];
  return parkAt([[14, 14], [36, 7], [26, 18], [0, 17]], a) || _tagGoalOwl();
};
// its card: no digging for an owl, it keeps watch
const _rescueOwl = rescue;
rescue = function (animal) {
  _rescueOwl(animal);
  if (animal === 'owl') $('#gift-text').textContent = 'It brought you a present, and it will keep watch over the garden at night.';
};
const _wildTapOwl = wildTap;
wildTap = function (x, y) { return owlTap(x, y) || _wildTapOwl(x, y); };

function owlMeet() {
  if (G.busy || MG || !owlHere() || Z.id !== 'whisperwood') return;
  const S = owlS(), first = !save.met.includes('owl');
  if (!night()) {
    say(first ? 'A little owl, fast asleep among the roots. One wing is held all wrong… Owls wake at night.'
      : S.nights ? 'Asleep, its wing wrapped up snug. Come back tonight.' : 'Still asleep among the roots, its poor wing drooping. It wakes at night.', 3.8);
    tracked('owl', 'A little owl with a hurt wing, at the Old Oak. Ask Nora the vet what it needs, and go back at night.');
    return;
  }
  if (owlTonight()) {
    say(S.nights === 1 ? 'It’s dozing after its moon tea. Same time tomorrow night.' : 'It’s fast asleep, its wing tucked in. One more night!', 3);
    return;
  }
  if (!S.nights) {
    if (first) {
      OWL_.scene = {k: 'hello', t0: G.t}; G.busy = true;
      say('A little owl! It fell out of the hollow… Its wing is hurt. It can’t fly back up.', 3.6);
      setTimeoutGame(() => { OWL_.scene = null; G.busy = false; }, 3.4);
      tracked('owl', 'A little owl with a hurt wing, at the Old Oak. Ask Nora the vet what it needs, and brew it a moon tea.');
      return;
    }
    if (!hasSalve()) { say('Its wing needs more than a cuddle. Nora the vet would know what to do.', 3.4); return; }
    if (!afford('owl')) { say('It’s too frightened to let you near. Something warm and calming… a moon tea, from the cauldron?', 3.6); return; }
    pay('owl');
  }
  owlGame(Math.min(2, S.nights));
}

// ------------------------------------------------------------------ the game: hoot back
// each night's three calls: how many hoots, and from the second night, the rhythm gets trickier
const OWL_CALLS = [[1, 2, 2], [2, 3, 2], [3, 2, 3]];
function owlLook(night, mood) {
  if (night === 0) return 'owl_hurt_' + (mood === 'closed' ? 'open' : mood);
  return 'owl_band_' + (mood === 'teary' ? 'open' : mood);
}
function owlGame(night) {
  const [ox, oy] = OWL_AT, cheer = ['Hoo!', 'It hooted right back!', 'That’s it!'];
  mgStart({k: 'owl', need: 3, how: 'Listen to it hoot, then tap the same number of times to hoot back.',
    night, phase: 'wait', ph0: G.t, waitFor: 2.6, heard: 0, count: 0, last: 0, slow: 0, misses: 0, hoots: [], mine: [], hootT: -9,
    call() { return OWL_CALLS[this.night][Math.min(2, this.n)]; },
    // when each hoot comes: evenly at first; on later nights, a pause before the last one
    when(i) {
      const gap = this.slow ? 1.05 : .7, late = this.night && !this.slow && i === this.call() - 1 && i > 0 ? .45 : 0;
      return .3 + i * gap + late;
    },
    listen() { this.phase = 'listen'; this.ph0 = G.t; this.heard = 0; this.count = 0; },
    tick() {
      const k = G.t - this.ph0, want = this.call();
      if (this.phase === 'wait' && k > this.waitFor) this.listen();
      else if (this.phase === 'listen') {
        while (this.heard < want && k >= this.when(this.heard)) {
          this.heard++;
          this.hoots.push({t: G.t, n: this.slow ? this.heard : 0}); this.hootT = G.t;
        }
        if (this.heard >= want && k >= this.when(want - 1) + .8) { this.phase = 'answer'; this.ph0 = G.t; this.count = 0; this.last = G.t; }
      } else if (this.phase === 'answer') {
        if (!this.count && k > 7) { mgSay('Hoot back! Tap once for every hoot.', 2.4); this.listen(); }      // it calls again
        else if (this.count >= want && G.t - this.last > .55) this.judge();
        else if (this.count && G.t - this.last > 1.8) this.judge();
      } else if (this.phase === 'happy' && k > 1.4) {
        if (this.n >= this.need) this.done();
        else { this.phase = 'wait'; this.ph0 = G.t; this.waitFor = .5; }
      } else if (this.phase === 'huh' && k > 1.5) this.listen();
    },
    tap() {
      if (this.phase === 'answer') {
        this.count++; this.last = G.t;
        this.mine.push({t: G.t, n: this.slow ? this.count : 0});
        if (this.count > this.call()) this.judge();
        return;
      }
      if (this.phase === 'listen' || this.phase === 'wait') mgSay('Shh… listen first.', 1.4);
    },
    judge() {
      const ok = this.count === this.call();
      this.ph0 = G.t;
      if (ok) {
        this.n++; mgHint(); this.phase = 'happy'; this.slow = 0;
        heartsAt(ox, oy - 22, this.n >= this.need ? 3 : 1);
        MG.sayAt = 0; mgSay(cheer[this.n - 1], 1.4);
      } else {
        this.phase = 'huh'; this.misses++; this.slow = 1;
        MG.sayAt = 0; mgSay(this.misses > 1 ? 'Let’s count along: one hoot, one tap.' : 'It tilts its head. Listen again, and count…', 2.4);
      }
    },
    done() {
      const night = this.night;
      mgEnd();
      owlScene(night);
    },
    mood() {
      if (this.phase === 'happy') return 'joy';
      if (G.t - this.hootT < .38) return 'hoot';
      if (this.n === 0 && this.night === 0 && !this.misses) return 'teary';
      return this.night && (G.t % 3.7) < .14 ? 'closed' : 'open';
    },
    items(items) {
      const dx = this.phase === 'huh' ? 1 : 0, look = owlLook(this.night, this.mood());
      items.push([oy, () => feet(look, ox + dx, oy)]);
    },
    fx() {
      if (this.phase === 'answer' && !this.count && (G.t % 1.2) < .8) drawSparkle(witch.x + 9, witch.y - 54, G.t, true);
    },
    over() {                                                        // the words go over the night's shade, so they glow
      for (const h of this.hoots) hooPuff(h, ox, oy - 21, OWL_HOO);
      for (const h of this.mine) hooPuff(h, witch.x, witch.y - 60, HER_HOO);
      this.hoots = this.hoots.filter(h => G.t - h.t < 1.3);
      this.mine = this.mine.filter(h => G.t - h.t < 1.3);
      if (this.phase === 'huh') glyphs('?', ox + 10, oy - 22 - Math.round(Math.abs(Math.sin(G.t * 4))), '#ffffff');
    },
    abort() { G.busy = false; },
  });
  say(['Shh… it’s frightened. Owls talk in hoots. Listen, and hoot back.', 'It hooted when it saw you! Hoot back, same as last night.',
       'Last night of three. Hoot back, nice and clear.'][night], 3.2);
}

// ------------------------------------------------------------------ after each night's game
function owlScene(night) {
  const S = {k: 'care', night, t0: G.t, look: owlLook(night, 'open')}, [ox, oy] = OWL_AT, st = owlS();
  OWL_.scene = S; G.busy = true;
  const at = (s, f) => setTimeoutGame(() => { if (OWL_.scene === S) f(); }, s);
  st.nights = night + 1; st.last = nightKey();
  persist();
  if (night === 0) {
    S.tea = true;
    at(.2, () => say('There… you’re safe now. A little moon tea, to settle you.', 2.6));
    at(1.8, () => { S.look = 'owl_hurt_joy'; heartsAt(ox, oy - 22, 2); });
    at(3.2, () => { S.tea = false; S.look = 'owl_hurt_open'; say('Now Nora’s salve… and wrap it, nice and snug.', 2.6); });
    at(3.6, () => { S.dab = G.t; });
    at(4.8, () => { S.dab = 0; S.look = 'owl_band_open'; fx.puffs.push({x: ox - 5, y: oy - 6, t: G.t, c: '#ffffff'}); heartsAt(ox, oy - 22); });
    at(6, () => { S.look = 'owl_band_closed'; say('Same time tomorrow night, little one.', 2.4); });
    at(7.6, () => {
      OWL_.scene = null; G.busy = false;
      toast('Owl: 1 of 3', 'Its wing is wrapped, and its tummy’s full of moon tea. Come back tomorrow night.', 'a_owl');
    });
  }
  if (night === 1) {
    at(.2, () => say('Let’s see that wing…', 1.8));
    at(1.4, () => { S.hop = G.t; S.look = 'owl_band_joy'; heartsAt(ox, oy - 24, 2); });
    at(2.6, () => say('It’s so much stronger!', 2));
    at(4.4, () => { S.look = 'owl_band_closed'; });
    at(5, () => {
      OWL_.scene = null; G.busy = false;
      toast('Owl: 2 of 3', 'It hopped right up to your boots! One more night, and the bandage can come off.', 'a_owl');
    });
  }
  if (night === 2) owlFlight(S);
}
// the last night: the bandage off, a loop over the oak, and down by her feet
const OWL_FLY = 4.2;
function owlFlight(S) {
  const [ox, oy] = OWL_AT, at = (s, f) => setTimeoutGame(() => { if (OWL_.scene === S) f(); }, s);
  const side = witch.x > ox ? -1 : 1;
  S.land = nearestFree(witch.x + side * 16, witch.y + 1) || [witch.x + side * 16, witch.y + 1];
  at(.2, () => say('Let’s take this off… gently.', 2));
  at(1.2, () => { S.look = 'owl_open'; fx.puffs.push({x: ox - 5, y: oy - 6, t: G.t, c: '#ffffff'}); fx.puffs.push({x: ox - 3, y: oy - 9, t: G.t + .15, c: '#ffffff'}); });
  at(2, () => say('Go on. Try it.', 1.6));
  at(2.9, () => { S.fly = G.t; });
  at(2.9 + OWL_FLY, () => { S.fly = 0; S.landed = true; S.look = 'owl_joy'; heartsAt(S.land[0], S.land[1] - 22); say('It can fly!', 1.8); });
  at(4.6 + OWL_FLY, () => {
    witch.dir = 'side'; witch.flip = S.land[0] > witch.x;
    say('Do you want to come home with me?', 2.6);
  });
  at(6 + OWL_FLY, () => heartsAt(witch.x, witch.y - 58, 2));
  at(7.4 + OWL_FLY, () => {
    W_.owl = {at: S.land};
    OWL_.scene = null;
    rescue('owl');
  });
}
// where it is k (0..1) into its flight: up off the roots, once round over the crown, down by her
function flightAt(S, k) {
  const [ox, oy] = OWL_AT, [cx, cy, rx, ry] = OWL_LOOP, start = [cx + rx, cy];
  if (k < .22) return arc([ox, oy], start, ease(k / .22), 14);
  if (k < .72) {
    const a = (k - .22) / .5 * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy - Math.sin(a) * ry];
  }
  const f = ease((k - .72) / .28);
  return [start[0] + (S.land[0] - start[0]) * f, start[1] + (S.land[1] - start[1]) * f - Math.sin(f * Math.PI) * 6];
}

// ------------------------------------------------------------------ drawing it
function owlWoodItems(items, t) {
  if (!OWL_.rects) return;
  owlArt(Z);
  const [ox, oy] = OWL_AT;
  if (W_.owl && !MG) { const [x, y] = W_.owl.at; items.push([y, () => feet(Math.floor(t * 2.5) % 5 ? 'owl_joy' : 'owl_closed', x, y)]); }
  if (!owlHere()) return;
  if (mgOn('owl')) { MG.items(items, t); return; }
  const S = OWL_.scene, st = owlS();
  if (S && S.k === 'care') {
    if (S.fly) {
      const k = Math.min(1, (G.t - S.fly) / OWL_FLY), [x, y] = flightAt(S, k), flap = Math.floor(t * 9) % 2;
      items.push([k > .85 ? y : 9999, () => feet(k > .94 || !flap ? 'owl_fly1' : 'owl_fly0', x, y)]);
      return;
    }
    if (S.landed) { const [x, y] = S.land; items.push([y, () => feet(S.look, x, y)]); return; }
    const hop = S.hop ? Math.round(Math.abs(Math.sin(Math.min(Math.PI * 2, (G.t - S.hop) * 7))) * 3) : 0;
    items.push([oy, () => {
      if (S.tea) giftIcon('moontea', ox + 14, oy + 1);
      feet(S.look, ox, oy - hop);
    }]);
    return;
  }
  const dark = night(), blink = (t % 4.1) < .14;
  let look;
  if (!dark) look = 'owl_sleep';
  else if (owlTonight()) look = st.nights ? 'owl_band_closed' : 'owl_hurt_open';
  else if (!st.nights) look = G.t - OWL_.hootT < .38 ? 'owl_hurt_hoot' : 'owl_hurt_teary';
  else look = G.t - OWL_.hootT < .38 ? 'owl_band_hoot' : blink ? 'owl_band_closed' : 'owl_band_open';
  items.push([oy, () => feet(look, ox, oy)]);
}
// its little calls in the dark, and the z's by day
function owlFx(t) {
  if (!OWL_.rects || !owlHere() || MG || OWL_.scene) return;
  const [ox, oy] = OWL_AT;
  if (!night()) {
    const k = (t % 3) / 3;
    glyphs('z', ox + 7 + Math.round(k * 4), oy - 14 - Math.round(k * 8), '#ffffff', k < .7 ? .9 : (1 - k) * 3);
    return;
  }
  if (owlTonight()) return;
  if (G.t > OWL_.callAt) {                                          // a small wobbly hoot now and then: here I am
    OWL_.callAt = G.t + 6 + rand() * 4;
    OWL_.puffs = [{t: G.t}, {t: G.t + .55}];
    OWL_.hootT = G.t;
    setTimeoutGame(() => { OWL_.hootT = G.t; }, .55);
  }
  for (const p of OWL_.puffs || []) hooPuff(p, ox, oy - 21, OWL_HOO);
}
// at the ranch: in the nest box's hole by day, up on its roof at night
function owlHomeItems(items, t) {
  if (!rescued('owl') || !OWL_.rects) return;
  owlArt(Z);
  if (!night()) { items.push([475, () => sprite('owl_hole', OWL_HOLE[0], OWL_HOLE[1])]); return; }
  const [x, y] = OWL_ROOF;
  if (G.t > OWL_.callAt) { OWL_.callAt = G.t + 9 + rand() * 7; OWL_.homeHoot = G.t; OWL_.puffs = [{t: G.t}, {t: G.t + .55}]; setTimeoutGame(() => { OWL_.homeHoot = G.t; }, .55); }
  const hoot = G.t - (OWL_.homeHoot || -9) < .38, blink = (t % 3.8) < .14;
  items.push([475, () => feet(hoot ? 'owl_hoot' : blink ? 'owl_closed' : 'owl_open', x, y)]);
}
const _wildItemsOwl = wildItems;
wildItems = function (items, t) {
  _wildItemsOwl(items, t);
  if (!save) return;
  if (Z.id === 'whisperwood') owlWoodItems(items, t);
  if (Z.id === 'home') owlHomeItems(items, t);
};
const _drawWildFxOwl = drawWildFx;
drawWildFx = function (t) {
  _drawWildFxOwl(t);
  if (save && Z.id === 'whisperwood') {
    const S = OWL_.scene;
    if (S && S.dab) for (let i = 0; i < 3; i++) drawSparkle(OWL_AT[0] - 9 + i * 3, OWL_AT[1] - 5 - i * 2, t + i * .3, true);
  }
};
// hoots and z's are drawn after the sky, so they show bright in the dark (game.js draws hearts there too)
const _drawHeartsOwl = drawHearts;
drawHearts = function (t) {
  _drawHeartsOwl(t);
  if (!save || !OWL_.rects) return;
  if (Z.id === 'whisperwood') { owlFx(t); if (mgOn('owl') && MG.over) MG.over(t); }
  if (Z.id === 'home' && rescued('owl') && night()) for (const p of OWL_.puffs || []) hooPuff(p, OWL_ROOF[0], OWL_ROOF[1] - 21, OWL_HOO);
};
$('#gift-ok').addEventListener('click', () => { if (rescued('owl')) delete W_.owl; });

// ------------------------------------------------------------------ when she's in Whisperwood
const _wildEnteredOwl = wildEntered;
wildEntered = function (id) {
  _wildEnteredOwl(id);
  owlInit();
  OWL_.callAt = G.t + 2.5;
  if (id === 'whisperwood') {
    const s = Z.spots.find(s => s.id === 'oak');
    if (s && rescued('owl')) s.text = 'The Old Oak. There’s a soft little feather caught in the bark by the hollow. The owl lives at the ranch now.';
    if (owlHere() && night() && !save.met.includes('owl') && !save.tut.owlCall) {
      save.tut.owlCall = 1; persist();
      setTimeoutGame(() => toast('Whisperwood, by night', 'A small, wobbly hoot from up by the Old Oak… Somebody needs you.', 'a_owl'), 3);
    }
  }
};
const _hintForOwl = hintFor;
hintFor = function () {
  if (Z.id === 'whisperwood' && owlHere() && !owlTonight()) return [night() ? 'Something small is hooting<br>by the Old Oak.' : 'Something sleeps among<br>the Old Oak’s roots.', true];
  return _hintForOwl();
};
// the pup's nose leads to it, once it's there
const _wildSniffOwl = wildSniff;
wildSniff = function () {
  const r = Z.rescues && Z.rescues.owl;
  if (!r || owlHere()) return _wildSniffOwl();
  delete Z.rescues.owl;
  try { return _wildSniffOwl(); } finally { Z.rescues.owl = r; }
};

// ------------------------------------------------------------------ Nora's salve
const NORA_SALVE = 'An owl with a drooping wing? Poor thing, it’ll have bumped a branch in the wind. Here: my wing salve. ' +
  'A dab each night, and wrap it snug. Three nights, and no fuss: owls hate a fuss. Moon tea settles them, if you can brew one.';
const _openTalkOwl = openTalk;
openTalk = function (n, said, mood) {
  if (said || !save || n.key !== 'mari' || !friend('mari').met || !save.met.includes('owl') || hasSalve() || rescued('owl')) { _openTalkOwl(n, said, mood); return; }
  const f = friend('mari');                                       // the day's hello still counts
  if (!f.talked) { f.talked = true; f.pts += 1; hearts.push({x: n.x, y: n.y - 52, t: G.t}); }
  f.n++;
  owlS().salve = true;
  persist();
  _openTalkOwl(n, NORA_SALVE, 'open');
  setTimeoutGame(() => { gain('salve', 1, n.x, n.y - 30); toast('Wing salve', 'From Nora, for the owl. Now a moon tea, and go to it at night.', 'salve'); }, .6);
};

// ------------------------------------------------------------------ the journal, Up next, the dormouse
RESCUE_LINE.owl = () => {
  const S = owlS(), n = S.nights;
  if (n) return owlTonight() ? `Night ${n} of 3 done. Go back tomorrow night.` : `Night ${n} of 3 done. Go back to the Old Oak tonight.`;
  if (!hasSalve()) return 'A hurt wing. Ask Nora the vet what it needs.';
  if (paid('owl') || has('moontea')) return 'You have Nora’s salve and a moon tea. Go to the Old Oak at night.';
  return 'You have Nora’s salve. Now brew a moon tea at the cauldron.';
};
function owlIdea() {
  const S = owlS(), r = zones.whisperwood.Z.rescues.owl, tonight = night() ? 'tonight' : 'after dark';
  const nap = night() ? '' : ' To skip ahead to evening, nap in your bed in the cabin.';
  if (!save.met.includes('owl')) return {key: 'meet:owl', icon: 'paw', text: 'Someone needs help in Whisperwood', zone: 'whisperwood', at: r.at, plain: RESCUE_MEET.owl};
  if (!S.nights && !hasSalve()) return {key: 'owl:nora', icon: 'salve', text: 'Ask Nora about the owl’s wing', zone: 'town', at: folkSpot('mari'),
    plain: 'Nora the vet will know what a hurt wing needs. Find her in Bramblebrook and say hello.'};
  if (!S.nights && !paid('owl') && !has('moontea')) return lureIdea(LURES.find(l => l.animal === 'owl'), 'owl');
  if (owlTonight()) return {key: 'owl:wait' + S.nights, icon: 'a_owl', text: 'Back to the owl tomorrow night', zone: 'whisperwood', at: r.at,
    plain: `Night ${S.nights} of 3 done. It needs its sleep. Go back to the Old Oak tomorrow night.`};
  if (!S.nights) return {key: 'take:owl', icon: 'moontea', text: `Take the moon tea to the owl, ${tonight}`, zone: 'whisperwood', at: r.at,
    plain: `It’s at the foot of the Old Oak. Tap it at night, then hoot back as many times as it hoots.${nap}`};
  return {key: 'back:owl' + S.nights, icon: 'a_owl', text: `Go back to the owl ${tonight}`, zone: 'whisperwood', at: r.at,
    plain: `Night ${S.nights + 1} of 3. Hoot back when it hoots.${nap}`};
}
const _rescueIdeaOwl = rescueIdea;
rescueIdea = function () {
  if (save.rescued.includes('fox')) {
    const k = SPINE.filter(k => !ANIMALS[k].soon).find(k => !rescued(k));
    if (k === 'owl' && owlHere() && zones.whisperwood && zones.whisperwood.Z.rescues && zones.whisperwood.Z.rescues.owl) return owlIdea();
  }
  return _rescueIdeaOwl();
};
const _dmRescueTipOwl = dmRescueTip;
dmRescueTip = function () {
  const k = SPINE.filter(k => !ANIMALS[k].soon).find(k => !rescued(k));
  if (k !== 'owl' || !save.met.includes('owl')) return _dmRescueTipOwl();
  const S = owlS();
  if (S.nights) return {text: owlTonight() ? 'The owl’s sleeping it off. Tomorrow night, go back and hoot to it again.'
    : `The owl at the Old Oak is waiting for you. Night ${S.nights + 1} of 3! Hoot back when it hoots.`};
  if (!hasSalve()) return {text: 'That poor owl\'s wing… Nora the vet in Bramblebrook will know what to do. Go and ask her.'};
  if (paid('owl')) return {text: 'The owl at the Old Oak is waiting for its moon tea. Go at night, and hoot back when it hoots!'};
  return _dmRescueTipOwl();
};

// ------------------------------------------------------------------ at the ranch: what it loves, and what it gives back
CARE.owl = {fav: ['anyfish', 'moontea', 'dewberry'], pet: 'The owl shuts its eyes and leans into your finger. Its feathers are impossibly soft.'};
PERKS.owl = {gift: 'A soft feather, left by the nest box', help: 'Keeps watch over the garden at night, so moonblooms and star lilies grow faster'};
GIFT_AT.owl = [564, 482];
// its own feather, tawny and barred: not the wild one in the grass
ITEMS.owlfeather = {name: 'Owl feather', plural: 'Owl feathers', kind: 'found', icon: 'owlfeather',
  note: 'Tawny, with soft dark bars, and so light you can hardly feel it. The owl leaves them by its nest box.'};
SELL.owlfeather = 30;
FOLK.theo.loves.push('owlfeather'); FOLK.june.likes.push('owlfeather'); FOLK.bram.likes.push('owlfeather');
FRIEND_GIFT.owlfeather = 'The owl leaves one by its nest box, once it’s home';
['owlfeather', 'moontea'].forEach(giftImg);
const _giftForOwl = giftFor;
giftFor = function (k) {
  if (k !== 'owl') return _giftForOwl(k);
  return {owlfeather: hashStr(dayKey() + ':owl') % 3 === 0 ? 2 : 1};
};
const _giftLineOwl = giftLine;
giftLine = function (k, g) {
  if (k !== 'owl') return _giftLineOwl(k, g);
  return g.owlfeather > 1 ? 'Two soft feathers at the foot of the nest box. The owl blinks down at you, very pleased.'
    : 'A soft feather, left at the foot of the nest box. Still warm.';
};
const _drawGiftOwl = drawGift;
drawGift = function (k, t) {
  if (k !== 'owl') return _drawGiftOwl(k, t);
  const g = giftFor(k), [x, y] = GIFT_AT[k];
  giftShadow(x, y - 1, g.owlfeather > 1 ? 14 : 9);
  giftIcon('owlfeather', x - (g.owlfeather > 1 ? 3 : 0), y);
  if (g.owlfeather > 1) giftIcon('owlfeather', x + 4, y + 1);
  const ph = (t + (hashStr(k) % 10) * .31) % 2.8;
  if (ph < .85) drawSparkle(x + 4, y - 12, ph, true);
};
const _perkLineOwl = perkLine;
perkLine = (k, n) => k === 'owl' && n === 3 ? (giftsOf(), ' Now it helps out: it keeps watch over the garden at night, so moonblooms and star lilies grow faster.') : _perkLineOwl(k, n);
const _growBoostOwl = growBoost;
growBoost = crop => _growBoostOwl(crop) * (crop && CROPS[crop] && CROPS[crop].rule === 'night' && save && save.trust && helps('owl') ? 1.25 : 1);

