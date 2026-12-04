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
