"""Build every EverBloom-authored image used by the Art Bible and the reference board.

    python3 tools/artgen/build_all.py          (run from the repo root)

Outputs
  EVERBLOOM_PALETTE.png
  EVERBLOOM_SPRITE_SCALE_REFERENCE.png
  art/palette/everbloom48.{gpl,hex,pal,png}
  art/style_tests/*.png|gif                 (1x sources + previews)
  EVERBLOOM_VISUAL_REFERENCE_BOARD/img/eb/  (EverBloom visuals for the board)
  EVERBLOOM_VISUAL_REFERENCE_BOARD/img/dd/  (do / don't examples)
"""
import math
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

from ebart import PAL, RAMPS, rgb, grid, zoom, paste, mirror, shadow_ellipse, count_colors  # noqa: E402
from actors import (player, player_left, player_walk_frames, chicken, cow, sheep,  # noqa: E402
                    PLAYER_KEYS)
from env import (tree, bush, rock, small_rock, cottage, prop, grass_tile, path_tile,  # noqa: E402
                 tilled_tile, water_tile, render_terrain, T)
from scene import mockup, LAYOUT  # noqa: E402

BOARD = os.path.join(ROOT, "EVERBLOOM_VISUAL_REFERENCE_BOARD", "img")
EB = os.path.join(BOARD, "eb")
DD = os.path.join(BOARD, "dd")
ART = os.path.join(ROOT, "art")
for d in (EB, DD, os.path.join(ART, "palette"), os.path.join(ART, "style_tests")):
    os.makedirs(d, exist_ok=True)

PAPER = (250, 246, 236, 255)
INKTXT = (42, 29, 51, 255)
MUTED = (110, 100, 120, 255)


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
    bg = bg or rgb("G4")
    out = []
    for f in frames:
        c = Image.new("RGBA", f.size, bg)
        c.alpha_composite(f)
        out.append(zoom(c, scale).convert("RGB").convert("P", palette=Image.ADAPTIVE, colors=64))
    p = os.path.join(*path)
    out[0].save(p, save_all=True, append_images=out[1:], duration=ms, loop=0, disposal=2)
    return p


# =========================================================== 1. PALETTE ======
def build_palette():
    # machine-readable exports
    names = [(k, v) for _, ramp in RAMPS for k, v in ramp]
    pdir = os.path.join(ART, "palette")
    with open(os.path.join(pdir, "everbloom48.hex"), "w") as f:
        f.write("\n".join(v.lstrip("#") for _, v in names) + "\n")
    with open(os.path.join(pdir, "everbloom48.gpl"), "w") as f:
        f.write("GIMP Palette\nName: EverBloom 48\nColumns: 8\n#\n")
        for k, v in names:
            r, g, b, _ = rgb(v)
            f.write(f"{r:3d} {g:3d} {b:3d}\t{k}\n")
    with open(os.path.join(pdir, "everbloom48.pal"), "w") as f:
        f.write(f"JASC-PAL\n0100\n{len(names)}\n")
        for _, v in names:
            r, g, b, _ = rgb(v)
            f.write(f"{r} {g} {b}\n")
    strip = Image.new("RGBA", (len(names), 1))
    for i, (_, v) in enumerate(names):
        strip.putpixel((i, 0), rgb(v))
    strip.save(os.path.join(pdir, "everbloom48.png"))
    strip.resize((len(names) * 14, 28), Image.NEAREST).save(os.path.join(EB, "palette_strip.png"))

    # presentation sheet
    SW, GAP = 84, 10
    usage = {
        "Ink": "Outline for actors + anything touchable. Pupils. Drop shadows at 30%.",
        "Leaf & grass": "G4 = grass base. G3 tufts/lips. Canopies G1–G5, outlined G0 (blue-shifted).",
        "Earth & wood": "B4 = path. B2/B1 tilled soil. Trunks, wood props, hair. B0 = wood/building outline.",
        "Stone": "Rocks, footings, chimneys. Shadows on white fur/wool (S3).",
        "Water": "A1 base, A2 ripples/foam, A3 sparkles, A0 bank shadow. Glass.",
        "Teal": "Accent: water plants, teal paint, magic/UI accents.",
        "Roof red": "Roofs, the player's tunic, apples, combs. R0 = roof outline.",
        "Orange": "Pumpkins, carrots, autumn leaves, warm lamp light.",
        "Gold": "Wheat, beaks, coins, buckles, highlights of warm materials.",
        "Blossom": "Flowers, blossom trees, blush, pig/udder pinks.",
        "Violet": "Rare accents: magic, berries, night tint, UI.",
        "Cloth blue": "Trousers/denim, blue paint, blue flowers.",
        "Skin": "One continuous 6-step ramp: any skin tone = 3 adjacent steps + ink.",
        "Cream": "Whites: chickens, sheep, plaster, paper, highlights on white.",
    }
    rows = len(RAMPS)
    W = 1500
    H = 150 + rows * (SW + 44) + 40
    im = Image.new("RGBA", (W, H), PAPER)
    text(im, (40, 34), "EverBloom 48", 40, "Bold")
    text(im, (40, 88), "Master palette: 48 colours in 14 hue-shifted ramps (dark → light). "
         "Light comes from the top-left. Shadows lean blue/violet, highlights lean yellow.", 18, fill=MUTED)
    y = 140
    for name, ramp in RAMPS:
        text(im, (40, y + 8), name, 20, "SemiBold")
        text(im, (40, y + 38), usage[name], 14, fill=MUTED) if len(usage[name]) < 40 else None
        x = 300
        for k, v in ramp:
            ImageDraw.Draw(im).rounded_rectangle((x, y, x + SW, y + SW), 10, fill=rgb(v))
            text(im, (x + SW // 2, y + SW + 8), f"{k}  {v}", 12, "Medium", anchor="ma")
            x += SW + GAP
        # usage note to the right
        uw = font(15)
        words, line, ly = usage[name].split(), "", y + 6
        for w_ in words:
            t = (line + " " + w_).strip()
            if uw.getlength(t) > W - x - 60:
                text(im, (x + 20, ly), line, 15, fill=MUTED)
                ly += 21
                line = w_
            else:
                line = t
        text(im, (x + 20, ly), line, 15, fill=MUTED)
        y += SW + 44
    save(im, ROOT, "EVERBLOOM_PALETTE.png")
    save(im, EB, "palette.png")


# ================================================= 2. SPRITE SCALE SHEET =====
def lineup():
    """(label, dims-label, image) in display order — EverBloom style-test set."""
    return [
        ("Oak tree", "48×64 · 3×4 tiles", tree("oak")),
        ("Cottage", "80×80 · 5×5 tiles", cottage()),
        ("Player", "16×24 frame · body 12×22", player("down")),
        ("Cow", "32×24 · 2×1.5", cow(0)),
        ("Sheep", "24×24 · 1.5×1.5", sheep(0)),
        ("Chicken", "16×16 · 1×1", chicken(0)),
        ("Bush", "20×18", bush()),
        ("Boulder", "28×18", rock(28, 18, seed=2)),
        ("Barrel", "12×12", prop("barrel")),
        ("Crate", "14×13", prop("crate")),
        ("Sign", "14×11", prop("sign")),
        ("Fence", "16×13 / tile", prop("fence")),
        ("Turnip", "9×9", prop("turnip_ready")),
        ("Flower", "7×6 decal", prop("flower_pink")),
    ]


def build_scale_reference():
    Z = 4
    items = lineup()
    gap = 10
    ground = 90  # art px from top to ground line
    W_art = sum(i.width for _, _, i in items) + gap * (len(items) + 1) + 26
    H_art = ground + 6
    art = Image.new("RGBA", (W_art, H_art), rgb("G4"))
    x = 26
    boxes = []
    for label, dims, im in items:
        y = ground - im.height
        paste(art, im, x, y)
        boxes.append((x, y, im.width, im.height, label, dims))
        x += im.width + gap
    big = zoom(art, Z)
    gd = ImageDraw.Draw(big)
    for gx in range(0, W_art, T):                       # 16px tile grid, 1 screen px wide
        gd.line((gx * Z, 0, gx * Z, big.height), fill=(255, 255, 255, 110))
    for gy_ in range(ground % T, H_art, T):
        gd.line((0, gy_ * Z, big.width, gy_ * Z), fill=(255, 255, 255, 110))
    # canvas: title band + art + labels + player construction panel
    PANEL_H = 420
    W = big.width + 80
    H = 150 + big.height + 120 + PANEL_H
    out = Image.new("RGBA", (W, H), PAPER)
    text(out, (40, 34), "EverBloom sprite scale reference", 40, "Bold")
    text(out, (40, 88), "1 tile = 16×16 px · every sprite shown at ×4 on the shared 16px grid · "
         "ground line = feet/pivot · player = 22 px tall (≈1.4 tiles)", 18, fill=MUTED)
    oy = 140
    out.alpha_composite(big, (40, oy))
    dd = ImageDraw.Draw(out)
    # player-height guide line across the whole lineup
    ph = (ground - 22) * Z + oy
    dd.line((40, ph, 40 + big.width, ph), fill=rgb("R1"), width=2)
    text(out, (44, ph - 22), "player height (22 px)", 14, "SemiBold", fill=rgb("R1"))
    gy = ground * Z + oy
    dd.line((40, gy, 40 + big.width, gy), fill=INKTXT, width=2)
    # tile ruler on the left
    for t_ in range(0, 6):
        yy = gy - t_ * T * Z
        dd.line((40, yy, 40 + 22 * Z // 2, yy), fill=INKTXT, width=2)
        text(out, (40 + 6, yy - 18), f"{t_}", 13, "Bold")
    for (bx, by, bw, bh, label, dims) in boxes:
        X, Y = 40 + bx * Z, oy + by * Z
        dd.rectangle((X - 1, Y - 1, X + bw * Z, Y + bh * Z), outline=(42, 29, 51, 90), width=1)
        cx = X + bw * Z // 2
        text(out, (cx, gy + 14), label, 16, "SemiBold", anchor="ma")
        text(out, (cx, gy + 38), dims, 12, fill=MUTED, anchor="ma")
    # ---- player construction panel
    py0 = gy + 100
    text(out, (40, py0), "Player construction (×12)", 24, "Bold")
    p = player("down")
    P = zoom(Image.alpha_composite(Image.new("RGBA", p.size, rgb("G4")), p), 12)
    px0, pyy = 40, py0 + 46
    out.alpha_composite(P, (px0, pyy))
    d2 = ImageDraw.Draw(out)
    for gx in range(0, 17):
        d2.line((px0 + gx * 12, pyy, px0 + gx * 12, pyy + 24 * 12), fill=(255, 255, 255, 28))
    for gy_ in range(0, 25):
        d2.line((px0, pyy + gy_ * 12, px0 + 16 * 12, pyy + gy_ * 12), fill=(255, 255, 255, 28))
    def bracket(r0, r1, label, col):
        yA, yB = pyy + r0 * 12, pyy + (r1 + 1) * 12
        xB = px0 + 16 * 12 + 14
        d2.line((xB, yA, xB, yB), fill=col, width=3)
        d2.line((xB - 6, yA, xB, yA), fill=col, width=3)
        d2.line((xB - 6, yB, xB, yB), fill=col, width=3)
        text(out, (xB + 10, (yA + yB) // 2 - 9), label, 15, "SemiBold", fill=col)
    bracket(2, 12, "head 11 px  (= ½ of body height)", rgb("R1"))
    bracket(13, 23, "body 11 px", rgb("C0"))
    bracket(0, 1, "sprout clip (2 px, may overhang)", rgb("G2"))
    notes = [
        "Frame 16×24, pivot bottom-centre (8, 23). Collision box 10×6 at the feet.",
        "2 heads tall: big readable head, eyes 1×2 px, 1 px blush, no nose or mouth at rest.",
        "Outer silhouette: 1 px INK. Interior separations use the material's darkest tone.",
        "Max 16 colours per character (this one: %d)." % count_colors(p),
        "Clothing must contrast with grass (G3–G5) and path (B3–B5): reds, blues, violets.",
        "Four views: down, up, right (left = mirror). Hair parting/sprout may stay unmirrored.",
    ]
    tx = px0 + 16 * 12 + 300
    text(out, (tx, pyy - 2), "Rules", 20, "Bold")
    for i, n in enumerate(notes):
        text(out, (tx, pyy + 34 + i * 30), "• " + n, 16)
    views = [player("down"), player("up"), player("right"), player_left()]
    vx = tx
    vy = pyy + 34 + len(notes) * 30 + 20
    for v in views:
        V = zoom(Image.alpha_composite(Image.new("RGBA", v.size, rgb("G4")), v), 6)
        out.alpha_composite(V, (vx, vy))
        vx += V.width + 16
    save(out, ROOT, "EVERBLOOM_SPRITE_SCALE_REFERENCE.png")
    save(out, EB, "scale_reference.png")


# ======================================================== 3. STYLE TESTS =====
def on_bg(im, bg="G4", pad=2):
    c = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2), rgb(bg))
    c.alpha_composite(im, (pad, pad))
    return c


def sheet(items, bg="G4", gap=6, pad=4):
    h = max(i.height for i in items) + pad * 2
    w = sum(i.width for i in items) + gap * (len(items) - 1) + pad * 2
    s = Image.new("RGBA", (w, h), rgb(bg))
    x = pad
    for i in items:
        paste(s, i, x, h - pad - i.height)
        x += i.width + gap
    return s


def build_style_tests():
    st = os.path.join(ART, "style_tests")
    m = mockup()
    save(m, st, "mockup_1x.png")
    save(zoom(m, 4), EB, "mockup_4x.png")
    save(zoom(m, 2), EB, "mockup_2x.png")
    # player sheet (1x, transparent) + preview
    views = [player("down"), player("up"), player("right"), player_left()]
    walk_d = player_walk_frames("down")
    walk_r = player_walk_frames("right")
    ps = Image.new("RGBA", (16 * 4, 24 * 3), (0, 0, 0, 0))
    for i, v in enumerate(views):
        ps.alpha_composite(v, (i * 16, 0))
    for i, v in enumerate(walk_d):
        ps.alpha_composite(v, (i * 16, 24))
    for i, v in enumerate(walk_r):
        ps.alpha_composite(v, (i * 16, 48))
    save(ps, st, "player_sheet_1x.png")
    save(zoom(on_bg(ps, pad=0), 6), EB, "player_sheet_6x.png")
    # animals
    an = sheet([chicken(0), chicken(1), sheep(0), sheep(1), cow(0), cow(1)], gap=6)
    save(an, st, "animals_1x.png")
    save(zoom(an, 5), EB, "animals_5x.png")
    # trees & vegetation
    veg = sheet([tree("oak"), mirror(tree("oak")), tree("blossom"), bush(), bush(berries=True),
                 rock(28, 18, seed=2), small_rock()], gap=6)
    save(veg, st, "vegetation_1x.png")
    save(zoom(veg, 4), EB, "vegetation_4x.png")
    # building
    b = sheet([cottage(), player("down")], gap=8)
    save(b, st, "cottage_1x.png")
    save(zoom(b, 4), EB, "cottage_4x.png")
    # props
    pr = sheet([prop(n) for n in ("barrel", "crate", "sign", "fence", "mushroom", "flower_pink",
                                  "flower_yellow", "sprout", "turnip_growing", "turnip_ready")]
               + [small_rock()], gap=6)
    save(pr, st, "props_1x.png")
    save(zoom(pr, 6), EB, "props_6x.png")
    # terrain kit: loose tiles + a rendered edge sample
    tiles = [grass_tile(0), grass_tile(1), grass_tile(2), grass_tile(3), path_tile(0), path_tile(1),
             path_tile(2), tilled_tile(False), tilled_tile(True), water_tile(0)]
    tk = Image.new("RGBA", (len(tiles) * 18 + 2, 18), PAPER)
    for i, t_ in enumerate(tiles):
        tk.alpha_composite(t_, (2 + i * 18, 1))
    save(zoom(tk, 6), EB, "terrain_tiles_6x.png")
    edge = render_terrain(10, 6, [
        "..........",
        "..####....",
        "..#####...",
        "....###~~.",
        ".tt....~~~",
        ".ww....~~~",
    ], seed=9)
    save(edge, st, "terrain_edges_1x.png")
    save(zoom(edge, 5), EB, "terrain_edges_5x.png")
    # animation gifs
    save_gif(walk_d, 125, EB, "anim_player_walk_down.gif", scale=8)
    save_gif(walk_r, 125, EB, "anim_player_walk_right.gif", scale=8)
    save_gif([chicken(0), chicken(1), chicken(0), chicken(0)], 250, EB, "anim_chicken_peck.gif", scale=8)
    save_gif([cow(0)] * 6 + [cow(1)], 250, EB, "anim_cow_blink.gif", scale=6)
    save_gif([sheep(0), sheep(1)], 500, EB, "anim_sheep_breathe.gif", scale=7)
    save_gif([water_tile(f).resize((16, 16)) for f in range(4)], 200, EB, "anim_water.gif", scale=8)
    # animation frame strip with timing labels
    strip_frames = [("Walk ↓", walk_d, ["contact", "pass L", "contact", "pass R"], 125),
                    ("Walk →", walk_r, ["contact", "neutral", "contact", "stride"], 125),
                    ("Chicken peck", [chicken(0), chicken(1)], ["idle", "peck"], 250),
                    ("Sheep breathe", [sheep(0), sheep(1)], ["in", "out (−1 px)"], 500)]
    Z = 6
    W = 1500
    H = 70 + len(strip_frames) * (24 * Z + 70)
    out = Image.new("RGBA", (W, H), PAPER)
    y = 30
    for title, frames, names, ms in strip_frames:
        text(out, (40, y), f"{title}", 20, "Bold")
        text(out, (40, y + 28), f"{len(frames)} frames · {ms} ms each · {round(1000 / ms)} fps", 14, fill=MUTED)
        x = 300
        for f, n in zip(frames, names):
            F = zoom(on_bg(f, pad=0), Z)
            out.alpha_composite(F, (x, y))
            text(out, (x + F.width // 2, y + F.height + 8), n, 14, "Medium", anchor="ma")
            x += F.width + 24
        y += 24 * Z + 70
    save(out, EB, "animation_strips.png")


# ============================================================ 4. DO / DONT ====
def vignette(variant="do"):
    """Small 12x7-tile field used by several do/don't panels."""
    lay = ["............",
           "............",
           "...####.....",
           "...#######..",
           "......####..",
           "............",
           "............"]
    v = render_terrain(12, 7, lay, seed=11)
    return v


def dd_density():
    base = vignette()
    do = base.copy()
    paste(do, tree("oak"), 4, -8)
    paste(do, bush(), 130, 70)
    paste(do, prop("barrel"), 96, 34)
    paste(do, shadow_ellipse(10, 4), 81, 64); paste(do, player("down"), 78, 43)
    paste(do, prop("flower_pink"), 150, 20)
    save(zoom(do, 4), DD, "density_do.png")
    bad = base.copy()
    t_ = tree("oak")
    chunky = t_.resize((t_.width // 2, t_.height // 2), Image.NEAREST).resize(t_.size, Image.NEAREST)
    paste(bad, chunky, 4, -8)                                     # mixel: half-res tree upscaled
    b_ = bush().resize((30, 27), Image.NEAREST)                   # 1.5x non-integer scale
    paste(bad, b_, 126, 64)
    barrel = prop("barrel").rotate(22, resample=Image.BICUBIC, expand=True)  # rotated, blurry
    paste(bad, barrel, 93, 30)
    paste(bad, shadow_ellipse(10, 4), 81, 64); paste(bad, player("down"), 78, 43)
    big = zoom(bad, 4)
    # a hi-res, anti-aliased flower drawn at display resolution (too fine for the grid)
    hd = Image.new("RGBA", (40, 40), (0, 0, 0, 0))
    dh = ImageDraw.Draw(hd)
    for a in range(5):
        ang = a * 2 * math.pi / 5
        cx, cy = 20 + 9 * math.cos(ang), 20 + 9 * math.sin(ang)
        dh.ellipse((cx - 7, cy - 7, cx + 7, cy + 7), fill=(236, 136, 168, 255))
    dh.ellipse((14, 14, 26, 26), fill=(242, 180, 60, 255))
    hd = hd.resize((160, 160), Image.LANCZOS).resize((44, 44), Image.LANCZOS)
    big.alpha_composite(hd, (600, 70))
    save(big, DD, "density_dont.png")


LANKY = [
    "...kkkk...",
    "..khhhhk..",
    "..khhhhk..",
    "..kHsshk..",
    "..kHkskk..",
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
    "kHskkssssskkSSHk",
    "kHskkssssskkSSHk",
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
    def panel(fig, label_door=True):
        base = Image.new("RGBA", (96, 52), rgb("G4"))
        # door frame for scale
        door = cottage().crop((30, 48, 50, 80))
        paste(base, door, 6, 52 - door.height)
        paste(base, shadow_ellipse(10, 4), 36 + (fig.width - 10) // 2, 52 - 4)
        paste(base, fig, 36, 51 - fig.height)
        paste(base, chicken(0), 66, 52 - 16)
        return base
    save(zoom(panel(player("down")), 5), DD, "proportions_do.png")
    lanky = grid(LANKY, PLAYER_KEYS)
    bob = grid(BOBBLE, PLAYER_KEYS)
    a = panel(lanky)
    b = panel(bob)
    both = Image.new("RGBA", (a.width, a.height * 2 + 2), PAPER)  # stacked: same scale as the "do"
    both.alpha_composite(a, (0, 0)); both.alpha_composite(b, (0, a.height + 2))
    save(zoom(both, 5), DD, "proportions_dont.png")


def dd_objects():
    good = [prop("barrel"), prop("crate"), prop("sign"), rock(14, 11, seed=3, ramp=("INK", "S1", "S2", "S3")),
            prop("mushroom")]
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
            cp[x, y] = rgb("B1") if e == 0 else rgb("B2") if e == 1 else rgb("B3") if e == 2 else rgb("B4")
    from ebart import outline as ol
    pillow_crate = ol(ol(cr, "#000000"), "#000000")
    # 4 rock lit from the bottom-right (wrong light direction)
    pr = rock(14, 11, seed=3, ramp=("INK", "S1", "S2", "S3")).rotate(180)
    # 4 over-dithered, off-palette mushroom
    mush = prop("mushroom")
    mp = mush.load()
    for y in range(mush.height):
        for x in range(mush.width):
            if mp[x, y][3] and mp[x, y][:3] != rgb("INK")[:3]:
                mp[x, y] = (255, 40, 120, 255) if (x + y) % 2 else (90, 200, 255, 255)
    # 5 desaturated "realistic" sign without outline
    sign = prop("sign")
    sp = sign.load()
    for y in range(sign.height):
        for x in range(sign.width):
            r, g, b, a = sp[x, y]
            if a:
                if (r, g, b) == rgb("INK")[:3]:
                    sp[x, y] = (0, 0, 0, 0)
                else:
                    gray = int(0.3 * r + 0.59 * g + 0.11 * b)
                    sp[x, y] = (gray + 10, gray + 8, gray, 255)
    bad = [smooth, pillow_crate, sign, pr, mush]
    save(zoom(sheet(bad, gap=8, pad=6), 6), DD, "objects_dont.png")


def dd_detail():
    lay = ["............",
           "............",
           "...####.....",
           "...#######..",
           "......####..",
           "............",
           "............"]
    good = render_terrain(12, 7, lay, seed=11)
    paste(good, prop("flower_pink"), 30, 80); paste(good, prop("flower_yellow"), 160, 20)
    paste(good, bush(), 140, 76)
    for g in (good,):
        paste(g, shadow_ellipse(10, 4), 81, 64); paste(g, player("down"), 78, 43)
        paste(g, shadow_ellipse(10, 4), 112, 92); paste(g, chicken(0), 110, 80)
    save(zoom(good, 4), DD, "detail_do.png")
    bad = render_terrain(12, 7, lay, seed=11)
    rnd = random.Random(3)
    bp = bad.load()
    greens = [rgb(c) for c in ("G2", "G3", "G5", "G1")]
    for y in range(bad.height):
        for x in range(bad.width):
            if bp[x, y][:3] == rgb("G4")[:3] and rnd.random() < 0.38:
                bp[x, y] = rnd.choice(greens)
            elif bp[x, y][:3] == rgb("B4")[:3] and rnd.random() < 0.35:
                bp[x, y] = rnd.choice([rgb("B3"), rgb("B5"), rgb("B2")])
    for _ in range(26):
        paste(bad, prop(rnd.choice(["flower_pink", "flower_yellow"])), rnd.randrange(0, 185), rnd.randrange(0, 105))
    for _ in range(6):
        paste(bad, prop("mushroom"), rnd.randrange(0, 185), rnd.randrange(0, 105))
    for _ in range(5):
        paste(bad, small_rock(), rnd.randrange(0, 180), rnd.randrange(0, 100))
    paste(bad, bush(), 140, 76)
    paste(bad, shadow_ellipse(10, 4), 81, 64); paste(bad, player("down"), 78, 43)
    paste(bad, shadow_ellipse(10, 4), 112, 92); paste(bad, chicken(0), 110, 80)
    save(zoom(bad, 4), DD, "detail_dont.png")


def phone(screen, title=None):
    """Wrap a screen image in a simple landscape phone bezel."""
    pad = 26
    W, H = screen.width + pad * 2, screen.height + pad * 2
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    d.rounded_rectangle((0, 0, W - 1, H - 1), 46, fill=(30, 26, 38, 255))
    d.rounded_rectangle((6, 6, W - 7, H - 7), 40, outline=(70, 64, 84, 255), width=2)
    mask = Image.new("L", screen.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, screen.width - 1, screen.height - 1), 22, fill=255)
    out.paste(screen, (pad, pad), mask)
    d.rounded_rectangle((W - pad + 6, H // 2 - 40, W - pad + 12, H // 2 + 40), 3, fill=(55, 50, 66, 255))
    return out


def big_world():
    """A larger map for the zoomed-out phone example (mockup tiled with mirrored copies)."""
    m = mockup()
    W, H = m.width * 3, m.height * 2
    w = Image.new("RGBA", (W, H))
    for j in range(2):
        for i in range(3):
            tile = m if (i + j) % 2 == 0 else mirror(m)
            w.alpha_composite(tile, (i * m.width, j * m.height))
    return w


def hud(screen, scale):
    """Minimal HUD (energy bar + clock chip) drawn in screen space."""
    d = ImageDraw.Draw(screen)
    s = scale
    d.rounded_rectangle((12, 12, 12 + 70 * s, 12 + 12 * s), 4 * s, fill=(255, 250, 238, 235), outline=rgb("INK"), width=max(1, s))
    text(screen, (20, 12 + 2 * s), "Spring 3 · 9:20", max(9, 6 * s), "Bold")
    return screen


def dd_mobile():
    m = mockup()  # 384x216
    # DO: integer x2 in a 844x390pt phone screen -> 422x195 art px visible (~12 tiles tall)
    vis = m.crop((0, 10, 384, 205))
    scr = Image.new("RGBA", (844, 390), rgb("G4"))
    scr.alpha_composite(zoom(vis, 2), (38, 0))
    save(phone(hud(scr, 2)), DD, "mobile_do.png")
    # DON'T 1: zoomed out x1 -> 844x390 art px (~24 tiles tall), everything is a speck
    w = big_world()
    scr2 = w.crop((0, 0, 844, 390)).copy()
    save(phone(hud(scr2, 1)), DD, "mobile_dont_zoom.png")
    # DON'T 2: right zoom, but the player is camouflaged: green clothes, no ink outline,
    # low-contrast ground with heavy texture
    PK = dict(PLAYER_KEYS)
    PK.update({"t": "G3", "T": "G2", "u": "G4", "p": "G2", "P": "G1", "q": "G3", "k": "G2"})
    from actors import PLAYER_DOWN
    camo = grid(PLAYER_DOWN, PK)
    m2 = mockup(player_sprite=camo, player_xy=(200, 170))
    vis2 = m2.crop((0, 10, 384, 205))
    scr3 = Image.new("RGBA", (844, 390), rgb("G4"))
    scr3.alpha_composite(zoom(vis2, 2), (38, 0))
    save(phone(hud(scr3, 2)), DD, "mobile_dont_contrast.png")


def main():
    build_palette()
    build_scale_reference()
    build_style_tests()
    dd_density()
    dd_proportions()
    dd_objects()
    dd_detail()
    dd_mobile()
    print("ok")


if __name__ == "__main__":
    main()
