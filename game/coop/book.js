'use strict';
// "Since you were here", and Our Book. Up to three things the other one did while you were
// out, each a tap from where it is. It's told once: the ranch remembers, for each of them on
// their own, how far they've been told. Something that happens while the card's up isn't on
// the card, so it isn't counted as told.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people, B = E.parts.book = {pages: [], ideas: [], settings: [], cards: 0};
  const lines = B.lines = {};                                                // kind → (events of that kind, newest last) → {text, small, icon, at, label, w: how much it matters}
  const many = c => itemName(c, 2).toLowerCase(), who = ev => E.name(ev.seat);
  const all = l => [...new Set(l.map(e => e.subject))], stand = ev => Z_home().farm.beds[ev.data.bed].stand;
  const things = (l, mine) => { const c = all(l); return l.length === 1 || c.length === 1 ? `${mine ? 'your' : 'the'} ${many(c[0])}` : `${l.length} of the beds`; };
  lines.water = l => ({text: `${who(l[0])} watered ${things(l, l.every(e => e.data.planted === E.seat))}`, small: 'They’re growing', icon: l[l.length - 1].subject, at: stand(l[l.length - 1]), label: 'The garden', w: 3});
  lines.harvest = l => ({text: `${who(l[0])} picked ${things(l, l.every(e => e.data.planted === E.seat))}`, small: 'They’re in our basket', icon: l[l.length - 1].subject, at: stand(l[l.length - 1]), label: 'The garden', w: 2});
  lines.plant = l => { const e = l[l.length - 1], b = save.beds[e.data.bed]; return {text: `${who(l[0])} planted ${all(l).length === 1 ? many(all(l)[0]) : `${l.length} beds`}`, small: b && bedState(b) === 'thirsty' ? 'They want a drink' : 'In the garden', icon: e.subject, at: stand(e), label: 'The garden', w: b && bedState(b) === 'thirsty' ? 4 : 1}; };
  B.news = () => {
    const l = W.snap.events.filter(e => e.rev > from && e.rev <= to && e.seat !== E.seat), by = {};
    for (const e of l) { const k = lines[e.kind] ? e.kind + (lines[e.kind].each ? e.rev : '') : null; if (k) (by[k] = by[k] || []).push(e); }
    return Object.values(by).map(l => { const r = lines[l[0].kind](l); return r && {...r, kind: l[0].kind, rev: l[l.length - 1].rev}; }).filter(Boolean).sort((a, b) => b.w - a.w || b.rev - a.rev).slice(0, 3);
  };

  const rows = (l, data) => `<div class="picks">${l.map((r, i) => `<button type="button" class="pick nx" data-${data}="${i}"><span class="nxi">${r.pic ? r.pic : ITEMS[r.icon] ? img(ITEMS[r.icon].icon, Math.min(.75, 40 / iconSize(ITEMS[r.icon].icon)[0])) : img(r.icon, .75)}</span><div><b>${E.esc(r.text)}</b><small>${E.esc(r.small)}</small></div></button>`).join('')}</div>`;
  B.rows = rows;
  const point = r => { closeSheet(); if (r.do) r.do(); else if (r.at) O.point(r.at[0], r.at[1], r.label, r.zone); };
  const wire = (l, data) => $('#sheet-body').querySelectorAll(`[data-${data}]`).forEach(el => el.addEventListener('click', () => point(l[+el.dataset[data]])));

  // from … to: what she wasn't here for. open: how far the card that's up tells. missed: the first
  // thing that came in behind it. owe: how far she's seen for herself, being here
  let from = 0, to = 0, open = null, missed = 0, owe = 0, due = 0, away = 0, timer = 0;
  const told = n => { if (n > W.snap.me.seen && W.live()) W.ack(n); };
  B.since = () => {
    if (!W.live() || sheetOpen() || E.at) return false;
    to = to || W.rev;
    const l = B.news();
    if (!l.length) { told(Math.max(to, owe)); return false; }
    openSheet('since', 'Since you were here', 'sun', rows(l, 'since')); wire(l, 'since');
    open = to; missed = 0; B.cards++;
    return true;
  };
  const _close = closeSheet;
  closeSheet = () => { _close(); if (open) { const n = missed ? missed - 1 : Math.max(open, owe); open = null; told(n); } };
  E.on('event', ev => {
    if (ev.seat === E.seat || document.hidden || missed || !to) return;
    if (open) { missed = ev.rev; return; }
    owe = ev.rev;
    if (!due) { clearTimeout(timer); timer = setTimeout(() => { if (!missed && !due && !open) told(owe); }, 4000); }
  });
  // on the way in, and after the phone's been in her pocket: once the ranch is there to see
  const back = (f, t, secs) => { from = f; to = t; missed = owe = 0; clearTimeout(timer); due = secs ? G.t + secs : 0; };
  E.on('joined', got => back(got.snapshot.me.seen, got.snapshot.rev, E.ready ? 1 : 0));
  E.on('opened', () => { due = G.t + 1.6; });
  // looking round alone, with no ranch behind it: so nobody takes it for the real one
  if (E.practice) E.on('opened', () => { if (W.rev < 2) setTimeout(() => S.say('A practice ranch. It’s just me here, and it’s only on this phone.', 6), 3600); });
  const practice = () => !E.practice ? '' : `<h4>The practice ranch</h4><p class="body">You’re ${E.esc(E.name(E.seat))}, and nobody else is here. It’s only kept on this phone. Do something, then see it as ${E.esc(E.name(E.other))}.</p>
      <div class="row wrap"><button type="button" class="btn" data-pr="be">Be ${E.esc(E.name(E.other))}</button><button type="button" class="btn ghost" data-pr="later">An hour later</button><button type="button" class="btn ghost" data-pr="again">Start again</button></div>`;
  E.on('hidden', () => { away = Date.now(); });
  E.on('shown', () => { if (away && Date.now() - away > 60e3) back(W.snap.me.seen, 0, 1.5); });
  S.ticks.in('*', () => { if (due && G.t > due && !E.at && !sheetOpen() && !G.acting && !witch.moving && W.live()) { due = 0; B.since(); } });

  // ---------------------------------------------------------------- Our Book: what there is to do, and how this phone's set
  S.book = () => {
    const ideas = B.ideas.flatMap(f => f()).slice(0, 3), dev = E.device;
    openSheet('book', 'Our Book', 'book', `${ideas.length ? `<h4>Right now</h4>${rows(ideas, 'idea')}` : '<p class="body">All’s well. Nothing needs doing.</p>'}${practice()}${B.pages.map(f => f()).join('')}
      <h4>This phone</h4><label class="ebset"><span><b>Save the battery</b><small>Painted a little less often. Easier on a warm phone.</small></span><input type="checkbox" role="switch" data-set="saver"${dev.saver ? ' checked' : ''}></label>${B.settings.map(f => f()).join('')}
      <div class="row"><button type="button" class="btn ghost" data-eb="out">Sign out</button></div>`);
    wire(ideas, 'idea');
    $('#sheet-body').querySelectorAll('[data-set]').forEach(el => el.addEventListener('change', () => E.setDevice(el.dataset.set, el.checked)));
    S.sheet = () => { if (sheetOpen() === 'book') { const top = $('#sheet-body').scrollTop; S.book(); $('#sheet-body').scrollTop = top; } };
  };
  $('#sheet-body').addEventListener('click', e => { const b = e.target.closest('[data-eb=out]'); if (b) { closeSheet(); E.out(); } });
  $('#sheet-body').addEventListener('click', e => {
    const b = e.target.closest('[data-pr]'); if (!b) return;
    if (b.dataset.pr === 'be') E.practice.be(E.other);
    if (b.dataset.pr === 'later') { closeSheet(); E.practice.later(3600e3).then(() => S.say('Goodness, is that the time?', 2.4)); }
    if (b.dataset.pr === 'again') { if (b.dataset.sure) E.practice.again(); else { b.dataset.sure = 1; b.textContent = 'All of it?'; } }
  });
  if (E.parts.garden) B.ideas.push(E.parts.garden.wants);
})();
