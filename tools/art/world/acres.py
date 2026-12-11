"""Draft: the ranch, grown. The same farmhouse, garden, bee meadow and barn
on top, and below them the sanctuary as six habitat lots along the road
south, each a home for friends who like the same things. On day one only
the Woodland Glade (the fox's home) and the lily pond are there; the other
lots are wild, overgrown land with a little stake, cleared and built as
their first friend is on the way. Three screens wide, three tall
(585 x 1266). The ranch arch moves down to the real front gate.

    build() -> ground, sprites, props, blockers, extra    (like homestead)

python3 -m world.acres [out.png]   renders the whole map
"""
import math
import random

from PIL import Image

from pixel import check, render
from world import forest as F, crops as K, sanctuary as S, ranch as R, shore as SH, paint
from world import homestead as HS
from world.paint import rgba, shade

W, H = 585, 1266
ROAD_X = 294
NORTH = HS.NORTH
SOUTH = [(ROAD_X, 250), (292, 330), (296, 410), (291, 520), (297, 640), (292, 760), (296, 880), (291, 1000),
         (296, 1110), (ROAD_X, 1190), (ROAD_X, H + 6)]
WEST, EAST = HS.WEST, HS.EAST

# lots: x0, y0, x1, y1. The glade and the pond are there on day one.
LOTS = {
    "garden": (184, 256, 272, 384),      # where the garden grows into
    "glade": (14, 452, 266, 730),
    "pond": (330, 380, 578, 700),
    "dogs": (14, 768, 266, 1000),
    "spare": (324, 740, 578, 1000),
    "glass": (14, 1034, 244, 1206),
    "frost": (346, 1034, 578, 1206),
}
WILD = ["garden", "dogs", "spare", "glass", "frost"]

SANCT_SIGN = (232, 414)
ARCH = (ROAD_X - 46, 1108)
BRAMBLE_Y = 1204
SIGN_S = (336, 1196)
POND = (476, 520, 54, 32)
# the glade: each home's top left
DEN, BASKET = (38, 478), (51, 509)
HUTCH = (176, 468)
HEDGEHOG = (34, 640)
OWL = (206, 560)
PANDA = (110, 590)
STAG_RING = (84, 690)

TREES = [  # seed, x, base, kind
    (801, 236, 120, "pink"), (802, 392, 116, "lilac"), (815, 24, 150, "green"),
    # round the glade
    (803, 128, 530, "green"), (805, 22, 598, "lilac"), (806, 250, 664, "pink"), (811, 168, 716, "green"),
    (807, 20, 720, "green"),
    # between the lots and along the road
    (804, 566, 372, "pink"), (808, 318, 742, "lilac"), (809, 576, 732, "green"), (810, 262, 1022, "pink"),
    (812, 26, 1024, "green"), (813, 566, 1024, "lilac"), (814, 330, 1024, "green"),
]



def forest_edges(img):
    """Dark forest along the top (open for the road north), trees down both
    sides, and along the bottom, open for the road south."""
    for y in range(0, 48):
        for x in range(W):
            img.putpixel((x, y), rgba(F.DEEP[3] if y < 30 else F.DEEP[2]))
    for i, x in enumerate(range(-24, W + 20, 30)):
        t = F.tree(900 + i, ramp=F.DEEP, out=(20, 40, 38))
        img.alpha_composite(t, (x - t.width // 2, -30 + (i % 2) * 7))
    for i, x in enumerate(range(-10, W + 20, 36)):
        if 270 < x < 334:
            continue
        t = F.tree(930 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, -14 + (i % 3) * 4))
    for y in range(H):
        for x in list(range(0, 6)) + list(range(W - 6, W)):
            img.putpixel((x, y), rgba(F.DEEP[2]))
    for i, y in enumerate(range(70, H + 30, 34)):
        for k, x in enumerate((-14, W + 14)):
            t = F.tree(960 + i * 2 + k, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
            img.alpha_composite(t, (x - t.width // 2, y - t.height))
    for i, x in enumerate(range(-10, W + 20, 30)):
        if ROAD_X - 30 < x < ROAD_X + 30:
            continue
        t = F.tree(990 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, H + 10 - t.height + (i % 2) * 4))


def rough(img, box, seed):
    """The ground of a wild lot: long, darker grass, ragged at its edge."""
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    for y in range(y0, y1):
        for x in range(x0, x1):
            e = min(x - x0, x1 - 1 - x, y - y0, y1 - 1 - y)
            if e < 3 and rnd.random() < (3 - e) / 3.5:
                continue
            k = (x * 7 + y * 13 + (x // 3) * (y // 2)) % 11
            img.putpixel((x, y), rgba(F.GRASS[3] if k in (0, 5) else F.GRASS[2]))


LOT_SIGN = check([
    ".kkkkkkkkkkkkk.",
    "kWWWWWWWWWWWWWk",
    "kWWWWpWWWpWWWWk",
    "kWWpWWWWWWWpWWk",
    "kWWWWWpppWWWWWk",
    "kWWWWpppppWWWWk",
    "kWWWWWpppWWWWWk",
    "kwwwwwwwwwwwwwk",
    ".kkkkkkkkkkkkk.",
    "......kWk......",
    "......kwk......",
    "......kWk......",
    "......kwk......",
    "......kkk......",
], "lot sign")
LOT_SIGN_PAL = {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.WOOD[1], "p": (232, 120, 164)}
POST = check([".k.", "kWk", "kwk", "kWk", "kwk", "kWk", "kwk", "kkk"], "rope post")
ROPE, ROPE_DARK = (250, 232, 200), (196, 160, 128)


def rope_run(pts):
    """Posts at pts (x, y feet, relative), a sagging rope between their tops.
    Returns an image with its top left at (min x - 2, min y - 12)."""
    xs, ys = [x for x, _ in pts], [y for _, y in pts]
    ox, oy = min(xs) - 2, min(ys) - 12
    img = Image.new("RGBA", (max(xs) - ox + 3, max(ys) - oy + 1), (0, 0, 0, 0))
    post = render(POST, {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.BARK[1]})
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(abs(bx - ax), abs(by - ay))
        for i in range(n + 1):
            t = i / n
            x = round(ax + (bx - ax) * t) - ox
            sag = 4 * t * (1 - t) * (2.5 if ay == by else .8)
            y = round(ay + (by - ay) * t - 7 + sag) - oy
            img.putpixel((x, y), rgba(ROPE))
            if img.getpixel((x, y + 1))[3] == 0:
                img.putpixel((x, y + 1), rgba(ROPE_DARK))
    for x, y in pts:
        img.alpha_composite(post, (x - ox - 1, y - oy - post.height + 1))
    return img, (ox, oy)


def weeds(seed, w=13, h=11):
    """A clump of long, light grass gone to seed: blades leaning out from a
    dark foot, a few seed heads. Shows up on the darker grass of a wild lot."""
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    mid = (w - 1) / 2
    for i in range(w):
        x = rnd.uniform(1, w - 2)
        hgt = rnd.randint(h // 2, h - 1)
        lean = (x - mid) / mid * rnd.uniform(.6, 1.6)
        c = F.GRASS[1] if i % 3 else F.GRASS[0]
        for k in range(hgt):
            xx = round(x + lean * k / hgt * 2.2)
            if 0 <= xx < w:
                img.putpixel((xx, h - 1 - k), rgba(F.GRASS[3] if k < 2 else c))
        if rnd.random() < .35:
            xx = round(x + lean * 2.2)
            if 0 <= xx < w and h - 1 - hgt >= 0:
                img.putpixel((xx, h - 1 - hgt), rgba((236, 222, 160)))
    return img


def debris(box, seed):
    """What grows on land nobody has tended: clumps of tall grass, weeds in
    flower, a bush or two, stones, a stump, a bramble. [(img, x, y, wind)]"""
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    pts = []
    for _ in range(600):
        x, y = rnd.uniform(x0 + 4, x1 - 16), rnd.uniform(y0 + 10, y1 - 10)
        if all((x - a) ** 2 + ((y - b) * 1.3) ** 2 > 15 ** 2 for a, b in pts):
            pts.append((x, y))
    out = []
    big = 0
    for i, (x, y) in enumerate(sorted(pts, key=lambda p: p[1])):
        r = rnd.random()
        if r < .42:
            img, wind = weeds(seed * 31 + i, w=rnd.choice((11, 13, 15)), h=rnd.choice((9, 11, 13))), True
        elif r < .56:
            img, wind = F.flower_patch(seed * 17 + i, w=11, n=4, kinds=[((255, 255, 255), (232, 228, 240)), ((255, 220, 110), (236, 170, 60))]), True
        elif r < .66:
            img, wind = render(F.FERN, F.FERN_PAL), True
        elif r < .74:
            img, wind = render(F.STONE_ROWS, F.STONE_PAL), False
        elif r < .82 and big < 3:
            img, wind = F.bush(seed * 7 + i, size=rnd.choice((.6, .7))), False
            big += 1
        elif r < .88 and big < 3:
            img, wind = F.stump(seed + i, w=16), False
            big += 1
        elif r < .93 and big < 3:
            img, wind = F.bramble(seed + i), False
            big += 1
        else:
            img, wind = weeds(seed * 29 + i, w=9, h=9), True
        out.append((img, round(x), round(y) - img.height, wind))
    for k in range(1 + (x1 - x0) * (y1 - y0) // 30000):   # a sapling or two that seeded itself
        x, y = rnd.uniform(x0 + 20, x1 - 30), rnd.uniform(y0 + 40, y1 - 20)
        t = F.round_tree(seed * 3 + k, r=rnd.choice((7, 8)), trunk_h=10)
        out.append((t, round(x), round(y) - t.height, False))
    return out


def stone_ring(img, cx, cy, n=9, rx=16, ry=7):
    """A ring of small grey stones in the grass: where the stag appears."""
    for i in range(n):
        a = i / n * math.tau
        x, y = round(cx + math.cos(a) * rx), round(cy + math.sin(a) * ry)
        for dx, dy, c in ((0, 0, F.STONE[1]), (1, 0, F.STONE[2]), (-1, 0, F.STONE[0]), (0, -1, F.STONE[0]),
                          (0, 1, F.STONE[3]), (1, 1, F.STONE[3])):
            img.putpixel((x + dx, y + dy), rgba(c))


def build(wild=True):
    rnd = random.Random(31)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    for c in range(3):
        for r in range(3):
            F.flowers(ground, rnd, (c * 195 + 6, 60 + r * 400, (c + 1) * 195 - 6, min(H - 20, (r + 1) * 400 + 60)), 40)
    F.flowers(ground, rnd, (312, 70, 404, 236), 80)                  # the bee meadow
    F.flowers(ground, rnd, LOTS["glade"], 40)                        # and the glade
    worn(ground, HS.BARN_DOOR[0], HS.BARN_DOOR[1] + 12, 34, 12, seed=2)
    worn(ground, HS.TROUGH[0] + 14, HS.TROUGH[1] + 16, 22, 8, seed=3)
    worn(ground, HS.PAD[0] + 8, (HS.PAD_GATE[0] + HS.PAD_GATE[1]) / 2, 14, 15, seed=4)
    glade_path = [(ROAD_X - 4, 470), (246, 488), (180, 512), (110, 530), (76, 524)]
    glade_loop = [(180, 512), (176, 580), (150, 640), (100, 660), (70, 640)]
    stubs = {"dogs": [(ROAD_X - 2, 860), (250, 866), (230, 868)], "frost": [(ROAD_X + 2, 850), (330, 846), (344, 846)],
             "glass": [(ROAD_X - 2, 1080), (262, 1090), (248, 1094)], "spare": [(ROAD_X + 2, 1076), (334, 1084), (350, 1086)]}
    for pts, wd in [(NORTH, 14), (SOUTH, 14), (WEST, 12), (EAST, 11), (glade_path, 9), (glade_loop, 8)] + \
                   [(p, 8) for p in stubs.values()]:
        F.path(ground, rnd, pts, wd, box=F.path_box(pts, wd))
    for x, y in ((470, 250), (480, 262), (464, 276), (476, 290), (540, 250), (530, 266), (452, 312), (440, 326)):
        SH.hoofprint(ground, x, y, F.DIRT[3])
    x0, y0, x1, y1 = HS.FIELD
    for x in range(HS.GATE[0] + 4, HS.GATE[1] - 3):
        for y in range(y0 - 14, y0 + 16):
            if ((x - (HS.GATE[0] + HS.GATE[1]) / 2) / 11) ** 2 + ((y - y0 - 2) / 16) ** 2 <= 1:
                ground.putpixel((x, y), rgba(F.DIRT[1] if (x + y) % 5 else F.DIRT[2]))
    flagstones(ground, HS.CAULDRON[0] - 8, HS.CAULDRON[1] + 8, 38, 18)
    pond = F.pond(ground, *POND)
    px, py = POND[:2]
    for i, (dx, dy, fl) in enumerate(((-30, -10, False), (0, 8, True), (24, -14, False), (-14, 16, False), (18, 16, True))):
        ground.alpha_composite(F.lily_pad(fl, flip=i % 2 == 1), (px + dx, py + dy))
    stone_ring(ground, *STAG_RING)
    if wild:
        for i, name in enumerate(WILD):
            rough(ground, LOTS[name], 70 + i)
    forest_edges(ground)

    sprites, props, blockers = {}, [], []

    def prop(name, img, x, y, base=None, wind=None, fade=False):
        if name not in sprites:
            sprites[name] = img
        p = {"sprite": name, "x": x, "y": y, "base": base if base is not None else y + img.height - 1}
        if wind:
            p["wind"] = list(wind)
        if fade:
            p["fade"] = True
        props.append(p)
        return p

    # ---- the top half, as it is today
    hx, hy = HS.HOUSE
    shade(ground, (hx + 6, HS.GROUND_Y - 4, hx + 146, HS.GROUND_Y + 3), (.84, .86, .9))
    p = prop("house", R.ranch_house(False).img, hx, hy, HS.GROUND_Y)
    p["night"], p["glow"] = "house_glow", HS.HOUSE_GLOW
    sprites["house_glow"] = R.ranch_house(True).img
    blockers.append(("rect", hx + 6, hy + 28, hx + 146, HS.GROUND_Y - 1))
    for x in (hx - 14, hx + 128):
        prop(f"cflowers{x}", F.flower_patch(x, w=17, n=7), x, HS.GROUND_Y - 8, wind=(7, .6, 2.2))
    wp = R.woodpile()
    shade(ground, (hx - 32, HS.GROUND_Y - 6, hx - 2, HS.GROUND_Y))
    prop("woodpile", wp, hx - 34, HS.GROUND_Y - wp.height - 2)
    blockers.append(("rect", hx - 33, HS.GROUND_Y - 9, hx - 6, HS.GROUND_Y - 3))

    fx0, fy0, fx1, fy1 = HS.FIELD
    prop("fence_l", F.picket_fence((HS.GATE[0] - fx0) // 7), fx0, fy0)
    prop("fence_r", F.picket_fence((fx1 - HS.GATE[1]) // 7 + 1), HS.GATE[1], fy0)
    gp = HS.gate_post()
    for gx in (HS.GATE[0] - 3, HS.GATE[1] - 4):
        prop("gatepost", gp, gx, fy0 - 6)
        blockers.append(("rect", gx + 1, fy0 + 8, gx + 5, fy0 + 11))
    blockers.append(("rect", fx0, fy0 + 8, HS.GATE[0] - 1, fy0 + 11))
    blockers.append(("rect", HS.GATE[1] + 1, fy0 + 8, fx1 + 4, fy0 + 11))
    sf = HS.side_fence((fy1 - fy0 - 12) // 6)
    for sx in (fx0 - 2, fx1 + 1):
        prop("fence_side", sf, sx, fy0 + 6, fy0 + 6 + sf.height - 1)
        blockers.append(("rect", sx, fy0 + 8, sx + 4, fy0 + 6 + sf.height - 1))
    prop("fence_b", F.picket_fence((fx1 - fx0) // 7 + 1), fx0, fy1 - 11)
    blockers.append(("rect", fx0, fy1 - 3, fx1 + 4, fy1))
    for x, y in HS.BEDS:
        blockers.append(("rect", x + 2, y + 3, x + K.PW - 3, y + K.PH - 2))
    for wet in (False, True):
        for i in range(3):
            sprites[f"bed_{'wet' if wet else 'dry'}{i}"] = K.bed(wet, seed=40 + i)
    sprites["bed_wild"] = K.wild_bed(3)
    for crop in K.CROPS:
        for n_ in range(5):
            sprites[f"{crop}{n_}"] = K.stage(crop, n_)
    sprites["cloud"] = HS.cloud()

    kx, ky = HS.CAULDRON
    caul = render(S.CAULDRON, S.CAULDRON_PAL)
    shade(ground, (kx - 2, ky + 14, kx + caul.width + 2, ky + 20), (.8, .82, .88))
    prop("cauldron", caul, kx, ky)
    blockers.append(("ellipse", kx + caul.width // 2, ky + caul.height - 2, caul.width // 2, 3))
    prop("shrooms_c", F.mushroom_cluster(5, "pink"), kx + 24, ky + 10)
    tx, ty = HS.TANK
    tank = HS.aquarium()
    shade(ground, (tx - 1, ty + tank.height - 5, tx + tank.width + 1, ty + tank.height + 1), (.8, .82, .88))
    prop("tank_home", tank, tx, ty)
    blockers.append(("rect", tx + 2, ty + tank.height - 5, tx + tank.width - 3, ty + tank.height - 2))
    bx, by = HS.PET_BED
    sprites["petbed"] = render(S.BED, S.BED_PAL)
    props.append({"sprite": "petbed", "x": bx, "y": by, "base": by - 40})

    hv = F.hive_stand()
    hx_, hb = HS.HIVE
    shade(ground, (hx_ - 12, hb - 3, hx_ + 12, hb + 2))
    prop("hive", hv, hx_ - hv.width // 2, hb - hv.height + 1, hb)
    blockers.append(("ellipse", hx_, hb - 2, 9, 3))
    bush = F.bush(66, berries=6)
    bx, by = HS.BERRY
    shade(ground, (bx, by + bush.height - 5, bx + bush.width, by + bush.height + 2))
    prop("berrybush", bush, bx, by)
    sprites["berrybush_bare"] = F.bush(66, berries=0)
    blockers.append(("ellipse", bx + bush.width // 2, by + bush.height - 5, bush.width // 2, 4))

    bx, by = HS.BARN
    shade(ground, (bx + 12, HS.BARN_Y - 3, bx + 120, HS.BARN_Y + 3), (.84, .86, .9))
    prop("barn", R.barn().img, bx, by, HS.BARN_Y)
    blockers.append(("rect", bx + 14, 60, bx + 117, HS.BARN_Y - 1))
    p0, ptop, p1, pbot = HS.PAD
    corner_l, corner_r = bx + 16, bx + 115
    prop("rail_tl", R.rail_fence(corner_l - p0), p0, ptop - 10, ptop + 6)
    prop("rail_tr", R.rail_fence(p1 + 5 - corner_r), corner_r, ptop - 10, ptop + 6)
    blockers.append(("rect", p0, ptop + 1, corner_l, ptop + 6))
    blockers.append(("rect", corner_r, ptop + 1, p1 + 5, ptop + 6))
    for name, a, b in (("rail_l0", ptop - 4, HS.PAD_GATE[0]), ("rail_l1", HS.PAD_GATE[1], pbot)):
        prop(name, R.rail_side(b - a), p0 - 1, a, b)
        blockers.append(("rect", p0, a + 6, p0 + 4, b))
    prop("rail_r", R.rail_side(pbot - ptop + 4), p1, ptop - 4, pbot)
    blockers.append(("rect", p1 + 1, ptop + 2, p1 + 5, pbot))
    prop("rail_b", R.rail_fence(p1 + 6 - p0), p0, pbot - 16, pbot)
    blockers.append(("rect", p0, pbot - 5, p1 + 5, pbot))
    hs = R.hay_stack()
    shade(ground, (HS.HAY[0] + 1, HS.HAY[1] + hs.height - 3, HS.HAY[0] + hs.width - 2, HS.HAY[1] + hs.height + 1))
    prop("haystack", hs, *HS.HAY)
    tr = R.trough()
    prop("trough", tr, *HS.TROUGH)
    sh_ = R.fawn_shelter()
    shade(ground, (HS.SHELTER[0] + 2, HS.SHELTER[1] + sh_.height - 2, HS.SHELTER[0] + sh_.width - 2, HS.SHELTER[1] + sh_.height + 2))
    prop("shelter", sh_, *HS.SHELTER)
    prop("bale", R.hay_bale(), 534, 218)
    for x in range(404, 560, 16):
        f = F.tall_flowers(260 + x)
        prop(f"sun{x}", f, x + (x * 7) % 5 - 2, HS.PAD[3] + 3 + (x * 13) % 4, wind=(f.height - 1, 1.1, 2.1))

    # ---- the sanctuary
    ss = R.sanctuary_sign().img
    prop("sanct_sign", ss, *SANCT_SIGN)

    def home(name, img, at):
        x, y = at
        shade(ground, (x + 2, y + img.height - 3, x + img.width - 2, y + img.height + 2))
        prop(name, img, x, y)
    home("den", R.fox_den(), DEN)
    basket = render(S.BASKET, S.BASKET_PAL)
    sprites["basket"] = basket
    prop("basket", basket, *BASKET)
    home("hedgehog_house", R.hedgehog_house(), HEDGEHOG)
    home("hutch", R.hutch(), HUTCH)
    home("owlbox", R.owl_box(), OWL)
    home("perch", R.panda_perch(), PANDA)
    for i, (x, y) in enumerate(((98, 470), (150, 548), (60, 610), (232, 620), (128, 700))):
        prop(f"shrooms_g{i}", F.mushroom_cluster(20 + i, ("pink", "blue", "red")[i % 3]), x, y)

    # the lily pond: reeds, a bench, a willow
    for i, (dx, dy) in enumerate(((-46, -12), (-36, -24), (30, -28), (-48, 12), (10, -32))):
        r = F.reeds(80 + i, 13, 20)
        prop(f"reeds{i}", r, px + dx, py + dy - r.height + 1, py + dy, wind=(r.height - 3, 1.3, 2.7))
    bench = render(HS.BENCH, {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.BARK[1]})
    prop("bench", bench, px - 30, py + 40)
    wl = SH.willow(21)
    wx, wb = 556, 540
    shade(ground, (wx - 18, wb - 4, wx + 18, wb + 3))
    prop("willow", wl, wx - wl.width // 2, wb - wl.height + 1, wb, wind=(wl.height - 14, 1.2, 3.4), fade=True)

    # the wild lots: roped off, overgrown, a sign at the front
    sign = render(LOT_SIGN, LOT_SIGN_PAL)
    for i, name in enumerate(WILD if wild else []):
        x0, y0, x1, y1 = LOTS[name]
        k = 0
        for img, x, y, wind in debris((x0, y0, x1, y1), 120 + i * 7):
            k += 1
            prop(f"wild_{name}{k}", img, x, y, wind=(img.height - 1, 1.0, 1.9) if wind else None)
        n = max(2, round((x1 - x0) / 24))
        xs = [round(x0 + (x1 - x0) * j / n) for j in range(n + 1)]
        m = max(2, round((y1 - y0) / 26))
        ys = [round(y0 + (y1 - y0) * j / m) for j in range(m + 1)]
        for tag, pts, base in (("t", [(x, y0) for x in xs], y0), ("b", [(x, y1) for x in xs], y1),
                               ("l", [(x0, y) for y in ys], y1), ("r", [(x1, y) for y in ys], y1)):
            img, (ox, oy) = rope_run(pts)
            prop(f"rope_{name}{tag}", img, ox, oy, base - (tag in "lr"))
        blockers.append(("rect", x0, y0, x1, y1))
        road_side = x1 < ROAD_X
        sx = x1 - 22 if road_side else x0 + 8
        if name == "garden":
            sx = x0 + 34
        prop(f"sign_{name}", sign, sx, y1 + 2 - sign.height + 12, y1 + 12)

    # the ranch arch at the front gate, brambles beyond it, the sign
    ar = R.arch()
    ax, ay = ARCH
    lx, rx, pw = ar.info["posts"]
    prop("arch", ar.img, ax, ay)
    for x in (lx, rx):
        shade(ground, (ax + x - 1, ay + ar.img.height - 2, ax + x + pw + 1, ay + ar.img.height + 1))
    s_ = F.sign("down")
    prop("sign_s", s_, SIGN_S[0] - s_.width // 2, SIGN_S[1] - s_.height + 1, SIGN_S[1])
    for i, x in enumerate((ROAD_X - 34, ROAD_X - 4)):
        prop(f"bramble_s{i}", F.bramble(60 + i), x, BRAMBLE_Y)
    s_ = F.sign("up")
    prop("sign_n", s_, HS.SIGN_N[0] - s_.width // 2, HS.SIGN_N[1] - s_.height + 1, HS.SIGN_N[1])

    lp = F.lantern_post(1)
    for lx_, lb in ((278, 196), (312, 236), (176, 230), (384, 302), (276, 400), (312, 520), (276, 640), (312, 760),
                    (276, 900), (312, 980), (276, 1060)):
        shade(ground, (lx_ - 3, lb - 1, lx_ + 4, lb + 2))
        prop("lantern", lp, lx_ - 3, lb - lp.height + 1, lb)
    for seed, x, base, kind in TREES:
        if kind in ("pink", "lilac"):
            ramp, out = (F.PINK, F.PINK_OUT) if kind == "pink" else (F.LILAC, F.LILAC_OUT)
            t = F.blossom_tree(seed, ramp, out, random.Random(seed).choice((.9, 1.0, 1.08)))
        else:
            t = F.tree(seed, size=random.Random(seed).choice((.92, 1.0, 1.08)))
        shade(ground, (x - 15, base - 4, x + 15, base + 3))
        prop(f"tree{seed}", t, x - t.width // 2, base - t.height + 1, base, fade=True)
    for i, (x, y) in enumerate(((190, 132), (250, 150), (316, 140), (384, 236), (14, 300), (14, 420), (310, 420),
                                (240, 740), (300, 700), (40, 1010), (520, 1012), (300, 940), (200, 1222), (420, 1222))):
        f = F.flower_patch(500 + i % 8, w=15, n=6)
        prop(f"patch{i % 8}", f, x, y, wind=(f.height - 2, .7, 2.2))
    stone = render(F.STONE_ROWS, F.STONE_PAL)
    for x, y in ((24, 214), (380, 214), (240, 700), (316, 1000)):
        prop("rock", stone, x, y)
    return ground, sprites, props, blockers, {"pond": pond}


def worn(img, cx, cy, rx, ry, seed=1):
    return HS.worn(img, cx, cy, rx, ry, seed)


def flagstones(img, x0, y0, w, h, seed=4):
    return HS.flagstones(img, x0, y0, w, h, seed)


def compose(wild=True):
    ground, sprites, props, _, _ = build(wild)
    img = ground.copy()
    for p in sorted(props, key=lambda p: p["base"]):
        img.alpha_composite(sprites[p["sprite"]], (p["x"], p["y"]))
    return img


if __name__ == "__main__":
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/acres.png"
    compose().save(out)
