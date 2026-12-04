# EverBloom Art Bible

**Version 0.1 · visual language proposal · December 2026**

> **Status.** The visual direction is locked (2D top-down, polished classic pixel art, cozy colourful nature, simple readable characters and animals, solo-friendly production). The *numbers* in this document are a **proposal awaiting Concept A**. The primary target image did not arrive with the brief, so every standard below comes from the other four references and was validated by the EverBloom style tests in this repo. Run the calibration checklist in [§12](#12-concept-a-calibration-checklist) as soon as Concept A is added. **Where Concept A disagrees, Concept A wins.**

**Companion files**

| File | What it is |
|---|---|
| [`EVERBLOOM_VISUAL_REFERENCE_BOARD/index.html`](EVERBLOOM_VISUAL_REFERENCE_BOARD/index.html) | The visual board: reference crops section by section, EverBloom's answer beside each, the standards, and the do/don't board |
| [`EVERBLOOM_PALETTE.png`](EVERBLOOM_PALETTE.png) | EverBloom 48 master palette sheet. Import files are in [`art/palette/`](art/palette/) |
| [`EVERBLOOM_SPRITE_SCALE_REFERENCE.png`](EVERBLOOM_SPRITE_SCALE_REFERENCE.png) | Every style-test sprite on the shared 16 px grid, with dimensions |
| [`art/style_tests/`](art/style_tests/) | 1× source PNGs of the validation sprites (**not** final game art) |
| [`tools/artgen/`](tools/artgen/) | Scripts that generate every EverBloom image above, plus the reference crops |

![EverBloom style-target mockup](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/mockup_4x.png)
*Style-target mockup: one 384×216 game screen (24 × 13.5 tiles) shown at ×4. Every sprite in it obeys this document.*

---

## 1. Reference hierarchy: one job per reference

| # | Reference | Its job | Take | Leave |
|---|---|---|---|---|
| 1 | **Concept A** (yours) | Primary visual target | Mood, colour temperature, final say on conflicts | n/a. *Not received yet.* |
| 2 | **Bloomseed** (Cocophany, 16×16) | Animals, animation, asset construction | Round chunky animals; short, honest animation cycles; 4–8 colours per object; flat cel shading; scalloped clump canopies | Pure-black outlines everywhere; mint single-hue greens; the blank body base as a hero |
| 3 | **Star Realms: Cozy Forest Pack** (Kerrie Lake, 24×24) | Environment, trees, buildings, terrain | Green → teal → blue → indigo shadow ramp; coloured (non-black) outlines on the world; shingle and timber cottage construction; grass-lip and water-bank edges | The 24 px grid (we work at 16 px); noisy leaf-cluster texture at full density |
| 4 | **Stardew Valley** | World readability, character scale | Player 1.4–2 tiles tall; clear ground plane; crops on a strict grid; props that tell the farm's story | 1,400+ colours per screen; texture noise; 3-head realism |
| 5 | **Eastward** (optional) | Shading sophistication | Contact shadows under everything; warm emissive light (lanterns, windows); ground AO under plants | Colour grading, post-processing, ornament density. None of it is solo-dev friendly |

The rule: **never import a trait without its reason.** If a new asset borrows something, name which reference and which lesson.

---

## 2. Reference analysis (measured)

The measurements come from public store and press screenshots. For each image I detected the native pixel grid (run-length analysis), downsampled it to 1×, then counted colours and measured bounding boxes. Eastward images are JPEG and colour-graded, so its figures are estimates.

| | Bloomseed | Star Realms | Stardew Valley | Eastward | **EverBloom** |
|---|---|---|---|---|---|
| **Pixel density** | 16×16 tiles; store images at ×4–×9 | 24×24 tiles (+ ×2 copy) | 16×16 tiles; screen ≈ 480×270 art px at ×4 | ≈16 px-class, ×4 | **16×16**, base screen 384×216 |
| **Sprite scale (player)** | Body base ≈ 15×18 px (≈1.1 tiles) | Witch ≈ 24×42 px incl. hat | Farmer ≈ 16×32 px (2 tiles) | ≈ 18×38 px | **16×24 frame, body 12×22** |
| **Outline thickness** | 1 px, pure black `#000`, on everything | 1 px, hue-shifted per material (indigo foliage, dark-brown wood) | 1 px, selective dark colours | Mostly none | **1 px, three tiers** (§5) |
| **Palette size** | ≈ 49 colours in a full scene | ≈ 33 colours in a full scene | 1,443 unique colours in one screen | Hundreds, graded | **48 fixed** |
| **Colour relationships** | Saturated mint grass `#68db7d`, peach path `#fad397`, teal darks | Grass `#80d75f` → `#59b385` → `#3a7385` → `#3b395f` (hue 103° → 243°) | Warm ochre ground, saturated greens | Warm, desaturated, graded | Ground calmer than actors; shade → blue/violet, light → yellow |
| **Shading** | Flat cel, 3–4 tones | 4–5 tones, strong hue shift, clustered texture | 4–6 tones plus texture | Many tones, AO, post FX | **3 tones + 1 highlight** |
| **Character proportions** | ≈ 2 heads | ≈ 2.2 heads, large hat | ≈ 3 heads | ≈ 3–3.5 heads | **2 heads** |
| **Animal proportions** | Chibi: cow (front) ≈ 20×22, chicken ≈ 13×15 | none | Farm-real: chicken 16×16, cow 32×32 | none | Chunky: 16 / 24 / 32 classes |
| **Tree construction** | Dome of scalloped clumps ≈ 54×56; stub trunk | Leaf clusters, indigo outline, tall trunk with root flare | Dense leaf texture, 3×5+ tiles | n/a | **48×64**, clumps + visible trunk |
| **Terrain texture** | Flat fill, sparse "v" tufts, scalloped edges | Flat fill, sparse tufts, lip + shadow edges | High-frequency speckle | Heavy texture | Flat fill, ≈ 1 tuft per 3 tiles |
| **Object detail density** | 4–8 colours per object | 7–10 | 10–20+ | Very high | **≤ 8 per prop** |

**Conclusion.** Bloomseed and Star Realms prove that a cozy, colourful screen needs only 30–50 colours and flat ground. Stardew proves the player must stand clearly above the ground plane. Eastward is a ceiling, not a target. Mixing 16 px and 24 px assets would break pixel density, so EverBloom commits to 16 px and redraws every lesson at that density.

---

## 3. Pixel scale and camera

| Rule | Value |
|---|---|
| Tile | **16×16 px** |
| Base screen (design resolution) | **384×216** art px = 24 × 13.5 tiles (16:9) |
| Display scaling | **Integer only.** `scale = round(screen_height_px / 208)`, clamped so 11–15 tiles show vertically |
| Examples | 1080p → ×5 (13.5 tiles) · 720p → ×3 (15) · 1440p → ×7 (12.9) · iPhone landscape 1179 px → ×6 (12.3) · iPad 2048 px → ×10 (12.8) |
| Extra screen space | Show more world (wider view), never stretch. Letterbox only if the world edge is reached |
| Snapping | Camera and every sprite position snap to the art-pixel grid at render time |
| Forbidden | Non-integer scaling, rotation, sub-pixel movement, mixed pixel sizes ("mixels"), smoothing filters |

One art pixel is the same physical size everywhere on screen: UI icons, characters, trees and effects alike. UI text may use a crisp pixel font drawn at the same scale.

---

## 4. Palette: EverBloom 48

![EverBloom 48](EVERBLOOM_PALETTE.png)

Fourteen ramps, each running dark → light with a **hue shift**: shades move toward blue/violet, lights move toward yellow. Import files: [`everbloom48.gpl`](art/palette/everbloom48.gpl) (GIMP/Aseprite), [`everbloom48.pal`](art/palette/everbloom48.pal) (JASC), [`everbloom48.hex`](art/palette/everbloom48.hex), [`everbloom48.png`](art/palette/everbloom48.png) (1 px strip).

| Ramp | Keys (dark → light) | Typical use |
|---|---|---|
| Ink | `INK #2a1d33` | Outline of actors and touchables; pupils; drop shadows at 30 % |
| Leaf & grass | `G0 #243c5a` `G1 #2b6468` `G2 #34905e` `G3 #5bb455` `G4 #8cd35f` `G5 #c8ec7e` | **G4 = grass base.** G3 = tufts and grass lip. Canopy G1–G5, outline G0 |
| Earth & wood | `B0 #3d2433` `B1 #6b3a3a` `B2 #a2583d` `B3 #d0864f` `B4 #ebb874` `B5 #f8e1a8` | **B4 = path.** B2/B1 tilled soil (dry/wet). Trunks, wood, hair. B0 = world outline for wood and buildings |
| Stone | `S0 #3c3950` `S1 #66637c` `S2 #9b98aa` `S3 #d0cdd6` | Rocks, footings, chimneys; cool shade on white fur and wool |
| Water | `A0 #2b4a88` `A1 #3a7fc2` `A2 #5db8e4` `A3 #b6eef6` | A1 water, A2 ripples and foam, A3 sparkles, A0 bank shadow; glass |
| Teal | `M0 #3aa58d` | Accent: water plants, teal paint, UI and magic |
| Roof red | `R0 #5a2440` `R1 #9d3a4b` `R2 #d8584b` `R3 #f4966c` | Roofs, the player's tunic, apples, combs. R0 = roof and blossom outline |
| Orange | `O0 #e2702f` `O1 #f9a14f` | Pumpkins, carrots, autumn, lamp light |
| Gold | `Y0 #c27929` `Y1 #f2b43c` `Y2 #fde68c` | Wheat, beaks, coins, buckles |
| Blossom | `P0 #b44d7c` `P1 #ec88a8` `P2 #fcc8d2` | Flowers, blossom trees, blush, pig pinks |
| Violet | `V0 #45386f` `V1 #7a63c2` `V2 #b39df0` | **Rare** accents: magic, berries, night tint |
| Cloth blue | `C0 #2c3a74` `C1 #4467bb` `C2 #7ba3e8` | Denim, blue paint, blue flowers |
| Skin | `K6 #4f2e2b` `K5 #7c4435` `K4 #b06450` `K3 #dd916f` `K2 #f5c19b` `K1 #fde4cd` | One continuous ramp: any skin tone = 3 adjacent steps (e.g. light K1–K3, medium K3–K5, deep K4–K6) |
| Cream | `N1 #ecdcc4` `N0 #fffaee` | Whites: chickens, sheep, plaster, paper |

**Palette rules**

1. No off-palette colours, ever. New needs → propose a palette change, don't add a one-off.
2. The **only** translucent colour is the drop shadow: `INK` at 30 % alpha.
3. Neither pure black nor pure white exists. `INK` and `N0` are the extremes.
4. **The ground stays calm:** at rest a grass area shows at most 3 greens (G3, G4, G5). Saturation and contrast are spent on actors, crops and landmarks.
5. **Actors never wear ground colours.** Player and NPC clothing avoid G3–G5 and B3–B5 as main fills.
6. Seasons, weather and night are palette swaps or a LUT over the whole frame. They never add colours.
7. Practical per-screen count stays under 40.

---

## 5. Outline standard: three tiers

All outlines are **1 px** and follow the silhouette, including diagonals (no doubled corners).

| Tier | Colour | Applies to | Why |
|---|---|---|---|
| **1. Ink** | `INK #2a1d33` | Player, NPCs, animals, pickups, crops, tools, and props the player can open, read, pick up or break (chests, barrels, crates, signs, small rocks) | "If it has an ink line, you can touch it." Actors pop off the world on small screens |
| **2. Ramp-dark** | The darkest step of the object's own ramp: G0 trees and bushes, R0 blossom and roofs, B0 buildings, fences and trunks, S0 boulders and cliffs | Large static world objects | Softer, Star Realms-style world that frames the actors instead of competing with them |
| **3. None** | n/a | Ground tiles, ground decals (tufts, flowers, pebbles, lily pads), shadows, water | Keeps the ground plane quiet |

Interior separations (arms against the body, legs, planks, shingles) use the material's darkest ramp step, not `INK`, unless the parts are separate objects. Large curves (≥ 16 px) may use 1-step interior anti-aliasing; **outer silhouettes are never anti-aliased.**

---

## 6. Shading standard

* **Light comes from the top-left**, mostly from above (a lit top face on everything). Same direction for every asset.
* **3 tones per material** (shade, base, light) **+ at most 1 highlight**. Outline is extra.
* **Hue-shift** every ramp: shade toward blue/violet, light toward yellow. Never shade by darkening alone, and never with grey.
* **Cel shading:** flat clusters, at least 2 px each. No orphan single pixels except deliberate sparkles and eye-shines.
* **Forbidden:** gradients, pillow shading (dark rim all around, light centre), dithering on sprites, noise textures. Dithering is allowed only in large terrain transitions, as a 2×2 checker, and sparingly.
* **Clumps:** trees, bushes, wool and hair are built from overlapping round clumps drawn back-to-front. Each front clump casts a 1 px darker line on the clump behind (Bloomseed construction), and lower clumps sit in cooler shade (Star Realms hue shift).
* **Contact shadows (the Eastward lesson, simplified):** every grounded object gets an ellipse of `INK` @ 30 %. Actors: width ≈ 60–80 % of the footprint, 4 px tall. Trees: ≈ 80 % of canopy width, 9 px tall. Buildings: a 4 px shadow band on the side facing away from the light.
* **Emissive accents** (windows at night, lanterns): a Y2/Y1 core plus a one-step O1 halo. No glow blur.

---

## 7. Player character

![Player sheet](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/player_sheet_6x.png)

| Property | Standard |
|---|---|
| Frame | **16×24 px**, pivot bottom-centre (8, 23) |
| Visible body | **12×22 px** (+ 2 px sprout clip, which may overhang) |
| Proportion | **2 heads tall**: head 11 px (outline included), body 11 px |
| Footprint and collision | 10×6 px box at the feet; occupies one tile |
| Face | Eyes 1×2 px `INK`; 1 px blush (P1) on each cheek; no nose; mouth only for emotes |
| Colours | ≤ 16 including outline |
| Clothing contrast | Warm or cool fills (R, C, V ramps) against green and tan ground |
| Views | Down, up, right; left = mirror (asymmetric details such as the sprout may stay unmirrored by redrawing) |
| Identity | A sprout hair clip, the "bloom" motif. Keep a single strong silhouette feature per character |
| NPCs | Share the same 16×24 body base; vary hair, outfit and one silhouette feature. Adults may use up to 26 px tall in a 16×32 frame; children 18 px |

Relationships: the player stands **under a 16×24 door with 2 px to spare**, is **≈ 1.5× a chicken**, and reaches **the back of a cow**.

---

## 8. Animals

![Animals](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/animals_5x.png)

| Class | Frame | Examples | Visible size (style test) |
|---|---|---|---|
| Small | 16×16 | chicken, duck, cat, rabbit | chicken 16×15 |
| Medium | 24×24 | sheep, pig, goat, dog | sheep 23×17 |
| Large | 32×24 (32×32 if tall) | cow, horse, alpaca | cow 32×21 |

* Construction follows Bloomseed: round, chunky masses; heads ≥ 35 % of body length; 1–2 px facial features; 3 tones + highlight; ≤ 10 colours.
* `INK` outline (tier 1), applied by the same automatic outline pass for every animal so the line weight never drifts.
* Views: side view, mirrored for left and right. Front and back views are optional, only for animals that walk toward the camera in cutscenes.
* Whites (wool, feathers, fur) use N0/N1 with **cool** S3/S2 shade, never grey-brown.
* Every animal casts a contact shadow and keeps at least one readable silhouette cue (comb, horns, wool cloud, ears).

---

## 9. Environment

### 9.1 Terrain and ground tiles

![Terrain tiles](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/terrain_tiles_6x.png)
![Terrain edges](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/terrain_edges_5x.png)

* Base fills: grass `G4`, path `B4`, tilled `B2` with `B1` furrows (wet: `B1`/`B0`), water `A1`.
* Ground detail density: **≈ 1 tuft per 3 tiles** (a 5×2 px "v" in G3, sometimes a G5 tip) and ≈ 1 pebble per 6 path tiles. Flowers are hand-placed decals, never a fill pattern.
* **Natural edges are rounded blobs, not tile seams.** The grass side gets a 1 px **G3 lip**; teeth bite 1–2 px into the path every ~4 px; the path gets a 1 px **B3 shadow** under the grass.
* **Water bank:** G3 lip → B2/B1 earth band (top edge only) → A0 bank shadow (2 px) → A1 water; side and bottom edges get an A2 foam rim. Ripples are 3–4 px A2 dashes plus A3 sparkles, ≈ 1 per 90 water px.
* Man-made ground (tilled plots, floors, paving) keeps crisp rectangular edges.
* Autotiling: author a 47-tile blob set per terrain pair (grass/path, grass/water, grass/tilled), or render the edges procedurally as the style tests do.

### 9.2 Trees and vegetation

![Vegetation](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/vegetation_4x.png)

| Asset | Size | Notes |
|---|---|---|
| Tree (oak class) | **48×64** (3×4 tiles) | ~11 clumps in 4 tiers; G1–G5; outline G0; trunk 8 px wide with root flare; shadow 38×9 |
| Blossom / autumn | 48×64 | Same shape, Blossom or Orange ramp; outline R0 |
| Sapling / small tree | 32×48 | 5–6 clumps |
| Bush | 16–24 × 14–18 | 3 clumps; berries as 2 px R2/R3 dots |
| Boulder | 28×18 | S0–S3, one crack line; tier-2 outline |
| Small rock (breakable) | 12×9 | Tier-1 `INK` outline because it is interactable |

Trees overlap the top of the screen and each other to form forest walls (Star Realms). Vary species by clump layout and ramp, not by adding detail.

### 9.3 Buildings

![Cottage](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/cottage_4x.png)

* Footprint class: **80×80 (5×5 tiles)** for a cottage; larger buildings grow in whole tiles.
* **Door opening 16×24**, windows 12×12, stone footing 5–6 px, eave overhang 4–6 px past the wall.
* Roof: rows of **6×5 scalloped shingles**, staggered, R0–R3 (or any ramp for other roofs), ridge cap with a light line, and a 2 px eave shadow on the wall.
* Walls: plaster N0/N1 with timber B1/B2, or planks B2/B3 with B1 seams. The lit half sits left.
* Outline: **B0**, tier 2. Max 24 colours per building.
* Cozy details (flower boxes, warm windows, a chimney) are worth more than texture.

### 9.4 Small decorative objects and props

![Props](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/props_6x.png)

| Prop | Size | Outline |
|---|---|---|
| Barrel | 12×12 | INK |
| Crate | 14×13 | INK |
| Sign | 14×11 | INK |
| Chest | 14×12 | INK |
| Fence module | 16×13 per tile | B0 (world) |
| Crop stages | 4×4 → 8×5 → 9×9 | INK (crops are interactable) |
| Mushroom | 8×7 | INK (forageable) |
| Flower decal | 5–7 × 6 | none |

* ≤ 8 colours per prop; 3 tones + highlight; top-left light.
* Silhouette first: a crop's growth stage must read from shape alone.
* Variants come from palette swaps (chest colours, tool tiers, crop types), as in Bloomseed's tools and Star Realms' chests.

### 9.5 Dimension cheat-sheet

![Scale reference](EVERBLOOM_SPRITE_SCALE_REFERENCE.png)

---

## 10. Animation conventions

![Animation strips](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/animation_strips.png)

| Animation | Frames | Timing | Notes |
|---|---|---|---|
| Player walk | 4 per direction | 125 ms (8 fps) | Contact, pass, contact, pass. Contact frames drop the body 1 px |
| Player run | 6 | 83 ms (12 fps) | 1–2 px lean in the direction of travel |
| Player idle | 2–4 | 400–500 ms | Breathing (1 px) or blink |
| Tool use (hoe, axe, can…) | 3–4 | 100 ms, hit frame held 200 ms | Anticipation, hit, recover |
| Carry, pick up | 2–3 | 120 ms | Item drawn over the head |
| Animal idle | 2 | 250–500 ms | Breathe, blink or peck |
| Animal walk | 4 | 150 ms | Side view only |
| Animal eat / sleep | 2–3 / 2 | 300 ms / 600 ms | Sleep = body drops 1 px + "z" FX |
| Water | 4 | 200 ms | Ripples shift 1 px per frame |
| Flowers / grass sway (optional) | 2 | 400 ms | Only on decals, never on the base tile |
| Hit flash | 1 | 60 ms | Whole silhouette in N0 (Bloomseed) |

Rules: motion in **whole art pixels** only, no rotation, no non-integer scaling. Squash and stretch max 1 px. Keep the pivot fixed at the feet. Left = mirrored right. Mark each sequence with Aseprite tags named `walk_down`, `walk_right`, `idle_down`, `use_hoe_right`, and so on.

---

## 11. Mobile readability rules

![Mobile do](EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/mobile_do.png)

1. **11–15 tiles visible vertically** on any phone (integer scale per §3). The player stays at least 8 % of screen height (≈ 11 % in the style test).
2. **Value contrast first:** the player and touchables need a clear value step from the ground under them. The `INK` outline guarantees it on grass and paths.
3. **Hue separation:** no actor wears grass or path colours as a main fill.
4. **Quiet ground:** ≤ 1 tuft per 3 tiles; no full-tile texture noise.
5. **Silhouettes survive at 1×:** check every actor at 1× on a real phone before approving it.
6. HUD text uses a pixel font at the same integer scale, with cap height ≥ 7 art px.
7. Touch targets: interactables occupy at least one tile, and the input layer adds a ≥ 44 pt hit-slop.

---

## 12. Concept A calibration checklist

Run this as soon as `reference/concept_a.png` exists:

1. **Grid:** detect Concept A's native pixel size and tile size (run-length analysis, as in [`tools/artgen/build_refs.py`](tools/artgen/build_refs.py)).
   * 16 px → keep every number here.
   * 24 or 32 px → decide on purpose: scale all sizes in §3 and §7–§9 by 1.5× or 2×, or treat Concept A as a painted mood target for a 16 px game.
2. **Character height in tiles** and head-to-body ratio. Update §7 if it differs by more than 2 px.
3. **Outline treatment:** black, coloured or none. Confirm or adjust the three tiers in §5. Tier 1 (`INK` on actors) should survive for mobile reasons unless Concept A strongly contradicts it.
4. **Palette:** extract Concept A's dominant colours and map each onto the nearest EverBloom 48 ramp. Retune ramp hues and values, but keep 48 colours and the hue-shift rule.
5. **Ground-versus-actor contrast:** compare Concept A's ground saturation with G4 and B4.
6. **Detail density:** count tufts and decals per tile; compare with §9.1.
7. Re-run `python3 tools/artgen/build_all.py`, put the mockup beside Concept A on the board, and bump this document's version.

---

## 13. Production workflow (solo-developer friendly)

* **Tool:** Aseprite (or any indexed-colour editor). Load `art/palette/everbloom48.gpl` and keep sprites in **indexed mode**, so palette swaps stay free.
* **Canvas sizes:** use the frame sizes in §7–§9 exactly. Pivot is always bottom-centre for grounded sprites.
* **Layers:** `outline`, `colour`, `shade`, `fx`. Draw the silhouette first, read it at 1×, then shade.
* **Naming:** `category_name_action_direction.png` plus `.aseprite`. Examples: `actor_player_walk_down`, `animal_cow_idle_right`, `prop_barrel`, `tile_grass_path`.
* **Export:** sprite sheets with frames in rows, plus a JSON for the frame tags. No trimming for animated actors; trim static props.
* **Budget:** a new prop should take under 30 minutes, an animal's full set about a day, a tree species about 2 hours. If something takes much longer, it is probably over-detailed.

### Asset review checklist

- [ ] On the 16 px grid, at 1:1, with no scaled or rotated pixels
- [ ] Only EverBloom 48 colours (shadow = INK 30 %)
- [ ] Correct outline tier (§5)
- [ ] Light from the top-left; 3 tones + ≤ 1 highlight; hue-shifted; no gradients, pillow shading or sprite dithering
- [ ] Size matches §7–§9; checked beside the player in the scale reference
- [ ] Colour count within budget (character 16, animal 10, prop 8, building 24)
- [ ] Reads at 1× on a phone; silhouette recognisable in solid black
- [ ] Animation uses the timing table; pivot is stable; left = mirror
- [ ] Not traced from or derived from any reference image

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

The "don'ts", left to right where several appear: a half-resolution tree upscaled, a bush at ×1.5, a rotated barrel, a high-resolution flower · a 5-head realistic figure, a bobble-head · a gradient barrel, a pillow-shaded crate with a 2 px black line, a desaturated sign with no outline, a rock lit from the bottom-right, a dithered off-palette mushroom · noisy ground with decals everywhere · a camera zoomed out to 24 tiles · green clothes and a green outline on grass.

---

## 15. Rebuilding the visuals

```bash
python3 tools/artgen/build_all.py    # palette, scale reference, style tests, do/don't images
python3 tools/artgen/build_refs.py   # downloads public references to reference/_cache/ and re-cuts the board crops
```

Requires Python 3 + Pillow. The style tests exist to validate this document. **They are not the asset library**; final assets are drawn by hand to these rules.

---

## 16. Sources and licensing

See [`reference/SOURCES.md`](reference/SOURCES.md). In short: the crops on the board come from public store pages and official press kits. They are © their owners and kept for internal study only. Never trace them, ship them or redistribute them. The Bloomseed licence forbids redistributing its assets even when modified; Star Realms has its own licence agreement. EverBloom's own art is drawn from scratch.
