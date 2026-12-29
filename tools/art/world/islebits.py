"""What there is to find on Coconut Island: eight fish, four bugs, and fruit and flowers for the basket.
Drawn just as the rest of their kind are (fish.py, bugs.py, the forage sheet).

    python3 -m world.islebits            the icons, and the fruit onto wild/forage.png (then ink.py, then iconsheet)
    python3 -m world.islebits --look out.png
The bugs go out with everybody else's (python3 -m world.bugs), the same as the fish's names (fish.py's ORDER).
"""
import json
import math
import os
import sys

from PIL import Image

from pixel import render, zoom
from world.bugs import BLUSH, EYE, INK, LOW, UP, WHITE, ball, inside, line, smooth, spot, tiny, veins, wings
from world.fish import EYE_W, K, body, outline, pal
from world.town import Sprite

HERE = os.path.dirname(os.path.abspath(__file__))
ZONE = os.path.join(HERE, "..", "..", "..", "game", "zone")

# ------------------------------------------------------------------ the fish
SPECS = {
    "damsel": dict(L=9, TL=3, top=3, bot=3, TS=2, ph=1, snout=(2, 1), peak=.5, dorsal=(.2, .7, 1), anal=(.2, .45, 1),
                   marks=[("bar", 0, .34, 0, 1, "y")],
                   pal=pal((44, 74, 190), (70, 118, 240), (110, 160, 250), (150, 196, 255), (56, 92, 214), tail=(255, 214, 84), tail_root=(250, 190, 70), y=(255, 206, 76))),
    "parrotfish": dict(L=14, TL=4, top=4, bot=4, TS=3, ph=2, snout=(3, 2), peak=.6, q=.6, dorsal=(.15, .75, 1), anal=(.15, .45, 1), tail="fork", fork=.2,
                       marks=[("spot", [(.15, .3), (.3, .2), (.45, .35), (.25, .55), (.42, .6), (.58, .3), (.6, .62)], "ppppppp"), ("bar", .72, .77, 0, .8, "p")], paint=[(0, 1, "b"), (0, 2, "b")],
                       pal=pal((38, 160, 150), (74, 206, 180), (188, 240, 178), (150, 238, 214), (250, 130, 160), fin_root=(226, 96, 138), tail=(90, 190, 236), tail_root=(250, 140, 168), p=(255, 142, 172), b=(250, 236, 200))),
    "bluetang": dict(L=13, TL=4, top=4, bot=4, TS=3, ph=1, snout=(1, 2), peak=.5, q=.55, dorsal=(.12, .75, 1), anal=(.1, .5, 1), tail="fork", fork=.3,
                     marks=[("bar", .1, .72, .12, .3, "n"), ("bar", .1, .2, .3, .55, "n"), ("bar", .5, .62, .3, .52, "n"), ("bar", .1, .6, .5, .62, "n")],
                     pal=pal((34, 76, 210), (52, 118, 246), (92, 160, 255), (120, 180, 255), (36, 60, 150), fin_root=(28, 48, 128), tail=(255, 214, 70), tail_root=(246, 184, 50), n=(28, 34, 84))),
    "marlin": dict(L=17, TL=5, top=3, bot=3, TS=5, ph=1, snout=(1, 1), peak=.62, q=.6, dorsal=(.24, .86, 6, .8), anal=(.2, .34, 2), tail="fork", fork=.75, eye=.86, eye_v=.4,
                   marks=[("bar", .08, .13, .1, .6, "a"), ("bar", .24, .29, .1, .6, "a"), ("bar", .4, .45, .1, .6, "a"), ("bar", .56, .61, .1, .6, "a")],
                   pal=pal((238, 92, 92), (255, 146, 84), (255, 226, 150), (255, 190, 116), (196, 84, 172), fin_root=(150, 64, 160), tail=(196, 84, 172), tail_root=(238, 100, 110), a=(255, 206, 110))),
}


def _bill():                                                              # the marlin, with its sword on
    s = SPECS["marlin"]
    rows = [list(r) for r in body(s)]
    w = max(len(r) for r in rows)
    y = next(i for i, r in enumerate(rows) if "e" in r) + 1
    x0 = max(i for i, ch in enumerate(rows[y]) if ch != ".")
    g = [r + ["."] * (w - len(r) + 9) for r in rows]
    for x in range(0, 8):
        g[y][x0 + x] = "1" if x < 7 else "k"
        for yy in (y - 1, y + 1):
            if g[yy][x0 + x] == "." and x < 6:
                g[yy][x0 + x] = "k"
    return ["".join(r) for r in g]


HAND = {
    "angelfish": (outline([
        ".........f....",
        "........ff....",
        ".......ffa....",
        "......f2a2....",
        ".....22a222...",
        "TT..a22a2a22..",
        ".TT2a22a2a2e2.",
        ".TT2a22a2a2k2m",
        "TT..a22a2a22..",
        ".....33a333...",
        "......f3a3....",
        ".......ffa....",
        "........ff....",
        ".........f....",
    ]), {"k": K, "e": EYE_W, "m": K, "2": (255, 232, 130), "3": (255, 246, 196), "a": (64, 56, 92), "f": (246, 196, 84), "T": (255, 224, 150)}),
    "flyingfish": (outline([
        "....w.w.w...........",
        "...wvwvwvw..........",
        "....wvwvwvw.........",
        ".....wvwvwvw........",
        "TT....wvwvwvw.......",
        ".TT...1wvwvw111.....",
        "..T111111111111111..",
        "..T222222222222e22m.",
        ".TT..3333333333k33..",
        "TTT....3333333......",
        "TT......ww..........",
        ".........ww.........",
    ]), {"k": K, "e": EYE_W, "m": K, "1": (62, 104, 190), "2": (150, 190, 238), "3": (240, 246, 255), "w": (206, 236, 255), "v": (132, 188, 236), "T": (92, 138, 214)}),
    "lionfish": (outline([
        "...f..f..f..f......",
        "...ff.fa.fa.ff.....",
        "....fa.fa.fa.f.....",
        "TT...a1a11a111.....",
        "TaT.2a22a22a2212...",
        ".TaT2a22a22a22e22..",
        ".TaT2a22a22a22kk2m.",
        "TaT.3a33a33a33333..",
        "TT..f3a3fa3fa33....",
        "...fa..fa..fa..f...",
        "..f...f...f...f....",
        "......f...f........",
    ]), {"k": K, "e": EYE_W, "m": K, "1": (190, 62, 62), "2": (240, 118, 92), "3": (255, 206, 178), "a": (128, 40, 58), "f": (255, 170, 130), "T": (250, 176, 146)}),
    "nautilus": (outline([
        "....bbbb........",
        "..bb22bb22......",
        ".b22bb22bb2.....",
        "bb2bb22bb222....",
        "b2bb2222b2222...",
        "2b2222222222ppp.",
        "222211222222pep.",
        "22212k122222pkkp",
        ".2221112222.pppp",
        "..222222222zpzpz",
        "...3333333.zzzpz",
        ".....333...z.z.z",
        "..........z..z..",
    ]), {"k": K, "e": EYE_W, "2": (255, 246, 226), "3": (232, 210, 190), "b": (214, 112, 70), "1": (232, 190, 160), "p": (250, 178, 168), "z": (240, 146, 150)}),
}
ORDER = ["damsel", "angelfish", "flyingfish", "parrotfish", "bluetang", "lionfish", "nautilus", "marlin"]


def fish(name):
    if name in HAND:
        return render(*HAND[name])
    return render(_bill() if name == "marlin" else body(SPECS[name]), SPECS[name]["pal"])


# ------------------------------------------------------------------ the bugs
def morpho():
    B, K2 = [(168, 232, 255), (74, 176, 255), (40, 124, 240), (32, 84, 196)], (34, 30, 60)
    def p(w, x, y, d, r):
        if w == "up" and (x * .8 - y * .6 > 16.6) or d == 1 and r > .5:
            return (240, 250, 255) if w == "up" and any(spot(x, y, a, b, .9) for a, b in ((17, -10), (17.4, -7), (15, -12))) else K2
        if d == 2 and r > .6:
            return K2 if w == "low" and int(math.degrees(math.atan2(y, x)) / 10) % 2 == 0 else B[3]
        if veins(w, x, y):
            return B[2]
        return B[0] if y < -6 and x < 12 and (x + y * 1.4) % 7 < 2.4 else B[1] if y < 1 else B[2]
    U = [(0, -3), (4, -10), (11, -14), (18, -13.5), (19.6, -9), (17, -2), (11, 2), (0, 3)]
    L = [(0, -1), (8, 0), (15, 2), (17.5, 8), (14, 15), (9, 16), (5, 12), (0, 6)]
    return wings(U, L, p, K2, ((66, 58, 86), (44, 38, 64), (110, 104, 134)))


def glasswing():
    G, R = [(236, 252, 252, 150), (206, 238, 240, 130)], [(196, 100, 70), (150, 74, 62)]
    def p(w, x, y, d, r):
        if d <= (2 if w == "up" else 1) or r > .9:
            return (255, 250, 240) if w == "up" and spot(x, y, 14.6, -8.4, 1.5) else R[0] if d > 1 or (x + y) % 3 == 0 else R[1]
        if w == "up" and abs((x - 11) + (y + 6) * .5) < .9:
            return R[0]
        if veins(w, x, y):
            return (150, 104, 92)
        return (224, 246, 246) if (x + y * .8) % 9 < 1.6 else (188, 224, 226)
    U = [(0, -3), (5, -9), (13, -13.5), (19, -13.5), (19.6, -10), (15, -4), (9, 1), (0, 3)]
    L = [(0, -1), (7, 0), (12, 3), (14, 8), (11, 13), (7, 13), (4, 10), (0, 6)]
    return wings(U, L, p, (92, 50, 50), ((104, 78, 74), (72, 50, 54), (170, 140, 126)))


def jewelbeetle():
    s = Sprite(36, 42)
    ink = (24, 46, 60)
    G = [(206, 255, 190), (70, 214, 130), (34, 164, 120), (24, 112, 110)]
    for sx in (-1, 1):
        for y0, x1, y1 in ((15, 14, 10), (23, 16, 24), (30, 13, 37)):
            line(s, [(17.5 + sx * 6, y0), (17.5 + sx * (x1 - 3), y1), (17.5 + sx * x1, y1 + 2)], ink)
    def shell(x, y):                                                       # two red stripes down a green back, and a shine
        u = abs(x - 17.5)
        if u < .8:
            return ink
        if 4.2 < u < 6.6 and y > 17:
            return (250, 126, 92) if x < 17.5 else (214, 74, 92)
        if x < 16 and 18 < y < 24 and u < 4:
            return G[0]
        return G[1] if x < 17.5 and y < 32 else (56, 190, 176) if y < 25 else G[2]
    s.part(lambda x, y: inside(smooth([(8, 15), (27, 15), (28.5, 24), (25, 35), (17.8, 41), (10.5, 35), (7, 24)], 3), x + .5, y + .5), shell, ink)
    ball(s, 17.5, 13, 8.6, 4.8, [(210, 255, 220), (92, 226, 170), (44, 172, 150), (30, 118, 130)], ink)
    ball(s, 17.5, 7.4, 6.4, 4.6, [(210, 255, 220), (92, 226, 170), (44, 172, 150), (30, 118, 130)], ink, hi=False)
    for x0 in (11, 21):
        for dx in range(3):
            for dy in range(4):
                if not (dx in (0, 2) and dy in (0, 3)):
                    s.put(x0 + dx, 5 + dy, WHITE)
        s.put(x0 + 1, 6, EYE); s.put(x0 + 1, 7, EYE); s.put(x0 + (2 if x0 < 17 else 0), 6, EYE); s.put(x0 + (2 if x0 < 17 else 0), 7, EYE)
    line(s, [(16, 9), (17, 10), (18, 10), (19, 9)], ink); s.put(12, 10, BLUSH); s.put(23, 10, BLUSH)
    line(s, [(14, 3), (11, 0)], ink); line(s, [(21, 3), (24, 0)], ink)
    return s.img


def weevil():
    s = Sprite(40, 44)
    ink, R, B = (44, 24, 40), [(255, 176, 150), (226, 70, 62), (184, 46, 58), (134, 36, 54)], [(120, 104, 128), (70, 58, 80), (52, 42, 62), (38, 30, 48)]
    for a, b, c in (((13, 34), (6, 31), (3, 40)), ((17, 36), (13, 40), (10, 43)), ((24, 35), (30, 32), (33, 41))):
        line(s, [a, b, c], ink)
    s.part(lambda x, y: inside(smooth([(8, 26), (24, 24), (29, 30), (25, 37), (12, 38), (6, 32)], 3), x + .5, y + .5),
           lambda x, y: R[0] if 10 < x < 15 and 27 < y < 30 else R[1] if y < 33 else R[2], ink)
    line(s, [(10, 32), (27, 29)], R[3])
    s.part(lambda x, y: inside(smooth([(21, 27), (22, 15), (24, 6), (28, 6), (28, 16), (27, 29)], 2), x + .5, y + .5),               # all that neck
           lambda x, y: B[0] if x < 24 else B[1] if (y // 3) % 2 else B[2], ink)
    ball(s, 28, 6, 7, 4.8, B, ink, hi=False)
    s.part(lambda x, y: 33 <= x <= 37 and 5 <= y <= 9 and not (x == 37 and y in (5, 9)), lambda x, y: B[1], ink)
    for x0 in (24, 29):
        for dx in range(3):
            for dy in range(4):
                if not (dx in (0, 2) and dy in (0, 3)):
                    s.put(x0 + dx, 4 + dy, WHITE)
        s.put(x0 + 1, 5, EYE); s.put(x0 + 1, 6, EYE); s.put(x0 + 2, 5, EYE); s.put(x0 + 2, 6, EYE)
    s.put(25, 9, BLUSH); s.put(31, 9, BLUSH); s.put(27, 9, ink); s.put(28, 10, ink); s.put(29, 9, ink)
    line(s, [(26, 2), (24, 0)], ink); line(s, [(31, 2), (33, 0)], ink)
    return s.img


BUGS = dict(morpho=morpho, glasswing=glasswing, jewelbeetle=jewelbeetle, weevil=weevil)
FLIES = {                                                                  # (as in bugs.py)
    "morpho": ((82, 180, 255), (34, 30, 60), (44, 128, 240), (44, 38, 64), (34, 30, 60)),
    "glasswing": ((226, 246, 246), (196, 100, 70), (206, 234, 236), (92, 66, 66), (112, 62, 58)),
}


def crawlers():
    o = {}
    J = {"g": (70, 214, 130), "l": (200, 255, 200), "r": (240, 104, 88), "d": (34, 150, 124), "k": EYE}
    o["jewelbeetle0"] = tiny([".kglk.", "glgggd", "grggrd", "lrggrd", "grggrd", ".rggr.", "..gd.."], J, (24, 46, 60))
    o["jewelbeetle1"] = tiny([".kglk.", "glgggd", "grggrd", "grlgrd", "grggrd", ".rggr.", "..gd.."], J, (24, 46, 60))
    W = {"r": (230, 74, 66), "l": (255, 170, 146), "d": (176, 48, 60), "b": (84, 70, 96), "k": EYE, "w": (255, 253, 246)}
    top = ["......bbb", "......bwb", "......bb.", "......b.."]
    o["weevil0"] = tiny(top + [".....bb..", ".lrrrb...", "lrrrrrd..", ".rrddd...", ".b.b.b..."], W, (44, 24, 40))
    o["weevil1"] = tiny(top + ["......b..", ".lrrrbb..", "lrrrrrd..", ".rrddd...", "b..b..b.."], W, (44, 24, 40))
    return o


# ------------------------------------------------------------------ for the basket: as they lie, and as they hang
FRUIT = {
    "coconut": ([
        "...ddd...",
        "..bblbb..",
        ".blblbbb.",
        "bllbbbbbd",
        "blbbkbkbd",
        "bbbbbbbbd",
        "bbbbbkbdd",
        ".bbbbbdd.",
        "..ddddd..",
    ], {"b": (150, 104, 72), "l": (196, 148, 106), "d": (112, 74, 58), "k": (70, 42, 44)}),
    "mango": ([
        "......g..",
        ".....gg..",
        "...ooor..",
        "..olorrr.",
        ".ollorrrr",
        "ollooorrr",
        "oloooorrr",
        "oooooorr.",
        ".oooooo..",
        "..ooo....",
    ], {"o": (255, 178, 66), "l": (255, 226, 130), "r": (244, 104, 78), "g": (104, 170, 88)}),
    "banana": ([
        "......s..",
        ".....ss..",
        "....yys..",
        "...yyyyy.",
        "..lyoylyo",
        ".lyyolyyo",
        ".lyoolyyo",
        "lyyo.lyoo",
        "lyo.lyyo.",
        "yo..lyo..",
        "....yo...",
    ], {"y": (255, 218, 80), "l": (255, 244, 150), "o": (232, 172, 54), "s": (134, 116, 62)}),
    "hibiscus": ([
        "...pp.pp...",
        "..plppplp..",
        "..ppprppp..",
        ".pp.prp.pp.",
        "plppryrpplp",
        "pppprrrpppp",
        ".pppprppyp.",
        "..pppppyy..",
        ".plppplpp..",
        ".pppgppp...",
        "...ggg.....",
        "....g......",
    ], {"p": (255, 110, 142), "l": (255, 178, 192), "r": (206, 44, 92), "y": (255, 222, 96), "g": (92, 160, 84)}),
}
HANG = {
    "coconut_f": (["bl..", "blb.", "bbbd", ".bd."], FRUIT["coconut"][1]),
    "mango_f": (["g...", "olr.", "oorr", ".oor", "..o."], FRUIT["mango"][1]),
}


def fruit(n):
    rows, p = FRUIT[n]
    return render(outline(rows, m=1), {**p, "k": p.get("k", K)}) if n != "coconut" else _dark(rows, p)


def _dark(rows, p):                                                        # (its three spots are the outline's letter)
    return render(outline([r.replace("k", "q") for r in rows], m=1), {**p, "k": K, "q": p["k"]})


def forage():
    """onto the end of the forage sheet (whatever's there already stays just as it is, inks and all)"""
    f = os.path.join(ZONE, "wild", "forage")
    J = json.load(open(f + ".json")); old = Image.open(f + ".png").convert("RGBA")
    new = {**{n: render(r, p) for n, (r, p) in HANG.items()}, **{n: fruit(n) for n in FRUIT}}
    keep = {n: r for n, r in J.items() if n not in new}
    x = max(r[0] + r[2] for r in keep.values()) + 1
    from ink import colour, ink as inks
    import numpy as np
    W = x + sum(i.width + 1 for i in new.values()); H = max(old.height, *(i.height for i in new.values()))
    s = Image.new("RGBA", (W, H), (0, 0, 0, 0)); s.paste(old.crop((0, 0, x, old.height)), (0, 0))
    for n, i in new.items():
        i = Image.fromarray(colour(inks(np.array(i), False)))
        s.paste(i, (x, 0)); keep[n] = [x, 0, i.width, i.height]; x += i.width + 1
    from PIL.PngImagePlugin import PngInfo
    m = PngInfo()
    for k, v in old.info.items():                                          # (the file says it's been inked already)
        if isinstance(v, str):
            m.add_text(k, v)
    s.save(f + ".png", optimize=True, pnginfo=m); json.dump(keep, open(f + ".json", "w"), separators=(",", ":"))


def main():
    d = os.path.join(ZONE, "icons"); sizes = json.load(open(os.path.join(d, "sizes.json")))
    def icon(n, im, k=4):
        zoom(im, k).save(os.path.join(d, n + ".png")); sizes[n] = [im.width * k, im.height * k]
    for n in ORDER:
        icon("f_" + n, fish(n))
    for n in FRUIT:
        icon(n, fruit(n))
    json.dump(sizes, open(os.path.join(d, "sizes.json"), "w"), separators=(",", ":"))
    from world import fish as FI, tackle as TK                             # the fish as they swim, all on one sheet
    from world.zone_export import pack
    a, rects = pack({n: FI.sprite(n) for n in FI.ORDER} | {n: TK.sprite(n) for n in ("castle", "kelp", "shell", "chest")}, 256)
    a.save(os.path.join(d, "fish.png"), optimize=True); json.dump(rects, open(os.path.join(d, "fish.json"), "w"), separators=(",", ":"))
    forage()


if __name__ == "__main__":
    if "--look" in sys.argv:
        ims = [fish(n) for n in ORDER] + [f() for f in BUGS.values()] + [i for i in crawlers().values()] + [fruit(n) for n in FRUIT] + [render(r, p) for r, p in HANG.values()]
        from world.bugs import flier
        x = y = 6; sh = 0; S = Image.new("RGBA", (1560, 900), (236, 226, 206, 255))
        for i in ims:
            i = zoom(i, 6)
            if x + i.width > 1550:
                x, y, sh = 6, y + sh + 12, 0
            S.alpha_composite(i, (x, y)); x += i.width + 14; sh = max(sh, i.height)
        S.crop((0, 0, 1560, y + sh + 8)).convert("RGB").save(sys.argv[sys.argv.index("--look") + 1])
    else:
        main()
