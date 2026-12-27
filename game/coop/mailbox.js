'use strict';
// The mailbox by the steps: something from one of them to the other. Flowers, a snack, or only
// a few words. It's left when you like and found when you're found, and a heart can go back.
//
// It's a present, and not supplies: what it takes leaves the shared basket when it's posted.
// What's in a parcel isn't known to the phone it's for until it's been opened (W.snap.post
// doesn't say). None of it has anything to do with the post in either of their own stories.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people, B = E.parts.book, PL = window.EBPlans, M = E.parts.mailbox = {draft: {what: 'wild', words: ''}, page: null};
  const sfx = (k, o) => { if (SND.ctx && FX[k]) FX[k](o); }, them = () => E.name(E.other), low = t => t[0].toLowerCase() + t.slice(1), fitImg = (n, w, h) => { const [a, b] = iconSize(n); return img(n, Math.min(w / a, h / b)); };
  JINGLES.ebpresent = [[72, 0, .7, .4], [76, .12, .7, .45], [79, .24, .7, .5], [84, .38, 2, .6], [88, .52, 2.2, .45]];
  const GIFTS = {                                                            // name, how it's spoken of, its picture, and what comes of it when it's opened
    wild: {n: 'Wild flowers', its: 'the flowers', pic: 'daisy', small: 'Just picked', then: 'They’re in a jar by the door, for a day or two.'},
    posy: {n: 'A posy', its: 'the posy', pic: 'posy', then: 'It’s in a jar by the door, for a day or two.'},
    berries: {n: 'Strawberries', its: 'the strawberries', pic: 'strawberry', then: 'You eat them on the step. There were two. There were.'},
    carrots: {n: 'Carrots', its: 'the carrots', pic: 'carrot', then: 'You have one. Pika has the other one.'},
    pumpkin: {n: 'A pumpkin', its: 'the pumpkin', pic: 'pumpkin', then: 'How did it fit through the slot?'},
    note: {n: 'Just a note', its: 'the note', pic: 'mail', small: 'A few words'},
  };
  const QUICK = ['Saw these and thought of you.', 'Eat something!', 'I watered everything.', 'Good night. See you tomorrow.'];
  const live = M.live = () => !!(W.snap && W.snap.post), all = () => (live() ? W.snap.post : []), find = id => all().find(x => x.id === id);
  const mine = M.mine = () => all().filter(x => x.by !== E.seat && !x.opened).reverse(), out = () => all().filter(x => x.by === E.seat && !x.opened), kept = () => all().filter(x => x.opened);
  const cost = k => Object.entries(PL.gifts[k]), much = k => cost(k).map(([i, n]) => `${n} ${low(itemName(i, n))}`).join(', '), enough = k => cost(k).every(([i, n]) => (save.bag[i] || 0) >= n);
  // when it was, as you'd say it
  function when(t) {
    const d = new Date(t), now = new Date(W.now()), days = Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
    return days < 1 ? 'today' : days < 2 ? 'yesterday' : days < 7 ? 'on ' + d.toLocaleDateString('en-GB', {weekday: 'long'}) : 'on ' + d.toLocaleDateString('en-GB', {day: 'numeric', month: 'long'});
  }

  // ---------------------------------------------------------------- out by the steps: the box, its flag, and what's been left under it
  const BOX = M.box = {x: 236, y: 193, base: 216}, STAND = {her: [277, 221], alec: [224, 218]}, BY = STAND[E.seat];      // (either side of it, so nobody's stood in front of the other one's parcel)
  let box = null; artSheet('ebmailbox', ['mail/mailbox.png'], i => { box = i; });
  const pics = {}, pic = n => { if (!pics[n]) { pics[n] = new Image(); pics[n].src = icoURL(n); } return pics[n].complete && pics[n].naturalWidth ? pics[n] : null; };
  const small = (n, x, base) => { const i = pic(n); if (i) ctx.drawImage(i, q(x - i.naturalWidth / 8), q(base - i.naturalHeight / 4), i.naturalWidth / 4, i.naturalHeight / 4); };      // (the icons are the game's dots, four times over)
  const JAR = ['kkkkkkk', '.kwbbk.', 'kwbbbbk', 'kwbbbbk', 'kbbbbbk', '.kkkkk.'], WATER = {k: '#4f7487', w: '#f2fbfb', b: '#a9dbe8'}, FRESH = 48 * 3600e3;
  const BUNCH = {                                                            // as small as the flowers by the steps
    wild: ['....www....', '.pp.wyw.v..', 'pfp.www.vv.', '.pp.g..vv..', '..g.g.pgv..', '..gg.gfp...', '...ggGpg...', '....gGg....'], posy: ['.l..yyy..l.', 'll.yyoyy.ll', '.l.yoooy.l.', 'lL.yyoyy.Ll', '.L..yyy..L.', '..g..g..g..', '...ggGgg...', '....gGg....'],
  }, BLOOM = {w: '#ffffff', y: '#ffd24a', o: '#8a5230', p: '#f48fb1', f: '#ffd7e6', v: '#8f7fe0', l: '#b79cf0', L: '#8a6fcf', g: '#5aa04a', G: '#3f7f3c'};
  const vase = M.vase = () => kept().filter(x => (x.what === 'posy' || x.what === 'wild') && W.now() - x.opened < FRESH).sort((a, b) => b.opened - a.opened)[0];
  S.things.push(items => {
    if (!live() || !S.sees(250, 205, 40)) return;
    const l = all().filter(x => !x.opened);
    if (box) items.push([BOX.base, () => { ctx.fillStyle = 'rgba(60, 30, 40, .2)'; ctx.fillRect(q(BOX.x) + 5, q(BOX.base) + 1, 8, 1); ctx.fillRect(q(BOX.x) + 7, q(BOX.base) + 2, 4, 1); ctx.drawImage(box, l.length ? 18 : 0, 0, 18, 24, q(BOX.x), q(BOX.y), 18, 24); }]);
    l.filter(x => x.gift).slice(0, 2).forEach((x, i) => { const [px, base] = [[257, 217.5], [265, 221.5]][i]; items.push([base, () => { ctx.fillStyle = 'rgba(30, 60, 20, .22)'; ctx.fillRect(q(px - 7), q(base), 14, 1); small('parcel_s', px, base); }]); });
    const v = vase();
    if (v) items.push([199, () => { ballPix(BUNCH[v.what], 252, 185, false, BLOOM); ballPix(JAR, 254, 192, false, WATER); }]);
  });
  let sparkle = 0;
  S.ticks.push(dt => { if (mine().length && (sparkle -= dt) < 0 && !quietMotion.matches) { sparkle = .7; glimmers.push({x: BOX.x + 13 + Math.random() * 4, y: BOX.y + 1 + Math.random() * 3, t: 0, life: .9 + Math.random() * .5, vx: (Math.random() - .5) * 6, vy: -8, ph: Math.random() * 6, c: Math.random() < .5 ? '#ffd6e4' : '#fff6d8'}); } });
  function lay() {                                                           // the post it stands on is in the way, like any post
    const z = zones.home; if (!z || !live()) return;
    const c = z.Z.cell; for (let gy = 0; gy < z.GH; gy++) { const y = (gy + .5) * c; if (y < BOX.base - 4 || y > BOX.base + 1) continue; for (let gx = 0; gx < z.GW; gx++) { const x = (gx + .5) * c; if (x >= BOX.x + 5 && x <= BOX.x + 13) z.solid[gy * z.GW + gx] = 1; } }
  }
  E.on('entered', lay);
  function go(f) {                                                           // over to it, from wherever
    if (G.zone !== 'home') { closeSheet(); point(); return; }
    const [x, y] = nearestFree(...BY), there = () => { faceToward(witch, BOX.x + 9 - witch.x, 0); witch.anim = witch.dir + '_idle'; f(); };
    if (Math.hypot(witch.x - x, witch.y - y) < 10) there(); else walkTo(x, y, () => setTimeoutGame(there, .12));
  }
  const point = () => O.point(...BY, 'The mailbox'), left = () => `${them()} left you something in the mailbox`, heard = () => { O.unoffer(left()); if (O.pointing() && O.pointing().label === 'The mailbox') O.unpoint(); };
  const on = (x, y) => live() && x > BOX.x - 4 && x < BOX.x + (all().some(l => !l.opened && l.gift) ? 34 : 22) && y > BOX.y - 6 && y < BOX.base + 5;
  O.behind.push((x, y) => S.out() && !!mine().length && on(x, y));
  S.tap(46, (x, y) => {
    if (!on(x, y)) return false;
    if (mine().length) heard();
    go(() => { const l = mine(); if (l.length) unwrap(l[0]); else list(); });
    return true;
  });

  // ---------------------------------------------------------------- the card: a parcel, what was in it, what's been kept, and something new
  const tidy = () => { const i = $('#sheet-title').querySelector('img'); if (i) i.remove(); };
  const card = (page, title, html) => { M.page = page; openSheet('post', title, 'mail', html); tidy(); S.sheet = again; };
  const PARCEL = '<span class="rays"></span><img class="shut" alt=""><img class="low" alt=""><img class="lid" alt="">';
  function dressParcel() { const el = $('#sheet-body .ebgift'); if (!el) return; for (const [c, n] of [['shut', 'parcel'], ['low', 'parcel_open'], ['lid', 'parcel_lid']]) { const i = el.querySelector('.' + c); if (i) i.src = icoURL(n); } }
  function unwrap(x) {
    if (!x.gift) { opened(x.id); return; }
    card({k: 'parcel', id: x.id}, `From ${E.esc(them())}`, `<button type="button" class="ebgift" data-post="open" aria-label="Open it">${PARCEL}</button><div class="row mid"><button type="button" class="btn" data-post="open">Open it</button></div>`);
    dressParcel();
  }
  let busy = false;
  async function ask(kind, data) {
    if (busy) return {ok: false, code: 'busy'};
    if (!W.live()) { closeSheet(); S.away(); return {ok: false, code: 'away'}; }
    busy = true; $('#sheet').classList.add('ebbusy');
    try { const r = await W.act(kind, data); if (!r.ok && (r.code === 'unsure' || r.code === 'away')) { closeSheet(); S.away(); } return r; } finally { busy = false; $('#sheet').classList.remove('ebbusy'); }
  }
  async function opened(id) {
    const r = await ask('open', {id});
    if (r.code === 'gone') { closeSheet(); S.say(`${them()}’s taken that one back.`, 3); return; }
    if (!r.ok) return;
    const x = find(id); if (!x) { list(); return; }
    letter(x, true);
    if (x.gift) { sfx('paper'); if (SND.ctx) FX.jingle('ebpresent'); } else sfx('paper');
    if (x.what === 'berries' || x.what === 'carrots') setTimeout(() => sfx('bite'), 900);
  }
  const heartBtn = x => x.by === E.seat ? '' : x.heart ? `<span class="ebsent">${img('heart', .5)}Sent</span>` : `<button type="button" class="btn" data-post="heart" data-id="${x.id}">${img('heart', .5)}Send a heart</button>`;
  function letter(x, fresh = false, still = !fresh) {                        // fresh: it's only just been opened. still: with nothing flying out of it
    const g = GIFTS[x.what], more = mine().length, COLS = ['#f69abb', '#ffd7e6', '#fff6d8', '#a9d88a', '#ffd46e'];
    const bits = !still && !quietMotion.matches ? Array.from({length: 18}, (_, i) => { const a = -Math.PI * (.06 + .88 * (i + .5) / 18), r = 62 + (i * 37) % 58; return `<i style="--x: ${Math.round(Math.cos(a) * r * 1.25)}px; --y: ${Math.round(Math.sin(a) * r)}px; --r: ${(i * 97) % 360}deg; background: ${COLS[i % 5]}"></i>`; }).join('') : '';
    const top = x.gift ? `<div class="ebgift open${still ? ' still' : ''}${fresh ? '' : ' low'}">${PARCEL}<span class="in">${fitImg(g.pic, 92, 88)}</span><span class="bits">${bits}</span></div>` : '';
    card({k: 'letter', id: x.id, heart: !!x.heart, more, fresh}, x.gift ? g.n : x.by === E.seat ? 'Your note' : `A note from ${E.esc(E.name(x.by))}`, `${top}${x.words ? `<div class="letter ebwords">${E.esc(x.words)}<div class="sig">${E.esc(E.name(x.by))}</div></div>` : `<p class="body mid">From ${x.by === E.seat ? 'you' : E.esc(E.name(x.by))}.</p>`}${fresh && g.then ? `<p class="ebhint mid">${g.then}</p>` : ''}
      <div class="row mid">${heartBtn(x)}<button type="button" class="btn ghost" data-post="${!fresh ? 'list' : more ? 'next' : 'done'}">${!fresh ? 'Back' : more ? 'There’s another' : 'Lovely'}</button></div>`);
    dressParcel();
  }
  const row = x => {
    const g = GIFTS[x.what], from = x.by === E.seat;
    return `<div class="ebnote"><button type="button" class="ebread" data-post="read" data-id="${x.id}"><span class="nxi">${img(g.pic, .75)}</span><span><b>${x.words ? E.esc(x.words) : g.n}</b><small>${from ? 'From you' : `From ${E.esc(E.name(x.by))}`}, ${when(x.t)}</small></span></button>${x.heart ? `<span class="ebgot" role="img" aria-label="${from ? `${E.esc(them())} sent a heart` : 'You sent a heart'}">${img('heart', .6)}</span>` : from ? '' : `<button type="button" class="ebgive" data-post="heart" data-id="${x.id}" aria-label="Send a heart">${img('heart', .6)}</button>`}</div>`;
  };
  function list() {
    const o = out(), k = kept(), top = sheetOpen() === 'post' && M.page && M.page.k === 'list' ? $('#sheet-body').scrollTop : 0, l = mine();
    card({k: 'list'}, 'Our mailbox', `${l.length ? `<div class="row mid"><button type="button" class="btn" data-post="next">Something from ${E.esc(them())}</button></div>` : ''}
      ${o.length < PL.waiting ? `<div class="row mid"><button type="button" class="btn${l.length ? ' ghost' : ''}" data-post="new">Leave something for ${E.esc(them())}</button></div>` : `<p class="body">There are ${PL.waiting} things waiting for ${E.esc(them())}. That’s all it holds.</p>`}
      ${o.length ? `<h4>Waiting for ${E.esc(them())}</h4>${o.map(x => `<div class="ebnote"><span class="ebread"><span class="nxi">${img(GIFTS[x.what].pic, .75)}</span><span><b>${GIFTS[x.what].n}</b>${x.words ? `<small>${E.esc(x.words)}</small>` : ''}</span></span><button type="button" class="btn ghost" data-post="back" data-id="${x.id}">Take it back</button></div>`).join('')}` : ''}
      ${k.length ? `<h4>Kept</h4>${k.map(row).join('')}` : ''}`);
    $('#sheet-body').scrollTop = top;
  }
  M.open = list;
  const clean = t => t.replace(/[\s\u0000-\u001f\u007f-\u009f]+/g, ' ').trim(), short = t => [...t].slice(0, PL.words).join('').trim();
  function fresh() {                                                         // (never made again while it's being written in: `able` sees to what's changed)
    const d = M.draft;
    card({k: 'new'}, `For ${E.esc(them())}`, `<div class="ebgifts" role="radiogroup" aria-label="What to leave">${Object.keys(GIFTS).map(k => `<button type="button" role="radio" data-gift="${k}">${fitImg(GIFTS[k].pic, 40, 40)}<b>${GIFTS[k].n}</b><small>${GIFTS[k].small || much(k)}</small></button>`).join('')}</div>
      <label class="ebsay"><span>A few words</span><textarea id="eb-words" rows="2" maxlength="${PL.words}" enterkeyhint="done" autocomplete="off" placeholder="If you like">${E.esc(d.words)}</textarea></label>
      <div class="ebquick">${QUICK.map(t => `<button type="button" data-quick="${t}">${t}</button>`).join('')}</div>
      <p class="no" role="status"></p><div class="row"><button type="button" class="btn ghost" data-post="list">Back</button><button type="button" class="btn" data-post="post">Leave it</button></div>`);
    able();
  }
  M.fresh = fresh;
  function able() {
    const d = M.draft, body = $('#sheet-body');
    if (!enough(d.what)) d.what = 'wild';
    body.querySelectorAll('[data-gift]').forEach(b => { const k = b.dataset.gift, on = d.what === k; b.disabled = !enough(k); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    body.querySelector('[data-post=post]').disabled = d.what === 'note' && !clean(d.words);
  }
  function again() {                                                         // the ranch has news, and the card's up
    if (sheetOpen() !== 'post' || !M.page || busy) return;
    const p = M.page, x = p.id && find(p.id);
    if (p.k === 'list') list();
    else if (p.k === 'new') able();
    else if (p.k === 'letter' && x && (!!x.heart !== p.heart || mine().length !== p.more)) letter(x, p.fresh, true);
  }
  async function post() {
    const d = M.draft, words = short(clean(d.words)), no = $('#sheet-body .no'), r = await ask('post', {what: d.what, words});
    if (r.ok) { closeSheet(); M.draft = {what: 'wild', words: ''}; posted(); return; }
    if (r.code === 'short') { able(); no.textContent = 'There isn’t enough in our basket for that any more.'; } else if (r.code === 'full') list(); else if (r.code === 'empty') able();
  }
  const posted = () => { sfx('box', {x: BOX.x + 9, y: BOX.base}); if (S.sees(...BY, 40)) for (let i = 0; i < 4; i++) fx.puffs.push({x: BOX.x + 4 + i * 5, y: BOX.base - 2, t: G.t + i * .05, c: '#fff3e6'}); S.say(`There. The flag’s up for ${them()}.`, 3); };
  async function heart(id) {
    const r = await ask('heart', {id}); if (!r.ok) { if (r.code === 'gone') list(); return; }
    sfx('hearts'); for (let i = 0; i < 4; i++) hearts.push({x: witch.x - 8 + i * 5, y: witch.y - 58, t: G.t + i * .12});
    again();
  }
  async function back(id) {
    const r = await ask('unpost', {id});
    if (r.code === 'opened') { list(); S.say(`Too late. ${them()}’s just opened it.`, 3); } else if (r.ok || r.code === 'gone') { sfx('pop'); list(); }
  }
  $('#sheet-body').addEventListener('click', e => {
    if (sheetOpen() !== 'post') return;
    const g = e.target.closest('[data-gift]'), k = e.target.closest('[data-quick]'), b = e.target.closest('[data-post]');
    if (g) { M.draft.what = g.dataset.gift; sfx('tick'); able(); return; }
    if (k) { M.draft.words = $('#eb-words').value = k.dataset.quick; able(); return; }
    if (!b) return;
    const id = b.dataset.id, page = M.page;
    ({open: () => opened(page.id), next: () => { const l = mine(); if (l.length) unwrap(l[0]); else list(); }, done: closeSheet, list, read: () => { const x = find(id); if (x) letter(x); }, heart: () => heart(id), back: () => back(id), post,
      new: () => { if (G.zone === 'home' && Math.hypot(witch.x - BY[0], witch.y - BY[1]) < 16) fresh(); else { closeSheet(); go(fresh); } }})[b.dataset.post]();
  });
  $('#sheet-body').addEventListener('input', e => { if (e.target.id === 'eb-words') { M.draft.words = e.target.value; able(); } });
  $('#sheet-body').addEventListener('keydown', e => { if (e.target.id !== 'eb-words') return; e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });

  // ---------------------------------------------------------------- hearing about it
  E.on('event', ev => {
    if (ev.seat === E.seat) return;
    if (ev.kind === 'post') { if (S.sees(...BY, 40)) sfx('box', {x: BOX.x + 9, y: BOX.base}); O.offer(left(), point); }
    if (ev.kind === 'heart') { for (let i = 0; i < 4; i++) hearts.push({x: witch.x - 8 + i * 5, y: witch.y - 58, t: G.t + i * .12}); sfx('hearts'); O.offer(`${E.name(ev.seat)} sent you a heart, for ${(GIFTS[ev.subject] || GIFTS.note).its}`); }
  });
  E.on('snap', () => { if (sheetOpen() === 'post' && M.page && M.page.k === 'parcel' && !find(M.page.id) && !busy) { closeSheet(); S.say(`${them()}’s taken that one back.`, 3); } });
  E.on('settled', (a, r) => { if (a.kind === 'post' && r && r.ok) { M.draft = {what: 'wild', words: ''}; S.say(`It’s in the mailbox for ${them()}.`, 3); } });
  const at = {at: BY, zone: 'home', label: 'The mailbox'};
  B.lines.post = l => { const n = mine().length; return n ? {icon: mine().some(x => x.gift) ? 'parcel_s' : 'mail', text: `${E.name(l[0].seat)} left you ${n > 1 ? `${n} things` : 'something'}`, small: `${n > 1 ? 'They’re' : 'It’s'} in the mailbox, by the steps`, w: 12, ...at} : null; };
  B.lines.heart = l => { const e = l[l.length - 1]; return {icon: 'heart', text: `${E.name(e.seat)} sent you ${l.length > 1 ? `${l.length} hearts` : 'a heart'}`, small: `For ${[...new Set(l.map(e => (GIFTS[e.subject] || GIFTS.note).its))].slice(0, 2).join(' and ')}`, w: 9, ...at, do: () => list()}; };
  B.ideas.unshift(() => mine().length ? [{icon: mine().some(x => x.gift) ? 'parcel_s' : 'mail', text: 'There’s something in the mailbox', small: `From ${them()}, for you`, ...at}] : []);
  B.ideas.push(() => live() && !all().some(x => x.by === E.seat && (!x.opened || W.now() - x.t < 3 * 864e5)) ? [{icon: 'mail', text: `Leave something for ${them()}`, small: 'Flowers, a snack or a few words', ...at}] : []);
  B.pages.push(() => live() ? `<h4>The mailbox</h4><div class="picks"><button type="button" class="pick nx" data-mail="1"><span class="nxi">${img('mail', .75)}</span><div><b>Our mailbox</b><small>${mine().length ? 'Something for you' : out().length ? `Waiting for ${E.esc(them())}` : kept().length ? 'What you’ve left each other' : 'Nothing in it yet'}</small></div></button></div>` : '');
  $('#sheet-body').addEventListener('click', e => { if (e.target.closest('[data-mail]')) list(); });
})();
