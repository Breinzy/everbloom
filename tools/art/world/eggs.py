"""The Everbloom's eggs. Every coat has a shell of its own: its colours are the coat's,
its pattern says which kind of animal (a fox's flame, a hedgehog's spines, an owl's
feathers), and a rare one shines. Three sizes: in the nest at the ranch, in the supper
scene, and close up, where the shell cracks and the top comes off.

    python3 -m world.eggs out.png        from tools/art: a sheet of them all, to look at
"""
import json
import math
import os
import random
import sys

from PIL import Image

from world.bigbits import outline, rows
from world.bigpals import COATS
from world.bigrig import mix, ramp

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
KINDS = ("fox", "bunny", "hedgehog", "redpanda", "fawn", "owl", "otter")
TIER = {(k, c["id"]): (c["tier"], c.get("sky")) for k, cs in json.load(open(os.path.join(ROOT, "game", "zone", "wild", "coats.json"))).items() for c in cs}
SIZES = {"big": (40, 50), "mid": (20, 25), "small": (12, 14)}


# ------------------------------------------------------------------ the patterns: u across the round of the shell (-1..1), v down it (0..1); a colour, or None for the shell's own
def flame(P, u, v, r):
    e = .66 + .11 * abs(((u * 2.4 + 9.3) % 1) * 2 - 1)                       # white below, in tongues, like the end of a tail
    if v > e:
        return P["c"]
    return P["e"] if v < .17 + .07 * abs(((u * 2.4 + .8) % 1) * 2 - 1) else None


def dapple(P, u, v, r):
    m = P["E"] if P["E"] != P["W"] else mix(P["W"], P["i"], .55)
    for x, y, s in ((-.42, .3, .2), (.3, .2, .13), (.5, .52, .23), (-.12, .6, .15), (-.62, .68, .14), (.16, .84, .15), (.02, .4, .08)):
        if ((u - x) / s) ** 2 + ((v - y) / (s * .62)) ** 2 < 1:
            return m
    return None


def spines(P, u, v, r):
    if v > .64 + .05 * abs(((u * 3 + 9) % 1) * 2 - 1):
        return P["f"]
    row = math.floor(v * 8); x = (u * 3.1 + (row % 2) * .5 + 9) % 1; y = v * 8 - row          # little quills, each to a pale point
    d = abs(x - .5) * 2
    if d < 1.12 - y * .95:
        return (P["t"] if y > .42 else None) if row % 2 or P["P"] == P["s"] else P["P"]
    return mix(P["s"], (70, 34, 60), .34)


def hoops(P, u, v, r):
    w = v + .035 * u * u
    for a, b, k in ((.13, .22, "w"), (.36, .5, "d"), (.62, .7, "w"), (.84, 2, "d")):
        if a < w < b:
            return P[k]
    return None


def spots(P, u, v, r):
    if v > .78 - .06 * math.cos(u * 3):
        return P["w"]
    s = P["S"] if P["S"] != P["f"] else (P["z"] if P["z"] != P["f"] else mix(P["f"], P["c"], .8))
    for x, y, q in ((-.5, .24, .1), (-.12, .15, .09), (.3, .24, .11), (.62, .4, .1), (.1, .37, .12), (-.32, .46, .12), (-.72, .52, .09), (.38, .58, .11), (-.04, .62, .1), (-.5, .7, .1), (.7, .68, .08)):
        if ((u - x) / q) ** 2 + ((v - y) / (q * .66)) ** 2 < 1:
            return s
    return None


def feathers(P, u, v, r):
    n = 7; row = math.floor(v * n); y = v * n - row; x = (u * 2.6 + (row % 2) * .5 + 9) % 1
    d = math.hypot((x - .5) * 2, y)
    if v > .8:
        return P["f"]
    if .74 < d < 1.02:
        return P["c"]
    if d >= 1.02:
        return P["d"]
    return P["v"] if row % 2 else None


def waves(P, u, v, r):
    for y, a in ((.3, .02), (.5, .035), (.68, .04)):
        e = y + a * math.sin(u * 6 + y * 20)
        if e < v < e + .055:
            return P["c"]
    return P["c"] if v > .84 + .03 * math.sin(u * 6) else None


KIND = {"fox": ("o", flame), "bunny": ("W", dapple), "hedgehog": ("s", spines), "redpanda": ("r", hoops), "fawn": ("f", spots), "owl": ("o", feathers), "otter": ("b", waves)}
STAR = ["..w..", "..w..", "wwYww", "..w..", "..w.."]
STAR3 = [".w.", "wYw", ".w."]
MOON = [".yy.", "yy..", "yy..", ".yyy"]
FLAKE = ["w.w.w", ".www.", "wwsww", ".www.", "w.w.w"]
BOLT = ["..Yy", ".Yy.", "Yyyy", "..y.", ".y.."]
MIST = [".wwww...", "wwwwwwww", "..wwwww."]
FLOWER = [".pp.pp.", "ppppppp", ".ppyPp.", "pPyYyPp", "ppPPPpp", ".pp.pp."]
FLOWER3 = [".p.", "pyp", ".p."]


def charms(kind, coat, size):
    """What a shell wears on top: gold glints for a rare one, the sky it came with, the tree's own blossom."""
    tier, sky = TIER[(kind, coat)]
    if tier == "common":
        return []
    big = size == "big"
    if tier == "rare":
        a, b = (STAR, STAR3) if size != "small" else (STAR3, None)
    elif tier == "bloom":
        a, b = (FLOWER, FLOWER3) if size != "small" else (FLOWER3, None)
    else:
        a, b = {"moon": (MOON, STAR3), "snow": (FLAKE, STAR3), "storm": (BOLT, STAR3), "fog": (MIST, None)}[sky]
        if size == "small":
            a, b = (STAR3 if sky != "storm" else ["yy", "y."], None)
    at = {"big": [(a, .3, .34), (a, .68, .56), (a, .36, .74), (b, .62, .24), (b, .22, .55), (b, .55, .87)],
          "mid": [(b or a, .32, .36), (a, .66, .6), (b, .42, .8)], "small": [(a, .54, .52)]}[size]
    return [(rows(q, {"w": (255, 253, 240), "p": (255, 214, 228), "P": (240, 128, 170)} if big or tier != "bloom" else {"p": (255, 236, 242)}), x, y) for q, x, y in at if q]


# ------------------------------------------------------------------ the shell
def shell(kind, coat, size="big"):
    w, h = SIZES[size]
    P = COATS[kind][coat]; key, pat = KIND[kind]; r = random.Random(kind + coat)
    im = Image.new("RGBA", (w, h)); px = im.load(); cells = {}
    for y in range(h):
        t = (y + .5) / h
        half = w / 2 * math.sqrt(max(0, 1 - (2 * t - 1) ** 2)) * (.9 + .2 * t if t < .5 else 1)
        half = min(w / 2, half * (.88 + .13 * min(1, t * 1.75)))                                      # narrower at the top
        for x in range(w):
            X = x + .5 - w / 2
            if abs(X) <= half:
                cells[x, y] = (X / half, t, X / (w / 2))
    tint = {}
    for (x, y), (s, v, sx) in cells.items():
        u = math.asin(max(-1, min(1, s))) / 1.3
        tint[x, y] = pat(P, u, v, r) or P[key]
        if isinstance(tint[x, y], list):
            tint[x, y] = tint[x, y][1]
    for (x, y), (s, v, sx) in cells.items():
        ny = (v - .54) * 1.9; nz = math.sqrt(max(0, 1 - sx * sx - ny * ny * .96))
        lit = -.44 * sx - .5 * ny + .75 * nz
        R = ramp(mix(tint[x, y], (255, 250, 244), .1))
        if size == "small":
            c = R[0] if lit > .84 else R[1] if lit > .3 else R[2]
        else:
            c = R[0] if lit > .9 else R[1] if lit > .46 else R[2] if lit > .02 else mix(R[3], R[2], .35)
            if .86 < lit <= .9:                                                                                 # a soft edge between
                c = mix(c, R[0], .5)
            elif .46 < lit <= .52:
                c = mix(c, R[2], .5)
        if s > .8 and ny > -.5 and size == "big" and lit < .3:
            c = mix(c, (255, 226, 214), .28)                                                                    # the nest's warm glow, round the far side
        px[x, y] = c + (255,)
    for q, x, y in charms(kind, coat, size):
        X, Y = round(x * w - q.width / 2), round(y * h - q.height / 2)
        for j in range(q.height):
            for i in range(q.width):
                p = q.getpixel((i, j))
                if p[3] and (X + i, Y + j) in cells:
                    px[X + i, Y + j] = mix(p[:3], px[X + i, Y + j][:3], .12) + (255,)
    gloss = {"big": [(12, 7), (13, 6), (14, 6), (11, 8), (12, 8), (10, 9), (11, 9), (10, 10), (9, 11), (10, 11), (9, 12), (9, 14), (8, 14)], "mid": [(6, 4), (7, 3), (5, 5), (5, 6)], "small": [(4, 3), (3, 4)]}[size]
    for x, y in gloss:
        if (x, y) in cells:
            px[x, y] = mix(px[x, y][:3], (255, 255, 255), .82) + (255,)
    return outline(im)


def plain():
    """Any egg at all: cream, with the tree's own flowers (for buttons and notes)."""
    COATS["fox"]["_"] = dict(COATS["fox"]["red"], o=(255, 236, 214), c=(255, 206, 222), e=(255, 206, 222)); TIER[("fox", "_")] = ("bloom", None)
    im = shell("fox", "_", "mid"); del COATS["fox"]["_"], TIER[("fox", "_")]
    return im


CRACK = [0, 1, 2, 3, 2, 1, 0, -1, -2, -3, -2, 0, 1, 3, 4, 3, 2, 0, -1, -2, 0, 2, 3, 2, 1, -1, -3, -4, -2, -1, 1, 2, 4, 3, 1, 0, -2, -3, -1, 0, 1, 0]
CRACK_Y = 23


def cap(im):
    """The top of the big shell, broken off along the crack (it comes out wearing it)."""
    top = im.copy()
    for x in range(im.width):
        e = CRACK_Y + CRACK[min(x, len(CRACK) - 1)]
        for y in range(e, im.height):
            top.putpixel((x, y), (0, 0, 0, 0))
        if im.getpixel((x, e))[3]:
            top.putpixel((x, e - 1), (58, 34, 50, 255))
    return top


def crack(n):
    """How far it's cracked: 1, 2 or 3 (right round), light showing through."""
    im = Image.new("RGBA", (42, 52)); w = {1: (15, 26), 2: (8, 33), 3: (1, 41)}[n]
    for x in range(*w):
        e = CRACK_Y + CRACK[min(x, len(CRACK) - 1)]
        im.putpixel((x, e), (58, 34, 50, 255))
        if n > 1 and x % 7 not in (0, 1):
            im.putpixel((x, e + 1), (255, 240, 170, 255))
    for x, y0, d in {1: [(20, 25, 1)], 2: [(20, 25, 1), (12, 21, -1), (29, 22, -1)], 3: [(20, 25, 1), (12, 21, -1), (29, 22, -1), (33, 27, 1), (6, 24, 1)]}[n]:       # side cracks
        for k in range(3 + n):
            im.putpixel((x + (k % 3 == 1), y0 + d * k), (58, 34, 50, 255))
    return im


# ------------------------------------------------------------------ the nest of roots, petals and moss
BARK = [(214, 160, 116), (178, 122, 88), (142, 92, 76), (104, 64, 66)]
PETAL = [(255, 232, 240), (252, 200, 218), (238, 160, 192), (212, 120, 164)]
MOSS = [(190, 222, 128), (146, 192, 104), (104, 156, 92)]


def rootnest(front, w=78, h=34):
    """Roots curled round into a bowl, lined with petals; the front of it, with moss on the rim."""
    im = Image.new("RGBA", (w, h)); px = im.load(); cx = w / 2 - .5; r = random.Random(7)
    k = w / 78

    def root(pts, th):
        """One root: a fat line, round, lit from above."""
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
            for i in range(n):
                x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
                for j in range(-int(th) - 1, int(th) + 2):
                    if abs(j) <= th and 0 <= int(x) < w and 0 <= int(y + j) < h:
                        f = j / th
                        t = 0 if f < -.45 else 1 if f < .2 else 2 if f < .75 else 3
                        if x > cx + w * .27 and t < 3:
                            t += 1
                        if t == 1 and (int(x / k) * 7 + int(y)) % 23 < 2:
                            t = 2
                        px[int(x), int(y + j)] = BARK[t] + (255,)

    def rim(X, drop, amp, ph):
        c0 = math.sqrt(max(0, 1 - X * X))
        return (9 + c0 * (6.5 + drop) + (1 - c0) * drop * .1 + math.sin(X * 7 + ph) * amp) * k
    if front:
        for drop, amp, ph, L, th in ((17, 1.0, .5, .62, 3.2), (12.5, 1.5, 2.6, .78, 3.4), (7.5, 1.7, 4.4, .9, 3.3), (2.6, 1.3, .2, .96, 3.1)):      # four of them, the lowest first
            xs = [-L + i * 2 * L / 40 for i in range(41)]
            root([(cx + X * (w / 2 - 2), rim(X, drop, amp, ph)) for X in xs], max(1.2, th * k))
        root([(cx + X * (w / 2 - 2), (15 + (X + .55) * 34) * k) for X in (-.6, -.45, -.3)], max(1, 2.2 * k))                                      # two that cross over
        root([(cx + X * (w / 2 - 2), (30 - (X - .2) * 26) * k) for X in (.2, .35, .5, .62)], max(1, 2.2 * k))
    else:
        for y in range(h):
            for x in range(w):
                X = (x - cx) / (w / 2 - 2)
                if abs(X) < 1 and (17 - math.sqrt(1 - X * X) * 10) * k <= y <= (17 + math.sqrt(1 - X * X) * 10) * k:
                    px[x, y] = PETAL[2] + (255,)
        for _ in range(int(120 * k)):                                                                 # petals, heaped
            x, y = r.randrange(3, w - 5), r.randrange(int(9 * k), int(28 * k)); c = PETAL[r.choice([0, 0, 1, 1, 1, 2, 3])]
            for dx, dy in ((0, 0), (1, 0), (2, 0), (1, 1), (0, -1), (1, -1)):
                q = (x + dx, y + dy)
                if 0 <= q[0] < w and 0 <= q[1] < h and px[q][3] and px[q][:3] in PETAL:
                    px[q] = c + (255,)
        xs = [-1 + i / 20 for i in range(41)]
        root([(cx + X * (w / 2 - 3), (17 - math.sqrt(max(0, 1 - X * X)) * 12 + math.sin(X * 6) * .8) * k) for X in xs], max(1.2, 2.6 * k))
    if front:
        for x in range(w):                                                                              # moss along the rim, and a few petals caught in it
            ys = [y for y in range(h) if px[x, y][3]]
            if not ys or math.sin(x * .21 / k + 1) < -.1:
                continue
            d = (1.4 + 1.8 * abs(math.sin(x * .5 / k)) + (1 if r.random() < .3 else 0)) * k
            for j in range(int(d + .99)):
                px[x, ys[0] + j] = MOSS[0 if j == 0 else 1 if j < d - 1 else 2] + (255,)
        for x, y in ((13, 18), (30, 23), (52, 21), (63, 17)) if k == 1 else ():
            for dx, dy, t in ((0, 0, 0), (1, 0, 0), (2, 0, 1), (0, 1, 1), (1, 1, 1), (2, 1, 2), (1, -1, 0)):
                px[x + dx, y + dy] = PETAL[t] + (255,)
    return outline(im)


def petals(i):
    """An armful of petals, to brush aside."""
    r = random.Random(60 + i); w, h = 34, 21
    im = Image.new("RGBA", (w, h)); px = im.load()
    cs = [(17 + math.cos(q) * 11.5 * d, 10.5 + math.sin(q) * 5.6 * d) for q, d in ((r.uniform(0, 6.28), math.sqrt(r.random())) for _ in range(60))]
    cs.sort(key=lambda c: c[1])
    for x, y in cs:
        a, t = r.uniform(0, math.pi), r.choice([0, 0, 1, 1, 1, 2])
        for j in range(-4, 5):
            for i2 in range(-4, 5):
                X, Y = i2 * math.cos(a) + j * math.sin(a), -i2 * math.sin(a) + j * math.cos(a)
                if (X / 3.7) ** 2 + (Y / 2.3) ** 2 <= 1 and 0 <= x + i2 < w and 0 <= y + j < h:
                    c = PETAL[min(3, t + (1 if Y > .9 else 0))]
                    if X > 2.2 and abs(Y) < .8:
                        c = PETAL[3]
                    px[int(x + i2), int(y + j)] = c + (255,)
    return outline(im, (176, 92, 134))


BIG = {**{f"egg_{k}_{c}": (lambda k=k, c=c: shell(k, c)) for k in KINDS for c in COATS[k]},
       **{f"egg_{k}_{c}_t": (lambda k=k, c=c: cap(shell(k, c))) for k in KINDS for c in COATS[k]},
       **{f"eggm_{k}_{c}": (lambda k=k, c=c: shell(k, c, "mid")) for k in KINDS for c in COATS[k]},
       **{f"ck_crack{n}": (lambda n=n: crack(n)) for n in (1, 2, 3)},
       "ck_root_back": lambda: rootnest(False), "ck_root_front": lambda: rootnest(True),
       "ck_rootm_back": lambda: rootnest(False, 46, 20), "ck_rootm_front": lambda: rootnest(True, 46, 20),
       **{f"ck_petals{i}": (lambda i=i: petals(i)) for i in range(4)}}
SMALL = {**{f"egg_{k}_{c}": (lambda k=k, c=c: shell(k, c, "small")) for k in KINDS for c in COATS[k]},
         "eggnest_back": lambda: rootnest(False, 25, 11), "eggnest_front": lambda: rootnest(True, 25, 11)}


if __name__ == "__main__":
    z = 4; S = Image.new("RGBA", (300, 60 * 7 + 90), (150, 200, 104, 255))
    for j, k in enumerate(KINDS):
        for i, c in enumerate(COATS[k]):
            S.alpha_composite(shell(k, c), (4 + i * 42, 4 + j * 60))
    y = 60 * 7 + 4
    for j, k in enumerate(KINDS):
        for i, c in enumerate(COATS[k]):
            S.alpha_composite(shell(k, c, "small"), (4 + i * 13, y + (j % 5) * 16) if j < 5 else (100 + i * 13, y + (j - 5) * 16))
            if j < 2:
                S.alpha_composite(shell(k, c, "mid"), (100 + i * 22, y + 34 + j * 27 - (j and 1)))
    S.alpha_composite(rootnest(False), (200, y)); S.alpha_composite(rootnest(True), (200, y + 9)); S.alpha_composite(petals(1), (262, y + 44)); S.alpha_composite(crack(3), (258, 4))
    S.resize((S.width * z, S.height * z), 0).convert("RGB").save(sys.argv[1])
