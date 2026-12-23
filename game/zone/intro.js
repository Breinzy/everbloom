// ------------------------------------------------------------------ how she came here: a new game's opening
// Five little scenes, tap to go on (or Skip):
//   her flat in the city on a wet night, at the end of another long week, Alec
//   asleep on the sofa, and her wishing for a kinder sort of life, with room for
//   animals; the next morning she finds Nora's notice: Hazel, who fed every stray
//   in the valley, is gone, and Everbloom Ranch needs someone to look after her
//   animals. Alec reads it over her shoulder, and she writes back at once. The
//   drive north, the two of them up front; the ranch at dusk, empty, with Nora's
//   note on the door and the key under the flowerpot, and little eyes in the
//   woods: one of Hazel's; the first night in the cabin, where Alec takes the
//   armchair and Queso takes Alec (alec.js), and she means to find them tomorrow.
// Then the game begins in the cabin, at 7 the next morning on the valley's clock.
// The scenes are zones (the flat, the ranch, the cabin), with the sky and the
// weather in the window set by the story, except the drive: painted layers
// that scroll past her car (intro/). A soft dark veil fades between them.

let INTRO = null, carImg = null;
const introImgs = {};
const SKIES = {night: {n: 1, warm: 0}, morning: {n: 0, warm: .45}, dusk: {n: .88, warm: 1}};
const DRIVE = 14;                       // seconds on the road

// the two bits of paper in the story, on one card: Nora's notice, and her note on the door
const CARDS = {
  notice: {kick: 'Someone kind wanted', title: 'Everbloom Ranch needs a keeper',
           text: 'For fifty years Hazel kept Everbloom Ranch, at the edge of Whisperwood, and fed every stray in the valley ' +
                 'from her old cauldron. The valley called her its witch.\n\nShe’s gone now, and the ranch stands empty. ' +
                 'Her animals still come to the door at dusk, looking for her, and some of them are in trouble.\n\n' +
                 'They need someone. The farmhouse comes with it: a wood stove, a big soft bed, a garden gone wild. ' +
                 'No rent. Just be kind to them.',
           ps: 'Pets very welcome.', sig: 'Dr. Nora, the vet in Bramblebrook'},
  door: {kick: 'Pinned to the door', title: 'You came!',
         text: 'Welcome to Everbloom! The key’s under the flowerpot. There are logs by the stove and clean sheets on the bed.\n\n' +
               'Hazel’s animals will have seen you arrive. They’re shy, so go gently. I’ll leave a letter in the mailbox ' +
               'in the morning with all I know.\n\nThank you. Truly.',
         ps: '', sig: 'Nora'},
};

const BEATS = [
  {scene: 'flat', sky: 'night', text: 'The city never really gets dark. Or quiet.'},
  {text: 'Another long week. Alec dozed on the sofa, Queso watched the rain, and Yuuki and Pika dreamed in their basket.'},
  {text: 'She kept wishing for a different sort of life. Slower. Kinder. With room for animals.'},
  {scene: 'flat', sky: 'morning', text: 'The next morning, a notice from a little valley up north caught her eye.', go: booking},
  {card: 'notice'},
  {text: '“Pets very welcome,” Alec read over her shoulder. He grinned. “That’s us, then.”', go: packing},
  {text: 'She wrote to Nora before her coffee went cold. By the end of the month, the flat was empty.'},
  {scene: 'drive', text: 'Everything that mattered fit into one little car.'},
  {text: 'Alec picked the music. The city gave way to fields, and the fields to forest.', drive: DRIVE * .5},
  {scene: 'ranch', sky: 'dusk', text: 'Everbloom Ranch, at dusk. Nobody about, and the garden gone wild.', go: arrive},
  {card: 'door'},
  {text: 'The key was under the flowerpot, just where Nora said. Then, at the edge of the woods, something rustled.', go: rustle},
  {text: 'Little eyes, watching them from the dark. Then they were gone. “One of Hazel’s,” Alec whispered.', go: eyesGo},
  {scene: 'cabin', sky: 'night', text: 'Boxes everywhere. A fire in the grate. Everyone far too tired to unpack.', go: firstNight},
  {text: 'Alec claimed the armchair by the fire. Queso claimed Alec.', go: claimed},
  {text: '“Tomorrow,” she said, “we go and find them.” Alec smiled. Queso was already asleep.', go: tomorrow},
  {text: 'Welcome home.', big: true, go: welcomeHome},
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
  if (b.card) {
    const c = CARDS[b.card];
    show('#story', false);
    $('#iletter-kick').textContent = c.kick;
    $('#iletter-title').textContent = c.title;
    $('#iletter-text').textContent = c.text;
    $('#iletter-ps').textContent = c.ps;
    $('#iletter-sig').textContent = c.sig;
    $('#iletter').classList.toggle('note', b.card === 'door');
    show('#iletter', true);
    return;
  }
  const el = $('#story-text');
  el.innerHTML = (b.who ? `<b class="who">${b.who}</b>` : '') + b.text;
  el.classList.toggle('big', !!b.big);
  $('#story').classList.toggle('up', !!b.up);                // at the top, when what's happening is at the bottom
  el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  const n = BEATS.slice(0, G.intro.step + 1).filter(x => x.scene).length;
  $('#story-dots').innerHTML = Array.from({length: SCENE_COUNT}, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('');
  show('#story', true);
  if (b.go) b.go();
}
function scene(b, done) {
  veil(1, .5, () => {
    G.sky = SKIES[b.sky] || null; G.night = b.sky ? b.sky === 'night' : undefined;
    G.drive = null; G.paneWx = null; G.camFocus = null; G.doorNote = false; G.storyEyes = null;
    alec.zone = null; alec.path = []; alec.arrive = null; alec.grin = 0;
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
    G.sky = null; G.night = undefined; G.paneWx = null; G.drive = null; G.camFocus = null; G.doorNote = false; G.storyEyes = null;
    G.intro = null;
    stage.classList.remove('intro');
    pup.mode = 'follow'; pup.napping = false; pup.lift = 0; pup.path = []; pup.happy = 0; pup.act = null;
    delete save.introPending;
    enterZone('cabin', 'start');                     // and saves her there
    G.busy = true;
    chapterCard('Chapter one', CHAPTERS[0], `${NUM[PATH.length]} friends to find`, () => {   // (evenings.js)
      G.busy = false;
      G.enteredAt = G.t; G.tipsFrom = G.t + 3.4;
      veil(0, .9);
    });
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
}
function introItems(items, t) {
  if (G.doorNote && G.zone === 'home') items.push([197.5, drawDoorNote]);       // on the farmhouse door, over the house
}
// the note pinned to the farmhouse door: a scrap of paper and a pink pin
function drawDoorNote() {
  ctx.fillStyle = '#b89a86'; ctx.fillRect(298, 171, 6, 7);
  ctx.fillStyle = '#fff6e8'; ctx.fillRect(298, 171, 5, 6);
  ctx.fillStyle = '#c9b6c4'; ctx.fillRect(299, 173, 3, 1); ctx.fillRect(299, 175, 2, 1);
  ctx.fillStyle = '#f39abc'; ctx.fillRect(300, 170, 1, 1);
}
// little eyes in the woods at dusk, glowing over the dark, and blinking now and then
const EYES = [[259, 37], [366, 34]];   // in the shadow under the trees, between the trunks
function drawStoryEyes(t) {
  const E = G.storyEyes;
  if (!E || G.zone !== 'home') return;
  const k = clamp(E.out ? 1 - (G.t - E.out) / .5 : (G.t - E.t) / .7, 0, 1);
  if (k <= 0) return;
  EYES.forEach(([x, y], i) => {
    if ((t + i * 1.3) % 2.6 < .14) return;               // a blink
    const g = ctx.createRadialGradient(x + 2, y + 1, 0, x + 2, y + 1, 7);
    g.addColorStop(0, `rgba(255,220,130,${.35 * k})`); g.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 5, y - 6, 14, 14);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = k;
    for (const dx of [0, 3]) { dot(x + dx, y, '#fff4c8'); dot(x + dx + 1, y, '#ffecaa'); dot(x + dx, y + 1, '#f6c460'); dot(x + dx + 1, y + 1, '#e8a840'); }
    ctx.globalAlpha = 1;
  });
}
const _drawGlimmersI = drawGlimmers;
drawGlimmers = function () { _drawGlimmersI(); drawStoryEyes(G.t); };

// ------------------------------------------------------------------ the scenes
const mate = (key, at, anim, o = {}) => ({key, x: at[0], y: at[1], path: [], plan: [], dir: 'down', flip: false, fi: 0, ft: 0, anim,
                                         happy: 0, held: true, until: Infinity, habit: {anim}, perch: !!o.perch, base: o.base || null});
function placeWitch(x, y, dir, flip = false) {
  [witch.x, witch.y] = nearestFree(x, y); witch.path = []; witch.arrive = null; witch.dir = dir; witch.flip = flip; witch.anim = `${dir}_idle`;
}
// Alec, where the story wants him: standing, or sat (pose) on something drawn under him (key)
function placeAlec(x, y, dir, o = {}) {
  Object.assign(alec, {zone: G.zone, x, y, dir, flip: !!o.flip, pose: o.pose || null, key: o.key || null, path: [], arrive: null,
                       alpha: 1, fade: 0, hug: 0, look: 0, grin: 0, there: true, place: null, fi: 0, ft: 0});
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
    else placeWitch(32, 143, 'up');                  // at her desk, looking for somewhere green
    if (dark) placeAlec(58, 186, 'down', {pose: 'doze', key: 188.5});   // asleep on the sofa, film still going
    else placeAlec(143, 140, 'up');                                      // making the coffee
  },
  drive() {
    G.drive = {t: 0};
    mates = [];
  },
  ranch() {
    enterZone('home', 'start');
    const cx = CAR.x + 34, cy = CAR.base + 7;           // just out of the car
    placeWitch(cx, cy, 'side', false);
    pup.mode = 'follow'; pup.napping = false; pup.lift = 0; pup.path = []; pup.act = null;
    [pup.x, pup.y] = nearestFree(cx + 16, cy + 3);
    mates = [mate('blonde', nearestFree(cx + 30, cy + 2), 'down_idle')];
    placeAlec(...nearestFree(cx - 22, cy + 4), 'side', {flip: true});     // out of the passenger side, having a stretch
    G.doorNote = true;                                   // something pinned to the door
    G.camFocus = [335, 200];
  },
  cabin() {
    enterZone('cabin', 'start');
    G.paneWx = 'sunny';
    // the pups in a heap on her bed, Alec in the armchair, and Queso by the fire, eyeing him up
    pup.mode = 'story'; pup.napping = true; pup.path = []; pup.happy = 0; pup.dir = 'down'; pup.act = null;
    [pup.x, pup.y] = [21, 104]; pup.lift = 15;
    mates = [mate('cat', [152, 112], 'down_idle'), mate('blonde', [35, 107], 'down_sleep', {perch: true, base: 119.2})];
    placeAlec(132, 113, 'down', {pose: 'sit', key: 114.4});
    placeWitch(104, 368, 'side', true);                // in at the door, among the boxes
  },
};

// ------------------------------------------------------------------ what happens in them
// the morning: she's at her desk, and the grey pup is up first, of course
function booking() {
  setTimeoutGame(() => {
    if (!G.intro || G.zone !== 'flat') return;
    witch.dir = 'down';
    pup.napping = false; pup.lift = 0;
    const out = nearestFree(pup.x, pup.y + 10);                // out of the basket first (it's solid: nobody walks across it)
    pup.path = [out, ...(findPathAround(out, nearestFree(witch.x + 16, witch.y + 6), pup) || [])];
    pup.arrive = () => { pup.dir = 'down'; pup.happy = 1.2; };
  }, 1.2);
  setTimeoutGame(() => {                                      // and Alec, with the coffee, to see what she's found
    if (!G.intro || G.zone !== 'flat') return;
    alecWalk([50, 152], () => { alec.dir = 'up'; });
  }, 2.6);
}
function packing() {
  witch.dir = 'down';
  pup.happy = 2.6;
  hearts.push({x: witch.x, y: witch.y - 58, t: G.t + .3});
  if (!alec.path.length) { alec.dir = 'down'; alec.grin = G.t + 3; hearts.push({x: alec.x, y: alec.y - 60, t: G.t + .5}); }
  const b = mates.find(m => m.key === 'blonde');
  if (b) { b.habit = {anim: 'down_idle'}; b.act = 'down_poise'; b.actUntil = G.t + 2.6; hearts.push({x: b.x, y: b.y - 26, t: G.t + .6}); }   // Pika approves, chin up
}
// up the path to the door, where a note is pinned
function arrive() {
  walkTo(300, 207, () => { witch.dir = 'up'; });
  setTimeoutGame(() => { if (G.intro && G.zone === 'home') alecWalk([318, 222], () => { alec.dir = 'up'; }); }, .8);
  const b = mates[0];
  if (b) { b.plan = [{walk: nearestFree(322, 214)}]; b.arrive = () => { b.dir = 'down'; }; }
}
// the key from under the flowerpot by the step, and then a rustle in the trees
function rustle() {
  G.doorNote = false;                                    // she's read it, and it's in her pocket
  walkTo(283, 207, () => {
    witch.dir = 'up';
    for (let k = 0; k < 8; k++) glimmers.push({x: 281 + (k - 3.5) * 1.5, y: 190, t: 0, life: 1.1, vx: (k - 3.5) * 3, vy: -12, ph: k, c: '#ffe9a8'});
    hearts.push({x: witch.x, y: witch.y - 58, t: G.t + .3});
  });
  setTimeoutGame(() => {
    if (!G.intro || G.zone !== 'home') return;
    const [ex, ey] = EYES[0];
    for (let k = 0; k < 7; k++) leaves.push({x: ex - 14 + k * 5, y: ey - 14 + (k % 3) * 3, y0: ey + 12 + (k % 4) * 3, t: 0, c: k % 2 ? '#56a05c' : '#86c26e'});
    G.storyEyes = {t: G.t + .9};
    G.bangUntil = G.t + 1.6;                             // Yuuki: !
    witch.dir = 'up';
    pup.dir = 'up'; pup.path = [];
    alec.path = []; alec.arrive = null; alec.dir = 'up';
    const b = mates[0];
    if (b) { b.dir = 'side'; b.flip = ex > b.x; b.act = 'side_bark'; b.actUntil = G.t + 1.3; b.bang = 0; }   // Pika: who goes there?
  }, 2.4);
}
// a blink, and they're gone, back into the trees
function eyesGo() {
  const [ex, ey] = EYES[0];
  if (!G.storyEyes) G.storyEyes = {t: G.t - 1};
  setTimeoutGame(() => {
    if (!G.storyEyes) return;
    G.storyEyes.out = G.t;
    for (let k = 0; k < 5; k++) leaves.push({x: ex - 10 + k * 5, y: ey - 12 + (k % 2) * 3, y0: ey + 10 + (k % 3) * 3, t: 0, c: k % 2 ? '#56a05c' : '#86c26e'});
  }, 1.8);
  const b = mates[0];
  if (b) setTimeoutGame(() => { b.dir = 'down'; b.act = 'down_poise'; b.actUntil = G.t + 2; }, 2.4);
  setTimeoutGame(() => { if (G.intro && G.zone === 'home') { alec.dir = 'side'; alec.flip = witch.x > alec.x; } }, 2.2);   // “one of Hazel’s”
}
function firstNight() {
  setTimeoutGame(() => hearts.push({x: 28, y: 80, t: G.t}), 1.2);
  walkTo(104, 160, () => { witch.dir = 'up'; });               // in among it all, towards the fire
}
// Queso, from the hearth, up onto Alec's lap, and down for the night
function claimed() {
  const cat = mates.find(m => m.key === 'cat');
  if (!cat) return;
  cat.held = true; cat.habit = {anim: 'down_idle'};
  cat.plan = [{hop: [132, 108], z: 114.7}];
  cat.arrive = () => {
    cat.perch = true; cat.base = 114.7; cat.dir = 'down'; cat.habit = {anim: 'down_sleep'}; cat.purr = G.t + 2.2;
    alec.grin = G.t + 2.6;
  };
}
// “tomorrow we go and find them”: she looks over at the two of them, and Alec smiles back
function tomorrow() {
  witch.dir = 'up';
  const cat = mates.find(m => m.key === 'cat');
  if (cat) { cat.habit = {anim: 'down_idle'}; cat.purr = G.t + 2.6; }
  setTimeoutGame(() => { alec.grin = G.t + 2.4; hearts.push({x: alec.x, y: alec.y - 46, t: G.t}); }, 1);
  setTimeoutGame(() => { if (cat) cat.habit = {anim: 'down_sleep'}; }, 3.2);
}
// and the last of the day: over to him in the armchair
function welcomeHome() {
  walkTo(155, 121, () => {
    witch.dir = 'side'; witch.flip = false;
    hearts.push({x: (witch.x + alec.x) / 2, y: alec.y - 52, t: G.t + .2});
    hearts.push({x: (witch.x + alec.x) / 2 + 5, y: alec.y - 56, t: G.t + .6});
    alec.grin = G.t + 3;
  });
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
  drawPassenger(cx, cy - f);
  drawDriver(cx, cy - f);
}
// Alec, up front beside her on the far side, a head taller: short brown hair, a brown eye, his grey hoodie
const PASSENGER = ['..llbb.', '.lbbbbb', 'bbbaaaa', 'bbaaagq', 'cbaaaa.', '.csssa.', '.kddd..'];
const PASSENGER_PAL = {l: '#966a4c', b: '#704c38', c: '#52362c', a: '#f6d6c0', g: '#4a322a', q: '#f6d6c0', s: '#d2ac9a', d: '#969aa6', k: '#b8bcc6'};
function drawPassenger(cx, cy) {
  grid(PASSENGER, cx + 34, cy + 18, PASSENGER_PAL);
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
