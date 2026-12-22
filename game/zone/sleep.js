'use strict';
// ------------------------------------------------------------------ bedtime
// The valley keeps its own clock (game.js), and it only runs while she plays. Her
// bed in the cabin moves it on: tap it and pick an hour, from a nap to the next
// morning. A morning brings what happens overnight: the post, the tree, whoever's
// moved in. The garden, the berries and the gifts go by real hours and days, so
// they're no quicker for it (though rain in the night waters it). Near midnight she starts to yawn;
// at 2 am she nods off wherever she is, and the pups see her home to wake at 6.
// Nothing is lost. Loaded after mail.js; shares the page's globals.

const HR = 3600e3;
const WAKE_HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1];
const ampm = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
function timeText(ms) {
  const d = new Date(ms), h = d.getHours(), m = Math.floor(d.getMinutes() / 10) * 10;
  return m ? `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` : ampm(h);
}
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const valleyDay = ms => new Date(ms - 6 * HR).toDateString();          // a valley day runs 6 am to 6 am
// the next time the clock reads h o'clock, at least twenty minutes away
function nextAt(h, from = clockNow()) {
  const d = new Date(from);
  d.setHours(h, 0, 0, 0);
  if (d.getTime() <= from + 20 * 6e4) d.setDate(d.getDate() + 1);
  return d.getTime();
}
const bedSpot = () => zones.cabin && zones.cabin.Z.spots.find(s => s.id === 'bed');

// ------------------------------------------------------------------ the sheet: when to wake
function openSleep() {
  const now = clockNow(), today = valleyDay(now), morning = nextAt(6, now);
  const slots = WAKE_HOURS.map(h => nextAt(h, now)).filter(t => t !== morning).sort((a, b) => a - b);
  const later = slots.filter(t => valleyDay(t) === today), after = slots.filter(t => valleyDay(t) !== today);
  const chip = t => `<button class="btn sm ghost" data-wake="${t}">${ampm(new Date(t).getHours())}</button>`;
  const lede = night(now) ? 'The quilt is turned down, and it looks very inviting.' : 'A nap, maybe? The pups never say no to one.';
  openSheet('sleep', 'Your bed', 'moon',
    `<p class="lede">It’s ${timeText(now)}. ${lede}</p>` +
    `<button class="btn wake-main" data-wake="${morning}">Sleep till morning<small>${DAY_NAMES[new Date(morning).getDay()]}, 6 am</small></button>` +
    (later.length ? `<h4>Or wake up later today</h4><div class="hours">${later.map(chip).join('')}</div>` : '') +
    '<h4>Or wake up tomorrow</h4>' +
    `<div class="hours">${after.map(chip).join('')}</div>` +
    '<p class="lede small">A new morning brings the post, and anything the neighbours were up to overnight. The garden, the berries and your friends’ gifts keep real hours, like you do.</p>');
  $('#sheet-body').querySelectorAll('[data-wake]').forEach(el => el.addEventListener('click', () => sleepUntil(+el.dataset.wake)));
}

// ------------------------------------------------------------------ sleeping: the hours pass in the dark
// A shower any time in the night waters the thirsty beds.
function passTime(from, to) {
  const wet = ms => ['rain', 'storm'].includes(wxFixed || weatherOf(spellOf(ms)));
  let rained = false;
  for (let t = from; t < to && !rained; t += HR) rained = wet(t);
  if (rained || wet(to)) save.beds.forEach((b, i) => { if (b && !b.wet && !b.ripe && isOpen(i)) soak(b); });
}
function sleepUntil(t, nodded) {
  if (G.sleeping || !save) return;
  closeSheet();
  show('#bubble', false);
  witch.path = []; witch.arrive = null;
  G.sleeping = {t, nodded};
  if (!nodded) save.tut.slept = 1;
  veil(1, nodded ? 1.4 : .9, () => {
    if (G.zone !== 'cabin') enterZone('cabin', 'start');     // the pups see her home
    else tuckIn();
    const from = clockNow();
    passTime(from, t);
    G.clock = t; save.clock = t;
    refreshDaily();
    persist();
    setTimeoutGame(() => veil(0, 1.1, () => { G.sleeping = null; wake(from, t, nodded); }), .9);
  });
}
// she gets up beside the bed, with the pup she had along
function tuckIn() {
  const e = Z.entries.start;
  [witch.x, witch.y] = e.witch; witch.dir = e.dir; witch.flip = false; witch.anim = `${e.dir}_idle`; witch.path = []; witch.arrive = null;
  [pup.x, pup.y] = e.pup; pup.path = [];
  updateCamera(0, true);
}
const MORNINGS = ['Yuuki stole most of the quilt again.', 'Queso slept on your feet all night.', 'Pika was up first, waiting by her bowl.',
                  'The kettle’s on, and the garden is waiting.', 'Somebody snored all night. Everyone blames Yuuki.'];
const NAPS = ['Queso joined in halfway through.', 'Yuuki snored the whole time.', 'Pika kept watch. Mostly.', 'Nothing beats a nap with the pups.'];
const pickLine = a => a[Math.floor(Math.random() * a.length)];
function wake(from, t, nodded) {
  const d = new Date(t), when = `${DAY_NAMES[d.getDay()]}, ${timeText(t)}`;
  if (nodded) toast('You nodded off at 2 am', `Yuuki and Pika nudged you home to bed. Good morning! ${when}.`, 'moon');
  else if (valleyDay(t) !== valleyDay(from)) toast(d.getHours() < 12 ? 'Good morning!' : 'What a long sleep!', `${when}. ${pickLine(MORNINGS)}`, 'sun');
  else toast('What a lovely nap', `${when}. ${pickLine(NAPS)}`, night(t) ? 'moon' : 'sun');
}

// ------------------------------------------------------------------ late at night
let btAcc = 0;
function bedtimeTick(dt) {
  if ((btAcc += dt) < .5) return;
  btAcc = 0;
  if (RECORD || !save || G.intro || G.sleeping || modal()) return;
  const now = clockNow(), h = new Date(now).getHours();
  if (h >= 2 && h < 6) { sleepUntil(nextAt(6, now), true); return; }
  if (h > 1) return;
  const key = valleyDay(now);                                    // midnight: a yawn, and the first time, why
  if (save.tut.late === key) return;
  save.tut.late = key; persist();
  if (!save.tut.lateTold) {
    save.tut.lateTold = 1;
    toast('It’s getting late', 'Your bed is in the cabin. Stay up past 2 am and you’ll nod off wherever you are.', 'moon');
  } else bubble('*Yawn*… bedtime soon.', witch.x, witch.y - 60, 2.6);
}
const _farmTickSl = farmTick;
farmTick = function (dt) { _farmTickSl(dt); bedtimeTick(dt); };

// ------------------------------------------------------------------ tapping the bed
const _lookAtSl = lookAt;
lookAt = function (s) {
  if (G.zone === 'cabin' && s.id === 'bed' && !G.intro && save) {
    witch.dir = 'up';
    openSleep();
    return;
  }
  return _lookAtSl.apply(this, arguments);
};

// Queso likes the foot of the bed: a tap on him pats him, a tap anywhere else on the bed is for her
const _cabinTapSl = cabinTap;
cabinTap = function (x, y) {
  const s = G.zone === 'cabin' && save && !G.intro && bedSpot();
  if (s && Math.hypot(x - s.at[0], y - s.at[1]) < s.r && !mates.some(m => Math.abs(x - m.x) < 7 && y > m.y - 14 && y < m.y + 3)) {
    walkTo(s.stand[0], s.stand[1], () => setTimeoutGame(() => lookAt(s), .2));
    return true;
  }
  return _cabinTapSl.apply(this, arguments);
};

// late at night, Up next says so
const _readyIdeasSl = readyIdeas;
readyIdeas = function () {
  const out = _readyIdeasSl(), h = new Date(clockNow()).getHours(), b = bedSpot();
  if ((h >= 22 || h < 2) && b) out.unshift({key: 'bed', icon: 'moon', text: 'Time for bed', zone: 'cabin', at: b.at,
    plain: 'It’s late. Tap your bed in the cabin to sleep till morning, or till any hour you like.'});
  return out;
};
const _nxAllSl = nxAll;
nxAll = function () {
  const all = _nxAllSl(), i = all.findIndex(o => o.key === 'bed');
  if (i > 0) all.unshift(all.splice(i, 1)[0]);
  return all;
};
TIPS.push({key: 'bed', text: 'Tap your bed to sleep', at: () => { const b = bedSpot(); return b && [b.at[0], b.at[1] - 14]; },
           when: () => Z.id === 'cabin' && night() && idleFor(2), done: () => save.tut.slept, secs: 9});
