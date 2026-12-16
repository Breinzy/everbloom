"""The Moonlit Glade: a hidden clearing past the far trees above the Old Oak,
where the white stag lives. A still moon pool in a ring of six old standing
stones, each with a star carved on it; silver birches and blue pines all
round; moonblooms and star lilies growing wild; a moss bed, pressed flat,
where the stag sleeps; and a flat stone seat someone sat on long ago.

Only open on clear nights, once every friend at the ranch trusts her, so it
is painted in cool moonlit greens: the night tint over it is lighter than
elsewhere (stag.js), and its flowers, mushrooms and stones glow.

    build() -> ground, sprites, props, blockers, extra    (like bigwood)
    python3 tools/art/world/glade.py out.png      a preview with the props
"""
import math
import random
import sys

from PIL import Image

from pixel import render, check
from world import forest as F, shore as SH, crops as K
from world.paint import rgba, mix, shade, puffs

W, H = 260, 520
SW, SH_ = 130, 260
WALK_TOP, WALK_BOTTOM, WALK_SIDE = 96, H - 10, 14
AREAS = [["Silver Birches", "Silver Birches"], ["The Moon Pool", "The Moon Pool"]]

POOL = (130, 252, 44, 23)                   # centre, radii
RING = (130, 256, 82, 50)                   # the stones' ellipse: centre, radii
STONES = [(round(RING[0] + RING[2] * math.cos(math.radians(a))), round(RING[1] + RING[3] * math.sin(math.radians(a))))
          for a in (0, 60, 120, 180, 240, 300)]          # base centre of each, clockwise from the east
BED = (130, 132, 18, 7)                     # the moss bed he sleeps on
SEAT = (40, 392)                            # Hazel's stone seat: left x, base
STAND = (130, 318)                          # where she stands for the stones
PATH = [(130, 524), (128, 496), (133, 470), (127, 444), (132, 418), (128, 392), (131, 366), (129, 340)]
GAP = (116, 144)                            # the deer path into the dark at the top, where he comes from

GRASS = [(168, 214, 168), (132, 192, 152), (104, 166, 140), (80, 138, 122)]     # F.GRASS, moonlit
MOON = [(236, 246, 255), (178, 208, 242), (134, 172, 228), (104, 138, 206), (84, 110, 182), (68, 90, 160)]
BIRCH = [(214, 238, 196), (168, 212, 170), (124, 180, 150), (92, 146, 130)]
BIRCH_OUT = (48, 86, 84)
BIRCH_BARK = [(250, 250, 246), (220, 224, 232), (176, 180, 198)]
BIRCH_MARK = (64, 66, 84)
NIGHT_PINE = [(122, 178, 168), (82, 142, 146), (58, 108, 124), (42, 80, 100)]
NIGHT_PINE_OUT = (24, 48, 64)
DEEP = [(52, 92, 92), (40, 74, 80), (30, 58, 68), (22, 44, 56)]                  # the dark beyond

STONE_ROWS = check([
    ".....kkkk........",
    "...kkLLLLkkk.....",
    "..kLLLLLLLLLkk...",
    ".kLLmmLLLLLLLlk..",
    ".kLmmLLLcLLLLllk.",
    "kLLLLLcccccLLlsk.",
    "kLLLLLLcccLLllssk",
    "kLLLLLLcLcLLlsssk",
    "kmLLLLLLLLLllsssk",
    "kmmLLLLLLLllssmGk",
    "kGmmmLLLLllsmmGGk",
    ".kkkkkkkkkkkkkkk.",
], "star stone")
STONE_PAL = {"k": (52, 58, 84), "L": (206, 210, 226), "l": (176, 180, 204), "s": (142, 146, 176),
             "m": (112, 166, 128), "G": (78, 132, 108), "c": (118, 122, 160)}
LIT_PAL = {**STONE_PAL, "c": (255, 246, 184)}

SEAT_ROWS = check([
    "..kkkkkkkkkkkkkkkkkk..",
    ".kLLLLLLLLLLLLLLLLLLk.",
    "kLLLLLLLLLLLLLLLLLLllk",
    "kslllclcllcclcclllsssk",
    "kslllcccllccccclllsssk",
    "kslllclclllcccllllsssk",
    "ksllllllllllclllllsssk",
    "ksllllllllllllllllsssk",
    ".kssssssssssssssssssk.",
    "..kmk............kmk..",
    "..kGk............kGk..",
], "Hazel's seat")


def recolour(img, pairs):
    p = img.load()
    m = {tuple(a): tuple(b) for a, b in pairs}
    for y in range(img.height):
        for x in range(img.width):
            c = p[x, y][:3]
            if c in m:
                p[x, y] = m[c] + (p[x, y][3],)


def birch(seed, h=50):
    """A silver birch: a slender white trunk with dark marks, and a tall, airy
    crown of small pale leaf puffs."""
    rnd = random.Random(seed)
    cw = 26
    circles = []
    for cx, cy, r in [(9, 12, 6), (17, 9, 6), (13, 4, 5), (6, 20, 6), (20, 18, 6), (13, 15, 7), (9, 27, 5), (18, 26, 5)]:
        circles.append((cx + rnd.uniform(-1, 1), cy + rnd.uniform(-1, 1), r + rnd.uniform(-.4, .4)))
    crown, _ = puffs(circles, BIRCH, BIRCH_OUT, seed=seed, ticks=.08)
    img = Image.new("RGBA", (max(cw, crown.width), h), (0, 0, 0, 0))
    tx = img.width // 2 - 2
    top = crown.height - 8
    for y in range(top, h):
        flare = 1 if y >= h - 2 else 0
        for x in range(tx - flare, tx + 4 + flare):
            f = (x - tx + flare) / (3 + 2 * flare)
            img.putpixel((x, y), rgba(BIRCH_BARK[0] if f < .4 else BIRCH_BARK[1] if f < .8 else BIRCH_BARK[2]))
        img.putpixel((tx - 1 - flare, y), rgba(BIRCH_OUT))
        img.putpixel((tx + 4 + flare, y), rgba(BIRCH_OUT))
    for y in range(top + 2, h - 2, 4):                # the dark marks a birch has
        x = tx + rnd.choice((0, 1, 2))
        img.putpixel((x, y), rgba(BIRCH_MARK))
        if rnd.random() < .6:
            img.putpixel((x + 1, y), rgba(BIRCH_MARK))
    for x in range(tx - 2, tx + 6):
        if img.getpixel((x, h - 1))[3]:
            img.putpixel((x, h - 1), rgba(BIRCH_OUT))
    img.alpha_composite(crown, (img.width // 2 - crown.width // 2, 0))
    return img


def bloom_clump(seed, kind):
    """A few grown moonblooms or star lilies, growing wild."""
    rnd = random.Random(seed)
    plant = K.stage(kind, 3)
    img = Image.new("RGBA", (26, 18), (0, 0, 0, 0))
    for dx, dy in [(0, 3), (11, 4), (6, 0)][: rnd.choice((2, 3))]:
        img.alpha_composite(plant, (dx, img.height - plant.height - (3 - dy) + 0))
    return img.crop(img.getbbox())


def build():
    rnd = random.Random(77)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    F.flowers(ground, rnd, (14, 100, W - 14, H - 10), 60)
    recolour(ground, zip(F.GRASS, GRASS))
    # stepping stones up from the wood, sunk in the moss
    for i, (x, y) in enumerate(PATH[1:]):
        for (ox, oy, rx, ry) in ((-5, 0, 5, 3), (5, 4, 4, 2.6)) if i % 2 else ((4, 0, 5, 3), (-6, 5, 4, 2.6)):
            for yy in range(int(y + oy - ry - 1), int(y + oy + ry + 2)):
                for xx in range(int(x + ox - rx - 1), int(x + ox + rx + 2)):
                    d = ((xx + .5 - x - ox) / rx) ** 2 + ((yy + .5 - y - oy) / ry) ** 2
                    if d <= 1:
                        top = (yy + .5 - y - oy) / ry < -.2
                        F.px(ground, xx, yy, STONE_PAL["L"] if top else STONE_PAL["l"])
                    elif d <= 1.5 and yy > y + oy:
                        F.px(ground, xx, yy, GRASS[3])
    # the moss bed, pressed flat, and his hoofprints round it
    bx, by, brx, bry = BED
    for y in range(by - bry - 2, by + bry + 3):
        for x in range(bx - brx - 2, bx + brx + 3):
            d = ((x + .5 - bx) / brx) ** 2 + ((y + .5 - by) / bry) ** 2
            if d <= .55:
                F.px(ground, x, y, (150, 196, 120) if (x * 3 + y * 5) % 7 else (176, 214, 136))
            elif d <= 1:
                F.px(ground, x, y, (118, 170, 112) if (x + y) % 3 else (96, 148, 104))
            elif d <= 1.3 and (x + y) % 2:
                F.px(ground, x, y, GRASS[3])
    for x, y in ((112, 150), (118, 160), (142, 152), (147, 162), (126, 176), (134, 186)):
        SH.hoofprint(ground, x, y, (78, 124, 110))
    # the moon pool, with the moon in it
    inside = SH.wobbly(*POOL, a=.04, b=.03, seed=5)
    pool = SH.water(ground, inside, pal=MOON, bank=(70, 96, 104), grass=GRASS, bands=(3, 8, 15), seed=9)
    mx, my = POOL[0] + 8, POOL[1] - 4
    for y in range(my - 6, my + 7):
        for x in range(mx - 6, mx + 7):
            d = math.hypot(x + .5 - mx, (y + .5 - my) * 1.15)
            if (x, y) in pool and d <= 5.6:
                F.px(ground, x, y, (255, 252, 230) if d < 4.2 else (232, 236, 214))
    frnd = random.Random(8)
    for k in range(46):
        a = frnd.uniform(0, math.tau)
        for cx, cy, rx, ry in ((POOL[0], POOL[1], POOL[2] + 7, POOL[3] + 6),) if k < 30 else ((bx, by, brx + 6, bry + 5),):
            x, y = round(cx + math.cos(a) * rx * frnd.uniform(1, 1.25)), round(cy + math.sin(a) * ry * frnd.uniform(1, 1.3))
            if (x, y) in pool:
                continue
            for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
                F.px(ground, x + dx, y + dy, (250, 252, 255))
            F.px(ground, x, y, (255, 232, 140))
    for x0, y0, n in ((mx - 12, my + 8, 6), (mx - 4, my + 11, 9), (mx + 6, my + 8, 4)):
        for x in range(x0, x0 + n):
            if (x, y0) in pool:
                F.px(ground, x, y0, MOON[0])
    # the dark all round: pines along the top, with his path going on into them; the sides
    for y in range(0, 70):
        for x in range(W):
            if GAP[0] + 3 <= x <= GAP[1] - 3 and y >= 20:
                k = y / 70
                ground.putpixel((x, y), rgba(mix(DEEP[3], GRASS[2], k * k * .8)))
                continue
            ground.putpixel((x, y), rgba(DEEP[3] if y < 34 else DEEP[2]))
    for i, x in enumerate(range(-12, W + 20, 17)):
        if GAP[0] - 2 < x < GAP[1] + 2:
            continue
        t = SH.pine(1600 + i, 40 + (i * 7) % 12, ramp=DEEP, out=(16, 30, 40))
        ground.alpha_composite(t, (x - t.width // 2, 36 - t.height + (i % 3) * 5))
    for i, x in enumerate(range(-6, W + 20, 23)):
        if GAP[0] - 6 < x < GAP[1] + 6:
            continue
        t = SH.pine(1640 + i, 46 + (i * 5) % 10, ramp=NIGHT_PINE, out=NIGHT_PINE_OUT)
        ground.alpha_composite(t, (x - t.width // 2, 78 - t.height + (i % 2) * 6))
    for y in range(H):
        for x in list(range(0, 6)) + list(range(W - 6, W)):
            if not (GAP[0] <= x <= GAP[1]):
                ground.putpixel((x, y), rgba(DEEP[2]))
    for y in range(H - 6, H):
        for x in range(W):
            if not (PATH[0][0] - 14 <= x <= PATH[0][0] + 14):
                ground.putpixel((x, y), rgba(DEEP[2]))

    sprites, props, blockers = {}, [], []

    def prop(name, img, x, y, base=None, wind=None, fade=False, glow=None):
        sprites[name] = img
        p = {"sprite": name, "x": x, "y": y, "base": base if base is not None else y + img.height - 1}
        if wind:
            p["wind"] = list(wind)
        if fade:
            p["fade"] = True
        if glow:
            p["glow"] = glow
        props.append(p)
        return p

    # the six star stones; their lit faces are in the atlas for the game to show
    stone, lit = render(STONE_ROWS, STONE_PAL), render(STONE_ROWS, LIT_PAL)
    sprites["stone_lit"] = lit
    for i, (x, y) in enumerate(STONES):
        shade(ground, (x - 7, y - 2, x + 7, y + 2), (.7, .74, .82))
        prop(f"stone{i}", stone, x - stone.width // 2, y - stone.height + 1, y)
        blockers.append(("ellipse", x, y - 1, 5, 2))
    # Hazel's seat by the birches
    seat = render(SEAT_ROWS, {**STONE_PAL, "c": (110, 112, 150)})
    sx, sb = SEAT
    shade(ground, (sx - 1, sb - 2, sx + seat.width + 1, sb + 2), (.72, .76, .84))
    prop("seat", seat, sx, sb - seat.height + 1, sb)
    blockers.append(("rect", sx + 1, sb - 3, sx + seat.width - 2, sb - 1))
    # silver birches and blue pines round the edge
    trees = [(1, 18, 150, "birch"), (2, 36, 214, "birch"), (3, 14, 286, "pine"), (4, 30, 346, "birch"),
             (5, 16, 432, "birch"), (6, 38, 488, "pine"), (7, 242, 148, "birch"), (8, 224, 206, "pine"),
             (9, 246, 300, "birch"), (10, 228, 362, "birch"), (11, 244, 440, "pine"), (12, 222, 500, "birch"),
             (13, 74, 112, "birch"), (14, 188, 108, "birch"), (15, 92, 472, "birch"), (16, 172, 456, "pine"),
             (17, 58, 132, "pine"), (18, 204, 130, "pine")]
    for seed, x, base, kind in trees:
        if kind == "birch":
            t = birch(1700 + seed, 46 + (seed * 5) % 12)
        else:
            t = SH.pine(1700 + seed, 44 + (seed * 7) % 14, ramp=NIGHT_PINE, out=NIGHT_PINE_OUT)
        shade(ground, (x - 10, base - 3, x + 10, base + 3), (.74, .78, .86))
        prop(f"tree{seed}", t, x - t.width // 2, base - t.height + 1, base, wind=(t.height - 12, .7, 4.2), fade=True)
        blockers.append(("ellipse", x, base - 1, 4 if kind == "birch" else 6, 2))
    # moonblooms and star lilies growing wild, glowing after dark
    blooms = [(104, 230, "moonbloom"), (166, 230, "starlily"), (84, 270, "starlily"), (178, 276, "moonbloom"),
              (60, 236, "moonbloom"), (198, 244, "starlily"), (104, 140, "moonbloom"), (158, 142, "starlily"),
              (54, 330, "starlily"), (206, 340, "moonbloom"), (70, 420, "moonbloom"), (190, 410, "starlily"),
              (150, 380, "moonbloom"), (104, 360, "starlily"), (40, 300, "moonbloom"), (222, 290, "starlily"),
              (120, 438, "starlily"), (158, 486, "moonbloom"), (62, 494, "starlily"), (214, 430, "moonbloom")]
    for i, (x, y, kind) in enumerate(blooms):
        c = bloom_clump(1800 + i, kind)
        col = [190, 214, 255] if kind == "moonbloom" else [255, 220, 236]
        prop(f"{kind}{i % 3}", c, x - c.width // 2, y - c.height + 1, y, wind=(c.height - 2, .6, 2.6),
             glow=[[x, y - 9, 14, .22]])
        sprites[f"{kind}{i % 3}"] = c
    for i, (x, y) in enumerate(((44, 176), (214, 404), (80, 450))):
        m = F.mushroom_cluster(1900 + i, "blue")
        prop(f"shrooms{i}", m, x - m.width // 2, y - m.height + 1, y, glow=[[x, y - 5, 12, .25]])
    st = F.stump(1990, 18)
    for sx_, sb_ in ((196, 384),):
        shade(ground, (sx_ - 11, sb_ - 3, sx_ + 11, sb_ + 2), (.74, .78, .86))
        prop("stump", st, sx_ - st.width // 2, sb_ - st.height + 1, sb_)
        blockers.append(("ellipse", sx_, sb_ - 2, 8, 3))
    fern = render(F.FERN, {"g": BIRCH[2], "G": BIRCH[3]})
    for x, y in ((48, 280), (212, 300), (60, 380), (196, 470), (36, 446), (222, 254), (106, 128), (156, 130),
                 (184, 396), (88, 404), (140, 420)):
        prop("fern", fern, x - fern.width // 2, y - fern.height + 1, y, wind=(fern.height - 1, .8, 2.3))
    for i, (x, y) in enumerate(((80, 316), (182, 322), (40, 470), (220, 476))):
        g = F.tall_grass(1950 + i)
        recolour(g, zip(F.GRASS, GRASS))
        prop(f"grass{i}", g, x - g.width // 2, y - g.height + 1, y, wind=(g.height - 1, 1.0, 2.1))

    extra = {"pool": pool}
    return ground, sprites, props, blockers, extra


def compose(ground, sprites, props):
    img = ground.copy()
    for p in sorted(props, key=lambda p: p["base"]):
        img.alpha_composite(sprites[p["sprite"]], (p["x"], p["y"]))
    return img


if __name__ == "__main__":
    from pixel import zoom
    g, s, p, b, e = build()
    out = compose(g, s, p)
    if "--night" in sys.argv:
        night = Image.new("RGBA", out.size, (150, 162, 214, 255))
        from PIL import ImageChops
        out = ImageChops.multiply(out, night)
    zoom(out, 2).save(sys.argv[1])
