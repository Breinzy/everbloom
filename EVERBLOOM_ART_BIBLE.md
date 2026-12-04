# EverBloom Art Bible

**Version 0.2 · calibrated to Concept A · December 2026**

> **Status.** The visual direction is locked: 2D top-down, polished classic pixel art, cozy colourful nature, simple readable characters and animals, solo-friendly production. **Every standard in this document was measured from Concept A** (`reference/concept_a.png`). Concept A's sprites are the **approved masters** (`art/concept_a/`). New sprites drawn to these rules (style tests) prove the rules extend beyond what Concept A shows. Where any reference disagrees with Concept A, Concept A wins. [§12](#12-concept-a-calibration-record) records what changed from v0.1.

**Companion files**

| File | What it is |
|---|---|
| [`EVERBLOOM_VISUAL_REFERENCE_BOARD/index.html`](EVERBLOOM_VISUAL_REFERENCE_BOARD/index.html) | The visual board: Concept A measured; then in each section, Concept A crops first, reference crops next and EverBloom's answer beside them; then the standards and the do/don't board |
| [`EVERBLOOM_PALETTE.png`](EVERBLOOM_PALETTE.png) | EverBloom 64 master palette sheet, with Concept A's palette card for comparison. Import files are in [`art/palette/`](art/palette/) |
| [`EVERBLOOM_SPRITE_SCALE_REFERENCE.png`](EVERBLOOM_SPRITE_SCALE_REFERENCE.png) | Concept A masters (marked \*) and new style-test sprites on the shared 16 px grid, with dimensions |
| [`art/concept_a/`](art/concept_a/) | **Approved masters**: Concept A's sprites, recovered at native 1× and mapped onto EverBloom 64 |
| [`art/style_tests/`](art/style_tests/) | 1× source PNGs of the validation sprites (**not** final game art) |
| [`tools/artgen/`](tools/artgen/) | Scripts that measure Concept A and generate every EverBloom image above, plus the reference crops |

![Concept A beside the EverBloom style test](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/ca/compare_2x.png)
*Left: Concept A's scene, recovered at native resolution. Right: the EverBloom style-target mockup, one 384×216 screen (24 × 13.5 tiles) built from Concept A's masters plus new sprites drawn to this document. Both ×2.*

---

## 1. Reference hierarchy: one job per reference

| # | Reference | Its job | Take | Leave |
|---|---|---|---|---|
| 1 | **Concept A** (yours) | Primary visual target. **Sets the style** | Everything in this document: grid, palette, proportions, outlines, opaque shadows, terrain construction. Its sprites are the masters | n/a |
| 2 | **Bloomseed** (Cocophany, 16×16) | Animals, animation, asset construction | Round chunky animals; short, honest animation cycles; 4–8 colours per object; clump canopies; palette-swap variants | Pure-black outlines; mint single-hue greens; the blank body base as a hero |
| 3 | **Star Realms: Cozy Forest Pack** (Kerrie Lake, 24×24) | Environment, trees, buildings, terrain | Forest walls framing a clearing; water banks built from bands; outlines that follow the material; glowing cottage windows | The 24 px grid; the green → teal → indigo shade ramp and indigo outlines; rounded shingles and the violet roof |
| 4 | **Stardew Valley** | World readability, character scale | A clear ground plane; readable paths; crops on a strict grid; props that tell the farm's story; the player reading through colour contrast | 1,400+ colours per screen; texture noise; 3-head realism; its taller door scale |
| 5 | **Eastward** (optional) | Shading sophistication | Contact shadows under everything; warm emissive light (lanterns, windows) | Colour grading, post-processing, ornament density. None of it is solo-dev friendly |

The rule: **never import a trait without its reason.** If a new asset borrows something, name which reference and which lesson. If Concept A already answers the question, it is not borrowed at all.

---

## 2. Reference analysis (measured)

**Concept A** is a single piece of pixel art shown in seven panels, each enlarged by a different, non-integer factor: the scene ×6.71, the player and rabbit sheets ×16, the props row ×5.59, the bridge and cottage close-ups ×7.25. `tools/artgen/concept.py` fits each panel's pixel grid (pitch and phase) and samples every cell centre. The recovered native art reproduces 96–99% of the source pixels, and all panels agree, so the figures below are measurements, not estimates.

The other references are public store and press screenshots. For each, the native pixel grid was detected (run-length analysis), the image downsampled to 1×, then colours counted and bounding boxes measured. Eastward images are JPEG and colour-graded, so its figures are estimates.

| | **Concept A** | Bloomseed | Star Realms | Stardew Valley | Eastward | **EverBloom** |
|---|---|---|---|---|---|---|
| **Pixel density** | 16×16 grid; scene native 327×234 | 16×16 tiles | 24×24 tiles (+ ×2 copy) | 16×16; screen ≈ 480×270 art px at ×4 | ≈16 px-class, ×4 | **16×16**, base screen 384×216 |
| **Sprite scale (player)** | **16×24** incl. hat | Body base ≈ 15×18 | Witch ≈ 24×42 incl. hat | Farmer ≈ 16×32 | ≈ 18×38 | **16×24 frame** |
| **Outline** | Player: 1 px warm near-black. Rabbit: soft brown. Props: their own darkest tone. Ground: none | 1 px pure black everywhere | 1 px hue-shifted per material | Selective dark colours | Mostly none | **1 px, three tiers** (§5) |
| **Palette size** | **74** colours in the scene (≥ 3 px each); 18-swatch card | ≈ 49 per scene | ≈ 33 per scene | 1,443 per screen | Hundreds, graded | **64 fixed**, all from Concept A |
| **Colour relationships** | Warm yellow-greens, sandy path, sky-blue water, blue slate roof, cream plaster; the player's orange is the hottest colour | Mint grass, peach path, teal darks | Grass → teal → indigo (hue 103° → 243°) | Warm ochre ground, saturated greens | Warm, desaturated | Shade stays in its hue family |
| **Shading** | 3–4 flat tones, top-left light, **opaque** ground-tone shadows | Flat cel, 3–4 tones | 4–5 tones, strong hue shift | 4–6 tones + texture | Many tones, AO, post FX | **3 tones + 1 highlight** |
| **Character proportions** | **≈ 1.7 heads**: hat 7 · face 7 · body 6 · legs 4 | ≈ 2 heads | ≈ 2.2 heads, big hat | ≈ 3 heads | ≈ 3–3.5 heads | **≈ 1.7 heads** |
| **Animal proportions** | Rabbit 18×16 sitting, 21×13 hopping | Chibi: cow front ≈ 20×22, chicken ≈ 13×15 | none | Farm-real: chicken 16×16, cow 32×32 | none | Chunky: rabbit 18×16, chicken 16×15, sheep 23×17, cow 32×21 |
| **Tree construction** | Clumped canopy, 3 greens + highlight, dark-green outline, short trunk; 48×61 and 42×52 | Scalloped dome, stub trunk | Leaf clusters, indigo outline | Dense leaf texture | n/a | **Concept A masters** |
| **Terrain texture** | Two grass tones in soft patches with a dithered edge; small tufts; sunken path; banked water | Flat, sparse tufts | Flat, lip + shadow edges | Speckle everywhere | Heavy texture | As Concept A (§9.1) |
| **Object detail density** | 5–9 colours per prop; 9 on the rabbit; 19 on the player; 24 on the cottage | 4–8 per object | 7–10 | 10–20+ | Very high | **≤ 10 per prop** |

**Conclusion.** Concept A confirms the 16 px grid, so no reference is rescaled. Its colour handling is the decisive difference: shade stays green and brown instead of drifting to teal and indigo, and outlines are warm and material-coloured instead of black or plum. Bloomseed and Star Realms keep their roles (animal construction and animation; environment composition). Stardew and Eastward are readability and lighting checks, not style sources.

---

## 3. Pixel scale and camera

| Rule | Value |
|---|---|
| Tile | **16×16 px** (confirmed by Concept A) |
| Base screen (design resolution) | **384×216** art px = 24 × 13.5 tiles (16:9) |
| Display scaling | **Integer only.** `scale = round(screen_height_px / 208)`, clamped so 11–15 tiles show vertically |
| Examples | 1080p → ×5 (13.5 tiles) · 720p → ×3 (15) · 1440p → ×7 (12.9) · iPhone landscape 1179 px → ×6 (12.3) · iPad 2048 px → ×10 (12.8) |
| Extra screen space | Show more world (wider view), never stretch. Letterbox only if the world edge is reached |
| Snapping | Camera and every sprite position snap to the art-pixel grid at render time |
| Forbidden | Non-integer scaling, rotation, sub-pixel movement, mixed pixel sizes ("mixels"), smoothing filters |

One art pixel is the same physical size everywhere on screen: UI icons, characters, trees and effects alike. UI text may use a crisp pixel font drawn at the same scale.

---

## 4. Palette: EverBloom 64

![EverBloom 64](EVERBLOOM_PALETTE.png)

Every colour was **measured from Concept A's art**. The scene uses 74 colours (each on ≥ 3 px); near-duplicates differing by a few RGB steps were merged into their nearest ramp step, giving 64. Nineteen material ramps, each dark → light. Import files: [`everbloom64.gpl`](art/palette/everbloom64.gpl) (GIMP/Aseprite), [`everbloom64.pal`](art/palette/everbloom64.pal) (JASC), [`everbloom64.hex`](art/palette/everbloom64.hex), [`everbloom64.png`](art/palette/everbloom64.png) (1 px strip).

| Ramp | Keys (dark → light) | Typical use |
|---|---|---|
| Ink | `I0 #2b2230` `I1 #3b2a2a` | I1 = character outline; I0 = eyes, the darkest accents |
| Foliage | `F0 #1f3f2d` `F1 #3b7547` `F2 #4f9052` `F3 #72b05f` `F4 #a7d67b` | Canopies and bushes; F0 = their outline |
| Grass | `G0 #3f6d37` `G1 #558c40` `G2 #71aa4c` `G3 #8fc35a` `G4 #b5dc74` | **G2 = grass base**, G3 = light patches, G1 = shadow on grass and tufts, G4 = tuft highlights on patches |
| Wood | `W0 #4f3324` `W1 #714a31` `W2 #9c6b40` `W3 #c8955a` | Trunks, fences, planks, barrels, tilled soil; W0 = outline for wood and most small props |
| Weathered wood | `D0 #5c432e` `D1 #7a5a3d` `D2 #8b6443` | Water bank (D1/D0), path north-edge line (D2), wet soil (D0/D1), sheep face and legs |
| Earth | `E0 #b48a5b` `E1 #d3ac75` `E2 #e3b97c` `E3 #e9cf9f` | **E1 = path**; E0 = path shadow band and shadow on path; E3 = path south lip and pebbles; E2 = cut wood faces |
| Water | `A0 #2c6a93` `A1 #3a87b6` `A2 #56acd2` `A3 #93d6ea` `A4 #e9fbff` | A1 deep, A2 shallows, A3 foam and glints, A4 sparkles, A0 bank line |
| Slate | `L0 #2f5265` `L1 #3f6d82` `L2 #5a8fa3` `L3 #86b8c6` | Roofs; L0 = roof outline |
| Stone | `S0 #4e4b4f` `S1 #77737a` `S2 #a29d9e` `S3 #cdc8c2` | Rocks, chimneys, footings, barrel hoops; S0 = stone outline |
| Cream | `N0 #c8ad85` `N1 #e8d6b0` `N2 #f6e9cf` `N3 #fffdf6` | Plaster, whites of animals, shirt; N3 = eye lights (no pure white) |
| Glow | `Y0 #f4a94e` `Y1 #f4cd45` `Y2 #ffd977` `Y3 #fff0a1` | Windows, lamp light, flower centres, buckles, beaks |
| Skin | `K0 #e0a881` `K1 #f6d0a8` | The player's skin (add ramps for more skin tones, see rule 1) |
| Jacket | `O0 #a04b2c` `O1 #cf6a3d` `O2 #e68b5a` | The player's jacket; O0 = mouth |
| Hair | `H0 #62351f` `H1 #8a4f2e` | Hair; brown animal patches |
| Khaki | `T0 #b29d68` `T1 #dccb93` | The explorer hat |
| Leather | `U0 #6a4a36` `U1 #b9824a` | Satchel (U1), trousers (U0); **U0 = soft outline of pale animals** |
| Pink | `P0 #d9847c` `P1 #efaaa2` `P2 #f08cb0` `P3 #ffd0df` | Blush, inner ears, noses; pink flowers and turnips |
| Red | `R0 #b8324f` `R1 #d9503f` `R2 #ff7e8f` | Berries, mushroom caps, combs |
| Violet | `V0 #a68be0` `V1 #d9c9ff` | **Rare** accent: violet flowers |

**Palette rules**

1. No off-palette colours, ever. A new need (another skin tone, a new crop) → add a ramp to the palette deliberately, don't add a one-off.
2. **No translucency.** Shadows are opaque ground colours (§6).
3. No pure black or pure white. `I0` and `N3` are the extremes.
4. **The ground stays calm:** grass rests on G2 with G3 patches; G1 appears only as shadow and in tufts; G4 only as a tuft highlight. Saturation and contrast are spent on the player, animals, crops and landmarks.
5. **Actors never wear ground colours as a main fill.** The player's jacket (O) is the hottest colour on screen; NPCs should each own a hue the ground doesn't.
6. Shade stays in the material's hue family (G2 → G1 → G0, E1 → E0). A gentle warm lean in the lights is fine; a jump to teal, blue or violet is not.
7. Seasons, weather and night are palette swaps or a LUT over the whole frame. They never add colours.
8. Concept A's scene uses 61 of the 64 colours. A screen rarely needs more.

Concept A's palette card has 18 swatches. Seventeen appear in the art exactly. The eighteenth, `#2c5a3a`, never appears in the art and is mapped to F0.

---

## 5. Outline standard: three tiers

All outlines are **1 px** and follow the silhouette, including diagonals (no doubled corners).

| Tier | Colour | Applies to | Concept A evidence |
|---|---|---|---|
| **1. Characters** | `I1 #3b2a2a` (warm near-black brown) for people. **Pale animals:** `U0 #6a4a36` (soft brown), stepping to I1 only where the outline touches a dark fill (dark face, hooves) | Player, NPCs, animals | The player is outlined in I1; the rabbit in a soft brown line |
| **2. Own darkest tone** | The darkest step of the object's own ramp: **F0** foliage (trees, bushes, crop leaves), **W0** wood and small coloured props (fences, lamp, stump, mushrooms, barrels, crates, signs), **S0** stone, **L0** slate roof | Everything else that stands on the ground | Every prop in the props row and the cottage |
| **3. None** | n/a | Ground tiles, ground decals (flowers, tufts, pebbles, lily pads), water, shadows | Flowers and lily pads carry no outline |

Interior separations (arms against the body, planks, roof tiles) use the material's darkest ramp step. Outer silhouettes are **never** anti-aliased.

v0.1's "if it has an ink line, you can touch it" rule is retired: Concept A doesn't use one. Show interactability in the game instead, for example with a 1 px highlight or a small prompt when the player is close.

---

## 6. Shading standard

* **Light comes from the top-left**, mostly from above (a lit top face on everything). Same direction for every asset.
* **3 tones per material** (shade, base, light) **+ at most 1 highlight**. Outline is extra.
* **Shade stays in the hue family**: greens to deeper greens, sand to darker sand. Never shade with grey or black.
* **Cel shading:** flat clusters, at least 2 px each. No orphan single pixels except deliberate glints and eye lights.
* **Forbidden:** gradients, pillow shading (dark rim all around, light centre), dithering on sprites, noise textures. The **only** dither is the one-row checker on grass-patch edges (§9.1).
* **Clumps:** canopies, bushes and wool are overlapping round clumps drawn back-to-front, each with a light top-left face and a darker lower edge (Concept A trees; Bloomseed construction).
* **Opaque contact shadows:** every grounded object gets a pixel-stepped ellipse that **recolours the ground under it one step darker**: grass → G1, path → E0, soil → one wood step darker, water → one water step darker. Shadows are drawn by the engine on the ground layer, so **sprites never contain their own shadow**.

| Object | Shadow ellipse (w × h) |
|---|---|
| Player | 12×4 |
| Rabbit / chicken | 14×4 / 10×3 |
| Sheep / cow | 18×4 / 26×5 |
| Large / medium tree | 26×9 / 22×8, offset 2–3 px right |
| Bush, rock | 20×5 |
| Small rock, stump | 12×4, 14×4 |
| Cottage | 84×10 under the footing |

* **Emissive accents** (windows, lamps): a Y2/Y3 core inside a Y0/Y1 frame. No glow blur.

---

## 7. Player character

![Player sheet](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/player_sheet_6x.png)

*Rows: idle (down, up, right, left), walk down, walk up, walk right. The front and back idles are Concept A's sprite pixel for pixel; the side view and every walk frame are new.*

| Property | Standard |
|---|---|
| Frame | **16×24 px**, pivot bottom-centre (8, 23) |
| Construction | **Hat 7 · face 7 · body 6 · legs 4** (rows, outline included). Hat brim = full 16 px width; body 12 px wide |
| Proportion | **≈ 1.7 heads** (head = hat + face = 14 px of 24) |
| Footprint and collision | 10×6 px box at the feet; occupies one tile |
| Face | Eyes 1×2 px I0 with a 1 px N3 light; 1 px P1 blush on each cheek; small O0 mouth |
| Outline | I1 |
| Colours | 19 (front view), ≤ 20 for any character |
| Design | Khaki explorer hat (T0/T1) with a G1 band; hair H0/H1; N2 shirt collar; orange jacket O0–O2; satchel U1 with a Y1 buckle on a strap; U0 trousers; W0 boots |
| Views | Down, up, right; left = mirror of right |
| NPCs | Share the same 16×24 construction; vary hat, hair, outfit hue and one silhouette feature. Children keep the head and shorten body and legs by 1–2 px each |

Relationships (all measured from Concept A): the player is **taller than the cottage door** (24 px vs 14×20), **1.5× the sitting rabbit's height**, and about **half the height of a medium tree**. The door being shorter than the player is a Concept A choice: it makes buildings feel cozy and keeps them compact. Keep it.

---

## 8. Animals

![Animals](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/animals_5x.png)

*Left to right: rabbit sit and hop (Concept A masters), chicken and peck, sheep, cow (new, built to Concept A's rules).*

| Class | Frame | Examples | Visible size |
|---|---|---|---|
| Small | 16×16 – 24×20 | rabbit, chicken, duck, cat | **rabbit 18×16** sitting / 21×13 hopping (Concept A) · chicken 16×15 |
| Medium | 24×24 | sheep, pig, goat, dog | sheep 23×17 |
| Large | 32×24 (32×32 if tall) | cow, horse, alpaca | cow 32×21 |

* Construction: round, chunky masses (Bloomseed); 1 px eye in I0 with an N3 light, as on Concept A's rabbit; 3 tones + highlight; ≤ 12 colours.
* **Outline:** pale coats get the soft U0 line, which steps to I1 only where it meets a dark fill (a sheep's face, a cow's hooves). The same automatic pass is used for every animal, so line weight never drifts.
* Whites (wool, feathers, fur) use the **cream ramp** N0–N3, never grey. Pink skin uses P0/P1.
* Views: side view, mirrored for left and right. Front and back views are optional, only for animals that walk toward the camera in cutscenes.
* Every animal casts an opaque contact shadow (§6) and keeps one readable silhouette cue (ears, comb, wool cloud, horns).

---

## 9. Environment

### 9.1 Terrain and ground tiles

![Terrain tiles](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/terrain_tiles_6x.png)
![Terrain edges](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/terrain_edges_5x.png)

Built exactly as Concept A builds its ground. `render_terrain()` in [`tools/artgen/env.py`](tools/artgen/env.py) implements these rules, so maps can be drawn as tile layouts and rendered.

* **Grass:** base **G2**, with large soft **G3** patches (roughly 35–90 px blobs). Where a patch edge runs horizontally, one row of 1:1 checker dither blends it. **Tufts:** 4 px (one light pixel over light-dark-light): G3/G1 on the base, G4/G2 on patches; **about one per tile**, never on an edge.
* **Path:** fill **E1**. The path sits *below* the grass: on north and west edges, a 1 px **D2** line plus a 1 px **E0** shadow band inside it; on south and east edges, a 1 px **E3** lip. Pebbles: an E3 pixel over E0, or single E0 grit, about one per 3 tiles. Corners are rounded (≈ 5 px radius).
* **Water:** fill **A1** (deep). North shore: a 2 px earth bank (**D1**, then **D0**) and a 1 px **A0** line. **A2** shallows within ≈ 7 px of the north and side banks and ≈ 4 px of the south shore. South shore: a 1 px **A3** foam line. Grass that drops into water darkens to a **G1** lip. Glints: 3–4 px A3 dashes and single A4 sparkles, about one per 120 water px. Banks are rounded (≈ 9 px radius) and meander.
* **Tilled soil:** dry W1 with a W0 furrow every 4 rows and W2 highlights; wet D0/W0/D1. Plots are **crisp rectangles with a W0 rim** (man-made).
* Flowers, lily pads and cattails are hand-placed decals, never a fill pattern.
* Autotiling: author a 47-tile blob set per terrain pair (grass/path, grass/water, grass/tilled), or render edges procedurally as the style tests do.

### 9.2 Trees and vegetation

![Vegetation](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/vegetation_4x.png)

| Asset | Size | Notes |
|---|---|---|
| Large tree \* | **48×61** | Concept A master. F0–F4 canopy, outline F0, trunk W1–W3; 8 colours |
| Medium tree \* | **42×52** | Concept A master; 9 colours |
| Bush \* / berry bush \* | 22×18 / 23×18 | Same recipe at 1.5 tiles; berries R0/R2 |
| Rock \* / small rock \* | 21×15 / 12×11 | S0–S3 with G3/G4 moss on top; outline S0 |
| Flowers \* | 17×10 pink, 18×11 violet | Decals: no outline, no shadow |
| Lily pad \*, cattails \* | 13×7, 9×15 | Water decals |

\* = Concept A master. Mirror trees freely. New species (fruit, pine, blossom, autumn) reuse the clump recipe at the same sizes and vary the ramp and the clump layout, not the detail level. Trees overlap screen edges and each other to frame clearings (Star Realms lesson, confirmed by Concept A's composition).

### 9.3 Buildings

![Cottage](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/cottage_4x.png)

* **Cottage master: 83×85** (≈ 5×5 tiles), 24 colours.
* **Door: 14×20**, arched, W1–W3 planks outlined in W0, with a Y2 flower ornament. Shorter than the player, on purpose (§7).
* **Roof:** blue slate L0–L3, small rectangular tiles in staggered rows on **one flat, front-facing plane**, outlined in L0, with a few green moss specks. Stone chimney S0–S3.
* **Walls:** plaster N0/N1 with W0–W2 timber posts; stone footing S1–S3.
* **Windows:** warm Y0–Y2 glass in wood frames (W0–W3), window boxes with pink P2 flowers; a hanging sign beside the door.
* **Bridge master: 25×48**, plank deck W1–W3 with end posts, outlined W0; it lies on the water and casts no shadow.
* New buildings reuse the front-on roof plane, warm windows, short door and stone footing; they grow in whole tiles. ≤ 24 colours per building.

### 9.4 Small decorative objects and props

![Props](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/props_6x.png)

| Prop | Size | Outline |
|---|---|---|
| Fence module \* | 26×13 | W0 |
| Lamp post \* | 7×22 | W0 (Y2 light) |
| Stump \* | 14×12 | W0 |
| Mushrooms \* | 10×7 | W0 |
| Barrel | 12×12 | W0 |
| Crate | 14×13 | W0 |
| Sign | 14×11 | W0 |
| Crop stages | sprout 4×4 → leaves 8×5 → turnip 9×9 | F0 on leaves, W0 on the bulb |

\* = Concept A master.

* ≤ 10 colours per prop; 3 tones + highlight; top-left light.
* Silhouette first: a crop's growth stage must read from shape alone.
* Variants come from palette swaps (chest colours, tool tiers, crop types), as in Bloomseed's tools and Star Realms' chests.

### 9.5 Dimension cheat-sheet

![Scale reference](EVERBLOOM_SPRITE_SCALE_REFERENCE.png)

---

## 10. Animation conventions

![Animation strips](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/animation_strips.png)

Concept A shows still keys only: the player front and back, the rabbit sitting and mid-hop. The cycles below are built around those keys.

| Animation | Frames | Timing | Notes |
|---|---|---|---|
| Player walk | 4 per direction | 125 ms (8 fps) | Contact, pass L, contact, pass R. Contact frames drop the body 1 px |
| Player run | 6 | 83 ms (12 fps) | 1–2 px lean in the direction of travel |
| Player idle | 2–4 | 400–500 ms | Breathing (1 px) or blink |
| Tool use (hoe, axe, can…) | 3–4 | 100 ms, hit frame held 200 ms | Anticipation, hit, recover |
| Carry, pick up | 2–3 | 120 ms | Item drawn over the head |
| Rabbit hop | 5 | 110 ms | Sit → crouch (1 px squash) → high (Concept A's hop pose, +3 px) → low (+1 px) → sit |
| Animal idle | 2 | 250–500 ms | Blink, breathe or peck |
| Animal walk | 4 | 150 ms | Side view only |
| Animal eat / sleep | 2–3 / 2 | 300 ms / 600 ms | Sleep = body drops 1 px + "z" FX |
| Water | 4 | 200 ms | Glints shift 1 px per frame |
| Flowers / grass sway (optional) | 2 | 400 ms | Only on decals, never on the base tile |
| Hit flash | 1 | 60 ms | Whole silhouette in N3 (Bloomseed) |

Rules: motion in **whole art pixels** only, no rotation, no non-integer scaling. Squash and stretch max 1 px. Keep the pivot fixed at the feet. Left = mirrored right. Blinks recolour the eye (I0 → U0 on pale animals) rather than redrawing the head. Mark each sequence with Aseprite tags named `walk_down`, `walk_right`, `idle_down`, `use_hoe_right`, and so on.

---

## 11. Mobile readability rules

![Mobile do](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/mobile_do.png)

1. **11–15 tiles visible vertically** on any phone (integer scale per §3). The player stays at least 8% of screen height (≈ 12% in the style test).
2. **Value contrast first:** the I1 outline and the orange jacket separate the player from both grass (G2/G3) and path (E1).
3. **Hue separation:** no actor wears grass or path colours as a main fill.
4. **Quiet ground:** two grass tones, about one tuft per tile, no texture noise.
5. **Silhouettes survive at 1×:** check every actor at 1× on a real phone before approving it. The hat makes the player recognisable at any size.
6. HUD text uses a pixel font at the same integer scale, with cap height ≥ 7 art px.
7. Touch targets: interactables occupy at least one tile, and the input layer adds a ≥ 44 pt hit-slop.

---

## 12. Concept A calibration record

v0.1 was written before Concept A arrived, from the other four references. v0.2 measured Concept A and replaced every value it contradicted.

| Topic | v0.1 proposal | v0.2 (Concept A) |
|---|---|---|
| Grid | 16 px tiles, 16×24 player | **Confirmed**: Concept A uses exactly this |
| Palette | EverBloom 48, invented from the references | **EverBloom 64**, every colour measured from Concept A |
| Greens | Bluish ramp; shade → teal → indigo | Yellow-greens; shade stays green (G2 #71aa4c → F1 #3b7547 → F0 #1f3f2d) |
| Ink | Plum `#2a1d33` on actors and touchables | I1 `#3b2a2a` on characters; U0 `#6a4a36` on pale animals; props use their own darkest tone |
| Shadows | INK at 30% alpha | Opaque: G1 on grass, E0 on path |
| Player | Coral tunic, blue trousers, sprout clip, 2 heads | Concept A's explorer: khaki hat, orange jacket, satchel, ≈ 1.7 heads |
| Roof | Rose scalloped shingles | Blue slate, rectangular tiles, flat front-facing plane |
| Door | 16×24 | 14×20, shorter than the player |
| Trees | Procedural 48×64 | Concept A masters 48×61 and 42×52 |
| Terrain | Single grass tone; path lip with teeth | Two-tone patches with a dithered edge; sunken paths; banked water with south-shore foam |
| Animals | Chicken, sheep, cow with INK outline | Plus Concept A's rabbit; soft U0 outline on pale animals |
| Touchable rule | Ink outline marks interactables | Retired; Concept A outlines props in their own material |

**Observations about Concept A itself**

* All seven panels are the same art at different zooms (the props row, for example, is the scene's props at ×5.59), so the image is internally consistent.
* The palette card's `#2c5a3a` is never used in the art; F0 `#1f3f2d` is the real foliage outline.
* The cottage door (14×20) is shorter than the player (24). Kept as a deliberate cozy-scale choice.
* In the scene, the lamp post and two fence posts overlap the cottage; the extracted cottage master has them painted out.

**To re-calibrate** after Concept A changes: replace `reference/concept_a.png`, run `python3 tools/artgen/concept.py --fit` and paste the printed grid into `GRID`, adjust the sprite boxes in `SPRITES` if the layout moved, then rebuild (§15) and bump this document's version.

---

## 13. Production workflow (solo-developer friendly)

* **Tool:** Aseprite (or any indexed-colour editor). Load `art/palette/everbloom64.gpl` and keep sprites in **indexed mode**, so palette swaps stay free.
* **Start from the masters:** open the matching file in `art/concept_a/` beside the canvas. Copy its construction, not its pixels: new assets must be drawn, not stitched.
* **Canvas sizes:** use the frame sizes in §7–§9 exactly. Pivot is always bottom-centre for grounded sprites. Don't draw shadows into sprites.
* **Layers:** `outline`, `colour`, `shade`, `fx`. Draw the silhouette first, read it at 1×, then shade.
* **Naming:** `category_name_action_direction.png` plus `.aseprite`. Examples: `actor_player_walk_down`, `animal_rabbit_hop_right`, `prop_barrel`, `tile_grass_path`.
* **Export:** sprite sheets with frames in rows, plus a JSON for the frame tags. No trimming for animated actors; trim static props.
* **Budget:** a new prop should take under 30 minutes, an animal's full set about a day, a tree species about 2 hours. If something takes much longer, it is probably over-detailed.

### Asset review checklist

- [ ] On the 16 px grid, at 1:1, with no scaled or rotated pixels
- [ ] Only EverBloom 64 colours; no translucency; no shadow baked into the sprite
- [ ] Correct outline tier (§5): I1 / U0 for characters and animals, own darkest tone for objects, none for decals
- [ ] Light from the top-left; 3 tones + ≤ 1 highlight; shade stays in its hue family; no gradients, pillow shading or sprite dithering
- [ ] Size matches §7–§9; checked beside the player and the Concept A masters in the scale reference
- [ ] Colour count within budget (character 20, animal 12, prop 10, building 24)
- [ ] Reads at 1× on a phone; silhouette recognisable in solid black
- [ ] Animation uses the timing table; pivot is stable; left = mirror
- [ ] Not traced from or derived from any third-party reference image

---

## 14. Do / Don't summary

| Topic | Do | Don't |
|---|---|---|
| Pixel density | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/density_do.png) | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/density_dont.png) |
| Character proportions | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/proportions_do.png) | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/proportions_dont.png) |
| Object style | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/objects_do.png) | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/objects_dont.png) |
| Environmental detail | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/detail_do.png) | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/detail_dont.png) |
| Mobile: zoom | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/mobile_do.png) | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/mobile_dont_zoom.png) |
| Mobile: contrast | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/mobile_do.png) | ![](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/mobile_dont_contrast.png) |

The "don'ts", in order: a half-resolution tree upscaled, a bush at ×1.5, a rotated barrel, a high-resolution flower · a 5-head realistic figure (top) and a bobble-head (bottom), both beside Concept A's door and rabbit · a gradient barrel, a pillow-shaded crate with a 2 px black line, a grey stump with no outline, a rock lit from the bottom-right, a dithered off-palette mushroom, a lamp with a doubled outline · noisy ground with decals everywhere · a camera zoomed out to 24 tiles · green clothes and a green outline on grass.

---

## 15. Rebuilding the visuals

```bash
python3 tools/artgen/concept.py          # check Concept A's grid fit (add --fit to re-fit)
python3 tools/artgen/build_all.py        # Concept A crops + masters, palette, scale reference, style tests, do/don't
python3 tools/artgen/build_refs.py       # downloads public references to reference/_cache/ and re-cuts the board crops
```

Requires Python 3 + Pillow. The style tests exist to validate this document. **They are not the asset library**; final assets are drawn by hand to these rules, starting from the Concept A masters.

---

## 16. Sources and licensing

See [`reference/SOURCES.md`](reference/SOURCES.md). In short: Concept A is project-owned and its sprites are the approved masters. The other crops on the board come from public store pages and official press kits. They are © their owners and kept for internal study only. Never trace them, ship them or redistribute them. The Bloomseed licence forbids redistributing its assets even when modified; Star Realms has its own licence agreement. EverBloom's own art is drawn from scratch.
