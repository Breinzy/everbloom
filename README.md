# everbloom

A cosy pixel-art game for a phone: tend a garden, rescue shy animals, and give every friend a home.

| | |
|---|---|
| `game/zone/` | the game: plain scripts, no build step. Serve `game/` and open `zone/` |
| `game/app/` | the icon, launch pictures, manifest and offline worker |
| `tools/art/` | everything that's drawn, in Python |
| `tools/app/build.py` | makes `dist/`, the app: put it on any https address |
| `tests/` | checks on her saved game and the app |

    python3 tools/app/build.py          # dist/, ready to go online
    node tests/saves.js                 # two tabs, a phone that won't read or write, a damaged save
    node tests/transfer.js              # her game from one phone to another
    node tests/puzzles.js               # the hedgehog's leaves: the help always says the right thing
    node tests/app.js                   # installs, plays without signal, updates between visits

The checks need Playwright. `python3 -m world.appicon` (from `tools/art/`) draws the icon again, and
`node tools/app/pictures.js` the launch pictures. [animal_rescue.md](animal_rescue.md) is how the
rescues work, and [SAVE_FORMAT.md](SAVE_FORMAT.md) how a saved game is kept and moved.
