'use strict';
// The garden, for two. A tap walks her over and asks; the ranch decides; and only what comes
// back is shown. Solo's farm.js did all three at once, so here they're apart: `hands` (what
// you see somebody doing), W.act (what's so), and `puff` and `cheer` (the bit that's fun).
(() => {
  const E = window.EBShared, PL = window.EBPlans, W = E.parts.world, S = E.parts.stage, O = E.parts.people, K = E.parts.garden = {doing: null, cheered: 0};
  const sound = (k, i) => { if (SND.ctx) FX[k](i === undefined ? {} : {x: bedXY(i)[0], y: bedXY(i)[1]}); };
  const them = () => E.name(E.other);
  const crop = c => CROPS[c].name, many = c => itemName(c, 2).toLowerCase(), one = c => itemName(c, 2) === itemName(c, 1);

  // ---------------------------------------------------------------- hands: a little while at a bed, seen on both phones
  const PACE = {pick: .55, plant: .5, water: 1.1};
  function hands(i, how) { K.doing = {i, how, t: G.t}; O.does.bed = i; O.does.how = how; O.say(true); G.acting = true; }
  function rest() { K.doing = null; O.does.bed = O.does.how = null; G.acting = false; O.say(true); }
  // a dip as they reach down, and the can's little cloud over the bed
  const dip = (a, how, t) => { a.reach = how && how !== 'water' ? Math.round(Math.abs(Math.sin(t * 9)) * 2) : how ? 1 : 0; };
  let hisAt = 0, hisWas = null;
  S.ticks.push(() => {
    dip(witch, K.doing && K.doing.how, K.doing ? G.t - K.doing.t : 0);
    const d = O.him.here && O.him.does && O.him.does.how ? O.him.does : null, key = d && d.bed + d.how;
    if (key !== hisWas) { hisWas = key; hisAt = G.t; if (d && d.how === 'water' && Z.farm.beds[d.bed]) cloud(d.bed); }
    dip(O.him, d && d.how, G.t - hisAt);
  });
  S.lively.push(() => K.doing || (O.him.here && O.him.does && O.him.does.how && O.onView()));
  const cloud = i => { if (!fx.clouds.some(c => c.i === i)) { fx.clouds.push({i, t: G.t}); sound('water', i); } };

  // ---------------------------------------------------------------- what's happened, as it looks: the same whoever did it
  const puff = {
    harvest(i) { const [x, y] = bedXY(i); fx.puffs.push({x, y: y - 2, t: G.t, c: '#ffffff'}); sound('pop', i); },
    plant(i) { const [x, y] = bedXY(i); fx.puffs.push({x, y: y - 1, t: G.t}); fx.grew[i] = G.t; sound('plant', i); },
    water(i) { cloud(i); },
  };
  E.on('event', ev => { if (ev.seat !== E.seat && S.out() && puff[ev.kind] && ev.data.bed !== undefined) puff[ev.kind](ev.data.bed); });

  // ---------------------------------------------------------------- mine
  // once for each harvest, whether the answer came straight back or an hour later
  const cheered = new Set();
  function cheer(id, r) {
    if (cheered.has(id)) return;
    cheered.add(id); K.cheered++;
    const i = r.bed, [px, py] = bedXY(i), c = Object.keys(r.got).find(k => !k.startsWith('seed_')), seeds = r.got['seed_' + c];
    if (S.out()) puff.harvest(i);
    if (S.out()) for (const [item, x, wait] of [[c, px - 4, 0], ['seed_' + c, px + 2, .25]]) for (let k = 0; k < Math.min(r.got[item], 3); k++) flyToBag(ITEMS[item].icon, x + k * 3, py - 10 - k * 2, wait + k * .12);
    hearts.push({x: witch.x, y: witch.y - 58, t: G.t});
    toast(`+${r.got[c]} ${itemName(c, r.got[c])}`, `In our basket, with ${seeds === 1 ? 'a seed' : 'two seeds'} to plant again.`, c);
  }
  const why = (i, r) => {
    const b = save.beds[i];
    ({picked: () => sayAt(i, b ? 'That one’s been picked. There’s something new in here now.' : 'Already picked. They’re in our basket.', 3), taken_bed: () => sayAt(i, `${them()} just planted something here.`, 3), no_seeds: () => sayAt(i, 'That was the last seed.'),
      wet: () => sayAt(i, b ? growLine(b) : 'All done here.', 3), not_ripe: () => sayAt(i, b ? growLine(b) : 'Not quite yet.'), cold: () => sayAt(i, 'That one wants the warm. It’ll only grow in a greenhouse.', 3.2), away: () => S.away(), unsure: () => S.away()}[r.code] || (() => S.away()))();
  };
  async function act(i, how, kind, data, then) {
    if (K.doing) return;
    if (!W.live()) { S.away(); return; }
    hands(i, how);
    const t = G.t; let r;
    try { r = await W.act(kind, {bedId: i, ...data}); } finally {
      const left = PACE[how] - (G.t - t);
      if (left > .05 && r && r.ok) await new Promise(ok => setTimeoutGame(ok, how === 'water' ? left : Math.min(left, .25)));
      rest();
    }
    if (r.ok) then(r); else why(i, r);
  }
  const pick = i => act(i, 'pick', 'harvest', {plantingId: save.beds[i].id}, r => cheer(r.actionId, r));
  const water = i => { act(i, 'water', 'water', {plantingId: save.beds[i].id}, () => { cloud(i); const b = save.beds[i]; if (b) sayAt(i, growLine(b), 3); }); };
  const plant = (i, c) => act(i, 'plant', 'plant', {crop: c}, () => { S.lastSeed = save.lastSeed = c; puff.plant(i); if (!K.told) { K.told = true; sayAt(i, 'Planted! Now it wants a drink, from either of you.', 3.2); } });
  // (a harvest that went in, and we never heard: now we have)
  E.on('settled', (a, r) => { if (a.kind === 'harvest' && r && r.ok) cheer(a.actionId, r); });

  function seeds(i) {
    const warm = c => PL.warm.includes(c) && i < PL.first, have = () => Object.keys(CROPS).filter(c => save.bag['seed_' + c] > 0 && !warm(c)).sort((a, b) => (b === save.lastSeed) - (a === save.lastSeed));
    if (!have().length) { sayAt(i, 'No seeds left. Pick something, and it’ll give a seed back.', 3.4); return; }
    const page = () => {
      if (save.beds[i]) { closeSheet(); why(i, {code: 'taken_bed'}); return; }               // (they got there first, while she was choosing)
      const l = have();
      if (!l.length) { closeSheet(); why(i, {code: 'no_seeds'}); return; }
      openSheet('seeds', 'Plant a seed', 'seed_' + l[0], `<div class="picks">${l.map(c => `<button class="pick" data-seed="${c}">${img('seed_' + c, .75)}<div><b>${crop(c)}</b><small>Ready in ${span(CROPS[c].grow)}</small></div><span class="count">×${save.bag['seed_' + c]}</span></button>`).join('')}</div>`);
      $('#sheet-body').querySelectorAll('[data-seed]').forEach(el => el.addEventListener('click', () => { closeSheet(); plant(i, el.dataset.seed); }));
      S.sheet = () => { if (sheetOpen() === 'seeds') page(); };
    };
    page();
  }
  const tend = K.tend = i => {
    const b = save.beds[i], st = isOpen(i) ? bedState(b) : 'wild';
    ({wild: () => sayAt(i, 'Overgrown. That one can wait.'), empty: () => seeds(i), thirsty: () => water(i), ripe: () => pick(i), growing: () => sayAt(i, growLine(b))})[st]();
  };
  S.tap(40, (x, y) => {
    const i = bedAt(x, y);
    if (i < 0) return false;
    if (K.doing) return true;
    const b = save.beds[i], bd = Z.farm.beds[i];
    if (isOpen(i) && bedState(b) === 'growing') { sayAt(i, growLine(b)); return true; }
    const id = b && b.id, go = () => { witch.dir = 'up'; const n = save.beds[i]; if (id && (!n || n.id !== id)) why(i, {code: 'picked'}); else tend(i); };
    if (Math.hypot(witch.x - bd.stand[0], witch.y - bd.stand[1]) < 3) go(); else walkTo(bd.stand[0], bd.stand[1], () => setTimeoutGame(go, .1));
    return true;
  });
  O.behind.push((x, y) => { const i = bedAt(x, y); return i >= 0 && isOpen(i) && bedState(save.beds[i]) !== 'growing'; });
  // what wants doing, best first (book.js asks)
  K.wants = () => {
    const l = save.beds.map((b, i) => ({i, b, st: b && isOpen(i) ? bedState(b) : null})), at = i => Z_home().farm.beds[i].stand;
    return [...l.filter(o => o.st === 'ripe').map(o => ({key: 'ripe' + o.i, icon: o.b.crop, text: `The ${many(o.b.crop)} ${one(o.b.crop) ? 'is' : 'are'} ready`, small: one(o.b.crop) ? 'Pick it' : 'Pick them', at: at(o.i), label: crop(o.b.crop)})),
      ...l.filter(o => o.st === 'thirsty').map(o => ({key: 'dry' + o.i, icon: o.b.crop, text: `The ${many(o.b.crop)} ${one(o.b.crop) ? 'wants' : 'want'} a drink`, small: one(o.b.crop) ? 'Once is all it needs' : 'Once is all they need', at: at(o.i), label: crop(o.b.crop)}))];
  };
})();
