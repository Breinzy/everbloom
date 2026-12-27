# Our Ranch: progress log

> **Stop before main.** This work stays on `claude/modest-wright-w1wq2x`. Never commit or push it to
> `main`, open a pull request against it, merge it, deploy it to production or change production
> settings. It ends at a private preview. The game that's live now, and the save on her phone, stay
> untouched until Alec says, in so many words, to release it. Passing tests isn't permission.

## Where the work is

| | |
|---|---|
| Branch | `claude/modest-wright-w1wq2x`, since 27 December 2026. Steps 0 to 10 were made on `claude/sweet-clarke-yuftxa`, which is for fixes to the live game now |
| Base | `49a7bff15ced6a92539a09f8199dc533e91221ec`, the same commit as `main` when this began |
| The unchanged game | app build `bfe17eab59`, 205 files kept on the phone. (It's `main` at `5fe609c`; it was `40c1c682dd` when this began. Fixes for the live game are made from `main` and brought in here too, and this number moves with them: `tests/coop/isolation.js` reads it) |
| Goes live from | `main` only (Vercel). Pushing this branch makes a preview behind Vercel's own login |
| Pages workflow | runs on a push to `main` or by hand. Not touched, never run from here |

Before every edit session, commit and push: `git branch --show-current` must say
`claude/modest-wright-w1wq2x`. Stage by path. Push with
`git push -u origin HEAD:refs/heads/claude/modest-wright-w1wq2x`, never `HEAD:main`.

A fix the live game needs while this is going on is cut from `origin/main` in its own worktree, so
none of this can go out with it.

## Baseline: the solo game, before anything changed

Run on 27 December 2026, on the unchanged `49a7bff`.

| Test | Result |
|---|---|
| saves 18, transfer 8, pictures 4, opening 9, naming 6, puzzles 8, speed 5, touch 9, leaf-touch 1, newcomers 6, roam 19 | all ok |
| app (5 checks) | all ok |
| stick (6) | all ok on its own. One check failed once while roam and a database start were running beside it; the machine was overloaded, and nothing's wrong with the game |

No failures that were there before.

## How it's made

- Solo's files (`game/zone`, `game/app`, `tools/app/build.py`) are **not changed at all**. Building the
  app from this branch must still give the fingerprint above: `tests/coop/isolation.js` checks it.
- `EB_COOP_PREVIEW=1 python3 tools/app/coop.py <folder> [--fake]` makes a private preview: the plain page,
  plus `our-ranch.html` beside it. Without the flag it does nothing; on a production build it stops.
- `our-ranch.html` starts with `game/coop/boot.js` alone. Nothing of the game loads till somebody's signed
  in and a whole ranch has come back. Then ten of solo's scripts load (walking, drawing, garden, water,
  sound) and none of its story ones: no mail, dormouse, rescues, newcomers, gifts, evenings, shop, sleep,
  playtest panel, app worker. So what the brief says to audit there (away.js, evenings.js, keep.js,
  ranch.js's preloads, store.js claiming the tab) never runs.
- `game/coop/stage.js` is the one place a solo function is swapped for a shared one, once each. The one
  text change to a solo script (only the home map loads) is made in the preview's copy, and the build
  stops if that line isn't found exactly once.
- Storage: on that page every `everbloom.*` key and the `everbloom` database refuse writes, whoever asks.
  The shared ranch's own keys start `ebranch.`.
- `game/coop/fake.js` is the server's rules in memory, for tests and for looking round alone. The shared
  ranch's page never has it: a preview with a real ranch has the practice one on a page of its own.

## Steps

| Step | State | Simulated (browser, pretend ranch) | Real backend | Real phones |
|---|---|---|---|---|
| 0 · Isolate the work | done | n/a | n/a | n/a |
| 1 · Separate the two modes | done | isolation 7, all ok | n/a | not yet |
| 2 · Two owners | done | (as above) | access 7, all ok, on a database on this computer | not yet |
| 3 · Meet at home and play fetch | done | presence 7, ball 7, all ok | presence 9, ball 7, all ok | not yet (two phones, two networks) |
| 4 · A first harvest that's safe | done | garden 15 (steps 4 and 5), all ok | garden 15, all ok | not yet |
| 5 · One finishes what the other started | done | (the same 15) | (the same 15) | not yet |
| 6 · A place at Lily Pond | done | pond-build 10 (steps 6 and 7), all ok | pond-build 10, all ok | not yet |
| 7 · Decorate and sit together | done | (the same 10) | (the same 10) | not yet |
| 8 · Go fishing together | done | fishing 7 (steps 8 and 9), all ok | fishing 7, all ok | not yet |
| 9 · A reason to go back to the pond | done, without Pond Pairs or the kept picture | (the same 7) | (the same 7) | not yet |
| 10 · Test, fix and freeze | done here; frozen for the release decision | isolation 7, story-boundary 2, mobile 6, and all the others again | story-boundary 2, mobile 5, and all the others again | **not yet: this is what's left** |

"Real backend" means the same Supabase parts a hosted project has (Postgres 17, sign-in, the API and
live channels), run on this computer from `supabase/migrations`. There's no hosted development project
yet, and two phones need one: `docs/coop-setup.md`.

### What's kept where (step 2)

`supabase/migrations/20261227010000_two_owners.sql`: a schema `ranch` that the API doesn't expose, with
`worlds`, `members`, `crops`, `beds` and `basket`. Row security is on and nobody signed in has a right to
any table. The API has four functions (`ranch_join`, `ranch_snapshot`, `ranch_check`, `ranch_leave`), each
running as the caller round a private one that takes who's asking from the sign-in alone.
Live channels are private: `ranch:<world>:<key>:<seat>` is that seat's to speak on, `…:news` is the
ranch's own, and the key changes whenever somebody comes in.

### Seeing each other, and the ball (step 3)

- `game/coop/people.js`: poses six a second while walking, one when stopping, one every four seconds
  standing still; drawn a quarter of a second behind, between the last two heard. Never stored.
- `game/coop/dogs.js` and `20261227020000_yuukis_ball.sql`: a throw is settled once by the ranch (who,
  where it lands, whose feet it ends at, when it's over) and both phones play it out from that.
- **Found on the real server, not on the pretend one:** when both opened the ranch within a second of
  each other, one was left asking for channels that had just been replaced. The live server makes a
  phone wait five seconds for each refusal, so they couldn't see each other for a quarter of a minute.
  The phone now listens to the ranch's own channel first, asks which channels are current if that's
  slow, and starts over on a new line.
- **Found by a check:** none of the places the ball could land were in front of the house. There are 710
  places now, those among them.

### The garden (steps 4 and 5, made together)

- `20261227030000_one_harvest.sql`: `actions` (a receipt for every tap), `events` (what's been going on),
  and `ranch_act`: ranch locked, asked again who it is, receipt looked up, the whole tap or none of it,
  receipt kept. `ranch_receipt` says whether a tap went in.
- `20261227040000_plant_and_water.sql`: planting, watering, `ranch_ack` (how far each has been told),
  and an old build stopped even if it was already in.
- Growing isn't stored: a bed has when it was watered and how long it had left.
- In the checks time goes by for the real database by making every watering that much longer ago. There's no
  way to skip time in the game or the server.
- `game/coop/book.js`: "Since you were here", three things at most. It covers what happened between
  leaving and coming back; what they were there for isn't told again.
- **Found by a check:** somebody standing at a bed covers it, and a tap meant for the bed opened the wave
  menu. Now their top half's them and the rest is the bed, if it wants anything.

### Our fishing spot (steps 6 and 7, made together)

- `20261227050000_our_fishing_spot.sql`: `projects` (unbuilt, ready, built, each once; who got the kit, who
  put it up) and `fixtures` (a choice and a number for each of the two slots). Three strawberries come out
  of the basket in the same step that makes the kit ready.
- `game/coop/pond.js`: where things are, checked in the running game. Cushions at (656, 511) and (692, 511),
  a rod outside each, the lantern on solo's bench, the kit at (693, 520), somebody planning or choosing
  stands at (644, 530), Pika sits at (630, 519). All on ground that can be walked on, with the way round the
  bench clear. Solo's map isn't changed; the pieces are drawn on top in the shared ranch only.
- Seats aren't kept by the ranch: they go with where somebody is, so there's nothing left behind when a
  phone goes quiet. Two people after the same seat get one each; if they land in it in the same instant,
  Alec's phone moves over.
- There's no picture of either of them sitting from behind, so it's their standing one let down behind the
  cushion. No new character art.
- Changing something says which number it was looking at. If it's been changed since, the person's shown the
  newest and asked if they still want theirs.

### Fishing (steps 8 and 9, made together)

- `20261227060000_fishing.sql`: `casts` (one line each, what's on it settled as it goes in), `markers` (one
  each, used once), `catches`, `discoveries`, and `motif` on the ranch. The helper comes from the marker the
  ranch has, and only if they've been here in the last minute; a phone that sends one is refused.
- `game/coop/fishing.js`: each phone runs its own line. The other one's is drawn from five stages sent with
  where they're sat, so a lost message is put right by the next one. Solo's fish, sounds and way of drawing;
  not its timers, bag, quests or `has('rod')`.
- No timing window anywhere: a bite waits, each tap reels a fifth, and "Reel it in" does the lot.
- Fishing a ripple yourself is one step (`cast` with `spot`), so the other phone never sees a pointer that
  wasn't meant for it.
- Closed with a line in: tapping the water picks up the same line, with the same fish on it.
- **Found by a check:** one tap too many as the fish came out counted as a walk, and she stood up. Taps are
  ignored for a moment there now.
- **Left out, as the brief allows:** Pond Pairs, and a kept picture of the first catch you both had a hand in.

### Speed, taps and the last checks (step 10)

- `game/coop/meter.js`: a speed meter, off unless it's switched on in Our Book under "This phone". One line at the
  bottom: which build, paints a second and how many were wanted, the slowest twentieth of the gaps, messages out and
  in. It keeps a line a minute for a quarter of an hour, in the same place, to read after a walk. Nothing's sent.
- Battery saver starts on: 197 × 426 painted for a 393 × 852 screen; thirty a second walking, twelve standing, ten
  behind a card, four at the gate, none with the screen off.
- `tests/coop/mobile.js`: real taps at three screen sizes, one of them on its side; painting pace; ten locks and
  unlocks. `tests/coop/story-boundary.js`: a rescue played through by hand in one story while the other person fishes.
- `supabase/hosted.sql` (made by `tools/coop/hosted.mjs`) is the migrations in one file. It was run on an empty
  database here, and every real-backend check passed on the result.
- `vercel.json` builds the shared ranch only for a preview with `EB_COOP_PREVIEW=1`. With production's settings, and with
  that switch left on by mistake, it still builds the solo game, to the byte. Also built from a clean copy with nothing installed.
- **Found by a check:** the Fetch button sat on top of a ripe bed when the ball lay beside it; the buttons over people were
  small on a small phone; the Fetch button showed for a moment in the top corner while the ranch was opening; and if
  he turned up just as she came back, "Alec's here" went over "Your line's still in the pond" and she never saw it
  again (once in a dozen runs on the real backend). Notes take turns now, and that one gives way.
- The ranch can be shut from the database, and says so at the gate. Tried here: both put out, neither let back in, then open again.

### After the move (27 December 2026)

- `main` was merged in, with its fix for buttons hidden under an iPhone's own clock. The shared ranch runs the same
  `game.js`, so it has that too.
- **Found by a check:** if one pointed out a ripple just as their signal dipped, the other never got the note about it.
  It's asked again now whenever they're seen again (`back`, in people.js), and there's a check for it.
- `tests/coop/mobile.js` could measure the picture before the browser had told the page its new size. It waits for it now.
- Run again on this: pretend ranch 62, real backend on this computer 63, none failed. (One more fishing check in each.)
  The solo suites weren't run again: solo's files are `main`'s, byte for byte.

### The online test database (27 December 2026)

- Its own Supabase project, `everbloom`, with nothing else in it. `supabase/hosted.sql` went in whole.
- Tried from outside: not signed in, nothing can be called or read; a made-up login is turned away at the gate.
- **Still to do by hand** (`docs/coop-setup.md`, 1.3 to 1.6): sign-ups off, public channels off, the two accounts, and the ranch itself.
- **Still to do:** take out `public.setup_once`, which put the file in (it takes that one file and no other, and that won't
  go in twice); then compare the online database with the one the checks ran on. Nobody's been in with a real login yet.

## Hand-back

| | |
|---|---|
| Branch | `claude/modest-wright-w1wq2x`, its newest commit (the first candidate, `e5be384`, is on `claude/sweet-clarke-yuftxa`). The speed meter shows which commit a preview was made from |
| Preview | Vercel's preview for the branch, behind Vercel's login. What's on it goes by its Preview settings (`docs/coop-setup.md`): with none it's the solo game, with two it's the practice ranch for one person, with an online database it's the shared one. The practice ranch is on `claude/sweet-clarke-yuftxa`'s preview since 27 December 2026. The new branch's preview is the shared one, on the online test database |
| Database changes, in order | `20261227010000_two_owners`, `20261227020000_yuukis_ball`, `20261227030000_one_harvest`, `20261227040000_plant_and_water`, `20261227050000_our_fishing_spot`, `20261227060000_fishing`. All six are in the online test database (project `everbloom`) since 27 December 2026, from `supabase/hosted.sql` |
| Untouched | `main`, production, production settings, the Pages workflow, her save. The solo app from this branch is the one `main` makes |

### Sixty seconds, the two of you

1. Both open it and tap **Our Ranch**. You're at the front door, side by side.
2. Tap each other: **Wave**, and **Wave back**.
3. Stand by the pink ball: **Bring it to…** Yuuki takes it over. Send it back.
4. One picks the strawberries (the ripe bed); the other waters the one beside it.
5. Walk down to Lily Pond. Tap the bench: **Get the kit**. The other taps the bundle to put it up.
6. Tap a cushion each, and then the water. When a ripple shows, tap it to point it out. Whoever fishes there gets
   what lives in it, with both your names in the book.

### Checks, 27 December 2026

| | Passed | Failed |
|---|---|---|
| Pretend ranch: isolation 7, presence 7, ball 7, garden 15, pond-build 10, fishing 7, story-boundary 2, mobile 6 | 61 | 0 |
| Real backend, on this computer: access 7, presence 9, ball 7, garden 15, pond-build 10, fishing 7, story-boundary 2, mobile 5 | 62 | 0 |
| The solo game on this branch: saves 18, transfer 8, app 5, opening 9, pictures 4, newcomers 6, puzzles 8, speed 5, stick 6, touch 9, leaf-touch 1, naming 6, roam 19 | 104 | 0 |

**Not run, because it can't be from here:**

- Anything on a real iPhone: no findings yet for speed, heat, battery or how it feels.
- Two phones on two networks, and an online database.
- The ten-minute walk, alone and together, with the meter on. The aim on her iPhone 15 is 28 to 30 a second walking,
  p95 under 50 ms, and no falling off towards the end. Stop if the phone gets hot.
- The first playtest: "Meet me by the garden", with nobody explaining.

### Known limits

- Always a sunny afternoon; the ranch and its farmhouse; three crops, one thing to build, three fish. The way out of the ranch is closed.
- The shared ranch needs signal. The solo game doesn't.
- When somebody's signal drops, they're still seen for a few seconds before they fade.
- One ranch to an account. Accounts are made by hand.
- The practice ranch is kept on the phone it's on, and nowhere else.
- Left out, as the brief allows: Pond Pairs, and a kept picture of the first catch you both had a hand in.

### If it goes wrong

Shut the gate or go back to an earlier preview: both are in `docs/coop-setup.md`. Neither touches the live game.

## After the freeze: the expansions (sections 11 to 15 of the brief)

Alec asked on 27 December 2026 for the building to go on, ahead of the two-phone playtest (they weren't in the
same place). Same branch, same rules: nothing goes live. One row at a time, and each ends as something to play.

| Row | State | Checks (pretend / real backend on this computer) |
|---|---|---|
| 11.1 · The farmhouse | done here | cabin 15 / 15, rooms / rooms |
| 11.2 · Workshop | done here | workshop 14 / 14 |
| 11.3 · Mailbox | done here | mailbox 15 / 15 |
| 11.4 · Album | done here | album 16 / 16 |
| 12.1 · Pika's scent game | done here | carrot 14 / 14 |
| 12.2 · Habits around places | done here | habits 12 / 12 |
| 12.3 · A shared habitat: the quiet corner | done here | nook 11 / 11 |
| 12.4 · A shared nursery | next | |

An evening they couldn't have had before: unpack the moving boxes, carry the chair over to the fire while the other
one says where, put the blanket down beside it, sit on a cushion each, and find Queso asleep on it in the morning.

### The farmhouse (11.1)

- **Two places to be.** `S.open(zone)` in `stage.js` says which. Each phone goes in and out by itself; the other
  one's drawn only in the same place, and otherwise their name at the top says "indoors" or "outside", with "Meet there"
  a tap away. (`him.about`: on the ranch. `him.here`: in here with me.) Whatever draws, ticks or takes a tap is outside
  only, unless it says otherwise: `S.things.in('cabin', f)`, `S.tap(at, f, 'cabin')`, `'*'` for both.
- **The numbers** (`game/coop/rooms.js`) are made from the solo farmhouse's by `node tools/coop/rooms.mjs`: floor, walls,
  tables, what has to be kept clear, 22 kinds of furniture (one's a picture from the album), what's in each moving box, what Felix would swap. `--check` says
  if they've drifted; `--sql` prints the rows for a migration.
- **Where a thing may go** is worked out by `game/coop/fits.js` on the phone and `ranch.fits` in the database, which has the
  last word. `tests/coop/rooms.js` puts the same 2,400 or so questions to both. Nothing can shut in the door, or anything
  there is to look at.
- **A piece is one row**: a room and a place, or no room (the tray). `place`, `stow`, `unbox` and `swap` go through
  `ranch.turn` like everything else, and a move names the version it saw: two at once, and the second's told who moved it.
  Somebody carrying something is only shown to the other one (`does.hold`); it's where it was till it's put down.
- **Queso** isn't kept anywhere. Both phones work out where he is from the ranch's clock and the furniture, so he's in the
  same spot on both. A blanket just put down gets him for three hours; one by the armchair or the fire, more often after.
- Furniture is swapped for with what's grown, never sold or lost. Her own farmhouse, and what's in it, isn't touched or read.
- Left out: the empty aquarium (11.2), and sleeping. The pups stay outside.
- Online, this needs the seventh migration: `node tools/coop/hosted.mjs --after 20261227060000`. Without it the farmhouse
  door says it isn't open yet, and everything else is as it was.

### The workshop (11.2)

An evening they couldn't have had before: bring the glass over for the greenhouse one of you laid the floor of
yesterday, knock it in together, plant lavender inside, then go indoors and choose who lives in the aquarium.

- **Two things to make, not a choice between them.** A workbench by the house shows both. Each is three parts (floor,
  frame, glass; stand, tank, water). A part's brought once, out of the shared basket, by either of them; then it goes
  up in four taps, from one of them or both. The next part can be tomorrow, or somebody else's.
- **What it takes** is in `game/coop/plans.js` for the phones and the practice ranch, and in `ranch.recipes` for the
  database. `tests/coop/workshop.js` (REAL) checks the two are the same.
- **The pictures are the game's own**, taken apart by `tools/coop/art.py` (needs Pillow, only run when they change) into
  `game/coop/art.js`: Bramblebrook's glasshouse as a frame, see-through glass and a floor, and the kitchen aquarium as a
  stand, dry, and filled. No new drawings of people or animals.
- **The greenhouse is walked into.** Its walls are solid from the frame on, except the door. Its four beds are numbers
  16 to 19, after the garden's sixteen, and work like the others. Lavender, sunflowers and pumpkins grow only in there;
  finishing it puts a few of each one's seeds in the basket.
- **The aquarium** holds up to five of the fish they've met, and four things to swim round. Each place in it has its own
  number that goes up when it's changed, like the cushions at the pond. Nothing's used up: a fish taken out goes back
  to the pond. Queso sometimes watches.
- **Balls** no longer land where the greenhouse or the bench is, or get chased through them (worked out the same way in
  the migration and in `fake.js`; the test compares them).
- Put right on the way: the database hadn't been told to keep the floor in front of the aquarium clear, though the
  phones had. `tests/coop/rooms.js` (REAL) now compares the two rooms themselves.
- Online, this needs the eighth migration too: `node tools/coop/hosted.mjs --after 20261227060000` gives the seventh and
  eighth together. Without it there's no workbench, and the old empty tank stays in the kitchen.

### The mailbox (11.3)

An evening they couldn't have had before: one of you leaves lavender and a sunflower by the steps before bed, and the
other finds the flag up in the morning, reads what it says, sends a heart, and there are flowers in a jar by the door.

- **What can be left:** wild flowers (free), a posy, strawberries, carrots, a pumpkin, or only a note. Up to a hundred
  letters with it. Up to three things waiting from each of them at a time.
- **It's a present and not supplies.** What it takes leaves the shared basket once, when it's posted, and what's in a
  parcel never goes back in there. The one way back is whoever sent it taking it back before it's been opened.
- **A surprise is one.** Until a parcel's opened, the ranch only tells the other phone that there's something there, and
  not what it is or what it says (`ranch.post_now`; `letters()` in `fake.js`).
- **Opened once, one heart.** Opening it and taking it back at the same moment: one of them wins, and it's never both.
- **Kept:** the last twelve that were opened, from either of them, to read again at the mailbox or from Our Book.
- **The game's own things:** her story's mailbox (`mail/mailbox.png`) with its flag, the parcel and the way it opens
  (`presents.js`), the icons. The jar and the two small bunches of flowers are drawn in the game's dots, in
  `mailbox.js`. Nothing of the post in either of their own stories is read or changed.
- **Put right on the way:** the other one was drawn sliding, not walking, whenever your own phone was stood still (two
  steps of the game to each picture, and only the first saw them move). It had shown up as a check that failed now and
  then. `tests/coop/presence.js` now looks at what's painted, and fails without the fix.
- Online, this needs the ninth migration too: `node tools/coop/hosted.mjs --after 20261227060000` gives seven to nine
  together. Without it there's no mailbox.

### The album (11.4)

An evening they couldn't have had before: one of you lands the biggest carp yet, the other one frames it in rose and
hangs it over the fire, and next month it's still there, with whose it was and how big.

- **What there is to frame** is worked out by the ranch from what's really happened (`ranch.moments`; `moments()` in
  `fake.js`): the first of each fish and the biggest, five or more throws of the ball in a row, a very long throw, the
  fishing spot, the greenhouse, the aquarium, and the farmhouse as it is now. A phone asks for one by name; it can't
  make one up, or say who was in it.
- **What's in the frame stays as it was.** It's copied when it's framed: a bigger carp is another picture, and moving
  the chair doesn't change last week's picture of the room.
- **They're drawn, and say so** ("Drawn by the game, from what happened"). `album.js` puts the scene together out of the
  game's own ground, people, dogs and fish, at the place it happened. It goes round slowly while it's looked at, and
  holds still with reduced motion on. No new art of people or animals. Nobody's own photos are used or asked for.
- **On the wall it's furniture** (`picture`, in `rooms.js`): hung, moved and put away like the rest, by either of them.
  Framing one hangs it on the barest bit of wall, over the fire first and never on another picture. If there's no room
  it waits in the tray. Four frames; twelve pictures; taking one out leaves the moment there to be framed again (a
  picture of the room is the one that can't be had back, so it asks).
- The scenes are painted in a corner of the game's own canvas and what was there is put back. A test checks that.
- Online, this needs the tenth migration too: `node tools/coop/hosted.mjs --after 20261227060000` gives seven to ten
  together. Without it there's no album.

### Pika's carrot (12.1)

An evening they couldn't have had before: he hides the squeaky carrot by the sanctuary, she follows Pika to it, and then
it's her turn to hide it. Or he hides it and goes to bed, and it's there for her in the morning.

- **One carrot, and the ranch says where** (`ranch.carrot`; `do_hide` / `do_find` in `fake.js`). It only goes where the
  ball can, not under Pika's nose. Two people hiding it at once is one hiding place, and finding it at once is one find.
  Whoever hid it can pick it up again, and that doesn't count. It never runs out.
- **Pika leads** (`game/coop/carrot.js`). From her bed she stops every 80 dots or so, sniffs, looks the way it went and
  leaves a few prints, and waits. If that's not enough the rest of the prints come after a while. At the end there are
  three tufts, where there's room to see all three, and she's looking at one. A wrong one's only daisies.
- **The way's worked out from the place alone**, so both phones have the same one; how far along they've got goes with
  where they're standing. So there's one Pika, leading, on both. A test walks every place it could be.
- **With nobody else about**, Pika hides it herself.
- **What they get used to.** After three finds Pika sits by the door with it. After a dozen throws Yuuki barks for
  another when somebody comes by, and after five in a row she flops. Nothing's lost by not playing.
- Online, this needs the eleventh migration too: `node tools/coop/hosted.mjs --after 20261227060000` gives seven to
  eleven together. Without it a pat's just a pat.

### Habits (12.2)

An evening they couldn't have had before: she sits down by the pond and Yuuki trots over with the ball. He comes in, and
Queso's in the armchair by the fire, because that's where they've both always made a fuss of him.

- **Two things, kept apart** (`ranch.fond`, `ranch.hellos`; `do_pat` in `fake.js`; `game/coop/habits.js`). Where they
  like to be is shared: a pat from either counts towards the place it's given in. How they say hello is each person's own,
  and the other one's phone isn't told it.
- **Neither ever goes down.** A pat counts once in half an hour for the place and once in three hours for the hello, so
  tapping a lot does nothing. No bars, no numbers, and nothing for being away.
- **Queso** picks a spot by the ranch's clock as before, and leans towards the ones he's fond of. The armchair counts for
  more when it's by the fire. **Pika** watches the pond on her own once the fishing spot's built, more often as she takes
  to it. **Yuuki** brings her ball to whoever's sat by the pond, unless somebody's by the ball or there's a line in the water.
- **Hello** is theirs to whoever's just turned up: Pika comes over with a paw, Yuuki spins, Queso gives the slow blink.
  The other one sees it happen.
- Yuuki sneezes and chases her tail now and then, as she does in the main game: the same moment on both phones.
- The book has a page for it, "The pups, and Queso".
- Online, this needs the twelfth migration too: `node tools/coop/hosted.mjs --after 20261227060000` gives seven to twelve.

### The quiet corner (12.3)

An evening they couldn't have had before: he's put a carrot out by the thicket, they both stand very still by the hutch,
and a rabbit neither of them has seen before comes out of the woods.

- **Three choices, two of each**: what grows there (clover, ferns), somewhere to hide (a thicket, a hollow log), and
  something to eat (a carrot, a strawberry). Each card has a clue about who'd like it, and doesn't say who. What it takes comes
  out of the basket once. After that it's theirs, and changing back is free.
- **Who comes** is whoever likes most of it: a wild rabbit or a hedgehog, in one of four coats, with one of three ways about
  it. If all three things are to its taste, a rarer coat's likelier. These are nobody's rescued friends: no names, and
  nothing to do with either story.
- **One thing out is one visit.** The server settles who it is and when it comes (`ranch.visitor`), so it's the same animal on
  both phones. It waits till somebody's seen it, however long that takes, and goes four minutes after.
- **What it's up to** goes by the ranch's clock (`game/coop/nook.js`), nine seconds at a time. Walk up quickly and the rabbit
  dashes into cover and the hedgehog curls up. Stand still and it comes back. A bold one doesn't mind.
- **Our guide** has every coat and habit that's been seen, who saw it first and when, and whether they both have.
- The pictures are the game's own (`wild/fam.png`, the home sheet, and the log from solo's glade by `tools/coop/art.py`).
- No ball lands in the corner now: 656 places are left of 710.
- Online, this needs the thirteenth migration too: `node tools/coop/hosted.mjs --after 20261227060000` gives seven to thirteen.

## Next

A shared nursery (12.4). Still waiting for the two of them to be together: the online database's last steps, two phones, and
the first playtest (`docs/coop-setup.md`). Whether any of it goes live is Alec's to say.
