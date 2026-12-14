"""Bramblebrook: the little town south of home, three phone screens wide and
two tall (585 x 844).

    build() -> ground, sprites, props, blockers, extra    (like homestead)

A village that grew up along a brook. The lane from home comes in under a
bunting arch at the top and down to the Green: cobbles round a fountain, the
old oak, June's flower cart and the market stall. The Honey Bun and its
cafe terrace are up Bakery Lane to the west; the Critter Clinic sits up on
its hill to the east behind a stone wall, with the paddock and the orchard.
The brook tumbles in from the hills in the east, runs under the stone bridge
below the Green and past Ada's mill (its wheel turning in the water), and
spills into the mill pond, with Bram's boathouse and jetty. Over the bridge,
Market Row runs south past Felix's store and June's glasshouse to Theo's
family's cottage and garden, and on to Clover Meadow.
"""
import math
import random

from PIL import Image

from pixel import check, render
from world import forest as F, town as T, townprops as TP, homestead as HS, village as V, meadow as M
from world.paint import rgba, shade, mix

SW, SH = F.W, F.H
W, H = 585, 844
AREAS = [["Bakery Lane", "The Green", "Clinic Hill"], ["Mill Pond", "Market Row", "Ladybird Lane"]]


def spline(pts, step=1.0):
    """A smooth curve through pts (Catmull-Rom), as points about `step` apart."""
    P = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        n = max(2, int(math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step))
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                   + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    out.append(tuple(pts[-1]))
    return out


# ------------------------------------------------------------------ the buildings: sprite, top left
BUILDINGS = {
    "bakery": (T.bakery, (22, 50)),
    "clinic": (T.clinic, (404, 44)),
    "store": (T.store, (332, 432)),
    "glasshouse": (T.glasshouse, (478, 394)),
    "house": (T.cottage_small, (430, 608)),
    "mill": (V.mill, (56, 344)),
    "cottage": (V.lark_cottage, (194, 484)),
}
WALLS = {"bakery": (10, 101), "clinic": (10, 93), "store": (10, 113), "glasshouse": (8, 87), "house": (8, 83), "mill": (6, 84),
         "cottage": (8, 79)}

# ------------------------------------------------------------------ the lie of the land
# Clinic Hill: everything inside this outline is up on the hill, behind a stone wall
HILL = [(378, -10), (378, 150), (382, 194), (398, 226), (430, 244), (480, 252), (540, 256), (600, 252), (600, -10)]
HILL_STEPS = (450, 468)              # the steps up, between these x
WALL_H = 13                          # how tall the wall's face is

# the brook, from the hills in the east down to the mill pond
BROOK = [(600, 306), (536, 314), (470, 330), (404, 356), (344, 384), (296, 398), (244, 412), (196, 430),
         (160, 452), (130, 462), (96, 480), (66, 500), (48, 532), (52, 580), (72, 618), (94, 646)]
POND = (128, 692, 92, 50)            # centre and radii
STONE_BRIDGE = (280, 310)            # its deck's columns
FOOTBRIDGE = (62, 76, 470, 530)      # the plank bridge below the mill: x0, x1, and the rows to look for water in
JETTY = (198, 211, 646, 702)         # x0, x1, y0, y1
BOATHOUSE = (178, 578)               # top left
PADDOCK = (508, 86, 578, 192)        # Nora's paddock up on the hill: x0, y0, x1, y1

# ------------------------------------------------------------------ the square
GREEN = [(268, 232, 66, 38)]         # cobbles round the fountain (ellipses)
FOUNTAIN = (242, 196)                # top left
OAK = (98, 226)                      # the old oak, top left
CART = (180, 226)                    # June's flower cart, top left
BOARD = (306, 150)                   # the notice board, top left
STALL = (322, 222)                   # the market stall, top left
BENCHES = [(226, 272), (312, 272)]
GATE = (260, 44)                     # the arch over the lane in from home, top left
LAMPS = [(212, 200), (326, 200), (216, 272), (322, 272), (286, 110), (146, 206), (60, 206), (304, 470), (310, 640),
         (440, 280), (430, 168), (270, 420)]

# ------------------------------------------------------------------ streets (cobbled) and lanes (dirt)
GATE_LANE = [(292, -6), (292, 50), (288, 110), (280, 160), (272, 200)]
BAKERY_LANE = [(222, 214), (180, 202), (120, 198), (60, 196)]
HILL_LANE = [(328, 252), (388, 280), (459, 288), (459, 262), (459, 220), (456, 172)]
BRIDGE_LANE = [(270, 264), (286, 320), (295, 380), (295, 420)]
MARKET_ROW = [(295, 410), (298, 470), (310, 546), (318, 620), (322, 700), (326, 790), (326, 852)]
TO_GLASS = [(312, 572), (400, 574), (470, 566), (526, 500)]
TO_THEO = [(322, 696), (390, 726), (466, 732), (492, 716)]
MILL_PATH = [(62, 198), (46, 250), (38, 320), (36, 400), (46, 450), (78, 462)]
POND_PATH = [(70, 530), (100, 560), (150, 600), (210, 644)]
COTTAGE_PATH = [(300, 588), (268, 586), (240, 582)]
YARD_PATH = [(214, 262), (200, 310), (184, 352), (178, 392)]
SOUTH_BANK = [(320, 740), (250, 760), (180, 774), (130, 780)]

def poly_inside_fn(poly):
    def inside(x, y):
        c = False
        for (ax, ay), (bx, by) in zip(poly, poly[1:] + poly[:1]):
            if (ay > y) != (by > y) and x < ax + (y - ay) * (bx - ax) / (by - ay):
                c = not c
        return c
    return inside


on_hill = poly_inside_fn(HILL)


def hill_wall():
    """The wall round the hill: its face below the southern edge, WALL_H
    tall; along the western edge, the wall seen side on, a few pixels wide.
    Returns (face {xy: row in face}, side {xy: column in side}, steps)."""
    face, side, steps = {}, {}, set()
    for x in range(W):
        ys = [y for y in range(0, 330) if on_hill(x + .5, y + .5)]
        if not ys:
            continue
        bottom = max(ys)
        for d in range(1, WALL_H + 1):
            if not on_hill(x + .5, bottom + d + .5):
                if HILL_STEPS[0] <= x < HILL_STEPS[1]:
                    steps.add((x, bottom + d))
                else:
                    face[(x, bottom + d)] = d
    left = {}
    for y in range(-10, 300):
        xs = [x for x in range(300, W) if on_hill(x + .5, y + .5)]
        if xs:
            left[y] = min(xs)
    for y, x0 in left.items():
        if y + 3 not in left or left[y + 3] - x0 > 2:      # only where the edge runs steeply down, not along the bottom
            continue
        if True:
            for d in range(1, 6):
                for yy in range(y, y + WALL_H - 2):
                    q = (x0 - d, yy)
                    if q not in face and not on_hill(q[0] + .5, q[1] + .5) and 0 <= yy:
                        side[q] = min(side.get(q, 9), d)
    return face, side, steps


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
    """Rings of cobbles round the fountain, with a ring of rosy stones."""
    cx, cy = FOUNTAIN[0] + 26, FOUNTAIN[1] + 30
    dx, dy = x + .5 - cx, (y + .5 - cy) * 1.7
    r = math.hypot(dx, dy)
    ring = int(r // 6)
    if r % 6 < 1.15:
        return MORTAR
    n = max(6, int(2 * math.pi * (ring * 6 + 3) / 7))
    a = (math.atan2(dy, dx) + math.pi) / (2 * math.pi) * n + (ring % 2) * .5
    if (a % 1) * (2 * math.pi * max(r, 1) / n) < 1.1:
        return MORTAR
    c = _stone(int(a), ring)
    if ring in (5, 6) and int(a) % 2 == 0:
        c = (232, 196, 186) if c != COB[3] else (214, 176, 170)
    return COB[0] if r % 6 < 2.4 and (a % 1) < .5 else c


def in_green(x, y):
    for cx, cy, rx, ry in GREEN:
        a = math.atan2(y - cy, x - cx)
        f = 1 + .05 * math.sin(3 * a + cx) + .03 * math.sin(7 * a)
        if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= f * f:
            return True
    return False


def pave(img, inside, box, color):
    """Paves the pixels inside(x, y) (x, y in box) with color(x, y), with a
    darker kerb along the edge and a soft shadow under the far kerb."""
    x0, y0, x1, y1 = max(0, box[0]), max(0, box[1]), min(img.width, box[2]), min(img.height, box[3])
    m = {(x, y) for y in range(y0, y1) for x in range(x0, x1) if inside(x, y)}
    for (x, y) in m:
        edge = any((x + dx, y + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        F.px(img, x, y, COB_EDGE if edge else color(x, y))
    for (x, y) in m:
        if (x, y - 1) not in m and (x, y + 1) in m:
            F.px(img, x, y + 1, mix(color(x, y + 1), MORTAR, .5))
    return m


def near_line(pts, width, rnd, jitter=.5):
    """inside(x, y) for a band `width` wide along the smoothed polyline pts."""
    curve = spline(pts, 2)
    jit = {}
    x0 = min(p[0] for p in curve) - width
    y0 = min(p[1] for p in curve) - width

    def dist(x, y):
        best = 1e9
        for (ax, ay), (bx, by) in zip(curve, curve[1:]):
            if abs(ax - x) > width + 4 or abs(ay - y) > width + 4:
                continue
            vx, vy = bx - ax, by - ay
            L = vx * vx + vy * vy or 1
            t = max(0, min(1, ((x - ax) * vx + (y - ay) * vy) / L))
            best = min(best, math.hypot(x - ax - vx * t, y - ay - vy * t))
        return best

    def inside(x, y):
        j = jit.setdefault((x // 4, y // 4), rnd.uniform(-jitter, jitter))
        return dist(x + .5, y + .5) <= width / 2 + j
    box = (int(x0), int(y0), int(max(p[0] for p in curve) + width + 1), int(max(p[1] for p in curve) + width + 1))
    return inside, box


def dirt_path(img, rnd, pts, width):
    curve = spline(pts, 3)
    F.path(img, rnd, curve, width, box=F.path_box(curve, width + 4))


# ------------------------------------------------------------------ water
def brook_and_pond():
    """The brook as a band along its curve, a little wider and stiller as it
    nears the pond, and the pond itself. Returns (water {xy: depth 0..1},
    pond pixels, the brook's centre line)."""
    curve = spline(BROOK, 1)
    water = {}
    for i, (x, y) in enumerate(curve):
        s = i / len(curve)
        hw = 8 + 2.2 * math.sin(i / 37.0) + 1.4 * math.sin(i / 11.0 + 1) + 2 * max(0, s - .9) / .1
        r = int(hw) + 1
        for yy in range(int(y - r), int(y + r) + 2):
            for xx in range(int(x - r), int(x + r) + 2):
                d = math.hypot(xx + .5 - x, yy + .5 - y) / hw
                if d <= 1 and 0 <= xx < W:
                    water[(xx, yy)] = min(water.get((xx, yy), 9), d)
    cx, cy, rx, ry = POND

    def in_pond(x, y):
        a = math.atan2((y - cy) / ry, (x - cx) / rx)
        f = 1 + .06 * math.sin(3 * a) + .04 * math.sin(5 * a + 1)
        return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= f * f
    pond = {(x, y) for y in range(int(cy - ry * 1.2), int(cy + ry * 1.2) + 1)
            for x in range(int(cx - rx * 1.2), int(cx + rx * 1.2) + 1) if in_pond(x, y)}
    for p in pond:
        x, y = p
        water[p] = min(water.get(p, 9), math.hypot((x - cx) / rx, (y - cy) / ry))
    return water, pond, curve


def paint_water(img, water, pond):
    """A dark lip along every far bank, a wet edge along every near one."""
    for (x, y), d in water.items():
        c = F.WATER[3] if d < .62 else F.WATER[2]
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
            if (x + dx, y) not in water and (x + dx, y - 1) not in water and 0 <= x + dx < W:
                F.px(img, x + dx, y, F.mix(F.BANK, F.GRASS[2], .4))


# ------------------------------------------------------------------ the hill's stone wall
WALL_STONE = [(222, 216, 204), (196, 188, 178), (166, 158, 152), (132, 124, 124)]
WALL_OUT = (92, 84, 92)


def paint_wall(img, face, side, steps):
    for (x, y), d in face.items():
        row = (d - 1) // 4
        off = (row % 2) * 5
        bx, by = (x + off) % 10, (d - 1) % 4
        if d == WALL_H:
            c = WALL_OUT
        elif bx == 9 or by == 3:
            c = WALL_STONE[3]
        else:
            k = ((x + off) // 10 * 7 + row * 5) % 4
            c = WALL_STONE[0] if by == 0 and bx < 5 else WALL_STONE[1 if k < 2 else 2]
        F.px(img, x, y, c)
        if d == 1:                                    # the hill's grassy edge over the top
            F.px(img, x, y - 1, F.GRASS[3])
            F.px(img, x, y - 2, F.GRASS[0])
        if d == WALL_H:                               # its shadow on the grass below
            for k in (1, 2):
                F.px(img, x, y + k, mix(img.getpixel((x, y + k))[:3], (60, 80, 60), .3 / k))
    for (x, y), d in side.items():                    # the west wall, side on: a column of stones
        if d == 5:
            c = WALL_OUT
        elif d == 1:
            c = WALL_STONE[0]
        else:
            c = WALL_STONE[3] if (y + (x % 2) * 2) % 5 == 4 else WALL_STONE[1] if d < 4 else WALL_STONE[2]
        F.px(img, x, y, c)
        if d == 1:
            F.px(img, x + 1, y, F.GRASS[3])
        if d == 5:
            F.px(img, x - 1, y, mix(img.getpixel((x - 1, y))[:3], (60, 80, 60), .25))
    rnd = random.Random(7)
    for (x, y), d in face.items():                    # ivy and the odd flower hanging down the face
        if d == 1 and rnd.random() < .08:
            for k in range(rnd.randint(3, WALL_H - 3)):
                F.px(img, x, y + k, F.LEAF[1 + (k % 2)])
                if rnd.random() < .35:
                    F.px(img, x + 1, y + k, F.LEAF[2])
            if rnd.random() < .5:
                F.px(img, x, y + 1, (246, 150, 180))
    for (x, y) in steps:                              # treads and risers between two cheeks
        d = y - min(yy for xx, yy in steps if xx == x)
        tread = d % 3
        edge = x in (HILL_STEPS[0], HILL_STEPS[1] - 1)
        cheek = x in (HILL_STEPS[0] + 1, HILL_STEPS[1] - 2)
        c = WALL_OUT if edge else WALL_STONE[2] if cheek else WALL_STONE[0] if tread == 0 else WALL_STONE[1] if tread == 1 else WALL_STONE[3]
        F.px(img, x, y, c)


# ------------------------------------------------------------------ the woods all round, not in a straight line
def forest_edges(img, rnd):
    deep = F.DEEP
    # the top: dark woods, open where the lane comes in from home
    for y in range(0, 40):
        for x in range(W):
            img.putpixel((x, y), rgba(deep[3] if y < 26 else deep[2]))
    for i, x in enumerate(range(-24, W + 20, 28)):
        t = F.tree(1300 + i, ramp=deep, out=(20, 40, 38))
        img.alpha_composite(t, (x - t.width // 2, -34 + (i % 2) * 7))
    for i, x in enumerate(range(-10, W + 20, 34)):
        if 262 < x < 322:
            continue
        t = F.tree(1330 + i, ramp=deep[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, -18 + (i % 3) * 5 + (8 if x > 360 else 0)))
    # the sides, in and out
    for y in range(H):
        for x in list(range(0, 5)) + list(range(W - 5, W)):
            img.putpixel((x, y), rgba(deep[2]))
    for i, y in enumerate(range(60, H + 30, 30)):
        for k, x in enumerate((-12, W + 12)):
            if k == 1 and 280 < y < 350:
                continue                                    # the brook comes in from the hills
            if k == 0 and 470 < y < 560:
                continue
            t = F.tree(1360 + i * 2 + k, ramp=deep[:1] + F.LEAF[1:], out=F.LEAF_OUT)
            img.alpha_composite(t, (x + (8 if i % 3 == 0 else 0) * (1 if k == 0 else -1) - t.width // 2, y - t.height))
    # the bottom, open where the road goes on south
    for y in range(H - 20, H):
        for x in range(W):
            if not 306 < x < 346:
                img.putpixel((x, y), rgba(deep[2] if y < H - 9 else deep[3]))
    for i, x in enumerate(range(-10, W + 20, 30)):
        if 296 < x < 340:
            continue
        if x == 350:
            x = 364                                         # tuck in beside the road, over the dark band
        t = F.tree(1420 + i, ramp=deep[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, H + 12 - t.height + (i % 2) * 5))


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


def flower_rows(img, x0, y0, n, w):
    """June's cutting garden: rows of tilled soil."""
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
    for c in range(3):
        for r in range(2):
            F.flowers(ground, rnd, (c * SW + 8, 50 + r * SH, (c + 1) * SW - 8, min(H - 24, (r + 1) * SH)), 24)
    F.flowers(ground, rnd, (40, 744, 300, 820), 50)                       # wildflowers on the pond's far bank
    F.flowers(ground, rnd, (400, 180, 580, 250), 30)                      # and in the orchard

    # dirt lanes first, then cobbles over them in one pass so crossings have no kerb seams
    for pts, wd in ((MILL_PATH, 10), (POND_PATH, 9), (TO_THEO, 10), (COTTAGE_PATH, 9), (YARD_PATH, 8), (SOUTH_BANK, 8)):
        dirt_path(ground, rnd, pts, wd)
    streets = [near_line(GATE_LANE, 18, rnd), near_line(BAKERY_LANE, 15, rnd), near_line(HILL_LANE, 14, rnd),
               near_line(BRIDGE_LANE, 17, rnd), near_line(MARKET_ROW, 17, rnd), near_line(TO_GLASS, 13, rnd)]
    for name, wd in (("bakery", 11), ("store", 11), ("glasshouse", 11)):
        fn, (bx, by) = BUILDINGS[name]
        dx, dy = fn().info["door"]
        streets.append(near_line([(bx + dx, by + dy - 2), (bx + dx, by + dy + 14)], wd, rnd))

    def paved(x, y):
        return in_green(x, y) or any(b[0] <= x < b[2] and b[1] <= y < b[3] and f(x, y) for f, b in streets)
    pave(ground, paved, (0, 0, W, H), lambda x, y: square_color(x, y) if in_green(x, y) else street_color(x, y))

    # the cafe's flagstones, June's cutting garden, Theo's family's vegetable patch
    V.terrace_tiles(ground, 132, 140, 90, 44)
    V.allotment(ground, 222, 640, 62, 44)
    flower_rows(ground, 486, 514, 4, 86)
    V.veg_patch(ground, 528, 628, 46, 40)

    # the hill and its wall
    face, side, steps = hill_wall()
    paint_wall(ground, face, side, steps)

    # the brook, the pond, the bridges and the jetty
    water, pond, curve = brook_and_pond()
    paint_water(ground, water, pond)
    V.cascade(ground, water, 556, 585)
    sb0, sb1 = STONE_BRIDGE
    col = [y for (x, y) in water if sb0 <= x <= sb1 and 360 < y < 440]
    by0, by1 = min(col) - 6, max(col) + 5
    V.stone_bridge(ground, sb0, sb1, by0, by1)
    fb0, fb1, fr0, fr1 = FOOTBRIDGE
    col = [y for (x, y) in water if fb0 <= x <= fb1 and fr0 < y < fr1]
    fy0, fy1 = min(col) - 5, max(col) + 4
    F.bridge(ground, fb0, fb1, fy0, fy1)
    F.bridge(ground, JETTY[0], JETTY[1], JETTY[2], JETTY[3])
    ground.alpha_composite(TP.boat().img, (JETTY[1] + 4, JETTY[3] - 12))
    for x, y, fl in ((60, 700, True), (84, 724, False), (150, 716, False), (170, 680, True), (110, 676, False), (44, 690, False)):
        ground.alpha_composite(F.lily_pad(fl, flip=x % 2 == 1), (x, y))
    forest_edges(ground, rnd)

    sprites, props, blockers = {}, [], []

    def prop(name, img, x, y, base=None, wind=None, fade=False):
        img = img.img if hasattr(img, "img") else img
        sprites[name] = img
        p = {"sprite": name, "x": x, "y": y, "base": base if base is not None else y + img.height - 1}
        if wind:
            p["wind"] = list(wind)
        if fade:
            p["fade"] = True
        props.append(p)
        return p

    def anim(name, frames, x, y, period, base=None):
        for i, f in enumerate(frames):
            sprites[f"{name}{i}"] = f.img if hasattr(f, "img") else f
        h = sprites[f"{name}0"].height
        p = {"sprite": f"{name}0", "x": x, "y": y, "base": base if base is not None else y + h - 1,
             "anim": [f"{name}{i}" for i in range(len(frames))], "period": period}
        props.append(p)
        return p

    # ---------------------------------------------------------------- buildings, each with a glowing twin for after dark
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

    # ---------------------------------------------------------------- the mill wheel, turning in the brook
    wx, wy = 111, 431
    anim("wheel", [V.waterwheel(i) for i in range(4)], wx, wy, .16, base=wy + 34)
    blockers.append(("rect", wx + 2, wy + 10, wx + 40, wy + 34))

    # ---------------------------------------------------------------- the way in from home: an arch with bunting
    arch = F.gate_arch()
    gx, gy_ = GATE
    prop("arch", arch, gx, gy_, gy_ + arch.height - 1)
    for px_ in (gx + 7, gx + arch.width - 14):
        blockers.append(("rect", px_, gy_ + arch.height - 5, px_ + 6, gy_ + arch.height - 1))

    # ---------------------------------------------------------------- the square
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
    st = V.market_stall()
    sx, sy = STALL
    shade(ground, (sx + 1, sy + 40, sx + 45, sy + 46))
    prop("stall", st, sx, sy, sy + 42)
    blockers.append(("rect", sx + 2, sy + 34, sx + 43, sy + 42))
    bench = render(HS.BENCH, {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.BARK[1]})
    for x, y in BENCHES + [(400, 300), (232, 452)]:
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
    # bunting from lamp to lamp across the square, up high where it's drawn over everyone
    for i, ((x0, b0), (x1, b1)) in enumerate((((216, 272), (322, 272)), ((212, 200), (326, 200)))):
        bt = V.bunting(x1 - x0 - 4, sag=9, seed=i * 2)
        prop(f"bunting{i}", bt, x0 + 2, b0 - 31, b0 + 1, wind=(bt.h, .5, 3.1))

    # ---------------------------------------------------------------- the old oak and its bench
    oak = F.old_oak()
    ox, oy = OAK
    shade(ground, (ox + 30, oy + 76, ox + 74, oy + 84))
    p = prop("oak", oak, ox, oy, oy + oak.height - 1, wind=(oak.height - 16, .6, 4.2), fade=True)
    blockers.append(("ellipse", ox + 52, oy + 79, 12, 3))
    rb = V.ring_bench()
    prop("ringbench", rb, ox + 32, oy + 76, oy + 86)
    M_picnic(ground, ox + 4, oy + 92)

    # ---------------------------------------------------------------- the Honey Bun's terrace
    pg, pg_lit = V.pergola(), V.pergola(lit=True)
    px0, py0 = 136, 132
    sprites["pergola_lit"] = pg_lit.img
    p = prop("pergola", pg, px0, py0, py0 + 12)                  # drawn behind whoever sits under it: the beam is above their heads
    p["night"] = "pergola_lit"
    p["glow"] = [[px0 + x, py0 + y, 7, .14] for x, y in pg.info["bulbs"][::3]]
    for x in (px0 + 4, px0 + pg.w - 9):
        blockers.append(("rect", x, py0 + pg.h - 3, x + 4, py0 + pg.h - 1))
    cafe, stool = render(CAFE, CAFE_PAL), render(STOOL, STOOL_PAL)
    for tx, ty in ((156, 148), (190, 154)):
        prop("cafe", cafe, tx, ty)
        prop("stool", stool, tx - 8, ty + 7)
        prop("stool", stool, tx + 16, ty + 7)
        blockers.append(("rect", tx - 6, ty + 10, tx + 22, ty + 13))
    sack = TP.sack().img
    prop("sack", sack, 24, 156)
    prop("sack", sack, 32, 158)

    # ---------------------------------------------------------------- Ada's yard by the mill
    sh = V.sawhorse()
    prop("sawhorse", sh, 156, 392)
    blockers.append(("rect", 156, 400, 181, 405))
    tp_ = V.timber_pile()
    prop("timber", tp_, 190, 366)
    blockers.append(("rect", 190, 378, 219, 385))
    wb = V.workbench()
    prop("workbench", wb, 140, 360)
    blockers.append(("rect", 140, 372, 169, 379))

    # ---------------------------------------------------------------- Clinic Hill: the paddock, the orchard
    px0_, py0_, px1_, py1_ = PADDOCK
    top_f = F.picket_fence((px1_ - px0_) // 7 + 1)
    prop("pfence_t", top_f, px0_, py0_)
    blockers.append(("rect", px0_, py0_ + 8, px1_ + 4, py0_ + 11))
    n = (py1_ - py0_ - 12) // 6
    sf = HS.side_fence(n)
    prop("pfence_r", sf, px1_ + 1, py0_ + 6, py0_ + 6 + sf.height - 1)
    blockers.append(("rect", px1_ + 1, py0_ + 8, px1_ + 5, py0_ + 6 + sf.height - 1))
    gap0, gap1 = px0_ + 22, px0_ + 46
    bl_f = F.picket_fence((gap0 - px0_) // 7)
    br_f = F.picket_fence((px1_ - gap1) // 7 + 1)
    prop("pfence_bl", bl_f, px0_, py1_ - 11)
    prop("pfence_br", br_f, gap1, py1_ - 11)
    blockers.append(("rect", px0_, py1_ - 3, gap0 - 1, py1_))
    blockers.append(("rect", gap1 + 1, py1_ - 3, px1_ + 4, py1_))
    gp = HS.gate_post()
    for gx_ in (gap0 - 3, gap1 - 4):
        prop("gatepost", gp, gx_, py1_ - 17)
        blockers.append(("rect", gx_ + 1, py1_ - 3, gx_ + 5, py1_))
    sf2 = HS.side_fence(n)
    prop("pfence_l", sf2, px0_ - 2, py0_ + 6, py0_ + 6 + sf2.height - 1)
    blockers.append(("rect", px0_ - 2, py0_ + 8, px0_ + 2, py0_ + 6 + sf2.height - 1))
    tr, hay = render(TROUGH, TROUGH_PAL), render(HAY, HAY_PAL)
    shade(ground, (px0_ + 36, py0_ + 28, px0_ + 54, py0_ + 32))
    prop("trough", tr, px0_ + 38, py0_ + 22)
    blockers.append(("rect", px0_ + 39, py0_ + 26, px0_ + 52, py0_ + 30))
    prop("hay", hay, px1_ - 18, py0_ + 56)
    blockers.append(("rect", px1_ - 17, py0_ + 59, px1_ - 7, py0_ + 63))

    # ---------------------------------------------------------------- the store's yard: barrels, crates, the post box, a cat
    bl, cr, mb = TP.barrel(), TP.crate(), TP.mailbox()
    sx, sy = BUILDINGS["store"][1]
    for i, (x, y, im, nm) in enumerate(((sx + 104, sy + 104, bl, "barrel"), (sx + 114, sy + 108, cr, "crate"),
                                         (sx + 106, sy + 116, cr, "crate"), (sx + 2, sy + 104, bl, "barrel"))):
        shade(ground, (x, y + im.height - 3, x + im.width, y + im.height + 1))
        prop(nm, im, x, y)
        blockers.append(("rect", x + 1, y + im.height - 4, x + im.width - 2, y + im.height - 1))
    anim("cat", [V.cat(0), V.cat(1)], sx + 112, sy + 101, 1.3, base=sy + 120)
    mx, my = sx + 96, sy + 124
    prop("mailbox", mb, mx, my)
    blockers.append(("rect", mx + 2, my + 12, mx + 6, my + 14))

    # ---------------------------------------------------------------- Theo's family's garden: hens, washing, Gran's rocker
    hx0, hy0, hx1, hy1 = 522, 618, 578, 676                  # the hen run
    run_f = F.picket_fence((hx1 - hx0) // 7 + 1)
    prop("runfence", run_f, hx0, hy1 - 11)
    blockers.append(("rect", hx0, hy1 - 3, hx1 + 4, hy1))
    rs = HS.side_fence((hy1 - hy0 - 12) // 6)
    prop("runside", rs, hx0 - 2, hy0, hy0 + rs.height - 1)
    blockers.append(("rect", hx0 - 2, hy0 + 2, hx0 + 2, hy0 + rs.height - 1))
    for i, (x, y, brown, per) in enumerate(((534, 636, False, .7), (552, 650, True, .9), (542, 658, False, .55))):
        a = anim(f"hen{'b' if brown else 'w'}{i}", [V.hen(0, brown), V.hen(1, brown), V.hen(0, brown)], x, y, per)
    wl_ = V.washing_line()
    prop("washing", wl_, 506, 736, 736 + wl_.h - 1, wind=(wl_.info["bend"], 1.0, 2.2))
    for x in (507, 559):
        blockers.append(("rect", x, 764, x + 3, 766))
    rk = V.rocker()
    prop("rocker", rk, 446, 688, 714)
    blockers.append(("rect", 446, 710, 467, 715))
    yb = V.yarn_basket()
    prop("yarn", yb, 470, 708)

    # ---------------------------------------------------------------- by the pond: Basil's easel, ducks, reeds
    ez = V.easel()
    prop("easel", ez, 112, 752)
    blockers.append(("rect", 113, 778, 130, 783))
    for i, (x, y, kind, flip, per) in enumerate(((70, 704, "duck", False, .8), (86, 710, "duckling", False, .6),
                                                  (96, 712, "duckling", False, .7), (160, 724, "duck", True, .9))):
        anim(f"duck{i}", [M.duck(kind, 0, flip), M.duck(kind, 1, flip)], x, y, per)
    for i, (x, y) in enumerate(((36, 740), (50, 754), (212, 730), (196, 748), (30, 670), (220, 706))):
        r = F.reeds(1500 + i, 13, 20)
        prop(f"reeds{i}", r, x, y - r.height + 1, y, wind=(r.height - 3, 1.3, 2.7))
    jp = TP.jetty_post().img
    for x, y in ((JETTY[0] - 3, JETTY[3] - 8), (JETTY[1] - 2, JETTY[3] - 8)):
        prop("jettypost", jp, x, y)
    bpost = V.bridge_post()
    for x, y in ((sb0 - 2, by0 - 6), (sb1 - 3, by0 - 6), (sb0 - 2, by1 - 4), (sb1 - 3, by1 - 4)):
        prop("bpost", bpost, x, y)
        blockers.append(("rect", x, y + 5, x + 5, y + 7))

    # ---------------------------------------------------------------- along Market Row: an allotment, Bram's bees
    sc = M.scarecrow()
    sc = sc.img if hasattr(sc, "img") else sc
    prop("scarecrow", sc, 246, 644, wind=(12, .6, 2.6))
    blockers.append(("rect", 252, 668, 256, 671))
    hs_ = F.hive_stand()
    for i, x in enumerate((352, 374)):
        prop("hive", hs_, x, 648)
        blockers.append(("rect", x + 2, 668, x + 17, 672))
    skep = F.skep()
    prop("skep", skep, 396, 658)
    blockers.append(("rect", 397, 668, 411, 672))

    # ---------------------------------------------------------------- the way south, with a sign
    s_ = F.sign("down")
    prop("sign_s", s_, 346 - s_.width // 2, 806 - s_.height + 1, 806)
    blockers.append(("ellipse", 346, 805, 3, 2))

    # ---------------------------------------------------------------- planters, hedges, odds and ends
    for i, (x, y) in enumerate(((112, 168), (210, 476), (476, 500), (290, 168), (520, 600))):
        pl = TP.planter(20 + i)
        prop(f"planter{i}", pl.img, x, y, wind=(8, .5, 2.4))
        blockers.append(("rect", x, y + 10, x + pl.w - 1, y + 14))
    for i, (x, y, w) in enumerate(((400, 786, 120), (14, 568, 30))):
        hg = M.hedge(w, seed=30 + i)
        hg = hg.img if hasattr(hg, "img") else hg
        prop(f"hedge{i}", hg, x, y - hg.height + 1)
        blockers.append(("rect", x + 2, y - 6, x + w - 3, y))

    # ---------------------------------------------------------------- trees
    trees = [  # seed, x, base, kind
        (1205, 532, 236, "apple"), (1209, 424, 214, "pear"), (1201, 232, 134, "lilac"), (1202, 352, 136, "pink"),
        (1203, 30, 300, "green"), (1204, 246, 478, "pink"), (1206, 410, 600, "green"), (1207, 566, 588, "lilac"),
        (1208, 30, 640, "green"), (1210, 260, 808, "lilac"), (1211, 430, 812, "green"), (1212, 562, 806, "peach"),
        (1213, 220, 340, "green"), (1214, 372, 520, "lilac"), (1215, 22, 470, "pink"), (1216, 560, 380, "green"),
        (1217, 172, 548, "pink"), (1218, 372, 304, "green"),
    ]
    for seed, x, base, kind in trees:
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

    # bushes, flowers, grass, ferns, rocks
    for i, (x, y) in enumerate(((150, 100), (226, 96), (360, 210), (250, 540), (40, 590), (540, 700), (16, 400),
                                (380, 760), (120, 520), (396, 170), (560, 460))):
        b = F.bush(1700 + i, berries=0 if i % 3 else 5,
                   bloom=((255, 236, 244), (240, 170, 200), (255, 255, 255)) if i % 2 == 0 else None)
        shade(ground, (x, y + b.height - 5, x + b.width, y + b.height + 2))
        prop(f"bush{i}", b, x, y)
        blockers.append(("ellipse", x + b.width // 2, y + b.height - 5, b.width // 2, 4))
    for i, (x, y) in enumerate(((490, 520), (510, 532), (530, 520), (550, 544), (500, 548), (540, 556), (520, 508),
                                (560, 528))):
        f = F.tall_flowers(1800 + i)
        prop(f"jflowers{i}", f, x, y, wind=(f.height - 1, 1.1, 2.1))
    for i, (x, y) in enumerate(((200, 112), (330, 112), (20, 240), (240, 330), (110, 420), (190, 610), (520, 760),
                                (24, 720), (140, 800), (400, 180), (360, 560), (260, 640), (480, 260), (80, 600),
                                (560, 560), (420, 680))):
        f = F.flower_patch(1900 + i % 8, w=15, n=6)
        prop(f"patch{i % 8}", f, x, y, wind=(f.height - 2, .7, 2.2))
    for i, (x, y) in enumerate(((330, 330), (60, 380), (520, 300), (240, 700), (40, 790), (430, 760))):
        g = F.tall_grass(1950 + i)
        prop(f"grass{i}", g, x, y, wind=(g.height - 1, 1.0, 1.9))
    stone = render(F.STONE_ROWS, F.STONE_PAL)
    for x, y in ((232, 420), (346, 404), (100, 500), (566, 284), (556, 322), (20, 520)):
        prop("rock", stone, x, y)
        blockers.append(("ellipse", x + 4, y + 4, 5, 2))
    fern = render(F.FERN, F.FERN_PAL)
    for x, y in ((150, 760), (230, 774), (8, 640), (372, 700), (100, 450), (380, 230)):
        prop("fern", fern, x, y, wind=(fern.height - 1, .8, 2.3))

    extra = {"water": water, "pond": pond, "curve": curve, "face": face, "side": side, "steps": steps,
             "bridges": [(sb0, sb1, by0, by1), (fb0, fb1, fy0, fy1), JETTY[:4]], "doors": doors,
             "fountain": [fx + fo.info["jet"][0], fy + fo.info["jet"][1]], "hive": [372, 652],
             "smoke": [[104, 60], [430, 438], [500, 612], [83, 350], [260, 488]]}
    return ground, sprites, props, blockers, extra


def M_picnic(img, x, y):
    M.picnic(img, x, y)
