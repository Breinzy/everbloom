"""What the Long Acre's games are drawn from (game/zone/acre*.js): the flowers for her bed, the
fruit that comes down and the orchard it comes down in, the jumps, the ring from the side, the
rosettes, and the way in from the ranch.

    python3 -m world.acrebits               writes wild/acre.png/json, and its icons
    python3 -m world.acrebits --look OUT    only a picture of it
then python3 ink.py and python3 -m world.iconsheet
"""
import json
import math
import os
import random
import sys

from PIL import Image

from pixel import check, render
from world import forest as F, longacre as LA, town as T, village as V
from world.paint import mix, puffs, rgba, shade
from world.town import Sprite

put = LA.put
G1, G2, G3 = (112, 176, 92), (76, 140, 80), (50, 104, 70)
# ------------------------------------------------------------------ flowers for the bed: a head each, on the same sort of stalk
HEADS = {
    "poppy": ([".RR.RR.", "RrRRRrR", "RRRkRRR", "RRkykRR", "rRRkRRr", ".rRrRr.", "..rrr.."], {"R": (240, 84, 76), "r": (196, 48, 62), "k": (70, 30, 48), "y": (150, 90, 90)}),
    "marigold": ([".oO.Oo.", "oOyOyOo", "OyYoYyO", "oOoYoOo", "OyYoYyO", "oOyOyOo", ".oo.oo."], {"O": (255, 164, 56), "o": (226, 116, 38), "y": (255, 196, 90), "Y": (255, 220, 130)}),
    "daffodil": (["..Y.Y..", ".YYYYY.", "YYoOoYY", ".YOdOY.", "YYoOoYY", ".yYYYy.", "..y.y.."], {"Y": (255, 230, 104), "y": (238, 192, 66), "O": (255, 182, 70), "o": (240, 150, 50), "d": (196, 100, 40)}),
    "daisy": (["..W.W..", ".WWWWW.", "WWwYwWW", ".WYyYW.", "WWwYwWW", ".wWWWw.", "..w.w.."], {"W": (255, 255, 255), "w": (222, 226, 244), "Y": (255, 214, 90), "y": (232, 164, 50)}),
    "tulip": ([".P...P.", "PPp.pPP", "PPPpPPP", "PQPPPQP", "PQPPPQP", ".PPPPQ.", "..qqq.."], {"P": (255, 150, 190), "p": (255, 192, 216), "Q": (236, 108, 158), "q": (196, 76, 130)}),
    "allium": (["..vVv..", ".VlVlV.", "vlVvVlv", "VVvlvVV", "vlVvVlv", ".VvVvV.", "..vvv.."], {"V": (176, 126, 226), "v": (134, 88, 190), "l": (220, 190, 250)}),
    "cornflower": ([".B.B.B.", "BbBbBbB", ".bBdBb.", "BBdpdBB", ".bBdBb.", "BbBbBbB", ".B.B.B."], {"B": (116, 160, 248), "b": (78, 114, 216), "d": (64, 74, 170), "p": (230, 150, 230)}),
    "rose": (["..rRr..", ".RrwrR.", "RrRRrRR", "RRrkrRr", "rRRrRRr", ".rRRRr.", "..kkk.."], {"R": (206, 40, 74), "r": (156, 24, 62), "w": (246, 120, 140), "k": (104, 14, 48)}),
    "moonbell": (["...m...", "..mMm..", ".mMWMm.", ".MWWWM.", "mMWWWMm", "mMmMmMm", ".c.c.c."], {"M": (170, 240, 236), "m": (96, 190, 204), "W": (232, 255, 250), "c": (255, 236, 150)}),
    "rainbow": ([".rr.oo.", "rrRoOyy", "rpRWOyy", ".pWkWg.", "vvVWbGg", "vvVbBgg", ".vv.bb."], {"r": (250, 120, 140), "R": (232, 80, 110), "o": (255, 170, 80), "O": (240, 140, 60), "y": (255, 226, 100), "g": (130, 214, 120), "G": (90, 180, 100), "b": (110, 176, 250), "B": (80, 140, 230), "v": (190, 140, 240), "V": (150, 100, 214), "p": (246, 130, 190), "W": (255, 255, 255), "k": (255, 214, 90)}),
}


def flower(kind, look="open"):
    """13 wide and 17 high, its foot in the middle of the bottom row."""
    img = Image.new("RGBA", (13, 17), (0, 0, 0, 0))
    head = render(check(HEADS[kind][0]), HEADS[kind][1])
    top = {c for c in head.get_flattened_data() if c[3]}
    main = max(top, key=lambda c: sum(1 for d in head.get_flattened_data() if d == c))
    if look == "sprout":                                    # two leaves, and a tip the colour it's going to be
        for x, y, c in ((6, 15, G2), (6, 14, G2), (6, 13, G1), (5, 13, G1), (4, 12, G1), (4, 13, G3), (7, 13, G2), (8, 12, G1), (8, 13, G3), (6, 12, main), (6, 11, main), (5, 12, main), (7, 12, mix(main, (60, 30, 60), .25)), (6, 10, mix(main, (255, 255, 255), .3))):
            put(img, x, y, c)
        return img
    if look == "cut":                                       # picked: a stalk and its leaves, till tomorrow
        for x, y, c in ((6, 15, G3), (6, 14, G2), (6, 13, G2), (6, 12, G1), (5, 14, G1), (4, 13, G1), (3, 13, G2), (7, 14, G2), (8, 13, G1), (9, 13, G2)):
            put(img, x, y, c)
        return img
    for y in range(9, 16):
        put(img, 6, y, G2 if y < 13 else G3)
    for x, y, c in ((5, 13, G1), (4, 12, G1), (3, 12, G2), (3, 13, G3), (7, 14, G2), (8, 13, G1), (9, 12, G1), (9, 13, G2), (10, 12, G3), (5, 15, G3), (7, 15, G3)):
        put(img, x, y, c)
    hx, hy = 3, 2
    p = head.load()
    ink = mix(main[:3], (52, 26, 54), .72)
    for y in range(-1, 8):                                  # an ink line round the head, so it reads against the ones behind
        for x in range(-1, 8):
            if not (0 <= x < 7 and 0 <= y < 7 and p[x, y][3]) and any(0 <= x + a < 7 and 0 <= y + b < 7 and p[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                put(img, hx + x, hy + y, ink)
    img.alpha_composite(head, (hx, hy))
    return img


# ------------------------------------------------------------------ what comes down out of a tree
def fruit(kind):
    if kind == "gold":
        a, b, hi = (255, 206, 74), (220, 150, 40), (255, 246, 190)
    else:
        a, b, hi = LA.FRUIT[kind]
    s = Sprite(11, 12)
    ink = mix(b, (50, 24, 44), .6)
    if kind == "pear":
        s.part(lambda x, y: ((x - 5) / 4.4) ** 2 + ((y - 7.4) / 3.7) ** 2 <= 1.05 or ((x - 5) / 2.6) ** 2 + ((y - 4) / 2.6) ** 2 <= 1, lambda x, y: hi if (x, y) in ((3, 6), (3, 7), (4, 4)) else b if x > 6 or y > 9 else a, ink)
    else:
        s.part(lambda x, y: ((x - 5) / 4.6) ** 2 + ((y - 6.6) / 4.4) ** 2 <= 1.02, lambda x, y: hi if (x, y) in ((3, 4), (3, 5), (4, 4)) else b if x + y > 14 else mix(a, (255, 130, 110), .35) if kind == "peach" and x > 5 else a, ink)
        if kind in ("plum", "peach"):
            for y in range(4, 9):
                s.put(5 + (y > 6), y, b)
    s.put(5, 1, (92, 62, 46)); s.put(5, 2, (92, 62, 46)); s.put(6, 1, F.LEAF[0]); s.put(7, 0, F.LEAF[1]); s.put(7, 1, F.LEAF[1]); s.put(8, 0, F.LEAF[2])
    return s.img


LEAF_ROWS = check(["....gg.", "..gGGg.", ".gGLGg.", "gGLGg..", "gGGg...", "kgg...."])


def leaf(i):
    im = render(LEAF_ROWS, {"g": ((96, 160, 82), (214, 146, 60))[i], "G": ((130, 196, 100), (240, 180, 84))[i], "L": ((176, 224, 132), (255, 214, 130))[i], "k": (110, 78, 54)})
    return im


def cone():
    s = Sprite(9, 11)
    s.part(lambda x, y: ((x - 4) / 3.8) ** 2 + ((y - 5.4) / 5) ** 2 <= 1.02, lambda x, y: ((190, 132, 84), (150, 98, 64), (112, 70, 52))[(x + y * 2) % 3], (62, 38, 36))
    return s.img


def basket(front):
    """The basket on her back, drawn in two halves so the fruit goes in between."""
    s = Sprite(30, 17)
    a, b, c, o = (232, 184, 116), (204, 148, 86), (166, 112, 66), (92, 58, 42)
    if front:
        s.part(lambda x, y: 4 <= y <= 16 and 1 + (y - 4) * .28 <= x <= 28 - (y - 4) * .28, lambda x, y: (a if (x // 3 + y // 2) % 2 else b) if y < 13 else c, o)
        s.box(0, 3, 29, 6, lambda x, y: a if y == 4 else b if x % 3 else c, o)
    else:
        s.box(0, 1, 29, 6, lambda x, y: c if y > 3 else b, o)
        s.box(3, 3, 26, 6, lambda x, y: (84, 54, 44), (70, 44, 38))
    return s.img


def leafage(w, h, seed, ramp, step=17, r=(11, 16)):
    """A mass of leaves hanging down from the top of the picture, lumpy along its lower edge."""
    rnd = random.Random(seed)
    low = [h - 14 + 6 * math.sin(x * .045 + seed) + 4 * math.sin(x * .11 + seed * 2) for x in range(-20, w + 41)]
    cs = []
    y = 0
    while y < h:
        for x in range(-12 + (y // step % 2) * step // 2, w + 20, step):
            cx, cy = x + rnd.randrange(-4, 5), y + rnd.randrange(-4, 5)
            if cy < low[max(0, min(w + 60, int(cx) + 20))]:
                cs.append((cx + 30, cy + 30, rnd.randrange(*r)))
        y += step - 5
    cs.sort(key=lambda c: c[1] + rnd.randrange(-9, 10), reverse=True)
    im, (ox, oy) = puffs(cs, ramp, F.LEAF_OUT, seed=seed, ticks=.045)
    out = Image.new("RGBA", (w, h + 16), (0, 0, 0, 0))
    big = Image.new("RGBA", (w + 120, h + 120), (0, 0, 0, 0))
    big.alpha_composite(im, (max(0, ox), max(0, oy)))
    return big.crop((30, 30, 30 + w, 30 + h + 16)) if out else out


def orchard():
    """Under the trees: the boughs along the top, the rest of the orchard going off behind, mown grass in front."""
    w, h, ox, oy = 164, 330, 22, 80
    ground = oy + 124
    im = Image.new("RGBA", (w, h), rgba(F.GRASS[1]))
    rnd = random.Random(8)
    sky = [(176, 220, 246), (196, 230, 248), (216, 240, 250), (234, 248, 250)]
    for y in range(ground):
        for x in range(w):
            k = max(0, min(3, (y - oy - 10) / 22 + (.25 if (x + y) % 2 else 0)))
            put(im, x, y, sky[int(k)])
    F.grass(im, rnd, ground - 22, h)
    n = LA.SH.noise(4, 26)
    G = {tuple(c) for c in F.GRASS}
    for y in range(ground - 22, h):                         # mown in stripes that spread as they come nearer
        for x in range(w):
            d = y - (ground - 60)
            u = (x - w / 2) / d
            if im.getpixel((x, y))[:3] in G:
                s = math.floor(u * 9 + 100) % 2
                put(im, x, y, F.GRASS[0] if s and n(x, y) > .12 else F.GRASS[1] if n(x * 2, y * 2) > .3 else F.GRASS[2])
    for i, x in enumerate(range(-14, w + 20, 21)):          # a hedge, far off
        b = F.bush(80 + i % 3, berries=0)
        im.alpha_composite(b, (max(0, x), ground - 40)) if x >= 0 else None
    row = [(6, ground - 12, "plum"), (52, ground - 14, "apple"), (108, ground - 13, "peach"), (152, ground - 12, "pear")]
    for i, (x, y, k) in enumerate(row):
        t = LA.fruit_tree(900 + i, k)
        shade(im, (x - 16, y - 2, x + 16, y + 3), (.8, .84, .88))
        x0 = x - t.width // 2
        im.alpha_composite(t.crop((max(0, -x0), 0, min(t.width, w - x0), t.height)), (max(0, x0), y - t.height + 1))
    sk = F.skep()
    shade(im, (78, ground - 9, 98, ground - 4), (.8, .84, .88)); im.alpha_composite(sk, (80, ground - 22))
    dk = [mix(c, (24, 60, 58), .42) for c in F.LEAF]
    im.alpha_composite(leafage(w, 98, 5, dk), (0, 0))
    front = leafage(w, 80, 9, F.LEAF, 19, (12, 18))
    im.alpha_composite(front, (0, 0))
    done = []
    for _ in range(500):                                    # and it's laden
        x, y = rnd.randrange(3, w - 12), rnd.randrange(16, 78)
        if len(done) > 15 or any(abs(x - a) < 17 and abs(y - b) < 13 for a, b in done) or not (front.getpixel((x + 5, min(front.height - 1, y + 10)))[3]):
            continue
        done.append((x, y))
        im.alpha_composite(fruit(("apple", "pear", "plum", "peach")[len(done) % 4]), (x, y))
    for i in range(60):                                     # a carpet of daisies and fallen leaves in front
        x, y = rnd.randrange(w), rnd.randrange(ground + 6, h)
        c = ((255, 255, 255), (255, 214, 120), (240, 180, 90), (246, 160, 186))[i % 4]
        for dx, dy in ((0, 0), (1, 0), (0, 1)) if i % 4 == 2 else ((0, -1), (-1, 0), (1, 0), (0, 1)):
            put(im, x + dx, y + dy, c)
        if i % 4 != 2:
            put(im, x, y, (255, 206, 90))
    im.edges = (ox, oy)
    return im


# ------------------------------------------------------------------ the ring, from the rail
def far():
    """What goes by behind the ring: sky, the wood, a hedge. The two ends meet."""
    w, h = 192, 96
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sky = [(150, 208, 242), (172, 220, 246), (196, 232, 248), (222, 244, 250)]
    for y in range(h):
        for x in range(w):
            put(im, x, y, sky[int(max(0, min(3, y / 20 + (.3 if (x + y) % 2 else 0))))])
    for cx, cy, s in ((34, 14, 1.0), (118, 24, .8), (168, 9, .7)):
        for y in range(-7, 4):
            for x in range(-20, 21):
                if ((x / 16 / s) ** 2 + (y / 3.4 / s) ** 2 < 1 or ((x - 4) / 7 / s) ** 2 + ((y + 3) / 4.4 / s) ** 2 < 1 or ((x + 6) / 5 / s) ** 2 + ((y + 2) / 3.4 / s) ** 2 < 1) and y < 2:
                    put(im, (cx + x) % w, cy + y, (255, 255, 255) if y < 1 else (232, 244, 250))
    rnd = random.Random(3)

    def wrap(s, x, foot):
        for dx in (-w, 0, w):
            x0 = x + dx
            if x0 < w and x0 + s.width > 0:
                c = s.crop((max(0, -x0), 0, min(s.width, w - x0), s.height))
                im.alpha_composite(c, (max(0, x0), foot - s.height + 1))
    for y in range(66, h):
        for x in range(w):
            put(im, x, y, F.DEEP[2] if y < 78 else F.GRASS[2])
    trees = [F.tree(5000 + i, size=.9 + .1 * (i % 3), ramp=F.DEEP[:1] + F.LEAF[1:]) for i in range(4)] + [F.blossom_tree(5010, size=.9), F.blossom_tree(5011, F.LILAC, F.LILAC_OUT, .9)]
    trees = [t.crop(t.getbbox()) for t in trees]
    for i, x in enumerate(range(0, w, 24)):
        wrap(trees[(0, 1, 4, 2, 3, 0, 5, 1)[i % 8]], x - 10 + rnd.randrange(-3, 4), 78 + (i % 2) * 2)
    for i, x in enumerate(range(0, w, 16)):
        wrap(F.bush(90 + i % 4, berries=4 if i % 3 == 0 else 0, size=.8), x - 6, 92 + i % 2)
    for y in range(90, h):
        for x in range(w):
            put(im, x, y, F.GRASS[1] if (x * 5 + y * 3) % 7 else F.GRASS[0])
    return im


def rail():
    """A length of the white rail, 24 along, to be laid end to end."""
    s = Sprite(24, 22)
    for y0 in (3, 11):
        s.box(-1, y0, 24, y0 + 4, lambda x, y, y0=y0: T.WHITE[0] if y < y0 + 2 else T.WHITE[1] if y < y0 + 3 else T.WHITE[2], T.WHITE_OUT)
    s.box(9, 0, 13, 21, lambda x, y: T.WHITE[0] if x < 11 else T.WHITE[2], T.WHITE_OUT)
    return s.img


def hurdle(kind):
    """A jump as whoever's jumping it sees it go by: the near wing low on the left, the far one up behind."""
    a = {"red": (240, 98, 112), "blue": (96, 150, 236), "tall": (150, 112, 220)}.get(kind)
    if a:
        up = 30 if kind == "tall" else 22
        s = Sprite(26, up + 8)
        W_ = (255, 250, 246)

        def wing(x, foot, k):
            s.box(x, foot - up + 1, x + 4, foot, lambda xx, yy: mix(T.WHITE[0] if xx < x + 2 else T.WHITE[2], (90, 90, 130), k), T.WHITE_OUT)
            s.put(x + 2, foot - up, a); s.put(x + 1, foot - up, a); s.put(x + 3, foot - up, a); s.put(x + 2, foot - up - 1, a)
        wing(20, up, .16)
        for lvl in ((6, 13) if kind != "tall" else (6, 13, 20)):
            for i in range(17):
                x, y = 4 + i, up + 7 - lvl - round(i * .42) - 1
                c = a if (i // 4) % 2 else W_
                for d, cc in ((-1, (86, 58, 82)), (0, mix(c, (255, 255, 255), .25)), (1, c), (2, mix(c, (70, 40, 80), .25)), (3, (86, 58, 82))):
                    s.put(x, y + d, cc)
        wing(1, up + 7, 0)
        return s.img
    if kind == "hay":
        s = Sprite(32, 22)
        s.part(lambda x, y: 2 <= y <= 21 and 1 <= x <= 30 and (x, y) not in ((1, 2), (30, 2), (1, 21), (30, 21)), lambda x, y: (255, 226, 130) if y < 7 else (236, 194, 96) if (x * 3 + y * 5) % 7 else (206, 156, 70), (120, 80, 44))
        for x in (10, 21):
            for y in range(3, 21):
                s.put(x, y, (200, 90, 84))
        rnd = random.Random(2)
        for _ in range(16):
            s.put(rnd.randrange(2, 30), rnd.choice((1, 2, 20, 21)), (255, 226, 130))
        return s.img
    if kind == "bush":
        s = Sprite(34, 24)
        b, _ = puffs([(8, 9, 7), (17, 7, 7), (26, 9, 7)], F.LEAF, F.LEAF_OUT, seed=6)
        s.box(2, 12, 31, 23, lambda x, y: T.WHITE[0] if y < 15 else T.WHITE[1] if (x // 5) % 2 else T.WHITE[2], T.WHITE_OUT)
        s.img.alpha_composite(b, (0, 0))
        for x, y in ((7, 6), (14, 9), (20, 4), (27, 8)):
            for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
                s.put(x + dx, y + dy, (255, 170, 200))
            s.put(x, y, (255, 226, 120))
        return s.img
    if kind == "log":
        s = Sprite(30, 18)
        s.box(0, 4, 29, 16, lambda x, y: F.BARK[0] if y < 7 else F.BARK[1] if (x * 2 + y * 5) % 9 else F.BARK[2], F.BARK_OUT)
        s.part(lambda x, y: ((x - 26) / 4) ** 2 + ((y - 10) / 6.6) ** 2 <= 1, lambda x, y: F.WOOD[0] if int(math.hypot((x - 26) * 1.6, y - 10)) % 3 else F.WOOD[1], F.BARK_OUT)
        for x in range(3, 22):
            if x % 7 < 5:
                s.put(x, 4, (146, 194, 100)); s.put(x, 5, (112, 164, 86))
        return s.img
    raise KeyError(kind)


HURDLES = ("red", "log", "blue", "hay", "bush", "tall")


def rosette(c):
    rows = ["..yyyyy..", ".yYYYYYy.", "yYlwwwYYy", "yYwwwwwYy", "yYwwwwwYy", "yYYwwwYYy", ".yYYYYYy.", "..yyyyy..", "..ry.yr..", ".rrr.rrr.", ".rr...rr."]
    a, d, r = {"gold": ((255, 210, 84), (196, 134, 36), (228, 84, 96)), "silver": ((222, 230, 244), (138, 150, 180), (96, 142, 230)), "bronze": ((232, 162, 108), (158, 92, 58), (110, 178, 110))}[c]
    return render(check(rows), {"y": d, "Y": a, "l": mix(a, (255, 255, 255), .6), "w": (255, 251, 238), "r": r})


def spade():
    return render(check([".........kk", "........kyk", ".......kyk.", "......kyk..", ".k...kyk...", "ksk.kyk....", "kSskyk.....", "kSSsk......", "kSSSsk.....", ".kSSssk....", "..kkkk....."]), {"k": (74, 52, 70), "y": (224, 168, 100), "s": (150, 164, 190), "S": (214, 224, 240)})


def tag():
    """The ranch's side of the gate says where it goes."""
    return LA.long_gate("THE LONG ACRE")


def all_():
    S = {}
    for k in HEADS:
        S[f"fl_{k}"], S[f"fs_{k}"] = flower(k), flower(k, "sprout")
    S["fl_cut"] = flower("daisy", "cut")
    for k in ("apple", "pear", "plum", "peach", "gold"):
        S[f"fr_{k}"] = fruit(k)
    S["fr_leaf0"], S["fr_leaf1"], S["fr_cone"] = leaf(0), leaf(1), cone()
    S["ac_basket0"], S["ac_basket1"] = basket(False), basket(True)
    S["ac_far"], S["ac_rail"] = far(), rail()
    for k in HURDLES:
        S[f"ac_j_{k}"] = hurdle(k)
    for c in ("gold", "silver", "bronze"):
        S[f"ro_{c}"] = rosette(c)
    S["ac_can"], S["ac_spade"] = LA.watering_can(), spade()
    S["la_out"], S["la_lane"] = tag(), LA.ranch_lane()
    S["ac_orchard"] = orchard()
    return S


ZONE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "game", "zone")
ICONS = ["ac_can", "ac_spade"] + [f"fl_{k}" for k in HEADS] + ["ro_gold", "ro_silver", "ro_bronze", "fr_gold", "fr_apple"]


def main():
    S = all_()
    from world.decor import pack
    sheet, rects = pack(S, 400)
    if "--look" in sys.argv:
        bg = Image.new("RGBA", sheet.size, (150, 198, 100, 255)); bg.alpha_composite(sheet)
        bg.resize((bg.width * 3, bg.height * 3), 0).save(sys.argv[sys.argv.index("--look") + 1])
        return
    e = S["ac_orchard"].edges
    rects["_edges"] = {"ac_orchard": rects.pop("ac_orchard") + list(e)}
    sheet.save(os.path.join(ZONE, "wild", "acre.png"), optimize=True)
    json.dump(rects, open(os.path.join(ZONE, "wild", "acre.json"), "w"), separators=(",", ":"))
    sizes = json.load(open(os.path.join(ZONE, "icons", "sizes.json")))
    for n in ICONS:
        i = S[n].crop(S[n].getbbox())
        i = i.resize((i.width * 4, i.height * 4), 0)
        i.save(os.path.join(ZONE, "icons", f"{n}.png"), optimize=True)
        sizes[n] = [i.width, i.height]
    for k in LA.PLOTS:                                      # a picture of each plot, for the board and the card
        i = render(check(LA.PIC[k][0]), LA.PIC[k][1])
        i = i.crop(i.getbbox()); i = i.resize((i.width * 4, i.height * 4), 0)
        i.save(os.path.join(ZONE, "icons", f"plot_{k}.png"), optimize=True)
        sizes[f"plot_{k}"] = [i.width, i.height]
    json.dump(sizes, open(os.path.join(ZONE, "icons", "sizes.json"), "w"), separators=(",", ":"))
    print(sheet.size, len(rects))


if __name__ == "__main__":
    main()
