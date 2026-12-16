// Records a day of fishing as an MP4. A rainy afternoon in Bramblebrook: Bram
// lends her his old rod, and in the mill pond, in the rain, a rainbow koi
// bites. Up the North Trail (Bram cut the brambles back) to Lakeside, out on
// the old dock for whatever's biting, and the rain clears for sunset. Then
// the Dumpling, Bram's boat, down to Gull Cove at night, where the lighthouse
// sweeps the sea and a starlight ray comes up off the pier. Home to put the
// best ones in the aquarium and cook something at the cauldron.
//
//   node tools/video/record_fishing.js OUT.mp4 [--dry] [--preview t1,t2] [--url http://localhost:8766/zone/]
//
// The two special fish are the ones the time and weather allow (a koi on a
// rainy afternoon, a ray on a clear night); the recording picks them rather
// than waiting on luck. Everything else is as it plays.
const { start } = require('./harness');

(async () => {
  const h = await start(process.argv[2], '&weather=rain&zone=town');
  const { p, tick, wait, until, go, look, tap, press, state, log, finish, FPS } = h;
  await p.evaluate(() => {
    G.found = ['fur', 'bush', 'prints']; G.done = true; meet('fox');
    save.rescued.push('fox'); save.open += 2;
    Object.assign(save.bag, {honey: 2, radish: 3, carrot: 2, bluegill: 1});
    $('#found').textContent = '3/3';
    persist();
    enterZone('town', 'start');
    updateCamera(0, true);
  });
  const castState = () => p.evaluate(() => CAST && CAST.state);
  // cast at a spot on the water, wait for the bite, hook it and reel it in
  async function fish(x, y, pick) {
    await tap(x, y);
    await until(() => CAST && CAST.state === 'wait', 20);
    await until(() => CAST && CAST.state === 'bite', 60);
    if (pick) await p.evaluate(id => { CAST.fish = id; }, pick);
    await wait(.35);
    const s = await state();
    await tap(s.witch[0], s.witch[1] - 40);           // hook it
    for (let i = 0; i < 60 && (await castState()) === 'reel'; i++) {
      await tap(s.witch[0], s.witch[1] - 40);
      await wait(.16);
    }
    await until(() => !document.querySelector('#catch').classList.contains('hide'), 10);
    log('caught ' + (await p.evaluate(() => $('#catch-title').textContent)));
    await wait(3.4);
    await press('#catch-keep');
    await wait(1.6);
  }
  const bye = async hold => { await press('#talk-bye'); await wait(hold); };

  await wait(2.4);
  log('Bram lends her his rod');
  const bram = (await state()).folk.bram;
  await look(bram.x, bram.y - 20, 4.2);
  await bye(1.2);
  log('the mill pond, in the rain');
  const pond = await p.evaluate(() => Z.pond.centre);
  await go([[pond[0] - 40, pond[1] + 44]]);
  await fish(pond[0] - 36, pond[1] + 4, 'rainbowkoi');
  await wait(.6);

  log('up the North Trail to Lakeside');
  await p.evaluate(() => travel({to: 'whisperwood', entry: 'north'}));
  await until(() => EB.state().zone === 'whisperwood' && EB.state().idle);
  await wait(1.6);
  await tap(290, 50);
  await until(() => EB.state().zone === 'lake' && EB.state().idle, 30);
  await wait(3.4);                                    // the lake's title and tip
  await go([[200, 420], [158, 336], [156, 250]]);
  await fish(172, 206);
  log('the rain clears for sunset');
  await p.evaluate(() => { EB.weather('sunny'); EB.warp(3 * 3600 + 30 * 60, 4); });
  await wait(5);

  log('the Dumpling, down to Gull Cove');
  await p.evaluate(() => travel({to: 'town', entry: 'boat'}));
  await until(() => EB.state().zone === 'town' && EB.state().idle);
  await wait(.8);
  const boat = await p.evaluate(() => Z.spots.find(s => s.id === 'boat').at);
  await tap(boat[0], boat[1]);
  await until(() => EB.state().zone === 'cove' && EB.state().idle, 30);
  await wait(3.6);
  await fish(104, 108, 'starray');
  log('along the beach to the lighthouse');
  await go([[128, 236], [240, 250], [326, 200]]);
  await wait(3);

  log('home: the aquarium and the kitchen');
  await p.evaluate(() => travel({to: 'home', entry: 'start'}));
  await until(() => EB.state().zone === 'home' && EB.state().idle);
  await wait(1);
  const tank = await p.evaluate(() => Z.aquarium.at);
  await look(tank[0], tank[1], .8);
  await press('[data-in="rainbowkoi"]'); await wait(1.2);
  await press('[data-in="starray"]'); await wait(4.5);
  await press('#sheet-x'); await wait(1.4);
  const caul = await p.evaluate(() => Z.cauldron.at);
  await look(caul[0], caul[1], 1.6);
  await press('[data-cook="skewer"]');
  await wait(5);
  await finish();
})();
