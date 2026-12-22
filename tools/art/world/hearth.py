"""The hearth's art: Christmas in the cabin, Alec's present close up, and the evening
round the fire (game/zone/christmas.js and evenings.js). Packed onto a sheet of its own:
game/zone/wild/hearth.png + hearth.json.

    python3 -m world.hearth                 write the sheet
    python3 -m world.hearth --look out.png  everything, big, to look at

Small, for the world:
  xm_tree0, xm_tree1   the little tree in the back room, its lights twinkling by turns
  xm_gifts, xm_gift    the others' presents, and hers
  xm_socks             five stockings and a garland along the mantel
  xm_wreath            on the farmhouse door
  xm_box_b, xm_box_f   an open box, back and front, with a cat's worth of room in it
  xm_globe_s           the snow globe on the mantel, for good
Close up (172 x 222 scenes, drawn at bigscenes' scale, no dark outlines):
  xm_room              the hearth on Christmas morning
  xm_p0..xm_p4         her present: wrapped, bow undone, half torn, only the box, open
  xm_gl_in, xm_gl_out, xm_gl_base   the globe: what's in it, the shine on the glass, the stand
The evening:
  ev_dusk, ev_snow     the green at nightfall, and at Christmas (the fire's light is the game's)
  ev_log, ev_quilt, ev_seat, ev_bucket, ev_pit, ev_fire0..3, ev_ember, ev_pole
  ev_mm0..ev_mm3       a marshmallow: white, warm, golden, extra crispy
"""
import json
import math
import os
import random
import sys

from PIL import Image

from world.bigscenes import Pic, mix, GRASS, LEAF, WOOD, bush, ground, trees
from world.town import Sprite

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
ZONE = os.path.join(ROOT, "game", "zone")
SW, SH = 172, 222

FIR = [(134, 194, 134), (88, 154, 110), (58, 118, 94), (40, 88, 80)]
FIR_OUT = (28, 60, 62)
RED = [(248, 140, 138), (222, 88, 98), (184, 60, 84), (138, 42, 74)]
RED_OUT = (92, 30, 60)
GOLD = [(255, 246, 190), (255, 214, 110), (236, 168, 70), (184, 116, 58)]
CREAM = [(255, 252, 244), (250, 240, 224), (232, 216, 200), (206, 186, 176)]
PINK = [(255, 222, 232), (248, 176, 200), (226, 132, 168), (180, 92, 130)]
BLUE = [(220, 236, 254), (168, 202, 242), (124, 162, 220), (84, 116, 184)]
LILAC = [(236, 224, 252), (206, 188, 238), (166, 144, 212), (126, 104, 178)]
CARD = [(240, 206, 158), (222, 182, 132), (196, 154, 110), (158, 118, 86)]
CARD_OUT = (104, 72, 52)
INK = (59, 29, 58)
SNOW = [(255, 255, 255), (238, 244, 254), (212, 224, 246), (178, 194, 228)]
CLEAR = (0, 0, 0, 0)


def rgba(c, a=255):
    return tuple(c[:3]) + (a,)


def new(w, h):
    return Image.new("RGBA", (w, h), CLEAR)


def rows(rs, pal):
    im = new(max(len(r) for r in rs), len(rs))
    for y, r in enumerate(rs):
        for x, ch in enumerate(r):
            if ch not in ". ":
                im.putpixel((x, y), rgba(pal[ch]))
    return im


def outline(im, ink):
    """A one-pixel line round whatever's painted (in place, on the clear side)."""
    a, w, h = im.copy().load(), im.width, im.height
    for y in range(h):
        for x in range(w):
            if a[x, y][3] == 0 and any(0 <= x + dx < w and 0 <= y + dy < h and a[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                im.putpixel((x, y), rgba(ink))
    return im


# ------------------------------------------------------------------ the little tree
def fir(w, h, tiers, seed=3):
    """A small round-shouldered fir: each tier a skirt of scalloped boughs over the next."""
    im = new(w, h)
    px = im.load()
    cx = (w - 1) / 2
    r = random.Random(seed)
    for i in range(len(tiers) - 1, -1, -1):                    # the bottom skirt first
        top, bot, half = tiers[i]
        for y in range(top, bot + 5):
            for x in range(1, w - 1):
                k = (y - top) / (bot - top)
                hw = 1.4 + (half - 1.4) * min(1, k) ** .82
                d = abs(x - cx)
                if d > hw:
                    continue
                scallop = bot + 1.7 * math.cos(d / half * 2.6 * math.pi) - (d / half) ** 2 * 2.4 + 1
                if y > scallop:
                    continue
                lit = (x - cx) / half * .8 + k * 1.1                         # brighter up and to the left
                t = 0 if lit < .02 else 1 if lit < .72 else 2
                if y > scallop - 1.6:
                    t = min(3, t + 1)
                px[x, y] = rgba(FIR[t])
        for _ in range(int(half * 1.5)):                       # needles: little ticks that follow the slope
            x, y = int(cx + r.uniform(-half, half)), r.randrange(top + 3, bot + 1)
            if 1 < x < w - 2 and px[x, y][3]:
                c = r.choice((0, 2, 3))
                px[x, y] = rgba(FIR[c])
                sx = x + (1 if x > cx else -1)
                if 0 < sx < w and y + 1 < h and px[sx, y + 1][3]:
                    px[sx, y + 1] = rgba(FIR[c])
    return outline(im, FIR_OUT)


STAR = ["....a....", "....a....", "...aab...", "aaaaabbbb", ".aaaabbb.", "..aaabb..", "..aa.bb..", ".aa...bb."]


def small_tree(f):
    im = fir(38, 60, [(8, 22, 9), (17, 34, 13), (28, 48, 17)])
    pot = Sprite(38, 60)
    pot.part(lambda x, y: 12 <= x <= 25 and 51 <= y <= 58 and not (y > 56 and x in (12, 25)), lambda x, y: RED[0] if x < 15 else RED[1] if x < 22 else RED[2], RED_OUT)
    pot.box(11, 50, 26, 53, lambda x, y: CREAM[0] if y == 51 else CREAM[1], (150, 118, 116))
    out = new(38, 60)
    out.alpha_composite(pot.img)
    for x, y in ((18, 49), (19, 49)):
        out.putpixel((x, y), rgba((110, 76, 60)))
    out.alpha_composite(im)
    px = out.load()

    def garland(y0, half, dip):                                # beads, in a swag
        for i in range(-int(half), int(half) + 1):
            x, y = int(19 + i), int(round(y0 + dip * (1 - (i / half) ** 2)))
            if i % 2 == 0 and px[x, y][3]:
                px[x, y] = rgba(CREAM[0] if i % 4 else GOLD[1])
    garland(18, 7, 3); garland(29, 11, 4); garland(41, 15, 5)
    for x, y, C in ((14, 17, PINK), (23, 27, BLUE), (12, 30, GOLD), (17, 36, RED), (27, 38, PINK), (9, 43, BLUE), (22, 46, GOLD), (30, 47, RED), (14, 48, PINK)):
        for dx, dy, t in ((0, 0, 0), (1, 0, 1), (0, 1, 1), (1, 1, 2)):
            if px[x + dx, y + dy][3]:
                px[x + dx, y + dy] = rgba(C[t])
    for i, (x, y) in enumerate(((19, 13), (16, 22), (24, 21), (10, 36), (21, 32), (28, 33), (15, 42), (25, 43), (6, 47), (33, 44), (19, 25))):
        on = i % 2 == f
        px[x, y] = rgba((255, 250, 214) if on else (246, 196, 110))
        if on:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if px[x + dx, y + dy][3]:
                    px[x + dx, y + dy] = rgba(mix(px[x + dx, y + dy][:3], (255, 226, 130), .55))
    st = outline(pad(rows(STAR, {"a": GOLD[0], "b": GOLD[1]})), (170, 104, 52))
    out.alpha_composite(st, (14, 0))
    return out


def pad(im, n=1):
    o = new(im.width + n * 2, im.height + n * 2)
    o.alpha_composite(im, (n, n))
    return o


def gift(w, h, C, ink, R, bow=True):
    """A small wrapped present, seen from the front and a little above."""
    s = Sprite(w, h + 5)
    s.box(0, 5, w - 1, 5 + h - 1, lambda x, y: C[0] if y < 8 else C[1] if x < w - 3 else C[2], ink)
    m = w // 2
    for y in range(6, h + 4):
        s.put(m - 1, y, R[0]); s.put(m, y, R[1])
    if bow:
        b = rows([".aa..aa.", "a.ba.b.a", ".aabbaa.", "...ab..."], {"a": R[1], "b": R[2], ".": R[1]})
        s.img.alpha_composite(b, (m - 4, 2))
    return s.img


def gifts():
    im = new(33, 21)
    im.alpha_composite(gift(13, 11, BLUE, (52, 70, 124), GOLD), (18, 3))
    im.alpha_composite(gift(15, 8, FIR, FIR_OUT, CREAM), (0, 5))
    im.alpha_composite(gift(9, 7, LILAC, (84, 64, 130), PINK), (12, 9))
    return im


def her_gift():
    """Hers: the biggest, cream with pink hearts, and a fat red bow."""
    s = Sprite(20, 21)
    s.box(0, 7, 19, 20, lambda x, y: CREAM[0] if y < 11 else CREAM[1] if x < 16 else CREAM[2], (140, 96, 112))
    for x, y in ((3, 13), (5, 17), (14, 13), (16, 17)):
        for dx, dy in ((0, 0), (1, 0), (0, 1)):
            s.put(x + dx, y + dy, PINK[1] if dx + dy == 0 else PINK[2])
    for y in range(8, 20):
        s.put(9, y, RED[0]); s.put(10, y, RED[1])
    for x in range(1, 19):
        s.put(x, 11, RED[1] if x % 6 else RED[0])
    bow = rows([".aaa....aaa.", "aabba..aabba", "ab.bbacbb.ba", ".aabbccbbaa.", "...abccba...", "..aab..baa.."], {"a": RED[0], "b": RED[1], "c": RED[2], ".": CLEAR})
    s.img.alpha_composite(outline(pad(bow), RED_OUT), (3, 1))
    return s.img


def socks():
    """A garland along the mantel's edge, with five stockings hung from it."""
    im = new(46, 18)
    r = random.Random(4)
    for x in range(46):                                       # the garland, in three swags
        y = int(round(1.4 + 1.8 * abs(math.sin(x / 45 * 3 * math.pi))))
        for dy, t in ((0, 0), (1, 1), (2, 2)):
            im.putpixel((x, y + dy), rgba(FIR[min(3, t + (r.random() < .3))]))
    for i, x in enumerate((4, 11, 19, 26, 34, 41)):
        im.putpixel((x, 3), rgba(((255, 240, 180), RED[1], (255, 240, 180))[i % 3]))
    S = ["ccccc", "ccccc", ".aab.", ".aab.", ".aab.", ".aabb", ".aaab", "..aab"]
    for i, (C, ink) in enumerate(((PINK, (150, 70, 106)), (BLUE, (62, 84, 146)), ([(255, 244, 232), (250, 226, 200), (240, 172, 110)], (170, 110, 80)),
                                  (LILAC, (88, 66, 138)), ([(196, 200, 214), (158, 162, 182), (120, 122, 146)], (76, 74, 100)))):
        o = outline(pad(rows(S, {"a": C[1], "b": C[2], "c": CREAM[0]})), ink)
        im.alpha_composite(o, (1 + i * 9, 4 + (i % 2)))
    return im


def wreath():
    im = new(13, 14)
    for y in range(13):
        for x in range(13):
            d = math.hypot(x - 6, y - 6)
            if 3 <= d <= 5.6:
                im.putpixel((x, y), rgba(FIR[0 if (x + y * 2) % 5 == 0 else 1 if x + y < 11 else 2]))
    outline(im, FIR_OUT)
    for x, y in ((3, 3), (9, 4), (2, 8), (10, 8)):
        im.putpixel((x, y), rgba(RED[1]))
    im.alpha_composite(rows(["aa.aa", ".aba.", "aa.aa", "a...a"], {"a": RED[1], "b": RED[0]}), (4, 9))
    return im


def open_box():
    """Back and front of an open box, so somebody can sit in it."""
    b, f = Sprite(26, 18), Sprite(26, 18)
    b.box(3, 2, 22, 9, lambda x, y: (150, 108, 80), CARD_OUT)
    for x0, d in ((0, 1), (21, -1)):                           # the flaps, folded out
        f.part(lambda x, y, x0=x0: x0 <= x <= x0 + 4 and 7 <= y <= 9, lambda x, y: CARD[0], CARD_OUT)
    f.box(2, 8, 23, 17, lambda x, y: CARD[0] if y < 10 else CARD[1] if x < 19 else CARD[2], CARD_OUT)
    for x, y, c in ((5, 9, RED[1]), (6, 9, RED[0]), (6, 10, RED[1]), (18, 9, CREAM[0]), (19, 9, CREAM[0]), (19, 10, PINK[1])):  # a scrap of ribbon, a scrap of paper
        f.put(x, y, c)
    for x, y in ((11, 12), (14, 12), (12, 13), (13, 13), (11, 11), (14, 11)):
        f.put(x, y, CARD[2])
    return b.img, f.img


def globe_small():
    im = new(11, 14)
    for y in range(11):
        for x in range(11):
            d = math.hypot(x - 5, y - 5)
            if d <= 4.4:
                im.putpixel((x, y), rgba((150, 186, 232) if y < 7 else SNOW[1]))
    outline(im, (86, 92, 140))
    for x, y, c in ((3, 6, (246, 170, 200)), (4, 6, (250, 200, 220)), (3, 5, (252, 214, 228)), (3, 7, (120, 80, 70)), (6, 7, CREAM[1]), (7, 7, CREAM[1]), (6, 6, BLUE[2]), (7, 6, BLUE[2]), (7, 5, SNOW[0]), (6, 5, SNOW[0]),
                    (3, 2, SNOW[0]), (2, 3, SNOW[0]), (7, 3, SNOW[0]), (5, 4, SNOW[0])):
        im.putpixel((x, y), rgba(c))
    for y, x0, x1, c in ((11, 2, 8, WOOD[0]), (12, 1, 9, WOOD[1]), (13, 1, 9, WOOD[3])):
        for x in range(x0, x1 + 1):
            im.putpixel((x, y), rgba(c))
    return im


# ------------------------------------------------------------------ the hearth, close up
def heart(p, x, y, c, d=None):
    for dx, dy in ((0, 0), (2, 0), (0, 1), (1, 1), (2, 1), (1, 2)):
        p.dot(x + dx, y + dy, d if d and dx == 2 else c)


def room():
    p = Pic(SW, SH, (240, 222, 208))
    for y in range(0, 100):                                               # the wallpaper: soft stripes, sprigs
        for x in range(SW):
            k = x % 22
            p.dot(x, y, (248, 230, 216) if k < 11 else (242, 220, 206))
    for j, y in enumerate(range(6, 98, 18)):
        for x in range(5 + (j % 2) * 11, SW, 22):
            for dx, dy, c in ((0, 0, (238, 164, 178)), (-1, 1, (244, 186, 196)), (1, 1, (244, 186, 196)), (0, 2, (238, 164, 178)), (0, 1, (255, 236, 200)), (0, 4, (164, 196, 150)), (1, 5, (164, 196, 150))):
                p.dot(x + dx, y + dy, c)
    for y in range(100, 136):                                             # the wainscot
        for x in range(SW):
            p.dot(x, y, (120, 158, 128) if y > 133 else (218, 234, 208) if y < 103 else (150, 186, 154) if x % 9 == 0 else (190, 214, 184) if x % 9 == 1 else (174, 204, 172))
    # the chimney breast: round stones
    ST = [(236, 224, 218), (214, 200, 200), (192, 176, 182), (160, 144, 158)]
    r = random.Random(12)
    for y in range(0, 138):
        row = y // 9
        off = (row * 7) % 17
        for x in range(10, 118):
            k = (x + off) % 17
            t = (row * 5 + (x + off) // 17 * 3) % 3
            p.dot(x, y, ST[3] if y % 9 == 8 or k == 16 else ST[0] if y % 9 == 0 or k == 0 else ST[1] if t else ST[2])
    for y in range(0, 138):
        p.dot(9, y, (150, 134, 150)); p.dot(118, y, (150, 134, 150))
    # the firebox
    for y in range(78, 134):
        for x in range(34, 95):
            if y >= 92 or ((x - 64) / 30) ** 2 + ((y - 92) / 14) ** 2 <= 1:
                e = y < 134 and (x < 37 or x > 91 or (y < 92 and ((x - 64) / 27) ** 2 + ((y - 92) / 11.5) ** 2 > 1))
                p.dot(x, y, (122, 100, 112) if e else mix((58, 38, 48), (96, 58, 54), max(0, (y - 88) / 46)))
    for lx, ly, w in ((44, 126, 40), (50, 121, 30)):                       # the logs
        p.rect(lx, ly, lx + w, ly + 6, (118, 76, 62)); p.rect(lx, ly, lx + w, ly + 2, (164, 110, 82)); p.rect(lx, ly + 5, lx + w, ly + 6, (84, 54, 52))
        p.ell(lx + 1, ly + 2.5, 2.4, 2.8, (232, 192, 142)); p.dot(lx + 1, ly + 3, (188, 138, 98))
    # the hearthstone
    p.rect(2, 134, 126, 143, ST[1]); p.rect(2, 134, 126, 136, ST[0]); p.rect(2, 142, 126, 144, ST[3])
    for x in range(20, 126, 26):
        p.rect(x, 136, x + 1, 142, ST[2])
    # the mantel, its garland and the stockings
    p.rect(4, 38, 124, 46, WOOD[1]); p.rect(4, 38, 124, 40, WOOD[0]); p.rect(6, 45, 122, 48, WOOD[2]); p.rect(4, 44, 124, 45, WOOD[2])
    for x, h in ((14, 13), (21, 9), (108, 13), (115, 9)):                   # candles
        p.rect(x, 38 - h, x + 4, 38, (255, 250, 238)); p.rect(x + 3, 38 - h, x + 4, 38, (232, 216, 204))
        p.ell(x + 1.5, 35 - h, 1.3, 2.4, (255, 214, 120)); p.dot(x + 1, 36 - h, (255, 250, 214)); p.dot(x + 2, 36 - h, (255, 250, 214))
    p.rect(52, 20, 76, 38, WOOD[2]); p.rect(54, 22, 74, 36, (206, 232, 240))    # a picture: the pups and the cat
    p.rect(54, 31, 74, 36, (164, 204, 140))
    for x, c, d in ((56, (150, 148, 168), (240, 236, 240)), (62, (250, 214, 130), (255, 244, 220)), (68, (250, 246, 240), (244, 196, 150))):
        p.rect(x, 27, x + 5, 33, c); p.rect(x + 1, 29, x + 4, 33, d); p.dot(x + 1, 30, INK); p.dot(x + 3, 30, INK)
    for x in range(5, 124):                                                 # the garland
        y = 44 + 5.5 * abs(math.sin((x - 5) / 118 * 4 * math.pi)) ** .8
        if x % 3 == 0:
            for _ in range(4):
                a = r.uniform(0, 6.28); L = r.uniform(2, 4.6); c = FIR[r.choice((0, 1, 1, 2))]
                for i in range(int(L)):
                    p.dot(x + math.cos(a) * i, y + math.sin(a) * i, c)
        p.dot(x, y, FIR[2]); p.dot(x, y + 1, FIR[1])
    for i, x in enumerate(range(12, 122, 9)):
        y = 45 + 5.5 * abs(math.sin((x - 5) / 118 * 4 * math.pi)) ** .8
        c = ((255, 240, 176), RED[1], (255, 240, 176), GOLD[1])[i % 4]
        p.ell(x, y, 1.3, 1.3, c); p.dot(x, y - 1, (255, 252, 230))
    for i, (C, tag) in enumerate(((PINK, 0), (BLUE, 1), ([(255, 246, 236), (250, 230, 208), (240, 180, 122), (206, 140, 96)], 2), (LILAC, 3), ([(206, 210, 224), (170, 174, 196), (132, 134, 160), (96, 94, 124)], 4))):
        sock(p, 14 + i * 22, 50 + (i % 2) * 2, C, tag)
    floorboards(p, 136)
    p.rect(2, 134, 126, 143, ST[1]); p.rect(2, 134, 126, 136, ST[0]); p.rect(2, 141, 126, 144, ST[3])
    for x in range(20, 126, 26):
        p.rect(x, 136, x + 1, 141, ST[2])
    big_tree(p)
    p.ell(84, 192, 82, 27, (178, 72, 92)); p.ell(84, 191, 82, 26, (214, 96, 110)); p.ell(84, 191, 77, 23.5, CREAM[1]); p.ell(84, 191, 73, 21.6, (222, 106, 118))   # the rug
    p.ell(84, 191, 56, 15.6, CREAM[2]); p.ell(84, 191, 53, 14.4, (240, 170, 170)); p.ell(84, 191, 36, 9, (248, 206, 198))
    for i in range(40):
        a = i / 40 * 2 * math.pi
        p.dot(84 + 65 * math.cos(a), 191 + 18.6 * math.sin(a), CREAM[0]); p.dot(85 + 65 * math.cos(a), 191 + 18.6 * math.sin(a), CREAM[0])
    return p.im


def sock(p, x, y, C, who):
    for j in range(24):                                                     # the leg, then the foot, turned to the right
        if j < 14:
            x0, x1 = 0, 8
        else:
            k = j - 14
            x0, x1 = (0 if k < 7 else 1 if k < 8 else 2), (8 + min(5, k * 1.6) if k < 7 else 12)
        for i in range(int(x0), int(x1) + 1):
            t = 0 if i < x0 + 2 else 2 if i > x1 - 2 or j > 21 else 1
            p.dot(x + i, y + j, C[t])
    p.rect(x - 1, y - 1, x + 10, y + 5, CREAM[0]); p.rect(x - 1, y + 4, x + 10, y + 5, CREAM[2])
    for i in range(0, 11, 3):
        p.dot(x + i, y + 1, CREAM[2])
    p.rect(x + 1, y + 20, x + 4, y + 23, C[2])
    hx, hy = x + 3, y + 8
    if who < 3:                                                             # a paw for the pets, a heart for the two of them
        for dx, dy in ((0, 0), (2, 0), (1, 2), (0, 3), (1, 3), (2, 3)):
            p.dot(hx + dx, hy + dy, CREAM[0] if who < 2 else (226, 150, 100))
    else:
        heart(p, hx, hy, CREAM[0])


def floorboards(p, y0):
    for y in range(y0, p.h):
        for x in range(p.w):
            k = (y - y0) % 12
            j = (x + (y - y0) // 12 * 37) % 58
            p.dot(x, y, (166, 114, 88) if k == 11 or j == 0 else (214, 160, 118) if k == 0 else (200, 146, 108))
    r = random.Random(4)
    for _ in range(40):
        x, y = r.randrange(p.w), r.randrange(y0 + 2, p.h)
        for i in range(r.randrange(3, 9)):
            p.dot(x + i, y, (190, 136, 102))


def big_tree(p):
    """The tree, close up, half off the right of the picture."""
    cx = 150
    r = random.Random(9)
    p.shade(cx, 176, 34, 7, (110, 70, 66), .35)
    p.rect(138, 158, 163, 176, RED[1]); p.rect(138, 158, 143, 176, RED[0]); p.rect(157, 158, 163, 176, RED[2]); p.rect(136, 154, 165, 160, CREAM[0]); p.rect(136, 158, 165, 160, CREAM[2])
    tiers = [(14, 48, 20), (34, 80, 28), (60, 116, 36), (92, 156, 44)]
    for i in range(3, -1, -1):
        top, bot, half = tiers[i]
        for y in range(top, bot + 6):
            for x in range(cx - half - 2, min(SW, cx + half + 3)):
                k = (y - top) / (bot - top); d = abs(x - cx)
                hw = 2 + (half - 2) * min(1, k) ** .85
                if d > hw:
                    continue
                sc = bot + 3 * math.cos(d / half * 3.4 * math.pi) - (d / half) ** 2 * 6 + 2
                if y > sc:
                    continue
                lit = (x - cx) / half * .85 + k * 1.05
                t = 0 if lit < -.12 else 1 if lit < .62 else 2
                if y > sc - 3:
                    t = min(3, t + 1)
                p.dot(x, y, FIR[t])
        for _ in range(int(half * 5)):
            x, y = cx + r.uniform(-half, half), r.randrange(top + 4, bot + 2)
            if p.get(x, y) in FIR and 0 <= x < SW:
                c = FIR[r.choice((0, 1, 2, 2, 3))]; s = 1 if x > cx else -1
                for j in range(r.randrange(2, 5)):
                    if p.get(x + s * j, y + j * .7) in FIR:
                        p.dot(x + s * j, y + j * .7, c)
    for y0, half, dip in ((38, 13, 5), (66, 21, 7), (100, 28, 9), (138, 36, 11)):    # strings of beads
        for i in range(-half, half + 1):
            if i % 3 == 0:
                y = y0 + dip * (1 - (i / half) ** 2)
                if 0 <= cx + i < SW - 1:
                    p.dot(cx + i, y, CREAM[0]); p.dot(cx + i + 1, y, GOLD[1])
    for x, y, C in ((141, 47, PINK), (158, 56, BLUE), (130, 74, GOLD), (150, 82, RED), (166, 90, LILAC), (122, 108, BLUE), (141, 116, PINK), (162, 122, GOLD), (114, 146, RED), (133, 152, LILAC), (154, 154, BLUE)):
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                d = dx * dx + dy * dy
                if d <= 15 and 0 <= x + dx < SW:
                    v = dx * .6 + dy * .8
                    p.dot(x + dx, y + dy, C[0] if v < -1.6 else C[1] if v < 1.4 else C[2] if v < 3 else C[3])
        p.dot(x - 1, y - 2, (255, 255, 255)); p.dot(x - 2, y - 1, (255, 255, 255)); p.dot(x, y - 5, GOLD[2]); p.dot(x, y - 4, GOLD[1])
    for dy, row in enumerate(["......a......", "......a......", ".....aab.....", ".....aab.....", "aaaaaaabbbbbb", ".aaaaaaabbbb.", "...aaaaabb...", "...aaaabbb...", "..aaaa.bbbb..", "..aa.....bb..", ".a.........b."]):
        for dx, ch in enumerate(row):
            if ch != ".":
                p.dot(cx - 6 + dx, 5 + dy, GOLD[0] if ch == "a" else GOLD[1])


# ------------------------------------------------------------------ her present, being opened
PW, PH = 84, 74
BX0, BX1, LIDT, LIDF, BOT = 12, 71, 26, 35, 72                                  # the box: its sides, the lid's top and front edges, the floor


def paper(x, y, top):
    """Cream paper with little pink hearts all over."""
    c = CREAM[0] if top or x < BX0 + 4 else CREAM[1] if x < BX1 - 6 else CREAM[2]
    k = (y // 11) % 2
    u, v = (x + k * 7) % 14, y % 11
    if (u, v) in ((3, 3), (5, 3), (3, 4), (4, 4), (5, 4), (4, 5)):
        return PINK[1] if u < 5 else PINK[2]
    return c


def box_at(p, cover, lid=True):
    """The box; cover(x, y) says whether there's still paper there."""
    def side(x, y, top):
        if cover(x, y):
            return paper(x, y, top)
        return CARD[0] if top or x < BX0 + 3 else CARD[1] if x < BX1 - 6 else CARD[2]
    if lid:
        for y in range(LIDT, LIDF):                                              # the top, narrower at the back
            k = (LIDF - 1 - y) / (LIDF - LIDT)
            for x in range(int(BX0 - 1 + k * 5), int(BX1 + 2 - k * 5)):
                p[x, y] = rgba(side(x, y, True))
        for y in range(LIDF, LIDF + 9):
            for x in range(BX0 - 2, BX1 + 3):
                c = side(x, y, False)
                p[x, y] = rgba(mix(c, (150, 96, 100), .3) if y == LIDF + 8 else c)
    for y in range(LIDF + 9 if lid else LIDF, BOT):
        for x in range(BX0, BX1 + 1):
            c = side(x, y, False)
            p[x, y] = rgba(mix(c, (140, 90, 104), .28) if lid and y < LIDF + 11 else mix(c, (140, 90, 104), .2) if y > BOT - 3 else c)
    if not lid:
        for y in range(LIDT + 1, LIDF):                                          # looking down into it
            k = (LIDF - 1 - y) / (LIDF - LIDT)
            for x in range(int(BX0 + k * 5), int(BX1 + 1 - k * 5)):
                e = y < LIDT + 3 or x < BX0 + k * 5 + 2 or x > BX1 - k * 5 - 2
                p[x, y] = rgba(CARD[1] if e else (128, 88, 72))


def ribbon(p, bow):
    for y in range(LIDT, BOT):
        for i in range(-5, 6):
            x = 41 + i
            p[x, y] = rgba(RED[0] if i < -2 else RED[1] if i < 3 else RED[2])
    for y in range(LIDF, LIDF + 9):
        p[36, y] = rgba(RED[1]); p[46, y] = rgba(RED[3])
    for x in range(BX0, BX1 + 1):
        if abs(x - 41) > 5:
            for dy in range(8):
                y = LIDF + 18 + dy
                p[x, y] = rgba(RED[0] if dy < 2 else RED[1] if dy < 6 else RED[2])
    if not bow:
        return
    loops(p)


def loops(p):
    for s in (-1, 1):                                                              # two fat loops, two tails
        for y in range(6, 32):
            for x in range(0, PW):
                dx, dy = (x - 41) * s, y - 20
                if dx < 0:
                    continue
                u, v = (dx - 14) / 13.5, (dy + 2 - dx * .06) / 9.4
                if u * u + v * v <= 1:
                    hole = ((dx - 16) / 7) ** 2 + ((dy + 1) / 4.2) ** 2 <= 1
                    p[x, y] = rgba(RED[3] if hole else RED[0] if v < -.42 else RED[2] if v > .5 or u > .86 else RED[1])
        for y in range(24, 45):
            k = (y - 24) / 20
            c = 41 + s * (4 + k * 17 - math.sin(k * math.pi) * 2.5)
            for x in range(int(c - 4), int(c + 5)):
                if 0 <= x < PW and not (k > .84 and abs(x - c) < (k - .84) * 26):
                    u = (x - c) * s
                    p[x, y] = rgba(RED[2] if u < -2 else RED[0] if u > 2 else RED[1])
    for y in range(13, 28):
        for x in range(35, 48):
            if ((x - 41) / 6.4) ** 2 + ((y - 20) / 7.2) ** 2 <= 1:
                p[x, y] = rgba(RED[0] if y < 17 else RED[1] if y < 24 else RED[2])


def shred(p, x, y, n, C, seed):
    """A scrap of crumpled paper, about n wide: a few folds, lit from the left."""
    r = random.Random(seed)
    h = max(5, n // 3 + 1)
    top = [0] * (n + 1)
    a, b, c = r.uniform(.2, .34), r.uniform(.36, .5), r.uniform(.62, .8)                # where it peaks and dips
    for i in range(n + 1):
        u = i / n
        k = u / a if u < a else 1 - (u - a) / (b - a) * .45 if u < b else .55 + (u - b) / (c - b) * .3 if u < c else (1 - u) / (1 - c) * .85
        top[i] = int(round(k * (h - 1)))
    for i in range(n + 1):
        u = i / n
        lit = u < a or b < u < c
        for j in range(top[i] + 1):
            xx, yy = x + i, y - j
            if 0 <= xx < PW and 0 <= yy < PH:
                t = 0 if lit and j > 0 else 1 if j > 0 else 2
                p[xx, yy] = rgba(C[t] if (i + j * 2) % 7 or C is not CREAM else PINK[1])


def present(n):
    im = new(PW, PH)
    p = im.load()
    tear = lambda x: 47 + math.sin(x * 1.1) * 2.6 + math.sin(x * .43) * 3.4
    if n == 0:
        box_at(p, lambda x, y: True); ribbon(p, True)
        tag = Sprite(PW, PH)                                                       # a tag, on a string
        tag.part(lambda x, y: 57 <= x <= 72 and 37 <= y <= 46 and not (x < 59 and y in (37, 46)), lambda x, y: CREAM[0], (190, 150, 120))
        im.alpha_composite(tag.img)
        for i in range(8):
            p[50 + i, 30 + i] = rgba((206, 164, 120))
        for x, y in ((62, 40), (64, 40), (62, 41), (63, 41), (64, 41), (63, 42)):
            p[x, y] = rgba(RED[1])
        for x in range(66, 70):
            p[x, 41] = rgba((170, 130, 130))
    elif n == 1:
        box_at(p, lambda x, y: True)
        for s in (-1, 1):                                                          # the ribbon, slipped off: a loose curl either side
            for i in range(120):
                u = i / 119
                x, y = 41 + s * (12 + u * 26), BOT - 2 - 7 * abs(math.sin(u * 1.5 * math.pi)) * (1 - u * .35)
                for j in range(5):
                    xx, yy = int(round(x)), int(round(y)) + j - 3
                    if 0 <= xx < PW and yy < PH:
                        back = .34 < u < .67
                        p[xx, yy] = rgba((RED[2] if j < 4 else RED[3]) if back else RED[0] if j < 1 else RED[1] if j < 4 else RED[2])
    elif n == 2:
        box_at(p, lambda x, y: x < tear(y) - 8 + (6 if y < LIDF else 0))
        for y in range(LIDT, BOT):                                                 # the torn edge, curling back
            x = int(tear(y) - 8 + (6 if y < LIDF else 0))
            for j in range(4):
                if BX0 <= x + j <= BX1:
                    p[x + j, y] = rgba((255, 255, 255) if j < 3 else (196, 152, 112))
        shred(p, 66, BOT, 13, [PINK[0], PINK[1], PINK[2]], 5); shred(p, 56, BOT + 1, 18, CREAM, 2)
    elif n == 3:
        box_at(p, lambda x, y: False)
        shred(p, 1, BOT, 19, CREAM, 3); shred(p, 69, BOT - 1, 13, [PINK[0], PINK[1], PINK[2]], 5); shred(p, 58, BOT + 1, 18, CREAM, 2)
        for y in range(LIDT, LIDF + 9):                                             # tape
            for x in range(38, 45):
                p[x, y] = rgba((250, 232, 196) if x < 44 else (226, 200, 160))
        for x, y in ((52, 52), (57, 52), (53, 54), (54, 55), (55, 55), (56, 54)):     # somebody's drawn a face on it
            p[x, y] = rgba(CARD[3])
    else:
        box_at(p, lambda x, y: False, lid=False)
        shred(p, 1, BOT, 19, CREAM, 3); shred(p, 60, BOT + 1, 20, CREAM, 2)
        for x, y in ((52, 52), (57, 52), (53, 54), (54, 55), (55, 55), (56, 54)):
            p[x, y] = rgba(CARD[3])
    ink = {0: (150, 92, 112), 1: (150, 92, 112), 2: (140, 92, 90), 3: (130, 88, 72), 4: (130, 88, 72)}[n]
    return outline(im, ink)


# ------------------------------------------------------------------ the snow globe
GR = 35                                                                        # the glass


def globe():
    """What's in it, the shine on the glass, and the stand: three layers, the snow goes between."""
    D = GR * 2 + 3
    c = D // 2
    inn = Pic(D, D, (0, 0, 0))
    inn.bands(0, 46, [(74, 78, 146), (92, 98, 168), (120, 124, 190), (154, 150, 206), (196, 178, 216), (232, 204, 220)])
    r = random.Random(5)
    for _ in range(18):
        x, y = r.randrange(6, D - 6), r.randrange(4, 28)
        inn.dot(x, y, (255, 250, 226))
    trees(inn, 48, 3, [(134, 140, 188), (116, 122, 174), (100, 106, 158)], 10)
    for x in range(D):                                                          # the snowy ground: a hill, and a nearer one
        for y in range(D):
            a = 47 - 5 * math.sin((x + 6) / D * math.pi)
            b = 58 - 3 * math.cos((x - 8) / D * 2 * math.pi)
            if y > b:
                inn.dot(x, y, SNOW[0] if y < b + 2 else SNOW[1])
            elif y > a:
                inn.dot(x, y, SNOW[1] if y < a + 2 else SNOW[2])
    # the farmhouse, with snow on its blue roof
    hx, hy = 41, 32
    for y in range(9, 21):
        for x in range(0, 22):
            inn.dot(hx + x, hy + y, (255, 246, 228) if x < 18 else (232, 216, 206))
    for y in range(0, 10):
        for x in range(-2 + max(0, 5 - y) // 2, 24 - max(0, 5 - y) // 2):
            inn.dot(hx + x, hy + y, SNOW[0] if y < 5 + (x * 7 % 5 > 2) else (110, 146, 214) if (x + y) % 4 else (88, 120, 192))
    for wx in (2, 14):
        for y in range(12, 17):
            for x in range(5):
                inn.dot(hx + wx + x, hy + y, (255, 214, 120) if x != 2 else (170, 116, 90))
    for y in range(12, 21):
        for x in range(9, 13):
            inn.dot(hx + x, hy + y, (124, 164, 138) if x < 12 else (98, 136, 116))
    inn.rect(hx + 16, hy - 5, hx + 20, hy + 2, (190, 172, 180)); inn.rect(hx + 15, hy - 6, hx + 21, hy - 4, SNOW[0])
    inn.balls([(hx + 20, hy - 10, 2.6), (hx + 23, hy - 14, 3.2)], [(255, 255, 255), (244, 240, 250), (224, 220, 240), (210, 206, 232)])
    # the Everbloom, in flower
    for y in range(38, 60):
        w = 2 + (y > 55) * 1.5
        for x in range(int(24 - w), int(24 + w) + 1):
            inn.dot(x, y, (150, 104, 88) if x < 24 else (118, 78, 78))
    BL = [(255, 238, 246), (252, 206, 226), (240, 166, 200), (212, 128, 176)]
    inn.balls([(15, 34, 7.5), (33, 33, 7), (24, 26, 9.5), (19, 38, 6), (30, 39, 5.6), (11, 40, 4.4)], BL, .95)
    for x, y in ((14, 41), (24, 42), (33, 41)):
        inn.dot(x, y, (150, 104, 88)); inn.rect(x - 1, y + 1, x + 2, y + 4, (255, 224, 130)); inn.dot(x, y + 2, (255, 252, 220))
    # the two of them, hand in hand, and the pets
    HER = ["..bb..", ".bbbb.", "bbaabb", "bbaabb", "b.pp.b", "..pp.a", ".pppp.", "..aa..", "..aa.."]
    HIM = [".bbb..", ".bbbb.", ".baab.", "..aa..", ".jjjj.", "ajggj.", ".jggj.", ".nnnn.", ".n..n.", ".n..n."]
    for rs, x0, y0 in ((HER, 33, 52), (HIM, 39, 51)):
        for y, row in enumerate(rs):
            for x, ch in enumerate(row):
                if ch != ".":
                    inn.dot(x0 + x, y0 + y, {"b": (126, 80, 62) if rs is HER else (96, 66, 56), "a": (252, 222, 200), "p": (118, 52, 98), "j": (72, 62, 78), "g": (170, 174, 190), "n": (72, 92, 144)}[ch])
    PUP = ["f.b.f", "fffff", "fkfkf", ".www.", ".www."]
    for f, w, b, x0, y0 in (((138, 136, 158), (246, 242, 244), (244, 120, 160), 25, 59), ((246, 206, 116), (255, 244, 218), (110, 160, 232), 48, 59)):
        for y, row in enumerate(PUP):
            for x, ch in enumerate(row):
                if ch != ".":
                    inn.dot(x0 + x, y0 + y, {"f": f, "w": w, "b": b, "k": INK}[ch])
    CAT = ["w..w.", "wwowo", "wkwkw", ".www.", "wwwwo"]
    for y, row in enumerate(CAT):                                               # Queso, on the roof, of course
        for x, ch in enumerate(row):
            if ch != ".":
                inn.dot(47 + x, 27 + y, {"w": (255, 252, 246), "o": (244, 176, 110), "k": INK}[ch])
    a = inn.im
    px = a.load()
    for y in range(D):
        for x in range(D):
            d = math.hypot(x - c, y - c)
            if d > GR - .4:
                px[x, y] = CLEAR
            elif d > GR - 3:                                                      # the glass's edge, thicker to look through
                px[x, y] = rgba(mix(px[x, y][:3], (120, 130, 190), .42 if d > GR - 1.5 else .22))
    out = new(D, D)
    o = out.load()
    for y in range(D):
        for x in range(D):
            d = math.hypot(x - c, y - c)
            if d <= GR - 3.5 and d >= GR - 8 and -2.75 < math.atan2(y - c, x - c) < -1.95:      # the shine: a crescent up at the left
                o[x, y] = rgba((255, 255, 255), 176)
            elif d <= GR - 4 and d >= GR - 7 and -1.82 < math.atan2(y - c, x - c) < -1.7:
                o[x, y] = rgba((255, 255, 255), 150)
            elif d <= GR - 3 and d >= GR - 5 and .5 < math.atan2(y - c, x - c) < 1.1:
                o[x, y] = rgba((255, 255, 255), 80)
            elif GR - .6 < d <= GR + .55:
                o[x, y] = rgba((92, 96, 154))
    st = Sprite(62, 24)
    st.part(lambda x, y: abs(x - 30.5) <= 23 + y * .8 and y <= 6, lambda x, y: WOOD[0] if y < 3 else WOOD[1], (110, 72, 62))
    st.part(lambda x, y: abs(x - 30.5) <= 28 + (y > 17) * 2 and 5 <= y <= 23, lambda x, y: WOOD[0] if y < 8 else WOOD[1] if y < 17 else WOOD[2], (110, 72, 62))
    st.part(lambda x, y: 14 <= x <= 47 and 9 <= y <= 18, lambda x, y: GOLD[0] if y < 12 else GOLD[1], GOLD[3])
    F = {"H": ["1.1", "1.1", "111", "1.1", "1.1"], "O": ["111", "1.1", "1.1", "1.1", "111"], "M": ["1...1", "11.11", "1.1.1", "1...1", "1...1"], "E": ["111", "1..", "11.", "1..", "111"]}
    x = 21
    for ch in "HOME":
        for dy, row in enumerate(F[ch]):
            for dx, v in enumerate(row):
                if v == "1":
                    st.put(x + dx, 11 + dy + 0, (140, 84, 60))
        x += len(F[ch][0]) + 2
    return a, out, st.img


# ------------------------------------------------------------------ the evening
def dusk(snow=False):
    """The green at nightfall, the woods round it. The fire's own light is laid on in the game.
    At Christmas it's under snow, trodden down round the fire and melted back to earth beside it."""
    p = Pic(SW, SH)
    p.bands(0, 96, [(70, 72, 142), (82, 82, 156), (98, 94, 170), (120, 108, 182), (150, 124, 190), (190, 146, 192), (226, 170, 188)])
    r = random.Random(21)
    for i in range(70):
        x, y = r.randrange(SW), int(r.random() ** 1.3 * 78)
        c = (255, 250, 230) if i % 3 else (214, 218, 255)
        p.dot(x, y, c)
        if i % 11 == 0:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                p.dot(x + dx, y + dy, mix(p.get(x + dx, y + dy), c, .45))
    p.ell(26, 22, 8, 8, (255, 246, 218)); p.ell(29.5, 19.5, 7, 7, (86, 84, 158))
    FAR_WOOD, NEAR_WOOD = [(112, 112, 176), (98, 100, 164), (86, 90, 152)], [(86, 112, 142), (72, 98, 130), (62, 86, 120)]
    if snow:                                                                         # snow lying along the tops of the woods
        NEAR_WOOD = [(214, 222, 248), (134, 150, 196), (92, 112, 160)]
    trees(p, 92, 8, FAR_WOOD, 20)
    trees(p, 99, 15, NEAR_WOOD, 15)
    G = [(150, 190, 118), (128, 172, 106), (110, 154, 98), (88, 130, 92)]
    if snow:
        G = [(236, 240, 254), (216, 224, 248), (196, 206, 238), (170, 182, 222)]
    ground(p, 97, G, seed=6, tuft=not snow, flowers=None if snow else [(255, 236, 242), (255, 226, 160), (220, 206, 250)])
    if snow:
        r = random.Random(44)
        for _ in range(60):                                                         # a glint here and there
            p.dot(r.randrange(SW), r.randrange(104, SH), (255, 255, 255))
        for x0, y0, dx, n in ((18, 206, 6, 7), (150, 128, -5, 5), (64, 216, 7, 5)):  # who's been across it already: little paws
            for i in range(n):
                x, y = x0 + i * dx, y0 - i * 3 + (i % 2) * 3
                for ax, ay in ((0, 0), (1, 0), (-1, -1), (2, -1)):
                    p.dot(x + ax, y + ay, G[3])
    r = random.Random(33)
    for y in range(128, 212):                                                      # trodden earth round the fire
        for x in range(SW):
            a = math.atan2((y - 170) / 27, (x - 86) / 47)
            d = math.hypot((x - 86) / 47, (y - 170) / 27) + .035 * math.sin(a * 7) + .025 * math.sin(a * 13 + 1) + r.uniform(-.012, .012)
            if d < 1:
                p.dot(x, y, (184, 176, 208) if snow and d > .955 else (206, 196, 206) if snow and d > .87 else (194, 170, 118) if d > .955 else (208, 176, 130) if d > .87 else (222, 190, 144) if r.random() > .025 else (202, 166, 122))
    for _ in range(0 if snow else 26):                                              # tufts along its edge
        a = r.uniform(0, 2 * math.pi)
        x, y = 86 + 47.5 * math.cos(a), 170 + 27.5 * math.sin(a)
        for dx, h in ((-1, 2), (0, 4), (1, 3)):
            for k in range(h):
                p.dot(x + dx, y - k, G[2] if k < h - 1 else G[0])
    return p.im


def log_seat():
    s = Sprite(74, 17)
    s.box(3, 2, 70, 14, lambda x, y: WOOD[0] if y < 5 else WOOD[1] if y < 10 else WOOD[2], (98, 62, 60))
    for x0, y, n in ((10, 7, 9), (26, 11, 12), (44, 6, 10), (56, 9, 9), (18, 4, 6)):
        for i in range(n):
            s.put(x0 + i, y, WOOD[2] if y < 10 else WOOD[3])
    for x0 in (0, 66):
        s.part(lambda x, y, x0=x0: ((x - x0 - 3.5) / 4) ** 2 + ((y - 8) / 7) ** 2 <= 1, lambda x, y: (240, 206, 158), (98, 62, 60))
        for x, y in ((x0 + 3, 6), (x0 + 4, 6), (x0 + 2, 8), (x0 + 5, 8), (x0 + 3, 10), (x0 + 4, 10), (x0 + 3, 8)):
            s.put(x, y, (206, 160, 114))
    return s.img


def quilt():
    """Her pink blanket, over two pairs of knees, with their toes sticking out."""
    s = Sprite(46, 24)
    for x0, c, d in ((8, (118, 154, 92), (84, 116, 72)), (15, (118, 154, 92), (84, 116, 72)), (26, (104, 76, 72), (74, 52, 56)), (34, (104, 76, 72), (74, 52, 56))):
        s.box(x0, 17, x0 + 4, 22, lambda x, y, c=c: c, d)
    def top(x):
        return 4 - 3.4 * max(0, math.cos((x - 11.5) / 11.5 * math.pi / 2)) if x < 23 else 4 - 3.4 * max(0, math.cos((x - 34) / 11.5 * math.pi / 2))

    def hem(x):
        return 17.6 + .9 * math.sin(x * .62) - (3 if x in (0, 45) else 1 if x in (1, 44) else 0)
    s.part(lambda x, y: 0 <= x <= 45 and top(x) <= y <= hem(x),
           lambda x, y: PINK[0] if y < top(x) + 2.4 else mix(PINK[1] if ((x + 1) // 6 + (y - int(top(x))) // 5) % 2 else (252, 204, 220), PINK[2], .5 if abs(x - 22.5) < 2.2 or abs(x - 22.5) > 20 else 0), (150, 70, 110))
    for x in range(2, 44):
        y = int(hem(x)) - 1
        if s.get(x, y)[3]:
            s.put(x, y, CREAM[0] if x % 3 else PINK[2])
    return s.img


def seat():
    s = Sprite(18, 11)
    s.box(1, 3, 16, 10, lambda x, y: WOOD[1] if x < 11 else WOOD[2], (98, 62, 60))
    s.part(lambda x, y: ((x - 8.5) / 8.6) ** 2 + ((y - 3) / 3.4) ** 2 <= 1, lambda x, y: (240, 206, 158), (98, 62, 60))
    for x, y in ((8, 3), (9, 3), (6, 2), (11, 4), (5, 3), (12, 3)):
        s.put(x, y, (206, 160, 114))
    return s.img


def bucket():
    s = Sprite(26, 15)
    s.part(lambda x, y: 2 + (y - 3) * .22 <= x <= 23 - (y - 3) * .22 and 3 <= y <= 14, lambda x, y: BLUE[1] if x < 8 else BLUE[2] if x < 18 else BLUE[3], (52, 70, 124))
    s.part(lambda x, y: ((x - 12.5) / 11.6) ** 2 + ((y - 3.5) / 3.4) ** 2 <= 1, lambda x, y: (150, 212, 228), (52, 70, 124))
    for x in range(8, 18):
        s.put(x, 9, BLUE[0]) if x % 3 == 0 else None
    return s.img


def pit():
    """A ring of stones and a heap of logs, waiting for a spark."""
    s = Sprite(46, 24)
    ST = [(226, 218, 226), (194, 184, 200), (154, 144, 168), (118, 106, 136)]
    s.part(lambda x, y: ((x - 22.5) / 19) ** 2 + ((y - 13) / 8.4) ** 2 <= 1, lambda x, y: (92, 72, 80), (70, 52, 64))
    pts = [(22.5 + 19 * math.cos(i / 13 * 2 * math.pi), 13 + 7.6 * math.sin(i / 13 * 2 * math.pi)) for i in range(13)]

    def stone(x0, y0):
        s.part(lambda x, y: ((x - x0) / 4.4) ** 2 + ((y - y0) / 3.5) ** 2 <= 1, lambda x, y: ST[0] if y < y0 - 1 else ST[1] if x < x0 + 1 else ST[2], (84, 70, 100))
    for x, y in sorted(pts, key=lambda q: q[1])[:7]:
        stone(x, y)
    for (x0, y0, x1, y1) in ((11, 17, 31, 8), (34, 17, 14, 8), (22, 19, 23, 5), (12, 15, 33, 15)):
        n = 26
        for i in range(n + 1):
            cx, cy = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            for d, c in ((-2, (190, 134, 100)), (-1, (160, 108, 82)), (0, (136, 88, 72)), (1, (102, 64, 62))):
                s.put(int(cx), int(cy + d), c)
        s.put(int(x0), int(y0) - 1, (240, 206, 158)); s.put(int(x0), int(y0), (240, 206, 158))
    for x, y in sorted(pts, key=lambda q: q[1])[7:]:
        stone(x, y)
    return s.img


def flames(i):
    w, h = 30, 38
    im = new(w, h)
    F = [(255, 252, 222), (255, 232, 134), (255, 186, 84), (244, 128, 72), (214, 84, 78)]
    t = i / 4 * 2 * math.pi
    for y in range(h):
        k = 1 - y / (h - 1)                                                        # 1 at the tip
        for x in range(w):
            best = -9
            for cx, hh, ww, ph in ((15, 1, 9.5, 0), (8, .62, 6, 1.9), (22, .56, 6, 3.7)):
                kk = k / (hh * (1 + .06 * math.sin(t + ph)))
                if kk > 1:
                    continue
                sway = math.sin(t + ph + kk * 3.4) * 2.6 * kk
                half = ww * (1 - kk) ** .72 * (.62 + .38 * math.sin(min(1, (1 - kk) * 1.9) * math.pi / 2)) * (1 if kk > .12 else .8 + kk * 1.7)
                if half > .4:
                    best = max(best, 1 - abs(x - cx - sway) / half - kk * .24)
            if best > 0:
                im.putpixel((x, y), rgba(F[0] if best > .66 else F[1] if best > .44 else F[2] if best > .24 else F[3] if best > .09 else F[4]))
    return im


def ember():
    im = new(18, 7)
    r = random.Random(2)
    for y in range(7):
        for x in range(18):
            if ((x - 8.5) / 8.6) ** 2 + ((y - 4) / 3) ** 2 <= 1 and r.random() < .72:
                im.putpixel((x, y), rgba(r.choice(((255, 214, 120), (250, 150, 80), (226, 96, 72), (180, 66, 70)))))
    return im


def pole():
    s = Sprite(9, 64)
    s.box(3, 8, 5, 63, lambda x, y: WOOD[1] if x == 4 else WOOD[2], (98, 62, 60))
    s.box(2, 5, 6, 8, lambda x, y: WOOD[0], (98, 62, 60))
    return s.img


def marsh(n):
    C = [((255, 255, 255), (246, 238, 244), (220, 206, 222)), ((255, 250, 232), (250, 232, 200), (228, 196, 160)), ((255, 228, 156), (240, 184, 100), (202, 134, 72)), ((190, 130, 92), (140, 88, 68), (98, 58, 54))][n]
    s = Sprite(12, 12)
    s.part(lambda x, y: 1 <= x <= 10 and 1 <= y <= 10 and not (x in (1, 10) and y in (1, 10)), lambda x, y: C[0] if y < 5 and x < 8 else C[1] if x < 9 and y < 9 else C[2], mix(C[2], (120, 70, 80), .45))
    s.put(3, 3, C[0]); s.put(4, 7, C[2]) if n > 1 else None; s.put(7, 5, C[2]) if n > 1 else None
    return s.img


def sprites():
    b, f = open_box()
    gi, go, gb = globe()
    out = {"xm_tree0": small_tree(0), "xm_tree1": small_tree(1), "xm_gifts": gifts(), "xm_gift": her_gift(), "xm_socks": socks(), "xm_wreath": wreath(),
           "xm_box_b": b, "xm_box_f": f, "xm_globe_s": globe_small(), "xm_room": room(), "xm_gl_in": gi, "xm_gl_out": go, "xm_gl_base": gb,
           "ev_dusk": dusk(), "ev_snow": dusk(True), "ev_log": log_seat(), "ev_quilt": quilt(), "ev_seat": seat(), "ev_bucket": bucket(), "ev_pit": pit(), "ev_ember": ember(), "ev_pole": pole()}
    for i in range(5):
        out[f"xm_p{i}"] = present(i)
    for i in range(4):
        out[f"ev_fire{i}"] = flames(i)
        out[f"ev_mm{i}"] = marsh(i)
    return out


CAMP = ["......y......", ".....yy......", ".....yoy.....", "...y.yooy....", "...yyowoy.y..", "...yowwoyyy..", "..yoowwwooy..", "..yowwwwwoy..", "...oowwwoo...", ".b..ooooo..b.", ".bbkbbbbbkbb.", "..kbbkkkbbk..", ".bbkbbbbbkbb.", ".kk.kkkkk.kk."]


def icons():
    """The bag-sized pictures for cards and the marker, into game/zone/icons (then run world.iconsheet)."""
    d = os.path.join(ZONE, "icons")
    ims = {"mallow": marsh(2), "xm_gift": her_gift(), "xm_globe": globe_small(), "campfire": outline(pad(rows(CAMP, {"y": (255, 206, 96), "o": (246, 150, 76), "w": (255, 246, 196), "b": (164, 110, 82), "k": (104, 66, 62)})), INK)}
    with open(os.path.join(d, "sizes.json")) as f:
        sizes = json.load(f)
    for n, im in ims.items():
        im.resize((im.width * 4, im.height * 4), 0).save(os.path.join(d, n + ".png"), optimize=True)
        sizes[n] = [im.width * 4, im.height * 4]
    with open(os.path.join(d, "sizes.json"), "w") as f:
        json.dump(sizes, f, separators=(",", ":"))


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
    sp = sprites()
    if "--look" in sys.argv:
        big = [n for n in sp if sp[n].width > 90]
        small = [n for n in sp if n not in big]
        z, zs = 4, 8
        W = 1720
        rowsz, x, y, sh = [], 0, 0, 0
        for n in small:
            w, h = sp[n].width * zs, sp[n].height * zs
            if x + w > W:
                x, y, sh = 0, y + sh + 16, 0
            rowsz.append((n, x, y)); x += w + 16; sh = max(sh, h)
        S = Image.new("RGBA", (W, y + sh), (150, 178, 140, 255))
        for n, x, y in rowsz:
            S.alpha_composite(sp[n].resize((sp[n].width * zs, sp[n].height * zs), 0), (x, y))
        o = sys.argv[sys.argv.index("--look") + 1]
        S.save(o)
        B = Image.new("RGBA", (sum(sp[n].width * z + 16 for n in big), max(sp[n].height for n in big) * z), (40, 30, 40, 255))
        x = 0
        for n in big:
            B.alpha_composite(sp[n].resize((sp[n].width * z, sp[n].height * z), 0), (x, 0)); x += sp[n].width * z + 16
        B.save(o.replace(".png", "_big.png"))
        print(S.size, B.size)
        return
    S, rects = pack(sp)
    S.save(os.path.join(ZONE, "wild", "hearth.png"), optimize=True)
    with open(os.path.join(ZONE, "wild", "hearth.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    icons()
    print(len(rects), "pictures,", S.size, os.path.getsize(os.path.join(ZONE, "wild", "hearth.png")) // 1024, "KB")


if __name__ == "__main__":
    main()
