"""The Everbloom: the tree in the middle of the sanctuary green, in the six
stages she watches it grow through. It starts as the old stump the ranch's
last keeper left, with one green shoot, and ends as a blossom tree so big its
petals drift over the whole ranch.

    0  the old stump, a faded ribbon round it and one green shoot
    1  a sapling, growing out of the stump
    2  a young tree, in bud
    3  its first blossom
    4  grand: taller than the barn
    5  the Everbloom, as big as it ever was, lanterns in its branches

Each stage stands with its foot on the same spot, so the game can swap one
for the next. Run this file for a sheet of all six.
"""
import math
import random

from PIL import Image

from world import forest as F, paint
from world.paint import rgba, mix

TRUNK = F.BLOSSOM_TRUNK                      # warm, smooth bark
OUT = (74, 46, 48)
WOOD = [(240, 214, 164), (220, 186, 132), (192, 152, 104)]
MOSS = F.MOSS
LEAF = [(150, 210, 112), (104, 172, 92), (74, 138, 84), (52, 104, 72)]
LEAF_OUT = (36, 74, 58)
PINK, PINK_OUT = F.PINK, F.PINK_OUT
GLOW = [(255, 236, 244), (252, 196, 220), (236, 152, 190), (196, 110, 160)]   # the full Everbloom: a touch brighter
DEEP = [(240, 170, 204), (220, 134, 178), (190, 102, 154), (150, 74, 128)]          # the back of a crown, in shade
RIBBON = [(240, 168, 196), (214, 124, 160), (170, 86, 128)]                  # faded pink, years in the sun
LANTERN = [(255, 240, 190), (255, 206, 110), (226, 140, 70), (120, 70, 50)]


def put(img, x, y, c):
    if 0 <= x < img.width and 0 <= y < img.height:
        img.putpixel((int(x), int(y)), rgba(c))


def stump(img, cx, base, w=26, side=9, ribbon=True, shoot=True):
    """The old stump: a ring-marked top, bark sides, roots, moss, a faded
    ribbon tied round it, and the shoot."""
    rx, ry = w / 2, 3
    top = base - side - 2                               # centre line of the top ellipse
    # roots: low lobes either side, drawn first
    for s in (-1, 1):
        for k in range(6):
            x = cx + s * (rx - 1 + k)
            h = max(1, 4 - k // 2 - (k > 3))
            for y in range(base - h + 1, base + 1):
                put(img, x, y, TRUNK[1] if s < 0 else TRUNK[2])
            put(img, x, base - h, OUT)
            put(img, x, base + 1, OUT)
        put(img, cx + s * (rx + 5), base, OUT)
    # sides
    for x in range(int(cx - rx), int(cx + rx) + 1):
        f = (x - (cx - rx)) / (2 * rx)
        c = TRUNK[0] if f < .22 else TRUNK[1] if f < .62 else TRUNK[2] if f < .88 else TRUNK[3]
        yt = top + ry * math.sqrt(max(0, 1 - ((x + .5 - cx) / rx) ** 2))
        for y in range(int(yt), base + 1):
            put(img, x, y, c)
        put(img, x, base + 1, OUT)
    for x in range(int(cx - rx) + 3, int(cx + rx) - 1, 4):            # grooves
        for y in range(top + 5, base):
            if (y + x) % 5:
                put(img, x + (y // 4) % 2, y, TRUNK[2] if x < cx + 4 else TRUNK[3])
    for y in range(top, base + 1):                       # outline down the sides
        put(img, cx - rx - 1, y, OUT)
        put(img, cx + rx + 1, y, OUT)
    # the top: rings
    for y in range(top - ry - 1, top + ry + 2):
        for x in range(int(cx - rx - 1), int(cx + rx) + 2):
            d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - top) / ry) ** 2
            if d <= 1:
                ring = int(math.sqrt(d) * 4)
                c = WOOD[0] if ring % 2 == 0 else WOOD[1]
                if d > .78:
                    c = WOOD[2]
                put(img, x, y, c)
            elif d <= 1.45 and y <= top:
                put(img, x, y, OUT)
    put(img, cx, top, WOOD[2])                           # the heart of the old tree
    for k in range(1, 5):                                # an old crack across the rings
        put(img, cx + 2 + k, top - (k > 2), WOOD[2])
    # moss on the shady side
    for x, y in ((cx - rx, top + 3), (cx - rx, top + 4), (cx - rx + 1, top + 4), (cx - rx, top + 5),
                 (cx - rx + 1, base - 1), (cx - rx + 2, base - 1), (cx - rx, base - 2), (cx - rx + 1, top + 3)):
        put(img, x, y, MOSS[1] if (x + y) % 2 else MOSS[0])
    if ribbon:                                           # a faded ribbon, tied in a bow at the front
        y0 = top + 6
        for x in range(int(cx - rx), int(cx + rx) + 1):
            f = (x - (cx - rx)) / (2 * rx)
            put(img, x, y0, RIBBON[0] if f < .6 else RIBBON[1])
            put(img, x, y0 + 1, RIBBON[1] if f < .6 else RIBBON[2])
        bx = cx - 4
        for dx, dy, c in ((-2, -1, 0), (-1, -1, 0), (-2, 0, 1), (-3, 0, 1), (-2, 1, 1),
                          (1, -1, 0), (2, -1, 0), (2, 0, 1), (3, 0, 1), (2, 1, 1),
                          (0, 0, 2), (-1, 2, 1), (-1, 3, 2), (1, 2, 1), (2, 3, 2)):
            put(img, bx + dx, y0 + dy, RIBBON[c])
    if shoot:                                            # one green shoot, with a pink bud
        sx = cx - 1
        for y in range(top - 6, top):
            put(img, sx, y, LEAF[2])
        for x, y, c in ((sx - 1, top - 4, 1), (sx - 2, top - 5, 0), (sx - 3, top - 5, 1), (sx + 1, top - 3, 1),
                        (sx + 2, top - 4, 0), (sx + 3, top - 4, 1)):
            put(img, x, y, LEAF[c])
        put(img, sx, top - 7, PINK[1]); put(img, sx, top - 8, PINK[0]); put(img, sx + 1, top - 7, PINK[2])
    return top


def bole(h, w, flare=4, roots=0, seed=1):
    """A trunk h tall and w wide, smooth and warm, flaring at the foot, with
    roots spreading roots pixels either side."""
    rnd = random.Random(seed)
    W2 = w + 2 * (flare + roots) + 4
    img = Image.new("RGBA", (W2, h + 2), (0, 0, 0, 0))
    cx = W2 / 2
    rows = []
    for y in range(h):
        t = y / max(1, h - 1)
        half = w / 2 + flare * max(0, (t - .6) / .4) ** 2      # the foot flares out
        rows.append(half)
        x0, x1 = int(round(cx - half)), int(round(cx + half)) - 1
        for x in range(x0, x1 + 1):
            f = (x - x0) / max(1, x1 - x0)
            c = TRUNK[0] if f < .2 else TRUNK[1] if f < .58 else TRUNK[2] if f < .86 else TRUNK[3]
            put(img, x, y, c)
        put(img, x0 - 1, y, OUT); put(img, x1 + 1, y, OUT)
    # bark: long wavy grooves that follow the flare
    n = max(1, w // 4)
    for i in range(n):
        u = (i + .7) / (n + .4) - .5
        ph = rnd.uniform(0, 6)
        for y in range(2, h - 2):
            half = rows[y]
            x = cx + u * 2 * (half - 1.5) + math.sin(y / 5 + ph) * .8
            if rnd.random() < .86:
                put(img, x, y, TRUNK[2] if u < .2 else TRUNK[3])
    for y in range(3, h - 3, 7):                         # a few light knots on the sunny side
        put(img, cx - rows[y] + 2 + rnd.randint(0, 2), y, mix(TRUNK[0], (255, 240, 220), .4))
    if roots:
        for s in (-1, 1):
            for k in range(roots + flare):
                x = cx + s * (w / 2 + k)
                hgt = max(1, int((roots + flare - k) * .7))
                for y in range(h - hgt, h):
                    put(img, x, y, TRUNK[1] if s < 0 else TRUNK[2])
                put(img, x, h - hgt - 1, OUT)
    for x in range(W2):                                  # the shadow line along the foot
        if img.getpixel((x, h - 1))[3]:
            put(img, x, h, OUT)
    return img


def roots(img, cx, base, half, profile):
    """Root flares hugging the ground either side of a trunk's foot. profile:
    their height at each pixel out from the trunk's edge; where it dips and
    rises again, a second root starts, with a crease between."""
    for s in (-1, 1):
        prev = None
        for k, h in enumerate(profile):
            x = int(round(cx + s * (half + k)))
            ytop = base - h
            for y in range(ytop + 1, base + 1):
                c = (TRUNK[0] if y <= ytop + 1 else TRUNK[1]) if s < 0 else (TRUNK[1] if y <= ytop + 1 else TRUNK[2])
                put(img, x, y, c)
            put(img, x, ytop, OUT)
            if prev is not None and h > prev:                 # a new root: a crease down its near side
                for y in range(ytop + 1, base):
                    put(img, x - s, y, OUT if y < base - 1 else TRUNK[3])
            prev = h
        put(img, int(round(cx + s * (half + len(profile)))), base, OUT)
    for x in range(int(cx - half - len(profile) - 1), int(cx + half + len(profile)) + 2):
        if 0 <= x < img.width and img.getpixel((x, base))[3]:
            put(img, x, base + 1, OUT)


def shade_under(img, cx, cy, rx, ry):
    """The shadowy underside of a crown, seen between the limbs."""
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
            if d <= 1:
                put(img, x, y, DEEP[3] if d < .55 else DEEP[2])


def hollow(img, hx, hy, rx=3.6, ry=5.4):
    """A hollow low on the trunk, dark inside with a lit lip."""
    for y in range(int(hy - ry) - 1, int(hy + ry) + 2):
        for x in range(int(hx - rx) - 1, int(hx + rx) + 2):
            d = ((x + .5 - hx) / rx) ** 2 + ((y + .5 - hy) / ry) ** 2
            if d <= 1:
                put(img, x, y, F.HOLE if d < .6 else OUT if d > .84 else WOOD[1] if x < hx and y < hy else TRUNK[3])


def fork(img, cx, y0, w, spread, rise):
    """Where the trunk splits: two limbs rising from y0 (the trunk's top) for
    rise rows, leaning out spread pixels each, shaded like the trunk."""
    for j in range(rise + 1):
        t = j / rise
        y = y0 - j
        for s in (-1, 1):
            mid = cx + s * (w * .22 + spread * t ** 1.25)
            half = w * (.36 - .1 * t)
            x0, x1 = int(round(mid - half)), int(round(mid + half))
            for x in range(x0, x1 + 1):
                f = (x - x0) / max(1, x1 - x0)
                put(img, x, y, TRUNK[0] if f < .22 else TRUNK[1] if f < .6 else TRUNK[2] if f < .86 else TRUNK[3])
            put(img, x0 - 1, y, OUT); put(img, x1 + 1, y, OUT)
    return img


def tufts(img, ramp, seed, every=7):
    """Blossom that hangs below a crown's lower edge in little tufts."""
    rnd = random.Random(seed)
    p = img.load()
    for x in range(2, img.width - 2):
        col = [y for y in range(img.height) if p[x, y][3] and p[x, y][:3] in (tuple(ramp[1]), tuple(ramp[2]), tuple(PINK_OUT))]
        if not col or rnd.random() > 1 / every:
            continue
        yb = max(col)
        if yb + 6 >= img.height or p[x, yb + 1][3]:
            continue
        n = rnd.randint(2, 4)
        for k in range(1, n + 1):
            put(img, x, yb + k - 1, ramp[2] if k < n else ramp[1])
            put(img, x + 1, yb + k - 1, ramp[3] if k < n else ramp[2])
        put(img, x, yb + n, PINK_OUT); put(img, x + 1, yb + n, PINK_OUT)
        put(img, x - 1, yb + n - 1, PINK_OUT); put(img, x + 2, yb + n - 1, PINK_OUT)
        for k in range(0, n - 1):
            put(img, x - 1, yb + k, PINK_OUT); put(img, x + 2, yb + k, PINK_OUT)
    return img


def limb(img, x0, y0, x1, y1, w0, w1):
    """A branch from (x0, y0) to (x1, y1), tapering from w0 to w1 wide."""
    L = max(1, int(math.hypot(x1 - x0, y1 - y0)))
    for i in range(L + 1):
        t = i / L
        x, y, w = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w0 + (w1 - w0) * t
        for d in range(-int(w // 2) - 1, int(w // 2) + 2):
            edge = abs(d) > w // 2
            put(img, x + d, y, OUT if edge else TRUNK[1] if d < 0 else TRUNK[2])


def canopy(circles, ramp, out, seed, flowers=.045, buds=0):
    img, off = paint.puffs(circles, ramp, out, seed=seed)
    if ramp is not LEAF:
        F._sprinkle(img, ramp, seed, n=flowers)
    if buds:                                             # pink buds dotted over a green crown
        rnd = random.Random(seed + 5)
        p = img.load()
        pts = [(x, y) for y in range(1, img.height - 1) for x in range(1, img.width - 1)
               if p[x, y][3] and p[x, y][:3] in (tuple(LEAF[0]), tuple(LEAF[1]))]
        for x, y in rnd.sample(pts, min(len(pts), buds)):
            p[x, y] = rgba(PINK[1]); p[x + 1, y] = rgba(PINK[2])
            p[x, y - 1] = rgba(PINK[0])
    return img, off


def lantern(img, x, y, string):
    for k in range(string):
        put(img, x, y + k, OUT)
    y += string
    put(img, x, y, LANTERN[3])
    for dy in range(1, 4):
        put(img, x - 1, y + dy, LANTERN[3] if dy == 1 else LANTERN[2])
        put(img, x, y + dy, LANTERN[0] if dy < 3 else LANTERN[1])
        put(img, x + 1, y + dy, LANTERN[1] if dy < 3 else LANTERN[2])
        put(img, x - 2, y + dy, OUT); put(img, x + 2, y + dy, OUT)
    put(img, x - 1, y + 4, OUT); put(img, x, y + 4, LANTERN[3]); put(img, x + 1, y + 4, OUT)


def stage(n):
    """The tree at stage n, on a canvas whose bottom row is its foot, centred."""
    if n == 0:
        img = Image.new("RGBA", (40, 24), (0, 0, 0, 0))
        stump(img, 20, 21)
        return img
    if n == 1:
        img = Image.new("RGBA", (40, 40), (0, 0, 0, 0))
        top = stump(img, 20, 37, shoot=False)
        sx = 19                                          # a slender sapling from the heart of the stump
        for y in range(top - 18, top + 1):
            bend = int(round(math.sin((top - y) / 7) * 1.2))
            put(img, sx + bend, y, TRUNK[1]); put(img, sx + bend + 1, y, TRUNK[2])
        for (dx, dy, s) in ((-1, 5, -1), (2, 9, 1), (-1, 13, -1), (2, 16, 1)):
            y = top - dy
            for k in range(1, 5):                        # leaves on little stalks
                put(img, sx + dx + s * k, y - (k > 2) - (k > 3), LEAF[1] if k < 3 else LEAF[0])
                put(img, sx + dx + s * k, y + 1 - (k > 2) - (k > 3), LEAF[2])
        for x, y, c in ((sx, top - 20, 0), (sx + 1, top - 20, 1), (sx, top - 19, 1), (sx + 1, top - 19, 2),
                        (sx - 1, top - 19, 1), (sx + 2, top - 19, 2), (sx, top - 21, 0)):
            put(img, x, y, PINK[c])
        return img
    if n == 2:
        cs = [(14, 17, 10), (30, 16, 10), (22, 9, 10), (19, 22, 9), (28, 23, 8)]
        crown, _ = canopy(cs, LEAF, LEAF_OUT, 21, buds=14)
        img = Image.new("RGBA", (46, 64), (0, 0, 0, 0))
        top = stump(img, 23, 61, ribbon=True, shoot=False)
        t = bole(top - 22, 5, flare=1, seed=2)
        img.alpha_composite(t, (23 - t.width // 2, 24))
        img.alpha_composite(crown, (23 - crown.width // 2, 0))
        return img
    if n == 3:
        cs = [(14, 24, 12), (34, 22, 13), (24, 12, 13), (46, 29, 10), (22, 33, 11), (36, 35, 10)]
        back, _ = canopy([(x + 1, y - 3, r - 1) for x, y, r in cs[:4]], DEEP, PINK_OUT, 32)
        crown, _ = canopy(cs, PINK, PINK_OUT, 33)
        W2 = crown.width + 10
        img = Image.new("RGBA", (W2, 80), (0, 0, 0, 0))
        cx = W2 // 2
        t = bole(36, 8, flare=2, seed=3)
        img.alpha_composite(t, (cx - t.width // 2, 79 - 37))
        roots(img, cx, 78, 6, [3, 2, 1])
        limb(img, cx - 1, 50, cx - 13, 36, 3, 2)
        limb(img, cx + 1, 48, cx + 14, 34, 3, 2)
        img.alpha_composite(back, (5, 0))
        img.alpha_composite(crown, (5, 2))
        return img
    if n == 4:
        cs = [(24, 30, 15), (52, 24, 17), (80, 30, 15), (38, 15, 14), (66, 13, 14), (12, 44, 12), (94, 44, 12),
              (34, 44, 15), (68, 42, 16), (22, 56, 10), (84, 56, 10), (52, 52, 12)]
        back, _ = canopy([(x, y - 5, r) for x, y, r in cs[:7]], DEEP, PINK_OUT, 43)
        crown, _ = canopy(cs, PINK, PINK_OUT, 44)
        W2 = crown.width + 18
        H2 = 108
        img = Image.new("RGBA", (W2, H2), (0, 0, 0, 0))
        cx = W2 // 2
        yf = H2 - 36                                     # where it forks
        shade_under(img, cx, yf - 12, 18, 10)
        t = bole(34, 13, flare=3, seed=4)
        img.alpha_composite(t, (cx - t.width // 2, yf))
        fork(img, cx, yf, 13, 11, 16)
        roots(img, cx, H2 - 3, 9, [6, 6, 5, 4, 2, 2, 3, 2, 1])
        img.alpha_composite(back, (9, 2))
        img.alpha_composite(crown, (9, 7))
        hollow(img, cx - 1, H2 - 16, 2.6, 4)
        img.hollow = (cx - 1, H2 - 16)
        return img
    # 5: the Everbloom
    cs = [(30, 40, 19), (62, 30, 21), (98, 28, 21), (130, 38, 19), (46, 16, 17), (80, 12, 18), (114, 15, 17),
          (14, 58, 15), (148, 58, 15), (40, 58, 20), (118, 56, 20), (68, 48, 17), (94, 46, 18),
          (24, 74, 12), (56, 72, 14), (106, 72, 14), (138, 74, 12)]
    back, _ = canopy([(x, y - 7, r) for x, y, r in cs[:9]] + [(80, 0, 14)], DEEP, PINK_OUT, 54)
    crown, _ = canopy(cs, GLOW, PINK_OUT, 55, flowers=.06)
    W2 = crown.width + 30
    H2 = 140
    img = Image.new("RGBA", (W2, H2), (0, 0, 0, 0))
    cx = W2 // 2
    yf = H2 - 46
    shade_under(img, cx, yf - 18, 30, 14)
    t = bole(44, 22, flare=5, seed=5)
    img.alpha_composite(t, (cx - t.width // 2, yf))
    fork(img, cx, yf, 22, 22, 26)
    roots(img, cx, H2 - 3, 15, [9, 9, 8, 7, 6, 5, 3, 3, 4, 4, 3, 2, 1])
    sx0, sx1, sy0, sy1 = cx - 52, cx - 42, H2 - 70, H2 - 26          # a swing, from a low branch on the left
    limb(img, cx - 14, H2 - 60, cx - 64, H2 - 76, 5, 3)
    img.alpha_composite(back, (15, 0))
    img.alpha_composite(crown, (15, 8))
    for x in (sx0, sx1):
        for y in range(sy0, sy1):
            put(img, x, y, (232, 212, 172) if y % 3 else (190, 160, 120))
    for x in range(sx0 - 2, sx1 + 3):
        put(img, x, sy1, WOOD[0]); put(img, x, sy1 + 1, WOOD[2]); put(img, x, sy1 + 2, OUT)
    for x in (sx0 - 3, sx1 + 3):
        put(img, x, sy1, OUT); put(img, x, sy1 + 1, OUT)
    hx, hy = cx - 3, H2 - 24
    hollow(img, hx, hy, 3.4, 5.2)
    img.lanterns = []
    for x, string in ((cx - 30, 7), (cx + 54, 4), (cx + 26, 6), (cx + 72, 3), (cx - 70, 4)):     # lanterns under the crown
        ys = [y for y in range(H2 - 50) if img.getpixel((x, y))[3]]
        y = (max(ys) if ys else 90) + 1
        lantern(img, x, y, string)
        img.lanterns.append((x, y + string + 2))
    img.hollow = (hx, hy)
    return img


SIZES = None


TIN = [(236, 182, 200), (214, 140, 170), (172, 100, 136), (118, 66, 98)]   # an old sweet tin, pink paint worn thin
PAPER = [(255, 250, 236), (240, 228, 204), (212, 194, 166)]


def letter_tin():
    """What she finds in the Everbloom's hollow: an old round sweet tin with
    its lid off, an envelope with a heart seal standing up inside it."""
    img = Image.new("RGBA", (34, 26), (0, 0, 0, 0))
    cx, rx, top, bot = 12, 10, 13, 22                  # the tin: rim ellipse centred on y=top, foot at bot
    ry = 2.6
    def half(x, r=ry, R=rx):
        d = 1 - ((x - cx) / (R + .5)) ** 2
        return r * math.sqrt(max(0, d))
    # the body, lit from the left, with a pressed band
    for x in range(cx - rx, cx + rx + 1):
        f = (x - (cx - rx)) / (2 * rx)
        c = TIN[0] if f < .25 else TIN[1] if f < .72 else TIN[2]
        y0, y1 = round(top + half(x)), round(bot + half(x) * .6)
        for y in range(y0, y1 + 1):
            put(img, x, y, c)
        put(img, x, round(top + 4 + half(x) * .8), TIN[3] if .08 < f < .92 else OUT)
        put(img, x, y1 + 1, OUT)
    for y in range(top, bot + 2):
        put(img, cx - rx - 1, y, OUT); put(img, cx + rx + 1, y, OUT)
    # the open mouth: dark inside, a bright rim at the front
    for x in range(cx - rx, cx + rx + 1):
        h = half(x)
        for y in range(round(top - h), round(top + h) + 1):
            put(img, x, y, TIN[3])
        put(img, x, round(top - h) - 1, OUT)
        put(img, x, round(top + h), TIN[0] if x < cx + 4 else TIN[1])
    # the envelope, standing up out of the tin
    ex0, ex1, ey0, ey1 = cx - 6, cx + 6, 2, top + 1
    for x in range(ex0, ex1 + 1):
        for y in range(ey0, ey1 + 1):
            if y <= round(top + half(x)) - 1 or y < top - 2:
                put(img, x, y, PAPER[0] if x < ex1 - 2 else PAPER[1])
        put(img, x, ey0 - 1, OUT)
    for y in range(ey0, top):
        put(img, ex0 - 1, y, OUT); put(img, ex1 + 1, y, OUT)
    mid = (ex0 + ex1) / 2
    for x in range(ex0, ex1 + 1):                        # the flap: a V from the top corners
        y = ey0 + round(abs(x - mid) * -0.75 + 4.5)
        put(img, x, y, PAPER[2])
    hx, hy = round(mid), ey0 + 4                         # a heart seal where the flap meets
    for dx, dy in [(-1, 0), (1, 0), (-1, 1), (0, 1), (1, 1), (0, 2)]:
        put(img, hx + dx, hy + dy, (222, 80, 112))
    put(img, hx - 1, hy, (250, 150, 170))
    # the lid, lying on the grass beside it
    lc, ly, lr = cx + 16, bot - 1, 5
    for x in range(lc - lr, lc + lr + 1):
        h = 1.9 * math.sqrt(max(0, 1 - ((x - lc) / (lr + .5)) ** 2))
        for y in range(round(ly - h), round(ly + h) + 2):
            put(img, x, y, TIN[2] if y > ly + h - .5 else TIN[0] if x < lc - 1 else TIN[1])
        put(img, x, round(ly - h) - 1, OUT); put(img, x, round(ly + h) + 2, OUT)
    put(img, lc - lr - 1, ly, OUT); put(img, lc - lr - 1, ly + 1, OUT)
    put(img, lc + lr + 1, ly, OUT); put(img, lc + lr + 1, ly + 1, OUT)
    return img

def all_stages():
    return [stage(n) for n in range(6)]


if __name__ == "__main__":
    import sys
    from pixel import zoom
    ims = all_stages()
    k = 3
    W = sum(i.width for i in ims) * k + 20 * k * 6
    H = max(i.height for i in ims) * k + 30
    sheet = Image.new("RGBA", (W, H), (150, 198, 100, 255))
    x = 10 * k
    for im in ims:
        sheet.alpha_composite(zoom(im, k), (x, H - 10 - im.height * k))
        x += im.width * k + 20 * k
    sheet.save(sys.argv[1] if len(sys.argv) > 1 else "everbloom.png")
    for i, im in enumerate(ims):
        print(i, im.size)
