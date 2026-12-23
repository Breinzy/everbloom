'use strict';
// The wild friends after the fox kit, each rescued a different way. There's
// nothing to fetch, brew or wait for: she finds a friend in trouble, taps it,
// and helps it there and then.
//   the bunny     (Clover Meadow)   untangle: caught in the old berry cage's
//                                   ties; she follows each rope from one knot to
//                                   the other (rescues.js)
//   the hedgehog  (Clover Meadow)   comfort: curled tight and cold by the leaf
//                                   pile; a nest of leaves tucked in round it (nest.js)
//   the goat kid  (Mistpine Ridge)  stuck up on the rocks: stones piled into steps,
//                                   and it hops all the way down (steps.js), then
//                                   trots home to Nora
//   the red panda (Mistpine Ridge)  up the old pine: the branches under it cleared,
//                                   three of a kind, and down it comes (panda.js)
// Each rescue's puzzle has a file of its own, and a screen of its own (closeup.js).
// Rescued friends live at the ranch (the goat kid in Nora's paddock).
// Loaded after farm.js and town.js; shares the page's globals.

ANIMALS.hedgehog.where = 'Clover Meadow';
ANIMALS.goat = {name: "Nora's goat kid", where: 'Mistpine Ridge', icon: 'a_goat', side: true};
const SPINE = ['fox', 'bunny', 'hedgehog', 'fawn', 'redpanda', 'owl', 'stag'];   // up round the lake and the ridge, then home through the old woods
const W_ = {};                    // the rescue under way, per friend: {phase, t, ...}
const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
let homing = null;                // somebody on the way home just now, in a scene of its own (homecoming.js): not there till it gets there
const rescued = k => k !== homing && save.rescued.includes(k);

// a sprite stood on its feet: (x, y) is the middle of its bottom row
function feet(name, x, y, alpha = 1) {
  const [, , w, h] = Z.sprites[name];
  sprite(name, Math.round(x - w / 2), Math.round(y - h + 1), alpha);
}
const R = k => Z.rescues && Z.rescues[k];
const near = (x, y, at, r) => Math.hypot(x - at[0], y - at[1]) < r;

// ------------------------------------------------------------------ drawing them
function wildItems(items, t) {
  if (Z.rescues && night() !== W_.dark) { const was = W_.dark; W_.dark = night(); if (was !== undefined) areaHint(); }
  if (Z.rescues) {
    const b = R('bunny');
    if (b && !threadItems(items, t) && !rescued('bunny')) {         // the ties and all (rescues.js); till its art's in, as she was
      const [x, y] = b.at;
      items.push([y, () => feet('bunny_tangled', x + (Math.floor(t * 5) % 7 === 0 ? 1 : 0), y)]);
    }
    const h = R('hedgehog');
    if (h && (!rescued('hedgehog') || (W_.hedgehog && W_.hedgehog.ending))) {   // curled up by the leaf pile, day or night
      const st = W_.hedgehog || {}, [x, y] = h.at;
      const name = st.ending ? 'hog_joy' : 'hog_ball', dx = st.ending ? 0 : Math.floor(t * 6) % 2;   // shivering, till its nest's made (nest.js)
      items.push([y, () => {
        feet(name, x + dx, y - (st.ending ? Math.round(Math.abs(Math.sin(G.t * 5)) * 1.4) : 0));
      }]);
    }
    const g = R('goat');
    if (g && !rescued('goat')) {
      if (!W_.goat) {
        const rock = props.find(p => p.sprite === 'goat_rocks'), [x, y] = g.ledges[0];
        const name = Math.floor(t / 3.6) % 3 === 2 && (t % 3.6) < .6 ? 'goat_bleat' : 'goat_teary';
        items.push([rock ? rock.base + 1 : y, () => feet(name, x, y)]);
      }
    }
    if (g) gsWorldItems(items);                                     // down, and into her arms (steps.js)
    if (R('redpanda')) pdItems(items, t);                           // up the old pine, and its way down (panda.js)
  }
  if (Z.homes) {                                                   // friends at home on the ranch
    const dark = night(), blink = (t % 3.4) < .14;
    if (rescued('bunny')) {
      const [x, y] = Z.homes.bunny;
      if (!ribbonItems(items, x, y, t)) items.push([y, () => feet(dark ? 'bunny_loaf' : blink ? 'bunny_closed' : 'bunny_open', x, y)]);   // now and then, a gift ribbon (rescues.js)
    }
    if (rescued('hedgehog')) {
      const [x, y] = Z.homes.hedgehog, dx = dark ? Math.round(Math.sin(t * .7) * 6) : 0;
      items.push([y, () => feet(dark ? (blink ? 'hog_closed' : 'hog_open') : 'hog_ball', x + dx, y)]);
    }
    if (rescued('redpanda')) {
      const [x, y] = Z.homes.redpanda;
      if (!pdHomeItems(items, x, y, t)) items.push([y + 60, () => feet(dark ? 'panda_curl' : blink ? 'panda_closed' : 'panda_open', x, y)]);   // now and then, back to back with Pika (panda.js)
    }
  }
  if (Z.goatPen && rescued('goat')) {                              // Pip, home in Nora's paddock
    const g = W_.pen || (W_.pen = {x: Z.goatPen[0] + 20, y: Z.goatPen[3] - 6, from: null, at: 0});
    const [x0, y0, x1, y1] = Z.goatPen;
    // she's by the fence: over it comes, to see to that sleeve
    const by = (memOf('goat') || {}).sleeve && witch.x > x0 - 30 && witch.x < x1 + 30 && witch.y > y0 - 26 && witch.y < y1 + 40;
    if (by && !g.by) g.at = 0;
    g.by = by;
    if (G.t > g.at) {
      g.from = [g.x, g.y, G.t];
      g.to = by ? [Math.max(x0, Math.min(x1, witch.x)), Math.max(y0, Math.min(y1, witch.y))] : [x0 + rand() * (x1 - x0), y0 + rand() * (y1 - y0)];
      g.at = G.t + 4 + rand() * 4;
    }
    if (g.from) {
      const f = ease((G.t - g.from[2]) / 1.8);
      g.x = g.from[0] + (g.to[0] - g.from[0]) * f; g.y = g.from[1] + (g.to[1] - g.from[1]) * f;
      g.hop = f < 1 ? Math.abs(Math.sin(f * Math.PI * 4)) * 2 : 0;
    }
    const grazing = (t % 5) > 3.6;
    items.push([g.y, () => feet(grazing ? 'goat_closed' : 'goat_open', g.x, g.y - (g.hop || 0))]);
  }
}

// a game's own sparkles and things in flight
function drawWildFx(t) {
  if (MG && MG.fx && Z.id === MG.zone) MG.fx(t);
}

// ------------------------------------------------------------------ tapping them
function wildTap(x, y) {
  if (!Z.rescues && !Z.goatPen) return false;
  for (const k of ['bunny', 'hedgehog', 'goat', 'redpanda']) {
    const r = R(k);
    if (!r || rescued(k)) continue;
    if (!near(x, y, [r.at[0], r.at[1] - 8], r.r) && !(k === 'redpanda' && (near(x, y, [r.trunk[0], r.trunk[1] - 16], 16) || pandaHit(x, y)))) continue;
    if (W_[k] && W_[k].phase) return true;
    walkTo(r.stand[0], r.stand[1], () => { faceTo(r); setTimeoutGame(() => approach(k), .2); });
    return true;
  }
  if (Z.id === 'meadow' && !rescued('hedgehog') && !W_.hedgehog) {  // the leaf pile it's curled up beside
    const lp = props.find(p => p.sprite === 'leaf_pile');
    if (lp && x > lp.x - 4 && x < lp.x + 30 && y > lp.y - 8 && y < lp.y + 16) {
      const h = R('hedgehog');
      walkTo(h.stand[0], h.stand[1], () => { faceTo(h); setTimeoutGame(() => approach('hedgehog'), .2); });
      return true;
    }
  }
  return false;
}
function faceTo(r) {
  if (r.face === 'up') witch.dir = 'up';
  else { witch.dir = 'side'; witch.flip = r.face === 'right'; }
}
const say = (txt, secs = 3.4) => bubble(txt, witch.x, witch.y - 60, secs);
function tracked(k, how) {
  if (save.met.includes(k)) return;
  meet(k);
  setTimeoutGame(() => toast('Rescue tracked', how, ANIMALS[k].icon), 3.6);
}

// Rescues used to cost a lure (a tart, a pie…); an old save may still say one was paid.
// Nothing costs anything now: these stay so old saves and old calls still make sense.
const COST = {};
const paid = k => (save.tut.paid || []).includes(k);
function pay() {}
const afford = () => true;
// she's found it: the little game starts there and then
const FIRST_LINE = {
  bunny: 'A bunny, caught in the old berry cage’s ropes! Shh, it’s all right…',
  hedgehog: 'A little hedgehog, curled up tight and shivering by the leaves. Poor thing, it’s so cold…',
  goat: 'A goat kid, stuck up on the rocks! It hopped up, and now it daren’t hop down.',
  redpanda: 'A red panda, way up the old pine! The branches under it are full of leaves and cones…',
};
function approach(k) {
  if (MG) return;
  const first = !save.met.includes(k);
  meet(k);
  const go = {bunny: threadGame, hedgehog: hogGame, goat: goatGame, redpanda: pandaGame}[k];
  if (!go) return;
  if (first) { G.busy = true; say(FIRST_LINE[k], 2.6); setTimeoutGame(() => { G.busy = false; if (Z.rescues && R(k) && !rescued(k) && !MG) go(); }, 2.4); }
  else go();
}

// ------------------------------------------------------------------ the goat kid goes home to Nora
function goatHome(later) {
  if (rescued('goat')) return;
  save.rescued.push('goat'); meet('goat');
  const f = friend('mari'), before = heartsOf(f.pts);
  f.pts += 8;
  persist();
  $('#gift-icon').innerHTML = img('a_goat', 1.5);
  $('#gift-title').textContent = "Nora's goat kid is safe!";
  $('#gift-text').textContent = 'She jumped into your arms, tried to eat your sleeve, and trotted off down the trail toward Bramblebrook.';
  $('#gift-list').innerHTML = `<div class="need">${img('heart', .75)}<div style="flex: 1">Nora ♥ ${heartsOf(f.pts)}<small>${heartsOf(f.pts) > before ? 'Your friendship grew!' : 'Nora will be so happy.'} Go and say hello.</small></div></div>`;
  G.giftFor = 'goat';
  if (later) { G.giftLater = true; return; }                       // the card waits for the ending (rescueCard)
  show('#gift', true);
}
// Nora, the first time she sees her after: a thank-you and a finder's reward
function mariThanks() {
  if (!rescued('goat') || save.goatThanked) return null;
  together(() => { save.goatThanked = true; coins(150, undefined, undefined, .8); });
  setTimeoutGame(() => { toast('+150 coins', "A finder's reward from Nora. She insisted.", 'coin'); }, .8);
  return "You found Pip! She came trotting down the road on her own, bleating like a little trumpet. Thank you. Truly.";
}

// the gift card's OK button (shared with the fox's) tidies up after any rescue
$('#gift-ok').addEventListener('click', () => {
  for (const k of ['bunny', 'hedgehog', 'goat', 'redpanda']) if (rescued(k) && !(W_[k] && W_[k].ending)) delete W_[k];
  if (Z) areaHint();
});

// ------------------------------------------------------------------ the pup knows where they are
const RESCUE_HERE = {};           // a friend who's only about some of the time says so here (owl.js, stag.js…)
function wildSniff() {
  if (!Z.rescues) return false;
  const left = Object.keys(Z.rescues).filter(k => !rescued(k) && (!RESCUE_HERE[k] || RESCUE_HERE[k]()));
  if (!left.length) return false;
  const r = Z.rescues[left.sort((a, b) => Math.hypot(Z.rescues[a].at[0] - pup.x, Z.rescues[a].at[1] - pup.y) - Math.hypot(Z.rescues[b].at[0] - pup.x, Z.rescues[b].at[1] - pup.y))[0]];
  const spot = nearestFree(r.stand[0] - 10, r.stand[1] + 6), path = spot && findPath([pup.x, pup.y], spot);
  if (!path) return false;
  pup.mode = 'hint'; pup.path = path;
  pup.arrive = () => { G.bangUntil = G.t + 2; setTimeoutGame(() => { pup.mode = 'follow'; }, 2.2); };
  return true;
}

// ------------------------------------------------------------------ the journal's rescue page
const RESCUE_LINE = {};           // a friend's own line while it's being won round (the owl's, owl.js)
const HOME_LINE = {goat: "Home in Nora's paddock."};   // where a friend lives, if not at the ranch (the stag's, stag.js)
// what to do for a friend she's met: go to it, and help
const HOW_LINE = {
  bunny: 'Caught in the old berry cage’s ropes in Clover Meadow. Follow each rope from knot to knot, top rope first!',
  hedgehog: 'Curled up cold by the leaf pile in Clover Meadow. Go and warm it up!',
  fawn: 'Hide-and-seek in the Misty Reeds. Look for its ears!',
  goat: 'Stuck on the rocks on Mistpine Ridge. Go and help her down!',
  redpanda: 'Up the old pine on Mistpine Ridge. Go and help it down!',
};
function friendsHtml() {
  const row = k => {
    const A = ANIMALS[k], done = rescued(k), met = save.met.includes(k);
    let line;
    if (done) line = HOME_LINE[k] || 'Home at the ranch.';
    else if (k === 'fox') line = rescueLine();
    else if (!met) line = `Someone in ${A.where}…`;
    else if (RESCUE_LINE[k]) line = RESCUE_LINE[k]();
    else line = HOW_LINE[k] || `In ${A.where}. Go and help it!`;
    return `<div class="friend${met || done ? '' : ' locked'}"><div class="tile sm">${img(A.icon, .75, met || done ? '' : 'sil')}</div>` +
      `<div><b>${met || done ? A.name : '???'}</b>${done ? ' <span class="tag">Home</span>' : ''}<small>${line}</small></div></div>`;
  };
  const seen = k => k === 'fox' || save.met.includes(k) || rescued(k) ||
    (k === 'goat' ? rescued('fox') : spine.indexOf(k) <= Math.max(1, save.rescued.length + 1));
  const spine = SPINE.filter(k => !ANIMALS[k].soon);
  return spine.concat(['goat']).filter(seen).map(row).join('');
}

// ------------------------------------------------------------------ arriving
function wildEntered(id) {
  if (id === 'town' && rescued('goat')) {
    const s = Z.spots.find(s => s.id === 'paddock');
    if (s) s.text = "Pip, Nora's goat kid, skipping about the paddock. She bleats you a hello.";
  }
  if (id === 'meadow' && !save.tut.meadow) {
    save.tut.meadow = 1; persist();
    setTimeoutGame(() => toast('Clover Meadow', 'Bees, berries, a windmill, and a swing under the big tree.', 'daisy'), 3);
  }
  if (id === 'ridge' && !save.tut.ridge) {
    save.tut.ridge = 1; persist();
    setTimeoutGame(() => toast('Mistpine Ridge', 'Cold air, tall pines, and a waterfall you can hear from here.', 'pinecone'), 3);
  }
}
function wildHint() {
  if (Z.id === 'meadow') {
    if (!rescued('bunny')) return ['Someone small is caught<br>in the bramble corner.', true];
    if (!rescued('hedgehog')) return ['Something is shivering<br>by the leaf pile.', true];
    return ['Bees, berries and a windmill.<br>Tap the skeps for honey.'];
  }
  if (Z.id === 'ridge') {
    if (!rescued('goat')) return ['A goat kid is stuck<br>on the rocks. Tap her!', true];
    if (!rescued('redpanda')) return ['Look up in the old pine.<br>Somebody is stuck.', true];
    return ['Tap the pool to fish.<br>The falls are full of trout.'];
  }
  return null;
}

// ------------------------------------------------------------------ the scenery that moves: falls, steam, mist
function drawFalls(t) {
  const f = Z.falls;
  if (!f || !inView((f[0] + f[1]) / 2, (f[2] + f[3]) / 2, 120)) return;
  const [x0, x1, top, foot] = f;
  for (let x = x0 + 1; x < x1; x++) {
    const sp = 34 + ((x * 37) % 17), len = 4 + (x * 13) % 5;
    for (let k = 0; k < 2; k++) {
      const y = top + ((t * sp + x * 23 + k * 61) % (foot - top + len)) - len;
      ctx.fillStyle = (x + k) % 3 ? 'rgba(255,255,255,.85)' : 'rgba(176,220,238,.9)';
      const a = Math.max(top, y), b = Math.min(foot, y + len);
      if (b > a) ctx.fillRect(x, q(a), 1, q(b) - q(a));
    }
  }
  for (let k = 0; k < 9; k++) {                                   // spray at the foot
    const ph = (t * 1.3 + k * .37) % 1, x = x0 - 3 + ((k * 7) % (x1 - x0 + 6)), y = foot + 2 - ph * 8;
    ctx.globalAlpha = 1 - ph;
    dot(x + Math.sin(t * 3 + k) * 2, y, '#ffffff');
  }
  ctx.globalAlpha = 1;
}
let steamBlob = null;
function drawSteam(t) {
  if (!Z.steam) return;
  steamBlob = steamBlob || softBlob(16, 10, [255, 255, 255], .8);
  const cold = night() || ['fog', 'snow', 'rain'].includes(weatherNow()) ? 1.3 : 1;   // thicker on cold nights
  for (const [sx, sy] of Z.steam) {
    if (!inView(sx, sy, 50)) continue;
    for (let k = 0; k < 5; k++) {
      const ph = (t * .28 + k / 5 + sx * .013) % 1, x = sx + Math.sin(t * .8 + k * 1.9 + sx) * 4 * ph, y = sy - ph * 30;
      const g = .6 + ph * 1.1;
      ctx.globalAlpha = Math.min(1, .55 * cold * Math.sin(ph * Math.PI));
      ctx.drawImage(steamBlob, q(x - 8 * g), q(y - 5 * g), 16 * g, 10 * g);
    }
  }
  ctx.globalAlpha = 1;
}
let mistBlob = null;
function drawMist(t) {
  if (!Z.mist || weatherNow() === 'fog') return;
  mistBlob = mistBlob || softBlob(200, 60, [236, 244, 248], .42);
  for (let k = 0; k < 6; k++) {
    const x = ((k * 131 + t * (2 + k % 3)) % (W + 200)) - 200, y = 90 + (k * 97) % (H - 120);
    if (inView(x + 100, y + 30, 120)) ctx.drawImage(mistBlob, Math.round(x), Math.round(y));
  }
}
