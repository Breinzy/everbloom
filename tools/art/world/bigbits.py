"""The little things of the close-up care screen: tools, toys, tangles, the thought bubble,
halves of hearts, the nest and its straw. Rows of letters, a palette, a plum outline.

    python3 -m world.bigbits out.png     a sheet of them all, to look at
"""
import math
import random
import sys

from PIL import Image

INK = (58, 34, 50)
PAL = {"k": INK, "w": (255, 255, 255), "W": (255, 246, 232), "c": (244, 226, 206), "C": (214, 188, 172),
       "p": (250, 178, 196), "P": (240, 128, 160), "q": (206, 84, 124), "r": (232, 92, 104), "R": (190, 62, 88),
       "y": (255, 232, 150), "Y": (250, 196, 84), "o": (234, 150, 66), "O": (190, 104, 56),
       "g": (166, 214, 118), "G": (112, 178, 92), "d": (74, 134, 84), "b": (150, 206, 240), "B": (96, 160, 220), "n": (66, 112, 180),
       "t": (222, 170, 116), "T": (184, 126, 84), "u": (138, 88, 68), "s": (238, 242, 250), "S": (206, 218, 240), "v": (196, 160, 232), "V": (150, 112, 200)}


def rows(rs, pal=None):
    pal = dict(PAL, **(pal or {}))
    im = Image.new("RGBA", (max(map(len, rs)), len(rs)))
    for y, r in enumerate(rs):
        for x, ch in enumerate(r):
            if ch in pal:
                im.putpixel((x, y), pal[ch] + (255,))
    return im


def outline(im, ink=INK, pad=1):
    o = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad))
    a = im.load(); b = o.load()
    for y in range(im.height):
        for x in range(im.width):
            if a[x, y][3]:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    b[x + pad + dx, y + pad + dy] = ink + (255,)
    o.alpha_composite(im, (pad, pad))
    return o


# ------------------------------------------------------------------ the thought bubble, the hand, the things in its fur
def thought():
    """A cloud with room for an icon (up to 15 square, at 5,4); its trail of dots is drawn apart."""
    w, h = 27, 23
    im = Image.new("RGBA", (w, h)); px = im.load()
    bs = [(7, 8, 6.4), (14, 6.6, 6.4), (20, 9, 5.6), (20, 14, 5.6), (13, 16, 6), (7, 14, 6)]
    for y in range(h):
        for x in range(w):
            if any((x - a) ** 2 + (y - b) ** 2 <= r * r for a, b, r in bs):
                px[x, y] = (255, 253, 248, 255)
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and (y + 1 >= h or not px[x, y + 1][3] or (x + 1 < w and not px[x + 1, y][3])):
                px[x, y] = (232, 222, 236, 255)
    return outline(im)


HAND = ["....kk........", "...kWWk.......", "...kWWk.......", "...kWWk.......", "...kWWkkk.....", "...kWWkWWkkk..", "...kWWkWWkWWk.", ".kkkWWWWWkWWkk",
        "kWWkWWWWWWWWWk", "kWWWWWWWWWWWWk", ".kWWWWWWWWWWCk", "..kWWWWWWWWWCk", "...kWWWWWWWCk.", "....kWWWWWCCk.", "....kkkkkkkk.."]
BURR = [".u.u.u.", "uTtTTtu", ".tTutT.", "uTuTuTu", ".tTutT.", "uTTtTTu", ".u.u.u."]
LEAF = ["....gG.", "..gGGd.", ".gGgGd.", ".GgGGd.", "GgGGd..", ".uGd...", "u......"]
LEAF2 = ["...o....", ".o.oO.O.", ".ooOoOO.", "yoOoOooO", ".yoOoOO.", "..ooOO..", "..O.u.O.", "....u..."]
FLUFF = ["..www..", ".wwwsw.", "wwswwss", "wwwwwsS", ".wsswS.", "..sSS.."]
DAISY = [".ww.ww.", "wwwwwww", ".wyyYw.", "wwyYYww", "wwwwwsw", ".ws.ws."]
TWIG = ["T.....T", ".T..uT.", "..TuT..", "..uT...", ".uTT...", "uT..T..", "T......"]

BALL = ["..pppw...", ".ppppww..", "pppppwwPP", "ppppwwPPP", "pppwwPPPP", "ppwwPPPPq", "pwwPPPPqq", ".wPPPPqq.", "..PPqqq.."]
YARN = ["..bbbBB..", ".bBbbBBn.", "bBbBbBBBn", "BbBbBbBnB", "bBbBbBnBn", "BnBbBnBBn", "BBnBnBBnn", ".BBnBBnn.", "..BBnnn..", "........B", ".....BBB."]
ACORN = ["....u....", "..uuuuu..", ".uTuTuTu.", "uTuTuTuTu", ".tttTTTO.", ".tttTTTO.", ".ttTTTOO.", "..tTTOO..", "...TOO...", "....O...."]
SHELL = ["...ppp...", ".pPpPpPp.", "pPpPpPpPq", "pPpPpPpPq", "pPpPpPpPq", ".pPpPpPq.", "..pPpPq..", "...PPq...", "..PPqqq.."]
SNOW = ["..wwws...", ".wwwwss..", "wwwwwssS.", "wwwwsssS.", "wwwsssSS.", "wwsssSSS.", ".sssSSS..", "..sSSS..."]
APPLE = ["....u.g..", "...u.gG..", ".rrruRrr.", "rwrrrrrrR", "rwrrrrrrR", "rrrrrrrRR", "rrrrrrrRR", ".rrrrrRR.", "..rrRRR.."]
FEATHER = [".......ww", ".....wwsS", "....wwsSS", "...wwsSS.", "..wwsSSS.", "..wsuSS..", ".wsuSSS..", ".suSS....", ".uSS.....", "u........"]
BISCUIT = [".tt.....tt.", "tttt...tttt", "tttttttttTT", ".tTttTttTT.", "ttttttttTTT", "tTTT...TTTT", ".TT.....TT."]


def half(side, col):
    """Half a heart, broken down the middle in a zigzag; the two sides fit together. (Side "w": the whole of it.)"""
    c = {"pink": ((255, 196, 214), (244, 128, 164), (212, 88, 134)), "gold": ((255, 240, 176), (252, 206, 98), (226, 160, 62)),
         "blue": ((196, 230, 250), (122, 184, 236), (84, 140, 210)), "mint": ((206, 244, 206), (134, 212, 158), (88, 170, 130)),
         "lilac": ((234, 214, 252), (190, 152, 234), (148, 108, 204))}[col]
    H = ["..aaaa...aaaa..", ".aaaaaa.aaaaaa.", "aaaaaaaaaaaaaaa", "aaaaaaaaaaaaaaa", "aaaaaaaaaaaaaaa", "aaaaaaaaaaaaaaa", ".aaaaaaaaaaaaa.", "..aaaaaaaaaaa..",
         "...aaaaaaaaa...", "....aaaaaaa....", ".....aaaaa.....", "......aaa......", ".......a......."]
    z = [0, 0, 1, 2, 1, 0, -1, -2, -1, 0, 1, 0, 0]                       # how far the break wanders from the middle
    im = Image.new("RGBA", (15, 13)); px = im.load()
    for y, row in enumerate(H):
        for x, ch in enumerate(row):
            if ch == "a" and (side == "w" or ((x < 7 + z[y]) if side == "l" else (x >= 7 + z[y]))):
                d = x + y * 1.2
                px[x, y] = (c[0] if d < 7 else c[1] if d < 16.5 else c[2]) + (255,)
    for x, y in ((2, 3), (3, 2), (2, 4)):
        if px[x, y][3]:
            px[x, y] = (255, 255, 255, 255)
    return outline(im)


# ------------------------------------------------------------------ the nest, close up, and its straw
STRAW = [(255, 236, 166), (246, 212, 120), (224, 178, 92), (188, 138, 74)]


def nest(front):
    """A deep woven basket, 90 across: the back of its rim, and the front she looks over."""
    w, h = 92, 40
    im = Image.new("RGBA", (w, h)); px = im.load(); cx = 45.5
    B = [(232, 184, 126), (206, 150, 98), (172, 116, 80), (134, 86, 66)]
    r = random.Random(4)
    for y in range(h):
        for x in range(w):
            X = (x - cx) / 44
            if front:
                top = 9 + math.sqrt(max(0, 1 - X * X)) * 6.5
                bot = 38 - (abs(X) ** 3.2) * 21
                if abs(X) <= 1 and top <= y <= bot:
                    k = (y - top) / 5; row = int((y - top) // 5); col = int((x + (row % 2) * 6) // 12)
                    t = 1 if (row + col) % 2 else 0
                    if (y - top) % 5 > 3.6 or (x + (row % 2) * 6) % 12 > 10.6:
                        t = 3
                    t = min(3, t + (1 if X > .45 or y > bot - 6 else 0) + (1 if X > .82 else 0))
                    if y - top < 3:
                        t = 0 if X < .4 else 1
                        if int(x + y) % 5 == 0:
                            t = 2
                    px[x, y] = B[t] + (255,)
            else:
                y0 = 18 - math.sqrt(max(0, 1 - X * X)) * 14
                y1 = 18 + math.sqrt(max(0, 1 - X * X)) * 9
                if abs(X) <= 1 and y0 <= y <= y1:
                    c = B[1] if y - y0 < 3 else (150, 100, 74) if y - y0 < 6 else STRAW[2]
                    if y - y0 < 3 and int(x - y) % 5 == 0:
                        c = B[2]
                    px[x, y] = c + (255,)
    if not front:                                                          # straw, lying every way
        for _ in range(130):
            x, y, d, c = r.randrange(4, w - 8), r.randrange(8, 27), r.choice([-1, 0, 1]), STRAW[r.choice([0, 1, 1, 3, 3])]
            for k in range(r.randrange(3, 8)):
                q = (int(x + k), int(y + k * d * .4))
                if q[0] < w and q[1] < h and px[q][:3] in STRAW and px[q][3]:
                    px[q] = c + (255,)
    return outline(im)


def tuft(i):
    """An armful of straw, to brush aside."""
    r = random.Random(20 + i); w, h = 34, 21
    im = Image.new("RGBA", (w, h)); px = im.load()
    for y in range(h):
        for x in range(w):
            if ((x - 17) / 14) ** 2 + ((y - 12) / 7) ** 2 <= 1:
                px[x, y] = STRAW[2] + (255,)
    for _ in range(64):
        a = r.uniform(-.9, .9) + (math.pi if r.random() < .5 else 0); L = r.uniform(8, 15)
        x0, y0 = 17 + r.gauss(0, 5), 12 + r.gauss(0, 2.8); c = STRAW[r.choice([0, 0, 1, 1, 1, 2, 3])]
        for k in range(int(L)):
            x, y = int(x0 + math.cos(a) * (k - L / 2)), int(y0 + math.sin(a) * .5 * (k - L / 2) + (k / L - .5) ** 2 * 3)
            if 0 <= x < w and 0 <= y < h:
                px[x, y] = c + (255,)
    return outline(im, (150, 100, 66))


def bulb(col):
    c = {"off": ((150, 134, 158), (118, 102, 138)), "on": ((255, 250, 214), (255, 214, 112))}[col]
    return outline(rows([".u.", "uuu", "LLD", "LDD", ".D."], {"L": c[0], "D": c[1]}))


SPRITES = {
    "ck_think": thought, "ck_hand": lambda: rows(HAND),
    **{f"ck_mess{i}": (lambda r=r: outline(rows(r))) for i, r in enumerate((BURR, LEAF, LEAF2, FLUFF, TWIG, DAISY))},
    **{f"ck_toy_{n}": (lambda r=r: outline(rows(r))) for n, r in dict(ball=BALL, yarn=YARN, acorn=ACORN, shell=SHELL, snow=SNOW, apple=APPLE, feather=FEATHER).items()},
    "ck_biscuit": lambda: outline(rows(BISCUIT)),
    **{f"ck_{s}_{c}": (lambda s=s, c=c: half(s, c)) for s in "lrw" for c in ("pink", "gold", "blue", "mint", "lilac")},
    "ck_bulb": lambda: bulb("off"), "ck_bulb_on": lambda: bulb("on"),
}


# ------------------------------------------------------------------ the tool buttons (icons/ck_*.png)
def tool_pet():
    im = Image.new("RGBA", (20, 18)); im.alpha_composite(rows(HAND), (1, 3))
    im.alpha_composite(outline(rows(["pp.PP", "pPPPq", ".PPq.", "..q.."])), (12, 0))
    return im


def tool_brush():
    return outline(rows([
        "............TT..", "...........TtTu.", "..........TtTu..", ".........TtTu...", "...PPPP.TtTu....", "..PppPPPtTu.....", ".PppPPPPPu......", ".PpPPPPPPq......",
        "PpPPPPPPPq......", "wPPPPPPPq.......", "swPPPPPqq.......", ".swPPPq.s.......", "..swwqws........", "...swswws.......", "....s.s........."]))


def tool_snack():
    return outline(rows([
        "......g.........", ".....gG.rr......", "...rrGrrrrr.....", "..rwrrrrrrrR.Yy.", "..rwrrrrrrrRYYyo", "..rrrrrrrrRRYYYo", "bbbbbbbbbbbbbbbb", "bBBBBBBBBBBBBBBn", "bBBwBBBBBBBBBBnn", ".bBBBBBBBBBBBnn.", ".bBBBBBBBBBBnn..", "..bBBBBBBBBnn..."]))


def tool_play():
    im = Image.new("RGBA", (18, 16)); im.alpha_composite(outline(rows(BALL)), (4, 4))
    for x, y in ((1, 5), (0, 8), (1, 11)):
        for i in range(3 if y != 8 else 4):
            im.putpixel((x + i, y), (190, 150, 176, 255))
    return im


def tool_dress():
    """a straw hat with a ribbon, for dressing up"""
    return outline(rows([
        "......yyyyY......", ".....yyYYYYY.....", "....yyYYYYYYo....", "....yYYYYYYoo....", "....rwrrrrrrR....", "....rrrrrrrRR....",
        ".yyyYYYYYYYYYYoo.", "yyYYYYYYYYYYYYYoo", ".oYYYYYYYYYYYooo.", "...ooooooooooo..."]))


def tool_egg():
    """An egg in petals, and a heart over it."""
    from world import eggs
    im = Image.new("RGBA", (22, 22)); e = eggs.plain().resize((15, 18), Image.BOX)
    e.putdata([(p[:3] + (255,)) if p[3] > 120 else (0, 0, 0, 0) for p in e.getdata()])
    im.alpha_composite(outline(rows([".pp.pp.", "pwPPPPq", "pPPPPPq", ".PPPPq.", "..PPq..", "...q..."])), (13, 0))
    im.alpha_composite(e, (2, 1))
    im.alpha_composite(outline(rows(["ppwpppppwpppppwppp", ".PpPPpPPpPPpPPpPP.", "..qPPqPPqPPqPPqq.."])), (1, 17))
    return im


def tool_home():
    return outline(rows([".......RR.......", ".....RRrrRR.....", "...RRrrrrrrRR...", ".RRrrrrrrrrrrRR.", "RRWWWWWWWWWWWWRR", "..WWWuuuuWWbbC..", "..WWWuTTuWWbbC..", "..WWWuTTuWWWWC..", "..WWWuTTuWWWWC..", "..cWWuTTuWWWcC.."]))


def tool_wave():
    im = Image.new("RGBA", (22, 17)); im.alpha_composite(rows(HAND), (4, 1))
    for x, y in ((1, 3), (0, 5), (0, 7), (20, 4), (21, 6), (20, 8)):
        im.putpixel((x, y), (206, 84, 124, 255))
    return im


def tool_song():
    return outline(rows(["....vvvvvvv..", "....vvvvvvv..", "....vVVVVVv..", "....V.....V..", "....V.....V..", "....V.....V..", ".vvvV..vvvV..", "vvwvV.vvwvV..", "vvvVV.vvvVV..", ".VVV...VVV..."]))


TOOLS = dict(ck_song=tool_song, ck_pet=tool_pet, ck_snack=tool_snack, ck_brush=tool_brush, ck_play=tool_play, ck_dress=tool_dress, ck_egg=tool_egg, ck_home=tool_home, ck_wave=tool_wave,
             ck_bisc=lambda: outline(rows(BISCUIT)))

if __name__ == "__main__":
    S = Image.new("RGBA", (300, 170), (158, 208, 106, 255)); x = y = 4; hh = 0
    for n, f in list(SPRITES.items()) + list(TOOLS.items()):
        im = f()
        if x + im.width > 296:
            x = 4; y += hh + 4; hh = 0
        S.alpha_composite(im, (x, y)); x += im.width + 4; hh = max(hh, im.height)
    n = Image.new("RGBA", (96, 60)); n.alpha_composite(nest(False), (1, 2)); n.alpha_composite(nest(True), (1, 11)); S.alpha_composite(n, (200, 60))
    for i, c in enumerate(("pink", "gold", "blue", "mint", "lilac")):
        S.alpha_composite(half("l", c), (200 + i * 19, 124)); S.alpha_composite(half("r", c), (200 + i * 19, 124))
    S.crop((0, 0, 300, max(145, y + hh + 4))).resize((1500, 5 * max(145, y + hh + 4)), 0).save(sys.argv[1])
