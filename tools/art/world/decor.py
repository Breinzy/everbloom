"""Things to put up at home (game/zone/decor.js): for the cabin, for the ranch, and a box
of Christmas ones. Packed onto a sheet of their own: game/zone/wild/decor.png + decor.json.

    python3 -m world.decor                   write the sheet
    python3 -m world.decor --look out.png    everything, big, to look at (--look out.png in|out|xmas|valley)

Every piece is d_<id>; a moving one is d_<id>0, d_<id>1 and so on. Light comes from the
upper left; the line round each is a dark cousin of its own colour, never black.
"""
import json
import math
import os
import random
import sys

from PIL import Image

from world.cabin import (BLUE, BLUE_OUT, COPPER, CREAMY, CREAMY_OUT, DARK, DARK_OUT, IRON, LEAF, LILAC, PINK, PINK_OUT, STONE, STONE_OUT,
                         WOOD, WOOD_OUT)
from world.gnomegifts import GNOMES
from world.hearth import (CARD, CREAM, FIR, FIR_OUT, GOLD, RED, RED_OUT, SNOW, STAR, ZONE, fir, gift, new, outline, pad, rgba, rows)
from world.paint import mix
from world.town import Sprite
from world.valleygifts import VALLEY

LEAF_OUT = (34, 74, 58)
LILAC_OUT = (84, 64, 130)
GOLD_OUT = (140, 84, 44)
MINT = [(222, 246, 230), (180, 224, 200), (136, 190, 168), (92, 146, 130)]
MINT_OUT = (48, 92, 88)
PEACH = [(255, 232, 208), (250, 206, 166), (234, 172, 128), (192, 124, 92)]
WATER = [(214, 244, 252), (150, 214, 238), (104, 178, 220), (72, 138, 192)]
WHITE = [(255, 255, 252), (246, 240, 236), (222, 212, 214), (184, 170, 182)]
WHITE_OUT = (116, 96, 116)
WARM = (255, 236, 170)
BULBS = [((255, 150, 164), (206, 88, 118)), ((255, 226, 130), (220, 160, 70)), ((160, 214, 255), (92, 142, 210)), ((186, 238, 164), (98, 168, 106))]


# ------------------------------------------------------------------ helpers
def lit(ramp, u, v=0.0, cuts=(.3, .68)):
    """Which of a ramp's tones: u, v run 0..1 across and down the thing, light from the upper left."""
    k = u * .72 + v * .5
    return ramp[0] if k < cuts[0] else ramp[1] if k < cuts[1] else ramp[2]


def ell(s, cx, cy, rx, ry, ramp, ink, cuts=(.3, .68)):
    s.part(lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
           lambda x, y: lit(ramp, (x - cx + rx) / (2 * rx), (y - cy + ry) / (2 * ry), cuts), ink)


def pot(s, x0, y0, w, h, ramp, ink, rim=2):
    """A plant pot: a rim, and sides that lean in a little."""
    def body(x, y):
        k = (y - y0) / max(1, h - 1)
        return y0 + rim - 1 <= y <= y0 + h - 1 and x0 + .8 + k * 1.2 <= x <= x0 + w - 1.8 - k * 1.2
    s.part(body, lambda x, y: lit(ramp, (x - x0) / w, .15, (.28, .62)), ink)
    s.box(x0, y0, x0 + w - 1, y0 + rim, lambda x, y: lit(ramp, (x - x0) / w, 0, (.4, .8)), ink)


def bloom(im, x, y, C, core=(255, 226, 120)):
    """A small round flower, five pixels across."""
    for dx, dy, t in ((0, -1, 0), (-1, 0, 0), (1, 0, 1), (0, 1, 2), (-1, -1, 1), (1, -1, 1), (-1, 1, 2), (1, 1, 2)):
        if 0 <= x + dx < im.width and 0 <= y + dy < im.height:
            im.putpixel((x + dx, y + dy), rgba(C[t]))
    im.putpixel((x, y), rgba(core))


def leafy(w, h, circles, seed=1, ramp=LEAF, ink=LEAF_OUT):
    """A clump of leaves: overlapping puffs with little leaf ticks."""
    im = new(w, h)
    p = im.load()
    r = random.Random(seed)
    for cx, cy, rad in circles:
        for y in range(h):
            for x in range(w):
                d = math.hypot(x - cx, y - cy)
                if d <= rad:
                    k = ((x - cx) + (y - cy) * 1.3) / rad
                    p[x, y] = rgba(ramp[0] if k < -.7 else ramp[1] if k < .55 else ramp[2])
    for _ in range(int(w * h * .07)):
        x, y = r.randrange(1, w - 1), r.randrange(1, h - 1)
        if p[x, y][3] and p[x + 1, y][3] and p[x, y + 1][3]:
            p[x, y] = rgba(ramp[0] if r.random() < .5 else ramp[2])
            p[x + 1, y + 1 if y + 1 < h and p[x + 1, y + 1][3] else y] = rgba(ramp[2] if r.random() < .6 else ramp[1])
    return outline(im, ink)


def line(im, x0, y0, x1, y1, c):
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for i in range(int(n) + 1):
        x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
        if 0 <= x < im.width and 0 <= y < im.height:
            im.putpixel((x, y), rgba(c))


def swag(x, x0, x1, top, dip):
    """The height of a string hung from x0 to x1, at x."""
    k = (x - x0) / (x1 - x0)
    return top + dip * 4 * k * (1 - k)


# ================================================================== for the ranch
def bench():
    """A white garden bench with a heart in its back, and a pink cushion."""
    s = Sprite(34, 25)
    for x in (3, 27):                                                                                  # back legs, armrests
        s.box(x, 12, x + 3, 21, lambda x, y: WHITE[2], WHITE_OUT)
    s.part(lambda x, y: 2 <= x <= 31 and 2 + ((x - 16.5) / 15) ** 2 * 3 <= y <= 13, lambda x, y: WHITE[0] if y < 5 else WHITE[1], WHITE_OUT)
    for x in range(5, 30, 4):                                                                          # the slats' gaps
        if x not in (13, 17):
            for y in range(6, 13):
                s.put(x, y, WHITE[2] if y > 6 else WHITE[3])
    for x, y in ((15, 6), (18, 6), (14, 7), (15, 7), (16, 7), (17, 7), (18, 7), (19, 7), (15, 8), (16, 8), (17, 8), (18, 8), (16, 9), (17, 9)):
        s.put(x, y, PINK[2] if y < 8 else PINK[3])
    s.box(1, 13, 32, 17, lambda x, y: PINK[0] if y == 14 else PINK[1] if x < 24 else PINK[2], PINK_OUT)      # the cushion
    for x in (9, 16, 23):
        s.put(x, 15, PINK[2]); s.put(x, 16, PINK[2])
    s.box(1, 17, 32, 19, lambda x, y: WHITE[1] if x < 24 else WHITE[2], WHITE_OUT)
    for x in (2, 28):                                                                                  # front legs and arms
        s.box(x, 10, x + 3, 24, lambda x, y: WHITE[0] if y < 14 else WHITE[1], WHITE_OUT)
    return s.img


def swing(f):
    """A garden swing under a striped awning; f: -1, 0, 1, where the seat's swung to."""
    s = Sprite(46, 42)
    for x0, x1 in ((6, 2), (39, 43)):                                                                  # the frame's legs
        s.part(lambda x, y, x0=x0, x1=x1: 6 <= y <= 41 and abs(x - (x0 + (x1 - x0) * (y - 6) / 35)) <= 1.5, lambda x, y: WOOD[1], WOOD_OUT)
    d = f
    for x in (12, 33):                                                                                 # ropes
        line(s.img, x, 7, x + d, 24, (214, 190, 160))
    s.box(9 + d, 18, 36 + d, 27, lambda x, y: MINT[0] if y < 21 else MINT[1] if x < 28 + d else MINT[2], MINT_OUT)     # the back cushion
    for x in (15, 22, 29):
        s.put(x + d, 22, MINT[2]); s.put(x + d, 23, MINT[2])
    s.box(8 + d, 27, 37 + d, 31, lambda x, y: CREAM[0] if y == 28 else CREAM[1] if x < 28 + d else CREAM[2], CREAMY_OUT)
    s.box(8 + d, 31, 37 + d, 33, lambda x, y: WOOD[1], WOOD_OUT)
    for x, C, ink in ((12, PINK, PINK_OUT), (29, GOLD, GOLD_OUT)):                                      # two little pillows
        s.part(lambda px, py, x=x: x + d <= px <= x + 6 + d and 22 <= py <= 28 and not (px in (x + d, x + 6 + d) and py in (22, 28)), lambda px, py, C=C: C[0] if py < 25 else C[1], ink)
    # the awning
    s.part(lambda x, y: 1 <= x <= 44 and 1 + abs(x - 22.5) * .10 <= y <= 9 + (1.6 if (x - 1) % 8 in (2, 3, 4, 5) else 0),
           lambda x, y: (PINK[1] if y < 7 else PINK[2]) if ((x - 1) // 4) % 2 else (CREAM[0] if y < 7 else CREAM[2]), PINK_OUT)
    return s.img


def lights(f):
    """Two posts in pots, with a string of bulbs between."""
    s = Sprite(66, 42)
    for x in (4, 59):
        s.box(x, 4, x + 2, 36, lambda x, y: WOOD[1], WOOD_OUT)
        s.part(lambda px, py, x=x: math.hypot(px - x - 1, py - 3) <= 2.2, lambda px, py: GOLD[0] if py < 3 else GOLD[1], GOLD_OUT)
        pot(s, x - 4, 33, 11, 9, COPPER, WOOD_OUT)
    im = s.img
    for x0, x1, dip in ((6, 33, 6), (33, 60, 6)):
        for x in range(x0, x1 + 1):
            im.putpixel((x, round(swag(x, x0, x1, 6, dip))), rgba((92, 78, 104)))
        for i in range(5):
            x = round(x0 + 3 + i * (x1 - x0 - 5) / 4)
            y = round(swag(x, x0, x1, 6, dip)) + 1
            on = (i + (x0 > 9) + f) % 2 == 0
            a, b = (255, 250, 214), (255, 214, 110)
            if not on:
                a, b = (250, 220, 150), (222, 160, 84)
            for dx, dy, c in ((0, 0, (92, 78, 104)), (-1, 1, a), (0, 1, a), (1, 1, b), (-1, 2, a), (0, 2, b), (1, 2, b), (0, 3, b)):
                im.putpixel((x + dx, y + dy), rgba(c))
    return im


def gnome():
    """A garden gnome, who isn't always where she left him."""
    R = {"r": RED[1], "R": RED[0], "d": RED[2], "k": RED_OUT, "s": (252, 214, 190), "S": (238, 180, 160), "w": (255, 255, 252), "W": (226, 218, 222), "g": (130, 118, 136), "e": (74, 50, 62),
         "b": BLUE[2], "B": BLUE[1], "D": BLUE[3], "o": BLUE_OUT, "h": (110, 78, 62), "H": (78, 52, 48), "y": GOLD[1]}
    return rows([
        "......kk......",
        ".....kRrk.....",
        ".....kRrk.....",
        "....kRrrdk....",
        "....kRrrdk....",
        "...kRrrrddk...",
        "..kRrrrrrddk..",
        "..kkkkkkkkkk..",
        "...gssssSSg...",
        "...gsesseSg...",
        "..gwsSSSSWWg..",
        "..gwwwwwwWWg..",
        ".owgwwwwWWgWo.",
        ".oBgwwwwWWgbo.",
        ".oBBgwwWWgbDo.",
        ".oBBbgwWgbbDo.",
        "..oyyyyyyyyo..",
        "..oBbbbbbbDo..",
        "..oBbbbbbbDo..",
        "..HHhhHHhhHH..",
        "..HhhhHHhhhH..",
        "...HHH..HHH...",
    ], R)


def pinwheel(f):
    """Paper sails on a stick."""
    im = new(15, 26)
    for y in range(8, 26):
        im.putpixel((7, y), rgba(WHITE[1])); im.putpixel((8, y), rgba(WHITE[3]))
    cols = [PINK, BLUE, GOLD, LILAC]
    a0 = f * math.pi / 6
    wheel = new(15, 15)
    for y in range(15):
        for x in range(15):
            dx, dy = x - 7, y - 7
            d, a = math.hypot(dx, dy), (math.atan2(dy, dx) - a0) % (2 * math.pi)
            q, r = int(a // (math.pi / 2)), a % (math.pi / 2)
            if .7 <= d <= 6.2 * (1 - (r / (math.pi / 2)) * .72):
                wheel.putpixel((x, y), rgba(cols[q][1 if r < .55 else 2] if d > 2.4 else cols[q][0]))
    wheel = outline(wheel, (112, 82, 122))
    im.alpha_composite(wheel, (0, 0))
    for dx, dy, c in ((0, 0, CREAM[0]), (1, 0, GOLD[2]), (0, 1, GOLD[2])):
        im.putpixel((7 + dx, 7 + dy), rgba(c))
    return im


def birdbath():
    s = Sprite(22, 25)
    s.part(lambda x, y: 5 <= x <= 16 and 20 <= y <= 24 and not (y == 20 and x in (5, 16)), lambda x, y: lit(STONE, (x - 5) / 12), STONE_OUT)
    s.part(lambda x, y: abs(x - 10.5) <= 2 + abs(y - 15) * .22 and 9 <= y <= 21, lambda x, y: STONE[0] if x < 10 else STONE[1] if x < 12 else STONE[2], STONE_OUT)
    s.part(lambda x, y: ((x - 10.5) / 10.4) ** 2 + ((y - 5) / 6.4) ** 2 <= 1 and y >= 4 or ((x - 10.5) / 10.4) ** 2 + ((y - 4.5) / 4) ** 2 <= 1, lambda x, y: lit(STONE, x / 22, y / 14), STONE_OUT)
    ell(s, 10.5, 4.6, 8, 2.8, WATER, WATER[3])
    for x, y in ((6, 4), (7, 4), (12, 5), (13, 5)):
        s.put(x, y, (240, 252, 255))
    return s.img


def bird(f):
    """A bluebird, come for a bath."""
    P = {"k": (58, 74, 128), "b": (116, 164, 230), "B": (160, 200, 250), "d": (84, 122, 194), "o": (250, 178, 140), "O": (232, 144, 116), "e": (40, 36, 60), "y": (250, 190, 90), "w": (255, 250, 244)}
    return rows([
        ["...kkk...", "..kBbbk..", ".yBebbk..", "..kbbbdk.", "..oobbddk", "..oOobdk.", "...www...", "...y.y..."],
        [".........", "...kkk...", "k.kBbbk..", "dkyebbdk.", ".dkbbbddk", "..oobbdk.", "..oOww...", "...y.y..."],
    ][f], P)


def fountain(f):
    """A small round fountain: a shell of water over a wide bowl."""
    s = Sprite(40, 40)
    ell(s, 19.5, 30, 19.4, 9.4, STONE, STONE_OUT)
    s.part(lambda x, y: ((x - 19.5) / 19.4) ** 2 + ((y - 28) / 8.6) ** 2 <= 1, lambda x, y: lit(STONE, x / 40, .1), STONE_OUT)
    for x in range(4, 37, 6):                                                                          # stones round the side
        yy = 28 + 8.6 * math.sqrt(max(0, 1 - ((x - 19.5) / 19.4) ** 2))
        for y in range(int(yy) + 1, int(yy) + 4):
            if s.get(x, y)[3] and s.get(x, y)[:3] != STONE_OUT:
                s.put(x, y, STONE[3])
    ell(s, 19.5, 27.6, 16, 6, WATER, WATER[3], (.34, .8))
    s.part(lambda x, y: abs(x - 19.5) <= 2.6 and 12 <= y <= 27, lambda x, y: STONE[0] if x < 19 else STONE[1] if x < 21 else STONE[2], STONE_OUT)
    s.part(lambda x, y: ((x - 19.5) / 9.6) ** 2 + ((y - 11) / 5) ** 2 <= 1 and y >= 10 or ((x - 19.5) / 9.6) ** 2 + ((y - 10) / 3) ** 2 <= 1, lambda x, y: lit(STONE, (x - 10) / 20, .1), STONE_OUT)
    ell(s, 19.5, 10, 7, 1.9, WATER, WATER[3])
    im = s.img
    W0, W1 = (236, 250, 255), WATER[1]
    for k in range(7):                                                                                 # the jet, and its two arcs
        y = 9 - k
        if y > 1:
            im.putpixel((19, y), rgba(W0 if (k + f) % 3 else W1)); im.putpixel((20, y), rgba(W1))
    for side in (-1, 1):
        for k in range(11):
            t = k / 10
            x, y = 19.5 + side * (1 + t * 5.5), 3 - 4 * t * (1 - t) * 3 + t * 6
            if (k + f) % 3:
                im.putpixel((int(x), max(0, int(y))), rgba(W0))
        for x0 in (10.5, 13):                                                                          # and over the edge
            for y in range(12, 26):
                x = 19.5 + side * (19.5 - x0) + side * ((y - 12) / 14) ** 2 * -1.2
                if (y * 2 + f * 2 + int(x0)) % 6 < 4:
                    im.putpixel((int(x), y), rgba(W0 if (y + f) % 2 else W1))
    r = random.Random(9 + f)
    for _ in range(9):
        a = r.uniform(0, 6.28)
        x, y = 19.5 + math.cos(a) * r.uniform(8, 14), 28 + math.sin(a) * r.uniform(1, 4)
        for dx in range(2 + _ % 2):
            im.putpixel((int(x) + dx, int(y)), rgba(W0))
    return im


def barrel():
    """A half barrel brimming with flowers."""
    s = Sprite(24, 25)
    s.part(lambda x, y: 12 <= y <= 24 and abs(x - 11.5) <= 9 - max(0, (y - 20)) * .5 - (y == 12) * .4, lambda x, y: lit(WOOD, (x - 2) / 20, 0, (.3, .62)), WOOD_OUT)
    for x in (6, 10, 14, 18):
        for y in range(14, 24):
            if s.get(x, y)[3] and s.get(x, y)[:3] != WOOD_OUT:
                s.put(x, y, WOOD[2])
    for y in (15, 21):
        for x in range(3, 21):
            if s.get(x, y)[3] and s.get(x, y)[:3] != WOOD_OUT:
                s.put(x, y, IRON[0] if x < 9 else IRON[1])
    im = s.img
    im.alpha_composite(leafy(24, 25, [(5, 11, 4.4), (18, 11, 4.4), (11.5, 8, 6.4), (8, 11, 4), (15, 11, 4)], 5))
    for x, y, C in ((6, 8, PINK), (12, 4, LILAC), (17, 8, PINK), (11, 10, CREAM), (3, 12, LILAC), (20, 12, CREAM), (16, 13, LILAC), (8, 13, PINK)):
        bloom(im, x, y, C)
    return im


def tulips():
    """A row of tulips behind a tiny edging."""
    im = new(34, 22)
    r = random.Random(3)
    for i, x in enumerate(range(4, 32, 4)):
        C, ink = ((PINK, PINK_OUT), (GOLD, GOLD_OUT), (RED, RED_OUT), (LILAC, LILAC_OUT))[i % 4]
        top = 3 + (i * 5) % 4
        for y in range(top + 5, 18):
            im.putpixel((x, y), rgba(LEAF[2]))
        for k in range(6):                                                                             # its two leaves
            im.putpixel((x - 1 - (k > 2), 17 - k), rgba(LEAF[1])); im.putpixel((x + 1 + (k > 3), 17 - k), rgba(LEAF[2]))
        cup = outline(pad(rows(["a.b.a", "aabbc", "aabbc", ".abc."], {"a": C[0], "b": C[1], "c": C[2]})), ink)
        im.alpha_composite(cup, (x - 3, top - 1))
    s = Sprite(34, 22)
    for x in range(0, 33, 4):                                                                          # little stones along the front
        s.part(lambda px, py, x=x: ((px - x - 2.5) / 2.9) ** 2 + ((py - 19) / 2.6) ** 2 <= 1, lambda px, py, x=x: STONE[0] if py < 19 and px < x + 3 else STONE[1], STONE_OUT)
    im.alpha_composite(s.img)
    return im


def arch():
    """A rose arch to walk through."""
    s = Sprite(46, 56)
    for x0 in (3, 36):                                                                                 # latticed sides
        for x in (x0, x0 + 5):
            s.box(x, 14, x + 1, 54, lambda x, y: WHITE[1], WHITE[1])
        for y in range(16, 54, 5):
            line(s.img, x0 + 1, y, x0 + 5, y + 4, WHITE[2]); line(s.img, x0 + 5, y, x0 + 1, y + 4, WHITE[1])
    im = outline(s.img, WHITE_OUT)
    top = new(46, 56)
    r = random.Random(12)
    puffs = [(23 + math.cos(a) * 18, 21 - math.sin(a) * 15, 4.4) for a in [math.pi * k / 11 for k in range(12)]]
    puffs += [(5.5, 29, 3.6), (6.5, 38, 3), (40, 28, 3.6), (39.5, 35, 3.2), (40.5, 45, 2.8), (5, 48, 2.8)]
    top.alpha_composite(leafy(46, 56, puffs, 8))
    im.alpha_composite(top)
    for k, (cx, cy, _) in enumerate(puffs):
        C, ink = ((PINK, PINK_OUT), (RED, RED_OUT), (PINK, PINK_OUT), (CREAM, (176, 130, 130)))[k % 4]
        x, y = int(cx + r.uniform(-1.5, 1.5)), int(cy + r.uniform(-1.5, 1.5))
        rose = outline(pad(rows([".ab.", "abca", "bcab", ".bb."], {"a": C[0], "b": C[1], "c": C[2]})), ink)
        im.alpha_composite(rose, (max(0, min(40, x - 3)), max(0, y - 3)))
    return im


def picnic():
    """A checked blanket on the grass, with a basket and two plates."""
    s = Sprite(48, 30)
    s.part(lambda x, y: 5 <= y <= 28 and 3 - (y - 5) * .1 + (y % 4 == 0) * .0 <= x <= 44 + (y - 5) * .1, lambda x, y: (RED[1] if (x // 4) % 2 and (y // 4) % 2 else RED[0] if (x // 4) % 2 or (y // 4) % 2 else CREAM[0]), RED_OUT)
    for x in range(2, 46, 2):                                                                          # a fringe
        s.put(x, 29, CREAM[1])
    b = Sprite(48, 30)
    b.part(lambda x, y: 7 <= math.hypot(x - 14, (y - 11) * 1.0) <= 8.6 and y < 11, lambda x, y: WOOD[1], WOOD_OUT)
    b.box(5, 9, 23, 19, lambda x, y: (WOOD[0] if (x + y) % 2 else WOOD[1]) if x < 18 else (WOOD[1] if (x + y) % 2 else WOOD[2]), WOOD_OUT)
    b.part(lambda x, y: 5 <= x <= 23 and 8 <= y <= 11 or 8 <= x <= 13 and 8 <= y <= 14, lambda x, y: BLUE[0] if (x // 2 + y // 2) % 2 else CREAM[0], BLUE_OUT)
    s.img.alpha_composite(b.img)
    p = Sprite(48, 30)
    ell(p, 33, 12, 6, 3.4, WHITE, WHITE_OUT); ell(p, 37, 21, 6, 3.4, WHITE, WHITE_OUT)
    s.img.alpha_composite(p.img)
    s.img.alpha_composite(outline(pad(rows(["aabb", "aabb", "cccc", "bbbb"], {"a": GOLD[0], "b": GOLD[1], "c": RED[1]})), GOLD_OUT), (30, 7))
    s.img.alpha_composite(outline(pad(rows([".g..", "aab.", "aabb", ".bb."], {"a": RED[0], "b": RED[1], "g": LEAF[1]})), RED_OUT), (34, 15))
    return s.img


def stones():
    """Three flat stepping stones."""
    s = Sprite(34, 18)
    for cx, cy, rx, ry in ((7, 5.5, 6.6, 4.4), (18, 11.5, 7, 4.8), (28, 5, 5.6, 3.8)):
        s.part(lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, lambda x, y: STONE[0] if y < cy - ry * .1 and x < cx + rx * .4 else STONE[1], STONE[3])
        s.put(int(cx) + 2, int(cy) + 1, STONE[2]); s.put(int(cx) + 3, int(cy) + 1, STONE[2]); s.put(int(cx) - 2, int(cy), STONE[2])
    for x, y in ((13, 5), (23, 7), (12, 15), (25, 13)):
        s.put(x, y, LEAF[1]); s.put(x + 1, y - 1, LEAF[0])
    return s.img


def toadstools():
    """Three toadstools that glow after dark."""
    s = Sprite(26, 24)
    for cx, top, r, h in ((18, 9, 6.6, 13), (6, 13, 5, 10), (12, 3, 8, 20)):
        s.part(lambda x, y: abs(x - cx) <= 2 + (y > top + h - 3) and top + r * .7 <= y <= top + h, lambda x, y: CREAM[0] if x < cx else CREAM[2], (150, 116, 120))
        s.part(lambda x, y: ((x - cx) / r) ** 2 + ((y - top - r * .78) / (r * .86)) ** 2 <= 1 and y <= top + r * .95, lambda x, y: lit(PINK, (x - cx + r) / (2 * r), (y - top) / r, (.34, .8)), PINK_OUT)
        for dx, dy in ((-r * .42, r * .5), (r * .3, r * .32), (r * .1, r * .72)):
            s.put(cx + dx, top + dy, CREAM[0]); s.put(cx + dx + 1, top + dy, CREAM[0])
    return s.img


def flamingo():
    F = [(255, 202, 214), (252, 160, 184), (232, 118, 156), (184, 78, 124)]
    return rows([
        "....kkkk......",
        "...kaabbk.....",
        "..kaebbbk.....",
        ".owkkkabk.....",
        ".kk..kabk.....",
        ".....kabk.....",
        "....kabk......",
        "....kabkkkkk..",
        "....kabaaaabk.",
        "....kabbaabbck",
        "....kbbbbbbcck",
        ".....kbbccccck",
        "......kkccckk.",
        "........kkk...",
        ".......lL.....",
        ".......lL.....",
        ".......lL.....",
        ".......lL.....",
        ".......lL.....",
        ".......lL.....",
        ".......lL.....",
        "......lLL.....",
    ], {"a": F[0], "b": F[1], "c": F[2], "k": F[3], "e": (60, 36, 60), "o": (60, 46, 60), "w": CREAM[0], "l": (214, 152, 120), "L": (170, 104, 96)})


def picket():
    """A length of white picket fence."""
    s = Sprite(31, 19)
    for y in (6, 13):
        s.box(0, y, 30, y + 2, lambda x, y: WHITE[2], WHITE_OUT)
    for x in range(1, 30, 6):
        s.part(lambda px, py, x=x: x <= px <= x + 4 and py <= 18 and py >= abs(px - x - 2) * 1.0 + .2, lambda px, py, x=x: WHITE[0] if px < x + 3 else WHITE[1], WHITE_OUT)
    return s.img


def well():
    """A wishing well under a little shingled roof."""
    s = Sprite(38, 50)
    ell(s, 18.5, 41, 16.4, 8.4, STONE, STONE_OUT)
    s.part(lambda x, y: 31 <= y <= 41 and abs(x - 18.5) <= 16.4, lambda x, y: lit(STONE, (x - 2) / 34, .06), STONE_OUT)
    for y0, off in ((34, 0), (38, 5), (42, 1), (46, 6)):                                               # its courses of stone
        for x in range(3, 35):
            yy = y0 + round(2.2 * math.sqrt(max(0, 1 - ((x - 18.5) / 17) ** 2)) - 1)
            if s.get(x, yy)[3] and s.get(x, yy)[:3] != STONE_OUT:
                s.put(x, yy, STONE[3])
            if (x + off) % 9 == 0:
                for d in (1, 2, 3):
                    if s.get(x, yy + d)[3] and s.get(x, yy + d)[:3] != STONE_OUT:
                        s.put(x, yy + d, STONE[3])
    ell(s, 18.5, 31, 16.4, 5.4, STONE, STONE_OUT, (.5, .9))
    ell(s, 18.5, 31, 12.6, 3.6, [(74, 74, 116)] * 3 + [(48, 44, 80)], (62, 56, 92))
    for x, y in ((12, 32), (13, 32), (21, 33), (22, 33)):
        s.put(x, y, WATER[2])
    for x in (4, 31):                                                                                  # posts
        s.box(x, 12, x + 2, 32, lambda x, y: WOOD[1], WOOD_OUT)
    s.box(5, 17, 32, 19, lambda x, y: WOOD[1], WOOD_OUT)                                                # the roller, its rope and bucket
    for y in range(20, 25):
        s.put(18, y, (226, 202, 166))
    s.box(15, 24, 22, 30, lambda x, y: WOOD[0] if x < 18 else WOOD[1] if y != 27 else IRON[0], WOOD_OUT)
    s.part(lambda x, y: 0 <= x <= 37 and 0 <= y <= 15 and abs(x - 18.5) <= 6 + y * .86, lambda x, y: (BLUE[1] if ((x + (y // 4) * 3) % 6) else BLUE[2]) if y % 4 != 3 else BLUE[3], BLUE_OUT)
    for x in range(13, 25):
        if s.get(x, 1)[3]:
            s.put(x, 1, BLUE[0])
    return s.img


def tent():
    """A pup tent, striped, with a cushion peeping out."""
    s = Sprite(44, 36)
    s.part(lambda x, y: 2 <= y <= 33 and abs(x - 21.5) <= (y - 1) * .66, lambda x, y: (LILAC[0] if x < 24 else LILAC[1]) if int(abs(x - 21.5) / max(1, (y - 1)) * 9) % 2 else (CREAM[0] if x < 24 else CREAM[2]), LILAC_OUT)
    s.part(lambda x, y: 10 <= y <= 33 and abs(x - 21.5) <= (y - 9) * .42, lambda x, y: (96, 76, 122) if y < 26 else (120, 96, 146), LILAC_OUT)
    for side in (-1, 1):                                                                               # the flaps, tied back
        s.part(lambda x, y: 9 <= y <= 33 and (y - 9) * .27 <= (x - 21.5) * side <= (y - 9) * .5 - max(0, y - 25) * .0, lambda x, y: LILAC[1] if y < 24 else LILAC[2], LILAC_OUT)
        s.put(21.5 + side * 6.5, 24, GOLD[1]); s.put(21.5 + side * 6.5, 25, GOLD[2])
    ell(s, 21.5, 31.5, 8, 3.6, PINK, PINK_OUT)
    s.part(lambda x, y: 22 <= x <= 29 and y <= 4 and y >= abs(x - 22) * .28, lambda x, y: GOLD[1], GOLD_OUT)
    s.part(lambda x, y: x in (21, 22) and y <= 4, lambda x, y: WOOD[1], WOOD[3])
    return s.img


# ================================================================== for the cabin
def monstera():
    """A tall monstera: seven big split leaves, each on its own stalk."""
    s = Sprite(34, 46)
    pot(s, 10, 33, 14, 13, WHITE, WHITE_OUT)
    for x in range(12, 22):
        s.put(x, 39, LILAC[1] if x % 2 else LILAC[2])
    im = s.img
    # a leaf seen flat: '#' leaf, 'o' its rib; the gaps are its splits
    LF = ["....##.....",
          "..######...",
          ".###o###...",
          "####o####..",
          ".###o#####.",
          "####o###...",
          "#.##o#####.",
          ".###o##.#..",
          "..##o###...",
          "...#o#....."]
    leaves = [(12, 0, 1, 0), (2, 7, 1, 1), (22, 6, -1, 0), (0, 18, 1, 2), (23, 17, -1, 1), (6, 23, 1, 0), (18, 25, -1, 2)]
    for x0, y0, fl, _ in leaves:
        line(im, 17, 33, x0 + 5, y0 + 8, LEAF[3])
    for n, (x0, y0, fl, tone) in enumerate((leaves[3], leaves[4], leaves[1], leaves[2], leaves[0], leaves[5], leaves[6])):
        lf = new(34, 46)
        for y, r in enumerate(LF):
            r = r if fl > 0 else r[::-1]
            for x, ch in enumerate(r):
                if ch != "." and x0 + x < 34:
                    k = (x if fl > 0 else 10 - x) + y * .9
                    t = 2 if ch == "o" else 0 if k < 6 - tone else 1 if k < 13 - tone else 2
                    lf.putpixel((x0 + x, y0 + y), rgba(LEAF[t]))
        im.alpha_composite(outline(lf, LEAF_OUT))
    return im


def cactus():
    s = Sprite(13, 18)
    pot(s, 2, 11, 9, 7, PINK, PINK_OUT, 1)
    s.part(lambda x, y: 4 <= x <= 8 and 1 <= y <= 11 and not (y == 1 and x in (4, 8)), lambda x, y: LEAF[0] if x < 6 else LEAF[1], LEAF_OUT)
    s.part(lambda x, y: (1 <= x <= 3 and 4 <= y <= 7) or (x <= 4 and 6 <= y <= 8 and x >= 1), lambda x, y: LEAF[1], LEAF_OUT)
    s.part(lambda x, y: (9 <= x <= 11 and 3 <= y <= 6) or (8 <= x <= 11 and 5 <= y <= 7), lambda x, y: LEAF[1], LEAF_OUT)
    for x, y, c in ((5, 0, PINK[1]), (6, 0, PINK[0]), (7, 0, PINK[1]), (6, 1, PINK[2]), (6, 5, CREAM[0]), (6, 8, CREAM[0]), (5, 3, CREAM[0])):
        s.put(x, y, c)
    return s.img


def lamp():
    """A standing lamp with a pleated shade."""
    s = Sprite(20, 48)
    s.box(9, 14, 10, 45, lambda x, y: GOLD[1], GOLD_OUT)
    s.part(lambda x, y: ((x - 9.5) / 6.4) ** 2 + ((y - 45) / 2.6) ** 2 <= 1, lambda x, y: GOLD[1] if x < 11 else GOLD[2], GOLD_OUT)
    s.part(lambda x, y: 1 <= y <= 15 and abs(x - 9.5) <= 5 + (y - 1) * .33, lambda x, y: ((255, 238, 200) if x < 8 else (252, 222, 170) if x < 13 else (240, 196, 146)) if (x + (y > 8)) % 3 else (246, 208, 160), (164, 104, 80))
    for x in range(1, 19, 2):
        s.put(x, 16, PINK[2])
    for y in range(17, 22):
        s.put(13, y, GOLD[2])
    s.put(13, 22, GOLD[0])
    return s.img


def rug_heart():
    im = new(52, 45)
    p = im.load()

    def inside(x, y, k):
        u, v = (x - 25.5) / (17 * k), -(y - 22.5) / (14.6 * k)
        return (u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0
    for y in range(45):
        for x in range(52):
            if inside(x, y, 1.24):
                p[x, y] = rgba(PINK[2] if (x + y) % 2 else PINK[1])
            if inside(x, y, 1.12):
                p[x, y] = rgba(CREAM[0] if (x * 3 + y * 5) % 11 else CREAM[1])
            if inside(x, y, .94):
                p[x, y] = rgba(PINK[0] if (x * 3 + y * 7) % 13 else PINK[1])
            if inside(x, y, .56):
                p[x, y] = rgba(PINK[1] if (x + y * 2) % 9 else PINK[2])
    return outline(im, PINK[3])


def rug_cloud():
    """A sheepskin, thick and curly."""
    circles = [(9, 12, 7.6), (18, 7.5, 6.6), (28, 8, 7), (38, 12, 7.4), (29, 15, 7), (18, 15.5, 7)]
    im = new(48, 24)
    for y in range(24):
        for x in range(48):
            if any(math.hypot(x - cx, (y - cy) * 1.05) <= r for cx, cy, r in circles):
                k = (x * 5 + y * 3) % 17
                im.putpixel((x, y), rgba(WHITE[0] if k not in (3, 4, 11) else WHITE[1]))
    for x, y in ((8, 9), (15, 6), (24, 9), (33, 8), (39, 13), (28, 15), (18, 15), (11, 15)):          # curls
        for dx, dy, c in ((0, 0, 2), (1, 0, 2), (2, 1, 2), (0, 1, 0), (1, 1, 0)):
            im.putpixel((x + dx, y + dy), rgba(WHITE[c]))
    return outline(im, WHITE[3])


def beanbag():
    """A squashy beanbag with somebody's dent in it."""
    C, ink = MINT, MINT_OUT
    s = Sprite(32, 25)

    def body(x, y):
        if y < 1 or y > 24:
            return False
        k = y / 24
        hw = 3 + 12.4 * math.sin(min(1, k * 1.24) * math.pi / 2) ** 1.15 if y < 18 else 15.4 - (y - 18) ** 2 * .13
        return abs(x - 15.5 + (1 - k) * 2.2) <= hw
    s.part(body, lambda x, y: C[0] if (x - 4) * .8 + y * .7 < 10 else C[1] if (x - 4) * .8 + y * .7 < 27 else C[2], ink)
    im = s.img
    p = im.load()
    for y in range(9, 19):                                                                             # the dent
        for x in range(5, 27):
            d = ((x - 15.5) / 10) ** 2 + ((y - 13.4) / 4.6) ** 2
            if d <= 1:
                p[x, y] = rgba(C[2] if y < 11.5 + abs(x - 15.5) * .1 else C[1] if y < 16 else C[0])
    for x0, y0, x1, y1 in ((13, 2, 11, 8), (16, 2, 18, 8), (5, 19, 8, 23), (26, 18, 23, 23), (15, 19, 15, 23)):    # seams
        line(im, x0, y0, x1, y1, C[2])
    for x, y in ((13, 1), (14, 0), (15, 0), (14, 1)):
        p[x, y] = rgba(PINK[2])
    return im


def cattree():
    """Two platforms, a cubbyhole, and a pompom on a string. Queso's, entirely."""
    s = Sprite(34, 52)
    s.box(1, 46, 32, 51, lambda x, y: LILAC[0] if y == 47 else LILAC[1] if x < 24 else LILAC[2], LILAC_OUT)
    for x in (5, 24):                                                                                  # rope posts
        s.box(x, 8 if x == 24 else 27, x + 4, 46, lambda px, y, x=x: ((232, 208, 168) if y % 3 else (200, 168, 126)) if px < x + 3 else (200, 168, 126), (128, 92, 68))
    s.box(9, 32, 25, 46, lambda x, y: LILAC[1] if y > 33 else LILAC[0], LILAC_OUT)                        # the cubby
    s.part(lambda x, y: math.hypot(x - 17, y - 40) <= 4.8, lambda x, y: (74, 56, 96), LILAC_OUT)
    s.box(1, 25, 23, 29, lambda x, y: LILAC[0] if y == 26 else LILAC[1], LILAC_OUT)                       # halfway up
    s.part(lambda x, y: 13 <= x <= 33 and 6 <= y <= 12 and not (y in (6, 12) and x in (13, 33)), lambda x, y: LILAC[0] if y < 9 else LILAC[1] if x < 28 else LILAC[2], LILAC_OUT)
    for y in range(13, 19):
        s.put(16, y, CREAM[2])
    s.part(lambda x, y: math.hypot(x - 16, y - 20.5) <= 2.4, lambda x, y: PINK[0] if x < 16 else PINK[1], PINK_OUT)
    return s.img


def gramophone():
    s = Sprite(28, 42)
    for x in (6, 19):
        s.box(x, 32, x + 2, 41, lambda x, y: WOOD[2], WOOD_OUT)
    s.box(3, 24, 24, 34, lambda x, y: WOOD[0] if y == 25 else WOOD[1] if x < 18 else WOOD[2], WOOD_OUT)
    s.box(7, 28, 20, 32, lambda x, y: DARK[1], DARK_OUT)
    for x in range(9, 20, 2):
        s.put(x, 30, GOLD[2])
    ell(s, 11.5, 23, 8, 2.4, [(92, 82, 108), (70, 60, 86), (56, 46, 72)], (40, 30, 52))
    s.put(11, 23, RED[1]); s.put(12, 23, RED[1])
    s.part(lambda x, y: 18 <= x <= 20 and 14 <= y <= 24, lambda x, y: GOLD[1], GOLD_OUT)
    s.part(lambda x, y: ((x - 14) * .82 + (y - 9) * .58) ** 2 / 100 + (-(x - 14) * .58 + (y - 9) * .82) ** 2 / 52 <= 1, lambda x, y: lit(GOLD, (x - 3) / 22, y / 18, (.3, .74)), GOLD_OUT)     # the horn
    s.part(lambda x, y: ((x - 12) * .82 + (y - 8) * .58) ** 2 / 44 + (-(x - 12) * .58 + (y - 8) * .82) ** 2 / 22 <= 1, lambda x, y: (150, 92, 52) if x + y > 19 else (120, 70, 46), GOLD[3])
    return s.img


def books():
    s = Sprite(20, 17)
    for i, (x0, w, C, ink) in enumerate(((1, 18, BLUE, BLUE_OUT), (2, 16, PINK, PINK_OUT), (1, 16, MINT, MINT_OUT))):
        y = 13 - i * 4
        s.box(x0, y, x0 + w - 1, y + 3, lambda x, yy, C=C: C[1], ink)
        for x in range(x0 + w - 4, x0 + w - 1):
            s.put(x, y + 1, CREAM[0]); s.put(x, y + 2, CREAM[2])
        s.put(x0 + 3, y + 1, C[0]); s.put(x0 + 4, y + 1, C[0]); s.put(x0 + 3, y + 2, C[3])
    s.box(5, 0, 11, 5, lambda x, y: CREAM[0] if x < 8 else CREAM[1], (150, 112, 112))                     # a mug on top
    s.part(lambda x, y: 11 <= x <= 13 and 1 <= y <= 4 and not (x == 12 and y in (2, 3)), lambda x, y: CREAM[1], (150, 112, 112))
    s.put(8, 3, PINK[2]); s.put(7, 2, PINK[2]); s.put(9, 2, PINK[2])
    return s.img


def candles():
    s = Sprite(18, 15)
    s.part(lambda x, y: ((x - 8.5) / 8.6) ** 2 + ((y - 12.5) / 2.4) ** 2 <= 1, lambda x, y: lit(CREAMY, x / 18), CREAMY_OUT)
    for x, y0, C, ink in ((2, 8, PINK, PINK_OUT), (7, 5, CREAM, (166, 130, 124)), (12, 7, LILAC, LILAC_OUT)):
        s.box(x, y0, x + 3, 12, lambda px, y, x=x, C=C: C[0] if px < x + 2 else C[1], ink)
        s.put(x + 1, y0 - 1, (110, 80, 80))
        for dx, dy, c in ((1, -2, (255, 176, 90)), (2, -2, (255, 150, 80)), (1, -3, (255, 232, 140)), (1, -4, (255, 214, 110))):
            s.put(x + dx, y0 + dy, c)
    return s.img


def vase():
    s = Sprite(17, 22)
    im = s.img
    for x0, y0, x1, y1 in ((8, 13, 4, 5), (8, 13, 8, 3), (8, 13, 12, 5), (8, 13, 6, 8), (8, 13, 11, 9)):
        line(im, x0, y0, x1, y1, LEAF[2])
    for x, y in ((4, 9), (12, 10), (6, 11), (10, 11)):
        im.putpixel((x, y), rgba(LEAF[1])); im.putpixel((x + 1, y), rgba(LEAF[1]))
    for x, y, C, ink in ((4, 4, PINK, PINK_OUT), (12, 4, RED, RED_OUT), (8, 2, GOLD, GOLD_OUT)):
        im.alpha_composite(outline(pad(rows(["a.b", "aab", "abc"], {"a": C[0], "b": C[1], "c": C[2]})), ink), (x - 2, y - 2))
    s.part(lambda x, y: 11 <= y <= 21 and abs(x - 8) <= 3.2 + 1.9 * math.sin((y - 11) / 10 * math.pi), lambda x, y: BLUE[0] if x < 8 else BLUE[1], BLUE_OUT)
    s.box(5, 11, 11, 12, lambda x, y: BLUE[0], BLUE_OUT)
    for x, y in ((6, 16), (8, 16), (10, 16), (7, 17), (9, 17)):
        s.put(x, y, WHITE[0])
    return im


def teaset():
    s = Sprite(26, 15)
    s.part(lambda x, y: ((x - 12.5) / 12.6) ** 2 + ((y - 12) / 2.8) ** 2 <= 1, lambda x, y: WOOD[0] if y < 12 else WOOD[1], WOOD_OUT)
    ell(s, 9, 7.6, 5, 4.4, MINT, MINT_OUT)
    s.part(lambda x, y: 8 <= x <= 10 and 1 <= y <= 3, lambda x, y: MINT[0], MINT_OUT)
    s.part(lambda x, y: 14 <= x <= 16 and abs(y - (8 - (x - 14) * 1.3)) <= 1.2, lambda x, y: MINT[1], MINT_OUT)
    s.part(lambda x, y: 2.4 <= math.hypot(x - 3.4, y - 7.6) <= 3.5 and x < 4, lambda x, y: MINT[1], MINT_OUT)
    s.put(8, 7, WHITE[0]); s.put(10, 7, WHITE[0]); s.put(9, 8, PINK[2]); s.put(9, 6, WHITE[0])
    s.box(18, 7, 23, 11, lambda x, y: WHITE[0] if y > 8 else (226, 168, 112), MINT_OUT)
    s.put(24, 9, MINT_OUT)
    return s.img


def fairy(f):
    """Fairy lights to hang along a wall."""
    im = new(58, 17)
    for a in range(3):
        x0, x1 = 1 + a * 19, 1 + (a + 1) * 19 - 1
        for x in range(x0, x1 + 1):
            im.putpixel((min(57, x), round(swag(x, x0, x1, 2, 6))), rgba((120, 104, 128)))
        for i in range(4):
            x = round(x0 + 2 + i * 14 / 3)
            y = round(swag(x, x0, x1, 2, 6)) + 1
            on = (i + a + f) % 2 == 0
            c, d = BULBS[(i + a * 4) % 4] if False else (((255, 250, 220), (255, 222, 130)) if on else ((248, 214, 150), (226, 168, 100)))
            for dx, dy, cc in ((0, 0, c), (1, 0, d), (0, 1, c), (1, 1, d), (0, 2, d)):
                im.putpixel((x + dx, y + dy), rgba(cc))
            if on:
                for dx, dy in ((-1, 0), (2, 1), (-1, 1), (0, 3)):
                    im.putpixel((x + dx, y + dy), (255, 236, 170, 110))
    for x in (1, 20, 39, 57):
        im.putpixel((x, 1), rgba(GOLD[2])); im.putpixel((x, 2), rgba(GOLD[3]))
    return im


def bunting():
    im = new(58, 17)
    for x in range(58):
        im.putpixel((x, round(swag(x, 0, 57, 1, 4))), rgba((150, 118, 128)))
    for i, x0 in enumerate(range(3, 52, 9)):
        C, ink = ((PINK, PINK_OUT), (MINT, MINT_OUT), (GOLD, GOLD_OUT), (LILAC, LILAC_OUT), (BLUE, BLUE_OUT), (PEACH, (150, 86, 72)))[i % 6]
        y0 = round(swag(x0 + 3.5, 0, 57, 1, 4))
        s = Sprite(58, 17)
        s.part(lambda x, y: x0 <= x <= x0 + 7 and y0 <= y <= y0 + 10 - abs(x - x0 - 3.5) * 2.2, lambda x, y: C[0] if x < x0 + 4 else C[1], ink)
        im.alpha_composite(s.img)
        im.putpixel((x0 + 3, y0 + 3), rgba(C[2])); im.putpixel((x0 + 4, y0 + 3), rgba(C[2]))
    return im


def framed(w, h, paint, frame=WOOD, ink=WOOD_OUT):
    s = Sprite(w, h)
    s.box(0, 0, w - 1, h - 1, lambda x, y: frame[0] if x + y < (w + h) * .4 else frame[1] if x + y < (w + h) * .75 else frame[2], ink)
    inner = new(w - 4, h - 4)
    paint(inner)
    s.img.paste(inner, (2, 2))
    return s.img


def painting_moon():
    def paint(im):
        w, h = im.size
        for y in range(h):
            for x in range(w):
                k = y / h
                c = (70, 74, 138) if k < .3 else (108, 98, 172) if k < .55 else (168, 128, 190)
                if math.hypot(x - w * .68, y - h * .3) < 2.9:
                    c = (255, 246, 206)
                if y > h * .6 - 1.8 * math.sin(x * .36 + .6):
                    c = (84, 92, 146)
                if y > h * .72:                                                                        # the lake, and the moon in it
                    c = (112, 128, 196) if (x + y * 3) % 7 else (150, 160, 220)
                    if abs(x - w * .68) < 2.6 - (y - h * .72) * .4 and y % 2:
                        c = (255, 238, 196)
                im.putpixel((x, y), rgba(c))
        for x, y in ((2, 2), (6, 4), (9, 1), (3, 6)):
            im.putpixel((x, y), rgba((255, 250, 226)))
    return framed(24, 19, paint, GOLD, GOLD_OUT)


def painting_fox():
    def paint(im):
        w, h = im.size
        for y in range(h):
            for x in range(w):
                im.putpixel((x, y), rgba((214, 238, 220) if (x + y) % 7 else (196, 226, 206)))
        fx = rows(["o.......o", "oo.....oo", "oOo...oOo", "oooooooow", "ooeoooeow", "wooooooww", ".wwwkwww.", "..wwwww..", ".ooooooo.", "ooowwwooo", "ooowwwooo"],
                  {"o": (246, 156, 88), "O": (110, 70, 80), "w": (255, 248, 238), "e": (60, 40, 56), "k": (60, 40, 56)})
        im.alpha_composite(fx, ((w - 9) // 2, h - 11))
    return framed(19, 22, paint, CREAMY, CREAMY_OUT)


def mirror():
    """A mirror with a sunburst round it."""
    s = Sprite(25, 25)
    s.part(lambda x, y: math.hypot(x - 12, y - 12) <= (11.8 if round(math.degrees(math.atan2(y - 12, x - 12)) / 22.5) % 2 == 0 else 9) - .2 and
           (math.hypot(x - 12, y - 12) < 8 or abs(((math.degrees(math.atan2(y - 12, x - 12)) + 11.25) % 22.5) - 11.25) < 8.5), lambda x, y: lit(GOLD, x / 25, y / 25, (.4, .8)), GOLD_OUT)
    ell(s, 12, 12, 6.8, 6.8, [(232, 246, 252), (196, 224, 242), (160, 196, 226)], GOLD[3], (.46, .85))
    for k in range(4):
        s.put(9 + k, 12 - k, WHITE[0]); s.put(10 + k, 13 - k, WHITE[0])
    return s.img


def shelf():
    """A little shelf: a cactus, a trailing plant, and a tiny jug of daisies."""
    s = Sprite(34, 28)
    s.box(0, 14, 33, 17, lambda x, y: WOOD[0] if y == 15 else WOOD[1], WOOD_OUT)
    for x in (4, 28):
        s.box(x, 17, x + 1, 21, lambda x, y: WOOD[2], WOOD_OUT)
    for x0, C, ink in ((2, COPPER, WOOD_OUT), (12, WHITE, WHITE_OUT), (24, BLUE, BLUE_OUT)):
        w = 9 if x0 == 12 else 7
        s.box(x0, 8, x0 + w - 1, 14, lambda x, y, C=C, x0=x0: C[0] if x < x0 + 3 else C[1], ink)
    s.part(lambda x, y: 4 <= x <= 7 and 1 <= y <= 8 and not (y == 1 and x in (4, 7)), lambda x, y: LEAF[0] if x < 6 else LEAF[1], LEAF_OUT)     # the cactus
    s.put(5, 0, PINK[1]); s.put(6, 0, PINK[2])
    im = s.img
    lf = new(34, 28)
    for y, r in enumerate(("..a..ab..", ".aabbab.b", "aabbabbcb", "abbcbbccb")):
        for x, ch in enumerate(r):
            if ch != ".":
                lf.putpixel((x + 12, y + 5), rgba(LEAF["abc".index(ch)]))
    im.alpha_composite(outline(lf, LEAF_OUT))
    for x, n in ((11, 13), (14, 7), (20, 16)):                                                         # trailing down over the edge
        for k in range(n):
            xx, y = x + (1 if (k // 3) % 2 else 0), 9 + k
            im.putpixel((xx, y), rgba(LEAF[2]))
            if k % 3 == 1:
                im.putpixel((xx - 1, y), rgba(LEAF[0])); im.putpixel((xx + 1, y), rgba(LEAF[1]))
    for x, y in ((25, 4), (28, 2), (30, 5)):
        line(im, 27, 8, x, y, LEAF[2])
    for x, y in ((25, 4), (28, 2), (30, 5)):
        bloom(im, x, y, WHITE)
    im.putpixel((27, 11), rgba(WHITE[0])); im.putpixel((28, 12), rgba(WHITE[0]))
    return im


def hanging():
    """A trailing plant in a macramé hanger."""
    s = Sprite(22, 40)
    im = s.img
    cord, cord2 = (238, 220, 190), (196, 170, 138)
    for x1 in (4, 17):
        line(im, 11 if x1 > 11 else 10, 1, x1, 15, cord2)
        line(im, 10, 1, x1 - 1 if x1 < 11 else x1 - 1, 15, cord)
    s.part(lambda x, y: math.hypot(x - 10.5, y - 1.5) <= 1.7, lambda x, y: GOLD[1], GOLD_OUT)
    lf = new(22, 40)
    for y, r in enumerate(("....#...#.....", "..##.###..##..", ".####.#######.", "##############", ".############.")):
        for x, ch in enumerate(r):
            if ch == "#":
                lf.putpixel((x + 4, y + 9), rgba(LEAF[0] if (x + y * 2) % 5 < 2 and x < 9 else LEAF[1] if (x * 2 + y) % 5 else LEAF[2]))
    pt = Sprite(22, 40)
    pt.part(lambda x, y: 13 <= y <= 23 and abs(x - 10.5) <= 7.4 - max(0, y - 18) ** 1.5 * .42, lambda x, y: WHITE[0] if x < 9 else WHITE[1] if x < 14 else WHITE[2], WHITE_OUT)
    im.alpha_composite(pt.img)
    for x in range(5, 17):
        s.put(x, 17, LILAC[1] if x % 2 else LILAC[2])
        if x % 3 == 0:
            s.put(x, 18, LILAC[1])
    im.alpha_composite(outline(lf, LEAF_OUT))
    for x, y0, n in ((3, 14, 12), (6, 14, 5), (15, 14, 6), (18, 14, 17)):
        for k in range(n):
            xx = x + (1 if (k // 3) % 2 else 0)
            im.putpixel((min(21, xx), y0 + k), rgba(LEAF[2]))
            if k % 3 == 1:
                im.putpixel((max(0, xx - 1), y0 + k), rgba(LEAF[0])); im.putpixel((min(21, xx + 1), y0 + k), rgba(LEAF[1]))
    s.box(9, 23, 12, 25, lambda x, y: cord, cord2)
    for y in range(26, 31):
        for x in (9, 10, 11, 12):
            if (x + y) % 3 or y < 28:
                s.put(x, y, cord if x < 11 else cord2)
    return im


def photo_frame():
    """A frame for one of the evenings' photographs; the game puts the picture in (18 x 13, from 3, 3)."""
    s = Sprite(24, 19)
    s.box(0, 0, 23, 18, lambda x, y: CREAM[0] if x + y < 18 else CREAM[1], (132, 96, 108))
    s.box(2, 2, 21, 16, lambda x, y: (90, 80, 130), (176, 146, 146))
    return s.img


# ================================================================== the Christmas box
def candy():
    im = new(13, 27)
    pts = [(9 - 3.5 + 3.5 * math.cos(a), 5.4 - 3.8 * math.sin(a)) for a in [math.pi * k / 14 for k in range(15)]][::-1]
    path = [(2, 7)] + pts + [(9, y) for y in range(6, 26)]
    m = {}
    for i, (x, y) in enumerate(path):
        for dx in (0, 1, 2):
            for dy in (0, 1):
                m[(round(x) + dx, round(y) + dy)] = None
    for (x, y) in m:
        if 0 <= x < 13 and 0 <= y < 27:
            r = (x + y) % 6 < 3 if y > 6 else (y - x) % 6 < 3
            c = (RED[1] if r else CREAM[0])
            if (x + 1, y) not in m:
                c = RED[2] if r else CREAM[2]
            im.putpixel((x, y), rgba(c))
    return outline(im, RED_OUT)


def reindeer(f):
    """A wicker reindeer wound with lights."""
    B = [(252, 230, 188), (234, 198, 146), (206, 162, 114), (150, 104, 76)]
    ink = (104, 70, 60)
    s = Sprite(38, 42)
    for hip, knee, foot, back in ((16, 16, 15, 1), (28, 30, 29, 1), (10, 8, 9, 0), (22, 23, 22, 0)):     # the far legs first
        def leg(x, y, hip=hip, knee=knee, foot=foot):
            if not 26 <= y <= 41:
                return False
            c = hip + (knee - hip) * (y - 26) / 7 if y < 33 else knee + (foot - knee) * (y - 33) / 8
            return abs(x - c - .5) <= (2.4 if y < 29 else 1.5)
        s.part(leg, lambda x, y, back=back: (84, 58, 62) if y > 38 else B[2] if back else B[1], ink)
    s.part(lambda x, y: 30 <= x <= 34 and 18 <= y <= 23 and x - 30 <= y - 17, lambda x, y: CREAM[0], ink)      # tail
    s.part(lambda x, y: ((x - 19.5) / 11.5) ** 2 + ((y - 24 - (x - 19.5) * -.04) / 5.6) ** 2 <= 1, lambda x, y: lit(B, (x - 8) / 23, (y - 18) / 12, (.34, .8)), ink)
    s.part(lambda x, y: 11 <= y <= 25 and abs(x - (9.5 + (y - 11) * .32)) <= 2.6 + (y - 11) * .1, lambda x, y: B[0] if x < 9 + (y - 11) * .34 else B[1], ink)
    s.part(lambda x, y: ((x - 7.5) / 5.8) ** 2 + ((y - 11.5) / 3.9) ** 2 <= 1 or (2 <= x <= 6 and 11 <= y <= 14), lambda x, y: B[0] if y < 11 else B[1], ink)     # its head, looking left
    s.part(lambda x, y: 12 <= x <= 17 and 8 <= y <= 11 and y - 7.4 <= (18 - x) * .6, lambda x, y: B[1], ink)
    im = s.img
    for x0, y0, x1, y1 in ((9, 7, 7, 0), (8, 4, 4, 3), (7, 2, 9, 0), (11, 7, 15, 0), (13, 4, 17, 4), (14, 2, 12, 0)):
        line(im, x0, y0, x1, y1, B[3])
    for x, y in ((7, 10), (7, 11)):
        im.putpixel((x, y), rgba((70, 44, 56)))
    im.putpixel((8, 13), rgba(PINK[1])); im.putpixel((9, 13), rgba(PINK[1]))
    for x, y, t in ((1, 11, 0), (2, 11, 1), (1, 12, 1), (2, 12, 1), (1, 13, 2), (2, 13, 2), (0, 12, 1)):
        im.putpixel((x, y), rgba(RED[t]))
    for y in (17, 18, 19):                                                                             # a scarf
        for x in range(7, 17):
            if s.get(x, y)[3] and s.get(x, y)[:3] != ink:
                s.put(x, y, RED[1] if (x + y) % 4 else CREAM[0])
    for y in range(20, 27):
        s.put(13, y, RED[1] if y % 3 else CREAM[0]); s.put(14, y, RED[2])
    for i, (x, y) in enumerate(((17, 20), (19, 26), (20, 22), (23, 27), (24, 20), (27, 25), (29, 21), (11, 14), (16, 24), (28, 30), (10, 31), (7, 0), (15, 0), (4, 3), (17, 4), (25, 23))):
        on = (i + f) % 2 == 0
        im.putpixel((x, y), rgba((255, 252, 224) if on else (246, 196, 108)))
        if on:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= x + dx < 38 and 0 <= y + dy < 42 and im.getpixel((x + dx, y + dy))[3]:
                    im.putpixel((x + dx, y + dy), rgba(mix(im.getpixel((x + dx, y + dy))[:3], (255, 230, 140), .55)))
    return im


def snow_lantern():
    """A lantern with a candle in it, a cap of snow on top."""
    s = Sprite(14, 20)
    s.part(lambda x, y: 2.4 <= math.hypot(x - 6.5, y - 3.2) <= 3.7 and y < 5, lambda x, y: IRON[1], IRON[3])
    s.part(lambda x, y: 3 <= y <= 7 and abs(x - 6.5) <= 2 + (y - 3) * 1.05, lambda x, y: RED[0] if x < 6 else RED[1], RED_OUT)
    s.box(2, 7, 11, 17, lambda x, y: (255, 238, 180) if abs(x - 6.5) < 2.4 else (252, 212, 140), RED_OUT)
    s.box(5, 12, 8, 16, lambda x, y: CREAM[0], (206, 160, 130))
    for x, y, c in ((6, 11, (255, 170, 80)), (7, 11, (255, 196, 96)), (6, 10, (255, 244, 190)), (6, 9, (255, 220, 130))):
        s.put(x, y, c)
    for y in range(8, 17):
        s.put(3, y, RED[2]); s.put(10, y, RED[2])
    s.box(1, 17, 12, 19, lambda x, y: RED[1] if x < 8 else RED[2], RED_OUT)
    return s.img


def potted_fir(f):
    im = new(26, 40)
    b = Sprite(26, 40)
    pot(b, 7, 30, 12, 10, CREAMY, CREAMY_OUT)
    for x in range(9, 17):
        b.put(x, 35, RED[1]); b.put(x, 36, RED[2])
    b.put(12, 34, RED[0]); b.put(13, 34, RED[0]); b.put(11, 37, RED[1]); b.put(14, 37, RED[1])
    im.alpha_composite(b.img)
    im.alpha_composite(fir(26, 40, [(5, 13, 5.5), (11, 20, 8), (17, 27, 11)], 6))
    for i, (x, y) in enumerate(((13, 9), (10, 13), (16, 14), (8, 18), (13, 18), (18, 20), (6, 25), (11, 24), (16, 26), (20, 25), (13, 28))):
        on = (i + f) % 2 == 0
        im.putpixel((x, y), rgba((255, 252, 224) if on else (246, 200, 116)))
        if on:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if im.getpixel((x + dx, y + dy))[3]:
                    im.putpixel((x + dx, y + dy), rgba(mix(im.getpixel((x + dx, y + dy))[:3], (255, 230, 140), .5)))
    st = outline(pad(rows(["..a..", ".aab.", "aaabb", ".abb.", ".a.b."], {"a": GOLD[0], "b": GOLD[1]})), GOLD_OUT)
    im.alpha_composite(st, (9, 0))
    return im


def sleigh():
    """A red sleigh, piled with presents."""
    s = Sprite(54, 38)
    im = s.img
    im.alpha_composite(gift(12, 10, BLUE, BLUE_OUT, GOLD), (17, 3))
    im.alpha_composite(gift(11, 12, PINK, PINK_OUT, CREAM), (28, 0))
    im.alpha_composite(gift(10, 8, FIR, FIR_OUT, RED), (22, 9))
    t = Sprite(54, 38)
    t.part(lambda x, y: ((x - 40) / 5.5) ** 2 + ((y - 13) / 6) ** 2 <= 1, lambda x, y: lit(CARD, (x - 34) / 12), (104, 72, 52))      # and a sack
    t.part(lambda x, y: 38 <= x <= 42 and 5 <= y <= 8, lambda x, y: CARD[0], (104, 72, 52))
    im.alpha_composite(t.img)
    def body(x, y):
        top = 12 + 6 * math.sin(max(0, min(1, (x - 6) / 40)) * math.pi) if x < 46 else 9
        if x < 12:
            top = 17 - (12 - x) * .2
        if x > 40:
            top = 18 - (x - 40) * 1.25
        return 5 <= x <= 49 and top <= y <= 27 - max(0, 11 - x) * .9 - max(0, x - 43) * 1.1
    s.part(body, lambda x, y: RED[0] if y < 18 else RED[1] if y < 24 else RED[2], RED_OUT)
    for x in range(9, 45):                                                                             # gold trim
        y = 21 + round(1.4 * math.sin(x * .5))
        if s.get(x, y)[3]:
            s.put(x, y, GOLD[1])
    for x, y in ((27, 23), (26, 24), (27, 24), (28, 24), (27, 25)):
        s.put(x, y, GOLD[0])
    for x in (15, 38):                                                                                 # runners
        s.box(x, 27, x + 1, 33, lambda x, y: GOLD[2], GOLD_OUT)
    s.part(lambda x, y: 33 <= y <= 35 and 6 <= x <= 48, lambda x, y: GOLD[1], GOLD_OUT)
    s.part(lambda x, y: 3.6 <= math.hypot(x - 6, y - 29.5) <= 5.6 and x < 7, lambda x, y: GOLD[1], GOLD_OUT)
    s.part(lambda x, y: 4.4 <= y - 17 <= 7 and 1 <= x <= 5, lambda x, y: GOLD[1], GOLD_OUT)
    return im


def big_wreath():
    im = new(21, 23)
    r = random.Random(2)
    for y in range(21):
        for x in range(21):
            d = math.hypot(x - 10, y - 10)
            if 5 + r.random() * .5 <= d <= 9 - r.random() * .7:
                im.putpixel((x, y), rgba(FIR[0] if (x * 3 + y * 5) % 7 == 0 else FIR[1] if x + y < 20 else FIR[2]))
    outline(im, FIR_OUT)
    for x, y in ((5, 4), (14, 4), (2, 10), (17, 11), (5, 15), (10, 2)):
        im.putpixel((x, y), rgba(RED[0])); im.putpixel((x + 1, y), rgba(RED[1])); im.putpixel((x, y + 1), rgba(RED[1]))
    for x, y in ((8, 3), (3, 7), (16, 7), (15, 14), (4, 13)):
        im.putpixel((x, y), rgba((255, 246, 200)))
    bow = outline(pad(rows(["aa...aa", "aba.aba", ".aabaa.", ".a.b.a.", "aa...aa"], {"a": RED[1], "b": RED[0]})), RED_OUT)
    im.alpha_composite(bow, (6, 15))
    return im


def paper_star():
    """A big paper star, lit from inside, on a cord."""
    im = new(25, 30)
    for y in range(0, 6):
        im.putpixel((12, y), rgba((150, 118, 128)))
    p = im.load()
    pts = []
    for k in range(10):
        a, r = -math.pi / 2 + k * math.pi / 5, 12.2 if k % 2 == 0 else 5.4
        pts.append((12 + math.cos(a) * r, 17 + math.sin(a) * r))

    def inside(x, y, P):
        c = False
        for i in range(len(P)):
            (x0, y0), (x1, y1) = P[i], P[i - 1]
            if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0:
                c = not c
        return c
    for y in range(30):
        for x in range(25):
            if inside(x + .01, y + .01, pts):
                a = (math.atan2(y - 17, x - 12) + math.pi / 2) % (2 * math.pi / 5)
                d = math.hypot(x - 12, y - 17)
                light = a < math.pi / 5
                c = (255, 244, 196) if d < 3.4 else ((255, 222, 150) if light else (250, 186, 118))
                if d > 8 and not light:
                    c = (240, 158, 104)
                p[x, y] = rgba(c)
    outline(im, (176, 88, 66))
    for k in range(5):
        a = -math.pi / 2 + k * 2 * math.pi / 5
        for r in (4.6, 6.6, 8.6):
            x, y = round(12 + math.cos(a) * r), round(17 + math.sin(a) * r)
            p[x, y] = rgba((255, 252, 226))
    return im


def paper_chain():
    im = new(60, 17)
    cols = [(RED, RED_OUT), (CREAM, (176, 136, 130)), (FIR, FIR_OUT), (PINK, PINK_OUT), (GOLD, GOLD_OUT)]
    link = [".kkkk.", "kaabbk", "ka..bk", "kaabbk", ".kkkk."]
    n = 12
    for i in range(n):
        C, ink = cols[i % 5]
        x = 1 + i * 4.8
        a = 29.5
        y = 1 + 9 * (1 - ((x + 2.5 - a) / a) ** 2)
        im.alpha_composite(rows(link, {"k": ink, "a": C[0], "b": C[1]}), (round(x), round(y)))
    return im


def gingerbread():
    G = [(228, 164, 104), (206, 138, 82), (176, 110, 66), (120, 70, 50)]
    s = Sprite(26, 25)
    s.part(lambda x, y: ((x - 12.5) / 12.6) ** 2 + ((y - 22) / 2.8) ** 2 <= 1, lambda x, y: SNOW[0] if y < 22 else SNOW[1], (150, 150, 186))
    s.box(4, 10, 21, 22, lambda x, y: G[0] if x < 9 else G[1], G[3])
    s.part(lambda x, y: 10 <= x <= 15 and 14 <= y <= 22 and not (y == 14 and x in (10, 15)), lambda x, y: RED[1], RED_OUT)
    s.put(14, 18, GOLD[0])
    for x in (6, 18):
        s.box(x - 1, 14, x + 2, 17, lambda x, y: (255, 236, 160), G[3])
    s.part(lambda x, y: 1 <= y <= 11 and abs(x - 12.5) <= 2 + (y - 1) * 1.08, lambda x, y: SNOW[0] if y < 7 else SNOW[1], (150, 146, 186))
    im = s.img
    for i, x in enumerate(range(3, 24, 3)):                                                            # icing drips, sweets on the roof
        im.putpixel((x, 12), rgba(SNOW[0]))
        if i % 2:
            im.putpixel((x, 13), rgba(SNOW[1]))
    for x, y, C in ((12, 3, RED), (9, 6, FIR), (15, 6, GOLD), (6, 9, PINK), (12, 8, BLUE), (18, 9, RED)):
        im.putpixel((x, y), rgba(C[1])); im.putpixel((x + 1, y), rgba(C[2])); im.putpixel((x, y - 1), rgba(C[0]))
    for y in (20, 21):
        for x in (3, 22):
            im.putpixel((x, y), rgba(RED[1] if y == 20 else CREAM[0]))
    return im


def nutcracker():
    return rows([
        "...kkkkk...",
        "..kbBbbdk..",
        "..kbBbbdk..",
        "..kyyyyyk..",
        ".okkkkkkko.",
        ".wsssssSsw.",
        ".wsesseSww.",
        ".wsSssSSww.",
        ".wwmmmmmww.",
        ".wwtttttww.",
        "..wwwwwww..",
        ".kkyrrrykk.",
        "krrRrrrrddk",
        "krkRyrydkdk",
        "krkRrrrdkdk",
        "krkRyrydkdk",
        "kskyyyyykSk",
        ".kkRrrrdkk.",
        "..kwwkwwk..",
        "..kwwkwWk..",
        "..kwwkwWk..",
        "..kwwkwWk..",
        "..kbbkbbk..",
        "..kbbkbbk..",
        ".kbbbkbbbk.",
        ".kkkkkkkkk.",
    ], {"k": (74, 40, 62), "b": (84, 78, 120), "B": (130, 124, 170), "d": RED[2], "y": GOLD[1], "o": GOLD[2], "s": (252, 216, 190), "S": (236, 182, 158), "e": (60, 36, 56), "m": (92, 60, 66),
        "t": (255, 255, 250), "w": (250, 246, 244), "W": (222, 212, 220), "r": RED[1], "R": RED[0]})


def cocoa():
    s = Sprite(26, 17)
    s.part(lambda x, y: ((x - 12.5) / 12.6) ** 2 + ((y - 14) / 2.8) ** 2 <= 1, lambda x, y: WOOD[0] if y < 14 else WOOD[1], WOOD_OUT)
    for x0, C, ink in ((3, RED, RED_OUT), (13, FIR, FIR_OUT)):
        s.box(x0, 5, x0 + 7, 13, lambda x, y, C=C, x0=x0: C[0] if x < x0 + 3 else C[1] if x < x0 + 6 else C[2], ink)
        s.part(lambda x, y, x0=x0: x0 + 7 <= x <= x0 + 9 and 7 <= y <= 11 and not (x == x0 + 8 and 8 <= y <= 10), lambda x, y, C=C: C[1], ink)
        for x in range(x0 + 1, x0 + 7):
            s.put(x, 6, (142, 90, 70))
        for dx, dy in ((1, 5), (2, 4), (3, 5), (4, 4), (5, 5), (3, 4), (2, 5), (4, 5)):                   # marshmallows
            s.put(x0 + dx, dy, SNOW[0] if (dx + dy) % 3 else PINK[0])
        for x in (x0 + 2, x0 + 4):
            s.put(x, 10, CREAM[0])
        s.put(x0 + 3, 9, CREAM[0]); s.put(x0 + 3, 11, CREAM[0])
    return s.img


def advent():
    """A ring of fir with four red candles."""
    im = new(30, 20)
    s = Sprite(30, 20)
    for x, y0 in ((9, 5), (18, 5)):
        s.box(x, y0, x + 3, 12, lambda px, y, x=x: RED[0] if px < x + 2 else RED[1], RED_OUT)
    im.alpha_composite(s.img)
    im.alpha_composite(leafy(30, 20, [(4.5, 14, 3.6), (9, 12, 3.4), (15, 11.4, 3.4), (21, 12, 3.4), (25.5, 14, 3.6), (21, 16, 3.4), (15, 16.6, 3.4), (9, 16, 3.4)], 5, FIR, FIR_OUT))
    s = Sprite(30, 20)
    for x, y0 in ((5, 7), (22, 7)):
        s.box(x, y0, x + 3, 15, lambda px, y, x=x: RED[0] if px < x + 2 else RED[1], RED_OUT)
    for x, y in ((6, 6), (10, 4), (19, 4), (23, 6)):
        for dx, dy, c in ((0, 0, (110, 70, 70)), (0, -1, (255, 176, 90)), (0, -2, (255, 236, 150)), (0, -3, (255, 214, 110)), (1, -1, (255, 150, 80))):
            s.put(x + dx, y + dy, c)
    im.alpha_composite(s.img)
    for x, y in ((12, 15), (17, 17), (14, 18), (3, 15), (27, 14), (20, 16)):
        im.putpixel((x, y), rgba(RED[1])); im.putpixel((x, y - 1), rgba(RED[0]))
    for x, y in ((11, 18), (18, 14), (25, 17)):
        im.putpixel((x, y), rgba(GOLD[1])); im.putpixel((x + 1, y), rgba(GOLD[2]))
    return im


def garland(f):
    """A swag of fir with lights and red berries."""
    im = new(60, 19)
    r = random.Random(7)
    for a in range(2):
        x0, x1 = 2 + a * 28, 2 + (a + 1) * 28
        for x in range(x0, x1 + 1):
            y = swag(x, x0, x1, 3, 8)
            for dy in range(-2, 3):
                if r.random() < (1 if abs(dy) < 2 else .62):
                    im.putpixel((x, max(0, round(y + dy))), rgba(FIR[0 if dy == -2 or r.random() < .14 else 1 if dy < 1 else 2]))
    im = outline(im, FIR_OUT)
    for i in range(12):
        a = i // 6
        x0, x1 = 2 + a * 28, 2 + (a + 1) * 28
        x = round(x0 + 3 + (i % 6) * 4.4)
        y = round(swag(x, x0, x1, 3, 8)) + (1 if i % 2 else -1)
        if i % 3 == 2:
            im.putpixel((x, y), rgba(RED[0])); im.putpixel((x + 1, y), rgba(RED[1])); im.putpixel((x, y + 1), rgba(RED[1])); im.putpixel((x + 1, y + 1), rgba(RED[2]))
        else:
            on = (i + f) % 2 == 0
            im.putpixel((x, y), rgba((255, 252, 224) if on else (248, 206, 120)))
            if on:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if 0 <= y + dy and im.getpixel((x + dx, y + dy))[3]:
                        im.putpixel((x + dx, y + dy), rgba(mix(im.getpixel((x + dx, y + dy))[:3], (255, 230, 140), .55)))
    for x in (2, 30, 58):
        b = outline(pad(rows(["a.a", "aba", "a.a"], {"a": RED[1], "b": RED[0]})), RED_OUT)
        im.alpha_composite(b, (max(0, min(55, x - 2)), 1))
    return im


def gift_pile():
    im = new(38, 27)
    im.alpha_composite(gift(15, 13, LILAC, LILAC_OUT, GOLD), (20, 9))
    im.alpha_composite(gift(17, 11, RED, RED_OUT, CREAM), (2, 11))
    im.alpha_composite(gift(12, 9, MINT, MINT_OUT, PINK), (11, 1))
    return im


def snowglow():
    """A small snow bear, sat down with a scarf on."""
    s = Sprite(26, 25)
    ink = (134, 146, 190)
    ell(s, 12.5, 18, 10, 6.8, SNOW, ink, (.44, .86))
    for x in (5, 17):
        ell(s, x + 1, 3.6, 2.9, 2.9, SNOW, ink)
    ell(s, 12.5, 9, 8.6, 7.4, SNOW, ink, (.5, .9))
    ell(s, 12.5, 11, 3.6, 2.6, [SNOW[0], SNOW[0], SNOW[1]], SNOW[2])
    for x, y, c in ((9, 8, (70, 66, 104)), (9, 9, (70, 66, 104)), (16, 8, (70, 66, 104)), (16, 9, (70, 66, 104)), (12, 10, (70, 66, 104)), (13, 10, (70, 66, 104)), (7, 11, PINK[1]), (18, 11, PINK[1])):
        s.put(x, y, c)
    s.part(lambda x, y: 14 <= y <= 17 and 5 <= x <= 20, lambda x, y: RED[1] if x % 4 else CREAM[0], RED_OUT)
    s.part(lambda x, y: 16 <= x <= 19 and 16 <= y <= 22, lambda x, y: RED[1] if y % 3 else CREAM[0], RED_OUT)
    for x in (4, 19):
        ell(s, x + 1.5, 21.5, 3.2, 2.8, SNOW, ink)
    return s.img


# ------------------------------------------------------------------ thank-yous from Dr. Nora, for finding the valley's bugs (wildlife.js)
def bug_picture():
    """Three butterflies, painted and framed."""
    from world.bugs import OPEN, FLIES

    def paint(im):
        w, h = im.size
        for y in range(h):
            for x in range(w):
                im.putpixel((x, y), rgba((255, 250, 236) if (x * 3 + y * 5) % 11 else (246, 236, 218)))
        for k, x, y in (("hollyblue", 1, 1), ("brimstone", 12, 1), ("peacock", 6, 10)):
            A, B, C, body, ink = FLIES[k]
            f = rows(OPEN, {"A": A, "B": B, "C": C, "k": ink})
            im.alpha_composite(f, (x, y))
    return framed(27, 23, paint)


def firefly_jar(f):
    """A jam jar with its lid off, and the fireflies that moved in."""
    s = Sprite(17, 21)
    G = [(255, 252, 214), (238, 236, 176), (206, 214, 160)]
    s.part(lambda x, y: 1 <= x <= 15 and 5 <= y <= 19 and not (x in (1, 15) and y in (5, 19)) and not (x in (1, 15) and y == 6),
           lambda x, y: G[0] if math.hypot(x - 8, y - 13) < 4.6 else G[1] if x < 11 else G[2], (104, 128, 122))
    s.box(3, 2, 13, 5, lambda x, y: (240, 250, 246) if x < 8 else (206, 226, 222), (104, 128, 122))
    for y in range(8, 17):
        s.put(3, y, (255, 255, 252))
    s.put(4, 8, (255, 255, 252))
    for x, y in ((4, 17), (6, 18), (8, 17), (10, 18), (12, 17), (5, 16), (11, 16), (9, 18), (7, 18)):         # a little moss at the bottom
        s.put(x, y, LEAF[1]); s.put(x, 18, LEAF[2])
    for i, (x, y) in enumerate(((6, 9), (11, 11), (7, 14))):
        on = (i + f) % 2 == 0
        y -= f if i == 1 else 0
        s.put(x, y, (92, 58, 72)); s.put(x + 1, y, (92, 58, 72)); s.put(x, y + 1, (255, 214, 60) if on else (214, 176, 96)); s.put(x + 1, y + 1, (255, 236, 120) if on else (196, 160, 90))
    im = s.img
    for x, y in ((2, 6), (3, 6), (4, 6), (12, 6), (13, 6), (14, 6)):                                          # string round the neck
        im.putpixel((x, y), rgba((206, 120, 130)))
    for x in range(5, 12):
        im.putpixel((x, 6), rgba((232, 146, 152)))
    for x, y in ((12, 7), (13, 8), (12, 9), (14, 7)):
        im.putpixel((x, y), rgba((206, 88, 108)))
    return im


def bug_jar(k):
    """One of the bugs she's caught, in a big jar with a twig, some moss and a cloth lid (so it can breathe)."""
    from world import bugs as BG
    s = Sprite(23, 27)
    G = [(240, 252, 252), (218, 240, 244), (190, 220, 230)]
    ink = (96, 120, 134)
    s.part(lambda x, y: 1 <= x <= 21 and 7 <= y <= 25 and not (x in (1, 21) and y in (7, 8, 25)), lambda x, y: G[0] if x + (y - 7) * .35 < 9 else G[1] if x < 17 else G[2], ink)
    for x in range(3, 20):                                                                  # moss, and a bit of a mound
        top = 22 - (1 if 5 < x < 12 else 0) + (1 if x in (3, 19) else 0)
        for y in range(top, 25):
            s.put(x, y, LEAF[0] if y == top and x % 3 else LEAF[1] if y < 24 else LEAF[2])
    im = s.img
    how = "ground" if k in GROUND_BUGS else "twig"
    if how == "twig":                                                                       # a twig to sit on
        for x, y in ((5, 21), (6, 20), (7, 19), (8, 18), (9, 17), (10, 16), (11, 15), (12, 14), (13, 13), (14, 12), (15, 11), (10, 17), (11, 18), (12, 18)):
            im.putpixel((x, y), rgba(WOOD[2])); im.putpixel((x, y + 1), rgba(WOOD_OUT))
        for x, y in ((16, 10), (17, 10), (16, 11), (17, 11), (13, 17), (14, 17), (13, 18)):
            im.putpixel((x, y), rgba(LEAF[0] if x % 2 else LEAF[1]))
    tiny = BG.small()
    b = tiny[{"stagbeetle": "stagbeetle0"}.get(k, k + "0")]
    if how == "ground":
        im.alpha_composite(b, (11 - b.width // 2, 24 - b.height))
    else:
        im.alpha_composite(b, (max(2, 11 - b.width // 2), max(8, 15 - b.height // 2)))
    for y in range(10, 20):                                                                 # the shine on the glass, over everything
        im.putpixel((3, y), (255, 255, 255, 235))
    im.putpixel((4, 10), (255, 255, 255, 235)); im.putpixel((19, 20), (255, 255, 255, 190)); im.putpixel((19, 21), (255, 255, 255, 190))
    L = Sprite(23, 27)                                                                      # the cloth, tied on with string
    C = [(255, 246, 240), (240, 150, 160), (214, 104, 124)]
    L.part(lambda x, y: (3 <= x <= 19 and 1 <= y <= 5 and not (x in (3, 19) and y == 1)) or (2 <= x <= 20 and y in (7, 8) and (x + y) % 4), lambda x, y: C[2] if (x // 2 + y // 2) % 2 and y > 5 else C[1] if (x // 2 + y // 2) % 2 else C[0], (150, 74, 96))
    im.alpha_composite(L.img)
    for x in range(3, 20):
        im.putpixel((x, 6), rgba((232, 196, 120) if x % 2 else (196, 150, 84)))
    return im


def mobile(f):
    """Paper butterflies on threads, turning in the warm air. She sent the instructions as well."""
    im = new(36, 34)
    s = Sprite(36, 34)
    s.box(3, 4, 32, 6, lambda x, y: WOOD[1] if y < 5 else WOOD[2], WOOD_OUT)
    im.alpha_composite(s.img)
    for y in range(0, 4):
        im.putpixel((17, y), rgba((206, 186, 170))); im.putpixel((18, y), rgba((206, 186, 170)))
    P = [((255, 176, 196), (232, 112, 150)), ((255, 226, 130), (236, 176, 74)), ((170, 206, 255), (108, 150, 236)), ((196, 236, 176), (120, 188, 124))]
    for i, (x, y) in enumerate(((6, 13), (14, 22), (23, 15), (30, 24))):
        for yy in range(7, y - 1):
            im.putpixel((x, yy), rgba((214, 196, 180)))
        a, b = P[i]
        wide = (i + f) % 2 == 0
        shape = ["aa.aa", "aaBaa", "aaBaa", ".bBb.", "bb.bb"] if wide else [".a.a.", ".aBa.", ".aBa.", ".bBb.", ".b.b."]
        for r, row in enumerate(shape):
            for c, ch in enumerate(row):
                if ch != "." and 0 <= x - 2 + c < 36:
                    im.putpixel((x - 2 + c, y - 1 + r), rgba(a if ch == "a" else b if ch == "b" else (94, 62, 80)))
    return im


def golden_beetle():
    """For finding every last one: a beetle on a plinth, very pleased with itself."""
    from world import morebugs
    im = new(40, 46)
    s = Sprite(40, 46)
    s.box(6, 40, 33, 45, lambda x, y: STONE[1] if y < 42 else STONE[2], STONE_OUT)
    s.box(10, 33, 29, 40, lambda x, y: STONE[0] if x < 15 else STONE[1] if x < 25 else STONE[2], STONE_OUT)
    for x in range(14, 26):
        s.put(x, 36, GOLD[1]); s.put(x, 37, GOLD[2])
    im.alpha_composite(s.img)
    b = morebugs.scarab()
    im.alpha_composite(b, (1, 0))
    return im


GROUND_BUGS = {"snail", "pillbug", "hermit", "grasshopper", "chafer", "stagbeetle", "ladybird", "cricket", "rhino", "worm", "scarab", "skater", "mantis"}
JARRED = ("cabbage", "brimstone", "hollyblue", "peacock", "paintedlady", "swallowtail", "apollo", "ladybird", "bumblebee", "grasshopper", "dragonfly", "chafer", "snail", "pillbug", "stickinsect", "hermit", "tigermoth",
          "stagbeetle", "moonmoth", "admiral", "orangetip", "emperor", "hawkmoth", "cinnabar", "atlas", "frostmoth", "demoiselle", "skater", "cricket", "mantis", "cicada", "rhino", "worm", "leafinsect", "scarab", "morpho", "glasswing", "jewelbeetle", "weevil")


def bug_hotel():
    """Three floors, a roof, and something for everybody: canes, bark, pine cones, moss."""
    s = Sprite(35, 43)
    for x in (4, 27):
        s.box(x, 36, x + 3, 41, lambda a, b: WOOD[1] if a < x + 2 else WOOD[2], WOOD_OUT)
    s.box(3, 11, 31, 37, lambda x, y: (112, 72, 64), WOOD_OUT)
    r = random.Random(4)
    for cy in (15, 20):                                                                                      # canes, end on
        for cx in range(6, 15, 4):
            ell(s, cx, cy, 2.2, 2.2, [(244, 220, 160), (222, 188, 124), (190, 150, 96)], (136, 96, 66)); s.put(cx, cy, (84, 54, 50)); s.put(cx + 1, cy, (110, 74, 60))
    for i, y in enumerate((14, 17, 20)):                                                                      # logs with holes in
        s.box(18, y - 1, 30, y + 2, lambda x, yy, i=i: lit([(214, 160, 112), (186, 130, 92), (152, 100, 80)], (x - 18) / 13, (yy - y + 1) / 4), (112, 70, 58))
        for x in (20 + i, 24, 28 - i): s.put(x, y, (84, 50, 50)); s.put(x, y + 1, (120, 78, 62))
    s.box(3, 22, 31, 24, lambda x, y: WOOD[0] if y < 23 else WOOD[1], WOOD_OUT)
    for y in range(26, 36):                                                                                  # moss and leaves; pine cones
        for x in range(5, 15):
            s.put(x, y, r.choice(LEAF[:3]) if (x + y) % 3 else LEAF[3] if len(LEAF) > 3 else LEAF[2])
    for cx in (20, 26):
        for y in range(26, 35):
            hw = 2.9 * math.sin((y - 25) / 10.5 * math.pi) + .5
            for x in range(17, 31):
                if abs(x - cx) <= hw: s.put(x, y, (176, 122, 88) if (x + y) % 3 else (118, 74, 64))
    s.box(15, 22, 17, 37, lambda x, y: WOOD[0] if x < 17 else WOOD[1], WOOD_OUT)
    s.part(lambda x, y: 1 <= y <= 12 and abs(x - 17) <= 2 + (y - 1) * 1.36, lambda x, y: RED[0] if x + y < 18 else RED[1] if x < 23 else RED[2], RED_OUT)
    for y in (5, 9):
        for x in range(1, 34):
            if abs(x - 17) <= 1 + (y - 1) * 1.36 - 1: s.put(x, y, mix(RED[2], RED_OUT, .25))
    ell(s, 17, 8, 2.4, 2.4, [(255, 246, 226), (240, 224, 204), (214, 190, 180)], RED_OUT); s.put(17, 8, (84, 50, 50)); s.put(16, 8, (84, 50, 50)); s.put(17, 9, (84, 50, 50))
    s.put(12, 24, (238, 82, 72)); s.put(13, 24, (238, 82, 72)); s.put(12, 23, (238, 82, 72)); s.put(13, 23, (62, 40, 58))    # a guest
    return s.img


def butterfly_bush():
    """A buddleia: arching stems, long purple cones."""
    im = leafy(47, 44, [(23, 30, 11), (13, 33, 8.5), (33, 33, 8.5), (23, 36, 8), (16, 25, 7), (31, 25, 7)], seed=7)
    P = [(232, 206, 255), (188, 146, 240), (146, 104, 212), (104, 72, 168)]
    r = random.Random(3)
    for x0, y0, x1, y1 in ((23, 24, 23, 3), (17, 26, 9, 7), (29, 26, 37, 7), (12, 31, 2, 19), (34, 31, 44, 19), (20, 30, 16, 17), (27, 30, 31, 17)):
        L = math.hypot(x1 - x0, y1 - y0)
        for i in range(int(L * .35) + 1):
            line(im, x0, y0, x0 + (x1 - x0) * .4, y0 + (y1 - y0) * .4, LEAF[2])
        q = new(im.width, im.height)
        for i in range(int(L * 2)):
            k = i / (L * 2)
            if k < .3: continue
            cx, cy, w = x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 3.1 * (1 - (k - .3) / .7) ** .7 + .5
            for dy in range(-4, 5):
                for dx in range(-4, 5):
                    X, Y = round(cx) + dx, round(cy) + dy
                    if math.hypot(dx, dy) <= w and 0 <= X < q.width and 0 <= Y < q.height:
                        q.putpixel((X, Y), rgba(P[0] if dx + dy < -1.4 and (X + Y) % 2 else P[2] if dx + dy > 1.5 else P[1]))
        q = outline(q, P[3])
        for _ in range(5):
            X, Y = r.randrange(q.width), r.randrange(q.height)
            if q.getpixel((X, Y))[:3] == P[1]: q.putpixel((X, Y), rgba((255, 214, 150)))
        im.alpha_composite(q)
    return im


OUT = {"bench": bench, "swing": (swing, (-1, 0, 1)), "lights": (lights, (0, 1)), "gnome": gnome, "pinwheel": (pinwheel, (0, 1, 2)), "birdbath": birdbath, "bird": (bird, (0, 1)), "fountain": (fountain, (0, 1, 2)),
       "barrel": barrel, "tulips": tulips, "arch": arch, "picnic": picnic, "stones": stones, "toadstools": toadstools, "flamingo": flamingo, "picket": picket, "well": well, "tent": tent,
       "hotel": bug_hotel, "buddleia": butterfly_bush, "goldbug": golden_beetle}
IN = {"monstera": monstera, "cactus": cactus, "lamp": lamp, "rug_heart": rug_heart, "rug_cloud": rug_cloud, "beanbag": beanbag, "cattree": cattree, "gramophone": gramophone, "books": books, "candles": candles,
      "vase": vase, "teaset": teaset, "fairy": (fairy, (0, 1)), "bunting": bunting, "moon": painting_moon, "fox": painting_fox, "mirror": mirror, "shelf": shelf, "hanging": hanging, "photo": photo_frame,
      "bugpic": bug_picture, "jar": (firefly_jar, (0, 1)), "mobile": (mobile, (0, 1))}
XMAS = {"candy": candy, "reindeer": (reindeer, (0, 1)), "snowlan": snow_lantern, "potfir": (potted_fir, (0, 1)), "sleigh": sleigh, "wreath": big_wreath, "star": paper_star, "chain": paper_chain, "ginger": gingerbread,
        "nut": nutcracker, "cocoa": cocoa, "advent": advent, "garland": (garland, (0, 1)), "gifts": gift_pile, "bear": snowglow}


JARS = {"jar_" + k: (lambda k=k: bug_jar(k)) for k in JARRED}


def sprites(*sets):
    out = {}
    for d in sets or (OUT, IN, XMAS, VALLEY, GNOMES, JARS):
        for k, v in d.items():
            if isinstance(v, tuple):
                for i, a in enumerate(v[1]):
                    out[f"d_{k}{i}"] = v[0](a)
            else:
                out["d_" + k] = v()
    return out


def pack(sp, width=512):
    order = sorted(sp, key=lambda n: (-sp[n].height, -sp[n].width))
    rects, x, y, shelf = {}, 0, 0, 0
    for n in order:
        im = sp[n]
        if x + im.width > width:
            x, y, shelf = 0, y + shelf + 1, 0
        rects[n] = [x, y, im.width, im.height]
        x += im.width + 1
        shelf = max(shelf, im.height)
    S = new(width, y + shelf)
    for n, r in rects.items():
        S.paste(sp[n], (r[0], r[1]))
    return S, rects


def main():
    if "--look" in sys.argv:
        i = sys.argv.index("--look")
        which = {"in": IN, "out": OUT, "xmas": XMAS, "valley": VALLEY, "gnomes": GNOMES, "jars": JARS}.get(sys.argv[i + 2] if len(sys.argv) > i + 2 else "", None)
        sp = sprites(which) if which else sprites()
        z, W = 6, 1500
        rowsz, x, y, sh = [], 8, 8, 0
        for n, im in sp.items():
            w, h = im.width * z, im.height * z
            if x + w > W:
                x, y, sh = 8, y + sh + 16, 0
            rowsz.append((n, x, y)); x += w + 16; sh = max(sh, h)
        bg = {"in": (222, 178, 130, 255), "xmas": (206, 218, 240, 255)}.get(sys.argv[i + 2] if len(sys.argv) > i + 2 else "", (146, 196, 122, 255))
        S = Image.new("RGBA", (W, y + sh + 8), bg)
        for n, x, y in rowsz:
            S.alpha_composite(sp[n].resize((sp[n].width * z, sp[n].height * z), 0), (x, y))
        S.convert("RGB").save(sys.argv[i + 1])
        print(S.size)
        return
    S, rects = pack(sprites())
    both = new(S.width, S.height * 2)                       # and under them, all of them again, turned round (each where its twin is)
    both.paste(S, (0, 0))
    for x, y, w, h in rects.values():
        both.paste(S.crop((x, y, x + w, y + h)).transpose(Image.FLIP_LEFT_RIGHT), (x, y + S.height))
    S = both
    S.save(os.path.join(ZONE, "wild", "decor.png"), optimize=True)
    with open(os.path.join(ZONE, "wild", "decor.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    print(len(rects), "pictures,", S.size, os.path.getsize(os.path.join(ZONE, "wild", "decor.png")) // 1024, "KB")


if __name__ == "__main__":
    main()
