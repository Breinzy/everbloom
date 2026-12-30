"""What the bigger ranch is built with: a fallen branch, two more nests for the Everbloom, weather in a
jar, and a dinner bell with a trough to go with it.

    python3 -m world.nests              the sheet (wild/nests.png), the icons, and the branch onto wild/forage.png
                                        (then ink.py, then python3 -m world.iconsheet)
    python3 -m world.nests --look OUT   all of it, big
"""
import json
import math
import os
import random
import sys

from PIL import Image

from pixel import render, zoom

HERE = os.path.dirname(os.path.abspath(__file__))
ZONE = os.path.join(HERE, "..", "..", "..", "game", "zone")
K = (0, 0, 0)                                                              # (ink.py turns it to the game's own plum)
PLUM = (68, 40, 61)
STRAW = [(255, 236, 170), (240, 206, 120), (214, 168, 84), (172, 122, 66), (126, 84, 58)]
WOOD = [(226, 172, 116), (196, 138, 88), (158, 104, 74), (116, 72, 62)]
IRON = [(214, 214, 226), (160, 160, 182), (110, 108, 136), (78, 74, 102)]
GOLD = [(255, 246, 190), (252, 214, 96), (226, 168, 58), (172, 114, 48)]
PETAL = [(255, 232, 240), (252, 200, 218), (238, 160, 192)]
FEATHER = [(255, 252, 242), (234, 226, 226), (204, 192, 204)]


def outline(im, k=K):
    w, h = im.size
    out = Image.new("RGBA", (w + 2, h + 2), (0, 0, 0, 0)); out.paste(im, (1, 1)); src = out.copy()
    for y in range(h + 2):
        for x in range(w + 2):
            if src.getpixel((x, y))[3]:
                continue
            if any(0 <= x + a < w + 2 and 0 <= y + b < h + 2 and src.getpixel((x + a, y + b))[3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out.putpixel((x, y), k + (255,))
    return out


# ------------------------------------------------------------------ a branch, down in the grass
def branch():
    """A good long one with a fork in it, two twigs and a leaf still on."""
    im = Image.new("RGBA", (18, 10), (0, 0, 0, 0)); px = im.load()

    def limb(x0, y0, x1, y1, th):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            x, y = x0 + round((x1 - x0) * i / n), y0 + round((y1 - y0) * i / n)
            for d in range(th):
                if 0 <= x < 18 and 0 <= y + d < 10:
                    px[x, y + d] = WOOD[0 if d == 0 else 2 if d == th - 1 else 1] + (255,)
    limb(10, 4, 14, 0, 2); limb(5, 6, 3, 2, 2)
    limb(1, 7, 16, 5, 3)
    px[1, 7] = px[1, 8] = STRAW[0] + (255,)                                 # the broken end, pale
    for x in (6, 11):
        px[x, 7] = WOOD[3] + (255,)
    for x, y, c in ((15, 0, 1), (16, 0, 0), (16, 1, 1), (17, 1, 2), (15, 1, 2), (2, 1, 1), (3, 1, 0), (3, 0, 1)):
        px[x, y] = ((190, 222, 120), (150, 196, 96), (104, 152, 84))[c] + (255,)
    return outline(im)


# ------------------------------------------------------------------ a nest: a straw basket, woven, with feathers in it
def basket(front, w=27, h=13):
    im = Image.new("RGBA", (w - 2, h - 2), (0, 0, 0, 0)); W, H = im.size; cx = (W - 1) / 2; r = random.Random(4)
    for y in range(H):
        for x in range(W):
            X = (x - cx) / (cx + .5)
            c = math.sqrt(max(0, 1 - X * X))
            if front:
                top, bot = 1 + c * 3.2, 4 + c * (H - 4.4)
                if top <= y <= bot and abs(X) <= 1:
                    v = int(y - top)
                    if v == 0:
                        t = STRAW[0 if (x // 2) % 2 else 1]                       # the plaited rim
                    elif v == 1:
                        t = STRAW[2 if (x // 2) % 2 else 1]
                    else:
                        t = STRAW[(1 if ((x + (v // 2) * 2) // 2) % 2 else 2) + (1 if x > W * .74 or y > bot - 1.5 else 0)]
                    im.putpixel((x, y), t + (255,))
            else:
                top, bot = 4 - c * 3.6, 4 + c * 4.2
                if top <= y <= bot and abs(X) <= 1:
                    edge = y - top < 1.2
                    im.putpixel((x, y), (STRAW[1 if (x // 2) % 2 else 2] if edge else STRAW[4]) + (255,))
    px = im.load()
    if not front:                                                          # feathers and a petal or two, heaped inside
        for _ in range(26):
            x, y = r.randrange(3, W - 4), r.randrange(3, 8); c = r.choice(FEATHER + FEATHER + PETAL)
            for dx, dy in ((0, 0), (1, 0), (2, 0), (1, -1)):
                if 0 <= x + dx < W and px[x + dx, y + dy][3] and px[x + dx, y + dy][:3] not in (STRAW[1], STRAW[2]):
                    px[x + dx, y + dy] = c + (255,)
    return outline(im)


def nestplan():
    """Where one could go: four pegs and a bit of string in a ring, and a little sign."""
    im = Image.new("RGBA", (29, 21), (0, 0, 0, 0)); px = im.load()
    for a in (.55, 2.6, 3.75, 5.7):
        x, y = round(13 + math.cos(a) * 12), round(14 + math.sin(a) * 5)
        for d in range(4):
            for e in (0, 1):
                if 0 <= x + e < 29 and 0 <= y - 2 + d < 21:
                    px[x + e, y - 2 + d] = (WOOD[0] if d == 0 else WOOD[1 + e]) + (255,)
    for x in range(8, 19):                                                 # the sign, with an egg on it
        for y in range(1, 9):
            px[x, y] = (STRAW[0] if y == 1 else (255, 246, 222) if y < 8 else STRAW[1]) + (255,)
    for x, y in ((13, 2), (12, 3), (13, 3), (14, 3), (12, 4), (13, 4), (14, 4), (11, 5), (12, 5), (13, 5), (14, 5), (15, 5), (11, 6), (12, 6), (13, 6), (14, 6), (15, 6), (12, 7), (13, 7), (14, 7)):
        px[x, y] = ((250, 214, 150) if x < 13 else (232, 178, 116)) + (255,)
    for y in range(9, 15):
        px[13, y] = WOOD[1] + (255,); px[14, y] = WOOD[2] + (255,)
    top = outline(im); s = Image.new("RGBA", top.size, (0, 0, 0, 0))
    for i in range(160):                                                   # the string goes on after, with no line round it: it's only string
        a = i / 160 * 6.2832; x, y = round(14 + math.cos(a) * 12), round(14 + math.sin(a) * 5)
        s.putpixel((x, y + 1), (120, 96, 84, 255)); s.putpixel((x, y), (255, 240, 206, 255))
    s.alpha_composite(top)
    return s


# ------------------------------------------------------------------ weather, in a jar
SKY = {"snow": ((112, 158, 214), (150, 194, 236)), "fog": ((168, 160, 196), (204, 196, 222)), "storm": ((70, 72, 118), (98, 104, 156)), "moon": ((54, 48, 110), (84, 74, 150))}


def jar(kind):
    im = Image.new("RGBA", (13, 16), (0, 0, 0, 0)); px = im.load(); lo, hi = SKY[kind]
    for x in range(3, 10):                                                 # the cork, and a bit of string round the neck
        px[x, 0] = (232, 190, 140, 255); px[x, 1] = ((206, 156, 106) if (x * 3) % 5 else (170, 120, 84)) + (255,); px[x, 2] = (186, 134, 92, 255)
    for x in range(2, 11):
        px[x, 3] = ((236, 96, 116) if x % 3 else (255, 160, 170)) + (255,)
    for y in range(4, 16):
        l = 1 if y in (4, 15) else 0
        for x in range(l, 13 - l):
            px[x, y] = (hi if y < 8 else lo) + (255,)

    def dots(pts, c):
        for x, y in pts:
            px[x, y] = c + (255,)
    if kind == "snow":
        dots([(x, 15) for x in range(1, 12)] + [(x, 14) for x in range(0, 13)] + [(x, 13) for x in range(2, 9)] + [(4, 12), (5, 12), (6, 12)], (248, 250, 252))
        dots([(0, 14), (1, 15), (2, 15), (9, 14), (10, 14), (11, 15), (10, 15)], (206, 222, 244))
        dots([(3, 6), (8, 5), (6, 8), (10, 9), (2, 10), (8, 11)], (255, 255, 252)); dots([(5, 5), (10, 6), (4, 9), (11, 12)], (222, 238, 252))
    elif kind == "fog":
        for y, a, b, c in ((6, 2, 9, 0), (7, 4, 11, 1), (9, 1, 8, 0), (10, 3, 11, 1), (12, 2, 10, 0), (13, 1, 7, 1), (14, 4, 11, 0)):
            dots([(x, y) for x in range(a, b)], ((246, 240, 250), (226, 218, 238))[c])
    elif kind == "storm":
        dots([(x, 6) for x in range(3, 9)] + [(x, 7) for x in range(2, 11)] + [(x, 8) for x in range(1, 12)] + [(4, 5), (5, 5), (6, 5)], (176, 178, 214)); dots([(x, 9) for x in range(2, 11)], (132, 134, 180))
        dots([(7, 9), (6, 10), (7, 10), (5, 11), (6, 11), (7, 11), (6, 12), (5, 13), (6, 13), (5, 14)], (255, 226, 92)); dots([(6, 10), (5, 11)], (255, 248, 190))
        dots([(2, 11), (3, 13), (9, 12), (10, 10), (9, 14)], (150, 190, 236))
    else:
        dots([(x, y) for x in range(3, 10) for y in range(6, 13) if (x - 6) ** 2 + (y - 9) ** 2 <= 10], (255, 244, 196))
        dots([(8, 10), (7, 11), (8, 9), (6, 11)], (244, 216, 148)); dots([(5, 8), (7, 10)], (236, 206, 142)); dots([(2, 6), (10, 5), (1, 12), (11, 13)], (255, 250, 220))
    dots([(1, 6), (1, 7), (1, 8), (2, 5)], (255, 255, 250))                    # the shine on the glass
    dots([(11, 12), (11, 11)], tuple(min(255, c + 46) for c in lo))
    return outline(im, PLUM)


# ------------------------------------------------------------------ the bell in the yard, and the trough
def bell(i=0):
    """A post with an arm, and a brass bell off it: hanging, and swung to each side."""
    W, H = 25, 44
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); px = im.load()

    def bx(x0, y0, x1, y1, c):
        for y in range(y0, y1):
            for x in range(x0, x1):
                if 0 <= x < W and 0 <= y < H:
                    px[x, y] = c[min(len(c) - 1, (x - x0) if x1 - x0 < y1 - y0 else (y - y0))] + (255,)
    bx(3, 3, 7, 44, [WOOD[0], WOOD[1], WOOD[1], WOOD[2]])                    # the post
    bx(1, 6, 21, 9, [WOOD[0], WOOD[1], WOOD[2]])                             # the arm
    for d in range(6):                                                     # a brace
        px[7 + d, 14 - d] = WOOD[1] + (255,); px[7 + d, 15 - d] = WOOD[2] + (255,)
    bx(2, 1, 8, 3, [(196, 92, 92), (150, 62, 78)])
    for y in (12, 20, 29, 37):
        px[4, y] = WOOD[2] + (255,); px[5, y + 1] = WOOD[2] + (255,)
    lean = (0, -3, 3)[i]
    rows = ["...bb...", "..abbc..", "..abbc..", ".aabbcc.", ".aabbcc.", ".abbbcc.", "aabbbccd", "aaabbccd", "cccccddd"]
    pal = {"a": GOLD[0], "b": GOLD[1], "c": GOLD[2], "d": GOLD[3]}
    for d in range(3):
        px[17 + round(lean * d / 12), 9 + d] = IRON[2] + (255,)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            X, Y = 13 + x + round(lean * (y + 2) / 9), 11 + y
            if ch != "." and 0 <= X < W:
                px[X, Y] = pal[ch] + (255,)
    cx = 16 + round(lean * 1.6)
    for dx in (0, 1):                                                      # its tongue, and a bit of rope to pull
        if 0 <= cx + dx < W:
            px[cx + dx, 20] = IRON[1 + dx] + (255,); px[cx + dx, 21] = IRON[2 + dx] + (255,)
    for d in range(6):
        X = cx + round(math.sin(d * .8) * .6)
        px[X, 22 + d] = ((240, 214, 170) if d % 2 else (206, 168, 122)) + (255,)
    px[cx, 28] = (220, 84, 104, 255); px[cx + 1, 28] = (190, 60, 90, 255); px[cx, 29] = (190, 60, 90, 255)
    return outline(im)


def trough(full=0, w=62):
    """Long enough for everybody, or nearly. full: 0 empty, 1 to 3 how far up it is."""
    h = 17
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); px = im.load()
    for x in range(2, w - 2):                                              # the inside, over the front edge
        for y in range(1, 6):
            px[x, y] = (WOOD[3] if y > 1 else WOOD[2]) + (255,)
    if full:
        r = random.Random(full)
        food = [(246, 206, 112), (226, 168, 82), (236, 120, 96), (142, 190, 98), (250, 236, 196), (196, 96, 128)]
        for x in range(3, w - 3):
            top = 5 - full - (1 if math.sin(x * .55) > .3 else 0)
            for y in range(max(0, top), 6):
                px[x, y] = r.choice(food[:2] * 3 + food) + (255,)
    for x in range(w):
        for y in range(5, 13):
            px[x, y] = WOOD[0 if y in (5, 9) else 1 if y < 12 else 2] + (255,)
        if (x * 7) % 19 < 3:
            px[x, 7] = WOOD[2] + (255,); px[(x + 5) % w, 11] = WOOD[2] + (255,)
    for x in list(range(0, 3)) + list(range(w - 3, w)):                     # its ends
        for y in range(3, 13):
            px[x, y] = WOOD[0 if x in (0, w - 3) else 2] + (255,)
    for x0 in (5, w // 2 - 2, w - 9):                                       # and its feet
        for x in range(x0, x0 + 4):
            for y in range(13, 17):
                px[x, y] = WOOD[1 if x == x0 else 2 if x < x0 + 3 else 3] + (255,)
    return outline(im)


def bellicon():
    """Only the bell, for a menu."""
    rows = [".....aa.....", "....a..a....", ".....aa.....", "....bbcc....", "...abbbcc...", "..aabbbbcc..", "..abbbbbcc..", "..abbbbbcc..", "..abbbbbcc..", ".aabbbbbbcc.", ".abbbbbbbcc.", "aabbbbbbbccc", "aaaabbbbcccd", "ccccccccdddd", ".....ii.....", ".....ij....."]
    return outline(render(rows, {"a": GOLD[0], "b": GOLD[1], "c": GOLD[2], "d": GOLD[3], "i": IRON[1], "j": IRON[2]}), PLUM)


def bellplan():
    """Where it's to go: pegs, string, and a sign with a bell on it."""
    p = nestplan(); im = p.copy(); px = im.load()
    for x in range(9, 20):
        for y in range(2, 10):
            px[x, y] = ((255, 246, 222) if y < 9 else STRAW[1]) + (255,)
    for y, row in enumerate(["..a..", ".aab.", ".aab.", ".abb.", "aabbb", "..c.."]):
        for x, ch in enumerate(row):
            if ch != ".":
                px[12 + x, 3 + y] = {"a": GOLD[1], "b": GOLD[2], "c": GOLD[3]}[ch] + (255,)
    return im


def scoop():
    """A wooden scoop, heaped."""
    rows = [
        "......yYyo......",
        "....yYyoYyyo....",
        "...yyoYyyoYyy...",
        "..aaaaaaaaaaaa..",
        "..abbbbbbbbbbc..",
        "..abbbbbbbbbcc..",
        "...abbbbbbbcc...",
        "....bbbbbccc....",
        "......cccc......",
    ]
    return outline(render(rows, {"a": WOOD[0], "b": WOOD[1], "c": WOOD[2], "y": (246, 206, 112), "Y": (255, 236, 170), "o": (226, 150, 82)}))


def home():
    """Somebody's front door, with a heart on it: for the ones who are looking for a home."""
    rows = [
        "......rr......",
        ".....rrRR.....",
        "....rrrRRR....",
        "...rrrrRRRR...",
        "..rrrrrRRRRR..",
        ".rrrrrrRRRRRR.",
        "rrwwwwwwwwwwRR",
        ".wwwwwwwwwwWW.",
        ".wwhh.hhwwwWW.",
        ".wwhhhhhwwwWW.",
        ".wwwhhhwwddWW.",
        ".wwwwhwwwddWW.",
        ".wwwwwwwwddWW.",
        ".wwwwwwwwddWW.",
    ]
    rows = [r.replace("hh.hh", "hhwhh") for r in rows]
    return outline(render(rows, {"r": (232, 104, 104), "R": (196, 72, 92), "w": (255, 244, 220), "W": (232, 208, 176), "h": (240, 96, 128), "d": (150, 100, 76)}), PLUM)


SHEET = {"basket_back": lambda: basket(False), "basket_front": lambda: basket(True), "nestplan": nestplan, "bellplan": bellplan,
         "bell0": lambda: bell(0), "bell1": lambda: bell(1), "bell2": lambda: bell(2), **{f"trough{i}": (lambda i=i: trough(i)) for i in range(4)}, "scoop": scoop}
JARS = ("snow", "fog", "storm", "moon")


def nesticon():
    im = Image.new("RGBA", (27, 24), (0, 0, 0, 0)); im.alpha_composite(basket(False), (0, 8))
    from world.eggs import plain
    e = plain(); e = e.resize((14, 16), 0) if e.size != (14, 16) else e
    im.alpha_composite(e, (6, 1)); im.alpha_composite(basket(True), (0, 11))
    return im


def icons():
    return {**{"jar_" + k: jar(k) for k in JARS}, "nestbasket": nesticon(), "dinnerbell": bellicon(), "newhome": home()}


def main():
    P = {k: f() for k, f in SHEET.items()}; I = icons(); br = branch()
    if "--look" in sys.argv:
        x = y = 8; sh = 0; S = Image.new("RGBA", (1300, 1000), (150, 200, 104, 255))
        for im in list(P.values()) + list(I.values()) + [br, zoom(im_all(P), 1)]:
            z = zoom(im, 6)
            if x + z.width > 1290:
                x, y, sh = 8, y + sh + 10, 0
            S.alpha_composite(z, (x, y)); x += z.width + 12; sh = max(sh, z.height)
        S.crop((0, 0, 1300, min(1000, y + sh + 8))).convert("RGB").save(sys.argv[sys.argv.index("--look") + 1]); return
    from world.teagarden import pack
    im, rects = pack(P, 200); im.save(os.path.join(ZONE, "wild", "nests.png"), optimize=True)
    json.dump(rects, open(os.path.join(ZONE, "wild", "nests.json"), "w"), separators=(",", ":"))
    d = os.path.join(ZONE, "icons"); sizes = json.load(open(os.path.join(d, "sizes.json")))
    for n, i in I.items():
        k = 4 if i.width < 22 else 2
        zoom(i, k).save(os.path.join(d, n + ".png"), optimize=True); sizes[n] = [i.width * k, i.height * k]
    json.dump(sizes, open(os.path.join(d, "sizes.json"), "w"), separators=(",", ":"))
    from world import islebits as IB
    IB.HANG = {}; IB.FRUIT = {"wood": None}; IB.fruit = lambda n: br        # (onto the end of the forage sheet, the way the island's fruit went)
    IB.forage()
    print(im.size, len(rects))


def im_all(P):                                                              # an egg in one, to see it sit
    im = Image.new("RGBA", (27, 24), (0, 0, 0, 0)); return nesticon()


if __name__ == "__main__":
    main()
