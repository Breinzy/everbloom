"""Painters for the water's edge, shared by Lakeside and Gull Cove: big
water with a wobbly shore and deep middle, pine trees, sand, and the bits
that wash up (shells, starfish, driftwood), gulls and a little lighthouse."""
import math
import random

from PIL import Image

from pixel import render, check
from world import forest as F
from world.paint import rgba, mix

LAKE = [(222, 244, 248), (150, 212, 230), (110, 184, 216), (86, 156, 198), (70, 128, 176), (60, 110, 160)]
SEA = [(236, 250, 248), (140, 216, 222), (96, 190, 208), (66, 156, 194), (50, 124, 170), (42, 100, 150)]
SAND = [(252, 238, 204), (242, 222, 176), (228, 202, 152), (206, 176, 126)]
WET_SAND = [(222, 200, 160), (204, 178, 138)]
PINE = [(120, 186, 128), (78, 150, 108), (52, 116, 92), (36, 86, 74)]
PINE_OUT = (22, 52, 48)


def noise(seed, cell=22):
    """Smooth value noise in 0..1, for wobbling edges that should not look ruled."""
    rnd = random.Random(seed)
    g = {}

    def v(i, j):
        if (i, j) not in g:
            g[(i, j)] = rnd.random()
        return g[(i, j)]

    def at(x, y):
        fx, fy = x / cell, y / cell
        ix, iy = math.floor(fx), math.floor(fy)
        tx, ty = fx - ix, fy - iy
        tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
        a = v(ix, iy) * (1 - tx) + v(ix + 1, iy) * tx
        b = v(ix, iy + 1) * (1 - tx) + v(ix + 1, iy + 1) * tx
        return a * (1 - ty) + b * ty
    return at


def shore_distance(pix):
    """How far each water pixel is from the shore, in pixels (a 3-4
    chamfer, near enough round), with rows counted a little longer, as the
    view is tilted."""
    xs = [x for x, _ in pix]
    ys = [y for _, y in pix]
    x0, x1, y0, y1 = min(xs) - 1, max(xs) + 1, min(ys) - 1, max(ys) + 1
    big = 10 ** 6
    d = {}
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            d[(x, y)] = big if (x, y) in pix else 0
    fwd = ((-1, 0, 3), (0, -1, 4), (-1, -1, 5), (1, -1, 5))
    bwd = ((1, 0, 3), (0, 1, 4), (1, 1, 5), (-1, 1, 5))
    for y in range(y0 + 1, y1):
        for x in range(x0 + 1, x1):
            if d[(x, y)]:
                d[(x, y)] = min(d[(x, y)], *(d[(x + dx, y + dy)] + c for dx, dy, c in fwd))
    for y in range(y1 - 1, y0, -1):
        for x in range(x1 - 1, x0, -1):
            if d[(x, y)]:
                d[(x, y)] = min(d[(x, y)], *(d[(x + dx, y + dy)] + c for dx, dy, c in bwd))
    return {p: d[p] / 3 for p in pix}


def water(img, inside, cx=None, cy=None, rx=None, ry=None, pal=None, bank=F.BANK, grass=F.GRASS,
          bands=(4, 12, 26), seed=7, pix=None):
    """Paints the water where inside(x, y): shallow by the shore and deeper
    the further out, the bands wobbled by noise and dithered where they meet,
    with a dark lip under the far bank and a wet line on the near one, like
    the ponds. Returns the set of water pixels."""
    w, h = img.size
    if pix is None:
        pix = {(x, y) for y in range(h) for x in range(w) if inside(x, y)}
    dist = shore_distance(pix)
    n = noise(seed)
    for (x, y) in pix:
        dd = dist[(x, y)] * (.7 + .6 * n(x, y))
        k = 2
        for i, t in enumerate(bands):
            if dd >= t + (.9 if (x + y) % 2 else -.9):
                k = 3 + i
        c = pal[min(k, 5)]
        if (x, y - 1) not in pix or (x, y - 2) not in pix:
            c = pal[4]
        F.px(img, x, y, c)
    for (x, y) in pix:
        if (x, y - 1) not in pix and y > 0:
            F.px(img, x, y - 1, bank); F.px(img, x, y - 2, mix(bank, grass[3], .5))
        if (x, y + 1) not in pix and y + 1 < h:
            F.px(img, x, y + 1, mix(pal[1], grass[1], .5))
    return pix


def wobbly(cx, cy, rx, ry, a=.06, b=.04, seed=0):
    def inside(x, y):
        t = math.atan2((y + .5 - cy) / ry, (x + .5 - cx) / rx)
        f = 1 + a * math.sin(3 * t + seed) + b * math.sin(5 * t + 1 + seed)
        return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= f * f
    return inside


def pine(seed, h=44, ramp=PINE, out=PINE_OUT, snow=False):
    """A storybook pine: four tiers, each a little skirt, lit from the left."""
    rnd = random.Random(seed)
    w = int(h * .62) | 1
    trunk = 6
    img = Image.new("RGBA", (w + 2, h + 2), (0, 0, 0, 0))
    inside = {}
    tiers = 4
    top = 1
    for i in range(tiers):
        apex = top + i * (h - trunk - 6) / (tiers + .6)
        th = (h - trunk) * (.34 + i * .05)
        half = (w / 2 - 1) * (.42 + i * .19)
        for y in range(int(apex), int(apex + th) + 1):
            k = (y - apex) / th
            hw = half * min(1, k * 1.05)
            hw += 1 if (y - int(apex)) % 3 == 0 and k > .6 else 0     # a ragged hem
            for x in range(int(w / 2 + 1 - hw), int(w / 2 + 1 + hw) + 1):
                dx = (x - (w / 2 + 1)) / max(1, half)
                c = 0 if dx < -.35 and k < .85 else 1 if dx < .2 else 2
                if k > .88:
                    c = 3 if dx > -.2 else 2
                inside[(x, y)] = ramp[c]
    tx = w // 2 + 1
    for y in range(h - trunk, h + 1):
        for x in range(tx - 2, tx + 2):
            if (x, y) not in inside:
                inside[(x, y)] = F.BARK[1] if x < tx else F.BARK[2]
    for (x, y), c in inside.items():
        img.putpixel((x, y), rgba(c))
        if snow and c == ramp[0] and rnd.random() < .6:
            img.putpixel((x, y), rgba((246, 250, 255)))
    for (x, y) in list(inside):
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p = (x + a, y + b)
            if p not in inside and 0 <= p[0] < img.width and 0 <= p[1] < img.height:
                img.putpixel(p, rgba(out if y < h - trunk or b == 1 else F.BARK_OUT))
    for _ in range(int(h * .5)):                         # needles catching the light
        x, y = rnd.randrange(img.width), rnd.randrange(img.height)
        if inside.get((x, y)) == ramp[1] and inside.get((x + 1, y)) == ramp[1]:
            img.putpixel((x, y), rgba(ramp[0]))
    return img


def sand(img, area, rnd, wet_edge=None):
    """Sand with a little grain. area: (x0, y0, x1, y1) and a function
    edge(x) giving the sand's top at each column."""
    x0, y0, x1, y1 = area
    for x in range(x0, x1):
        for y in range(y0, y1):
            n = rnd.random()
            c = SAND[1] if n < .78 else SAND[0] if n < .9 else SAND[2]
            F.px(img, x, y, c)


SHELL = check([
    "..k..",
    ".kpk.",
    "kpPpk",
    "kpPpk",
    ".kkk.",
], "shell")
STAR = check([
    "...k...",
    "..kok..",
    "kkkOkkk",
    "kooOook",
    ".kkokk.",
    ".ko.ok.",
    ".k...k.",
], "star")
GULL = check([
    "....kkk..",
    "...kWWWk.",
    "kk.kWkWyk",
    "kWkkWWWkk",
    ".kWWWWWk.",
    "..kgWWk..",
    "...kkk...",
    "....yy...",
], "gull")
GULL_PAL = {"k": (60, 60, 76), "W": (250, 250, 252), "g": (176, 186, 204), "y": (250, 186, 60)}


def shell(kind=0):
    pal = [{"k": (150, 90, 100), "p": (244, 176, 188), "P": (255, 226, 232)},
           {"k": (120, 100, 80), "p": (236, 214, 180), "P": (255, 244, 220)}][kind]
    return render(SHELL, pal)


def starfish():
    return render(STAR, {"k": (170, 70, 60), "o": (246, 130, 96), "O": (255, 196, 150)})


def gull():
    return render(GULL, GULL_PAL)


def driftwood(seed, w=26):
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, 7), (0, 0, 0, 0))
    for x in range(1, w - 1):
        th = 2 if x in (1, w - 2) else 3
        y0 = 2 + round(math.sin(x * .3 + seed) * .7)
        for y in range(y0, y0 + th):
            c = (214, 196, 168) if y == y0 else (186, 164, 134) if y < y0 + th - 1 else (150, 128, 104)
            img.putpixel((x, y), rgba(c))
    for (x, y) in [(x, y) for y in range(7) for x in range(w) if img.getpixel((x, y))[3]]:
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p = (x + a, y + b)
            if 0 <= p[0] < w and 0 <= p[1] < 7 and not img.getpixel(p)[3]:
                img.putpixel(p, rgba((96, 76, 64)))
    for _ in range(3):
        x = rnd.randrange(3, w - 3)
        img.putpixel((x, 3), rgba((150, 128, 104)))
    return img


def beach_grass(seed, w=13, h=12):
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cols = [(176, 196, 120), (140, 170, 100), (110, 140, 86)]
    for i in range(6):
        x0 = 2 + rnd.random() * (w - 4)
        lean = rnd.uniform(-.5, .5)
        ln = rnd.randint(h - 5, h - 1)
        for k in range(ln):
            x, y = round(x0 + lean * k), h - 1 - k
            if 0 <= x < w:
                img.putpixel((x, y), rgba(cols[min(2, k * 3 // ln)] if k > ln // 3 else cols[2]))
    return img


def lighthouse():
    """A little striped lighthouse on its rock, lamp lit after dark."""
    w, h = 22, 58
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out = (60, 40, 50)
    cx = w // 2
    for y in range(12, h - 8):                          # the tower, narrowing up
        k = (y - 12) / (h - 20)
        hw = 4 + round(k * 3)
        band = ((y - 12) // 7) % 2
        for x in range(cx - hw, cx + hw + 1):
            lit = x < cx
            c = ((236, 86, 96) if lit else (196, 60, 80)) if band else ((255, 250, 244) if lit else (222, 220, 230))
            img.putpixel((x, y), rgba(c))
    for y in range(6, 12):                              # the lamp room
        for x in range(cx - 4, cx + 5):
            img.putpixel((x, y), rgba((255, 236, 150) if 7 <= y <= 10 and cx - 3 <= x <= cx + 3 else (70, 60, 80)))
    for x in range(cx - 5, cx + 6):
        img.putpixel((x, 11), rgba((70, 60, 80)))
    for y in range(2, 6):                               # the roof
        hw = (y - 1)
        for x in range(cx - hw, cx + hw + 1):
            img.putpixel((x, y), rgba((196, 60, 80) if x <= cx else (150, 44, 66)))
    img.putpixel((cx, 1), rgba((70, 60, 80)))
    rock = F.boulder(77, w, 12, moss=False)
    img.alpha_composite(rock, (0, h - 12))
    door = [(cx - 1, h - 13), (cx, h - 13), (cx - 1, h - 12), (cx, h - 12), (cx - 1, h - 14), (cx, h - 14)]
    for p in door:
        img.putpixel(p, rgba((110, 70, 60)))
    pts = [(x, y) for y in range(h) for x in range(w) if img.getpixel((x, y))[3]]
    s = set(pts)
    for (x, y) in pts:
        for a, b in ((1, 0), (-1, 0), (0, -1)):
            p = (x + a, y + b)
            if 0 <= p[0] < w and 0 <= p[1] < h and p not in s and y < h - 10:
                img.putpixel(p, rgba(out))
    return img


def lighthouse_lit():
    img = lighthouse()
    cx = img.width // 2
    for y in range(7, 11):
        for x in range(cx - 3, cx + 4):
            img.putpixel((x, y), rgba((255, 250, 210)))
    return img


def hoofprint(img, x, y, c):
    for dx, dy in ((0, 0), (2, 0), (0, 1), (2, 1)):
        F.px(img, x + dx, y + dy, c)


WILLOW = [(186, 226, 150), (132, 192, 126), (92, 154, 110), (64, 118, 94)]
WILLOW_OUT = (36, 76, 64)


def willow(seed, w=52, h=64):
    """A weeping willow, like a jellyfish: a round crown of leaf puffs and
    long strands hanging from under it, flaring out a little and ragged at
    the tips, with the trunk showing through an arch at the bottom."""
    from world import paint
    rnd = random.Random(seed)
    W2 = w + 12
    cx = W2 / 2
    img = Image.new("RGBA", (W2, h), (0, 0, 0, 0))
    crown_h = 26
    circles = [(cx - w * .3, 17, 10), (cx - w * .1, 13, 12), (cx + w * .14, 13, 12), (cx + w * .32, 17, 10),
               (cx - w * .18, 21, 10), (cx + w * .1, 22, 10)]
    circles = [(x + rnd.uniform(-1, 1), y + rnd.uniform(-1, 1), r) for x, y, r in circles]
    crown, (ox, oy) = paint.puffs(circles, WILLOW, WILLOW_OUT, seed=seed, ticks=.02)
    ca = crown.load()
    # the strands: hang from under the crown, 2 pixels each with a dark seam
    mask = {}
    half = w / 2 - 3
    bots = {}
    for sx in range(int(cx - half), int(cx + half) + 1):
        f = (sx + .5 - cx) / half
        arch = int(18 * (1 - (f / .34) ** 2)) if abs(f) < .34 else 0      # the opening for the trunk
        bot = h - 4 - arch - int(4 * (1 - abs(f))) + (rnd.choice((0, -1, -2, -3)) if sx % 2 == 0 else 0)
        if abs(f) > .8:
            bot -= int((abs(f) - .8) * 30)
        bots[sx] = bot
    top = 18
    for y in range(top, h):
        k = (y - top) / (h - top)
        hw = half * (.9 + .2 * k)                       # flaring out toward the tips
        for x in range(int(cx - hw), int(cx + hw) + 1):
            sx = int(cx + (x + .5 - cx) * half / hw)
            if sx in bots and y < bots[sx]:
                mask[(x, y)] = (sx, y >= bots[sx] - 2)
    for y in range(int(crown_h * .6), h - 3):          # the dark inside, through the gaps
        for x in range(W2):
            if ((x + .5 - cx) / (w * .4)) ** 2 + ((y + .5 - (h - 18)) / 16) ** 2 <= 1:
                img.putpixel((x, y), rgba(mix(WILLOW[3], WILLOW_OUT, .6)))
    t = F.trunk(26, 9)
    img.alpha_composite(t, (int(cx) - t.width // 2, h - 26))
    for (x, y), (sx, tip) in mask.items():
        f = (sx + .5 - cx) / half
        band = 0 if f < -.5 else 1 if f < .3 else 2
        seam = (sx + seed) % 3 == 0
        c = WILLOW[min(3, band + 1)] if seam else WILLOW[band]
        if not seam and (y * 3 + sx * 5) % 11 == 0:
            c = WILLOW[max(0, band - 1)]
        if tip:
            c = WILLOW[max(0, band - 1)] if not seam else WILLOW[band]
        img.putpixel((x, y), rgba(c))
    for (x, y) in mask:
        if y > 22 and any((x + dx, y + dy) not in mask for dx, dy in ((1, 0), (-1, 0), (0, 1))):
            if not (0 <= x < W2):
                continue
            img.putpixel((x, y), rgba(WILLOW_OUT))
    img.alpha_composite(crown, (int(ox), int(oy)))
    return img


def firepit():
    """A ring of stones round last night's ashes, two charred logs crossed."""
    img = Image.new("RGBA", (22, 14), (0, 0, 0, 0))
    for y in range(14):
        for x in range(22):
            d = ((x + .5 - 11) / 10) ** 2 + ((y + .5 - 7.5) / 5.6) ** 2
            if d <= 1:
                img.putpixel((x, y), rgba((92, 84, 88) if d < .45 else (120, 108, 104)))
    stones = [(2, 5), (5, 2), (10, 1), (15, 2), (18, 5), (19, 9), (15, 11), (10, 12), (5, 11), (1, 9)]
    for i, (x, y) in enumerate(stones):
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1), (2, 0), (2, 1)):
            c = F.STONE[1] if dy == 0 else F.STONE[2]
            if i % 3 == 0 and dx == 0 and dy == 0:
                c = F.STONE[0]
            F.px(img, x + dx, y + dy, c)
        F.px(img, x, y + 2, (70, 70, 84)); F.px(img, x + 1, y + 2, (70, 70, 84)); F.px(img, x + 2, y + 2, (70, 70, 84))
    for i in range(8):                                   # two logs, crossed
        F.px(img, 6 + i, 5 + i // 3, F.BARK[3] if i % 3 else F.BARK[2])
        F.px(img, 6 + i, 6 + i // 3, (52, 40, 40))
        F.px(img, 15 - i, 5 + i // 3, F.BARK[2] if i % 3 else F.BARK[1])
        F.px(img, 15 - i, 6 + i // 3, (52, 40, 40))
    for x, y in ((9, 8), (12, 7), (11, 9)):
        F.px(img, x, y, (210, 200, 196))
    return img


def log_seat(w=18):
    img = Image.new("RGBA", (w, 8), (0, 0, 0, 0))
    for y in range(1, 7):
        for x in range(1, w - 1):
            c = F.BARK[0] if y == 2 else F.BARK[1] if y < 5 else F.BARK[2]
            img.putpixel((x, y), rgba(c))
    for x in range(1, w - 1):
        img.putpixel((x, 0 + 1), rgba(F.BARK_OUT)); img.putpixel((x, 7), rgba(F.BARK_OUT))
    for y in range(1, 7):                                # the cut ends, with rings
        img.putpixel((0, y), rgba(F.BARK_OUT)); img.putpixel((w - 1, y), rgba(F.BARK_OUT))
        img.putpixel((w - 2, y), rgba(F.WOOD[0] if 2 <= y <= 5 else F.BARK_OUT))
    img.putpixel((w - 2, 3), rgba(F.WOOD[1])); img.putpixel((w - 2, 4), rgba(F.WOOD[1]))
    for x in range(3, w - 4, 4):
        img.putpixel((x, 4), rgba(F.BARK[2])); img.putpixel((x + 1, 4), rgba(F.BARK[2]))
    return img


SAND_OUT = (156, 120, 84)


def sandcastle():
    """Three towers and a wall, patted smooth, with a pink flag on top."""
    w, h = 26, 24
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    body = set()
    for y in range(17, 23):                              # the mound it stands on
        for x in range(w):
            if ((x + .5 - 13) / 12.5) ** 2 + ((y + .5 - 22) / 5) ** 2 <= 1:
                body.add((x, y))
    part = {}
    for x0, top, tw in ((3, 12, 6), (10, 7, 7), (18, 12, 6)):    # towers
        for y in range(top - 1, 20):
            for x in range(x0, x0 + tw):
                if y >= top:
                    body.add((x, y))
                part[(x, y)] = (x - x0) / (tw - 1)
        for x in range(x0, x0 + tw, 2):                  # battlements
            body.add((x, top - 1))
    for y in range(15, 20):                              # the wall between
        for x in range(5, 22):
            body.add((x, y))
    for x in range(9, 18, 2):
        body.add((x, 14))
    for (x, y) in body:
        f = part.get((x, y), .5)
        c = SAND[0] if f < .3 else SAND[1] if f < .75 else SAND[2]
        if y >= 20:
            c = SAND[1] if x < 13 else SAND[2]
        img.putpixel((x, y), rgba(c))
    for (x, y) in body:
        if any((x + a, y + b) not in body for a, b in ((1, 0), (-1, 0), (0, -1), (0, 1))):
            img.putpixel((x, y), rgba(SAND_OUT))
    for y in range(15, 20):                              # the door
        for x in (12, 13, 14):
            if not (y == 15 and x != 13):
                img.putpixel((x, y), rgba((120, 92, 70)))
    for x, y in ((5, 15), (20, 15), (13, 10)):           # windows
        img.putpixel((x, y), rgba((140, 108, 78)))
    for y in range(1, 7):                                # flag
        img.putpixel((13, y), rgba((110, 80, 70)))
    for x, y in ((14, 1), (15, 1), (16, 2), (14, 2), (15, 2), (14, 3)):
        img.putpixel((x, y), rgba((246, 120, 150)))
    img.putpixel((14, 1), rgba((255, 176, 196)))
    for x, y in ((4, 21), (8, 22), (17, 21), (21, 22)):  # a shell or two pressed in
        img.putpixel((x, y), rgba((255, 214, 222)))
    return img


def crab_pot():
    """A round-topped crab pot, rope net over a wooden frame."""
    w, h = 14, 11
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    m = {(x, y) for y in range(h) for x in range(w)
         if (y >= 4 and 1 <= x <= 12 and y <= 9) or ((x + .5 - 7) / 6) ** 2 + ((y + .5 - 5) / 4.5) ** 2 <= 1 and y < 6}
    for (x, y) in m:
        c = (84, 112, 120) if y > 3 else (104, 134, 140)
        if (x + y) % 4 == 0 or (x - y) % 4 == 0:
            c = (222, 214, 196)
        if y == 9:
            c = F.BARK[1]
        img.putpixel((x, y), rgba(c))
    for (x, y) in m:
        if any((x + a, y + b) not in m for a, b in ((1, 0), (-1, 0), (0, -1), (0, 1))):
            img.putpixel((x, y), rgba((70, 52, 48)))
    for y in range(4, 10):
        img.putpixel((7, y), rgba(F.BARK[2]))
    return img


def beach_hut():
    """A little beach hut with mint and white stripes, a peaked roof, a round
    window in the door and two planks for a step."""
    w, h = 30, 36
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out = (58, 70, 80)
    cx = w // 2
    mint = [(196, 240, 222), (150, 214, 196), (112, 180, 168)]
    white = [(255, 252, 246), (232, 230, 232), (204, 204, 214)]
    m = {}
    for y in range(13, 32):                              # the walls, striped
        for x in range(3, w - 3):
            stripe = mint if ((x - 3) // 3) % 2 == 0 else white
            k = 0 if x < 8 else 1 if x < w - 7 else 2
            m[(x, y)] = stripe[k]
    for y in range(1, 14):                               # the roof
        hw = round((y - 1) * 1.15) + 1
        for x in range(cx - hw, cx + hw + 1):
            if 0 <= x < w:
                lit = x < cx
                c = (246, 130, 140) if lit else (214, 96, 116)
                if (y + (x if lit else -x)) % 4 == 0:
                    c = (226, 108, 126) if lit else (190, 80, 104)
                m[(x, y)] = c
    for x in range(1, w - 1):                            # the eaves
        m[(x, 13)] = (190, 80, 104)
    for y in range(20, 32):                              # the door
        for x in range(cx - 4, cx + 4):
            m[(x, y)] = (122, 186, 200) if x < cx else (96, 160, 182)
    for x, y in ((cx - 1, 23), (cx, 23), (cx - 2, 24), (cx + 1, 24), (cx - 2, 25), (cx + 1, 25), (cx - 1, 26), (cx, 26)):
        m[(x, y)] = (255, 244, 200)                      # its round window
    m[(cx - 1, 24)] = m[(cx, 24)] = m[(cx - 1, 25)] = m[(cx, 25)] = (255, 226, 140)
    m[(cx + 2, 27)] = (255, 214, 110)                    # the knob
    for y in range(32, 35):                              # the step
        for x in range(cx - 7, cx + 7):
            m[(x, y)] = F.WOOD[0] if y == 32 else F.WOOD[1] if y == 33 else F.BARK[2]
    for (x, y), c in m.items():
        img.putpixel((x, y), rgba(c))
    for (x, y) in list(m):
        for a, b in ((1, 0), (-1, 0), (0, -1), (0, 1)):
            p = (x + a, y + b)
            if 0 <= p[0] < w and 0 <= p[1] < h and p not in m:
                img.putpixel(p, rgba(out))
    for x in range(cx - 4, cx + 4):                      # the door's frame
        img.putpixel((x, 19), rgba(out))
    for y in range(19, 32):
        img.putpixel((cx - 5, y), rgba(out)); img.putpixel((cx + 4, y), rgba(out))
    return img
