// Shared by the recorders: opens the game with ?record (time only moves when
// we step it, so every video frame is exactly 1/60 s of game time however long
// the screenshot takes), and gives a script the things a player does: tap,
// walk through waypoints, walk up to something and look at it, press a button.
// finish() writes the frames out as an H.264 MP4 with ffmpeg.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const FPS = 60;

async function start(out, query) {
  const DRY = process.argv.includes('--dry');
  const urlArg = process.argv.indexOf('--url');
  const URL = (urlArg > 0 ? process.argv[urlArg + 1] : 'http://localhost:8766/zone/') + '?record' + (query || '');
  // --preview 14,27.5 with --dry: screenshot just those moments (seconds) to check framing
  const prevArg = process.argv.indexOf('--preview');
  const PREVIEW = prevArg > 0 ? process.argv[prevArg + 1].split(',').map(s => Math.round(+s * FPS)) : [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zone-frames-'));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL);
  await p.waitForFunction(() => window.EB && window.EB.ready, null, { timeout: 20000 });

  // JPEG frames at the page's full 2x resolution (much quicker to write than PNG)
  const grab = file => p.screenshot({ path: file, type: 'jpeg', quality: 96 });
  let n = 0;
  const snap = () => !DRY ? grab(path.join(dir, String(n).padStart(5, '0') + '.jpg'))
    : PREVIEW.includes(n) ? p.screenshot({ path: `${out}.${(n / FPS).toFixed(1)}s.png` }) : null;
  const tick = async () => { await p.evaluate(ms => EB.step(ms), 1000 / FPS); n++; await snap(); };
  const wait = async s => { for (let i = 0; i < Math.round(s * FPS); i++) await tick(); };
  const until = async (fn, max = 25) => {
    for (let i = 0; i < max * FPS; i++) { if (await p.evaluate(fn)) return; await tick(); }
    throw new Error('never happened: ' + fn);
  };
  const tap = (x, y) => p.evaluate(([x, y]) => EB.tap(x, y), [x, y]);
  const press = sel => p.evaluate(s => EB.press(s), sel);
  const state = () => p.evaluate(() => EB.state());
  const log = msg => console.log(`${(n / FPS).toFixed(1)}s  ${msg}`);
  // the part of the screen a thumb would tap: clear of the clock above and the buttons below
  const safe = cam => [cam[0] + 14, cam[1] + 58, cam[0] + 195 - 14, cam[1] + 368];
  const inside = (b, x, y) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
  // walk through waypoints the way a player would: tap the next one if it's on
  // screen, otherwise tap toward it at the edge of the screen and tap again as
  // the view scrolls. Stops early once `stopWhenSeen` is on screen.
  async function go(pts, stopWhenSeen) {
    for (let k = 0; k < pts.length; k++) {
      const [tx, ty] = pts[k], last = k === pts.length - 1;
      for (let hop = 0; hop < 20; hop++) {
        const s = await state(), box = safe(s.cam);
        if (stopWhenSeen && inside(box, ...stopWhenSeen)) return;
        const [wx, wy] = s.witch;
        let x = tx, y = ty;
        const final = inside(box, tx, ty);
        if (!final) {
          const dx = tx - wx, dy = ty - wy;
          let t = 1;
          if (dx) t = Math.min(t, ((dx > 0 ? box[2] : box[0]) - wx) / dx);
          if (dy) t = Math.min(t, ((dy > 0 ? box[3] : box[1]) - wy) / dy);
          t = Math.max(.15, t * .96);
          x = Math.round(wx + dx * t); y = Math.round(wy + dy * t);
        }
        await tap(x, y);
        await wait(.1);
        const near = final && last ? 0 : final ? 14 : 30;
        for (let i = 0; i < 30 * FPS; i++) {
          const st = await state();
          if (st.idle || Math.hypot(st.witch[0] - x, st.witch[1] - y) <= near) break;
          if (stopWhenSeen && inside(safe(st.cam), ...stopWhenSeen)) return;
          await tick();
        }
        if (final) break;
      }
    }
  }
  // walk up to something and look at it: tap it (once it's on screen), wait for her to get there
  async function look(x, y, hold) {
    let s = await state();
    if (!inside(safe(s.cam), x, y)) await go([[x, y]], [x, y]);
    await tap(x, y);
    await wait(.2);
    for (let i = 0; i < 30 * FPS && !(await state()).idle; i++) await tick();
    await wait(hold);
  }


  async function finish() {
    const off = await p.evaluate(() => EB.offscreen);
    if (off.length) errs.push('taps off screen: ' + JSON.stringify(off));
    log('done');
    await b.close();
    if (errs.length) { console.error('page errors:\n' + errs.join('\n')); process.exitCode = 1; }
    if (DRY) { fs.rmSync(dir, { recursive: true, force: true }); return; }
    const secs = n / FPS;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg'),
      '-vf', `fade=t=in:st=0:d=0.6,fade=t=out:st=${(secs - 1).toFixed(2)}:d=1`,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
    fs.rmSync(dir, { recursive: true, force: true });
    console.log(`wrote ${out}: ${n + 1} frames, ${secs.toFixed(1)} s`);
  }
  return { p, FPS, snap, tick, wait, until, tap, press, state, log, safe, inside, go, look, finish };
}
module.exports = { start, FPS };
