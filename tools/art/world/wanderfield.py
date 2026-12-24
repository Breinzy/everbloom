"""Wanderfield: through the woven gate at the top of the ranch, the big wild field
where the Everbloom's little ones go when they're grown. Nobody's fed here and
nothing's locked. Every kind has the place it likes: the owls' great oak at the top,
the red pandas' climbing tree, a ferny hollow for the hedgehogs, the bunnies' burrow
bank, warm flat rocks where the foxes nap in a heap, open grass for the deer, and a
pond with a mud slide for the otters. By the gate: the book of everyone, and the
basket they leave their finds in. One trail loops round the lot.

It grows as they come: wildflowers at ten, a bigger pond at twenty-five, lanterns
in the trees at fifty (build(stage) with stage 0..3).

    build(stage) -> ground, sprites, props, blockers, extra      (like meadow)
    python3 -m world.wanderfield out.png [stage]     a preview with everything on it
"""
import math
import random
import sys

from PIL import Image

from pixel import check, render, zoom
from world import forest as F, shore as SH, ridge as RG, ranch as R, meadow as MD, glade as GL, everbloom as EB, town as T
from world.paint import rgba, mix, shade, puffs
from world.town import Sprite

W, H = 560, 704
SW, SH_ = 180, 234
AREAS = [["The Climbing Tree", "The Great Oak", "The Long Grass"],
         ["Fern Hollow", "The Trail", "The Otters’ Pond"],
         ["Burrow Bank", "The Gate", "The Warm Rocks"]]

GATE = (270, 660)                          # the gate's middle, its foot
BOOK = (216, 644)                          # the book stand's foot, centre
BASKET = (325, 644)                        # the basket's foot, centre
OAK = (272, 214)                           # the great oak's foot
CLIMB = (104, 262)                         # the climbing tree's foot
BANK = (38, 548, 158, 46)                  # burrow bank: left, foot, width, height
ROCKS = (440, 572)                         # the warm rocks: the middle of the heap
HOLLOW = (92, 398, 62, 40)                 # fern hollow
GLADE = (432, 178, 78, 48)                 # the long grass, where the deer graze
POND = (392, 380, 82, 44)                  # centre, radii
BIG = (390, 384, 104, 58)                  # and at twenty-five
SLIDE = (352, 306)                         # the top of the mud slide
TRAILS = [
    [(270, 706), (270, 660), (268, 630), (264, 596)],
    [(264, 596), (230, 584), (204, 560), (194, 520), (190, 480), (180, 440), (172, 400), (172, 350), (182, 306), (206, 268), (240, 244), (274, 236)],
    [(264, 596), (306, 584), (346, 552), (380, 520), (424, 496), (468, 480), (498, 454), (512, 410), (512, 350), (500, 304), (470, 268), (420, 250), (360, 240), (274, 236)],
    [(264, 596), (258, 550), (262, 500), (266, 456), (272, 410), (268, 360), (260, 310), (262, 270), (274, 236)],
]

MEAD = [(206, 220, 126), (176, 202, 104), (146, 180, 92), (112, 154, 80)]       # tall grass, gone gold at the tips
SAND = [(250, 236, 208), (230, 208, 176), (198, 172, 144), (158, 132, 114)]     # the warm rocks
SAND_OUT = (92, 70, 66)
POPPY, CORN, BUTTER, DAISY = MD.POPPY, MD.CORNFLOWER, MD.BUTTERCUP, MD.DAISY
LUPIN = ((198, 156, 240), (150, 106, 206))
PINKS = ((255, 176, 208), (232, 120, 168))
FONT = dict(R.FONT, **{
    "P": ["xx.", "x.x", "xx.", "x..", "x.."],
    "W": ["x...x", "x...x", "x.x.x", "xx.xx", "x...x"], "D": ["xx.", "x.x", "x.x", "x.x", "xx."],
    "F": ["xxx", "x..", "xx.", "x..", "x.."], "I": ["x", "x", "x", "x", "x"],
})
R.FONT.update(FONT)


def put(img, x, y, c):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < img.width and 0 <= y < img.height:
        img.putpixel((x, y), rgba(c))


# ------------------------------------------------------------------ the edge of the field
def edge(x, y):
    """How far inside the field a point is: the woods lean in and out all round."""
    left = 26 + 11 * math.sin(y * .021 + 1) + 5 * math.sin(y * .057 + 2)
    right = W - 24 - 10 * math.sin(y * .019 + 2.4) - 5 * math.sin(y * .061)
    top = 66 + 9 * math.sin(x * .024 + .6) + 4 * math.sin(x * .07)
    bottom = H - 38 - 7 * math.sin(x * .027 + 1.4) - 3 * math.sin(x * .08)
    return min(x - left, right - x, y - top, bottom - y)


def leafy(circles, ramp, out, seed):
    return puffs(circles, ramp, out, seed=seed, ticks=.06)


def shade_under(img, cx, cy, rx, ry):
    """The leafy dark up inside a crown, seen between the limbs."""
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
            if d <= 1:
                put(img, x, y, F.DEEP[3] if d < .6 or (x + y) % 2 else F.DEEP[2])


def moss_on(img, x, top, seed):
    """Moss lying along the top of a bough at x, with bits hanging over."""
    v = math.sin(x * .31 + seed) + .6 * math.sin(x * .83 + seed * 2)
    if v < -.35:
        return
    n = 2 + (v > .3) + (v > .9) + (x * 7 + seed) % 3 // 2
    for k in range(n):
        put(img, x, top + k, EB.MOSS[0] if k == 0 else EB.MOSS[1] if k < n - 1 else mix(EB.MOSS[1], F.LEAF_OUT, .35))


def lane(x, y):
    return abs(x - GATE[0]) < 26 and y > H - 70


# ------------------------------------------------------------------ the great oak
def great_oak(lanterns=False):
    """Older than the ranch: a trunk three people couldn't reach round, long bare
    boughs either side at different heights, a hollow, and a crown like a hill.
    perches: where an owl's feet go."""
    ramp, out = F.LEAF, F.LEAF_OUT
    cs = [(34, 48, 20), (68, 34, 23), (108, 30, 24), (146, 38, 21), (52, 20, 18), (90, 14, 20), (128, 18, 18), (16, 66, 15), (168, 62, 16),
          (44, 66, 20), (134, 62, 20), (74, 58, 19), (106, 56, 19), (28, 82, 12), (156, 78, 12)]
    back, _ = leafy([(x, y - 6, r) for x, y, r in cs[:9]], F.DEEP, out, 71)
    crown, _ = leafy(cs, ramp, out, 72)
    WW, HH = crown.width + 34, 158
    img = Image.new("RGBA", (WW, HH), (0, 0, 0, 0))
    cx, yf = WW // 2, HH - 62
    shade_under(img, cx, yf - 8, 44, 18)
    t = EB.bole(60, 26, flare=6, seed=9)
    img.alpha_composite(t, (cx - t.width // 2, yf))
    EB.fork(img, cx, yf, 26, 24, 24)
    EB.roots(img, cx, HH - 3, 18, [11, 11, 10, 9, 7, 6, 4, 3, 5, 5, 4, 3, 2, 1])
    img.alpha_composite(back, (17, 0))
    img.alpha_composite(crown, (17, 7))
    perches = []

    def bough(pts, w0, w1):
        n = 0
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n += max(1, int(abs(x1 - x0)))
        k = 0
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            L = max(1, int(abs(x1 - x0)))
            for i in range(L + 1):
                f = i / L
                x, y = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f
                w = w0 + (w1 - w0) * (k + i) / n
                for d in range(int(w) + 1):
                    c = EB.TRUNK[0] if d < 1 else EB.TRUNK[1] if d < w * .55 else EB.TRUNK[2] if d < w * .85 else EB.TRUNK[3]
                    put(img, x, y + d, c)
                put(img, x, y - 1, EB.OUT)
                put(img, x, y + int(w) + 1, EB.OUT)
                moss_on(img, int(x), int(round(y)), 3)
            k += L
    lb = [(cx - 12, yf + 14), (cx - 34, yf + 8), (cx - 62, yf + 6), (cx - 80, yf + 1)]
    rb = [(cx + 12, yf + 26), (cx + 34, yf + 21), (cx + 58, yf + 20), (cx + 76, yf + 14)]
    bough(lb, 7, 3)
    bough(rb, 7, 3)
    for (ex, ey), s in ((lb[-1], -1), (rb[-1], 1)):             # a spray of leaves at each tip
        tip, _ = puffs([(8, 9, 7), (17, 8, 6), (12, 14, 6)], ramp, out, seed=ex)
        img.alpha_composite(tip, (int(ex + (0 if s > 0 else -tip.width + 3)), ey - 9))
    perches = [(cx - 28, yf + 8), (cx - 46, yf + 6), (cx + 30, yf + 21), (cx + 50, yf + 20), (cx - 63, yf + 6), (cx + 66, yf + 17)]
    EB.hollow(img, cx - 1, HH - 34, 4.6, 6.4)
    glow = []
    if lanterns:
        for x, s in ((cx - 54, 10), (cx + 40, 8), (cx + 72, 6), (cx - 20, 6), (cx + 12, 9)):
            ys = [y for y in range(yf + 2) if img.getpixel((x, y))[3]]
            y = (yf + 13 if x < cx - 20 else yf + 25 if x > cx + 20 else max(ys)) + 1
            EB.lantern(img, x, y, s)
            glow.append((x, y + s + 2))
    img.perches, img.glow, img.hole = perches, glow, (cx - 1, HH - 34)
    return img


# ------------------------------------------------------------------ the climbing tree
def climbing_tree(lanterns=False):
    """An old tree that fell over once and carried on growing: a fat mossy trunk
    lying low along the ground, then up. Red pandas drape themselves on it.
    beds: where one lies (the feet of a sitting one), left to right."""
    img = Image.new("RGBA", (136, 112), (0, 0, 0, 0))
    ramp, out = [(176, 214, 112), (124, 180, 86), (84, 146, 78), (56, 112, 70)], F.LEAF_OUT
    pts = [(16, 100), (26, 84), (40, 74), (58, 70), (78, 66), (94, 56), (104, 42)]
    ws = [17, 15, 14, 13, 12, 11, 9]
    back, _ = leafy([(24, 26, 16), (50, 18, 16), (74, 26, 15), (40, 36, 15)], F.DEEP, out, 81)
    img.alpha_composite(back, (46, 0))
    spine = []
    for (p, q, w0, w1) in zip(pts, pts[1:], ws, ws[1:]):
        L = int(math.hypot(q[0] - p[0], q[1] - p[1]) * 2)
        for i in range(L):
            f = i / L
            spine.append((p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, w0 + (w1 - w0) * f))
    body = {}
    for x, y, w in spine:
        r = w / 2
        for yy in range(int(y - r) - 1, int(y + r) + 2):
            for xx in range(int(x - r) - 1, int(x + r) + 2):
                d = math.hypot(xx + .5 - x, yy + .5 - y)
                if d <= r and yy < 109:
                    v = (yy + .5 - y) / r
                    if (xx, yy) not in body or v < body[(xx, yy)]:
                        body[(xx, yy)] = v
    for x in range(4, 32):                                       # its old roots, half out of the ground
        for y in range(98, 109):
            if ((x - 17) / 14) ** 2 + ((y - 109) / 11) ** 2 <= 1:
                body.setdefault((x, y), (y - 100) / 9)
    for (x, y), v in body.items():
        c = EB.TRUNK[0] if v < -.45 else EB.TRUNK[1] if v < .15 else EB.TRUNK[2] if v < .65 else EB.TRUNK[3]
        if v > -.4 and (x + (y * 3) % 7) % 9 == 0:
            c = EB.TRUNK[2] if v < .3 else EB.TRUNK[3]
        put(img, x, y, c)
    for (x, y) in body:
        if any((x + a, y + b) not in body for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            put(img, x, y, EB.OUT)
    for x in range(12, 96):                                      # moss, thick along the top
        ys = [y for (xx, y) in body if xx == x]
        if ys:
            moss_on(img, x, min(ys) + 1, 6)
            if x % 3:
                moss_on(img, x, min(ys) + 2, 6)
    crown, _ = leafy([(18, 30, 14), (42, 20, 17), (68, 28, 15), (30, 44, 13), (56, 42, 14), (78, 42, 10)], ramp, out, 82)
    img.alpha_composite(crown, (46, 2))
    glow = []
    if lanterns:
        for x, y, s in ((62, 78, 8), (84, 74, 6), (128, 50, 7)):
            EB.lantern(img, x, y, s)
            glow.append((x, y + s + 2))
    img.beds, img.glow = [(44, 70), (64, 66), (82, 61)], glow
    return img


# ------------------------------------------------------------------ the burrow bank
def burrow_bank():
    """A grassy bank with its front fallen away to earth, and four front doors.
    holes: the middle of each doorway's sill."""
    _, _, w, h = BANK
    hh = h + 10
    img = Image.new("RGBA", (w, hh), (0, 0, 0, 0))
    rnd = random.Random(15)
    foot = hh - 4
    top = [foot - (h - 6) * math.sqrt(max(0, 1 - abs((x - w / 2) / (w / 2)) ** 2.6)) - 2.2 * math.sin(x * .11) - 1.2 * math.sin(x * .31) for x in range(w)]
    lip = [t + 13 + 2.4 * math.sin(x * .17 + 1) + 1.5 * math.sin(x * .43) for x, t in enumerate(top)]
    for x in range(1, w - 1):
        for y in range(int(top[x]), foot + 1):
            if top[x] > foot - 3:
                continue
            u = (x - w / 2) / (w / 2)
            if y < lip[x]:
                c = F.GRASS[0] if y < top[x] + 3 else F.GRASS[1]
                if y > lip[x] - 2.2:
                    c = F.GRASS[3]
                elif (x * 5 + y * 3) % 13 == 0:
                    c = F.GRASS[2]
            else:
                f = (y - lip[x]) / max(1, foot - lip[x])
                c = F.DIRT[3] if f < .14 else F.DIRT[2] if f < .55 or u > .55 else F.DIRT[1]
                if (x * 7 + y * 11) % 23 == 0:
                    c = F.DIRT[3]
                elif (x * 13 + y * 5) % 31 == 0:
                    c = F.DIRT[0]
            put(img, x, y, c)
    for x in range(2, w - 2):                                    # grass hanging over the edge
        if lip[x] < foot - 4 and (x * 7) % 5 < 2:
            for k in range(rnd.randrange(1, 5)):
                put(img, x, lip[x] + k, F.GRASS[2] if k < 2 else F.GRASS[3])
    for x, l in ((20, 6), (66, 9), (100, 7), (137, 5)):          # roots, and pebbles
        for k in range(l):
            put(img, x + math.sin(k * .8), lip[x] + 1 + k, F.BARK[2])
    for x, y in ((33, 38), (74, 44), (112, 40), (128, 46), (50, 47)):
        for dx, dy, c in ((0, 0, 0), (1, 0, 1), (0, 1, 1), (1, 1, 2)):
            put(img, x + dx, y + dy, F.STONE[c])
    holes = []
    for x, y, rx, ry in ((38, foot - 7, 7.5, 8), (68, foot - 10, 7, 7.5), (97, foot - 6, 8, 8.5), (125, foot - 9, 6.5, 7)):
        for yy in range(int(y - ry) - 2, y + 4):
            for xx in range(int(x - rx) - 2, int(x + rx) + 3):
                d = ((xx + .5 - x) / rx) ** 2 + ((yy + .5 - y) / ry) ** 2
                if yy <= y and d <= 1:
                    put(img, xx, yy, F.HOLE if d < .74 else (58, 42, 44))
                elif yy <= y and d <= 1.34:
                    put(img, xx, yy, F.DIRT[0] if yy < y - ry * .4 else F.DIRT[1])
                elif yy > y and abs(xx + .5 - x) < rx + 2 - (yy - y) * .6:       # the doorstep, worn smooth
                    put(img, xx, yy, F.DIRT[0] if yy == y + 1 else F.DIRT[1])
        holes.append((x, y))
    for x in range(w):                                           # an outline, softer where grass meets grass
        ys = [y for y in range(hh) if img.getpixel((x, y))[3]]
        if ys:
            put(img, x, ys[0] - 1, mix(F.GRASS[3], F.LEAF_OUT, .45))
            put(img, x, ys[-1] + 1, mix(F.DIRT[3], F.GRASS[3], .5))
    for sx, sd in ((14, 1), (52, 3), (83, 5), (111, 2), (144, 6)):
        f = F.flower_patch(sd, w=13, n=5)
        img.alpha_composite(f, (max(0, min(w - f.width, sx - 6)), max(0, int(top[min(w - 1, sx)]) - 1)))
    img.holes = holes
    return img


# ------------------------------------------------------------------ the warm rocks
def warm(img):
    """Granite, turned to sandstone that's been in the sun all day."""
    pairs = dict(zip([tuple(c) for c in RG.ROCK], SAND))
    p = img.load()
    for y in range(img.height):
        for x in range(img.width):
            c = p[x, y][:3]
            if p[x, y][3]:
                p[x, y] = rgba(pairs[c] if c in pairs else SAND_OUT if c == tuple(RG.ROCK_OUT) else c)
    return img


def slab(seed, w, h):
    return warm(RG.rock(seed, w, h, moss=False, plane=.62))


# ------------------------------------------------------------------ the gate, the book, the basket
def woven_gate(sign="WANDERFIELD", lights=False):
    """Two young trees, bent together years ago and woven into an arch, blossom all
    over it, and a little board hung in the middle."""
    img = Image.new("RGBA", (76, 66), (0, 0, 0, 0))
    cx, foot = 38, 63
    pix = {}
    for s in (-1, 1):
        for strand, (off, wob, ph) in enumerate(((0, 1.6, 0), (3, 1.8, 2.4))):
            for i in range(0, 260):
                f = i / 259
                a = f * math.pi / 2
                x = cx + s * ((26 + off * (1 - f)) * math.cos(a * .98) ** .62 if f < 1 else 0)
                y = foot - (foot - 13) * math.sin(a) ** .8
                x += s * wob * math.sin(f * 11 + ph) * .8
                w = 3.2 * (1 - f * .45)
                for d in range(-2, 3):
                    if abs(d) <= w / 2:
                        pix[(int(round(x + d)), int(round(y)))] = EB.TRUNK[0] if d < 0 and s < 0 else EB.TRUNK[1] if d <= 0 else EB.TRUNK[2]
                        pix.setdefault((int(round(x)), int(round(y + d))), EB.TRUNK[1])
    for (x, y), c in pix.items():
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + a, y + b) not in pix:
                put(img, x + a, y + b, EB.OUT)
    for (x, y), c in pix.items():
        put(img, x, y, c)
    for s in (-1, 1):                                            # its roots
        for k in range(5):
            put(img, cx + s * (30 + k), foot - (2 if k < 2 else 1), EB.TRUNK[1]); put(img, cx + s * (30 + k), foot, EB.OUT)
    rnd = random.Random(8)
    spots = [(cx + s * (26 * math.cos(a) ** .62), foot - 50 * math.sin(a) ** .8) for s in (-1, 1) for a in (1.5, 1.28, 1.05, .8, .55)]
    leaf = []
    for i, (x, y) in enumerate(spots):
        leaf.append((x + rnd.uniform(-1, 1), y - 2 + rnd.uniform(-1, 1), rnd.uniform(5.2, 7.4) if i % 5 < 3 else rnd.uniform(3.6, 4.8)))
    crown, (ox, oy) = puffs(leaf, F.PINK, F.PINK_OUT, seed=5)
    F._sprinkle(crown, F.PINK, 6, n=.05)
    img.alpha_composite(crown, (max(0, ox), max(0, oy)))
    s = Sprite(76, 66)
    s.img = img
    tw = R.text_width(sign)
    bx0, bx1, by0, by1 = cx - tw // 2 - 4, cx - tw // 2 + tw + 3, 21, 31
    for x in (bx0 + 5, bx1 - 5):
        for y in range(12, by0):
            put(img, x, y, (226, 200, 150) if y % 2 else (180, 148, 104))
    for y in range(by0, by1 + 1):
        for x in range(bx0, bx1 + 1):
            corner = x in (bx0, bx1) and y in (by0, by1)
            if corner:
                continue
            edge_ = x in (bx0, bx1) or y in (by0, by1)
            put(img, x, y, T.PLANK_OUT if edge_ else T.PLANK[0] if y == by0 + 1 else T.PLANK[2] if y == by1 - 1 else T.PLANK[1])
    x = cx - tw // 2
    for ch in sign:
        g = R.FONT[ch]
        for j, row in enumerate(g):
            for i, v in enumerate(row):
                if v == "x":
                    put(img, x + i, by0 + 3 + j, (236, 110, 140) if ch == "♥" else (96, 54, 46))
        x += len(g[0]) + 1
    img.glow = []
    if lights:
        for x in (cx - 24, cx + 24):
            EB.lantern(img, x, 22, 5)
            img.glow.append((x, 29))
    return img


def gate_leaf(shut=True):
    """The gate itself: a low wicket of bent sticks. Shut, it's all over ivy."""
    s = Sprite(44 if shut else 14, 22)
    w = s.img.width
    img = s.img
    for y in (6, 14):
        for x in range(1, w - 1):
            put(img, x, y, EB.TRUNK[0]); put(img, x, y + 1, EB.TRUNK[2]); put(img, x, y - 1, EB.OUT); put(img, x, y + 2, EB.OUT)
    for i, x in enumerate(range(2, w - 1, 5)):
        t = 1 + abs((i - (w // 10))) % 3
        for y in range(t, 21):
            put(img, x, y, EB.TRUNK[0]); put(img, x + 1, y, EB.TRUNK[1]); put(img, x - 1, y, EB.OUT); put(img, x + 2, y, EB.OUT)
        put(img, x, t - 1, EB.OUT); put(img, x + 1, t - 1, EB.OUT); put(img, x, 21, EB.OUT); put(img, x + 1, 21, EB.OUT)
    if shut:
        rnd = random.Random(3)
        for i in range(74):
            x = rnd.gauss(22, 13)
            y = 3 + 7 * abs(math.sin(x * .2)) + rnd.uniform(-2, 9)
            c = rnd.choice((F.LEAF[1], F.LEAF[2], F.LEAF[2], F.LEAF[3], F.LEAF[0]))
            for dx, dy in ((0, 0), (1, 0), (0, 1)):
                if 1 <= x + dx < w - 1 and y + dy < 20:
                    put(img, x + dx, y + dy, c)
        for x, y in ((9, 6), (24, 10), (35, 5)):
            for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
                put(img, x + dx, y + dy, (255, 255, 255))
            put(img, x, y, (255, 214, 90))
    return img


BOOK_ROWS = check([
    "......kkkkkkkkkkkk......",
    "....kkRRRRRRRRRRRRkk....",
    "..kkRRRrRRRRrRRRRrRRkk..",
    ".kRRRRrRRRRrRRRRrRRRRRk.",
    "kRRrRRRRrRRRRrRRRRrRRRRk",
    "krrrrrrrrrrrrrrrrrrrrrrk",
    ".kkkkkkkkkkkkkkkkkkkkkk.",
    "....kPk..........kPk....",
    "....kPk..........kPk....",
    "....kPk.kkk..kkk.kPk....",
    "....kPkkWWWkkWWWkkPk....",
    "....kPkWWWWWWWWWWkPk....",
    "....kPkWllWWWllWWkPk....",
    "....kPkWWWWwWWWWWkPk....",
    "....kPkWllWwWllWWkPk....",
    "....kPkWWWWwWWWWWkPk....",
    "....kPkBWWWwWWWWBkPk....",
    "....kPkBBBBBBBBBBkPk....",
    "...kkPkkkkkkkkkkkkPkk...",
    "...kPPPPPPPPPPPPPPPPk...",
    "...kppppppppppppppppk...",
    "....kkkkkpPPPPpkkkkk....",
    "........kpPPPPpk........",
    "........kpPPPPpk........",
    "........kpPPPPpk........",
    ".......kkpPPPPpkk.......",
    "......kppPPPPPPppk......",
    "......kkkkkkkkkkkk......",
], "the book by the gate")
BOOK_PAL = {"k": (70, 44, 46), "R": (126, 178, 120), "r": (92, 142, 98), "P": (196, 142, 92), "p": (152, 104, 70),
            "W": (255, 250, 236), "w": (222, 208, 188), "l": (178, 156, 160), "B": (214, 92, 112)}


def basket(fill=0):
    """The finds basket on its stump: empty, a few things in it, or heaped."""
    img = Image.new("RGBA", (28, 30), (0, 0, 0, 0))
    st = F.stump(6, w=22)
    img.alpha_composite(st, (3, 30 - st.height))
    B = [(240, 202, 134), (214, 168, 100), (176, 128, 76), (112, 74, 50)]
    y0 = 9
    for x in range(4, 24):                                       # the handle
        d = 1 - ((x + .5 - 14) / 10) ** 2
        y = y0 + 2 - round(9 * math.sqrt(max(0, d)))
        put(img, x, y, B[1]); put(img, x, y - 1, B[3])
        if d < .5:
            put(img, x, y + 1, B[1]); put(img, x, y + 2, B[1] if d < .25 else B[3])
    if fill:
        things = [(9, y0 + 1, (232, 92, 88)), (13, y0, (250, 206, 92)), (17, y0 + 1, (150, 122, 214)), (20, y0 + 2, (124, 190, 104))]
        if fill > 1:
            things = [(7, y0, (150, 122, 214)), (12, y0 - 3, (240, 246, 255)), (16, y0 - 2, (232, 92, 88))] + things
        for x, y, c in things:
            for dy in range(-3, 3):
                for dx in range(-3, 4):
                    d = (dx / 3) ** 2 + (dy / 2.7) ** 2
                    if d <= 1.05:
                        put(img, x + dx, y + dy, mix(c, (40, 24, 40), .62) if d > .72 else mix(c, (255, 255, 255), .5) if dx < 0 and dy < 0 else c)
    for y in range(y0 + 2, y0 + 12):
        inset = (y - y0 - 2) // 3
        for x in range(4 + inset, 24 - inset):
            weave = (x // 3 + y // 2) % 2
            c = B[0] if y == y0 + 2 else B[1] if weave else B[2]
            if x in (4 + inset, 23 - inset) or y == y0 + 11:
                c = B[3]
            put(img, x, y, c)
    for x in range(4, 24):
        put(img, x, y0 + 1, B[3]) if not img.getpixel((x, y0 + 1))[3] or not fill else None
    for dx, dy, c in ((-3, 0, 0), (-2, -1, 0), (-2, 1, 1), (-1, 0, 1), (0, 0, 2), (1, 0, 1), (2, -1, 0), (2, 1, 1), (3, 0, 0), (-1, 2, 1), (1, 2, 1)):   # a ribbon
        put(img, 14 + dx, y0 + 5 + dy, ((255, 170, 196), (232, 116, 154), (190, 78, 120))[c])
    return img


# ------------------------------------------------------------------ the ground
GREENS = {tuple(c) for c in F.GRASS}


def tuft(img, x, y, rnd, tone, tall=0):
    """One clump of long grass, its foot at (x, y): blades fanning out, gold tips."""
    n = rnd.choice((3, 4, 4, 5))
    for i in range(n):
        u = (i + .5) / n * 2 - 1
        h = rnd.randrange(4, 7) + tall - (abs(u) > .6)
        lean = u * rnd.uniform(.5, 1.5)
        for k in range(h):
            f = k / (h - 1)
            c = MEAD[3] if k == 0 else MEAD[2] if f < .5 else MEAD[1] if f < .85 or tone else MEAD[0]
            put(img, x + u * 2.2 + lean * f * f * 1.6, y - k, c)


def tall_sward(img, rnd, cx, cy, rx, ry):
    """A sweep of long grass: clump behind clump, thinning out at its edges."""
    n = SH.noise(int(cx * 3 + cy), 17)
    m = SH.noise(int(cx + cy * 5), 24)
    ok = GREENS | MEADS
    for gy in range(int(cy - ry * 1.2), int(cy + ry * 1.2) + 1, 3):
        for gx in range(int(cx - rx * 1.2), int(cx + rx * 1.2) + 1, 4):
            x, y = gx + rnd.randrange(-1, 3), gy + rnd.randrange(-1, 2)
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (n(x, y) - .5) * 1.3
            if d > 1 or rnd.random() < max(.12, (d - .45) * 1.5) or edge(x, y) < 6 or not (8 < x < W - 8 and 8 < y < H - 2):
                continue
            if img.getpixel((x, y))[:3] in ok:
                tuft(img, x, y, rnd, m(x, y) > .55, tall=1 if d < .3 else 0)


MEADS = {tuple(c) for c in MEAD}


def drifts(img, rnd, area, n, cols, spread=(9, 5), size=(8, 18)):
    x0, y0, x1, y1 = area
    ok = GREENS | MEADS
    for _ in range(n):
        cx, cy = rnd.randrange(x0, x1), rnd.randrange(y0, y1)
        main, dark = rnd.choice(cols)
        for _ in range(rnd.randrange(*size)):
            x, y = int(cx + rnd.gauss(0, spread[0])), int(cy + rnd.gauss(0, spread[1]))
            if 1 <= x < W - 1 and 1 <= y < H - 1 and edge(x, y) > 3 and img.getpixel((x, y))[:3] in ok:
                put(img, x, y + 1, F.GRASS[3]); put(img, x, y, main)
                if rnd.random() < .5:
                    put(img, x + 1, y, dark)
                if rnd.random() < .3:
                    put(img, x, y - 1, mix(main, (255, 255, 255), .45))


def trail(img, rnd):
    """Not a road: grass worn short by feet, bare earth only down the middle."""
    dist = {}
    for pts in TRAILS:
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            vx, vy = bx - ax, by - ay
            for y in range(int(min(ay, by)) - 11, int(max(ay, by)) + 12):
                for x in range(int(min(ax, bx)) - 11, int(max(ax, bx)) + 12):
                    t = max(0, min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)))
                    d = math.hypot(x - ax - vx * t, y - ay - vy * t)
                    if d < dist.get((x, y), 99):
                        dist[(x, y)] = d
    n = SH.noise(77, 9)
    for (x, y), d in dist.items():
        if not (0 <= x < W and 0 <= y < H):
            continue
        d += (n(x, y) - .5) * 3.4
        if d < 3.6:
            c = F.DIRT[1] if (x * 7 + y * 3) % 19 else F.DIRT[0]
            if d > 2.6 and (x + y) % 2:
                c = F.DIRT[2]
            put(img, x, y, c)
        elif d < 5:
            put(img, x, y, F.DIRT[2] if (x + y) % 2 else F.GRASS[0])
        elif d < 8 and ((x + y) % 2 or d < 6.4):
            put(img, x, y, F.GRASS[0])


def woods_floor(img):
    for y in range(H):
        for x in range(W):
            e = edge(x, y)
            if lane(x, y) and y > GATE[1] - 8:                   # the way home, open between the trees
                k = abs(x - GATE[0]) - 15 - 2.4 * math.sin(y * .35) - 1.4 * math.sin(y * .9 + x * .02)
                e = max(e, -k * 1.6 + 5)
            if e < 7:
                if e < -14:
                    c = F.DEEP[3]
                elif e < -3 or (e < 1 and (x + y) % 2):
                    c = F.DEEP[2] if e < -8 or (x * 3 + y) % 5 else F.DEEP[1]
                elif e < 4 or (x + y) % 2:
                    c = F.LEAF[3] if e < 2 else F.GRASS[3]
                else:
                    continue
                put(img, x, y, c)


def slide(img, water):
    """The otters' mud slide: a wet chute worn down the bank into the pond."""
    x0, y0 = SLIDE
    y = y0
    while y < H:
        cx = x0 + 9 * math.sin((y - y0) * .07) + (y - y0) * .22
        if (int(cx), y) in water and (int(cx), y - 3) in water:
            break
        hw = 4.6 + 1.2 * math.sin(y * .3)
        for x in range(int(cx - hw) - 1, int(cx + hw) + 2):
            u = (x + .5 - cx) / hw
            c = (92, 66, 54) if abs(u) > .8 else (124, 90, 70) if u < -.2 else (146, 108, 82) if u < .25 else (112, 80, 64)
            if -.35 < u < -.1 and (y // 3) % 3:
                c = (206, 186, 170)                              # shining wet
            put(img, x, y, c)
        y += 1
    for dx in range(-6, 7):
        for dy in range(-3, 2):
            if (dx / 6.5) ** 2 + (dy / 3) ** 2 <= 1:
                put(img, x0 + dx, y0 + dy, (124, 90, 70) if (dx + dy) % 4 else (146, 108, 82))
    return (int(x0), y0), (int(cx), y + 4)


def build(stage=0):
    rnd = random.Random(2025)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    # the long grass, in sweeps, everywhere nobody's paws go
    for cx, cy, rx, ry in ((432, 172, 74, 40), (366, 150, 40, 24), (500, 226, 24, 44), (180, 150, 46, 22), (222, 330, 24, 40), (228, 430, 26, 46),
                           (330, 470, 44, 22), (86, 470, 44, 22), (308, 306, 30, 24), (470, 632, 44, 14), (150, 622, 48, 16), (384, 626, 36, 20),
                           (90, 322, 36, 18), (218, 520, 20, 30), (320, 520, 28, 16), (50, 160, 20, 50)):
        tall_sward(ground, rnd, cx, cy, rx, ry)
    F.flowers(ground, rnd, (20, 70, W - 20, H - 50), 90)
    if stage >= 1:                                               # ten of them: wildflowers, in great drifts
        fr = random.Random(10)
        for area, k, cols in (((40, 90, 210, 230), 16, [DAISY, LUPIN, PINKS]), ((330, 90, 510, 250), 22, [BUTTER, DAISY, CORN]),
                              ((190, 250, 330, 470), 18, [POPPY, DAISY, BUTTER]), ((30, 300, 160, 500), 14, [LUPIN, DAISY, PINKS]),
                              ((30, 560, 250, 650), 20, [CORN, DAISY, PINKS]), ((290, 460, 510, 660), 26, [POPPY, BUTTER, CORN, DAISY]),
                              ((190, 470, 300, 660), 12, [PINKS, DAISY, BUTTER])):
            drifts(ground, fr, area, k, cols, spread=(12, 6), size=(16, 34))
        F.flowers(ground, fr, (20, 70, W - 20, H - 50), 170)
    trail(ground, rnd)
    # fern hollow: mossy, cool, and a little sunk
    hx, hy, hrx, hry = HOLLOW
    n = SH.noise(5, 12)
    for y in range(hy - hry, hy + hry + 1):
        for x in range(hx - hrx, hx + hrx + 1):
            d = ((x - hx) / hrx) ** 2 + ((y - hy) / hry) ** 2 + (n(x, y) - .5) * .5
            if d <= 1 and edge(x, y) > 4 and ground.getpixel((x, y))[:3] in GREENS | MEADS:
                if d < .72 or (x + y) % 2:
                    put(ground, x, y, F.GRASS[3] if d < .3 and (x * 3 + y * 5) % 7 < 3 else F.MOSS[1] if (x * 7 + y * 3) % 11 == 0 else F.GRASS[2])
    # the deers' lawn: grass nibbled short
    gx, gy, grx, gry = GLADE
    for y in range(gy + 6, gy + 6 + 46):
        for x in range(gx - 60, gx + 60):
            d = ((x - gx) / 58) ** 2 + ((y - gy - 28) / 21) ** 2 + (n(x, y) - .5) * .6
            if d <= 1 and edge(x, y) > 6 and ground.getpixel((x, y))[:3] in GREENS | MEADS:
                put(ground, x, y, F.GRASS[0] if (x + y) % 2 or d < .6 else F.GRASS[1])
                if (x * 11 + y * 7) % 37 == 0:
                    put(ground, x, y, F.GRASS[2])
    # warm earth round the rocks
    rx_, ry_ = ROCKS
    for y in range(ry_ - 26, ry_ + 30):
        for x in range(rx_ - 60, rx_ + 60):
            d = ((x - rx_) / 56) ** 2 + ((y - ry_ - 3) / 24) ** 2 + (n(x, y) - .5) * .6
            if d <= 1 and edge(x, y) > 6:
                if d < .55 or ((x + y) % 2 and d < .8):
                    put(ground, x, y, F.DIRT[0] if (x * 5 + y * 3) % 13 else F.DIRT[1])
                elif (x + y) % 2:
                    put(ground, x, y, F.GRASS[0])
    # the pond
    px_, py_, prx, pry = BIG if stage >= 2 else POND
    water = SH.water(ground, SH.wobbly(px_, py_, prx, pry, a=.05, b=.035, seed=1.2), pal=[F.WATER[0], F.WATER[1], F.WATER[2], F.WATER[2], F.WATER[3], F.WATER[4]],
                     bands=(3, 12, 26), pix=None)
    top_, splash = slide(ground, water)
    woods_floor(ground)

    sprites, props, blockers = {}, [], []

    def prop(name, img, x, y, base=None, wind=None, fade=False, **kw):
        sprites[name] = img
        p = {"sprite": name, "x": int(x), "y": int(y), "base": int(base if base is not None else y + img.height - 1)}
        if wind:
            p["wind"] = list(wind)
        if fade:
            p["fade"] = True
        p.update(kw)
        props.append(p)
        return p

    # ---- the woods all round
    kinds = [("rim0", F.tree(3001, size=1.05)), ("rim1", F.tree(3002, size=1.2)), ("rim2", F.tree(3003, size=.95)),
             ("rim3", F.tree(3004, size=1.12, ramp=F.DEEP[:1] + F.LEAF[1:])), ("rim4", SH.pine(3005, h=62)), ("rim5", F.round_tree(3006, r=15)),
             ("rim6", GL.birch(3007, 56)), ("rim7", F.blossom_tree(3008)), ("rim8", F.blossom_tree(3009, F.LILAC, F.LILAC_OUT))]
    kinds = [(k, i.crop(i.getbbox())) for k, i in kinds]
    placed = []
    tr = random.Random(31)
    pts = []
    for y in range(8, H + 74, 7):
        for x in range(-22, W + 24, 7):
            e = edge(x, y)
            near = abs(x - GATE[0])
            low = y > H - 110 and near < 92                     # by the gate only their tops show, along the bottom
            if (-58 < e < -7 and not low) or (low and near > 40 and H + 14 < y):
                pts.append((e, x + tr.randrange(-3, 4), y + tr.randrange(-2, 3)))
    tr.shuffle(pts)
    pts.sort(key=lambda p: -p[0] // 14)
    for e, x, y in pts:
        if any(((x - a) / 25) ** 2 + ((y - b) / 19) ** 2 < 1 for a, b, _ in placed):
            continue
        front = e > -22
        k = tr.choice((0, 0, 1, 2, 3, 4, 5, 6, 7, 8) if front else (0, 1, 1, 3, 3, 4))
        placed.append((x, y, k))
    for x, y, k in sorted(placed, key=lambda p: p[1]):
        name, t = kinds[k]
        if y < H + 30:
            shade(ground, (x - 15, y - 4, x + 15, y + 4))
        p = prop(name, t, x - t.width // 2, y - t.height + 1, y, wind=(t.height - 14, .7, 3.6 + (x % 7) * .12), fade=edge(x, y - 26) > -6 or None)
        if not p.get("fade"):
            p.pop("fade", None)
        if k in (7, 8):
            ramp = F.PINK if k == 7 else F.LILAC
            p["petals"] = [list(ramp[0]), list(ramp[1])]
    # undergrowth where the grass meets the trees
    ur = random.Random(9)
    for i in range(150):
        x, y = ur.randrange(12, W - 12), ur.randrange(50, H - 30)
        e = edge(x, y)
        if not 0 <= e < 9 or lane(x, y) or abs(x - GATE[0]) < 40 and y > H - 90:
            continue
        j = i % 5
        s = F.big_fern(40 + j) if i % 3 else F.bush(60 + j, berries=0, size=.62)
        prop(f"fern{j}" if i % 3 else f"scrub{j}", s, x - s.width // 2, y - s.height + 1, y)

    # ---- everybody's places
    lit = stage >= 3
    ox, oy = OAK
    oak = great_oak(lit)
    shade(ground, (ox - 74, oy - 12, ox + 74, oy + 12), (.82, .84, .9))
    x0, y0 = ox - oak.width // 2, oy - oak.height + 1
    prop("oak", oak, x0, y0, oy, wind=(oak.height - 66, .55, 4.8), fade=True, glow=[[x0 + a, y0 + b, 26, .4] for a, b in oak.glow] or None)
    blockers.append(("ellipse", ox, oy - 3, 27, 5))
    perch = [[x0 + a, y0 + b] for a, b in oak.perches]
    hole = [x0 + oak.hole[0], y0 + oak.hole[1]]

    cx, cy = CLIMB
    ct = climbing_tree(lit)
    x0, y0 = cx - 40, cy - 108
    shade(ground, (x0 + 2, cy - 7, x0 + 112, cy + 7), (.82, .84, .9))
    prop("climbtree", ct, x0, y0, cy, glow=[[x0 + a, y0 + b, 22, .4] for a, b in ct.glow] or None)
    blockers.append(("rect", x0 + 6, cy - 9, x0 + 34, cy))
    beds = [[x0 + a, y0 + b] for a, b in ct.beds]

    bx, by, bw, bh = BANK
    bank = burrow_bank()
    y0 = by - bank.height + 5
    shade(ground, (bx - 2, by - 5, bx + bw + 2, by + 7), (.82, .84, .88))
    prop("burrowbank", bank, bx, y0, by)
    blockers.append(("rect", bx + 6, by - 24, bx + bw - 6, by + 1))
    holes = [[bx + a, y0 + b] for a, b in bank.holes]

    rocks = []
    for i, (dx, dy, w, h, blk) in enumerate(((-34, -8, 44, 17, 1), (16, -14, 36, 16, 1), (40, 2, 26, 13, 1), (-54, 8, 20, 11, 1), (-4, 14, 50, 15, 0))):
        s = slab(210 + i, w, h)
        x, y = rx_ + dx - w // 2, ry_ + dy - h
        shade(ground, (x - 1, y + h - 5, x + w + 1, y + h + 3))
        prop(f"slab{i}", s, x, y, ry_ + dy)
        rocks.append([rx_ + dx, ry_ + dy - h + 7])
        blockers.append(("ellipse", rx_ + dx, ry_ + dy - 4, w // 2 - 1, 4))

    pads = [(-52, -8, 0), (-36, 14, 1), (30, -20, 0), (52, 6, 0), (-10, 22, 1)] if stage < 2 else \
        [(-78, -10, 0), (-62, 20, 1), (36, -36, 0), (80, 6, 1), (-14, 40, 1), (62, 28, 0), (-40, -34, 1), (88, -14, 0), (20, 38, 0)]
    for k, (dx, dy, fl) in enumerate(pads):
        p_ = F.lily_pad(bool(fl), flip=k % 2 == 1)
        if all((px_ + dx + a, py_ + dy + b) in water for a in (0, p_.width) for b in (0, p_.height)):
            ground.alpha_composite(p_, (px_ + dx, py_ + dy))
    rr = random.Random(12)
    m = 0
    for i in range(40):                                          # reeds along the far bank and the corners
        a = rr.uniform(0, math.tau)
        x, y = px_ + math.cos(a) * (prx + 1), py_ + math.sin(a) * (pry + 1)
        if abs(x - splash[0]) < 17 and y < py_ or math.sin(a) > .5 or m >= (9 if stage < 2 else 16):
            continue
        s = F.reeds(90 + i % 6, 13, 20)
        prop(f"reeds{i % 6}", s, x - 6, y - s.height + 2, y + 1, wind=(s.height - 3, 1.3, 2.7))
        m += 1
    stone = F.boulder(12, w=26, h=13)
    sx, sy = px_ + 26, py_ + 6                                   # a flat stone in the middle, for sunning on
    prop("sunstone", stone, sx - 13, sy - 9, sy + 1)
    for x in range(sx - 14, sx + 15):
        put(ground, x, sy + 4, F.WATER[0]) if (x + sy) % 3 else None
    if stage >= 2:
        for name, kind, i, fl in (("duck0", "duck", 0, False), ("duck1", "duck", 1, False), ("duckling0", "duckling", 0, True), ("duckling1", "duckling", 1, True)):
            sprites[name] = MD.duck(kind, i, fl)
        for x, y, a in ((px_ - 66, py_ + 6, ["duck0", "duck1"]), (px_ - 80, py_ + 12, ["duckling0", "duckling1"]), (px_ - 90, py_ + 4, ["duckling1", "duckling0"])):
            props.append({"sprite": a[0], "x": x, "y": y, "base": y + 12, "anim": a, "period": .55})
    wil = SH.willow(43)
    wx, wy = 482, 326
    shade(ground, (wx - 24, wy - 4, wx + 24, wy + 4))
    prop("willow", wil, wx - wil.width // 2, wy - wil.height + 1, wy, wind=(wil.height - 10, .7, 4.4), fade=True)
    blockers.append(("ellipse", wx, wy - 1, 6, 3))

    for i, (x, y) in enumerate(((54, 384), (76, 372), (122, 384), (60, 420), (134, 412), (104, 432), (88, 402), (40, 404), (116, 366), (146, 394))):
        s = F.big_fern(300 + i % 4, w=21)
        prop(f"hfern{i % 4}", s, x - 10, y - s.height + 1, y, wind=(s.height - 2, .6, 2.6))
    lg = F.log()
    prop("hollowlog", lg, 78, 338, 338 + lg.height - 2)
    blockers.append(("rect", 82, 346, 114, 338 + lg.height - 2))
    for i, (x, y, kind) in enumerate(((52, 360, "pink"), (128, 428, "blue"), (146, 372, "red"), (70, 438, "blue"))):
        prop(f"shrooms_{kind}", F.mushroom_cluster(80 + i, kind), x, y)

    # ---- loose trees and swaying things out in the open
    for i, (x, y, kind) in enumerate(((196, 214, "lilac"), (352, 214, "birch"), (374, 206, "birch"), (222, 384, "pink"), (330, 284, "round"),
                                      (224, 480, "round"), (344, 506, "lilac"), (514, 556, "pink"), (62, 606, "pink"), (352, 634, "round"), (146, 306, "birch"),
                                      (78, 122, "pink"), (118, 104, "birch"), (158, 132, "round"), (430, 106, "round"), (398, 122, "lilac"), (504, 118, "birch"))):
        t = {"lilac": lambda: F.blossom_tree(3100 + i, F.LILAC, F.LILAC_OUT, .9), "pink": lambda: F.blossom_tree(3100 + i, F.PINK, F.PINK_OUT, .9),
             "birch": lambda: GL.birch(3100 + i, 52), "round": lambda: F.round_tree(3100 + i, r=13)}[kind]()
        t = t.crop(t.getbbox())
        if lit and kind in ("lilac", "pink", "round"):
            t2 = Image.new("RGBA", (t.width, t.height), (0, 0, 0, 0))
            t2.alpha_composite(t)
            gl = []
            for lx, s in ((t.width // 2 - 12, 3), (t.width // 2 + 11, 5)):
                ys = [yy for yy in range(t.height - 12) if t.getpixel((lx, yy))[3]]
                if ys and max(ys) + s + 6 < t.height:
                    EB.lantern(t2, lx, max(ys) + 1, s)
                    gl.append((lx, max(ys) + s + 3))
            t = t2
            t.glow = gl
        shade(ground, (x - 14, y - 3, x + 14, y + 3))
        x0, y0 = x - t.width // 2, y - t.height + 1
        p = prop(f"tree{i}", t, x0, y0, y, wind=(t.height - 16, .7, 3.8), fade=True)
        if kind in ("lilac", "pink"):
            ramp = F.LILAC if kind == "lilac" else F.PINK
            p["petals"] = [list(ramp[0]), list(ramp[1])]
        if getattr(t, "glow", None):
            p["glow"] = [[x0 + a, y0 + b, 20, .38] for a, b in t.glow]
        blockers.append(("ellipse", x, y - 1, 5, 3))
    gr = random.Random(21)
    swards = ((432, 172, 70, 36), (366, 150, 36, 20), (500, 226, 18, 38), (180, 150, 42, 18), (222, 330, 18, 34), (228, 430, 20, 40), (330, 470, 38, 18),
              (86, 470, 38, 18), (308, 306, 24, 18), (470, 632, 36, 10), (150, 622, 40, 12), (384, 626, 30, 14), (90, 322, 30, 14))
    for i in range(54):
        cx_, cy_, rx, ry = swards[i % len(swards)]
        x, y = cx_ + gr.randrange(-rx, rx + 1), cy_ + gr.randrange(-ry, ry + 1)
        if edge(x, y) < 6 or (x, y) in water:
            continue
        g = Image.new("RGBA", (15, 11), (0, 0, 0, 0))
        tr_ = random.Random(330 + i % 4)
        for tx in (4, 10, 7):
            tuft(g, tx + tr_.randrange(-1, 2), 10, tr_, i % 2, tall=3 if tx == 7 else 1)
        prop(f"mead{i % 4}", g, x - 7, y - 10, y, wind=(10, 1.2, 1.9))
    if stage >= 1:
        for i in range(64):
            x, y = gr.randrange(34, W - 34), gr.randrange(84, H - 60)
            if edge(x, y) < 8 or (x, y) in water or (x, y + 6) in water or any(abs(x - a) < 40 and abs(y - b) < 24 for a, b in ((ox, oy), (GATE[0], GATE[1] - 24))) \
                    or tuple(ground.getpixel((x, y))[:3]) in {tuple(c) for c in F.DIRT}:
                continue
            s = F.tall_flowers(360 + i % 8) if i % 3 else F.flower_patch(380 + i % 5, w=15, n=6)
            prop(f"tallf{i % 8}" if i % 3 else f"patch{i % 5}", s, x - s.width // 2, y - s.height + 1, y, wind=(s.height - 1, 1.0, 2.1))

    # ---- by the gate
    gx, gy = GATE
    wg = woven_gate("♥ HOME ♥", lit)
    shade(ground, (gx - 36, gy - 3, gx - 20, gy + 3)); shade(ground, (gx + 20, gy - 3, gx + 36, gy + 3))
    prop("gate", wg, gx - 38, gy - 63, gy + 1, glow=[[gx - 38 + a, gy - 63 + b, 24, .4] for a, b in wg.glow] or None)
    for s in (-1, 1):
        blockers.append(("rect", gx + s * 28 - 5, gy - 4, gx + s * 28 + 5, gy + 1))
    bk = render(BOOK_ROWS, BOOK_PAL)
    x, y = BOOK
    shade(ground, (x - 9, y - 3, x + 9, y + 3))
    prop("bookstand", bk, x - bk.width // 2, y - bk.height + 1, y)
    blockers.append(("rect", x - 6, y - 4, x + 6, y))
    x, y = BASKET
    shade(ground, (x - 11, y - 3, x + 11, y + 4))
    for i in range(3):
        sprites[f"basket{i}"] = basket(i)
    prop("basket0", sprites["basket0"], x - 14, y - 28, y, basket=1)
    blockers.append(("rect", x - 9, y - 5, x + 9, y))
    lp = F.lantern_post(5)
    for x, y in ((196, 604), (336, 604)):
        shade(ground, (x - 3, y - 1, x + 4, y + 2))
        prop("lantern", lp, x - 3, y - lp.height + 1, y, glow=[[x + 1, y - lp.height + 6, 26, .3]])
        blockers.append(("ellipse", x, y - 1, 2, 1))
    for p in props:
        if p.get("glow") is None:
            p.pop("glow", None)
    extra = {"water": water, "pond": (px_, py_, prx, pry), "perch": perch, "hole": hole, "beds": beds, "burrows": holes, "rocks": rocks,
             "slide": [list(top_), list(splash)], "sunstone": [sx, sy - 6]}
    return ground, sprites, props, blockers, extra


def compose(stage=0, animals=True):
    ground, sprites, props, blockers, extra = build(stage)
    im = ground.copy()
    items = [(p["base"], sprites[p["sprite"]], p["x"], p["y"]) for p in props]
    if animals:
        from world import coats as CO, roam as RM
        rnd = random.Random(1)
        coat = lambda k: rnd.choice(CO.COATS[k])["id"]

        def sit(k, x, y, pose="open", base=None, crop=0):
            i = CO.coat_img(k, coat(k), pose)
            if crop:
                i = i.crop((0, 0, i.width, i.height - crop))
            items.append((base or y, i, x - i.width // 2, y - i.height + 1))

        def go(k, x, y, pose="go0", flip=False):
            i = RM.img(k, coat(k), pose)
            i = i.transpose(Image.FLIP_LEFT_RIGHT) if flip else i
            items.append((y, i, x - i.width // 2, y - i.height + 1))
        for i, (x, y) in enumerate(extra["perch"][:4]):
            sit("owl", x, y, ("open", "sleep", "open", "joy")[i], OAK[1] + 1)
        for i, (x, y) in enumerate(extra["beds"]):
            sit("redpanda", x, y + 3, ("sleep", "open", "sleep")[i], CLIMB[1] + 1)
        for i, (x, y) in enumerate(extra["burrows"][:3]):
            sit("bunny", x, y, base=BANK[1] + 1, crop=6 * (i == 1))
        for i, (x, y) in enumerate(((410, 566), (430, 572), (452, 566), (422, 584))):
            sit("fox", x, y + 8, "sleep", y + 30)
        go("fox", 340, 566); go("bunny", 180, 562); go("bunny", 140, 566, "go1"); go("bunny", 208, 610, "go0", True)
        go("fawn", 400, 208, "graze"); go("fawn", 450, 214, "go0", True); go("fawn", 470, 198, "graze", True)
        px_, py_, _, _ = extra["pond"]
        go("otter", px_ - 30, py_ + 12, "float0"); go("otter", px_ + 10, py_ - 14, "swim0"); go("otter", 340, 312, "go1")
        go("hedgehog", 96, 412); sit("hedgehog", 66, 402); go("hedgehog", 128, 398, "go1", True)
        go("redpanda", 176, 288); go("owl", 214, 118, "go0")
    for base, i, x, y in sorted(items, key=lambda t: t[0]):
        if x + i.width <= 0 or y + i.height <= 0 or x >= W or y >= H:
            continue
        if x < 0 or y < 0 or x + i.width > W or y + i.height > H:
            cx0, cy0 = max(0, -x), max(0, -y)
            i = i.crop((cx0, cy0, min(i.width, W - x), min(i.height, H - y)))
            x, y = max(0, x), max(0, y)
        im.alpha_composite(i, (x, y))
    return im


if __name__ == "__main__":
    zoom(compose(int(sys.argv[2]) if len(sys.argv) > 2 else 0), 2).save(sys.argv[1])
