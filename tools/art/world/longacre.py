"""The Long Acre: Hazel's land behind the farmhouse, let go for years. A lane up the
middle, a green she can do as she likes with, and four plots, each under brambles until
she buys it: a flower field, an orchard, a tea garden and a show ring.

Every plot is painted twice: as it was found (the wild things standing on it) and as it
is once it's hers (its own piece of ground, laid over the rest, and its own things).

    python3 -m world.longacre              zones/longacre and wild/acre.png/json
    python3 -m world.longacre --look out.png [plots, or 'all']
"""
import json
import math
import os
import random
import sys

from PIL import Image

from pixel import check, render
from world import bramblebrook as BB, everbloom as EB, forest as F, glade as GL, meadow as MD, ranch as R, shore as SH, teagarden as TG, town as T, village as V, wanderfield as WF
from world.decor import bench
from world.paint import mix, puffs, rgba, shade
from world.town import Sprite

W, H = 460, 680
GATE = (230, 636)                                  # the gate's middle, its foot
PLOTS = {"flowers": (24, 392, 212, 572), "tea": (248, 392, 436, 572), "orchard": (24, 96, 212, 296), "ring": (248, 96, 436, 296)}
BED = (45, 440, 189, 536)                          # the flower bed: twelve across, eight down, twelve pixels each
TEA = (264, 446, 428, 570)                         # the paving
TABLES = [(302, 488), (392, 488), (318, 553)]     # the foot of each of them
RING = (342, 208, 76, 52)
GAPS = {"flowers": (212, 424), "tea": (248, 498), "orchard": (212, 212), "ring": (248, 208)}      # where the way in leaves the lane
SIGN = {"flowers": (204, 420), "tea": (256, 430), "orchard": (204, 208), "ring": (256, 192)}
put = WF.put
R.FONT.update(WF.FONT)
R.FONT.update({"G": ["xxx", "x..", "x.x", "x.x", "xxx"], "K": ["x.x", "x.x", "xx.", "x.x", "x.x"]})


def edge(x, y):
    left = 17 + 5 * math.sin(y * .023 + 2) + 3 * math.sin(y * .06)
    right = W - 17 - 5 * math.sin(y * .021 + .4) - 3 * math.sin(y * .067)
    top = 62 + 6 * math.sin(x * .025 + 1.6) + 3 * math.sin(x * .07)
    bottom = H - 36 - 4 * math.sin(x * .027 + 1.4)
    return min(x - left, right - x, y - top, bottom - y)


def fence(img, pts, ramp=T.WHITE, out=T.WHITE_OUT, gap=15, h=10):
    """A post-and-rail along a line of points, laid on the ground: rails first, posts over."""
    run, legs = 0, []
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        legs.append((a, b, L))
    dots = []
    nxt = 0
    for a, b, L in legs:
        n = max(1, int(L * 2))
        for i in range(n):
            f = i / n
            x, y = a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f
            for dy, c in ((-h + 2, out), (-h + 3, ramp[0]), (-h + 4, ramp[2]), (-h + 5, out)):
                put(img, x, y + dy, c)
            for dy, c in ((-4, out), (-3, ramp[1]), (-2, ramp[2]), (-1, out)):
                put(img, x, y + dy, c)
            if run + L * f >= nxt:
                dots.append((round(x), round(y)))
                nxt += gap
        run += L
    for x, y in sorted(dots, key=lambda p: p[1]):
        for yy in range(-h, 2):
            for xx in range(-1, 3):
                e = xx in (-1, 2) or yy in (-h, 1)
                if e and xx in (-1, 2) and yy in (-h, 1):
                    continue
                put(img, x + xx, y + yy, out if e else ramp[0] if xx == 0 else ramp[2])


def oval(cx, cy, rx, ry, a0=0, a1=math.tau, n=120, sq=2.6):
    out = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        c, s = math.cos(a), math.sin(a)
        out.append((cx + rx * math.copysign(abs(c) ** (2 / sq), c), cy + ry * math.copysign(abs(s) ** (2 / sq), s)))
    return out


# ------------------------------------------------------------------ what stands on a plot once it's hers
FRUIT = {"apple": ((232, 74, 70), (180, 40, 58), (255, 170, 150)), "pear": ((224, 214, 96), (170, 164, 60), (250, 246, 170)),
         "plum": ((142, 96, 190), (96, 60, 146), (200, 166, 236)), "peach": ((255, 176, 120), (230, 120, 96), (255, 222, 180))}


def fruit_tree(seed, kind):
    """An old orchard tree: short, round, and more fruit than it knows what to do with."""
    cs = [(20, 19, 14), (12, 25, 10), (33, 24, 12), (24, 11, 10), (22, 30, 12)]
    crown, _ = puffs(cs, F.LEAF, F.LEAF_OUT, seed=seed, ticks=.05)
    img = Image.new("RGBA", (crown.width, crown.height + 15), (0, 0, 0, 0))
    t = F.trunk(22, 7)
    img.alpha_composite(t, (crown.width // 2 - t.width // 2, crown.height - 7))
    img.alpha_composite(crown, (0, 0))
    a, b, hi = FRUIT[kind]
    rnd = random.Random(seed * 7)
    done = []
    for _ in range(400):
        x, y = rnd.randrange(4, crown.width - 5), rnd.randrange(6, crown.height - 4)
        if len(done) >= 11 or any(abs(x - p) < 7 and abs(y - q) < 6 for p, q in done) or crown.getpixel((x, y))[3] == 0 or crown.getpixel((x, min(crown.height - 1, y + 4)))[3] == 0:
            continue
        done.append((x, y))
        for dx, dy, c in ((0, 0, hi), (1, 0, a), (2, 0, a), (0, 1, a), (1, 1, a), (2, 1, b), (0, 2, a), (1, 2, b), (2, 2, b), (1, -1, (84, 60, 46)), (2, -1, F.LEAF[0]), (-1, 1, F.LEAF_OUT), (3, 1, F.LEAF_OUT), (1, 3, F.LEAF_OUT)):
            put(img, x + dx, y + dy, c)
    return img


def crates():
    """Two crates of picked fruit."""
    s = Sprite(34, 20)
    for x0, y0, kind in ((0, 4, "apple"), (17, 6, "pear")):
        a, b, hi = FRUIT[kind]
        for i in range(4):
            x, y = x0 + 2 + i * 3, y0 - 2 + (i % 2)
            s.box(x, y, x + 3, y + 3, lambda xx, yy, x=x, y=y: hi if (xx, yy) == (x + 1, y + 1) else a, b)
        s.box(x0, y0 + 1, x0 + 15, y0 + 13, lambda x, y, y0=y0: T.PLANK[0] if (y - y0) % 4 == 2 else T.PLANK[1] if (y - y0) % 4 < 1 else T.PLANK[2], T.PLANK_OUT)
        for y in (y0 + 5, y0 + 9):
            for x in range(x0 + 1, x0 + 15):
                s.put(x, y, T.PLANK[3])
    return s.img


def ladder():
    """A picking ladder, wide at the bottom, leaning where it was left."""
    s = Sprite(18, 42)
    for y in range(0, 42):
        f = y / 41
        for side in (-1, 1):
            x = 9 + side * (2.4 + 4.4 * f)
            for d, c in ((-1, T.PLANK_OUT), (0, T.PLANK[0]), (1, T.PLANK[2]), (2, T.PLANK_OUT)):
                s.put(round(x) + d, y, c)
        if y % 6 == 4:
            for x in range(round(9 - 2.4 - 4.4 * f) + 2, round(9 + 2.4 + 4.4 * f)):
                s.put(x, y, T.PLANK[1]); s.put(x, y + 1, T.PLANK_OUT)
    return s.img


def stall():
    """The bunch stall by the flower bed: a striped awning, buckets, and a card for each order."""
    st = V.market_stall(4, ((255, 250, 244), (150, 196, 236)), (58, 92, 140))
    return st.img


def judges():
    """A cloth-covered table with a bell and two rosettes on it."""
    s = Sprite(40, 24)
    s.box(1, 6, 38, 21, lambda x, y: ((255, 250, 244) if (x // 5) % 2 else (240, 128, 146)) if y > 9 else (255, 255, 255) if y < 9 else (226, 214, 214), (120, 60, 76))
    for x in range(2, 38):
        if x % 5 == 2:
            s.put(x, 21, (0, 0, 0, 0)); s.put(x, 20, (120, 60, 76))
    s.box(16, 1, 23, 6, lambda x, y: (255, 226, 120) if x < 19 else (232, 180, 70), (130, 84, 40))      # the bell
    s.put(19, 0, (130, 84, 40)); s.put(20, 0, (130, 84, 40))
    for x, c in ((5, (232, 84, 96)), (30, (92, 140, 226))):
        s.box(x, 2, x + 4, 6, lambda xx, yy, x=x, c=c: (255, 250, 230) if (xx, yy) == (x + 2, 4) else c, mix(c, (40, 20, 40), .5))
    return s.img


def board():
    """The rosette board: a frame on two legs with room for everybody."""
    s = Sprite(40, 34)
    for x in (5, 32):
        s.box(x, 20, x + 3, 33, lambda xx, yy: T.PLANK[1], T.PLANK_OUT)
    s.box(0, 2, 39, 24, lambda x, y: T.PLANK[0] if y < 4 or x < 2 else T.PLANK[2] if y > 21 or x > 36 else (86, 128, 92), T.PLANK_OUT)
    for i, c in enumerate(((255, 208, 84), (214, 222, 236), (226, 154, 100), (255, 208, 84), (214, 222, 236), (226, 154, 100), (255, 208, 84), (214, 222, 236))):
        x, y = 6 + (i % 4) * 8, 6 + (i // 4) * 8
        s.box(x, y, x + 4, y + 4, lambda xx, yy, x=x, y=y, c=c: (255, 250, 230) if (xx, yy) == (x + 2, y + 2) else c, mix(c, (60, 30, 40), .5))
        s.put(x + 1, y + 5, mix(c, (60, 30, 40), .25)); s.put(x + 3, y + 5, mix(c, (60, 30, 40), .25))
    return s.img


def jump(kind=0):
    """One little jump, side on across the ring: two wings and coloured poles."""
    a, b = (((240, 100, 116), (255, 250, 246)), ((92, 146, 232), (255, 250, 246)), ((255, 206, 90), (255, 250, 246)))[kind % 3]
    s = Sprite(30, 16)
    for y in (4, 9):
        for x in range(4, 26):
            c = a if (x // 4) % 2 else b
            s.put(x, y, c); s.put(x, y + 1, mix(c, (70, 40, 70), .2)); s.put(x, y - 1, (92, 62, 84)); s.put(x, y + 2, (92, 62, 84))
    for x in (0, 26):
        s.box(x, 0, x + 3, 15, lambda xx, yy, x=x: T.WHITE[0] if xx == x + 1 else T.WHITE[2], T.WHITE_OUT)
    return s.img


PIC = {
    "flowers": (["..pp.pp..", ".pPPpPPp.", ".pPyyyPp.", "..pyYyp..", ".pPyyyPp.", ".pPPpPPp.", "..pp.pp..", "....g....", "...gg...."], {"p": (214, 82, 130), "P": (255, 158, 194), "y": (255, 214, 96), "Y": (236, 160, 50), "g": (70, 132, 80)}),
    "orchard": (["....b.gg.", "....bgg..", "..rrbrr..", ".rRwrrrr.", ".rwrrrrr.", ".rrrrrrd.", ".rrrrrrd.", "..rrrdd..", "...r.d..."], {"r": (226, 70, 72), "R": (255, 150, 140), "w": (255, 214, 204), "d": (170, 40, 60), "b": (96, 62, 46), "g": (96, 164, 86)}),
    "tea": (["...yy....", "..pPPp...", ".pPPPPppp", "pwPPPPp.p", "pPPPPPp.p", "pPPPPPppp", ".pPPPp...", "wwwwwwwww", ".sssssss."], {"p": (196, 84, 124), "P": (250, 168, 194), "w": (240, 244, 255), "s": (170, 180, 214), "y": (240, 180, 70)}),
    "ring": (["..yyyyy..", ".yYYYYYy.", "yYYwwwYYy", "yYwwowwYy", "yYYwwwYYy", ".yYYYYYy.", "..yyyyy..", "..rr.rr..", "..r...r.."], {"y": (206, 142, 40), "Y": (255, 208, 84), "w": (255, 250, 236), "o": (236, 100, 110), "r": (220, 76, 92)}),
}


def for_sale(kind):
    """A board on two stakes with a picture of what the land could be."""
    s = Sprite(24, 29)
    for x in (4, 17):
        s.box(x, 14, x + 2, 28, lambda xx, yy: T.PLANK[1] if yy < 26 else T.PLANK[3], T.PLANK_OUT)
    s.box(0, 1, 23, 18, lambda x, y: T.PLANK[0] if y == 2 or x == 1 else T.PLANK[2] if y == 17 or x == 22 else (250, 238, 214), T.PLANK_OUT)
    rows, pal = PIC[kind]
    s.img.alpha_composite(render(check(rows), pal), (7, 5))
    for x, y in ((3, 4), (20, 4), (3, 15), (20, 15)):
        s.put(x, y, (150, 110, 90))
    return s.img


# ------------------------------------------------------------------ the gate, from both sides
def long_gate(sign="♥ HOME ♥"):
    """Two mossy stone posts with a board swung between them, and a five-bar gate propped
    open, half sunk in the grass: it hasn't been shut in years."""
    w, foot = max(84, R.text_width(sign) + 60), 55
    s = Sprite(w, foot + 3)
    post = MD.gatepost()
    tall = Image.new("RGBA", (11, 40), (0, 0, 0, 0))
    tall.alpha_composite(post.crop((0, 0, 11, 9)), (0, 0))
    for y in range(9, 40, 8):
        tall.alpha_composite(post.crop((0, 9, 11, 17)).crop((0, 0, 11, min(8, 40 - y))), (0, y))
    for x in range(1, 10):
        tall.putpixel((x, 39), rgba(MD.STONE_OUT))
    xl, xr = 14, w - 25
    # the board, on a beam from post to post
    s.box(xl + 2, 13, xr + 8, 16, lambda x, y: T.PLANK[0] if y == 14 else T.PLANK[2], T.PLANK_OUT)
    s.img.alpha_composite(tall, (xl, foot - 40)); s.img.alpha_composite(tall, (xr, foot - 40))
    tw = R.text_width(sign)
    bx0 = w // 2 - tw // 2 - 4
    bx1, by0, by1 = bx0 + tw + 7, 19, 29
    for x in (bx0 + 5, bx1 - 5):
        for y in range(16, by0):
            s.put(x, y, (210, 186, 140) if y % 2 else (166, 136, 98))
    s.box(bx0, by0, bx1, by1, lambda x, y: T.PLANK[0] if y == by0 + 1 else T.PLANK[2] if y == by1 - 1 else T.PLANK[1], T.PLANK_OUT)
    x = bx0 + 4
    for ch in sign:
        g = R.FONT[ch]
        for j, row in enumerate(g):
            for i, v in enumerate(row):
                if v == "x":
                    s.put(x + i, by0 + 3 + j, (236, 110, 140) if ch == "♥" else (92, 52, 46))
        x += len(g[0]) + 1
    # the gate leaves, folded back against each side
    for side in (0, 1):
        x0, x1 = (0, xl) if side == 0 else (xr + 10, w - 1)
        for i, y in enumerate((foot - 19, foot - 14, foot - 9, foot - 4)):
            s.box(x0, y, x1, y + 2, lambda xx, yy, y=y: R.POST[0] if yy == y + 1 else R.POST[2], R.POST_OUT)
        for xx in (x0, x1 - 2):
            s.box(xx, foot - 22, xx + 2, foot + 1, lambda a, b, xx=xx: R.POST[1], R.POST_OUT)
    rnd = random.Random(4)
    for base in (list(range(2, 26, 3)) + list(range(w - 25, w - 1, 3))):
        for k in range(rnd.randrange(2, 6)):
            s.put(base + (k % 3 == 2), foot + 2 - k, F.GRASS[3] if k < 2 else F.GRASS[2])
    ivy = Image.new("RGBA", (w, foot + 3), (0, 0, 0, 0))
    for cx, n in ((xl + 5, 26), (xr + 6, 20)):
        for _ in range(n):
            x, y = cx + rnd.gauss(0, 3.4), 14 + abs(rnd.gauss(0, 9))
            if bx0 - 1 <= x <= bx1 and y >= by0 - 1:
                continue
            c = rnd.choice(F.LEAF)
            for dx, dy in ((0, 0), (1, 0), (0, 1)):
                put(ivy, x + dx, y + dy, c)
    s.img.alpha_composite(ivy)
    return s.img


def ranch_lane():
    """On the ranch: the way through the trees behind the farmhouse, laid over the dark of the
    wood, then round the end of the house and down to the front path."""
    w, h = 118, 220
    g = Image.new("RGBA", (w, h), rgba(F.GRASS[1]))
    rnd = random.Random(12)
    F.grass(g, rnd, 0, h)
    F.path(g, rnd, [(36, -8), (35, 30), (37, 62), (46, 86), (70, 103), (92, 116), (99, 140), (98, 172), (97, 200), (92, 226)], 11, (0, 0, w, h))
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for y in range(h):
        half = 22 + 3 * math.sin(y * .19) + 2 * math.sin(y * .47 + 1)
        if y > 56:                                          # out on the grass, only the path itself
            half = 0
        for x in range(w):
            px = g.getpixel((x, y))
            d = abs(x + .5 - 36)
            if d < half:
                if d > half - 3 and (x + y) % 2:
                    px = rgba(F.GRASS[3])
                out.putpixel((x, y), px)
            elif px[:3] in {tuple(c) for c in F.DIRT} and y < 214:
                out.putpixel((x, y), px)
    return out


# ------------------------------------------------------------------ the land
def base_ground():
    ground = Image.new("RGBA", (W, H), rgba(F.GRASS[1]))
    rnd = random.Random(61)
    F.grass(ground, rnd, 0, H)
    n = SH.noise(9, 40)
    GREENS = {tuple(c) for c in F.GRASS}
    for y in range(H):
        for x in range(W):
            e = edge(x, y)
            if e < -4:
                put(ground, x, y, F.DEEP[3] if e < -26 or (e < -14 and (x + y) % 2) else F.DEEP[2])
            elif e < 5 and ground.getpixel((x, y))[:3] in GREENS and (e < 1 or (x + y) % 2):
                put(ground, x, y, F.GRASS[3])
            elif n(x, y) > .66 and (x * 3 + y * 7) % 5 < 2:
                put(ground, x, y, F.GRASS[0])
    # the lane, up past the green to the top
    lane = [(230, H + 6), (230, 636), (228, 560), (231, 470), (229, 380), (231, 300), (229, 200), (231, 110)]
    F.path(ground, rnd, lane, 14, F.path_box(lane, 14))
    for x, y, r in ((230, 338, 13), (231, 112, 12)):
        for yy in range(y - r, y + r + 1):
            for xx in range(x - int(r * 1.7), x + int(r * 1.7) + 1):
                d = ((xx - x) / (r * 1.6)) ** 2 + ((yy - y) / (r * .8)) ** 2 + (n(xx * 3, yy * 3) - .5) * .4
                if d <= 1:
                    put(ground, xx, yy, F.DIRT[1] if d < .8 or (xx + yy) % 2 else F.DIRT[2])
    for area in ((40, 306, 200, 384), (260, 306, 420, 384), (60, 584, 200, 626), (260, 584, 400, 626), (60, 76, 200, 96), (260, 76, 400, 96)):
        F.flowers(ground, rnd, area, 9)
    return ground


def spur(img, rnd, a, b, width=11):
    pts = [a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 1), b]
    F.path(img, rnd, pts, width, F.path_box(pts, width))


def opened(ground):
    """The same land with every plot dug, planted, dug out and fenced: cut up into pieces after."""
    im = ground.copy()
    rnd = random.Random(7)
    # the flower bed: dark earth in rows, an edging of split logs
    x0, y0, x1, y1 = BED
    spur(im, rnd, (231, 424), (194, 424))
    for y in range(y0 - 4, y1 + 5):
        for x in range(x0 - 4, x1 + 4):
            rim = min(x - x0 + 4, x1 + 3 - x, y - y0 + 4, y1 + 4 - y)
            if rim < 0:
                continue
            if rim < 4:
                k = (x if y < y0 or y >= y1 else y) % 12
                c = T.PLANK_OUT if rim in (0, 3) or k == 0 else T.PLANK[0] if rim == 1 else T.PLANK[1]
            else:
                ry = (y - y0) % 12
                c = EARTH[0] if ry in (3, 4) else EARTH[1] if ry in (2, 5, 6) else EARTH[2] if ry < 9 else EARTH[3]
                if (x * 7 + y * 13) % 29 == 0:
                    c = EARTH[0]
                elif (x * 5 + y * 11) % 31 == 0:
                    c = EARTH[3]
            put(im, x, y, c)
    for x in range(x0 - 4, x1 + 4):
        put(im, x, y1 + 5, mix(F.GRASS[3], (60, 70, 60), .3))
    # the tea garden: warm stone laid in courses, and a white fence round it
    x0, y0, x1, y1 = TEA
    spur(im, rnd, (229, 498), (272, 498))
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if (x < x0 + 3 or x > x1 - 3) and (y < y0 + 3 or y > y1 - 3) and (abs(x - (x0 + 3 if x < 300 else x1 - 3)) + abs(y - (y0 + 3 if y < 500 else y1 - 3))) > 3:
                continue
            row = (y - y0) // 8
            sh = (row % 2) * 8
            col, xx, yy = (x - x0 + sh) // 16, (x - x0 + sh) % 16, (y - y0) % 8
            c = ((246, 230, 206), (238, 216, 192), (252, 224, 216), (242, 224, 198))[(row * 5 + col * 3 + (row * col) % 3) % 4]
            e = x in (x0, x1) or y in (y0, y1)
            put(im, x, y, (150, 116, 104) if e else (206, 178, 160) if yy == 7 or xx == 15 else (255, 246, 230) if yy == 0 or xx == 0 else (232, 208, 184) if (x * 7 + y * 11) % 37 == 0 else c)
    for x in range(x0 + 2, x1 - 1):
        put(im, x, y1 + 1, mix(F.GRASS[3], (60, 70, 60), .3))
    fence(im, [(x0 - 3, y0 - 10), (x1 + 2, y0 - 10)])
    fence(im, [(x0 - 3, y0 - 10), (x0 - 3, 486)]); fence(im, [(x1 + 2, y0 - 10), (x1 + 2, y1 + 2)])
    fence(im, [(x0 - 3, 512), (x0 - 3, y1 + 2)]); fence(im, [(x0 - 3, y1 + 2), (x1 + 2, y1 + 2)])
    # the orchard: grass mown short in stripes, and a path in
    ox0, oy0, ox1, oy1 = PLOTS["orchard"]
    G, nn = {tuple(c) for c in F.GRASS}, SH.noise(5, 20)
    for y in range(oy0 + 20, oy1 - 6):
        for x in range(ox0 + 14, ox1 - 14):
            if im.getpixel((x, y))[:3] in G and edge(x, y) > 8:
                s, e = ((x + y) // 11) % 2, min(x - ox0 - 14, ox1 - 14 - x, y - oy0 - 20, oy1 - 6 - y) - nn(x * 2, y * 2) * 16
                if e > 3 or e > 0 and (x + y) % 2:
                    put(im, x, y, F.GRASS[0] if s and (x * 5 + y * 3) % 17 else F.GRASS[1])
    spur(im, rnd, (231, 212), (188, 212))
    for i in range(46):                                     # windfalls and leaves
        x, y = rnd.randrange(ox0 + 18, ox1 - 18), rnd.randrange(oy0 + 60, oy1 - 14)
        c = FRUIT[rnd.choice(list(FRUIT))]
        if i % 4 == 0:
            put(im, x, y, c[0]); put(im, x + 1, y, c[1]); put(im, x, y + 1, c[1])
        else:
            put(im, x, y, F.GRASS[3]); put(im, x + 1, y, F.GRASS[2])
    # the ring: raked sand, a white rail right round, and three little jumps
    cx, cy, rx, ry = RING
    spur(im, rnd, (231, 208), (264, 208), 10)
    sq = 2.6
    for y in range(cy - ry, cy + ry + 1):
        for x in range(cx - rx, cx + rx + 1):
            d = abs((x - cx) / rx) ** sq + abs((y - cy) / ry) ** sq
            if d <= 1:
                rake = math.sin((math.hypot((x - cx) / rx, (y - cy) / ry)) * 34)
                c = SAND[1] if rake > .55 else SAND[2] if rake < -.8 else SAND[0]
                put(im, x, y, SAND[2] if d > .93 and (x + y) % 2 else c)
    fence(im, oval(cx, cy - 2, rx + 2, ry + 2, math.pi, math.tau))
    for k, (dx, dy) in enumerate(((-44, -8), (0, -24), (44, -6))):
        j = jump(k)
        shade(im, (cx + dx - 14, cy + dy + 4, cx + dx + 15, cy + dy + 8), (.86, .84, .9))
        im.alpha_composite(j, (cx + dx - 15, cy + dy - 9))
    fence(im, oval(cx, cy + 4, rx + 2, ry + 2, 0, math.pi))
    return im


EARTH = [(158, 112, 82), (136, 92, 70), (112, 74, 60), (90, 58, 52)]
SAND = [(244, 222, 176), (252, 236, 196), (222, 194, 146)]


def build():
    ground = base_ground()
    full = opened(ground)
    sprites, props, blockers = {}, [], []
    plots = {k: {"wild": [], "own": []} for k in PLOTS}
    solid = {k: [] for k in PLOTS}

    def prop(name, img, x, y, base=None, wind=None, fade=False, into=None, **kw):
        sprites[name] = img
        p = {"sprite": name, "x": int(x), "y": int(y), "base": int(base if base is not None else y + img.height - 1)}
        if wind:
            p["wind"] = list(wind)
        if fade:
            p["fade"] = True
        p.update(kw)
        (props if into is None else plots[into[0]][into[1]]).append(p)
        return p

    def stand(name, img, cx, foot, block=None, into=None, on=None, **kw):
        """Something with its feet on the ground at cx, foot."""
        for g in ((ground, full) if into is None else (full,) if into[1] == "own" else ()):
            shade(g, (cx - img.width // 2 + 2, foot - 2, cx + img.width // 2 - 2, foot + 2))
        if block:
            (blockers if into is None else solid[into[0]]).append(("rect", cx - block, foot - 5, cx + block, foot))
        return prop(name, img, cx - img.width // 2, foot - img.height + 1, foot, into=into, **kw)

    # ---- the woods all round
    kinds = [("rim0", F.tree(4001, size=1.05)), ("rim1", F.tree(4002, size=1.2)), ("rim2", F.tree(4003, size=.95)), ("rim3", F.tree(4004, size=1.12, ramp=F.DEEP[:1] + F.LEAF[1:])),
             ("rim4", F.round_tree(4006, r=15)), ("rim5", F.blossom_tree(4008)), ("rim6", F.blossom_tree(4009, F.LILAC, F.LILAC_OUT))]
    kinds = [(k, i.crop(i.getbbox())) for k, i in kinds]
    tr, placed, pts = random.Random(17), [], []
    for y in range(8, H + 74, 7):
        for x in range(-22, W + 24, 7):
            e, near, low = edge(x, y), abs(x - GATE[0]), y > H - 100
            if (-58 < e < -7 and not low) or (low and near > 38 and H + 14 < y) or (low and near > 62 and -58 < e < -7):
                pts.append((e, x + tr.randrange(-3, 4), y + tr.randrange(-2, 3)))
    tr.shuffle(pts)
    pts.sort(key=lambda p: -p[0] // 14)
    for e, x, y in pts:
        if not any(((x - a) / 25) ** 2 + ((y - b) / 19) ** 2 < 1 for a, b, _ in placed):
            placed.append((x, y, tr.choice((0, 0, 1, 2, 3, 4, 5, 6) if e > -22 else (0, 1, 1, 3, 3))))
    for x, y, k in sorted(placed, key=lambda p: p[1]):
        name, t = kinds[k]
        if y < H + 30:
            for g in (ground, full):
                shade(g, (x - 15, y - 4, x + 15, y + 4))
        p = prop(name, t, x - t.width // 2, y - t.height + 1, y, wind=(t.height - 14, .7, 3.6 + (x % 7) * .12), fade=edge(x, y - 26) > -6)
        if k in (5, 6):
            ramp = F.PINK if k == 5 else F.LILAC
            p["petals"] = [list(ramp[0]), list(ramp[1])]
    ur = random.Random(9)
    for i in range(170):
        x, y = ur.randrange(8, W - 8), ur.randrange(50, H - 30)
        if not 0 <= edge(x, y) < 8 or abs(x - GATE[0]) < 40 and y > H - 90:
            continue
        j = i % 5
        s = F.big_fern(40 + j) if i % 3 else F.bush(60 + j, berries=0, size=.62)
        prop(f"fern{j}" if i % 3 else f"scrub{j}", s, x - s.width // 2, y - s.height + 1, y)

    # ---- the gate, the lane, the green
    gx, gy = GATE
    g = long_gate()
    prop("la_gate", g, gx - g.width // 2, gy - g.height + 3, gy)
    for s in (-1, 1):
        blockers.append(("rect", min(gx + s * 23, gx + s * 41), gy - 5, max(gx + s * 23, gx + s * 41), gy))
        for x in range(1, 4):
            wl = MD.stone_wall(40, seed=20 + x * s)
            xx = gx + s * (41 + 38 * x - 38) - (40 if s < 0 else 0)
            prop(f"wall{x}{'l' if s < 0 else 'r'}", wl, xx, gy - 12, gy)
            blockers.append(("rect", xx, gy - 5, xx + 40, gy))
    old = F.blossom_tree(4100, size=1.25)
    old = old.crop(old.getbbox())
    p = stand("oldtree", old, 230, 92, 6, wind=(old.height - 16, .6, 4.2), fade=True, petals=[list(F.PINK[0]), list(F.PINK[1])])
    bn = bench()
    stand("la_bench", bn, 268, 102, 13); stand("la_bench", bn, 192, 102, 13)
    lp = F.lantern_post(5)
    for x, y in ((212, 330), (249, 330), (212, 604), (249, 604)):
        stand("lantern", lp, x, y, 1, glow=[[x + 1, y - lp.height + 6, 28, .3]])
    for i, (x, y, k) in enumerate(((60, 330, "round"), (404, 326, "lilac"), (88, 372, "pink"), (384, 370, "round"))):
        t = {"lilac": lambda: F.blossom_tree(4200 + i, F.LILAC, F.LILAC_OUT, .85), "pink": lambda: F.blossom_tree(4200 + i, F.PINK, F.PINK_OUT, .85), "round": lambda: F.round_tree(4200 + i, r=12)}[k]()
        t = t.crop(t.getbbox())
        p = stand(f"gtree{i}", t, x, y, 4, wind=(t.height - 14, .7, 3.8), fade=True)
        if k != "round":
            ramp = F.LILAC if k == "lilac" else F.PINK
            p["petals"] = [list(ramp[0]), list(ramp[1])]

    # ---- as she finds it: brambles, bushes, ferns and grass as high as her knees
    for n, (k, (x0, y0, x1, y1)) in enumerate(PLOTS.items()):
        r = random.Random(50 + n)
        spots = []
        for y in range(y0 + 16, y1 - 2, 14):
            for x in range(x0 + 12 + (y // 14 % 2) * 10, x1 - 8, 21):
                xx, yy = x + r.randrange(-4, 5), y + r.randrange(-3, 4)
                if edge(xx, yy) > 3 and not (abs(xx - SIGN[k][0]) < 24 and abs(yy - SIGN[k][1]) < 12):
                    spots.append((xx, yy))
        for i, (x, y) in enumerate(sorted(spots, key=lambda p: p[1])):
            c = r.random()
            if c < .30:
                j = i % 4; s = F.bramble(70 + j); nm = f"w_bramble{j}"
            elif c < .5:
                j = i % 4; s = F.bush(74 + j, berries=0 if j else 6, size=.86); nm = f"w_bush{j}"
            elif c < .66:
                j = i % 4; s = F.big_fern(300 + j, w=23, h=13); nm = f"w_fern{j}"
            elif c < .72:
                s = F.stump(3); nm = "w_stump"
            elif c < .78:
                j = i % 3; s = F.boulder(30 + j); nm = f"w_rock{j}"
            else:
                j = i % 4
                s = Image.new("RGBA", (19, 13), (0, 0, 0, 0)); q = random.Random(400 + j)
                for tx in (4, 14, 9):
                    WF.tuft(s, tx + q.randrange(-1, 2), 12, q, i % 2, tall=4 if tx == 9 else 2)
                nm = f"w_mead{j}"
            prop(nm, s, x - s.width // 2, y - s.height + 1, y, wind=(s.height - 2, .8, 2.4) if "mead" in nm or "fern" in nm else None, into=(k, "wild"))
        # a clue to what's under there
        clue = {"flowers": [("w_poppies", F.flower_patch(5, w=17, n=7), 74, 470), ("w_poppies2", F.tall_flowers(12), 140, 520), ("w_poppies3", F.flower_patch(9, w=15, n=6), 164, 460), ("w_poppies", F.flower_patch(5, w=17, n=7), 108, 548)],
                "tea": [("w_chair", old_chair(), 330, 476), ("w_poppies2", F.tall_flowers(12), 382, 508), ("w_chair", old_chair(), 398, 540)],
                "orchard": [("w_old", dead_tree(1), 72, 176), ("w_old2", dead_tree(2), 150, 246)],
                "ring": [("w_rail", broken_rail(), 318, 176), ("w_rail2", broken_rail(True), 376, 246)]}[k]
        for nm, s, x, y in clue:
            prop(nm, s, x - s.width // 2, y - s.height + 1, y, into=(k, "wild"))
        sx, sy = SIGN[k]
        sg = for_sale(k)
        shade(ground, (sx - 9, sy - 2, sx + 9, sy + 2))
        prop(f"sale_{k}", sg, sx - 12, sy - 28, sy + 1, into=(k, "wild"))

    # ---- as it is once it's hers
    st = stall()
    stand("la_stall", st, 118, 432, st.width // 2 - 2, into=("flowers", "own"))
    stand("la_can", watering_can(), 176, 430, 6, into=("flowers", "own"))
    stand("la_barrow", barrow(), 58, 430, 11, into=("flowers", "own"))
    for i, (x, y, kind) in enumerate(TREES):
        t = fruit_tree(600 + i, kind)
        stand(f"fruit{i}", t, x, y, 4, wind=(t.height - 14, .5, 3.9), fade=True, into=("orchard", "own"), fruit=kind)
    stand("la_ladder", ladder(), 96, 156, 6, into=("orchard", "own"))
    stand("la_crates", crates(), 172, 226, 15, into=("orchard", "own"))
    sk = F.skep()
    stand("la_skep", sk, 44, 262, 7, into=("orchard", "own"))
    D = TG.land()
    for k, v in D.items():                                     # (the other cloths, and what she can buy for it: teagarden.js swaps them in)
        sprites.setdefault(k, v)
    hx = (TEA[0] + TEA[2]) // 2
    stand("tea_hut", D["tea_hut"], hx, 452, 27, into=("tea", "own"))
    stand("tea_bed0", D["tea_bed0"], 289, 452, 22, into=("tea", "own")); stand("tea_bed1", D["tea_bed1"], 402, 452, 22, into=("tea", "own"))
    for x, y in TABLES:
        for side in (-1, 1):
            c = D["tea_chair"]
            prop("tea_chair", c, x + side * 19 - 6, y - c.height + 1, y - 3, into=("tea", "own"))
        stand("tea_t_rose", D["tea_t_rose"], x, y, 15, into=("tea", "own"), table=1)
    stand("tea_round", D["tea_round"], 386, 546, 13, into=("tea", "own"), middle=1)
    for i, (x, y) in enumerate(((276, 566), (418, 566), (347, 566))):
        stand(f"tea_tub{i}", D[f"tea_tub{i}"], x, y, 6, into=("tea", "own"))
    x0, y0, x1, y1 = TEA
    solid["tea"] += [("rect", x0 - 5, y0 - 14, x1 + 5, y0 - 1), ("rect", x0 - 6, y0 - 14, x0, 488), ("rect", x0 - 6, 510, x0, y1 + 4), ("rect", x1, y0 - 14, x1 + 5, y1 + 4), ("rect", x0 - 6, y1 - 1, x1 + 5, y1 + 4)]
    solid["ring"].append(("rect", RING[0] - RING[2] - 3, RING[1] - RING[3] - 8, RING[0] + RING[2] + 5, RING[1] + RING[3] + 7))
    stand("la_judges", judges(), 296, 142, 18, into=("ring", "own"))
    stand("la_board", board(), 388, 142, 17, into=("ring", "own"))
    pole = Sprite(3, 34)
    pole.box(0, 0, 2, 33, lambda x, y: T.WHITE[0], T.WHITE_OUT)
    stand("la_pole", pole.img, 322, 142, 1, into=("ring", "own"))
    bt = V.bunting(46, sag=6, seed=2).img
    prop("la_bunting", bt, 323, 109, 141, into=("ring", "own"))
    x0, y0, x1, y1 = BED
    solid["flowers"].append(("rect", x0 - 4, y0 - 2, x1 + 3, y1 + 3))

    patches = {k: full.crop((x0 - 14, y0 - 8, x1 + 14, y1 + 8)) for k, (x0, y0, x1, y1) in PLOTS.items()}
    return ground, patches, sprites, props, plots, blockers, solid, full


TREES = [(62, 160, "apple"), (118, 152, "pear"), (172, 160, "plum"), (72, 236, "peach"), (128, 262, "apple"), (176, 276, "pear")]


def dead_tree(seed):
    """An old fruit tree nobody's pruned: bare and crooked, with one stubborn sprig of leaves."""
    img = Image.new("RGBA", (38, 44), (0, 0, 0, 0))
    lean = 1 if seed % 2 else -1

    def bough(x, y, a, n, w):
        for i in range(n):
            for d in range(-w // 2, w // 2 + 1):
                put(img, x + d, y, EB.TRUNK[1] if d <= 0 else EB.TRUNK[2])
            x += math.cos(a); y += math.sin(a); a += .03 * lean * math.sin(i * .7)
            if w > 2 and i > n * .45 and i % 5 == 0:
                bough(x, y, a + (.8 if i % 2 else -.8), n // 2, w - 2)
        return x, y
    bough(19, 43, -math.pi / 2 + .12 * lean, 20, 5)
    for a in (-2.5, -1.9, -1.15, -.6):
        x, y = bough(19 + 1.4 * lean, 26, a, 15, 3)
        bough(x, y, a + .3, 6, 1)
    p = img.load()
    todo = [(x, y) for x in range(38) for y in range(44) if not p[x, y][3] and any(0 <= x + a < 38 and 0 <= y + b < 44 and p[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for x, y in todo:
        p[x, y] = rgba(EB.OUT)
    sprig, _ = puffs([(6, 6, 5), (12, 5, 4)], F.LEAF, F.LEAF_OUT, seed=seed)
    img.alpha_composite(sprig, (19 if lean > 0 else 2, 6))
    return img


def old_chair():
    """What's left of one of the garden chairs, in the long grass."""
    im = TG.chair().copy()
    p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if p[x, y][3]:
                c = mix(mix(p[x, y][:3], (150, 150, 140), .55), (120, 140, 90), .2)
                p[x, y] = (*c, 255) if (x * 5 + y * 3) % 13 and y < 18 else (0, 0, 0, 0) if y >= 18 and x > 6 else (*mix(c, (96, 164, 86), .5), 255)
    return im


def broken_rail(flip=False):
    img = Image.new("RGBA", (40, 18), (0, 0, 0, 0))
    fence(img, [(3, 15), (20, 15)], gap=14); fence(img, [(20, 16), (36, 17)], gap=40, h=5)
    return img.transpose(Image.FLIP_LEFT_RIGHT) if flip else img


def watering_can():
    s = Sprite(20, 15)
    a, b, c, o = (150, 214, 196), (106, 178, 164), (76, 142, 136), (38, 78, 84)
    s.box(5, 4, 14, 14, lambda x, y: a if x < 8 else b if x < 12 else c, o)
    s.box(6, 2, 13, 5, lambda x, y: c, o)
    for i in range(6):                                  # the spout
        for d in (0, 1):
            s.put(4 - i // 2 - (i > 3), 10 - i, b); s.put(4 - i // 2 + 1 - (i > 3), 10 - i, o if d == 0 else c)
    s.box(0, 2, 3, 5, lambda x, y: a, o)
    for y in range(4, 11):
        s.put(17 if 5 < y < 9 else 16, y, o); s.put(15, y, b if y in (4, 10) else (0, 0, 0, 0)) if False else None
    s.put(15, 4, o); s.put(15, 10, o)
    return s.img


def barrow():
    """A wheelbarrow full of seedlings."""
    s = Sprite(32, 20)
    for y in (13, 14):
        for x in range(20, 32):
            s.put(x, y - (x - 20) // 4, T.PLANK[1] if y == 13 else T.PLANK_OUT)
    s.part(lambda x, y: 7 <= y <= 14 and 3 + (y - 7) * .7 <= x <= 25 - (y - 7) * .5, lambda x, y: (232, 128, 116) if y < 10 else (204, 96, 96), (112, 44, 60))
    s.part(lambda x, y: (x - 7) ** 2 + (y - 15) ** 2 <= 17, lambda x, y: (150, 144, 160) if (x - 7) ** 2 + (y - 15) ** 2 < 4 else (86, 78, 96), (46, 38, 54))
    s.box(20, 14, 22, 19, lambda x, y: T.PLANK[2], T.PLANK_OUT)
    for i, c in enumerate(((255, 158, 194), (255, 220, 96), (140, 170, 246), (255, 255, 255), (240, 96, 96))):
        x = 5 + i * 4
        for yy in range(3, 8):
            s.put(x, yy, F.LEAF[1]); s.put(x + 1, yy, F.LEAF[2])
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1), (0, -1), (-1, 1), (2, 0)):
            s.put(x + dx, 2 + dy + i % 2, c if dy < 1 else mix(c, (90, 40, 80), .2))
    return s.img


def T_board(kind):
    """The same board, staked by a plot that's hers."""
    im = for_sale(kind)
    return im


def in_plot(k, x, y, m=0):
    x0, y0, x1, y1 = PLOTS[k]
    return x0 - m <= x <= x1 + m and y0 - m <= y <= y1 + m


# ------------------------------------------------------------------ out to the game
def export(out):
    from world import zone_export as Z
    ground, patches, sprites, props, plots, blockers, solid, _ = build()

    def walk(own):
        bl = list(blockers)
        for k in PLOTS:
            if own:
                bl += solid[k]
            else:
                x0, y0, x1, y1 = PLOTS[k]
                bl.append(("rect", x0 - 30 if x0 < 100 else x0, y0, x1 if x0 < 100 else x1 + 30, y1))

        def dry(x, y):
            if abs(x - GATE[0]) < 12 and y > H - 74:
                return False
            if edge(x, y) < 5 or y > GATE[1] - 2:
                return True
            return False
        return Z.walk_grid(W, H, bl, dry)
    wild, mine = walk(False), walk(True)
    names = {k: f"plot_{k}" for k in PLOTS}
    # (the pieces of ground go out as a picture of their own: they're laid on the ground once, never drawn again)
    order = list(PLOTS)
    big = Image.new("RGBA", (max(p.width for p in patches.values()) * 2 + 2, sum(max(patches[a].height, patches[b].height) for a, b in ((order[0], order[1]), (order[2], order[3]))) + 2), (0, 0, 0, 0))
    where, y = {}, 0
    for a, b in ((order[0], order[1]), (order[2], order[3])):
        big.paste(patches[a], (0, y)); big.paste(patches[b], (patches[a].width + 1, y))
        where[a], where[b] = [0, y, *patches[a].size], [patches[a].width + 1, y, *patches[b].size]
        y += max(patches[a].height, patches[b].height) + 1
    gx, gy = GATE
    zone = {
        "id": "longacre", "name": "The Long Acre", "title": "Hazel’s land, and room to grow",
        "size": [W, H], "screen": [195, 422], "areas": [["The Orchard", "The Show Ring"], ["The Green", "The Green"], ["The Flower Field", "The Tea Garden"]], "cell": Z.CELL,
        "props": props, "grid": wild, "gridOwn": mine,
        "plots": {k: {"box": list(PLOTS[k]), "cut": where[k], "at": [PLOTS[k][0] - 14, PLOTS[k][1] - 8], "sign": list(SIGN[k]), "stand": [GAPS[k][0] + (8 if GAPS[k][0] < 230 else -8), SIGN[k][1] + 4], **plots[k]} for k in PLOTS},
        "bed": list(BED), "tables": [list(t) for t in TABLES], "ring": list(RING), "trees": [list(t) for t in TREES],
        "spots": [{"id": "la_oldtree", "at": [230, 66], "r": 22, "stand": [230, 104], "face": "up", "text": "The old blossom tree at the top of the Acre. Somebody’s tied a ribbon on every branch they could reach."}],
        "butterflies": [[x, y, rx, ry, sp, ph, a, b] for x, y, rx, ry, sp, ph, a, b in (
            (110, 340, 40, 16, .42, 0, "#ffd6e8", "#e57aa6"), (350, 350, 44, 14, .4, 1.4, "#fff3b0", "#f2c94c"), (230, 300, 30, 20, .46, 2.6, "#e6f0ff", "#8fb3e8"),
            (120, 600, 40, 12, .44, 3.7, "#ffffff", "#c8d8f0"), (330, 600, 40, 12, .5, 4.6, "#ffd6e8", "#e57aa6"))],
        "glimmer": [[40, 80, W - 40, H - 60, ["#fff8d0", "#ffe08a"], 12]],
        "exits": [{"box": [gx - 14, H - 8, gx + 14, H], "to": "home", "entry": "acre", "name": "Everbloom Ranch"}],
        "entries": {"gate": {"witch": [gx, gy - 34], "pup": [gx - 14, gy - 28], "dir": "up"}, "start": {"witch": [gx, gy - 34], "pup": [gx - 14, gy - 28], "dir": "up"}},
    }
    Z.write(out, "longacre", ground, sprites, zone)
    big.save(os.path.join(out, "zones", "longacre", "ground_plots.png"), optimize=True)
    for grid in (wild, mine):                                  # everything can be got to
        seen, todo = set(), [(gx // Z.CELL, (gy - 34) // Z.CELL)]
        while todo:
            c = todo.pop()
            if c in seen or not (0 <= c[0] < len(grid[0]) and 0 <= c[1] < len(grid)) or grid[c[1]][c[0]] == "1":
                continue
            seen.add(c)
            todo += [(c[0] + a, c[1] + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
        for k, P in zone["plots"].items():
            assert (P["stand"][0] // Z.CELL, P["stand"][1] // Z.CELL) in seen, f"longacre: the {k} sign can't be reached"
        print("reachable cells", len(seen))


def compose(own=()):
    ground, patches, sprites, props, plots, *_ = build()
    im = ground.copy()
    items = list(props)
    for k, (x0, y0, x1, y1) in PLOTS.items():
        if k in own:
            im.paste(patches[k], (x0 - 14, y0 - 8))
        items += plots[k]["own" if k in own else "wild"]
    for p in sorted(items, key=lambda p: p["base"]):
        i, x, y = sprites[p["sprite"]], p["x"], p["y"]
        if x + i.width <= 0 or y + i.height <= 0 or x >= W or y >= H:
            continue
        cx0, cy0 = max(0, -x), max(0, -y)
        i = i.crop((cx0, cy0, min(i.width, W - x), min(i.height, H - y)))
        im.alpha_composite(i, (max(0, x), max(0, y)))
    return im


ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "game", "zone")
if __name__ == "__main__":
    if "--look" in sys.argv:
        a = sys.argv[sys.argv.index("--look") + 1:]
        own = list(PLOTS) if a[1:] == ["all"] else a[1:]
        im = compose(own)
        im.resize((im.width * 2, im.height * 2), 0).save(a[0])
    else:
        export(ROOT)
