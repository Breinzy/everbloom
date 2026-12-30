"""Little pictures for the things she's working towards (game/zone/projects.js): Bram's old map, in three
torn pieces and all in one, a handful of fluff for Pearl, and the old glasshouse on its way back.

    python3 -m world.projects            the icons (then world.iconsheet)
    python3 -m world.projects --look OUT
"""
import json
import math
import os
import random
import sys

from PIL import Image

from pixel import zoom

HERE = os.path.dirname(os.path.abspath(__file__))
ZONE = os.path.join(HERE, "..", "..", "..", "game", "zone")
W, H = 46, 34
OUT = (96, 62, 62)
PAPER = [(255, 244, 212), (246, 226, 182), (228, 200, 152), (204, 168, 124)]
SEA, SEA2 = (170, 214, 214), (128, 186, 196)
LAND = [(196, 222, 140), (156, 196, 112), (112, 156, 92)]
SAND = (250, 228, 170)
BROWN, RED = (150, 100, 76), (220, 72, 84)


def sheet():
    """all of it: {(x, y): colour}, no outline yet"""
    r, p = random.Random(3), {}
    for y in range(1, H - 1):
        l, e = 1 + (1 if r.random() < .3 else 0), W - 2 - (1 if r.random() < .3 else 0)
        for x in range(l, e + 1):
            edge = min(x - l, e - x, y - 1, H - 2 - y)
            p[(x, y)] = PAPER[2] if edge < 1 else PAPER[1] if edge < 2 or (x * 7 + y * 11) % 23 == 0 else PAPER[0]
    for y in range(4, H - 4):                                                # the sea, washed on, with a ripple or two
        for x in range(4, W - 4):
            if ((x - 23) / 19.5) ** 2 + ((y - 17) / 12.5) ** 2 < 1:
                p[(x, y)] = SEA2 if y % 5 == 0 and (x + y * 3) % 9 < 3 else SEA
    for y in range(H):                                                       # the island
        for x in range(W):
            d = ((x - 24) / 11) ** 2 + ((y - 17) / 7.5) ** 2 + math.sin(x * .9) * .08 + math.cos(y * 1.3) * .08
            if d < 1.12:
                p[(x, y)] = SAND if d > .82 else LAND[0] if y < 15 and x < 26 else LAND[1]
    for x, y in ((29, 14), (30, 13), (31, 13), (32, 14), (28, 15), (33, 15)):   # a hill
        p[(x, y)] = LAND[2]
    for y in range(11, 18):                                                  # a palm
        p[(19 + (y > 14), y)] = BROWN
    for x, y in ((18, 10), (17, 11), (16, 12), (20, 10), (21, 11), (22, 12), (19, 9), (17, 9), (21, 9)):
        p[(x, y)] = LAND[2]
    for i, (x, y) in enumerate(((5, 28), (7, 27), (9, 26), (11, 25), (13, 24), (15, 23), (17, 22), (19, 21))):   # the way there
        if i % 2 == 0:
            p[(x, y)] = p[(x + 1, y)] = RED
    for i in range(-2, 3):                                                   # and where
        p[(25 + i, 19 + i)] = p[(25 - i, 19 + i)] = RED
    for x, y in ((38, 6), (38, 7), (38, 8), (38, 9), (37, 7), (39, 7), (36, 8), (40, 8), (38, 5)):              # north
        p[(x, y)] = BROWN
    return p


def tears():
    r = random.Random(9)
    a, b = [], []
    for i in range(H):
        a.append(round(15 + 2.6 * math.sin(i * .42) + r.choice((-1, 0, 0, 1)))); b.append(round(31 + 2.4 * math.cos(i * .37 + 1) + r.choice((-1, 0, 0, 1))))
    return a, b


def inked(p):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for (x, y), c in p.items():
        im.putpixel((x, y), c + (255,))
    for (x, y) in p:
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + a, y + b)
            if q not in p and 0 <= q[0] < W and 0 <= q[1] < H:
                im.putpixel(q, OUT + (255,))
    return im


def pictures():
    p, (a, b) = sheet(), tears()
    part = lambda x, y: 0 if x < a[y] else 1 if x < b[y] else 2
    out = {"oldmap": inked(p)}
    for i in range(3):
        out[f"oldmap{i}"] = inked({k: c for k, c in p.items() if part(*k) == i})
    f = Image.new("RGBA", (26, 22), (0, 0, 0, 0))                             # the fluff: a cloud of it, all curls
    C = [(255, 252, 244), (250, 236, 218), (232, 206, 182), (204, 168, 148), (120, 84, 84)]
    lumps = [(6, 13, 4.2), (9.5, 7.5, 4.6), (15.5, 6.5, 4.8), (20, 12, 4.2), (17, 16, 4.2), (11, 16.5, 4.4), (13, 11, 5)]
    fur = {(x, y): min((((x - cx) ** 2 + (y - cy) ** 2) / r ** 2, i) for i, (cx, cy, r) in enumerate(lumps)) for y in range(22) for x in range(26)}
    for (x, y), (d, i) in fur.items():
        if d <= 1:
            cx, cy, r = lumps[i]
            t = ((x - cx) + (y - cy) * 1.3) / r
            f.putpixel((x, y), (C[0] if t < -.1 else C[1] if t < .8 else C[2]) + (255,))
            if .62 < d <= 1 and t > .5 or any(fur.get((x + a, y + b), (9, i))[1] != i and fur.get((x + a, y + b), (9, i))[0] <= 1 and t > 0 for a, b in ((1, 0), (0, 1))):
                f.putpixel((x, y), C[2] + (255,))
    for cx, cy, r in lumps:                                                  # a curl in each
        for a in range(5):
            q = (round(cx + math.cos(a * .9 + 2.4) * 1.7), round(cy + math.sin(a * .9 + 2.4) * 1.7))
            if f.getpixel(q)[3]:
                f.putpixel(q, C[3 if a in (1, 2) else 2] + (255,))
    base = f.copy()
    for y in range(22):
        for x in range(26):
            if base.getpixel((x, y))[3] == 0 and any(0 <= x + a < 26 and 0 <= y + b < 22 and base.getpixel((x + a, y + b))[3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                f.putpixel((x, y), C[4] + (255,))
    out["fluff"] = f
    from world.glasshouse import outside
    for i in range(4):                                                       # the glasshouse, as far as she's got with it
        out[f"glasshouse{i}"] = outside(mended=i)
    return out


def main():
    P = pictures()
    if "--look" in sys.argv:
        s = Image.new("RGB", (5 * 46 * 6 + 60, 34 * 6 + 20), (236, 226, 206))
        for i, im in enumerate(P.values()):
            z = zoom(im, 6); s.paste(z, (10 + i * (46 * 6 + 8), 10), z)
        s.save(sys.argv[sys.argv.index("--look") + 1]); return
    d = os.path.join(ZONE, "icons"); sizes = json.load(open(os.path.join(d, "sizes.json")))
    for n, im in P.items():
        k = 2 if im.width > 60 else 4
        zoom(im, k).save(os.path.join(d, n + ".png")); sizes[n] = [im.width * k, im.height * k]
    json.dump(sizes, open(os.path.join(d, "sizes.json"), "w"), separators=(",", ":"))


if __name__ == "__main__":
    main()
