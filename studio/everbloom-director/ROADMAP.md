# EverBloom / From rescue to home

**First milestone**  •  [Make one bakery scene worth keeping](ART.md). Test the three silhouettes on a phone before extending the look. Then prove that a dog or resident is memorable through its behavior.

**Choose the build.** This handoff is based on the solo snapshot at 5fe609c. Work continues independently. For the [shared ranch](https://github.com/Breinzy/everbloom/blob/claude/modest-wright-w1wq2x/docs/coop-progress.md), check the latest progress file and use the existing quiet corner visitor in place of the solo bunny story below. At ffa8d91 a cautious rabbit can hide and return. Compare the current response to a small anticipation pose before it runs. Verify the effect with the local fake ranch, two independent cameras and one consistent visitor. Then test a family trait and a visible home improvement. Keep shared residents separate from solo rescue flags. Leave hosted services, migrations and existing branches alone.

[Start here](https://github.com/Breinzy/everbloom/tree/everbloom-studio/studio) · [Connections](CONNECTIONS.md) · [Claude instructions](SKILL.md)

## The loop to test

| Time horizon | The player's question | What to observe |
| --- | --- | --- |
| One encounter, about 15–45 seconds for a typical rescue | Can I tell how to help? | Can a player recover from a wrong tap without an explanation or a reset? |
| A short session, about 5–10 minutes | What do I want to do now? | After homecoming, follow the first voluntary action. Look for an unprompted interaction with the animal, either dog or the world. |
| Several visits | What changed while I was away? | Can the player distinguish two residents by behavior and recall how they came home? Do discoveries leave room to choose another goal? |

These are playtest questions. Record what happens in a fresh save and an established test save. Treat an early exit as evidence to investigate. Avoid inventing engagement targets from one playtest.

## Sequence

| Stage | Claude handles automatically within the approved scope | What the director sees | Exit condition |
| --- | --- | --- | --- |
| 0 · Orientation | Read the selected revision, recover decisions, identify exposed tools and check existing art and rules. | A short capability report and the first comparison. | Every source is labeled as live, supplied, snapshot or unavailable. |
| 1 · Art and movement | Read [the visual brief](ART.md). Hold camera and time still. Test the path, then the poses. Batch only the winner after review. | A phone-size view on dirt and grass, a magnified strip and a short walk. | Player, Yuuki and Pika read distinctly in four directions without foot jitter, palette flicker or broken customization. |
| 2 · Homecoming | Trace bunny rescue → existing return scene → first voluntary action. Compare the current flow with two variations. | Three short storyboards and one recommendation. | Pick a version or name the moment that feels off. |
| 3 · Playable proof | Implement one approved behavior behind a reversible switch or isolated commit. Keep the existing browser game, Python tools, renderer, collision and save format. | A 30–60 second playable route with before and after captures. | Can rescue, return, ignore or interact, close midway and reopen without a duplicate reward, blocked input or lost progress. |
| 4 · Second encounter | Give a second resident a different reason to revisit. Try owl memory against bunny planning. Keep the dogs' actions distinct outdoors. | Two contrasting moments, both playable muted. | A player can describe the difference and choose the next activity unprompted. |
| 5 · Progression and world | Inspect family, garden and habitat interactions. Compare current pacing to one altered input. Try one short optional path before expanding a map. | A paced session outline, a distribution of outcomes and a map crop. | The player can choose between exploration and care. No real-time wait blocks a rescue. |
| 6 · Polish and verification | Reuse the approved visual rules across a small batch. Check UI, audio, saves, offline updates, hit targets and performance. | A change list, representative captures, failed or skipped checks and a rollback plan. | A real iPhone passes a one-handed muted run and a relaunch. Delivery stops at a reviewed candidate. |

## Solo decision after the art test

**A · Let the moment happen naturally.** After the present and the hutch reveal, control returns. In the baseline, `ribbonItems` in `rescues.js` already schedules a ribbon escape after an initial 20–40 game seconds. It waits for daytime, visibility and no modal. It lasts about nine seconds. `wild.js` draws it. Time the first voluntary tap and check whether a new player ever sees the escape.

**B · Reward the first visit back.** On the first voluntary daytime approach to the hutch after the reveal, try shortening only the initial delay to two seconds. Reuse the existing wriggle, hop and glance back. Keep the later random schedule. If the player leaves, let them go. No forced camera movement, prompt or new reward. Compare whether they notice a connection to the rope puzzle.

**C · Show what the bunny does for you.** When `gifts.js` already has an unplanted bed that the bunny opened, let it glance toward the garden. Offer a voluntary trail to that bed. Ignore it and the bunny stays home. Reuse the existing bed state, avoid competing with its current notification and leave all rewards intact. This targets an established save.

My first test would be A against B. The tradeoff is surprise versus the chance of missing the moment entirely. Choose C only if the existing gesture already lands and the weak moment is choosing where to go.

## Art proof

The starting evidence is [the game at 5fe609c](https://github.com/Breinzy/everbloom/tree/5fe609c3145f43da5bd185aa170edfb743891d3e). Recheck the working branch each session.

| Contract | Baseline to preserve |
| --- | --- |
| Player | `game/creator/witch.json` uses 40 × 56 cells, feet at (20, 52), eight walk frames at 95 ms. Keep layer names, toggles and palette groups. |
| Companions | `game/creator/pets.json` uses 30 × 26 cells, feet at (14, 24). Check each action separately. Side poses can serve both directions when mirrored correctly. |
| Camera | `game/zone/game.js` targets 390 × 844 CSS pixels with a 195 × 422 art view. Preserve depth sorting, legible paths and canopy overlap. |
| Color | Use plum, chestnut or forest outlines, warm cream highlights and restrained cool shadows. Keep detail around edges and landmarks. Leave room around faces, hands and paws. |
| Workflow | Concept reference → one native sprite → directional strip → in-game comparison → approved batch. Stage PNGs outside the game. A flattened sprite sheet needs an adapter before it can replace layered creator data. |

Review **A** as the real baseline, **B** with quieter ground clutter and **C** with stronger character separation. Change one thing per version. Examine the smallest supported phone before accepting an enlarged mockup.

## Implementation brief for the solo behavior test

Trace `game/zone/rescues.js`, `wild.js`, `closeup.js`, `homecoming.js`, `ranch.js` and `gifts.js` to find the owner of the behavior. Keep the existing rescue order and close-up objective. Preserve the later rules in `animal_rescue.md` about quiet hints, no helper row and no timer. The homecoming implementation saves before its reveal. Verify that invariant. Use a visual-only behavior if possible. Test five situations with disposable state.

1. Before rescue, the new ranch behavior is absent.
2. After rescue, the existing return plays once and can be skipped.
3. On revisit, the new gesture reads with sound off. Walking away never forces the camera or blocks another action.
4. Closing the tab during the reveal and reopening preserves one friend, one home and one reward.
5. Reverting the experimental change leaves the save readable.

Run `node tests/puzzles.js`, `node tests/saves.js` and `node tests/roam.js`. Add a focused regression for the new callback. Check `tests/touch.js` and `tests/stick.js` if controls change, `tests/pictures.js` and `tests/speed.js` for visuals, `tests/transfer.js` and `tests/app.js` for persistence. Run `python3 tools/app/build.py` in a disposable checkout before release checks. Use a real iPhone for Safari touch, safe areas, audio unlock and offline relaunch. Report untested cases.

## Balance baseline

In `game/zone/families.js`, the first bloom coat for one species begins at 5% per egg. After five misses it rises to 24%, 43%, 62%, 81% and 100%. Starting from zero misses, the cumulative chances through eggs 5, 7 and 10 are **22.62%, 66.48% and 100%**. The mean is **6.37 eggs**. These numbers assume one call to the current coat rule per egg. They do not predict days played.

Before changing rates, compare the current rule with a single alternative using a small Python model or Machinations. Track median, worst case and duplicates. Keep real waiting time separate from active play. Preserve the surprise of discovering a coat.

## Decision record

Use one sentence per change. Example only, awaiting a real choice.

> Homecoming · B. Keep the hop. Cut the sparkle. Let me move immediately. Applies only to the bunny.

Carry explicit preferences into the next comparison. If the direction changes, retain the earlier note as history and use the latest choice. Never put personal playtest notes or credentials into this public branch.
