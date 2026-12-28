# EverBloom  /  One frame worth keeping

**First decision** · Can you tell who is looking at whom outside the Honey Bun, at phone size, without a single line of dialogue?

Start here. Keep this shot small enough to redraw twice. A successful still becomes the art direction for the next five seconds of gameplay. All choices below are proposals until the director picks one.

[World](#01--where-the-eye-goes) · [Cast](#02--who-you-follow) · [Scene brief](#03--the-first-original-frame) · [PixelLab and Aseprite](#04--repeat-the-good-parts) · [Sources](#study-files)

## 01 / Where the eye goes

[![Fields of Mistria farm screenshot, with an open green lane and clusters around the field and farmhouse](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2142790/ss_468560d6cc336409644cfc1891e73d1ea26cb56e.1920x1080.jpg?t=1771865130)](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2142790/ss_468560d6cc336409644cfc1891e73d1ea26cb56e.1920x1080.jpg?t=1771865130)

**Fields of Mistria** · [Farm screenshot](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2142790/ss_468560d6cc336409644cfc1891e73d1ea26cb56e.1920x1080.jpg?t=1771865130) · [NPC Studio press gallery](https://www.fieldsofmistria.com/presskit)

Follow the path from the steps to the field. Big, quiet areas separate the crops, animals and buildings. Keep that distribution of detail. In EverBloom, put the busiest shapes at the bakery awning, bread display and one fence corner. Leave the lane between the dogs and the player almost plain. Soften mint toward sage and choose warm cream for sunlit plaster. Avoid a uniform scatter of little flowers, glints or dark grass marks.

## 02 / Who you follow

[![A Potion Permit player facing a small dog in the field](https://livedoor.blogimg.jp/berry_545/imgs/d/4/d44ae222.png)](https://livedoor.blogimg.jp/berry_545/imgs/d/4/d44ae222.png)

**Potion Permit** · [Standing together](https://livedoor.blogimg.jp/berry_545/imgs/d/4/d44ae222.png) · [The seated interaction](https://www.svg.com/img/gallery/potion-permit-what-we-know-so-far/whats-the-gameplay-like-in-potion-permit-1655819297.jpg) · [Field source](https://norasanpo.blog.jp/archives/22618062.html) · [Interaction source](https://www.svg.com/901829/potion-permit-what-we-know-so-far/)

Cover the names and the heart. The muzzle points up, the human looks down and the small gap between them sells the interaction. Keep that eyeline. Draw the two EverBloom dogs with different weight distribution. Use a lighter world here than the one in the field study.

**For the person** · [Seliel the Shaper's Farmer Sprite System](https://seliel-the-shaper.itch.io/farmer-base) and [layer breakdown](https://img.itch.zone/aW1nLzMwMDcyMzE0LnBuZw%3D%3D/original/T2TYMv.png). Look at how hair, face, shirt and footwear stay legible as separate pieces. Preserve EverBloom's own editable character. Draw an original outfit, body and motions.

**For the scale** · [Earlier EverBloom comparison](https://github.com/Breinzy/everbloom/blob/a86998ac4a38b24dd3b3cd9115d4855e25d9f6d0/art/explore/fresh_style/same_height.png) · [native scale ladder](https://github.com/Breinzy/everbloom/blob/a86998ac4a38b24dd3b3cd9115d4855e25d9f6d0/art/explore/fresh_style/ladder.png). Start with the room for expression at 48 px. Try the simpler hair masses of the 32 px study. The 64 px pose exceeds the current animation cell. Avoid transplanting any old sprites.

Use the commercial images as **observational references**. Keep them out of model inputs and game assets. If these links cannot be opened, identify them as unseen, use the observations and ask for the director's original work when a style image is needed. Keep game names out of generation prompts.

## 03 / The first original frame

**Brief for a pixel artist or the first manual pass in Aseprite**

> Draw an original 195 × 144 native-pixel crop of the Honey Bun exterior, seen from above at a gentle three-quarter angle. Daylight from upper left. The brunette in glasses and a fitted plum sweater has just stopped at the bakery. Yuuki has dropped a ball at her feet and looks up. Pika is half a step ahead sniffing lavender. Frame the top with one terracotta awning, a cream wall and a bread window. Let part of a fence enter from one side. Keep a continuous, obvious path between the dogs. Save the most contrast for faces and paws. The mood should come from a dog waiting for an answer.

| Layer | Keep | Change first if it reads poorly |
| --- | --- | --- |
| Player · 40 × 56, feet (20, 52) | Roughly 48 visible pixels tall, around three heads tall, distinct legs and small glasses. Two connected brunette hair masses and one restrained light cluster. | Remove stray hair sparkles and individual strands. Adjust brow angle or head turn before adding more face pixels. |
| Yuuki · 30 × 26, feet (14, 24) | Broad grey and cream chest, low center of gravity, ears away from the cheeks. | Widen stance. Make a low bow with a beat of stillness before a tiny tilt. |
| Pika · 30 × 26, feet (14, 24) | Slim honey and cream body, high curved tail, weight on three paws. | Open a gap below the belly. Lead with the nose, then lift a front paw. |
| Ground and props | One large grass plane, connected patches of shade, short cool ground shadows, dark plum or chestnut selectively on silhouettes. | Reduce the ground contrast first. Remove equal spacing, random texture and bright borders around every object. |

Ask for **one layered .aseprite source, an unscaled flattened scene, individual transparent RGBA PNGs and a palette**. Keep a clean background without the cast. Include a side view of the player if possible. Agree in writing on game use, edits, derivative sprites and permission to supply these particular files to an AI service. If the artist prefers a manual workflow, keep their work there.

**One variable per comparison**

1. **A · Today.** Capture a fixed town view from the chosen build. Record camera, time, revision and appearance settings. For offline chat, request one unscaled screenshot or mark the baseline missing. Never label a reconstructed scene as live.
2. **B · Quiet ground.** Same cast and camera. Clear the path, group detail at the edges and soften ground contrast. Compare A with B first.
3. **C · A relationship.** Keep B's environment. Swap in the original study cast with readable poses and shared eyelines. Compare B with C. A response like “C, keep Yuuki's stance, simplify the hair, make Pika look up sooner” is enough to direct the next pass.

Inspect at 1×, 2× (390 × 288 for this crop) and then at 4× with nearest-neighbor scaling. At 2× can someone point to the bakery door, say which dog wants a throw and tell the dogs apart without color? Check both dirt and grass. Look for isolated pixels that flicker in motion. Compare the actual output after `tools/art/ink.py` and the relevant renderer's color adjustments. Avoid grading the same sprite twice.

## 04 / Repeat the good parts

| Step | Claude's job | Keep for the next pass |
| --- | --- | --- |
| Calibrate | Read this guide, inspect the actual build and label sources as geometry, visual study or approved reference. Identify the current renderer. Check the PixelLab tool list without requesting assets. | One proposed frame and a list of missing inputs. |
| Generate | After approval of the provider, job and spend cap, use a single approved native sprite of the same category as the style example. In PixelLab look for `create_image_pro_from_style` or use the [style UI](https://www.pixellab.ai/docs/tools/consistent-style). Use an initial pose only for structure if available. When there is no approved style key yet, make the first original manually or propose a small text-only trial. | Tool, settings, seed if available, input ID, cost and output ID. Check the full sheet cost first. A single job may produce many variations. |
| Clean | Select two candidates at most. Fix clusters, outlines, poses and anchor placement in Aseprite. Preserve transparency, no automatic resampling. If a model returns a 64 × 64 canvas, use an unscaled selection and align its feet in the correct cell. Reject oversized drawings. | Separate approved PNGs for people, animals and world objects. Keep rejected variants out of later prompts. |
| Verify | Return the still to the director before any batch. Only then try one short walk, bow and sniff. Reuse the chosen character identity across rotations. Keep paws planted and markings attached. | One phone capture on each surface and one reason to keep or reject the result. |
| Expand | Only after in-game approval, try Rosie beneath the awning, then one tree, one path transition and the ranch entrance. Keep terrain and cast references separate. Start a new category with its own approved sample. | Source file, native export, anchors, palette, provenance and the applicable decision. |

**Example first prompt for an original sprite**

> One original top-down RPG overworld player facing down, standing with weight slightly on the left leg. Long chestnut hair with two connected waves, small round glasses, fitted muted plum sweater, olive accent and chestnut boots. Relaxed brow, a tiny asymmetric smile, visible neck, separate boots. Three heads tall, around 48 visible pixels. Crisp, connected pixel clusters. Short, warm dark contour on the shadow side. Two main values per fabric plus one small highlight. Transparent background. No floor, text, glow, blur, gradient or stray highlights.

**Local tools** · Run `eb_art` for this brief, `eb_references` with `studies` for the two practice sheets below, or `private` to read only the director's named art files into this Claude conversation. For local assembly follow [Connections](CONNECTIONS.md). A staged composite proves placement. The engine's layered avatar and dog data still need their original animation and customization logic.

## Study files

These are optional technique studies bundled for Claude. They have different scales and purposes. Neither is the art direction for the full game.

- [Path geometry](references/path.png) · [Shade, Puny World](https://merchant-shade.itch.io/16x16-puny-world). [Grim Delver repack](https://github.com/blackopsrepl/grim-delver/blob/57edeb427ffb7a3c8f29d5b610c22e7776cf73e4/game/assets/shade_puny/puny_world_terrain.png), subdued palette. Inspect the top rows for inside corners and path continuity. Ignore the palette and building scale.
- [Dog motion](references/motion.png) · [LuizMelo, Pet Dogs Pack](https://luizmelo.itch.io/pet-dogs-pack). [Repacked sheet](https://github.com/euuuuuuan/todak-public/blob/main/assets/atlases/pets/dog_normal_schnauzer.png). 64 × 64 cells. Look at the low bow, sitting transition and pause before movement. Side view only. Design the anatomy and camera for EverBloom.
- These two sheets are shared under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Other linked examples remain with their respective creators.
