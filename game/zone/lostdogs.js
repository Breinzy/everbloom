// The neighbours' lost dogs.
//
// Four friends in Bramblebrook have a dog who's gone missing: Rosie's corgi
// Biscuit, Bram's old husky Juniper, June's beagle Clementine and Felix's
// dalmatian Domino. Once a friend has two hearts they tell her about it, and it
// takes the right pup to bring the dog home: Yuuki digs out the stuck ones (a
// rabbit hole in Clover Meadow, a snowdrift on Mistpine Ridge), Pika follows the
// noses (a lead to sniff, a scent trail through Whisperwood or along Gull Cove).
// Found, the dog runs home; the next chat with its owner is the reunion, and
// after that the dog keeps them company about town.
//
// save.dogs: {biscuit: 'asked' | 'found' | 'home', ...}

const DOGS = {
  biscuit: {owner: 'rosie', name: 'Biscuit', breed: 'corgi', zone: 'meadow', by: 'warren', off: [34, 6], pup: 'grey', show: 'burrow',
    ask: 'Biscuit’s still not home. My corgi, round as a bun. She chases the rabbits in Clover Meadow, and I think one’s finally led her down a hole. Could Yuuki dig her out? I’d be ever so grateful.',
    lost: 'Rosie’s corgi. Stuck down a rabbit hole by the warren in Clover Meadow. A job for Yuuki.',
    wrong: 'Pika sniffs the wiggling bottom, then looks at you. Very stuck. This is a job for a digger: swap Yuuki in at the cabin.',
    found: 'Out pops Biscuit, dusty and delighted! She licks Yuuki’s whole face, then bolts for Bramblebrook.',
    thanks: 'BISCUIT! Oh, you round little rascal, look at the state of you! Thank you, love. And thank Yuuki. There’s a bun with her name on it, every day, forever.',
    after: 'Biscuit’s back in the bread window, snoring. Business has never been better.',
    pat: ['Biscuit wiggles her whole back end at you.', 'Biscuit sniffs your pockets for crumbs. Rosie’s been spoiling her.', 'Biscuit flops over for a belly rub. Her belly is mostly bun.']},
  juniper: {owner: 'bram', name: 'Juniper', breed: 'husky', zone: 'ridge', by: 'snowman', off: [-34, 14], pup: 'grey', show: 'drift',
    ask: 'My husky, Juniper. Went up Mistpine after the snow hares a few days back. Hasn’t come down. She’s strong, but she’s old. Your little grey one. She’s a digger, isn’t she?',
    lost: 'Bram’s old husky. Snowed in up on Mistpine Ridge, near the snowman. A job for Yuuki.',
    wrong: 'Pika touches noses with Juniper and sits, very concerned. She’s stuck fast in the snow. Bring Yuuki, the digger: swap her in at the cabin.',
    found: 'Yuuki digs like mad, and up bursts Juniper, frosty-whiskered and wagging! She shakes snow over everyone, then bounds off down the mountain.',
    thanks: 'Juniper. Daft old girl. …Thank you. Truly. Here, take these. And give your digger a scratch behind the ears from me.',
    after: 'Juniper sits on the jetty with me now. Scares the fish. Don’t care.',
    pat: ['Juniper leans her whole weight on your legs. It’s like being hugged by a rug.', 'Juniper sings you a little husky song. Bram pretends not to hear.', 'Juniper sniffs your hand, then goes back to watching the fish.']},
  clementine: {owner: 'june', name: 'Clementine', breed: 'beagle', zone: 'whisperwood', by: 'pick1', off: [-8, -30], pup: 'blonde', lead: 'lead_clementine',
    ask: 'Clementine’s been gone three days. My beagle, lemon and white, ears like velvet. She follows her nose into Whisperwood and forgets the way home. Here, take her lead. Maybe Pika could pick up her scent?',
    lost: 'June’s beagle. Wandered into Whisperwood after something smelly. Let Pika sniff her lead.',
    wrong: 'Yuuki sniffs Clementine’s lead, sneezes, and tries to eat it. Pika’s the nose of the family: swap her in at the cabin.',
    found: 'There she is! Clementine, curled up in the ferns with a very interesting mushroom. She bumps noses with Pika and trots off home.',
    thanks: 'Clementine! Your ears are full of burrs, you silly thing! Thank you, thank you. I’m pressing a flower for Pika. Two flowers. And these are for your garden.',
    after: 'Clementine helps me in the glasshouse now. Mostly by lying in the sun.',
    pat: ['Clementine sniffs your shoes very thoroughly. She’s investigating.', 'Clementine howls one small, polite howl at you.', 'Clementine rests her chin on your boot and sighs, happily.']},
  domino: {owner: 'felix', name: 'Domino', breed: 'dalmatian', zone: 'cove', by: 'hut', off: [-26, 16], pup: 'blonde', lead: 'lead_domino',
    ask: 'Domino slipped her lead at Gull Cove! My dalmatian: spots everywhere, can’t resist a gull. Here’s her lead. That fancy nose of Pika’s could find her, I’d bet the shop on it.',
    lost: 'Felix’s dalmatian. Ran off chasing gulls at Gull Cove. Let Pika sniff her lead.',
    wrong: 'Yuuki sniffs Domino’s lead, then sits on it. Pika’s the nose of the family: swap her in at the cabin.',
    found: 'Domino! Hiding under the beach hut, keeping a very close eye on a gull. She wriggles out, covered in sand, and hops into the Dumpling to wait for the ride home.',
    thanks: 'Domino! You’ve been in the sea again, haven’t you! Thank you, truly. I’ll tell everyone what you did. Twice. Here, on the house.',
    after: 'Domino’s the store’s new greeter. She greets everyone. Loudly. Twice.',
    pat: ['Domino offers you a slightly damp paw.', 'Domino has a new spot. It’s sand. Felix is very proud.', 'Domino barks at a gull. The gull does not care.']},
};
const DOG_KEYS = Object.keys(DOGS);
ITEMS.lead_clementine = {name: 'Clementine’s lead', plural: 'Clementine’s lead', kind: 'keep', icon: 'lead_clementine', note: 'June’s beagle is lost in Whisperwood. With Pika along, tap the paw there and let her sniff it.'};
ITEMS.lead_domino = {name: 'Domino’s lead', plural: 'Domino’s lead', kind: 'keep', icon: 'lead_domino', note: 'Felix’s dalmatian is lost at Gull Cove. With Pika along, tap the paw there and let her sniff it.'};
DOG_KEYS.forEach(k => ['open', 'teary', 'joy', 'closed'].forEach(m => giftImg(`dog_${k}_${m}`)));
['burrow0', 'burrow1', 'drift0', 'drift1', 'lead_clementine', 'lead_domino'].forEach(giftImg);

const dogsOf = () => save.dogs || (save.dogs = {});
const dogStage = k => dogsOf()[k] || null;
const dogOf = owner => DOG_KEYS.find(k => DOGS[k].owner === owner);
const DG = {lead: null, out: null, puffs: [], at: {}};

// where each one is: a little way from a place in its zone, on open ground
function dogAt(k) {
  if (DG.at[k]) return DG.at[k];
  const D = DOGS[k], zs = zones[D.zone];
  if (!zs) return null;
  const s = zs.Z.spots.find(s => s.id === D.by);
  if (!s) return null;
  const {GW, C, solid} = zs, ok = (x, y) => { const gx = Math.floor(x / C), gy = Math.floor(y / C); return gx >= 0 && !solid[gy * GW + gx]; };
  let at = [s.at[0] + D.off[0], s.at[1] + D.off[1]];
  if (!ok(at[0], at[1])) {
    for (let r = 2; r < 40 && !ok(at[0], at[1]); r += 2) for (let a = 0; a < 8; a++) { const x = s.at[0] + D.off[0] + Math.cos(a * Math.PI / 4) * r, y = s.at[1] + D.off[1] + Math.sin(a * Math.PI / 4) * r; if (ok(x, y)) { at = [x, y]; break; } }
  }
  return (DG.at[k] = [Math.round(at[0]), Math.round(at[1])]);
}
// the lost dog in this zone, if she's been asked to find it
const lostHere = () => DOG_KEYS.find(k => DOGS[k].zone === G.zone && dogStage(k) === 'asked');

// ------------------------------------------------------------------ asking: the friend's line, once they have two hearts
const _lineForLD = lineFor;
lineFor = function (k, f) {
  const d = dogOf(k);
  if (d && save && !G.intro && f.met && heartsOf(f.pts) >= 2 && !dogStage(d)) return dogAsk(d);
  if (d && dogStage(d) === 'found') return dogHome(d);
  const line = _lineForLD(k, f);
  return d && dogStage(d) === 'home' && line.includes(DOGS[d].name) ? DOGS[d].after : line;   // no more worrying, she's home
};
function dogAsk(k) {
  const D = DOGS[k];
  dogsOf()[k] = 'asked';
  if (D.lead) setTimeoutGame(() => gain(D.lead, 1, witch.x, witch.y - 30), .6);
  persist();
  setTimeoutGame(() => toast(`Lost: ${D.name}`, D.lost, `dog_${k}_teary`), 1.2);
  return D.ask;
}
function dogHome(k) {
  const D = DOGS[k], f = friend(D.owner), n = npc(D.owner);
  dogsOf()[k] = 'home';
  f.pts += 10;
  for (let i = 0; i < 5; i++) hearts.push({x: n.x - 8 + i * 4, y: n.y - 52, t: G.t + i * .15});
  if (D.lead && has(D.lead)) take(D.lead, 1);
  const seed = thankYou(D.owner);
  setTimeoutGame(() => { coins(80, n.x, n.y - 30); gain('seed_' + seed, 3, n.x, n.y - 30); }, .6);
  setTimeoutGame(() => toast(`${D.name} is home!`, `${FOLK[D.owner].name} is over the moon. +80 coins, +3 ${ITEMS['seed_' + seed].plural.toLowerCase()}.`, `dog_${k}_joy`), 1.4);
  persist();
  return D.thanks;
}
// the reunion's a happy face
const _openTalkLD = openTalk;
openTalk = function (n, said, mood) {
  const d = dogOf(n.key), was = d && dogStage(d);
  _openTalkLD(n, said, mood);
  if (!said && d && was === 'found' && dogStage(d) === 'home') drawFace($('#talk-face'), n.key, 'joy');
};

// ------------------------------------------------------------------ the paw, where a dog is lost (pups.js asks first)
function dogPaw() {
  const k = lostHere();
  if (!k) return false;
  const D = DOGS[k];
  if (pup.key !== D.pup) { pup.dir = 'down'; pup.happy = .6; bubble(D.wrong, witch.x, witch.y - 60, 4.2); return true; }
  if (D.pup === 'blonde') { pikaLead(k); return true; }
  const at = dogAt(k);
  if (!at) return false;
  yuukiLead(k);
  return true;
}
// a long way, in legs: she goes on ahead, then waits for you to catch up
function dense(path, from) {
  const out = [];
  let [px, py] = from;
  for (const [x, y] of path) {
    const n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 8));
    for (let i = 1; i <= n; i++) out.push([px + (x - px) * i / n, py + (y - py) * i / n]);
    [px, py] = [x, y];
  }
  return out;
}
function leadTo(k, stand, speed, sniffing, done) {
  const from = pupFrom(), path = findPath(from, stand);
  if (!path) return false;
  const L = DG.lead = {k, rest: dense(path, from), done, speed, sniffing, waits: 0};
  pup.mode = 'trail'; pup.path = []; pup.v = 0; pup.arrive = null;
  const leg = () => {
    if (DG.lead !== L || pup.mode !== 'trail') return;
    const out = []; let len = 0, at = [pup.x, pup.y];
    while (L.rest.length && len < 130) { const p = L.rest.shift(); len += Math.hypot(p[0] - at[0], p[1] - at[1]); at = p; out.push(p); }
    pup.act = null; pup.hold = false; pup.speed = speed; pup.sniffing = sniffing;
    pup.path = out;
    pup.arrive = () => { if (L.rest.length) wait(); else { DG.lead = null; pup.speed = 0; pup.sniffing = false; done(); } };
  };
  const wait = () => {
    pup.sniffing = false; pup.v = 0;
    faceToward(pup, witch.x - pup.x, witch.y - pup.y);
    if (L.waits++ === 0) G.bangUntil = G.t + 1.2;
    let tick = 0;
    const check = () => {
      if (DG.lead !== L || pup.mode !== 'trail') return;
      if (Math.hypot(witch.x - pup.x, witch.y - pup.y) < 60) { leg(); return; }
      if (++tick % 12 === 0) { faceToward(pup, witch.x - pup.x, witch.y - pup.y); pup.happy = .6; }   // still waiting, wagging
      setTimeoutGame(check, .25);
    };
    check();
  };
  L.leg = leg;
  return L;
}
function pikaLead(k) {
  const D = DOGS[k], at = dogAt(k), stand = at && nearestFree(at[0] + 12, at[1] + 2);
  if (!stand) return;
  pup.mode = 'trail'; pup.path = []; pup.dir = 'side'; pup.flip = witch.x > pup.x;
  pupLook('side_snuffle');
  bubble(`Pika has a good long sniff of ${D.name}’s lead…`, witch.x, witch.y - 60, 2.4);
  setTimeoutGame(() => {
    if (pup.mode !== 'trail') return;
    const L = leadTo(k, stand, 38, true, () => pikaFound(k));
    if (!L) { pup.mode = 'follow'; pup.act = null; return; }
    PP.sniff = {t: G.t, at, zone: G.zone, more: () => L.rest};
    bubble('She’s got it! Follow Pika.', witch.x, witch.y - 60, 2.4);
    L.leg();
  }, 1.6);
}
function pikaFound(k) {
  const at = dogAt(k);
  pup.dir = 'side'; pup.flip = at[0] > pup.x;
  pupLook('side_snuffle');
  setTimeoutGame(() => { PP.sniff = null; dogOut(k, 'teary'); pup.act = null; pup.mode = 'follow'; pup.happy = 1.6; }, 1.1);
}
function yuukiLead(k) {
  const at = dogAt(k), stand = nearestFree(at[0] + 21, at[1] + 1) || nearestFree(at[0] - 21, at[1] + 1);
  if (!stand) return;
  const dig = () => yuukiFree(k);
  if (Math.hypot(pup.x - stand[0], pup.y - stand[1]) < 90) {         // close by: straight over
    const path = findPath(pupFrom(), stand);
    if (!path) return;
    pup.mode = 'trail'; pup.speed = 60; pup.path = path; pup.arrive = () => { pup.speed = 0; dig(); };
    G.bangUntil = G.t + 1;
    return;
  }
  pup.dir = 'down'; G.bangUntil = G.t + 1.2;
  bubble(`Yuuki’s ears prick up. She can hear ${DOGS[k].name} whimpering! Follow her.`, witch.x, witch.y - 60, 3);
  const L = leadTo(k, stand, 55, false, dig);
  if (L) setTimeoutGame(L.leg, .9); else pup.mode = 'follow';
}
// Yuuki digs out the stuck one
function yuukiFree(k) {
  const at = dogAt(k);
  pup.mode = 'dig'; pup.dir = 'side'; pup.flip = at[0] > pup.x;
  pupLook('side_dig');
  PP.digging = {at, t: G.t, zone: G.zone, flip: pup.flip, noHole: true, snow: DOGS[k].show === 'drift'};
  DG.digging = k;
  setTimeoutGame(() => {
    PP.digging = null; DG.digging = null;
    pup.act = null; pup.mode = 'follow'; pup.happy = 1.6;
    dogOut(k, 'joy');
  }, 3);
}
// found: a puff, the dog, a happy moment, then off home she goes
function dogOut(k, first) {
  const D = DOGS[k], at = dogAt(k);
  dogsOf()[k] = 'found';
  persist();
  DG.out = {k, t: G.t, x: at[0], y: at[1] + (D.show ? 3 : 0), mood: first, zone: G.zone};
  for (let i = 0; i < 3; i++) DG.puffs.push({x: at[0] - 6 + i * 6, y: at[1] - 2, t: G.t + i * .08, c: D.show === 'drift' ? '#f4f8ff' : '#c49a6c'});
  for (let i = 0; i < 3; i++) hearts.push({x: at[0] - 4 + i * 4, y: at[1] - 24, t: G.t + .4 + i * .2});
  bubble(D.found, witch.x, witch.y - 60, 5);
  setTimeoutGame(() => { if (DG.out && DG.out.k === k) DG.out.mood = 'joy'; }, .9);
  setTimeoutGame(() => {
    if (!DG.out || DG.out.k !== k) return;
    const ex = (zones[G.zone].Z.exits || [])[0], sp = G.zone === 'cove' ? zones.cove.Z.spots.find(s => s.id === 'dumpling') : null;
    const to = sp ? sp.at : ex ? [(ex.box[0] + ex.box[2]) / 2, (ex.box[1] + ex.box[3]) / 2] : [at[0], at[1] - 200];
    DG.out.run = {t: G.t, x0: DG.out.x, y0: DG.out.y, to};
  }, 2.6);
  setTimeoutGame(() => toast(`${D.name} found!`, `She’s gone straight home to ${FOLK[D.owner].name}. Go and say hello in Bramblebrook.`, `dog_${k}_joy`), 3);
}

// ------------------------------------------------------------------ tapping: the stuck one, or a dog back home in town
const _townTapLD = townTap;
townTap = function (x, y) {
  if (save && !G.intro && dogTap(x, y)) return true;
  return _townTapLD(x, y);
};
function dogTap(x, y) {
  const k = lostHere();
  if (k && DOGS[k].show && dogStage(k) === 'asked' && !DG.digging) {
    const at = dogAt(k);
    if (Math.abs(x - at[0]) <= 14 && y >= at[1] - 22 && y <= at[1] + 4) {
      const D = DOGS[k], stand = nearestFree(at[0] - 26, at[1] + 6) || nearestFree(at[0], at[1] + 18);   // beside it, so she doesn't hide it
      if (!stand) return false;
      walkTo(stand[0], stand[1], () => {
        faceToward(witch, at[0] - witch.x, at[1] - witch.y);
        if (pup.key === D.pup) {
          if (pup.mode === 'follow' && !G.busy) { bubble(D.show === 'drift' ? 'Juniper’s snowed in! Yuuki’s on it…' : 'A very round bottom, wiggling. Yuuki’s on it…', witch.x, witch.y - 60, 2.4); yuukiLead(k); }
        } else bubble(D.wrong, witch.x, witch.y - 60, 4.2);
      });
      return true;
    }
  }
  if (G.zone === 'town') {
    for (const d of DOG_KEYS) {
      if (!['found', 'home'].includes(dogStage(d))) continue;
      const p = dogBy(d);
      if (!p || Math.abs(x - p[0]) > 9 || y < p[1] - 18 || y > p[1] + 3) continue;
      walkTo(p[0] + (witch.x < p[0] ? -12 : 12), p[1] + 6, () => {
        faceToward(witch, p[0] - witch.x, p[1] - witch.y);
        hearts.push({x: p[0], y: p[1] - 22, t: G.t});
        DG.pat = {k: d, t: G.t};
        bubble(dogStage(d) === 'found' ? `${DOGS[d].name} is home, and so happy to see you! Say hello to ${FOLK[DOGS[d].owner].name}.` : oneOf(DOGS[d].pat), witch.x, witch.y - 60, 3);
      });
      return true;
    }
  }
  return false;
}
// where a dog sits, beside its person in town
function dogBy(k) {
  const n = npc(DOGS[k].owner);
  if (!n || n.inside || G.zone !== 'town') return null;
  const side = n.dir === 'side' ? (n.flip ? -1 : 1) : 1;
  let x = n.x + side * 12, y = n.y + 2;
  if (!free(x, y)) x = n.x - side * 12;
  return [x, y];
}

// ------------------------------------------------------------------ arriving somewhere: whatever she was leading stops
const _zoneEnteredLD = zoneEntered;
zoneEntered = function (id) {
  _zoneEnteredLD(id);
  DG.lead = null; DG.digging = null; DG.puffs = [];
  if (DG.out && DG.out.zone !== id) DG.out = null;
};

// ------------------------------------------------------------------ drawing
const _ranchItemsLD = ranchItems;
ranchItems = function (items, t) {
  _ranchItemsLD(items, t);
  if (!save || !save.dogs) return;
  const k = lostHere();
  if (k && DOGS[k].show) {                                   // stuck: a wagging bottom in a burrow, or a sad face over a drift
    const at = dogAt(k), D = DOGS[k];
    const frame = D.show === 'burrow' ? `burrow${Math.floor(t / (DG.digging ? .12 : .32)) % 2}` : `drift${(t % 3.4) > 3.2 ? 1 : 0}`;
    items.push([at[1], () => giftIcon(frame, at[0], at[1] + 2)]);
  }
  const o = DG.out;
  if (o && o.zone === G.zone) {
    let x = o.x, y = o.y, a = 1, hop = 0;
    if (o.run) {
      const s = G.t - o.run.t, [tx, ty] = o.run.to, d = Math.hypot(tx - o.run.x0, ty - o.run.y0) || 1, go = Math.min(1, s * 110 / d);
      x = o.run.x0 + (tx - o.run.x0) * go; y = o.run.y0 + (ty - o.run.y0) * go;
      hop = Math.abs(Math.sin(s * 16)) * 2; a = Math.max(0, 1 - s / 1.4);
      if (a <= 0) { DG.out = null; return; }
    } else hop = o.mood === 'joy' ? Math.abs(Math.sin((G.t - o.t) * 9)) * 2 : 0;
    items.push([y, () => {
      ctx.globalAlpha = a;
      giftShadow(x, y - 1, 11);
      giftIcon(`dog_${o.k}_${o.mood}`, x, y - Math.round(hop));
      ctx.globalAlpha = 1;
    }]);
  }
  if (G.zone === 'town') for (const d of DOG_KEYS) {        // home: sitting with their person, wherever they go
    if (!['found', 'home'].includes(dogStage(d))) continue;
    const p = dogBy(d), n = npc(DOGS[d].owner);
    if (!p || !inView(p[0], p[1] - 10, 30)) continue;
    const near = Math.hypot(witch.x - p[0], witch.y - p[1]) < 34, patted = DG.pat && DG.pat.k === d && G.t - DG.pat.t < 1.6;
    const blink = ((t + d.length * .7) % 3.8) > 3.62;
    const mood = patted || dogStage(d) === 'found' || near ? (blink ? 'closed' : 'joy') : blink ? 'closed' : 'open';
    const hop = n.path && n.path.length ? Math.abs(Math.sin(t * 12)) * 1.5 : patted ? Math.abs(Math.sin((G.t - DG.pat.t) * 10)) * 2 : 0;
    items.push([p[1], () => {
      ctx.globalAlpha = n.alpha == null ? 1 : n.alpha;
      giftShadow(p[0], p[1] - 1, 11);
      giftIcon(`dog_${d}_${mood}`, p[0], p[1] - Math.round(hop));
      ctx.globalAlpha = 1;
    }]);
  }
};
const _drawQuirkFxLD = drawQuirkFx;
drawQuirkFx = function (t) {
  _drawQuirkFxLD(t);
  DG.puffs = DG.puffs.filter(p => t - p.t < .6);
  for (const p of DG.puffs) {
    const k = (t - p.t) / .6;
    if (k < 0) continue;
    ctx.globalAlpha = 1 - k;
    for (let d = 0; d < 7; d++) {
      const a = d / 7 * Math.PI * 2 + p.x, r = 2 + k * 9;
      dot(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .5 - k * 4, p.c);
      dot(p.x + Math.cos(a) * r + 1, p.y + Math.sin(a) * r * .5 - k * 4, p.c);
    }
    ctx.globalAlpha = 1;
  }
};

// ------------------------------------------------------------------ the journal's Up next
const _readyIdeasLD = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasLD();
  if (!save.dogs) return out;
  const dogs = [];
  for (const k of DOG_KEYS) {
    const D = DOGS[k], st = dogStage(k), who = FOLK[D.owner].name, nm = PUPS[D.pup];
    if (st === 'asked') {
      if (pup.key !== D.pup) dogs.push({key: 'dogpup:' + k, icon: `dog_${k}_teary`, text: `Bring ${nm} to find ${D.name}`, zone: 'cabin', at: null,
        plain: `${who}’s ${D.breed} is lost, and it’s a job for ${nm}. Swap her in at the cabin: tap the paw inside.`});
      else if (D.show) dogs.push({key: 'dog:' + k, icon: `dog_${k}_teary`, text: `Dig ${D.name} out`, zone: D.zone, at: G.zone === D.zone ? dogAt(k) : null,
        plain: `${who}’s ${D.breed} is stuck${D.show === 'drift' ? ' in a snowdrift' : ' down a rabbit hole'}. Tap her, or tap the paw there, and Yuuki will dig her out.`});
      else dogs.push({key: 'dog:' + k, icon: D.lead, text: `Let Pika find ${D.name}`, zone: D.zone, at: null,
        plain: `${who}’s ${D.breed} is lost out there. Go, and tap the paw: Pika will sniff her lead and follow the trail. Keep up with her!`});
    }
    if (st === 'found') dogs.push({key: 'doghome:' + k, icon: `dog_${k}_joy`, text: `${D.name} is home! See ${who}`, zone: 'town', at: folkSpot(D.owner),
      plain: `${D.name} ran straight home. Chat with ${who} in Bramblebrook.`});
  }
  return dogs.concat(out);
};

// ------------------------------------------------------------------ playtest tools (dev.js loads after this, so wait for it)
window.addEventListener('load', () => {
  if (typeof openDev !== 'function') return;
  const _openDevLD = openDev, _devDoLD = devDo;
  openDev = function () {
    _openDevLD();
    const h = [...document.querySelectorAll('#sheet-body h4')].find(e => e.textContent === 'Start over');
    if (!h) return;
    const row = document.createElement('div');
    row.innerHTML = `<h4>Lost dogs</h4><div class="devrow"><button class="btn sm" data-dev="dogsask">Friends ask about their dogs</button><button class="btn sm" data-dev="dogsfound">Dogs found</button><button class="btn sm" data-dev="dogsreset">Dogs lost again</button></div>`;
    [...row.children].forEach(c => h.parentNode.insertBefore(c, h));
    row.innerHTML = '';
    document.querySelectorAll('#sheet-body [data-dev^="dogs"]').forEach(el => el.addEventListener('click', () => devDo(el.dataset.dev, el)));
  };
  devDo = function (id, el) {
    const done = (title, text, icon) => { openDev(); toast(title, text, icon); };
    if (id === 'dogsask') {
      for (const k of DOG_KEYS) { const f = friend(DOGS[k].owner); f.met = true; if (heartsOf(f.pts) < 2) f.pts = LEVELS[1]; if (!dogStage(k)) { dogsOf()[k] = 'asked'; if (DOGS[k].lead && !has(DOGS[k].lead)) gain(DOGS[k].lead, 1); } }
      persist(); return done('Lost dogs', 'Rosie, Bram, June and Felix have asked you to find their dogs.', 'dog_biscuit_teary');
    }
    if (id === 'dogsfound') { for (const k of DOG_KEYS) if (dogStage(k) !== 'home') dogsOf()[k] = 'found'; persist(); return done('Dogs found', 'They’ve all run home. Chat with their people.', 'dog_biscuit_joy'); }
    if (id === 'dogsreset') { save.dogs = {}; for (const k of DOG_KEYS) if (DOGS[k].lead && has(DOGS[k].lead)) take(DOGS[k].lead, save.bag[DOGS[k].lead]); persist(); return done('Dogs lost again', 'Their people will ask again at two hearts.', 'dog_biscuit_closed'); }
    return _devDoLD(id, el);
  };
});
