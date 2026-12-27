# Our Ranch: progress log

> **Stop before main.** This work stays on `claude/sweet-clarke-yuftxa`. Never commit or push it to
> `main`, open a pull request against it, merge it, deploy it to production or change production
> settings. It ends at a private preview. The game that's live now, and the save on her phone, stay
> untouched until Alec says, in so many words, to release it. Passing tests isn't permission.

## Where the work is

| | |
|---|---|
| Branch | `claude/sweet-clarke-yuftxa`, the branch this coding environment assigned; not production |
| Base | `49a7bff15ced6a92539a09f8199dc533e91221ec`, the same commit as `main` when this began |
| The unchanged game | app build `40c1c682dd`, 205 files kept on the phone |
| Goes live from | `main` only (Vercel). Pushing this branch makes a preview behind Vercel's own login |
| Pages workflow | runs on a push to `main` or by hand. Not touched, never run from here |

Before every edit session, commit and push: `git branch --show-current` must say
`claude/sweet-clarke-yuftxa`. Stage by path. Push with
`git push -u origin HEAD:refs/heads/claude/sweet-clarke-yuftxa`, never `HEAD:main`.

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
- `game/coop/fake.js` is the server's rules in memory, for tests and for looking round alone. A preview
  that isn't `--fake` doesn't have it in.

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
| 10 · Test, fix and freeze | next | | | |

"Real backend" means the same Supabase parts a hosted project has (Postgres 17, sign-in, the API and
live channels), run on this computer from `supabase/migrations`. There's no hosted development project
yet, and two phones need one.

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

## Next

Step 10: painting pace on a phone, every check run again, the hosted project's setup, the hand-back.
