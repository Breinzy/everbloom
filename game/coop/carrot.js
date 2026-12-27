'use strict';
// Pika's squeaky carrot. One of them hides it, and she helps the other one find it: she stops
// and has a sniff, looks the way it went, leaves a few paw prints, and waits. At the end of
// it there are three tufts of grass, and she's looking at one of them. With nobody else about
// she hides it herself. Nobody's timed, and a wrong tuft's only grass.
//
// The ranch says where it is and who put it there. The way to it is worked out from that by
// each phone, the same on both (trail), and how far along they've got goes with where
// they're standing (O.does.seek): so there's one Pika, leading the way, on both.
//
// And what the pups have got used to: after a few finds she sits by the door with it, and
// after a good few throws Yuuki asks for another when somebody comes by.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people, K = E.parts.dogs, B = E.parts.book, C = E.parts.carrot = {};
  const BED = K.BED, DOOR = K.DOOR = [322, 209], REST = 180e3, USED = 3, KEEN = 12, STEP = 82;
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), me = () => [witch.x, witch.y], her = () => [tag.x, tag.y], him = () => O.him.here && O.him.does ? O.him.does : {};
  const it = C.it = () => W.snap && W.snap.pups ? W.snap.pups.carrot : null, hid = C.hid = () => { const c = it(); return c && c.id ? c : null; };
  const sound = (k, at) => { if (SND.ctx) FX[k](at); };                      // (there's no sound till the first tap)
  const Other = () => E.name(E.other), who = seat => seat === 'pika' ? 'Pika' : seat === E.seat ? 'You' : Other();

  // ---------------------------------------------------------------- the way to it
  // From her bed to three tufts of grass, one of them the one; and where she'll stop on the way.
  const ROUND = [[-25, 3], [25, 3], [1, 23]];                                // left of where she sits at the end, right, and in front
  // where a tuft can be seen, and got to: not in behind a sign or a tree
  const clear = (x, y) => roomy(x, y) && !Z.props.some(p => { const r = Z.sprites[p.sprite]; return r && r[3] > 14 && p.base > y && x > p.x - 6 && x < p.x + r[2] + 6 && y > p.y && y < p.base + 6; });
  let T = null;
  const trail = C.trail = c => {
    if (T && T.id === c.id) return T;
    let h = 7; for (const ch of c.id) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
    let end = null, tufts = null, path = null;
    for (let k = 0; k < 3 && !path; k++) {
      const [dx, dy] = ROUND[(h + k) % 3], e = [c.at[0] - dx, c.at[1] - dy], all = ROUND.map(([x, y]) => [e[0] + x, e[1] + y]);
      if (clear(...e) && all.every(p => clear(...p)) && (path = findPath(BED, e))) { end = e; tufts = all; }
    }
    if (!path) { end = nearestFree(c.at[0] - 16, c.at[1] - 2) || c.at; tufts = [c.at]; path = findPath(BED, end) || [end]; }      // no room for three: only the one
    const pts = [BED, ...path], len = pathLen(path, BED), n = Math.max(2, Math.round(len / STEP)), stops = [BED];
    const at = d => { for (let i = 1; i < pts.length; i++) { const l = far(pts[i - 1], pts[i]); if (d <= l || i === pts.length - 1) { const k = l ? Math.min(1, d / l) : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; } d -= l; } };
    for (let i = 1; i < n; i++) stops.push(at(len * i / n));
    stops.push(end);
    // the prints: one every nine dots, a paw to each side
    const prints = stops.slice(1).map((_, i) => { const l = []; for (let d = len * i / n + 13, k = 0; d < len * (i + 1) / n - 8; d += 9, k++) { const p = at(d), q_ = at(d + 1), s = k % 2 ? 2 : -2; l.push([p[0] - (q_[1] - p[1]) * s, p[1] + (q_[0] - p[0]) * s]); } return l; });
    return T = {id: c.id, stops, prints, tufts, right: tufts.findIndex(p => far(p, c.at) < 1)};
  };

  // ---------------------------------------------------------------- how far along they are
  C.on = null;                                                               // {id, i}: I'm looking for it, and Pika's led me this far
  const L = {i: null, t: 0, id: null}, last = c => trail(c).stops.length - 1;                                 // where she is with it, whoever's looking
  const theirs = () => { const c = hid(), s = him().seek; return c && Number.isInteger(s) && s >= 0 ? Math.min(s, last(c)) : null; };
  const lead = C.lead = () => { const a = C.on ? C.on.i : null, b = theirs(); return a === null ? b : b === null ? a : Math.max(a, b); };
  const stop = C.stop = () => { C.on = null; O.does.seek = null; };
  C.begin = () => {
    const c = hid(); if (!c || c.by === E.seat || C.on) return;
    S.unchip('pika'); C.on = {id: c.id, i: theirs() || 0, away: 0, no: new Set()}; O.does.seek = C.on.i; O.say(true);
    if (!C.told) { C.told = true; S.say('Which way, Pika? (She looks the way it went.)', 4.5); }
  };
  // to her, and off
  C.go = () => {
    if (!hid()) { S.say('It’s been found already.', 2); return; }
    if (!S.out()) { O.point(BED[0], BED[1], 'Pika'); return; }
    if (far(me(), her()) < 46 || !walkTo(tag.x - 18, tag.y + 6, C.begin)) C.begin();
  };
  const step_ = i => { C.on.i = i; O.does.seek = i; O.say(true); };
  S.ticks.push(dt => {
    const c = hid();
    if (C.on && (!c || c.id !== C.on.id)) stop();
    if (C.on) {
      const {stops} = trail(c), h = theirs(); if (h !== null && h > C.on.i) step_(h);
      for (let j = stops.length - 1; j > C.on.i; j--) if (far(me(), stops[j]) < (j === stops.length - 1 ? 52 : 40)) { step_(j); break; }
      C.on.away = far(me(), her()) > 260 ? C.on.away + dt : 0;
      if (C.on.away > 25) stop();                                            // off doing something else: she'll know the way another time
    }
    const i = lead(); if (i !== L.i || (c && c.id !== L.id)) { if (i !== null && L.i !== null && S.sees(tag.x, tag.y, 30)) sound('sniff', {x: tag.x, y: tag.y}); L.i = i; L.id = c && c.id; L.t = G.t; }
  });
  E.on('entered', () => { stop(); drop(); L.i = null; POP = null; });

  // ---------------------------------------------------------------- Pika: where she wants to be, and what she's doing there
  let POP = null, OFF = null;                                                // it's just been found; she's just off to hide it
  K.want(4, () => POP && G.t < POP.t + 2.6 ? POP.by : null);
  K.want(5, () => OFF && G.t < OFF.t + 2.6 ? OFF.at : null);
  K.want(10, () => { const c = hid(), i = lead(); return c && i !== null ? trail(c).stops[i] : null; });
  const asks = () => { const c = it(); return !!c && !c.id && c.games >= USED && W.now() - c.t > REST; };
  K.want(30, () => asks() ? DOOR : null);
  const look = (dx, dy) => { faceToward(tag, dx, dy); };
  K.hush = () => !!C.on || C.mine;
  K.posing('blonde', 10, () => {
    const c = hid(), i = lead(), t = G.t - K.pikaThere;
    if (POP && G.t < POP.t + 2.6) return {anim: 'down_happy'};
    if (OFF && G.t < OFF.t + 2.6) return {anim: 'side_snuffle'};
    if (c && i !== null) {
      const {stops, tufts, right} = trail(c), end = i === stops.length - 1, to = end ? tufts[right] : stops[i + 1], k = t % (end ? 5 : 6);
      look(to[0] - tag.x, end && right === 2 ? 40 : to[1] - tag.y);
      if (k < 1.3 && !(end && right === 2)) { tag.dir = 'side'; tag.flip = to[0] > tag.x; return {anim: end ? 'side_snuffle' : 'side_sniff'}; }
      return tag.dir === 'down' ? {anim: end ? 'down_paw' : 'down_poise'} : {anim: `${tag.dir}_walk`, hold: true};
    }
    if (K.pikaAt === DOOR) return {anim: near(DOOR, 70) ? 'down_paw' : 'down_poise'};
    return null;
  });
  const near = (p, r) => far(me(), p) < r || (O.him.here && far([O.him.x, O.him.y], p) < r);
  S.lively.push(() => (L.i !== null || !!POP) && S.sees(tag.x, tag.y, 40));

  // ---------------------------------------------------------------- hiding it
  C.mine = false;                                                            // I've got it in my hand
  const drop = () => { C.mine = false; O.does.carry = null; S.unchip('carrot'); };
  C.take = () => { if (!it() || hid()) return; C.mine = true; O.does.carry = 1; O.say(true); sound('squeak', {x: witch.x, y: witch.y}); S.say('Take it somewhere she can’t see from her bed.', 3.2); };
  C.hide = async () => {
    const at = me().map(Math.round), r = await W.act('hide', {at});
    if (r.ok) { drop(); sound('rustle', {x: witch.x, y: witch.y}); S.say(O.him.about ? `Hidden. Pika will help ${Other()} look.` : `Hidden, for when ${Other()}’s next here. Pika knows.`, 3.6); return; }
    if (r.code === 'near') S.say('She can see you from here. A bit further.', 2.6);
    else if (r.code === 'not_here') S.say('Not just here. Somewhere with more room.', 2.6);
    else if (r.code === 'busy') { drop(); S.say(`${who(r.by)} hid it first.`, 2.6); }
    else if (r.code === 'away') S.away();
  };
  // she'll do it: off round the corner with it, and straight back
  C.she = async () => {
    C.asked = true; const r = await W.act('hide', {at: null});
    if (!r.ok) { C.asked = false; if (r.code === 'away') S.away(); else if (r.code === 'busy') S.say(`${who(r.by)} hid it first.`, 2.6); }
  };
  // found, and by whom: whoever's phone it is hears it from the ranch, all in one place
  C.find = async () => {
    const c = hid(); if (!c) return; const r = await W.act('find', {id: c.id, at: me().map(Math.round)});
    if (!r.ok && r.code === 'away') S.away();
    if (!r.ok && r.code === 'found') S.say('It’s been found already.', 2);
  };
  let was;
  E.on('snap', (s, first) => {
    const c = s.pups ? s.pups.carrot : null, w = first ? null : was; was = c && {...c};
    if (C.mine && c && c.id) drop();
    if (!w || !c || w.id === c.id) return;
    if (!w.id && c.by === 'pika') {
      let h = 3; for (const ch of c.id) h = (Math.imul(h, 33) + ch.charCodeAt(0)) >>> 0;
      const a = h % 8 * Math.PI / 4, p = nearestFree(tag.x + Math.cos(a) * 62, tag.y + Math.sin(a) * 40);
      if (S.out() && p) OFF = {t: G.t, at: p};
      if (C.asked) { C.asked = false; if (S.out()) { S.say('Off she goes with it…', 2.4); setTimeoutGame(() => { if (hid() && S.out()) C.begin(); }, 2.7); } }
    }
    if (w.id && !c.id && c.games > w.games) {
      const mine = !!C.on; T = T && T.id === w.id ? T : null; const end = trail(w).stops.slice(-1)[0]; stop();
      if (!S.out()) return;
      POP = {t: G.t, at: w.at, by: end}; tag.happy = 1.6; if (S.sees(w.at[0], w.at[1], 20)) { sound('squeak', {x: w.at[0], y: w.at[1]}); for (let i = 0; i < 3; i++) hearts.push({x: end[0] - 6 + i * 6, y: end[1] - 26 - i * 3, t: G.t + i * .16}); }
      if (mine) S.say(w.by === 'pika' ? 'There it is. Clever girl, Pika.' : `There it is. Good spot, ${Other()}.`, 3);
    }
  });

  // ---------------------------------------------------------------- what there is to tap
  const picks = () => {
    const c = it(); if (!c || C.mine) return null;
    if (!c.id) return him().carry ? null : [[`Hide it for ${Other()}`, C.take], ['Pika hides it', C.she]];
    if (c.by === E.seat) return [['Where did I put it?', () => O.point(c.at[0], c.at[1], 'The carrot')]];
    return C.on ? null : [['Find the carrot', C.begin]];
  };
  const over = () => far(me(), her()) < 60 && !witch.moving && !tag.moving ? [tag.x, Math.min(tag.y - 32, witch.y - 60 + (Math.abs(witch.x - tag.x) > 50 ? 60 : 0))] : null;
  E.on('patted', a => { const l = a === tag && !witch.sit && picks(); if (l) { S.unchip('ball'); S.chip('pika', over, l, 7); } });
  S.ticks.push(() => {
    // it's in my hand: wherever I stop, that'll do
    if (C.mine) {
      if (him().carry && E.seat === 'alec') { drop(); S.say(`${Other()}’s got it.`, 2); return; }                // (both picked it up at once)
      if (witch.moving || witch.still < .35 || witch.sit) return;
      if (S.chipped() !== 'carrot') { S.unchip(); const back = far(me(), BED) < 90; S.chip('carrot', () => C.mine && !witch.moving ? [witch.x, witch.y - 62] : null, back ? [['Give it back', drop]] : [['Hide it here', C.hide], ['Give it back', drop]]); }
      return;
    }
    // she's asking (by the door with it), or she knows where it is
    const c = it(); if (!c || witch.sit || witch.moving || witch.still < .4 || !W.live() || S.chipped() && S.chipped() !== 'ball') return;
    if ((c.id ? c.by !== E.seat && !C.on : K.pikaAt === DOOR) && L.i === null && !tag.moving && far(me(), her()) < 34 && (S.chipped() !== 'ball' || far(me(), her()) < far(me(), [BALL.x, BALL.y]))) { const l = picks(); if (l) { S.unchip('ball'); S.chip('pika', over, l); } }
  });
  const beside = (p, then) => { const go = () => { faceToward(witch, p[0] - witch.x, p[1] - witch.y); then(); }; if (far(me(), p) < 20) go(); else if (!walkTo(p[0] + (witch.x > p[0] ? 13 : -13), p[1] + 3, go)) go(); };
  S.tap(8, (x, y) => {
    const c = hid(); if (!c) return false;
    const at = p => Math.abs(x - p[0]) < 12 && y > p[1] - 15 && y < p[1] + 8;
    if (c.by === E.seat) {                                                   // my own hiding place
      if (!at(c.at)) return false;
      beside(c.at, () => { if (!hid() || S.chipped()) return; S.chip('own', () => hid() && far(me(), c.at) < 40 ? [c.at[0], c.at[1] - 20] : null, [['Pick it up again', () => C.find().then(() => { if (!hid()) S.say('Back to Pika it goes.', 2.2); })]], 6); });
      return true;
    }
    if (!C.on || C.on.i !== last(c)) return false;
    const {tufts, right} = trail(c), i = tufts.findIndex(at); if (i < 0) return false;
    beside(tufts[i], () => {
      if (!C.on || !hid()) return;
      sound('rustle', {x: tufts[i][0], y: tufts[i][1]}); shook[i] = G.t;
      if (i === right) { setTimeoutGame(C.find, .35); return; }
      C.on.no.add(i); S.say(C.on.no.size > 1 ? 'Only daisies. That leaves one.' : 'Only daisies. Which one’s she looking at?', 2.8);
    });
    return true;
  });
  const shook = {};

  // ---------------------------------------------------------------- drawing it, in the game's own dots
  const CARROT = ['..g.g..', '.gGgGg.', '..gGg..', '.kOOOk.', '.kOooh.', '.kooOk.', '..kok..', '..kok..', '...k...'], CP = {g: '#639d4a', G: '#97ce5d', k: '#8a4326', o: '#f28a3c', O: '#ffb066', h: '#d96f2b'};
  const TUFT = ['....d......', '.d..g..d.d.', '.g.dg.dg.g.', '.gdgGdgGdg.', 'dgGgGgGgGgd', 'gGgGgGgGgGg', '.dgdgdgdgd.'], TP = {d: '#4c7f3c', g: '#639d4a', G: '#7cb852'};
  const DAISY = ['.w.', 'wyw', '.w.'], DP = {w: '#fdf8ff', y: '#f8dd70'}, PAW = ['.a.a.', 'a...a', '.aaa.', '.aaa.'], PP_ = {a: '#41702f'};
  C.CARROT = CARROT; C.CP = CP;
  const carrot = (x, y, up = 9) => ballPix(CARROT.slice(0, up), Math.round(x) - 3, Math.round(y) - up, false, CP);
  const tuft = (x, y, i, daisies) => {
    const age = G.t - (shook[i] || -9), w = age < .5 ? Math.round(Math.sin(age * 42) * 1.4) : 0;
    ctx.fillStyle = 'rgba(30,60,20,.2)'; ctx.fillRect(Math.round(x) - 5, Math.round(y), 11, 1);
    ballPix(TUFT.slice(0, 3), Math.round(x) - 5 + w, Math.round(y) - 7, false, TP); ballPix(TUFT.slice(3), Math.round(x) - 5, Math.round(y) - 4, false, TP);
    if (daisies) { ballPix(DAISY, Math.round(x) - 4, Math.round(y) - 6, false, DP); ballPix(DAISY, Math.round(x) + 1, Math.round(y) - 4, false, DP); }
  };
  S.things.push(items => {
    const c = it(); if (!c) return;
    if (c.id) {
      const tr = trail(c), i = L.i;
      if (i !== null && i < tr.stops.length - 1) {
        // a few prints, the way it went; and if that's not enough, after a while, the rest of them
        const l = tr.prints[i], age = G.t - L.t, n = Math.min(l.length, 4 + Math.max(0, Math.floor((age - 11) / .4)));
        for (let j = 0; j < n; j++) { const [x, y] = l[j]; if (S.sees(x, y, 6)) items.push([-5, () => { ctx.globalAlpha = Math.min(1, Math.max(0, (age - .5 - j * .22) * 4)) * (age < 11 ? 1 - j * .16 : .9); ballPix(PAW, Math.round(x) - 2, Math.round(y) - 2, false, PP_); ctx.globalAlpha = 1; }]); }
      }
      const end = i !== null && i === tr.stops.length - 1, own = c.by === E.seat;
      if (end) tr.tufts.forEach(([x, y], j) => S.sees(x, y, 12) && items.push([y, () => { if (own && j === tr.right) carrot(x, y - 4, 6); tuft(x, y, j, C.on && C.on.no.has(j)); }]));
      else if (own && S.sees(c.at[0], c.at[1], 12)) items.push([c.at[1], () => { carrot(c.at[0], c.at[1] - 4, 6); tuft(c.at[0], c.at[1], 9); }]);
    }
    if (POP && G.t < POP.t + 2.6) {                                          // up out of the grass, and over to her
      const k = Math.min(1, (G.t - POP.t) / .8), x = POP.at[0] + (POP.by[0] + 11 - POP.at[0]) * k, y = POP.at[1] + (POP.by[1] + 3 - POP.at[1]) * k;
      items.push([y + 1, () => carrot(x, y - Math.sin(k * Math.PI) * 24)]); return;
    }
    if (c.id && !(OFF && G.t < OFF.t + 1.4)) return;
    if (C.mine) { items.push([witch.y + (witch.dir === 'up' ? -.2 : .2), () => carrot(witch.x + 7, witch.y - 12)]); return; }
    if (him().carry) { items.push([O.him.y + (O.him.dir === 'up' ? -.3 : .1), () => carrot(O.him.x + 7, O.him.y - 12)]); return; }
    if (tag.moving) {                                                        // in her mouth
      if (tag.anim.startsWith('up')) return; const side = tag.anim.startsWith('side'), n = P.pets.blonde.anims[tag.anim].frames.length;
      items.push([tag.y + .6, () => carrot(q(tag.x) + (side ? tag.flip ? 4 : -4 : 0), q(tag.y) - P.feet[1] + frameTop('blonde', tag.anim, tag.fi % n) + 19)]);
    } else { ctx.globalAlpha = 1; items.push([tag.y + 1, () => carrot(tag.x + 13, tag.y + 3)]); }
  });

  // ---------------------------------------------------------------- Yuuki's part: after a good few throws she wants another, and after five running she's done in
  K.all = 0; K.row = 0; let rowT = 0, heard = 0;
  E.on('ball', (b, first) => { if (first || b.kind !== 'throw' || b.state !== 'thrown' || b.id === heard) return; heard = b.id; K.all++; K.row = b.start - rowT < REST ? K.row + 1 : 1; rowT = b.start; });
  E.on('snap', s => { const p = s.pups; if (!p) return; K.all = p.throws; if (p.row) { K.row = p.row.n; rowT = p.row.t; } });
  let asked = -99, close = false, bark = -9, flop = -99, ran = false;
  K.keen = () => G.t - bark < 1.7;
  S.ticks.push(() => {
    if (K.run) { ran = true; flop = -99; return; }
    if (ran) { ran = false; if (K.row >= 5) flop = G.t + 1.2; }
    const n = near([pup.x, pup.y], 78);
    if (n && !close && K.all >= KEEN && G.t - asked > 45 && G.t > flop + 9 && BALL.state === 'ground') {
      asked = bark = G.t; const p = far(me(), [pup.x, pup.y]) < 78 ? witch : O.him; pup.turn = p.x > pup.x; if (S.sees(pup.x, pup.y, 10)) sound('arf', {x: pup.x, y: pup.y});
    }
    close = n;
  });
  K.posing('grey', 10, () => {
    if (G.t > flop && G.t < flop + 9) return {anim: 'side_splat'};
    const t = G.t - bark; if (t < .8) { pup.dir = 'side'; pup.flip = !!pup.turn; return {anim: 'side_bark'}; }
    if (t < 1.7) { pup.dir = 'down'; return {anim: 'down_happy'}; }
    return null;
  });

  // ---------------------------------------------------------------- telling the other one, and the book
  const icon = () => { const c = document.createElement('canvas'); c.width = 7; c.height = 9; const g = c.getContext('2d'); CARROT.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') { g.fillStyle = CP[ch]; g.fillRect(i, j, 1, 1); } })); return `<img src="${c.toDataURL()}" width="28" height="36" alt="" style="image-rendering:pixelated">`; };
  const line = () => `${Other()} hid Pika’s carrot`;
  E.on('event', ev => {
    if (ev.seat === E.seat) return;
    if (ev.kind === 'hide') O.offer(line(), C.go, 14, null, false, 'Look for it');
    if (ev.kind === 'find') O.offer(`${Other()} found the carrot`, null);
  });
  E.on('snap', () => { const c = hid(); if (!c || c.by !== E.other) O.unoffer(line()); });
  B.lines.hide = () => hid() && hid().by === E.other ? {text: line(), small: 'She’ll help you look', pic: icon(), do: C.go, w: 3} : null;
  B.lines.find = () => ({text: `${Other()} found Pika’s carrot`, small: 'Just where you’d hidden it', pic: icon(), w: 1});
  B.ideas.push(() => {
    const c = it(); if (!c || C.on || C.mine) return [];
    if (c.id) return c.by === E.seat ? [] : [{text: 'Pika knows where her carrot is', small: `${c.by === 'pika' ? 'She' : Other()} hid it. Have a look together`, pic: icon(), do: C.go}];
    return c.games ? [] : [{text: 'Hide Pika’s carrot', small: 'Tap her to start. She helps whoever’s looking', pic: icon(), do: () => { if (S.out()) walkTo(tag.x - 18, tag.y + 6, () => { K.pat(tag); E.emit('patted', tag); }); else O.point(BED[0], BED[1], 'Pika'); }}];
  });
})();
