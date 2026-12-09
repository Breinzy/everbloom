"""Procedural painting for scenery: soft round "puff" shapes (tree canopies,
bushes) lit from the top left, with a darker hue outline instead of black so
the world sits behind the black-outlined characters.
"""
import math
import random

from PIL import Image


def rgba(c, a=255):
    return tuple(c[:3]) + (a,)


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def puffs(circles, ramp, outline, seed=1, ticks=0.05):
    """circles: [(cx, cy, r)], later ones drawn in front. ramp: 4 colours,
    highlight, base, shadow, deep shadow. Clean bands per puff (a lit crescent
    top left, a shadow crescent bottom right), a cast shadow where a puff
    tucks under the one in front, and a sprinkle of 2-pixel leaf ticks.
    Returns (RGBA image, (x0, y0) offset of its top left)."""
    rnd = random.Random(seed)
    x0 = int(min(cx - r for cx, cy, r in circles)) - 1
    y0 = int(min(cy - r for cx, cy, r in circles)) - 1
    x1 = int(max(cx + r for cx, cy, r in circles)) + 2
    y1 = int(max(cy + r for cx, cy, r in circles)) + 2
    W, H = x1 - x0, y1 - y0
    owner = {}
    for i, (cx, cy, r) in enumerate(circles):
        for y in range(H):
            for x in range(W):
                px, py = x + x0 + 0.5, y + y0 + 0.5
                if (px - cx) ** 2 + (py - cy) ** 2 <= r * r:
                    owner[(x, y)] = i
    band = {}
    for (x, y), i in owner.items():
        cx, cy, r = circles[i]
        dx, dy = (x + x0 + 0.5 - cx) / r, (y + y0 + 0.5 - cy) / r
        # lit crescent: inside a circle shifted down-right, the rest is lit
        sx, sy = dx - 0.28, dy - 0.32
        if sx * sx + sy * sy > 0.62 and dx + dy < 0.1:
            b = 0
        else:
            b = 1
            hx, hy = dx + 0.22, dy + 0.30
            if hx * hx + hy * hy > 0.92 and dx + dy > 0.2:
                b = 2
        band[(x, y)] = b
    for (x, y), i in owner.items():                 # cast shadow under front puffs
        for k in (1, 2):
            j = owner.get((x, y + k))
            if j is not None and j > i:
                band[(x, y)] = 3 if k == 1 else max(band[(x, y)], 2)
    for (x, y), b in list(band.items()):            # leaf ticks
        if b in (1, 2) and rnd.random() < ticks:
            for tx, ty in ((x, y), (x + 1, y - 1)):
                if band.get((tx, ty)) in (1, 2):
                    band[(tx, ty)] = band[(tx, ty)] + 1 if rnd.random() < .6 else band[(tx, ty)] - 1
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for (x, y), b in band.items():
        img.putpixel((x, y), rgba(ramp[b]))
    for (x, y) in owner:
        if any((x + dx, y + dy) not in owner for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            img.putpixel((x, y), rgba(outline))
    return img, (x0, y0)


def shade(img, box, k=(0.78, 0.8, 0.86)):
    """Darkens pixels in an ellipse box (x0, y0, x1, y1): ground shadows."""
    x0, y0, x1, y1 = box
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    for y in range(int(y0), int(y1) + 1):
        for x in range(int(x0), int(x1) + 1):
            if 0 <= x < img.width and 0 <= y < img.height:
                if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1:
                    r, g, b, a = img.getpixel((x, y))
                    img.putpixel((x, y), (int(r * k[0]), int(g * k[1]), int(b * k[2]), a))
