# EverBloom — Animal Rescue Minigame Overhaul

Repository: https://github.com/Breinzy/everbloom

Work in the existing game. Inspect the active branch and any local changes before editing. The design was based on commit `4ed04b8`, which included the one-visit rescues and five mine animals. Check what has changed since then. Keep newer work, verify which features are already complete and avoid repeating them. If a previous attempt stopped midway, resume from the first incomplete task.

## Goal

I'm making EverBloom for my girlfriend as a Christmas gift. She enjoys games like Rummy and Bus Party Fever on her phone. Precise timing and repeated mechanical failures can get frustrating for her. Give her moments of discovery, meaningful choices and chances to solve problems at her own pace. Make each rescue feel like a miniature story she can remember when she sees that animal again.

Once she finds an animal, she can rescue it on that visit. Supply all props within the scene. Never require inventory items, crafting, a certain time of day, waiting overnight, a separate quest or a return trip. Keep the mine optional for the main story, animal families and ranch progression.

## Design rules

- Aim for 15–45 seconds for a typical first attempt. More involved puzzles can take 60–90 seconds. These are design targets. There is no countdown.
- Give each encounter a distinct action. Avoid consecutive puzzles that simply ask the player to wait and tap a moving target.
- Each successful action visibly changes the scene. Each mistaken action teaches the player something useful. Keep every completed step.
- Let each animal communicate through its gaze, ears, posture, expression and movements. Keep instructions short and contextual.
- Give each rescue a memorable ending and a later behavior that recalls it. Preserve who the animal belongs to and where it lives.
- Make every puzzle playable one-handed on a portrait iPhone with the sound muted. Support taps even when dragging, tracing or holding is available. Keep hit areas separated and aim for at least 44 CSS pixels per target.
- Yuuki is the stockier grey-and-white Shih Tzu. She is playful, enthusiastic, affectionate and good at digging and physical tasks. Pika is the slimmer blonde-and-white Shih Tzu. She is composed, observant and good at sniffing out clues.
- After the first mistake, show a useful reaction in the environment. After the second, offer a dog's help. Let the player request help at any time. Gradually reveal the solution while leaving the final action to the player. Give the same rewards with or without help.

## What changed after playing it (these win over anything else in this file)

- **Its own screen.** Tapping the animal opens a close-up card (`closeup.js`): the scene on top, the place's name and one short objective under it, and a small x to come back later. Nothing else on it: no "Ask Pika", no helper pups, no button row, no chatter, no counters. Only the animal and the objective.
- **Help is quiet.** No dog's help and no offer. After about three slips the right thing gleams in the scene. A mistake swaps the objective for a one-line hint for a moment.
- **A little harder.** A real puzzle with some planning or memory in it, never timing. No dead ends that can't be stepped back from.
- **The owl's song** is a memory test of three rounds: 3 notes, then 4, then 5.

## Implementation order

Build and test one complete encounter at a time. Unless I specify a smaller scope, work through the phases in order. Prioritize a polished first phase for Christmas. Preserve working interactions where the brief only calls for a refinement.

## Phase 1 — Bunny, owl, red panda and otter

### 1. Bunny · Follow the thread

First line — "Tap both ends of the same rope."

- Frame the bunny between two banks of three knots. Use broad curves and a dark edge where one rope passes over another. Leave the face visible. For a first layout, connect upper left to middle right, middle left to lower right, and lower left to upper right. Allow tracing with a finger as an alternative to tapping pairs.
- Tap a knot to light its first short length. Tap the opposite end of that same strand to release it. Any strand can go first. Tapping another knot on the same side changes the selection.
- Each removed strand reveals an ear, then a paw, then the full hop. After a wrong pairing, tug the other rope to show the crossing and highlight more of the selected one. Keep the correct selection.
- Pika follows one strand all the way to its far knot. The player gets the satisfying final pull.
- The bunny occasionally gets into a loose gift ribbon and hops out by itself.
- **Harder (later request):** four ropes on taller, wider-set posts (four knots a side), and an order to it: where two ropes cross, the one on top has to come off first. Pairing a rope that's still pinned makes it lift and catch at the crossing while the rope over it gives a shake; the pair stays found. Here the top rope first, then the middle two in either order, then the last. First line — "Tap both ends of a rope. The one on top comes off first." Pika sniffs out a rope that's free to come off.

### 2. Owl · Your own call

First line — "Echo the dots from left to right."

- Three mushroom clusters produce low, middle and high notes. Give each one a persistent mark of one, two or three dots. The owl's first call appears as three visible groups of dots. For the first call use low, high, middle (one dot, three dots, two dots). Use red, blue and pink mushroom clusters for the low, middle and high notes. Let the player replay the call. Sound is optional.
- The player echoes the call in order, at any pace. On an incorrect note, the owl tilts its head and the next matching cluster glows. Leave correct notes in place.
- The owl hops closer and allows the wing wrap. Now switch roles. "Your turn. Teach me a song." Any three notes work, including repeats. The owl sings them back in its own lower voice and flies a loop.
- Store the three note IDs. Play them once when she walks past the nest box on a later night. If muted, show the same dotted pattern above the owl. Let her replay it from the care screen.
- **A memory game (later request), 1–2 minutes:** the owl sings and each mushroom lights with its note; the song shows over its head as stacks of one, two or three dots only while it sings, then she sings it back from memory. Four rounds, the same song growing: three notes, four (then it hops over for the wing wrap, a breather), five, six. A wrong note: it cocks its head and sings it all again, and her right notes stay. "Hear it again" beside "Ask Pika"; Pika noses each next note for the rest of the round. Then her own three-note song, as before. Saved: its whole song, rounds sung back, the wrap, her notes so far.

### 3. Red panda · Give it a quiet way down

The panda looks down the trunk. Yuuki crouches, ready to play. Pika has settled directly on the soft landing spot. A twitch of the panda's ears draws attention to each problem.

- Tap Yuuki, then roll her pink ball away from the tree. Tap Pika, then pat a patch of moss beside the player to invite her over. The two jobs work in either order.
- Each dog that settles lets the panda descend one branch. Solved actions stay solved. If the player taps a dog again it wags or blinks.
- Hold out the blanket with one tap. The panda clambers down, steps neatly past it and curls up beside Pika. The player's two dogs made the rescue possible.
- Occasionally find the panda and Pika sleeping back to back.
- **Harder (later request):** each pup has one right place among believable wrong ones, found by watching them. Yuuki's ball has to go into the long grass, where she can hunt for it and stay busy. Rolled into the open she fetches it straight back. Rolled under the tree she barks up the trunk and the panda flinches. Rolled onto the moss she just plays there, which is more Pika's sort of spot. Pika has to go to the moss patch. She won't sit on bare ground, and the long grass makes her sneeze. The panda's eyes and a flick of an ear point at whichever pup is still in its way. There are three boughs, and each settled pup lets it down one. Then comes the blanket. Saved as soon as each pup is sent to her place.

### 4. Otter · The log jam

First line — "Slide the logs so he can reach the fish."

- The otter starts on the left, with minnows on the right. Two long vertical logs block the lane. One short horizontal log blocks each long log. Mark movement directions subtly. Tapping a loose log slides it one space in the current. Either side can be cleared first.
- Tapping a blocked piece makes it knock against the obstruction, which bobs visibly. Pika can point to a loose piece. Every legal move opens space, and there is no dead end.
- The otter swims forward whenever it can. On reaching the minnows it dives, then comes back with a shell and puts it in her hand. Keep the existing pond loop at home. An occasional shell on the bank recalls the rescue.

## Phase 2 — Remaining valley rescues and finale

### 5. Fox kit · Let it choose you

Keep the three clues, scent trail and log discovery. Count a valid tap immediately and leave the fox visible after two misses. Change what happens across the three approaches.

- Tap anywhere on the log. The kit snatches the crumb and ducks inside. You see a tiny nose poke back out.
- It looks from the folded blanket to Yuuki. Tap either. Yuuki lies down to show it the spot is safe, or the player unfolds the blanket and the kit tests it with one paw. Both work.
- The kit walks over on its own and touches her boot. A tap on the kit gives it a scratch. No further timing test.
- Remember one choice. The fox occasionally naps beside Yuuki or drags a corner of the pink blanket into its basket.

### 6. Hedgehog · A pocket of warmth

It is shivering beneath thin leaves. The player builds a nest in place. A broad leaf covers the cold ground, two smaller leaves fold around the sides, and a soft tuft plugs a draft. Let the player choose which side to tuck first. Touching a loose leaf and then the spot works as well as dragging.

Wind moves the grass on the exposed side. Each covered gap makes the shivering quieter and the breathing slower. Once warm, the hedgehog uncurls. Preserve the existing humming effect as an optional lullaby. At home, a tiny leaf rides around on its back.

### 7. Fawn · Read the reeds

Keep the current reed art, decoys and Pika assistance. Vary the evidence. The first hiding place has visible ears. The second has a trail of hoofprints stopping at its edge. The last has a reflected face in the water. Once the player spots a clue, it stays usable. A wrong clump releases a frog or dragonfly and stays ruled out.

For the finish, have the fawn hide its face behind the player, with its whole body sticking out. Later it plays the same trick behind a very skinny tree at the ranch.

### 8. Nora's goat · A brave last hop

Keep the cracked rocks and safe path. When a carrot rolls off a loose stone, leave the crack clearly exposed. Once it reaches the last ledge, the kid looks down at the particularly big gap. Tap the player to kneel. It jumps into her arms and promptly tries to eat her sleeve. Later it leans over Nora's fence to check that sleeve for carrots.

### 9. Dragon · A game of fetch

Turn the existing three throws into an exchange. Roll the ball under the bridge. Dragon noses it back. On the second roll, a puddle carries it sideways. Tap Yuuki to intercept it and pass it along. On the last turn, Dragon brings the ball out himself and drops it at Theo's feet. On the next walk through town, Theo and Dragon are playing the same game.

### 10. White stag · The friends who brought you here

Make the final puzzle a recollection of the journey. Friends step into the glade and leave their marks beside the existing stones. A loose strand, a leaf and a feather appear in the moon pool. The player pairs each reflection with the animal that left it. On a match, light one segment of an antler-shaped constellation.

The owl sings the tune she taught it. The fox brings its blanket or sits beside Yuuki according to the saved choice. Once the constellation is whole, let the player place the wreath herself. Preserve the bow and crossing. On older saves without those memories use the ordinary owl call and fox pose. No optional mine animal is needed.

## Phase 3 — Optional mine encounters and lost dogs

Make each mine rescue use a feature of its biome. Keep regular cave progression independent of finishing these puzzles.

| # | Animal | Floor | Puzzle | Animal response |
|---|---|---|---|---|
| 11 | Bat pup | 7 | Tap hanging glowcaps to dim the lights nearest the roost. Leave a soft trail of light down to the blanket. | Opens a wing when comfortable. Flutters to the nearest dim perch. Leaves one glowcap lighting its sleeping place. |
| 12 | Mole | 17 | Follow a raised trail underground. At a fork, tap the hill where the advancing ridge should emerge. | The ridge pauses at forks. Pops up with dirt on its nose. A mistaken guess sends a little puff along the actual tunnel. |
| 13 | Axolotl | 27 | Turn two crystal spouts so their currents carry a floating morsel into its view. Test the flow at any time. | Turns its head to track the food. Follows it into the shallows, then swims curiously into the jar. |
| 14 | Tortoise | 37 | Remove loose stones around a wedged one. A jammed stone shows which neighbor supports it. | A tiny head points to an open edge. Comes out a little farther as the pile shrinks. Climbs the last pebble itself. |
| 15 | Snow leopard | 47 | Turn hide-and-seek around. Choose where the player hides, then distract the cub with a snowball or leave tracks on purpose. | It follows evidence. It might pounce on a snow pile first. Either route ends with the cub finding her and wrapping its tail around her ankle. |

### Lost dogs

Preserve the investigations, owners and reunions. If the player asks the wrong companion for help, let the other dog step in. The reunion can play later without delaying rescue completion.

| # | Dog | Puzzle and payoff |
|---|---|---|
| 16 | Biscuit | A corgi bottom is blocking a rabbit hole. Tap the side where loose dirt crumbles so Yuuki can widen it. The final pop sends both dogs rolling. |
| 17 | Juniper | Breath fogs the surface of the snow. Brush the snow aside in broad strokes, or tap to clear a patch. Yuuki digs when a tuft appears. Juniper shakes snow all over the group. |
| 18 | Clementine | Pika samples the lead. Compare two scent trails by the little flowers and leaves they stir. The matching scent leads to a beagle who is still absorbed in sniffing a mushroom. |
| 19 | Domino | Gull tracks and paw prints overlap. Tap the paw prints that continue beneath the hut. Pika ducks under one side and Domino comes flying out the other. |

## Art and presentation

Match the existing top-down pixel art, character proportions, warm palette, colored outlines, soft shadows and pixel density. Use the existing sprite sheets and art pipeline. Create additional pixel frames where needed for readable, believable movement. Preserve the character designs.

Keep the interaction in the world. A gentle temporary camera close-up can make small knots or tracks easier to tap. Keep the surroundings alive. Avoid generic puzzle screens, placeholder shapes, emoji art and oversized instruction panels. Where the scene already shows progress, let it replace redundant counters. Restore camera and controls after the rescue.

## Technical integration

Inspect the relevant files under `game/zone`. Start with `games.js`, `game.js` and `wild.js`. Check `fawn.js`, `owl.js`, `stag.js`, `brook.js`, `minefriends.js` and `lostdogs.js` for special cases. Check `ranch.js`, `families.js`, `asks.js`, `upnext.js` and the existing save code for downstream behavior.

Reuse the existing minigame controller, renderer, input handling, audio settings and animal-specific completion handlers. Keep common behavior such as hints and progress restoration shared where useful. Avoid unrelated rewrites. Prevent the movement joystick from stealing puzzle gestures.

Preserve existing saves, inventory, rescues, hearts, families, coats, unlocks, story flags and rewards. Supply sensible defaults for older saves without rescue memories. Store stable puzzle state such as released rope IDs, moved logs, completed dog actions and note IDs. Preserve puzzle layouts across reloads. Keep animation timers and callbacks out of the save.

Save each completed step immediately. Save completion, rewards and memories together before the celebration starts. Repeated taps, reloading and re-entering the scene must never award duplicate rewards or leave a rescue stuck. Allow leaving and returning without losing progress. Keep journal text and companion hints consistent with the new mechanics.

## Testing and handoff

Run the game at a phone-sized viewport, including 390 × 844. Inspect the visuals for each changed rescue. Check legibility, hit areas, HUD overlap, sprite layering, camera transitions and animation quality. Verify that each interaction can be completed muted and with taps alone.

For each rescue, exercise the normal path, two incorrect actions, manual help, a pause or reload halfway through, rapid double taps and a reload during the ending. Verify the correct destination, one-time rewards and any later behavior. Confirm that zero inventory is spent. Test an older save and a fresh save.

Report which encounters you completed, what changed, which tests you actually ran and what remains unverified. Distinguish emulated mobile checks from physical iPhone testing. If work is interrupted, leave a short progress note so the next session can pick up safely.

## Progress

Kept up to date as each encounter lands, so an interrupted session can pick up from the first unchecked item.

- [x] Shared: camera close-up (zoomTo), drags beside taps (mgPointer), saved steps (save.rx), card after the ending (rescue(k, later)), pups given parts (dogGo)
- [x] 1. Bunny · Follow the thread (rescues.js, art in tools/art/world/rescues.py; played through at 390×844 in emulated Chromium: normal path, two misses, help, tracing, reloads midway and in the ending, double taps, old and fresh saves, ranch ribbon). Made harder: four ropes, top one first (same tests again, plus a snag and a save from the three-rope layout)
- [x] 2. Owl · Your own call (owl.js; singing mushrooms in tools/art/world/rescues.py, head tilt in owl.py; played through at 390×844 in emulated Chromium, day and night: normal path, two misses, help, replaying the call, reloads mid-echo, mid-wrap, mid-song and in the ending, double taps, old (hoot-back) and fresh saves, her song at the nest box on a later night and from the care card; sound checked for errors and level only, not by ear). Made a memory game: four growing rounds and the wrap between (played through with two slips, help, Hear it again; reloads after a round, mid-wrap, after it, mid-teach and in the ending; double taps; hoot-back, echoed and half-echoed older saves; about 67 s for a quick player)
- [x] 3. Red panda · Give it a quiet way down (panda.js; two lower boughs on the old pine in tools/art/world/ridge.py, the panda's gaze and ear flick, moss, long grass and the held blanket in tools/art/world/rescues.py). Played through at 390×844 in emulated Chromium: the normal path, two misses and the offer, Ask Yuuki, each slip (the open, under the tree, the moss, Pika in the long grass, Pika on bare ground), a finger drag, tapping a settled pup, reloads midway and mid-hop, a triple tap on the blanket, a reload in the ending, old and fresh saves, nothing spent, the back-to-back nap by the ranch perch
- [x] The close-up screen for all of them (closeup.js; painted scenes and pieces in tools/art/world/closeups.py), and 1 to 3 moved onto it without the pups. The owl's song is 3, 4 and 5 notes. The red panda's puzzle is new, since the old one was the two pups' jobs: clear the branches, three of a kind (panda.js)
- [x] 4. Otter: slide the logs of a jam out of its way (otter.js)
- [x] 5. Fox kit: lay a trail of crumbs from bush to bush to the hollow log, never more than two open steps at a time (trail.js). The first three moves are taught one at a time. Later: a corner of its blanket in the home basket
- [x] 6. Hedgehog: tuck eight leaves round it, each turned to fit its own gap (nest.js). Later: a leaf still stuck on its back
- [x] 7. Fawn: hide and seek in six places, every clue staying put: its ears among nearly-ears, hoofprints tangled with ducks' feet, both again but harder, what the pool can see, and a very thin tree (reeds.js). Later: it hides behind a very thin tree when she comes near
- [x] 8. Nora's goat: pile the stones into steps down, steady stones on top (steps.js). Later: it comes to the fence to see about her sleeve
- [x] 9. Dragon: roll the ball so it bumps its way to the pup, three goes, 3 then 5 then 7 rolls at best (fetch.js). Later: Theo and Dragon at the same game in town
- [x] 10. White stag: draw the bunny, the fox and then the stag in the stars, each with one line; he crosses the moon pool and she puts the wreath on him (stars.js). Every friend she's helped is in the glade after

  1 to 10 were each played through with real taps at 390×844 in emulated Chromium: the normal path, wrong moves and their hints, the late gleam, a reload midway and in the ending, the x midway and in the ending, double and triple taps, nothing spent, rewards once. All but the red panda were also opened at 375×667. Not tried on a physical iPhone, and no sound judged by ear
- [x] 11. Bat pup · Floor 7: put the glowcaps out in rings, so it's dark where it wants to sleep (glowcaps.js)
- [x] 12. Mole · Floor 17: watch its ridge cross the floor, then tap the hill it went under; worms to throw her off (moletrail.js)
- [x] 13. Axolotl · Floor 27: turn the channels so both springs run down to its pool (springs.js)
- [x] 14. Tortoise · Floor 37: roll sixteen fallen stones away, each only the way its arrow points, so it's all in the order (stones.js)
- [x] 15. Snow leopard · Floor 47: her turn to hide: tap the heap of snow it can't see from where it sits, or from either end of its prowl, four rooms, then let it find her (hideseek.js)
- [x] 16. Biscuit: sort the rabbits back into their own burrows, and they thump her out (warren.js)
- [x] 17. Juniper: hot and cold under the snow while it snows; three hares, then her, and a very big shake (drift.js)
- [x] 18. Clementine: follow the scent, flower, mushroom, berries, leaf, through a clearing full of false trails (scent.js)
- [x] 19. Domino: lay the planks end to end with their spots matching, out to the old boat (planks.js)

  11 to 19 were played through the same way as 1 to 10, at 390×844 and opened at 375×667, all in emulated Chromium. Odd or broken saves start their puzzle fresh. The lost dogs can be spotted and tapped (a bottom, a drift, a tail in the ferns, a tail under a boat), or the right pup leads her there; owners and reunions are as they were
- [x] In the fox's, the goat's, Biscuit's and the axolotl's, three taps that go nowhere or a long pause light one thing to try; taps while something's moving don't count (cuLost in closeup.js)
- [x] The path is the fourteen friends in the valley; the five in the mine are never asked for (PATH and CAVERS in path.js)
- [x] The "Ask Pika" / "Ask Yuuki" button and the on-the-map puzzle bar are gone from the code (games.js): the screen is the animal and the objective, nothing else
