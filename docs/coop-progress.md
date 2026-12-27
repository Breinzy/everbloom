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

## Steps

| Step | State |
|---|---|
| 0 · Isolate the work | done |
| 1 · Separate the two modes | next |

## Next

Step 1: the preview page built beside the solo game, with its own store.
