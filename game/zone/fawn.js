'use strict';
// The fawn: hide-and-seek in the Misty Reeds at Lakeside, the one rescue with
// nothing to cook. Its hoofprints go into the thick reed beds by the marsh
// pools. Tap them and it peeks at you over the reeds, and ducks: it thinks it's
// a game. Watch for its ears flicking up over a clump and tap that one: it
// springs out and bounds off into another. Each round it gets sneakier: it
// creeps from clump to clump under cover (watch the rustle go), and the wind
// shakes the others. A wrong clump is just a frog, or a dragonfly. Lose it and
// Pika (or Yuuki, if Pika's at home) trots over and sniffs at the right one.
// Find it three times and it comes out to her on wobbly legs, to go home.
// At the ranch it lives in the straw shelter, curls up there at night, and at
// two hearts leaves wildflowers by it each morning; at three, now and then a
// four-leaf clover. Loaded after pack.js; shares the page's globals.

// ------------------------------------------------------------------ the art: a sheet of its own (tools/art/world/fawn.py)
const FW = {img: null, rects: null, sheet: -1};
Promise.all([loadImage('wild/fawn.png'), fetch('wild/fawn.json').then(r => r.json())])
  .then(([i, j]) => { FW.img = i; FW.rects = j; FW.sheet = SHEETS.push(i) - 1; fawnInit(); })
  .catch(e => console.error(e));
// its sprites, in a zone's own list, once the sheet's in
function fawnArt(zone) {
  if (!FW.rects) return false;
  if (!zone.sprites.fawn_open) for (const [n, r] of Object.entries(FW.rects)) zone.sprites[n] = r.concat(FW.sheet);
  return true;
}
// the reed beds round the marsh pools: [the middle, the base]
const FAWN_BEDS = [[300, 297], [318, 270], [336, 238], [368, 268], [364, 309]];
// at the ranch: by day beside its straw shelter, at night curled up in the doorway
const FAWN_HOME = [746, 336], FAWN_BED = [724, 329];
// the lake's rescue spot (its hoofprints), the beds as scenery, and its place at the ranch
function fawnInit() {
  const lake = zones.lake, home = zones.home;
  if (lake) {
    lake.Z.rescues = lake.Z.rescues || {};
    lake.Z.rescues.fawn = lake.Z.rescues.fawn || {at: [326, 287], stand: [334, 345], r: 18, face: 'up'};   // stood back, so she can see every clump
    if (!lake.fawnBeds && fawnArt(lake.Z)) {
      lake.fawnBeds = FAWN_BEDS.map(([x, base], i) => {
        const [, , w, h] = FW.rects['fawn_bed' + i];
        return {sprite: 'fawn_bed' + i, x: x - (w >> 1), y: base - h + 1, base, wind: [h - 5, 1.1, 2.7], alpha: 1, fawnBed: i};
      });
      lake.props.push(...lake.fawnBeds);
    }
  }
  if (home) {
    home.Z.homes = home.Z.homes || {}; home.Z.homes.fawn = FAWN_HOME; fawnArt(home.Z);
    const s = home.Z.spots.find(s => s.id === 'shelter');        // she stands to the side, so it's not hidden behind her
    if (s) { s.stand = [712, 340]; s.r = 28; }
  }
}
const fawnBed = i => zones.lake && zones.lake.fawnBeds && zones.lake.fawnBeds[i];
function fawnBedAt(x, y) {
  let best = -1, bd = 1e9;
  FAWN_BEDS.forEach(([bx, base], i) => {
    if (Math.abs(x - bx) > 15 || y < base - 24 || y > base + 4) return;
    const d = Math.hypot(x - bx, y - (base - 9));
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}
// a shake through a clump: quick, and dying away
const RUSTLE = .55;
function reedRustle(i, secs = RUSTLE) { const p = fawnBed(i); if (p) p.rustle = G.t + secs; }
const _windyFawn = windy;
windy = function (p, name, t, alpha) {
  if (p.fawnBed === undefined || !(p.rustle > G.t)) return _windyFawn(p, name, t, alpha);
  const gust = .6 + .4 * Math.sin(t * .55 - p.x * .018 + p.y * .006), k = Math.min(1, (p.rustle - G.t) / .3);
  const amp = 2.4 * k / Math.max(.25, G.wind * gust);                 // undoes the breeze's own scaling
  _windyFawn({x: p.x, y: p.y, wind: [p.wind[0], amp, .2]}, name, t, alpha);
};

// ------------------------------------------------------------------ the fawn among the reeds
// How far it's up out of a clump: hid (none of it), ears (the tips over the
// top), peek (its eyes too), up (sprung right out). It's drawn behind the
// clump, cut off below the clump's top, so only what's over the reeds shows.
const SINK = {hid: 12, ears: 5, peek: 0, up: -3};
function fawnInReeds(items, i, sink, name, at) {
  const [bx, base] = FAWN_BEDS[i], [x, y] = at || [bx, base - 2 + sink];
  if (y >= base - 2 + SINK.hid) return;
  items.push([base - .5, () => {
    ctx.save(); ctx.beginPath(); ctx.rect(bx - 15, base - 60, 31, 54); ctx.clip();
    feet(name, x, Math.round(y));
    ctx.restore();
  }]);
}
const lerp = (a, b, k) => a + (b - a) * k;
// rising (k 0..1 over up), holding, then ducking back down
function bob(k, from, to, up = .22, hold = 1, down = .22) {
  if (k < up) return lerp(from, to, ease(k / up));
  if (k < up + hold) return to;
  return lerp(to, from, ease(Math.min(1, (k - up - hold) / down)));
}

// the state outside the game: its first peek, and after the game, by her feet till the card's gone
const FWS = {peek: null};

// her words, said just below her, so the reeds stay in sight; in the game, not too often
function fsay(text, secs = 2.2) {
  if (MG) { if (G.t < MG.sayAt) return; MG.sayAt = G.t + secs + .6; }
  bubble(text, witch.x, witch.y + 8, secs);
  G.bubbleAt[1] += $('#bubble').offsetHeight / 2;
  placeBubble();
}

// ------------------------------------------------------------------ meeting it
function fawnTap(x, y) {
  if (!save || Z.id !== 'lake' || rescued('fawn') || MG) return false;
  const r = R('fawn');
  if (!r || (fawnBedAt(x, y) < 0 && !near(x, y, r.at, r.r))) return false;
  walkTo(r.stand[0], r.stand[1], () => { faceTo(r); setTimeoutGame(fawnMeet, .2); });
  return true;
}
const _wildTapFawn = wildTap;
wildTap = function (x, y) { return fawnTap(x, y) || _wildTapFawn(x, y); };

function fawnMeet() {
  if (MG || rescued('fawn') || Z.id !== 'lake' || G.busy) return;
  const first = !save.met.includes('fawn'), i = 1, k = first ? 1 : .35;
  G.busy = true;
  if (first) fsay('Hoofprints… They go right into the reeds.', 2.2);
  setTimeoutGame(() => { if (Z.id !== 'lake') return; reedRustle(i); FWS.peek = {i, t0: G.t}; }, 1.2 * k);
  setTimeoutGame(() => { if (Z.id !== 'lake') return; G.bangUntil = G.t + 1.2; }, 1.7 * k);
  setTimeoutGame(() => {
    if (Z.id !== 'lake') return;
    fsay(first ? 'A fawn! It thinks you can’t see it… It wants to play!' : 'There it is! Ready or not…', first ? 3 : 2);
    tracked('fawn', 'Play hide-and-seek with the fawn in the Misty Reeds. Watch for its ears.');
  }, 2.4 * k);
  setTimeoutGame(() => {
    FWS.peek = null;
    if (Z.id !== 'lake') { G.busy = false; return; }
    fawnGame(i);
  }, first ? 4.4 : 2.2);
}

// ------------------------------------------------------------------ the game: hide-and-seek
function fawnGame(start) {
  const name = () => pup.key === 'blonde' ? 'Pika' : 'Yuuki';
  const LEAP = .8, POP = .6, OUT = 1;
  mgStart({k: 'fawn', need: 3, how: 'It’s hiding in the reeds! Watch for its ears, then tap that clump.',
    cur: start, phase: 'hide', ph0: G.t, round0: G.t, flick: null, nextFlick: G.t + 1.3, creeps: 0, creep: null, nextCreep: 0,
    misses: 0, wrong: 0, nextDecoy: G.t + 3, critters: [], help: null, from: start, to: start,
    // how long between ear flicks: longer each round, shorter for every miss
    gap() { return [1.7, 2.4, 3][Math.min(2, this.n)] * Math.max(.5, 1 - .16 * this.misses) + rand() * .6; },
    tick() {
      if (this.phase === 'pop' && G.t - this.ph0 > POP) {
        if (this.n >= this.need) { this.comeOut(); return; }
        const far = FAWN_BEDS.map((_, j) => j).filter(j => j !== this.cur);
        this.from = this.cur; this.to = far[Math.floor(rand() * far.length)];
        this.phase = 'leap'; this.ph0 = G.t;
      }
      if (this.phase === 'leap' && G.t - this.ph0 > LEAP) {
        this.cur = this.to; reedRustle(this.cur, .7);
        this.phase = 'hide'; this.ph0 = this.round0 = G.t; this.misses = 0;
        this.creeps = this.n; this.nextCreep = G.t + 1.5 + rand() * .6;
        this.nextFlick = G.t + (this.n ? 2.2 : 1.2); this.nextDecoy = G.t + 1.2;
      }
      if (this.phase === 'out') {
        if (G.t - this.ph0 > OUT && !this.nuzzled) {
          this.nuzzled = true;
          witch.dir = 'side'; witch.flip = this.home[0] > witch.x;
          heartsAt(this.home[0], this.home[1] - 24);
          MG.sayAt = 0; fsay('Do you want to come home with me?', 2.6);
          setTimeoutGame(() => { if (!mgOn('fawn')) return; heartsAt(witch.x, witch.y - 58, 2); }, 1.3);
          setTimeoutGame(() => {
            if (!mgOn('fawn')) return;
            W_.fawn = {at: this.home, t: G.t};
            mgEnd(); G.busy = true; rescue('fawn');
          }, 2.8);
        }
        return;
      }
      if (this.phase !== 'hide') return;
      // creeping off under cover, from one clump to a neighbour: the reeds between give it away
      const c = this.creep;
      if (c && G.t - c.t0 > c.dur) { reedRustle(c.to); this.creep = null; this.nextFlick = G.t + .8 + rand() * .5; this.nextCreep = G.t + 2.4 + rand(); }
      if (!this.creep && !this.flick && this.creeps > 0 && G.t > this.nextCreep) {
        const [x0, y0] = FAWN_BEDS[this.cur];
        const near = FAWN_BEDS.map((b, j) => [j, Math.hypot(b[0] - x0, b[1] - y0)]).filter(([j, d]) => j !== this.cur && d < 56);
        if (near.length) {
          const to = near[Math.floor(rand() * near.length)][0];
          this.creep = {from: this.cur, to, t0: G.t, dur: 1.2};
          reedRustle(this.cur); this.cur = to; this.creeps--;
        } else this.creeps = 0;
      }
      // its ears flick up over the reeds
      const f = this.flick;
      if (f && G.t - f.t0 > f.dur) { this.flick = null; this.nextFlick = G.t + this.gap(); }
      if (!this.flick && !this.creep && G.t > this.nextFlick) { this.flick = {t0: G.t, dur: .55 + .1 * this.misses}; reedRustle(this.cur, .35); }
      // and from the second round, the wind shakes the others
      if (this.n && G.t > this.nextDecoy && !this.creep) {
        const others = FAWN_BEDS.map((_, j) => j).filter(j => j !== this.cur);
        reedRustle(others[Math.floor(rand() * others.length)], .5);
        this.nextDecoy = G.t + (this.n > 1 ? 1.4 : 2.2) + rand() * 1.6;
      }
      // taking a while: the pup's nose
      if (!this.help && (G.t - this.round0 > 9 || this.misses >= 2)) this.startHelp();
      if (this.help && this.help.arrived && this.help.bed !== this.cur && !this.creep) this.sendHelp();
    },
    tap(x, y) {
      if (this.phase !== 'hide') return;
      const i = fawnBedAt(x, y);
      if (i < 0) { fsay('Tap the clump of reeds you think it’s in.'); return; }
      if (i === this.cur) { this.found(); return; }
      this.misses++;
      reedRustle(i);
      if (this.creep && i === this.creep.from) { fsay('It crept off! Follow the rustling.', 2); return; }
      const kind = ['frog', 'fly', 'wind'][this.wrong++ % 3];
      this.critters.push({i, t0: G.t, kind, dir: FAWN_BEDS[i][0] > witch.x ? 1 : -1});
      const [bx, base] = FAWN_BEDS[i];                             // said over the clump, so the reeds stay in view
      bubble(kind === 'frog' ? 'Just a frog!' : kind === 'fly' ? 'Only a dragonfly.' : 'Nothing but reeds…', bx, base - 26, 1.4);
    },
    found() {
      this.n++; mgHint();
      this.flick = null; this.creep = null; this.creeps = 0;
      this.helpDone();
      reedRustle(this.cur, .7);
      this.phase = 'pop'; this.ph0 = G.t;
      const [bx, base] = FAWN_BEDS[this.cur];
      heartsAt(bx, base - 26, 1);
      MG.sayAt = 0; fsay(this.n >= this.need ? 'Found you again!' : ['Found you!', 'Peekaboo!'][this.n - 1], 1.2);
    },
    comeOut() {
      const [bx, base] = FAWN_BEDS[this.cur], side = bx >= witch.x ? 1 : -1;
      this.home = nearestFree(witch.x + side * 15, witch.y + 1) || [witch.x + side * 15, witch.y + 1];
      this.from = this.cur; this.phase = 'out'; this.ph0 = G.t;
    },
    startHelp() {
      if (pup.key !== 'blonde') upFront('blonde');                  // Pika's nose, if she's along
      this.help = {bed: -1, arrived: false};
      fsay(`${name()}’s nose is twitching…`, 2);
      this.sendHelp();
    },
    sendHelp() {
      const h = this.help, [bx, base] = FAWN_BEDS[this.cur];
      h.bed = this.cur; h.arrived = false;
      const stand = nearestFree(bx + (bx >= witch.x ? -21 : 21), base + 5), path = stand && findPath(pupFrom(), stand);
      if (!path) { h.arrived = true; return; }
      Object.assign(pup, {mode: 'trail', act: null, actUntil: 0, hold: false, speed: 46, sniffing: true, path});
      pup.arrive = () => {
        pup.speed = 0; pup.sniffing = false; pup.dir = 'side'; pup.flip = bx > pup.x;
        pupLook('side_snuffle'); pup.actUntil = 0;                    // hers till the fawn's found
        if (this.help) this.help.arrived = true;
      };
    },
    helpDone() {
      if (!this.help) return;
      this.help = null;
      Object.assign(pup, {mode: 'follow', act: null, hold: false, path: [], arrive: null, speed: 0, sniffing: false, happy: 1.2});
    },
    items(items, t) {
      const k = G.t - this.ph0, mood = this.n >= 2 ? 'fawn_joy' : 'fawn_open';
      if (this.phase === 'hide') {
        const f = this.flick, c = this.creep;
        if (c) {                                                   // creeping low: just its ear tips, gliding along
          const [x0, y0] = FAWN_BEDS[c.from], [x1, y1] = FAWN_BEDS[c.to], kk = ease(Math.min(1, (G.t - c.t0) / c.dur));
          const x = lerp(x0, x1, kk), base = lerp(y0, y1, kk), y = base + 9 - Math.round(Math.abs(Math.sin(kk * Math.PI * 5)));
          if (Math.hypot(x - x0, base - y0) > 13 && Math.hypot(x - x1, base - y1) > 13) items.push([base + .5, () => {   // out of the clumps
            ctx.save(); ctx.beginPath(); ctx.rect(x - 10, y - 20, 21, 5); ctx.clip();
            feet('fawn_open', x, y);
            ctx.restore();
          }]);
        }
        if (f) fawnInReeds(items, this.cur, bob((G.t - f.t0) / f.dur, SINK.hid, SINK.ears, .25, .45, .3), 'fawn_open');
        else if (!c && this.help && this.help.arrived) fawnInReeds(items, this.cur, SINK.hid - 2 + Math.round(Math.sin(t * 5)), 'fawn_open');  // the tips twitch at the snuffling
      }
      if (this.phase === 'pop') fawnInReeds(items, this.cur, lerp(SINK.hid, SINK.up, ease(Math.min(1, k / .25))), this.n === 1 ? 'fawn_open' : mood);
      if (this.phase === 'leap') {
        const [x0, y0] = FAWN_BEDS[this.from], [x1, y1] = FAWN_BEDS[this.to], kk = Math.min(1, k / LEAP), a = Math.min(1, kk / .7);
        const [x, y] = arc([x0, y0 - 5], [x1, y1 - 5], a, 22);
        if (a < .15) fawnInReeds(items, this.from, 0, mood, [x, y]);           // up out of one clump
        else if (a < .8) items.push([Math.max(y0, y1) + 1, () => feet(mood, x, y)]);   // over everything it passes
        else if (kk < .7) fawnInReeds(items, this.to, 0, mood, [x, y]);         // down into the next
        else fawnInReeds(items, this.to, lerp(SINK.up, SINK.hid, (kk - .7) / .3), mood);
      }
      if (this.phase === 'out') {
        const [x0, y0] = FAWN_BEDS[this.from], kk = Math.min(1, k / OUT), [x1, y1] = this.home;
        const [x, y] = arc([x0, y0 - 5], [x1, y1], kk, 16), name = this.nuzzled ? (Math.floor(t * 2.5) % 4 ? 'fawn_joy' : 'fawn_closed') : 'fawn_joy';
        if (kk < .15) fawnInReeds(items, this.from, 0, name, [x, y]);
        else items.push([Math.max(y, y0 + 1), () => feet(name, x, y)]);
      }
    },
    fx(t) {
      const c = this.creep;
      if (c) {                                                     // the rustle running through the grass between
        const [x0, y0] = FAWN_BEDS[c.from], [x1, y1] = FAWN_BEDS[c.to], k = (G.t - c.t0) / c.dur;
        for (let j = 0; j < 4; j++) {
          const kk = k - j * .07;
          if (kk < .08 || kk > .92) continue;
          const x = lerp(x0, x1, kk), y = lerp(y0 - 3, y1 - 3, kk), up = Math.round(Math.abs(Math.sin((t + j * .13) * 18)) * 2);
          dot(x - 1, y - up, '#78a860'); dot(x + 1, y - up - 1, '#96c870'); dot(x, y - up - 2, '#b4dc88');
        }
      }
      for (const cr of this.critters) {
        const k = (G.t - cr.t0) / (cr.kind === 'fly' ? 1 : .6), [bx, base] = FAWN_BEDS[cr.i];
        if (k > 1 || cr.kind === 'wind') continue;
        if (cr.kind === 'frog') {                                  // hops out and away
          const x = bx + cr.dir * 4 + cr.dir * 14 * k, y = base - 3 - Math.sin(k * Math.PI) * 10;
          dot(x, y, '#5e9e48'); dot(x + 1, y, '#5e9e48'); dot(x + 2, y, '#5e9e48'); dot(x, y - 1, '#7cc060'); dot(x + 2, y - 1, '#7cc060');
          dot(x, y - 2, '#1c1c1c'); dot(x + 2, y - 2, '#1c1c1c');
        } else {                                                   // zips up and off
          const x = bx + cr.dir * 26 * k * k, y = base - 14 - 26 * k + Math.sin(k * 20) * 2, wing = Math.floor(t * 30) % 2;
          dot(x, y, '#3a7ec8'); dot(x + 1, y, '#3a7ec8'); dot(x + 2, y, '#5aa0e0');
          dot(x + 1, y - 1, wing ? '#e8f4ff' : '#bcdcf4'); dot(x + 1, y + 1, wing ? '#bcdcf4' : '#e8f4ff');
        }
      }
      this.critters = this.critters.filter(cr => G.t - cr.t0 < 1);
      if (this.help && this.help.arrived && (Math.floor(t * 3) % 3)) drawBang(q(pup.x), q(pup.y) - 34);
    },
    abort() {
      this.helpDone();
      for (const p of (zones.lake && zones.lake.fawnBeds) || []) p.rustle = 0;
      G.busy = false;
    },
  });
}

// ------------------------------------------------------------------ drawing: its first peek, and by her feet after
function fawnItems(items, t) {
  if (!save || !FW.rects) return;
  if (Z.id === 'lake') {
    fawnArt(Z);
    if (mgOn('fawn')) MG.items(items, t);
    const p = FWS.peek;
    if (p) fawnInReeds(items, p.i, bob(G.t - p.t0, SINK.hid, SINK.peek, .3, 1.6, .3), 'fawn_teary');
    if (W_.fawn && !MG) { const [x, y] = W_.fawn.at; items.push([y, () => feet(Math.floor(t * 2.5) % 4 ? 'fawn_joy' : 'fawn_closed', x, y)]); }
  }
  if (Z.homes && rescued('fawn')) {                                // at home in front of the shelter: lying down at night
    fawnArt(Z);
    const [x, y] = night() ? FAWN_BED : Z.homes.fawn, blink = (t % 3.9) < .14;
    items.push([y, () => feet(night() ? 'fawn_lie' : blink ? 'fawn_closed' : 'fawn_open', x, y)]);
  }
}
const _wildItemsFawn = wildItems;
wildItems = function (items, t) { _wildItemsFawn(items, t); fawnItems(items, t); };
$('#gift-ok').addEventListener('click', () => { if (rescued('fawn')) delete W_.fawn; });

// ------------------------------------------------------------------ when she's at the lake
const _wildEnteredFawn = wildEntered;
wildEntered = function (id) {
  _wildEnteredFawn(id);
  fawnInit();
  if (id === 'lake') {
    const s = Z.spots.find(s => s.id === 'prints');
    if (s && rescued('fawn')) s.text = 'The fawn’s little hoofprints, going into the reeds. It lives at the ranch now.';
  }
};
const _hintForFawn = hintFor;
hintFor = function () {
  if (Z.id === 'lake' && save && !rescued('fawn')) return ['Something shy is hiding<br>in the Misty Reeds.', true];
  return _hintForFawn();
};

// ------------------------------------------------------------------ at the ranch: what it loves, and what it gives back
CARE.fawn = {fav: ['lavender', 'sunflower', 'carrot'], pet: 'The fawn leans its head into your hand. Its ears go all soft.'};
PERKS.fawn = {gift: 'Wildflowers from its morning walk', help: 'Brings you a four-leaf clover now and then'};
GIFT_AT.fawn = [696, 338];
['bluebell', 'daisy', 'clover'].forEach(giftImg);
const _giftForFawn = giftFor;
giftFor = function (k) {
  if (k !== 'fawn') return _giftForFawn(k);
  const r = hashStr(dayKey() + ':fawn');
  const g = r % 2 ? {bluebell: 2} : {daisy: 2};
  if (friendHearts('fawn') >= 3 && (r >>> 3) % 3 === 0) g.clover = 1;
  return g;
};
const _giftLineFawn = giftLine;
giftLine = function (k, g) {
  if (k !== 'fawn') return _giftLineFawn(k, g);
  const f = g.bluebell ? 'Two bluebells' : 'Two daisies';
  return g.clover ? `${f}, and a four-leaf clover! The fawn looks very proud.` : `${f}, laid by the shelter. One's a little nibbled.`;
};
const _drawGiftFawn = drawGift;
drawGift = function (k, t) {
  if (k !== 'fawn') return _drawGiftFawn(k, t);
  const g = giftFor(k), [x, y] = GIFT_AT[k], fl = g.bluebell ? 'bluebell' : 'daisy';
  giftShadow(x, y - 1, g.clover ? 20 : 14);
  giftIcon(fl, x - 4, y); giftIcon(fl, x + 3, y + 1);
  if (g.clover) giftIcon('clover', x + 10, y);
  const ph = (t + (hashStr(k) % 10) * .31) % 2.8;
  if (ph < .85) drawSparkle(x + 5, y - 12, ph, true);
};
const _perkLineFawn = perkLine;
perkLine = (k, n) => k === 'fawn' && n === 3 ? (giftsOf(), ' Now it helps out: now and then it brings a four-leaf clover with its gift.') : _perkLineFawn(k, n);
