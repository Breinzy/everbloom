"""EverBloom style-test environment: vegetation, rocks, buildings, props and terrain.

Calibrated to Concept A. Trees, bushes, rocks, the cottage, the bridge and most props ARE
Concept A's sprites (concept.py); barrel, crate, sign and crops are new, drawn to its rules;
the terrain renderer reproduces Concept A's ground construction.

Outline tiers (Art Bible §5):
  tier 1  characters I1 / pale animals U0                      (actors.py)
  tier 2  world objects: darkest tone of their own ramp        F0 foliage · W0 wood and small
          coloured props · S0 stone · L0 slate roofs
  tier 3  no outline: ground, ground decals (flowers, tufts, lily pads), water
"""
import math
import random

from PIL import Image, ImageDraw, ImageFilter

import concept
from ebart import rgb, grid

T = 16  # tile size


# ------------------------------------------------- Concept A masters -------
def tree(kind="large"):
    """large 48x61 (Concept A scene) · medium 42x52 (Concept A props row)."""
    return concept.sprite("tree_large" if kind in ("large", "oak") else "tree_medium")


def bush(berries=False):
    return concept.sprite("berry_bush" if berries else "bush")


def rock(size="large"):
    return concept.sprite("rock" if size == "large" else "rock_small")


def small_rock():
    return rock("small")


def cottage():
    return concept.sprite("cottage")


def bridge():
    return concept.sprite("bridge")


# door opening of the cottage sprite (x0, y0, x1, y1), for scale comparisons
COTTAGE_DOOR = (33, 62, 50, 84)

# -------------------------------------------------------------------- props --
PROP_KEYS = {"k": "W0", "B": "W1", "b": "W2", "c": "W3", "C": "E2",   # wood (outline W0)
             "s": "S2", "S": "S1", "x": "S0",                          # iron / stone
             "f": "F0", "g": "F3", "G": "F2", "l": "F4",               # leaves (outline F0)
             "n": "N3", "m": "N2", "p": "P2", "q": "P3", "P": "P0",    # turnip root
             "y": "Y1"}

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
    "kCccccccccccBk",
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
SPROUT = ["f.ff", "flgf", ".fG.", ".ff."]
TURNIP_GROWING = [
    "..ff.ff.",
    ".flgfllf",
    ".fgGflGf",
    "..fGGGf.",
    "...fff..",
]
TURNIP_READY = [
    "..ff.ff..",
    ".flgfllf.",
    ".fgGflGf.",
    "..fGGGf..",
    ".kmnnnmk.",
    "kmnnnmqqk",
    "kqmmmqppk",
    ".kqpppqk.",
    "..kkkkk..",
]
GRIDS = {"barrel": BARREL, "crate": CRATE, "sign": SIGN, "sprout": SPROUT,
         "turnip_growing": TURNIP_GROWING, "turnip_ready": TURNIP_READY}
FROM_CONCEPT = {"fence": "fence", "lamp": "lamp", "stump": "stump", "mushroom": "mushrooms",
                "flowers_pink": "flowers_pink", "flowers_violet": "flowers_violet",
                "lily_pad": "lily_pad", "cattails": "cattails"}


def prop(name):
    if name in FROM_CONCEPT:
        return concept.sprite(FROM_CONCEPT[name])
    rows = GRIDS[name]
    w = max(len(r) for r in rows)
    return grid([r.ljust(w, ".") for r in rows], PROP_KEYS)


# ------------------------------------------------------------- ground tiles --
def _tuft(px, x, y, light):
    """Concept A grass tuft: one light pixel over light-dark-light."""
    hi, lo = (rgb("G3"), rgb("G1")) if not light else (rgb("G4"), rgb("G2"))
    px[x, y - 1] = hi
    px[x - 1, y] = hi
    px[x, y] = lo
    px[x + 1, y] = hi


def grass_tile(variant=0):
    """0 base · 1 base + tuft · 2 light patch + tuft · 3 patch edge (1-row dither)."""
    im = Image.new("RGBA", (T, T), rgb("G3" if variant == 2 else "G2"))
    px = im.load()
    if variant == 1:
        _tuft(px, 6, 8, False)
        _tuft(px, 11, 13, False)
    if variant == 2:
        _tuft(px, 8, 9, True)
    if variant == 3:
        for y in range(0, 7):
            for x in range(T):
                px[x, y] = rgb("G3")
        for x in range(0, T, 2):
            px[x, 7] = rgb("G3")
    return im


def path_tile(variant=0):
    im = Image.new("RGBA", (T, T), rgb("E1"))
    px = im.load()
    if variant == 1:
        px[4, 5] = rgb("E3"); px[4, 6] = rgb("E0")
        px[11, 11] = rgb("E3"); px[11, 12] = rgb("E0")
        px[12, 3] = rgb("E0")
    if variant == 2:    # top edge: grass bank above -> dark line + shadow band
        for x in range(T):
            for y in range(0, 4):
                px[x, y] = rgb("G2")
            px[x, 4] = rgb("D2")
            px[x, 5] = rgb("E0")
    if variant == 3:    # bottom edge: light lip
        for x in range(T):
            for y in range(12, T):
                px[x, y] = rgb("G2")
            px[x, 11] = rgb("E3")
    return im


def tilled_tile(wet=False):
    base, line, hi = ("D0", "W0", "D1") if wet else ("W1", "W0", "W2")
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
    for (x, y, l) in ((2, 4, 4), (9, 11, 4)):
        for k in range(l):
            px[(x + k + frame) % T, y] = rgb("A3")
    px[(12 + frame * 3) % T, 2] = rgb("A4")
    return im


# ---- whole-map terrain renderer -------------------------------------------
def _smooth_mask(cols, rows, layout, chars, radius):
    m = Image.new("L", (cols * T, rows * T), 0)
    d = ImageDraw.Draw(m)
    for ty, row in enumerate(layout):
        for tx, ch in enumerate(row):
            if ch in chars:
                d.rectangle((tx * T, ty * T, tx * T + T - 1, ty * T + T - 1), fill=255)
    if radius:
        m = m.filter(ImageFilter.BoxBlur(radius)).point(lambda v: 255 if v >= 128 else 0)
    return m.load()


def _patch_mask(W, H, seed, cell=30, thresh=0.55):
    """Large soft light-grass patches (Concept A: ~35-90 px blobs, stepped edges)."""
    rnd = random.Random(seed * 7 + 1)
    gw, gh = W // cell + 3, H // cell + 3
    g = [[rnd.random() for _ in range(gw)] for _ in range(gh)]
    m = Image.new("L", (W, H))
    px = m.load()
    for y in range(H):
        for x in range(W):
            fx, fy = x / cell, y / cell
            i, j = int(fx), int(fy)
            tx, ty = fx - i, fy - j
            tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
            a = g[j][i] * (1 - tx) + g[j][i + 1] * tx
            b = g[j + 1][i] * (1 - tx) + g[j + 1][i + 1] * tx
            px[x, y] = 255 if a * (1 - ty) + b * ty > thresh else 0
    m = m.filter(ImageFilter.BoxBlur(3)).point(lambda v: 255 if v >= 128 else 0)
    return m.load()


def render_terrain(cols, rows, layout, seed=4, patches=True):
    """layout: list of strings, one char per 16px tile:
    '.' grass  '#' path  't' tilled  'w' watered  '~' water.
    Construction follows Concept A (Art Bible §9.1)."""
    rnd = random.Random(seed)
    W, H = cols * T, rows * T
    im = Image.new("RGBA", (W, H), rgb("G2"))
    px = im.load()
    path = _smooth_mask(cols, rows, layout, "#", 5)
    water = _smooth_mask(cols, rows, layout, "~", 9)
    soil = _smooth_mask(cols, rows, layout, "tw", 0)
    patch = _patch_mask(W, H, seed) if patches else None
    kind = [["."] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            if water[x, y]:
                kind[y][x] = "~"
            elif path[x, y]:
                kind[y][x] = "#"
            elif soil[x, y]:
                kind[y][x] = layout[y // T][x // T]

    def k(x, y):   # the map continues past the frame edge
        return kind[min(max(y, 0), H - 1)][min(max(x, 0), W - 1)]

    G2, G3 = rgb("G2"), rgb("G3")
    # 1) fills ----------------------------------------------------------------
    for y in range(H):
        for x in range(W):
            c = kind[y][x]
            if c == ".":
                px[x, y] = G3 if patch and patch[x, y] else G2
            elif c == "#":
                px[x, y] = rgb("E1")
            elif c in "tw":
                wet = c == "w"
                col = "D0" if wet else "W1"
                if y % 4 == 3:
                    col = "W0"
                elif y % 4 == 2 and (x + y) % 5:
                    col = "D1" if wet else "W2"
                px[x, y] = rgb(col)
            else:
                px[x, y] = rgb("A1")
    # 2) light-patch edges: one row of checker dither where the boundary runs across
    if patch:
        for y in range(1, H - 1):
            for x in range(W):
                if kind[y][x] == "." and px[x, y] == G2 and (x + y) % 2 == 0:
                    if (k(x, y - 1) == "." and px[x, y - 1] == G3) or (k(x, y + 1) == "." and px[x, y + 1] == G3):
                        px[x, y] = G3
    # 3) path edges: north/west faces = dark line + shadow band; south/east faces = light lip
    shade = []
    for y in range(H):
        for x in range(W):
            if kind[y][x] != "#":
                continue
            up, lf, dn, rt = k(x, y - 1), k(x - 1, y), k(x, y + 1), k(x + 1, y)
            if up == "." or lf == ".":
                px[x, y] = rgb("D2")
                shade += [(x, y + 1), (x + 1, y)] if up == "." else [(x + 1, y)]
            elif dn == "." or rt == ".":
                px[x, y] = rgb("E3")
    for x, y in shade:
        if k(x, y) == "#" and px[x, y] == rgb("E1"):
            px[x, y] = rgb("E0")
    # 4) soil plots: crisp rectangles with a W0 rim
    for y in range(H):
        for x in range(W):
            if kind[y][x] in "tw" and "." in (k(x, y - 1), k(x - 1, y), k(x, y + 1), k(x + 1, y)):
                px[x, y] = rgb("W0")
    # 5) water: north/west/east shores show the earth bank, the south shore a foam line
    CAP = 30

    def run(x, y, dx, dy):
        n = 0
        while n < CAP and k(x + dx * (n + 1), y + dy * (n + 1)) == "~":
            n += 1
        return n + 1          # distance (1 = touching the shore)

    lip = []
    for y in range(H):
        for x in range(W):
            if kind[y][x] != "~":
                continue
            d_up, d_dn = run(x, y, 0, -1), run(x, y, 0, 1)
            d_lf, d_rt = run(x, y, -1, 0), run(x, y, 1, 0)
            north = min(d_up, math.ceil(d_lf / 2), math.ceil(d_rt / 2))
            if north == 1:
                px[x, y] = rgb("D1")
            elif north == 2:
                px[x, y] = rgb("D0")
            elif north == 3:
                px[x, y] = rgb("A0")
            elif d_dn == 1:
                px[x, y] = rgb("A3")
            elif north <= 7 or d_dn <= 4:
                px[x, y] = rgb("A2")
            if d_up == 1:
                lip.append((x, y - 1))
            if d_lf == 1:
                lip.append((x - 1, y))
            if d_rt == 1:
                lip.append((x + 1, y))
    for x, y in lip:                       # grass lip darkens where it drops into water
        if 0 <= x < W and 0 <= y < H and kind[y][x] == ".":
            px[x, y] = rgb("G1")
    # 6) water glints: 3-4 px A3 dashes + single A4 sparkles, sparse
    n_water = sum(1 for y in range(H) for x in range(W) if kind[y][x] == "~")
    budget = n_water // 120
    deep, shallow = rgb("A1"), rgb("A2")
    for _ in range(6000):
        if budget <= 0:
            break
        x, y = rnd.randrange(3, W - 6), rnd.randrange(3, H - 3)
        base = px[x, y]
        if kind[y][x] != "~" or base not in (deep, shallow):
            continue
        if all(k(x + i, y + j) == "~" and px[x + i, y + j] == base for i in range(-2, 7) for j in range(-2, 3)):
            budget -= 1
            if rnd.random() < 0.3:
                px[x + 2, y] = rgb("A4")
            else:
                for i in range(rnd.choice((3, 4))):
                    px[x + i, y] = rgb("A3")
    # 7) grass tufts: about one per tile, never touching an edge
    for _ in range(cols * rows):
        x, y = rnd.randrange(2, W - 3), rnd.randrange(2, H - 2)
        base = px[x, y]
        if base not in (G2, G3):
            continue
        if all(k(x + i, y + j) == "." and px[x + i, y + j] == base for i in range(-3, 4) for j in range(-3, 3)):
            _tuft(px, x, y, base == G3)
    # 8) path pebbles: lit pebble = E3 over E0, plus single E0 grit
    for _ in range(cols * rows // 3):
        x, y = rnd.randrange(1, W - 2), rnd.randrange(1, H - 2)
        if all(k(x + i, y + j) == "#" and px[x + i, y + j] == rgb("E1") for i in range(-2, 3) for j in range(-2, 3)):
            if rnd.random() < 0.5:
                px[x, y] = rgb("E3"); px[x, y + 1] = rgb("E0")
            else:
                px[x, y] = rgb("E0")
    return im
