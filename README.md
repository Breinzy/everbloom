# EverBloom

A cozy 2D top-down game in classic, polished pixel art.

## Art direction (visual language v0.1, awaiting Concept A)

| Deliverable | Description |
|---|---|
| [`EVERBLOOM_VISUAL_REFERENCE_BOARD/index.html`](EVERBLOOM_VISUAL_REFERENCE_BOARD/index.html) | Visual reference board: reference crops in nine sections, EverBloom's answer beside each, the standards, and the do/don't board |
| [`EVERBLOOM_ART_BIBLE.md`](EVERBLOOM_ART_BIBLE.md) | Pixel scale, palette, dimensions, outline and shading standards, animation conventions, mobile rules, review checklist |
| [`EVERBLOOM_PALETTE.png`](EVERBLOOM_PALETTE.png) | EverBloom 48 master palette (import files in [`art/palette/`](art/palette/)) |
| [`EVERBLOOM_SPRITE_SCALE_REFERENCE.png`](EVERBLOOM_SPRITE_SCALE_REFERENCE.png) | Every style-test sprite on the 16 px grid, with dimensions |

![EverBloom style-target mockup](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/mockup_4x.png)

The sprites in `art/style_tests/` validate the visual language. They are **not** the game's asset library.
Rebuild every image with `python3 tools/artgen/build_all.py` (needs Pillow), and the reference crops with
`python3 tools/artgen/build_refs.py`.
