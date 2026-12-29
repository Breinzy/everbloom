"""What the four games on Coconut Island are played in (game/zone/wild/islegames.png + .json, and
the golden shell in game/zone/icons):

    vines.js    the jungle behind, the leaves overhead, two big trees with somewhere to stand,
                what the vines are tied on with, a leaf that bounces, bananas, the rest of the family
    raft.js     a barn door, rocks, a log, a crate, a dolphin
    dance.js    the sun going down, three drums, a flower for each of them
    hatch.js    the beach from above, crabs, and everything that's in the way

    python3 -m world.islegames [--look out.png]        (from tools/art; then ink.py)
"""
import json
import math
import os
import random
import sys

from PIL import Image

from pixel import render, zoom
from world import islanders as IL, shore as SH
from world.coconut import JLEAF, JLEAF2, JOUT, ROCK
from world.paint import mix, puffs, rgba
from world.town import Sprite

BARK = [(196, 146, 100), (166, 114, 82), (132, 86, 70), (98, 62, 58)]
BOUT = (58, 36, 46)
WOOD = [(226, 178, 122), (204, 150, 100), (170, 116, 80), (128, 82, 64)]
WOUT = (74, 44, 50)


def ell(cx, cy, rx, ry, a=0.0):
    ca, sa = math.cos(a), math.sin(a)

    def inside(x, y):
        dx, dy = x + .5 - cx, y + .5 - cy
        return ((dx * ca + dy * sa) / rx) ** 2 + ((-dx * sa + dy * ca) / ry) ** 2 <= 1
    return inside


# ------------------------------------------------------------------ the vines
def far(W=192, H=170):
    """The jungle a long way back: pale, and paler the further it goes. It meets itself at the sides."""
    im = Image.new("RGBA", (W, H))
    p = im.load()
    w = 2 * math.pi / W
    hills = [((174, 222, 196), 52, (9, 1, .4), (5, 3, 2.0), (2, 11, 0)), ((138, 204, 170), 78, (10, 2, 1.2), (5, 5, .3), (2.4, 13, 1)), ((98, 176, 144), 106, (8, 1, 3.0), (6, 4, 1.4), (2.6, 17, 2))]
    for x in range(W):
        for y in range(H):
            c = mix((206, 240, 236), (232, 248, 214), min(1, max(0, (y // 6 * 6) / 84)))
            p[x, y] = rgba(c)
        for i, (c, y0, *waves) in enumerate(hills):
            top = y0 - sum(a * math.sin(w * k * x + f) for a, k, f in waves)
            for y in range(max(0, int(top)), H):
                d = y - top
                cc = mix(c, (255, 255, 235), .32) if d < 2 else mix(c, (40, 110, 100), .07) if math.sin(w * 9 * x + y * .5 + i) + math.sin(w * 23 * x - y * .31) > 1.5 else c
                p[x, y] = rgba(mix(cc, (214, 240, 214), max(0, .34 - d / 90) * (1 - i * .3)))
    for x0, wide, y0, y1 in ((58, 7, 60, 112), (150, 4, 46, 86)):                    # a couple of falls, too far off to hear
        for y in range(y0, y1):
            k = min(1, (y1 - y) / 16)
            for x in range(x0, x0 + wide + (y - y0) // 24):
                p[x % W, y] = rgba(mix(p[x % W, y][:3], (250, 255, 250) if (x * 3 + y // 5) % 4 else (204, 238, 236), k))
    for i, (x0, y0) in enumerate(((22, 84), (104, 92), (134, 74), (176, 98), (78, 104))):       # palms, stood up out of it
        c = mix((98, 176, 144), (60, 140, 120), .25)
        for y in range(y0, y0 + 40):
            for d in (0, 1):
                p[(x0 + d + round(2 * math.sin(y / 14 + i))) % W, min(H - 1, y)] = rgba(c)
        for a in (-2.9, -2.35, -1.95, -1.2, -.8, -.25):
            for t in range(14):
                x, y = x0 + 1 + math.cos(a) * t, y0 + math.sin(a) * t * .9 + (t / 4.4) ** 2 * .9
                for dy in range(2 if 2 < t < 10 else 1):
                    p[int(x) % W, min(H - 1, max(0, int(y) + dy))] = rgba(c)
    return im


def tiled(W, circles, ramp, out, seed, H=None, top=0):
    """puffs that carry on round the other side"""
    im, (x0, y0) = puffs([(x + d, y, r) for d in (-W, 0, W) for x, y, r in circles], ramp, out, seed=seed)
    H = H or im.height
    t = Image.new("RGBA", (W, H))
    t.paste(im.crop((-x0, top - y0, -x0 + W, top - y0 + H)), (0, 0))
    return t


def leaves_over(W=144):
    """What's overhead: the undersides of a great many leaves."""
    rnd = random.Random(5)
    c = [(x + rnd.randrange(-3, 4), 2 + rnd.randrange(0, 7), 11 + rnd.randrange(0, 4)) for x in range(0, W, 9)]
    c += [(x + rnd.randrange(-4, 5), 15 + rnd.randrange(0, 9), 7 + rnd.randrange(0, 3)) for x in range(4, W, 15)]
    return tiled(W, c, JLEAF, JOUT, 4, H=40)


def ferns(W=144):
    """Along the bank, at the back of the water."""
    rnd = random.Random(8)
    c = [(x + rnd.randrange(-3, 4), 14 + rnd.randrange(0, 5), 8 + rnd.randrange(0, 4)) for x in range(0, W, 10)]
    im = tiled(W, c, JLEAF2, JOUT, 9, H=24)
    p = im.load()
    for i in range(16):
        x, y = rnd.randrange(W), rnd.randrange(9, 20)
        if p[x, y][3]:
            for dx, dy, col in ((0, 0, (255, 150, 186)), (1, 0, (255, 206, 222)), (0, 1, (232, 92, 140)), (1, 1, (255, 226, 110))):
                p[(x + dx) % W, y + dy] = rgba(col if i % 3 else mix(col, (255, 250, 230), .6))
    return im


def big_tree(lean):
    """A trunk as wide as a shed, and a bough to stand on, with somebody's planks across it."""
    s = Sprite(74, 262)
    trunk = lambda x, y: abs(x + .5 - (27 + 2.2 * math.sin(y / 31))) < 15 + 3 * math.sin(y / 23 + 1) + max(0, y - 228) * .5
    s.part(trunk, lambda x, y: BARK[0] if (x + int(3 * math.sin(y / 17))) % 13 < 2 and x < 28 else BARK[3] if (x + int(3 * math.sin(y / 17))) % 13 == 7 else BARK[1] if x < 27 else BARK[2], BOUT)
    s.part(lambda x, y: 150 <= y + .5 - abs(x - 38) * -.02 and y < 162 - max(0, x - 40) * .16 and 24 < x < 72, lambda x, y: BARK[1] if y < 154 else BARK[2] if (x + y) % 7 else BARK[3], BOUT)
    for i in range(7):
        s.box(20 + i * 7, 145, 27 + i * 7, 150, lambda x, y: WOOD[0] if y < 147 else WOOD[1] if (x * 5 + y) % 9 else WOOD[2], WOUT)
    for y0, d in ((86, 1), (196, 1), (230, -1)):                                      # rope round it, and moss
        for x in range(74):
            for y in range(y0, y0 + 5):
                if s.get(x, y)[3] and trunk(x, y):
                    s.put(x, y, (238, 208, 150) if (x + y * d) % 4 < 2 else (196, 152, 100))
    for x in range(8, 48):
        for y in range(108 + (x * 7) % 5, 120 + (x * 11) % 9):
            if s.get(x, y)[3] and trunk(x, y) and x < 24:
                s.put(x, y, JLEAF2[1] if (x + y) % 3 else JLEAF2[2])
    img = s.img
    for i, (x, y, k) in enumerate(((2, 48, 1), (4, 162, 1), (34, 158, 0))):
        t, _ = puffs([(12, 9, 8), (23, 8, 7), (17, 5, 6), (6, 11, 5)], JLEAF if k else JLEAF2, JOUT, seed=20 + i)
        img.alpha_composite(t.crop((0, 0, min(t.width, 74 - x), t.height)), (x, y))
    return img.transpose(Image.FLIP_LEFT_RIGHT) if lean < 0 else img


def knot():
    """Where a vine's hanging from: a clump of leaves, and a flower."""
    t, _ = puffs([(6, 6, 5), (13, 6, 6), (20, 6, 5), (13, 10, 4)], JLEAF2, JOUT, seed=3)
    im = Image.new("RGBA", (26, 17))
    im.alpha_composite(t, (0, 0))
    for dx, dy, c in ((0, 0, (255, 150, 186)), (2, 0, (255, 150, 186)), (1, -1, (255, 196, 214)), (1, 1, (232, 92, 140)), (1, 0, (255, 226, 110))):
        im.putpixel((8 + dx, 8 + dy), rgba(c))
    return im


def pad(dip=0):
    """A leaf the size of a bed, on a springy stalk."""
    s = Sprite(48, 30)
    s.part(lambda x, y: abs(x + .5 - 24 - 2 * math.sin(y / 6)) < 2.4 and y > 9 + dip, lambda x, y: JLEAF2[1] if x < 24 else JLEAF2[3], JOUT)
    c = 7 + dip
    leaf = lambda x, y: ((x + .5 - 24) / 23) ** 2 + ((y + .5 - c - ((x - 24) / 23) ** 2 * -dip * .9) / 6.4) ** 2 <= 1
    s.part(leaf, lambda x, y: JLEAF2[0] if y < c - 1 else JLEAF2[1] if (x + 40) % 8 or y < c else JLEAF2[2], JOUT)
    for x in range(4, 45):
        s.put(x, int(c - ((x - 24) / 23) ** 2 * dip * .9), JLEAF2[2])
    return s.img


BPAL = {"k": (110, 70, 44), "B": (150, 104, 60), "Y": (255, 224, 92), "y": (255, 244, 170)}
GPAL = {"k": (156, 74, 34), "B": (206, 120, 40), "Y": (255, 206, 60), "y": (255, 252, 226)}


def bunch(P=BPAL, mid=(240, 190, 70)):
    s = Sprite(17, 16)
    for i, (x, y, a) in enumerate(((4, 8, .5), (12, 8, -.5), (6, 9, .2), (10, 9, -.2), (8, 9, 0))):
        s.part(ell(x + .5, y, 2.5, 5.6, a), lambda X, Y, x=x: P["y"] if X <= x - 1 else P["Y"] if X <= x + 1 else mid, P["k"])
    s.box(7, 0, 10, 4, lambda x, y: P["B"], P["k"])
    return s.img


MATE = {**IL.MONKEY_PAL, "F": (118, 84, 86), "f": (88, 60, 70), "h": (150, 112, 108)}
KID = {**IL.MONKEY_PAL, "F": (190, 128, 76), "f": (150, 94, 60), "h": (224, 168, 106)}


# ------------------------------------------------------------------ the raft
def door():
    """Somebody's barn door, flat on its back in the sea."""
    s = Sprite(48, 23)
    s.part(lambda x, y: 3 <= y <= 21 and 1 + (21 - y) * .16 <= x <= 46 - (21 - y) * .16, lambda x, y: (104, 66, 60), WOUT)
    top = lambda x, y: 0 <= y <= 17 and 1 + (17 - y) * .2 <= x <= 46 - (17 - y) * .2
    red = [(236, 108, 92), (212, 82, 80), (176, 62, 72)]
    s.part(top, lambda x, y: red[2] if (x - 2) % 9 == 0 else red[0] if (x - 2) % 9 < 3 else red[1], (92, 40, 54))
    for y0, y1 in ((2, 4), (13, 15)):
        s.part(lambda x, y: y0 <= y <= y1 and 4 <= x <= 43, lambda x, y: (252, 240, 222), (150, 96, 92))
    for y in range(5, 13):
        for d in range(-3, 4):
            s.put(round(8 + (12.6 - y) * 4.2) + d, y, (150, 96, 92) if abs(d) == 3 else (252, 240, 222))
    for x, y in ((6, 3), (41, 3), (6, 14), (41, 14)):
        s.put(x, y, (120, 96, 110))
    s.part(ell(39, 9, 2.6, 2), lambda x, y: (255, 220, 120), (120, 80, 50))
    return s.img


def rock(w, h, seed, moss=True):
    rnd = random.Random(seed)
    a = [rnd.uniform(-.7, .7) for _ in range(5)]
    s = Sprite(w, h)
    cx, half = w / 2, w / 2 - 1

    def edge(x):
        u = (x + .5 - cx) / half
        if abs(u) >= 1:
            return h
        return 1.5 + (h - 6) * (abs(u) ** 2.6) * .92 + a[0] * math.sin(u * 5 + a[1] * 4) * h * .05 + a[2] * 2 * math.sin(u * 11)
    body = lambda x, y: edge(x) <= y <= h - 2 - 2.6 * abs((x + .5 - cx) / half) ** 2
    s.part(body, lambda x, y: ROCK[3] if y > h - 6 else ROCK[0] if (y - edge(x)) < h * .28 and x < cx + 2 else ROCK[2] if x > cx + half * .36 else ROCK[1], ROCK[4])
    for i in range(int(w * .4)):                                                      # cracks and barnacles
        x, y = rnd.randrange(3, w - 3), rnd.randrange(h // 3, h - 5)
        if body(x, y) and body(x + 1, y + 1):
            s.put(x, y, ROCK[3]); s.put(x + 1, y + (i % 2), ROCK[3])
    if moss:
        for x in range(w):
            for y in range(h):
                if body(x, y) and 0 < y - edge(x) < 2 + (x * 7) % 4 and x < cx + half * .5:
                    s.put(x, y, JLEAF2[1] if y - edge(x) < 2 else JLEAF2[2])
    return s.img


def log():
    s = Sprite(46, 14)
    s.part(lambda x, y: 2 <= y <= 12 and 2 <= x <= 43 and (x > 5 or abs(y - 7) < 5), lambda x, y: BARK[0] if y < 5 else BARK[1] if (y + x // 7) % 4 else BARK[2] if y < 9 else BARK[3], BOUT)
    s.part(ell(40, 7, 4.4, 5.4), lambda x, y: WOOD[0] if ell(40, 7, 1.6, 2.2)(x, y) or not ell(40, 7, 2.8, 3.6)(x, y) else WOOD[2], BOUT)
    s.part(lambda x, y: 0 <= y <= 4 and 14 <= x <= 17, lambda x, y: BARK[1], BOUT)
    for x in range(20, 34):
        s.put(x, 3 + (x % 3 == 0), JLEAF2[1])
    return s.img


def crate():
    s = Sprite(21, 20)
    for i, (x, y, c) in enumerate(((6, 5, (255, 178, 74)), (14, 5, (244, 112, 96)), (10, 3, (255, 214, 96)))):
        s.part(ell(x + .5, y + .5, 4, 3.6), lambda X, Y, c=c, x=x: mix(c, (255, 255, 240), .45) if X < x else c, (120, 60, 50))
    s.box(1, 6, 19, 18, lambda x, y: WOOD[0] if (y - 6) % 5 == 1 else WOOD[2] if (y - 6) % 5 == 4 else WOOD[1], WOUT)
    s.box(1, 6, 4, 18, lambda x, y: WOOD[1], WOUT); s.box(16, 6, 19, 18, lambda x, y: WOOD[2], WOUT)
    return s.img


def dolphin():
    s = Sprite(38, 21)
    A, B, C_, O = (128, 188, 222), (92, 148, 198), (240, 250, 250), (44, 66, 110)
    s.part(lambda x, y: abs((y + .5) - (13 + (x - 6) * .1)) < 1 + max(0, x - 1) * .42 and x < 10, lambda x, y: B, O)          # its tail
    s.part(lambda x, y: (abs(x + .5 - 3.4) < 3 and abs(y - 8 - (3.4 - x) * 1.3) < 2.6) or (abs(x + .5 - 3.4) < 3 and abs(y - 17 + (3.4 - x) * 1.3) < 2.6), lambda x, y: B, O)
    s.part(lambda x, y: 1 <= y <= 7 and 15 + (7 - y) * .1 <= x <= 22 - (7 - y) * .8, lambda x, y: B, O)                        # its fin
    s.part(lambda x, y: ell(20, 11, 13, 6.2)(x, y) or ell(33, 12.6, 5, 2)(x, y), lambda x, y: C_ if y > 12.6 + abs(x - 21) * .08 else A if y < 9 else B, O)
    s.part(lambda x, y: 14 <= y <= 19 and 18 - (y - 14) * .7 <= x <= 23 - (y - 14) * .9, lambda x, y: B, O)
    s.put(28, 10, (30, 34, 60)); s.put(28, 9, (30, 34, 60)); s.put(30, 13, O); s.put(31, 13, O); s.put(29, 12, O); s.put(26, 12, (246, 170, 180)); s.put(27, 12, (246, 170, 180))
    return s.img


# ------------------------------------------------------------------ the dance
def dusk(W=240, H=150):
    """The sun's nearly in the sea, and it's in no hurry."""
    im = Image.new("RGBA", (W, H)); p = im.load()
    sky = [(86, 74, 142), (124, 86, 158), (176, 98, 160), (226, 118, 146), (250, 150, 128), (255, 188, 122), (255, 220, 140)]
    hz, cx = 104, W // 2
    for y in range(H):
        for x in range(W):
            if y < hz:
                k = y / hz * (len(sky) - 1); i = min(len(sky) - 2, int(k)); f = k - i
                c = sky[i] if f < .34 or (f < .67 and (x + y) % 2) else sky[i + 1]
                p[x, y] = rgba(c)
            else:
                d = y - hz
                c = mix((236, 130, 134), (92, 84, 160), min(1, (d // 4 * 4) / 40))
                p[x, y] = rgba(c)
    for y in range(H):                                                                # the sun, and the road it makes
        for x in range(W):
            r = math.hypot(x + .5 - cx, y + .5 - 92)
            if y < hz and r < 21:
                p[x, y] = rgba((255, 250, 206) if r < 18 else (255, 232, 160))
            elif y < hz and r < 27 and (x + y) % 2:
                p[x, y] = rgba((255, 224, 146))
            if y >= hz and (y - hz) % 3 != 2 and abs(x - cx + 3 * math.sin(y * 1.7)) < 15 - (y - hz) * .12 - ((y * 7) % 5):
                p[x, y] = rgba((255, 226, 150) if (y - hz) % 3 == 0 else (255, 196, 140))
    rnd = random.Random(4)
    for _ in range(90):
        x, y = rnd.randrange(W - 8), rnd.randrange(hz + 2, H)
        for d in range(rnd.randrange(3, 8)):
            p[x + d, y] = rgba(mix(p[x + d, y][:3], (255, 210, 190), .3))
    for x0, y0, w in ((20, 30, 46), (150, 22, 58), (92, 50, 30), (196, 58, 34)):                 # long thin clouds
        for d in range(w):
            for y in range(3 if 6 < d < w - 6 else 1):
                p[(x0 + d) % W, y0 + y] = rgba(mix(p[(x0 + d) % W, y0 + y][:3], (255, 214, 190), .6 if y == 0 else .36))
    for i in range(26):
        x, y = rnd.randrange(W), rnd.randrange(0, 34)
        p[x, y] = rgba((255, 240, 220))
    c = (70, 44, 92)                                                                  # palms, either side, black against it
    for x0, y0, s, L in ((26, 44, 1, 20), (6, 62, 1, 17), (214, 40, -1, 21), (236, 60, -1, 16)):
        for y in range(y0, H):
            for d in range(3 if y > y0 + 20 else 2):
                x = int(x0 - s * ((y - y0) / 28) ** 2 + d)
                if 0 <= x < W:
                    p[x, y] = rgba(c)
        for a in (-3.0, -2.5, -2.0, -1.5, -1.0, -.5, 0):
            for t in range(L):
                X, Y = x0 + 1 + math.cos(a) * t, y0 + math.sin(a) * t * .55 + (t / 5.5) ** 2
                for dy in range(4 if 3 < t < L - 6 else 2):
                    if 0 <= int(X) < W and 0 <= int(Y) + dy < H and ((int(X) + dy) % 3 or dy < 2):
                        p[int(X), int(Y) + dy] = rgba(c)
    return im


DRUMS = [((255, 128, 158), (214, 78, 120)), ((255, 204, 92), (226, 150, 58)), ((104, 196, 226), (58, 142, 196))]


def drum(i):
    a, b = DRUMS[i]
    s = Sprite(34, 34)
    s.part(lambda x, y: 8 <= y <= 32 and abs(x + .5 - 17) < 15 - (y - 8) * .16, lambda x, y: WOOD[1] if x < 14 else WOOD[2] if x < 24 else WOOD[3], WOUT)
    s.part(lambda x, y: 9 <= y <= 15 and abs(x + .5 - 17) < 15.4, lambda x, y: a if x < 20 else b, WOUT)
    for k in range(8):                                                                # the cords down its sides
        x0 = 3 + k * 4
        for y in range(16, 31):
            s.put(x0 + (y - 16) // 8 * (1 if k < 4 else -1), y, (250, 232, 200) if y % 3 else (206, 170, 130))
    s.part(lambda x, y: 27 <= y <= 31 and abs(x + .5 - 17) < 12.4, lambda x, y: a if x < 20 else b, WOUT)
    s.part(ell(17, 7, 16, 6.6), lambda x, y: (252, 238, 210) if ell(15, 5.6, 9, 3)(x, y) else (240, 214, 176), WOUT)
    s.part(ell(17, 7.2, 5.4, 2.4), lambda x, y: a, b)
    return s.img


def bloom(i):
    a, b = DRUMS[i]
    s = Sprite(15, 15)
    for k in range(5):
        t = -math.pi / 2 + k * math.tau / 5
        s.part(ell(7.5 + 3.7 * math.cos(t), 7.5 + 3.7 * math.sin(t), 3.3, 3.3), lambda x, y: a if x + y < 15 else mix(a, b, .5), mix(b, (70, 30, 60), .55))
    s.part(ell(7.5, 7.5, 2.4, 2.4), lambda x, y: (255, 246, 190) if x + y < 14 else (255, 220, 110), None)
    return s.img


# ------------------------------------------------------------------ the beach, from above
def sand(W=96, H=96):
    im = Image.new("RGBA", (W, H), rgba(SH.SAND[1])); p = im.load(); rnd = random.Random(12)
    for y in range(H):                                                                # the wind's been over it
        for x in range(W):
            v = math.sin(2 * math.pi * (y / 16 + .2 * math.sin(2 * math.pi * x / W) + .07 * math.sin(6 * math.pi * x / W + 1)))
            if v > .965:
                p[x, y] = rgba(SH.SAND[2])
            elif v > .9 and (x + y) % 2:
                p[x, y] = rgba(SH.SAND[0])
    for _ in range(80):
        x, y = rnd.randrange(W), rnd.randrange(H)
        p[x, y] = rgba(rnd.choice((SH.SAND[0], SH.SAND[2], SH.SAND[3], (255, 250, 232))))
    return im


def crab(step, up=False):
    s = Sprite(27, 20)
    A, B, C_, O = (255, 132, 108), (236, 92, 86), (255, 188, 160), (120, 40, 60)
    for sd in (-1, 1):
        for i in range(3):
            y0 = 12 + i * 2 + (step if (i + (sd > 0)) % 2 else 0)
            for d in range(4):
                s.put(13 + sd * (8 + d) - (sd > 0), y0 + (d > 1), O if d == 3 else B)
        cy = 3.5 if up else 6.5
        s.part(ell(13.5 + sd * 9.4, cy, 3.7, 3.4), lambda x, y: C_ if y < cy - 1 else A, O)
        s.put(int(13.5 + sd * 9.4 - (sd < 0) * .5), int(cy - 3), None or O)
        s.put(int(13.5 + sd * 8), int(cy + 3.4), O)
    s.part(ell(13.5, 12, 8.6, 5.8), lambda x, y: C_ if y < 9 and x < 15 else A if y < 13 else B, O)
    for x in (10, 16):
        s.box(x - 1, 4, x + 1, 7, lambda a, b: (255, 252, 246), O)
        s.put(x, 6, (40, 26, 44)); s.put(x, 5, (40, 26, 44))
    for x, y in ((12, 13), (13, 14), (14, 13)):
        s.put(x, y, O)
    return s.img


SMALL = ["......kkkk......", ".....kGGGGk.....", "....kGgGGgGk....", "....kGeGGeGk....", ".kk.kGGGGGGk.kk.", "kGGkkkGGGGkkkGGk", "kGGGkSsssSSkGGGk", ".kGkSsSSSsSSkGk.", "..kkSSsSsSSDkk..", "..kSsSSsSSsSDk..", "..kSSsSsSsSDDk..",
       "...kSSsSSsSDk...", "..kkSSSSsDDDkk..", ".kGGkkDDDDkkGGk.", ".kGk..kkkk..kGk.", "..k....kk....k.."]


def hatchling(step):
    """One of them from above, its head at the top: all flippers."""
    rows = list(SMALL)
    if step:
        rows[4:7] = ["....kGGGGGGk....", ".kkkkkGGGGkkkkk.", "kGGGkSsssSSkGGGk"]
        rows[7] = "kGGkSsSSSsSSkGGk"; rows[8] = ".kkkSSsSsSSDkkk."
        rows[13] = "..kGkkDDDDkkGk.."; rows[14] = "..kGk.kkkk.kGk.."
    return render(rows, {"k": (30, 50, 58), "G": (126, 214, 138), "g": (188, 244, 178), "e": (30, 40, 50), "S": (64, 150, 140), "s": (142, 216, 186), "D": (40, 112, 116)})


def driftwood():
    s = Sprite(46, 17)
    s.part(lambda x, y: abs(y + .5 - (9 + 2.6 * math.sin(x / 9))) < 3.6 - abs(x - 24) * .05 and 1 <= x <= 44, lambda x, y: (232, 214, 190) if y < 9 + 2.6 * math.sin(x / 9) - 1 else (206, 182, 158) if (x + y * 3) % 11 else (164, 136, 120), (108, 84, 84))
    s.part(lambda x, y: abs(x + .5 - (32 + (9 - y) * .5)) < 1.8 and 1 <= y <= 9, lambda x, y: (220, 198, 172), (108, 84, 84))
    return s.img


def boulder():
    im = rock(28, 24, 6, moss=False)
    return im


def weed():
    s = Sprite(28, 18)
    for i, (x0, a, L) in enumerate(((14, -2.7, 13), (14, -.4, 13), (13, 2.7, 12), (15, .5, 12), (14, -1.6, 8), (14, 1.6, 7))):
        pts = [(x0 + math.cos(a + .5 * math.sin(t / 3 + i)) * t, 9 + math.sin(a + .5 * math.sin(t / 3 + i)) * t * .6) for t in range(L)]
        s.part(lambda x, y, pts=pts: any((x + .5 - a_) ** 2 + (y + .5 - b_) ** 2 < 3.4 for a_, b_ in pts), lambda x, y: (112, 150, 74) if (x + y) % 3 else (150, 186, 92), (58, 84, 56))
    return s.img


def castle():
    s = Sprite(38, 33)
    lit = lambda x, y: SH.SAND[0] if x % 13 < 5 else SH.SAND[1]
    out = (150, 112, 80)
    s.part(ell(19, 27, 18, 5.4), lambda x, y: SH.SAND[2], out)
    s.box(5, 14, 32, 29, lambda x, y: SH.SAND[1] if x < 20 else SH.SAND[2], out)
    for x0, y0 in ((2, 8), (27, 8), (14, 3)):
        s.box(x0, y0 + 2, x0 + 9, 29, lambda x, y, x0=x0: SH.SAND[0] if x - x0 < 4 else SH.SAND[1] if x - x0 < 7 else SH.SAND[2], out)
        for d in (0, 4, 8):
            s.box(x0 + d - (d == 8), y0, x0 + d + 1, y0 + 2, lambda x, y: SH.SAND[0], out)
    s.part(lambda x, y: 20 <= y <= 29 and abs(x + .5 - 19) < 3.4 and (y > 22 or abs(x + .5 - 19) < 2), lambda x, y: (150, 108, 84), out)
    s.box(18, 0, 19, 4, lambda x, y: (190, 130, 90), None)
    for x in range(20, 27):
        for y in range(0, 5 - (x - 20) // 2):
            s.put(x, y, (240, 96, 110) if y < 3 else (206, 66, 92))
    return s.img


SHELLS = [(255, 176, 200), (255, 214, 130), (190, 222, 250)]


def shell(i, big=False):
    """a scallop, lying on its back"""
    a = SHELLS[i]; o = mix(a, (110, 60, 80), .66)
    s = Sprite(11, 10)
    s.part(lambda x, y: ((x + .5 - 5.5) / 5.3) ** 2 + ((y + .5 - 5) / 4.9) ** 2 <= 1 and y < 8 or (y >= 7 and abs(x + .5 - 5.5) < 2.6), lambda x, y: mix(a, (255, 255, 250), .55) if (x - 5) % 2 == 0 and y < 7 else a, o)
    return s.img


def goldshell():
    """what every course on the island has three of"""
    s = Sprite(19, 18)
    o = (142, 84, 32)
    body = lambda x, y: ((x + .5 - 9.5) / 9.2) ** 2 + ((y + .5 - 8.6) / 8.4) ** 2 <= 1 and y < 14

    def col(x, y):
        a = math.atan2(x + .5 - 9.5, 16.5 - y)
        rib = abs((a * 6.4) % 2 - 1) > .62
        return (230, 160, 50) if rib else (255, 246, 190) if x + y < 11 else (255, 214, 92) if x + y < 22 else (246, 188, 66)
    s.part(body, col, o)
    s.part(lambda x, y: 13 <= y <= 17 and abs(x + .5 - 9.5) < 4.4 - abs(y - 15) * .6, lambda x, y: (255, 226, 120) if x < 9 else (236, 170, 56), o)
    return s.img


def pictures():
    out = {"ig_door": door(), "iv_far": far(), "iv_over": leaves_over(), "iv_ferns": ferns(), "iv_tree": big_tree(1), "iv_knot": knot(), "iv_pad0": pad(0), "iv_pad1": pad(5),
           "iv_ban": bunch(), "iv_gold": bunch(GPAL, (255, 170, 30)),
           "ir_rock0": rock(22, 20, 1), "ir_rock1": rock(32, 27, 2), "ir_rock2": rock(44, 34, 3), "ir_log": log(), "ir_crate": crate(), "ir_dolphin": dolphin(),
           "id_dusk": dusk(), "ih_sand": sand(), "ih_crab0": crab(0), "ih_crab1": crab(1), "ih_crabup": crab(0, True), "ih_drift": driftwood(), "ih_rock": boulder(), "ih_weed": weed(), "ih_kid0": hatchling(0), "ih_kid1": hatchling(1), "ih_castle": castle()}
    for m in ("open", "joy", "closed"):
        out["iv_mate_" + m] = render(IL.BODY["monkey"][0](m), MATE)
        out["iv_kid_" + m] = render(IL.BODY["monkey"][0](m), KID)
    for i in range(3):
        out[f"id_drum{i}"] = drum(i); out[f"id_note{i}"] = bloom(i); out[f"ih_shell{i}"] = shell(i)
    return out


def export(root):
    ims = pictures()
    W, rects, x, y, row = 256, {}, 0, 0, 0
    for n, i in sorted(ims.items(), key=lambda q: (-q[1].height, q[0])):
        if x + i.width > W:
            x, y, row = 0, y + row + 1, 0
        rects[n] = [x, y, i.width, i.height]; row = max(row, i.height); x += i.width + 1
    sheet = Image.new("RGBA", (W, y + row), (0, 0, 0, 0))
    for n, i in ims.items():
        sheet.alpha_composite(i, tuple(rects[n][:2]))
    d = os.path.join(root, "game", "zone", "wild")
    sheet.save(os.path.join(d, "islegames.png"), optimize=True)
    json.dump(rects, open(os.path.join(d, "islegames.json"), "w"), separators=(",", ":"))
    f = os.path.join(root, "game", "zone", "icons"); sizes = json.load(open(os.path.join(f, "sizes.json")))
    g = zoom(goldshell(), 3); g.save(os.path.join(f, "goldshell.png")); sizes["goldshell"] = list(g.size)
    json.dump(sizes, open(os.path.join(f, "sizes.json"), "w"), separators=(",", ":"))
    print(len(rects), "pictures", sheet.size)


def look(path, k=3, W=1500):
    ims = {**pictures(), "goldshell": goldshell()}
    x = y = 6; h = 0; put = []
    for n, i in sorted(ims.items(), key=lambda q: -q[1].height):
        if x + i.width * k > W:
            x, y, h = 6, y + h + 8, 0
        put.append((i, x, y)); x += i.width * k + 8; h = max(h, i.height * k)
    s = Image.new("RGBA", (W, y + h + 6), (126, 180, 156, 255))
    for i, x, y in put:
        s.alpha_composite(zoom(i, k), (x, y))
    s.convert("RGB").save(path)


if __name__ == "__main__":
    if "--look" in sys.argv:
        look(sys.argv[sys.argv.index("--look") + 1])
    else:
        export(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..")))
