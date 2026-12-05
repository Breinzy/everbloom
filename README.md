# EverBloom

A cozy 2D top-down game in classic, polished pixel art.

## Art direction (visual language v0.2, calibrated to Concept A)

| Deliverable | Description |
|---|---|
| [`EVERBLOOM_VISUAL_REFERENCE_BOARD/index.html`](EVERBLOOM_VISUAL_REFERENCE_BOARD/index.html) | Visual reference board: Concept A measured; then in nine sections, Concept A crops first, the reference crops next and EverBloom's answer beside them; then the standards and the do/don't board |
| [`EVERBLOOM_ART_BIBLE.md`](EVERBLOOM_ART_BIBLE.md) | Pixel scale, palette, dimensions, outline and shading standards, terrain construction, animation conventions, mobile rules, review checklist, calibration record |
| [`EVERBLOOM_PALETTE.png`](EVERBLOOM_PALETTE.png) | EverBloom 64 master palette, every colour measured from Concept A (import files in [`art/palette/`](art/palette/)) |
| [`EVERBLOOM_SPRITE_SCALE_REFERENCE.png`](EVERBLOOM_SPRITE_SCALE_REFERENCE.png) | Concept A masters and style-test sprites on the 16 px grid, with dimensions |

![Concept A beside the EverBloom style test](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/ca/compare_2x.png)

* `reference/concept_a.png` is the primary target. Its sprites, recovered at native 1×, are the **approved masters** in `art/concept_a/`.
* The sprites in `art/style_tests/` validate the visual language. They are **not** the game's asset library.

Rebuild every image with `python3 tools/artgen/build_all.py` (needs Pillow; it measures Concept A through
`tools/artgen/concept.py`), and the reference crops with `python3 tools/artgen/build_refs.py`.

## Fresh style: one character at four pixel sizes (current direction)

Restarted from the user's reference sheets: flat colour clusters with no outlines, thin limbs, big wavy hair,
and faces whose expression lives in the brows, lids and mouth. The same original character (chestnut waves,
daisy clip, cream puff-sleeve blouse, rose pinafore, butter rain boots) is drawn by hand at 24, 32, 48 and 64 px
tall, each with five expressions and poses: idle smile, cheer and laugh, wave and wink, surprised, shy.

| Deliverable | Description |
|---|---|
| [`art/explore/fresh_style/ladder.png`](art/explore/fresh_style/ladder.png) | All four sizes, five poses each, at the same 4x zoom |
| [`art/explore/fresh_style/same_height.png`](art/explore/fresh_style/same_height.png) | The idle pose of each size zoomed to about the same height, to compare detail |
| [`art/explore/fresh_style/expressions.gif`](art/explore/fresh_style/expressions.gif), `sprites_1x/` | Every size cycling through the expressions; every pose at 1x |

![One character at four pixel sizes](art/explore/fresh_style/ladder.png)

* Rebuild with `python3 tools/artgen/fresh/build_fresh.py`. Each size is its own hand-drawn module
  (`tools/artgen/fresh/s24.py` … `s64.py`), not a resample of another.
* Once a size is chosen, the pets, the walk and turnaround frames and the creator page get redrawn to match.
  The Star Realms-density work below is superseded for the player and Queso.

## Style exploration: Star Realms-like density (candidate for v0.3, not adopted yet)

| Deliverable | Description |
|---|---|
| [`EVERBLOOM_CHARACTER_CREATOR/index.html`](EVERBLOOM_CHARACTER_CREATOR/index.html) | Interactive character creator: skin, hair colour, four hair styles (long, bob, twin tails, space buns), a hair flower, bow or sprout, eyes, petal dress or overalls and their colours, glasses, freckles, plus the starter pets: two Shih Tzus and Queso, a fluffy flame point Siamese (names, coat or points colour, bow or collar); live lawn preview, turnaround, walk, and a copyable look code |
| [`art/explore/star_realms_style/showcase.png`](art/explore/star_realms_style/showcase.png) | Overview: the character with both dogs and Queso, turnaround, walks, every creator option, six looks, pet animations, density check against v0.2 |
| [`art/explore/star_realms_style/before_after_redesign.png`](art/explore/star_realms_style/before_after_redesign.png) | The first player design next to the whimsical chibi redesign, and Queso before and after he got fluffy |
| `art/explore/star_realms_style/*.gif`, `sprites_1x/` | Walk and idle loops, and every frame at 1x |

![Her character, the two Shih Tzus and Queso](art/explore/star_realms_style/showcase.png)

* Original sprites drawn for EverBloom. Only the construction is borrowed: a 32 × 40 player frame, 4–5 hue-shifted tones
  per material, outlines in each material's darkest tone. Nothing is traced from the Star Realms pack.
* The player is a chibi: an oversized head with big sparkly eyes, a curl on top, puff sleeves and a petal skirt or
  overalls with rain boots. Every option is a layer recoloured from the same ramps.
* Queso is fluffy: a white ruff and cheek tufts, a soft fur line between head and body, and a ringed plume tail.
  His orange is strongest around his right eye, so his left-facing frames are drawn, not mirrored.
* Adopting this density means a ~24 px tile grid instead of v0.2's 16 px, so the art bible and Concept A environment would be re-based.
* Rebuild with `python3 tools/artgen/explore/build_explore.py`. It also writes `creator_data.json` and fills
  `tools/artgen/explore/creator_template.html` into the creator page. The page's compositor is checked pixel for pixel against the Python renders.
