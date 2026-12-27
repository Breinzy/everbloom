'use strict';
// The quiet corner: a bit of ground between the den and the hutch, up against the woods. The two
// of them choose what grows there, somewhere to hide, and what's put out to eat, and somebody
// comes for it: a wild rabbit, or a hedgehog, whichever likes more of what's there. Once it's been
// seen it's in the guide, its coat and its way about it.
//
// Who comes, and when, is the ranch's to say (W.snap.nook.visit). What it's up to goes by the
// ranch's clock, so it's the one animal on both phones; and it minds both of them. Come up quickly
// and the rabbit's off under cover and the hedgehog's a ball. Stand still, and out it comes.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people, K = E.parts.dogs, B = E.parts.book, A = E.parts.workshop, N = E.parts.nook = {}, him = O.him, PL = window.EBPlans, INK = '#3b1d3a';
  const live = N.live = () => !!(W.snap && W.snap.nook), nook = () => W.snap.nook, visit = () => live() ? nook().visit : null, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), me = () => [witch.x, witch.y];
  const sound = (k, at) => { if (SND.ctx && FX[k]) FX[k](at); }, them = () => E.name(E.other), who_ = s => s === E.seat ? 'You' : E.name(s);
  const BOX = [284, 488, 350, 542], STAND = {her: [334, 553], alec: [318, 549]}, DISH = [316, 534], WOODS = [294, 574];
  const THING = {                                                            // what it's called, putting it there, and who'd like it, without saying who
    clover: ['Clover', 'planted some clover', 'Somebody with long ears would nibble this.'], ferns: ['Ferns', 'planted some ferns', 'Somebody small and snuffly goes about under these.'],
    thicket: ['A thicket', 'put a thicket in', 'Good for somebody quick, to dash into.'], log: ['A hollow log', 'rolled a log in', 'Just the size for curling up in.'],
    carrot: ['A carrot', 'put a carrot out', 'Long ears can hear a crunch from a long way off.'], strawberry: ['A strawberry', 'put a strawberry out', 'A good nose could find this in the dark.'],
  };
  const SLOTS = [['plants', 'What grows here'], ['shelter', 'Somewhere to hide'], ['food', 'Something to eat']];
  const IS = {
    rabbit: {name: 'rabbit', art: 'bunny', pace: 46, dash: 92, likes: 'clover, a thicket and a carrot', hint: 'Somebody quick, with long ears. They’re fond of clover.', how: 'It’s off under cover if you come up quickly. Stand still, and out it comes.',
      trait: {bold: ['Some come right up to you.', 'This one isn’t shy at all.'], jumps: ['Some jump for joy.', 'This one can’t stop jumping.'], naps: ['Some flop down for a nap.', 'This one’s dozing in the sun.']}},
    hedgehog: {name: 'hedgehog', art: 'hedgehog', pace: 15, dash: 15, likes: 'ferns, a hollow log and a strawberry', hint: 'Somebody small and snuffly. They’re fond of ferns.', how: 'It’s a ball if you come up quickly. Stand still, and it uncurls.',
      trait: {bold: ['Some never curl up.', 'This one isn’t shy at all.'], sneezes: ['Some sneeze at the ferns.', 'This one’s got the sneezes.'], naps: ['Some nod off where they are.', 'This one’s nodding off.']}},
  };
  const COAT = {snowdrop: 'snowy', chestnut: 'chestnut', dutch: 'black and white', speckled: 'speckled', saltpepper: 'salt and pepper', cinnamon: 'cinnamon', champagne: 'champagne', pinto: 'patchy'};
  const a_ = v => `a ${COAT[v.coat]} ${IS[v.who].name}`, sight = (who, sort, what) => (W.snap.sights || []).find(s => s.who === who && s.sort === sort && s.what === what), met = who => (W.snap.sights || []).some(s => s.who === who);
  const ends = v => v.her || v.alec ? Math.min(v.her || 1e15, v.alec || 1e15) + PL.stays * 1e3 : Infinity, over = () => { const v = visit(); return !v || W.now() >= ends(v); };
  const here = N.here = () => { const v = visit(); return v && W.now() >= v.comes && W.now() < ends(v) ? v : null; };

  // ---------------------------------------------------------------- the pictures: solo's own little ones, and a few dots
  let fam = null, rects = null; artSheet('ebfam', ['wild/fam.png', 'wild/fam.json'], (i, j) => { fam = i; rects = j; if (sheetOpen() === 'guide') guide(); });
  const rect = (v, how) => rects && rects[`coat_${IS[v.who].art}_${v.coat}_${how}`];
  const LEAF = {g: '#4f9a4a', G: '#3d7f42', l: '#79c25e', w: '#ffffff', p: '#f7c6d8', y: '#ffe28a'}, TRE = ['.l.g.', 'lgGgl', '.gGg.', '..G..'], BLOOM = ['.w.', 'wpw', '.w.', '.g.'];
  const SPREAD = [[0, 6], [6, 3], [12, 7], [18, 4], [3, 11], [10, 12], [16, 11], [22, 9], [7, 0], [15, 0]], HEADS = [[4, 3], [14, 4], [20, 1], [9, 8], [1, 9]];
  const STONE = ['...kkkkkkkkkkk...', '.kkLLLLLLLLLLLkk.', 'kLLLLLLLLLLLLLSSk', '.kkSSSSSSSSSSSkk.', '...kkkkkkkkkkk...'], ROCK = {k: '#8b8398', L: '#dcd8e4', S: '#bdb6ca'};
  const FOOD = {carrot: [['kk.....kk', 'koookk.gG', 'kOoooogGg', '.kOOkkkgG', '..kk...k.'], {k: INK, o: '#ff9d3c', O: '#e67a28', g: '#6cc05a', G: '#4a9a48'}], strawberry: [['..gGg..', '.kgGgk.', 'krrwrrk', 'krwrrRk', '.krrRk.', '..kkk..'], {k: INK, r: '#f0506a', R: '#c93555', w: '#ffd3dc', g: '#6cc05a', G: '#4a9a48'}]};
  const PLAN = ['.kkkkkkkkk.', 'kwwwgwwgwwk', 'kWWgWWgWWWk', '.kkkkkkkkk.'], PAPER = {k: INK, w: '#fff6df', W: '#e8d3ac', g: '#5ab07c'};
  // the same things, drawn on the ranch or on a card: put(name of a picture of home's, x, y), pix(dots, x, y, colours)
  const parts = {
    clover: (put, pix) => { for (const [x, y] of SPREAD) pix(TRE, x, y, LEAF); for (const [x, y] of HEADS) pix(BLOOM, x, y - 1, LEAF); },
    ferns: put => { put('woodfern', 0, 0); put('woodshroom0', 15, 1); put('woodfern', 6, 6); },
    thicket: put => put('woodbush1', 0, 0),
  };
  const soft = (x, y, r) => { ctx.fillStyle = 'rgba(30, 60, 20, .22)'; ctx.fillRect(q(x - r), q(y - 1), r * 2, 2); ctx.fillRect(q(x - r + 2), q(y + 1), r * 2 - 4, 1); };
  const put = (n, x, y) => { const r = Z.sprites[n]; if (r) ctx.drawImage(zones.home.atlas, r[0], r[1], r[2], r[3], q(x), q(y), r[2], r[3]); }, pix = (m, x, y, c) => ballPix(m, x, y, false, c);

  // the ground there's a shade darker, and speckled at the edge, the way the rest of the ranch's is
  const ground = (() => {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 74; c.height = 50; g.fillStyle = 'rgba(96, 164, 70, .42)';
    for (let y = 0; y < 50; y++) for (let x = 0; x < 74; x++) { const d = Math.hypot((x - 36.5) / 37, (y - 24.5) / 25) + Math.sin(x * .5) * .02; if (d < .84 || (d < .98 && (x + y) % 2)) g.fillRect(x, y, 1, 1); }
    return c;
  })();

  // ---------------------------------------------------------------- what it's up to. Nine seconds at a time, by the ranch's clock
  const TURN = 9e3, NEAR = 30, AT = {food: [329, 536], plants: [334, 526], nap: [342, 536], play: [306, 537]};
  let X = null, joy = 0, SHY = 0;                                            // X: it, as it is on this phone
  const seedOf = v => { let h = 7; for (const c of v.id) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h; };
  const home = v => nook().shelter === 'log' ? {at: [293, v.who === 'rabbit' ? 517 : 514], hide: 'log'} : v.who === 'rabbit' ? {at: [304, 508], hide: 'behind'} : {at: [320, 514], hide: 'behind'};
  const people = () => [me(), ...(him.here && him.zone === 'home' ? [[him.x, him.y]] : [])];
  function doing(v) {
    const n = Math.floor((W.now() - v.comes) / TURN), r = K.dice(seedOf(v), 'turn' + n);
    if (n < 2) return {at: AT.food, do: 'eat'};
    if (r < .36) {
      if (v.trait === 'bold') { const p = people().filter(p => far(p, DISH) < 90).sort((a, b) => far(a, DISH) - far(b, DISH))[0]; if (p) return {at: [p[0] + (p[0] < DISH[0] ? 15 : -15), p[1] + 3], do: 'look'}; }
      if (v.trait === 'naps') return {at: AT.nap, do: 'nap'};
      if (v.trait === 'jumps') return {at: AT.play, do: 'jump'};
      if (v.trait === 'sneezes') return {at: AT.plants, do: 'sneeze'};
    }
    return r < .62 ? {at: AT.food, do: 'eat'} : r < .86 ? {at: AT.plants, do: 'eat'} : {...home(v), do: 'in'};
  }
  S.ticks.push(dt => {
    const v = visit(); if (!v || W.now() < v.comes) { X = null; return; }
    const gone = W.now() >= ends(v);
    if (!X || X.id !== v.id) { if (gone) { X = null; return; } const late = W.now() - v.comes > 14e3, d = doing(v); X = {id: v.id, v, x: late ? d.at[0] : WOODS[0], y: late ? d.at[1] : WOODS[1], went: 0, t: 0, flip: false, still: 0}; SHY = 0; }
    if (X.out) return;
    X.v = v; X.t += dt;
    const bold = v.trait === 'bold', close = !bold && !gone && [[witch, true], [him, him.here && him.zone === 'home']].some(([p, is]) => is && p.moving && far([p.x, p.y], [X.x, X.y]) < NEAR);
    if (close) { if (G.t > SHY && S.sees(X.x, X.y, 0)) sound(v.who === 'rabbit' ? 'rustle' : 'sniff', {x: X.x, y: X.y}); SHY = G.t + 3.6; }
    const shy = N.shy = G.t < SHY, ball = shy && v.who === 'hedgehog' && !X.hide, d = gone ? {at: WOODS, do: 'go'} : shy ? {...home(v), do: 'in'} : doing(v), L = far([X.x, X.y], d.at), step = ball || G.t < joy ? 0 : Math.min(L, IS[v.who][shy || gone ? 'dash' : 'pace'] * dt);
    X.do = ball ? 'ball' : d.do; X.moving = step > 0 && L > 1; X.hide = !ball && L < 3 ? d.hide : null;
    if (X.moving) { if (Math.abs(d.at[0] - X.x) > 1) X.flip = d.at[0] > X.x; X.x += (d.at[0] - X.x) / L * step; X.y += (d.at[1] - X.y) / L * step; X.went += step; X.still = 0; } else X.still += dt;
    if (gone && L < 3) X.out = true;
    look(dt);
  });
  N.at = () => X && !X.out ? [X.x, X.y] : null; N.doing = () => X && X.do;
  function drawIt() {
    const v = X.v, rabbit = v.who === 'rabbit', t = X.t, calm = quietMotion.matches, glad = G.t < joy; let how = Math.floor(t * 2.5) % 9 === 0 ? 'closed' : 'open', up = 0, dx = 0;
    if (X.moving) up = calm ? 0 : rabbit ? Math.abs(Math.sin(X.went / 13 * Math.PI)) * 5 : Math.floor(X.went / 3) % 2;
    else if (glad) { how = 'joy'; up = calm ? 0 : Math.abs(Math.sin(G.t * 9)) * 2; }
    else if (X.do === 'ball' || X.do === 'nap') how = 'sleep';
    else if (X.do === 'eat') { how = Math.floor(t * 4) % 2 ? 'open' : 'closed'; up = calm ? 0 : -(Math.floor(t * 4) % 2) * .5; }
    else if (X.do === 'jump') { const k = t % 1.5; if (k < .5 && !calm) { up = Math.sin(k / .5 * Math.PI) * 11; dx = Math.sin(k / .5 * Math.PI * 2) * 2; } how = 'joy'; }
    else if (X.do === 'sneeze') { const k = t % 3.2; how = k > 2.4 ? 'closed' : 'open'; if (k > 2.8 && !calm) up = -1; if (k > 2.8 && G.t - (X.puff || -9) > 2) { X.puff = G.t; fx.puffs.push({x: X.x + (X.flip ? 9 : -9), y: X.y - 5, t: G.t, c: '#ffffff'}); if (S.sees(X.x, X.y, 0)) sound('sneeze', {x: X.x, y: X.y}); } }
    const r = rect(v, how); if (!r) return;
    const x = X.x + dx - r[2] / 2, y = X.y - r[3] + 1 - up;
    if (!X.hide) soft(X.x, X.y, 6);
    ctx.save();
    if (X.hide === 'log') { ctx.beginPath(); for (const [a, b, c, d] of [[291, 500, 4, 1], [290, 501, 6, 2], [289, 503, 8, 8], [290, 511, 6, 2], [291, 513, 4, 1]]) ctx.rect(q(a), q(b), c, d); ctx.clip(); }
    if (X.flip) { ctx.translate(q(x) * 2 + r[2], 0); ctx.scale(-1, 1); }
    ctx.drawImage(fam, r[0], r[1], r[2], r[3], q(x), q(y), r[2], r[3]); ctx.restore();
    if (X.do === 'nap' && !X.moving && !glad && X.still > 1 && !calm) { const k = t % 2.4 / 2.4; ctx.globalAlpha = 1 - k; pix(['zzz', '.z.', 'zzz'], X.x + 5 + k * 4, X.y - 14 - k * 8, {z: '#ffffff'}); ctx.globalAlpha = 1; }
  }
  S.things.push(items => {
    if (!live() || !S.sees(317, 516, 60)) return;
    const n = nook(), v = visit(), any = n.plants || n.shelter;
    if (any) items.push([1, () => { if (ground) ctx.drawImage(ground, 280, 494); }]);
    else items.push([526, () => { pix(PLAN, 311, 520 - (quietMotion.matches ? 0 : Math.round(Math.abs(Math.sin(G.t * 1.6)))), PAPER); drawSparkle(324, 518, G.t, true); }]);
    if (n.plants) items.push([n.plants === 'ferns' ? 522 : 519, () => { ctx.save(); ctx.translate(n.plants === 'ferns' ? 321 : 323, 504); parts[n.plants](put, pix); ctx.restore(); }]);
    if (n.shelter === 'log' && A.ready) items.push([514, () => { soft(306, 515, 18); A.draw('log', 286, 497); }]);
    if (n.shelter === 'thicket') items.push([514, () => { soft(304, 512, 13); parts.thicket((k, x, y) => put(k, 287 + x, 491 + y)); }]);
    if (n.plants && n.shelter) items.push([533, () => {
      pix(STONE, DISH[0] - 8, DISH[1] - 4, ROCK); const first = v && Math.min(v.her || 1e15, v.alec || 1e15), had = v ? W.now() - first : 1e9;
      if (v && had < 150e3) { const [m, c] = FOOD[n.food]; pix(had > 70e3 ? m.map(r => r.slice(0, Math.ceil(r.length * .6))) : m, DISH[0] - (m[0].length >> 1), DISH[1] - m.length, c); }
    }]);
    if (X && !X.out && fam) items.push([X.hide === 'behind' ? 513 : X.hide === 'log' ? 514.5 : X.y, drawIt]);
  });
  S.lively.push(() => !!X && !X.out && S.sees(X.x, X.y, 0) && (X.moving || G.t < joy || X.do === 'jump'));
  // the thicket or the log's in the way; nothing else is
  let laid = false;
  function lay() {
    const z = zones.home; if (!z || !live() || laid || !nook().shelter) return; laid = true;
    const c = z.Z.cell; for (let y = Math.floor(506 / c); y <= Math.floor(513 / c); y++) for (let x = Math.floor(288 / c); x <= Math.floor(322 / c); x++) z.solid[y * z.GW + x] = 1;
    if (S.out() && !free(witch.x, witch.y)) { const to = nearestFree(witch.x, witch.y); if (to) { witch.path = []; [witch.x, witch.y] = to; O.say(true); } }
  }
  E.on('entered', lay); E.on('snap', () => { lay(); if (sheetOpen() === 'nook') open(); if (sheetOpen() === 'guide') guide(); });

  // ---------------------------------------------------------------- seen: once it's been on this phone for a moment
  let saw = 0, asking = null, told = null;
  const point = () => O.point(...STAND[E.seat], 'The quiet corner', 'home'), CAME = 'Somebody’s in the quiet corner';
  async function look(dt) {
    const v = here(); if (!v || v[E.seat] || asking === v.id || !W.live() || E.at || sheetOpen() || !S.sees(X.x, X.y, -4) || X.t < 1) { saw = 0; return; }
    if ((saw += dt) < 1.2 || X.hide) return;
    asking = v.id; O.unoffer(CAME); const mine = !sight(v.who, 'coat', v.coat) || !sight(v.who, 'coat', v.coat)[E.seat], ours = !!sight(v.who, 'coat', v.coat), odd = !sight(v.who, 'trait', v.trait);
    const r = await W.act('spot', {id: v.id}); if (!r.ok) { if (r.code !== 'gone') setTimeoutGame(() => { asking = null; }, 3); return; }
    if (mine) { sound('sparkle', {k: .6}); toast(cap(a_(v)) + '!', ours ? 'Now you’ve both seen one.' : 'That’s one for our guide.', 'heart'); }
    if (odd) setTimeoutGame(() => { if (here() && S.out()) S.say(`${IS[v.who].trait[v.trait][1]} That’s gone in the guide.`, 3.6); }, mine ? 5 : .4);
    else if (!mine) S.say(`${cap(a_(v))}, back again.`, 2.6);
  }
  S.ticks.in('*', () => {
    const v = here(); if (!v || told === v.id || !W.live() || E.at || W.now() - v.comes < 2500) return;
    told = v.id; if (!v[E.seat] && !(X && S.sees(X.x, X.y, -4))) O.offer(CAME, point);
  });
  E.on('event', ev => {
    if (ev.seat === E.seat) return;
    if (ev.kind === 'spot') { const v = here(); if (v && !v[E.seat] && !(X && S.sees(X.x, X.y, -4))) { O.unoffer(CAME); told = v.id; O.offer(`${them()}’s found ${a_(v)}`, point); } }
    if (ev.kind === 'nook') { if (S.sees(317, 516, 20)) dust(); else O.offer(`${them()} ${THING[ev.subject][1]}`, point); }
  });
  const dust = () => { for (let i = 0; i < 5; i++) fx.puffs.push({x: 296 + i * 11, y: 512 + (i % 2) * 8, t: G.t + i * .05, c: i % 2 ? '#fff3e6' : '#cfe8a8'}); sound('pop', {x: 317, y: 512}); };

  // a hand held out, if it's close by and nobody's rushing
  const pet = () => { joy = G.t + 2; for (let i = 0; i < 2; i++) hearts.push({x: X.x - 4 + i * 8, y: X.y - 18, t: G.t + i * .18}); };
  S.tap(24, (x, y) => {
    if (!X || X.out || Math.abs(x - X.x) > 13 || y > X.y + 7 || y < X.y - 24) return false;
    const say = () => { if (X && !X.out) bubble(N.shy ? (X.v.who === 'rabbit' ? 'Shh. Stand still a moment.' : 'It’s a ball. Give it a moment.') : X.hide ? 'It’s tucked itself in. It’ll be out again.' : IS[X.v.who].trait[X.v.trait][1], X.x, X.y - 22, 2.6); };
    if (far(me(), [X.x, X.y]) < 38) { faceToward(witch, X.x - witch.x, X.y - witch.y); if (!N.shy && !X.hide) { pet(); O.note({k: 'nook'}); } else say(); return true; }
    const a = Math.atan2(witch.y - X.y, witch.x - X.x), to = nearestFree(X.x + Math.cos(a) * 35, X.y + Math.sin(a) * 35); if (to) walkTo(to[0], to[1], say);        // (as near as she can without a fright)
    return true;
  });
  E.on('note', (m, seat) => { if (seat === E.other && m && m.k === 'nook' && X && !X.out) pet(); });
  S.tap(48, (x, y) => {
    if (!live() || x < BOX[0] || x > BOX[2] || y < BOX[1] || y > BOX[3]) return false;
    if (X && !X.out || far(me(), STAND[E.seat]) < 26) { open(); return true; }
    const to = nearestFree(...STAND[E.seat]); walkTo(to[0], to[1], () => { witch.dir = 'up'; setTimeoutGame(open, .1); }); return true;
  });

  // ---------------------------------------------------------------- choosing: what's there, what could be, and who that might bring
  const shots = {};
  const card = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; f(g); return c.toDataURL(); };
  const dots = (g, m, x, y, c) => m.forEach((r, j) => [...r].forEach((k, i) => { if (c[k]) { g.fillStyle = c[k]; g.fillRect(x + i, y + j, 1, 1); } }));
  function shot(k) {
    if (shots[k]) return shots[k]; const z = zones.home; if (!z || !A.ready) return '';
    return shots[k] = card(40, 26, g => {
      const p = (dx, dy) => (n, x, y) => { const r = z.Z.sprites[n]; if (r) g.drawImage(z.atlas, r[0], r[1], r[2], r[3], x + dx, y + dy, r[2], r[3]); };
      if (k === 'log') A.draw('log', 0, 5, 1, 'up', g, v => v); else if (FOOD[k]) { dots(g, STONE, 11, 17, ROCK); dots(g, FOOD[k][0], 20 - (FOOD[k][0][0].length >> 1), 21 - FOOD[k][0].length, FOOD[k][1]); } else parts[k](p(k === 'thicket' ? 3 : 4, k === 'thicket' ? 1 : 6), (m, x, y, c) => dots(g, m, x + 7, y + 6, c));
    });
  }
  const pic = (k, n = 2) => { const s = shot(k); return s ? `<img src="${s}" width="${40 * n}" height="${26 * n}" alt="">` : ''; };
  const much = c => { const [k, n] = Object.entries(c)[0]; return `${n} ${itemName(k, n).toLowerCase()}`; }, have = c => Object.entries(c).every(([k, n]) => (save.bag[k] || 0) >= n);
  let words = '', busy = false;
  const state = () => {
    const n = nook(), v = visit();
    if (!n.plants || !n.shelter) return 'It’s sheltered here, and right by the woods. Somebody might like it, with the right things about.';
    if (here()) return v.her || v.alec ? `There’s ${a_(v)} here now.` : 'Somebody’s here!';
    if (!over()) return 'There’s something out. Somebody’ll be along in a while, and they’ll wait till they’ve been seen.';
    return 'Put something out, and see who comes.';
  };
  const open = N.open = () => {
    if (!live()) return; const n = nook(), top = sheetOpen() === 'nook' ? $('#sheet-body').scrollTop : 0, busy_ = !over();
    const one = (slot, k) => { const [, cost] = PL.nook[slot][k], food = slot === 'food', on = food ? busy_ && n.food === k : n[slot] === k, own = !food && n.has.includes(k);
      return `<button type="button" class="${on ? 'on' : ''}" data-nook="${slot}:${k}"${on || (food && busy_) ? ' disabled' : ''} aria-pressed="${on}">${pic(k)}<b>${THING[k][0]}</b><small>${THING[k][2]}</small><small class="ebcost">${on ? (food ? 'It’s out' : 'Here now') : own ? 'Ours. Swap to this' : cap(much(cost))}</small></button>`; };
    openSheet('nook', 'The quiet corner', 'heart', `<p class="body" role="status">${E.esc(words || state())}</p>${SLOTS.map(([s, t]) => s === 'food' && !(n.plants && n.shelter) ? '' : `<h4>${t}</h4><div class="ebpick ebnook">${Object.keys(PL.nook[s]).map(k => one(s, k)).join('')}</div>`).join('')}
      <div class="row"><button type="button" class="btn ghost" data-guide="1">Our guide</button></div>`);
    $('#sheet-body').scrollTop = top; S.sheet = () => { if (sheetOpen() === 'nook') open(); };
  };
  const _close = closeSheet; closeSheet = () => { words = ''; _close(); };
  $('#sheet-body').addEventListener('click', async e => {
    if (e.target.closest('[data-guide]')) { guide(); return; }
    const b = e.target.closest('[data-nook]'); if (!b || busy || sheetOpen() !== 'nook') return;
    const [slot, k] = b.dataset.nook.split(':'), n = nook(), cost = PL.nook[slot][k][1], food = slot === 'food';
    if ((food || !n.has.includes(k)) && !have(cost)) { const [i, c] = Object.entries(cost)[0]; words = `That takes ${much(cost)}, and there ${save.bag[i] ? `${save.bag[i] === 1 ? 'is' : 'are'} only ${save.bag[i]}` : 'are none'} in our basket.`; open(); $('#sheet-body').scrollTop = 0; return; }
    if (!W.live()) { closeSheet(); S.away(); return; }
    busy = true; let r; try { r = await (food ? W.act('feed', {what: k}) : W.act('nook', {slot, choice: k, v: n[slot === 'plants' ? 'pv' : 'sv']})); } finally { busy = false; }
    if (r.ok) {
      if (S.sees(317, 516, 20)) dust(); words = '';
      if (food) { closeSheet(); S.say(met('rabbit') || met('hedgehog') ? 'There. Somebody’ll be along.' : 'There. Now, let’s keep still and see.', 3); } else open();
    } else if (r.code === 'changed' || r.code === 'have_it') { words = `${them()} just did that. Here’s how it is now.`; open(); } else if (r.code === 'short') { words = 'There’s not enough in our basket any more.'; open(); } else { closeSheet(); S.away(); }
  });

  // ---------------------------------------------------------------- the guide: who's been, in all their coats
  const face = (who, coat, known, k) => { const r = rect({who, coat}, 'open'); if (!r) return ''; const s = card(r[2], r[3], g => { g.drawImage(fam, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); if (!known) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#cdb59f'; g.fillRect(0, 0, r[2], r[3]); } }); return `<img src="${s}" width="${r[2] * k}" height="${r[3] * k}" alt="">`; };
  const day = t => new Date(t).toLocaleDateString('en-GB', {day: 'numeric', month: 'long'});
  const guide = N.guide = () => {
    if (!live()) return; const top = sheetOpen() === 'guide' ? $('#sheet-body').scrollTop : 0;
    const one = who => {
      const L = PL.looks[who], I = IS[who], all = [...L.coat, ...L.rare], been = all.map(c => sight(who, 'coat', c)).filter(Boolean), first = been.sort((a, b) => Math.min(a.her || 1e15, a.alec || 1e15) - Math.min(b.her || 1e15, b.alec || 1e15))[0];
      const by = s => s.her && (!s.alec || s.her <= s.alec) ? 'her' : 'alec', traits = L.trait.filter(t => sight(who, 'trait', t));
      return `<div class="ebkind"><h4>${first ? `The ${I.name}` : 'Somebody we’ve not met'}</h4><div class="ebcoats">${all.map(c => { const s = sight(who, 'coat', c); return `<span>${face(who, c, !!s, 3)}<small>${s ? `<b>${cap(COAT[c])}</b>${s.her && s.alec ? 'You both' : who_(by(s))}` : '?'}</small></span>`; }).join('')}</div>
        ${first ? `<p>First seen by ${by(first) === E.seat ? 'you' : E.esc(them())}, ${day(first[by(first)])}. Likes ${I.likes}.</p><p>${I.how}</p>${traits.map(t => `<p>${I.trait[t][0]}</p>`).join('')}${traits.length < L.trait.length ? '<p class="ebsmall">There’s more to find out about them.</p>' : ''}` : `<p>${I.hint}</p>`}</div>`;
    };
    openSheet('guide', 'Our guide', 'book', `${['rabbit', 'hedgehog'].map(one).join('')}<p class="body ebsmall">If all three things in the corner are to somebody’s taste, a rarer one might come.</p>`);
    $('#sheet-body').scrollTop = top; S.sheet = () => { if (sheetOpen() === 'guide') guide(); };
  };

  // ---------------------------------------------------------------- what the book says about it
  const row = k => pic(k, 1), at = {at: STAND[E.seat], zone: 'home', label: 'The quiet corner'};
  B.ideas.unshift(() => { const v = here(); return v && !v[E.seat] ? [{pic: row(nook().food), text: CAME, small: 'They’ll wait. Go gently', ...at}] : []; });
  B.ideas.push(() => {
    if (!live()) return []; const n = nook();
    if (!n.plants || !n.shelter) return [{pic: row('clover'), text: n.plants || n.shelter ? 'The quiet corner wants one more thing' : 'There’s a quiet corner by the woods', small: 'Who’d like it there?', ...at}];
    return over() && Object.values(PL.nook.food).some(([, c]) => have(c)) ? [{pic: row('carrot'), text: 'There’s nothing out in the quiet corner', small: 'Put something out, and see who comes', ...at}] : [];
  });
  B.lines.spot = l => { const e = l[l.length - 1], v = here(), still = v && !v[E.seat]; return {pic: row(nook().food || 'carrot'), text: `${E.name(e.seat)} saw ${a_({who: e.subject, coat: e.data.coat})}`, small: still ? 'It’s still there' : e.data.fresh ? 'It’s in our guide' : 'In the quiet corner', w: still ? 9 : 5, ...(still ? at : {do: guide})}; };
  B.lines.nook = l => { const e = l[l.length - 1]; return {pic: row(e.subject), text: l.length > 1 ? `${E.name(e.seat)} did up the quiet corner` : `${E.name(e.seat)} ${THING[e.subject][1]}`, small: 'By the woods', w: 4, ...at}; };
  B.lines.feed = l => { const e = l[l.length - 1]; return over() || nook().visit.her || nook().visit.alec ? null : {pic: row(e.subject), text: `${E.name(e.seat)} ${THING[e.subject][1]}`, small: here() ? 'And somebody’s come' : 'Somebody might be along', w: here() ? 8 : 3, ...at}; };
  B.pages.push(() => live() ? `<h4>The quiet corner</h4><div class="picks"><button type="button" class="pick nx" data-guide="1"><span class="nxi">${row('clover')}</span><div><b>Our guide</b><small>${['rabbit', 'hedgehog'].filter(met).map(w => `A ${w}`).join(', and ').replace(', and A', ', and a') || 'Nobody’s been by yet'}</small></div></button></div>` : '');
})();
