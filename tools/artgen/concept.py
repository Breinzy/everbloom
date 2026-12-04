"""Concept A -> native pixel art, mapped onto EverBloom 64.

Concept A (reference/concept_a.png, 3400x2360) is one piece of pixel art presented in seven
panels, each enlarged by a different, non-integer factor (scene 6.71 px per art pixel, player
and rabbit sheets 16 px, props row 5.59 px, close-ups 7.25 px). Every panel shares the same
art pixels, so the native sprites can be recovered exactly by sampling each cell centre on the
fitted grid. This module does that and cuts out individual sprites, which serve as the
approved style masters for EverBloom.

    python3 tools/artgen/concept.py --fit     re-fit the grids (slow; prints the GRID table)
"""
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from ebart import quantize, rgb  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(ROOT, "reference", "concept_a.png")

# panel -> (box in source px, pitch_x, pitch_y, phase_x, phase_y), fitted with --fit
GRID = {
    "scene":   ((76, 80, 2284, 1660), 6.707, 6.712, 6.04, 0.00),
    "player":  ((2340, 90, 3310, 670), 15.990, 15.965, 9.59, 4.79),
    "rabbit":  ((2340, 740, 3310, 1160), 15.990, 15.960, 1.60, 14.36),
    "props":   ((90, 1710, 1710, 2270), 5.590, 5.585, 2.79, 2.23),
    "bridge":  ((1776, 1708, 2512, 2272), 7.250, 7.250, 5.80, 3.62),
    "cottage": ((2576, 1708, 3312, 2272), 7.250, 7.250, 1.45, 3.62),
}
FIT_GUESS = {"scene": 6.667, "player": 16, "rabbit": 16, "props": 5.6, "bridge": 7.25, "cottage": 7.25}

_cache = {}


def source():
    if "src" not in _cache:
        _cache["src"] = Image.open(SRC).convert("RGB")
    return _cache["src"]


def native(panel):
    """Recovered native pixels of one panel (RGB, original Concept A colours)."""
    if panel in _cache:
        return _cache[panel]
    (x0, y0, x1, y1), pxx, pyy, phx, phy = GRID[panel]
    src = source().load()
    kx0, kx1 = int((x0 - phx) // pxx) + 1, int((x1 - phx) // pxx) - 1
    ky0, ky1 = int((y0 - phy) // pyy) + 1, int((y1 - phy) // pyy) - 1
    out = Image.new("RGB", (kx1 - kx0, ky1 - ky0))
    o = out.load()
    for j in range(out.height):
        for i in range(out.width):
            o[i, j] = src[int(phx + (kx0 + i + 0.5) * pxx), int(phy + (ky0 + j + 0.5) * pyy)]
    _cache[panel] = out
    return out


def fit(panel, guess):
    """Fit pitch + phase so grid lines sit on colour boundaries (used to fill GRID)."""
    box = GRID[panel][0]
    src = source().load()
    x0, y0, x1, y1 = box

    def counts(axis):
        c = {}
        if axis == "x":
            for x in range(x0 + 1, x1):
                c[x] = sum(1 for y in range(y0, y1, 2) if src[x, y] != src[x - 1, y])
        else:
            for y in range(y0 + 1, y1):
                c[y] = sum(1 for x in range(x0, x1, 2) if src[x, y] != src[x, y - 1])
        return c

    res = []
    for axis in "xy":
        cnt = counts(axis)
        best = None
        for p in [guess + d / 200 for d in range(-60, 61)]:
            for ph in [i / 10 * p for i in range(10)]:
                s = sum(n for pos, n in cnt.items()
                        if (((pos - ph) / p) % 1) < 0.5 / p or (((pos - ph) / p) % 1) > 1 - 0.5 / p)
                if best is None or s > best[0]:
                    best = (s, p, ph)
        res.append(best[1:])
    return res


# ------------------------------------------------------------------ cut-outs --
def _hexset(*hexes):
    return {rgb(h)[:3] for h in hexes}


PAPER = _hexset("#fbf7ee", "#c9cdbf")                     # sheet background + sheet shadow
GROUND = _hexset("#71aa4c", "#8fc35a", "#558c40", "#b5dc74", "#3f6d37",     # grass
                 "#d3ac75", "#e3b97c", "#b48a5b", "#e9cf9f", "#8b6443",     # path + path edge
                 "#3a87b6", "#56acd2", "#93d6ea", "#2c6a93", "#e9fbff",     # water
                 "#5c432e", "#7a5a3d")                                       # water bank


def cut(panel, box, bg):
    """Crop a native panel and clear background reachable from the crop border (4-connected)."""
    im = native(panel).crop(box).convert("RGBA")
    px = im.load()
    w, h = im.size
    seen = set()
    stack = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
    while stack:
        x, y = stack.pop()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h):
            continue
        if px[x, y][:3] not in bg:
            continue
        seen.add((x, y))
        stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    for x, y in seen:
        px[x, y] = (0, 0, 0, 0)
    return trim(quantize(im))


def trim(im):
    bb = im.getbbox()
    return im.crop(bb) if bb else im


# native boxes (left, top, right, bottom) per sprite
SPRITES = {
    "player_down": ("player", (11, 4, 28, 30), PAPER),
    "player_up":   ("player", (33, 4, 50, 30), PAPER),
    "rabbit_sit":  ("rabbit", (5, 3, 25, 21), PAPER),
    "rabbit_hop":  ("rabbit", (31, 6, 54, 21), PAPER),
    "tree_medium": ("props", (8, 20, 54, 78), PAPER),
    "berry_bush":  ("props", (57, 57, 84, 78), PAPER),
    "bush":        ("props", (87, 57, 113, 78), PAPER),
    "rock":        ("props", (115, 59, 140, 77), PAPER),
    "flowers_pink":   ("props", (145, 64, 166, 77), PAPER),
    "flowers_violet": ("props", (171, 63, 194, 77), PAPER),
    "mushrooms":   ("props", (198, 67, 212, 77), PAPER),
    "stump":       ("props", (216, 63, 234, 78), PAPER),
    "lamp":        ("props", (237, 53, 248, 78), PAPER),
    "fence":       ("props", (251, 62, 281, 78), PAPER),
    "tree_large":  ("scene", (12, 1, 64, 66), GROUND),
    "bridge":      ("scene", (154, 129, 186, 180), GROUND),
    "lily_pad":    ("scene", (69, 140, 86, 150), GROUND),
    "cattails":    ("scene", (31, 122, 41, 138), GROUND),
    "rock_small":  ("scene", (134, 170, 150, 185), GROUND),
}
SINGLE = {"tree_large", "bridge", "cottage", "rock_small", "lily_pad"}   # keep one connected shape


def sprite(name):
    key = ("sprite", name)
    if key not in _cache:
        if name == "cottage":
            _cache[key] = _cottage()
        else:
            panel, box, bg = SPRITES[name]
            _cache[key] = cut(panel, box, bg)
        if name in SINGLE:
            _cache[key] = largest_part(_cache[key])
    return _cache[key].copy()


def largest_part(im):
    """Keep only the largest 8-connected opaque shape (drops stray pixels from the cut)."""
    px = im.load()
    w, h = im.size
    seen, best = set(), set()
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and (x, y) not in seen:
                part, stack = set(), [(x, y)]
                while stack:
                    a, b = stack.pop()
                    if (a, b) in part or not (0 <= a < w and 0 <= b < h) or not px[a, b][3]:
                        continue
                    part.add((a, b))
                    stack += [(a + dx, b + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)]
                seen |= part
                if len(part) > len(best):
                    best = part
    for y in range(h):
        for x in range(w):
            if (x, y) not in best:
                px[x, y] = (0, 0, 0, 0)
    return trim(im)


def _cottage():
    """The lamp post and two fence posts overlap the cottage in Concept A. Paint them out
    (plain plaster, footing and ground), then clear the ground around the building."""
    im = native("scene").crop((120, 4, 207, 92)).convert("RGBA")
    px = im.load()
    plaster, foot_hi, foot_lo, grass = rgb("#e8d6b0"), rgb("#a29d9e"), rgb("#77737a"), rgb("#71aa4c")
    for y in range(im.height):
        row = y + 4                                   # scene row
        for x in range(im.width):
            if 61 <= x <= 67 and row >= 77:           # lamp post
                px[x, y] = plaster if row <= 84 else foot_hi if row == 85 else foot_lo if row == 86 else grass
            elif (x < 7 or x > 80) and row >= 80:      # fence posts either side
                px[x, y] = grass
    w, h = im.size
    seen = set()
    stack = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
    while stack:
        x, y = stack.pop()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h) or px[x, y][:3] not in GROUND:
            continue
        seen.add((x, y))
        stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    for x, y in seen:
        px[x, y] = (0, 0, 0, 0)
    return trim(quantize(im))


def scene():
    """The whole Concept A scene, native, mapped onto EverBloom 64."""
    return quantize(native("scene").convert("RGBA"))


def swatches():
    """The 18 swatches of Concept A's palette card, row by row."""
    src = source()
    cols = [2436, 2591, 2746, 2902, 3057, 3212]
    rows = [1309, 1434, 1559]
    return [["#%02x%02x%02x" % src.getpixel((c, r)) for c in cols] for r in rows]


def accuracy(panel):
    """Share of source pixels reproduced by re-enlarging the native grid (sanity check)."""
    (x0, y0, x1, y1), pxx, pyy, phx, phy = GRID[panel]
    nat = native(panel)
    kx0 = int((x0 - phx) // pxx) + 1
    ky0 = int((y0 - phy) // pyy) + 1
    src = source().load()
    ok = tot = 0
    for y in range(y0 + 8, y1 - 8, 3):
        for x in range(x0 + 8, x1 - 8, 3):
            i, j = int((x - phx) // pxx) - kx0, int((y - phy) // pyy) - ky0
            if 0 <= i < nat.width and 0 <= j < nat.height:
                tot += 1
                ok += src[x, y] == nat.getpixel((i, j))
    return ok / tot


if __name__ == "__main__":
    if "--fit" in sys.argv:
        for k, g in FIT_GUESS.items():
            (px_, phx), (py_, phy) = fit(k, g)
            print(f'    "{k}": ({GRID[k][0]}, {px_:.3f}, {py_:.3f}, {phx:.2f}, {phy:.2f}),')
    for k in GRID:
        print(k, native(k).size, f"reproduces {accuracy(k):.1%} of source pixels")
