// A better pickaxe. Ten of a depth's ore makes the next one, at any of Hazel's benches in the
// mine (one on every landing): copper, then iron, silver and gold. Each breaks the next ore down,
// and takes a tap less at any rock that takes more than one. Nothing to carry anywhere, and
// nobody to find: when she's enough ore the bench says so, and so does the way in.
//
// save.mine: {pick: 0 the old one, 1 copper .. 4 gold, pickTold: the last one she's been told she can make}
// Loaded after lessons.js; shares the page's globals.

const PK_NEED = 10;
const PICKS = [
  {name: 'old pickaxe', icon: 'pickaxe', metal: MA_PICK},
  {name: 'copper pickaxe', icon: 'pick_copper', ore: 'copper', opens: 'iron', metal: {...MA_PICK, hi: '#ffe4c8', steel: '#e8985c', steelD: '#b86a3a', back: '#74402a', tip: '#fff4e4'}},
  {name: 'iron pickaxe', icon: 'pick_iron', ore: 'iron', opens: 'silver', metal: {...MA_PICK, hi: '#cfdcfa', steel: '#7f94c0', steelD: '#566894', back: '#343f5e', tip: '#f2f6ff'}},
  {name: 'silver pickaxe', icon: 'pick_silver', ore: 'silver', opens: 'gold', metal: {...MA_PICK, hi: '#ffffff', steel: '#e4ecf4', steelD: '#b2c0d2', back: '#7888a2', tip: '#ffffff'}},
  {name: 'gold pickaxe', icon: 'pick_gold', ore: 'gold', opens: 'moonsteel', metal: {...MA_PICK, hi: '#fff6c0', steel: '#f4c84c', steelD: '#c08c2a', back: '#7c5518', tip: '#fffde8'}},
];
const PK = {held: null, wait: 0};
const pkNow = () => Math.min(PICKS.length - 1, mineS().pick || 0);
const pkNext = () => pkNow() + 1 < PICKS.length ? pkNow() + 1 : 0;
const pkReady = () => { const n = pkNext(); return !!n && has(PICKS[n].ore, PK_NEED); };
const pkMetal = () => PICKS[pkNow()].metal;
const pkOre = n => lc(ITEMS[PICKS[n].ore].name);
// where the nearest bench is, from down here: this landing, or the next one down
const pkBench = m => m.landing ? 'right here on this landing' : `on floor ${Math.ceil(m.n / 5) * 5}`;
const pkFloors = n => { const d = MN_DEPTHS.findIndex(D => D.ore === PICKS[n].ore); return `floors ${d * 10 + 1} to ${d * 10 + 9}`; };

// a rock her pickaxe can't break: what would, and where it comes from
function pkHard(m) {
  const n = pkNext(), was = `Too hard for your ${PICKS[pkNow()].name}.`;
  return pkReady() ? `${was} But you’ve enough ${pkOre(n)} for a better one! Hazel’s bench is ${pkBench(m)}.`
    : `${was} Ten ${pkOre(n)} makes a better one. Look on ${pkFloors(n)}.`;
}

// ------------------------------------------------------------------ at the bench
const _mnThingPK = mnThing;
mnThing = function (t) {
  _mnThingPK(t);
  if (t.id !== 'bench') return;
  const f = witch.arrive;
  if (!f) return;
  witch.arrive = () => {
    const n = pkNext(), hurt = glHp() < glMax();
    f();                                                                   // a sit down, first, and her hearts mended
    if (!n) return;
    if (pkReady()) { setTimeoutGame(() => { if (mm() && !modal() && !G.fade) pkOpen(); }, hurt ? 1.6 : .5); return; }
    if (!hurt) bubble(`A sit on Hazel’s bench. Ten ${pkOre(n)} would make a better pickaxe here. ${save.bag[PICKS[n].ore] ? `You’ve got ${save.bag[PICKS[n].ore]}.` : `It’s on ${pkFloors(n)}.`}`, witch.x, witch.y - 60, 4);
  };
};
function pkOpen() {
  const n = pkNext();
  if (!n) return;
  const A = PICKS[pkNow()], B = PICKS[n], have = save.bag[B.ore] || 0;
  openSheet('pick', 'Hazel’s bench', 'm_' + B.ore,
    '<p class="lede">There’s a hammer under the seat, and a little stove. Hazel mended everything herself.</p>' +
    `<div class="pkswap"><div>${img(A.icon, 1.25)}<small>${cap(A.name)}</small></div><b>›</b><div>${img(B.icon, 1.25)}<small>${cap(B.name)}</small></div></div>` +
    `<div class="need">${img('m_' + B.ore, .6)}<div style="flex: 1">Ten ${pkOre(n)}<small>You have ${have}.</small></div></div>` +
    `<div class="need">${img('m_' + B.opens, .6)}<div style="flex: 1">Breaks ${lc(ITEMS[B.opens].name)}<small>And big rocks take fewer taps.</small></div></div>` +
    `<button class="btn" id="pk-make" type="button"${have < PK_NEED ? ' disabled' : ''}>Make it</button>`);
  $('#pk-make').addEventListener('click', pkMake);
}
function pkMake() {
  if (sheetOpen() !== 'pick' || !pkReady() || !mm()) return;               // (a second tap, quick: the card's gone already)
  const n = pkNext(), B = PICKS[n], m = mm();
  together(() => { take(B.ore, PK_NEED); mineS().pick = n; });              // hers from this moment, whatever happens next
  for (const r of m.rocks.values()) if (r.hp > 1) { r.hp--; r.max = Math.max(1, r.max - 1); }
  closeSheet(); show('#bubble', false);
  mnFX('forge');
  PK.held = {icon: B.icon, t: G.t + .95};
  setTimeoutGame(() => {
    mnFX('sparkle', {x: witch.x, y: witch.y});
    hearts.push({x: witch.x - 8, y: witch.y - 50, t: G.t}); hearts.push({x: witch.x + 8, y: witch.y - 54, t: G.t + .15});
  }, .95);
  setTimeoutGame(() => {                                                   // (once she's had a good look at it: the note sits right over her head up there)
    toast(`A ${B.name}!`, `It breaks ${lc(ITEMS[B.opens].name)}, on ${pkOpens(n)}, and big rocks take fewer taps.`, B.icon);
  }, 2.9);
}
const pkOpens = n => `floors ${n * 10 + 1} to ${n * 10 + 9}`;

// ------------------------------------------------------------------ letting her know
// Ten in the bag: said once for each pickaxe, down the mine, when nothing else is being said
const _mineTickPK = mineTick;
mineTick = function (dt) {
  _mineTickPK(dt);
  if (!save || !mm() || (PK.wait -= dt) > 0) return;
  PK.wait = .5;
  const n = pkNext();
  if (!n || mineS().pickTold >= n || !pkReady() || modal() || speaking() || !lull(1)) return;
  mineS().pickTold = n; persist();
  toast(`Enough for a ${PICKS[n].name}!`, `Ten ${pkOre(n)}. Make it at Hazel’s bench, ${pkBench(mm())}.`, PICKS[n].icon);
};
// and at the way in, where she picks how far down to go
const _caveMouthPK = caveMouth;
caveMouth = function () {
  const on = _caveMouthPK(), n = pkNext(), at = $('#sheet-body .picks');
  if (on && at && pkReady()) at.insertAdjacentHTML('beforebegin', `<div class="need" style="margin-bottom: 8px">${img(PICKS[n].icon, .7)}<div style="flex: 1">Enough for a ${PICKS[n].name}<small>${mineS().landings.length ? 'Make it at Hazel’s bench, anywhere the lift stops.' : 'Make it at Hazel’s bench, on floor 5.'}</small></div></div>`);
  return on;
};
// the new one over the bench till she makes it, and over her head when she has. After the cave's
// dark, so it's as bright as any marker, with a little light of its own
const _caveSkyPK = caveSky;
caveSky = function () {
  _caveSkyPK();
  const m = mm(), t = G.t, b = m && m.things.find(q => q.id === 'bench');
  if (PK.held && t - PK.held.t > 1.9) PK.held = null;
  if (PK.held) {
    if (t < PK.held.t) return;
    const x = witch.x, y = witch.y - 39 - Math.round(Math.min(1, (t - PK.held.t) / .2) * 4);
    pkLight(x, y - 7, 30); giftIcon(PK.held.icon, x, y); drawSparkle(x - 10, y - 10, t); drawSparkle(x + 10, y - 4, t + .5);
  } else if (b && pkReady() && Math.hypot(witch.x - b.x, witch.y - b.base - 11) > 18) {
    const y = b.base - 19 + Math.round(Math.sin(t * 2.4) * 1.4);
    pkLight(b.x, y - 7, 26); giftIcon(PICKS[pkNext()].icon, b.x, y); if (t % 2.2 < .6) drawSparkle(b.x + 7, y - 12, t);
  }
};
function pkLight(x, y, r) {
  if (!inView(x, y, r)) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(255,214,150,.34)'); g.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
for (const P of PICKS) giftImg(P.icon);
// three good knocks, and it rings
FX.forge = () => {
  const t = SND.now();
  for (let i = 0; i < 3; i++) {
    const at = t + i * .3, f = [430, 470, 520][i];
    SND.tone({t: at, f, f2: f * .82, glide: .04, type: 'triangle', d: .09, peak: .06, send: .35});
    SND.tone({t: at, f: 140, f2: 85, glide: .05, d: .09, peak: .06});
    SND.tone({t: at + .005, f: f * 3.02, d: .22, peak: .012, send: .5});
  }
};
document.head.insertAdjacentHTML('beforeend', `<style>
.pkswap { display: flex; align-items: center; justify-content: center; gap: 18px; margin: 10px 0 14px; }
.pkswap div { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 6px; min-width: 110px; min-height: 92px; }
.pkswap small { font: 500 14.5px/18px Nunito, system-ui, sans-serif; }
.pkswap b { font: 500 26px/1 Nunito, system-ui, sans-serif; color: var(--rose); }
.pkswap img { image-rendering: pixelated; }
#pk-make { width: 100%; margin-top: 14px; }
</style>`);
