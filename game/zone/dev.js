'use strict';
// The playtest panel, for trying the game end to end without waiting on the
// clock. Off unless the page is opened with ?dev=1 (it stays on in this
// browser until ?dev=0). Time skips move the valley's clock (G.clock), so the
// crops, the folk, the weather and the daily bushes all move forward together.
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
  const now = clockNow();
  for (const b of save.beds) tickBed(b, now);
  refreshDaily();
  if (G.zone === 'town') placeFolk();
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
// everything the friends she's met are waiting on, so a rescue can be tried at once
function devKit() {
  const got = [];
  for (const l of LURES) {
    if (!lureReady(l) || !save.met.includes(l.animal) || save.rescued.includes(l.animal)) continue;
    for (const [item, n] of Object.entries(l.needs)) if (!has(item, n)) { gain(item, n - (save.bag[item] || 0)); got.push(ITEMS[item].plural.toLowerCase()); }
  }
  if (save.met.includes('goat') && !save.rescued.includes('goat') && !has('carrot', 3)) { gain('carrot', 3 - (save.bag.carrot || 0)); got.push('carrots'); }
  if (save.met.includes('owl') && !save.rescued.includes('owl') && !hasSalve()) { owlS().salve = true; gain('salve', 1); got.push('Nora’s wing salve'); }
  return got;
}
function openDev() {
  const now = new Date(clockNow());
  const b = (id, label) => `<button class="btn sm" data-dev="${id}">${label}</button>`;
  openSheet('dev', 'Playtest tools', 'sun',
    `<p class="lede">For trying things out. The valley's clock reads ${now.toLocaleString([], {weekday: 'short', hour: 'numeric', minute: '2-digit'})}.</p>` +
    `<h4>Time</h4><div class="devrow">${b('h1', '+1 hour')}${b('h6', '+6 hours')}${b('morning', 'Next morning')}${b('night', 'Tonight')}</div>` +
    `<h4>Farm and bag</h4><div class="devrow">${b('ripen', 'Ripen all beds')}${b('coins', '+250 coins')}${b('kit', 'Lure items')}</div>` +
    `<h4>Ranch</h4><div class="devrow">${b('hearts', '+1 heart each')}${b('clearnow', 'Finish clearing')}${b('arrive', 'Next newcomer step')}${b('visitor', 'New visitor')}${b('bloom', 'Grow the Everbloom')}${b('dmwake', 'Wake the dormouse again')}${b('dmswap', 'New dormouse swap')}${b('gifts', 'Gifts and help again')}</div>` +
    `<h4>Rescues</h4><div class="devrow">${b('stag', 'White stag ready')}</div>` +
    `<h4>The mine</h4><div class="devrow">${b('mineopen', 'Open the mine')}${b('minelift', 'Lift to every landing')}${b('minego', 'Go to the cave')}${b('minegeode', '5 geodes')}${b('minehurt', 'Down to 1 heart')}</div>` +
    `<h4>Families</h4><div class="devrow">${b('famready', 'Ready for families')}${b('famvisit', 'Next visitor')}${b('famsettle', 'Partners settled')}${b('fambirth', 'Babies now')}${b('famgrow', 'Little ones grow a day')}</div>` +
    `<p class="lede">Hearts: ${totalHearts()} from ${ranchFriends().length} friend${ranchFriends().length === 1 ? '' : 's'}.${nextStep() ? ` Next clearing: ${nextStep()[0]} hearts and ${nextStep()[1]} coins.` : ''} Everbloom: stage ${bloomOf().shown} of 5${bloomOf().shown < 5 ? `, earned ${bloomMerit()}` : ''}.</p>` +
    `<h4>Pets</h4><div class="devrow">${b('zoomies', 'Yuuki’s zoomies')}${b('goof', 'Yuuki being silly')}${b('fit', 'Queso’s fit')}${b('bark', 'Pika barks at nothing')}${b('rub', 'Pika’s happy rub')}</div>` +
    `<h4>Start over</h4><div class="devrow">${b('new', 'New game')}</div>` +
    '<p class="lede">"Lure items" fills your bag with whatever the friends you\'ve met are waiting for.</p>');
  $('#sheet-body').querySelectorAll('[data-dev]').forEach(el => el.addEventListener('click', () => devDo(el.dataset.dev, el)));
}
function devDo(id, el) {
  const done = (title, text, icon = 'sun') => { openDev(); toast(title, text, icon); };
  if (id === 'h1') { devSkip(3600); return done('+1 hour', 'The clock moved on an hour.'); }
  if (id === 'h6') { devSkip(6 * 3600); return done('+6 hours', 'The clock moved on six hours.'); }
  if (id === 'morning') { devSkip(untilHour(7)); return done('Good morning!', 'It\'s 7 am. The bushes and hives are full again.'); }
  if (id === 'night') { devSkip(untilHour(21)); return done('Good evening', 'It\'s 9 pm. Night friends are about.', 'moon'); }
  if (id === 'ripen') { const n = devRipen(); return done(n ? 'All ripe!' : 'Nothing growing', n ? `${n} bed${n > 1 ? 's are' : ' is'} ready to pick.` : 'Plant something first.'); }
  if (id === 'coins') { coins(250); return done('+250 coins', 'Spend them at Felix\'s.', 'coin'); }
  if (id === 'kit') { const got = devKit(); return done(got.length ? 'Lure items' : 'Nothing needed', got.length ? `Added ${got.join(', ')}.` : 'Meet a friend first, or you already have everything.', 'pot'); }
  if (id === 'mineopen') { mineS().open = 1; persist(); return done('The mine is open', 'Tap the mossy cave on Mistpine Ridge, bottom left.', 'm_copper'); }
  if (id === 'minelift') {
    const S = mineS(); S.open = 1;
    for (let n = 5; n <= 55; n += 5) if (!S.landings.includes(n)) S.landings.push(n);
    S.deepest = Math.max(S.deepest, 55); persist();
    return done('Every landing', 'The lift goes to floors 5 to 55 now.', 'm_copper');
  }
  if (id === 'minegeode') { save.bag.geode = (save.bag.geode || 0) + 5; persist(); return done('Five geodes', 'In your bag: tap one to crack it open.', 'm_geode'); }
  if (id === 'minehurt') {
    if (!mm()) return done('Down the mine first', 'Hearts only count down the mine.', 'heart_spent');
    mineS().hp = 2; persist(); return done('One heart left', 'Two bumps and she faints. Tap the hearts for a snack.', 'heart_half');
  }
  if (id === 'minego') { mineS().open = 1; persist(); closeSheet(); travel({to: 'ridge', entry: 'cave'}); return; }
  if (id === 'famready') {
    const ks = FAM_KINDS.filter(rescued);
    for (const k of ks) trustOf(k).pts = Math.max(trustOf(k).pts, TRUST[4]);
    gain('nest', 2); gain('straw', 16); coins(400);
    persist();
    return done(ks.length ? 'Ready for families' : 'No friends yet', ks.length ? 'Five hearts each, two nest baskets, 16 straw and 400 coins.' : 'Rescue someone first.', 'nest');
  }
  if (id === 'famvisit') {
    const ks = FAM_KINDS.filter(k => waiting(k) && rescued(k));
    if (!ks.length) return done('Nobody\'s waiting', 'Make a nest first.', 'nest');
    const k = ks.find(k => !inWindow(k)) ? ks.sort((a, b) => untilHour(FAM_TIME[a][0] % 24) - untilHour(FAM_TIME[b][0] % 24))[0] : ks[0];
    if (!inWindow(k)) devSkip(untilHour(FAM_TIME[k][0] % 24) + 60);
    const H = famHome(k); if (H.vis && H.vis.gone) { H.visits = (H.visits || 0) + 1; H.vis = null; }
    persist();
    return done('A visitor', `A wild ${kinWord(k)} is by the arch.`, 'nest');
  }
  if (id === 'famsettle') {
    let n = 0;
    for (const H of Object.values(famS().homes)) if (H.mate) { const tr = trustOf(H.mate); tr.pts = Math.max(tr.pts, TRUST[2]); n++; }
    persist();
    return done(n ? 'Settled in' : 'No partners yet', n ? 'Every partner is here for good.' : 'Welcome a visitor first.', 'heart');
  }
  if (id === 'fambirth') {
    let n = 0;
    for (const H of Object.values(famS().homes)) if (H.brood) { H.brood.at = clockNow(); n++; }
    persist();
    if (n) { closeSheet(); return; }
    return done('No nests tucked in', 'Tuck in some straw first.', 'straw');
  }
  if (id === 'famgrow') {
    let n = 0;
    for (const K of kinAll()) if (K.role === 'kit') { K.born -= 1; n++; }
    persist();
    return done(n ? 'A day older' : 'No little ones', n ? 'Every little one is a day older.' : 'Babies first!', 'heart');
  }
  if (id === 'hearts') {
    const fr = ranchFriends();
    for (const k of fr) { const tr = trustOf(k), n = heartsOfTrust(tr.pts); if (n < 5) tr.pts = TRUST[n]; }
    persist();
    return done(fr.length ? '+1 heart each' : 'No friends yet', fr.length ? `Hearts: ${totalHearts()}.` : 'Rescue someone first.', 'heart');
  }
  if (id === 'clearnow') {
    if (!save.clearing) return done('Nothing to clear', 'Pick a habitat for a patch first.', 'wood');
    save.clearing.ready = clockNow(); finishClearing();
    return done('Cleared!', 'The habitat is ready.', 'wood');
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
    bl.stage = bl.shown + 1; bl.day = dayKey(); persist();
    closeSheet();
    if (G.zone !== 'home') toast('The Everbloom grew', 'Go home to watch it.', 'heart');
    return;
  }
  if (id === 'dmwake') {
    const d = dmOf();
    d.awake = false; d.name = null; G.dmScene = null; dm.mode = 'home';
    persist(); closeSheet();
    if (!save.rescued.includes('fox')) toast('The dormouse is asleep', 'He wakes once the fox is rescued and home.', 'dm_closed');
    else if (G.zone !== 'home') toast('The dormouse is asleep', 'Go home to wake him.', 'dm_closed');
    return;
  }
  if (id === 'gifts') {
    const g = giftsOf(); g.got = {}; g.dug = null; g.bedDay = null; persist();
    const who = Object.keys(PERKS).filter(k => giftFriend(k) && friendHearts(k) >= 2).map(friendName);
    return done(who.length ? 'Gifts again' : 'No gifts yet', who.length ? `Today's gifts and help are back: ${who.join(', ')}.` : 'A rescued friend gives gifts at 2 hearts.', 'heart');
  }
  if (id === 'stag') {                         // everything for the white stag, and a clear night (stag.js)
    if (!stagHere()) return done('Not yet', rescued('stag') ? 'The white stag is already home.' : 'Rescue the owl and the red panda first.', 'a_stag');
    for (const k of stagFriends()) { const tr = trustOf(k); if (heartsOfTrust(tr.pts) < 3) tr.pts = TRUST[2]; }
    stagS().legend = true; meet('stag');
    if (!afford('stag')) gain('wreath', 1);
    wxFixed = 'sunny';
    if (!night()) devSkip(untilHour(21));
    persist();
    return done('The white stag', 'Every friend trusts you, the wreath is in your bag, and tonight is clear. Go to the star stones above the Old Oak.', 'a_stag');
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
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    save = null;                         // so nothing writes the old save back on the way out
    location.reload();
  }
}
// The panel's button sits under the bag. Five quick taps on the clock's time switch it
// on or off too, for a phone where the address can't be changed.
(function devButton() {
  const st = document.createElement('style');
  st.textContent = '#dev { position: absolute; top: 74px; right: 14px; z-index: 5; padding: 2px 9px; border: 2px solid var(--ink); border-radius: 10px; background: #fff3c4; color: var(--ink); font: 400 13px/16px "Pixelify Sans", sans-serif; cursor: pointer; }' +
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
