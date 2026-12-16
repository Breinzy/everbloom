// Records the farm loop as an MP4: pick the first radish, water, plant,
// look in the bag, watch the clock run on and the crops come up, pick them,
// brew a honey-berry tart at the cauldron, then walk to Whisperwood as the sun
// goes down and leave the tart by the hollow log for the fox kit, who brings
// strawberry seeds and digs two new beds.
//
//   node tools/video/record_farm.js OUT.mp4 [--dry] [--preview t1,t2] [--url http://localhost:8766/zone/]
//
// Starts as if she has already found the fox kit in Whisperwood (so its
// recipe is open) with one wild berry and a jar of honey in her bag.
// Needs the game served over http (python3 -m http.server -d game 8766).
const { start } = require('./harness');

(async () => {
  const h = await start(process.argv[2]);
  const { p, tick, snap, wait, until, go, look, tap, press, state, log, finish, FPS } = h;
  await p.evaluate(() => {
    G.found = ['fur', 'bush', 'prints']; G.done = true; meet('fox');
    save.bag.berries = 1;
    $('#found').textContent = '3/3';
    persist();
  });
  const bed = i => p.evaluate(i => { const b = zones.home.Z.farm.beds[i]; return [b.at[0] + 11, b.at[1] + 5]; }, i);
  const tend = async (i, hold) => { await look(...await bed(i), hold); };
  const pick = async (sel, hold) => { await press(sel); await wait(hold); };
  // smooth scroll of the open sheet, like a thumb would
  const scroll = async (to, secs) => {
    const from = await p.evaluate(() => $('#sheet-body').scrollTop);
    for (let i = 1; i <= secs * FPS; i++) {
      const k = i / (secs * FPS), e = k * k * (3 - 2 * k);
      await p.evaluate(v => { $('#sheet-body').scrollTop = v; }, from + (to - from) * e);
      await tick();
    }
  };

  await snap();
  await wait(3.6);                                   // the title, and the garden tip
  log('pick the first radish');
  await tend(5, 2.2);
  log('water the carrot');
  await tend(6, 2.4);
  log('plant a radish, water it');
  await tend(9, .9);
  await pick('[data-plant="radish"]', 1.1);
  await tend(9, 2.2);
  log('plant a carrot, water it');
  await tend(10, .9);
  await pick('[data-plant="carrot"]', .8);
  await tend(10, 2.0);
  log('a look in the bag');
  await press('#bag'); await wait(1.6);
  await pick('[data-item="radish"]', 1.8);
  await pick('[data-item="seed_carrot"]', 1.8);
  await press('#sheet-x'); await wait(.7);
  log('time passes');
  await p.evaluate(() => EB.warp(16 * 60, 4.5));
  await wait(5.2);
  log('pick everything');
  for (const i of [9, 6, 10]) await tend(i, 1.3);
  await wait(1);
  log('berries from the bush');
  const bush = await p.evaluate(() => zones.home.Z.spots.find(s => s.id === 'berrybush').at);
  await look(...bush, 2.2);
  log('the cauldron');
  const c = await p.evaluate(() => zones.home.Z.cauldron.at);
  await look(...c, 1.6);
  const max = await p.evaluate(() => $('#sheet-body').scrollHeight - $('#sheet-body').clientHeight);
  await scroll(max, 3.2); await wait(1.4);
  await scroll(0, 1.4); await wait(.6);
  await pick('[data-brew="tart"]', 3.4);
  log('off to Whisperwood as the sun goes down');
  await p.evaluate(() => EB.warp(2 * 3600 + 50 * 60, 16));
  await go([[230, 205], [280, 150], [296, 90]]);
  await tap(300, 50);                                // up the path and out of the garden
  await until(() => EB.state().zone === 'whisperwood' && EB.state().idle);
  await wait(1.2);
  await go([[300, 1070], [296, 1000], [300, 950], [299, 862], [296, 760], [292, 690], [289, 652], [300, 612]]);
  log('the hollow log');
  const lg = await p.evaluate(() => [Z.log[0] + 20, Z.log[1] + 9]);
  await look(...lg, 0);
  await until(() => !document.querySelector('#gift').classList.contains('hide'), 12);
  await wait(3.6);
  await press('#gift-ok'); await wait(2.4);
  await press('#bag'); await wait(2.6);
  console.log('bag', JSON.stringify((await state()).bag), 'beds open', await p.evaluate(() => save.open));
  await finish();
})();
