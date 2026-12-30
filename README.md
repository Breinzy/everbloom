# everbloom

A cosy pixel-art game for a phone: tend a garden, rescue shy animals, and give every friend a home.

| | |
|---|---|
| `game/zone/` | the game: plain scripts, no build step. Serve `game/` and open `zone/` |
| `game/app/` | the icon, launch pictures, manifest and offline worker |
| `tools/art/` | everything that's drawn, in Python |
| `tools/app/build.py` | makes `dist/`, the app: put it on any https address |
| `tools/art/ink.py` | the last step for any picture: matching inks and fuller colours, painted into the file |
| `tests/` | checks on her saved game, the app, and how light it is |

    python3 tools/app/build.py          # dist/, ready to go online
    node tests/saves.js                 # two tabs, a phone that won't read or write, a damaged save
    node tests/transfer.js              # her game from one phone to another
    node tests/puzzles.js               # the fox and the hedgehog: no way to get stuck, and the help says the right thing
    node tests/speed.js                 # it's painted small, from plain pictures, and rests when it can
    node tests/pictures.js              # every small picture is there, on a phone that hands back empty ones too
    node tests/newcomers.js             # who moves in by themselves, and never before the friend they look like is found
    node tests/view.js                  # whatever the view turns to, it comes back to her
    node tests/picks.js                 # her pickaxe, and the better ones made at the benches in the mine
    node tests/campfire.js              # the campfire: off the path, hiding nobody, and only the fire asks about a fire
    node tests/dress.js                 # hats: Pearl’s letter and basket, the Dress button, and somewhere to put a hat on everybody
    node tests/outfits.js               # her own clothes, and the hats and outfits that have to be earned
    node tests/projects.js              # everything new is earned: a job for each, a letter at a time, and Bram’s map
    node tests/glasshouse.js            # the Butterfly House: keeping bugs, jars, and the harder bugs and fish
    node tests/longacre.js              # the Long Acre: the gate, buying land, the flower field, the orchard and the show ring
    node tests/teagarden.js             # the tea garden: pouring, a whole round, the recipes, the tip jar and doing it up
    node tests/rooms.js                 # the four rooms on the farmhouse: the plans, the doors, bath time, the balloons, photographs and the telescope
    node tests/nests.js                 # three nests, four-hour eggs, weather in jars, who shares the treat, and wood in the woods
    node tests/herd.js                  # a lot of animals: the dinner bell, supper for everybody, and neighbours who’d like one
    node tests/island.js                # Coconut Island: rowing there, the four animals and their games, golden shells and prizes
    node tests/app.js                   # installs, plays without signal, updates as it opens

The checks need Playwright. `python3 -m world.appicon` (from `tools/art/`) draws the icon again, and
`node tools/app/pictures.js` the launch pictures. [animal_rescue.md](animal_rescue.md) is how the
rescues work, and [SAVE_FORMAT.md](SAVE_FORMAT.md) how a saved game is kept and moved.
