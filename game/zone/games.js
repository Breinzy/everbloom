'use strict';
// Little rescue games: each friend is won round its own way, by playing, not by
// waiting. None can be lost: a miss just means another go, and if it's taking a
// while the game quietly makes it easier.
//   the fox kit   peekaboo: it peeks out of the hollow log, its eyes in the dark
//                 mouth or its ears over the top; tap the log while it's out to
//                 toss it a crumb. Three crumbs and it trots out to her.
//   the bunny     follow the thread: its own file, with its art (rescues.js)
//   the hedgehog  hum along with its breathing: a soft glow swells and settles
//                 round it; tap as it settles, and it uncurls a little each time
//   the goat kid  a safe way down: toss a carrot onto a rock it can hop to. A
//                 rock with a crack, trickling grit, wobbles, and it won't go
//   the red panda shush the pups: it creeps down the pine towards her, but
//                 Yuuki and Pika are so excited; tap whichever is about to bark
//   the fawn      hide-and-seek in the reeds at the lake (fawn.js, with its art)
// While a game is on, every tap in the world goes to it (she stays put), and
// the hint bar says what to do, with a pip for each step. Leaving the place
// puts it away; she can come back and start again whenever she likes.
//
// What the newer puzzles (animal_rescue.md) add, all optional per game:
//   zoom, focus   the camera leans in on the scene (zoomTo, game.js) and back out after
//   pips: false   no counter: the scene itself shows how far she's got
//   drag, drop    a finger that moves: drag(x, y) as it goes, drop(x, y) where it lifts.
//                 It's a tap first, where it went down, so a tap always works too
//   help, helper  a dog who can help (helper: her key), on a button in the hint bar
//                 any time; after a second mistake (mgMiss) the button nudges and the
//                 game's offer() has her say so. help() shows the way but leaves the
//                 last step to her, and helping changes nothing about the reward
// Loaded after wild.js; shares the page's globals.

let MG = null;          // the game under way: {k, zone, need, n, how, tap(x, y), tick(dt), items(items, t), fx(t), abort()}
const mgOn = k => MG && MG.k === k;
function mgStart(game) {
  MG = Object.assign({t: G.t, n: 0, zone: Z.id, sayAt: 0, misses: 0, helped: 0, offered: false}, game);
  G.busy = true;
  if (MG.zoom) zoomTo(MG.zoom);
  if (MG.focus) G.camFocus = MG.focus;
  mgHint();
}
const PUP_NAME = key => (P.pets[key] && P.pets[key].name) || (key === 'grey' ? 'Yuuki' : 'Pika');
function mgHint() {
  if (!MG) return;
  const pips = MG.pips === false ? '' : `<span class="pips">${Array.from({length: MG.need}, (_, i) => `<i class="${i < MG.n ? 'on' : ''}"></i>`).join('')}</span>`;
  const help = MG.help ? `<button id="mg-help" class="${MG.offered ? 'nudge' : ''}"><img src="icons/paw.png" alt="" width="18" height="18">Ask ${PUP_NAME(MG.helper || 'blonde')}</button>` : '';
  // a game can offer to show its puzzle again ({label, fn}): beside the dog, if there's one
  const again = MG.again ? `<button id="mg-again">${MG.again.label}</button>` : '';
  // shown even with tips off (asks.js): it's how the game is played, not a tip
  $('#hintbar').innerHTML = `${MG.how}${pips}${again ? `<div class="mg-btns">${again}${help}</div>` : help}`;
  const b = $('#mg-help');
  if (b) b.addEventListener('click', mgHelp);
  const a = $('#mg-again');
  if (a) a.addEventListener('click', () => { if (MG && MG.again) MG.again.fn(); });
  G.hintUntil = Infinity;
  show('#hintbar', true);
}
function mgHelp() {
  if (!MG || !MG.help) return;
  MG.helped++; MG.offered = false;
  mgHint();
  MG.help();
}
// a mistake: the first, the scene shows her why (the game does that); the second, a dog offers
function mgMiss() {
  if (!MG) return 0;
  MG.misses++;
  if (MG.misses === 2 && MG.help && !MG.helped) { MG.offered = true; mgHint(); if (MG.offer) MG.offer(); }
  return MG.misses;
}
function mgEnd() {
  if (!MG) return;
  const g = MG;
  MG = null; MGP = null; G.busy = false; hideHint();
  if (g.zoom) zoomTo(1);
  if (g.focus) G.camFocus = null;
  if (typeof dogsFree === 'function') dogsFree();
}
// A finger on the world while a game takes drags (game.js asks before the joystick
// does): a tap where it lands, then drag() as it moves, drop() where it lifts.
let MGP = null;
function mgPointer(e, x, y) {
  if (!MG || !MG.drag || Z.id !== MG.zone || G.fade || G.card || sheetOpen() || G.talk || uiOn('#gift') || uiOn('#loot')) return false;
  MGP = {id: e.pointerId, x0: x, y0: y, x, y, moved: false};
  try { stage.setPointerCapture(e.pointerId); } catch (err) { /* a finger already gone */ }
  tapWorld(x, y);
  return true;
}
stage.addEventListener('pointermove', e => {
  if (!MGP || e.pointerId !== MGP.id) return;
  if (!MG) { MGP = null; return; }
  const [x, y] = toWorld(e);
  if (!MGP.moved && Math.hypot(x - MGP.x0, y - MGP.y0) * PXK() < 9) return;     // a wobble is still a tap
  MGP.moved = true; MGP.x = x; MGP.y = y;
  MG.drag(x, y);
});
for (const ev of ['pointerup', 'pointercancel']) stage.addEventListener(ev, e => {
  if (!MGP || e.pointerId !== MGP.id) return;
  const p = MGP; MGP = null;
  if (MG && p.moved && MG.drop && ev === 'pointerup') MG.drop(p.x, p.y);
});
// What's done of a rescue, kept the moment it's done (save.rx[k]), so a reload picks
// up where she left off: only lasting things (which ropes are gone, what she chose),
// never timers. save.mem[k]: what a friend remembers of its rescue, for later.
const rxOf = k => { const r = save.rx || (save.rx = {}); return r[k] || (r[k] = {}); };
function rxKeep(k, patch) { Object.assign(rxOf(k), patch); persist(); }
const memOf = k => (save.mem || (save.mem = {}))[k];
function mgAbort() { const g = MG; if (!g) return; mgEnd(); if (g.abort) g.abort(); }
// a gentle word, not too often
function mgSay(text, secs = 2.2) { if (G.t < MG.sayAt) return; MG.sayAt = G.t + secs + .6; say(text, secs); }
function mgTick(dt) {
  if (!MG) return;
  if (Z.id !== MG.zone || G.fade) { mgAbort(); return; }
  for (const d of [pup, tag]) if (d.act && d.actUntil && G.t > d.actUntil) { d.act = null; d.actUntil = 0; }   // a hush or a yip, over
  if (MG.tick) MG.tick(dt);
}
const _tapWorldMG = tapWorld;
tapWorld = function (x, y) {
  if (MG && Z.id === MG.zone && !G.fade && !G.card && !sheetOpen() && !G.talk && !G.dmCard && !uiOn('#gift') && !uiOn('#loot')) {
    taps.push({x, y, t: G.t});
    if (MG.tap) MG.tap(x, y);
    return;
  }
  _tapWorldMG(x, y);
};
// something tossed through the air: a, b points, k 0..1, h how high it goes
const arc = (a, b, k, h) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(Math.min(1, k) * Math.PI) * h];
const hand = () => [witch.x + (witch.dir === 'side' ? (witch.flip ? 6 : -6) : 3), witch.y - 22];
function heartsAt(x, y, n = 3) { for (let i = 0; i < n; i++) hearts.push({x: x - 4 + i * 4, y, t: G.t + i * .2}); }
// a crumb in flight: a little gold-brown fleck with a highlight
function drawCrumb(x, y) { dot(x, y, '#c9853f'); dot(x + 1, y, '#e8b060'); dot(x, y + 1, '#9a5a2a'); dot(x + 1, y + 1, '#c9853f'); }

// ------------------------------------------------------------------ the fox kit: peekaboo at the log
// Where it peeks: its eyes in the log's dark mouth, or its ears and eyes over the top (stood behind the log)
function foxSpots() {
  const [lx, ly] = Z.log;
  return [{kind: 'eyes', x: lx + 6, y: ly + 9}, {kind: 'top', x: lx + 14, y: ly + 1}, {kind: 'top', x: lx + 27, y: ly + 1}];
}
function foxGame() {
  const spots = foxSpots();
  G.lure = true;
  mgStart({k: 'fox', need: 3, how: 'Tap the log when it peeks out, to share a crumb.',
    peek: null, next: G.t + 1.4, last: -1, missed: 0, crumb: null, out: false,
    tick() {
      const p = this.peek;
      if (this.out) return;
      if (p && G.t > p.t0 + p.dur) {                               // it ducks back in
        if (!p.fed) {
          this.missed++;
          if (this.missed === 1) mgSay('So quick! It’ll peek out again.', 2.4);
          if (this.missed === 2) mgSay('Next time it peeks, it’ll stay till you tap.', 2.8);
        }
        this.peek = null; G.eyes = false;
        this.next = G.t + .8 + rand() * .7;
      }
      if (!this.peek && !this.crumb && G.t > this.next && this.n < this.need) {
        let i;
        do i = Math.floor(rand() * spots.length); while (i === this.last && spots.length > 1);
        this.last = i;
        // after two misses it peeks out and waits for her, however long she takes
        const dur = this.missed >= 2 ? Infinity : this.n === 0 && !this.missed ? 2.6 : 2;
        this.peek = {i, t0: G.t, dur, fed: false};
        if (spots[i].kind === 'eyes') G.eyes = true;
      }
      const c = this.crumb;
      if (c && G.t - c.t0 > .38 && !c.landed) {                    // the crumb lands: a nibble, and a heart
        c.landed = true;
        heartsAt(c.to[0], c.to[1] - 10, 1);
      }
      if (c && G.t - c.t0 > .9) this.crumb = null;
      if (this.n >= this.need && !this.peek && !this.crumb && !this.out) this.comeOut();
    },
    tap(x, y) {
      if (this.out || this.crumb) return;
      const p = this.peek, s = p && spots[p.i];
      // while it's out, a tap anywhere on the log counts, and it counts the moment she taps
      const hit = s && !p.fed && G.t - p.t0 > .05 &&
        (onLog(x, y) || (s.kind === 'eyes' ? Math.hypot(x - s.x, y - s.y) < 16 : Math.abs(x - s.x) < 16 && y > s.y - 20 && y < s.y + 10));
      if (!hit) { mgSay(p ? 'Tap the log while it’s peeking!' : 'Shh… watch the log. It’ll peek out.'); return; }
      p.fed = true;
      this.n++; mgHint();
      const stay = this.n >= this.need ? .38 + .5 : .38 + .8;    // it waits for the crumb, has a nibble, then ducks
      p.dur = G.t - p.t0 + stay;
      this.crumb = {t0: G.t, from: hand(), to: [s.x, s.kind === 'eyes' ? s.y + 2 : s.y - 3]};
    },
    comeOut() {
      this.out = true; G.eyes = false;
      say('There you are. Come on, little one, let’s get you somewhere warm.', 3);
      setTimeoutGame(() => { if (!mgOn('fox')) return; G.eyes = true; }, 1.2);
      setTimeoutGame(() => { if (!mgOn('fox')) return; G.eyes = false; G.foxOut = G.t; }, 2.4);
      setTimeoutGame(() => { if (!mgOn('fox')) return; heartsAt(Z.logMouth[0] + 2, Z.logMouth[1] - 18); }, 3.4);
      setTimeoutGame(() => { if (!mgOn('fox')) return; mgEnd(); G.busy = true; rescue('fox'); }, 4.4);
    },
    items(items) {
      const p = this.peek;
      if (!p || spots[p.i].kind !== 'top') return;
      const s = spots[p.i], k = G.t - p.t0, left = p.t0 + p.dur - G.t;
      const up = Math.min(1, k / .25, Math.max(0, left / .25));        // rising, then ducking
      const name = p.fed ? 'fox_joy' : 'fox_open', [, , w, h] = Z.sprites[name];
      const rise = Math.round(up * 13), top = s.y - rise;                // ears first, then the eyes over the top
      items.push([Z.log[1] + Z.log[3] - 1.5, () => {
        const r = Z.sprites[name];
        ctx.save(); ctx.beginPath(); ctx.rect(s.x - w, top - 1, w * 2, s.y + 2 - top); ctx.clip();
        ctx.drawImage(sheetOf(r), r[0], r[1], w, h, Math.round(s.x - w / 2), top, w, h);
        ctx.restore();
      }]);
    },
    fx(t) {
      const c = this.crumb;
      if (c && !c.landed) { const [x, y] = arc(c.from, c.to, (G.t - c.t0) / .38, 12); drawCrumb(x, y); }
      if (this.peek && !this.peek.fed && G.t - this.peek.t0 < .22) {            // a rustle, just before it shows
        const s = spots[this.peek.i];
        for (let i = 0; i < 3; i++) dot(s.x - 4 + i * 4 + Math.sin(t * 30 + i), s.y - (s.kind === 'top' ? 1 : 9) - (G.t - this.peek.t0) * 12, '#fff6d8');
      }
    },
    abort() { G.lure = false; G.eyes = false; G.foxOut = 0; },
  });
  say('Shh… here it comes. Have a crumb, little one.', 3);
}

// ------------------------------------------------------------------ the hedgehog: hum with its breathing
const HOG_BREATH = 2.6;
function hogGame() {
  W_.hedgehog = {phase: 'game', t: G.t, n: 0};
  mgStart({k: 'hedgehog', need: 4, how: 'Hum along with its breathing: tap each time the glow settles round it.',
    notes: [], missed: 0,
    phase() { return ((G.t - this.t) % HOG_BREATH) / HOG_BREATH; },      // 0: a big breath in, .5: settled
    inTime() { return Math.abs(this.phase() - .5) < (this.missed > 2 ? .2 : .14); },
    tap() {
      if (this.n >= this.need) return;
      const [x, y] = R('hedgehog').at, good = this.inTime();
      this.notes.push({x: witch.x + (rand() * 6 - 3), y: witch.y - 34, t: G.t, good});
      if (!good) { this.missed++; mgSay('Softly… wait for the glow to settle.', 2); return; }
      this.n++; W_.hedgehog.n = this.n; mgHint();
      hearts.push({x, y: y - 14, t: G.t});
      if (this.n === 2) say('Hmm hm hmm…', 1.6);
      if (this.n >= this.need) {
        setTimeoutGame(() => { if (!mgOn('hedgehog')) return; heartsAt(x, y - 16); }, .6);
        setTimeoutGame(() => { if (!mgOn('hedgehog')) return; mgEnd(); G.busy = true; rescue('hedgehog'); }, 1.8);
      }
    },
    fx(t) {
      const [hx, hy] = R('hedgehog').at, cx = hx, cy = hy - 4;
      if (this.n < this.need) {
        const f = this.phase(), r = 13 + 9 * (.5 + .5 * Math.cos(f * Math.PI * 2)), on = this.inTime();
        const pts = Math.round(r * 3.2), cy2 = hy - 3;
        ctx.globalAlpha = on ? 1 : .5 + .3 * (1 - (r - 13) / 9);
        for (let i = 0; i < pts; i++) {
          const a = i / pts * Math.PI * 2 + t * .5;
          dot(cx + Math.cos(a) * r, cy2 + Math.sin(a) * r * .5, on ? (i % 3 ? '#ffd36a' : '#fff6d8') : (i % 2 ? '#fff6d8' : '#ffe9c4'));
        }
        ctx.globalAlpha = 1;
        if (on) { drawSparkle(cx - r + 2, cy2 - 3, t, true); drawSparkle(cx + r - 2, cy2 - 3, t + .4, true); }
      }
      for (const n of this.notes) {
        const k = (G.t - n.t) / 1.4;
        if (k > 1) continue;
        ctx.globalAlpha = k < .8 ? 1 : (1 - k) / .2;
        noteAt(n.x + Math.sin(k * 6) * 3, n.y - k * 16, n.good);
        ctx.globalAlpha = 1;
      }
      this.notes = this.notes.filter(n => G.t - n.t < 1.4);
    },
    abort() { delete W_.hedgehog; },
  });
  say('Shh… you’re safe now. Listen to it breathe.', 3.4);
}
const NOTE = ['..kk.', '..k.k', '..k..', '.kk..', 'kkk..', '.k...'];
function noteAt(x, y, good) {
  NOTE.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') dot(x + i, y + j, good ? (j > 2 && i === 0 ? '#ffd6e4' : '#f0709c') : '#b8a8b8'); }));
}

// ------------------------------------------------------------------ the goat kid: a safe way down
// The rocks in the pile (its own pixels): where she stands on each, its box, and which rocks she can hop on to
const GOAT_ROCKS = {
  top: {at: [63, 8], box: [45, 1, 82, 30], to: ['ml', 'mr']},
  ml: {at: [41, 29], box: [25, 23, 57, 47], to: ['bl', 'bm']},
  mr: {at: [73, 34], box: [59, 27, 87, 49], to: ['bm', 'br']},
  bl: {at: [17, 49], box: [3, 43, 31, 63]},
  bm: {at: [50, 52], box: [35, 45, 65, 70]},
  br: {at: [76, 55], box: [63, 49, 90, 70]},
};
// a crack across the top of a wobbly rock (from where she'd stand)
const GOAT_CRACK = [[-5, -3], [-4, -2], [-3, -2], [-3, -1], [-2, 0], [-1, 0], [0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]];
function goatGame() {
  const rock = props.find(p => p.sprite === 'goat_rocks'), W = id => [rock.x + GOAT_ROCKS[id].at[0], rock.y + GOAT_ROCKS[id].at[1]];
  // one of the middle rocks is wobbly, and one of the bottom ones the steady middle rock leads to
  const mids = ['ml', 'mr'], wob1 = mids[Math.floor(rand() * 2)], safe = mids.find(m => m !== wob1);
  const wob2 = GOAT_ROCKS[safe].to[Math.floor(rand() * 2)];
  W_.goat = {phase: 'game', t: G.t, on: 'top', pos: W('top'), wobbly: [wob1, wob2]};
  mgStart({k: 'goat', need: 3, how: 'Toss a carrot onto a rock it can hop to. Not a cracked one: those wobble!',
    rock, W, toss: null, hop: null, shake: null, tried: {},
    rockAt(x, y) {
      for (const [id, r] of Object.entries(GOAT_ROCKS)) {
        const [x0, y0, x1, y1] = r.box;
        if (id !== 'top' && x >= rock.x + x0 && x <= rock.x + x1 && y >= rock.y + y0 - 6 && y <= rock.y + y1) return id;
      }
      return null;
    },
    choices() { const r = GOAT_ROCKS[W_.goat.on]; return r && r.to ? r.to : []; },
    tap(x, y) {
      if (this.toss || this.hop || this.n >= this.need) return;
      const id = this.rockAt(x, y), ok = this.choices();
      if (!id || !ok.includes(id)) { mgSay(id ? 'Too far for little hooves. One rock at a time.' : 'Tap a rock just below it.'); return; }
      this.toss = {t0: G.t, from: hand(), to: W(id), id};
    },
    tick() {
      const st = W_.goat, c = this.toss;
      if (c && !c.landed && G.t - c.t0 > .45) {
        c.landed = true; c.at = G.t;
        if (st.wobbly.includes(c.id)) {                               // it rocks; the carrot tumbles off
          this.shake = {id: c.id, t0: G.t};
          st.bleat = G.t + 1.2;
          bubble('Meh-eh!', st.pos[0], st.pos[1] - 24, 1.4);
          setTimeoutGame(() => { if (mgOn('goat')) mgSay(this.tried[c.id] ? 'The cracked one wobbles. Try the other!' : 'Wobbly! It won’t trust that one. Look for a rock without a crack.', 2.8); this.tried[c.id] = 1; }, 1.1);
        } else {
          this.hop = {t0: G.t + .15, from: st.pos.slice(), to: W(c.id), id: c.id};
        }
      }
      if (c && c.landed && st.wobbly.includes(c.id) && G.t - c.at > 1.3) this.toss = null;
      const h = this.hop;
      if (h && G.t - h.t0 > .7) {                                     // landed: a munch, and the next
        st.pos = h.to; st.on = h.id; this.hop = null; this.toss = null;
        this.n++; mgHint();
        fx.puffs.push({x: h.to[0] + 4, y: h.to[1] - 4, t: G.t, c: '#f0a040'});
        hearts.push({x: h.to[0], y: h.to[1] - 22, t: G.t});
        if (!GOAT_ROCKS[h.id].to) this.home();
      }
    },
    home() {                                                          // the last carrot, from her hand
      const st = W_.goat, to = [witch.x + (st.pos[0] < witch.x ? -13 : 13), witch.y + 1];
      say('Last one! Here, little one!', 2.2);
      this.hop = null;
      setTimeoutGame(() => { if (!mgOn('goat')) return; this.down = {t0: G.t, from: st.pos.slice(), to}; }, .9);
      setTimeoutGame(() => { if (!mgOn('goat')) return; st.pos = to; this.down = null; st.ground = true; heartsAt(witch.x + 10, witch.y - 30); }, 2);
      setTimeoutGame(() => { if (!mgOn('goat')) return; mgEnd(); goatHome(); }, 3.3);
    },
    items(items, t) {
      const st = W_.goat;
      let [x, y] = st.pos, name = st.bleat > G.t ? 'goat_bleat' : this.n ? 'goat_open' : 'goat_teary';
      const h = this.hop || this.down;
      if (h) {
        const k = Math.max(0, (G.t - h.t0) / (this.down ? 1 : .7));
        [x, y] = arc(h.from, h.to, Math.min(1, k), this.down ? 10 : 8);
        name = 'goat_joy';
      } else if (this.toss && !st.wobbly.includes(this.toss.id)) name = 'goat_open';
      if (st.ground) name = 'goat_joy';
      items.push([st.ground || (this.down && G.t - this.down.t0 > .6) ? y : rock.base + 1, () => feet(name, x, y)]);
      const held = !st.ground && !this.toss && !this.down && this.n < this.need;
      if (held || this.down) items.push([witch.y + .1, () => feet('treat_carrot', witch.x + 7, witch.y - 14)]);
    },
    fx(t) {
      const st = W_.goat;
      for (const id of st.wobbly) {                                   // a crack, and now and then a trickle of grit
        const [ax, ay] = W(id), sh = this.shake && this.shake.id === id && G.t - this.shake.t0 < 1 ? Math.round(Math.sin(G.t * 60)) : 0;
        for (const [dx, dy] of GOAT_CRACK) { dot(ax + dx + sh, ay + dy, '#3e3c52'); dot(ax + dx + 1 + sh, ay + dy, '#f2f2f8'); }
        const k = ((t + id.length * .7) % 2.4) / .8, ex = rock.x + GOAT_ROCKS[id].box[2] - 3;
        if (k < 1) for (let i = 0; i < 3; i++) dot(ex - i * 2, ay + 4 + k * (8 + i * 3), i % 2 ? '#8a8aa0' : '#6a6a80');
        if (sh) for (let i = 0; i < 5; i++) dot(ax - 6 + i * 3, ay + 6 + ((G.t - this.shake.t0) * 30 + i * 5) % 12, '#7a7a90');
      }
      if (!this.toss && !this.hop && !this.down && this.n < this.need)
        for (const id of this.choices()) { const [ax, ay] = W(id); drawSparkle(ax, ay - 5, t + ax * .1, true); }
      const c = this.toss;
      if (c) {
        let p;
        if (!c.landed) p = arc(c.from, c.to, (G.t - c.t0) / .45, 14);
        else if (st.wobbly.includes(c.id)) {                         // off it rolls, and back to her hand
          const k = (G.t - c.at) / 1.3, ground = [c.to[0] + 9, rock.base + 6];
          p = k < .45 ? arc(c.to, ground, k / .45, 4) : arc(ground, hand(), (k - .45) / .55, 16);
        }
        if (p) feet('treat_carrot', p[0], p[1] + 4);
        else if (c.landed && (!this.hop || G.t < this.hop.t0 + .6)) feet('treat_carrot', c.to[0] + 6, c.to[1] + 1);
      }
    },
    abort() { delete W_.goat; },
  });
  say('Here, little one! Carrots from the garden! Let’s find you a safe way down.', 3.4);
}

// ------------------------------------------------------------------ the red panda: shush the pups
function pandaGame() {
  const r = R('redpanda'), [bx, by] = r.bough, [fx, fy] = r.foot, tx = r.trunk[0] - 8;
  const pos = p => p < .35 ? [bx + (tx - bx) * ease(p / .35), by] : [tx + (fx - tx) * ease((p - .35) / .65), by + (fy - by) * ease((p - .35) / .65)];
  W_.redpanda = {phase: 'game', t: G.t};
  const dogs = () => [pup].concat(tag.on ? [tag] : []);
  const nameOf = d => d.key === 'grey' ? 'Yuuki' : 'Pika';
  mgStart({k: 'redpanda', need: 3, how: 'It’s creeping down! Keep the pups quiet: tap whichever one is about to bark.',
    p: 0, pause: G.t + 1.2, ex: null, next: G.t + 2.2, scare: 0, hushed: 0, barks: 0, who: 0,
    tick(dt) {
      if (this.done) return;
      if (G.t > this.pause) this.p = Math.min(1, this.p + dt / 11);
      const e = this.ex;
      if (e && !e.hushed && G.t > e.t0 + e.dur) {                     // too late: a yip, and it scrambles back up
        e.d.act = 'down_bark'; e.d.actUntil = G.t + .9; e.barked = true;
        bubble(nameOf(e.d) === 'Yuuki' ? 'Yip yip!' : 'Yip!', e.d.x, e.d.y - 26, 1.2, nameOf(e.d));
        this.p = Math.max(0, this.p - .22); this.pause = G.t + 1.2; this.scare = G.t + 1.4; this.barks++;
        setTimeoutGame(() => { if (mgOn('redpanda')) mgSay(this.barks > 1 ? 'Watch for the one wiggling with a “!”.' : 'Oh! It scrambled back up. Tap a pup before it barks.', 2.8); }, 1);
        this.ex = null; this.next = G.t + 2.4 + this.barks * .4;
      }
      if (e && e.hushed && G.t > e.hushed + .3) { this.ex = null; this.next = G.t + 1.8 + rand() * 1.4 + this.barks * .4; }
      if (!this.ex && G.t > this.next && this.p < .93 && this.hushed + this.barks < 6) {
        const ds = dogs(), d = ds[this.who++ % ds.length];
        this.ex = {d, t0: G.t, dur: 1.9 + this.barks * .35};
        d.act = 'down_happy'; d.actUntil = G.t + 9;
      }
      for (const d of dogs()) if (d.act && d.actUntil > G.t + 8 && (!this.ex || this.ex.d !== d)) { d.act = null; d.actUntil = 0; }
      if (this.p >= 1 && !this.done) {
        this.done = true; this.n = this.need; mgHint();
        say('It made it! Good girls, both of you.', 2.6);
        const [x, y] = r.foot;
        setTimeoutGame(() => { if (!mgOn('redpanda')) return; heartsAt(x, y - 24); }, .8);
        setTimeoutGame(() => { if (!mgOn('redpanda')) return; mgEnd(); for (const d of dogs()) { d.act = null; d.actUntil = 0; } G.busy = true; rescue('redpanda'); }, 2);
      }
      const n = Math.min(this.need - 1, Math.floor(this.p * this.need));
      if (n !== this.n && !this.done) { this.n = n; mgHint(); }
    },
    tap(x, y) {
      const e = this.ex;
      const d = dogs().find(d => Math.abs(x - d.x) < 11 && y > d.y - 22 && y < d.y + 5);
      if (e && !e.hushed && (d === e.d || (!d && Math.hypot(x - e.d.x, y - e.d.y + 9) < 20))) {
        e.hushed = G.t;
        e.d.act = e.d.key === 'blonde' ? 'down_poise' : 'down_blep'; e.d.actUntil = G.t + 2.2;
        say(`Shh, ${nameOf(e.d)}!`, 1.4);
        this.hushed++;
        return;
      }
      if (d) { mgSay(`${nameOf(d)} is being very good. Watch for the wiggly one.`); return; }
      mgSay('Keep an eye on the pups. If one wiggles, shush her!');
    },
    items(items, t) {
      const tree = props.find(q => q.sprite === 'old_pine');
      let [x, y] = pos(this.p), name = this.done ? 'panda_joy' : G.t < this.scare ? 'panda_teary' : G.t < this.pause ? 'panda_open' : 'panda_open';
      if (!this.done && G.t > this.pause && Math.floor(t * 6) % 2) y -= 1;          // the little shuffle of climbing
      items.push([tree ? tree.base + 1 : y, () => { if (has('blanket')) feet('blanket', fx + 14, fy + 2); feet(name, x, y); }]);
    },
    fx(t) {
      const e = this.ex;
      if (e && !e.hushed) {
        const left = e.t0 + e.dur - G.t, blink = left > .7 || Math.floor(t * 8) % 2;
        if (blink) drawBang(e.d.x, e.d.y - 34 - Math.round(Math.abs(Math.sin(t * 9))));
      }
    },
    abort() { delete W_.redpanda; for (const d of dogs()) { d.act = null; d.actUntil = 0; } },
  });
  say('Come on down, it’s safe down here… Shh, everyone.', 3.2);
}
