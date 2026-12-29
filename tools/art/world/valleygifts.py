"""What's in the dormouse's presents (game/zone/presents.js): two one-off things for the
cabin and the ranch from each part of the valley, and the present itself. The things go on
the decorations' sheet (world/decor.py, set "valley"); the present is icons.

    python3 -m world.decor                          the sheet, these included
    python3 -m world.decor --look out.png valley    these, big, to look at
    python3 -m world.valleygifts                    the present: icons/parcel*.png
"""
import json
import math
import os
import random
import sys

from PIL import Image

from world.cabin import (BLUE, BLUE_OUT, COPPER, CREAMY, CREAMY_OUT, DARK, DARK_OUT, IRON, LEAF, LILAC, PINK, PINK_OUT, STONE, STONE_OUT,
                         WOOD, WOOD_OUT)
from world.hearth import CREAM, GOLD, RED, RED_OUT, ZONE, new, outline, rgba, rows
from world.paint import mix
from world.town import Sprite

LEAF_OUT = (34, 74, 58)
LILAC_OUT = (84, 64, 130)
GOLD_OUT = (140, 84, 44)
WHITE = [(255, 255, 252), (246, 240, 236), (222, 212, 214), (184, 170, 182)]
WHITE_OUT = (116, 96, 116)
WATER = [(222, 248, 252), (160, 220, 240), (110, 184, 224), (76, 142, 196)]
STRAW = [(255, 236, 166), (244, 208, 118), (220, 170, 84), (176, 122, 66)]
STRAW_OUT = (122, 76, 50)
BRASS = [(255, 244, 190), (250, 206, 108), (222, 156, 70), (168, 104, 56)]
BRASS_OUT = (110, 64, 46)
BARK = [(206, 158, 116), (172, 122, 90), (138, 94, 74), (104, 68, 60)]
BARK_OUT = (70, 44, 46)
MOSS = [(176, 220, 122), (128, 188, 98), (88, 150, 86), (56, 110, 76)]


def lit(ramp, u, v=0.0, cuts=(.3, .68)):
    k = u * .72 + v * .5
    return ramp[0] if k < cuts[0] else ramp[1] if k < cuts[1] else ramp[2]


def ell(s, cx, cy, rx, ry, ramp, ink, cuts=(.3, .68)):
    s.part(lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
           lambda x, y: lit(ramp, (x - cx + rx) / (2 * rx), (y - cy + ry) / (2 * ry), cuts), ink)


def dots(s, pts, c):
    for x, y in pts:
        s.put(x, y, c)


def bloom(s, x, y, C, core=(255, 226, 120)):
    """A round little flower, five petals' worth in five pixels."""
    for dx, dy, t in ((0, -1, 0), (-1, 0, 0), (1, 0, 1), (0, 1, 2), (-1, -1, 1), (1, -1, 1), (-1, 1, 2), (1, 1, 2)):
        s.put(x + dx, y + dy, C[t])
    s.put(x, y, core)


def puff(s, circles, ramp, ink, seed=1):
    """A clump of leaves under a flower or two."""
    q = new(s.w, s.h)
    r = random.Random(seed)
    for cx, cy, rad in circles:
        for y in range(s.h):
            for x in range(s.w):
                if math.hypot(x - cx, y - cy) <= rad:
                    k = ((x - cx) + (y - cy) * 1.3) / rad
                    q.putpixel((x, y), rgba(ramp[0] if k < -.7 else ramp[1] if k < .55 else ramp[2]))
    for _ in range(int(s.w * s.h * .06)):
        x, y = r.randrange(1, s.w - 1), r.randrange(1, s.h - 1)
        if q.getpixel((x, y))[3]:
            q.putpixel((x, y), rgba(ramp[0] if r.random() < .5 else ramp[2]))
    s.img.alpha_composite(outline(q, ink))


# ================================================================== Whisperwood
def fairy_door():
    """An old stump with a round pink door in it, a lit window, and a step."""
    s = Sprite(36, 37)
    # the stump: wide at the roots, mossy on top
    def body(x, y):
        if not 8 <= y <= 35:
            return False
        k = max(0, (y - 24) / 11)
        half = 12.4 + k ** 1.7 * 4.4
        low = 35 if abs(x - 17.5) < 13 else 34
        gap = y > 33 and x in (6, 28)
        return abs(x - 17.5) <= half and y <= low and not gap
    s.part(body, lambda x, y: BARK[0] if x < 9 else BARK[1] if x < 25 else BARK[2], BARK_OUT)
    for x0, y0, y1 in ((8, 16, 24), (24, 14, 20), (28, 22, 30), (7, 28, 33), (23, 29, 33), (26, 30, 34)):          # the grain
        for y in range(y0, y1):
            s.put(x0 + (1 if (y + x0) % 7 > 4 else 0), y, BARK[2] if x0 < 20 else BARK[3])
    ell(s, 17.5, 8, 13, 4.8, [(248, 218, 168), (232, 192, 140), (212, 166, 116)], BARK_OUT, (.36, .8))            # the cut top
    for rx, ry in ((8.6, 2.8), (4.6, 1.3)):
        for i in range(90):
            a = i / 90 * math.tau
            s.put(round(17.5 + rx * math.cos(a)), round(8 + ry * math.sin(a)), (214, 170, 120))
    # moss hanging over the rim, longer on the left
    drip = {5: 13, 6: 16, 7: 15, 8: 17, 9: 16, 10: 14, 11: 15, 12: 14, 24: 14, 25: 16, 26: 18, 27: 17, 28: 19, 29: 16, 30: 13}
    for x, y1 in drip.items():
        rim = 8 + 4.8 * math.sqrt(max(0, 1 - ((x - 17.5) / 13) ** 2))
        for y in range(round(rim), y1 + 1):
            s.put(x, y, MOSS[3] if y == y1 else MOSS[0] if y == round(rim) else MOSS[1] if x < 20 else MOSS[2])
    for x, y in ((6, 6), (7, 5), (8, 5), (9, 4), (27, 11), (26, 11), (6, 7), (7, 6), (8, 6), (5, 8), (6, 9), (7, 10)):
        s.put(x, y, MOSS[0] if (x + y) % 3 else MOSS[1])
    # the door
    def arch(cx, half, top, bot):
        return lambda x, y: top <= y <= bot and abs(x - cx) <= (half if y >= top + half else math.sqrt(max(0, half * half - (top + half - y) ** 2)))
    s.part(arch(15.5, 6.6, 16, 34), lambda x, y: STONE[0] if x < 14 else STONE[1], STONE_OUT)
    s.part(arch(15.5, 4.7, 18, 34), lambda x, y: PINK[1] if x < 15 else PINK[2], PINK_OUT)
    for y in range(22, 34):
        s.put(14, y, PINK[2]); s.put(17, y, PINK[3])
    s.box(14, 21, 17, 24, lambda x, y: (255, 240, 170), PINK_OUT)
    dots(s, [(18, 28)], GOLD[0]); dots(s, [(18, 29)], GOLD[2])
    # a window, lit
    ell(s, 26, 25, 3.3, 3.3, [(255, 250, 206), (255, 226, 130), (250, 190, 96)], STONE_OUT, (.4, .9))
    for i in range(-2, 3):
        s.put(26, 25 + i, (150, 96, 74)); s.put(26 + i, 25, (150, 96, 74))
    # a step, a toadstool each side, and a fern
    s.part(lambda x, y: 34 <= y <= 36 and 10 <= x <= 21, lambda x, y: STONE[0] if y < 35 else STONE[2], STONE_OUT)
    for x0, y0, w in ((3, 28, 7), (25, 31, 6)):
        s.box(x0 + w // 2 - 1, y0 + 2, x0 + w // 2 + 1, y0 + 6 if y0 < 30 else 36, lambda x, y: CREAM[1], CREAMY_OUT)
        s.part(lambda x, y, x0=x0, y0=y0, w=w: y0 <= y <= y0 + 3 and abs(x - x0 - w / 2 + .5) <= w / 2 - (1.6 if y == y0 else 0), lambda x, y: RED[0] if (x * 3 + y) % 5 else CREAM[0], RED_OUT)
    return s.img


def toadstool_lamp():
    """A toadstool, lit from inside, on a little wooden base."""
    s = Sprite(21, 24)
    ink = (150, 70, 84)
    s.part(lambda x, y: 10 <= y <= 20 and abs(x - 10) <= 2.6 + max(0, y - 16) * .32, lambda x, y: (255, 248, 222) if x < 11 else (250, 226, 186), (170, 118, 100))
    def cap(x, y):
        return y <= 11 and ((x - 10) / 9.8) ** 2 + ((y - 11) / 10.2) ** 2 <= 1
    s.part(cap, lambda x, y: (255, 206, 176) if math.hypot(x - 9, y - 9) < 4.6 else (252, 152, 142) if math.hypot(x - 8, y - 8) < 7.6 else (228, 104, 118), ink)
    s.part(lambda x, y: 10 <= y <= 13 and ((x - 10) / 8.8) ** 2 + ((y - 10.6) / 2.6) ** 2 <= 1, lambda x, y: (255, 246, 200) if 5 < x < 14 else (255, 224, 158), ink)
    for x, y, r in ((6, 6, 1.6), (12, 4, 1.4), (14, 8, 1.6), (9, 9, 1.0), (3, 9, .9)):
        for yy in range(12):
            for xx in range(21):
                if math.hypot(xx - x, yy - y) <= r and cap(xx, yy):
                    s.put(xx, yy, (255, 252, 232) if xx <= x else (255, 232, 206))
    s.part(lambda x, y: 20 <= y <= 23 and abs(x - 10) <= 5.6 + (.8 if y > 20 else 0), lambda x, y: WOOD[0] if y < 22 else WOOD[2], WOOD_OUT)
    dots(s, [(6, 19), (7, 18), (13, 19), (14, 18), (14, 19)], MOSS[1]); dots(s, [(5, 19), (15, 19)], MOSS[2])
    return s.img


# ================================================================== Clover Meadow
def skep(f):
    """A straw beehive on a stand, with two bees who can't agree which way round to go."""
    s = Sprite(34, 38)
    for x in (7, 24):
        s.box(x, 29, x + 2, 37, lambda a, b: WOOD[1], WOOD_OUT)
    s.box(4, 27, 29, 30, lambda x, y: WOOD[0] if y < 29 else WOOD[2], WOOD_OUT)
    def hive(x, y):
        return 4 <= y <= 27 and ((x - 16.5) / 11.2) ** 2 + (max(0, 17 - y) / 13) ** 2 <= 1
    def straw(x, y):
        # coils: each one a fat rope, light on its shoulder
        band = (y + round(((x - 16.5) / 11) ** 2 * 1.4)) % 4
        t = lit([0, 1, 2], (x - 5) / 23, 0, (.2, .5))
        c = STRAW[min(3, t + (0 if band in (0, 1) else 1))] if band != 3 else STRAW[3]
        return STRAW[0] if band == 0 and (x + y) % 3 == 0 and x < 18 else c
    s.part(hive, straw, STRAW_OUT)
    s.part(lambda x, y: 20 <= y <= 27 and abs(x - 16.5) <= (3.6 if y > 22 else 2.2), lambda x, y: (92, 54, 50), STRAW_OUT)
    s.box(14, 2, 19, 5, lambda x, y: STRAW[0] if x < 17 else STRAW[1], STRAW_OUT)
    for x, y in ((7, 26), (25, 26)):
        bloom(s, x, y, [(255, 255, 252), (255, 250, 240), (232, 222, 226)])
    dots(s, [(4, 27), (5, 28), (9, 27), (23, 28), (27, 27), (28, 28)], MOSS[1])
    bee = {"y": (255, 214, 78), "k": (74, 48, 54), "w": (236, 246, 255), "W": (200, 222, 244)}
    A, B = [".ww..", "wWw..", ".ykyk", "yykyk", ".ykyk"], [".....", "www..", ".ykyk", "yykyk", ".ykyk"]
    at = [((1, 13), (28, 8)), ((2, 10), (27, 11)), ((0, 11), (29, 9))][f]
    s.img.alpha_composite(rows(A if f != 1 else B, bee), at[0])
    s.img.alpha_composite(rows(B if f != 1 else A, bee).transpose(Image.FLIP_LEFT_RIGHT), at[1])
    return s.img


def rug_daisy():
    """A great big daisy to stand on."""
    w, h = 50, 40
    im = new(w, h)
    cx, cy = 24.5, 19.5
    n = 12
    for y in range(h):
        for x in range(w):
            dx, dy = (x - cx) / 24.2, (y - cy) / 19.2
            d, a = math.hypot(dx, dy), math.atan2(dy, dx)
            k = (a / math.tau * n + .5) % 1
            reach = .80 + .19 * abs(math.sin(k * math.pi)) ** .55
            if d > reach:
                continue
            if d < .33:
                c = (255, 226, 112) if dx + dy < -.12 else (248, 196, 82) if dx + dy < .2 else (230, 164, 70)
                if (x * 2 + y * 3) % 7 == 0:
                    c = (222, 148, 62)
            else:
                seam = min(k, 1 - k)
                c = WHITE[2] if seam * math.tau / n * d * 21 < .62 else WHITE[1] if d < .45 or k > .74 else WHITE[0]
                if d > reach - .08:
                    c = WHITE[1]
                if (x + y * 2) % 9 == 0 and c == WHITE[0]:
                    c = (250, 246, 240)
            im.putpixel((x, y), rgba(c))
    for i in range(80):                                                                                       # a stitched ring round the middle
        a = i / 80 * math.tau
        im.putpixel((round(cx + .335 * 24.2 * math.cos(a)), round(cy + .335 * 19.2 * math.sin(a))), rgba((206, 140, 66)))
    return outline(im, (172, 156, 176))


# ================================================================== Bramblebrook
def street_lamp():
    """One of the village lamps, with a basket of flowers hung on it."""
    s = Sprite(30, 56)
    G = [(118, 158, 150), (82, 122, 120), (58, 92, 98), (44, 70, 82)]
    ink = (32, 48, 62)
    s.part(lambda x, y: 51 <= y <= 55 and abs(x - 10) <= 5.4 - (55 - y) * .5, lambda x, y: G[0] if x < 9 else G[1], ink)
    s.part(lambda x, y: 18 <= y <= 52 and abs(x - 10) <= (1.6 if y < 44 else 2.6), lambda x, y: G[0] if x < 10 else G[2], ink)
    s.box(7, 43, 13, 45, lambda x, y: G[0], ink)
    s.box(7, 23, 13, 25, lambda x, y: G[0], ink)
    for x in range(12, 24):                                                                                    # the arm, and its curl
        s.put(x, 25 - (1 if x > 20 else 0), ink); s.put(x, 26 - (1 if x > 20 else 0), G[1])
    dots(s, [(13, 29), (14, 28), (15, 27), (12, 30)], ink)
    # the lantern
    s.part(lambda x, y: 6 <= y <= 17 and abs(x - 10) <= 5.4 - (y - 6) * .2, lambda x, y: (255, 252, 214) if math.hypot(x - 9, y - 11) < 3.4 else (255, 228, 138) if x < 13 else (250, 196, 104), ink)
    for y in range(7, 17):
        s.put(10, y, (214, 160, 92))
    s.box(6, 16, 14, 18, lambda x, y: G[0] if x < 10 else G[1], ink)
    s.part(lambda x, y: 2 <= y <= 6 and abs(x - 10) <= 2 + (y - 2) * 1.3, lambda x, y: G[0] if x < 10 else G[1], ink)
    s.box(9, 0, 11, 2, lambda x, y: G[0], ink)
    # the basket
    for x0, x1 in ((22, 18), (22, 27)):
        for i in range(6):
            s.put(round(x0 + (x1 - x0) * i / 5), 26 + i, (150, 118, 96))
    s.part(lambda x, y: 33 <= y <= 38 and ((x - 22.5) / 6.6) ** 2 + ((y - 32) / 6.4) ** 2 <= 1, lambda x, y: (206, 156, 106) if (x + y) % 2 else (174, 122, 84), WOOD_OUT)
    puff(s, [(18, 32, 2.8), (22.5, 31, 3.2), (27, 32, 2.6)], LEAF, LEAF_OUT, 3)
    for x, y, C in ((18, 31, PINK), (23, 30, LILAC), (27, 32, [(255, 240, 170), (255, 218, 120), (236, 176, 84)]), (21, 33, WHITE)):
        bloom(s, x, y, C, (255, 236, 150) if C is not WHITE else (250, 196, 90))
    dots(s, [(17, 35), (17, 36), (18, 38), (27, 36), (28, 37), (27, 38)], LEAF[1])
    return s.img


def cuckoo(f):
    """A cuckoo clock: a little wooden house, leaves carved round it. f: -1, 0, 1, where the pendulum is; 2, the cuckoo's out."""
    s = Sprite(29, 40)
    d = f if f < 2 else 0
    for x, y0 in ((7, 30), (21, 33)):                                                                          # chains and pine-cone weights
        for y in range(24, y0):
            s.put(x, y, BRASS[1] if y % 2 else BRASS[3])
        s.part(lambda px, py, x=x, y0=y0: y0 <= py <= y0 + 5 and abs(px - x) <= (1.6 if py < y0 + 5 else .5), lambda px, py: DARK[0] if (px + py) % 2 else DARK[2], DARK_OUT)
    for i in range(9):                                                                                         # the pendulum
        s.put(round(14 + d * i / 5), 24 + i, BRASS[2])
    ell(s, 14 + d * 1.8, 34, 2.7, 2.7, BRASS, BRASS_OUT)
    s.part(lambda x, y: (10 <= y <= 25 and 6 <= x <= 22) or (3 <= y < 10 and abs(x - 14) <= (y - 2) * 1.1), lambda x, y: WOOD[0] if x < 10 else WOOD[1] if x < 18 else WOOD[2], WOOD_OUT)
    s.part(lambda x, y: 2 <= y <= 14 and abs(x - 14) <= 1.4 + (y - 2) * 1.1 and abs(x - 14) >= (y - 5.4) * 1.1, lambda x, y: DARK[0] if x < 14 else DARK[1], DARK_OUT)
    # the door up under the eaves
    if f == 2:
        s.box(11, 9, 17, 14, lambda x, y: (90, 54, 52), DARK_OUT)
        for y in range(9, 15):                                                                                 # its little door, swung open
            s.put(18, y, PINK_OUT if y in (9, 14) else PINK[2])
        im = rows(["..BBb..", ".BwwkB.", "yywwBb.", ".BBbbbb", "..bbb.."], {"B": BLUE[1], "b": BLUE[2], "k": (50, 40, 60), "w": BLUE[0], "y": (250, 176, 70)})
        im2 = new(im.width + 2, im.height + 2); im2.alpha_composite(im, (1, 1))
        s.img.alpha_composite(outline(im2, BLUE_OUT), (8, 8))
    else:
        s.box(11, 9, 17, 14, lambda x, y: PINK[1] if x < 14 else PINK[2], PINK_OUT)
        dots(s, [(13, 11), (15, 11), (13, 12), (14, 12), (15, 12), (14, 13)], CREAM[0])
    ell(s, 14, 19.5, 4.8, 4.8, [(255, 253, 244), (250, 242, 226), (236, 222, 206)], WOOD_OUT)                   # the face
    dots(s, [(14, 19), (14, 18), (14, 17), (15, 20), (16, 20)], (92, 58, 66))
    for x, y in ((6, 22), (5, 23), (6, 24), (7, 25), (22, 22), (23, 23), (22, 24), (21, 25), (5, 21), (23, 21), (8, 24), (20, 24)):
        s.put(x, y, LEAF[1] if x < 14 else LEAF[2])
    dots(s, [(4, 22), (24, 22), (6, 23), (22, 23), (7, 24), (21, 24)], LEAF[0])
    s.stamp([".oo.oo.", "oRroRro", "orrrrro", ".orrro.", "..oro..", "...o..."], {"r": RED[1], "R": RED[0], "o": RED_OUT}, 11, 0)                    # a carved heart at the top
    return s.img


# ================================================================== the lake
def flower_boat():
    """A little rowing boat that's retired, full of flowers, on the grass."""
    s = Sprite(52, 34)
    B = [(196, 226, 246), (146, 192, 230), (104, 152, 206), (74, 112, 172)]
    puff(s, [(14, 15, 6), (22, 12.5, 6.5), (30, 12, 6.5), (38, 15, 5.6), (26, 16, 6)], LEAF, LEAF_OUT, 5)
    def hull(x, y):
        k = (x - 25.5) / 24.5
        top = 17 - 5.4 * k * k * (1 if k < 0 else 1.35)
        return top <= y <= 32 and abs(k) <= 1 and y <= 32 - 15 * max(0, abs(k) - .42) ** 1.25
    s.part(hull, lambda x, y: B[1] if x < 34 else B[2], BLUE_OUT)
    for x in range(2, 50):                                                                                     # planks, and the white rim
        k = (x - 25.5) / 24.5
        top = 17 - 5.4 * k * k * (1 if k < 0 else 1.35)
        for y in range(34):
            if hull(x, y) and hull(x, y + 1) and hull(x - 1, y) and hull(x + 1, y):
                q = y - top
                if 1 <= q < 3.2:
                    s.put(x, y, WHITE[0] if x < 34 else WHITE[2])
                elif 3.2 <= q < 4.2:
                    s.put(x, y, B[3])
                elif int(q) in (8, 12):
                    s.put(x, y, B[2] if x < 34 else B[3])
                elif int(q) in (5, 9, 13) and x < 30:
                    s.put(x, y, B[0] if int(q) == 5 or x % 3 else B[1])
    Y = [(255, 244, 178), (255, 220, 122), (238, 180, 86)]
    for x, y, C in ((10, 13, PINK), (15, 10, WHITE), (20, 13, Y), (19, 8, LILAC), (25, 9, PINK), (30, 13, WHITE), (31, 7, Y), (36, 11, LILAC), (41, 12, PINK), (25, 14, LILAC), (36, 16, Y), (14, 15, LILAC)):
        bloom(s, x, y, C, (255, 232, 140) if C is not WHITE and C is not Y else (246, 180, 90))
    # a heart for a name, an oar leant along her, and reeds at the keel
    dots(s, [(12, 24), (14, 24), (11, 23), (12, 23), (14, 23), (15, 23), (11, 24), (13, 24), (15, 24), (12, 25), (13, 25), (14, 25), (13, 26)], PINK[2])
    dots(s, [(11, 23), (12, 23)], PINK[0])
    for i in range(27):
        x = 21 + i
        y = round(30 - i * .46)
        s.put(x, y - 1, WOOD_OUT); s.put(x, y, WOOD[0]); s.put(x, y + 1, WOOD[2]); s.put(x, y + 2, WOOD_OUT)
    s.part(lambda x, y: ((x - 20) * .9 + (y - 30.4) * -.4) ** 2 / 24 + ((x - 20) * .42 + (y - 30.4) * .9) ** 2 / 5.5 <= 1, lambda x, y: WOOD[0] if y < 31 else WOOD[1], WOOD_OUT)
    for x, h in ((4, 5), (6, 7), (8, 4), (43, 5), (45, 7), (47, 4)):
        for i in range(h):
            s.put(x + (1 if i > h - 2 and x > 25 else -1 if i > h - 2 else 0), 32 - i, MOSS[1] if i % 3 else MOSS[2])
    return s.img


def fishbowl(f):
    """A round bowl, a castle, a bit of weed, and one goldfish on its rounds."""
    s = Sprite(23, 21)
    ink = (84, 122, 158)
    def glass(x, y):
        return 3 <= y <= 20 and math.hypot((x - 11) / 10.6, (y - 11.6) / 9.2) <= 1
    s.part(glass, lambda x, y: (238, 250, 255) if y < 7 else WATER[0] if y < 8 else WATER[1] if x < 14 else WATER[2], ink)
    for y in range(16, 20):                                                                                    # gravel
        for x in range(1, 22):
            if glass(x, y) and glass(x, y + 1) and glass(x - 1, y) and glass(x + 1, y) and y >= 17 - (1 if 6 < x < 10 else 0):
                s.put(x, y, [(255, 206, 220), (250, 236, 206), (206, 190, 238)][(x * 2 + y) % 3])
    s.stamp(["o.o.o", "oaobo", "oabbo", ".okbo", ".okbo", ".okbo"], {"a": (255, 236, 214), "b": (238, 200, 178), "o": (150, 108, 120), "k": (112, 72, 98)}, 14, 11)
    for i in range(7):
        s.put(5 + (1 if (i + f) % 4 > 1 else 0), 17 - i, LEAF[1] if i % 2 else LEAF[2])
    F = {"o": (255, 160, 74), "O": (255, 200, 120), "d": (232, 110, 62), "k": (66, 42, 56), "w": (255, 244, 224)}
    R = ["d..Oo..", "od.oOoo", "oooooko", "od.oooo", "d..dw.."]
    im = rows(R, F)
    x, y, flip = ((5, 9, False), (7, 8, False), (6, 10, True))[f]
    s.img.alpha_composite(im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im, (x, y))
    dots(s, [((15, 9), (17, 8), (4, 9))[f], ((16, 7), (16, 7), (5, 7))[f]], (255, 255, 255))
    dots(s, [(4, 7), (3, 8), (3, 9), (3, 10), (4, 6)], (255, 255, 255))                                         # the shine
    s.part(lambda x, y: 1 <= y <= 4 and ((x - 11) / 7.6) ** 2 + ((y - 2.6) / 1.9) ** 2 <= 1, lambda x, y: (250, 254, 255), ink)
    return s.img


# ================================================================== Mistpine Ridge
def moon_lamp():
    """A crescent moon that glows, asleep, on a stand with a star hung from its tip."""
    s = Sprite(26, 31)
    M = [(255, 253, 224), (255, 238, 168), (250, 210, 118)]
    ink = (176, 118, 78)
    s.part(lambda x, y: math.hypot(x - 11.5, y - 12) <= 11.4 and math.hypot(x - 17.2, y - 9.2) > 8.8,
           lambda x, y: M[0] if x + y * .4 < 11 else M[1] if x + y * .2 < 15 else M[2], ink)
    dots(s, [(5, 13), (6, 14), (7, 14), (8, 13)], (150, 96, 84))                                                 # one eye, shut, and a smile
    dots(s, [(8, 18), (9, 19), (10, 19)], (150, 96, 84))
    dots(s, [(4, 16), (5, 16), (4, 17), (5, 17)], (255, 190, 150))
    dots(s, [(16, 2), (17, 3)], (176, 118, 78))
    for y in range(4, 9):
        s.put(17, y, (206, 162, 122))
    s.stamp(["...a...", "...a...", "aaaaaab", ".aaaab.", "..aab..", ".aa.bb.", ".a...b."], {"a": (255, 244, 170), "b": (250, 200, 104), "k": (255, 224, 130)}, 14, 8)
    s.part(lambda x, y: 22 <= y <= 27 and abs(x - 11.5) <= 1.5, lambda x, y: WOOD[1], WOOD_OUT)
    s.part(lambda x, y: 26 <= y <= 30 and abs(x - 11.5) <= 6.6 + (.8 if y > 26 else 0), lambda x, y: WOOD[0] if y < 28 else WOOD[1] if x < 14 else WOOD[2], WOOD_OUT)
    return s.img


def telescope():
    """Brass, on a wooden tripod, pointed at something good."""
    s = Sprite(38, 40)
    for x1 in (6, 17, 28):                                                                                      # the tripod
        s.part(lambda x, y, x1=x1: 21 <= y <= 39 and abs(x - (17 + (x1 - 17) * (y - 21) / 18)) <= 1.4, lambda x, y: WOOD[0] if x < 14 else WOOD[1] if x < 20 else WOOD[2], WOOD_OUT)
    for x in range(11, 24):
        s.put(x, 31, BRASS[2]); s.put(x, 32, BRASS_OUT)
    ax, ay = math.cos(-.52), math.sin(-.52)
    def tube(u0, u1, half):
        def f(x, y):
            u, v = (x - 17) * ax + (y - 18) * ay, -(x - 17) * ay + (y - 18) * ax
            return u0 <= u <= u1 and abs(v) <= half
        return f
    def shine(x, y):
        v = -(x - 17) * ay + (y - 18) * ax
        return v
    s.part(tube(-16, -10, 1.9), lambda x, y: DARK[0] if shine(x, y) < 0 else DARK[2], DARK_OUT)
    s.part(tube(-11, 3, 3.1), lambda x, y: BRASS[0] if shine(x, y) < -.8 else BRASS[1] if shine(x, y) < 1.2 else BRASS[2], BRASS_OUT)
    s.part(tube(1, 17, 4.2), lambda x, y: BLUE[1] if shine(x, y) < -1.6 else BLUE[2] if shine(x, y) < 1.8 else BLUE[3], BLUE_OUT)
    s.part(tube(15, 20, 5.1), lambda x, y: BRASS[0] if shine(x, y) < -1.4 else BRASS[1] if shine(x, y) < 2 else BRASS[2], BRASS_OUT)
    s.part(tube(1, 4, 4.8), lambda x, y: BRASS[0] if shine(x, y) < -1.4 else BRASS[1] if shine(x, y) < 2 else BRASS[2], BRASS_OUT)
    dots(s, [(26, 11), (24, 13)], (255, 246, 200))                                                               # painted stars
    ell(s, 17, 21, 2.6, 2.6, BRASS, BRASS_OUT)
    return s.img


# ================================================================== Gull Cove
def ship_bottle():
    """A ship in a bottle, sails up, on a bit of driftwood."""
    s = Sprite(34, 24)
    ink = (76, 118, 134)
    s.part(lambda x, y: 20 <= y <= 23 and 2 <= x <= 25, lambda x, y: WOOD[0] if y < 22 else WOOD[2], WOOD_OUT)
    def glass(x, y):
        if x < 10:
            return math.hypot((10 - x) / 9.4, (y - 10) / 9.8) <= 1
        if x < 22:
            return abs(y - 10) <= 9.6
        half = 9.6 - (x - 22) * 2.1 if x < 25.3 else 2.7
        return abs(y - 10) <= half and x <= 28
    s.part(glass, lambda x, y: (222, 242, 246) if y < 13 else WATER[1] if (x + y * 2) % 7 else WATER[0], ink)
    for x in range(2, 27):
        if glass(x, 13) and glass(x - 1, 13) and glass(x + 1, 13):
            s.put(x, 13 - (1 if x % 5 in (1, 2) else 0), (255, 255, 255)); s.put(x, 13 if x % 5 in (1, 2) else 14, WATER[2])
    for x in (4, 20):                                                                                           # the cradle comes up in front
        s.part(lambda px, py, x=x: 17 <= py <= 22 and abs(px - x - 1) <= 1.6, lambda px, py: WOOD[1], WOOD_OUT)
    # the ship: two square sails and a red flag
    s.stamp([".......rr....",
             ".......Krr...",
             "...oooooooo..",
             "...oswwwwSo..",
             "...oswwwwSo..",
             "..ooooooooo..",
             ".osswwwwwSSo.",
             ".osswwwwwSSo.",
             ".oooooooooo..",
             ".......K.....",
             "oooooooKoooo.",
             "obbbbbbbbbbo.",
             ".occcbcccco..",
             "..oooooooo..."], {"K": DARK_OUT, "o": (112, 66, 74), "w": (255, 252, 240), "s": (255, 255, 255), "S": (240, 208, 206), "r": RED[1], "b": (224, 148, 104), "c": (176, 104, 80)}, 7, 1)
    for x, y in ((3, 6), (2, 8), (2, 9), (3, 7), (4, 5), (5, 4), (22, 4), (23, 6)):
        s.put(x, y, (255, 255, 255))
    s.box(28, 7, 33, 13, lambda x, y: (232, 186, 134) if (x + y) % 3 else (196, 146, 100), WOOD_OUT)             # the cork
    s.box(26, 6, 28, 14, lambda x, y: RED[1] if y < 10 else RED[2], RED_OUT)
    return s.img


def lighthouse(f):
    """Gull Cove's lighthouse, as tall as she is, and it works. f: 0..3, which way the light's looking."""
    s = Sprite(34, 58)
    # rocks at its feet
    ell(s, 8, 53, 6.6, 4.2, STONE, STONE_OUT); ell(s, 26, 53.4, 6.4, 3.8, [STONE[1], STONE[2], STONE[3]], STONE_OUT)
    def tower(x, y):
        return 18 <= y <= 55 and abs(x - 16.5) <= 5.6 + (y - 18) * .115
    def col(x, y):
        half = 5.6 + (y - 18) * .115
        u = (x - 16.5 + half) / (2 * half)
        yy = y + round((abs(u - .5) * 2) ** 2 * -1.2)
        red = ((yy - 18) // 8) % 2 == 1
        R = RED if red else WHITE
        return R[0] if u < .3 else R[1] if u < .72 else R[2]
    s.part(tower, col, (112, 60, 84))
    s.part(lambda x, y: 46 <= y <= 55 and abs(x - 16.5) <= (3.4 if y > 48 else 2.2), lambda x, y: BLUE[2] if x < 17 else BLUE[3], BLUE_OUT)
    s.put(18, 51, GOLD[1])
    s.box(15, 29, 18, 33, lambda x, y: (255, 238, 160), (112, 60, 84))
    for x, y in ((9, 55), (10, 54), (24, 55), (23, 54), (12, 55), (25, 56), (8, 56)):
        s.put(x, y, MOSS[1])
    # the gallery, the lamp room, the roof
    s.box(8, 16, 25, 19, lambda x, y: WHITE[0] if x < 14 else WHITE[2], WHITE_OUT)
    for x in range(8, 26, 3):
        s.put(x, 14, WHITE_OUT); s.put(x, 15, WHITE_OUT)
    for x in range(8, 26):
        s.put(x, 13, WHITE_OUT)
    L = [((255, 255, 236), (255, 238, 150)), ((255, 246, 190), (255, 222, 120)), ((255, 232, 150), (246, 196, 100)), ((255, 246, 190), (255, 222, 120))][f]
    s.box(11, 7, 22, 16, lambda x, y: L[0] if abs(x - (13 + f * 2.4)) < 2.4 else L[1], (112, 60, 84))
    for x in (14, 19):
        for y in range(8, 16):
            s.put(x, y, (214, 150, 110))
    s.part(lambda x, y: 1 <= y <= 7 and abs(x - 16.5) <= .8 + (y - 1) * 1.15, lambda x, y: RED[0] if x < 15 else RED[1] if x < 20 else RED[2], RED_OUT)
    s.put(16, 0, GOLD[1]); s.put(17, 0, GOLD[2])
    return s.img


# ================================================================== the mine
def crystals(f):
    """A cluster from the Crystal Caves, still glowing. f: which bits are twinkling."""
    s = Sprite(32, 32)
    V = [(250, 238, 255), (220, 192, 255), (178, 142, 242), (132, 96, 208)]
    P = [(255, 240, 250), (255, 204, 232), (244, 152, 206), (196, 100, 172)]
    T = [(236, 255, 254), (180, 240, 240), (116, 206, 220), (72, 152, 188)]
    def spike(bx, by, tx, ty, half, R, ink):
        L = math.hypot(tx - bx, ty - by)
        ux, uy = (tx - bx) / L, (ty - by) / L
        def f_(x, y):
            u, v = (x - bx) * ux + (y - by) * uy, -(x - bx) * uy + (y - by) * ux
            tip = max(0, u - (L - half * 1.9)) / (half * 1.9)
            return 0 <= u <= L and abs(v) <= half * (1 - tip) + .3
        def c(x, y):
            u, v = (x - bx) * ux + (y - by) * uy, -(x - bx) * uy + (y - by) * ux
            if u > L - half * 1.9:
                return R[0] if v < .4 else R[1]
            return R[0] if v < -half * .45 else R[1] if v < half * .25 else R[2]
        s.part(f_, c, ink)
    vi, pi, ti = (88, 58, 158), (142, 62, 130), (46, 100, 144)
    spike(9, 27, 3, 13, 2.7, T, ti)
    spike(23, 27, 29, 11, 2.9, P, pi)
    spike(12, 28, 9, 6, 3.3, P, pi)
    spike(20, 28, 23, 8, 3.2, V, vi)
    spike(16, 29, 16, 0, 4.2, V, vi)
    spike(12, 29, 9.5, 19, 2.4, V, vi)
    spike(21, 29, 24, 19, 2.6, T, ti)
    s.part(lambda x, y: 25 <= y <= 31 and ((x - 16) / 14.6) ** 2 + ((y - 30.4) / (5.2 + 1.1 * math.sin(x * 1.1))) ** 2 <= 1,
           lambda x, y: STONE[1] if y < 28 and x < 18 else STONE[2] if x < 22 else STONE[3], STONE_OUT)
    dots(s, [(8, 28), (9, 28), (15, 27), (20, 29), (12, 30)], STONE[0])
    for i, (x, y) in enumerate(((13, 7), (6, 17), (27, 15), (21, 14))):
        if i % 2 == f:
            for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
                s.put(x + dx, y + dy, (255, 255, 255))
    return s.img


def flower_cart():
    """A mine cart with a new job."""
    s = Sprite(42, 36)
    M = [(168, 162, 182), (130, 124, 148), (98, 92, 118), (70, 64, 90)]
    ink = (46, 40, 62)
    puff(s, [(11, 11, 5.4), (18, 9, 6), (25, 9, 6), (32, 11, 5.2), (21, 12, 6)], LEAF, LEAF_OUT, 9)
    s.part(lambda x, y: 13 <= y <= 28 and 4 + (y - 13) * .32 <= x <= 37 - (y - 13) * .32, lambda x, y: M[0] if x < 12 else M[1] if x < 28 else M[2], ink)
    for y in (18, 23):
        for x in range(8, 34):
            if s.get(x, y)[3]:
                s.put(x, y, M[2] if x < 28 else M[3])
    for x in (13, 27):                                                                                          # straps with rivets
        s.box(x, 14, x + 2, 27, lambda a, b: BRASS[1] if a <= x + 1 else BRASS[2], BRASS_OUT)
    for x in (14, 28):
        for y in (17, 21, 25):
            s.put(x, y, BRASS[0])
    s.box(2, 12, 39, 15, lambda x, y: M[0] if y < 14 else M[1], ink)
    for x in (11, 30):
        ell(s, x, 30.5, 4.6, 4.6, [M[1], M[2], M[3]], ink); ell(s, x, 30.5, 1.8, 1.8, BRASS, BRASS_OUT)
    Y = [(255, 244, 178), (255, 220, 122), (238, 180, 86)]
    for x, y, C in ((8, 9, PINK), (13, 6, Y), (18, 9, LILAC), (19, 4, WHITE), (25, 6, PINK), (29, 9, Y), (34, 9, LILAC), (23, 10, WHITE), (13, 11, WHITE), (32, 6, PINK)):
        bloom(s, x, y, C, (255, 232, 140) if C is not WHITE and C is not Y else (246, 180, 90))
    for x, y in ((6, 15), (6, 16), (7, 17), (7, 18), (35, 15), (35, 16), (34, 17), (20, 15), (20, 16)):
        s.put(x, y, LEAF[1])
    dots(s, [(6, 17), (34, 18), (21, 17)], LEAF[0])
    return s.img


def stone_head():
    """The big stone face off Coconut Island, only this one'll go in a flower bed."""
    from world.coconut import face
    im = face()
    for x in range(im.width):                              # (without the sand it's standing in)
        for y in range(im.height - 6, im.height):
            if im.getpixel((x, y))[1] > 170:
                im.putpixel((x, y), (0, 0, 0, 0))
    return im.crop(im.getbbox())


def hammock():
    from world.habitats import hammock as h
    im = h()
    return im.crop(im.getbbox())


VALLEY = {"stonehead": stone_head, "hammock": hammock, "fairydoor": fairy_door, "mushlamp": toadstool_lamp, "skep": (skep, (0, 1, 2)), "rug_daisy": rug_daisy, "streetlamp": street_lamp, "cuckoo": (cuckoo, (-1, 0, 1, 2)),
          "boat": flower_boat, "fishbowl": (fishbowl, (0, 1, 2)), "moonlamp": moon_lamp, "telescope": telescope, "shipbottle": ship_bottle, "lighthouse": (lighthouse, (0, 1, 2, 3)),
          "crystals": (crystals, (0, 1)), "minecart": flower_cart}


# ================================================================== the present: brown paper, a pink ribbon, and one of his leaves for a tag
PAPER = [(250, 222, 176), (232, 194, 144), (208, 164, 118), (176, 130, 94)]
PAPER_OUT = (112, 74, 58)


def bow(s, cx, y):
    """A fat ribbon bow, its knot at cx, y."""
    for d in (-1, 1):
        s.part(lambda px, py, d=d: ((px - cx - d * 6.4) / 5.6) ** 2 + ((py - y + 2 - abs(px - cx) * .10) / 4.4) ** 2 <= 1, lambda px, py, d=d: PINK[0] if py < y - 3 else PINK[1] if d < 0 or py < y - 1 else PINK[2], PINK_OUT)
        ell(s, cx + d * 7.2, y - 1.8, 2.2, 1.5, [PINK[3], PINK[3], PINK[3]], PINK[3])
    for d in (-1, 1):                                                                                          # tails
        for i in range(7):
            x = round(cx + d * (2 + i * .75))
            for k in (0, 1, 2):
                s.put(x + k * d, y + 1 + i, PINK[1] if k < 2 else PINK[2])
            s.put(x + 3 * d, y + 1 + i, PINK_OUT); s.put(x - d, y + 1 + i, PINK_OUT)
        s.put(round(cx + d * 6.6) + d, y + 8, PINK_OUT); s.put(round(cx + d * 6.6), y + 8, PINK_OUT)
    ell(s, cx, y, 2.9, 2.7, PINK, PINK_OUT)


def leaf_tag(s, x, y):
    s.stamp(["....kkkk", "..kkaabk", ".kaamabk", ".kamabbk", "kamabbk.", "kkbbkk..", ".kkk...."], {"k": LEAF_OUT, "a": (176, 224, 122), "b": (118, 180, 92), "m": (226, 246, 170)}, x, y)


def parcel():
    """The present, wrapped."""
    s = Sprite(44, 42)
    s.part(lambda x, y: 17 <= y <= 41 and 4 <= x <= 39, lambda x, y: PAPER[0] if x < 9 else PAPER[1] if x < 32 else PAPER[2], PAPER_OUT)
    s.part(lambda x, y: 11 <= y <= 19 and 2 <= x <= 41, lambda x, y: PAPER[0] if y < 15 else PAPER[1] if x < 33 else PAPER[2], PAPER_OUT)
    for x in range(5, 39):
        s.put(x, 20, PAPER[3])
    for x, y in ((7, 24), (13, 28), (7, 32), (13, 36), (28, 24), (34, 28), (28, 32), (34, 36)):
        dots(s, [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)], CREAM[0] if x < 32 else CREAM[1])
    for x in range(18, 26):                                                                                    # the ribbon
        for y in range(12, 41):
            s.put(x, y, PINK_OUT if x in (18, 25) else PINK[0] if x == 19 else PINK[1] if x < 23 else PINK[2])
    for x in range(18, 26):
        s.put(x, 20, PINK[3])
    bow(s, 21.5, 9)
    leaf_tag(s, 28, 13)
    s.put(27, 13, LEAF_OUT); s.put(26, 12, LEAF_OUT)
    return s.img


def parcel_open():
    """The bottom of it, with the lid off and the paper turned back."""
    s = Sprite(44, 42)
    s.part(lambda x, y: 15 <= y <= 23 and 4 <= x <= 39, lambda x, y: (160, 104, 78) if y < 19 else (196, 138, 98), PAPER_OUT)
    for cx, cy, rx, ry in ((10, 17, 5, 4.4), (33, 17, 5, 4.2), (26, 15.6, 5.4, 4.8), (17, 15, 5.6, 5), (22, 18, 5, 4)):      # tissue paper, all crumpled
        ell(s, cx, cy, rx, ry, [WHITE[0], (255, 236, 243), PINK[0]], PINK[2], (.34, .7))
        s.put(cx - 1, cy, PINK[1]); s.put(cx, cy + 1, PINK[1]); s.put(cx + 1, cy - 1, PINK[1])
    s.part(lambda x, y: 20 <= y <= 41 and 4 <= x <= 39, lambda x, y: PAPER[0] if x < 9 else PAPER[1] if x < 32 else PAPER[2], PAPER_OUT)
    for x in range(5, 39):
        s.put(x, 21, PAPER[0])
    for x, y in ((7, 24), (13, 28), (7, 32), (13, 36), (28, 24), (34, 28), (28, 32), (34, 36)):
        dots(s, [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)], CREAM[0] if x < 32 else CREAM[1])
    for x in range(18, 26):
        for y in range(21, 41):
            s.put(x, y, PINK_OUT if x in (18, 25) else PINK[0] if x == 19 else PINK[1] if x < 23 else PINK[2])
    return s.img


def parcel_lid():
    """The lid, bow and all, on its way."""
    s = Sprite(44, 21)
    s.part(lambda x, y: 11 <= y <= 20 and 2 <= x <= 41, lambda x, y: PAPER[0] if y < 15 else PAPER[1] if x < 33 else PAPER[2], PAPER_OUT)
    for x in range(18, 26):
        for y in range(12, 20):
            s.put(x, y, PINK_OUT if x in (18, 25) else PINK[0] if x == 19 else PINK[1] if x < 23 else PINK[2])
    bow(s, 21.5, 9)
    leaf_tag(s, 28, 12)
    s.put(27, 12, LEAF_OUT); s.put(26, 11, LEAF_OUT)
    return s.img


def parcel_small():
    """The same, no bigger than a hazelnut cake: in the world, on the map, in a list."""
    s = Sprite(17, 17)
    s.box(1, 7, 15, 16, lambda x, y: PAPER[0] if x < 4 or y < 9 else PAPER[1] if x < 13 else PAPER[2], PAPER_OUT)
    s.box(0, 5, 16, 9, lambda x, y: PAPER[0] if y < 7 else PAPER[1] if x < 13 else PAPER[2], PAPER_OUT)
    for y in range(6, 16):
        s.put(7, y, PINK[0]); s.put(8, y, PINK[1]); s.put(9, y, PINK[2])
    s.stamp(["..kk...kk..", ".kaak.kbbk.", "kaccbkbccbk", "kacabkbcabk", ".kabbkbbbk.", "..kkkkkkk.."], {"k": PINK_OUT, "a": PINK[0], "b": PINK[1], "c": PINK[2]}, 3, 0)
    s.stamp(["kkk.", "kabk", "kbbk", ".kk."], {"k": LEAF_OUT, "a": (176, 224, 122), "b": (118, 180, 92)}, 12, 5)
    return s.img


PARCEL = {"parcel": parcel, "parcel_open": parcel_open, "parcel_lid": parcel_lid, "parcel_s": parcel_small}


def main():
    ims = {n: f() for n, f in PARCEL.items()}
    if len(sys.argv) > 1:
        S = Image.new("RGB", (1500, 480), (250, 240, 222))
        x = 10
        for im in ims.values():
            b = im.resize((im.width * 9, im.height * 9), 0)
            S.paste(b, (x, 20), b)
            x += b.width + 20
        S.save(sys.argv[1])
        return
    out = os.path.join(ZONE, "icons")
    with open(os.path.join(out, "sizes.json")) as f:
        sizes = json.load(f)
    for n, im in ims.items():
        im.resize((im.width * 4, im.height * 4), 0).save(os.path.join(out, n + ".png"), optimize=True)
        sizes[n] = [im.width * 4, im.height * 4]
    with open(os.path.join(out, "sizes.json"), "w") as f:
        json.dump(sizes, f, separators=(",", ":"))


if __name__ == "__main__":
    main()
