'use strict';
// A shared ranch with no server: the same rules as the real one (supabase/migrations), kept
// in memory. It's for the tests, and for looking at the ranch by yourself. In a test the
// ranch lives outside both phones and each reaches it over a bridge; on its own (the practice
// ranch) it's here in the page, and kept on this phone and nowhere else.
(() => {
  const MIN_CLIENT = 1, SCHEMA = 1, FITS = typeof window !== 'undefined' ? window.EBFits : require('./fits.js'), ROOMS = FITS.data, PLANS = typeof window !== 'undefined' ? window.EBPlans : require('./plans.js');
  const GROW = {radish: [300, 2], carrot: [900, 2], strawberry: [3600, 3], pumpkin: [14400, 1], lavender: [7200, 3], sunflower: [21600, 2], dewberry: [28800, 3], moonbloom: [28800, 2], honeymelon: [86400, 1], starlily: [172800, 1]};
  const SPECIES = {goldfish: [6, 15], bluegill: [10, 20], carp: [30, 70]}, RIPPLES = {reeds: 'goldfish', open: 'bluegill'};
  const STYLES = {cushion: ['rose', 'meadow'], glow: ['honey', 'moon']};
  const ORDER = [5, 6, 9, 10, 4, 7, 8, 11, 1, 2, 13, 14, 0, 3, 12, 15];
  const COST = {strawberry: 3};
  // what each kind of tap may have in it, and nothing more
  const KEYS = {throw: ['id', 'v', 'to', 'me', 'them'], recall: ['id', 'v', 'to', 'me', 'them'], harvest: ['bedId', 'plantingId'], plant: ['bedId', 'crop'], water: ['bedId', 'plantingId'], fund: [], unpack: [],
    decorate: ['slot', 'choice', 'v'], mark: ['spot'], unmark: [], cast: ['rod', 'at', 'markId', 'spot'], drop: ['castId'], land: ['castId'],
    unbox: ['box'], place: ['n', 'v', 'room', 'x', 'y', 'f', 'm'], stow: ['n', 'v'], swap: ['what'], bring: ['what', 'part'], knock: ['what', 'part'], tank: ['slot', 'choice', 'v'], post: ['what', 'words'], unpost: ['id'], open: ['id'], heart: ['id'], keep: ['what', 'frame'], reframe: ['n', 'v', 'frame'], unkeep: ['n', 'v'], hide: ['at'], find: ['id', 'at'], pat: ['pet', 'place'], nook: ['slot', 'choice', 'v'], feed: ['what'], spot: ['id']};
  const whole = n => { if (!Number.isInteger(n) || n < 0 || n > 99999999) throw oops('bad_request'); return n; };
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const uuid = () => crypto.randomUUID();
  const spot = p => Array.isArray(p) && p.length === 2 && p.every(n => Number.isFinite(n) && n >= 0 && n <= 1000), BED = [356, 226];         // (where Pika sits)
  const oops = code => Object.assign(new Error(code), {code});

  // where a ball can be left, and thrown to from there: not where something's going to be built, or straight through it
  function ground(all) {
    const shut = (x, y) => PLANS.shut.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1), ok = all.map(p => !shut(p[0], p[1]));
    const clear = (p, q) => { for (let k = 1; k < 20; k++) if (shut(p[0] + (q[0] - p[0]) * k / 20, p[1] + (q[1] - p[1]) * k / 20)) return false; return true; };
    let out = all.map((p, i) => ok[i] ? [p[0], p[1], p[2].filter(j => ok[j] && clear(p, all[j]))] : null);
    for (let was = -1, n = 0; was !== n;) { was = n; const thin = out.map(p => p && p[2].length < 2); n += thin.filter(Boolean).length; out = out.map((p, i) => p && !thin[i] ? [p[0], p[1], p[2].filter(j => !thin[j])] : null); }
    return out;
  }

  class FakeWorld {
    constructor({patches, now = () => Date.now(), rand = Math.random, people} = {}) {
      Object.assign(this, {patches: ground(patches), clock: now, rand, rev: 1, key: uuid(), open: 6, motif: null, need: MIN_CLIENT, fail: null});
      this.people = people || {her: {uid: 'her', name: 'Wren', look: null}, alec: {uid: 'alec', name: 'Alec', look: null}};
      for (const p of Object.values(this.people)) Object.assign(p, {session: null, gen: 0, seen: 1, last: 0});
      this.beds = Array.from({length: 16}, (_, b) => ({b, v: 1, id: null, crop: null, left: 0, at: null, by: null}));
      const t = now();
      Object.assign(this.beds[5], {id: 'hazel-ripe', crop: 'strawberry', left: 0, at: t});
      Object.assign(this.beds[6], {id: 'hazel-half', crop: 'strawberry', left: GROW.strawberry[0] / 2, at: null});
      this.basket = {seed_radish: 4, seed_carrot: 3, seed_strawberry: 2};
      this.events = []; this.actions = new Map(); this.site = {state: 'unbuilt', v: 1, paid: null, built: null}; this.fix = {};
      this.pieces = ROOMS.start.map((p, i) => ({n: i + 1, kind: p.kind, v: 1, room: 'cabin', x: p.x, y: p.y, f: false, m: null, by: null, t})); this.boxes = {};
      this.marks = {}; this.casts = {}; this.catches = []; this.guide = {}; this.works = {}; this.tank = {}; this.mail = []; this.keeps = []; this.records = {}; this.goes = null; this.carrot = {id: null, at: null, by: null, t, games: 0}; this.throws = 0; this.fond = {}; this.hellos = {her: {}, alec: {}}; this.nook = {plants: null, pv: 1, shelter: null, sv: 1, food: null, visit: null, has: []}; this.sights = [];
      this.ball = {v: 1, state: 'rest', id: null, from: null, to: null, rest: [330, 240], start: 0, end: 0, land: null, back: null, past: []};
      this.ears = new Map();                                                // session → what to call with news
    }
    seatOf(uid) { return Object.keys(this.people).find(s => this.people[s].uid === uid); }
    member(uid, session) {
      const seat = this.seatOf(uid);
      if (!uid) throw oops('signed_out');
      if (!seat) throw oops('stranger');
      if (session !== undefined && this.people[seat].session !== session) throw oops('taken');
      if (session !== undefined && this.people[seat].client < this.need) throw oops('update');
      return seat;
    }
    tell(m, but) { for (const [s, f] of [...this.ears]) if (s !== but) f({...m, key: m.key || this.key}); }
    join(uid, client) {
      const seat = this.member(uid);
      if (client < this.need) throw oops('update');
      const p = this.people[seat], old = this.key;
      p.session = uuid(); p.client = client; p.gen++; p.last = this.clock(); this.key = uuid(); if (this.marks[seat]) { delete this.marks[seat]; this.rev++; }
      this.tell({kind: 'moved', key: old});
      return {seat, session: p.session, gen: p.gen, key: this.key, snapshot: this.snap(seat)};
    }
    leave(uid, session) { const seat = this.member(uid, session); this.people[seat].session = null; this.ears.delete(session); if (this.marks[seat]) { delete this.marks[seat]; this.rev++; this.tell({kind: 'rev', rev: this.rev}); } }
    check(uid, session) {
      const seat = this.member(uid, session), p = this.people[seat], o = this.people[seat === 'her' ? 'alec' : 'her'];
      p.last = this.clock();
      return {rev: this.rev, key: this.key, ball: this.ball.v, now: this.clock(), gen: o.gen, need: this.need};
    }
    settle() { const b = this.ball; if (b.state === 'thrown' && this.clock() >= b.end) Object.assign(b, {state: 'rest', rest: b.back}); return b; }
    knows(uid) { return !!uid && uid !== 'nobody'; }
    snapshot(uid, session) { return this.snap(this.member(uid, session)); }
    snap(seat) {
      const o = seat === 'her' ? 'alec' : 'her', p = this.people[seat], q = this.people[o], {past, ...ball} = this.settle();
      return JSON.parse(JSON.stringify({schema: SCHEMA, rev: this.rev, now: this.clock(), key: this.key, open: this.open, order: ORDER, motif: this.motif,
        me: {seat, name: p.name, look: p.look, seen: p.seen, gen: p.gen}, other: {seat: o, name: q.name, look: q.look, gen: q.gen},
        beds: this.beds, basket: this.basket, ball, site: this.site, fix: this.fix, marks: this.marks, cast: this.casts[seat] || null, guide: this.guide, pieces: this.pieces, boxes: this.boxes, works: this.works, tank: this.tank, post: this.letters(seat), album: this.album(), pups: {carrot: this.carrot, throws: this.throws, row: this.goes ? {n: this.goes.n, t: this.goes.t} : null}, habits: {fond: this.fond, hello: this.hellos[seat]}, nook: this.nook, sights: this.sights, events: this.events.slice(-40)}));
    }
    bump() { this.rev++; this.dirty = true; }
    note(seat, kind, subject, data = {}, at = null) {
      if (this.fail === 'event') throw oops('broken');
      this.bump(); this.events.push({rev: this.rev, seat, kind, subject, data, at, t: this.clock()});
    }
    nearest(p, min = 0) { let best = null, bd = 1e9; this.patches.forEach((q, i) => { if (!q) return; const d = far(p, q); if (d >= min && d < bd) { bd = d; best = i; } }); return best; }

    // one tap: all of it or none of it, once however often it's sent
    submit(uid, session, a) {
      const seat = this.member(uid, session);
      if (!a || typeof a.kind !== 'string' || !KEYS[a.kind] || Object.keys(a).some(k => k !== 'kind' && k !== 'actionId' && !KEYS[a.kind].includes(k))) throw oops('bad_request');
      if (['throw', 'recall'].includes(a.kind)) return {result: this['do_' + a.kind](seat, a), snapshot: this.snap(seat)};
      if (typeof a.actionId !== 'string' || !/^[0-9a-zA-Z-]{8,64}$/.test(a.actionId)) throw oops('bad_request');
      const id = uid + a.actionId, said = JSON.stringify(a), had = this.actions.get(id);
      if (had) { if (had.said !== said) throw oops('reused'); return {result: had.result, again: true, snapshot: this.snap(seat)}; }
      const back = JSON.stringify({rev: this.rev, beds: this.beds, basket: this.basket, events: this.events, site: this.site, fix: this.fix, marks: this.marks, casts: this.casts, catches: this.catches, guide: this.guide, motif: this.motif, pieces: this.pieces, boxes: this.boxes, works: this.works, tank: this.tank, mail: this.mail, keeps: this.keeps, records: this.records, carrot: this.carrot, fond: this.fond, hellos: this.hellos, nook: this.nook, sights: this.sights});
      let result; this.dirty = false;
      try { result = this['do_' + a.kind](seat, a); } catch (e) { Object.assign(this, JSON.parse(back)); throw e; }
      this.actions.set(id, {said, result});
      if (this.dirty) this.tell({kind: 'rev', rev: this.rev}, session);
      return {result, snapshot: this.snap(seat)};
    }
    receipt(uid, session, actionId) { this.member(uid, session); const h = this.actions.get(uid + actionId); return h ? {result: h.result} : null; }
    ack(uid, session, rev) { const p = this.people[this.member(uid, session)]; p.seen = Math.max(p.seen, Math.min(rev, this.rev)); return p.seen; }

    // ---- the garden
    add(item, n) { this.basket[item] = (this.basket[item] || 0) + n; }
    ripe(b) { return !!b.crop && b.at !== null && this.clock() >= b.at + b.left * 1000; }
    do_harvest(seat, a) {
      const b = this.beds[a.bedId];
      if (!b) throw oops('bad_request');
      if (!b.id || b.id !== a.plantingId) return {ok: false, code: 'picked'};
      if (!this.ripe(b)) return {ok: false, code: 'not_ripe'};
      const n = GROW[b.crop][1], s = 1 + (this.rand() < .5 ? 1 : 0), got = {[b.crop]: n, ['seed_' + b.crop]: s}, crop = b.crop, by = b.by;
      this.add(crop, n); this.add('seed_' + crop, s);
      Object.assign(b, {v: b.v + 1, id: null, crop: null, left: 0, at: null, by: null, wet: null});
      this.note(seat, 'harvest', crop, {bed: b.b, n, planted: by});
      return {ok: true, got, bed: b.b};
    }
    do_plant(seat, a) {
      const b = this.beds[a.bedId], s = 'seed_' + a.crop;
      if (!b || !GROW[a.crop]) throw oops('bad_request');
      if (ORDER.indexOf(b.b) >= this.open) return {ok: false, code: 'closed'};
      if (PLANS.warm.includes(a.crop) && b.b < PLANS.first) return {ok: false, code: 'cold'};
      if (b.id) return {ok: false, code: 'taken_bed'};
      if (!(this.basket[s] > 0)) return {ok: false, code: 'no_seeds'};
      this.basket[s]--;
      Object.assign(b, {v: b.v + 1, id: uuid(), crop: a.crop, left: GROW[a.crop][0], at: null, by: seat, wet: null});
      this.note(seat, 'plant', a.crop, {bed: b.b});
      return {ok: true, bed: b.b, plantingId: b.id};
    }
    do_water(seat, a) {
      const b = this.beds[a.bedId];
      if (!b) throw oops('bad_request');
      if (!b.id || b.id !== a.plantingId) return {ok: false, code: 'picked'};
      if (b.at !== null) return {ok: false, code: 'wet'};
      Object.assign(b, {v: b.v + 1, at: this.clock(), wet: seat});
      this.note(seat, 'water', b.crop, {bed: b.b, planted: b.by});
      return {ok: true, bed: b.b};
    }
    // ---- the fishing spot
    do_fund(seat) {
      if (this.site.state !== 'unbuilt') return {ok: false, code: 'have_it'};
      if (Object.entries(COST).some(([k, n]) => !(this.basket[k] >= n))) return {ok: false, code: 'short'};
      for (const [k, n] of Object.entries(COST)) this.basket[k] -= n;
      Object.assign(this.site, {state: 'ready', v: this.site.v + 1, paid: seat});
      this.note(seat, 'fund', 'spot', {}, [673, 530]);
      return {ok: true};
    }
    do_unpack(seat) {
      if (this.site.state !== 'ready') return {ok: false, code: this.site.state};
      Object.assign(this.site, {state: 'built', v: this.site.v + 1, built: seat});
      this.fix = {cushion: {c: STYLES.cushion[0], v: 1, by: null}, glow: {c: STYLES.glow[0], v: 1, by: null}};
      this.records.spot = {n: 1, t: this.clock(), data: {her: [seat, this.site.paid].includes('her'), alec: [seat, this.site.paid].includes('alec')}};
      this.note(seat, 'build', 'spot', {paid: this.site.paid}, [673, 530]);
      return {ok: true};
    }
    do_decorate(seat, a) {
      const f = this.fix[a.slot];
      if (!STYLES[a.slot] || !STYLES[a.slot].includes(a.choice)) throw oops('bad_request');
      if (!f) return {ok: false, code: 'unbuilt'};
      if (!Number.isInteger(a.v)) throw oops('bad_request');
      if (f.v !== a.v) return {ok: false, code: 'changed', now: f.c, by: f.by};
      if (f.c === a.choice) return {ok: true, same: true};
      Object.assign(f, {c: a.choice, v: f.v + 1, by: seat});
      this.note(seat, 'decorate', a.slot, {choice: a.choice}, [673, 530]);
      return {ok: true};
    }
    // ---- fishing
    do_mark(seat, a) {
      if (!RIPPLES[a.spot]) throw oops('bad_request');
      if (this.site.state !== 'built') return {ok: false, code: 'unbuilt'};
      this.marks[seat] = {id: uuid(), spot: a.spot}; this.bump();
      return {ok: true, id: this.marks[seat].id};
    }
    do_unmark(seat) { if (this.marks[seat]) { delete this.marks[seat]; this.bump(); } return {ok: true}; }
    do_cast(seat, a) {
      if (this.site.state !== 'built') return {ok: false, code: 'unbuilt'};
      if (![0, 1].includes(a.rod) || !Array.isArray(a.at) || a.at.length !== 2 || far(a.at.map(Number), [685, 470]) > 75 || (a.spot && (a.markId || !RIPPLES[a.spot]))) throw oops('bad_request');
      const o = seat === 'her' ? 'alec' : 'her', mine = this.marks[seat], theirs = this.marks[o], p = this.people[o];
      let species = null, helper = null;
      if (a.spot) { species = RIPPLES[a.spot]; if (mine && mine.spot === a.spot) delete this.marks[seat]; }
      if (a.markId) {
        if (mine && mine.id === a.markId) { species = RIPPLES[mine.spot]; delete this.marks[seat]; }
        else if (theirs && theirs.id === a.markId && p.session && this.clock() - p.last < 60000) { species = RIPPLES[theirs.spot]; helper = o; delete this.marks[o]; }
        else return {ok: false, code: 'gone'};
      }
      const all = Object.keys(SPECIES);
      species = species || all[Math.floor(this.rand() * all.length)];
      const [x, y] = SPECIES[species], size = Math.round(x + (y - x) * (this.rand() + this.rand()) / 2);
      this.casts[seat] = {id: uuid(), species, helper, size, rod: a.rod, at: a.at.map(Number)}; this.bump();
      return {ok: true, cast: this.casts[seat]};
    }
    do_drop(seat, a) { const c = this.casts[seat]; if (c && c.id === a.castId) { delete this.casts[seat]; this.bump(); } return {ok: true}; }
    do_land(seat, a) {
      const c = this.casts[seat];
      if (!c || c.id !== a.castId) return {ok: false, code: 'gone'};
      delete this.casts[seat];
      this.catches.push({...c, seat, t: this.clock()});
      const had = this.guide[c.species], first = !had;
      this.guide[c.species] = had ? {...had, n: had.n + 1, big: Math.max(had.big, c.size)} : {by: seat, spot: c.helper, t: this.clock(), n: 1, big: c.size};
      const all = !this.motif && Object.keys(SPECIES).every(k => this.guide[k]);
      if (all) this.motif = this.clock();
      this.note(seat, 'catch', c.species, {size: c.size, helper: c.helper, first, all}, [673, 530]);
      return {ok: true, species: c.species, size: c.size, helper: c.helper, first, all};
    }
    // ---- the farmhouse
    more(seat, kind) { const n = this.pieces.reduce((a, p) => Math.max(a, p.n), 0) + 1; this.pieces.push({n, kind, v: 1, room: null, x: null, y: null, f: false, m: null, by: seat, t: this.clock()}); return n; }
    // an evening of moving things round is one thing to be told about, not forty
    tidied(seat, kind, how) {
      const o = this.people[seat === 'her' ? 'alec' : 'her'], i = this.events.findIndex(e => e.kind === 'room' && e.seat === seat && e.t > this.clock() - 3600e3 && e.rev > o.seen), was = i < 0 ? 0 : this.events.splice(i, 1)[0].data.n;
      this.note(seat, 'room', kind, {n: was + 1, how});
    }
    piece(a) { const p = this.pieces.find(p => p.n === whole(a.n)); if (!p) throw oops('bad_request'); return p; }
    do_unbox(seat, a) {
      const b = whole(a.box);
      if (!ROOMS.packed[b]) throw oops('bad_request');
      if (this.boxes[b]) return {ok: false, code: 'empty'};
      this.boxes[b] = seat;
      const got = [...ROOMS.packed[b]].sort().map(kind => ({n: this.more(seat, kind), kind}));
      this.note(seat, 'unbox', 'box', {box: b});
      return {ok: true, got};
    }
    do_place(seat, a) {
      const x = whole(a.x), y = whole(a.y), m = a.m === undefined ? null : a.m;
      if (typeof a.f !== 'boolean' || (m !== null && typeof m !== 'string') || !Object.hasOwn(ROOMS.rooms, a.room)) throw oops('bad_request');
      const p = this.piece(a);
      if (p.v !== whole(a.v)) return {ok: false, code: 'moved', by: p.by};
      if (p.room === a.room && p.x === x && p.y === y && p.m === m && p.f === a.f) return {ok: true, same: true};
      const no = FITS.fits(FITS.plan(a.room, Object.keys(this.boxes).map(Number), this.pieces, p.n), p.kind, {x, y, m});
      if (no) return {ok: false, code: no};
      const out = p.room === null;
      Object.assign(p, {v: p.v + 1, room: a.room, x, y, f: a.f, m, by: seat, t: this.clock()});
      this.tidied(seat, p.kind, out ? 'out' : 'moved');
      return {ok: true};
    }
    do_stow(seat, a) {
      const p = this.piece(a);
      if (p.v !== whole(a.v)) return {ok: false, code: 'moved', by: p.by};
      if (p.room === null) return {ok: true, same: true};
      Object.assign(p, {v: p.v + 1, room: null, x: null, y: null, f: false, m: null, by: seat, t: this.clock()});
      this.tidied(seat, p.kind, 'away');
      return {ok: true};
    }
    do_swap(seat, a) {
      const d = Object.hasOwn(ROOMS.kinds, a.what) && ROOMS.kinds[a.what];
      if (!d || !d.cost) throw oops('bad_request');
      if (this.pieces.length >= ROOMS.all || this.pieces.filter(p => p.kind === a.what).length >= ROOMS.most) return {ok: false, code: 'enough'};
      if (Object.entries(d.cost).some(([k, n]) => !(this.basket[k] >= n))) return {ok: false, code: 'short'};
      for (const [k, n] of Object.entries(d.cost)) this.basket[k] -= n;
      const n = this.more(seat, a.what);
      this.note(seat, 'swap', a.what, {n});
      return {ok: true, n};
    }
    // ---- the workshop: a part's brought, then it's put up, by either of them or both
    part(a) { const l = Object.hasOwn(PLANS.works, a.what) && PLANS.works[a.what], n = whole(a.part); if (!l || !l[n - 1]) throw oops('bad_request'); return [l[n - 1], n, this.works[a.what] || []]; }
    do_bring(seat, a) {
      const [d, n, got] = this.part(a);
      if (got[n - 1]) return {ok: false, code: 'have_it'};
      if (n > 1 && !(got[n - 2] && got[n - 2].done)) return {ok: false, code: 'not_yet'};
      if (Object.entries(d.cost).some(([k, n]) => !(this.basket[k] >= n))) return {ok: false, code: 'short'};
      for (const [k, n] of Object.entries(d.cost)) this.basket[k] -= n;
      this.works[a.what] = [...got, {by: seat, her: 0, alec: 0, done: null}];
      this.note(seat, 'bring', a.what, {part: n});
      return {ok: true};
    }
    do_knock(seat, a) {
      const [, n, got] = this.part(a), w = got[n - 1];
      if (!w) return {ok: false, code: 'not_yet'};
      if (w.done) return {ok: false, code: 'up'};
      w[seat]++;
      const left = PLANS.knocks - w.her - w.alec;
      if (left > 0) { this.bump(); return {ok: true, left}; }
      w.done = this.clock();
      if (n === 3 && a.what === 'greenhouse') {
        for (let i = 0; i < PLANS.beds.length; i++) this.beds.push({b: PLANS.first + i, v: 1, id: null, crop: null, left: 0, at: null, by: null, wet: null});
        for (const [k, n] of Object.entries(PLANS.seeds)) this.add(k, n);
      }
      if (n === 3 && a.what === 'aquarium') {
        const met = Object.keys(this.guide).sort((x, y) => this.guide[x].t - this.guide[y].t || (x < y ? -1 : 1));
        for (let i = 0; i < PLANS.fish; i++) this.tank['fish' + (i + 1)] = {c: met[i] || 'none', v: 1, by: null};
        for (const b of PLANS.bits) this.tank[b] = {c: b === 'kelp' ? 'in' : 'out', v: 1, by: null};
      }
      this.note(seat, 'raise', a.what, {part: n, both: w.her > 0 && w.alec > 0, brought: w.by});
      return {ok: true, left: 0};
    }
    do_tank(seat, a) {
      const v = whole(a.v), fish = /^fish[1-5]$/.test(a.slot);
      if (!fish && !PLANS.bits.includes(a.slot)) throw oops('bad_request');
      const f = this.tank[a.slot];
      if (!f) return {ok: false, code: 'not_yet'};
      if (!(fish ? a.choice === 'none' || Object.hasOwn(this.guide, a.choice) : ['in', 'out'].includes(a.choice))) throw oops('bad_request');
      if (f.v !== v) return {ok: false, code: 'changed', now: f.c, by: f.by};
      if (f.c === a.choice) return {ok: true, same: true};
      const was = f.c; Object.assign(f, {c: a.choice, v: f.v + 1, by: seat});
      const o = this.people[seat === 'her' ? 'alec' : 'her'], i = this.events.findIndex(e => e.kind === 'tank' && e.seat === seat && e.t > this.clock() - 3600e3 && e.rev > o.seen), n = i < 0 ? 0 : this.events.splice(i, 1)[0].data.n;
      this.note(seat, 'tank', !fish ? a.slot : a.choice === 'none' ? was : a.choice, {n: n + 1, out: ['none', 'out'].includes(a.choice)});
      return {ok: true};
    }
    // ---- the mailbox: from one of them to the other. What it is, and what it says, is nobody else's till it's open
    letters(seat) {
      const kept = new Set(this.mail.filter(x => x.opened).sort((a, b) => b.opened - a.opened || b.t - a.t || (a.id < b.id ? -1 : 1)).slice(0, PLANS.kept));
      return this.mail.filter(x => !x.opened || kept.has(x)).sort((a, b) => b.t - a.t || (a.id < b.id ? -1 : 1))
        .map(({what, words, ...x}) => ({...x, gift: what !== 'note', ...(x.by === seat || x.opened ? {what, words} : {})}));
    }
    letter(a, by) { if (typeof a.id !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(a.id)) throw oops('bad_request'); return this.mail.find(x => x.id === a.id && x.by === by); }
    do_post(seat, a) {
      const cost = typeof a.what === 'string' && Object.hasOwn(PLANS.gifts, a.what) && PLANS.gifts[a.what], w = a.words;
      if (!cost || typeof w !== 'string' || w !== w.trim() || /[\x00-\x1f\x7f]/.test(w) || [...w].length > PLANS.words) throw oops('bad_request');
      if (a.what === 'note' && !w) return {ok: false, code: 'empty'};
      if (this.mail.filter(x => x.by === seat && !x.opened).length >= PLANS.waiting) return {ok: false, code: 'full'};
      if (Object.entries(cost).some(([k, n]) => !(this.basket[k] >= n))) return {ok: false, code: 'short'};
      for (const [k, n] of Object.entries(cost)) this.basket[k] -= n;
      const id = uuid(); this.mail.push({id, by: seat, what: a.what, words: w, t: this.clock(), opened: null, heart: null});
      this.note(seat, 'post', a.what === 'note' ? 'note' : 'gift', {id});
      return {ok: true, id};
    }
    do_unpost(seat, a) {
      const x = this.letter(a, seat);
      if (!x) return {ok: false, code: 'gone'};
      if (x.opened) return {ok: false, code: 'opened'};
      for (const [k, n] of Object.entries(PLANS.gifts[x.what])) this.add(k, n);
      this.mail = this.mail.filter(l => l !== x); this.events = this.events.filter(e => !(e.kind === 'post' && e.data.id === x.id)); this.bump();
      return {ok: true};
    }
    do_open(seat, a) {
      const x = this.letter(a, seat === 'her' ? 'alec' : 'her');
      if (!x) return {ok: false, code: 'gone'};
      if (x.opened) return {ok: true, same: true};
      x.opened = this.clock(); this.bump();
      return {ok: true};
    }
    do_heart(seat, a) {
      const x = this.letter(a, seat === 'her' ? 'alec' : 'her');
      if (!x) return {ok: false, code: 'gone'};
      if (!x.opened) return {ok: false, code: 'shut'};
      if (x.heart) return {ok: true, same: true};
      x.heart = this.clock(); this.note(seat, 'heart', x.what, {id: x.id});
      return {ok: true};
    }
    // ---- the album: pictures of what's really happened. Which there are to choose from is worked out from what's known already
    fetched(b) {
      const t = this.clock(), on = this.goes && this.goes.t > t - PLANS.rest * 1000, g = this.goes = {...(on ? this.goes : {n: 0, her: 0, alec: 0}), t}, d = Math.round(far(b.hand, b.land)), best = (k, n, data) => { if (!this.records[k] || this.records[k].n < n) this.records[k] = {n, t, data}; };
      g.n++; g[b.from]++; this.throws++;
      if (g.n >= PLANS.row) best('row', g.n, {n: g.n, her: g.her, alec: g.alec, at: b.back});
      if (d >= PLANS.long) best('far', d, {n: d, from: b.from, to: b.to, at: b.land});
    }
    moments() {
      const l = [], had = new Map();
      for (const c of this.catches) { const h = had.get(c.species); if (!h) had.set(c.species, {a: c, b: c}); else if (c.size > h.b.size) h.b = c; }
      const add = (what, c) => l.push({what, t: c.t, data: {species: c.species, size: c.size, seat: c.seat, helper: c.helper || null}});
      for (const [k, {a, b}] of had) { add('first:' + k, a); if (b !== a) add('big:' + k, b); }
      for (const [k, r] of Object.entries(this.records)) l.push({what: k === 'spot' ? 'built:spot' : k, t: r.t, data: r.data});
      for (const [k, w] of Object.entries(this.works)) if (w[2] && w[2].done) l.push({what: 'built:' + k, t: w[2].done, data: {her: w.some(p => p.her > 0), alec: w.some(p => p.alec > 0)}});
      return l.sort((a, b) => b.t - a.t || (a.what < b.what ? -1 : 1));
    }
    album() { return {moments: this.moments(), keeps: [...this.keeps].sort((a, b) => b.kept - a.kept || b.n - a.n)}; }
    do_keep(seat, a) {
      if (typeof a.what !== 'string' || !PLANS.frames.includes(a.frame)) throw oops('bad_request');
      let x, had;
      if (a.what === 'room') {
        const l = this.pieces.filter(p => p.room === 'cabin' && p.kind !== 'picture'), p = [...l].sort((a, b) => b.t - a.t || b.n - a.n)[0];
        if (l.length < PLANS.bare) return {ok: false, code: 'bare'};
        x = {what: 'room', t: this.clock(), data: {at: [p.x, p.y], pieces: l.filter(q => Math.abs(q.x - p.x) < 140 && Math.abs(q.y - p.y) < 130).map(({n, kind, x, y, f, m}) => ({n, kind, x, y, f, m}))}};
        had = this.keeps.find(k => k.what === 'room' && JSON.stringify(k.data) === JSON.stringify(x.data));
      } else {
        x = this.moments().find(q => q.what === a.what);
        if (!x) return {ok: false, code: 'gone'};
        had = this.keeps.find(k => k.what === x.what && k.t === x.t);
      }
      if (had) return {ok: false, code: 'already', n: had.n};
      if (this.keeps.length >= PLANS.pictures) return {ok: false, code: 'enough'};
      const n = this.more(seat, 'picture');
      this.keeps.push({n, ...JSON.parse(JSON.stringify(x)), frame: a.frame, by: seat, kept: this.clock()});
      this.note(seat, 'keep', x.what, {n});
      return {ok: true, n};
    }
    framed(a) { const n = whole(a.n), p = this.pieces.find(p => p.n === n); whole(a.v); if (p && p.kind !== 'picture') throw oops('bad_request'); return p; }
    do_reframe(seat, a) {
      if (!PLANS.frames.includes(a.frame)) throw oops('bad_request');
      const p = this.framed(a), k = p && this.keeps.find(k => k.n === p.n);
      if (!p) return {ok: false, code: 'gone'};
      if (p.v !== a.v) return {ok: false, code: 'moved', by: p.by};
      if (k.frame === a.frame) return {ok: true, same: true};
      k.frame = a.frame; p.v++; p.by = seat; this.bump();
      return {ok: true};
    }
    do_unkeep(seat, a) {
      const p = this.framed(a);
      if (!p) return {ok: false, code: 'gone'};
      if (p.v !== a.v) return {ok: false, code: 'moved', by: p.by};
      this.pieces = this.pieces.filter(q => q !== p); this.keeps = this.keeps.filter(k => k.n !== p.n); this.events = this.events.filter(e => !(e.kind === 'keep' && e.data.n === p.n)); this.bump();
      return {ok: true};
    }
    // ---- Pika's carrot: with her, or hidden by one of them (or by her, if she's asked)
    do_hide(seat, a) {
      const c = this.carrot, busy = () => c.id && {ok: false, code: 'busy', by: c.by}; let p, by = seat;
      if (a.at === null) {
        if (busy()) return busy();
        const l = this.patches.filter(q => q && far(q, BED) >= 130 && far(q, BED) <= 340 && (!c.at || far(q, c.at) > 90)); p = l[Math.floor(this.rand() * l.length)]; by = 'pika';
      } else {
        if (!spot(a.at)) throw oops('bad_request');
        if (busy()) return busy();
        const me = a.at.map(Math.round); p = this.patches[this.nearest(me)];
        if (far(p, me) > 24) return {ok: false, code: 'not_here'};
        if (far(p, BED) < 90) return {ok: false, code: 'near'};
      }
      Object.assign(c, {id: uuid(), at: [p[0], p[1]], by, t: this.clock()}); this.events = this.events.filter(e => !['hide', 'find'].includes(e.kind));
      if (by === 'pika') this.bump(); else this.note(seat, 'hide', 'carrot', {id: c.id});
      return {ok: true, id: c.id, at: c.at, by};
    }
    do_find(seat, a) {
      const c = this.carrot, id = c.id;
      if (!spot(a.at) || !/^[0-9a-f-]{36}$/.test(a.id)) throw oops('bad_request');
      if (!id || id !== a.id) return {ok: false, code: 'found'};
      if (far(a.at.map(Math.round), c.at) > 40) return {ok: false, code: 'cold'};
      const own = c.by === seat; Object.assign(c, {id: null, t: this.clock(), games: c.games + (own ? 0 : 1)}); this.events = this.events.filter(e => e.kind !== 'hide');
      if (own || c.by === 'pika') this.bump(); else this.note(seat, 'find', 'carrot', {id});
      return {ok: true, own};
    }
    // ---- a pat: where they like to be goes by both, and how they say hello by whoever's it is
    do_pat(seat, a) {
      if (typeof a.pet !== 'string' || !Object.hasOwn(PLANS.haunts, a.pet) || !PLANS.haunts[a.pet].includes(a.place)) throw oops('bad_request');
      const t = this.clock(), more = (o, k, mins) => { const x = o[k]; if (x && (x.t >= t - mins * 60e3 || x.n > 98)) return null; o[k] = {n: (x ? x.n : 0) + 1, t}; return o[k].n; };
      const fond = more(this.fond[a.pet] = this.fond[a.pet] || {}, a.place, PLANS.settle), hello = more(this.hellos[seat], a.pet, PLANS.greet);
      if (fond !== null || hello !== null) this.bump();
      return {ok: true, fond, hello};
    }
    // ---- the quiet corner
    spend(cost) {
      if (Object.entries(cost).some(([k, n]) => !(this.basket[k] >= n))) return false;
      for (const [k, n] of Object.entries(cost)) this.basket[k] -= n;
      return true;
    }
    visitor() {                                                             // whoever likes most of what's here; one they've not met is likelier, and a rarer one when all three are to its taste
      const N = this.nook, l = ['plants', 'shelter', 'food'].map(s => PLANS.nook[s][N[s]][0]), n = l.filter(w => w === 'rabbit').length, who = n > 1 ? 'rabbit' : 'hedgehog', suits = n === 3 || n === 0, L = PLANS.looks[who];
      const met = (sort, what) => this.sights.some(s => s.who === who && s.sort === sort && s.what === what), pick = o => o.map(([k, w]) => [k, this.rand() ** (1 / w)]).sort((a, b) => b[1] - a[1])[0][0];
      Object.assign(N.visit, {who, coat: pick([...L.coat.map(c => [c, met('coat', c) ? 2 : 4]), ...L.rare.map(c => [c, !suits ? .4 : met('coat', c) ? 1.5 : 3])]), trait: pick(L.trait.map(k => [k, met('trait', k) ? 1 : 2]))});
    }
    nookOver() { const v = this.nook.visit, t = v && Math.min(v.her || 1e15, v.alec || 1e15); return !v || t <= this.clock() - PLANS.stays * 1e3; }
    do_nook(seat, a) {
      const v = whole(a.v), l = ['plants', 'shelter'].includes(a.slot) && typeof a.choice === 'string' && Object.hasOwn(PLANS.nook[a.slot], a.choice) && PLANS.nook[a.slot][a.choice], N = this.nook, vk = a.slot === 'plants' ? 'pv' : 'sv';
      if (!l) throw oops('bad_request');
      if (N[vk] !== v) return {ok: false, code: 'changed'};
      if (N[a.slot] === a.choice) return {ok: true, same: true};
      const fresh = !N.has.includes(a.choice);
      if (fresh) { if (!this.spend(l[1])) return {ok: false, code: 'short'}; N.has.push(a.choice); }
      N[a.slot] = a.choice; N[vk]++;
      if (N.visit && N.visit.comes > this.clock()) this.visitor();
      this.note(seat, 'nook', a.choice, {fresh});
      return {ok: true};
    }
    do_feed(seat, a) {
      const l = typeof a.what === 'string' && Object.hasOwn(PLANS.nook.food, a.what) && PLANS.nook.food[a.what], N = this.nook, [lo, hi] = PLANS.wait;
      if (!l) throw oops('bad_request');
      if (!N.plants || !N.shelter) return {ok: false, code: 'not_yet'};
      if (!this.nookOver()) return {ok: false, code: 'have_it'};
      if (!this.spend(l[1])) return {ok: false, code: 'short'};
      N.food = a.what; N.visit = {id: uuid(), comes: this.clock() + 1e3 * (this.sights.length ? lo + (hi - lo) * this.rand() : PLANS.soon), her: null, alec: null}; this.visitor();
      this.note(seat, 'feed', a.what);
      return {ok: true};
    }
    do_spot(seat, a) {
      if (typeof a.id !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(a.id)) throw oops('bad_request');
      const v = this.nook.visit, t = this.clock();
      if (!v || v.id !== a.id || this.nookOver()) return {ok: false, code: 'gone'};
      if (v.comes > t) return {ok: false, code: 'early'};
      if (v[seat]) return {ok: true, same: true};
      const first = !v.her && !v.alec, got = {}; v[seat] = t;
      for (const sort of ['coat', 'trait']) { let s = this.sights.find(s => s.who === v.who && s.sort === sort && s.what === v[sort]); got[sort] = !s; if (!s) this.sights.push(s = {who: v.who, sort, what: v[sort], her: null, alec: null}); s[seat] = s[seat] || t; }
      if (first) this.note(seat, 'spot', v.who, {coat: v.coat, trait: v.trait, fresh: got.coat}); else this.bump();
      return {ok: true, ...got};
    }
    // ---- Yuuki's ball: a moment, not part of the ranch's story, so it never shows in what's been going on
    aim(seat, a, kind) {
      const b = this.settle(), had = b.past.find(p => p.id === a.id);
      if (!a.id || !spot(a.me)) throw oops('bad_request');
      if (had) return {ok: true, again: true, ball: had};
      if (b.state === 'thrown' || a.v !== b.v) return {ok: false, code: 'busy'};
      if (kind === 'throw' && far(a.me, b.rest) > 60) return {ok: false, code: 'far'};
      const o = seat === 'her' ? 'alec' : 'her', to = kind === 'throw' && a.to === 'other' && spot(a.them) && this.people[o].session && far(a.me, a.them) < 260 ? o : seat;
      const back = this.nearest(to === seat ? a.me : a.them, 11), P = this.patches[back];
      const lands = P[2].map(i => this.patches[i]).map(q => [q[0], q[1], far(q, b.rest)]), good = lands.filter(q => q[2] > 34 && q[2] < 150);
      const land = good.length ? good[Math.floor(this.rand() * good.length)] : lands.sort((x, y) => x[2] - y[2])[0];
      const hand = kind === 'throw' ? a.me : b.rest, L = kind === 'throw' ? [land[0], land[1]] : b.rest;
      const run = kind === 'throw' ? far(b.rest, L) / 105 + .35 + far(hand, L) / 260 : .3, home = far(L, P) / 62;
      const secs = Math.min(14, 1.2 + run * 1.15 + home * 1.15), t = this.clock();
      Object.assign(b, {v: b.v + 1, state: 'thrown', kind, id: a.id, from: seat, to, hand, was: b.rest, land: L, back: [P[0], P[1]], start: t, end: t + Math.round(secs * 1000)});
      if (kind === 'throw') this.fetched(b);
      const {past, ...said} = b; b.past = [...past, JSON.parse(JSON.stringify(said))].slice(-5);
      this.tell({kind: 'ball', ball: JSON.parse(JSON.stringify(said)), now: t});
      return {ok: true, ball: said};
    }
    do_throw(seat, a) { return this.aim(seat, a, 'throw'); }
    do_recall(seat, a) { return this.aim(seat, a, 'recall'); }
  }

  // the practice ranch, as it's kept between one look and the next: everything but who's listening and which taps have been answered
  const HELD = ['rev', 'open', 'motif', 'beds', 'basket', 'events', 'site', 'fix', 'pieces', 'boxes', 'works', 'tank', 'mail', 'keeps', 'records', 'goes', 'carrot', 'throws', 'fond', 'hellos', 'nook', 'sights', 'marks', 'casts', 'catches', 'guide', 'ball', 'skip'];
  const held = w => JSON.stringify({...Object.fromEntries(HELD.map(k => [k, w[k]])), seen: Object.fromEntries(Object.keys(w.people).map(s => [s, w.people[s].seen]))});
  function wake(w, was) {
    if (!was || !(was.rev > 1) || !Array.isArray(was.beds)) return w;
    for (const k of HELD) if (was[k] !== undefined && was[k] !== null) w[k] = was[k];
    for (const s in w.people) w.people[s].seen = (was.seen || {})[s] || 1;
    return w;
  }

  // ---------------------------------------------------------------- the phone's end of it: what real.js gives, over a bridge or straight to a ranch in this page
  function fakeNet(config) {
    let world = null, uid = null, session = null, key = null, heard = {};
    const say = (k, ...a) => { if (heard[k]) heard[k](...a); };
    const bridge = window.ebBridge;                                         // (a test's: async (what, args) → {value} or {code})
    const ask = async (what, ...args) => {
      if (bridge) { const r = await bridge(what, args); if (r && r.code) throw oops(r.code); return r && r.value; }
      if (!world) {
        const patches = await (await fetch('coop/patches.json')).json(), ahead = {ms: 0};
        world = E.fakeWorld = new FakeWorld({patches, now: () => Date.now() + ahead.ms}); Object.defineProperty(world, 'skip', {get: () => ahead.ms, set: ms => { ahead.ms = ms; }});
        try { wake(world, E.keep.get('practice')); } catch (e) { /* from an older look round: a new one, then */ }
      }
      const got = world[what](...args);
      if (what === 'submit' || what === 'ack' || what === 'leave') E.keep.set('practice', JSON.parse(held(world)));
      return got;
    };
    window.ebHear = (k, m, seat) => {                                       // what comes the other way
      if (k === 'news') { if (m.key === key) say('news', m); } else say(k, m, seat);
    };
    const E = window.EBShared;
    uid = config.fakeUser || E.keep.get('fake.user') || (bridge ? null : 'alec');
    // looking round alone: as either of them, and with the clock pushed on (game/coop/book.js has the buttons)
    if (!bridge) E.practice = {
      be(who) { E.keep.set('fake.user', who); location.reload(); },
      later(ms) { world.skip += ms; world.bump(); E.keep.set('practice', JSON.parse(held(world))); return E.parts.world.refresh(); },
      again() { E.keep.set('practice', null); location.reload(); },
    };
    return {
      kind: 'fake',
      async who() { return uid; },
      async signIn(name) { if (bridge && !await ask('knows', name)) throw oops('wrong'); uid = name; E.keep.set('fake.user', uid); return uid; },
      async signOut() { uid = null; E.keep.set('fake.user', null); },
      async join(client) {
        const got = await ask('join', uid, client);
        session = got.session; key = got.key;
        if (bridge) await bridge('listen', [uid, session]); else world.ears.set(session, m => window.ebHear('news', m));
        say('status', 'live');
        return got;
      },
      listen(k) { key = k; },
      snapshot: () => ask('snapshot', uid, session), check: () => ask('check', uid, session), receipt: id => ask('receipt', uid, session, id), ack: rev => ask('ack', uid, session, rev),
      submit: a => ask('submit', uid, session, a),
      sendPose(p) { if (bridge) bridge('pose', [session, key, p]).catch(() => {}); }, sendNote(n) { if (bridge) bridge('note', [session, key, n]).catch(() => {}); },
      async quit() { session = null; },
      async leave() { const s = session; session = null; if (s) await ask('leave', uid, s).catch(() => {}); },
      on(k, f) { heard[k] = f; },
      pause() {}, async resume() { say('status', 'live'); },
      count: () => ({channels: session ? 3 : 0, listeners: Object.keys(heard).length}),
    };
  }
  if (typeof module !== 'undefined') module.exports = {FakeWorld, GROW, SPECIES, STYLES, ORDER};
  if (typeof window !== 'undefined' && window.EBShared) window.EBShared.fakeNet = fakeNet;
})();
