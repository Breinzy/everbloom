'use strict';
// The workshop. A bench by the house, and two things to make at it: a greenhouse next to the
// garden, and an aquarium for the farmhouse kitchen. Neither's instead of the other. Each is
// three parts: somebody brings what a part takes, out of the basket they share, and then it's
// knocked together, a tap at a time, by whoever's there. Today or next week; nobody's waiting.
//
// What's been brought and what's up is the ranch's to say (W.snap.works). What's drawn is only
// ever that, with the knocks still on their way added on.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people, B = E.parts.book, C = E.parts.cabin, L = E.parts.pond, PL = window.EBPlans, ART = window.EBArt;
  const K = E.parts.workshop = {upAt: {}, hitAt: {}, swim: []}, him = O.him;
  const sfx = (k, o) => { if (SND.ctx && FX[k]) FX[k](o); }, them = () => E.name(E.other), who = s => s === E.seat ? 'you' : E.name(s), Who = s => s === E.seat ? 'You' : E.name(s);
  const NEEDS = {                                                          // parts: what it's called, how it is once it's done, and which way it goes
    greenhouse: {name: 'The greenhouse', our: 'our greenhouse', zone: 'home', at: [424, 332], stand: {her: [410, 366], alec: [438, 366]}, box: [378, 264, 470, 360], top: 262,
      say: 'Glass all round, with four more beds inside. Lavender, sunflowers and pumpkins like it in there, and won’t grow anywhere else.',
      parts: [['The floor', 'laid', 'down'], ['The frame', 'up', 'up'], ['The glass', 'in', 'in']]},
    aquarium: {name: 'The aquarium', our: 'our aquarium', zone: 'cabin', at: [171, 306], stand: {her: [146, 328], alec: [130, 331]}, box: [151, 288, 191, 326], top: 288,
      say: 'For the farmhouse kitchen. Any fish the two of you have met can live in it, and you both choose what’s in there with them.',
      parts: [['The stand', 'up', 'up'], ['The tank', 'on', 'on'], ['The water', 'in', 'in']]},
  }, ALL = Object.keys(NEEDS);
  const BENCH = {x: 430, y: 178, base: 198, stand: [445, 208]};
  const live = K.live = () => !!(W.snap && W.snap.works), got = w => (live() && W.snap.works[w]) || [];
  // the part that's next: brought already (so it wants putting up), or still wanted. null: finished
  const next = K.next = w => { const l = got(w), i = l.findIndex(p => !p.done); return i >= 0 ? {n: i + 1, here: true, p: l[i]} : l.length < 3 ? {n: l.length + 1, here: false} : null; };
  const built = K.built = (w, n = 3) => { const p = got(w)[n - 1]; return !!(p && p.done); }, begun = w => got(w).length > 0;
  const part = (w, n) => NEEDS[w].parts[n - 1], low = t => t[0].toLowerCase() + t.slice(1), cost = (w, n) => Object.entries(PL.works[w][n - 1].cost)[0];
  const much = ([k, n]) => `${n} ${itemName(k, n).toLowerCase()}`, have = k => save.bag[k] || 0, enough = (w, n) => { const [k, c] = cost(w, n); return have(k) >= c; };

  // ---------------------------------------------------------------- the pictures (tools/coop/art.py): the game's own, taken apart
  const sheet = new Image(); sheet.src = ART.src; sheet.decode().then(() => { K.ready = true; }).catch(() => {});
  // a picture, or only so much of it: from its foot up (k), from its left (across), from its top down (down)
  function art(name, x, y, k = 1, way = 'up', g = ctx, snap = q) {
    const [sx, sy, w, h] = ART.at[name]; if (k <= 0) return;
    const n = Math.max(1, Math.round((way === 'across' ? w : h) * Math.min(1, k)));
    if (way === 'across') g.drawImage(sheet, sx, sy, n, h, snap(x), snap(y), n, h);
    else if (way === 'down') g.drawImage(sheet, sx, sy, w, n, snap(x), snap(y), w, n);
    else g.drawImage(sheet, sx, sy + h - n, w, n, snap(x), snap(y) + h - n, w, n);
  }
  K.draw = art; K.little = (x, y) => { if (K.swim.length !== fishes().length) shoal(); little(x, y); };
  const INK = '#3b1d3a', PLAN = ['.kkkkkkkkk.', 'kwwwrwwwwwk', 'kWWWrWWWWWk', '.kkkkkkkkk.'], PAPER = {k: INK, w: '#fff6df', W: '#e8d3ac', r: '#d8506e'};
  const SLABS = ['....kkkkkkkkkkk...', '...kLLLLLLLLLLk...', '...kSSSSSSSSSSk...', '.kkkkkkkkkkkkkkkk.', 'kLLLLLLLkLLLLLLLLk', 'kSSSSSSSkSSSSSSSSk', 'kkkkkkkkkkkkkkkkkk', 'kLLLLLkLLLLLLLLLLk', 'kSSSSSkSSSSSSSSSSk', 'kkkkkkkkkkkkkkkkkk'], STONE = {k: '#8b7458', L: '#e6d8bf', S: '#d6c3a4'};
  const PANES = ['...kkkkkkkkkkkk', '..kgggwgggggwgk', '.kkkkkkkkkkkkgk', '.kgggwgggggwkwk', '.kggwgggggwgkgk', '.kgwgggggwggkgk', '.kwgggggwgggkgk', '.kgggggwggggkgk', '.kggggwgggggkk.', '.kkkkkkkkkkkk..'], GLASS = {k: '#7b849d', g: '#b1e4e6', w: '#f2fbfb'};
  const BUCKET = ['..kkkkkkk..', '.k.......k.', 'kkkkkkkkkkk', 'kwaaaaaaabk', 'kMmmmmmmmdk', '.kMmmmmmdk.', '.kMmmmmmdk.', '.kMmmmmmdk.', '..kkkkkkk..'], TIN = {k: '#39596a', w: '#e7f8f8', a: '#8fd8f0', b: '#6bbfe0', M: '#d5dee6', m: '#aebccb', d: '#8b9bb0'};
  const soft = (x, y, r) => { ctx.fillStyle = 'rgba(30, 60, 20, .22)'; ctx.fillRect(q(x - r), q(y - 1), r * 2, 2); ctx.fillRect(q(x - r + 2), q(y + 1), r * 2 - 4, 1); };
  // what's been brought and isn't up yet, in a heap where it's wanted
  const HEAP = {
    greenhouse: [(x, y) => { soft(x, y, 10); ballPix(SLABS, x - 9, y - 9, false, STONE); }, (x, y) => { soft(x, y, 15); art('timber', x - 15, y - 19); }, (x, y) => { soft(x, y, 8); ballPix(PANES, x - 8, y - 9, false, GLASS); }],
    aquarium: [(x, y) => art('timber', x - 15, y - 19), (x, y) => ballPix(PANES, x - 8, y - 9, false, GLASS), (x, y) => ballPix(BUCKET, x - 6, y - 8, false, TIN)],
  };

  // ---------------------------------------------------------------- how far it's got: the knocks the ranch has had, and mine on their way to it
  const sent = {greenhouse: 0, aquarium: 0};
  const far = w => { const s = next(w); return s && s.here ? Math.min(PL.knocks, s.p.her + s.p.alec + sent[w]) : 0; };
  const shake = w => { const t = G.t - (K.hitAt[w] || -9); return t < .14 && !quietMotion.matches ? (t < .07 ? 1 : -1) * .5 : 0; };
  const shown = K.shown = (w, n) => built(w, n) ? 1 : next(w) && next(w).n === n && next(w).here ? far(w) / PL.knocks : 0;      // 0 … 1, of each part
  let pane = 1;                                                              // the glass: thinner while she's in there, so she can see what she's doing
  const FL = {x: 384, y: 300}, HOUSE = {x: 376, y: 262, base: 356}, inHouse = (a, m = 0) => a.x > 384 - m && a.x < 464 + m && a.y > 298 - m && a.y < 357 + m;
  const pegs = () => {
    ctx.fillStyle = 'rgba(255, 250, 235, .8)'; ctx.fillRect(385, 302, 78, .5); ctx.fillRect(385, 354, 78, .5); ctx.fillRect(385, 302, .5, 52); ctx.fillRect(463, 302, .5, 52);
    for (const [x, y] of [[384, 299], [462, 299], [384, 351], [462, 351]]) ballPix(['kk.', 'tTk', 'tTk', 'tTk', '.k.'].map(r => r.slice(0, 3)), x, y, false, {k: '#6b4632', t: '#c89464', T: '#a8714a'});
  };
  const ghosted = f => { ctx.globalAlpha = .5; f(); ctx.globalAlpha = 1; };
  const previewing = w => sheetOpen() === 'works' && K.page === w;
  const _beds = drawBeds;
  drawBeds = t => {                                                          // the floor goes under the beds, and they go under everybody
    if (S.out() && live() && K.ready && S.sees(424, 320, 70)) {
      const k = shown('greenhouse', 1);
      if (k < 1) pegs();
      if (k > 0) art('floor', FL.x, FL.y, k, 'down'); else if (previewing('greenhouse')) ghosted(() => art('floor', FL.x, FL.y));
      if (k >= 1 && !built('greenhouse')) for (const [x, y] of PL.beds) { ctx.fillStyle = 'rgba(123, 132, 157, .28)'; ctx.fillRect(x, y, 22, 14); ctx.fillStyle = 'rgba(214, 195, 164, .8)'; ctx.fillRect(x + 1, y + 1, 20, 12); }
    }
    _beds(t);
  };
  S.things.push(items => {
    if (!live() || !K.ready) return;
    if (S.sees(445, 190, 40)) items.push([BENCH.base, () => { soft(BENCH.x + 15, BENCH.base, 14); art('bench', BENCH.x, BENCH.y); if (!ALL.some(begun)) { ballPix(PLAN, BENCH.x + 9, BENCH.y - 1, false, PAPER); drawSparkle(BENCH.x + 22, BENCH.y - 3, G.t, true); } }]);
    if (!S.sees(424, 310, 70)) return;
    const w = 'greenhouse', s = next(w), dx = shake(w), f = shown(w, 2), g = shown(w, 3), ghost = previewing(w) && !g;
    if (!begun(w) && !ghost) items.push([346, () => { ballPix(PLAN, 418, 341 - (quietMotion.matches ? 0 : Math.round(Math.abs(Math.sin(G.t * 1.6)))), false, PAPER); drawSparkle(430, 339, G.t, true); }]);
    if (s && s.here && far(w) < PL.knocks) items.push([s.n === 3 ? 372 : 345, () => { ctx.save(); ctx.translate(dx, 0); HEAP[w][s.n - 1](s.n === 3 ? 398 : 424, s.n === 3 ? 372 : 344); ctx.restore(); }]);
    if (f > 0 || ghost) items.push([HOUSE.base, () => {
      const thin = .35 + .65 * pane, draw = () => { ctx.globalAlpha *= thin; if (g > 0 || ghost) art('glass', HOUSE.x + dx, HOUSE.y, ghost ? 1 : g, 'across'); art('frame', HOUSE.x + dx, HOUSE.y, ghost ? 1 : f); };
      ctx.save(); ctx.globalAlpha = f > 0 ? 1 : .55; draw(); ctx.restore(); ctx.globalAlpha = 1;
    }]);
  });
  // in the kitchen: the same, by the wall
  const TANK = {x: 154, y: 292, base: 322};
  S.things.in('cabin', items => {
    if (!live() || !K.ready || !inView(171, 306, 40)) return;
    const w = 'aquarium', s = next(w), dx = shake(w), a = shown(w, 1), b = shown(w, 2), c = shown(w, 3);
    items.push([TANK.base, () => {
      const x = TANK.x + dx, y = TANK.y;
      if (!a) { ctx.fillStyle = 'rgba(255, 250, 235, .75)'; for (let i = 0; i < 32; i += 4) { ctx.fillRect(TANK.x + 1 + i, 311, 2, .5); ctx.fillRect(TANK.x + 1 + i, 321, 2, .5); } for (let i = 0; i < 10; i += 4) { ctx.fillRect(TANK.x + 1, 311 + i, .5, 2); ctx.fillRect(TANK.x + 33, 311 + i, .5, 2); } }
      if (a > 0) art('stand', x, y, a * .4 + .02);
      if (b > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - 1, y + (1 - b) * 21, 36, 40); ctx.clip(); art('dry', x, y); ctx.restore(); }
      if (c > 0) { const top = 19 - 15 * c; ctx.save(); ctx.beginPath(); if (c >= 1) ctx.rect(x - 1, y - 1, 36, 32); else ctx.rect(x + 3, y + top, 28, 19 - top); ctx.clip(); art('wet', x, y); ctx.restore(); }
      if (c >= 1) little(x + 3, y + 5);
      if (!begun(w)) { ballPix(PLAN, TANK.x + 12, 314 - (quietMotion.matches ? 0 : Math.round(Math.abs(Math.sin(G.t * 1.6)))), false, PAPER); drawSparkle(TANK.x + 25, 311, G.t, true); }
    }]);
    if (s && s.here && far(w) < PL.knocks) items.push([s.n === 1 ? 322.5 : 334, () => HEAP[w][s.n - 1](TANK.x + 17 + dx, s.n === 1 ? 320 : 334)]);
  });
  // how many knocks it's had, over the thing itself: small, and gone once it's up
  const pips = zone => {
    if (!live()) return;
    const w = ALL.find(w => NEEDS[w].zone === zone), s = next(w); if (!s || !s.here || !inView(NEEDS[w].at[0], NEEDS[w].at[1], 50)) return;
    const n = far(w), [x] = NEEDS[w].at, y = (w === 'greenhouse' ? (s.n > 2 ? 256 : s.n > 1 && n ? 270 : 318) : 284) + (quietMotion.matches ? 0 : Math.round(Math.sin(G.t * 3) * .8));
    for (let i = 0; i < PL.knocks; i++) ballPix(['.kkk.', 'kaabk', 'kabbk', 'kbbbk', '.kkk.'], Math.round(x) - 14 + i * 7, y, false, i < n ? {k: INK, a: '#ffe28a', b: '#ffc24a'} : {k: INK, a: '#fff8ec', b: '#efe2cf'});
  };
  S.overs.in('home', () => pips('home')); S.overs.in('cabin', () => pips('cabin'));

  // ---------------------------------------------------------------- what's in the way: walls once the frame's up, beds once there are any
  let laid = '';
  function lay() {
    const z = zones.home; if (!z || !live()) return;
    const key = `${built('greenhouse', 2)}${built('greenhouse')}`; if (key === laid) return; laid = key;
    const c = z.Z.cell, fill = (x0, y0, x1, y1, v = 1) => { for (let y = Math.floor(y0 / c); y <= Math.floor((y1 - .01) / c); y++) for (let x = Math.floor(x0 / c); x <= Math.floor((x1 - .01) / c); x++) z.solid[y * z.GW + x] = v; };
    fill(BENCH.x, BENCH.base - 9, BENCH.x + 30, BENCH.base);
    if (built('greenhouse', 2)) { fill(384, 300, 464, 303); fill(384, 300, 387, 356); fill(461, 300, 464, 356); fill(384, 353, 416, 356); fill(433, 353, 464, 356); }
    if (built('greenhouse')) for (const [x, y] of PL.beds) fill(x, y, x + 22, y + 14);
    if (S.out()) out();
  }
  // nobody's left stood in a wall: a step to the nearest bit of ground. (Each phone sees to its own)
  function out() {
    if (!free(witch.x, witch.y)) { const to = nearestFree(witch.x, witch.y); if (to) { witch.path = []; [witch.x, witch.y] = to; O.say(true); } }
    else if (witch.path.length) { const [x, y] = witch.path[witch.path.length - 1], f = witch.arrive; witch.path = []; walkTo(x, y, f || undefined); }
  }
  S.ticks.push(dt => { pane += ((inHouse(witch) ? 0 : 1) - pane) * Math.min(1, dt * 7); });

  // ---------------------------------------------------------------- a knock, and what it does: the same whoever it was
  const dust = (w, n = 3) => { const [x, y] = NEEDS[w].at; for (let i = 0; i < n; i++) fx.puffs.push({x: x + (Math.random() - .5) * (w === 'greenhouse' ? 50 : 24), y: y + (Math.random() - .3) * 14, t: G.t + i * .05, c: i % 2 ? '#fff3e6' : '#d9c3a4'}); };
  const seen_ = w => G.zone === NEEDS[w].zone && inView(...NEEDS[w].at, 50);
  function hit(w, wet) { K.hitAt[w] = G.t; if (!seen_(w)) return; dust(w, 2); sfx(wet ? 'plop' : 'knock', {x: NEEDS[w].at[0], y: NEEDS[w].at[1], k: .9}); }
  let armAt = -9, hisArm = -9;
  S.ticks.in('*', () => {
    for (const [a, t] of [[witch, armAt], [him, hisArm]]) if (G.t - t < .45) a.reach = Math.round(Math.abs(Math.sin((G.t - t) * 14)) * 2); else if (a.arm && G.t - t < 1) a.reach = 0;
    witch.arm = him.arm = true;
  });
  S.lively.in('*', () => ALL.some(w => G.t - (K.hitAt[w] || -9) < .5 || G.t - (K.upAt[w] || -9) < 2) && ALL.some(seen_));
  async function knock(w) {
    const s = next(w); if (!s || !s.here || far(w) >= PL.knocks) return;
    if (!W.live()) { S.away(); return; }
    sent[w]++; armAt = G.t; hit(w, w === 'aquarium' && s.n === 3); O.note({k: 'tap', w});
    const r = await W.act('knock', {what: w, part: s.n}).finally(() => { sent[w]--; });
    if (!r.ok && r.code === 'unsure') S.away();                               // ('up' is only that they got the last one in first)
  }
  E.on('note', (m, seat) => { if (seat === E.other && m && m.k === 'tap' && ALL.includes(m.w) && him.here && him.zone === NEEDS[m.w].zone) { hisArm = G.t; hit(m.w, m.w === 'aquarium' && next(m.w) && next(m.w).n === 3); } });

  // ---------------------------------------------------------------- a part goes up
  function flourish(w, n) {
    K.upAt[w] = G.t; if (!seen_(w)) return;
    const [x, y] = NEEDS[w].at, wide = w === 'greenhouse' ? 40 : 16;
    for (let i = 0; i < (n === 3 ? 9 : 5); i++) fx.puffs.push({x: x - wide + i * wide * 2 / (n === 3 ? 8 : 4), y: y + (i % 2 ? 10 : -6), t: G.t + i * .06, c: '#ffffff'});
    sfx('pop', {x, y}); setTimeoutGame(() => sfx('sparkle', {k: n === 3 ? .9 : .6}), .25);
    if (n === 3) for (const a of [witch, him.here ? him : null]) if (a) hearts.push({x: a.x, y: a.y - 58, t: G.t + .2});
  }
  const AFTER = {greenhouse: ['There’s the floor. The frame’s next.', 'It’s starting to look like something. Only the glass to go.', 'Our own greenhouse! In we go.'], aquarium: ['A good solid stand. The tank’s next.', 'That’s the tank on. Now for some water.', 'Our own aquarium!']};
  const FIRST = {greenhouse: 'Lavender, sunflower and pumpkin seeds are in our basket, to start it off.', aquarium: 'Tap it to choose who lives there.'};
  function told(ev) {
    const w = ev.subject, n = ev.data.part, N = NEEDS[w];
    if (ev.kind === 'raise') {
      flourish(w, n);
      if (n === 3 && (ev.seat === E.seat || seen_(w))) { closeSheet(); setTimeoutGame(() => toast(w === 'greenhouse' ? 'Our greenhouse!' : 'Our aquarium!', FIRST[w], 'heart'), .5); return; }
      if (ev.seat === E.seat) { S.say(AFTER[w][n - 1], 3.4); return; }
      if (!seen_(w)) O.offer(n === 3 ? `${N.name}’s finished!` : `${E.name(ev.seat)} got ${low(part(w, n)[0])} ${part(w, n)[1]}`, () => show_(w));
    } else if (ev.seat !== E.seat) { if (seen_(w)) { dust(w); sfx('box', {x: N.at[0], y: N.at[1]}); } else O.offer(`${E.name(ev.seat)} brought ${low(part(w, n)[0])} for ${low(N.name)}`, () => show_(w)); }
  }
  E.on('event', ev => { if ((ev.kind === 'raise' || ev.kind === 'bring') && NEEDS[ev.subject]) told(ev); });
  E.on('snap', () => { if (!live()) return; lay(); if (sheetOpen() === 'works') again(); if (sheetOpen() === 'tank') tank(); });
  E.on('entered', lay);                                                      // (and once there's a map to lay it on: the news can be here first)
  const show_ = w => O.point(...NEEDS[w].stand[E.seat], NEEDS[w].name, NEEDS[w].zone);

  // ---------------------------------------------------------------- the bench: what shall we make?
  const shots = {};
  function thumb(w) {                                                        // what it'll look like, put together from the same pictures
    if (shots[w]) return shots[w];
    if (!K.ready || !zones.home) return '';
    const c = document.createElement('canvas'), g = c.getContext('2d'), whole = v => v;
    if (w === 'greenhouse') {
      c.width = 96; c.height = 97; art('floor', 8, 38, 1, 'up', g, whole);
      const z = zones.home, R = z.Z.sprites, put = (n, x, y) => { const r = R[n]; if (r) g.drawImage(r.src || z.atlas, r[0], r[1], r[2], r[3], x, y, r[2], r[3]); return r; };
      PL.beds.forEach(([x, y], i) => { const bx = x - 376, by = y - 262; put(`bed_wet${i % 3}`, bx, by); const r = R[['lavender4', 'sunflower4', 'pumpkin4', 'lavender4'][i]]; if (r) put(['lavender4', 'sunflower4', 'pumpkin4', 'lavender4'][i], bx + 11 - (r[2] >> 1), by + 9 - r[3] + 1); });
      art('glass', 0, 0, 1, 'up', g, whole); art('frame', 0, 0, 1, 'up', g, whole);
    } else {
      c.width = 34; c.height = 30; art('wet', 0, 0, 1, 'up', g, whole);
      for (const [x, y, a, b] of [[9, 9, '#ff9a3c', '#ffc46a'], [20, 12, '#5a86c8', '#9ec1ee'], [15, 14, '#ff9a3c', '#ffc46a']]) { g.fillStyle = a; g.fillRect(x, y, 3, 2); g.fillStyle = b; g.fillRect(x - 1, y, 1, 1); }
      g.fillStyle = '#5ab07c'; g.fillRect(6, 13, 1, 4); g.fillRect(28, 11, 1, 6); g.fillStyle = '#82d28c'; g.fillRect(7, 12, 1, 3); g.fillRect(27, 12, 1, 3);
    }
    return shots[w] = c.toDataURL();
  }
  const picture = (w, k) => { const [x, y] = w === 'greenhouse' ? [96, 97] : [34, 30], src = thumb(w); return src ? `<img src="${src}" alt="" width="${Math.round(x * k)}" height="${Math.round(y * k)}">` : ''; };
  const row = w => picture(w, w === 'greenhouse' ? .42 : 1.2);
  const state = w => { const s = next(w); if (!s) return 'Finished'; if (!begun(w)) return 'Three parts to it'; return s.here ? `${part(w, s.n)[0]} wants putting ${part(w, s.n)[2]}` : `${part(w, s.n)[0]}’s next`; };
  function list() {
    K.page = null;
    openSheet('works', 'What shall we make?', 'rod', `<p class="body">There’s room for both. Bring a bit at a time, whenever you like, and put it together on your own or with ${E.esc(them())}.</p>
      <div class="ebpick ebworks">${ALL.map(w => `<button type="button" data-work="${w}">${picture(w, w === 'greenhouse' ? 1 : 2.4)}<b>${NEEDS[w].name}</b><small>${state(w)}</small></button>`).join('')}</div>`);
    tidy();
  }
  const tidy = () => { const i = $('#sheet-title').querySelector('img'); if (i) i.remove(); };
  // who did what: "Wren brought it. You put it up together."
  const credit = (w, n) => {
    const p = got(w)[n - 1]; if (!p) return '';
    if (!p.done) return `${Who(p.by)} brought it. It wants putting ${part(w, n)[2]}.`;
    const both = p.her > 0 && p.alec > 0, one = p.her > 0 ? 'her' : 'alec';
    return both ? `${Who(p.by)} brought it, and you did it together.` : one === p.by ? `${Who(one)} did this one.` : `${Who(p.by)} brought it, and ${who(one)} did the rest.`;
  };
  function page(w) {
    K.page = w; const s = next(w), N = NEEDS[w];
    const parts = N.parts.map(([name], i) => { const n = i + 1, [k, c] = cost(w, n), is = built(w, n) ? 'done' : s && s.n === n ? 'now' : 'then', p = got(w)[i];
      return `<li class="${is}"><span class="ebtick">${is === 'done' ? '✓' : n}</span><div><b>${name}</b><small>${p ? E.esc(credit(w, n)) : is === 'now' ? `${much([k, c])}. ${have(k) >= c ? `There are ${have(k)} in our basket.` : have(k) ? `${have(k)} in our basket so far.` : 'None in our basket yet.'}` : much([k, c])}</small></div>${p ? '' : img(k, .6)}</li>`; }).join('');
    const btn = !s ? '' : s.here ? `<button type="button" class="btn" data-do="up">${G.zone === N.zone ? 'Put it together' : 'Show me'}</button>` : enough(w, s.n) ? `<button type="button" class="btn" data-do="bring">Bring ${much(cost(w, s.n))}</button>` : '<button type="button" class="btn ghost" data-do="garden">To the garden</button>';
    openSheet('works', N.name, 'rod', `<div class="ebplan">${picture(w, w === 'greenhouse' ? .9 : 2.6)}<p class="body">${N.say}</p></div><ul class="ebparts">${parts}</ul>${btn ? `<div class="row">${btn}</div>` : ''}`);
    tidy();
  }
  const again = () => { const top = $('#sheet-body').scrollTop; if (K.page) page(K.page); else list(); $('#sheet-body').scrollTop = top; };
  const open = K.open = w => { if (!live()) return; if (w) page(w); else list(); S.sheet = () => { if (sheetOpen() === 'works') again(); }; };
  let busy = false;
  $('#sheet-body').addEventListener('click', async e => {
    const c = e.target.closest('[data-work]'), b = e.target.closest('[data-do]');
    if (c) { open(c.dataset.work); return; }
    if (!b || sheetOpen() !== 'works' || busy) return;
    const w = K.page, s = next(w);
    if (b.dataset.do === 'garden') { closeSheet(); const n = E.parts.garden.wants()[0], at = n ? n.at : [297, 250]; O.point(at[0], at[1], 'The garden'); return; }
    if (b.dataset.do === 'up') { closeSheet(); if (G.zone === NEEDS[w].zone) go(w); else show_(w); return; }
    if (!s) return;
    if (!W.live()) { closeSheet(); S.away(); return; }
    busy = b.disabled = true; let r; try { r = await W.act('bring', {what: w, part: s.n}); } finally { busy = false; }
    if (r.ok) { closeSheet(); brought(w, s.n); } else if (r.code === 'short' || r.code === 'have_it' || r.code === 'not_yet') { if (r.code === 'have_it') { closeSheet(); S.say(`${them()} just brought it. It’s there already.`, 3); } else again(); } else { closeSheet(); S.away(); }
  });
  function brought(w, n) {
    const N = NEEDS[w], what = part(w, n)[0];
    if (G.zone !== N.zone) { S.say(`${what} is waiting in the farmhouse.`, 3); show_(w); return; }
    dust(w, 4); sfx('box', {x: N.at[0], y: N.at[1]});
    const near = Math.hypot(witch.x - N.stand[E.seat][0], witch.y - N.stand[E.seat][1]) < 24;
    const say = () => bubble('Tap it, and it goes together.', N.at[0], w === 'greenhouse' ? 294 : 280, 3.4);
    if (near) say(); else walkTo(...N.stand[E.seat], () => { face(w); say(); });
  }
  E.on('settled', (a, r) => { if (a.kind === 'bring' && r && r.ok && NEEDS[a.what]) S.say(`${part(a.what, a.part)[0]}’s been brought. It’s there, ready.`, 3); });

  // while a plan's open, the view goes over to where it'll be
  let lifted = false;
  S.ticks.push(() => {
    const up = previewing('greenhouse') && next('greenhouse');
    if (up) G.camFocus = [424, 312 + VH * .27]; else if (lifted) G.camFocus = null;
    lifted = !!up;
  });

  // ---------------------------------------------------------------- tapping it
  const within = (x, y, b, m = 0) => x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m;
  const face = w => { if (w === 'aquarium') faceToward(witch, 1, 0); else witch.dir = 'up'; witch.anim = witch.dir + '_idle'; };
  function go(w) {                                                           // over to it, and: knock, or look at the plan, or see who's swimming
    const [sx, sy] = nearestFree(...NEEDS[w].stand[E.seat]), s = next(w);                        // (or as near as the furniture lets her)
    const there = () => { face(w); const now = next(w); if (now && now.here) knock(w); else if (now) open(w); else if (w === 'aquarium') tank(); };
    if (Math.hypot(witch.x - sx, witch.y - sy) < 13) { there(); return; }
    if (s && s.here && witch.path.length && K.going === w) return;            // (tapping away on the walk over: she's coming)
    K.going = w; walkTo(sx, sy, () => { K.going = null; setTimeoutGame(there, .05); });
  }
  const plot = () => next('greenhouse') ? (shown('greenhouse', 2) ? NEEDS.greenhouse.box : [382, 296, 466, 374]) : NEEDS.greenhouse.box;
  S.tap(47, (x, y) => {
    if (!live()) return false;
    if (within(x, y, [BENCH.x, BENCH.y - 2, BENCH.x + 30, BENCH.base + 2], 3)) { const f = () => { face(); open(); }; if (Math.hypot(witch.x - BENCH.stand[0], witch.y - BENCH.stand[1]) < 10) f(); else walkTo(...BENCH.stand, () => setTimeoutGame(f, .1)); return true; }
    if (!within(x, y, plot())) return false;
    if (next('greenhouse')) { go('greenhouse'); return true; }
    walkTo(clamp(x, 414, 434), y < 318 ? 318 : clamp(y, 318, 350)); return true;       // (it's up: in she goes)
  });
  S.tap(25, (x, y) => { if (!live() || !within(x, y, NEEDS.aquarium.box)) return false; go('aquarium'); return true; }, 'cabin');
  O.behind.push((x, y) => S.out() && live() && !!next('greenhouse') && next('greenhouse').here && within(x, y, plot()));

  // ---------------------------------------------------------------- the aquarium, and who's in it
  const TW = 170, TH = 92, SPECIES = ['goldfish', 'bluegill', 'carp'], BITS = {kelp: 'Weed', castle: 'Castle', chest: 'Chest', shell: 'Shell'}, SLOTS = Array.from({length: PL.fish}, (_, i) => 'fish' + (i + 1));
  const inIt = () => W.snap.tank || {}, met = () => SPECIES.filter(k => (W.snap.guide || {})[k]), fishes = () => SLOTS.filter(k => inIt()[k] && inIt()[k].c !== 'none');
  function shoal() {                                                         // each one swims about as itself: a phone's own, nobody's to agree on
    const l = fishes(); K.swim = l.map(k => { const id = inIt()[k].c, was = K.swim.find(s => s.k === k && s.id === id); if (was) return was; const r = fishRects && fishRects[id] || [0, 0, 14, 7]; return {k, id, w: r[2], h: r[3], x: 20 + Math.random() * (TW - 40), y: 16 + Math.random() * (TH - 44), vx: (Math.random() < .5 ? -1 : 1) * (5 + Math.random() * 6), ty: 16 + Math.random() * (TH - 44), ph: Math.random() * 6}; });
  }
  function swim(dt) {
    for (const s of K.swim) {
      s.x += s.vx * dt; if (s.x < s.w / 2 + 3 || s.x > TW - s.w / 2 - 3) { s.vx = -s.vx; s.x = clamp(s.x, s.w / 2 + 3, TW - s.w / 2 - 3); }
      if (Math.random() < dt * .15) s.ty = 12 + Math.random() * (TH - 38); if (Math.random() < dt * .07) s.vx = -s.vx;
      s.y += (s.ty - s.y) * Math.min(1, dt * .6); s.ph += dt * 8;
    }
  }
  // small, in the kitchen: a few dots each, in their own colours
  const HUES = {goldfish: ['#ff9a3c', '#ffd28a'], bluegill: ['#4f79bd', '#f0b45a'], carp: ['#b98a52', '#f1d9a6']};
  function little(x, y) {
    const T = inIt(), on = k => T[k] && T[k].c === 'in', dot_ = (a, b, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(q(x + a), q(y + b), w, h); };
    if (on('castle')) { dot_(20, 7, '#9a94ac', 5, 5); dot_(20, 6, '#9a94ac'); dot_(22, 6, '#9a94ac'); dot_(24, 6, '#9a94ac'); dot_(22, 10, '#5b5670', 1, 2); }
    if (on('chest')) { dot_(14, 9, '#8b5a3c', 4, 3); dot_(14, 9, '#ffd24a', 4, .5); }
    if (on('shell')) { dot_(10, 11, '#f4a9b8', 2, 1); dot_(10.5, 10.5, '#ffd3dc', 1, .5); }
    if (on('kelp')) for (const [a, h] of [[2, 6], [4, 4], [26, 5]]) for (let i = 0; i < h; i++) dot_(a + (quietMotion.matches ? 0 : Math.round(Math.sin(G.t * 1.6 + i * .8 + a) * .6)), 11 - i, i % 2 ? '#82d28c' : '#5ab07c');
    for (const s of K.swim) { const [c1, c2] = HUES[s.id] || HUES.goldfish, a = 1 + s.x / TW * 23, b = 1 + s.y / TH * 11, left = s.vx < 0; dot_(a, b, c1, 2, 1.5); dot_(left ? a + 2 : a - 1, b + (Math.sin(s.ph) > 0 ? 0 : .5), c2, 1, 1); }
    if (Math.floor(G.t * 2) % 3 === 0) dot_(25, 10 - (Math.floor(G.t * 6) % 10), '#ffffff', .5, .5);
  }
  // and large, on the card
  let cv = null;
  function paint() {
    if (!cv || !cv.isConnected || sheetOpen() !== 'tank') return;
    const g = cv.getContext('2d'), k = cv.width / TW, t = G.t, T = inIt();
    g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false;
    ['#bfe8f6', '#a6dcf0', '#8ccfe8', '#74c0e0', '#62b0d6'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, Math.round(i * TH / 5), TW, Math.ceil(TH / 5)); });
    g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 4; i++) { const x0 = ((i * 53 + (quietMotion.matches ? 0 : t * 4)) % (TW + 60)) - 30; for (let y = 0; y < TH - 10; y++) g.fillRect(Math.round(x0 + y * .35), y, 6, 1); }
    g.fillStyle = '#ecd9a8'; g.fillRect(0, TH - 9, TW, 9); g.fillStyle = '#d9c08a'; for (let x = 0; x < TW; x++) if ((x * 7) % 11 < 3) g.fillRect(x, TH - 9 + ((x * 13) % 5), 1, 1);
    g.fillStyle = '#f6ead0'; for (let x = 0; x < TW; x++) if (Math.sin(x * .31) > .7) g.fillRect(x, TH - 10, 1, 1);
    const at = {shell: 72, kelp: 18, castle: 126, chest: 94};
    if (fishImg && fishRects) for (const id of PL.bits) {
      const r = fishRects[id], x = at[id]; if (!r || !T[id] || T[id].c !== 'in') continue;
      if (id !== 'kelp') { g.drawImage(fishImg, r[0], r[1], r[2], r[3], x, TH - 6 - r[3], r[2], r[3]); continue; }
      for (const [dx, ph] of [[0, 0], [136, 2]]) for (let y = 0; y < r[3]; y++) g.drawImage(fishImg, r[0], r[1] + y, r[2], 1, x + dx + (quietMotion.matches ? 0 : Math.round(Math.sin(t * 1.4 + ph + y * .25) * (1 - y / r[3]) * 2)), TH - 7 - r[3] + y, r[2], 1);
    }
    g.fillStyle = 'rgba(255,255,255,.8)';
    for (const [j, [bx, by]] of [...(T.chest && T.chest.c === 'in' ? [[101, TH - 12]] : []), [150, TH - 9], [40, TH - 9]].entries()) for (let i = 0; i < 4; i++) { const ph = (t * .35 + i / 4 + j * .3) % 1; g.fillRect(Math.round(bx + Math.sin(t * 2 + i + j) * 2), Math.round(by - ph * (TH - 10)), 1 + i % 2, 1); }
    if (fishImg && fishRects) for (const s of K.swim) {
      const r = fishRects[s.id]; if (!r) continue;
      const left = s.vx < 0, x = Math.round(s.x - r[2] / 2), y = Math.round(s.y - r[3] / 2 + Math.sin(s.ph * .4) * 1.2), tail = Math.max(2, Math.round(r[2] * .3)), wag = Math.round(Math.sin(s.ph));
      g.save(); if (left) { g.translate(x * 2 + r[2], 0); g.scale(-1, 1); }
      g.drawImage(fishImg, r[0] + tail, r[1], r[2] - tail, r[3], x + tail, y, r[2] - tail, r[3]); g.drawImage(fishImg, r[0], r[1], tail, r[3], x, y + wag, tail, r[3]); g.restore();
    }
  }
  S.ticks.in('cabin', dt => { if (!live() || !built('aquarium')) return; if (K.swim.length !== fishes().length || K.swim.some(s => (inIt()[s.k] || {}).c !== s.id)) shoal(); swim(dt); paint(); });
  const fishName = id => FISH[id] ? FISH[id].name : id;
  function tank(words) {
    if (!built('aquarium')) return;
    if (words !== undefined) K.words = words;
    const T = inIt(), full = !SLOTS.some(k => T[k] && T[k].c === 'none'), know = met(), top = sheetOpen() === 'tank' ? $('#sheet-body').scrollTop : 0;
    openSheet('tank', `Our aquarium`, 'tank', `<div class="tankwrap"><canvas id="eb-tank" width="${TW}" height="${TH}"></canvas></div>${K.words ? `<p class="body" role="status">${E.esc(K.words)}</p>` : ''}
      <h4>Living here</h4><div class="slots ebfive">${SLOTS.map(k => T[k].c === 'none' ? '<span class="slot ebnone"></span>' : `<button type="button" class="slot" data-out="${k}" aria-label="Take the ${fishName(T[k].c)} back to the pond">${img('f_' + T[k].c, .62)}</button>`).join('')}</div>
      <p class="ebhint">${fishes().length ? 'Tap one to take it back to the pond.' : know.length ? 'Nobody yet. Who shall we ask?' : 'Nobody yet. Meet a fish at Lily Pond, and it can move in.'}</p>
      ${know.length ? `<div class="ebask">${know.map(id => `<button type="button" class="btn ghost" data-ask="${id}"${full ? ' disabled' : ''}>${img('f_' + id, .5)}${fishName(id)}</button>`).join('')}</div>` : ''}
      <h4>To swim round</h4><div class="ebask">${PL.bits.map(b => `<button type="button" class="btn ghost${T[b].c === 'in' ? ' on' : ''}" data-bit="${b}" aria-pressed="${T[b].c === 'in'}">${BITS[b]}</button>`).join('')}</div>`);
    cv = $('#eb-tank'); const k = 2 * (window.devicePixelRatio || 1); cv.width = TW * k; cv.height = TH * k; shoal(); paint();
    $('#sheet-body').scrollTop = top;
    S.sheet = () => { if (sheetOpen() === 'tank') tank(); };
  }
  K.tank = tank;
  let changing = false;
  async function put(slot, choice) {
    if (changing) return; if (!W.live()) { closeSheet(); S.away(); return; }
    changing = true; let r; try { r = await W.act('tank', {slot, choice, v: inIt()[slot].v}); } finally { changing = false; }
    if (r.ok) { sfx('plop', {k: .6}); K.words = ''; if (sheetOpen() === 'tank') tank(); } else if (r.code === 'changed') tank(`${r.by && r.by !== E.seat ? them() : 'Somebody'} just changed that. Here’s how it is now.`); else { closeSheet(); S.away(); }
  }
  $('#sheet-body').addEventListener('click', e => {
    if (sheetOpen() !== 'tank') return;
    const o = e.target.closest('[data-out]'), a = e.target.closest('[data-ask]'), b = e.target.closest('[data-bit]'), T = inIt();
    if (o) put(o.dataset.out, 'none');
    if (a) { const k = SLOTS.find(k => T[k].c === 'none'); if (k) put(k, a.dataset.ask); }
    if (b) put(b.dataset.bit, T[b.dataset.bit].c === 'in' ? 'out' : 'in');
  });
  const _close = closeSheet;
  closeSheet = () => { K.words = ''; _close(); };
  // Queso's found the best seat in the house (cabin.js asks)
  if (C) C.more = () => live() && built('aquarium') && fishes().length ? [{id: 'tank', at: [172, 333], w: 3, does: ['up_idle', 'side_idle'], say: ['Queso is watching the fish. The fish are watching Queso.', 'It’s his favourite programme.']}] : [];

  // ---------------------------------------------------------------- what the book says about it
  const from = (w, o) => ({pic: row(w), at: NEEDS[w].stand[E.seat], zone: NEEDS[w].zone, label: NEEDS[w].name, ...o});
  B.ideas.push(() => {
    if (!live()) return [];
    const l = [];
    for (const w of ALL) { const s = next(w); if (s && s.here) l.push(from(w, {text: `${part(w, s.n)[0]}’s ready to go ${part(w, s.n)[2]}`, small: `For ${NEEDS[w].our}`})); }
    for (const w of ALL) { const s = next(w); if (s && !s.here && begun(w) && enough(w, s.n)) l.push(from(w, {text: `There’s enough for ${low(part(w, s.n)[0])}`, small: `${much(cost(w, s.n))}, for ${NEEDS[w].our}`, do: () => open(w)})); }
    if (!ALL.some(begun)) l.push({pic: row('greenhouse'), text: 'There’s a workbench by the house', small: 'A greenhouse, or an aquarium?', at: BENCH.stand, zone: 'home', label: 'The workbench'});
    if (built('aquarium') && fishes().length < PL.fish) { const id = met().find(k => !fishes().some(f => inIt()[f].c === k)); if (id) l.push(from('aquarium', {text: `The ${low(fishName(id))} would like to move in`, small: 'There’s room in our aquarium'})); }
    return l;
  });
  B.lines.bring = l => { const e = l[l.length - 1], w = e.subject; if (!NEEDS[w] || built(w, e.data.part)) return null; return from(w, {text: `${E.name(e.seat)} brought ${low(part(w, e.data.part)[0])}`, small: `For ${NEEDS[w].our}. It’s there, ready`, w: 8}); };
  B.lines.raise = l => {
    const e = l[l.length - 1], w = e.subject, n = e.data.part; if (!NEEDS[w]) return null;
    if (n === 3) return from(w, {text: `${E.name(e.seat)} finished ${NEEDS[w].our}!`, small: e.data.both ? 'You both had a hand in it' : 'Come and see', w: 10});
    return from(w, {text: `${E.name(e.seat)} got ${low(part(w, n)[0])} ${part(w, n)[1]}`, small: e.data.brought === E.seat ? 'With what you brought' : `For ${NEEDS[w].our}`, w: 7});
  };
  B.lines.raise.each = true;
  B.lines.tank = l => { const e = l[l.length - 1], fish = FISH[e.subject]; return from('aquarium', {text: e.data.n > 1 ? `${E.name(e.seat)} did up the aquarium` : fish ? `${E.name(e.seat)} ${e.data.out ? 'took a' : 'asked a'} ${low(fishName(e.subject))} ${e.data.out ? 'back to the pond' : 'to move in'}` : `${E.name(e.seat)} changed the aquarium`, small: 'In the farmhouse kitchen', w: 4}); };
  B.pages.push(() => live() ? `<h4>The workshop</h4><div class="picks">${ALL.map(w => `<button type="button" class="pick nx" data-work="${w}"><span class="nxi">${row(w)}</span><div><b>${NEEDS[w].name}</b><small>${state(w)}</small></div></button>`).join('')}</div>` : '');
})();
