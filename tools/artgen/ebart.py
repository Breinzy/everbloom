"""EverBloom art toolkit: master palette + tiny pixel-drawing helpers.

All EverBloom style-test art is generated from this file so that every
sample obeys the same palette and pixel grid. Nothing here is final game
art; it exists to validate the visual language (see EVERBLOOM_ART_BIBLE.md).
"""
from PIL import Image, ImageDraw

# --------------------------------------------------------------------------
# EverBloom 48 — master palette (ramps run dark -> light; light from top-left)
# --------------------------------------------------------------------------
RAMPS = [
    ("Ink", [("INK", "#2a1d33")]),
    ("Leaf & grass", [("G0", "#243c5a"), ("G1", "#2b6468"), ("G2", "#34905e"),
                      ("G3", "#5bb455"), ("G4", "#8cd35f"), ("G5", "#c8ec7e")]),
    ("Earth & wood", [("B0", "#3d2433"), ("B1", "#6b3a3a"), ("B2", "#a2583d"),
                      ("B3", "#d0864f"), ("B4", "#ebb874"), ("B5", "#f8e1a8")]),
    ("Stone", [("S0", "#3c3950"), ("S1", "#66637c"), ("S2", "#9b98aa"), ("S3", "#d0cdd6")]),
    ("Water", [("A0", "#2b4a88"), ("A1", "#3a7fc2"), ("A2", "#5db8e4"), ("A3", "#b6eef6")]),
    ("Teal", [("M0", "#3aa58d")]),
    ("Roof red", [("R0", "#5a2440"), ("R1", "#9d3a4b"), ("R2", "#d8584b"), ("R3", "#f4966c")]),
    ("Orange", [("O0", "#e2702f"), ("O1", "#f9a14f")]),
    ("Gold", [("Y0", "#c27929"), ("Y1", "#f2b43c"), ("Y2", "#fde68c")]),
    ("Blossom", [("P0", "#b44d7c"), ("P1", "#ec88a8"), ("P2", "#fcc8d2")]),
    ("Violet", [("V0", "#45386f"), ("V1", "#7a63c2"), ("V2", "#b39df0")]),
    ("Cloth blue", [("C0", "#2c3a74"), ("C1", "#4467bb"), ("C2", "#7ba3e8")]),
    ("Skin", [("K6", "#4f2e2b"), ("K5", "#7c4435"), ("K4", "#b06450"),
              ("K3", "#dd916f"), ("K2", "#f5c19b"), ("K1", "#fde4cd")]),
    ("Cream", [("N1", "#ecdcc4"), ("N0", "#fffaee")]),
]
PAL = {k: v for _, ramp in RAMPS for k, v in ramp}
assert len(PAL) == 48, len(PAL)


def rgb(name_or_hex, a=255):
    h = PAL.get(name_or_hex, name_or_hex).lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


SHADOW = rgb("INK", 80)  # drop shadow: ink @ ~30% — the only translucent colour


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


def mirror(im):
    return im.transpose(Image.FLIP_LEFT_RIGHT)


def zoom(im, z):
    return im.resize((im.width * z, im.height * z), Image.NEAREST)


def outline(im, color="INK", diagonal=False):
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


def shadow_ellipse(w, h):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(im).ellipse((0, 0, w - 1, h - 1), fill=SHADOW)
    return im


def paste(dst, src, x, y):
    dst.alpha_composite(src, (int(x), int(y)))


def count_colors(im):
    return len({p[:3] for p in im.getdata() if p[3] == 255})
