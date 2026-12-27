'use strict';
// The album: things that really happened here, as small pictures for the farmhouse wall. The
// first goldfish, the longest game of fetch, the day the greenhouse went up, or the room as it
// is today.
//
// Which there are is the ranch's to say (W.snap.album), and so is who was in them. The picture's
// drawn by the game, from its own ground, people and dogs, stood where it happened: it says so
// next to it, so nobody takes it for a photo. Nobody's own photos come into it. In its frame
// it's a piece of furniture like the rest (cabin.js).
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people, B = E.parts.book, C = E.parts.cabin, L = E.parts.pond, K = E.parts.workshop, PL = window.EBPlans, A = E.parts.album = {page: null, frame: PL.frames[0]};
  const sfx = (k, o) => { if (SND.ctx && FX[k]) FX[k](o); }, who = s => s === E.seat ? 'you' : E.name(s), Who = s => s === E.seat ? 'You' : E.name(s), other = s => s === 'her' ? 'alec' : 'her', cap = t => t[0].toUpperCase() + t.slice(1);
  const live = A.live = () => !!(W.snap && W.snap.album), moments = () => live() ? W.snap.album.moments : [], keeps = A.keeps = () => live() ? W.snap.album.keeps : [], kept = n => keeps().find(k => k.n === n), id = m => m.what + '|' + m.t;
  const unframed = A.unframed = () => moments().filter(m => !keeps().some(k => id(k) === id(m))), piece = n => (W.snap.pieces || []).find(p => p.n === n);
  const NUM = ['no', 'once', 'twice', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], times = n => n < 3 ? NUM[n] : `${NUM[n] || n} times`, both = d => d.her && d.alec;
  const day = t => { const d = new Date(t), now = new Date(W.now()), n = Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return n < 1 ? 'today' : n < 2 ? 'yesterday' : d.toLocaleDateString('en-GB', {day: 'numeric', month: 'long', ...(d.getFullYear() === now.getFullYear() ? {} : {year: 'numeric'})}); };
  const did = d => both(d) ? 'the two of you' : who(d.her ? 'her' : 'alec'), fish = k => FISH[k].name.toLowerCase();

  // ---------------------------------------------------------------- a small stage: a bit of the ranch, and whoever was there
  // Painted in a corner of the game's own canvas (it's where all of its brushes go), carried off,
  // and what was there put back, all before the phone shows anything of it.
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; };
  const hold = canvas(128, 96);
  function shoot(m, t, to) {
    const s = SCENES[m.what.split(':')[0]], [w, h] = size(m);
    hold.getContext('2d').drawImage(cv, 0, 0, w, h, 0, 0, w, h);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    try { ctx.save(); s.draw(m.data, t, m); ctx.restore(); to.drawImage(cv, 0, 0, w, h, 0, 0, w, h); }
    finally { ctx.restore(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(hold, 0, 0, w, h, 0, 0, w, h); ctx.restore(); }
  }
  const size = m => /^room|greenhouse/.test(m.what) ? [128, 96] : [96, 72];
  let AT = null;                                                              // the best bit of the one that's just been painted
  function set(zone, cx, cy, [w, h], items, t0, best) {                      // cx, cy: what it's about, in the middle
    const z = zones[zone], [zw, zh] = z.Z.size, x0 = Math.round(clamp(cx - w / 2, 0, zw - w)), y0 = Math.round(clamp(cy - h / 2, 0, zh - h)), near = Math.max(...items.map(i => i[0]));
    AT = [best[0] - x0, best[1] - y0]; ctx.translate(-x0, -y0); ctx.drawImage(z.ground, x0, y0, w, h, x0, y0, w, h);
    const put = (n, x, y) => { const r = z.Z.sprites[n]; if (r) ctx.drawImage(r[4] !== undefined ? SHEETS[r[4]] : z.atlas, r[0], r[1], r[2], r[3], x, y, r[2], r[3]); }, on = (x, y, w_, h_) => x < x0 + w && x + w_ > x0 && y < y0 + h && y + h_ > y0;
    if (zone === 'home') z.Z.farm.beds.slice(0, PL.first).forEach((b, i) => { if (on(...b.at, 22, 14)) put('bed_dry' + i % 3, ...b.at); });
    const up = w => { const p = K && K.live() && W.snap.works[w]; return p && p[2] && p[2].done && p[2].done <= t0; };
    if (zone === 'home' && up('greenhouse') && on(376, 262, 96, 95)) {
      K.draw('floor', 384, 300); for (const [i, [x, y]] of PL.beds.entries()) { put('bed_dry' + i % 3, x, y); }
      items.push([356, () => { K.draw('glass', 376, 262); K.draw('frame', 376, 262); }]);
      for (const [i, [x, y]] of PL.beds.entries()) items.push([y + 11, () => { const n = ['lavender3', 'sunflower3', 'pumpkin3', 'lavender3'][i], r = z.Z.sprites[n]; if (r) put(n, x + 11 - (r[2] >> 1), y + 11 - r[3]); }]);
    }
    if (zone === 'cabin' && up('aquarium')) items.push([322, () => { K.draw('stand', 154, 292); K.draw('wet', 154, 292); K.little(157, 297); }]);
    for (const p of z.props) {
      const n = p.anim ? p.anim[Math.floor(G.t / p.period) % p.anim.length] : p.sprite, r = z.Z.sprites[n]; if (!r || !on(p.x, p.y, r[2], r[3])) continue;
      if (p.fade && p.base > near && p.x < cx + 34 && p.x + r[2] > cx - 34) continue;      // (a tree that'd be stood in front of it all)
      items.push([p.base, () => put(n, p.x, p.y)]);
    }
    items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
  }
  const still = {path: [], moving: false, patAt: -99, hy: 0, fi: 0, flip: false};
  const person = (seat, x, y, dir, o = {}) => [y, () => S.person(seat, {...still, x, y, dir, anim: dir + '_idle', ...o})];
  function pet(key, anim, x, y, t, o = {}) {
    const F = P.pets[key].anims[anim], ms = i => Array.isArray(F.ms) ? F.ms[i % F.ms.length] : F.ms, all = F.frames.reduce((s, _, i) => s + ms(i), 0); let left = t * 1000 % all, i = 0; while (left > ms(i)) left -= ms(i++);
    return [y, () => { if (!o.up) footShadow(x, y + 1, 9.5, 3, .5); drawActor({...still, x, y, anim, ...o}, petFrame(key, anim, i % F.frames.length)); if (o.ball) { const n = i % F.frames.length; ballPix(BALL_SMALL, x + (anim.startsWith('side') ? o.flip ? 3 : -3 : 0) - 2, y - P.feet[1] + frameTop(key, anim, n) + 11); } }];
  }
  const ring = (x, y, k) => { if (k <= 0 || k >= 1) return; const r = 2 + k * 7; ctx.fillStyle = `rgba(222, 244, 248, ${.8 * (1 - k)})`; for (let a = 0; a < 16; a++) ctx.fillRect(Math.round(x + Math.cos(a / 16 * 6.283) * r), Math.round(y + Math.sin(a / 16 * 6.283) * r * .45), 1, 1); };
  const puffy = (x, y, k) => { if (k <= 0 || k >= 1) return; ctx.globalAlpha = 1 - k; for (const [dx, dy] of [[-3, 0], [0, -2], [3, 0]]) dot(Math.round(x + dx * (1 + k)), Math.round(y + dy - k * 4), '#fff3e6'); ctx.globalAlpha = 1; };
  const flown = (x, y, turn, flip, k) => { const r = fishRects[k]; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (flip) ctx.scale(-1, 1); ctx.rotate(turn); ctx.drawImage(fishImg, r[0], r[1], r[2], r[3], -Math.round(r[2] / 2), -Math.round(r[3] / 2), r[2], r[3]); ctx.restore(); };

  // ---------------------------------------------------------------- the scenes. at: the moment that's in the frame; long: how long before it goes round again
  const pond = (items, m, best, cy = 484) => set('home', 674, cy, [96, 72], [...L.set(), ...items], m.t, best);
  const caught = {
    at: 1.5, long: 4.2, ready: () => !!fishImg,
    draw(d, t, m) {                                                          // out of the water, held up to be looked at, and home again
      const [sx, sy] = L.seats[0], [ox] = L.seats[1], from = [673, 484], up = [sx, sy - 51], arc = (k, a, b, h) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * h];
      const items = [person(d.seat, sx, sy - 2, 'up', {sit: true})]; if (d.helper) items.push(person(d.helper, ox, sy - 2, 'up', {sit: true}));
      const f = t < .3 ? null : t < 1 ? [...arc((t - .3) / .7, from, up, 18), (t - .65) * 1.1, true] : t < 3 ? [...up, 0, true] : t < 3.7 ? [...arc((t - 3) / .7, up, from, 14), (t - 3.35) * 1.1, false] : null;
      items.push([600, () => { ring(...from, (t - .25) / .8); ring(...from, (t - 3.6) / .6); if (f) flown(f[0], f[1], f[2], f[3], d.species); if (t >= 1 && t < 3) { drawSparkle(sx - 14, sy - 54, t, true); drawSparkle(sx + 13, sy - 47, t + .5, true); } }]);
      pond(items, m, [sx, sy - 48]);
    },
  };
  const big = {                                                              // one for the mantelpiece: up on the bank with it, facing us
    at: .6, long: 2.4, ready: () => !!fishImg,
    draw(d, t, m) {
      const x = d.helper ? 662 : 674, y = 532, up = y - 57 - Math.round(Math.abs(Math.sin(t / 2.4 * Math.PI * 2)) * 3), items = [person(d.seat, x, y, 'down')]; if (d.helper) items.push(person(d.helper, 692, y + 1, 'down', {fi: 1}));
      items.push([600, () => { flown(x, up, 0, true, d.species); drawSparkle(x - 14, up - 4, t, true); drawSparkle(x + 13, up + 3, t + .5, true); }]);
      pond(items, m, [x, up + 3], 498);
    },
  };
  const SCENES = {
    first: caught, big,
    far: {                                                                   // the ball coming down, and Yuuki going like the clappers
      at: .86, long: 3.4,
      draw(d, t, m) {
        const [x, y] = d.at, k = Math.min(1, t / 1.1), b = t < 1.1 ? [x - 46 + 58 * k, y - 4, Math.round(Math.sin((.42 + k * .58) * Math.PI) * 40)] : null, run = Math.min(1, t / 1.25), dx = x - 58 + 68 * run, got = t > 1.3;
        const items = [got ? pet('grey', 'down_happy', x + 10, y, t, {ball: true}) : pet('grey', 'side_walk', dx, y, t * 2.2, {flip: true})];
        items.push([y + 1, () => { if (b) { ctx.fillStyle = 'rgba(30,60,20,.28)'; ctx.fillRect(Math.round(b[0]) - 2, y - 3, 4, 1); ballPix(BALL_SMALL, Math.round(b[0]) - 2, b[1] - 4 - b[2], Math.floor(t * 9) % 2); } if (!got) for (const i of [0, 1, 2]) puffy(dx - 13 - i * 6, y, (t * 2.4 + i / 3) % 1); if (got && t < 1.9) puffy(x + 10, y + 1, (t - 1.3) / .6); }]);
        set('home', x, y - 18, [96, 72], items, m.t, [x - 5, y - 13]);
      },
    },
    row: {                                                                   // and again. And again
      at: .5, long: 1.6,
      draw(d, t, m) {
        const [x, y] = d.at, items = [], hop = Math.round(Math.abs(Math.sin(t / 1.6 * Math.PI * 2)) * 12);
        if (d.her) items.push(person('her', x - 24, y - 3, 'side', {flip: true})); if (d.alec) items.push(person('alec', d.her ? x + 24 : x - 24, y - 3, 'side', {flip: !d.her}));
        items.push(pet('grey', 'down_happy', x, y + 3, t), [y + 9, () => { const bx = x + 13; ctx.fillStyle = 'rgba(30,60,20,.28)'; ctx.fillRect(bx - 2, y + 8, hop > 6 ? 3 : 5, 1); ballPix(BALL_SMALL, bx - 2, y + 3 - hop, Math.floor(t * 5) % 2); }]);
        if (both(d)) items.push([y + 20, () => { const h = Math.sin(t * 3.9) * 1.5; ballPix(HEART, x - 4, Math.round(y - 46 + h), false, PINK); }]);
        set('home', x, y - 20, [96, 72], items, m.t, [x + 3, y - 7]);
      },
    },
    built: {
      at: .45, long: 2.4, ready: () => !K || K.ready,
      draw(d, t, m) {
        const w = m.what.slice(6), all = ['her', 'alec'].filter(s => d[s]), shine = (l, y) => [y, () => { if (!quietMotion.matches || t < 1) l.forEach(([a, b], i) => drawSparkle(a, b, t + i * .37, true)); }];
        if (w === 'spot') { pond([...all.map((s, i) => person(s, L.seats[i][0], L.seats[i][1] - 2, 'up', {sit: true})), shine([[674, 494], [643, 486], [706, 482]], 600)], m, [674, 504]); return; }
        if (w === 'greenhouse') { set('home', 424, 322, [128, 96], [...all.map((s, i) => person(s, all.length > 1 ? 407 + i * 34 : 424, 367, 'down', {fi: i})), shine([[395, 283], [452, 290], [424, 268]], 600)], m.t, [424, 277]); return; }
        set('cabin', 164, 309, [96, 72], [...all.map((s, i) => person(s, 142 - i * 20, 328 + i * 3, 'side', {flip: true})), shine([[162, 288], [184, 296]], 600)], m.t, [170, 303]);
      },
    },
    room: {                                                                  // as it was: the furniture that was there then, and the walls and the fire
      at: 0, long: 9, ready: () => !!C.art,
      draw(d, t, m) { const [x, y] = d.at; set('cabin', x, y - 14, [128, 96], d.pieces.map(p => [C.base(p), () => C.paint(p, p.x, p.y)]), m.t, [x, y - 10]); },
    },
  };
  const HEART = ['.........', '..kk.kk..', '.kpPkppk.', '.kPpppPk.', '.kpppppk.', '..kpppk..', '...kpk...', '....k....', '.........'], PINK = {k: '#3b1d3a', p: '#f47494', P: '#ffb3c6'};
  const scene = m => SCENES[m.what.split(':')[0]], ready = m => !scene(m).ready || scene(m).ready();

  // ---------------------------------------------------------------- in a frame: small, for the wall (32 dots by 26, three of them frame all round), so it's the best bit of it
  const FRAMES = A.frames = {oak: ['Oak', '#6b4632', '#d9a066', '#a8714a'], cream: ['Cream', '#8a7468', '#fff8ec', '#dccbb0'], rose: ['Rose', '#8c4a62', '#f7a8bf', '#d8708f'], moss: ['Moss', '#3f5a3c', '#a9d080', '#6ea64c']};
  const stills = new Map(), small = new Map(), FW = 32, FH = 26;
  function shot(m) {                                                         // the one that's framed, kept once it's been painted
    const k = id(m); if (stills.has(k)) return stills.get(k); if (!ready(m)) return null;
    const [w, h] = size(m), c = canvas(w, h); AT = null; shoot(m, scene(m).at, c.getContext('2d')); const r = {c, at: AT.map(Math.round)}; stills.set(k, r); return r;
  }
  function frame(g, f, w, h) { const [, k, a, b] = FRAMES[f]; const box = (c, i) => { g.fillStyle = c; g.fillRect(i, i, w - i * 2, h - i * 2); }; box(k, 0); box(a, 1); g.fillStyle = b; g.fillRect(2, h - 2, w - 3, 1); g.fillRect(w - 2, 2, 1, h - 3); g.fillRect(2, 2, w - 4, h - 4); }
  function framed(m, f) {                                                    // → {c: the piece as cabin.js keeps one, pic: the same for a card}
    const k = id(m) + f; if (small.has(k)) return small.get(k);
    const s = shot(m), one = canvas(FW, FH), g = one.getContext('2d'), w = FW - 6, h_ = FH - 6; frame(g, f, FW, FH);
    if (s) g.drawImage(s.c, clamp(s.at[0] - w / 2, 0, s.c.width - w), clamp(s.at[1] - h_ / 2, 0, s.c.height - h_), w, h_, 3, 3, w, h_); else { g.fillStyle = '#e8d3ac'; g.fillRect(3, 3, FW - 6, FH - 6); }
    const c = canvas(FW, FH * 2), h = c.getContext('2d'); h.drawImage(one, 0, 0); h.drawImage(one, 0, FH);
    const r = {c, n: 1, url: one.toDataURL()}; if (s) small.set(k, r); return r;
  }
  const pic = (m, f, k = 2) => `<img src="${framed(m, f).url}" alt="" width="${FW * k}" height="${FH * k}">`;
  C.art('picture', [g => { frame(g, 'oak', FW, FH); g.fillStyle = '#9ecbe6'; g.fillRect(3, 3, 26, 12); g.fillStyle = '#8cc46a'; g.fillRect(3, 15, 26, 8); g.fillStyle = '#fff8ec'; g.fillRect(8, 6, 5, 2); }]);
  A.look = n => { const k = kept(n); if (!k) return null; const f = framed(k, k.frame); return {c: f.c, n: 1, pic: `<img src="${f.url}" alt="" width="64" height="52">`, ...words(k)}; };

  // ---------------------------------------------------------------- what it's called, and what there is to say about it
  function words(m) {
    const d = m.data, [k, w] = m.what.split(':'), when = cap(day(m.t));
    if (k === 'first' || k === 'big') return {name: k === 'first' ? `The first ${fish(d.species)}` : `The biggest ${fish(d.species)}`, small: `${when}. ${Who(d.seat)} caught it, ${d.size} cm.${d.helper ? ` ${Who(d.helper)} spotted it.` : ''}`};
    if (k === 'row') return {name: `Fetch, ${times(d.n)} running`, small: `${when}. ${both(d) ? 'You took turns' : `${Who(d.her ? 'her' : 'alec')} threw it`}, and Yuuki would’ve gone again.`};
    if (k === 'far') return {name: 'The longest throw', small: `${when}. ${Who(d.from)} threw it ${Math.round(d.n / 8)} steps, and Yuuki brought it back${d.to === d.from ? '' : ` to ${who(d.to)}`}.`};
    if (k === 'built') return {name: {spot: 'Our fishing spot', greenhouse: 'Our greenhouse', aquarium: 'Our aquarium'}[w], small: `${{spot: 'Set up', greenhouse: 'Finished', aquarium: 'Finished'}[w]} ${day(m.t)}, by ${did(d)}.`};
    return {name: 'The farmhouse', small: `Just how it was ${day(m.t) === 'today' ? 'today' : day(m.t) === 'yesterday' ? 'yesterday' : 'on ' + day(m.t)}.`};
  }
  A.words = words;

  // ---------------------------------------------------------------- the album itself: what's framed, and what could be
  const card = (page, title, html) => { A.page = page; openSheet('album', title, 'painting', html); const i = $('#sheet-title').querySelector('img'); if (i) i.remove(); S.sheet = again; };
  const room = () => ({what: 'room', t: W.now(), data: null}), full = () => keeps().length >= PL.pictures, dressed = () => (W.snap.pieces || []).filter(p => p.room === 'cabin' && p.kind !== 'picture').length >= PL.bare;
  const row = m => { const w = words(m); return `<button type="button" class="pick nx ebmoment" data-album="look" data-id="${m.what}"><span class="nxi">${pic(m, A.frame, 2)}</span><div><b>${E.esc(w.name)}</b><small>${E.esc(w.small)}</small></div></button>`; };
  function list() {
    if (!live()) return;
    const l = keeps(), u = unframed(), top = sheetOpen() === 'album' && A.page && A.page.k === 'list' ? $('#sheet-body').scrollTop : 0;
    card({k: 'list'}, 'Our album', `${l.length ? `<h4>In a frame</h4><div class="ebwall">${l.map(k => { const p = piece(k.n); return `<button type="button" data-album="open" data-n="${k.n}">${pic(k, k.frame, 3)}<small>${E.esc(words(k).name)}</small>${p && p.room ? '' : '<i>Not up</i>'}</button>`; }).join('')}</div>` : ''}
      ${u.length || dressed() ? `<h4>${l.length ? 'Still to frame' : 'Worth a frame'}</h4><div class="picks">${dressed() ? `<button type="button" class="pick nx ebmoment" data-album="look" data-id="room"><span class="nxi">${img('ck_home', .75)}</span><div><b>The farmhouse, as it is now</b><small>A picture of the room today</small></div></button>` : ''}${u.map(row).join('')}</div>` : ''}
      ${!l.length && !u.length && !dressed() ? '<p class="body">Nothing in here yet. Catch a fish, throw Yuuki’s ball or build something, and there’ll be a picture of it to hang up indoors.</p>' : ''}`);
    $('#sheet-body').scrollTop = top;
  }
  A.list = list;
  // the farmhouse as it is this minute, worked out the way the ranch will (…_the_album.sql)
  function now() {
    const l = (W.snap.pieces || []).filter(p => p.room === 'cabin' && p.kind !== 'picture'), p = [...l].sort((a, b) => b.t - a.t || b.n - a.n)[0];
    return p ? {what: 'room', t: W.now(), data: {at: [p.x, p.y], pieces: l.filter(q => Math.abs(q.x - p.x) < 140 && Math.abs(q.y - p.y) < 130)}} : null;
  }
  const subject = p => p.k === 'open' ? kept(p.n) : p.id === 'room' ? p.m : moments().find(m => m.what === p.id);
  let play = 0, view = null;
  function look(page) {
    const m = subject(page); if (!m) { list(); return; }
    const w = words(m), k = page.k === 'open' ? m : null, f = k ? k.frame : A.frame, [cw, ch] = size(m), p = k && piece(k.n), was = view && view.key === id(m) ? view.t : scene(m).at;
    card({...page, v: p && p.v, frame: f}, E.esc(w.name), `<div class="ebshot ${f}"><canvas width="${cw}" height="${ch}" role="img" aria-label="${E.esc(w.name)}"></canvas></div><p class="ebdrawn">Drawn by the game, from what happened</p><p class="body mid">${E.esc(w.small)}</p>
      <div class="ebframes" role="radiogroup" aria-label="Its frame">${PL.frames.map(n => `<button type="button" role="radio" aria-checked="${n === f}" class="${n}${n === f ? ' on' : ''}" data-album="frame" data-f="${n}"><i></i>${FRAMES[n][0]}</button>`).join('')}</div>
      ${!k && full() ? `<p class="body">There are ${PL.pictures} pictures already, and that’s all the album holds. Take one out first.</p>` : ''}
      <div class="row mid">${k ? `<button type="button" class="btn" data-album="${p && p.room ? 'where' : 'hang'}">${p && p.room ? 'Show me' : 'Hang it up'}</button><button type="button" class="btn ghost" data-album="out">Take it out</button>` : `<button type="button" class="btn" data-album="keep"${full() ? ' disabled' : ''}>Frame it</button>`}<button type="button" class="btn ghost" data-album="list">Back</button></div>`);
    view = {m, key: id(m), t: was, on: $('#sheet-body canvas')}; paint();
  }
  A.open = n => look({k: 'open', n}); A.moment = what => look(what === 'room' ? {k: 'look', id: 'room', m: now()} : {k: 'look', id: what});
  function paint() { if (view && ready(view.m)) { const g = view.on.getContext('2d'); g.imageSmoothingEnabled = false; shoot(view.m, view.t, g); view.done = true; } }
  S.ticks.in('*', dt => {                                                    // it goes round while it's looked at: a dozen pictures a second is plenty
    if (!view) return; if (sheetOpen() !== 'album' || !view.on.isConnected) { view = null; return; }
    if (quietMotion.matches || view.m.what === 'room') { if (!view.done) paint(); return; }
    view.t = (view.t + dt) % scene(view.m).long; if ((play += dt) > 1 / 12) { play = 0; paint(); }
  });

  // ---------------------------------------------------------------- framing it, hanging it, another frame, and taking it out
  let busy = false;
  async function ask(f) {
    if (busy) return null; if (!W.live()) { closeSheet(); S.away(); return null; }
    busy = true; $('#sheet').classList.add('ebbusy'); try { return await f(); } finally { busy = false; $('#sheet').classList.remove('ebbusy'); }
  }
  const lost = r => { if (r && !r.ok && (r.code === 'away' || r.code === 'unsure')) { closeSheet(); S.away(); return true; } return !r; };
  const show_ = n => { const p = piece(n), k = kept(n); if (!p || !p.room || !k) return; closeSheet(); O.point(p.x, p.y + 12, words(k).name, 'cabin'); };
  const hung = n => { sfx('knock', {k: .8}); if (G.zone === 'cabin') show_(n); else O.offer('It’s up in the farmhouse', () => show_(n)); };
  const keep = () => ask(async () => {
    const page = A.page, r = await W.act('keep', {what: page.id, frame: A.frame}); if (lost(r)) return;
    if (r.code === 'already') { look({k: 'open', n: r.n}); S.say('That one’s framed already.', 2.6); return; }
    if (!r.ok) { list(); return; }
    const at = await C.hang(r.n); closeSheet(); sfx('sparkle', {k: .6});
    if (at) hung(r.n); else S.say('There’s no bare wall left indoors, so it’s in the tray.', 3.4);
  });
  const hang = n => ask(async () => { const at = await C.hang(n); if (at) { closeSheet(); hung(n); } else S.say('There’s no bare wall left. You can still put it up yourself, with the brush.', 3.6); });
  const reframe = async (n, f) => { const p = piece(n), r = p && await W.act('reframe', {n, v: p.v, frame: f}); if (r && !r.ok && r.code === 'moved' && r.by !== E.seat) S.say(`${E.name(E.other)} just moved that one.`, 2.6); return r; };
  A.other = n => ask(() => { const k = kept(n); sfx('tick'); return k && reframe(n, PL.frames[(PL.frames.indexOf(k.frame) + 1) % PL.frames.length]); });
  const out = n => ask(async () => { const p = piece(n), r = p ? await W.act('unkeep', {n, v: p.v}) : {ok: true}; if (lost(r)) return; if (r.ok || r.code === 'gone') { sfx('paper'); list(); } else look({k: 'open', n}); });
  function again() {                                                         // the ranch has news, and the card's up
    if (sheetOpen() !== 'album' || !A.page || busy) return; const p = A.page;
    if (p.k === 'list') { list(); return; }
    const m = subject(p); if (!m) { list(); return; }
    if (p.k === 'open') { const x = piece(p.n); if (x && (x.v !== p.v || m.frame !== p.frame)) look({k: 'open', n: p.n}); } else if (view && id(m) !== view.key) look({k: 'look', id: p.id, m: p.m});
  }
  $('#sheet-body').addEventListener('click', e => {
    if (e.target.closest('[data-ouralbum]')) { list(); W.refresh(); return; }
    const b = sheetOpen() === 'album' && e.target.closest('[data-album]'); if (!b || busy) return; const p = A.page;
    ({list, keep, open: () => A.open(+b.dataset.n), look: () => A.moment(b.dataset.id), where: () => show_(p.n), hang: () => hang(p.n),
      out: () => { if (b.dataset.sure) out(p.n); else { b.dataset.sure = 1; b.textContent = kept(p.n).what === 'room' ? 'For good?' : 'Sure?'; } },
      frame: async () => { const f = b.dataset.f; sfx('tick'); if (p.k === 'open') { await ask(() => reframe(p.n, f)); if (sheetOpen() === 'album' && A.page.n === p.n) look({k: 'open', n: p.n}); } else { A.frame = f; look(p); } }})[b.dataset.album]();
  });

  // ---------------------------------------------------------------- hearing about it
  const it = m => m === 'room' ? 'a picture of the farmhouse' : ({row: 'that game of fetch', far: 'that long throw', 'built:spot': 'our fishing spot', 'built:greenhouse': 'our greenhouse', 'built:aquarium': 'our aquarium'})[m] || `the ${m.startsWith('first') ? 'first' : 'biggest'} ${fish(m.split(':')[1])}`;
  const see = n => () => { if (kept(n)) A.open(n); else list(); };
  E.on('event', ev => { if (ev.seat !== E.seat && ev.kind === 'keep') O.offer(`${E.name(ev.seat)} framed ${it(ev.subject)}`, see(ev.data.n), 9, null, false, 'Have a look'); });
  B.lines.keep = l => { const e = l[l.length - 1], k = kept(e.data.n); return k ? {pic: pic(k, k.frame, 1.4), text: `${E.name(e.seat)} framed ${l.length > 1 ? `${l.length} pictures` : it(e.subject)}`, small: 'For the farmhouse wall', w: 8, do: l.length > 1 ? list : see(e.data.n)} : null; };
  B.ideas.splice(1, 0, () => { const m = !full() && unframed().find(m => W.now() - m.t < 2 * 864e5); return m ? [{pic: pic(m, A.frame, 1.4), text: words(m).name, small: 'There’s a picture of it, if you’d like it on the wall', do: () => A.moment(m.what)}] : []; });
  B.pages.push(() => live() ? `<h4>The album</h4><div class="picks"><button type="button" class="pick nx" data-ouralbum="1"><span class="nxi">${img('painting', .75)}</span><div><b>Our album</b><small>${keeps().length ? `${keeps().length} framed` : 'Pictures of what’s happened here'}${unframed().length ? `, ${unframed().length} to choose from` : ''}</small></div></button></div>` : '');
})();
