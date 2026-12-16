// Records a visit to Bramblebrook as an MP4: down the path from home (the
// brambles cleared now the fox kit lives there), into town, and round the
// neighbours: Mari at the clinic, June at her flower cart, Rosie on her bench
// (a gift of the very thing she was wishing for), Bram by the fountain. The
// clock runs on and everyone moves to their afternoon spots: Felix at the
// store counter, Theo on the bridge, Bram off to his jetty. Then the sun goes
// down, the lamps come on, and the journal shows her new friends.
//
//   node tools/video/record_town.js OUT.mp4 [--dry] [--preview t1,t2] [--url http://localhost:8766/zone/]
//
// Starts as if the fox kit is already home, with a little of everything in
// her bag. Needs the game served over http (python3 -m http.server -d game 8766).
const { start } = require('./harness');

(async () => {
  const h = await start(process.argv[2]);
  const { p, tick, snap, wait, until, go, look, tap, press, state, log, finish, FPS } = h;
  await p.evaluate(() => {
    G.found = ['fur', 'bush', 'prints']; G.done = true; meet('fox');
    save.rescued.push('fox'); save.open += 2;
    Object.assign(save.bag, {berries: 3, honey: 2, radish: 2, carrot: 2, strawberry: 2, seed_strawberry: 2});
    $('#found').textContent = '3/3';
    persist();
    enterZone('home', 'start');
    witch.x = 242; witch.y = 400; pup.x = 256; pup.y = 404; witch.dir = 'down';
    updateCamera(0, true);
  });
  // say hello to someone: walk over, chat, and (optionally) stay a while
  const talk = async (key, hold) => {
    const f = (await state()).folk[key];
    log(`talk to ${key}`);
    await look(f.x, f.y - 20, hold);
  };
  const bye = async hold => { await press('#talk-bye'); await wait(hold); };
  const scroll = async (to, secs) => {
    const from = await p.evaluate(() => $('#sheet-body').scrollTop);
    for (let i = 1; i <= secs * FPS; i++) {
      const k = i / (secs * FPS), e = k * k * (3 - 2 * k);
      await p.evaluate(v => { $('#sheet-body').scrollTop = v; }, from + (to - from) * e);
      await tick();
    }
  };

  await snap();
  await wait(2.4);
  log('down the south path, where the brambles were');
  await go([[240, 500]]);
  await tap(240, 556);                               // just above the buttons: on through the gap
  await until(() => EB.state().zone === 'town' && EB.state().idle);
  await wait(3.2);                                   // Bramblebrook's title, and the tip
  await talk('mari', 3.6);
  await bye(.5);
  await go([[230, 236]]);
  await talk('june', 3.4);
  await bye(.4);
  await talk('rosie', 3.2);
  log('a gift: whatever she is wishing for');
  const wish = await p.evaluate(() => wishOf('rosie'));
  await press('#talk-gift'); await wait(1.6);
  await press(`[data-gift="${wish}"]`); await wait(3.8);
  await bye(.4);
  await talk('bram', 3.2);
  await bye(.4);
  log('the afternoon: everyone moves on');
  await p.evaluate(() => EB.warp(22 * 60, 2));      // 4 pm: Bram heads for his jetty
  await wait(2.6);
  await go([[200, 430], [150, 520]]);
  await talk('felix', 3.4);
  await bye(.4);
  await go([[198, 600]]);
  await talk('theo', 3.6);
  await bye(.4);
  log('Bram on his jetty');
  await go([[250, 690]]);
  await until(() => !EB.state().folk.bram.moving, 30);
  await wait(.6);
  await talk('bram', 3.4);
  await bye(.4);
  log('the sun goes down');
  await p.evaluate(() => EB.warp(3 * 3600 + 20 * 60, 4));
  await go([[200, 600], [200, 470]]);
  await wait(2.2);
  await press('#journal'); await wait(1.6);
  const max = await p.evaluate(() => $('#sheet-body').scrollHeight - $('#sheet-body').clientHeight);
  await scroll(max, 3); await wait(2.2);
  await press('#sheet-x'); await wait(1.6);
  await finish();
})();
