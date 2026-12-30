"""The tea garden on the Long Acre (game/zone/teagarden.js): the hut with a teapot on its roof, the
tables and their parasols, and everything on the counter: pots, cups, bakes and what goes on them.
The pieces that stand on the land go out with it (longacre.py); this writes the rest.

    python3 -m world.teagarden               writes wild/tea.png/json, and its icons
    python3 -m world.teagarden --look OUT    only a picture of it
then python3 ink.py and python3 -m world.iconsheet
"""
import json
import math
import os
import random
import sys

from PIL import Image

from pixel import check, render
from world import forest as F, town as T, village as V
from world.paint import mix, puffs, rgba
from world.town import Sprite

WW = (255, 255, 255)
CREAM = [(255, 250, 238), (248, 234, 212), (230, 206, 180), (202, 170, 146)]
CREAM_OUT = (126, 84, 76)
PINK = [(255, 214, 224), (250, 178, 198), (232, 140, 170), (196, 100, 138)]
PINK_OUT = (118, 52, 86)
# what the tables are laid with: the two colours of the parasol, the cloth, and the ink round them
SETS = {
    "rose": ((255, 250, 244), (246, 134, 164), (255, 226, 234), (124, 50, 84)),
    "sky": ((255, 252, 246), (112, 170, 236), (222, 238, 255), (48, 74, 134)),
    "lemon": ((255, 252, 240), (255, 208, 92), (255, 246, 206), (142, 92, 34)),
    "mint": ((250, 255, 248), (112, 198, 158), (222, 246, 230), (36, 98, 82)),
    "berry": ((255, 226, 234), (218, 60, 88), (255, 240, 240), (106, 22, 52)),
}


def ell(x, y, cx, cy, rx, ry):
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1


# ------------------------------------------------------------------ standing on the land
def teapot_big(s, cx, by):
    """The one on the roof: pink, with a heart on it, as wide as a door."""
    P, o = PINK, PINK_OUT
    s.part(lambda x, y: ell(x, y, cx + 12.5, by - 7, 5, 5) and not ell(x, y, cx + 12, by - 7, 2.2, 2.4), lambda x, y: P[1] if y < by - 8 else P[2], o)     # its handle
    s.part(lambda x, y: cx - 18 <= x <= cx - 8 and abs((y - (by - 6)) - (x - (cx - 9)) * .75) <= 2.1, lambda x, y: P[0] if y < by - 9 else P[1], o)          # its spout
    s.part(lambda x, y: ell(x, y, cx, by - 6.5, 11, 7.2) and y <= by, lambda x, y: P[0] if ell(x, y, cx - 4, by - 10, 5, 3) else P[2] if y > by - 3 or x > cx + 7 else P[1], o)
    s.part(lambda x, y: ell(x, y, cx, by - 12.5, 6, 2.6) and y <= by - 11, lambda x, y: P[0] if x < cx else P[1], o)                                         # its lid
    s.box(cx - 1, by - 17, cx + 1, by - 15, lambda x, y: (255, 226, 130), (150, 96, 44))
    for x, y in ((-2, 0), (-1, 0), (1, 0), (2, 0), (-2, 1), (-1, 1), (0, 1), (1, 1), (2, 1), (-1, 2), (0, 2), (1, 2), (0, 3)):
        s.put(cx + x, by - 8 + y, (255, 252, 246))
    for x in range(cx - 7, cx - 3):
        s.put(x, by - 11, WW)


def hut():
    """A little kiosk with a scalloped awning, cups in the window, and the teapot."""
    s = Sprite(66, 66)
    w = CREAM
    s.box(7, 32, 58, 64, lambda x, y: w[2] if (x - 8) % 7 == 0 or y > 61 else w[0] if x < 20 else w[1], CREAM_OUT)                # boards
    s.box(12, 34, 53, 48, lambda x, y: (112, 74, 74) if y < 47 else (90, 58, 62), CREAM_OUT)                                     # the hatch, and what's in it
    for y in (40,):
        for x in range(14, 52):
            s.put(x, y, T.PLANK[1]); s.put(x, y + 1, T.PLANK[3])
    for i, x in enumerate(range(16, 50, 6)):                                                                                      # cups on the shelf
        c = (PINK[1], (150, 196, 240), (255, 220, 120), (150, 214, 176), PINK[1], (200, 170, 240))[i % 6]
        for xx, yy, k in ((0, 0, 0), (1, 0, 0), (2, 0, 0), (0, 1, 1), (1, 1, 1), (2, 1, 2), (3, 0, 2), (1, 2, 2)):
            s.put(x + xx, 37 + yy, mix(c, WW, .5) if k == 0 else c if k == 1 else mix(c, (80, 40, 70), .3))
    s.box(9, 47, 56, 51, lambda x, y: T.PLANK[0] if y < 49 else T.PLANK[1], T.PLANK_OUT)                                          # the counter
    for x, c in ((18, (250, 178, 198)), (26, (255, 206, 120)), (45, (232, 84, 96))):                                              # a cake or two on it
        for xx, yy in ((0, 0), (1, 0), (2, 0), (3, 0), (0, 1), (1, 1), (2, 1), (3, 1), (1, -1), (2, -1)):
            s.put(x + xx, 45 + yy, c if yy < 1 else (222, 176, 120))
    s.box(24, 53, 41, 60, lambda x, y: (250, 244, 226), (110, 84, 70))                                                            # the board that says so
    for x, y in ((28, 56), (29, 56), (30, 56), (31, 56), (28, 57), (29, 57), (30, 57), (31, 57), (32, 56), (33, 57), (29, 58), (30, 58), (36, 55), (36, 57), (37, 56), (35, 56)):
        s.put(x, y, (196, 90, 120))
    a, b = (255, 250, 244), (246, 134, 164)

    def awn(x, y):
        if not (1 <= x <= 64 and 22 <= y):
            return False
        sc = 34 + (1 if (x - 1) % 8 in (0, 7) else 3 if (x - 1) % 8 in (3, 4) else 2)
        return y <= sc and x >= 1 + max(0, 26 - y) and x <= 64 - max(0, 26 - y)
    s.part(awn, lambda x, y: mix(((a, b)[((x - 1) // 8) % 2]), WW if y < 25 else (150, 80, 120), .35 if y < 25 else .16 if y > 33 else 0), PINK_OUT)
    teapot_big(s, 33, 22)
    return s.img


def parasol(kind):
    """A round table with a cloth to the ground, and a parasol up through the middle of it."""
    a, b, cl, o = SETS[kind]
    s = Sprite(44, 54)
    cx = 21.5
    s.box(20, 14, 23, 42, lambda x, y: CREAM[0] if x == 21 else CREAM[2], CREAM_OUT)
    s.part(lambda x, y: (ell(x, y, cx, 39, 13.5, 5) or (39 <= y <= 50 and abs(x - cx) <= 13.5 - (y - 39) * .1 and y <= 49 + (1 if int(x) % 5 in (1, 2, 3) else 0))),
           lambda x, y: WW if ell(x, y, cx, 38.5, 12, 3.8) else mix(cl, b, .5) if y > 47 else mix(cl, (120, 80, 130), .16) if x > cx + 7 or int(x) % 6 == 2 else cl, o)
    for x, y in ((13, 38), (14, 38), (12, 39), (13, 39), (14, 39), (15, 38), (28, 39), (29, 39), (30, 39), (29, 38), (28, 38)):             # a cup, and a plate of something
        s.put(x, y, (246, 176, 196) if x < 20 else (232, 178, 110) if y == 38 else (214, 224, 240))
    s.box(20, 30, 23, 37, lambda x, y: CREAM[0] if x == 21 else CREAM[2], CREAM_OUT)

    def top(x, y):
        if not (0 <= x <= 43 and 2 <= y):
            return False
        u = abs(x - cx) / 21.6
        lo = 17 - u * u * 1.5 + (1.4 if int(x) % 9 in (3, 4, 5) else 0)
        return u <= 1 and y >= 2 + (1 - math.sqrt(max(0, 1 - u * u))) * 14 and y <= lo

    def col(x, y):
        u = (x - cx) / max(3, (y - 1) * 2.1 + 6)
        g = int((u * .5 + .5) * 7 + 8) % 2
        c = b if g else a
        return mix(c, WW, .3) if x < cx - 5 and y < 9 else mix(c, (96, 56, 110), .16) if x > cx + 10 or y > 15 else c
    s.part(top, col, o)
    s.box(20, 0, 23, 3, lambda x, y: (255, 226, 130), (150, 96, 44))
    return s.img


def chair(flip=False):
    s = Sprite(12, 21)
    o, P = T.WHITE_OUT, T.WHITE
    s.part(lambda x, y: 1 <= x <= 9 and 0 <= y <= 10 and not (y < 2 and x in (1, 9)), lambda x, y: (250, 178, 198) if (x, y) in ((4, 4), (6, 4), (3, 5), (4, 5), (5, 5), (6, 5), (7, 5), (4, 6), (5, 6), (6, 6), (5, 7)) else P[0] if x < 5 else P[1], o)
    s.box(0, 11, 11, 14, lambda x, y: PINK[0] if y == 12 else PINK[1], PINK_OUT)
    for x in (1, 9):
        s.box(x, 14, x + 1, 20, lambda xx, yy: P[1], o)
    return s.img


def tub(k=0):
    """A clay tub, full of something in flower."""
    s = Sprite(18, 20)
    s.box(3, 11, 14, 19, lambda x, y: (236, 156, 116) if x < 7 else (208, 122, 92) if x < 12 else (176, 94, 78), (104, 52, 50))
    s.box(2, 10, 15, 12, lambda x, y: (246, 176, 136), (104, 52, 50))
    im, _ = puffs([(5, 8, 4), (12, 8, 4), (8.5, 5, 5)], [(136, 200, 108), (96, 164, 86), (64, 128, 78), (44, 98, 66)], (30, 66, 54), 3 + k)
    s.img.alpha_composite(im, (1, 0))
    c = ((250, 130, 160), (255, 214, 96), (190, 150, 240))[k % 3]
    for x, y in ((4, 5), (8, 2), (12, 5), (9, 7), (5, 9), (13, 9)):
        for dx, dy, q in ((0, 0, 1), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0)):
            s.put(x + dx, y + dy, (255, 246, 190) if q else c)
    return s.img


def bed(w=46, k=0):
    """A strip of flowers with a clipped edge, either side of the hut."""
    s = Sprite(w, 17)
    im, _ = puffs([(x, 9 + (x // 6 % 2), 5) for x in range(5, w - 3, 6)], [(136, 200, 108), (96, 164, 86), (64, 128, 78), (44, 98, 66)], (30, 66, 54), 8 + k)
    s.img.alpha_composite(im.crop((0, 0, w, min(17, im.height))), (0, max(0, 16 - im.height)))
    rnd = random.Random(k)
    for i in range(w // 5):
        x, y, c = 4 + i * 5 + rnd.randrange(-1, 2), 6 + rnd.randrange(0, 6), rnd.choice(((250, 130, 160), (255, 255, 255), (255, 200, 90), (190, 150, 240)))
        for dx, dy, q in ((0, 0, 1), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0)):
            s.put(x + dx, y + dy, (255, 236, 150) if q else c)
    return s.img


def round_bed():
    """The little round bed in the middle, with a clipped ball in it."""
    s = Sprite(30, 30)
    s.part(lambda x, y: ell(x, y, 14.5, 22.5, 14, 6.4), lambda x, y: (222, 214, 226) if y < 22 else (190, 180, 200), (112, 100, 128))
    s.part(lambda x, y: ell(x, y, 14.5, 21.5, 11.4, 4.4), lambda x, y: (112, 78, 66), (84, 56, 52))
    im, _ = puffs([(6, 14, 5.5), (15, 14, 5.5), (10.5, 9.5, 8), (10.5, 15, 7)], [(136, 200, 108), (96, 164, 86), (64, 128, 78), (44, 98, 66)], (30, 66, 54), 5)
    s.img.alpha_composite(im, (4, 0))
    for x, y in ((9, 8), (14, 4), (19, 9), (12, 13), (18, 16), (8, 16), (15, 9)):
        for dx, dy, q in ((0, 0, 1), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0)):
            s.put(x + dx, y + dy, (255, 246, 190) if q else (250, 130, 160))
    return s.img


def fountain(i=0):
    """Two basins and a jet. Two looks, so it plashes."""
    s = Sprite(34, 42)
    st, o, W1, W2 = [(244, 240, 248), (222, 214, 230), (190, 180, 206)], (104, 94, 126), (150, 216, 240), (226, 248, 255)
    s.part(lambda x, y: ell(x, y, 16.5, 32, 16, 6.5) or (32 <= y <= 37 and abs(x - 16.5) <= 16 - (y - 32) * .4), lambda x, y: st[0] if y < 31 else st[1] if x < 22 else st[2], o)
    s.part(lambda x, y: ell(x, y, 16.5, 31.5, 13, 4.2), lambda x, y: W2 if (x + y * 3 + i * 4) % 9 == 0 else W1, (84, 140, 184))
    s.box(14, 18, 19, 31, lambda x, y: st[0] if x < 16 else st[1] if x < 18 else st[2], o)
    s.part(lambda x, y: ell(x, y, 16.5, 17, 9, 3.6) or (17 <= y <= 20 and abs(x - 16.5) <= 9 - (y - 17) * 2), lambda x, y: st[0] if y < 17 else st[1], o)
    s.part(lambda x, y: ell(x, y, 16.5, 16.4, 7, 2), lambda x, y: W1, (84, 140, 184))
    for x, y in ((16, 6), (17, 5), (16, 8), (17, 9), (16, 11), (17, 12), (16, 13), (14, 7), (13, 9), (12, 12), (19, 7), (20, 9), (21, 12), (15, 5), (18, 5)):
        s.put(x, y + i, W2 if (x + y + i) % 2 else W1)
    for side in (-1, 1):
        for y in range(19, 30):
            if (y + i * 2 + (side > 0)) % 4 < 3:
                s.put(16.5 + side * (8.5 + (y - 19) * .12), y, W2 if (y + i) % 3 == 0 else W1)
    return s.img


def topiary(kind):
    """Clipped into a shape, in a pot: a bunny, or a cat."""
    s = Sprite(24, 40)
    g, o = [(136, 200, 108), (96, 164, 86), (64, 128, 78)], (30, 66, 54)
    s.box(7, 32, 16, 39, lambda x, y: (252, 246, 250) if x < 11 else (222, 214, 232), (112, 100, 128))
    lit = lambda x, y: g[0] if (x + y * 2) % 7 == 0 or x < 8 else g[1] if x < 15 else g[2]
    if kind == "bunny":
        for cx in (8.5, 14.5):
            s.part(lambda x, y, cx=cx: ell(x, y, cx, 6, 3.1, 6.4), lit, o)
            for y in range(3, 9):
                s.put(cx, y, (250, 170, 186))
    else:
        for x0 in (5, 13):
            s.part(lambda x, y, x0=x0: 6 <= y <= 13 and x0 + abs(y - 13) * .3 <= x <= x0 + 5 - (13 - y) * .45, lit, o)
    s.part(lambda x, y: ell(x, y, 11.5, 14.5, 7, 6), lit, o)
    s.part(lambda x, y: ell(x, y, 11.5, 26, 8.6, 7.4), lit, o)
    s.part(lambda x, y: ell(x, y, 11.5, 14.5, 6, 5), lit, None)
    if kind == "cat":
        s.part(lambda x, y: ell(x, y, 20, 24, 2.4, 6), lit, o)
    for x, y, c in ((8, 13, WW), (8, 14, o), (9, 13, o), (9, 14, o), (14, 13, WW), (14, 14, o), (15, 13, o), (15, 14, o), (11, 16, (250, 150, 170)), (12, 16, (250, 150, 170))):
        s.put(x, y, c)
    return s.img


def gramophone():
    s = Sprite(28, 36)
    B, o = [(255, 230, 140), (240, 186, 84), (196, 134, 56)], (112, 66, 34)
    s.box(6, 24, 21, 35, lambda x, y: T.PLANK[0] if y == 25 else T.PLANK[2] if y > 32 or x > 18 else T.PLANK[1], T.PLANK_OUT)
    s.part(lambda x, y: ell(x, y, 13, 23.5, 7, 2), lambda x, y: (70, 56, 84) if not ell(x, y, 13, 23.5, 2, .8) else (232, 84, 96), (40, 30, 54))
    s.part(lambda x, y: abs(x - (20 - (y - 14) * .1)) <= 1.4 and 12 <= y <= 24, lambda x, y: B[1], o)
    s.part(lambda x, y: ell(x, y, 13.5, 9, 12, 8.6), lambda x, y: B[0] if (int(math.atan2(y - 9, x - 13.5) * 3 + 20)) % 2 else B[1], o)
    s.part(lambda x, y: ell(x, y, 14.5, 9.5, 6, 4.4), lambda x, y: (150, 92, 48) if x < 17 else B[2], (112, 66, 34))
    return s.img


def lanterns(w=166, poles=True):
    """Paper ones on a line, right across the garden, from two poles."""
    s = Sprite(w, 46)
    for x0 in (0, w - 4) if poles else ():
        s.box(x0, 4, x0 + 3, 45, lambda x, y, x0=x0: T.WHITE[0] if x == x0 + 1 else T.WHITE[2], T.WHITE_OUT)
    cols = ((250, 150, 176), (255, 214, 110), (150, 200, 246), (170, 226, 170), (206, 172, 244))
    line = lambda x: 7 + 9 * (1 - ((x - w / 2) / (w / 2)) ** 2)
    for x in range(4 if poles else 0, w - 4 if poles else w):
        s.put(x, line(x), (112, 84, 110))
    for i, x in enumerate(range(17, w - 12, 19)):
        c, y = cols[i % 5], int(line(x)) + 1
        s.part(lambda xx, yy, x=x, y=y: ell(xx, yy, x + .5, y + 5.5, 5.2, 5.4), lambda xx, yy, c=c, y=y, x=x: mix(c, WW, .55) if ell(xx, yy, x - 1, y + 4, 2, 2) else mix(c, (120, 60, 110), .14) if (yy - y) % 3 == 2 else c, mix(c, (86, 40, 80), .62))
    return s.img


# ------------------------------------------------------------------ on the counter
POTS = {   # what's in it, the pot, and the mark on the front
    "breakfast": ((206, 118, 52), [(255, 250, 240), (246, 230, 208), (218, 190, 166)], (126, 80, 66)),
    "mint": ((150, 206, 110), [(196, 238, 200), (138, 208, 160), (92, 168, 130)], (34, 92, 78)),
    "berry": ((232, 78, 110), [(255, 208, 218), (246, 158, 182), (216, 114, 148)], (122, 42, 82)),
    "dewberry": ((126, 98, 206), [(206, 210, 255), (152, 164, 240), (112, 118, 208)], (54, 52, 126)),
}


def pot(kind):
    tea, P, o = POTS[kind]
    s = Sprite(23, 19)
    s.part(lambda x, y: ell(x, y, 18.5, 10, 4, 4.4) and not ell(x, y, 18, 10, 1.9, 2.2), lambda x, y: P[1], o)
    s.part(lambda x, y: 0 <= x <= 7 and abs((y - 11) - (x - 6) * .9) <= 1.7, lambda x, y: P[0] if y < 9 else P[1], o)
    s.part(lambda x, y: ell(x, y, 11, 11, 7.6, 6.4) and y <= 17, lambda x, y: P[0] if ell(x, y, 8, 8.5, 3.4, 2.4) else P[2] if y > 14 or x > 15 else P[1], o)
    s.part(lambda x, y: ell(x, y, 11, 5.8, 4.6, 2.2) and y <= 6, lambda x, y: P[0], o)
    s.box(10, 1, 12, 3, lambda x, y: (255, 226, 130), (150, 96, 44))
    for x, y in ((10, 10), (12, 10), (9, 11), (10, 11), (11, 11), (12, 11), (13, 11), (10, 12), (11, 12), (12, 12), (11, 13)):       # its mark: a leaf the colour of what's in it
        s.put(x, y, tea if (x + y) % 5 else mix(tea, WW, .4))
    return s.img


def pouring(kind):
    """The same pot, tipped. Turned at four times the size, so the edges hold."""
    im = pot(kind)
    big = Image.new("RGBA", (30, 30), (0, 0, 0, 0)); big.paste(im, (3, 6))
    big = big.resize((120, 120), 0).rotate(34, resample=Image.NEAREST, center=(60, 62))
    return big.resize((30, 30), Image.NEAREST)


CUP_IN = [(3, 17), (3, 17), (3, 17), (3, 17), (4, 16), (4, 16), (5, 15), (6, 14), (7, 13)]          # row by row from the brim, where the tea can go (teagarden.js has them too)


def cup():
    """A glass one, so she can see how full it is. The middle's left empty for the tea."""
    s = Sprite(25, 16)
    o, g = (112, 120, 160), (226, 238, 250)
    im = s.img.load()
    for y, (a, b) in enumerate(CUP_IN):
        for x in range(a, b + 1):
            im[x, y + 2] = (236, 244, 252, 110)
        for x in (a - 1, b + 1):
            s.put(x, y + 2, o)
    for x in range(7, 14):
        s.put(x, 11, o)
    for x, y in ((18, 3), (19, 3), (20, 4), (21, 5), (21, 6), (20, 7), (19, 8), (18, 8), (18, 7)):
        s.put(x, y, o)
    for x, y in ((18, 4), (19, 4), (20, 5), (20, 6), (19, 7)):
        s.put(x, y, g)
    s.part(lambda x, y: ell(x, y, 10.5, 13.4, 10.5, 2.1), lambda x, y: WW if y < 13 else (226, 230, 244), o)
    for x in range(6, 15):
        s.put(x, 12, o if x in (6, 14) else (204, 214, 236))
    for y in (4, 5, 6):
        s.put(4, y, (255, 255, 255))
    return s.img


FRUIT = {
    "strawberry": (["..g.g.", ".ggGg.", "rRRRRr", "RyRRyR", "RRRyRd", ".RRRd.", "..Rd.."], {"g": (112, 184, 96), "G": (70, 136, 78), "R": (238, 70, 86), "r": (255, 130, 136), "d": (184, 36, 70), "y": (255, 222, 140)}),
    "dewberry": ([".bbb..", "bBdBb.", "bdBdBk", "bBBBBk", ".BBBk.", "..kk.."], {"b": (152, 176, 250), "B": (98, 118, 218), "d": (62, 74, 164), "k": (62, 74, 164)}),
    "cherry": (["...ss.", "..s...", ".rRR..", "rwRRRd", "RRRRRd", ".RRRd.", "..dd.."], {"s": (110, 146, 76), "r": (255, 120, 130), "w": (255, 224, 224), "R": (214, 36, 66), "d": (148, 16, 52)}),
    "cream": (["..ww..", ".wWWw.", ".WWWc.", "wWWWWc", "WWcWWc", ".cccc."], {"w": (255, 255, 255), "W": (255, 250, 240), "c": (226, 208, 206)}),
}


def topping(kind):
    return render(check(FRUIT[kind][0]), FRUIT[kind][1])


def inked(im, ink):
    out = Image.new("RGBA", (im.width + 2, im.height + 2), (0, 0, 0, 0))
    p, q = im.load(), out.load()
    for y in range(im.height):
        for x in range(im.width):
            if p[x, y][3]:
                for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)):
                    q[x + dx, y + dy] = rgba(ink)
    out.alpha_composite(im, (1, 1))
    return out


def bowl(kind):
    """A bowl of whatever it is, heaped."""
    s = Sprite(27, 20)
    o = (96, 84, 128)
    t = inked(topping(kind), {"strawberry": (120, 20, 52), "dewberry": (40, 44, 112), "cherry": (96, 10, 40), "cream": (150, 122, 130)}[kind])
    for x, y in ((3, 4), (10, 4), (16, 4), (6, 0), (13, 0)) if kind != "cream" else ((3, 4), (16, 4), (10, 5), (6, 1), (13, 1), (10, -1)):
        s.img.alpha_composite(t, (x, max(0, y)))
    s.part(lambda x, y: (9 <= y <= 18 and abs(x - 13) <= 12.4 * math.sqrt(max(0, 1 - ((y - 9) / 10) ** 2))) , lambda x, y: WW if y < 11 else (150, 186, 238) if y in (13, 14) else (250, 250, 255) if x < 15 else (218, 224, 242), o)
    return s.img


def bake(kind):
    """On its own, nothing on it yet. The top of it's flat enough to put things on (row 4 or so)."""
    s = Sprite(23, 15)
    if kind == "tart":
        s.part(lambda x, y: ell(x, y, 11, 6.5, 10.5, 4.2) or (6 <= y <= 12 and abs(x - 11) <= 10.5 - (y - 6) * .55), lambda x, y: (250, 204, 130) if y < 7 else (232, 168, 94) if int(x) % 4 else (200, 130, 70), (120, 64, 40))
        s.part(lambda x, y: ell(x, y, 11, 6.2, 8.4, 2.8), lambda x, y: (255, 240, 176) if x < 13 else (252, 224, 142), (206, 142, 78))
    elif kind == "cupcake":
        s.part(lambda x, y: 8 <= y <= 14 and abs(x - 11) <= 8.2 - (y - 8) * .4, lambda x, y: (150, 196, 246) if int(x) % 3 else (108, 152, 224), (52, 72, 140))
        s.part(lambda x, y: ell(x, y, 11, 6.4, 10, 4.6) and y <= 9, lambda x, y: (255, 206, 220) if ell(x, y, 8, 4.6, 5, 2) else (250, 172, 196) if y < 8 else (228, 134, 168), (126, 50, 88))
    elif kind == "scone":
        s.part(lambda x, y: ell(x, y, 11, 10, 9.6, 4.4) and y <= 14, lambda x, y: (240, 190, 120) if y < 11 else (206, 146, 88), (118, 68, 44))
        s.part(lambda x, y: ell(x, y, 11, 6.4, 9, 3.6), lambda x, y: (255, 226, 166) if x < 10 else (246, 204, 138), (118, 68, 44))
        for x, y in ((6, 11), (10, 12), (15, 11)):
            s.put(x, y, (110, 60, 60))
    else:                                                    # pancakes: three of them
        for i, y0 in enumerate((11, 8.4, 5.8)):
            s.part(lambda x, y, y0=y0, i=i: ell(x, y, 11 + (i % 2) * .5, y0, 10, 3), lambda x, y, y0=y0: (255, 224, 160) if y < y0 - .6 else (226, 162, 90), (126, 74, 44))
        for x, y in ((3, 8), (3, 9), (3, 10), (18, 8), (18, 9)):
            s.put(x, y, (190, 100, 44))
    return s.img


def order(kind):
    """The same tea in a small china cup, the colour of its pot, for the bubble."""
    tea, P, o = POTS[kind]
    s = Sprite(16, 13)
    s.part(lambda x, y: ell(x, y, 11.5, 5.5, 3, 3) and not ell(x, y, 11, 5.5, 1.1, 1.2), lambda x, y: P[1], o)
    s.part(lambda x, y: ell(x, y, 6, 3, 6, 2.2) or (3 <= y <= 9 and abs(x - 6) <= 6 - max(0, y - 5) * .8), lambda x, y: P[0] if x < 4 else P[1] if x < 9 else P[2], o)
    s.part(lambda x, y: ell(x, y, 6, 3, 4.6, 1.3), lambda x, y: tea, None)
    s.box(1, 10, 11, 12, lambda x, y: WW, o)
    return s.img


def plate():
    s = Sprite(27, 6)
    s.part(lambda x, y: ell(x, y, 13, 2.4, 13, 2.8), lambda x, y: WW if y < 2 else (232, 236, 250), (112, 120, 160))
    return s.img


def backdrop(dusk=False):
    """The garden from behind the counter: a hedge, roses on the fence, paving. 132 by 104."""
    im = Image.new("RGBA", (132, 104), (0, 0, 0, 255))
    p = im.load()
    sky = [(184, 224, 246), (204, 234, 248), (226, 242, 246)] if not dusk else [(98, 92, 164), (168, 116, 176), (244, 160, 158)]
    for y in range(104):
        for x in range(132):
            if y < 56:
                k = y / 26 + ((x + y) % 2) * .25
                p[x, y] = rgba(sky[min(2, int(k))])
            else:
                row = (y - 56) // 6
                xx, yy = (x + (row % 2) * 7) % 14, (y - 56) % 6
                c = ((248, 234, 212), (240, 220, 200), (252, 226, 222))[(row * 5 + (x + (row % 2) * 7) // 14 * 3) % 3]
                p[x, y] = rgba((214, 188, 172) if yy == 5 or xx == 13 else mix(c, WW, .4) if yy == 0 or xx == 0 else c)
    far, _ = puffs([(x, 24 + 4 * math.sin(x * .3), 11) for x in range(-4, 142, 11)], [(176, 220, 156), (146, 200, 138), (118, 178, 126), (98, 158, 118)], (92, 146, 116), 4)
    im.alpha_composite(far, (0, 26), (6, 0, 6 + 132, min(far.height, 40))) if far.width >= 138 else im.alpha_composite(far.crop((0, 0, 132, far.height)), (0, 26))
    hedge, _ = puffs([(x, 9 + (x // 8 % 2) * 2, 7) for x in range(0, 142, 8)] + [(x, 17, 7) for x in range(3, 142, 8)], [(130, 194, 104), (92, 160, 84), (62, 126, 76), (44, 98, 66)], (32, 70, 56), 7)
    im.alpha_composite(hedge.crop((4, 0, 136, hedge.height)), (0, 36))
    rnd = random.Random(3)
    for i in range(30):                                      # roses all over it
        x, y, c = rnd.randrange(2, 130), 40 + rnd.randrange(0, 18), rnd.choice((PINK[1], (255, 250, 246), (240, 96, 124)))
        for dx, dy, q in ((0, 0, 1), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0)):
            if 0 <= x + dx < 132 and y + dy < 59:
                p[x + dx, y + dy] = rgba(mix(c, (150, 40, 80), .3) if q else c)
    for x in range(132):                                     # a white fence in front of it
        for y, c in ((51, T.WHITE_OUT), (52, WW), (53, T.WHITE[2]), (54, T.WHITE_OUT), (58, T.WHITE_OUT), (59, WW), (60, T.WHITE[2]), (61, T.WHITE_OUT)):
            p[x, y] = rgba(c)
    for x0 in range(3, 132, 9):
        for y in range(47, 64):
            for x in range(x0, x0 + 5):
                if x > 131 or (y == 47 and x != x0 + 2) or (y == 48 and x in (x0, x0 + 4)):
                    continue
                p[x, y] = rgba(T.WHITE_OUT if x in (x0, x0 + 4) or y in (47, 63) or (y == 48 and x in (x0 + 1, x0 + 3)) else WW if x < x0 + 3 else T.WHITE[2])
    for x in range(132):
        p[x, 64] = rgba(mix(p[x, 64][:3], (110, 80, 110), .25)); p[x, 65] = rgba(mix(p[x, 65][:3], (110, 80, 110), .12))
    if dusk:
        for y in range(104):
            for x in range(132):
                if y >= 26 and (y > 56 or p[x, y][:3] not in {tuple(c) for c in sky}):
                    r, g, b, a = p[x, y]
                    p[x, y] = (int(r * .62 + 22), int(g * .56 + 14), int(b * .62 + 62), a)
    return im


def counter():
    """Her side of it: a wooden top with a cloth down the middle. 132 by 86."""
    im = Image.new("RGBA", (132, 86), (0, 0, 0, 0))
    p = im.load()
    for y in range(86):
        for x in range(132):
            b = (y - 3) // 11
            seam = (y - 3) % 11 == 10
            grain = (x * 3 + b * 41 + int(2 * math.sin(x * .13 + b * 2))) % 23 < 2 and (y - 3) % 11 in (3, 7)
            c = T.PLANK_OUT if y in (0, 3) else T.PLANK[0] if y in (1, 2) else mix(T.PLANK[2], T.PLANK[1], .3) if seam else mix(T.PLANK[0], WW, .22) if (y - 3) % 11 == 1 else mix(T.PLANK[0], T.PLANK[1], .5) if grain else T.PLANK[0]
            p[x, y] = rgba(c)
    return im


def tray():
    """What the order's put together on, 88 by 30, with a lace edge."""
    s = Sprite(92, 34)
    s.part(lambda x, y: ell(x, y, 45.5, 17, 45.5, 16.4) , lambda x, y: (214, 224, 242) if y > 27 else (240, 246, 255) if not ell(x, y, 45.5, 16, 41, 12.6) else (255, 255, 255), (104, 112, 156))
    s.part(lambda x, y: ell(x, y, 45.5, 16, 40, 12), lambda x, y: (255, 234, 240) if (x // 4 + y // 4) % 2 else (255, 246, 248), (226, 188, 206))
    return s.img


def front(kind):
    """A table from the front, with somebody sat behind it: the cloth, to the ground. 40 by 27."""
    a, b, cl, o = SETS[kind]
    s = Sprite(40, 27)
    s.part(lambda x, y: ell(x, y, 19.5, 6, 19.5, 5.6) or (6 <= y <= 25 and abs(x - 19.5) <= 19.5 - (y - 6) * .12 and y <= 23 + (2 if int(x) % 8 in (2, 3, 4, 5) else 0)),
           lambda x, y: WW if ell(x, y, 19.5, 5.4, 18, 4.2) else b if y in (20, 21) else mix(cl, b, .35) if int(x) % 8 in (0, 1) else mix(cl, (120, 80, 130), .1) if x > 30 else cl, o)
    return s.img


def bubble():
    """An order: a cream one with a tail, like the ones everybody talks in. 43 by 25."""
    s = Sprite(43, 26)
    s.part(lambda x, y: (0 <= x <= 42 and 0 <= y <= 20 and not ((x < 2 or x > 40) and (y < 2 or y > 18) and (x in (0, 42) or y in (0, 20)))) or (19 <= x <= 25 and 20 <= y <= 24 - abs(x - 22)), lambda x, y: (255, 250, 238), (116, 78, 72))
    return s.img


# ------------------------------------------------------------------ out to the game
def land():
    """For longacre.py: everything that stands on the plot."""
    return {"tea_hut": hut(), "tea_chair": chair(), "tea_round": round_bed(), "tea_fount0": fountain(0), "tea_fount1": fountain(1), "tea_bunny": topiary("bunny"), "tea_cat": topiary("cat"),
            "tea_gram": gramophone(), "tea_lights": lanterns(), "tea_bed0": bed(46, 1), "tea_bed1": bed(46, 2), **{f"tea_tub{k}": tub(k) for k in range(3)}, **{f"tea_t_{k}": parasol(k) for k in SETS}}


def all_():
    d = {"back": backdrop(), "dusk": backdrop(True), "counter": counter(), "tray": tray(), "cup": cup(), "plate": plate(), "bubble": bubble()}
    d.update({f"pot_{k}": pot(k) for k in POTS}); d.update({f"pour_{k}": pouring(k) for k in POTS}); d.update({f"or_{k}": order(k) for k in POTS})
    d.update({f"bk_{k}": bake(k) for k in ("tart", "cupcake", "scone", "pancakes")})
    d.update({f"tp_{k}": inked(topping(k), {"strawberry": (120, 20, 52), "dewberry": (40, 44, 112), "cherry": (96, 10, 40), "cream": (150, 122, 130)}[k]) for k in FRUIT}); d.update({f"bowl_{k}": bowl(k) for k in FRUIT})
    d.update({f"tb_{k}": front(k) for k in SETS})
    d.update({k: v for k, v in land().items() if k in ("tea_fount0", "tea_bunny", "tea_cat", "tea_gram") or k.startswith("tea_t_")})      # (for her catalogue)
    s = Sprite(90, 40); s.img.alpha_composite(lanterns(90).crop((0, 0, 90, 40))); d["tea_lights"] = s.img
    s = Sprite(132, 22); s.img.alpha_composite(lanterns(150, False).crop((9, 6, 141, 28))); d["lamps"] = s.img                          # (and over the counter)
    return d


def pack(d, w=280):
    rects, x, y, h = {}, 0, 0, 0
    for k, im in sorted(d.items(), key=lambda kv: -kv[1].height):
        if x + im.width > w:
            x, y, h = 0, y + h + 1, 0
        rects[k] = [x, y, im.width, im.height]; x += im.width + 1; h = max(h, im.height)
    sheet = Image.new("RGBA", (w, y + h), (0, 0, 0, 0))
    for k, (a, b, _, _) in rects.items():
        sheet.paste(d[k], (a, b))
    return sheet, rects


ZONE = os.path.join(os.path.dirname(__file__), "..", "..", "..", "game", "zone")
if __name__ == "__main__":
    d = all_()
    if "--look" in sys.argv:
        d.update(land())
        im, _ = pack(d)
        bg = Image.new("RGBA", im.size, (150, 200, 120, 255)); bg.alpha_composite(im)
        bg.resize((im.width * 4, im.height * 4), 0).save(sys.argv[sys.argv.index("--look") + 1])
    else:
        im, rects = pack(d)
        im.save(os.path.join(ZONE, "wild", "tea.png"), optimize=True)
        json.dump(rects, open(os.path.join(ZONE, "wild", "tea.json"), "w"), separators=(",", ":"))
        icon = pot("berry"); icon = icon.resize((icon.width * 2, icon.height * 2), 0); icon.save(os.path.join(ZONE, "icons", "plot_tea.png"), optimize=True)
        f = os.path.join(ZONE, "icons", "sizes.json"); sizes = json.load(open(f)); sizes["plot_tea"] = [icon.width, icon.height]; sizes.pop("plot_pond", None)
        json.dump(sizes, open(f, "w"), separators=(",", ":"))
        print(im.size, len(rects))
