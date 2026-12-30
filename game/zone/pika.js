'use strict';
// Pika sees things.
//
// The paw button, then Pika: she sits up very straight and shuts her eyes, and
// what's next for them floats up over her head in a little gold ring: whoever on
// the path (path.js) needs help now. Then she says it in a few words, and a marker
// goes up over the place, wherever it is: at the edge of the screen while it's a
// way off, with a pointer turned towards it, and over the thing itself once she's
// near, with gold paw prints along the ground to walk on. A card at the top says
// where. She walks there (and sees what there is to see on the way); only home's a
// button. The marker never sits on top of words: it's gone while they're up.
//
// It stays up, step after step (Bram and his rod, then the lake, then the reeds), till
// that friend is home, or she shuts it. Ask again on the way and Pika says how it's
// done. It goes up by itself when she says yes to one of the dormouse's leaves
// (leafpost.js): Pika's there for when she's lost the thread. Nothing shows until she asks: the paw button only shimmers now and then.
//
// An idea tapped in the journal gets the same marker, for just that one thing.
//
// save.pika: {on, asked}. Loaded after path.js; shares the page's globals.

const pikaS = () => save.pika || (save.pika = {on: false, asked: 0});
const VS = {t: -9, on: false, o: null, again: false, said: false, flown: false};
const MK = {on: false, x: 0, y: 0, key: '', icon: '', label: '', from: null, steps: 0};
const TRL = {pts: [], key: '', x: -99, y: -99, t: -9, len: 0};

// ------------------------------------------------------------------ where she is
const pikaIs = () => pup.key === 'blonde' ? pup : tag.on && tag.key === 'blonde' ? tag : (typeof mates !== 'undefined' && mates.find(m => m.key === 'blonde')) || null;
// what's next: the next friend on the path; with everyone home, whatever's nicest just now
// (while nobody's calling it's somewhere to have a look round: roam.js; once the valley's all home it's the friends down the mine, if she's the sort who goes down there; if she never has, it's anything else first)
const pikaGoal = () => rescueIdea() || resting() && roamIdeas()[0] || save.mine && save.mine.deepest > 0 && caveIdea() || nxAll()[0] || caveIdea() || null;
// the next step for whoever the marker's up for: somebody down the mine, if that's who she chose; if not, whoever's next
const goalFor = who => CAVERS.includes(who) ? caveIdea(who) : ISLANDERS.includes(who) ? isleIdea(who) : rescueIdea();

// ------------------------------------------------------------------ what she sees, in a few words
const WHO_SEES = {
  bunny: 'Long ears, caught in old rope, deep in the brambles.',
  hedgehog: 'Someone very small and very prickly, shivering by the leaf pile.',
  otter: 'Someone small on the mill pond, with old logs jammed all round.',
  fawn: 'Little hoofprints, going into the reeds.',
  redpanda: 'A stripy tail, high up in the old pine.',
  goat: 'Four little hooves on a tall rock, and no way down.',
  owl: 'A wing held very still, at the foot of the Old Oak.',
  dragon: 'Two bright eyes, in the dark under the stone bridge.',
  batpup: 'Something fluffy and frightened, hanging in the dark.',
  mole: 'Someone going round and round and round, under the ground.',
  axolotl: 'A little smile, in a pool that’s nearly dry.',
  tortoise: 'Somebody small, behind a heap of warm stones.',
  snowleopard: 'A very long tail, behind a pillar of ice.',
};
const DOG_SEES = {
  biscuit: 'A very round bottom, stuck in a rabbit hole.',
  juniper: 'A snowdrift. It’s breathing.',
  clementine: 'Two velvet ears, deep in the ferns.',
  domino: 'A spotty tail, under an old boat.',
};
function pikaSees(o) {
  const k = o.key;
  if (k === 'fox:log') return 'A fox kit in the hollow log, holding its breath.';
  if (k === 'rod') return `Bram, ${lc(whereNow('bram')).replace(/^now /, '')}. He knows the way through the brambles.`;
  if (o.sleep) return `${o.sleep}, fast asleep. And your own bed, with the covers turned down.`;
  if (k === 'stag:stones') return 'Starlight, between two old stones above the Old Oak.';
  if (k === 'stag:go' || k === 'stag:play') return 'Antlers full of stars. He’s waiting, past the mist.';
  if (k === 'wake') return 'Somebody very small, fast asleep, in the roots of the old stump.';
  if (k.startsWith('dogcall:')) return DOG_SEES[k.slice(8)];
  if (k.startsWith('dog:')) return DOG_SEES[k.slice(4)];
  if (k === 'pup:theo') return 'Theo, hopping from foot to foot. Go and tell him!';
  if (k === 'pup:ada') return 'Ada, with her arms folded. She’s wavering.';
  return WHO_SEES[o.who] || `${o.text}.`;                           // everyone's home: a nice thing to do
}
// whose picture: the friend's own (that's the clairvoyant part)
function pikaArt(o) {
  const w = o.who;
  if (o.key === 'rod' || o.sleep || !w) return {icon: o.icon};
  if (w.startsWith('dog:')) return {icon: `dog_${w.slice(4)}_${dogStage(w.slice(4)) === 'found' ? 'joy' : 'teary'}`};
  const A = ANIMALS[w];
  return {icon: A ? A.icon : o.icon};
}
const artOf = (o, w, h) => { const i = pikaArt(o).icon; return fitImg(ITEMS[i] ? ITEMS[i].icon : i, w, h); };

// ------------------------------------------------------------------ asking her
pikaAsk = function () {
  if (!save || G.intro || G.fade || VS.on) return;
  save.tut.sniffed = 1;
  if (mm()) { if (ready('blonde')) mineSniff(); return; }               // down the mine, what's next is always down (mine.js)
  if (lostNeeding('blonde') && ready('blonde') && dogPaw()) return;    // a lost dog, here: she follows her nose, and you follow her (lostdogs.js)
  vision();
};
function vision() {
  const P = pikaIs(), o = pikaGoal();
  pikaS().asked++; persist();
  if (P) {
    P.happy = 0;
    if (P === pup || P === tag) { P.act = 'down_poise'; P.actUntil = G.t + 3; P.dir = 'down'; if (P === pup) P.hold = false; }
    else if (!P.fit && !P.rub && !P.bark && !P.hop && !P.held && !(P.habit && P.habit.id === 'nap')) mateHello(P, false);
  }
  VS.on = true; VS.t = G.t; VS.o = o; VS.said = VS.shown = false;
  VS.again = !!(o && G.way && G.way.goal && G.way.key === o.key);
  $('#vision-in').innerHTML = o ? artOf(o, 56, 50) : fitImg('heart', 48, 44);
  const v = $('#vision');
  v.className = 'off'; void v.offsetWidth; v.className = 'on';
  if (sfxOn()) FX.jingle('vision');
}
JINGLES.vision = [[69, 0, 1.6, .6], [76, .16, 1.6, .6], [81, .34, 1.8, .7], [88, .58, 2.2, .8], [93, 1.1, 2.4, .6]];
function visionTick() {
  if (!VS.on) return;
  const k = G.t - VS.t, v = $('#vision'), P = pikaIs(), at = P && onScreenAt(P) ? P : witch, o = VS.o;
  const gone = sheetOpen() || G.fade || G.talk || uiOn('#map') || MG;
  // over her head, and clear of the edges
  const x = clamp((at.x - cam.x) * PXK(), 62, VIEW.w - 62), y = Math.max(150, (at.y - cam.y) * PXK() - (at === witch ? 176 : 104));
  v.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  VS.x = x; VS.y = y;
  if (!VS.shown && k > 1.05) { VS.shown = true; v.classList.add('clear'); }
  if (!VS.said && (k > 1.9 || gone)) {
    VS.said = true;
    if (!o) pawSay('Pika looks, and looks, and curls up. Everyone’s home. Nobody needs a thing tonight.', 4.6);
    else goalOn(o, true, VS.again);
  }
  if (k > 2.7 || gone) { VS.on = false; v.className = 'off'; }
}
const onScreenAt = a => a.x > cam.x + 6 && a.x < cam.x + VW - 6 && a.y > cam.y + 60 && a.y < cam.y + VH - 50;

// ------------------------------------------------------------------ the goal: on till that friend's home, step after step
function goalSet(o) {
  follow(o);
  Object.assign(G.way, {goal: true, who: o.who || null, art: pikaArt(o), mine: o.mine, asked: !o.who && !nxAll().some(s => s.key === o.key)});    // (asked: she wants to go there, though it isn't on her list)
  pikaS().on = !!o.who; pikaS().who = o.who || null; persist();
}
function goalOn(o, fly, again) {
  goalSet(o);
  if (fly) MK.from = [VS.x, VS.y];
  if (again) goalCard(o, 12, 'Pika knows how', o.plain);               // asked again on the way: how it's done
  else goalCard(o, 10, 'Pika sees', pikaSees(o));
}
function goalOff() {
  if (save && save.pika) { save.pika.on = false; persist(); }
  if (G.way) G.way = null;
  show('#goal', false);
}
let goalAcc = 0;
const _wayTickPika = wayTick;
wayTick = function (dt) {
  if (save && !G.intro) {
    nudgeTick(dt);
    if (save.pika && save.pika.on && !G.way && !VS.on && !G.fade && (goalAcc -= dt) <= 0) {     // a game opened again: it's still up
      goalAcc = 1;
      const o = goalFor(save.pika.who);
      if (o) goalSet(o); else goalOff();
    }
  }
  if (uiOn('#goal') && (G.t > (G.goalUntil || 0) || sheetOpen() || G.talk || uiOn('#toast') || uiOn('#map') || uiOn('#gift') || uiOn('#loot') || uiOn('#catch') || uiOn('#pawmenu') || MG)) show('#goal', false);
  if (!G.way || !G.way.goal) { _wayTickPika(dt); return; }
  if (G.fade || (goalAcc -= dt) > 0) return;
  goalAcc = .5;
  const w = G.way;
  if (w.asked) {                                                      // over when she's there
    const P = Z.id === w.zone && nxAt(w);
    if (P) { if (Math.hypot(witch.x - P[0], witch.y - P[1]) < 34) stopWay(true); } else if (Z.id === w.zone) stopWay();              // (the card stays its time: it says what to look for)
    if (G.way && G.t - w.since > 600) goalOff();
    return;
  }
  if (!w.who) {                                                       // just a nice thing to do: over once it's done, or she's there
    if (!nxAll().some(s => s.key === w.key)) goalOff(); else if (w.at === null && Z.id === w.zone) stopWay();
    return;
  }
  const o = goalFor(w.who);
  if (!o || o.who !== w.who || pathDone(w.who)) { goalOff(); return; }       // home and dry (and the dormouse has the next)
  if (o.key === w.key || modal() || MG) return;                        // she's in the middle of something: what's next can wait
  goalSet(o);                                                         // on to the next step
  goalCard(o, 7);
};
// tapped in the journal: the same marker, for that one thing
const _followPika = follow;
follow = function (s) { _followPika(s); G.way.icon = s.icon; G.way.who = s.who || null; G.way.art = s.who ? pikaArt(s) : {icon: s.icon}; if (save.pika) save.pika.on = false; };
const _stopWayPika = stopWay;
stopWay = function (arrived) { const w = G.way; _stopWayPika(arrived); if (w && w.goal && save.pika) { save.pika.on = false; persist(); } };

// ------------------------------------------------------------------ the card at the top: what, and where
const goalPlace = o => o.zone === Z.id ? null : MAP_PLACES.find(p => p.zone === o.zone);
function goalCard(o, secs, kick, line) {
  const p = goalPlace(o), go = p && ['home', 'cabin'].includes(p.zone) && !atHome(), g = $('#goal');     // only home's a button
  $('#goal-ic').innerHTML = artOf(o, 40, 38);
  $('#goal-kick').textContent = kick || 'Next';
  $('#goal-text').textContent = line || o.text;
  g.classList.toggle('says', !!line);
  $('#goal-where').textContent = o.mine ? `The mine, floor ${o.mine}` : o.zone === Z.id ? 'Close by. Follow the paw prints!' : p ? placeName(p) : nxPlace(o.zone);
  g.classList.toggle('low', (witch.y - cam.y) * PXK() < 262);           // she's up at the top herself: out of her way
  $('#goal-go').classList.toggle('gone', !go);
  G.goalNow = o; G.goalUntil = G.t + secs;
  if (uiOn('#toast')) hideToast();
  show('#goal', true);
}
$('#goal-go').addEventListener('click', () => {
  const p = G.goalNow && goalPlace(G.goalNow);
  show('#goal', false);
  if (p && !G.busy && !G.fade) goHome(p);
});
$('#goal-x').addEventListener('click', () => { if (learning()) show('#goal', false); else goalOff(); });      // (while it's all new, the card goes and the marker stays)
const _toastPika = toast;
toast = function (a, b, c) { if (uiOn('#goal')) show('#goal', false); _toastPika(a, b, c); };
const _zoneEnteredPika = zoneEntered;
zoneEntered = function (id) {
  _zoneEnteredPika(id);
  TRL.pts = []; TRL.key = ''; MK.on = false; MK.from = null;
};                                                                       // (the marker's up, with their picture on it: nothing needs saying again)

// ------------------------------------------------------------------ the marker
// where its middle goes on the screen, in the page's own pixels, and which way it points
const MARK = 25, TIP = 37, ROUND = 44;                              // its radius, how far out the pointer's tip is, and what it keeps clear of buttons (its tap's a bit bigger than it is)
function markAt(a) {
  const px = (a.x - cam.x) * PXK(), py = (a.y - cam.y) * PXK(), [sx, sy] = STEP[a.dir];
  const x = px - sx * TIP, y = py - sy * TIP;
  let top = document.body.classList.contains('hearts-on') ? 146 + VIEW.st : 122 + VIEW.st;
  for (const k of ['#toast', '#goal']) if (uiOn(k) && !$(k).classList.contains('low')) top = Math.max(top, $(k).offsetTop + $(k).offsetHeight + 42);   // under a note, never on its words
  const cx = clamp(x, 34, VIEW.w - 34), brush = $('#deco'), by = !brush.classList.contains('gone') && cx > brush.offsetLeft - ROUND;      // (that corner's the paintbrush's: the marker sits above it)
  const low = VIEW.h - VIEW.sb - (uiOn('#goal') && $('#goal').classList.contains('low') ? 112 + $('#goal').offsetHeight + 40 : 150);
  const cy = clamp(y, top, by ? Math.min(low, brush.offsetTop - ROUND) : low);
  const off = Math.abs(cx - x) > 3 || Math.abs(cy - y) > 3;
  return {x: cx, y: cy, off, by: by && cy > low - 60, ang: off ? Math.atan2(py - cy, px - cx) : Math.atan2(sy, sx)};
}
// is it on top of something she's reading?
const WORDS = ['#bubble', '#tip', '#leafnote', '#toast', '#goal', '#title', '#hintbar', '#unsaved'];
function overWords(x, y) {
  const s = stage.getBoundingClientRect(), k = s.width / VIEW.w || 1;
  return WORDS.some(w => {
    const e = $(w);
    if (!uiOn(w)) return false;
    const r = e.getBoundingClientRect(), [x0, y0, x1, y1] = [(r.left - s.left) / k, (r.top - s.top) / k, (r.right - s.left) / k, (r.bottom - s.top) / k];
    return r.width > 0 && x > x0 - 29 && x < x1 + 29 && y > y0 - 38 && y < y1 + 32;
  });
}
wayOnScreen = a => { const m = markAt(a); return [cam.x + m.x / PXK(), cam.y + m.y / PXK()]; };
const wayHidden = () => !G.way || G.intro || G.fade || G.sleeping || sheetOpen() || G.talk || MG || G.scene || G.dmCard || uiOn('#map') || uiOn('#gift') || uiOn('#loot') || uiOn('#catch') || uiOn('#reel') || uiOn('#pres') || uiOn('#pawmenu') || uiOn('#iteminfo') || uiOn('#bug');
drawWay = function (t) {
  visionTick();
  const el = $('#mark'), a = wayHidden() || (VS.on && !VS.said) || mm() ? null : wayAnchor();
  if (!a) { if (MK.on) { MK.on = false; el.classList.add('off'); } return; }
  const w = G.way, m = markAt(a), art = w.art || {icon: 'paw'}, k = art.icon;
  if (MK.icon !== k) { MK.icon = k; $('#mark-ic').innerHTML = fitImg(ITEMS[k] ? ITEMS[k].icon : k, 34, 32); }
  if (!MK.on || MK.key !== w.key) {                                  // up it goes: out of what Pika saw, if she's just seen it
    if (MK.from) [MK.x, MK.y] = MK.from; else if (!MK.on) { MK.x = m.x; MK.y = m.y; }
    MK.ang = m.ang; MK.key = w.key; MK.from = null; MK.on = true; MK.off = m.off;
    el.classList.remove('off');
  }
  // still over the thing (no lag behind the ground), smooth when it goes from one to the other
  const far = Math.hypot(m.x - MK.x, m.y - MK.y), e = 1 - Math.exp(-G.dt * (far > 60 ? 5 : 14));
  if (!m.off && far < 6) { MK.x = m.x; MK.y = m.y; } else { MK.x += (m.x - MK.x) * e; MK.y += (m.y - MK.y) * e; }
  let d = m.ang - MK.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
  MK.ang += d * (1 - Math.exp(-G.dt * 12));
  const bob = m.off ? 0 : Math.round(Math.abs(Math.sin(t * 3.2)) * 5);
  el.style.transform = `translate(${MK.x.toFixed(1)}px, ${(MK.y - bob).toFixed(1)}px)`;
  $('#mark-ptr').style.transform = `rotate(${(MK.ang * 180 / Math.PI).toFixed(1)}deg)`;
  el.classList.toggle('shy', overWords(MK.x, MK.y));
  // which place it's in, if it isn't this one
  const label = Z.id === w.zone ? '' : nxPlace(w.zone);
  const lb = $('#mark-l');
  if (MK.label !== label) { MK.label = label; lb.textContent = label; lb.classList.toggle('gone', !label); MK.lw = lb.offsetWidth / 2 + 6; }
  if (label) { const sh = clamp(MK.x, MK.lw, VIEW.w - MK.lw) - MK.x, up = m.off ? Math.sin(m.ang) > (m.by ? -.5 : .5) : a.dir === 'down'; lb.style.transform = `translate(calc(-50% + ${sh.toFixed(1)}px), ${up ? -50 : 29}px)`; }
};

// ------------------------------------------------------------------ gold paw prints along the way
const PRINT = {up: ['..g.g..', 'g.g.g.g', 'g.....g', '..ggg..', '.ggggg.', '.gg.gg.'],
  down: ['.gg.gg.', '.ggggg.', '..ggg..', 'g.....g', 'g.g.g.g', '..g.g..'],
  left: ['.gg...', 'g...gg', '.g.ggg', 'g..gg.', '.g.ggg', 'g...gg', '.gg...'],
  right: ['...gg.', 'gg...g', 'ggg.g.', '.gg..g', 'ggg.g.', 'gg...g', '...gg.']};
function trailWork() {
  const w = G.way;
  if (!w || G.fade || mm() || Z.indoor && Z.id === w.zone) { TRL.pts = []; TRL.len = 0; return; }
  if (TRL.key === w.key + Z.id && G.t - TRL.t < 4 && Math.hypot(witch.x - TRL.x, witch.y - TRL.y) < 14) return;
  if (G.t - TRL.t < .35) return;
  TRL.key = w.key + Z.id; TRL.t = G.t; TRL.x = witch.x; TRL.y = witch.y;
  let to = null;
  if (Z.id === w.zone) to = nxAt(w);
  else {
    const l = nxRoute(Z.id, w.zone);
    if (l && l.exit) { const [x0, y0, x1, y1] = l.exit.box; to = [clamp((x0 + x1) / 2, 4, W - 4), clamp((y0 + y1) / 2, 4, H - 4)]; }
    else if (l) to = l.spot.stand || l.spot.at;
  }
  TRL.pts = []; TRL.len = to ? Math.hypot(to[0] - witch.x, to[1] - witch.y) : 0;
  if (!to || !free(witch.x, witch.y)) return;
  let end = nearestFree(to[0], to[1]), path = end && findPath([witch.x, witch.y], end);
  if (!path) { end = nearestReachable(to[0], to[1]); path = end && findPath([witch.x, witch.y], end); }
  if (!path || !path.length) return;
  // every 17 px back from the far end, so the prints stay where they are as she walks along them
  const line = [[witch.x, witch.y]].concat(path);
  let len = 0, need = 9, side = 1;
  for (let i = line.length - 1; i > 0; i--) {
    const [bx, by] = line[i], [ax, ay] = line[i - 1], L = Math.hypot(bx - ax, by - ay);
    if (!L) continue;
    const ux = (bx - ax) / L, uy = (by - ay) / L;
    while (need <= L) {
      const x = bx - ux * need, y = by - uy * need;
      TRL.pts.push({x: x - uy * 4 * side, y: y + ux * 4 * side, s: len + need, dir: Math.abs(ux) > Math.abs(uy) ? (ux > 0 ? 'right' : 'left') : (uy > 0 ? 'down' : 'up')});
      side = -side; need += 17;
    }
    need -= L; len += L;
  }
  TRL.len = len;
}
function drawTrail(t) {
  if (wayHidden() || (VS.on && !VS.said)) return;
  trailWork();
  const L = TRL.len;
  for (const p of TRL.pts) {
    const d = L - p.s;                                                // how far ahead of her, along the way
    if (d < 20 || d > 260 || !inView(p.x, p.y, 6)) continue;
    const near = Math.min(1, (d - 20) / 24), far = Math.min(1, (260 - d) / 80);
    const wave = Math.max(0, Math.sin(d * .032 - t * 3.4)), a = near * far * (.66 + .34 * wave * wave);
    const rows = PRINT[p.dir], x = Math.round(p.x) - 3, y = Math.round(p.y) - 3;
    ctx.globalAlpha = a * .75;
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'g') pix(x + i, y + j + 1, '#5a2f2a'); }));
    ctx.globalAlpha = a;
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'g') pix(x + i, y + j, wave > .85 ? '#fff6cf' : '#ffd23f'); }));
  }
  ctx.globalAlpha = 1;
}
const _drawTapsPika = drawTaps;
drawTaps = function (t) { drawTrail(t); _drawTapsPika(t); };
// gold motes, rising round Pika while she looks
const _drawQuirkFxPika = drawQuirkFx;
drawQuirkFx = function (t) {
  _drawQuirkFxPika(t);
  if (!VS.on) return;
  const P = pikaIs(), k = t - VS.t, at = P && onScreenAt(P) ? P : witch;
  for (let i = 0; i < 9; i++) {
    const ph = k * .9 - i * .17;
    if (ph < 0) continue;
    const u = ph % 1.1, a = i * 2.4 + k * 2.6, r = 15 * (1 - u * .5);
    if (u < .95) drawSparkle(at.x + Math.cos(a) * r, at.y - 2 + Math.sin(a) * r * .35 - u * 34, (u * 1.1 + i * .13) % .85, true);
  }
};

// ------------------------------------------------------------------ the paw button, shimmering: there's something next, if she'd like to know
let nudgeAcc = 0;
function nudgeTick(dt) {
  if ((nudgeAcc -= dt) > 0) return;
  nudgeAcc = .5;
  const on = !G.way && !VS.on && !modal() && !PAW.open && !mm() && (G.t < (G.nudgeUntil || 0) || idleFor(12)) && !!rescueIdea();
  if (on !== $('#sniff').classList.contains('nudge')) $('#sniff').classList.toggle('nudge', on);
}
$('#gift-ok').addEventListener('click', () => { G.nudgeUntil = G.t + 45; });

// ------------------------------------------------------------------ the map: a gold paw on the place
const _mapHtmlPika = mapHtml;
mapHtml = function () {
  const html = _mapHtmlPika(), w = G.way;
  if (!w) return html;
  const i = MAP_PLACES.findIndex(p => p.zone === w.zone);
  if (i < 0) return html;
  const art = w.art || {icon: 'paw'}, p = MAP_PLACES[i];
  return html + `<span class="mgoal" style="left: ${(p.at[0] / MAP_W * 100).toFixed(2)}%; top: ${(p.at[1] / MAP_H * 100).toFixed(2)}%"><span>${fitImg(ITEMS[art.icon] ? ITEMS[art.icon].icon : art.icon, 26, 24)}</span></span>`;
};
const _openMapPika = openMap;
openMap = function () {
  _openMapPika();
  const w = G.way, p = w && MAP_PLACES.find(p => p.zone === w.zone);
  if (uiOn('#map') && p && !inMine() && !placeHere(p)) mapNote(`${w.goal && !NX_KICK[w.key] ? 'Pika sees someone' : 'The marker’s'} at ${placeName(p).replace(/^Your /, 'your ')}. The paw prints will take you.`);
};

// ------------------------------------------------------------------ Yuuki's half of the paw: anything to find round here
// what's buried, she digs up; what's hidden, Pika's nose finds. Once a day each, in every place.
yuukiAsk = function () {
  if (dcIn(G.zone)) { pawSay('Nothing to dig up in here. (Please don’t dig the rug.)'); return; }
  if (!mm() && !lostNeeding('grey') && !buriedToday() && hiddenToday()) {
    if (ready('blonde') && pikaSniff()) { pawSay('Yuuki digs, and digs… nothing. Pika sighs, and puts her nose to the ground.', 3); return; }
    return;
  }
  if (!ready('grey')) return;
  if (mineDig()) return;                                               // down the mine (mine.js)
  if (lostNeeding('grey') && dogPaw()) return;                         // a neighbour's dog, stuck fast (lostdogs.js)
  if (buriedToday() && yuukiDig()) return;
  pup.happy = .8;
  pawSay(pupsOf().dug[G.zone] === dayKey() || pupsOf().sniffed[G.zone] === dayKey() ? 'They’ve found everything there is to find here today. More tomorrow!' : 'Nothing nearby for Yuuki to dig up.');
};
