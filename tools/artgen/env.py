"""EverBloom style-test environment: foliage, rocks, ground tiles, buildings, props.

Outline tiers (Art Bible §6):
  tier 1  INK            — actors + anything the player can touch (props, crops, pickups)
  tier 2  ramp-dark      — large static world objects (trees, bushes, buildings, fences)
  tier 3  no outline     — ground tiles and ground decals
"""
import math
import random
from PIL import Image, ImageDraw
from ebart import rgb, grid, outline, shadow_ellipse, paste, PAL

T = 16  # tile size


# ------------------------------------------------------------------ foliage --
def _blob_r(theta, r, seed):
    """Leaf-clump radius: small scallops so the silhouette reads as leaves, not a circle."""
    return r * (1 + 0.07 * math.sin(5 * theta + seed) + 0.04 * math.sin(9 * theta + 2 * seed))


def canopy(w, h, blobs, ramp=("G0", "G1", "G2", "G3", "G4", "G5"), seed=1):
    """Layered clump canopy. blobs = [(cx, cy, r), ...] drawn back->front (top->bottom).
    ramp = (outline, deep, shade, mid, light, highlight)."""
    rnd = random.Random(seed)
    owner = [[-1] * w for _ in range(h)]
    for i, (cx, cy, r) in enumerate(blobs):
        s = rnd.random() * 6
        for y in range(h):
            for x in range(w):
                dx, dy = x + 0.5 - cx, y + 0.5 - cy
                if math.hypot(dx, dy) <= _blob_r(math.atan2(dy, dx), r, s):
                    owner[y][x] = i
    top = min(cy - r for _, cy, r in blobs)
    bot = max(cy + r for _, cy, r in blobs)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = im.load()
    o, d, sh, mid, li, hi = (rgb(c) for c in ramp)
    for y in range(h):
        for x in range(w):
            i = owner[y][x]
            if i < 0:
                continue
            cx, cy, r = blobs[i]
            nx, ny = (x + 0.5 - cx) / r, (y + 0.5 - cy) / r
            light = -(0.55 * nx + 0.85 * ny)               # top-left light
            light -= 0.9 * ((y - top) / (bot - top) - 0.35)  # lower canopy sits in shade
            # cast shadow: the clump in front darkens the clump behind it
            below = owner[y + 1][x] if y + 1 < h else -1
            below2 = owner[y + 2][x] if y + 2 < h else -1
            if below > i:
                c = d
            elif below2 > i:
                c = sh
            elif light > 0.75 and nx < 0.1 and ny < -0.2:
                c = hi
            elif light > 0.25:
                c = li
            elif light > -0.35:
                c = mid
            else:
                c = sh
            px[x, y] = c
    # sprinkle 1px leaf-texture clusters (Star Realms-style, kept sparse)
    for _ in range(w * h // 70):
        x, y = rnd.randrange(w), rnd.randrange(h)
        if owner[y][x] >= 0 and px[x, y] == li and y + 1 < h and owner[y + 1][x] == owner[y][x]:
            px[x, y + 1] = mid
    return outline_color(im, ramp[0])


def outline_color(im, color):
    """Outline that keeps canvas size (outline drawn on the transparent border pixels)."""
    w, h = im.size
    src = im.copy().load()
    px = im.load()
    c = rgb(color)
    for y in range(h):
        for x in range(w):
            if src[x, y][3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3]:
                    px[x, y] = c
                    break
    return im


TRUNK = [
    ".....kBBbbbBk.....",
    ".....kBBBbBBk.....",
    ".....kcbBbbBk.....",
    ".....kcbBbbBk.....",
    ".....kcbbbBBk.....",
    ".....kcbbbbBk.....",
    ".....kcbBbbBk.....",
    ".....kcbBbbBk.....",
    ".....kcbbbbBk.....",
    "....kccbbbbBBk....",
    "...kcckbbbBkBBk...",
    "..kcck.kbbBk.kBk..",
    "...kk...kkk...kk..",
]
TRUNK_KEYS = {"k": "B0", "B": "B1", "b": "B2", "c": "B3"}


def tree(kind="oak"):
    """48x64 tree (3x4 tiles). Canopy ~46x46 dome of leaf clumps, trunk with root flare."""
    W, H = 48, 64
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    paste(im, shadow_ellipse(38, 9), 5, 53)
    paste(im, grid(TRUNK, TRUNK_KEYS), 15, 47)
    blobs = [(24, 9, 8),
             (15, 15, 8), (33, 15, 8), (24, 17, 9),
             (9, 25, 7.5), (39, 25, 7.5), (19, 26, 9), (30, 26, 9),
             (13, 35, 8), (35, 35, 8), (24, 37, 9.5)]
    ramp = ("G0", "G1", "G2", "G3", "G4", "G5")
    if kind == "blossom":
        ramp = ("R0", "P0", "P0", "P1", "P2", "N0")
    c = canopy(W, 52, blobs, ramp, seed=3 if kind == "oak" else 7)
    paste(im, c, 0, 2)
    return im


def bush(w=20, h=16, seed=2, berries=False):
    im = Image.new("RGBA", (w, h + 2), (0, 0, 0, 0))
    paste(im, shadow_ellipse(w - 2, 5), 1, h - 3)
    blobs = [(w * 0.5, h * 0.42, h * 0.36), (w * 0.28, h * 0.6, h * 0.33),
             (w * 0.72, h * 0.6, h * 0.33)]
    c = canopy(w, h, blobs, seed=seed)
    if berries:
        px = c.load()
        for x, y in ((6, 6), (12, 9), (14, 5)):
            px[x, y] = rgb("R2"); px[x, y - 1] = rgb("R3")
    paste(im, c, 0, 0)
    return im


# -------------------------------------------------------------------- rocks --
def rock(w, h, seed=1, ramp=("S0", "S1", "S2", "S3")):
    rnd = random.Random(seed)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = im.load()
    cx, cy, rx, ry = w / 2, h * 0.55, w / 2 - 1, h * 0.45
    o, d, m, l = (rgb(c) for c in ramp)
    for y in range(h):
        for x in range(w):
            nx, ny = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            if ny > 0:
                ny *= 1.6  # flat bottom
            if nx * nx + ny * ny <= 1:
                light = -(0.6 * nx + 0.8 * ny)
                px[x, y] = l if light > 0.45 else m if light > -0.25 else d
    # one crack line
    x0 = int(w * 0.55)
    for k in range(max(2, h // 4)):
        x, y = x0 - k // 2, int(h * 0.35) + k
        if 0 <= y < h and px[x, y][3]:
            px[x, y] = d
    im = outline_color(im, ramp[0])
    return im


# ------------------------------------------------------------- ground tiles --
TUFT = ["k.k.k", ".kkk."]
TUFT_SMALL = ["k.k", ".k."]


def grass_tile(variant=0):
    im = Image.new("RGBA", (T, T), rgb("G4"))
    px = im.load()
    if variant == 1:
        for (x, y) in ((4, 7), (6, 6), (8, 7), (5, 8), (7, 8), (6, 8)):
            px[x, y] = rgb("G3")
        px[6, 5] = rgb("G5")
    if variant == 2:
        for (x, y) in ((10, 10), (12, 10), (11, 11)):
            px[x, y] = rgb("G3")
        for (x, y) in ((3, 3), (5, 3), (4, 4)):
            px[x, y] = rgb("G3")
    if variant == 3:  # sparkle flowers
        for (x, y, c) in ((5, 6, "N0"), (4, 6, "P2"), (6, 6, "P2"), (5, 5, "P2"), (5, 7, "P2"),
                          (11, 11, "N0"), (10, 11, "Y2"), (12, 11, "Y2"), (11, 10, "Y2"), (11, 12, "Y2")):
            px[x, y] = rgb(c)
    return im


def path_tile(variant=0):
    im = Image.new("RGBA", (T, T), rgb("B4"))
    px = im.load()
    if variant == 1:
        for x, y in ((4, 5), (5, 5)):
            px[x, y] = rgb("B3")
        px[4, 4] = rgb("B5")
        px[11, 11] = rgb("B3")
    if variant == 2:
        px[9, 3] = rgb("B3"); px[10, 3] = rgb("B3"); px[3, 12] = rgb("B3")
    return im


def tilled_tile(wet=False):
    base, line, hi = ("B1", "B0", "B2") if wet else ("B2", "B1", "B3")
    im = Image.new("RGBA", (T, T), rgb(base))
    px = im.load()
    for y in (3, 7, 11, 15):
        for x in range(1, T - 1):
            px[x, y] = rgb(line)
            px[x, y - 1] = rgb(hi) if (x + y) % 5 else rgb(base)
    return im


def water_tile(frame=0):
    im = Image.new("RGBA", (T, T), rgb("A1"))
    px = im.load()
    for (x, y, l) in ((2, 4, 4), (9, 10, 4), (11, 2, 3)):
        for k in range(l):
            px[(x + k + frame) % T, y] = rgb("A2")
    px[(5 + frame * 2) % T, 12] = rgb("A3")
    return im


# ---- whole-map terrain renderer (grass with paths / soil / water cut in) ----
def _smooth_mask(cols, rows, layout, chars, radius):
    from PIL import ImageFilter
    m = Image.new("L", (cols * T, rows * T), 0)
    d = ImageDraw.Draw(m)
    for ty, row in enumerate(layout):
        for tx, ch in enumerate(row):
            if ch in chars:
                d.rectangle((tx * T, ty * T, tx * T + T - 1, ty * T + T - 1), fill=255)
    if radius:
        m = m.filter(ImageFilter.BoxBlur(radius)).point(lambda v: 255 if v >= 128 else 0)
    return m.load()


def render_terrain(cols, rows, layout, seed=4):
    """layout: list of strings, one char per 16px tile:
    '.' grass  '#' path  't' tilled  'w' watered  '~' water.
    Paths and water get rounded, scalloped edges; soil plots stay crisp rectangles."""
    rnd = random.Random(seed)
    W, H = cols * T, rows * T
    im = Image.new("RGBA", (W, H), rgb("G4"))
    px = im.load()
    path = _smooth_mask(cols, rows, layout, "#", 5)
    water = _smooth_mask(cols, rows, layout, "~", 6)
    soil = _smooth_mask(cols, rows, layout, "tw", 0)
    kind = [["."] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            if water[x, y]:
                kind[y][x] = "~"
            elif path[x, y]:
                kind[y][x] = "#"
            elif soil[x, y]:
                kind[y][x] = layout[y // T][x // T]

    def k(x, y):
        return kind[y][x] if 0 <= x < W and 0 <= y < H else "."

    def bump(x, y):  # regular little teeth where the grass bites into the ground
        return (x // 2 + y // 2 * 3) % 4 == 0

    # 1) fills
    for y in range(H):
        for x in range(W):
            c = kind[y][x]
            if c == "#":
                px[x, y] = rgb("B4")
            elif c in "tw":
                wet = c == "w"
                col = ("B1" if wet else "B2")
                if y % 4 == 3:
                    col = "B0" if wet else "B1"
                elif y % 4 == 2 and (x + y) % 5:
                    col = "B2" if wet else "B3"
                px[x, y] = rgb(col)
            elif c == "~":
                px[x, y] = rgb("A1")
    # 2) edges
    for y in range(H):
        for x in range(W):
            c = kind[y][x]
            if c == ".":
                continue
            up, dn, lf, rt = k(x, y - 1), k(x, y + 1), k(x - 1, y), k(x + 1, y)
            if c == "~":
                if up == "." :
                    px[x, y] = rgb("G3")                     # grass lip
                    for j, col in enumerate(("B2", "B1", "A0", "A0")):
                        if k(x, y + 1 + j) == "~":
                            px[x, y + 1 + j] = rgb(col)       # earth bank + bank shadow
                elif "." in (dn, lf, rt):
                    px[x, y] = rgb("G3")
                    for dx, dy in ((0, -1), (-1, 0), (1, 0)):
                        if k(x + dx, y + dy) == "~" and px[x + dx, y + dy] == rgb("A1"):
                            px[x + dx, y + dy] = rgb("A2")    # light foam rim
                continue
            if c in "tw":
                if "." in (up, dn, lf, rt):
                    px[x, y] = rgb("B1" if c == "t" else "B0")
                continue
            # path
            if "." in (up, dn, lf, rt):
                px[x, y] = rgb("G3")
                if bump(x, y) and up == ".":
                    if k(x, y + 1) == "#":
                        px[x, y + 1] = rgb("G3")
                        if k(x, y + 2) == "#":
                            px[x, y + 2] = rgb("B3")
                elif up == "." and k(x, y + 1) == "#":
                    px[x, y + 1] = rgb("B3")             # grass casts 1px shadow onto path
    # 3) water ripples
    n_water = sum(1 for y in range(H) for x in range(W) if kind[y][x] == "~")
    budget = n_water // 90
    for _ in range(4000):
        if budget <= 0:
            break
        x, y = rnd.randrange(3, W - 6), rnd.randrange(3, H - 3)
        if kind[y][x] != "~":
            continue
        budget -= 1
        if all(k(x + i, y + j) == "~" and px[x + i, y + j] == rgb("A1") for i in range(-2, 6) for j in range(-2, 3)):
            for i in range(rnd.choice((3, 4))):
                px[x + i, y] = rgb("A2")
            if rnd.random() < 0.4:
                px[x + 5, y - 1] = rgb("A3")
    # 4) sparse grass tufts / pebbles (≈1 per 3 tiles — keep the ground calm)
    for _ in range(cols * rows // 3):
        x, y = rnd.randrange(2, W - 6), rnd.randrange(2, H - 3)
        if all(k(x + i, y + j) == "." for i in range(-2, 7) for j in range(-2, 3)):
            for j, r in enumerate(TUFT):
                for i, ch in enumerate(r):
                    if ch == "k":
                        px[x + i, y + j] = rgb("G3")
            if rnd.random() < 0.4:
                px[x + 2, y - 1] = rgb("G5")
    for _ in range(cols * rows // 6):
        x, y = rnd.randrange(1, W - 3), rnd.randrange(1, H - 2)
        if all(k(x + i, y + j) == "#" and px[x + i, y + j] == rgb("B4") for i in range(-2, 4) for j in range(-2, 3)):
            px[x, y] = rgb("B3"); px[x + 1, y] = rgb("B3"); px[x, y - 1] = rgb("B5")
    return im


# ----------------------------------------------------------------- building --
def cottage():
    """80x80 cottage (5x5 tiles): shingle roof, plaster + timber wall, 16x24 door."""
    W, H = 80, 80
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    C = lambda n: rgb(n)
    # wall block
    wx0, wx1, wy0, wy1 = 6, 73, 40, 75
    d.rectangle((wx0, wy0, wx1, wy1), fill=C("N1"))
    d.rectangle((wx0, wy0, wx0 + 30, wy1), fill=C("N0"))       # lit left half of plaster
    d.rectangle((wx0, wy1 - 5, wx1, wy1), fill=C("S2"))        # stone footing
    for x in range(wx0, wx1, 6):
        d.line((x, wy1 - 5, x, wy1 - 3 if (x // 6) % 2 else wy1), fill=C("S1"))
    d.line((wx0, wy1 - 5, wx1, wy1 - 5), fill=C("S3"))
    for x in (wx0, wx0 + 1, wx1 - 1, wx1):                         # timber posts
        d.line((x, wy0, x, wy1 - 6), fill=C("B2") if x < 40 else C("B1"))
    d.line((wx0, wy0 + 13, wx1, wy0 + 13), fill=C("B2"))          # timber beam
    d.line((wx0, wy0 + 14, wx1, wy0 + 14), fill=C("B1"))
    # door 16x24 (opening), arched
    dx0, dy0 = 32, wy1 - 24
    d.rectangle((dx0 - 1, dy0 - 1, dx0 + 16, wy1), fill=C("B0"))
    d.rectangle((dx0, dy0 + 2, dx0 + 15, wy1), fill=C("B2"))
    d.rectangle((dx0 + 2, dy0, dx0 + 13, dy0 + 2), fill=C("B2"))
    im.putpixel((dx0, dy0 + 1), (0, 0, 0, 0)); im.putpixel((dx0 + 15, dy0 + 1), (0, 0, 0, 0))
    for x in (dx0 + 4, dx0 + 8, dx0 + 12):
        d.line((x, dy0 + 1, x, wy1), fill=C("B1"))
    d.line((dx0 + 1, dy0 + 3, dx0 + 1, wy1), fill=C("B3"))
    d.rectangle((dx0 + 11, dy0 + 13, dx0 + 12, dy0 + 14), fill=C("Y1"))
    d.rectangle((dx0 - 2, wy1 + 1, dx0 + 17, wy1 + 2), fill=C("B3"))  # step
    d.line((dx0 - 2, wy1 + 2, dx0 + 17, wy1 + 2), fill=C("B1"))
    # windows 12x12 with flower boxes
    for x0 in (13, 55):
        y0 = wy0 + 18
        d.rectangle((x0 - 1, y0 - 1, x0 + 12, y0 + 12), fill=C("B0"))
        d.rectangle((x0, y0, x0 + 11, y0 + 11), fill=C("B2"))
        d.rectangle((x0 + 1, y0 + 1, x0 + 10, y0 + 10), fill=C("A2"))
        d.rectangle((x0 + 1, y0 + 1, x0 + 10, y0 + 2), fill=C("A1"))
        d.line((x0 + 6, y0 + 1, x0 + 6, y0 + 10), fill=C("B2"))
        d.line((x0 + 1, y0 + 6, x0 + 10, y0 + 6), fill=C("B2"))
        d.line((x0 + 2, y0 + 4, x0 + 4, y0 + 4), fill=C("A3")); im.putpixel((x0 + 2, y0 + 5), C("A3"))
        d.rectangle((x0 - 2, y0 + 12, x0 + 13, y0 + 14), fill=C("B1"))
        d.line((x0 - 2, y0 + 12, x0 + 13, y0 + 12), fill=C("B2"))
        for i, c in enumerate(("P1", "G3", "Y1", "G3", "P1", "G3", "P2")):
            im.putpixel((x0 - 1 + i * 2, y0 + 11), C(c)); im.putpixel((x0 + i * 2, y0 + 10), C("G2"))
    # roof: rounded (scalloped) shingles, 6x5 each, staggered; slanted gable ends
    ry0, ry1 = 6, 41
    SH = ["RRRRRR",
          "rrrrrd",
          "rrrrrd",
          "rrrrrd",
          "drrrdD"]
    for y in range(ry0, ry1 + 1):
        inset = max(0, (ry0 + 10 - y) // 1)
        x0, x1 = 1 + inset, W - 2 - inset
        for x in range(x0, x1 + 1):
            row = (y - ry0) // 5
            off = 3 if row % 2 else 0
            ch = SH[(y - ry0) % 5][(x + off) % 6]
            c = {"R": "R3", "r": "R2", "d": "R1", "D": "R0"}[ch]
            if ch == "R" and (x + off) % 6 > 3:
                c = "R2"
            if x > x1 - 3 and ch == "r":
                c = "R1"          # right gable end turns away from the light
            im.putpixel((x, y), C(c))
    d.line((9, ry0, W - 10, ry0), fill=C("R1"))                    # ridge cap
    d.line((9, ry0 - 1, W - 10, ry0 - 1), fill=C("R3"))
    d.line((1, ry1, W - 2, ry1), fill=C("R0"))                      # eave
    d.line((wx0, ry1 + 1, wx1, ry1 + 1), fill=C("S1"))               # eave shadow on wall
    d.line((wx0, ry1 + 2, wx1, ry1 + 2), fill=C("S3"))
    # chimney
    d.rectangle((58, 0, 66, 12), fill=C("S2"))
    d.rectangle((58, 0, 60, 12), fill=C("S3"))
    d.rectangle((57, 0, 67, 1), fill=C("S1"))
    for y in (4, 8):
        d.line((58, y, 66, y), fill=C("S1"))
    im = outline_color(im, "B0")
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rectangle((wx1 + 1, wy0 + 2, wx1 + 4, wy1), fill=rgb("INK", 60))
    sh.alpha_composite(im)
    return sh


# -------------------------------------------------------------------- props --
PROP_KEYS = {"k": "INK", "B": "B1", "b": "B2", "c": "B3", "C": "B4", "s": "S2", "S": "S1",
             "y": "Y1", "Y": "Y0", "g": "G3", "G": "G2", "l": "G4", "r": "R2", "R": "R1",
             "n": "N0", "m": "N1", "p": "P1", "P": "P0", "q": "P2", "o": "O0", "O": "O1",
             "w": "N1", "W": "S3", "v": "V1", "V": "V2", "z": "B0"}

BARREL = [
    "..kkkkkkkk..",
    ".kBbbbbbbBk.",
    ".kbccccccbk.",
    "kSsssssssSSk",
    "kbccbbbbbbBk",
    "kbcbbbbbbbBk",
    "kSsssssssSSk",
    "kbcbbbbbbbBk",
    "kbcbbbbbbbBk",
    "kSsssssssSSk",
    ".kbbbbbbbBk.",
    "..kkkkkkkk..",
]
CRATE = [
    "kkkkkkkkkkkkkk",
    "kCcccccccccccBk"[:14],
    "kcBBBBBBBBBBck",
    "kcBbcbbbbcbBck",
    "kcBbbcbbcbbBck",
    "kcBbbbccbbbBck",
    "kcBbbbccbbbBck",
    "kcBbbcbbcbbBck",
    "kcBbcbbbbcbBck",
    "kcBBBBBBBBBBck",
    "kcccccccccccBk",
    "kBBBBBBBBBBBBk",
    "kkkkkkkkkkkkkk",
]
SIGN = [
    "kkkkkkkkkkkkkk",
    "kCccccccccccck",
    "kcbBBbbBBBbbBk",
    "kcbbbbbbbbbbBk",
    "kcbBBBbbBBbbBk",
    "kbbbbbbbbbbbBk",
    "kkkkkkbbkkkkkk",
    ".....kcBk.....",
    ".....kcBk.....",
    ".....kcBk.....",
    ".....kkkk.....",
]
FENCE = [
    "..kk............",
    ".kcBk...........",
    ".kcBkkkkkkkkkkkk",
    ".kcBcccccccccccc",
    ".kcBBBBBBBBBBBBB",
    ".kcBkkkkkkkkkkkk",
    ".kcBk...........",
    ".kcBkkkkkkkkkkkk",
    ".kcBcccccccccccc",
    ".kcBBBBBBBBBBBBB",
    ".kcBkkkkkkkkkkkk",
    ".kcBk...........",
    "..kk............",
]
MUSHROOM = [
    "..kkkk..",
    ".krnrrk.",
    "krrrrRRk",
    "kRRRRRRk",
    ".kkmmkk.",
    "..kmmk..",
    "..kkkk..",
]
FLOWER_PINK = [
    "..q.q..",
    ".qpqpq.",
    "..pyp..",
    ".qpqpq.",
    "..qGq..",
    "...g...",
]
FLOWER_YELLOW = [
    "..y.y..",
    ".yYyYy.",
    "..YnY..",
    ".yYyYy.",
    "..yGy..",
    "...g...",
]
SPROUT = ["k.kk", "klgk", ".kG.", ".kk."]
TURNIP_GROWING = [
    "..kk.kk.",
    ".klgkllk",
    ".kgGklGk",
    "..kGGGk.",
    "...kkk..",
]
TURNIP_READY = [
    "..kk.kk..",
    ".klgkllk.",
    ".kgGklGk.",
    "..kGGGk..",
    ".kqnnnqk.",
    "kqnnnqppk",
    "kpqqqpPpk",
    ".kpPPPpk.",
    "..kkkkk..",
]
PEBBLE_ROCK = None  # small breakable rock is generated by rock(..) + INK outline


def prop(name):
    table = {"barrel": BARREL, "crate": CRATE, "sign": SIGN, "fence": FENCE,
             "mushroom": MUSHROOM, "flower_pink": FLOWER_PINK, "flower_yellow": FLOWER_YELLOW,
             "sprout": SPROUT, "turnip_growing": TURNIP_GROWING, "turnip_ready": TURNIP_READY}
    rows = table[name]
    w = max(len(r) for r in rows)
    rows = [r.ljust(w, ".") for r in rows]
    im = grid(rows, PROP_KEYS)
    if name == "fence":  # fence = tier-2 world object: ramp-dark outline
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                if px[x, y] == rgb("INK"):
                    px[x, y] = rgb("B0")
    return im


def small_rock():
    r = rock(12, 9, seed=5, ramp=("INK", "S1", "S2", "S3"))
    return r
