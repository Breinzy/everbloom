# Reference sources

The EverBloom reference board uses Concept A (project-owned, `EVERBLOOM_VISUAL_REFERENCE_BOARD/img/ca/`) and small
crops of the public images below (`EVERBLOOM_VISUAL_REFERENCE_BOARD/img/ref/`) for **internal art-direction study only**.

* All third-party images are © their respective owners. Concept A belongs to the project.
* **Do not** trace, copy, ship or redistribute them, or anything derived from them.
* Originals are downloaded on demand into `reference/_cache/` (git-ignored) by
  `python3 tools/artgen/build_refs.py`.

| Reference | Role in EverBloom | Where the images come from | Licence notes |
|---|---|---|---|
| **Concept A** (EverBloom) | Primary visual target; sets the style | `reference/concept_a.png` (3400×2360 presentation image). Measured and recovered at native resolution by `tools/artgen/concept.py`; its sprites are the approved masters in `art/concept_a/` | Project-owned |
| **Bloomseed** by Cocophany | Animals, animation, asset construction | Store page media: <https://cocophany.itch.io/bloomseed> | Credit required. No redistribution or resale of the pack *or anything it contains, even modified*. Assets may be modified and used in games. If EverBloom ever uses the pack itself, credit "Assets from Bloomseed by Cocophany". |
| **Star Realms: Cozy Forest Pack** by Kerrie Lake | Environment, trees, buildings, terrain | Store page and devlog media: <https://kerrielake.itch.io/star-realms-cozy-forest-pack> | Governed by the pack's licensing agreement (linked on the store page). Prohibits use in anything related to AI or AI training. The board uses only promotional screenshots for human study. |
| **Stardew Valley** by ConcernedApe | World readability, character scale | Official press kit: <https://www.stardewvalley.net/press/> and <https://www.stardewvalley.net/> | © ConcernedApe. Reference only. |
| **Eastward** by Pixpil / Chucklefish | Optional: shading and environmental detail | Official site feature images: <https://eastwardgame.com/> | © Pixpil / Chucklefish. Reference only. |

## What to study when an image cannot be shown

If a crop is missing (offline build, or a URL changed), open the original page and study:

* **Bloomseed:** the GIFs on the store page (animal idle, eat, pet and sleep cycles; 4-direction walk; slime and bat actions). Look at frame counts, the 1 px bob, the white hit flash and the 3-tone cel shading.
* **Star Realms:** the cottage clearing and the full tileset preview. Look at how the forest wall frames the clearing, the water bank (lip, earth band, shadow, foam), the glowing windows and the witch's chibi proportions. Its teal and indigo shade ramp is *not* used: Concept A keeps shade green.
* **Stardew Valley:** the press-kit farm screenshots. Look at the player's height relative to doors and crops, the strict crop grid, and how the player reads against busy ground.
* **Eastward:** in-game screenshots. Look only at contact shadows, ground AO under plants and warm emissive lights. Ignore the detail density and the post-processing.
