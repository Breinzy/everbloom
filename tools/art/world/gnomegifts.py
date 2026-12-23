"""What Hazel's gnomes give her for finding them (game/zone/gnomes.js): a table laid for
tea at four, their washing line at eight, and a house of their own at all twelve. They're
decorations, so they go on that sheet (world/decor.py, set "gnomes").

    python3 -m world.decor --look out.png gnomes
"""
import math

from world.cabin import CREAMY, CREAMY_OUT, LEAF, WOOD, WOOD_OUT
from world.hearth import RED, RED_OUT, new, rgba, rows
from world.town import Sprite
from world.valleygifts import BRASS, BRASS_OUT, GOLD_OUT, LEAF_OUT, LILAC_OUT, STRAW, WHITE, WHITE_OUT, bloom, ell, lit

CAPR = [(250, 142, 140), (230, 92, 100), (190, 64, 92)]
CAPR_OUT = (104, 36, 68)
SPOT = [(255, 252, 246), (244, 230, 232)]
STEM = [(255, 248, 232), (240, 226, 204), (212, 190, 172)]
STEM_OUT = (134, 106, 100)
HATS = [([(244, 138, 140), (222, 88, 104), (182, 62, 92)], (108, 38, 70)), ([(168, 206, 244), (112, 156, 220), (80, 114, 184)], (52, 62, 118)),
        ([(255, 236, 158), (246, 202, 102), (216, 154, 76)], (138, 82, 50)), ([(186, 226, 146), (122, 184, 106), (84, 140, 92)], (42, 82, 66))]


def stool(s, cx, y, C, ink, w=5.4):
    s.part(lambda px, py: abs(px - cx) <= 2 + (py > y + 5) * .6 and y <= py <= y + 7, lambda px, py: STEM[0] if px < cx else STEM[2], STEM_OUT)
    ell(s, cx, y, w, 3.6, C, ink)
    for dx, dy in ((-2, -1), (2, 0)):
        s.put(cx + dx, y + dy, SPOT[0])
    s.put(cx - 1, y - 1, SPOT[1])


def tea_table():
    """A big flat toadstool with a cloth on, tea for two, and something with a cherry on it."""
    s = Sprite(43, 31)
    stool(s, 6, 19, HATS[1][0], HATS[1][1]); stool(s, 36, 19, HATS[2][0], HATS[2][1])
    s.part(lambda x, y: 15 <= y <= 29 and abs(x - 21) <= 4 + max(0, (y - 25)) * .7, lambda x, y: STEM[0] if x < 20 else STEM[1] if x < 23 else STEM[2], STEM_OUT)
    ell(s, 21, 15, 14, 5.4, CAPR, CAPR_OUT)
    for x, y in ((9, 16), (10, 16), (14, 18), (15, 18), (15, 17), (27, 18), (28, 18), (32, 16), (33, 16), (32, 15)):
        s.put(x, y, SPOT[0])
    ell(s, 21, 13, 10.4, 3.5, [WHITE[0], WHITE[0], WHITE[1]], WHITE[3])
    for x in range(13, 30, 2):                                                       # a frill
        s.put(x, 16 if abs(x - 21) < 7 else 15, WHITE[2])
    B, bi = HATS[1]
    s.part(lambda x, y: ((x - 21) / 3.9) ** 2 + ((y - 9) / 3.6) ** 2 <= 1, lambda x, y: B[0] if x < 20 else B[1] if x < 23 else B[2], bi)     # the pot
    s.box(19, 4, 23, 6, lambda x, y: B[0] if x < 22 else B[2], bi); s.put(21, 3, bi); s.put(20, 4, bi); s.put(22, 4, bi)
    for x, y in ((25, 9), (26, 8), (27, 7), (25, 10), (26, 9)): s.put(x, y, bi if (x, y) != (26, 8) else B[1])
    for x, y in ((16, 7), (15, 8), (15, 9), (16, 10)): s.put(x, y, bi)
    s.put(20, 9, SPOT[0]); s.put(21, 10, SPOT[0]); s.put(22, 9, SPOT[0]); s.put(21, 8, SPOT[0]); s.put(21, 9, (255, 214, 110))
    for cx in (13, 29):                                                              # two cups
        s.box(cx - 2, 10, cx + 1, 13, lambda x, y: WHITE[0] if x < cx else WHITE[2], WHITE_OUT)
        s.put(cx - 1, 11, (188, 120, 84)); s.put(cx, 11, (188, 120, 84)); s.put(cx + 2, 12, WHITE_OUT)
    return s.img


def washing_line(f):
    """Four hats, out to dry, points down."""
    H = [".ooooooooo.", "oaabbbbbcco", ".ooooooooo.", "..oabbbco..", "..oabbbco..", "..oabbbco..", "..oabbbco..", "...oabco...", "...oabco...", "...oabco...", "....oco....", "....oco....", ".....o....."]
    G = [".ooooooooo.", "oaabbbbbcco", ".ooooooooo.", "..oabbbco..", "..oabbbco..", "..oabbbco..", "...oabbco..", "...oabbco..", "....oabco..", "....oabco..", ".....oaco..", "......oco..", ".......o..."]
    im = new(59, 32)
    s = Sprite(59, 32); s.img = im
    for x in (2, 54):                                                                # two forked twigs
        s.box(x, 5, x + 2, 30, lambda a, b, x=x: WOOD[0] if a <= x + 1 and b % 7 else WOOD[1], WOOD_OUT)
        for a, b in ((x - 1, 4), (x - 2, 3), (x + 3, 4), (x + 4, 3), (x, 5), (x + 2, 5)): s.put(a, b, WOOD_OUT)
        for a, b in ((x - 2, 31), (x - 1, 30), (x + 3, 30), (x + 4, 31), (x + 3, 31), (x - 1, 31)): s.put(a, b, LEAF[1] if a % 2 else LEAF[2])
    sag = lambda x: 5 + round(3.2 * (1 - ((x - 29) / 26) ** 2))
    for x in range(4, 55): s.put(x, sag(x), (150, 112, 104))
    for i, (C, ink) in enumerate(HATS):
        x = 6 + i * 12
        y = sag(x + 5)
        im.alpha_composite(rows(G if (i + f) % 2 else H, {"o": ink, "a": C[0], "b": C[1], "c": C[2]}), (x, y))
        for px in (x + 2, x + 8):
            s.put(px, y - 1, STRAW[0]); s.put(px, y, STRAW[2]); s.put(px, y + 1, STRAW[2])
    return s.img


def gnome_home():
    """A toadstool with a front door, two windows with the lamp lit, and a chimney that isn't straight."""
    s = Sprite(45, 50)
    cx = 22
    s.box(31, 3, 35, 15, lambda x, y: (206, 150, 132) if x < 33 else (166, 112, 108), (92, 56, 66))                              # the chimney
    s.box(30, 2, 36, 5, lambda x, y: (226, 176, 154) if x < 33 else (184, 130, 120), (92, 56, 66))
    s.part(lambda x, y: 20 <= y <= 47 and abs(x - cx) <= 11.5 + 2.4 * max(0, (y - 32) / 15) ** 1.4, lambda x, y: lit(STEM, (x - 10) / 24, 0, (.24, .5)), STEM_OUT)
    capw = lambda y: 21.4 * math.sqrt(max(0, 1 - ((27 - y) / 21.4) ** 2)) if y <= 27 else 21.4 - (y - 27) * 2.6
    s.part(lambda x, y: 6 <= y <= 30 and abs(x - cx) <= capw(y), lambda x, y: (150, 52, 82) if y >= 28 else CAPR[0] if (x - 14) ** 2 / 90 + (y - 13) ** 2 / 36 < 1 else CAPR[2] if (x - cx) / 21 + (y - 16) / 26 > .72 else CAPR[1], CAPR_OUT)
    for x, y, rx, ry in ((14, 12, 3, 2.5), (27, 10, 3.4, 2.7), (8, 21, 2.6, 2.3), (21, 19, 3, 2.4), (34, 18, 2.6, 2.5), (31, 25, 2.2, 1.7), (14, 25, 1.7, 1.3)):
        ell(s, x, y, rx, ry, [SPOT[0], SPOT[0], SPOT[1]], (246, 196, 194))
    s.part(lambda x, y: 32 <= y <= 47 and abs(x - cx) <= 4 and not (y < 34 and abs(x - cx) > 2 + (y - 32)), lambda x, y: WOOD[0] if x < cx - 1 else WOOD[1] if x < cx + 2 else WOOD[2], WOOD_OUT)
    for y in range(35, 47): s.put(cx, y, WOOD[2])
    s.put(cx + 2, 41, BRASS[0]); s.put(cx + 2, 42, BRASS[2])
    s.put(cx - 1, 36, RED[1]); s.put(cx + 1, 36, RED[1]); s.put(cx - 1, 37, RED[1]); s.put(cx, 37, RED[1]); s.put(cx + 1, 37, RED[1]); s.put(cx, 38, RED[1])
    for x in (14, 30):
        ell(s, x, 37, 2.7, 2.9, [(255, 246, 190), (255, 224, 130), (246, 190, 96)], WOOD_OUT)
        s.put(x, 36, WOOD_OUT); s.put(x, 37, WOOD_OUT); s.put(x, 38, WOOD_OUT); s.put(x - 1, 37, WOOD_OUT); s.put(x + 1, 37, WOOD_OUT)
    s.box(cx - 6, 46, cx + 6, 48, lambda x, y: (222, 214, 224) if y < 48 else (180, 170, 190), (110, 98, 122))
    for x, y in ((8, 47), (10, 46), (12, 47), (9, 48), (11, 48), (33, 47), (35, 46), (37, 47), (34, 48), (36, 48), (7, 48), (38, 48), (6, 48), (39, 48)):
        s.put(x, y, LEAF[0] if y < 47 else LEAF[1] if x % 2 else LEAF[2])
    P = [(255, 212, 224), (244, 162, 186), (212, 114, 152)]
    bloom(s, 9, 44, P, (255, 232, 140)); bloom(s, 36, 44, [(255, 255, 250), (246, 236, 240), (220, 206, 220)], (250, 204, 96))
    return s.img


GNOMES = {"gnometea": tea_table, "gnomeline": (washing_line, (0, 1)), "gnomehome": gnome_home}
