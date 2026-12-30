'use strict';
// The playtest panel, for trying the game end to end without waiting on the
// clock. Off unless the page is opened with ?dev=1 (it stays on in this
// browser until ?dev=0). One row moves the valley's clock (G.clock): the light, the
// folk, the weather. The other moves the real one (save.skip): the garden, eggs, and
// everything that comes round once a day.
// Five quick taps on the clock's time do the same. Loaded last; shares the page's globals.

const DEV = (() => {
  const p = PARAMS.get('dev');
  try {
    if (p !== null) localStorage.setItem('everbloom.dev', p === '0' ? '' : '1');
    return !!localStorage.getItem('everbloom.dev');
  } catch (e) { return p === '1'; }
})();

function devSkip(secs) {
  if (RECORD) { G.warp += secs; } else { G.clock += secs * 1000; save.clock = G.clock; }
  refreshDaily();
  if (G.zone === 'town') placeFolk();
  persist();
}
// the real clock, put on a bit: the garden, eggs, little ones, and everything that's once a day
function devReal(secs) {
  save.skip = (save.skip || 0) + secs;
  for (const b of save.beds) tickBed(b);
  refreshDaily();
  persist();
}
// seconds from now until the next time the clock reads `hour`:00
function untilHour(hour) {
  const now = new Date(clockNow()), at = new Date(now);
  at.setHours(hour, 0, 0, 0);
  if (at <= now) at.setDate(at.getDate() + 1);
  return (at - now) / 1000;
}
function devRipen() {
  let n = 0;
  save.beds.forEach((b, i) => {
    if (!b || b.ripe) return;
    b.g = CROPS[b.crop].grow; b.wet = false; b.ripe = true; fx.grew[i] = G.t; n++;
  });
  persist();
  return n;
}
// everything for every treat at the cauldron (rescues need nothing now)
function devKit() {
  const got = [];
  for (const l of LURES) {
    if (!lureReady(l)) continue;
    for (const [item, n] of Object.entries(l.needs)) if (!has(item, n)) { gain(item, n - (save.bag[item] || 0)); got.push(ITEMS[item].plural.toLowerCase()); }
  }
  return got;
}
function openDev() {
  const now = new Date(clockNow());
  const b = (id, label) => `<button class="btn sm" data-dev="${id}">${label}</button>`;
  openSheet('dev', 'Playtest tools', 'sun',
    `<p class="lede">For trying things out. The valley's clock reads ${now.toLocaleString([], {weekday: 'short', hour: 'numeric', minute: '2-digit'})}.</p>` +
    `<h4>The valley’s clock</h4><div class="devrow">${b('h1', '+1 hour')}${b('h6', '+6 hours')}${b('morning', 'Next morning')}${b('night', 'Tonight')}</div>` +
    `<h4>Real time (garden, eggs, daily things)</h4><div class="devrow">${b('r1', '+1 hour')}${b('r8', '+8 hours')}${b('r24', '+1 day')}</div>` +
    `<h4>Farm and bag</h4><div class="devrow">${b('ripen', 'Ripen all beds')}${b('coins', '+250 coins')}${b('kit', 'Treat ingredients')}</div>` +
    `<h4>Ranch</h4><div class="devrow">${b('hearts', '+1 heart each')}${b('clearnow', 'Somebody new moves in')}${b('arrive', 'Next newcomer step')}${b('visitor', 'New visitor')}${b('bloom', 'Grow the Everbloom')}${b('dmwake', 'Wake the dormouse again')}${b('dmswap', 'New dormouse swap')}${b('gifts', 'Gifts and help again')}</div>` +
    `<h4>Christmas (real 24 December to 6 January)</h4><div class="devrow">${b('xmas', save.xm && save.xm.peek ? 'Back to today' : 'Christmas morning, now')}</div>` +
    `<h4>Evenings by the fire (only a look: nothing’s saved)</h4><div class="devrow">${EVES.map((e, i) => b('eve' + i, `${i + 1}`)).join('')}</div>` +
    `<h4>Decorating</h4><div class="devrow">${b('decor', 'One of everything')}${b('present', 'A present')}</div>` +
    `<h4>The woods</h4><div class="devrow">${b('wlbush', 'Rustle a bush')}${b('wlbugs', 'A bug right here')}${b('wlkinds', '+5 kinds of bug')}${b('wlacorn', '5 acorns')}</div>` +
    `<h4>Dressing up</h4><div class="devrow">${b('dressall', 'Every hat and outfit')}${b('dressnone', 'None of them')}</div>` +
    `<h4>Rescues</h4><div class="devrow">${b('stag', 'White stag ready')}</div>` +
    `<h4>The mine</h4><div class="devrow">${b('mineopen', 'Open the mine')}${b('minelift', 'Lift to every landing')}${b('minego', 'Go to the cave')}${b('minegeode', '5 geodes')}${b('mineore', 'Ore for a pickaxe')}${b('minehurt', 'Down to 1 heart')}</div>` +
    `<h4>Eggs</h4><div class="devrow">${b('famready', 'Friends ready')}${b('fambirth', 'Hatch the egg')}${b('famgrow', 'Little ones +1 day')}</div>` +
    `<h4>Wanderfield</h4><div class="devrow">${b('fd1', '+1 grown up')}${b('fd10', '+10 grown up')}${b('fdfull', 'Fill the basket')}${b('fdask', 'Neighbours asking')}${b('yard', 'Nests, bell and jars')}</div>` +
    `<p class="lede">Hearts: ${totalHearts()} from ${ranchFriends().length} friend${ranchFriends().length === 1 ? '' : 's'}. Patches of woods left: ${freePatches().length}. Everbloom: stage ${bloomOf().shown} of 5${bloomOf().shown < 5 ? `, earned ${bloomMerit()}` : ''}.</p>` +
    `<h4>Pets</h4><div class="devrow">${b('zoomies', 'Yuuki’s zoomies')}${b('goof', 'Yuuki being silly')}${b('fit', 'Queso’s fit')}${b('bark', 'Pika barks at nothing')}${b('rub', 'Pika’s happy rub')}</div>` +
    `<h4>Start over</h4><div class="devrow">${b('new', 'New game')}</div>` +
    '<p class="lede">"Treat ingredients" fills your bag with everything for every treat at the cauldron.</p>');
  $('#sheet-body').querySelectorAll('[data-dev]').forEach(el => el.addEventListener('click', () => devDo(el.dataset.dev, el)));
}
function devGrown(k, coat) {
  const S = famS(), used = new Set(kinAll().map(K => K.name)), id = 'k' + (++S.n), pool = KIN_NAMES[k].filter(n => !used.has(n));
  coat = coat || pickOf(coatsOf(k)).id;
  S.kin[id] = {id, kind: k, coat, name: pickOf(pool.length ? pool : KIN_NAMES[k]), role: 'grown', where: 'field', at: realNow() - 4 * 864e5, left: dayNum(), likes: {pet: 1}, grew: 0};
  S.coats[k + ':' + coat] = S.coats[k + ':' + coat] || dayNum();
  return S.kin[id];
}
function devDo(id, el) {
  const done = (title, text, icon = 'sun') => { openDev(); toast(title, text, icon); };
  if (id === 'h1') { devSkip(3600); return done('+1 hour', 'The clock moved on an hour.'); }
  if (id === 'h6') { devSkip(6 * 3600); return done('+6 hours', 'The clock moved on six hours.'); }
  if (id === 'r1') { devReal(3600); return done('+1 real hour', 'The garden and any egg are an hour further on.'); }
  if (id === 'r8') { devReal(8 * 3600); return done('+8 real hours', 'As if you’d been away overnight.'); }
  if (id === 'r24') { devReal(86400); return done('+1 real day', 'A new day: bushes, hives, gifts and cuddles.'); }
  if (id === 'morning') { devSkip(untilHour(7)); return done('Good morning!', 'It\'s 7 am in the valley.'); }
  if (id === 'night') { devSkip(untilHour(21)); return done('Good evening', 'It\'s 9 pm. Night friends are about.', 'moon'); }
  if (id === 'decor') { for (const k in DCP) dcGive(k); persist(); closeSheet(); toast('Decorating', 'One of everything, in the tray. Tap the paintbrush, at home or in the cabin.', 'heart'); return; }
  if (id === 'present') {                                                    // the next place's present, as if she'd just done all three
    closeSheet();
    const z = LITTLE[G.zone] ? G.zone : Object.keys(PR_KEEP).reduce((a, b) => prKept(b) < prKept(a) ? b : a);
    leafS().box = (leafS().box || []).concat(z); persist();
    if (!dmAwake()) toast('Queued until the dormouse wakes', 'He’s asleep in the old stump at the ranch. Wake him, and it’s the next thing he brings.', 'dm_curl');
    else toast('A present’s on its way', 'Stand still a moment, with nothing open, and a leaf brings it down.', 'leaf');
    return;
  }
  if (id === 'wlbush') { closeSheet(); WL.bush = null; WL.bushAt = 0; return; }
  if (id === 'wlacorn') { gain('acorn', 5); forageSave().ever.acorn = 1; return done('Five acorns', 'The squirrels will be pleased.', 'acorn'); }
  if (id === 'wlkinds') { const L = lifeS(); BUG_IDS.filter(k => !L.bugs[k]).slice(0, 5).forEach(k => { L.bugs[k] = 1; }); for (const n in BUG_GIFTS) if (bugKinds() >= n && !L.paid[n]) { L.paid[n] = 1; dcGive(BUG_GIFTS[n]); } persist(); return done(`${bugKinds()} kinds of bug`, 'See the journal’s Bugs page. Nora’s thank-yous are with the decorations.', 'net'); }
  if (id === 'dressall') { for (const h of HAT_IDS) dressGet(h); for (const f of FIT_ALL) fitGet(f); delete fitS().news; persist(); return done('Everything', 'In Pearl’s basket, or tap Get changed in the bag.', 'ck_dress'); }
  if (id === 'dressnone') { delete save.dress; delete save.fit; const m = mailOf(); m.read = m.read.filter(x => x !== 'wear'); persist(); return done('None of them', 'Pearl’s letter’s on its way again.', 'mail'); }
  if (id === 'wlbugs') {
    closeSheet();
    if (!lfOut()) { toast('Outside first', 'Try it in Whisperwood.', 'net'); return; }
    G.devBug = ((G.devBug ?? -1) + 1) % BUG_IDS.length;                      // a different kind each time, whatever the hour
    const at = lfSpot({near: [witch.x, witch.y], r: 60, min: 36}); if (at) Object.assign(lfBug(BUG_IDS[G.devBug], at[0], at[1]), {ring: G.t + 5, stay: 1}); return;
  }
  if (/^eve\d$/.test(id)) { closeSheet(); eveStart({peek: +id[3]}); return; }
  if (id === 'xmas') { const on = xmPeek(); closeSheet(); if (on) travel({to: 'cabin', entry: 'start'}); else toast('Back to today', 'The tree’s down, and the present’s wrapped up again for the day.', 'xm_gift'); return; }
  if (id === 'ripen') { const n = devRipen(); return done(n ? 'All ripe!' : 'Nothing growing', n ? `${n} bed${n > 1 ? 's are' : ' is'} ready to pick.` : 'Plant something first.'); }
  if (id === 'coins') { coins(250); return done('+250 coins', 'Spend them at Felix\'s.', 'coin'); }
  if (id === 'kit') { const got = devKit(); return done(got.length ? 'Treat ingredients' : 'Nothing needed', got.length ? `Added ${got.join(', ')}.` : 'You already have everything for every treat.', 'pot'); }
  if (id === 'mineopen') { mineS().open = 1; persist(); return done('The mine is open', 'Tap the mossy cave on Mistpine Ridge, bottom left.', 'm_copper'); }
  if (id === 'minelift') {
    const S = mineS(); S.open = 1;
    for (let n = 5; n <= 55; n += 5) if (!S.landings.includes(n)) S.landings.push(n);
    S.deepest = Math.max(S.deepest, 55); persist();
    return done('Every landing', 'The lift goes to floors 5 to 55 now.', 'm_copper');
  }
  if (id === 'minegeode') { save.bag.geode = (save.bag.geode || 0) + 5; persist(); return done('Five geodes', 'In your bag: tap one to crack it open.', 'm_geode'); }
  if (id === 'mineore') { const n = pkNext(); if (!n) return done('It’s gold already', 'There’s no better one.', 'pick_gold'); save.bag[PICKS[n].ore] = (save.bag[PICKS[n].ore] || 0) + PK_NEED; persist(); return done('Ten ore', 'Tap Hazel’s bench on a landing.', PICKS[n].icon); }
  if (id === 'minehurt') {
    if (!mm()) return done('Down the mine first', 'Hearts only count down the mine.', 'heart_spent');
    mineS().hp = 2; persist(); return done('One heart left', 'Two bumps and she faints. Tap the hearts for a snack.', 'heart_half');
  }
  if (id === 'minego') { mineS().open = 1; persist(); closeSheet(); travel({to: 'ridge', entry: 'cave'}); return; }
  if (id === 'famready') {
    const ks = FAM_KINDS.filter(rescued);
    for (const k of ks) trustOf(k).pts = Math.max(trustOf(k).pts, TRUST[4]);
    famS().tale = 1; persist();
    return done(ks.length ? 'Ready for eggs' : 'No friends yet', ks.length ? 'Five hearts each. Tap the nest under the tree.' : 'Rescue someone first.', 'egg');
  }
  if (id === 'fambirth') {
    const es = eggsWaiting();
    if (!es.length) return done('No egg yet', 'Share a treat under the tree first.', 'egg');
    for (const e of es) e.g = e.need; persist(); closeSheet(); return;
  }
  if (id === 'famgrow') {
    const ks = littleOnes().filter(K => K.name);
    for (const K of ks) K.at -= 864e5;
    persist();
    return done(ks.length ? 'A day older' : 'No little ones yet', ks.length ? 'And that’s grown up.' : 'Hatch an egg first.', 'heart');
  }
  if (id === 'fd1' || id === 'fd10') {                                    // whole new grown-ups, straight into the field
    const ks = FAM_KINDS.filter(rescued);
    if (!ks.length) return done('No friends yet', 'Rescue someone first.', 'egg');
    for (let i = 0; i < (id === 'fd1' ? 1 : 10); i++) devGrown(pickOf(ks));
    persist(); FD.day = null;
    return done('All grown up', `${inField().length} in Wanderfield, and ${atRanch().length} at the ranch.`, 'heart');
  }
  if (id === 'fdfull') { fieldS().day = dayNum() - 3; fieldDay(); return done('The basket’s full', `${fieldFinds()} things in it, by the gate in Wanderfield.`, 'nest'); }
  if (id === 'fdask') { bdS().done.homes = dayKey(); homeS().asks = []; for (let i = 0; i < 3; i++) homeMore(); homeS().day = dayKey(); persist(); return done(`${homeS().asks.length} of them asking`, 'It’s on the leaf. (They have to have been met in town first.)', 'newhome'); }
  if (id === 'yard') {
    const D = bdS().done, N = famS().nests = famS().nests || [];
    for (const k of ['nest1', 'jars', 'bell', 'nest2']) D[k] = D[k] || dayKey();
    while (N.length < 2) N.push({egg: null});
    delete save.build.now; for (const j of JAR_IDS) save.bag['jar_' + j] = (save.bag['jar_' + j] || 0) + 2;
    if (save.herd) delete save.herd.day;
    bdRoom(); refreshHome(); persist(); return done('All built', 'Three nests, the dinner bell, and two of each jar.', 'nestbasket');
  }
  if (id === 'hearts') {
    const fr = ranchFriends();
    for (const k of fr) { const tr = trustOf(k), n = heartsOfTrust(tr.pts); if (n < 5) tr.pts = TRUST[n]; }
    persist();
    return done(fr.length ? '+1 heart each' : 'No friends yet', fr.length ? `Hearts: ${totalHearts()}.` : 'Rescue someone first.', 'heart');
  }
  if (id === 'clearnow') {
    if (G.zone !== 'home') return done('Go home first', 'It happens at the ranch.', 'wood');
    const w = whoNeedsRoom(true);
    if (!w) return done('Not right now', NC_KEYS.some(canCome) ? 'There’s a space for somebody already: “Next newcomer step” brings them.' : 'Everybody who’s ready has moved in. The rest are waiting for a rescue, or there’s no woods left to move.', 'wood');
    closeSheet(); newcomerComes(w); return;
  }
  if (id === 'arrive') {
    let moved = 0;
    for (const w of save.ncOrder) { const n = save.nc[w]; if (n.stage === 'shy') { n.stage = 'home'; trustOf(w).pts = Math.max(trustOf(w).pts, 2); moved++; } else if (n.stage === 'tracks') { n.stage = 'shy'; moved++; } }
    save.ncDay = null; startCaller();
    persist();
    return done(moved ? 'Newcomers moved on' : 'Tracks…', moved ? 'Tracks became shy friends; shy friends came home.' : 'Someone new is on the way, if there\'s room.', 'paw');
  }
  if (id === 'bloom') {
    const bl = bloomOf();
    if (bl.shown >= 5) return done('Fully grown', 'The Everbloom is as big as it gets.', 'heart');
    bl.stage = bl.shown + 1; bl.day = storyKey(); persist();
    closeSheet();
    if (G.zone !== 'home') toast('The Everbloom grew', 'Go home to watch it.', 'heart');
    return;
  }
  if (id === 'dmwake') {
    const d = dmOf();
    d.awake = false; d.name = null; G.dmScene = null; dm.mode = 'home';
    persist(); closeSheet();
    if (!save.rescued.includes('fox')) toast('The dormouse is asleep', 'Step outside at the ranch to wake him.', 'dm_closed');
    else if (G.zone !== 'home') toast('The dormouse is asleep', 'Go home to wake him.', 'dm_closed');
    return;
  }
  if (id === 'gifts') {
    const g = giftsOf(); g.got = {}; g.dug = null; g.bedDay = null; persist();
    const who = Object.keys(PERKS).filter(k => giftFriend(k) && friendHearts(k) >= 2).map(friendName);
    return done(who.length ? 'Gifts again' : 'No gifts yet', who.length ? `Today's gifts and help are back: ${who.join(', ')}.` : 'A rescued friend gives gifts at 2 hearts.', 'heart');
  }
  if (id === 'stag') {                         // the story heard, so the mist parts (stag.js)
    if (!stagHere()) return done('Not yet', rescued('stag') ? 'The white stag is already home.' : 'Rescue the owl and the red panda first.', 'a_stag');
    stagS().legend = true; meet('stag');
    persist();
    return done('The white stag', 'The mist has parted. Go to the star stones above the Old Oak.', 'a_stag');
  }
  if (id === 'dmswap') { const d = dmOf(); d.trade = null; persist(); return done('A new swap', `${dmName()} has something new to swap.`, 'dm_joy'); }
  if (id === 'visitor') { save.glimpseDay = null; G.visitor = null; persist(); return done('A visitor', 'Someone may be peeking out of the woods (7 am to 7 pm).', 'paw'); }
  if (id === 'zoomies') {
    closeSheet();
    setTimeoutGame(() => { if (!zoomies(true)) toast('Not right now', 'Yuuki needs to be following you, somewhere with room to run.', 'paw'); }, .5);
    return;
  }
  if (id === 'goof') {                         // her quirks, one after the other: tail, sneeze, pounce, tongue
    closeSheet();
    const next = ['spin', 'sneeze', 'pounce', 'blep'][G.goofN = ((G.goofN ?? -1) + 1) % 4];
    setTimeoutGame(() => { if (pup.mode !== 'follow' || pup.moving || ballOn() || !goof(next)) toast('Not right now', 'Yuuki needs to be standing by you, with a little room.', 'paw'); }, .5);
    return;
  }
  if (id === 'fit') {
    closeSheet();
    const q = mates.find(m => m.key === 'cat');
    setTimeoutGame(() => { if (!q || !spazOut(q, true)) toast('Not right now', 'Queso is in the cabin, when he isn’t busy.', 'paw'); }, .5);
    return;
  }
  if (id === 'bark' || id === 'rub') {          // Pika, off duty: a bark at nothing, or her happy rub
    closeSheet();
    const m = mates.find(m => m.key === 'blonde');
    setTimeoutGame(() => {
      const ok = m && !m.fit && !m.rub && !m.bark && G.zone === 'cabin' && (id === 'rub' ? (happyRub(m), true) : barkOut(m, true));
      if (!ok) toast('Not right now', 'Pika is in the cabin, when she isn’t busy.', 'paw');
    }, .5);
    return;
  }
  if (id === 'new') {
    if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Tap again to wipe the save'; return; }
    Store.startOver().then(ok => { if (ok) location.reload(); else toast('It wouldn’t wipe', 'The phone isn’t letting Everbloom put the old game aside just now.', 'heart_empty'); });
  }
}
// The panel's button sits under the bag. Five quick taps on the clock's time switch it
// on or off too, for a phone where the address can't be changed.
(function devButton() {
  const st = document.createElement('style');
  st.textContent = '#dev { position: absolute; top: calc(74px + var(--st)); right: 14px; z-index: 5; padding: 2px 9px; border: 2px solid var(--line); border-radius: 10px; background: #fff3c4; color: var(--ink); font: 500 12.5px/16px Nunito, system-ui, sans-serif; cursor: pointer; }' +
    '#dev.off { display: none; } .devrow { display: flex; flex-wrap: wrap; gap: 6px; margin: 2px 0 8px; }';
  document.head.appendChild(st);
  const btn = document.createElement('button');
  btn.id = 'dev'; btn.textContent = 'dev'; btn.setAttribute('aria-label', 'Playtest tools');
  btn.classList.toggle('off', !DEV);
  $('#hud').after(btn);
  btn.addEventListener('click', () => sheetOpen() === 'dev' ? closeSheet() : openDev());
  let taps = [];
  $('#clock').addEventListener('click', e => {
    if (e.target.id === 'sky') return;                     // the sky is for the forecast
    taps = taps.filter(t => G.t - t < 3).concat(G.t);
    if (taps.length < 5) return;
    taps = [];
    const on = btn.classList.contains('off');
    btn.classList.toggle('off', !on);
    try { localStorage.setItem('everbloom.dev', on ? '1' : ''); } catch (err) {}
    toast(on ? 'Playtest tools on' : 'Playtest tools off', on ? 'Tap "dev" under the bag.' : 'Tap the clock five times to bring them back.', 'sun');
  });
})();
