'use strict';
// The owl: a little tawny owlet at the foot of the Old Oak in Whisperwood, one
// wing drooping. It bumped a branch in the wind, fell from the hollow, and can't
// fly back up. It's there once the fawn is home: dozing among the roots by day,
// awake and frightened at night, and it wakes when she comes either way. Its song,
// then hers (animal_rescue.md): three singing mushrooms grow among the roots, red,
// blue and pink, low to high, with one, two and three dots on their caps. The owl
// sings, each mushroom lighting with its note, and she sings it back from memory,
// a little longer each round (three notes, four, five), on a screen of its own
// (closeup.js). A wrong one and it cocks its head and sings it again. After the
// second round it lets her wrap the wing. Then it's her turn: any three notes, and it sings them back in its own lower voice, shakes off the
// wrap, flies a loop over the oak and comes home to the nest box at the ranch:
// asleep in the hole by day, up on the roof at night.
// On a later night, when she walks by, it sings her song; its care card plays it too.
// At two hearts it leaves a soft feather each morning; at three it keeps watch
// over the garden at night, so moonblooms and star lilies grow faster.
// save.rx.owl: {call, round, wrapped, song} as she goes; save.mem.owl: {song, night, heard}.
// save.owl: {salve, nights (the old hoot-backs: a save with any counts as wrapped)}.
// Loaded after mail.js; shares the page's globals.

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
const OWL_AT = [84, 276], OWL_STAND = [117, 287];
// over the oak's crown: the loop it flies when its wing is mended
const OWL_LOOP = [66, 214, 40, 20];
// at the ranch: up on the nest box's roof (night), its face in the hole (day)
const OWL_ROOF = [548, 421], OWL_HOLE = [546, 432], OWL_HOME = [548, 430];

delete ANIMALS.owl.soon;
ANIMALS.owl.where = 'Whisperwood, by the Old Oak';
ITEMS.salve = {name: 'Wing salve', plural: 'Wing salve', kind: 'keep', icon: 'salve',
  note: 'Nora the vet made it for the owl’s hurt wing. A dab each night, and wrap it snug. There’s enough left for other wings, one day.'};
RESCUE_MEET.owl = 'Something small is hooting by the Old Oak, in the top corner of Whisperwood. Go and see!';

const owlS = () => save.owl || (save.owl = {salve: false, nights: 0, last: ''});
// one key per night, evening to morning (night is 6 pm to 6 am)
const nightKey = () => new Date(clockNow() - 6 * 3600e3).toDateString();
const owlHere = () => !!save && rescued('fawn') && !rescued('owl');
const owlTonight = () => false;                                    // it used to need its sleep between nights; not any more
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
const owlPark = () => Z.id === 'whisperwood' && (owlHere() || W_.owl || OWL_.end) && witch.still >= .45 &&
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
rescue = function (animal, later) {
  _rescueOwl(animal, later);
  if (animal === 'owl') $('#gift-text').textContent = 'It brought you a present, and it will keep watch over the garden at night.';
};
const _wildTapOwl = wildTap;
wildTap = function (x, y) { return owlTap(x, y) || noteTap(x, y) || _wildTapOwl(x, y); };

function owlMeet() {
  if (G.busy || MG || !owlHere() || Z.id !== 'whisperwood') return;
  const first = !save.met.includes('owl');
  meet('owl');
  if (first) {
    OWL_.scene = {k: 'hello', t0: G.t}; G.busy = true;
    say(night() ? 'A little owl! It fell out of the hollow… Its wing is hurt. It can’t fly back up.'
      : 'A little owl, dozing among the roots… It blinks awake. Its wing is hurt, and it can’t fly back up.', 3.4);
    setTimeoutGame(() => { OWL_.scene = null; G.busy = false; if (owlHere() && Z.id === 'whisperwood' && !MG) owlGame(); }, 3.4);
    return;
  }
  owlGame();
}

// ------------------------------------------------------------------ the singing mushrooms
// Three clusters among the oak's roots, low to high from left to right, each
// marked on its big cap with one, two or three cream dots (rescues.py). They
// ring whenever she taps them, owl or no owl.
const NOTES = ['red', 'blue', 'pink'];                                // a note's id: low, middle, high
const NOTE_DOTS = {red: 1, blue: 2, pink: 3};
const NOTE_AT = {red: [58, 302], blue: [76, 305], pink: [94, 308]};   // the foot of each cluster
const NOTE_INK = {red: '#ff5e52', blue: '#7cc4ff', pink: '#ffa8dc'};  // a note's dots, once she's sung it
const NOTE_GLOW = {red: '255,120,110', blue: '120,180,255', pink: '255,140,200'};
const NOTE_MIDI = {red: 72, blue: 76, pink: 79};                      // the mushrooms; the owl sings an octave lower
const OWL_CALL = ['red', 'pink', 'blue'];                             // its call: low, high, middle (one dot, three, two)
const OWL_NEAR = [93, 281];                                           // where it hops to, to let her wrap the wing
const SONG_ = {ring: {}, lit: {}};                                    // when each cluster last rang (squash and glow), or lit as the owl sang it
function noteAt(x, y) {
  const cu = CU.on, spots = cu ? OWL_CU.notes : NOTE_AT;
  let best = null, d0 = cu ? 14.5 : 10.5;
  for (const id of NOTES) {
    const [nx, ny] = spots[id], d = cu ? Math.hypot(x - nx, y - ny + 6) : Math.hypot(x - nx, (y - ny + 7) * 1.1);
    if (d < d0) { d0 = d; best = id; }
  }
  return best;
}
function ring(id) { SONG_.ring[id] = G.t; const [x, y] = NOTE_AT[id]; rxSound('cap', {n: NOTE_MIDI[id], x, y}); }
// the owl's voice: her notes, an octave down
function owlNote(id, at) { const [x, y] = at; rxSound('hoot', {n: NOTE_MIDI[id] - 12, x, y}); }
// tapped any time she's by the oak and nothing else is on: a note, for fun
function noteTap(x, y) {
  if (Z.id !== 'whisperwood' || MG || G.busy || OWL_.end) return false;
  const id = noteAt(x, y);
  if (!id) return false;
  ring(id);
  return true;
}
function songItems(items) {
  if (!rxArt()) return;
  for (const id of NOTES) {
    const [x, y] = NOTE_AT[id], k = G.t - (SONG_.ring[id] ?? -9), l = G.t - (SONG_.lit[id] ?? -9);
    const look = k < .12 ? '_down' : k < .6 || l < .5 ? '_lit' : '';
    items.push([y, () => feet('song_' + id + look, x, y)]);
  }
}
function songGlow() {
  for (const id of NOTES) {
    const k = Math.min(G.t - (SONG_.ring[id] ?? -9), G.t - (SONG_.lit[id] ?? -9)), a = k < .9 ? (1 - k / .9) * .42 : 0;
    if (a > 0) glowAt(NOTE_AT[id][0], NOTE_AT[id][1] - 8, 14, a, NOTE_GLOW[id]);
  }
}
// a row of notes centred on x, its bottom on y (its song, back at the ranch): a
// little stack of dots for each, one, two or three high like the dots on its cap
// (so the higher the note, the taller), in the note's colour. bob(i): how far
// note i lifts, as it's sung.
const DOT_PITCH = 6;
function dotRow(ids, x, y, bob, a = 1) {
  let px = Math.round(x - (ids.length * DOT_PITCH - (DOT_PITCH - 2)) / 2);
  ctx.globalAlpha = a;
  ids.forEach((id, i) => {
    for (let d = 0; d < NOTE_DOTS[id]; d++) {
      const dx = px, dy = Math.round(y) - 1 - bob(i) - d * 3, col = NOTE_INK[id];
      for (const [ox, oy] of [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]]) dot(dx + ox, dy + oy - 1, 'rgba(40,30,50,.55)');
      dot(dx, dy - 1, col); dot(dx + 1, dy - 1, col); dot(dx, dy, col); dot(dx + 1, dy, col);
    }
    px += DOT_PITCH;
  });
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ the game: its song, then yours
// Close up (closeup.js): the owl on a stump under the Old Oak at night, a row of
// pale stones below it, and the three mushrooms. A memory game: it sings three
// notes, each mushroom lighting with its note and each stone filling; then the
// stones empty, and she sings it back from memory. Then four notes (and it lets
// her wrap the wing), then five, the same song growing. A wrong one: it cocks its
// head and sings the whole of it again, and the notes she's got right stay. A tap
// on the owl hears it again. Three slips in a round, and the mushroom it wants
// next glows. Then it's her turn: any three notes, and it sings them back, lower,
// and flies.
// rx.owl: {call: its whole song, round: rounds sung back, wrapped, song: the
// notes she's taught it so far}.
const OWL_ROUNDS = [3, 4, 5], OWL_GAP = [.8, .74, .68];              // how long each round's song is, and its pace
const OWL_WRAP_AT = 2;                                               // after this many rounds, the wing
const OWL_CU = {w: 96, h: 100, bg: 'cu_oak', place: 'The Old Oak',
  at: [48, 42], notes: {red: [19, 87], blue: [48, 89], pink: [77, 87]}, slotY: 56};
const NUMBER = ['', 'one', 'two', 'three', 'four', 'five'];
// its song: its call (low, high, middle) and two notes more, never one note three times running
function owlMakeCall() {
  const c = OWL_CALL.slice();
  while (c.length < OWL_ROUNDS[OWL_ROUNDS.length - 1]) {
    let id;
    do id = NOTES[Math.floor(Math.random() * NOTES.length)]; while (id === c[c.length - 1] && id === c[c.length - 2]);
    c.push(id);
  }
  return c;
}
function owlGame() {
  if (!cuReady() || !rxArt()) { setTimeoutGame(() => { if (!MG && Z.id === 'whisperwood' && owlHere()) owlGame(); }, .3); return; }
  let rx = rxOf('owl');
  if (owlS().nights && !rx.wrapped) rxKeep('owl', {wrapped: true});                         // an older save: the hoot-backs were done, the wing wrapped
  if (rx.wrapped && rx.round === undefined) rxKeep('owl', {round: OWL_ROUNDS.length});      // (and its song sung back): her turn
  if (!Array.isArray(rx.call) || rx.call.length < OWL_ROUNDS[OWL_ROUNDS.length - 1]) rxKeep('owl', {call: owlMakeCall()});
  rx = rxOf('owl');
  const round = Math.min(OWL_ROUNDS.length, rx.round || 0), wrapped = !!rx.wrapped;
  const teach = wrapped && round >= OWL_ROUNDS.length;
  mgStart({k: 'owl', pips: false, cu: OWL_CU, how: '',
    phase: teach ? 'teach' : 'rest', call: rx.call.slice(), round, input: [], song: teach ? (rx.song || []).slice(0, 2) : [],
    band: wrapped, calls: [], hootT: -9, tiltT: -9, joyT: -9, glow: null, last: null, lastAt: -9, slips: 0, wrong: null,
    tap: owlMgTap, tick: owlTick, items: owlMgItems, fx: owlMgFx,
    abort() { G.busy = false; if (rescued('owl')) rescueCard(); },   // (she knows its song already: home it comes)
  });
  owlHow(MG);
  if (teach) return;
  if (round >= OWL_WRAP_AT && !wrapped) { owlWrap(); return; }
  owlSing(1.2, true);
}
const owlLen = g => OWL_ROUNDS[Math.min(g.round, OWL_ROUNDS.length - 1)];
// the objective, to suit what's happening
function owlHow(g) {
  g.how = g.phase === 'echo' ? 'Sing it back! Tap the mushrooms in order. (Tap the owl to hear it again.)'
    : g.phase === 'wrap' ? 'It trusts you. Hold still while you wrap its wing…'
    : g.phase === 'teach' ? 'You’re friends! Make up three notes for the owl to learn.'
    : g.phase === 'sing' ? 'It’s singing your song!'
    : `Listen to the owl’s song. ${owlLen(g) === OWL_ROUNDS[0] ? 'Three' : `Now ${NUMBER[owlLen(g)]}`} notes…`;
  mgHint();
}
// it sings this round's song (a new round: from a clean slate; again: what she's got stays)
function owlSing(delay, fresh) {
  const g = MG, gap = OWL_GAP[Math.min(g.round, OWL_GAP.length - 1)], n = owlLen(g);
  if (fresh) { g.input = []; g.slips = 0; }
  g.phase = 'listen'; g.glow = null; owlHow(g);
  g.calls = g.call.slice(0, n).map((id, i) => ({id, i, t: G.t + delay + i * gap, sung: false}));
  g.doneAt = G.t + delay + (n - 1) * gap + .9;                       // and then it's her turn
}
function owlAgain() {
  const g = MG;
  if (g && g.phase === 'echo') owlSing(.3);
}
// three slips in, the mushroom it wants next glows, for the rest of the round
function owlWant(g) { g.glow = g.phase === 'echo' && g.slips >= 3 ? g.call[g.input.length] : null; }
function owlTick() {
  const g = this, at = OWL_CU.at;
  for (const c of g.calls) if (!c.sung && G.t >= c.t) {
    c.sung = true; g.hootT = G.t; owlNote(c.id, at);
    SONG_.lit[c.id] = G.t;                                              // the mushroom lights with its note
  }
  if (g.phase === 'listen' && G.t >= g.doneAt) { g.phase = 'echo'; owlHow(g); owlWant(g); }
}
function owlMgTap(x, y) {
  const g = MG, id = noteAt(x, y);
  if (!id) {
    const [ox, oy] = OWL_CU.at;
    if (g.phase === 'echo' && near(x, y, [ox, oy - 6], 15)) owlAgain();
    return;
  }
  if (g.phase !== 'echo' && g.phase !== 'teach') return;             // it's singing: hers when it's done
  if (id === g.last && G.t - g.lastAt < .12) return;                 // one tap that landed twice (a song can ask for one note twice running)
  g.last = id; g.lastAt = G.t;
  ring(id);
  if (g.phase === 'echo') owlEcho(id); else owlLearn(id);
}
function owlEcho(id) {
  const g = MG, i = g.input.length;
  if (id === g.call[i]) {
    g.input.push(id); owlWant(g);
    if (g.input.length >= owlLen(g)) owlRoundDone();
    return;
  }
  // it cocks its head, and sings it all again; what she's got right stays
  g.wrong = {i, id, t: G.t}; g.tiltT = G.t; g.glow = null; g.slips++;
  g.phase = 'oops'; mgMiss();
  cuHint('Not quite… It’ll sing it again. Listen!', 2.6);
  setTimeoutGame(() => { if (MG === g && g.phase === 'oops') owlSing(.3); }, 1.3);
}
// a round sung back: it brightens, and sings a little more (or lets her at its wing)
function owlRoundDone() {
  const g = MG, [x, y] = OWL_CU.at;
  g.round++; g.phase = 'rest'; g.glow = null; g.joyT = G.t + .3;
  g.how = 'You sang it right back!'; mgHint();
  rxKeep('owl', {round: g.round});
  heartsAt(x, y - 22, g.round >= OWL_ROUNDS.length ? 3 : 1);
  rxSound('chime', {note: [84, 86, 91][Math.min(2, g.round - 1)]});
  if (g.round === OWL_WRAP_AT && !rxOf('owl').wrapped) { setTimeoutGame(() => { if (MG === g) owlWrap(); }, 1.3); return; }
  setTimeoutGame(() => { if (MG === g && g.phase === 'rest') { if (g.round >= OWL_ROUNDS.length) owlTeach(); else owlSing(.9, true); } }, 1.5);
}
// it lets her wrap the wing; then it sings on, braver
function owlWrap() {
  const g = MG, [x, y] = OWL_CU.at, at = (s, f) => setTimeoutGame(() => { if (MG === g) f(); }, s);
  g.phase = 'wrap'; g.glow = null; owlHow(g);
  at(.8, () => { g.dab = G.t; });
  at(2.4, () => {
    g.dab = 0; g.band = true; g.joyT = G.t;
    fx.puffs.push({x: x - 5, y: y - 6, t: G.t, c: '#ffffff'});
    heartsAt(x, y - 22);
    rxKeep('owl', {wrapped: true});
  });
  at(3.8, () => { if (g.round >= OWL_ROUNDS.length) owlTeach(); else owlSing(.9, true); });
}
function owlTeach() { const g = MG; g.phase = 'teach'; g.song = []; owlHow(g); }
function owlLearn(id) {
  const g = MG;
  if (g.song.length >= 3) return;
  g.song.push(id); g.joyT = G.t;
  if (g.song.length < 3) { rxKeep('owl', {song: g.song.slice()}); return; }
  owlLearned();
}
// The song, the rescue and its present are all kept at once, before the fuss
// starts: a reload from here on finds the owl at home, knowing her tune.
function owlLearned() {
  const g = MG, song = g.song.slice(0, 3), [x, y] = OWL_CU.at, at = (s, f) => setTimeoutGame(() => { if (MG === g) f(); }, s);
  g.phase = 'sing'; owlHow(g);
  (save.mem || (save.mem = {})).owl = {song, night: nightKey()};
  rxOf('owl').song = song;
  rescue('owl', true);
  g.calls = song.map((id, i) => ({id, i, t: G.t + 1.1 + i * .8, sung: false}));
  at(3.6, () => { g.joyT = G.t + .6; heartsAt(x, y - 22, 3); });
  at(4.8, () => {                                                        // the wrap comes off
    g.free = true; g.how = 'Its wing is better!'; mgHint();
    fx.puffs.push({x: x - 5, y: y - 6, t: G.t, c: '#ffffff'}); fx.puffs.push({x: x - 3, y: y - 9, t: G.t + .15, c: '#ffffff'});
  });
  at(6, () => { g.flyT = G.t; rxSound('swish'); });                      // up and away off the card…
  at(7.5, () => owlFly(song));                                           // …and round over the oak
}
// the loop over the oak, and down by her feet; then home
const OWL_FLY = 4.2;
function owlFly(song) {
  mgEnd(); G.busy = true;
  const side = witch.x > OWL_NEAR[0] ? -1 : 1;
  const E = OWL_.end = {song, fly: G.t, land: nearestFree(witch.x + side * 16, witch.y + 1) || [witch.x + side * 16, witch.y + 1]};
  const at = (s, f) => setTimeoutGame(() => { if (OWL_.end === E) f(); }, s);
  at(OWL_FLY, () => { E.fly = 0; E.landed = G.t; heartsAt(E.land[0], E.land[1] - 22); say('It can fly! And it wants to come home with you.', 2.4); });
  at(OWL_FLY + 2.2, () => { W_.owl = {at: E.land}; OWL_.end = null; rescueCard(); });
}
// where it is k (0..1) into its flight: up off the roots, once round over the crown, down by her
function flightAt(E, k) {
  const [cx, cy, rx, ry] = OWL_LOOP, start = [cx + rx, cy];
  if (k < .22) return arc(OWL_NEAR, start, ease(k / .22), 14);
  if (k < .72) {
    const a = (k - .22) / .5 * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy - Math.sin(a) * ry];
  }
  const f = ease((k - .72) / .28);
  return [start[0] + (E.land[0] - start[0]) * f, start[1] + (E.land[1] - start[1]) * f - Math.sin(f * Math.PI) * 6];
}

// ------------------------------------------------------------------ drawing it
function owlLookOf(g) {
  if (g.free) return G.t - g.joyT < .8 ? 'owl_joy' : 'owl_open';
  const pre = g.band ? 'owl_band_' : 'owl_hurt_';
  if (G.t - g.hootT < .42) return pre + 'hoot';
  if (G.t - g.tiltT < 1.3) return pre + 'tilt';
  if (G.t - g.joyT < .6 || (g.phase === 'wrap' && !g.dab && !g.band)) return pre + 'joy';
  if (!g.band && !g.round && !(g.input || []).length && !g.misses) return 'owl_hurt_teary';
  return g.band && (G.t % 3.9) < .14 ? 'owl_band_closed' : pre + 'open';
}
function owlMgItems(items) {
  const g = this;
  for (const id of NOTES) {                                             // the mushrooms on their pads
    const [x, y] = OWL_CU.notes[id], k = G.t - (SONG_.ring[id] ?? -9), l = G.t - (SONG_.lit[id] ?? -9), held = g.glow === id && (G.t * 1.6) % 1 < .55;
    items.push([y, () => { sprite('cu_pad' + NOTE_DOTS[id], x - 9, y + 1); feet('song_' + id + (k < .12 ? '_down' : k < .6 || l < .5 || held ? '_lit' : ''), x, y); }]);
  }
  const [x0, y0] = OWL_CU.at;
  if (!g.flyT) { items.push([y0, () => feet(owlLookOf(g), x0, y0)]); return; }
  const k = (G.t - g.flyT) / 1.4;                                       // up and away, off the top of the card
  if (k < 1) items.push([200, () => feet(Math.floor(G.t * 9) % 2 ? 'owl_fly0' : 'owl_fly1', x0 + Math.sin(k * Math.PI * 1.5) * 26, y0 - k * 48 - Math.sin(k * Math.PI) * 8)]);
}
function owlMgFx(t) {
  const g = this;
  for (let i = 0; i < 6; i++) {                                         // fireflies
    const a = t * .35 + i * 2.1, on = .5 + .5 * Math.sin(t * 1.9 + i * 1.7);
    if (on < .25) continue;
    const x = Math.round((i * 31 + 9) % 86 + 5 + Math.sin(a) * 5), y = Math.round(26 + (i * 19) % 48 + Math.cos(a * 1.3) * 4);
    cuGlow(x + .5, y + .5, 4, .24 * on, '255,240,150');
    ctx.globalAlpha = on; dot(x, y, '#fff6b8'); ctx.globalAlpha = 1;
  }
  for (const id of NOTES) {                                             // a mushroom's glow as it rings, or while it's wanted
    const [x, y] = OWL_CU.notes[id], k = Math.min(G.t - (SONG_.ring[id] ?? -9), G.t - (SONG_.lit[id] ?? -9)), held = g.glow === id;
    const a = Math.max(k < .9 ? (1 - k / .9) * .5 : 0, held ? .22 + .1 * Math.sin(G.t * 4.4) : 0);
    if (a > 0) cuGlow(x, y - 8, 18, a, NOTE_GLOW[id]);
  }
  if (g.dab) for (let i = 0; i < 3; i++) drawSparkle(OWL_CU.at[0] - 9 + i * 3, OWL_CU.at[1] - 6 - i * 2, t + i * .3, true);
  owlStones(g);
}
// the song's places, a row of stones: each fills as the owl sings it, they empty
// for her turn, and fill again as she sings
function owlStones(g) {
  if (g.phase === 'wrap' || g.flyT) return;
  const mine = g.phase === 'teach' || g.phase === 'sing', got = mine ? g.song : g.input, n = mine ? 3 : owlLen(g);
  const pitch = 16, x0 = Math.round(OWL_CU.w / 2 - (n * pitch - 2) / 2);
  const melt = g.phase === 'echo' ? 1 - (G.t - g.doneAt) / .35 : 1;       // the owl's notes melt away as her turn starts
  const next = g.phase === 'echo' || g.phase === 'teach' ? got.length : -1, w = g.wrong && G.t - g.wrong.t < .9 ? g.wrong : null;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * pitch, c = g.calls.find(c => c.i === i && c.sung), y = OWL_CU.slotY - (c && G.t - c.t < .45 ? Math.round(Math.sin((G.t - c.t) / .45 * Math.PI) * 2) : 0);
    if (i < got.length) sprite('cu_note_' + got[i], x, y);
    else if (w && w.i === i) sprite('cu_note_' + w.id, x + Math.round(Math.sin(G.t * 40)), y);
    else {
      sprite(i === next ? 'cu_slot_on' : 'cu_slot', x, y);
      if (c && (g.phase === 'listen' || (g.phase === 'echo' && melt > 0))) sprite('cu_note_' + c.id, x, y, g.phase === 'echo' ? melt : 1);
    }
  }
}
function owlWoodItems(items, t) {
  if (!OWL_.rects) return;
  owlArt(Z);
  songItems(items);
  const E = OWL_.end;
  if (E) {
    if (E.fly) {
      const k = Math.min(1, (G.t - E.fly) / OWL_FLY), [x, y] = flightAt(E, k), flap = Math.floor(t * 9) % 2;
      items.push([k > .85 ? y : 9999, () => feet(k > .94 || !flap ? 'owl_fly1' : 'owl_fly0', x, y)]);
    } else items.push([E.land[1], () => feet(G.t - E.landed < 1.2 ? 'owl_joy' : 'owl_open', E.land[0], E.land[1])]);
    return;
  }
  if (W_.owl && !MG) { const [x, y] = W_.owl.at; items.push([y, () => feet(Math.floor(t * 2.5) % 5 ? 'owl_joy' : 'owl_closed', x, y)]); }
  if (!owlHere()) return;
  const [ox, oy] = OWL_AT, dark = night(), blink = (t % 4.1) < .14, wrapped = !!rxOf('owl').wrapped || owlS().nights > 0;
  let look;
  if (!dark) look = wrapped ? 'owl_band_closed' : 'owl_sleep';
  else if (!wrapped) look = G.t - OWL_.hootT < .38 ? 'owl_hurt_hoot' : 'owl_hurt_teary';
  else look = G.t - OWL_.hootT < .38 ? 'owl_band_hoot' : blink ? 'owl_band_closed' : 'owl_band_open';
  items.push([oy + 3, () => feet(look, wrapped ? OWL_NEAR[0] : ox, wrapped ? OWL_NEAR[1] : oy)]);
}
// its little calls in the dark (its own call, as dots), and the z's by day
function owlFx(t) {
  if (!OWL_.rects || !owlHere() || MG || OWL_.scene) return;
  const wrapped = !!rxOf('owl').wrapped || owlS().nights > 0, [ox, oy] = wrapped ? OWL_NEAR : OWL_AT;
  if (!night()) {
    const k = (t % 3) / 3;
    glyphs('z', ox + 7 + Math.round(k * 4), oy - 14 - Math.round(k * 8), '#ffffff', k < .7 ? .9 : (1 - k) * 3);
    return;
  }
  if (G.t > OWL_.callAt) {                                          // a small wobbly hoot now and then: here I am
    OWL_.callAt = G.t + 6 + rand() * 4;
    OWL_.puffs = [{t: G.t}, {t: G.t + .55}];
    OWL_.hootT = G.t;
    setTimeoutGame(() => { OWL_.hootT = G.t; }, .55);
  }
  for (const p of OWL_.puffs || []) hooPuff(p, ox, oy - 21, OWL_HOO);
}
// Her song, back at the ranch: once a night (not the night it came home), when she
// walks by the nest box, it sings the tune she taught it, and any time from its care
// card. The dots show over it as it sings, so it's there with the sound off too.
const OWL_TUNE_HOLE = [OWL_HOLE[0] + 2, OWL_HOLE[1] - 2];
function owlTune(at) {
  const m = memOf('owl');
  if (!m || !m.song || OWL_.tune) return false;
  OWL_.tune = {song: m.song, at, t0: G.t + .4, sung: 0};
  return true;
}
function owlTuneTick() {
  const T = OWL_.tune;
  if (!T) return;
  if (Z.id !== 'home') { OWL_.tune = null; return; }
  while (T.sung < T.song.length && G.t >= T.t0 + T.sung * .8) { owlNote(T.song[T.sung], T.at); OWL_.homeHoot = G.t; T.sung++; }
  if (G.t > T.t0 + T.song.length * .8 + 1.8) OWL_.tune = null;
}
function owlTuneDots() {
  const T = OWL_.tune;
  if (!T || G.t < T.t0 - .3) return;
  const end = T.t0 + T.song.length * .8 + 1.8, a = Math.min(1, (end - G.t) / .5);
  const bob = i => { const k = G.t - (T.t0 + i * .8); return k >= 0 && k < .45 ? Math.round(Math.sin(k / .45 * Math.PI) * 2) : 0; };
  const roof = T.at === OWL_ROOF;
  dotRow(T.song, T.at[0], T.at[1] - (roof ? 21 : 4), bob, a);
}
// at the ranch: in the nest box's hole by day, up on its roof at night
function owlHomeItems(items, t) {
  if (!rescued('owl') || !OWL_.rects) return;
  owlArt(Z);
  owlTuneTick();
  if (!night()) { items.push([475, () => sprite('owl_hole', OWL_HOLE[0], OWL_HOLE[1])]); return; }
  const [x, y] = OWL_ROOF, m = memOf('owl'), nk = nightKey();
  if (m && m.song && m.night !== nk && m.heard !== nk && !OWL_.tune && !G.busy &&
      Math.hypot(witch.x - OWL_HOME[0], witch.y - OWL_HOME[1]) < 40) { m.heard = nk; persist(); owlTune(OWL_ROOF); }
  if (G.t > OWL_.callAt && !OWL_.tune) { OWL_.callAt = G.t + 9 + rand() * 7; OWL_.homeHoot = G.t; OWL_.puffs = [{t: G.t}, {t: G.t + .55}]; setTimeoutGame(() => { OWL_.homeHoot = G.t; }, .55); }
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
// hoots and z's are drawn after the sky, so they show bright in the dark (game.js draws hearts there too)
const _drawHeartsOwl = drawHearts;
drawHearts = function (t) {
  _drawHeartsOwl(t);
  if (!save || !OWL_.rects) return;
  if (Z.id === 'whisperwood') { owlFx(t); songGlow(); }
  if (Z.id === 'home' && rescued('owl') && night() && !OWL_.tune) for (const p of OWL_.puffs || []) hooPuff(p, OWL_ROOF[0], OWL_ROOF[1] - 21, OWL_HOO);
  if (Z.id === 'home' && rescued('owl')) owlTuneDots();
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
    if (owlHere() && !save.met.includes('owl') && !save.tut.owlCall) {
      save.tut.owlCall = 1; persist();
      setTimeoutGame(() => toast('Whisperwood', 'A small, wobbly hoot from up by the Old Oak… Somebody needs you.', 'a_owl'), 3);
    }
  }
};
const _hintForOwl = hintFor;
hintFor = function () {
  if (Z.id === 'whisperwood' && owlHere()) return [night() ? 'Something small is hooting<br>by the Old Oak.' : 'Something is dozing among<br>the Old Oak’s roots.', true];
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
// Nora used to send her for a wing salve first. Now she just has a kind word for the owl, once.
const NORA_SALVE = 'An owl with a drooping wing? Poor thing, it’ll have bumped a branch in the wind. ' +
  'Wrap it snug, talk to it softly, and no fuss: owls hate a fuss. Sing to it! They like that.';
const _openTalkOwl = openTalk;
openTalk = function (n, said, mood) {
  if (said || !save || n.key !== 'mari' || !friend('mari').met || !save.met.includes('owl') || hasSalve() || rescued('owl')) { _openTalkOwl(n, said, mood); return; }
  const f = friend('mari');                                       // the day's hello still counts
  if (!f.talked) { f.talked = true; f.pts += 1; hearts.push({x: n.x, y: n.y - 52, t: G.t}); }
  f.n++;
  owlS().salve = true;
  persist();
  _openTalkOwl(n, NORA_SALVE, 'open');
};

// ------------------------------------------------------------------ the journal, Up next, the dormouse
RESCUE_LINE.owl = () => {
  const rx = rxOf('owl'), wrapped = rx.wrapped || owlS().nights;
  if (wrapped) return 'By the Old Oak, its wing wrapped. It wants to learn a song of yours: go back and teach it!';
  return rx.round ? 'By the Old Oak. You’ve been singing its song back: go back and sing the rest!' : 'A hurt wing, by the Old Oak in Whisperwood. Go and help it!';
};
function owlIdea() {
  const rx = rxOf('owl'), r = zones.whisperwood.Z.rescues.owl, wrapped = !!(rx.wrapped || owlS().nights);
  if (!save.met.includes('owl')) return {key: 'meet:owl', icon: 'paw', text: 'Someone needs help in Whisperwood', zone: 'whisperwood', at: r.at, plain: RESCUE_MEET.owl};
  return {key: 'back:owl' + (wrapped ? 'w' : ''), icon: 'a_owl', text: wrapped ? 'Teach the owl a song' : 'Help the little owl', zone: 'whisperwood', at: r.at,
    plain: wrapped ? 'It’s by the Old Oak, its wing wrapped. Tap it, then play it any three notes on the singing mushrooms.'
      : 'It’s at the foot of the Old Oak. Tap it, listen, then sing its song back on the singing mushrooms. It sings a little more each time.'};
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
  return {text: 'That poor little owl by the Old Oak… Go and see it. Listen close, and sing its song back on the mushrooms: owls love a song.'};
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
// its care card: the song she taught it, to hear again
const _openCareOwl = openCare;
openCare = function (k) {
  _openCareOwl(k);
  const m = memOf('owl'), row = $('#sheet-body .devrow');
  if (k !== 'owl' || !m || !m.song || !row) return;
  const dots = m.song.map(id => `<span class="tune">${'<i></i>'.repeat(NOTE_DOTS[id])}</span>`.replace(/<i>/g, `<i style="background:${NOTE_INK[id]}">`)).join('');
  row.insertAdjacentHTML('beforeend', `<button class="btn sm" data-tune="1">Our song ${dots}</button>`);
  row.querySelector('[data-tune]').addEventListener('click', () => { closeSheet(); owlTune(night() ? OWL_ROOF : OWL_TUNE_HOLE); });
};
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

