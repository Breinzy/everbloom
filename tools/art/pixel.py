"""Pixel-art helpers: keyed character grids, layering, recolouring, export.

Sprites are drawn as grids of single-character colour *keys* ('.' = empty).
Keys map to colours through a palette, so the same drawing can be recoloured
for character customisation (skin, hair, eyes, outfit...).
"""
from PIL import Image


class Canvas:
    """A grid of keys that parts are stamped onto."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.g = [["."] * w for _ in range(h)]

    def stamp(self, rows, x0, y0, flip=False):
        for dy, row in enumerate(rows):
            if flip:
                row = row[::-1]
            for dx, ch in enumerate(row):
                if ch == ".":
                    continue
                x, y = x0 + dx, y0 + dy
                if 0 <= x < self.w and 0 <= y < self.h:
                    self.g[y][x] = ch
        return self

    def put(self, pts, ch):
        for x, y in pts:
            if 0 <= x < self.w and 0 <= y < self.h:
                self.g[y][x] = ch
        return self

    def rows(self):
        return ["".join(r) for r in self.g]


def check(rows, name="part"):
    w = len(rows[0])
    for i, r in enumerate(rows):
        assert len(r) == w, f"{name}: row {i} is {len(r)} wide, expected {w}: {r!r}"
    return rows


def render(rows, palette, missing=(255, 0, 255)):
    w, h = len(rows[0]), len(rows)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != ".":
                c = palette.get(ch, missing)
                img.putpixel((x, y), tuple(c) + (255,))
    return img


def zoom(img, scale, bg=None):
    big = img.resize((img.width * scale, img.height * scale), Image.NEAREST)
    if bg is None:
        return big
    out = Image.new("RGBA", big.size, tuple(bg) + (255,))
    out.alpha_composite(big)
    return out


def strip(images, gap=8, bg=(250, 244, 236)):
    W = sum(i.width for i in images) + gap * (len(images) - 1)
    H = max(i.height for i in images)
    s = Image.new("RGBA", (W, H), tuple(bg) + (255,))
    x = 0
    for im in images:
        s.alpha_composite(im, (x, H - im.height))
        x += im.width + gap
    return s


def _line(p0, p1):
    (x0, y0), (x1, y1) = p0, p1
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    return [(round(x0 + (x1 - x0) * t / n), round(y0 + (y1 - y0) * t / n)) for t in range(n + 1)]


def limb(canvas, joints, widths, key, shade=None, shade_side=1):
    """Draws a thick limb through `joints` (list of (x, y)); widths[i] is the
    thickness of segment i. Pixels on the `shade_side` edge (+1 = right,
    -1 = left) get the `shade` key. Returns the set of pixels drawn."""
    drawn = set()
    for (p0, p1), w in zip(zip(joints, joints[1:]), widths):
        lo = -(w // 2) if shade_side > 0 else -((w - 1) // 2)
        for x, y in _line(p0, p1):
            for dx in range(lo, lo + w):
                drawn.add((x + dx, y))
    for x, y in drawn:
        if 0 <= x < canvas.w and 0 <= y < canvas.h:
            canvas.g[y][x] = key
    if shade:
        for x, y in drawn:
            if (x + shade_side, y) not in drawn and 0 <= x < canvas.w and 0 <= y < canvas.h:
                canvas.g[y][x] = shade
    return drawn
