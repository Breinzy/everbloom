// ------------------------------------------------------------------ Alec: her boyfriend, who came up to Everbloom with her
// He's with her from the very first scene of the story (intro.js), when she reads
// Nora's notice and he says "That's us, then", and he moved up with her. At home he has a little day of his
// own, by the valley's clock (ALEC_DAY): coffee at the counter first thing, a book
// on the porch bench in the morning, a potter round the garden after lunch, the
// armchair by the fire in the evening, and asleep in it by half nine, because he
// meant to wait up. Queso takes his lap whenever it's on offer.
// Tap him and she goes over: a hug if he's up and about, a word if he's reading, a
// kiss on the head if he's dozed off. What he says knows the hour, the weather, the
// animals she's brought home (the newest one first, the day it comes and the day
// after), and how long they've lived at Everbloom.
// He's drawn from the villagers' atlas (people.json, "alec"), but he isn't one of
// the townsfolk: he never goes to Bramblebrook, and there's no talk card, just him.

const alec = {x: 0, y: 0, path: [], dir: 'down', flip: false, fi: 0, ft: 0, anim: 'down_idle', moving: false,
              zone: null, pose: null, key: null, place: null, there: false, arrive: null, alpha: 1, fade: 0,
              hug: 0, look: 0, grin: 0, wanderAt: 0, checkAt: 0};

// where he can be: a spot to stand (or the floor in front of a seat) and, for a
// seat, where he sits on it (at), how (pose), and what it's drawn over (key)
const ALEC_PLACES = {
  counter: {zone: 'cabin', stand: [30, 268], dir: 'up', say: 'Alec is making coffee. It smells wonderful.'},
  chair: {zone: 'cabin', stand: [131, 122], at: [132, 113], pose: 'read', key: 114.4},
  doze: {zone: 'cabin', stand: [131, 122], at: [132, 113], pose: 'doze', key: 114.4},
  porch: {zone: 'home', stand: [266, 206], at: [266, 194], pose: 'read', key: 197.6},
  garden: {zone: 'home', stand: [318, 226], wander: [[318, 226], [300, 214], [346, 232], [262, 214], [330, 246]]},
};
// his day, by the hour he moves on to each
const ALEC_DAY = [[0, 'doze'], [6, 'counter'], [9, 'porch'], [13, 'garden'], [17, 'chair'], [21.5, 'doze']];
const ALEC_DOOR = {cabin: [97, 362], home: [297, 206]};    // how he comes and goes between them

function alecPlaceNow() {
  const d = new Date(clockNow()), h = d.getHours() + d.getMinutes() / 60;
  let p = ALEC_DAY[0][1];
  for (const [at, id] of ALEC_DAY) if (h >= at) p = id;
  return p;
}
const alecSeated = () => !!alec.pose && alec.pose !== 'hug';
const alecHere = () => alec.zone === G.zone && alec.alpha > 0;

// ------------------------------------------------------------------ where he is
// straight there, as if he'd been there all along
function alecSettle(id) {
  const P = ALEC_PLACES[id];
  alec.place = id; alec.zone = P.zone; alec.path = []; alec.arrive = null; alec.fade = 0; alec.alpha = 1;
  [alec.x, alec.y] = P.at || P.stand;
  alec.pose = P.pose || null; alec.key = P.key || null; alec.dir = P.pose ? 'down' : P.dir || 'down'; alec.flip = false;
  alec.there = true; alec.wanderAt = G.t + 4 + Math.random() * 6;
}
// up out of his seat, onto the floor in front of it
function alecStand() {
  if (!alecSeated()) { alec.pose = null; return; }
  const P = ALEC_PLACES[alec.place];
  if (P && P.stand) [alec.x, alec.y] = P.stand;
  alec.pose = null; alec.key = null;
  for (const m of typeof mates === 'undefined' ? [] : mates) if (m.habit && m.habit.id === 'lap') m.until = 0;   // Queso's off his lap
}
function alecWalk(to, arrive) {
  const spot = nearestFree(to[0], to[1]), path = spot && (findPathAround([alec.x, alec.y], spot, alec) || findPath([alec.x, alec.y], spot));
  if (!path) return false;
  alec.path = path; alec.arrive = arrive || null;
  return true;
}
// off to the next place in his day: on foot if she's there to see it
function alecGo(id) {
  const P = ALEC_PLACES[id];
  alec.place = id; alec.there = false;
  if (!alecHere()) {                                   // out of sight: he's simply there
    if (P.zone !== G.zone) { alecSettle(id); return; }
    const door = ALEC_DOOR[G.zone];                    // in through the door, then over
    alecSettle(id); alec.pose = null; alec.key = null; alec.there = false;
    [alec.x, alec.y] = door; alec.alpha = 0; alec.fade = 1;
    alecHeadTo(P);
    return;
  }
  alecStand();
  if (P.zone !== G.zone) {                             // out through the door
    if (!alecWalk(ALEC_DOOR[G.zone], () => { alec.fade = -1; })) alecSettle(id);
    return;
  }
  alecHeadTo(P);
}
function alecHeadTo(P) {
  if (!alecWalk(P.stand, () => alecArrive(P))) alecArrive(P);
}
function alecArrive(P) {
  alec.there = true;
  if (P.pose) { [alec.x, alec.y] = P.at; alec.pose = P.pose; alec.key = P.key; alec.dir = 'down'; alecLap(); }
  else alec.dir = P.dir || 'down';
  alec.wanderAt = G.t + 5 + Math.random() * 8;
}

// ------------------------------------------------------------------ his day going by
function alecTick(dt) {
  if (!save || !PE || !PE.folk.alec) return;
  if (alec.fade) {
    alec.alpha = clamp(alec.alpha + alec.fade * dt / .4, 0, 1);
    if (alec.fade < 0 && alec.alpha <= 0) { alec.fade = 0; alecSettle(alec.place); }   // gone in, and there now
    else if (alec.fade > 0 && alec.alpha >= 1) alec.fade = 0;
  }
  const busy = alec.hug > G.t || alec.look > G.t;
  if (!G.intro && !busy && G.t > alec.checkAt) {
    alec.checkAt = G.t + .5;
    const want = alecPlaceNow();
    if (want !== alec.place) alecGo(want);
    else if (!alec.there && !alec.path.length && !alec.fade && alec.zone === G.zone) alecHeadTo(ALEC_PLACES[want]);  // after a hug, back to it
    else if (alec.there && ALEC_PLACES[want].wander && G.t > alec.wanderAt && alecHere()) {                       // a potter round the garden
      const W = ALEC_PLACES[want].wander, to = W[Math.floor(Math.random() * W.length)];
      alecWalk(to, () => { alec.dir = Math.random() < .5 ? 'down' : 'side'; alec.flip = Math.random() < .5; });
      alec.wanderAt = G.t + 9 + Math.random() * 12;
    }
  }
  alec.moving = !busy && step(alec, dt, WALK_SPEED);
  if (!alec.moving && !alec.path.length && alec.arrive) { const f = alec.arrive; alec.arrive = null; f(); }
  const anim = alec.moving ? `${alec.dir}_walk` : alec.hug > G.t ? 'side_hug' : alecSeated() ? `down_${alec.grin > G.t ? 'sitgrin' : alec.pose}` :
               alec.grin > G.t && alec.dir === 'down' ? 'down_grin' : `${alec.dir}_idle`;
  const A = PE.folk.alec.anims[anim] || PE.folk.alec.anims.down_idle;
  animate(alec, anim, A.frames.length, i => Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms, dt);
}

// ------------------------------------------------------------------ drawing him
const ZZZ = ['kkk', '..k', '.k.', 'kkk'];
function drawAlec() {
  const A = PE.folk.alec.anims[alec.anim] || PE.folk.alec.anims.down_idle;
  const [sx, sy] = A.frames[alec.fi % A.frames.length], [cw, ch] = PE.cell, [ax, ay] = PE.feet;
  const fx = q(alec.x), fy = q(alec.y), side = alec.anim.startsWith('side');
  ctx.globalAlpha = alec.alpha;
  if (!alecSeated()) { ctx.fillStyle = 'rgba(30,60,20,.28)'; ctx.fillRect(fx - 6, fy, 12, 1); ctx.fillRect(fx - 4, fy + 1, 8, 1); }
  ctx.save();
  if (side && alec.flip) { ctx.translate(fx * 2, 0); ctx.scale(-1, 1); }
  ctx.drawImage(peopleImg, sx, sy, cw, ch, fx - ax, fy - ay, cw, ch);
  ctx.restore();
  if (alec.pose === 'doze') {                          // little z's, drifting up off him
    for (let i = 0; i < 2; i++) {
      const k = (G.t / 2.2 + i * .5) % 1;
      ctx.globalAlpha = alec.alpha * (k < .2 ? k / .2 : k > .8 ? (1 - k) / .2 : 1);
      grid(ZZZ, alec.x + 6 + k * 6 + i * 2, alec.y - 44 - k * 12, {k: '#f3eaff'});
    }
  }
  ctx.globalAlpha = 1;
}
function alecItems(items) {
  if (alec.zone !== G.zone || alec.alpha <= 0 || !peopleImg || !PE.folk.alec) return;
  items.push([alec.key || alec.y + .1, drawAlec]);
}

// ------------------------------------------------------------------ her and him: tap him and she goes over
function alecHit(x, y) {
  if (!alecHere()) return false;
  const top = alecSeated() ? 40 : 52;
  return Math.abs(x - alec.x) <= 10 && y >= alec.y - top && y <= alec.y + 4;
}
function alecTap(x, y) {
  if (!save || G.intro || !alecHit(x, y)) return false;
  alec.look = G.t + 6;                                 // he waits for her
  if (alec.moving || alec.path.length) { alec.path = []; alec.arrive = null; alec.there = false; }
  if (alecSeated()) {
    const side = witch.x < alec.x ? -1 : 1, spot = [alec.x + 23 * side, alec.y + 8];      // beside the chair, not on its arm
    const by = () => { witch.dir = 'side'; witch.flip = alec.x > witch.x; setTimeoutGame(alecSit, .15); };
    if (Math.hypot(witch.x - spot[0], witch.y - spot[1]) < 6 || !walkTo(spot[0], spot[1], by)) by();
    return true;
  }
  const side = witch.x < alec.x ? -1 : 1, spot = [alec.x + 11 * side, alec.y];
  const hug = () => setTimeoutGame(alecHug, .1);
  if (Math.hypot(witch.x - spot[0], witch.y - spot[1]) < 4 || !walkTo(spot[0], spot[1], hug)) hug();
  return true;
}
// a hug: side on to each other, his arm round her, and hearts
function alecHug() {
  const side = witch.x < alec.x ? -1 : 1;
  if (Math.abs(witch.y - alec.y) > 6 || Math.abs(Math.abs(witch.x - alec.x) - 11) > 5) {     // he steps in the rest of the way
    alec.x = witch.x - 11 * side; alec.y = witch.y;
  }
  witch.dir = 'side'; witch.flip = side < 0; witch.anim = 'side_idle';
  alec.dir = 'side'; alec.flip = side > 0; alec.pose = null; alec.there = false;     // and back to what he was doing after
  alec.hug = G.t + 1.9; alec.look = G.t + 3.4;
  const mx = (witch.x + alec.x) / 2;
  for (let k = 0; k < 3; k++) hearts.push({x: mx + (k - 1) * 5, y: alec.y - 56 - k * 3, t: G.t + .25 + k * .35});
  setTimeoutGame(() => { if (alec.zone === G.zone) bubble(alecLine(false), alec.x, alec.y - 58, 3.6); }, 1.6);
  alecSaid();
}
// a word with him in his chair, or a kiss on the head if he's dozed off
function alecSit() {
  hearts.push({x: alec.x, y: alec.y - 44, t: G.t + .1});
  if (alec.pose !== 'doze') alec.grin = G.t + 2.4;          // he looks up and beams
  if (alec.pose === 'doze') setTimeoutGame(() => hearts.push({x: alec.x + 4, y: alec.y - 48, t: G.t}), .4);
  bubble(alecLine(alec.pose === 'doze'), alec.x, alec.y - 46, 3.6);
  alec.look = G.t + 1;
  alecSaid();
}
function alecSaid() {
  const S = alecSave();
  if (S.hi !== dayKey()) { S.hi = dayKey(); S.hugs = 0; }
  S.hugs = (S.hugs || 0) + 1; S.ever = 1;
  persist();
}
function alecSave() {
  if (!save.alec) save.alec = {since: new Date(clockNow()).setHours(0, 0, 0, 0)};
  const S = save.alec, r = save.rescued || [];
  if (!S.knew) S.knew = r.slice();                     // a game from before: old news
  else if (S.knew.length !== r.length) {                // someone new came home: he'll want to talk about it, today and tomorrow
    const fresh = r.filter(k => !S.knew.includes(k) && ALEC_NEWS[k]);
    if (fresh.length) S.news = {k: fresh[fresh.length - 1], day: dayNum()};
    S.knew = r.slice();
  }
  return S;
}
// which day at Everbloom it is
function alecDay() {
  const since = alecSave().since, today = new Date(clockNow()).setHours(0, 0, 0, 0);
  return Math.round((today - since) / 864e5) + 1;
}

// ------------------------------------------------------------------ what he says
const ALEC_SAYS = {
  morning: ['“Morning, you. Coffee’s on.”', '“Morning. Yuuki stole my sock again. I’m letting her have it.”',
            '“Morning! Slept like a log. A very happy log.”', '“Morning. The birds here are so loud. I love it.”'],
  day: ['“Having fun out there?”', '“You’ve got mud on your nose. No, leave it. It suits you.”', '“This place suits you, you know.”',
        '“Pika barked at a leaf for ten minutes. She won.”', '“Queso has decided my lap is his. I’ve been told.”',
        '“I could get used to this.”', '“Go on, I’ll be here. Bring me back a story.”'],
  evening: ['“Come and sit by the fire.”', '“Just one more chapter. Then I’m all yours.”', '“Good day? You look happy. Happy and muddy.”',
            '“The fire’s lovely. You’re lovelier. Sorry. That was a lot.”'],
  wet: ['“Proper rain. Good day for staying in, if you fancy it.”', '“Listen to that rain. Cosy, isn’t it?”'],
  snow: ['“Snow! Pika’s pretending she doesn’t like it.”'],
  doze: ['Alec mumbles something about pancakes, and smiles in his sleep.', '“Mm… wasn’t asleep. Just resting my eyes.”',
         '“Zzz… love you… zzz.”', 'Alec’s fast asleep. You tuck the blanket round him.'],
};
// the latest friend home, the day it came and the day after
const ALEC_NEWS = {
  fox: '“The fox kit’s curled up in the basket! It looked right at me. I think we’re friends now. From a distance.”',
  bunny: '“That bunny keeps doing little jumps in the air. Is that normal? It looks so happy.”',
  hedgehog: '“There’s a hedgehog snuffling about out there. I think it snores. I love it.”',
  fawn: '“I saw the fawn from the window, wobbling about on those long legs. I may have cried a bit.”',
  owl: '“Something hooted at me from the nest box last night. I hooted back. We talked for ages. I think it was about you.”',
  redpanda: '“A red panda. A real red panda, in our tree. I keep going out to check it’s still real.”',
  goat: '“You got Nora’s goat kid down off a mountain? Of course you did.”',
  otter: '“There’s an otter in our pond, doing loops. Loops! I watched it for an hour.”',
  dragon: '“Theo came past with a scruffy little dog at his heels, grinning ear to ear. Was that you?”',
};
function alecLine(dozing) {
  if (dozing) return oneOf(ALEC_SAYS.doze);
  const h = new Date(clockNow()).getHours(), S = alecSave(), first = S.hi !== dayKey();
  const n = (save.rescued || []).length, day = alecDay(), wx = weatherNow();
  if (first && h >= 5 && h < 11) return oneOf(ALEC_SAYS.morning);
  const news = S.news && dayNum() - S.news.day <= 1 && ALEC_NEWS[S.news.k];
  if (news && S.newsSaid !== dayKey()) { S.newsSaid = dayKey(); return news; }
  const extra = news ? [news] : [];
  if (n === 1) extra.push('“Your first rescue! I’m so proud of you.”');
  if (n >= 2) extra.push(`“That’s ${n} animals now. Hazel would be proud of you.”`);
  if (day === 7) extra.push('“A whole week here already. Feels like we’ve always lived here.”');
  if (day >= 8) extra.push(`“Day ${day} at Everbloom. Best thing we ever did.”`, '“I don’t miss the city. Not one bit.”');
  if (wx === 'snow') extra.push(...ALEC_SAYS.snow);
  else if (wetOut()) extra.push(...ALEC_SAYS.wet);
  const pool = h < 11 ? ALEC_SAYS.morning.slice(0, 1) : h < 17 ? ALEC_SAYS.day : ALEC_SAYS.evening;
  return Math.random() < .45 && extra.length ? oneOf(extra) : oneOf(pool);
}

// ------------------------------------------------------------------ Queso, on his lap whenever he's in the armchair
// (and if Queso had the chair first, he simply stays put, on Alec)
function alecLap() {
  if (!alecInChair() || typeof mates === 'undefined') return;
  const lap = HABITS.cat.find(h => h.id === 'lap');
  for (const m of mates) if (m.key === 'cat' && m.habit && m.habit.id === 'chair' && !m.plan.length && !m.path.length && !m.hop) settle(m, lap);
}
HABITS.cat.push({id: 'lap', at: [132, 108], base: 114.7, perch: true, anim: 'down_sleep', secs: [40, 90], w: 6,
  say: ['Queso is asleep on Alec’s lap. Neither of them is moving. Ever.', 'Queso has Alec pinned to the chair. Alec doesn’t mind.']});
const alecInChair = () => alec.zone === 'cabin' && alec.there && alecSeated() && (alec.place === 'chair' || alec.place === 'doze');
const _pickA = pick;
pick = function (m, still) {
  for (let i = 0; i < 10; i++) {
    const h = _pickA(m, still);
    if (h.id === 'lap' ? alecInChair() : !(h.id === 'chair' && (alec.place === 'chair' || alec.place === 'doze'))) return h;   // his chair, then
  }
  return HABITS[m.key][0];
};

// a tip, the first time he's about (farm.js shows them, in order)
TIPS.splice(1, 0, {key: 'alec', text: 'Tap Alec for a hug', at: () => alecHere() && !alec.moving && [alec.x, alec.y - (alecSeated() ? 46 : 58)],
  when: () => alecHere() && !alec.moving && idleFor(2), done: () => save.alec && save.alec.ever, secs: 8});

// ------------------------------------------------------------------ hooks
const _cabinTickA = cabinTick;
cabinTick = function (dt) { _cabinTickA(dt); alecTick(dt); };
const _cabinItemsA = cabinItems;
cabinItems = function (items, t) { _cabinItemsA(items, t); alecItems(items); };
const _townTapA = townTap;
townTap = function (x, y) { return alecTap(x, y) || _townTapA(x, y); };
// in a new place: he's wherever his day has him (the story puts him where it likes)
const _zoneEnteredA = zoneEntered;
zoneEntered = function (id) {
  if (!G.intro && save) {                              // first, so Queso knows if there's a lap going
    alecSave();
    alec.hug = 0; alec.look = 0;
    alecSettle(alecPlaceNow());
  }
  _zoneEnteredA(id);
  if (!G.intro && save) alecLap();
};
