"""Whisperwood: the first zone. A forest clearing cut by a stream, painted at
the game's 1:1 pixel scale (the witch is 56 px tall) for a portrait phone
screen of W x H pixels.
"""
import math
import random

from PIL import Image

from pixel import Canvas, check, render
from world import paint
from world.paint import rgba, mix

W, H = 195, 422

GRASS = [(178, 214, 116), (150, 198, 100), (124, 176, 88), (100, 150, 78)]   # light .. dark
LEAF = [(132, 196, 110), (86, 154, 92), (62, 122, 82), (44, 92, 70)]
LEAF_OUT = (30, 62, 54)
DEEP = [(56, 104, 76), (44, 86, 66), (34, 70, 58), (26, 54, 48)]            # far forest
BUSH = [(150, 206, 112), (104, 170, 94), (76, 138, 84), (54, 106, 74)]
DIRT = [(232, 204, 150), (214, 180, 126), (190, 152, 104), (160, 124, 88)]
WATER = [(222, 244, 248), (150, 212, 230), (110, 184, 216), (86, 156, 198), (70, 128, 176)]
BANK = (122, 96, 70)
BARK = [(184, 136, 92), (152, 106, 72), (118, 80, 56), (84, 56, 44)]
BARK_OUT = (58, 38, 36)
WOOD = [(236, 206, 150), (212, 174, 118)]
HOLE = (34, 26, 32)
STONE = [(214, 214, 214), (182, 182, 190), (146, 146, 160), (108, 108, 124)]
BRAMBLE = [(150, 92, 112), (112, 64, 86), (74, 42, 62)]
PETALS = [(255, 236, 244), (246, 150, 180), (255, 214, 120), (190, 214, 255)]
FUR = [(250, 178, 104), (236, 132, 58)]


def px(img, x, y, c):
    if 0 <= x < img.width and 0 <= y < img.height:
        img.putpixel((int(x), int(y)), rgba(c))


def blit(img, sprite, x, y):
    img.alpha_composite(sprite, (int(x), int(y)))


# ------------------------------------------------------------------ ground
def grass(img, rnd, y0=0, y1=None):
    """Grass over rows y0..y1 of img (any size): soft patches and tufts,
    as many per pixel as on one phone screen."""
    w = img.width
    y1 = img.height if y1 is None else y1
    k = w * (y1 - y0) / (W * H)
    img.paste(rgba(GRASS[1]), (0, y0, w, y1))
    # soft patches of the lighter and darker green
    for _ in range(round(34 * k)):
        cx, cy = rnd.randrange(w), rnd.randrange(y0, y1)
        rx, ry = rnd.randint(8, 20), rnd.randint(4, 9)
        c = GRASS[0] if rnd.random() < .45 else GRASS[2]
        for y in range(cy - ry, cy + ry + 1):
            for x in range(cx - rx, cx + rx + 1):
                d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                if d <= 1 and (d < .7 or (x + y) % 2 == 0) and y0 <= y < y1:
                    px(img, x, y, c)
    # tufts: little v's of blades
    for _ in range(round(230 * k)):
        x, y = rnd.randrange(w), rnd.randrange(y0, y1)
        dark = rnd.random() < .65
        c = GRASS[3] if dark else GRASS[0]
        px(img, x, y, c)
        px(img, x - 1, y - 1, c)
        if rnd.random() < .5:
            px(img, x + 1, y - 1, c)
            px(img, x + 1, y - 2, c)


def flowers(img, rnd, area, n):
    x0, y0, x1, y1 = area
    for _ in range(n):
        x, y = rnd.randrange(x0, x1), rnd.randrange(y0, y1)
        c = rnd.choice(PETALS)
        if rnd.random() < .5:                      # 4-petal flower
            for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
                px(img, x + dx, y + dy, c)
            px(img, x, y, (255, 226, 110))
        else:                                      # tiny bud on a stem
            px(img, x, y + 1, GRASS[3])
            px(img, x, y, c)


def path(img, rnd, pts, width, box=None):
    """A dirt path along a polyline, ragged grassy edges. box limits the
    pixels looked at (x0, y0, x1, y1); by default the whole phone screen."""
    def dist(x, y):
        best = 1e9
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            vx, vy = bx - ax, by - ay
            t = max(0, min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)))
            best = min(best, math.hypot(x - ax - vx * t, y - ay - vy * t))
        return best
    if box is None:
        x0, y0, x1, y1 = 0, 0, W, H
    else:
        x0, y0, x1, y1 = (max(0, box[0]), max(0, box[1]), min(img.width, box[2]), min(img.height, box[3]))
    jitter = {}
    for y in range(y0, y1):
        for x in range(x0, x1):
            j = jitter.setdefault((x // 3, y // 3), rnd.uniform(-1.2, 1.2))
            d = dist(x, y) - width / 2 - j
            if d < -1.5:
                img.putpixel((x, y), rgba(DIRT[1]))
            elif d < 0:
                img.putpixel((x, y), rgba(DIRT[2] if y % 2 == 0 or x % 2 else DIRT[1]))
    n = 90 if box is None else round(90 * (x1 - x0) * (y1 - y0) / (W * H) * 2.5)
    for _ in range(n):                               # pebbles and light specks
        x, y = rnd.randrange(x0, x1), rnd.randrange(y0, y1)
        if img.getpixel((x, y))[:3] == DIRT[1]:
            px(img, x, y, DIRT[0] if rnd.random() < .6 else DIRT[3])


def path_box(pts, width):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    m = width // 2 + 3
    return (int(min(xs)) - m, int(min(ys)) - m, int(max(xs)) + m + 1, int(max(ys)) + m + 1)


def stream(img, rnd, y_top, depth, t=0, ripples=True):
    """A stream crossing the whole width with wavy banks."""
    top = [y_top + round(2.5 * math.sin(x / 13.0) + 1.5 * math.sin(x / 5.3 + 1)) for x in range(W)]
    bot = [y_top + depth + round(2 * math.sin(x / 11.0 + 2) + 1.2 * math.sin(x / 4.7)) for x in range(W)]
    for x in range(W):
        for y in range(top[x], bot[x] + 1):
            k = (y - top[x]) / max(1, bot[x] - top[x])
            c = WATER[2] if k < .55 else WATER[3]
            if y - top[x] < 2:
                c = WATER[4]                         # shade under the near bank lip
            px(img, x, y, c)
        px(img, x, top[x] - 1, BANK)                 # earth lip on the far bank
        px(img, x, top[x] - 2, mix(BANK, GRASS[3], .5))
        px(img, x, bot[x] + 1, mix(WATER[1], GRASS[1], .5))   # wet edge on the near bank
    for _ in range(26 if ripples else 0):            # ripples drifting right
        x, y = rnd.randrange(W), rnd.randrange(y_top + 4, y_top + depth - 2)
        if top[x] + 3 < y < bot[x] - 1:
            n = rnd.randint(3, 6)
            for i in range(n):
                px(img, (x + i + t) % W, y, WATER[1] if i in (0, n - 1) else WATER[0])
    return top, bot


def banks(y_top, depth):
    """The stream's top and bottom water rows per column (same curves as stream())."""
    top = [y_top + round(2.5 * math.sin(x / 13.0) + 1.5 * math.sin(x / 5.3 + 1)) for x in range(W)]
    bot = [y_top + depth + round(2 * math.sin(x / 11.0 + 2) + 1.2 * math.sin(x / 4.7)) for x in range(W)]
    return top, bot


# ------------------------------------------------------------------ props
def trunk(h, w=9):
    img = Image.new("RGBA", (w + 4, h), (0, 0, 0, 0))
    for y in range(h):
        flare = 2 if y >= h - 2 else (1 if y >= h - 4 else 0)
        x0, x1 = 2 - flare, 2 + w - 1 + flare
        for x in range(x0, x1 + 1):
            f = (x - x0) / max(1, x1 - x0)
            c = BARK[0] if f < .3 else BARK[1] if f < .7 else BARK[2]
            img.putpixel((x, y), rgba(c))
        img.putpixel((x0, y), rgba(BARK_OUT))
        img.putpixel((x1, y), rgba(BARK_OUT))
    grooves = (lambda y: (4 + (y // 3) % 3, 7 + (y // 3) % 2)) if w == 9 else \
        (lambda y: [b + (y // 3 + b) % 2 for b in range(4, w, 3)])
    for y in range(1, h - 3, 3):                     # bark grooves
        for x in grooves(y):
            if x < w:
                img.putpixel((x, y), rgba(BARK[2]))
                img.putpixel((x, y + 1), rgba(BARK[2]))
    for x in range(w + 4):                           # root shadow line
        if img.getpixel((x, h - 1))[3]:
            img.putpixel((x, h - 1), rgba(BARK_OUT))
    return img


def tree(seed, size=1.0, ramp=LEAF, out=LEAF_OUT, trunk_h=16, trunk_w=9, tuck=10):
    rnd = random.Random(seed)
    s = size
    circles = []
    for cx, cy, r in [(13, 22, 11), (31, 21, 12), (22, 11, 12), (40, 27, 10), (20, 31, 10), (33, 34, 9)]:
        circles.append((cx * s + rnd.uniform(-1, 1), cy * s + rnd.uniform(-1, 1), r * s))
    canopy, (ox, oy) = paint.puffs(circles, ramp, out, seed=seed)
    t = trunk(trunk_h, trunk_w)
    W2 = canopy.width
    img = Image.new("RGBA", (W2, canopy.height + trunk_h - tuck + 2), (0, 0, 0, 0))
    img.alpha_composite(t, (W2 // 2 - t.width // 2, canopy.height - tuck))
    img.alpha_composite(canopy, (0, 0))
    return img


def bush(seed, berries=0, size=1.0, bloom=None):
    rnd = random.Random(seed)
    circles = [(9 * size, 10 * size, 7 * size), (19 * size, 8 * size, 8 * size),
               (27 * size, 11 * size, 6 * size), (14 * size, 14 * size, 6 * size),
               (23 * size, 15 * size, 6 * size)]
    img, _ = paint.puffs(circles, BUSH, LEAF_OUT, seed=seed)
    spots = []
    for _ in range(berries):
        for _ in range(40):
            x, y = rnd.randrange(3, img.width - 4), rnd.randrange(3, img.height - 4)
            if all(img.getpixel((x + dx, y + dy))[3] for dx in (-1, 0, 1, 2) for dy in (-1, 0, 1, 2)) \
                    and all(abs(x - a) > 3 or abs(y - b) > 3 for a, b in spots):
                spots.append((x, y))
                break
    main, dark, shine = bloom or ((222, 64, 104), (160, 36, 78), (255, 170, 190))
    for x, y in spots:                              # 2x2 berry (or blossom) with a shine
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
            img.putpixel((x + dx, y + dy), rgba(main))
        img.putpixel((x + 1, y + 1), rgba(dark))
        img.putpixel((x, y), rgba(shine))
    return img


def stripped_bush(seed):
    """A berry bush someone has eaten bare: thinner, a few stems poking out,
    bitten leaves on the ground."""
    img = bush(seed, 0, size=0.9)
    rnd = random.Random(seed)
    for _ in range(4):                               # bare stem ends
        x = rnd.randrange(4, img.width - 4)
        top = next(y for y in range(img.height) if img.getpixel((x, y))[3])
        for k in range(1, 3):
            img.putpixel((x + (k == 2), top - k + 1), rgba(BRAMBLE[1]))
    return img


LOG = None


def log(eyes=False, glow=False):
    """The hollow log, lying left-right with its open end facing the viewer
    on the left. 40 x 19."""
    w, h = 40, 19
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cy, R = 9, 9
    body = set()
    for y in range(h - 1):
        for x in range(6, w):
            # rounded far end
            if x > w - 5 and ((x - (w - 5)) / 4) ** 2 + ((y - cy) / R) ** 2 > 1:
                continue
            body.add((x, y))
    for (x, y) in body:
        k = y / (h - 2)
        c = BARK[0] if k < .25 else BARK[1] if k < .7 else BARK[2]
        img.putpixel((x, y), rgba(c))
    rnd = random.Random(4)
    for gy in (5, 8, 11, 14):                        # bark grooves
        x = 10 + rnd.randrange(4)
        while x < w - 6:
            n = rnd.randint(4, 9)
            for i in range(n):
                if (x + i, gy) in body:
                    img.putpixel((x + i, gy), rgba(BARK[2] if gy < 12 else BARK[3]))
            x += n + rnd.randint(2, 5)
    for x in range(9, w - 3):                        # moss along the top
        if rnd.random() < .7:
            for y in (0, 1):
                if (x, y) in body:
                    img.putpixel((x, y), rgba(BUSH[1] if y == 0 else BUSH[2]))
    for (x, y) in body:
        if any((x + dx, y + dy) not in body for dx, dy in ((1, 0), (0, 1), (0, -1))):
            img.putpixel((x, y), rgba(BARK_OUT))
    # the open end: wood ring and the dark hollow
    ex, ey, rx, ry = 6.5, 9, 6.2, 9.2
    for y in range(h):
        for x in range(0, 14):
            d = ((x + .5 - ex) / rx) ** 2 + ((y + .5 - ey) / ry) ** 2
            if d <= 1:
                hole = ((x + .5 - ex) / (rx - 2.4)) ** 2 + ((y + .5 - ey - .4) / (ry - 3)) ** 2 <= 1
                if hole:
                    c = HOLE
                elif d > .78:
                    c = BARK_OUT
                else:
                    c = WOOD[0] if (x + .5 - ex) + (y + .5 - ey) < 0 else WOOD[1]
                img.putpixel((x, y), rgba(c))
    if glow:
        for y in range(5, 15):
            for x in range(3, 10):
                if img.getpixel((x, y))[:3] == HOLE:
                    img.putpixel((x, y), rgba((58, 44, 52)))
    if eyes:
        for x in (4, 8):
            img.putpixel((x, 9), rgba((255, 236, 170)))
            img.putpixel((x, 10), rgba((246, 196, 96)))
    return img


THICKET = [(104, 150, 96), (72, 118, 84), (52, 92, 72), (38, 70, 60)]


def _cane(img, pts, thorns=True):
    """An arching cane through pts (quadratic bezier), 1 px, thorns on top."""
    (ax, ay), (bx, by), (cx, cy) = pts
    n = int(abs(cx - ax) + abs(cy - ay) + abs(by - ay)) * 2
    last = None
    for i in range(n + 1):
        t = i / n
        x = (1 - t) ** 2 * ax + 2 * (1 - t) * t * bx + t * t * cx
        y = (1 - t) ** 2 * ay + 2 * (1 - t) * t * by + t * t * cy
        p = (round(x), round(y))
        if p == last:
            continue
        last = p
        if 0 <= p[0] < img.width and 0 <= p[1] < img.height:
            img.putpixel(p, rgba(BRAMBLE[1]))
            if p[1] + 1 < img.height and img.getpixel((p[0], p[1] + 1))[3] == 0:
                img.putpixel((p[0], p[1] + 1), rgba(BRAMBLE[2]))
            if thorns and i % 7 == 3 and p[1] > 0:
                img.putpixel((p[0], p[1] - 1), rgba(BRAMBLE[0]))


def bramble(seed, fur=False):
    """A blackberry thicket: a dark leafy mound with thorny canes arching
    out of it, a few dark berries. 36 x 22."""
    rnd = random.Random(seed)
    w, h = 36, 22
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    mound, (ox, oy) = paint.puffs([(11, 14, 7), (20, 11, 8), (27, 15, 6), (16, 17, 5)], THICKET, LEAF_OUT, seed=seed)
    img.alpha_composite(mound, (ox + 1, oy + 1))
    for pts in [((6, 20), (2, 4), (-2, 14)), ((12, 12), (14, -2), (25, 6)), ((22, 14), (30, 0), (35, 12)),
                ((17, 18), (8, 6), (4, 10)), ((26, 18), (34, 8), (35, 19))]:
        _cane(img, pts)
    for x, y in [(9, 12), (19, 9), (25, 14), (14, 16), (29, 11)]:
        img.putpixel((x, y), rgba((60, 36, 70)))
        img.putpixel((x + 1, y), rgba((92, 56, 104)))
        img.putpixel((x, y + 1), rgba((40, 24, 50)))
        img.putpixel((x + 1, y + 1), rgba((60, 36, 70)))
    if fur:                                          # a tuft of orange fur on a cane
        for dx, dy, c in ((0, 0, FUR[1]), (1, 0, FUR[0]), (1, -1, FUR[0]), (2, -1, FUR[1]),
                          (0, 1, FUR[1]), (2, -2, (252, 242, 228))):
            img.putpixel((20 + dx, 3 + dy), rgba(c))
    return img


MUSHROOM = check([
    ".oooo.",
    "oRwRRo",
    "oRRRwo",
    ".oSSo.",
    "..SS..",
], "mushroom")
MUSH_PAL = {"o": (110, 40, 40), "R": (226, 96, 86), "w": (255, 240, 232), "S": (244, 228, 200)}

FERN = check([
    "..g...g..",
    ".gG..gG..",
    "gGg.gGg.g",
    ".gGgGg.gG",
    "..gGGggG.",
    "...gGg...",
], "fern")
FERN_PAL = {"g": LEAF[1], "G": LEAF[2]}

STONE_ROWS = check([
    "..oooo..",
    ".oLLLlo.",
    "oLLllllo",
    "olllllso",
    ".osssso.",
    "..oooo..",
], "stone")
STONE_PAL = {"o": (82, 84, 100), "L": STONE[0], "l": STONE[1], "s": STONE[2]}

PAW = ["x.x", ".x.", "xxx"]


def paw(img, x, y, c):
    for dy, r in enumerate(["x..x", ".xx.", ".xx."]):
        for dx, ch in enumerate(r):
            if ch == "x":
                px(img, x + dx, y + dy, c)


def sparkle(img, x, y, big=True, c=(255, 255, 255), c2=(255, 236, 150)):
    px(img, x, y, c)
    for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        px(img, x + d[0], y + d[1], c2)
    if big:
        for d in ((2, 0), (-2, 0), (0, 2), (0, -2)):
            px(img, x + d[0], y + d[1], c2)
        for d in ((3, 0), (-3, 0), (0, 3), (0, -3)):
            px(img, x + d[0], y + d[1], mix(c2, c, .2))


def sprite(rows, pal):
    return render(rows, pal)


def tall_grass(seed, w=11):
    """A clump of tall blades, two greens, ~7 px high."""
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, 8), (0, 0, 0, 0))
    for i in range(w // 2 + 2):
        x = rnd.randrange(1, w - 1)
        hgt = rnd.randint(4, 7)
        lean = rnd.choice((-1, 0, 1))
        c = GRASS[3] if i % 2 else GRASS[2]
        for k in range(hgt):
            xx = x + (lean if k > hgt // 2 else 0)
            img.putpixel((xx, 7 - k), rgba(c if k < hgt - 1 else GRASS[0] if i % 3 == 0 else c))
    return img


# ------------------------------------------------------------------ landmarks for the bigger zones
MOSS = [(150, 196, 104), (108, 164, 88), (78, 132, 76)]


def stump(seed=1, w=20, moss=True):
    """A cut stump: ringed top, bark sides, flared roots, a little moss. w x 15."""
    rnd = random.Random(seed)
    h = 15
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cx, top, rx, ry = (w - 1) / 2, 4, w / 2 - 2.5, 3.2
    for y in range(top, h):
        flare = 2 if y >= h - 2 else 1 if y >= h - 4 else 0
        x0, x1 = round(cx - rx) - flare, round(cx + rx) + flare
        for x in range(x0, x1 + 1):
            f = (x - x0) / max(1, x1 - x0)
            c = BARK[0] if f < .28 else BARK[1] if f < .72 else BARK[2]
            if y >= h - 2 and f > .5:
                c = BARK[3]
            img.putpixel((x, y), rgba(c))
        img.putpixel((x0, y), rgba(BARK_OUT)); img.putpixel((x1, y), rgba(BARK_OUT))
    for x in range(w):
        if img.getpixel((x, h - 1))[3]:
            img.putpixel((x, h - 1), rgba(BARK_OUT))
    for gx in range(round(cx - rx) + 3, round(cx + rx) - 1, 3):      # grooves
        for y in range(top + 4 + gx % 2, h - 3):
            if y % 4 != 0:
                img.putpixel((gx, y), rgba(BARK[2] if gx < cx + 3 else BARK[3]))
    ring = set()
    for y in range(0, top + 4):                       # the cut top
        for x in range(w):
            d = ((x - cx) / rx) ** 2 + ((y - top) / ry) ** 2
            if d <= 1.08:
                ring.add((x, y))
    for (x, y) in ring:
        d = ((x - cx) / (rx * .55)) ** 2 + ((y - top) / (ry * .55)) ** 2
        c = WOOD[0] if d > 1 or (x + y) % 3 else WOOD[1]
        if .75 < d <= 1.25:
            c = WOOD[1]
        if abs(x - cx) < 1 and y == top:
            c = BARK[1]
        if any((x + dx, y + dy) not in ring for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            c = BARK_OUT if y <= top else BARK[2]
        img.putpixel((x, y), rgba(c))
    if moss:
        for x in range(round(cx - rx) - 1, round(cx) + 1):
            if rnd.random() < .75:
                y = next((y for y in range(h) if img.getpixel((x, y))[3]), None)
                if y is not None:
                    img.putpixel((x, y), rgba(MOSS[0]))
                    for k in range(1, rnd.randint(1, 4)):
                        if y + k < h - 1 and x < cx - 2:
                            img.putpixel((x, y + k), rgba(MOSS[1] if k < 3 else MOSS[2]))
    return img


STRAW = [(250, 222, 140), (232, 186, 96), (196, 144, 68), (150, 102, 52)]
STRAW_OUT = (100, 64, 40)


def skep(w=17, h=15):
    """A woven straw beehive: a dome of coiled bands with a dark doorway."""
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cx = (w - 1) / 2
    inside = set()
    for y in range(h - 1):
        hw = (w / 2 - .5) * math.sqrt(max(0, 1 - ((h - 2 - y) / (h - .5)) ** 2))
        for x in range(w):
            if abs(x - cx) <= hw:
                inside.add((x, y))
    for (x, y) in inside:
        f = (x - cx) / (w / 2)
        band = ((h - 2 - y) // 2) % 2
        c = STRAW[1] if band == 0 else STRAW[2]
        if f < -.35 and y > 1:
            c = STRAW[0] if band == 0 else STRAW[1]
        if f > .45:
            c = STRAW[2] if band == 0 else STRAW[3]
        img.putpixel((x, y), rgba(c))
    for (x, y) in inside:
        if any((x + dx, y + dy) not in inside for dx, dy in ((1, 0), (-1, 0), (0, -1))):
            img.putpixel((x, y), rgba(STRAW_OUT))
    for x in range(w):                                # the board it sits on
        if (x, h - 2) in inside or 1 <= x <= w - 2:
            img.putpixel((x, h - 1), rgba(STRAW_OUT))
    dx0 = round(cx) - 1                               # doorway
    for x in range(dx0, dx0 + 3):
        for y in (h - 4, h - 3, h - 2):
            if not (y == h - 4 and x != dx0 + 1):
                img.putpixel((x, y), rgba((48, 30, 28)))
    return img


def hive_stand():
    """The skep sitting on a mossy stump."""
    st, sk = stump(4, w=20), skep()
    img = Image.new("RGBA", (20, sk.height + st.height - 5), (0, 0, 0, 0))
    img.alpha_composite(st, (0, sk.height - 5))
    img.alpha_composite(sk, (1, 0))
    return img


SIGN_UP = check([
    ".kkkkkkkkkkkkk.",
    "kWWWWWWWWWWWWwk",
    "kWWWWWWaWWWWWwk",
    "kWWWWWaaaWWWWwk",
    "kWWWWaaaaaWWWwk",
    "kWWWWWWaWWWWWwk",
    "kWWWWWWaWWWWWwk",
    "kwwwwwwwwwwwwdk",
    ".kkkkkkkkkkkkk.",
    "......kPpk.....",
    "......kPpk.....",
    "......kPdk.....",
    "......kPdk.....",
    ".....kkPdkk....",
    "....gkkkkkkg...",
], "sign up")
SIGN_PAL = {"k": BARK_OUT, "W": WOOD[0], "w": WOOD[1], "d": BARK[1], "a": (92, 58, 46),
            "P": BARK[0], "p": BARK[1], "g": GRASS[3]}


def sign(arrow="up"):
    rows = list(SIGN_UP)
    if arrow == "down":
        glyph = [r[5:10] for r in rows[2:7]][::-1]
        rows[2:7] = [r[:5] + g + r[10:] for r, g in zip(rows[2:7], glyph)]
    if arrow in ("left", "right"):
        glyph = ["WWaWWWW", "WaaWWWW", "aaaaaaa", "WaaWWWW", "WWaWWWW"]
        if arrow == "right":
            glyph = [g[::-1] for g in glyph]
        rows[2:7] = [r[:4] + g + r[11:] for r, g in zip(rows[2:7], glyph)]
    return render(rows, SIGN_PAL)


def reeds(seed, w=11, h=16):
    """Pond reeds: a fan of blades and two or three cattails."""
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    greens = [(112, 168, 86), (84, 140, 76), (60, 110, 66)]
    stalks = []
    for i in range(7):
        x = rnd.randrange(1, w - 1)
        hgt = rnd.randint(7, h - 2)
        lean = rnd.choice((-1, 0, 0, 1))
        c = greens[i % 3]
        for k in range(hgt):
            xx = x + (lean if k > hgt * .6 else 0)
            if 0 <= xx < w:
                img.putpixel((xx, h - 1 - k), rgba(c))
        stalks.append((x, hgt))
    for x, hgt in sorted(stalks, key=lambda s: -s[1])[:3]:
        top = h - 1 - hgt
        for y in range(top + 1, top + 5):
            for xx in (x, x + 1):
                if 0 <= xx < w and 0 <= y < h:
                    img.putpixel((xx, y), rgba((132, 82, 52) if xx == x + 1 else (168, 110, 70)))
        if 0 <= x + 1 < w:
            img.putpixel((x + 1, top + 4), rgba((96, 58, 40)))
    return img


def tall_flowers(seed, w=9, h=11):
    """A clump of three meadow flowers on stems."""
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cols = [((255, 236, 244), (246, 150, 180)), ((255, 228, 140), (240, 180, 70)),
            ((222, 210, 255), (170, 150, 230)), ((255, 250, 250), (230, 220, 230))]
    hue = rnd.choice(cols)
    for i, x in enumerate((1, 4, 7)):
        top = rnd.randint(1, 5)
        for y in range(top + 1, h):
            img.putpixel((x, y), rgba(GRASS[3] if i % 2 else GRASS[2]))
        if rnd.random() < .5:
            img.putpixel((x + (1 if x < 4 else -1), top + 4), rgba(GRASS[2]))
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            xx, yy = x + dx, top + dy
            if 0 <= xx < w and 0 <= yy < h:
                img.putpixel((xx, yy), rgba(hue[1] if dy == 1 or dx == 1 else hue[0]))
        img.putpixel((x, top), rgba((255, 214, 96)))
    return img


def lily_pad(flower=False, flip=False):
    rows = [
        "..gggggg..",
        ".gGLLGGGg.",
        "gGLGGGGGGg",
        "gGGGGG.GGg",
        ".gGGGG.Gg.",
        "..ggg..g..",
    ]
    if flower:
        rows[0] = "..ggPPgg.."
        rows[1] = ".gGPpYpGg."
        rows[2] = "gGLGPpGGGg"
    pal = {"g": (44, 100, 70), "G": (96, 162, 92), "L": (140, 200, 110),
           "P": (255, 226, 236), "p": (240, 150, 182), "Y": (255, 214, 110)}
    img = render(rows, pal)
    return img.transpose(Image.FLIP_LEFT_RIGHT) if flip else img


FROG = check([
    ".oo.oo.",
    "oWkokWo",
    "oGGGGGo",
    "oGLLLGo",
    ".oo.oo.",
], "frog")
FROG_PAL = {"o": (40, 76, 50), "W": (255, 250, 236), "k": (34, 26, 30), "G": (104, 172, 86), "L": (196, 226, 150)}


def ruin_wall(seed=3, w=58):
    """A broken-down drystone wall: rows of rounded stones, each outlined and
    lit from the top left, a jagged top and moss on it."""
    rnd = random.Random(seed)
    rows_max, bh = 4, 6
    h = rows_max * bh + 2
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out = (78, 78, 96)
    tones = [STONE[1], mix(STONE[1], STONE[2], .35), mix(STONE[1], (196, 186, 170), .4)]
    profile = lambda x: 4 if x < w * .36 else 2 if x < w * .6 else 3 if x < w * .82 else 1
    stones = []
    for r in range(rows_max):
        x = -rnd.randint(0, 5) if r % 2 else 0
        while x < w:
            bw = rnd.randint(7, 12)
            if r < profile(min(w - 1, max(0, x + bw / 2))):
                y1 = h - 1 - r * bh - rnd.randint(0, 1)
                stones.append((max(0, x), y1 - bh + 1, min(w - 1, x + bw - 1), y1, rnd.choice(tones)))
            x += bw
    for x0, y0, x1, y1, tone in sorted(stones, key=lambda s: -s[3]):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                corner = (x in (x0, x1)) and (y in (y0, y1))
                if corner:
                    continue
                edge = x in (x0, x1) or y in (y0, y1) or ((x in (x0 + 1, x1 - 1)) and (y in (y0, y1)))
                c = out if edge else tone
                if not edge and (y == y0 + 1 or x == x0 + 1) and not (y == y1 - 1):
                    c = mix(tone, STONE[0], .7)
                if not edge and (y == y1 - 1 or x == x1 - 1) and y > y0 + 1:
                    c = mix(tone, STONE[3], .45)
                img.putpixel((x, y), rgba(c))
    alpha = lambda x, y: 0 <= x < w and 0 <= y < h and img.getpixel((x, y))[3]
    for x in range(w):                                # moss on the tops
        y = next((y for y in range(h) if alpha(x, y)), None)
        if y is not None and rnd.random() < .6:
            img.putpixel((x, y), rgba(MOSS[1]))
            if y > 0 and rnd.random() < .45:
                img.putpixel((x, y - 1), rgba(MOSS[0]))
                if x + 1 < w and not alpha(x + 1, y - 1):
                    img.putpixel((x + 1, y - 1), rgba(MOSS[2]))
            if rnd.random() < .3:
                for k in range(1, rnd.randint(2, 5)):
                    if alpha(x, y + k):
                        img.putpixel((x, y + k), rgba(MOSS[2] if k > 1 else MOSS[1]))
    return img


def old_oak(seed=77):
    """The big old oak: a wide canopy, a thick trunk with roots and a hollow."""
    circles = [(32, 16, 13), (54, 13, 14), (74, 22, 12), (15, 33, 13), (39, 29, 16), (63, 31, 15),
               (84, 39, 11), (25, 48, 13), (48, 47, 15), (71, 50, 12)]
    canopy, _ = paint.puffs(circles, LEAF, LEAF_OUT, seed=seed)
    th, tw = 30, 17
    t = trunk(th, tw)
    tp = t.load()
    hx, hy = t.width // 2, th - 11                    # the hollow, low on the trunk
    for y in range(hy - 6, hy + 7):
        for x in range(hx - 5, hx + 5):
            d = ((x + .5 - hx) / 3.6) ** 2 + ((y + .5 - hy) / 5.6) ** 2
            if d <= 1:
                tp[x, y] = rgba(HOLE if d < .62 else BARK_OUT if d > .86 else WOOD[1] if x < hx and y < hy else BARK[3])
    W2 = canopy.width + 8
    img = Image.new("RGBA", (W2, canopy.height + th - 14), (0, 0, 0, 0))
    tx = W2 // 2 - t.width // 2
    img.alpha_composite(t, (tx, canopy.height - 16))
    base = img.height - 1
    for side, x0 in ((-1, tx + 1), (1, tx + t.width - 2)):       # roots spreading
        for k in range(5):
            x = x0 + side * (k + 1)
            for y in range(base - (4 - k) // 2 - 1, base + 1):
                img.putpixel((x, y), rgba(BARK[1] if side < 0 else BARK[2]))
            img.putpixel((x, base - (4 - k) // 2 - 1), rgba(BARK_OUT))
            img.putpixel((x, base), rgba(BARK_OUT))
    img.alpha_composite(canopy, (4, 0))
    return img


def bridge(img, x0, x1, y0, y1):
    """Plank bridge painted into the ground across water, from y0 to y1."""
    for y in range(y0, y1 + 1):
        k = (y - y0) % 3
        for x in range(x0, x1 + 1):
            if x in (x0, x1):
                c = BARK_OUT
            elif k == 2:
                c = BARK[2]
            else:
                c = WOOD[0] if k == 0 and x < x1 - 3 else WOOD[1]
            px(img, x, y, c)
        px(img, x1 + 1, y, WATER[4])                  # the bridge's shadow on the water
        px(img, x1 + 2, y, mix(WATER[4], WATER[3], .5))
    for x, y in ((x0, y0 - 3), (x1 - 1, y0 - 3), (x0, y1 - 2), (x1 - 1, y1 - 2)):   # posts
        for yy in range(y, y + 5):
            px(img, x, yy, BARK[1]); px(img, x + 1, yy, BARK[2])
        px(img, x, y, WOOD[0]); px(img, x + 1, y, WOOD[1])


def pond(img, cx, cy, rx, ry):
    """A pond with a wobbly shore, a dark lip along the far bank and a wet edge
    along the near one. Returns the set of water pixels."""
    def inside(x, y):
        a = math.atan2((y - cy) / ry, (x - cx) / rx)
        f = 1 + .06 * math.sin(3 * a) + .04 * math.sin(5 * a + 1)
        return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= f * f
    water = {(x, y) for y in range(int(cy - ry * 1.2), int(cy + ry * 1.2) + 1)
             for x in range(int(cx - rx * 1.2), int(cx + rx * 1.2) + 1) if inside(x, y)}
    for (x, y) in water:
        d = math.hypot((x - cx) / rx, (y - cy) / ry)
        c = WATER[3] if d < .62 else WATER[2]
        if (x, y - 1) not in water or (x, y - 2) not in water:
            c = WATER[4]
        px(img, x, y, c)
    for (x, y) in water:
        if (x, y - 1) not in water:
            px(img, x, y - 1, BANK); px(img, x, y - 2, mix(BANK, GRASS[3], .5))
        if (x, y + 1) not in water:
            px(img, x, y + 1, mix(WATER[1], GRASS[1], .5))
        for dx in (-1, 1):
            if (x + dx, y) not in water and (x + dx, y - 1) not in water:
                px(img, x + dx, y, mix(BANK, GRASS[2], .4))
    return water


def big_fern(seed, w=21, h=11):
    """A fern clump: three of the little ferns, the back one in shade."""
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    R = [(108, 182, 112), (66, 140, 98), (46, 108, 82), (30, 80, 66)]   # cooler than the grass
    back = render(FERN, {"g": R[2], "G": R[3]})
    lit = render(FERN, {"g": R[0], "G": R[1]})
    mid = render(FERN, {"g": R[1], "G": R[2]})
    flip = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT)
    img.alpha_composite(back if rnd.random() < .5 else flip(back), (6, 0))
    img.alpha_composite(flip(mid), (0, 4 + rnd.randint(0, 1)))
    img.alpha_composite(lit, (12, 4 + rnd.randint(0, 1)))
    img.alpha_composite(mid if rnd.random() < .5 else flip(mid), (6, 5))
    return img


def boulder(seed, w=22, h=15, moss=True):
    """A big round stone, lit from the top left, moss on its crown."""
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cx, cy, rx, ry = (w - 1) / 2, h * .55, w / 2 - .5, h * .55
    inside = {(x, y) for y in range(h) for x in range(w)
              if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and y < h}
    for (x, y) in inside:
        dx, dy = (x - cx) / rx, (y - cy) / ry
        c = STONE[1]
        if dx + dy < -.55:
            c = STONE[0]
        elif dx + dy > .55 or dy > .6:
            c = STONE[2]
        if dy > .82:
            c = STONE[3]
        img.putpixel((x, y), rgba(c))
    for (x, y) in inside:
        if any((x + a, y + b) not in inside for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            img.putpixel((x, y), rgba((82, 84, 100)))
    for k in range(3):                                # a crack or two
        x, y = rnd.randrange(int(cx), int(cx + rx * .6)), rnd.randrange(int(cy - 2), int(cy + 3))
        if (x, y) in inside:
            img.putpixel((x, y), rgba(STONE[3]))
    if moss:
        for x in range(w):
            col = [y for y in range(h) if (x, y) in inside]
            if col and abs(x - cx + 2) < rx * .75:
                y0 = col[0]
                n = round(3 - abs(x - cx + 2) / rx * 3 + rnd.uniform(-.6, .8))
                for k in range(max(0, n)):
                    img.putpixel((x, y0 + k), rgba(MOSS[0] if k == 0 else MOSS[1] if k < 2 else MOSS[2]))
    return img


def gate_arch(w=64, h=48):
    """The wooden arch over the path where the wood begins: two posts, a
    lintel with moss on it, and a little lantern hanging in the middle."""
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    def box(x0, y0, x1, y1, ramp_lr=True):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                f = (x - x0) / max(1, x1 - x0)
                c = BARK[0] if f < .34 else BARK[1] if f < .7 else BARK[2]
                if not ramp_lr:
                    g = (y - y0) / max(1, y1 - y0)
                    c = WOOD[1] if g < .25 else BARK[0] if g < .6 else BARK[1]
                img.putpixel((x, y), rgba(c))
        for x in range(x0, x1 + 1):
            img.putpixel((x, y0), rgba(BARK_OUT)); img.putpixel((x, y1), rgba(BARK_OUT))
        for y in range(y0, y1 + 1):
            img.putpixel((x0, y), rgba(BARK_OUT)); img.putpixel((x1, y), rgba(BARK_OUT))
    box(7, 9, 13, h - 1)                              # posts
    box(w - 14, 9, w - 8, h - 1)
    for x0 in (7, w - 14):                            # grooves
        for y in range(14, h - 3, 4):
            img.putpixel((x0 + 3, y), rgba(BARK[2])); img.putpixel((x0 + 3, y + 1), rgba(BARK[2]))
    box(1, 3, w - 2, 9, ramp_lr=False)                # lintel
    box(10, 14, w - 11, 16, ramp_lr=False)            # tie beam
    rnd = random.Random(3)
    for x in range(2, w - 2):                         # moss along the lintel
        if rnd.random() < .7:
            img.putpixel((x, 3), rgba(MOSS[1]))
            if rnd.random() < .5:
                img.putpixel((x, 2), rgba(MOSS[0]))
    for x, ln in ((5, 4), (17, 3), (40, 5), (54, 3)):  # vines hanging off it
        for k in range(ln):
            img.putpixel((x, 10 + k), rgba(MOSS[1] if k % 2 else MOSS[2]))
    flags = [(255, 168, 196), (150, 220, 190), (255, 220, 120), (200, 176, 246)]
    for i, x in enumerate(range(3, w - 3)):           # bunting strung under the lintel
        sag = round(5 * math.sin(math.pi * (x - 3) / (w - 7)))
        y = 10 + sag
        img.putpixel((x, y), rgba((120, 84, 80)))
        k = (x - 4) % 5
        if abs(x - w // 2) > 3 and k < 3 and 9 < x < w - 10 or (x < 9 or x > w - 10) and k < 3 and x > 3 and x < w - 4:
            c = flags[((x - 4) // 5) % 4]
            for dy in range(1, 4 - abs(k - 1)):
                img.putpixel((x, y + dy), rgba(c if dy < 3 - abs(k - 1) else mix(c, (60, 40, 50), .35)))
    lx = w // 2                                       # the lantern
    for y in (17, 18):
        img.putpixel((lx, y), rgba(BARK_OUT))
    for y in range(19, 26):
        for x in range(lx - 2, lx + 3):
            edge = x in (lx - 2, lx + 2) or y in (19, 25)
            img.putpixel((x, y), rgba((60, 40, 50) if edge else (255, 226, 140) if y < 23 else (246, 180, 90)))
    img.putpixel((lx, 21), rgba((255, 250, 220)))
    return img


# ------------------------------------------------------------------ whimsy: blossoms, toadstools, lanterns
PINK = [(255, 218, 232), (248, 180, 208), (228, 140, 180), (188, 102, 152)]
PINK_OUT = (120, 58, 102)
LILAC = [(234, 218, 252), (204, 180, 242), (168, 140, 220), (130, 102, 188)]
LILAC_OUT = (78, 56, 128)
BLOSSOM_TRUNK = [(196, 146, 112), (164, 116, 88), (128, 88, 72), (92, 62, 58)]


def _sprinkle(img, ramp, seed, n=0.045, white=(255, 248, 252)):
    """Blossom texture: single bright florets and little darker clusters on a
    canopy painted in ramp."""
    rnd = random.Random(seed * 7 + 1)
    p = img.load()
    body = {tuple(ramp[1]), tuple(ramp[2])}
    pts = [(x, y) for y in range(img.height) for x in range(img.width) if p[x, y][3] and p[x, y][:3] in body]
    for x, y in rnd.sample(pts, int(len(pts) * n)):
        if p[x, y][:3] == tuple(ramp[1]):
            p[x, y] = rgba(white if rnd.random() < .6 else ramp[0])
        else:
            p[x, y] = rgba(ramp[1])
            if x + 1 < img.width and p[x + 1, y][:3] == tuple(ramp[2]):
                p[x + 1, y] = rgba(ramp[1])
    return img


def blossom_tree(seed, ramp=PINK, out=PINK_OUT, size=1.0):
    """A tree in full blossom (pink, or lilac), on a warmer, smoother trunk."""
    global BARK
    keep = BARK
    BARK = BLOSSOM_TRUNK
    try:
        img = tree(seed, size, ramp, out)
    finally:
        BARK = keep
    return _sprinkle(img, ramp, seed)


def round_tree(seed, ramp=LEAF, out=LEAF_OUT, r=13, trunk_h=14):
    """A storybook lollipop tree: one plump round canopy on a slim trunk."""
    rnd = random.Random(seed)
    circles = [(r + 1 + rnd.uniform(-.6, .6), r + 2, r), (r * .55 + 1, r * 1.35 + 1, r * .62),
               (r * 1.5 + 1, r * 1.3 + 1, r * .66), (r + 1, r * .55 + 1, r * .72)]
    canopy, _ = paint.puffs(circles, ramp, out, seed=seed)
    t = trunk(trunk_h, 5)
    img = Image.new("RGBA", (canopy.width, canopy.height + trunk_h - 8), (0, 0, 0, 0))
    img.alpha_composite(t, (canopy.width // 2 - t.width // 2, canopy.height - 8))
    img.alpha_composite(canopy, (0, 0))
    if ramp in (PINK, LILAC):
        _sprinkle(img, ramp, seed)
    return img


TOAD_RED = [(255, 150, 140), (236, 96, 96), (196, 62, 80), (150, 40, 66)]
TOAD_OUT = (96, 30, 54)
TOAD_PINK = [(255, 206, 226), (246, 150, 192), (214, 104, 160), (170, 72, 130)]
TOAD_PINK_OUT = (110, 44, 92)
TOAD_BLUE = [(206, 236, 255), (142, 200, 246), (96, 156, 222), (70, 116, 186)]
TOAD_BLUE_OUT = (44, 66, 128)
STEM = [(255, 250, 236), (240, 228, 206), (212, 194, 172)]
STEM_OUT = (138, 112, 102)


def toadstool(seed=1, w=17, cap=TOAD_RED, out=TOAD_OUT, door=False):
    """A big storybook toadstool: a domed cap with white spots on a plump
    stem. door=True gives it a tiny round door and window (someone small
    lives here)."""
    rnd = random.Random(seed)
    ch = max(7, round(w * .62))                   # cap height
    sh = max(6, w * 8 // 17)                      # stem height
    sw = max(5, w * 7 // 17) | 1                  # stem width
    W2, H2 = w + 2, ch + sh + 1
    img = Image.new("RGBA", (W2, H2), (0, 0, 0, 0))
    p = img.load()
    cx = W2 / 2
    # stem: a little barrel, wider at the foot
    stem = set()
    for y in range(ch - 2, H2):
        k = (y - (ch - 2)) / max(1, H2 - ch + 1)
        hw = sw / 2 + (1 if k > .7 else 0) + .3 * math.sin(k * 3.1)
        for x in range(W2):
            if abs(x + .5 - cx) <= hw:
                stem.add((x, y))
    for (x, y) in stem:
        edge = any((x + dx, y + dy) not in stem for dx, dy in ((1, 0), (-1, 0), (0, 1)))
        u = (x + .5 - cx) / (sw / 2 + 1)
        p[x, y] = rgba(STEM_OUT if edge else STEM[0] if u < -.2 else STEM[1] if u < .45 else STEM[2])
    if door:                                      # a round-topped door and a porthole
        dx0, dh = int(cx) - 2, min(sh - 1, 6)
        for y in range(H2 - dh - 1, H2 - 1):
            for x in range(dx0, dx0 + 4):
                top = y == H2 - dh - 1 and x in (dx0, dx0 + 3)
                if not top:
                    p[x, y] = rgba((120, 84, 70) if x in (dx0, dx0 + 3) or y == H2 - dh - 1 else (176, 118, 84))
        p[dx0 + 2, H2 - 4] = rgba((255, 214, 120))
        p[int(cx) + 3, H2 - dh] = rgba((255, 230, 150))
    # cap: a squashed dome with a little lip
    capm = set()
    for y in range(ch + 1):
        for x in range(W2):
            dx, dy = (x + .5 - cx) / (w / 2), (y + .5 - ch) / ch
            if dx * dx + dy * dy <= 1 and y <= ch:
                capm.add((x, y))
    for (x, y) in capm:
        edge = any((x + dx, y + dy) not in capm for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        dx, dy = (x + .5 - cx) / (w / 2), (y + .5 - ch) / ch
        if edge:
            c = out
        elif y >= ch - 1:
            c = cap[3]                            # the shadowed rim
        elif dx < -.35 and dy < -.25 or dx * dx + (dy + .7) ** 2 < .12:
            c = cap[0]
        elif dx < .4:
            c = cap[1]
        else:
            c = cap[2]
        p[x, y] = rgba(c)
    # white spots, roundish, never on the rim
    spots = 0
    for _ in range(200):
        if spots >= max(3, w // 4):
            break
        x, y = rnd.randrange(2, W2 - 3), rnd.randrange(2, ch - 2)
        big = rnd.random() < .5
        pts = [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)] + ([(x + 2, y), (x + 2, y + 1), (x + 1, y - 1)] if big else [])
        if all(q in capm and p[q][:3] not in (tuple(out), tuple(cap[3])) for q in pts) and \
                all(p[q[0] + a, q[1] + b][:3] != (255, 252, 246) for q in pts for a in (-1, 0, 1) for b in (-1, 0, 1)
                    if 0 <= q[0] + a < W2 and 0 <= q[1] + b < H2):
            for q in pts:
                p[q] = rgba((255, 252, 246))
            spots += 1
    return img


SHROOM_BIG = check([
    "..oooo..",
    ".oCCwco.",
    "oCwwcwdo",
    "occccddo",
    ".oddddo.",
    "..oSso..",
    "..oSso..",
    "..oooo..",
], "shroom")
SHROOM_SMALL = check([
    ".oooo.",
    "oCwcco",
    "occddo",
    ".oddo.",
    ".oSso.",
    ".oooo.",
], "shroom small")


def mushroom_cluster(seed, kind="pink"):
    """A big and two little mushrooms, in pink, blue or red."""
    cap, out = {"pink": (TOAD_PINK, TOAD_PINK_OUT), "blue": (TOAD_BLUE, TOAD_BLUE_OUT),
                "red": (TOAD_RED, TOAD_OUT)}[kind]
    pal = {"o": out, "C": cap[0], "c": cap[1], "d": cap[2], "w": (255, 252, 246), "S": STEM[0], "s": STEM[2]}
    big, small = render(SHROOM_BIG, pal), render(SHROOM_SMALL, pal)
    img = Image.new("RGBA", (16, 11), (0, 0, 0, 0))
    flip = seed % 2
    a, b = (0, 10) if not flip else (10, 0)
    img.alpha_composite(small, (b, 4))
    img.alpha_composite(big, (4, 0))
    img.alpha_composite(small.transpose(Image.FLIP_LEFT_RIGHT), (a, 5))
    return img


def lantern_post(seed=1, h=26):
    """A shepherd's-crook post with a glowing lantern hanging from it."""
    img = Image.new("RGBA", (12, h + 2), (0, 0, 0, 0))
    p = img.load()
    for y in range(4, h + 2):                      # the post
        p[2, y] = rgba(BARK_OUT)
        p[3, y] = rgba(BARK[1] if y % 4 else BARK[2])
        p[4, y] = rgba(BARK_OUT)
    for x, y in ((3, 3), (4, 2), (5, 1), (6, 1), (7, 1), (8, 2), (9, 3)):   # the crook
        p[x, y] = rgba(BARK[1])
        p[x, y - 1] = rgba(BARK_OUT)
    p[9, 4] = rgba(BARK_OUT)
    rows = [".kkk.", "kGWGk", "kGGGk", "kgggk", ".kkk."]
    pal = {"k": (60, 44, 58), "G": (255, 226, 140), "W": (255, 250, 220), "g": (246, 180, 90)}
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch != ".":
                p[7 + i - 2, 5 + j] = rgba(pal[ch])
    for dx, dy in ((-1, 0), (0, 0), (1, 0), (-2, 1), (2, 1)):              # grass at its foot
        if 0 <= 3 + dx < 12:
            p[3 + dx, h + 1 - dy] = rgba(GRASS[3] if dy else GRASS[2])
    return img


FENCE_WHITE = [(255, 252, 244), (236, 228, 222), (206, 196, 196)]
FENCE_OUT = (136, 118, 128)


def picket_fence(n=6, gap=7, h=12):
    """A run of white pickets with rounded tops and two rails."""
    w = n * gap + 1
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    p = img.load()
    for y in (4, h - 4):                           # rails behind the pickets
        for x in range(w):
            p[x, y] = rgba(FENCE_OUT)
            p[x, y + 1] = rgba(FENCE_WHITE[2])
    for i in range(n):
        x0 = i * gap + 1
        for y in range(h):
            for x in range(x0, x0 + 5):
                if y == 0 and x in (x0, x0 + 4):
                    continue
                edge = x in (x0, x0 + 4) or y == h - 1 or (y == 0) or (y == 1 and x in (x0, x0 + 4))
                c = FENCE_OUT if edge else FENCE_WHITE[0] if x == x0 + 1 else FENCE_WHITE[1] if x < x0 + 3 else FENCE_WHITE[2]
                p[x, y] = rgba(c)
    return img


TULIPS = [((255, 150, 186), (226, 96, 146)), ((255, 214, 112), (236, 160, 64)), ((200, 170, 255), (150, 118, 222)),
          ((255, 255, 255), (220, 214, 236)), ((255, 170, 140), (230, 112, 100))]


def flower_patch(seed, w=15, n=6, kinds=None):
    """A little clump of flowers on stems: tulips and daisies, two or three colours."""
    rnd = random.Random(seed)
    kinds = kinds or rnd.sample(TULIPS, 2)
    img = Image.new("RGBA", (w, 9), (0, 0, 0, 0))
    p = img.load()
    for x in range(1, w - 1, 2):                   # leaves at the foot
        p[x, 8] = rgba(LEAF[1]); p[x + (x % 3 == 0), 7] = rgba(LEAF[0] if x % 4 else LEAF[2])
    xs = sorted(rnd.sample(range(1, w - 2), min(n, w - 3)))
    for i, x in enumerate(xs):
        top = rnd.randint(1, 4)
        a, b = kinds[i % len(kinds)]
        for y in range(top + 2, 9):
            p[x, y] = rgba(LEAF[2] if y > 6 else LEAF[1])
        if i % 3 == 2:                             # daisy: white petals, gold middle
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                if 0 <= x + dx < w:
                    p[x + dx, top + 1 + dy] = rgba((255, 255, 255) if dy >= 0 else (240, 236, 248))
            p[x, top + 1] = rgba((255, 210, 90))
        else:                                      # tulip: a little cup
            for dx, dy, c in ((0, 0, a), (1, 0, b), (0, 1, a), (1, 1, b), (0, -1, a)):
                if x + dx < w:
                    p[x + dx, top + dy] = rgba(c)
    return img


FAIRY_DOOR = check([
    ".kkk.",
    "kDDDk",
    "kDdDk",
    "kDdDk",
    "kDdyk",
    "kDdDk",
    "kkkkk",
], "fairy door")


def fairy_door(img, x, y, door=(240, 150, 176), plank=(214, 112, 146)):
    """A tiny arched door (5 x 7, top left at x, y) with a porthole beside it."""
    pal = {"k": (70, 40, 52), "D": door, "d": plank, "y": (255, 220, 110)}
    img.alpha_composite(render(FAIRY_DOOR, pal), (x, y))
    for dx, dy, c in ((6, 2, (70, 40, 52)), (7, 2, (70, 40, 52)), (6, 3, (255, 226, 140)), (7, 3, (255, 236, 170)),
                      (8, 3, (70, 40, 52)), (5, 3, (70, 40, 52)), (6, 4, (70, 40, 52)), (7, 4, (70, 40, 52))):
        if 0 <= x + dx < img.width:
            img.putpixel((x + dx, y + dy), rgba(c))
    for dx in range(-1, 6):                           # a doorstep
        if 0 <= x + dx < img.width and y + 7 < img.height:
            img.putpixel((x + dx, y + 7), rgba(STONE[1] if dx % 2 else STONE[0]))
    return img
