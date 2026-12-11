"""Bramblebrook: the little town south of home. Two phone screens wide and two
tall (390 x 844).

    build() -> ground, sprites, props, blockers, extra    (like homestead)

The path from home comes in at the top and runs down to a round cobbled
square with a fountain. Bakery Lane runs along the top past the Honey Bun
and the Critter Clinic; Market Row along the middle past the General Store
and June's glasshouse. Further south: Theo's family's cottage, a brook that
runs under a plank bridge into the mill pond, Bram's boathouse and jetty, and
the overgrown way on to Clover Meadow.
"""
import math
import random

from PIL import Image

from pixel import check, render
from world import forest as F, town as T, townprops as TP, homestead as HS
from world.paint import rgba, shade, mix

SW, SH = F.W, F.H
W, H = 390, 844
WALK_TOP, WALK_BOTTOM, WALK_SIDE = 60, H - 34, 12
AREAS = [["Bakery Lane", "Clinic Corner"], ["Market Row", "Mill Pond"]]

# ------------------------------------------------------------------ the buildings: sprite, top left
BUILDINGS = {
    "bakery": (T.bakery, (12, 48)),
    "clinic": (T.clinic, (274, 40)),
    "store": (T.store, (6, 382)),
    "glasshouse": (T.glasshouse, (286, 394)),
    "house": (T.cottage_small, (18, 560)),
}
WALLS = {"bakery": (10, 101), "clinic": (10, 93), "store": (10, 113), "glasshouse": (8, 87), "house": (8, 83)}

# ------------------------------------------------------------------ the square
SQUARE = (198, 300, 78, 46)          # centre and radii of the round cobbled square
FOUNTAIN = (172, 266)                # top left
CART = (84, 268)                    # June's flower cart, top left
BOARD = (244, 224)                   # the notice board, top left
BENCHES = [(150, 334), (232, 334)]   # top left
LAMPS = [(184, 250), (214, 250), (140, 342), (258, 342), (216, 512), (60, 186), (340, 186), (60, 514), (340, 512),
         (214, 652), (182, 112)]

# ------------------------------------------------------------------ streets (cobbled) and lanes (dirt)
NORTH = [(200, -4), (200, 80), (199, 180), (198, 262)]
LANE_N = [(28, 196), (120, 200), (198, 196), (290, 198), (372, 194)]
LANE_S = [(28, 528), (120, 524), (198, 526), (290, 522), (370, 526)]
SOUTH = [(198, 340), (198, 440), (200, 560), (198, 664)]
SOUTH_DIRT = [(198, 660), (199, 760), (197, 850)]
DOORS = {"bakery": 11, "clinic": 11, "store": 11, "glasshouse": 11, "house": 9}
TO_THEO = [(80, 660), (110, 672), (150, 676), (196, 676)]
TO_JETTY = [(200, 680), (236, 686), (262, 690), (274, 700)]

# ------------------------------------------------------------------ water
BROOK_Y, BROOK_D = 716, 14
BROOK_END = 250                      # where it runs into the pond
POND = (306, 750, 68, 36)            # centre and radii
BRIDGE = (189, 208)                  # the plank bridge's columns
JETTY = (268, 281, 694, 746)         # x0, x1, y0, y1
BOATHOUSE = (318, 650)               # top left
BOAT = (286, 752)

# ------------------------------------------------------------------ odds and ends
PADDOCK = (300, 236, 372, 330)       # Mari's paddock behind the clinic: x0, y0, x1, y1 (for the goat kid, later)
PADDOCK_GATE = (318, 340)            # the gap in its west fence: y0, y1... see build()
SIGN_S = (228, 792)
BRAMBLES_S = []                      # (cleared: the road south goes on to Clover Meadow)

TREES = [  # seed, x, base, kind
    (1201, 140, 126, "pink"), (1202, 252, 128, "lilac"), (1203, 24, 300, "green"), (1204, 64, 352, "pink"),
    (1205, 376, 372, "green"), (1206, 150, 470, "lilac"), (1207, 252, 470, "pink"), (1208, 132, 590, "pink"),
    (1209, 330, 610, "green"), (1211, 372, 590, "lilac"), (1212, 110, 790, "green"),
    (1213, 40, 780, "pink"), (1214, 372, 816, "green"), (1215, 290, 826, "lilac"),
    (1217, 140, 760, "lilac"), (1218, 36, 380, "lilac"),
]

# where people stand: the villagers' schedule spots (feet, facing)
STANDS = {
    "bakery_front": (46, 182, "down"),     # by the bread window
    "bakery_door": (87, 182, "down"),
    "clinic_door": (326, 176, "down"),
    "paddock": (306, 350, "up"),
    "counter": (40, 506, "down"),          # at the store's counter window
    "store_door": (87, 512, "down"),
    "glasshouse": (334, 504, "down"),
    "porch": (86, 672, "down"),
    "cart": (112, 322, "down"),
    "board": (266, 276, "up"),
    "bench_w": (150, 350, "down"),
    "bench_e": (246, 350, "down"),
    "fountain_s": (198, 332, "down"),
    "fountain_e": (236, 300, "left"),
    "bridge": (198, 704, "down"),
    "jetty": (274, 742, "down"),
    "square_n": (176, 268, "down"),
    "square_w": (150, 300, "right"),
}


def brook_banks():
    top, bot = [], []
    for x in range(BROOK_END + 8):
        m = round(5 * math.sin(x / 47.0 + .6))
        top.append(BROOK_Y + m + round(2 * math.sin(x / 13.0) + 1.2 * math.sin(x / 5.3 + 1)))
        flare = max(0, x - (BROOK_END - 34)) * .55          # it widens as it runs into the pond
        bot.append(BROOK_Y + BROOK_D + m + round(1.6 * math.sin(x / 11.0 + 2) + 1 * math.sin(x / 4.7) + flare))
    return top, bot


def paint_water(img, top, bot):
    """The brook and the mill pond as one body of water, so they join with
    no seam: a dark lip along every far bank, a wet edge along every near one.
    Returns (all the water, the pond's own pixels)."""
    cx, cy, rx, ry = POND

    def in_pond(x, y):
        a = math.atan2((y - cy) / ry, (x - cx) / rx)
        f = 1 + .06 * math.sin(3 * a) + .04 * math.sin(5 * a + 1)
        return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= f * f
    pond = {(x, y) for y in range(int(cy - ry * 1.2), int(cy + ry * 1.2) + 1)
            for x in range(int(cx - rx * 1.2), int(cx + rx * 1.2) + 1) if in_pond(x, y)}
    brook = {(x, y) for x in range(len(top)) for y in range(top[x], bot[x] + 1)}
    water = pond | brook
    for (x, y) in water:
        if (x, y) in pond:
            d = math.hypot((x - cx) / rx, (y - cy) / ry)
            c = F.WATER[3] if d < .62 else F.WATER[2]
        else:
            k = (y - top[x]) / max(1, bot[x] - top[x])
            c = F.WATER[2] if k < .55 else F.WATER[3]
        if (x, y - 1) not in water or (x, y - 2) not in water:
            c = F.WATER[4]
        F.px(img, x, y, c)
    for (x, y) in water:
        if (x, y - 1) not in water:
            F.px(img, x, y - 1, F.BANK)
            if (x, y - 2) not in water:
                F.px(img, x, y - 2, F.mix(F.BANK, F.GRASS[3], .5))
        if (x, y + 1) not in water:
            F.px(img, x, y + 1, F.mix(F.WATER[1], F.GRASS[1], .5))
        for dx in (-1, 1):
            if (x + dx, y) not in water and (x + dx, y - 1) not in water and x + dx >= 0:
                F.px(img, x + dx, y, F.mix(F.BANK, F.GRASS[2], .4))
    return water, pond


# ------------------------------------------------------------------ paving
COB = [(238, 230, 216), (222, 210, 194), (204, 192, 178), (186, 172, 162)]
MORTAR = (164, 150, 142)
COB_EDGE = (138, 124, 120)


def _stone(col, row):
    h = (col * 73 + row * 151) % 97
    return COB[1] if h < 50 else COB[2] if h < 82 else COB[3]


def street_color(x, y):
    row = y // 4
    off = (row % 2) * 3
    lx, ly = (x + off) % 6, y % 4
    if lx == 5 or ly == 3:
        return MORTAR
    c = _stone((x + off) // 6, row)
    return COB[0] if ly == 0 and lx < 3 else c


def square_color(x, y):
    cx, cy, rx, ry = SQUARE
    dx, dy = x + .5 - cx, (y + .5 - cy) * rx / ry
    r = math.hypot(dx, dy)
    ring = int(r // 6)
    if r % 6 < 1.15:
        return MORTAR
    n = max(6, int(2 * math.pi * (ring * 6 + 3) / 7))
    a = (math.atan2(dy, dx) + math.pi) / (2 * math.pi) * n + (ring % 2) * .5
    if (a % 1) * (2 * math.pi * max(r, 1) / n) < 1.1:
        return MORTAR
    c = _stone(int(a), ring)
    if ring in (5, 6) and int(a) % 2 == 0:              # a ring of rosy stones round the fountain
        c = (232, 196, 186) if c != COB[3] else (214, 176, 170)
    return COB[0] if r % 6 < 2.4 and (a % 1) < .5 else c


def pave(img, rnd, inside, box, color):
    """Paves the pixels inside(x, y) (x, y in box) with color(x, y), with a
    darker kerb along the edge and a few grass tufts poking out."""
    x0, y0, x1, y1 = max(0, box[0]), max(0, box[1]), min(img.width, box[2]), min(img.height, box[3])
    m = {(x, y) for y in range(y0, y1) for x in range(x0, x1) if inside(x, y)}
    for (x, y) in m:
        edge = any((x + dx, y + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        F.px(img, x, y, COB_EDGE if edge else color(x, y))
    for (x, y) in m:                                     # a soft shadow under the far kerb
        if (x, y - 1) not in m and (x, y + 1) in m:
            F.px(img, x, y + 1, mix(color(x, y + 1), MORTAR, .5))
    return m


def poly_inside(pts, width, rnd, jitter=.5):
    jit = {}

    def dist(x, y):
        best = 1e9
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            vx, vy = bx - ax, by - ay
            t = max(0, min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)))
            best = min(best, math.hypot(x - ax - vx * t, y - ay - vy * t))
        return best

    def inside(x, y):
        j = jit.setdefault((x // 4, y // 4), rnd.uniform(-jitter, jitter))
        return dist(x + .5, y + .5) <= width / 2 + j
    return inside


def door_point(name):
    fn, (x, y) = BUILDINGS[name]
    return x, y


def forest_edges(img):
    """Trees along the top (open where the path comes in from home), down
    both sides, and along the bottom (open where the way south goes on)."""
    for y in range(0, 44):
        for x in range(W):
            img.putpixel((x, y), rgba(F.DEEP[3] if y < 28 else F.DEEP[2]))
    for i, x in enumerate(range(-24, W + 20, 30)):
        t = F.tree(1300 + i, ramp=F.DEEP, out=(20, 40, 38))
        img.alpha_composite(t, (x - t.width // 2, -32 + (i % 2) * 7))
    for i, x in enumerate(range(-10, W + 20, 36)):
        if 176 < x < 226:
            continue
        t = F.tree(1330 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, -16 + (i % 3) * 4))
    for y in range(H):
        for x in list(range(0, 6)) + list(range(W - 6, W)):
            img.putpixel((x, y), rgba(F.DEEP[2]))
    for i, y in enumerate(range(66, H + 30, 34)):
        for k, x in enumerate((-14, W + 14)):
            if k == 0 and BROOK_Y - 12 < y < BROOK_Y + 40:
                continue                                  # the brook comes in from the west
            t = F.tree(1360 + i * 2 + k, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
            img.alpha_composite(t, (x - t.width // 2, y - t.height))
    for y in range(H - 22, H):
        for x in range(W):
            if not 176 < x < 222:
                img.putpixel((x, y), rgba(F.DEEP[2] if y < H - 10 else F.DEEP[3]))
    for i, x in enumerate(range(-10, W + 20, 30)):
        if 166 < x < 232:
            continue
        t = F.tree(1420 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, H + 12 - t.height + (i % 2) * 4))


CAFE = check([
    "...oooooooooo...",
    ".ooWWWWWWWWWWoo.",
    "oWWWWwWWWWwWWWWo",
    "oWWWWWWWWWWWWWWo",
    "ooWWWWWWWWWWWWoo",
    "oPoooooooooooPoo",
    ".oPPPPPPPPPPPPo.",
    "..oooooooooooo..",
    "......oKKo......",
    "......oKKo......",
    "......oKKo......",
    ".....ooKKoo.....",
    "....oKKKKKKo....",
    "....oooooooo....",
])
CAFE_PAL = {"o": (110, 50, 70), "W": (255, 250, 246), "w": (240, 150, 170), "P": (240, 136, 160), "K": (120, 100, 110)}
STOOL = check([
    ".oooooo.",
    "oLLLLLLo",
    "oddddddo",
    ".oooooo.",
    ".ok..ko.",
    ".ok..ko.",
    ".oo..oo.",
])
STOOL_PAL = {"o": T.PLANK_OUT, "L": T.PLANK[0], "d": T.PLANK[2], "k": T.PLANK[1]}
TROUGH = check([
    ".oooooooooooooo.",
    "oLLLLLLLLLLLLLLo",
    "oLwwwwwwwwwwwwso",
    "oLWwwwwwwwwwwwso",
    "oddddddddddddddo",
    "oddddddddddddddo",
    ".oooooooooooooo.",
    ".od..........do.",
    ".oo..........oo.",
])
TROUGH_PAL = {"o": T.PLANK_OUT, "L": T.PLANK[0], "d": T.PLANK[2], "s": T.PLANK[1], "w": F.WATER[2], "W": F.WATER[1]}
HAY = check([
    "...ooooooo...",
    "..oYYYyYYYo..",
    ".oYYyYYYyYyo.",
    "oYYYYYyYYYYyo",
    "oyYYyYYYYyYyo",
    "oYYYYYYyYYYYo",
    "oyyyyyyyyyyyo",
    ".ooooooooooo.",
])
HAY_PAL = {"o": F.STRAW_OUT, "Y": F.STRAW[0], "y": F.STRAW[2]}


def flower_rows(img, rnd, x0, y0, n, w):
    """June's cutting garden: rows of tilled soil, flowers to come up in them."""
    for r in range(n):
        y = y0 + r * 12
        for x in range(x0, x0 + w):
            for dy in range(6):
                edge = dy in (0, 5) or x in (x0, x0 + w - 1)
                c = F.DIRT[3] if edge else F.DIRT[2] if (x + dy * 3) % 5 else F.DIRT[3]
                if dy == 1 and not edge:
                    c = F.DIRT[1]
                F.px(img, x, y + dy, c)


def build():
    rnd = random.Random(41)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    for c in range(2):
        for r in range(2):
            F.flowers(ground, rnd, (c * SW + 8, 56 + r * SH, (c + 1) * SW - 8, min(H - 26, (r + 1) * SH)), 30)
    F.flowers(ground, rnd, (230, 560, 384, 660), 60)                  # the meadow by June's garden

    # dirt lanes to Theo's, the jetty and the way south; then the cobbles over them, all
    # in one pass so the crossings have no kerb seams
    for pts, wd in ((TO_THEO, 10), (TO_JETTY, 10), (SOUTH_DIRT, 14)):
        F.path(ground, rnd, pts, wd, box=F.path_box(pts, wd))
    streets = [(NORTH, 18), (LANE_N, 16), (LANE_S, 16), (SOUTH, 18)]
    for name, wd in DOORS.items():
        fn, (bx, by) = BUILDINGS[name]
        lane = LANE_N if name in ("bakery", "clinic") else LANE_S if name in ("store", "glasshouse") else None
        if lane is None:
            continue
        dx, dy = fn().info["door"]
        ly = min(lane, key=lambda p: abs(p[0] - bx - dx))[1]
        streets.append(([(bx + dx, by + dy - 2), (bx + dx, ly)], wd))
    tests = [(poly_inside(pts, wd, rnd), F.path_box(pts, wd)) for pts, wd in streets]
    cx, cy, rx, ry = SQUARE

    def in_square(x, y):
        return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1

    def paved(x, y):
        return in_square(x, y) or any(b[0] <= x < b[2] and b[1] <= y < b[3] and f(x, y) for f, b in tests)
    pave(ground, rnd, paved, (0, 0, W, H), lambda x, y: square_color(x, y) if in_square(x, y) else street_color(x, y))

    # the brook, its bridge, the mill pond and the jetty
    top, bot = brook_banks()
    water, pond = paint_water(ground, top, bot)
    by0 = min(top[BRIDGE[0]:BRIDGE[1] + 1]) - 5
    by1 = max(bot[BRIDGE[0]:BRIDGE[1] + 1]) + 4
    F.bridge(ground, BRIDGE[0], BRIDGE[1], by0, by1)
    F.bridge(ground, JETTY[0], JETTY[1], JETTY[2], JETTY[3])
    boat = TP.boat().img
    ground.alpha_composite(boat, BOAT)
    for x, y, fl in ((330, 730, True), (346, 764, False), (256, 750, False), (316, 772, False), (300, 728, False)):
        ground.alpha_composite(F.lily_pad(fl, flip=x % 2 == 1), (x, y))
    flower_rows(ground, rnd, 236, 566, 4, 58)
    forest_edges(ground)

    sprites, props, blockers = {}, [], []

    def prop(name, img, x, y, base=None, wind=None, fade=False):
        sprites[name] = img
        p = {"sprite": name, "x": x, "y": y, "base": base if base is not None else y + img.height - 1}
        if wind:
            p["wind"] = list(wind)
        if fade:
            p["fade"] = True
        props.append(p)
        return p

    # the buildings, each with a glowing twin for after dark
    doors = {}
    for name, (fn, (bx, by)) in BUILDINGS.items():
        day, night = fn(False), fn(True)
        gy = by + day.info["ground"]
        w0, w1 = WALLS[name]
        shade(ground, (bx + w0 - 2, gy - 6, bx + w1 + 4, gy + 5), (.84, .86, .9))
        p = prop(name, day.img, bx, by, gy)
        sprites[name + "_glow"] = night.img
        p["night"] = name + "_glow"
        p["glow"] = [[bx + gx, by + gy_, r] for gx, gy_, r in day.info["glow"]]
        blockers.append(("rect", bx + w0 - 2, gy - 14, bx + w1 + 2, gy - 1))
        dx, dy = day.info["door"]
        doors[name] = [bx + dx, by + dy]
    bh = T.boathouse()
    bx, by = BOATHOUSE
    prop("boathouse", bh.img, bx, by, by + bh.info["ground"])
    doors["boathouse"] = [bx + 32, by + bh.info["ground"] + 4]
    blockers.append(("rect", bx + 8, by + bh.info["ground"] - 14, bx + 56, by + bh.info["ground"] - 1))

    # the square: fountain, June's cart, the notice board, benches
    fo = TP.fountain()
    fx, fy = FOUNTAIN
    prop("fountain", fo.img, fx, fy, fy + 38)
    blockers.append(("ellipse", fx + 26, fy + 31, 25, 10))
    cart = TP.flower_cart()
    kx, ky = CART
    shade(ground, (kx + 3, ky + 40, kx + 44, ky + 46))
    prop("cart", cart.img, kx, ky, ky + 44)
    blockers.append(("rect", kx + 4, ky + 34, kx + 44, ky + 44))
    nb = TP.notice_board()
    nx, ny = BOARD
    shade(ground, (nx + 2, ny + 32, nx + 32, ny + 37))
    prop("board", nb.img, nx, ny, ny + 35)
    blockers.append(("rect", nx + 3, ny + 31, nx + 31, ny + 35))
    bench = render(HS.BENCH, {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.BARK[1]})
    for i, (x, y) in enumerate(BENCHES):
        shade(ground, (x - 2, y + 3, x + 18, y + 9))
        prop("bench", bench, x, y)
        blockers.append(("rect", x + 1, y + 4, x + 14, y + 6))
    lamp, lamp_lit = TP.street_lamp(False), TP.street_lamp(True)
    sprites["lamp_lit"] = lamp_lit.img
    for x, b in LAMPS:
        shade(ground, (x - 4, b - 1, x + 5, b + 2))
        p = prop("lamp", lamp.img, x - 5, b - 33, b)
        p["night"] = "lamp_lit"
        p["glow"] = [[x, b - 27, 20]]
        blockers.append(("ellipse", x, b - 1, 3, 1))

    # the bakery's terrace: a cafe table with stools, sacks of flour
    cafe, stool = render(CAFE, CAFE_PAL), render(STOOL, STOOL_PAL)
    for tx, ty in ((24, 214), (84, 220)):
        shade(ground, (tx, ty + 11, tx + 16, ty + 15))
        prop("cafe", cafe, tx, ty)
        prop("stool", stool, tx - 8, ty + 7)
        prop("stool", stool, tx + 16, ty + 7)
        blockers.append(("rect", tx - 6, ty + 10, tx + 22, ty + 13))
    sack = TP.sack().img
    prop("sack", sack, 112, 152)
    prop("sack", sack, 120, 154)

    # the store: barrels, crates, the post box
    bl, cr, mb = TP.barrel(), TP.crate(), TP.mailbox()
    sx, sy = BUILDINGS["store"][1]
    for i, (x, y, im, nm) in enumerate(((sx + 104, sy + 104, bl, "barrel"), (sx + 114, sy + 108, cr, "crate"),
                                         (sx + 106, sy + 116, cr, "crate"), (sx + 2, sy + 104, bl, "barrel"))):
        shade(ground, (x, y + im.height - 3, x + im.width, y + im.height + 1))
        prop(nm, im, x, y)
        blockers.append(("rect", x + 1, y + im.height - 4, x + im.width - 2, y + im.height - 1))
    mx, my = sx + 100, sy + 126
    prop("mailbox", mb, mx, my)
    blockers.append(("rect", mx + 2, my + 12, mx + 6, my + 14))

    # planters along the lanes
    for i, (x, y) in enumerate(((130, 168), (232, 168), (140, 500), (238, 500), (28, 160))):
        pl = TP.planter(20 + i)
        prop(f"planter{i}", pl.img, x, y, wind=(8, .5, 2.4))
        blockers.append(("rect", x, y + 10, x + pl.w - 1, y + 14))

    # Mari's paddock behind the clinic (empty for now) with a trough and hay
    px0, py0, px1, py1 = PADDOCK
    top_f = F.picket_fence((px1 - px0) // 7 + 1)
    prop("pfence_t", top_f, px0, py0)
    blockers.append(("rect", px0, py0 + 8, px1 + 4, py0 + 11))
    n = (py1 - py0 - 12) // 6
    sf = HS.side_fence(n)
    prop("pfence_r", sf, px1 + 1, py0 + 6, py0 + 6 + sf.height - 1)
    blockers.append(("rect", px1 + 1, py0 + 8, px1 + 5, py0 + 6 + sf.height - 1))
    gap0, gap1 = px0 + 16, px0 + 40                        # the bottom fence has a gap to walk in by
    bl_f = F.picket_fence((gap0 - px0) // 7)
    br_f = F.picket_fence((px1 - gap1) // 7 + 1)
    prop("pfence_bl", bl_f, px0, py1 - 11)
    prop("pfence_br", br_f, gap1, py1 - 11)
    blockers.append(("rect", px0, py1 - 3, gap0 - 1, py1))
    blockers.append(("rect", gap1 + 1, py1 - 3, px1 + 4, py1))
    gp = HS.gate_post()
    for gx in (gap0 - 3, gap1 - 4):
        prop("gatepost", gp, gx, py1 - 17)
        blockers.append(("rect", gx + 1, py1 - 3, gx + 5, py1))
    sf2 = HS.side_fence(n)
    prop("pfence_l", sf2, px0 - 2, py0 + 6, py0 + 6 + sf2.height - 1)
    blockers.append(("rect", px0 - 2, py0 + 8, px0 + 2, py0 + 6 + sf2.height - 1))
    tr, hay = render(TROUGH, TROUGH_PAL), render(HAY, HAY_PAL)
    shade(ground, (px0 + 40, py0 + 28, px0 + 58, py0 + 32))
    prop("trough", tr, px0 + 42, py0 + 22)
    blockers.append(("rect", px0 + 43, py0 + 26, px0 + 56, py0 + 30))
    prop("hay", hay, px1 - 18, py0 + 52)
    blockers.append(("rect", px1 - 17, py0 + 55, px1 - 7, py0 + 59))

    # by the pond: reeds, the jetty's posts
    for i, (x, y) in enumerate(((236, 766), (250, 784), (368, 744), (372, 772), (286, 790))):
        r = F.reeds(1500 + i, 13, 20)
        prop(f"reeds{i}", r, x, y - r.height + 1, y, wind=(r.height - 3, 1.3, 2.7))
    jp = TP.jetty_post().img
    for x, y in ((JETTY[0] - 3, JETTY[3] - 8), (JETTY[1] - 2, JETTY[3] - 8)):
        prop("jettypost", jp, x, y)

    # the way south to Clover Meadow, with a sign
    s = F.sign("down")
    sx_, sb = SIGN_S
    prop("sign_s", s, sx_ - s.width // 2, sb - s.height + 1, sb)
    blockers.append(("ellipse", sx_, sb - 1, 3, 2))
    for i, (x, y) in enumerate(BRAMBLES_S):
        b = F.bramble(1600 + i)
        shade(ground, (x, y + 16, x + 36, y + 23))
        prop(f"bramble_t{i}", b, x, y)
        blockers.append(("ellipse", x + 18, y + 17, 17, 4))

    # trees
    for seed, x, base, kind in TREES:
        if kind in ("pink", "lilac"):
            ramp, out = (F.PINK, F.PINK_OUT) if kind == "pink" else (F.LILAC, F.LILAC_OUT)
            t = F.blossom_tree(seed, ramp, out, random.Random(seed).choice((.9, 1.0, 1.08)))
            prnd = random.Random(seed)
            for _ in range(22):
                a, d = prnd.uniform(0, math.tau), prnd.uniform(8, 24)
                px_, py_ = round(x + math.cos(a) * d), round(base + 2 + math.sin(a) * d * .45)
                if 0 <= px_ < W and 0 <= py_ < H and ground.getpixel((px_, py_))[:3] in [tuple(c) for c in F.GRASS]:
                    F.px(ground, px_, py_, prnd.choice((ramp[0], ramp[1], (255, 250, 252))))
        else:
            t = F.tree(seed, size=random.Random(seed).choice((.92, 1.0, 1.08)))
        shade(ground, (x - 15, base - 4, x + 15, base + 3))
        p = prop(f"tree{seed}", t, x - t.width // 2, base - t.height + 1, base, wind=(t.height - 12, .9, 3.6), fade=True)
        if kind in ("pink", "lilac"):
            p["petals"] = ["#%02x%02x%02x" % c for c in (ramp[0], ramp[1], (255, 250, 252))]
        blockers.append(("ellipse", x, base - 1, 9, 3))

    # bushes and little things
    for i, (x, y) in enumerate(((150, 92), (232, 96), (124, 400), (250, 404), (154, 640), (8, 470), (360, 600))):
        b = F.bush(1700 + i, berries=0 if i % 3 else 5,
                   bloom=((255, 236, 244), (240, 170, 200), (255, 255, 255)) if i % 2 == 0 else None)
        shade(ground, (x, y + b.height - 5, x + b.width, y + b.height + 2))
        prop(f"bush{i}", b, x, y)
        blockers.append(("ellipse", x + b.width // 2, y + b.height - 5, b.width // 2, 4))
    for i, (x, y) in enumerate(((236, 578), (252, 590), (270, 578), (284, 602), (244, 602), (262, 614), (280, 566),
                                (236, 614))):
        f = F.tall_flowers(1800 + i)
        prop(f"jflowers{i}", f, x, y, wind=(f.height - 1, 1.1, 2.1))
    for i, (x, y) in enumerate(((140, 228), (246, 232), (20, 270), (360, 360), (110, 560), (160, 580), (330, 690),
                                (24, 720), (120, 760), (300, 160), (10, 420), (366, 446), (232, 420), (150, 420),
                                (250, 670), (60, 650))):
        f = F.flower_patch(1900 + i % 8, w=15, n=6)
        prop(f"patch{i % 8}", f, x, y, wind=(f.height - 2, .7, 2.2))
    for i, (x, y) in enumerate(((96, 300), (40, 440), (300, 440), (120, 680), (60, 770), (240, 760))):
        g = F.tall_grass(1950 + i)
        prop(f"grass{i}", g, x, y, wind=(g.height - 1, 1.0, 1.9))
    stone = render(F.STONE_ROWS, F.STONE_PAL)
    for x, y in ((170, 740), (226, 756), (16, 560), (366, 300)):
        prop("rock", stone, x, y)
        blockers.append(("ellipse", x + 4, y + 4, 5, 2))
    fern = render(F.FERN, F.FERN_PAL)
    for x, y in ((150, 760), (230, 774), (8, 640), (372, 700), (100, 450)):
        prop("fern", fern, x, y, wind=(fern.height - 1, .8, 2.3))

    extra = {"pond": pond, "water": water, "bridge": (by0, by1), "top": top, "bot": bot, "doors": doors,
             "fountain": [fx + fo.info["jet"][0], fy + fo.info["jet"][1]]}
    return ground, sprites, props, blockers, extra
