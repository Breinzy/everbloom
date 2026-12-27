'use strict';
// The solo game's world, with the solo game's story taken out. The page loads the scripts a
// shared ranch needs (the walking, the drawing, the garden, the pond, the sounds) and none of
// the rest: no post, no dormouse, no rescues, no newcomers, no shop, no sleep. This file
// stands in for what those would have given game.js, once, in one place, and it's here (and
// only here) that a solo function is swapped for a shared one.
//
// Nothing below changes the ranch. The solo functions that would have (picking, planting,
// gifts, the bag) are locked: if anything ever calls one, it does nothing and says so.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage = {};
  const g = window, no = () => false, none = () => {};
  const name = seat => W.snap ? (W.snap.me.seat === seat ? W.snap.me.name : W.snap.other.name) : '';
  E.name = name;

  // ---------------------------------------------------------------- places at the table: what the other files would have brought
  Object.assign(g, {MG: null, CU: {on: false, live: false, snapT: 0, out: null, t0: 0}, KP: {page: null}, GOOF: {act: null, t: 0, seen: {}}, PP: {digging: null, sniff: null},
    SHEETS: [], folk: [], DISHES: [], FOOD_FISH: [], SKIES: {}});
  for (const f of ['homeLayers', 'ranchTick', 'townItems', 'wildItems', 'cabinItems', 'introItems', 'mineItems', 'ranchItems', 'packItems', 'packTick', 'folkTick', 'cabinTick', 'aquariumTick',
    'quirkTick', 'mineTick', 'mgTick', 'introTick', 'drawFalls', 'drawSteam', 'drawWildFx', 'drawMineFx', 'drawPaneFx', 'drawMist', 'drawVeil', 'drawDrive', 'drawHomeTank', 'drawQuirkFx',
    'cuFadeOut', 'purse', 'releaseFolk', 'closeTalk', 'stars', 'keepOffer', 'closeLoot', 'dcDown', 'indoorSky', 'caveSky', 'beginStory', 'storyTap', 'foxGame', 'openCare', 'cabinEntered',
    'quirkEntered', 'townEntered', 'wildEntered', 'did']) g[f] = none;
  for (const f of ['mineTap', 'arrowTap', 'onArrow', 'townTap', 'aquariumTap', 'wildTap', 'ranchTap', 'cabinTap', 'pupTap', 'mgPointer', 'caveMouth', 'wildSniff', 'snowHere', 'rescued']) g[f] = no;
  Object.assign(g, {pupIdle: () => 'down_idle', howFar: () => 9, ranchFriends: () => [], signLine: () => '', totalHearts: () => 0, wildHint: () => null, priceOf: () => 0, kitchenHtml: () => '',
    friend: () => ({}), cap: s => s[0].toUpperCase() + s.slice(1), hashStr: s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }});

  // ---------------------------------------------------------------- locked: everything that would have given, spent, changed or told
  E.locked = ['gain', 'take', 'plant', 'water', 'harvest', 'tend', 'soak', 'openSeeds', 'brew', 'openBrew', 'cook', 'cauldronMake', 'rescue', 'rescueCard', 'meet', 'markSpot', 'startCast', 'openCatch',
    'closeCatch', 'bramRod', 'boatTrip', 'peek', 'foxNear', 'zoomies', 'throwBall', 'saveFailed', 'clockMigrate', 'fishSave'];
  for (const f of E.locked) {
    if (f in g && typeof g[f] !== 'function') throw new Error('not a function: ' + f);
    g[f] = () => { E.blocked.push(f); return false; };
  }
  persist = none; refreshDaily = none; gameClock = none; weatherTick = none; areaHint = none; tipTick = none;
  gateReady = () => false; growBoost = () => 1;                             // (the brambles and the field's gate stay shut: what's past them is each one's own)
  TIPS.length = 0;

  // ---------------------------------------------------------------- the ranch, as game.js and farm.js like to read it
  // Made afresh from every picture the server sends, and never the other way about.
  const FULL = crop => CROPS[crop].grow;
  function bed(b, now) {
    if (!b || !b.crop) return null;
    const full = FULL(b.crop), wet = b.at !== null, g = Math.min(full, full - b.left + (wet ? Math.max(0, now - b.at) / 1000 : 0)), ripe = wet && g >= full - .001;
    return {id: b.id, v: b.v, by: b.by, crop: b.crop, g: ripe ? full : g, ripe, wet: wet && !ripe, last: now};
  }
  // the greenhouse's beds are the ranch's sixteen and four more, once it's up (workshop.js)
  function beds(n) {
    const f = zones.home && zones.home.Z.farm, P = window.EBPlans;
    if (!f || !P || f.beds.length === Math.max(P.first, n)) return;
    f.beds = f.beds.slice(0, P.first).concat(n > P.first ? P.beds.map(([x, y]) => ({at: [x, y], stand: [x + 11, y + 19]})) : []);
  }
  S.view = snap => {
    const now = W.now();
    beds(snap.beds.length);
    save = {v: 1, shared: true, zone: G.zone || 'home', bag: {...snap.basket}, beds: snap.beds.map(b => bed(b, now)), open: snap.open, met: [], rescued: [], daily: {}, tut: {tips: 1}, folk: {}, story: {done: false},
      habitats: {}, habOrder: [], nc: {}, trust: {}, glimpsed: {}, coins: 0, fish: {log: {}, tank: [], decor: []}, lastSeed: S.lastSeed || 'strawberry', skip: W.off / 1000, clockV: 2};
  };
  let acc = 0;
  farmTick = dt => {                                                         // the garden grows by the server's clock, whoever's here
    if ((acc += dt) < .25 || !W.snap) return;
    acc = 0;
    const now = W.now();
    save.skip = W.off / 1000;
    W.snap.beds.forEach((b, i) => {
      const was = save.beds[i], is = save.beds[i] = bed(b, now);
      if (!was || !is || was.id !== is.id) return;
      if (bedStage(was) !== bedStage(is)) fx.grew[i] = G.t;
      if (is.ripe && !was.ripe && S.out()) hearts.push({x: bedXY(i)[0], y: bedXY(i)[1] - 18, t: G.t});
    });
  };
  E.on('snap', snap => { S.view(snap); if (S.sheet) S.sheet(); });

  // ---------------------------------------------------------------- booting: the same start as solo's, with this ranch in it
  const AFTERNOON = [14, 30];
  loadLook = () => {
    const her = E.seat === 'her' ? W.snap.me.look : W.snap.other.look;
    return {...D.default, style: 'long', hatOn: false, glasses: true, flower: false, freckles: false, ...(her || {}), name: name(E.seat)};
  };
  loadSave = () => {
    S.view(W.snap);
    G.fresh = false; G.done = true;
    G.clock = new Date().setHours(AFTERNOON[0], AFTERNOON[1], 0, 0);         // always a sunny afternoon, for now
    wxFixed = 'sunny';
    const Zh = zones.home.Z;
    Object.assign(Zh, {name: 'Our Ranch', title: 'one place, for the two of you'});
    Object.assign(zones.cabin.Z, {name: 'The farmhouse', title: 'warm, quiet,<br>and big enough for two'});
    for (const p of zones.home.props) if (p.sprite === 'berrybush') p.bare = true;       // (picked: the berries are a daily thing of solo's)
    dress();
  };
  zoneTitle = id => { if (G.titled.includes(id)) return; G.titled.push(id); $('#title').innerHTML = `<b>${Z.name}</b><span>${Z.title}</span>`; show('#title', true); setTimeoutGame(() => show('#title', false), 2.6); };
  clockTick = () => {
    if ($('#time').textContent !== 'Our Ranch') $('#time').textContent = 'Our Ranch';
    if (G.skyIcon !== 'sun') { G.skyIcon = 'sun'; $('#sky').src = icoURL('sun'); }
  };

  // ---------------------------------------------------------------- the edges of it: nothing past here is shared yet
  const EDGES = {
    whisperwood: ['Whisperwood', 'The woods are part of your own story, and so is everyone you’ll find in there. They’ll wait for you.'],
    wanderfield: ['Wanderfield', 'Your own friends roam in there. It’s part of your own story.'],
    town: ['Bramblebrook', 'The town’s down that way in your own story.'],
    cabin: ['The farmhouse', 'It’s not open yet on this ranch. Out here’s for the two of you.'],
  };
  // where the two of them can go, each when they like: outside, and the farmhouse (once the ranch knows about its furniture)
  S.open = id => id === 'home' || (id === 'cabin' && !!(W.snap && W.snap.pieces));
  S.out = () => G.zone === 'home';
  S.sees = (x, y, m) => S.out() && inView(x, y, m);                          // (indoors has the same numbers in it, and none of what's outside)
  S.edge = id => {
    const [title, text] = EDGES[id] || ['Not this way', 'That’s part of your own story.'];
    witch.path = []; witch.arrive = null;
    openSheet('edge', title, 'door', `<p class="body">${text}</p><div class="row"><button type="button" class="btn ghost" data-eb="story">Go to My Ranch</button><button type="button" class="btn" data-eb="close">Stay here</button></div>`);
  };
  const _enter = enterZone;
  enterZone = (id, entry) => {
    if (!S.open(id)) { E.blocked.push('zone ' + id); S.edge(id); return; }
    witch.sit = false;
    _enter(id, entry && zones[id].Z.entries[entry] ? entry : 'start');
    fx.puffs = []; fx.clouds = [];
    if (id === 'home' && entry !== 'door' && E.seat === 'alec') [witch.x, witch.y] = [270, 214];      // the two of them never start in the same spot: she's at the door, he's by the steps
    document.body.classList.toggle('eb-in', id !== 'home');
    E.emit('entered', id);
  };
  g.Z_home = () => zones.home.Z;
  const _travel = travel;
  travel = e => { if (S.open(e.to)) _travel(e); else S.edge(e.to); };
  // the way from here to there: the point to head for, and what happens when she's at it
  S.way = zone => { const s = Z.spots.find(s => s.go && s.go.to === zone), e = (Z.exits || []).find(e => e.to === zone); return s ? {at: s.stand, go: s.go} : e ? {at: [(e.box[0] + e.box[2]) / 2, e.box[1] + 2], go: e} : null; };
  S.goTo = zone => { const w = zone !== G.zone && S.way(zone); if (w && !G.fade) walkTo(w.at[0], w.at[1], () => travel(w.go)); };
  exitTick = () => {
    if (sheetOpen() || G.fade) return;
    for (const e of Z.exits) {
      const [x0, y0, x1, y1] = e.box;
      if (witch.x < x0 || witch.x > x1 || witch.y < y0 || witch.y > y1) continue;
      if (S.open(e.to)) { travel(e); return; }
      const back = y0 < 100 ? [(x0 + x1) / 2, y1 + 18] : [(x0 + x1) / 2, y0 - 18];
      walkTo(back[0], back[1]);
      const path = witch.path;
      S.edge(e.to); witch.path = path;                                       // (a step back the way she came, so she isn't stood in it)
      return;
    }
  };

  // ---------------------------------------------------------------- looking at things
  const LINES = {
    hive: 'Your bees, humming away. They’re busy.', berrybush: 'Picked bare. It’ll be a while.', petbed: 'The pups’ favourite bed. Still warm.', barn: 'The big red barn. Sweet hay up in the loft.',
    shelter: 'A snug shelter with fresh straw.', sanct_sign: 'The sanctuary. Room for everyone.', green_tree: 'An old stump, wider than a cartwheel, with a faded ribbon tied round it.',
    den: 'A cosy den, dug just the right size for a little fox.', hutch: 'A hutch with soft hay and a little ramp.', hedgehog_house: 'A heap of autumn leaves with a tiny door.', owlbox: 'A nest box, up high.',
    bed: 'The big bed, with the patchwork quilt. The pups think it’s theirs.', chest: 'A chest of blankets that smell of lavender.', photo: 'The three of them, squished into one photo. Nobody was sitting still.', clock: 'Tick, tock. No hurry.',
    painting: 'A little painting of a great pink tree. There’s no name on it.', stove: 'The kettle’s always warm. Two mugs, side by side.', bowls: 'The pups’ bowls. Full, for now.', coats: 'A cardigan, a scarf, a sun hat, and wellies in two sizes.', tank: 'Empty, for now. What we catch goes back in the pond.',
    perch: 'A lookout with a hammock.', arch: 'Our ranch. Home.', pond: 'Lily pads and tiny fish. Very peaceful.', brambles_s: 'Thorny brambles, far too thick to push through.', sign_s: 'South: Bramblebrook.',
  };
  S.say = (text, secs = 3) => bubble(text, witch.x, witch.y - 60, secs, name(E.seat));
  lookAt = s => {
    if (s.face === 'up') witch.dir = 'up'; else if (s.face === 'left' || s.face === 'right') { witch.dir = 'side'; witch.flip = s.face === 'right'; }
    if (s.go) { travel(s.go); return; }
    if (s.id === 'pond' && Z.pond.frog && !G.frogGone) {
      G.frogGone = true;
      const [fx, fy] = Z.pond.frog;
      rings.push({x: fx + 3, y: fy - 2, t: G.t}); rings.push({x: fx + 3, y: fy - 2, t: G.t + .25});
      setTimeoutGame(() => { G.frogGone = false; }, 25);
    }
    S.say(LINES[s.id] || s.text);
  };
  fishTap = no;                                                              // (fishing's at the spot you build: fishing.js)
  // What a tap can mean here, first come first served: each part adds its own (people, the ball, the beds, the pond…)
  // What's outside is only there outside: anything meant for indoors (or for wherever she is: '*') says so.
  const here = zone => zone === '*' || zone === G.zone;
  S.taps = [];
  S.tap = (at, f, zone = 'home') => { S.taps.push([at, f, zone]); S.taps.sort((a, b) => a[0] - b[0]); };
  g.townTap = (x, y) => S.taps.some(([, f, zone]) => here(zone) && f(x, y));
  ballTap = no; farmTap = no;
  S.tap(90, (x, y) => {
    const c = Z.cauldron;
    if (Math.hypot(x - c.at[0], y - c.at[1]) >= c.r) return false;
    walkTo(c.stand[0], c.stand[1], () => { witch.dir = 'up'; S.say('Just warm water, for now.'); });
    return true;
  });

  // ---------------------------------------------------------------- people, drawn from who they are and not from whose phone it is
  // a: where they are and what they're doing (witch, or the other one: people.js). seat: whose looks
  const alecFrame = (a, A) => (a.anim.endsWith('_walk') ? a.fi >> 1 : a.fi) % A.frames.length;       // (her steps are eight pictures, his are four: the same stride)
  // sitting, from behind: there's no picture of that, so it's the standing one, let down behind the cushion as far as the knees
  const SEAT = {her: 13, alec: 14};
  S.person = (seat, a, alpha = 1) => {
    const cut = a.sit && a.dir === 'up' ? SEAT[seat] : 0, low = cut ? cut - 3 : a.reach || 0;
    if (!cut) footShadow(a.x, a.y + 1, 9);
    if (alpha < 1) ctx.globalAlpha = alpha;
    ctx.save();
    if (cut) { ctx.beginPath(); ctx.rect(q(a.x) - 40, q(a.y) - 90, 80, 90 - 3); ctx.clip(); }
    if (seat === 'her') drawActor(low ? {...a, y: a.y + low, path: [], moving: false} : a, witchFrame(a.anim, a.fi % D.anims[a.anim].frames.length), true);
    else {
      const A = PE.folk.alec.anims[a.anim] || PE.folk.alec.anims.down_idle, [sx, sy] = A.frames[alecFrame(a, A)], [cw, ch] = PE.cell, [ax, ay] = PE.feet, side = a.anim.startsWith('side') && a.flip;
      ctx.translate(q(a.x), q(a.y + low) - Math.round(a.hy || 0));
      if (side) ctx.scale(-1, 1);
      ctx.drawImage(peopleImg, sx, sy, cw, ch, -ax, -ay, cw, ch);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  };
  drawWitch = () => S.person(E.seat, witch);

  // ---------------------------------------------------------------- the small menu over something: one or two things to do, right there
  const chip = document.createElement('div'); chip.id = 'ebchip'; chip.className = 'hide'; stage.appendChild(chip);
  let CH = null;
  // key: what it's about (the same one again only moves it); at: () → [x, y] in the world, or null to put it away; items: [label, what it does]
  S.chip = (key, at, items, secs = 0) => {
    if (CH && CH.key === key) { CH.until = secs ? G.t + secs : 0; CH.at = at; return; }
    if (modal() || !at()) return;                                           // (nowhere to put it: not even for the moment it'd take to go)
    CH = {key, at, until: secs ? G.t + secs : 0};
    chip.innerHTML = items.map(([label], i) => `<button type="button" class="${i ? '' : 'first'}">${E.esc(label)}</button>`).join('');
    [...chip.children].forEach((b, i) => b.addEventListener('click', () => { const f = items[i][1]; if (items[i][2] !== 'stay') S.unchip(key); f(b); }));
    show(chip, true); placeChip();
  };
  S.unchip = key => { if (CH && (!key || CH.key === key)) { CH = null; show(chip, false); } };
  S.chipped = () => CH && CH.key;
  function placeChip() {
    if (!CH) return;
    const p = CH.at();
    if (!p || (CH.until && G.t > CH.until) || modal()) { S.unchip(); return; }
    const w = chip.offsetWidth, h = chip.offsetHeight, x = (p[0] - cam.x) * PXK(), y = (p[1] - cam.y) * PXK();
    chip.style.left = clamp(x - w / 2, 8, VIEW.w - 8 - w) + 'px';
    chip.style.top = clamp(y - h, 78 + VIEW.st, VIEW.h - 96 - VIEW.sb - h) + 'px';
  }

  // ---------------------------------------------------------------- the buttons, and what's in the basket
  function dress() {
    $('#sniff').remove(); $('#mapbtn').remove(); $('#leaf').remove(); $('#purse').remove(); $('#hearts').remove();
    const b = $('#bar'), btn = (id, label, icon, w, h) => `<button id="${id}" type="button" class="round" aria-label="${label}"><img src="${icoURL(icon)}" alt="" width="${w}" height="${h}"></button>`;
    $('#hintbar').insertAdjacentHTML('beforebegin', btn('eb-call', 'Call Yuuki', 'paw', 33, 33) + btn('eb-mine', 'My Ranch: your own story', 'door', 26, 33));
    $('#bag').setAttribute('aria-label', 'Our basket'); $('#journal').setAttribute('aria-label', 'Our book');
    $('#eb-mine').addEventListener('click', () => { closeSheet(); E.story(); });
    $('#eb-call').addEventListener('click', () => { closeSheet(); if (E.parts.dogs) E.parts.dogs.call(); });
  }
  $('#sheet-body').addEventListener('click', e => {
    const b = e.target.closest('[data-eb]');
    if (!b) return;
    if (b.dataset.eb === 'story') { closeSheet(); E.story(); } else if (b.dataset.eb === 'close') closeSheet();
  });
  const _closeSheet = closeSheet;
  closeSheet = () => { S.sheet = null; _closeSheet(); };
  const x = $('#sheet-x'), x2 = x.cloneNode(true); x.replaceWith(x2); x2.addEventListener('click', () => closeSheet());       // (solo's went straight to solo's)
  openBag = sel => {
    const order = Object.keys(ITEMS), items = Object.keys(save.bag).filter(k => save.bag[k] > 0 && ITEMS[k]).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    if (!items.includes(sel)) sel = items[0];
    const slot = k => `<button class="slot${k === sel ? ' on' : ''}" data-item="${k}" aria-label="${itemName(k, 2)}, ${save.bag[k]}">${img(ITEMS[k].icon, Math.min(.75, 50 / iconSize(ITEMS[k].icon)[0]))}<span class="n">${save.bag[k]}</span></button>`;
    const some = KINDS.map(([kind, label]) => { const here = items.filter(k => ITEMS[k].kind === kind); return here.length ? `<h4>${label}</h4><div class="slots">${here.map(slot).join('')}</div>` : ''; }).join('');
    const I = ITEMS[sel], line = !I ? '' : I.kind === 'seeds' ? `Plant it, water it once, and it’s ready in ${span(CROPS[I.crop].grow)}. It grows whether you’re both here or not.` : I.note || '';
    const top = sheetOpen() === 'bag' ? $('#sheet-body').scrollTop : 0;
    openSheet('bag', 'Our basket <small>for both of you</small>', 'bag', I ? `<div class="detail">${img(I.icon, Math.min(1, 96 / iconSize(I.icon)[0]))}<div><b>${itemName(sel, save.bag[sel])}${save.bag[sel] > 1 ? ` ×${save.bag[sel]}` : ''}</b><p>${line}</p></div></div>${some}`
      : '<p class="body">Nothing in it just now. What either of you picks goes in here.</p>');
    $('#sheet-body').scrollTop = top;
    $('#sheet-body').querySelectorAll('[data-item]').forEach(el => el.addEventListener('click', () => openBag(el.dataset.item)));
    S.sheet = () => { if (sheetOpen() === 'bag') openBag(sel); };                                  // (someone picks something while it's open: it's in there)
  };
  g.openJournal = () => { if (sheetOpen() === 'book') closeSheet(); else if (S.book) S.book(); };

  // ---------------------------------------------------------------- is the ranch there? Said once, in one place, and nothing to press
  const net = document.createElement('div'); net.id = 'ebnet'; net.className = 'panel hide'; net.setAttribute('role', 'status');
  net.innerHTML = '<span>Reconnecting…</span><button type="button" class="btn">My Ranch</button>'; stage.appendChild(net);
  net.querySelector('button').addEventListener('click', () => E.story());
  E.on('state', s => { document.body.classList.toggle('eb-lost', s === 'lost'); show(net, s === 'lost'); });
  S.away = () => S.say('Just getting back to the ranch. One moment.', 2.2);

  // ---------------------------------------------------------------- how often it's painted, and how finely
  S.device = () => { VIEW.fine = E.device.saver ? 2 : 0; fit(); document.body.classList.toggle('eb-saver', E.device.saver); if (S.meter) S.meter(E.device.meter); };
  const list = () => { const l = []; return {push: f => { l.push(['home', f]); }, in: (zone, f) => { l.push([zone, f]); }, run: a => { for (const [zone, f] of l) if (here(zone)) f(a); }, some: () => l.some(([zone, f]) => here(zone) && f())}; };
  S.lively = list();
  for (const f of [() => witch.moving, () => STICK.p, () => G.fade, () => fx.clouds.length || fx.puffs.length || flying.length || puffs.length]) S.lively.in('*', f);
  const _pace = paceNow;
  paceNow = ms => {
    if (E.at || document.hidden) return 4;                                   // behind the gate
    if (!E.device.saver) return _pace(ms);
    if (sheetOpen() && Math.abs(camV.x) + Math.abs(camV.y) < 2) return 10;
    return PACE.down || ms - PACE.at < 400 || Math.abs(camV.x) + Math.abs(camV.y) > 2 || S.lively.some() ? 30 : 12;
  };
  // each part's bit of a frame: {tick(dt), draw(items), over()}
  S.ticks = list(); S.things = list(); S.overs = list();
  g.folkTick = dt => { S.ticks.run(dt); placeChip(); };
  g.townItems = items => S.things.run(items);
  g.drawWildFx = t => S.overs.run(t);
  S.opened = () => { S.device(); E.emit('opened'); };
})();
