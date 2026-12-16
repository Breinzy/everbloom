'use strict';
// The wild friends after the fox kit, each rescued a different way:
//   the bunny     (Clover Meadow)   untangle: a carrot crunch calms it, then
//                                   she snips the knots in the old netting,
//                                   while it's still
//   the hedgehog  (Clover Meadow,   comfort: out on the cold grass after dark,
//                  after dark)      curled tight; a blanket and a pumpkin pie,
//                                   and she hums along with its breathing
//   the goat kid  (Mistpine Ridge)  coax: stuck up on the rocks; three carrots,
//                                   tossed onto steady rocks, and it hops down
//                                   ledge by ledge, then trots home to Nora
//   the red panda (Mistpine Ridge)  climb: clinging to a bough of the old
//                                   pine; a melon parfait at the foot of the
//                                   tree, and the pups kept quiet, and down it comes
// Each rescue's little game is in games.js (the fawn's, with its reeds, in fawn.js).
// Rescued friends live at the ranch (the goat kid in Nora's paddock).
// Loaded after farm.js and town.js; shares the page's globals.

ANIMALS.hedgehog.where = 'Clover Meadow, after dark';
ANIMALS.goat = {name: "Nora's goat kid", where: 'Mistpine Ridge', icon: 'a_goat', side: true};
const SPINE = ['fox', 'bunny', 'hedgehog', 'fawn', 'owl', 'redpanda', 'stag'];
const W_ = {};                    // the rescue under way, per friend: {phase, t, ...}
const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
const rescued = k => save.rescued.includes(k);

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
    if (b && !rescued('bunny')) {
      const st = W_.bunny || {}, [x, y] = b.at;
      if (st.phase === 'free') {
        const k = G.t - st.t, f = Math.min(1, k / 1.4), hop = Math.abs(Math.sin(f * Math.PI * 3)) * 5;
        items.push([y + 1, () => feet('bunny_joy', x + f * 12, y + f * 2 - hop)]);
      } else {
        const shiver = !st.phase ? (Math.floor(t * 5) % 7 === 0 ? 1 : 0) : bunnyWriggling(st) ? Math.round(Math.sin(t * 40)) : 0;
        items.push([y, () => {
          if (st.phase === 'eat') feet('treat_crunch', x + 13, y + 1);
          feet('bunny_tangled', x + shiver, y);
        }]);
      }
    }
    const h = R('hedgehog');
    if (h && !rescued('hedgehog') && (night() || W_.hedgehog)) {
      const st = W_.hedgehog || {}, [x, y] = h.at;
      let name = 'hog_ball', dx = Math.floor(t * 6) % 2;             // shivering
      if (st.phase === 'game') {                                     // uncurling as she hums (games.js)
        const n = st.n || 0;
        dx = n ? 0 : dx;
        name = n < 2 ? 'hog_ball' : n < 3 ? 'hog_teary' : n < 4 ? 'hog_open' : 'hog_joy';
      }
      items.push([y, () => {
        if (st.phase) { feet('blanket', x, y + 3); feet('treat_pie', x + (h.face === 'right' ? 15 : -15), y + 2); }
        feet(name, x + dx, y - (name === 'hog_open' ? Math.round(Math.abs(Math.sin(G.t * 5))) : 0));
      }]);
    }
    const g = R('goat');
    if (g && !rescued('goat')) {
      if (mgOn('goat')) MG.items(items, t);                         // hopping down (games.js)
      else if (!W_.goat) {
        const rock = props.find(p => p.sprite === 'goat_rocks'), [x, y] = g.ledges[0];
        const name = Math.floor(t / 3.6) % 3 === 2 && (t % 3.6) < .6 ? 'goat_bleat' : 'goat_teary';
        items.push([rock ? rock.base + 1 : y, () => feet(name, x, y)]);
      }
    }
    const p = R('redpanda');
    if (p && !rescued('redpanda')) {
      if (mgOn('redpanda')) MG.items(items, t);                     // creeping down (games.js)
      else if (!W_.redpanda) {
        const tree = props.find(q => q.sprite === 'old_pine'), [x, y] = p.bough;
        items.push([tree ? tree.base + 1 : y, () => feet('panda_teary', x, y)]);
      }
    }
  }
  if (Z.homes) {                                                   // friends at home on the ranch
    const dark = night(), blink = (t % 3.4) < .14;
    if (rescued('bunny')) {
      const [x, y] = Z.homes.bunny;
      items.push([y, () => feet(dark ? 'bunny_loaf' : blink ? 'bunny_closed' : 'bunny_open', x, y)]);
    }
    if (rescued('hedgehog')) {
      const [x, y] = Z.homes.hedgehog, dx = dark ? Math.round(Math.sin(t * .7) * 6) : 0;
      items.push([y, () => feet(dark ? (blink ? 'hog_closed' : 'hog_open') : 'hog_ball', x + dx, y)]);
    }
    if (rescued('redpanda')) {
      const [x, y] = Z.homes.redpanda;
      items.push([y + 60, () => feet(dark ? 'panda_curl' : blink ? 'panda_closed' : 'panda_open', x, y)]);
    }
  }
  if (Z.goatPen && rescued('goat')) {                              // Pip, home in Nora's paddock
    const g = W_.pen || (W_.pen = {x: Z.goatPen[0] + 20, y: Z.goatPen[3] - 6, from: null, at: 0});
    const [x0, y0, x1, y1] = Z.goatPen;
    if (G.t > g.at) {
      g.from = [g.x, g.y, G.t];
      g.to = [x0 + rand() * (x1 - x0), y0 + rand() * (y1 - y0)];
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

// sparkles on the knots she still has to snip
function drawWildFx(t) {
  const st = W_.bunny;
  if (st && st.phase === 'eat' && Z.id === 'meadow') {
    if (bunnyWriggling(st)) for (const [x, y] of st.knots) { dot(x - 1, y, '#e05a6a'); dot(x + 1, y, '#e05a6a'); dot(x, y - 1, '#e05a6a'); dot(x, y + 1, '#e05a6a'); dot(x, y, '#ffffff'); }
    else for (const [x, y] of st.knots) drawSparkle(x, y, t + x * .1, true);
  }
  if (MG && MG.fx && Z.id === MG.zone) MG.fx(t);
}

// ------------------------------------------------------------------ tapping them
function wildTap(x, y) {
  if (!Z.rescues && !Z.goatPen) return false;
  for (const k of ['bunny', 'hedgehog', 'goat', 'redpanda']) {
    const r = R(k);
    if (!r || rescued(k)) continue;
    if (k === 'hedgehog' && !night() && !W_.hedgehog) continue;    // asleep in the leaves by day (that's a spot)
    if (!near(x, y, [r.at[0], r.at[1] - 8], r.r) && !(k === 'redpanda' && near(x, y, [r.trunk[0], r.trunk[1] - 16], 16))) continue;
    if (W_[k] && W_[k].phase) return true;
    walkTo(r.stand[0], r.stand[1], () => { faceTo(r); setTimeoutGame(() => approach(k), .2); });
    return true;
  }
  if (Z.id === 'meadow' && !rescued('hedgehog') && !night()) {     // the leaf pile, by day
    const lp = props.find(p => p.sprite === 'leaf_pile');
    if (lp && x > lp.x - 4 && x < lp.x + 30 && y > lp.y - 8 && y < lp.y + 16) {
      const h = R('hedgehog');
      walkTo(h.stand[0], h.stand[1], () => {
        faceTo(h);
        setTimeoutGame(() => {
          say(save.met.includes('hedgehog') ? 'Still snoring under the leaves. It wakes after dark.'
            : 'A little hedgehog, fast asleep under the leaves! It wakes after dark, cold and hungry.', 3.6);
          tracked('hedgehog', 'Brew a pumpkin pie at home, and come back after dark.');   // so she can brew its pie by day
        }, .2);
      });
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

// what each rescue costs; once paid it stays paid, even across a reload
const COST = {fox: ['tart', 1], bunny: ['crunch', 1], hedgehog: ['pie', 1], goat: ['carrot', 3], redpanda: ['parfait', 1]};
const paid = k => (save.tut.paid || []).includes(k);
function pay(k) {
  if (paid(k)) return;
  take(...COST[k]);
  (save.tut.paid = save.tut.paid || []).push(k);
  persist();
}
const afford = k => paid(k) || has(...COST[k]);
function approach(k) {
  if (k === 'bunny') {
    tracked('bunny', 'Brew a carrot crunch at home to calm it.');
    if (!afford('bunny')) { say(save.tut.bunnySeen ? "It's still too frightened to let you close. A carrot crunch might calm it." : "A bunny, all tangled up in old garden netting! It's too frightened to let you near."); save.tut.bunnySeen = 1; persist(); return; }
    pay('bunny');
    bunnyGame();
  }
  if (k === 'hedgehog') {
    tracked('hedgehog', 'Brew a pumpkin pie at home, and come back after dark.');
    if (!afford('hedgehog')) { say(save.tut.hogSeen ? "It's too cold to uncurl. A warm pumpkin pie and something soft might help." : "A hedgehog, curled up tight and shivering. It's cold, and very shy."); save.tut.hogSeen = 1; persist(); return; }
    pay('hedgehog');
    hogGame();
  }
  if (k === 'goat') {
    tracked('goat', "Goats love carrots. Bring three, and coax it down.");
    if (!afford('goat')) { say(save.tut.goatSeen ? "It daren't jump. Goats love carrots: three might tempt it down." : "A goat kid, stuck up on the rocks! It hopped up, and now it daren't hop down."); save.tut.goatSeen = 1; persist(); return; }
    pay('goat');
    goatGame();
  }
  if (k === 'redpanda') {
    tracked('redpanda', 'Brew a melon parfait at home: Felix has the seeds now. Leave it at the foot of the old pine.');
    if (!afford('redpanda')) { say(save.tut.pandaSeen ? "It's too scared to climb down. Something sweet at the foot of the tree, maybe a melon parfait?" : "A red panda, clinging to a branch way up high! It's too scared to climb down."); save.tut.pandaSeen = 1; persist(); return; }
    pay('redpanda');
    pandaGame();
  }
}
function snip(i) {
  const st = W_.bunny;
  if (!st || st.phase !== 'eat' || !st.knots[i]) return;
  const [x, y] = st.knots.splice(i, 1)[0];
  fx.puffs.push({x, y, t: G.t, c: '#a8d8a8'});
  if (st.knots.length) { say(st.knots.length > 1 ? 'Snip!' : 'Snip! One more…', 1.4); return; }
  W_.bunny = {phase: 'free', t: G.t};
  mgEnd();
  G.busy = true;
  say('Snip! Free!', 1.8);
  const [bx, by] = R('bunny').at;
  for (let k = 0; k < 3; k++) hearts.push({x: bx - 4 + k * 4, y: by - 22, t: G.t + .3 + k * .2});
  setTimeoutGame(() => { G.busy = false; rescue('bunny'); }, 2);
}

// ------------------------------------------------------------------ the goat kid goes home to Nora
function goatHome() {
  if (rescued('goat')) return;
  save.rescued.push('goat'); meet('goat');
  const f = friend('mari'), before = heartsOf(f.pts);
  f.pts += 8;
  persist();
  $('#gift-icon').innerHTML = img('a_goat', 1.5);
  $('#gift-title').textContent = "Nora's goat kid is safe!";
  $('#gift-text').textContent = 'She butted your knee, bleated her thanks, and trotted off down the trail toward Bramblebrook.';
  $('#gift-list').innerHTML = `<div class="need">${img('heart', .75)}<div style="flex: 1">Nora ♥ ${heartsOf(f.pts)}<small>${heartsOf(f.pts) > before ? 'Your friendship grew!' : 'Nora will be so happy.'} Go and say hello.</small></div></div>`;
  show('#gift', true);
  G.giftFor = 'goat';
}
// Nora, the first time she sees her after: a thank-you and a finder's reward
function mariThanks() {
  if (!rescued('goat') || save.goatThanked) return null;
  save.goatThanked = true;
  setTimeoutGame(() => { coins(150); toast('+150 coins', "A finder's reward from Nora. She insisted.", 'coin'); }, .8);
  return "You found Pip! She came trotting down the road on her own, bleating like a little trumpet. Thank you. Truly.";
}

// the gift card's OK button (shared with the fox's) tidies up after any rescue
$('#gift-ok').addEventListener('click', () => {
  for (const k of ['bunny', 'hedgehog', 'goat', 'redpanda']) if (rescued(k)) delete W_[k];
  if (Z) areaHint();
});

// ------------------------------------------------------------------ the pup knows where they are
function wildSniff() {
  if (!Z.rescues) return false;
  const left = Object.keys(Z.rescues).filter(k => !rescued(k) && !(k === 'hedgehog' && !night()));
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
function friendsHtml() {
  const row = k => {
    const A = ANIMALS[k], done = rescued(k), met = save.met.includes(k);
    const lure = LURES.find(l => l.animal === k);
    let line;
    if (done) line = HOME_LINE[k] || 'Home at the ranch.';
    else if (k === 'fox') line = rescueLine();
    else if (!met) line = `Someone in ${A.where}…`;
    else if (RESCUE_LINE[k]) line = RESCUE_LINE[k]();
    else if (paid(k)) line = `Nearly there! Go back to ${A.where.split(',')[0]} and finish.`;
    else if (k === 'fawn') line = 'Hide-and-seek in the Misty Reeds. Watch for its ears!';
    else if (k === 'goat') line = has('carrot', 3) ? 'You have three carrots. Go and coax her down!' : 'Bring three carrots to Mistpine Ridge.';
    else line = has(lure.id) ? `You have a ${lure.name.toLowerCase()}! Take it to ${A.where}.` : `Brew a ${lure.name.toLowerCase()} at the cauldron.`;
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
    setTimeoutGame(() => toast('Clover Meadow', 'Bees, berries and a windmill. Listen out: something small is in trouble here.', 'a_bunny'), 3);
  }
  if (id === 'ridge' && !save.tut.ridge) {
    save.tut.ridge = 1; persist();
    setTimeoutGame(() => toast('Mistpine Ridge', 'Cold air, tall pines, and a sad little bleating from somewhere…', 'a_goat'), 3);
  }
}
function wildHint() {
  if (Z.id === 'meadow') {
    if (!rescued('bunny')) return ['Someone small is caught<br>in the bramble corner.', true];
    if (!rescued('hedgehog')) return [night() ? 'Something is shivering<br>by the hedgerow.' : 'Something sleeps by the hedge.<br>It wakes after dark.', true];
    return ['Bees, berries and a windmill.<br>Tap the skeps for honey.'];
  }
  if (Z.id === 'ridge') {
    if (!rescued('goat')) return ['A goat kid is stuck<br>on the rocks. Carrots!', true];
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
