// ------------------------------------------------------------------ how she came here: a new game's opening
// Five little scenes, tap to go on (or Skip):
//   her flat in the city on a wet night; a letter under the door the next
//   morning, from Marin, the vet in Bramblebrook; the drive north; Marin
//   meeting her at the ranch at dusk; the first night in the cabin.
// Then the game begins in the cabin, at 7 the next morning on the valley's clock.
// The scenes are zones (the flat, the ranch, the cabin), with the sky and the
// weather in the window set by the story, except the drive: painted layers
// that scroll past her car (intro/). A soft dark veil fades between them.

let INTRO = null, carImg = null;
const introImgs = {};
let mari = null;
const SKIES = {night: {n: 1, warm: 0}, morning: {n: 0, warm: .45}, dusk: {n: .46, warm: 1}};
const DRIVE = 14;                       // seconds on the road

const MARI_LETTER = `Dear friend,

I’m Marin, the vet in Bramblebrook. I hope you don’t mind a letter from someone you’ve never met.

At the edge of Whisperwood there’s an old ranch that has stood empty for years. Its keeper, Hazel, was the closest thing this valley had to a witch: she brewed treats in a big old cauldron, and every animal for miles came when she called. When she left, they scattered into the woods, and they’ve been lost and hungry ever since.

It needs someone kind. The cabin is yours, if you’ll have it. The key is under the flowerpot.

Come soon, and bring the pups.`;
const MARI_PS = 'P.S. Someone who loves you very much told me you’re the kindest person they know.';

const BEATS = [
  {scene: 'flat', sky: 'night', text: 'The city never really gets dark. Or quiet.'},
  {text: 'Another long week. Queso watched the rain, and Yuuki and Pika dreamed in their basket.'},
  {scene: 'flat', sky: 'morning', text: 'Then, one morning, something came under the door.', go: letterComes},
  {letter: true},
  {text: 'She read it three times. Then she started packing.', go: packing},
  {scene: 'drive', text: 'Everything that mattered fit into one little car.'},
  {text: 'The city gave way to fields, and the fields to forest.', drive: DRIVE * .5},
  {scene: 'ranch', sky: 'dusk', who: 'Marin', text: 'You made it! I’m Marin. Welcome to Everbloom Ranch.', go: arrive},
  {who: 'Marin', text: 'The key was under the flowerpot, but I wanted to see you in. The animals out there have waited a long time for someone kind.', go: keyGiven},
  {who: 'Marin', text: 'Get some rest. Come and find me in Bramblebrook when you’re settled.', go: mariGoes},
  {scene: 'cabin', sky: 'night', text: 'Boxes everywhere. A fire in the grate. Everyone far too tired to unpack.', go: firstNight},
  {text: 'Welcome home.', big: true},
];
const SCENE_COUNT = BEATS.filter(b => b.scene).length;

// the drive's layers and her car (parked at the ranch ever after)
Promise.all([fetch('intro/intro.json').then(r => r.json()), loadImage('intro/car.png'),
             ...['sky', 'far', 'mid', 'road', 'fore'].map(n => loadImage(`intro/${n}.png`).then(i => { introImgs[n] = i; }))])
  .then(([j, c]) => { INTRO = j; carImg = c; }).catch(e => console.error(e));
function drawCar(name, x, y) {
  const [sx, sy, w, h] = INTRO.cars[name];
  ctx.drawImage(carImg, sx, sy, w, h, q(x), q(y), w, h);
}

// ------------------------------------------------------------------ the story's flow
function beginStory() {
  stage.classList.add('intro');
  G.intro.step = -1; G.intro.at = G.t;
  show('#story-skip', true);
  storyNext();
}
function storyTap() {
  const I = G.intro;
  if (!I || I.busy || I.ending || G.t - I.at < .6) return;
  if (G.drive) {                                     // on the road a tap hurries on to the next stretch
    const nx = BEATS[I.step + 1];
    G.drive.t = Math.max(G.drive.t, nx && nx.drive ? nx.drive : DRIVE);
    return;
  }
  storyNext();
}
function storyNext() {
  const I = G.intro;
  if (!I || I.ending) return;
  const i = ++I.step;
  if (i >= BEATS.length) { endStory(); return; }
  const b = BEATS[i];
  I.at = G.t;
  show('#iletter', false);
  if (!b.scene) { beat(b); return; }
  I.busy = true;
  show('#story', false);
  scene(b, () => { I.busy = false; I.at = G.t; beat(b); });
}
function beat(b) {
  if (b.letter) {
    G.env = null;                                    // she's picked it up
    show('#story', false);
    $('#iletter-text').textContent = MARI_LETTER;
    $('#iletter-ps').textContent = MARI_PS;
    show('#iletter', true);
    return;
  }
  const el = $('#story-text');
  el.innerHTML = (b.who ? `<b class="who">${b.who}</b>` : '') + b.text;
  el.classList.toggle('big', !!b.big);
  el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  const n = BEATS.slice(0, G.intro.step + 1).filter(x => x.scene).length;
  $('#story-dots').innerHTML = Array.from({length: SCENE_COUNT}, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('');
  show('#story', true);
  if (b.go) b.go();
}
function scene(b, done) {
  veil(1, .5, () => {
    G.sky = SKIES[b.sky] || null; G.night = b.sky ? b.sky === 'night' : undefined;
    G.drive = null; G.paneWx = null; G.camFocus = null; G.env = null; mari = null;
    SCENES[b.scene]();
    updateCamera(0, true);
    veil(0, .7, done);
  });
}
// the end, or Skip: into the cabin, where the valley's clock starts
function endStory() {
  const I = G.intro;
  if (!I || I.ending) return;
  I.ending = true;
  show('#story', false); show('#story-skip', false); show('#iletter', false);
  veil(1, .5, () => {
    G.sky = null; G.night = undefined; G.paneWx = null; G.drive = null; G.camFocus = null; G.env = null; mari = null;
    G.intro = null;
    stage.classList.remove('intro');
    pup.mode = 'follow'; pup.napping = false; pup.lift = 0; pup.path = []; pup.happy = 0;
    delete save.introPending;
    enterZone('cabin', 'start');                     // and saves her there
    G.tipsFrom = G.t + 3.4;                          // after the title card
    veil(0, .9);
  });
}
$('#story-skip').addEventListener('click', endStory);

// ------------------------------------------------------------------ the veil between scenes
function veil(to, secs, then) {
  G.veil = {a: G.veil ? G.veil.a : 0, to, rate: 1 / secs, then};
}
function drawVeil() {
  if (!G.veil || G.veil.a <= 0) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = Math.min(1, G.veil.a);
  ctx.fillStyle = '#1b1420'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.globalAlpha = 1;
}
function introTick(dt) {
  const v = G.veil;
  if (v && v.a !== v.to) {
    v.a = v.to > v.a ? Math.min(v.to, v.a + v.rate * dt) : Math.max(v.to, v.a - v.rate * dt);
    if (v.a === v.to && v.then) { const f = v.then; v.then = null; f(); }
  } else if (v && v.then) { const f = v.then; v.then = null; f(); }
  if (G.drive && G.intro && !G.intro.busy) {
    G.drive.t += dt;
    const nx = BEATS[G.intro.step + 1];
    if (nx && nx.drive !== undefined && G.drive.t >= nx.drive) storyNext();
    else if (G.drive.t >= DRIVE) storyNext();
  }
  if (mari) {
    mari.moving = step(mari, dt, 28);
    if (!mari.moving && mari.leaving) mari.alpha = Math.max(0, mari.alpha - dt / .5);
    const anim = `${mari.dir}_${mari.moving ? 'walk' : 'idle'}`, A = PE.folk.mari.anims[anim];
    animate(mari, anim, A.frames.length, i => Array.isArray(A.ms) ? A.ms[i % A.ms.length] : A.ms, dt);
  }
}
function introItems(items, t) {
  if (mari && G.zone === 'home' && mari.alpha > 0) items.push([mari.y + .25, () => drawFolk(mari, t)]);
  if (G.env && G.zone === 'flat') {
    const e = G.env, k = Math.min(1, (G.t - e.t) / .9), y = e.y0 + (e.y1 - e.y0) * (1 - (1 - k) * (1 - k));
    items.push([y + 7, () => sprite('f_env', e.x, y)]);
  }
}

// ------------------------------------------------------------------ the scenes
const mate = (key, at, anim, o = {}) => ({key, x: at[0], y: at[1], path: [], plan: [], dir: 'down', flip: false, fi: 0, ft: 0, anim,
                                         happy: 0, held: true, until: Infinity, habit: {anim}, perch: !!o.perch, base: o.base || null});
function placeWitch(x, y, dir, flip = false) {
  [witch.x, witch.y] = nearestFree(x, y); witch.path = []; witch.arrive = null; witch.dir = dir; witch.flip = flip; witch.anim = `${dir}_idle`;
}
const SCENES = {
  flat() {
    enterZone('flat', 'start');
    const dark = G.night;
    G.paneWx = dark ? 'rain' : 'sunny';
    // the grey pup and the blonde in the basket, Queso on the sill
    pup.mode = 'story'; pup.napping = true; pup.lift = 9; pup.path = []; pup.happy = 0; pup.dir = 'down';
    [pup.x, pup.y] = Z.beds.grey;
    mates = [mate('cat', Z.beds.cat, dark ? 'down_sleep' : 'down_idle', {perch: true, base: 121.5}),
             mate('blonde', Z.beds.blonde, 'down_sleep', {base: 208.6})];
    if (dark) placeWitch(88, 130, 'up');             // at the window, watching the rain
    else placeWitch(Z.kitchen[0], Z.kitchen[1], 'up');   // putting the kettle on
  },
  drive() {
    G.drive = {t: 0};
    mates = [];
  },
  ranch() {
    enterZone('home', 'start');
    const cx = CAR.x + 34, cy = CAR.base + 7;
    placeWitch(cx, cy, 'side', false);
    pup.mode = 'follow'; pup.napping = false; pup.lift = 0; pup.path = [];
    [pup.x, pup.y] = nearestFree(cx + 16, cy + 3);
    mates = [mate('blonde', nearestFree(cx + 30, cy + 2), 'down_idle')];
    mari = {key: 'mari', x: 280, y: 213, dir: 'side', flip: true, anim: 'side_idle', fi: 0, ft: 0, path: [], alpha: 1, talking: true, moving: false};
    G.camFocus = [366, 206];
  },
  cabin() {
    enterZone('cabin', 'start');
    G.paneWx = 'sunny';
    // everyone in a heap on her bed but Queso, who has the window seat
    pup.mode = 'story'; pup.napping = true; pup.path = []; pup.happy = 0; pup.dir = 'down';
    [pup.x, pup.y] = [21, 104]; pup.lift = 15;
    mates = [mate('cat', [80, 86], 'down_sleep', {perch: true, base: 94.5}), mate('blonde', [35, 107], 'down_sleep', {perch: true, base: 119.2})];
    placeWitch(62, 128, 'side', false);
  },
};

// ------------------------------------------------------------------ what happens in them
function letterComes() {
  const [dx] = Z.door;
  setTimeoutGame(() => { if (G.zone === 'flat') G.env = {x: dx - 5, y0: Z.door[1] + 2, y1: Z.door[1] - 10, t: G.t}; }, .9);
  setTimeoutGame(() => {                             // the grey pup is up first, of course
    if (!G.intro || G.zone !== 'flat') return;
    pup.napping = false; pup.lift = 0;
    const out = nearestFree(pup.x, pup.y + 10);                // out of the basket first (it's solid: nobody walks across it)
    pup.path = [out, ...(findPathAround(out, nearestFree(dx + 8, Z.door[1] - 14), pup) || [])];
    pup.arrive = () => { G.bangUntil = G.t + 1.6; pup.dir = 'down'; pup.happy = 1.2; };
  }, 1.8);
  // over to it, round the basket, and beside it rather than in front of the pups
  setTimeoutGame(() => { if (G.intro && G.zone === 'flat') walkTo(dx - 22, Z.door[1] - 9, () => { witch.dir = 'side'; witch.flip = true; }); }, 2.6);
}
function packing() {
  witch.dir = 'down';
  pup.happy = 2.6;
  hearts.push({x: witch.x, y: witch.y - 58, t: G.t + .3});
  const b = mates.find(m => m.key === 'blonde');
  if (b) { b.habit = {anim: 'down_idle'}; b.act = 'down_poise'; b.actUntil = G.t + 2.6; hearts.push({x: b.x, y: b.y - 26, t: G.t + .6}); }   // Pika approves, chin up
}
function arrive() {
  walkTo(312, 215, () => { witch.dir = 'side'; witch.flip = false; });
  const b = mates[0];
  if (b) { b.plan = [{walk: nearestFree(330, 222)}]; b.arrive = () => { b.act = 'down_paw'; b.actUntil = G.t + 1.8; hearts.push({x: b.x, y: b.y - 24, t: G.t}); }; }   // a paw for Marin
}
function keyGiven() {
  hearts.push({x: witch.x, y: witch.y - 58, t: G.t + .2});
  for (let k = 0; k < 8; k++) glimmers.push({x: (witch.x + mari.x) / 2 + (k - 3.5) * 2, y: witch.y - 30, t: 0, life: 1.2, vx: (k - 3.5) * 2, vy: -10, ph: k, c: '#ffe9a8'});
}
function mariGoes() {
  setTimeoutGame(() => {
    if (!mari) return;
    mari.path = [[300, 223], [470, 223], [489, 320]];
    mari.leaving = true;
    witch.dir = 'side'; witch.flip = true;
  }, 1.4);
}
function firstNight() {
  setTimeoutGame(() => hearts.push({x: 28, y: 80, t: G.t}), 1.2);
}

// ------------------------------------------------------------------ the drive
function drawDrive() {
  const d = G.drive, I = INTRO;
  ctx.setTransform(S, 0, 0, S, 0, 0);
  if (!I || !introImgs.fore) { ctx.fillStyle = '#1b1420'; ctx.fillRect(0, 0, VW, VH); return; }
  // painted for a 195×422 phone screen: a bigger screen centres it, and the sky's plain
  // edges, the grass and the hills run on out to fill the rest
  const {sky, fore} = introImgs, ox = Math.floor((VW - 195) / 2), oy = Math.floor((VH - 422) / 2);
  const k = Math.min(1, d.t / DRIVE), mx = k * (I.midW - VW), fp = Math.min(.3, (I.farW - VW) / (I.midW - VW));
  if (ox > 0) { ctx.drawImage(sky, 0, 0, 1, 422, 0, oy, ox, 422); ctx.drawImage(sky, 194, 0, 1, 422, ox + 195, oy, VW - ox - 195, 422); }
  if (oy > 0) ctx.drawImage(sky, 0, 0, 1, 1, 0, 0, VW, oy);
  ctx.drawImage(sky, ox, oy);
  ctx.drawImage(introImgs.far, q(-mx * fp), oy + I.horizon - I.farH);
  ctx.drawImage(introImgs.mid, q(-mx), oy + I.midBase - I.midH);
  const ro = (mx * 1.8) % I.roadW;
  for (let x = -ro; x < VW; x += I.roadW) ctx.drawImage(introImgs.road, q(x), oy + I.roadY);
  for (let x = ox - Math.ceil(ox / 195) * 195; x < VW; x += 195) ctx.drawImage(fore, x, oy + I.roadY + I.roadH);
  const fb = oy + I.roadY + I.roadH + fore.height;
  if (fb < VH) ctx.drawImage(fore, 0, fore.height - 1, 1, 1, 0, fb, VW, VH - fb);
  const f = Math.floor(d.t / .2) % 2, cx = ox + 66, cy = oy + I.roadY + 22 - 48;
  drawCar('car' + f, cx, cy);
  drawDriver(cx, cy - f);
}
// her, at the wheel, in her own colours: hair, face, an eye, her collar
function drawDriver(cx, cy) {
  const c = k => `rgb(${pal[k.charCodeAt(0)]})`, px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(cx + x, cy + y, w, h); };
  const hair = c('l'), shade = c('b'), skin = c('a'), cloth = c('d');
  px(32, 20, 4, 1, hair); px(31, 21, 6, 1, hair);
  px(31, 22, 3, 4, hair); px(31, 25, 1, 2, shade);
  px(34, 22, 3, 4, skin); px(35, 23, 1, 1, '#3b1d3a');
  px(36, 22, 1, 1, hair);
  px(31, 26, 6, 2, cloth);
}
