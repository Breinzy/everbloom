"""Build every EverBloom image used by the Art Bible and the reference board.

    python3 tools/artgen/build_all.py          (run from the repo root)

Outputs
  EVERBLOOM_PALETTE.png
  EVERBLOOM_SPRITE_SCALE_REFERENCE.png
  art/palette/everbloom64.{gpl,hex,pal,png}
  art/concept_a/*.png                        (Concept A sprites recovered at 1x = approved masters)
  art/style_tests/*.png                      (1x sources)
  EVERBLOOM_VISUAL_REFERENCE_BOARD/img/ca/   (Concept A crops for the board)
  EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/   (EverBloom visuals for the board)
  EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/   (do / don't examples)
"""
import colorsys
import math
import os
import random
import sys
from collections import Counter

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

import concept  # noqa: E402
from ebart import (PAL, RAMPS, rgb, grid, zoom, paste, mirror, count_colors, nearest,  # noqa: E402
                   place, outline)
from actors import (player, player_walk_frames, chicken, cow, sheep, rabbit,  # noqa: E402
                    rabbit_hop_frames, PLAYER_KEYS, PLAYER_DOWN)
from env import (tree, bush, rock, small_rock, cottage, bridge, prop, grass_tile, path_tile,  # noqa: E402
                 tilled_tile, water_tile, render_terrain, T, COTTAGE_DOOR)
from scene import mockup  # noqa: E402

BOARD = os.path.join(ROOT, "EVERBLOOM_VISUAL_REFERENCE_BOARD", "img")
EB = os.path.join(BOARD, "eb")
DD = os.path.join(BOARD, "dd")
CA = os.path.join(BOARD, "ca")
ART = os.path.join(ROOT, "art")
for d in (EB, DD, CA, os.path.join(ART, "palette"), os.path.join(ART, "style_tests"),
          os.path.join(ART, "concept_a")):
    os.makedirs(d, exist_ok=True)

PAPER = (251, 247, 238, 255)          # Concept A's own panel colour
INKTXT = (59, 42, 42, 255)            # I1
MUTED = (120, 104, 96, 255)


def font(size, weight="Regular"):
    for p in (f"/usr/share/fonts/opentype/inter/Inter-{weight}.otf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def text(im, xy, s, size=16, weight="Regular", fill=INKTXT, anchor="la"):
    ImageDraw.Draw(im).text(xy, s, font=font(size, weight), fill=fill, anchor=anchor)


def save(im, *path):
    p = os.path.join(*path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p)
    return p


def save_gif(frames, ms, *path, scale=6, bg=None):
    bg = bg or rgb("G2")
    out = []
    for f in frames:
        c = Image.new("RGBA", f.size, bg)
        c.alpha_composite(f)
        out.append(zoom(c, scale).convert("RGB").convert("P", palette=Image.ADAPTIVE, colors=64))
    p = os.path.join(*path)
    out[0].save(p, save_all=True, append_images=out[1:], duration=ms, loop=0, disposal=2)
    return p


def on_bg(im, bg="G2", pad=2):
    c = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2), rgb(bg))
    c.alpha_composite(im, (pad, pad))
    return c


def sheet(items, bg="G2", gap=6, pad=4):
    h = max(i.height for i in items) + pad * 2
    w = sum(i.width for i in items) + gap * (len(items) - 1) + pad * 2
    s = Image.new("RGBA", (w, h), rgb(bg) if isinstance(bg, str) else bg)
    x = pad
    for i in items:
        paste(s, i, x, h - pad - i.height)
        x += i.width + gap
    return s


# ======================================================= 0. CONCEPT A =========
def build_concept():
    """Concept A crops for the board + the recovered 1x sprites (approved masters)."""
    src = concept.source()
    save(src.resize((1700, 1180), Image.LANCZOS), CA, "concept_a_full.png")
    sc = concept.native("scene")
    save(sc, ART, "concept_a", "scene_native_1x.png")
    save(zoom(sc.convert("RGBA"), 3), CA, "scene_3x.png")
    for name in list(concept.SPRITES) + ["cottage"]:
        save(concept.sprite(name), ART, "concept_a", f"{name}.png")

    def cut(box, z, name, panel="scene"):
        im = concept.native(panel).crop(box).convert("RGBA")
        save(zoom(im, z), CA, name)

    cut((100, 0, 212, 104), 4, "cottage_4x.png")
    cut((8, 0, 66, 68), 5, "tree_5x.png")
    cut((0, 0, 59, 34), 8, "player_8x.png", "player")
    cut((0, 0, 58, 24), 8, "rabbit_8x.png", "rabbit")
    cut((88, 76, 136, 120), 7, "rabbit_scene_7x.png")
    cut((0, 15, 288, 84), 4, "props_4x.png", "props")
    cut((168, 100, 236, 128), 6, "path_edge_6x.png")
    cut((26, 116, 106, 178), 5, "water_bank_5x.png")
    cut((138, 126, 204, 182), 5, "bridge_5x.png")
    cut((196, 92, 260, 112), 7, "grass_6x.png")
    cut((140, 92, 180, 126), 8, "player_scene_8x.png")
    # palette card (18 swatches) + the colours the art actually uses
    card = src.crop((2328, 1216, 3320, 1652))
    save(card.resize((card.width // 2, card.height // 2), Image.LANCZOS), CA, "swatch_card.png")
    inner = sc.crop((3, 3, sc.width - 3, sc.height - 3))
    used = Counter(inner.get_flattened_data())
    cols = [c for c, n in used.most_common() if n >= 3]
    cols = sorted({c for c in cols}, key=lambda c: (round(colorsys.rgb_to_hls(*[v / 255 for v in c])[0] * 12) % 12,
                                                   colorsys.rgb_to_hls(*[v / 255 for v in c])[1]))
    sw = 22
    strip = Image.new("RGBA", (sw * len(cols), sw), (0, 0, 0, 0))
    d = ImageDraw.Draw(strip)
    for i, c in enumerate(cols):
        d.rectangle((i * sw, 0, i * sw + sw - 1, sw - 1), fill=c + (255,))
    save(strip, CA, "palette_used.png")
    return len(cols)


# =========================================================== 1. PALETTE ======
USAGE = {
    "Ink": "I1 outlines characters. I0 = eyes, deepest accents. Never pure black.",
    "Foliage": "Canopies: F4 lit clump tops → F3 → F2 → F1 shade. F0 = foliage outline. Lily pads.",
    "Grass": "G2 base · G3 light patches · G4 tuft tips · G1 every shadow on grass + tuft centres.",
    "Wood": "Trunks, fences, posts, stumps, bridge, barrels. W0 = outline of wood + small props.",
    "Weathered wood": "Water bank (D1 rim, D0 face), path top edge (D2), wet soil (D0).",
    "Earth": "Paths: E1 base, E0 shadow band + shadows, E3 lit lower lip + pebbles. E2 wood light.",
    "Water": "A1 deep, A2 shallow band, A3 foam line + glints, A4 sparkle, A0 under the bank.",
    "Slate": "Roof tiles (L3 lit tile edge); L0 = roof outline + eaves.",
    "Stone": "Rocks (moss tops in G3/G4), chimney, footing. S0 = stone outline.",
    "Cream": "Plaster, white coats and wool, shirt. N0 = deepest shade of white things.",
    "Glow": "Lit windows, lantern, flower centres, buckle, beaks.",
    "Skin": "K1 skin, K0 shade. New skin tones = new 2-step ramps.",
    "Jacket": "The player's jacket: warm orange that reads on every green and on the path.",
    "Hair": "Hair; H1 also the satchel flap and brown coat patches.",
    "Khaki": "The explorer hat.",
    "Leather": "U0 trousers + the soft outline of pale animals. U1 satchel.",
    "Pink": "Rabbit ears, blush, pink flowers, turnip roots.",
    "Red": "Berries, mushroom caps, combs.",
    "Violet": "Wildflowers and rare accents.",
}


def build_palette():
    names = [(k, v) for _, ramp in RAMPS for k, v in ramp]
    pdir = os.path.join(ART, "palette")
    for old in ("everbloom48.hex", "everbloom48.gpl", "everbloom48.pal", "everbloom48.png"):
        if os.path.exists(os.path.join(pdir, old)):
            os.remove(os.path.join(pdir, old))
    with open(os.path.join(pdir, "everbloom64.hex"), "w") as f:
        f.write("\n".join(v.lstrip("#") for _, v in names) + "\n")
    with open(os.path.join(pdir, "everbloom64.gpl"), "w") as f:
        f.write("GIMP Palette\nName: EverBloom 64\nColumns: 8\n#\n")
        for k, v in names:
            r, g, b, _ = rgb(v)
            f.write(f"{r:3d} {g:3d} {b:3d}\t{k}\n")
    with open(os.path.join(pdir, "everbloom64.pal"), "w") as f:
        f.write(f"JASC-PAL\n0100\n{len(names)}\n")
        for _, v in names:
            r, g, b, _ = rgb(v)
            f.write(f"{r} {g} {b}\n")
    strip = Image.new("RGBA", (len(names), 1))
    for i, (_, v) in enumerate(names):
        strip.putpixel((i, 0), rgb(v))
    strip.save(os.path.join(pdir, "everbloom64.png"))
    strip.resize((len(names) * 14, 28), Image.NEAREST).save(os.path.join(EB, "palette_strip.png"))

    SW, GAP, ROWH = 62, 8, 100
    W = 1500
    card = concept.swatches()
    H = 150 + 190 + len(RAMPS) * ROWH + 40
    im = Image.new("RGBA", (W, H), PAPER)
    d = ImageDraw.Draw(im)
    text(im, (40, 34), "EverBloom 64", 40, "Bold")
    text(im, (40, 88), "Master palette measured from Concept A: every colour is one Concept A uses "
         "(near-duplicates merged). 19 material ramps, dark → light, light from the top-left.", 18, fill=MUTED)
    # Concept A's palette card, mapped
    y = 140
    text(im, (40, y + 4), "Concept A palette card", 20, "SemiBold")
    text(im, (40, y + 34), "18 swatches → EverBloom key", 14, fill=MUTED)
    x = 300
    for row in card:
        for hx in row:
            k = nearest(rgb(hx))
            d.rounded_rectangle((x, y, x + 50, y + 50), 8, fill=rgb(hx))
            mark = k if PAL[k].lower() == hx.lower() else f"≈{k}"
            text(im, (x + 25, y + 56), mark, 12, "Medium", anchor="ma")
            x += 58
        x += 10
    text(im, (40, y + 100), "17 of 18 card colours are used in the art as-is; #2c5a3a is not "
         "(outlines use F0 #1f3f2d), so it maps to F0.", 14, fill=MUTED)
    y = 340
    for name, ramp in RAMPS:
        text(im, (40, y + 6), name, 20, "SemiBold")
        x = 300
        for k, v in ramp:
            d.rounded_rectangle((x, y, x + SW, y + SW), 9, fill=rgb(v))
            text(im, (x + SW // 2, y + SW + 6), f"{k} {v}", 11, "Medium", anchor="ma")
            x += SW + GAP + 14
        uw = font(15)
        words, line, ly = USAGE[name].split(), "", y + 4
        for w_ in words:
            t = (line + " " + w_).strip()
            if uw.getlength(t) > W - x - 40:
                text(im, (x + 10, ly), line, 15, fill=MUTED)
                ly += 21
                line = w_
            else:
                line = t
        text(im, (x + 10, ly), line, 15, fill=MUTED)
        y += ROWH
    save(im, ROOT, "EVERBLOOM_PALETTE.png")
    save(im, EB, "palette.png")


# ================================================= 2. SPRITE SCALE SHEET =====
def lineup():
    """(label, dims-label, image) in display order. * = Concept A master."""
    return [
        ("Tree, large*", "48×61 · 3×4 tiles", tree("large")),
        ("Tree, medium*", "42×52", tree("medium")),
        ("Cottage*", "83×85 · ≈5×5 tiles", cottage()),
        ("Player*", "16×24 · 1×1.5", player("down")),
        ("Rabbit*", "18×16", concept.sprite("rabbit_sit")),
        ("Chicken", "16×16", chicken(0)),
        ("Sheep", "24×24", sheep(0)),
        ("Cow", "32×24", cow(0)),
        ("Bush*", "22×18", bush()),
        ("Rock*", "21×15", rock()),
        ("Stump*", "14×12", prop("stump")),
        ("Lamp*", "7×22", prop("lamp")),
        ("Fence*", "26×13", prop("fence")),
        ("Barrel", "12×12", prop("barrel")),
        ("Turnip", "9×9", prop("turnip_ready")),
        ("Flowers*", "17×10 decal", prop("flowers_pink")),
    ]


def build_scale_reference():
    Z = 4
    items = lineup()
    gap = 10
    ground = 92
    W_art = sum(i.width for _, _, i in items) + gap * (len(items) + 1) + 26
    H_art = ground + 6
    art = Image.new("RGBA", (W_art, H_art), rgb("G2"))
    x = 26
    boxes = []
    for label, dims, im in items:
        y = ground - im.height
        paste(art, im, x, y)
        boxes.append((x, y, im.width, im.height, label, dims))
        x += im.width + gap
    big = zoom(art, Z)
    gd = ImageDraw.Draw(big)
    for gx in range(0, W_art, T):
        gd.line((gx * Z, 0, gx * Z, big.height), fill=(255, 255, 255, 90))
    for gy_ in range(ground % T, H_art, T):
        gd.line((0, gy_ * Z, big.width, gy_ * Z), fill=(255, 255, 255, 90))
    PANEL_H = 430
    W = big.width + 80
    H = 150 + big.height + 120 + PANEL_H
    out = Image.new("RGBA", (W, H), PAPER)
    text(out, (40, 34), "EverBloom sprite scale reference", 40, "Bold")
    text(out, (40, 88), "1 tile = 16×16 px · every sprite at ×4 on the shared 16 px grid · ground line = "
         "feet / base · * = Concept A master, recovered pixel-for-pixel · player = 24 px tall (1.5 tiles)",
         18, fill=MUTED)
    oy = 140
    out.alpha_composite(big, (40, oy))
    dd = ImageDraw.Draw(out)
    ph = (ground - 24) * Z + oy
    dd.line((40, ph, 40 + big.width, ph), fill=rgb("O1"), width=2)
    lab_x = 40 + big.width - 190
    dd.rounded_rectangle((lab_x - 8, ph - 26, lab_x + 172, ph - 4), 6, fill=PAPER)
    text(out, (lab_x, ph - 24), "player height (24 px)", 14, "SemiBold", fill=rgb("O0"))
    gy = ground * Z + oy
    dd.line((40, gy, 40 + big.width, gy), fill=INKTXT, width=2)
    for t_ in range(0, 6):
        yy = gy - t_ * T * Z
        dd.line((40, yy, 40 + 12, yy), fill=INKTXT, width=2)
        text(out, (40 + 6, yy - 18), f"{t_}", 13, "Bold")
    for (bx, by, bw, bh, label, dims) in boxes:
        X, Y = 40 + bx * Z, oy + by * Z
        dd.rectangle((X - 1, Y - 1, X + bw * Z, Y + bh * Z), outline=(59, 42, 42, 90), width=1)
        cx = X + bw * Z // 2
        text(out, (cx, gy + 14), label, 15, "SemiBold", anchor="ma")
        text(out, (cx, gy + 38), dims, 12, fill=MUTED, anchor="ma")
    # ---- player construction panel
    py0 = gy + 100
    text(out, (40, py0), "Player construction (Concept A sprite, ×12)", 24, "Bold")
    p = player("down")
    P = zoom(Image.alpha_composite(Image.new("RGBA", p.size, rgb("G2")), p), 12)
    px0, pyy = 40, py0 + 46
    out.alpha_composite(P, (px0, pyy))
    d2 = ImageDraw.Draw(out)
    for gx in range(0, 17):
        d2.line((px0 + gx * 12, pyy, px0 + gx * 12, pyy + 24 * 12), fill=(255, 255, 255, 30))
    for gy_ in range(0, 25):
        d2.line((px0, pyy + gy_ * 12, px0 + 16 * 12, pyy + gy_ * 12), fill=(255, 255, 255, 30))

    def bracket(r0, r1, label, col):
        yA, yB = pyy + r0 * 12, pyy + (r1 + 1) * 12
        xB = px0 + 16 * 12 + 14
        d2.line((xB, yA + 2, xB, yB - 2), fill=col, width=3)
        d2.line((xB - 6, yA + 2, xB, yA + 2), fill=col, width=3)
        d2.line((xB - 6, yB - 2, xB, yB - 2), fill=col, width=3)
        text(out, (xB + 10, (yA + yB) // 2 - 9), label, 15, "SemiBold", fill=col)
    bracket(0, 6, "hat 7 px (brim = full 16 px)", rgb("W1"))
    bracket(7, 13, "face 7 px", rgb("H1"))
    bracket(14, 19, "body 6 px", rgb("O0"))
    bracket(20, 23, "legs 4 px", rgb("U0"))
    notes = [
        "Frame 16×24, pivot bottom-centre (8, 23). Collision box 10×6 at the feet.",
        "Head (hat + face) = 14 of 24 px: ≈1.7 heads tall. Body block 12 px wide; legs and boots 4 rows.",
        "Eyes 2×2 with a 1 px light, blush 1 px, mouth 2 px. Outline 1 px I1 all round.",
        "Max ~20 colours per character (this one: %d)." % count_colors(p),
        "Jacket orange O1 is the hero colour: it must read on G2/G3 grass and on E1 path.",
        "Views: down + up (Concept A), right (new), left = mirror. Satchel may swap sides.",
    ]
    tx = px0 + 16 * 12 + 300
    text(out, (tx, pyy - 2), "Rules", 20, "Bold")
    for i, n in enumerate(notes):
        text(out, (tx, pyy + 34 + i * 30), "• " + n, 16)
    views = [player("down"), player("up"), player("right"), player("left")]
    vx = tx
    vy = pyy + 34 + len(notes) * 30 + 20
    for v in views:
        V = zoom(Image.alpha_composite(Image.new("RGBA", v.size, rgb("G2")), v), 6)
        out.alpha_composite(V, (vx, vy))
        vx += V.width + 16
    save(out, ROOT, "EVERBLOOM_SPRITE_SCALE_REFERENCE.png")
    save(out, EB, "scale_reference.png")


# ======================================================== 3. STYLE TESTS =====
def build_style_tests():
    st = os.path.join(ART, "style_tests")
    for f in os.listdir(st):                       # previous palette's outputs
        os.remove(os.path.join(st, f))
    m = mockup()
    save(m, st, "mockup_1x.png")
    save(zoom(m, 4), EB, "mockup_4x.png")
    save(zoom(m, 2), EB, "mockup_2x.png")
    # player: views + three walk cycles
    views = [player("down"), player("up"), player("right"), player("left")]
    rows = [views, player_walk_frames("down"), player_walk_frames("up"), player_walk_frames("right")]
    ps = Image.new("RGBA", (16 * 4, 24 * 4), (0, 0, 0, 0))
    for j, r in enumerate(rows):
        for i, v in enumerate(r):
            ps.alpha_composite(v, (i * 16, j * 24))
    save(ps, st, "player_sheet_1x.png")
    save(zoom(on_bg(ps, pad=0), 6), EB, "player_sheet_6x.png")
    # animals
    an = sheet([rabbit("sit"), rabbit("hop_low"), chicken(0), chicken(1), sheep(0), cow(0)], gap=6)
    save(an, st, "animals_1x.png")
    save(zoom(an, 5), EB, "animals_5x.png")
    # trees & vegetation
    veg = sheet([tree("large"), tree("medium"), bush(), bush(berries=True), rock(), small_rock(),
                 prop("cattails"), prop("lily_pad"), prop("flowers_pink"), prop("flowers_violet")], gap=6)
    save(veg, st, "vegetation_1x.png")
    save(zoom(veg, 4), EB, "vegetation_4x.png")
    # buildings & structures
    b = sheet([cottage(), bridge(), player("down")], gap=8)
    save(b, st, "cottage_1x.png")
    save(zoom(b, 4), EB, "cottage_4x.png")
    # props
    pr = sheet([prop(n) for n in ("fence", "lamp", "stump", "mushroom", "barrel", "crate", "sign",
                                  "sprout", "turnip_growing", "turnip_ready")], gap=6)
    save(pr, st, "props_1x.png")
    save(zoom(pr, 6), EB, "props_6x.png")
    # terrain kit
    tiles = [grass_tile(0), grass_tile(1), grass_tile(2), grass_tile(3), path_tile(0), path_tile(1),
             path_tile(2), path_tile(3), tilled_tile(False), tilled_tile(True), water_tile(0)]
    tk = Image.new("RGBA", (len(tiles) * 18 + 2, 18), PAPER)
    for i, t_ in enumerate(tiles):
        tk.alpha_composite(t_, (2 + i * 18, 1))
    save(zoom(tk, 6), EB, "terrain_tiles_6x.png")
    edge = render_terrain(12, 7, [
        "............",
        "..#####.....",
        "..#######...",
        "......###...",
        ".tt.........",
        ".ww....~~~~~",
        "......~~~~~~",
    ], seed=9)
    save(edge, st, "terrain_edges_1x.png")
    save(zoom(edge, 5), EB, "terrain_edges_5x.png")
    # animation gifs
    walk_d, walk_u, walk_r = (player_walk_frames(v) for v in ("down", "up", "right"))
    save_gif(walk_d, 125, EB, "anim_player_walk_down.gif", scale=8)
    save_gif(walk_u, 125, EB, "anim_player_walk_up.gif", scale=8)
    save_gif(walk_r, 125, EB, "anim_player_walk_right.gif", scale=8)
    save_gif(rabbit_hop_frames(), 110, EB, "anim_rabbit_hop.gif", scale=7)
    save_gif([rabbit("sit")] * 8 + [rabbit("blink")], 250, EB, "anim_rabbit_idle.gif", scale=7)
    save_gif([chicken(0), chicken(1), chicken(0), chicken(0)], 250, EB, "anim_chicken_peck.gif", scale=8)
    save_gif([cow(0)] * 6 + [cow(1)], 250, EB, "anim_cow_blink.gif", scale=6)
    save_gif([sheep(0), sheep(1)], 500, EB, "anim_sheep_breathe.gif", scale=7)
    save_gif([water_tile(f) for f in range(4)], 200, EB, "anim_water.gif", scale=8)
    for old in ("anim_bloom.gif",):
        if os.path.exists(os.path.join(EB, old)):
            os.remove(os.path.join(EB, old))
    strip_frames = [("Walk ↓", walk_d, ["contact", "pass L", "contact", "pass R"], 125),
                    ("Walk ↑", walk_u, ["contact", "pass L", "contact", "pass R"], 125),
                    ("Walk →", walk_r, ["stride", "pass", "stride", "pass"], 125),
                    ("Rabbit hop", rabbit_hop_frames(), ["sit", "crouch", "hop +3", "hop +1", "land"], 110),
                    ("Chicken peck", [chicken(0), chicken(1)], ["idle", "peck"], 250),
                    ("Sheep breathe", [sheep(0), sheep(1)], ["in", "out (−1 px)"], 500)]
    Z = 6
    W = 1500
    H = 70 + len(strip_frames) * (24 * Z + 70)
    out = Image.new("RGBA", (W, H), PAPER)
    y = 30
    for title, frames, names, ms in strip_frames:
        text(out, (40, y), f"{title}", 20, "Bold")
        text(out, (40, y + 28), f"{len(frames)} frames · {ms} ms each · ≈{round(1000 / ms)} fps", 14, fill=MUTED)
        x = 300
        for f, n in zip(frames, names):
            F = zoom(on_bg(f, pad=0), Z)
            out.alpha_composite(F, (x, y))
            text(out, (x + F.width // 2, y + F.height + 8), n, 14, "Medium", anchor="ma")
            x += F.width + 24
        y += 24 * Z + 70
    save(out, EB, "animation_strips.png")


# ============================================================ 4. DO / DONT ====
LAY = ["............",
       "............",
       "...####.....",
       "...#######..",
       "......####..",
       "............",
       "............"]


def vignette():
    return render_terrain(12, 7, LAY, seed=11)


def dd_density():
    do = vignette()
    place(do, tree("large"), 2, -10, (26, 9, 3, -2))
    place(do, bush(), 132, 70, (20, 5, 1, 0))
    place(do, prop("barrel"), 100, 30, (10, 3, 0, 0))
    do.alpha_composite(prop("flowers_pink"), (150, 18))
    place(do, player("down"), 78, 42, (12, 4, 0, 0))
    save(zoom(do, 4), DD, "density_do.png")
    bad = vignette()
    t_ = tree("large")
    chunky = t_.resize((t_.width // 2, t_.height // 2), Image.NEAREST).resize(t_.size, Image.NEAREST)
    place(bad, chunky, 2, -10, (26, 9, 3, -2))                      # mixel: half-res tree upscaled
    b_ = bush().resize((33, 27), Image.NEAREST)                     # 1.5x non-integer scale
    place(bad, b_, 126, 64, (28, 6, 1, 0))
    barrel = prop("barrel").rotate(22, resample=Image.BICUBIC, expand=True)  # rotated, blurry
    paste(bad, barrel, 96, 26)
    place(bad, player("down"), 78, 42, (12, 4, 0, 0))
    big = zoom(bad, 4)
    hd = Image.new("RGBA", (40, 40), (0, 0, 0, 0))                 # hi-res anti-aliased flower
    dh = ImageDraw.Draw(hd)
    for a in range(5):
        ang = a * 2 * math.pi / 5
        cx, cy = 20 + 9 * math.cos(ang), 20 + 9 * math.sin(ang)
        dh.ellipse((cx - 7, cy - 7, cx + 7, cy + 7), fill=(240, 140, 176, 255))
    dh.ellipse((14, 14, 26, 26), fill=(244, 169, 78, 255))
    hd = hd.resize((160, 160), Image.LANCZOS).resize((44, 44), Image.LANCZOS)
    big.alpha_composite(hd, (600, 70))
    save(big, DD, "density_dont.png")


DD_KEYS = {"k": "I1", "h": "H1", "H": "H0", "j": "H1", "s": "K1", "S": "K0", "w": "N3", "e": "I0",
           "r": "P1", "t": "O1", "T": "O0", "u": "O2", "p": "U0", "P": "W0", "q": "D1", "b": "W1", "B": "W0"}
LANKY = [
    "...kkkk...",
    "..khhhhk..",
    "..khhhhk..",
    "..kHsshk..",
    "..kHeskk..",
    "...kssk...",
    "...kssk...",
    "..kkttkk..",
    ".kutttTTk.",
    ".kuttttTk.",
    "kskutttkTk",
    "kskutttkTk",
    "kskutttksk",
    "kskutttksk",
    "kkkuttTkkk",
    "..kPppPk..",
    "..kqppPk..",
    "..kqpkPk..",
    "..kqpkPk..",
    "..kqpkPk..",
    "..kqpkPk..",
    "..kqpkPk..",
    "..kqpkPk..",
    "..kqpkPk..",
    "..kqpkPk..",
    "..kqpkPk..",
    "..kqpkPk..",
    "..kbBkbBk.",
    "..kkkkkkk.",
]
BOBBLE = [
    "..kkkkkkkkkkkk..",
    ".khhjjjhhhhhhHk.",
    "khjjhhhhhhhhhhHk",
    "khjhhhhhhhhhhhHk",
    "khhhhhhhhhhhhHHk",
    "kHhsshhhhsshhHHk",
    "kHsswsssssssSSHk",
    "kHseessssseeSSHk",
    "kHseessssseeSSHk",
    "kHsssssssssssSHk",
    "kSrrssssssssrrSk",
    ".kSssssssssssSk.",
    "..kkkkttttkkkk..",
    ".....kttttk.....",
    ".....kpPpPk.....",
    ".....kbkkbk.....",
    ".....kkkkkk.....",
]


def dd_proportions():
    door = cottage().crop((COTTAGE_DOOR[0] - 3, COTTAGE_DOOR[1] - 4, COTTAGE_DOOR[2] + 3, COTTAGE_DOOR[3] + 3))

    def panel(fig):
        base = Image.new("RGBA", (96, 52), rgb("G2"))
        paste(base, door, 4, 52 - door.height)
        place(base, fig, 38, 51 - fig.height, (12, 4, 0, 0))
        place(base, concept.sprite("rabbit_sit"), 66, 51 - 16, (14, 4, 0, 0))
        return base
    save(zoom(panel(player("down")), 5), DD, "proportions_do.png")
    a = panel(grid(LANKY, DD_KEYS))
    b = panel(grid(BOBBLE, DD_KEYS))
    both = Image.new("RGBA", (a.width, a.height * 2 + 2), PAPER)
    both.alpha_composite(a, (0, 0))
    both.alpha_composite(b, (0, a.height + 2))
    save(zoom(both, 5), DD, "proportions_dont.png")


def dd_objects():
    good = [prop("barrel"), prop("crate"), prop("stump"), small_rock(), prop("mushroom"), prop("lamp")]
    save(zoom(sheet(good, gap=8, pad=6), 6), DD, "objects_do.png")
    # 1 smooth gradient barrel (vector look, soft edges, 100+ colours)
    hi = Image.new("RGBA", (96, 96), (0, 0, 0, 0))
    dh = ImageDraw.Draw(hi)
    for i in range(48):
        c = (int(120 + i * 2), int(70 + i * 1.2), int(40 + i * 0.6), 255)
        dh.rounded_rectangle((8 + i // 3, 4, 88 - i // 3, 92), 30, fill=c)
    for yb in (24, 48, 72):
        dh.rectangle((8, yb, 88, yb + 6), fill=(150, 150, 160, 255))
    smooth = hi.resize((13, 13), Image.LANCZOS)
    # 2 crate: pillow shading (dark rim all round, light centre) + 2 px pure-black outline
    cr = Image.new("RGBA", (12, 11), (0, 0, 0, 0))
    cp = cr.load()
    for y in range(11):
        for x in range(12):
            e = min(x, y, 11 - x, 10 - y)
            cp[x, y] = rgb("W0") if e == 0 else rgb("W1") if e == 1 else rgb("W2") if e == 2 else rgb("W3")
    pillow_crate = outline(outline(cr, "#000000"), "#000000")
    # 3 grey, outline-free "realistic" stump
    st = prop("stump")
    sp = st.load()
    for y in range(st.height):
        for x in range(st.width):
            r, g, b, a = sp[x, y]
            if a:
                if (r, g, b) == rgb("W0")[:3]:
                    sp[x, y] = (0, 0, 0, 0)
                else:
                    gray = int(0.3 * r + 0.59 * g + 0.11 * b)
                    sp[x, y] = (gray + 10, gray + 8, gray, 255)
    # 4 rock lit from the bottom-right (wrong light direction)
    wrong = small_rock().rotate(180)
    # 5 over-dithered, off-palette mushroom
    mush = prop("mushroom")
    mp = mush.load()
    for y in range(mush.height):
        for x in range(mush.width):
            if mp[x, y][3] and mp[x, y][:3] != rgb("W0")[:3]:
                mp[x, y] = (255, 40, 120, 255) if (x + y) % 2 else (90, 200, 255, 255)
    # 6 lamp with a 2 px outline (double weight)
    lamp = prop("lamp")
    thick = outline(lamp, "W0")
    bad = [smooth, pillow_crate, st, wrong, mush, thick]
    save(zoom(sheet(bad, gap=8, pad=6), 6), DD, "objects_dont.png")


def dd_detail():
    good = vignette()
    good.alpha_composite(prop("flowers_pink"), (26, 82))
    good.alpha_composite(prop("flowers_violet"), (156, 16))
    place(good, bush(), 140, 74, (20, 5, 1, 0))
    place(good, player("down"), 78, 42, (12, 4, 0, 0))
    place(good, chicken(0), 110, 80, (10, 3, 0, 0))
    save(zoom(good, 4), DD, "detail_do.png")
    bad = vignette()
    rnd = random.Random(3)
    bp = bad.load()
    greens = [rgb(c) for c in ("G1", "G3", "G4", "G0", "F3")]
    for y in range(bad.height):
        for x in range(bad.width):
            if bp[x, y][:3] in (rgb("G2")[:3], rgb("G3")[:3]) and rnd.random() < 0.38:
                bp[x, y] = rnd.choice(greens)
            elif bp[x, y][:3] == rgb("E1")[:3] and rnd.random() < 0.35:
                bp[x, y] = rnd.choice([rgb("E0"), rgb("E2"), rgb("E3")])
    for _ in range(18):
        bad.alpha_composite(prop(rnd.choice(["flowers_pink", "flowers_violet"])),
                            (rnd.randrange(0, 175), rnd.randrange(0, 100)))
    for _ in range(6):
        paste(bad, prop("mushroom"), rnd.randrange(0, 185), rnd.randrange(0, 105))
    for _ in range(5):
        paste(bad, small_rock(), rnd.randrange(0, 180), rnd.randrange(0, 100))
    place(bad, bush(), 140, 74, (20, 5, 1, 0))
    place(bad, player("down"), 78, 42, (12, 4, 0, 0))
    place(bad, chicken(0), 110, 80, (10, 3, 0, 0))
    save(zoom(bad, 4), DD, "detail_dont.png")


def phone(screen):
    pad = 26
    W, H = screen.width + pad * 2, screen.height + pad * 2
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    d.rounded_rectangle((0, 0, W - 1, H - 1), 46, fill=(38, 30, 30, 255))
    d.rounded_rectangle((6, 6, W - 7, H - 7), 40, outline=(78, 66, 62, 255), width=2)
    mask = Image.new("L", screen.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, screen.width - 1, screen.height - 1), 22, fill=255)
    out.paste(screen, (pad, pad), mask)
    d.rounded_rectangle((W - pad + 6, H // 2 - 40, W - pad + 12, H // 2 + 40), 3, fill=(64, 54, 50, 255))
    return out


def big_world():
    m = mockup()
    W, H = m.width * 3, m.height * 2
    w = Image.new("RGBA", (W, H))
    for j in range(2):
        for i in range(3):
            tile = m if (i + j) % 2 == 0 else mirror(m)
            w.alpha_composite(tile, (i * m.width, j * m.height))
    return w


def hud(screen, scale):
    d = ImageDraw.Draw(screen)
    s = scale
    d.rounded_rectangle((12, 12, 12 + 70 * s, 12 + 12 * s), 4 * s, fill=(255, 253, 246, 235),
                        outline=rgb("I1"), width=max(1, s))
    text(screen, (20, 12 + 2 * s), "Spring 3 · 9:20", max(9, 6 * s), "Bold")
    return screen


def dd_mobile():
    m = mockup()
    vis = m.crop((0, 10, 384, 205))
    scr = Image.new("RGBA", (844, 390), rgb("G2"))
    scr.alpha_composite(zoom(vis, 2), (38, 0))
    save(phone(hud(scr, 2)), DD, "mobile_do.png")
    w = big_world()
    scr2 = w.crop((0, 0, 844, 390)).copy()
    save(phone(hud(scr2, 1)), DD, "mobile_dont_zoom.png")
    PK = dict(PLAYER_KEYS)
    PK.update({"t": "G3", "T": "G1", "u": "G4", "o": "G3", "O": "G1", "q": "G4", "p": "G1", "P": "G0",
               "k": "G1", "g": "G2", "l": "G2", "y": "G4"})
    camo = grid(PLAYER_DOWN, PK)
    m2 = mockup(player_sprite=camo, player_xy=(112, 122))
    vis2 = m2.crop((0, 10, 384, 205))
    scr3 = Image.new("RGBA", (844, 390), rgb("G2"))
    scr3.alpha_composite(zoom(vis2, 2), (38, 0))
    save(phone(hud(scr3, 2)), DD, "mobile_dont_contrast.png")


def build_compare():
    """Concept A scene next to the EverBloom mockup, both x2, same pixel density."""
    a = zoom(concept.native("scene").crop((3, 3, 324, 231)).convert("RGBA"), 2)
    b = zoom(mockup(), 2)
    pad, top = 30, 60
    W = a.width + b.width + pad * 3
    H = top + max(a.height, b.height) + pad
    out = Image.new("RGBA", (W, H), PAPER)
    text(out, (pad, 18), "Concept A · scene (native ×2)", 22, "Bold")
    text(out, (pad * 2 + a.width, 18), "EverBloom style test · mockup (×2)", 22, "Bold")
    out.alpha_composite(a, (pad, top))
    out.alpha_composite(b, (pad * 2 + a.width, top))
    save(out, CA, "compare_2x.png")


def main():
    n = build_concept()
    build_palette()
    build_scale_reference()
    build_style_tests()
    dd_density()
    dd_proportions()
    dd_objects()
    dd_detail()
    dd_mobile()
    build_compare()
    print("ok · Concept A scene colours (>=3 px):", n)


if __name__ == "__main__":
    main()
