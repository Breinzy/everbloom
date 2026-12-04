"""EverBloom art toolkit: master palette + tiny pixel-drawing helpers.

All EverBloom style-test art is generated or extracted through this file so that every
sample obeys the same palette and pixel grid. Nothing here is final game art; it exists
to validate the visual language (see EVERBLOOM_ART_BIBLE.md).

The palette is EverBloom 64, measured from Concept A (reference/concept_a.png): every
colour below is a colour Concept A actually uses, after merging near-duplicates.
"""
from PIL import Image, ImageDraw

# --------------------------------------------------------------------------
# EverBloom 64 — master palette (ramps run dark -> light; light from top-left)
# --------------------------------------------------------------------------
RAMPS = [
    ("Ink", [("I0", "#2b2230"), ("I1", "#3b2a2a")]),
    ("Foliage", [("F0", "#1f3f2d"), ("F1", "#3b7547"), ("F2", "#4f9052"), ("F3", "#72b05f"),
                 ("F4", "#a7d67b")]),
    ("Grass", [("G0", "#3f6d37"), ("G1", "#558c40"), ("G2", "#71aa4c"), ("G3", "#8fc35a"),
               ("G4", "#b5dc74")]),
    ("Wood", [("W0", "#4f3324"), ("W1", "#714a31"), ("W2", "#9c6b40"), ("W3", "#c8955a")]),
    ("Weathered wood", [("D0", "#5c432e"), ("D1", "#7a5a3d"), ("D2", "#8b6443")]),
    ("Earth", [("E0", "#b48a5b"), ("E1", "#d3ac75"), ("E2", "#e3b97c"), ("E3", "#e9cf9f")]),
    ("Water", [("A0", "#2c6a93"), ("A1", "#3a87b6"), ("A2", "#56acd2"), ("A3", "#93d6ea"),
               ("A4", "#e9fbff")]),
    ("Slate", [("L0", "#2f5265"), ("L1", "#3f6d82"), ("L2", "#5a8fa3"), ("L3", "#86b8c6")]),
    ("Stone", [("S0", "#4e4b4f"), ("S1", "#77737a"), ("S2", "#a29d9e"), ("S3", "#cdc8c2")]),
    ("Cream", [("N0", "#c8ad85"), ("N1", "#e8d6b0"), ("N2", "#f6e9cf"), ("N3", "#fffdf6")]),
    ("Glow", [("Y0", "#f4a94e"), ("Y1", "#f4cd45"), ("Y2", "#ffd977"), ("Y3", "#fff0a1")]),
    ("Skin", [("K0", "#e0a881"), ("K1", "#f6d0a8")]),
    ("Jacket", [("O0", "#a04b2c"), ("O1", "#cf6a3d"), ("O2", "#e68b5a")]),
    ("Hair", [("H0", "#62351f"), ("H1", "#8a4f2e")]),
    ("Khaki", [("T0", "#b29d68"), ("T1", "#dccb93")]),
    ("Leather", [("U0", "#6a4a36"), ("U1", "#b9824a")]),
    ("Pink", [("P0", "#d9847c"), ("P1", "#efaaa2"), ("P2", "#f08cb0"), ("P3", "#ffd0df")]),
    ("Red", [("R0", "#b8324f"), ("R1", "#d9503f"), ("R2", "#ff7e8f")]),
    ("Violet", [("V0", "#a68be0"), ("V1", "#d9c9ff")]),
]
PAL = {k: v for _, ramp in RAMPS for k, v in ramp}
assert len(PAL) == 64, len(PAL)
assert len(set(PAL.values())) == 64

# Concept A colours that were merged into a neighbour (source hex -> palette key).
MERGED = {
    "#2c5a3a": "F0", "#2e5b37": "F1", "#6e8f4a": "G1", "#8f6b4b": "D2", "#6b503b": "U0",
    "#4a3428": "W0", "#4c3729": "W0", "#c19c6f": "N0", "#e4c9a0": "E3", "#f4e7c9": "N2",
    "#f7ecd3": "N2", "#f1e6bd": "N2", "#ffffff": "N3", "#dfe6f0": "A4", "#f3b6a6": "P1",
    "#f2998a": "P1", "#a9533f": "O0", "#f2a13c": "Y0", "#f0c95a": "Y1", "#82552f": "H1",
}


def rgb(name_or_hex, a=255):
    h = PAL.get(name_or_hex, name_or_hex).lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


_RGB = {k: rgb(k)[:3] for k in PAL}
KEY_OF = {v: k for k, v in _RGB.items()}


def nearest(c):
    """Palette key for an RGB colour: exact match, documented merge, else nearest (redmean)."""
    c = tuple(c[:3])
    if c in KEY_OF:
        return KEY_OF[c]
    hx = "#%02x%02x%02x" % c
    if hx in MERGED:
        return MERGED[hx]

    def dist(k):
        r1, g1, b1 = c
        r2, g2, b2 = _RGB[k]
        rm = (r1 + r2) / 2
        return (2 + rm / 256) * (r1 - r2) ** 2 + 4 * (g1 - g2) ** 2 + (2 + (255 - rm) / 256) * (b1 - b2) ** 2
    return min(_RGB, key=dist)


def quantize(im):
    """Map every opaque pixel onto EverBloom 64 (alpha is kept binary)."""
    im = im.convert("RGBA")
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    src, dst = im.load(), out.load()
    for y in range(im.height):
        for x in range(im.width):
            p = src[x, y]
            if p[3] >= 128:
                dst[x, y] = rgb(nearest(p))
    return out


def grid(rows, keys, check=True):
    """rows: list of equal-length strings; keys: char -> palette name ('.' = clear)."""
    w = len(rows[0])
    if check:
        for i, r in enumerate(rows):
            assert len(r) == w, f"row {i} has {len(r)} != {w}: {r!r}"
    im = Image.new("RGBA", (w, len(rows)), (0, 0, 0, 0))
    px = im.load()
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in (".", " "):
                continue
            px[x, y] = rgb(keys[c]) if c in keys else rgb(c)
    return im


def to_grid(im, keys):
    """Inverse of grid(): image -> rows of chars, using keys (char -> palette name)."""
    inv = {rgb(v)[:3]: k for k, v in keys.items()}
    px = im.load()
    rows = []
    for y in range(im.height):
        r = ""
        for x in range(im.width):
            p = px[x, y]
            r += "." if p[3] == 0 else inv[p[:3]]
        rows.append(r)
    return rows


def mirror(im):
    return im.transpose(Image.FLIP_LEFT_RIGHT)


def zoom(im, z):
    return im.resize((im.width * z, im.height * z), Image.NEAREST)


def outline(im, color="I1", diagonal=False):
    """Add a 1px outline around opaque pixels (grows canvas by 1px each side)."""
    w, h = im.size
    out = Image.new("RGBA", (w + 2, h + 2), (0, 0, 0, 0))
    out.paste(im, (1, 1))
    src = out.copy().load()
    px = out.load()
    c = rgb(color)
    nb = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    if diagonal:
        nb += [(1, 1), (1, -1), (-1, 1), (-1, -1)]
    for y in range(h + 2):
        for x in range(w + 2):
            if src[x, y][3]:
                continue
            for dx, dy in nb:
                nx, ny = x + dx, y + dy
                if 0 <= nx < w + 2 and 0 <= ny < h + 2 and src[nx, ny][3]:
                    px[x, y] = c
                    break
    return out


# --------------------------------------------------------------------------
# Shadows: opaque, never translucent black. A shadow re-colours whatever ground
# it falls on with that ground's shadow tone (Concept A: every grass tone -> G1,
# every path tone -> E0). Sprites never contain their own shadow.
# --------------------------------------------------------------------------
SHADOW_OF = {
    "G2": "G1", "G3": "G1", "G4": "G1", "G1": "G1", "G0": "G0",
    "E1": "E0", "E2": "E0", "E3": "E0", "E0": "E0", "D2": "D1",
    "W1": "W0", "W2": "W1", "W3": "W2", "W0": "W0",          # tilled soil / boards
    "A1": "A0", "A2": "A1", "A3": "A2", "A4": "A2", "A0": "A0",
    "N1": "N0", "N2": "N0", "N3": "N1",                       # pale paper (sheets)
}
_SHADOW_RGB = {rgb(k)[:3]: rgb(v) for k, v in SHADOW_OF.items()}


def ellipse_mask(w, h):
    """Pixel-stepped ellipse as a set of (x, y) offsets inside a w x h box."""
    pts = set()
    for y in range(h):
        for x in range(w):
            nx = (x + 0.5 - w / 2) / (w / 2)
            ny = (y + 0.5 - h / 2) / (h / 2)
            if nx * nx + ny * ny <= 1.0:
                pts.add((x, y))
    return pts


def cast_shadow(dst, x, y, w, h):
    """Re-colour the ground under an ellipse whose top-left is (x, y)."""
    px = dst.load()
    for dx, dy in ellipse_mask(w, h):
        X, Y = int(x) + dx, int(y) + dy
        if 0 <= X < dst.width and 0 <= Y < dst.height:
            c = px[X, Y][:3]
            if c in _SHADOW_RGB:
                px[X, Y] = _SHADOW_RGB[c]


def place(dst, sprite, x, y, shadow=None):
    """Paste a sprite with its feet/base at (x, y + h). shadow = (w, h, dx, dy) relative to the
    sprite's bottom-centre; drawn first, onto the ground only."""
    if shadow:
        sw, sh, sx, sy = shadow
        cx = x + sprite.width // 2 + sx
        by = y + sprite.height + sy
        cast_shadow(dst, cx - sw // 2, by - sh // 2 - 1, sw, sh)
    dst.alpha_composite(sprite, (int(x), int(y)))


def paste(dst, src, x, y):
    dst.alpha_composite(src, (int(x), int(y)))


def count_colors(im):
    return len({p[:3] for p in im.get_flattened_data() if p[3] == 255}) if hasattr(im, "get_flattened_data") \
        else len({p[:3] for p in im.getdata() if p[3] == 255})
