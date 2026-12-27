'use strict';
// Our Fishing Spot, by the bench at Lily Pond. A rolled-up plan, then a kit (three
// strawberries, from the basket they share), then the place itself: two cushions, two rods
// to borrow and a lantern on the bench, there for good and the same on both phones. Its look
// is theirs to change. Its places are fixed, on ground that's been checked, clear of the path
// round the bench.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people, K = E.parts.dogs, L = E.parts.pond = {tried: {}, sat: null, builtAt: -9};
  const SEATS = L.seats = [[656, 511], [692, 511]], FRONT = [644, 530], BENCH = [663, 498, 683, 518], PIKA = [630, 519], COST = 3;
  const site = () => (W.snap && W.snap.site) || {state: 'unbuilt'}, built = L.built = () => site().state === 'built', name = s => E.name(s), them = () => name(E.other);
  const near = (x, y, b, m = 0) => x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m;

  // ---------------------------------------------------------------- how it looks: small things, in the game's own dots
  const INK = '#3b1d3a';
  const CUSHION = ['..kkkkkkkkkkkkk..', '.kPPPPPPPPPPPPPk.', 'kPPwPPPPPPPPPwPPk', 'kPwfwPPPwPPPwfwPk', 'kpPwPPPwfwPPPwPpk', '.kppppppwppppppk.', '..kkkkkkkkkkkkk..'];
  L.cushionArt = CUSHION;                                                    // (the farmhouse has some of the same make: cabin.js)
  const CUSHIONS = {rose: {k: INK, P: '#f2a0b4', p: '#d8708f', w: '#fff3e6', f: '#e84868'}, meadow: {k: INK, P: '#9ccf6e', p: '#6ea64c', w: '#fff8e6', f: '#ffcf4a'}};
  const LANTERN = ['...k...', '..kmk..', '.kmMmk.', 'kkkkkkk', '.kgGgk.', '.kGWGk.', '.kgGgk.', 'kkkkkkk', '.k...k.'];
  const GLOWS = {honey: {k: INK, m: '#8a5a52', M: '#c08a6a', g: '#ffb84a', G: '#ffd86e', W: '#fff8dc', halo: '255, 206, 104'}, moon: {k: INK, m: '#565a86', M: '#8a90c0', g: '#8fb8f0', G: '#bfdcff', W: '#f6fbff', halo: '150, 190, 255'}};
  const FISH_ON_IT = ['.k...kkkk..', 'kokkkOOOokk', 'kooOOOOOwok', 'kokkkooookk', '.k...kkkk..'], CHARM = {k: INK, o: '#f08a34', O: '#ffc24a', w: INK};
  const PLAN = ['.kkkkkkkkk.', 'kwwwrwwwwwk', 'kWWWrWWWWWk', '.kkkkkkkkk.'], PAPER = {k: INK, w: '#fff6df', W: '#e8d3ac', r: '#d8506e'};
  const KIT = ['......k......k....', '.....kbk....kbk...', '..kkkkbkkkkkkbkk..', '.kPPPPbPPwPPPbPPk.', '.kpppPbppfppPbppk.', 'kkkkkkkkkkkkkkkkkk', 'kTttttttttttttttTk', 'kTtdddddddddddttTk', 'kTttttttttttttttTk', 'kTtdddddddddddttTk', 'kTttttttttttttttTk', 'kkkkkkkkkkkkkkkkkk'];
  const CRATE = {k: INK, b: '#8b5a3c', P: '#f2a0b4', p: '#d8708f', w: '#fff3e6', f: '#e84868', T: '#a8714a', t: '#d9a066', d: '#b97f4e'};
  const shade = (x, y, r) => { ctx.fillStyle = 'rgba(30, 60, 20, .24)'; ctx.fillRect(q(x - r), q(y - 1), r * 2, 2); ctx.fillRect(q(x - r + 2), q(y + 1), r * 2 - 4, 1); };
  const cushion = (i, style) => { const [x, y] = SEATS[i]; shade(x, y + 2, 8); ballPix(CUSHION, Math.round(x) - 8, Math.round(y) - 5, false, CUSHIONS[style]); };
  function lantern(style, fish) {
    const g = GLOWS[style], x = 670, y = 500, beat = quietMotion.matches ? 1 : 1 + Math.sin(G.t * 2.3) * .04;
    for (const [r, a] of [[25, .10], [16, .14], [9, .2]]) { ctx.fillStyle = `rgba(${g.halo}, ${a})`; ctx.beginPath(); ctx.arc(x + 3.5, y + 5, r * beat, 0, 7); ctx.fill(); }
    ballPix(LANTERN, x, y, false, g);
    if (fish) ballPix(FISH_ON_IT, x - 2, y - 5 , false, CHARM);
  }
  // a rod stood ready by its cushion, when nobody has it
  function rod(i) {
    const [x, y] = SEATS[i], s = i ? 1 : -1, x0 = x + s * 11, y0 = y + 1, x1 = x0 + s * 5, y1 = y0 - 34;
    for (let k = 0; k <= 34; k++) dot(x0 + (x1 - x0) * k / 34, y0 + (y1 - y0) * k / 34, k < 8 ? '#d9b07a' : k < 10 ? '#8a90a6' : '#8b5a3c');
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(q(x1), q(y1), .5, 12);
    ballPix(['krk', 'kwk'], Math.round(x1) - 1, y1 + 12, false, {k: INK, r: '#e84858', w: '#fff8f0'});
  }
  L.taken = i => (witch.sit && L.sat === i) || (O.him.here && O.him.sit && O.him.does && O.him.does.sit === i);
  L.rodOut = () => false;                                                    // (fishing.js: is this one in somebody's hands?)
  const style = slot => L.tried[slot] || (W.snap.fix[slot] || {}).c || {cushion: 'rose', glow: 'honey'}[slot];
  L.set = () => [...[0, 1].map(i => [SEATS[i][1] - 8, () => cushion(i, style('cushion'))]), [515, () => lantern(style('glow'), false)]];      // (for a picture of it: album.js)
  // the pieces come out one after another as it's put up
  const pop = i => { const k = (G.t - L.builtAt - i * .28) / .3; return k >= 1 ? 1 : k <= 0 ? 0 : k; };
  const piece = (i, x, y, draw) => { const k = pop(i); if (!k) return; if (k < 1) { ctx.save(); ctx.translate(0, -Math.round(Math.sin(k * Math.PI) * 5)); draw(); ctx.restore(); } else draw(); };
  const ghost = f => { ctx.save(); ctx.globalAlpha = .55; f(); ctx.restore(); ctx.globalAlpha = 1; };
  S.things.push(items => {
    if (!W.snap || !S.sees(673, 500, 60)) return;
    const st = site().state, plan = sheetOpen() === 'plan';
    if (st === 'built' || plan) {
      const v = plan ? ghost : f => f();
      for (const i of [0, 1]) { items.push([SEATS[i][1] - 8, () => v(() => piece(i, 0, 0, () => cushion(i, style('cushion'))))]); if (!L.rodOut(i)) items.push([SEATS[i][1] - 7, () => v(() => piece(2 + i, 0, 0, () => rod(i)))]); }
      items.push([515, () => v(() => piece(4, 0, 0, () => lantern(style('glow'), !!W.snap.motif)))]);
    }
    if (st === 'unbuilt' && !plan) items.push([515, () => { ballPix(PLAN, 668, 505 - (quietMotion.matches ? 0 : Math.round(Math.abs(Math.sin(G.t * 1.6)))), false, PAPER); if (!quietMotion.matches || Math.floor(G.t) % 2) drawSparkle(680, 503, G.t, true); }]);
    if (st === 'ready') items.push([520, () => { shade(693, 520, 9); ballPix(KIT, 684, 508, false, CRATE); drawSparkle(704, 507, G.t, true); }]);
  });
  const bits = c => { for (let i = 0; i < 5; i++) fx.puffs.push({x: 654 + i * 10, y: 512 + (i % 2) * 6, t: G.t + i * .14, c}); };
  function raise() { L.builtAt = G.t; bits('#fff3e6'); if (SND.ctx) { FX.pop({x: 673, y: 512}); setTimeout(() => FX.sparkle({k: .7}), 900); } }
  S.lively.push(() => G.t - L.builtAt < 2.2 && S.sees(673, 500, 60));
  E.on('event', ev => {
    if (ev.kind === 'build') raise();
    if (ev.seat === E.seat) return;
    if (ev.kind === 'fund') O.offer(`${name(ev.seat)} got the kit for the pond`, () => O.point(...FRONT, 'The kit'));
    if (ev.kind === 'build') { if (!S.sees(673, 500, 0)) O.offer('Our fishing spot’s up', () => O.point(...FRONT, 'Our fishing spot')); }
    if (ev.kind === 'decorate') for (let i = 0; i < 2; i++) fx.puffs.push({x: ev.subject === 'glow' ? 673 : SEATS[i][0], y: ev.subject === 'glow' ? 503 : 509, t: G.t, c: '#ffffff'});
  });

  // ---------------------------------------------------------------- the plan, and the kit
  const face = () => { faceToward(witch, 1, 0); witch.anim = `${witch.dir}_idle`; };                          // (stood to one side, so she's not in front of what she's choosing)
  const there = then => { if (Math.hypot(witch.x - FRONT[0], witch.y - FRONT[1]) < 14) { face(); then(); } else walkTo(FRONT[0], FRONT[1], () => { face(); setTimeoutGame(then, .1); }); };
  const say = t => bubble(t, 673, 488, 3.4);
  function plan() {
    if (site().state !== 'unbuilt') { closeSheet(); return; }
    const have = save.bag.strawberry || 0, enough = have >= COST;
    openSheet('plan', 'Our Fishing Spot', 'rod', `<p class="body">Two cushions, two rods to borrow and a lantern, just here. Either of you can use it, any time.</p>
      <div class="ebkinds">${['cushion', 'glow'].map(k => STYLES[k][1].map(([c]) => swatch(k, c)).join('')).join('<i></i>')}<small>Change them whenever you like</small></div>
      <div class="ebcost">${img('strawberry', .75)}<span><b>3 strawberries</b><small>${enough ? `There are ${have} in our basket` : have ? `${have} in our basket so far` : 'None in our basket yet'}</small></span></div>
      <div class="row">${enough ? '<button type="button" class="btn" data-pond="fund">Get the kit</button>' : `<button type="button" class="btn ghost" data-pond="garden">To the garden</button>`}</div>`);
    S.sheet = () => { if (sheetOpen() === 'plan') plan(); };
  }
  let busy = false;
  const act = async (kind, data) => { if (busy) return {ok: false, code: 'busy'}; if (!W.live()) { S.away(); return {ok: false, code: 'away'}; } busy = true; try { return await W.act(kind, data); } finally { busy = false; } };
  $('#sheet-body').addEventListener('click', async e => {
    const b = e.target.closest('[data-pond]'); if (!b) return;
    if (b.dataset.pond === 'garden') { closeSheet(); const w = E.parts.garden.wants()[0], at = w ? w.at : [297, 250]; O.point(at[0], at[1], 'The garden'); }
    if (b.dataset.pond === 'fund') {
      b.disabled = true; const r = await act('fund');
      if (r.ok) { closeSheet(); say('There’s the kit! Tap it to put it up.'); for (let i = 0; i < 3; i++) fx.puffs.push({x: 687 + i * 6, y: 516, t: G.t + i * .1}); }
      else if (r.code === 'have_it') { closeSheet(); say('We’ve got it already!'); } else if (r.code === 'short') plan(); else { closeSheet(); if (r.code === 'unsure') S.away(); }
    }
  });
  const unpack = async () => {
    if (site().state !== 'ready') return;
    const r = await act('unpack');
    if (!r.ok && r.code === 'unsure') S.away();                              // (put up already, by them, this very second: it's there to see)
  };
  E.on('settled', (a, r) => { if (a.kind === 'fund' && r && r.ok) say('The kit’s here. Tap it to put it up.'); });

  // ---------------------------------------------------------------- how it's done up: see it first, then say so
  const STYLES = {cushion: ['The cushions', [['rose', 'Rose'], ['meadow', 'Meadow']]], glow: ['The lantern', [['honey', 'Honey'], ['moon', 'Moonlight']]]};
  const swatch = (slot, c) => { const cv = document.createElement('canvas'), map = slot === 'cushion' ? CUSHION : LANTERN, pal = (slot === 'cushion' ? CUSHIONS : GLOWS)[c]; cv.width = map[0].length; cv.height = map.length; const g = cv.getContext('2d'); map.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') { g.fillStyle = pal[ch]; g.fillRect(i, j, 1, 1); } })); return `<img src="${cv.toDataURL()}" alt="" width="${cv.width * 3}" height="${cv.height * 3}">`; };
  let from = null;                                                           // the number it had when she began: what she's changing is what she saw
  function decorate(slot, words) {
    const now = W.snap.fix[slot], [title, list] = STYLES[slot];
    if (!now) return;
    if (!from || from.slot !== slot) from = {slot, v: now.v};
    const on = style(slot);
    openSheet('decor', title, 'rod', `${words ? `<p class="body">${E.esc(words)}</p>` : ''}<div class="ebpick">${list.map(([c, t]) => `<button type="button" class="${c === on ? 'on' : ''}" data-try="${c}" aria-pressed="${c === on}">${swatch(slot, c)}<b>${t}</b></button>`).join('')}</div>
      <div class="row"><button type="button" class="btn" data-keep="1"${on === now.c ? ' disabled' : ''}>That’s the one</button></div>`);
    $('#sheet-title').querySelector('img').remove();
    $('#sheet-body').querySelectorAll('[data-try]').forEach(b => b.addEventListener('click', () => { L.tried = {[slot]: b.dataset.try}; decorate(slot, words); }));
    $('#sheet-body').querySelector('[data-keep]').addEventListener('click', async () => {
      const choice = style(slot), r = await act('decorate', {slot, choice, v: from.v});
      if (r.ok) { closeSheet(); fx.puffs.push({x: 673, y: 505, t: G.t, c: '#ffffff'}); if (SND.ctx) FX.sparkle({k: .6}); }
      else if (r.code === 'changed') { from = {slot, v: W.snap.fix[slot].v}; decorate(slot, `${r.by && r.by !== E.seat ? them() : 'Somebody'} just chose ${STYLES[slot][1].find(s => s[0] === r.now)[1]}. Still want yours?`); }
      else { closeSheet(); S.away(); }
    });
  }
  const _close = closeSheet;
  closeSheet = () => { const d = sheetOpen() === 'decor'; _close(); if (d) { L.tried = {}; from = null; } };
  L.decorate = decorate;

  // ---------------------------------------------------------------- sitting: two places, each somebody's while they're in it
  const free = i => !(O.him.here && O.him.does && O.him.does.sit === i);
  function settle(i, then) {
    L.sat = i; witch.path = []; [witch.x, witch.y] = SEATS[i]; witch.dir = 'up'; witch.flip = false; witch.sit = true; O.does.sit = i; O.say(true);
    if (then) then(i);
  }
  const stand = L.stand = () => { if (!witch.sit || L.sat === null) return; witch.sit = false; L.sat = null; O.does.sit = null; O.say(true); };
  // to a seat (this one, or the other if they're in it), and down
  L.sit = (i, then) => {
    if (witch.sit) { if (then) then(L.sat); return; }
    if (!free(i)) i = 1 - i;
    const go = () => { if (free(i)) settle(i, then); else L.sit(1 - i, then); };                            // (they got there first: round to the other one)
    if (Math.hypot(witch.x - SEATS[i][0], witch.y - SEATS[i][1]) < 5) go(); else walkTo(SEATS[i][0], SEATS[i][1], go);
  };
  L.nearest = (x, y) => { const d = i => Math.hypot(SEATS[i][0] - x, SEATS[i][1] - y), a = d(0) <= d(1) ? 0 : 1; return free(a) ? a : 1 - a; };
  // while it's being planned or done up, the view lifts so the spot's above the card
  let lifted = false;
  S.ticks.push(() => {
    const up = sheetOpen() === 'plan' || sheetOpen() === 'decor';
    if (up) G.camFocus = [673, 505 + VH * .13]; else if (lifted) G.camFocus = null;
    lifted = up;
  });
  S.ticks.push(() => {
    if (witch.sit && (witch.path.length || witch.moving || STICK.p && witch.v > 4)) stand();
    if (witch.sit && !free(L.sat) && E.seat === 'alec') { const o = 1 - L.sat; stand(); L.sit(o); }        // (both sat down in the same one at once: he shuffles over)
  });
  if (K.want) K.want(20, () => built() && (witch.sit || (O.him.here && O.him.sit)) ? PIKA : null);           // (Pika comes and sits with whoever's sitting)
  E.on('entered', () => { witch.sit = false; L.sat = null; O.does.sit = null; });
  E.on('snap', () => { if (!built() && witch.sit) stand(); });

  // ---------------------------------------------------------------- tapping it
  const PLACE = {unbuilt: [661, 498, 687, 520], ready: [661, 498, 704, 521]};
  O.behind.push((x, y) => !!PLACE[site().state] && near(x, y, PLACE[site().state]));
  S.tap(45, (x, y) => {
    const st = site().state;
    if (st === 'unbuilt' && near(x, y, PLACE.unbuilt, 3)) { there(plan); return true; }
    if (st === 'ready' && near(x, y, PLACE.ready, 3)) { there(unpack); return true; }
    if (st !== 'built') return false;
    if (near(x, y, BENCH)) {
      S.unchip(); const at = () => [673, 494];
      S.chip('bench', at, [...(L.page ? [['Pond page', () => L.page()]] : []), ['Cushions', () => decorate('cushion')], ['Lantern', () => decorate('glow')]], 7);
      return true;
    }
    for (const i of [0, 1]) if (Math.abs(x - SEATS[i][0]) < 12 && y > SEATS[i][1] - 12 && y < SEATS[i][1] + 7) { if (witch.sit && L.sat === i) decorate('cushion'); else L.sit(i); return true; }
    return false;
  });

  // ---------------------------------------------------------------- what the book says about it
  const B = E.parts.book, FROM = {icon: 'rod', at: FRONT, label: 'Our fishing spot'};
  B.ideas.push(() => {
    const st = site().state, n = save.bag.strawberry || 0;
    if (st === 'ready') return [{...FROM, text: 'The kit’s by the pond', small: 'It wants putting up'}];
    if (st === 'unbuilt') return [{...FROM, text: 'There’s a plan on the bench', small: n >= COST ? 'And strawberries enough for it' : 'By Lily Pond', label: 'The plan'}];
    return [];
  });
  B.lines.fund = l => ({...FROM, text: `${name(l[0].seat)} got the kit for the pond`, small: site().state === 'ready' ? 'It’s by the bench, ready to put up' : 'Three strawberries, well spent', w: 8});
  B.lines.build = l => ({...FROM, text: `${name(l[0].seat)} put up our fishing spot`, small: l[0].data.paid && l[0].data.paid !== l[0].seat ? `With the kit ${l[0].data.paid === E.seat ? 'you' : name(l[0].data.paid)} got` : 'Come and sit down', w: 9});
  B.lines.decorate = l => { const e = l[l.length - 1]; return {...FROM, text: `${name(e.seat)} changed the ${e.subject === 'glow' ? 'lantern' : 'cushions'}`, small: 'At our fishing spot', w: 5}; };
  B.pages.push(() => { const s = site(); return s.state !== 'built' ? '' : `<h4>Our fishing spot</h4><p class="body">${s.paid === s.built ? `${E.esc(name(s.paid))} got the kit and put it up.` : `${E.esc(name(s.paid))} got the kit, and ${E.esc(name(s.built))} put it up.`}</p>`; });
})();
