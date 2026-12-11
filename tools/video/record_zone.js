// Records a walk through all nine screens of Whisperwood as an MP4: the view
// scrolls with her from the Forest Gate to the Old Wall, Fern Hollow, Bramble
// Bend, the Old Oak, the North Trail, the Bee Meadow, the Lily Pond and back
// to the clearing for the first clue.
//
//   node tools/video/record_zone.js OUT.mp4 [--dry] [--preview t1,t2] [--url http://localhost:8766/zone/]
//
// Needs the game served over http (python3 -m http.server -d game 8766).
const { start } = require('./harness');

(async () => {
  const { tick, snap, wait, go, look, press, state, log, finish, FPS } = await start(process.argv[2], '&zone=whisperwood');
  await snap();
  await wait(3.2);                                   // title card
  log('Forest Gate -> Old Wall');
  await go([[300, 1070], [398, 1046]]);
  await look(457, 980, 2.4);
  log('-> Fern Hollow');
  await go([[350, 1062], [298, 1008], [200, 1004]]);
  await look(92, 1000, 2.4);
  log('-> Bramble Bend: berries');
  await go([[120, 880]]);
  await look(71, 700, 2.6);
  log('-> over the bridge to the Old Oak');
  await go([[106, 664], [104, 592], [116, 480]]);
  await look(66, 256, 2.6);
  log('-> North Trail sign');
  await go([[186, 338], [288, 326], [298, 230]]);
  await look(316, 124, 2.4);
  log('-> Bee Meadow: honey');
  await go([[340, 250], [430, 252]]);
  await look(468, 240, 2.6);
  log('-> down the trail, into the clearing');
  await go([[298, 246], [296, 420], [270, 540], [287, 622], [284, 692]]);
  log('-> Lily Pond: the frog');
  await go([[340, 774], [430, 726]]);
  await look(494, 650, 2.6);
  log('-> back to the clearing: a clue');
  await go([[430, 726], [388, 752]]);
  await look(342, 686, 0);
  for (let i = 0; i < 4 * FPS && !(await state()).card; i++) await tick();
  await wait(3);
  await press('#card-ok'); await wait(1.4);
  console.log('bag', JSON.stringify((await state()).bag), 'found', JSON.stringify((await state()).found));
  await finish();
})();
