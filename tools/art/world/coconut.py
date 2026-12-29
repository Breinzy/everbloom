"""Coconut Island: an hour and a half past the lighthouse, if the Dumpling's in the mood. Two
screens wide and two and a bit tall (390 x 672), with the sea most of the way round it.

  the top     jungle on black cliffs, a waterfall down the middle into a warm green lagoon;
              on the left a gorge hung with vines, on the right a clearing with a flat stone in it
  the middle  palms, bananas, a hammock, and a brook with a plank across it
  the bottom  a long pale beach: a jetty, a wreck, a big stone face, and the turtles' end

    python3 -m world.coconut [--look out.png]             (from tools/art)
"""
import math
import os
import random
import sys

from PIL import Image

from pixel import render
from world import forest as F, shore as SH, townprops as TP, habitats as H_
from world.paint import rgba, mix, shade, puffs
from world.town import Sprite

W, H = 390, 672
SW = 195
PIER = (110, 126, 556, 616)          # x0, x1, the beach end, the far end
BOAT = (130, 588)
FALL = (190, 222)                    # the waterfall, side to side
LAGOON = (206, 196, 70, 31)
CLIFF = (84, 140)                    # the top and the foot of it
BRIDGE = (78, 94)                    # the plank over the brook
STAGE = (318, 214)                   # the flat stone the cockatoo has picked out
VINES = (56, 178)
NEST = (312, 520)
FACE = (262, 452)
WRECK = (36, 492)
HAMMOCK = (286, 330)
SPRING = (58, 372, 20, 10)
JG = [(166, 222, 108), (118, 196, 96), (84, 170, 92), (58, 140, 86)]              # greener than anything at home
ROCK = [(158, 134, 140), (122, 100, 116), (90, 74, 96), (62, 52, 76), (42, 36, 56)]
JLEAF = [(150, 216, 106), (88, 174, 92), (50, 132, 86), (32, 98, 76)]
JLEAF2 = [(196, 230, 110), (132, 196, 88), (80, 154, 82), (48, 112, 74)]
JOUT = (18, 58, 54)


def half(y):
    """How far the island goes either side of its middle, row by row."""
    if y < 210:
        return 260
    if y < 330:
        t = (y - 210) / 120
        return 260 + (180 - 260) * t * t * (3 - 2 * t)
    t = min(1, (y - 330) / 246)
    return 180 * max(0, 1 - t ** 4.2) ** (1 / 4.2) if t < 1 else 0


def brook_y(x):
    """The brook, from the lagoon out to the sea on the left."""
    t = max(0, min(1, (150 - x) / 150))
    return 212 + 86 * t + 7 * math.sin(x / 17)


def build():
    rnd = random.Random(88)
    n1, n2, n3 = SH.noise(5, 26), SH.noise(9, 9), SH.noise(14, 14)
    g = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(g, rnd)
    swap = {tuple(a): b for a, b in zip(F.GRASS, JG)}
    p = g.load()
    for y in range(H):
        for x in range(W):
            c = swap.get(p[x, y][:3])
            if c:
                p[x, y] = rgba(c)
    land = lambda x, y: abs(x + .5 - W / 2) < half(y) + (n1(x, y) - .5) * 16
    sea = {(x, y) for y in range(-20, H + 60) for x in range(-60, W + 60) if not land(x, max(0, y)) or y > 600}
    dist = {}
    inner = {(x, y) for y in range(60, H) for x in range(-60, W + 60) if (x, y) not in sea}
    dist = SH.shore_distance(inner)
    # ---------------------------------------------------------------- the sand
    for (x, y), d in dist.items():
        if not 0 <= x < W or y < 300 and d > 60 or y < 210:
            continue
        wide = 15 + max(0, (y - 420)) * .72
        if d < wide * (.72 + .56 * n1(x, y)) or y > 476 + 26 * n1(x * 1.3, y):
            r = rnd.random()
            c = SH.SAND[1] if r < .84 else SH.SAND[0] if r < .92 else SH.SAND[2]
            if n2(x * 2, y * 3) > .74 and (x + y) % 2:
                c = SH.SAND[2]
            if d < 7 + 3 * n2(x, y):
                c = SH.WET_SAND[1] if d < 3 else SH.WET_SAND[0]
            p[x, y] = rgba(c)
    sandy = lambda x, y: 0 <= x < W and 0 <= y < H and p[x, y][:3] in (SH.SAND + SH.WET_SAND)
    for y in range(202, H - 1):                                 # where the grass gives out: a ragged, dotted edge
        for x in range(W):
            if sandy(x, y) and p[x, y - 1][:3] in JG:
                p[x, y] = rgba(mix(SH.SAND[2], JG[2], .5) if x % 3 else SH.SAND[2])
    # ---------------------------------------------------------------- paths of trodden sand
    def track(pts, w):
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            n = int(math.hypot(bx - ax, by - ay) * 2) + 1
            for i in range(n + 1):
                cx, cy = ax + (bx - ax) * i / n, ay + (by - ay) * i / n
                r = w + 1.6 * n3(cx, cy)
                for yy in range(int(cy - r * .7) - 1, int(cy + r * .7) + 2):
                    for xx in range(int(cx - r) - 1, int(cx + r) + 2):
                        if 0 <= xx < W and 0 <= yy < H and p[xx, yy][:3] in JG:
                            dd = ((xx - cx) / r) ** 2 + ((yy - cy) / (r * .7)) ** 2
                            if dd < .75 or dd < 1.05 and (xx + yy) % 2:
                                p[xx, yy] = rgba(SH.SAND[1] if (xx * 7 + yy * 3) % 11 else SH.SAND[2])
    track([(150, 490), (168, 440), (190, 390), (188, 330), (206, 270), (204, 240)], 8)
    track([(190, 330), (130, 320), (88, 312), (86, 262), (74, 214)], 6.5)
    track([(200, 280), (262, 262), (306, 244)], 6.5)
    track([(190, 360), (250, 352), (290, 356)], 6)
    # ---------------------------------------------------------------- the cliffs, and the jungle on top of them
    top = [CLIFF[0] + int(10 * n1(x, 3) - 4 * math.sin(x / 37)) for x in range(W)]
    foot = [CLIFF[1] + int(12 * n1(x + 90, 7)) + (int(10 * max(0, 1 - abs(x - 206) / 80))) + (24 if x < 24 else 0) for x in range(W)]
    for x in range(W):
        for y in range(0, top[x]):
            p[x, y] = rgba(JLEAF[3] if n2(x, y) > .4 else mix(JLEAF[3], JOUT, .5))
        for y in range(top[x], foot[x]):
            t = (y - top[x]) / (foot[x] - top[x])
            col = int(x / 7 + 2.4 * n2(x * .7, y * .4))
            v = (n2(x * 1.4, y * .5) * 1.2 + t * 1.5 + (.7 if col % 2 else 0) + (.7 if (x + 3 * n2(x, y)) % 7 < 1.2 else 0))
            p[x, y] = rgba(ROCK[max(0, min(4, int(v)))])
            if y - top[x] < 3 + 9 * n3(x * 2.4, 5) and (y - top[x] < 3 or (x + y) % 5):
                p[x, y] = rgba(JG[1] if y - top[x] < 2 else JG[2] if (x + y) % 2 else JG[3])
        for d in range(5):                                      # the shade at the foot of it
            if (x + d) % 2 or d < 3:
                px = p[x, foot[x] + d]
                p[x, foot[x] + d] = rgba(mix(px[:3], (30, 60, 70), .42 - d * .07))
    # ---------------------------------------------------------------- the lagoon, its brook, and the sea
    fx0, fx1 = FALL
    cx, cy, rx, ry = LAGOON
    lag = SH.wobbly(cx, cy, rx, ry, .07, .05, 3)
    pix = {(x, y) for y in range(140, 330) for x in range(0, W) if lag(x, y) or x < 158 and abs(y - brook_y(x)) < 7.5 + 2 * n1(x, y)}
    GREEN = [(226, 250, 232), (150, 230, 206), (104, 208, 190), (70, 180, 176), (46, 146, 158), (34, 118, 140)]
    pool = SH.water(g, None, pal=GREEN, bands=(5, 14, 24), seed=4, pix={q for q in pix if q not in sea}, bank=(96, 92, 92), grass=JG)
    sx, sy, srx, sry = SPRING
    warm = SH.water(g, SH.wobbly(sx, sy, srx, sry, .06, .04, 1), pal=[(255, 252, 240), (190, 238, 226), (146, 220, 214), (112, 196, 200), (90, 160, 170), (80, 146, 160)], bands=(4, 9, 99), seed=8, bank=(120, 104, 112), grass=JG)
    near = {q for q in sea if -40 <= q[0] < W + 40 and 180 < q[1] < H + 40}
    tide = SH.water(g, None, pal=SH.SEA, bands=(9, 24, 46), seed=11, pix=near)
    sea = {(x, y) for x, y in near if 0 <= x < W and 0 <= y < H}
    for (x, y) in sea:                                          # surf, not a pond's bank, wherever it meets the sand
        for dx, dy in ((0, -1), (0, -2), (0, 1), (1, 0), (-1, 0)):
            q = (x + dx, y + dy)
            if q not in sea and 0 <= q[0] < W and 0 <= q[1] < H and q not in pool:
                p[q] = rgba(mix(SH.SEA[1], SH.WET_SAND[0], .45))
    for (x, y) in list(sea):
        if any((x + dx, y + dy) not in sea and 0 <= x + dx < W and 0 <= y + dy < H and (x + dx, y + dy) not in pool for dx, dy in ((0, -1), (0, 1), (1, 0), (-1, 0))) and (x + y) % 4:
            p[x, y] = rgba(SH.SEA[0])
    for i in range(80):
        x, y = rnd.randrange(4, W - 8), rnd.randrange(330, H - 4)
        if all((x + k, y + j) in sea for k in range(-3, 8) for j in (-4, 0, 6)):
            for k in range(3 + i % 3):
                p[x + k, y - (1 if 0 < k < 2 + i % 3 else 0)] = rgba(SH.SEA[1] if i % 3 else SH.SEA[0])
    # the waterfall: a river over the top of the cliff, straight down, and a boil of white where it lands
    fy = int(cy - ry) + 9
    for y in range(0, fy + 3):
        for x in range(fx0 - 4, fx1 + 5):
            wob = 1.6 * math.sin(y / 9) + n2(x, y) * 1.5
            if fx0 - (y < top[x]) * 2 + wob <= x <= fx1 + (y < top[x]) * 2 + wob - 1:
                edge_ = min(x - fx0 - wob, fx1 + wob - x)
                if y < top[x] - 1:
                    p[x, y] = rgba(GREEN[1] if (x * 2 + y + int(3 * math.sin(y / 5))) % 19 < 2 and edge_ > 3 else GREEN[2] if edge_ > 2 else GREEN[3])
                else:
                    k = (x * 5 + int(2 * math.sin(x))) % 9
                    p[x, y] = rgba(GREEN[2] if edge_ < 1.6 else GREEN[0] if k < 2 else GREEN[1] if k < 6 else mix(GREEN[1], GREEN[2], .5))
            elif y >= top[x]:
                p[x, y] = rgba(ROCK[4] if (x + y) % 2 or fx0 - 2 < x < fx1 + 2 else ROCK[3])
    for x in range(fx0 - 9, fx1 + 10):
        for y in range(fy - 5, fy + 9):
            d = ((x + .5 - (fx0 + fx1) / 2) / 25) ** 2 + ((y - fy - 1) / 6.4) ** 2
            if d < 1 + .3 * n2(x * 3, y * 3) and ((x * 3 + y * 7) % 5 or d < .6):
                p[x, y] = rgba((255, 255, 255) if d < .5 or (x + y) % 3 == 0 else GREEN[0])
    # ---------------------------------------------------------------- things that never move
    x0, x1, y0, y1 = PIER
    F.bridge(g, x0, x1, y0, y1)
    boat = TP.boat().img
    shade(g, (BOAT[0] + 2, BOAT[1] + 10, BOAT[0] + 34, BOAT[1] + 16), (.78, .82, .88))
    g.alpha_composite(boat, BOAT)
    by = brook_y(sum(BRIDGE) / 2)
    F.bridge(g, BRIDGE[0], BRIDGE[1], int(by - 13), int(by + 13))
    for x, y, kind in ((196, 560, "shell0"), (232, 540, "star"), (160, 520, "shell1"), (92, 524, "shell0"), (270, 566, "shell1"), (344, 486, "star"), (76, 560, "star"), (214, 500, "shell1"), (356, 420, "shell0")):
        im = SH.starfish() if kind == "star" else SH.shell(int(kind[-1]))
        if (x, y) not in sea:
            g.alpha_composite(im, (x, y))
    for a, b in ((258, 548), (174, 506)):
        d = SH.driftwood(a, 24)
        shade(g, (a, b + 4, a + d.width, b + 8), (.85, .85, .88)); g.alpha_composite(d, (a, b))

    # ---------------------------------------------------------------- everything that stands up
    sprites, props, blockers = {}, [], []

    def prop(name, img, x, base, wind=None, fade=False, sh=None, block=None, **kw):
        """x is its middle, base the row it stands on"""
        sprites.setdefault(name, img)
        im = sprites[name]
        q = dict({"sprite": name, "x": int(x - im.width // 2), "y": int(base - im.height + 1), "base": int(base)}, **kw)
        if wind:
            q["wind"] = list(wind)
        if fade:
            q["fade"] = True
        if sh:
            shade(g, (int(x - sh), int(base - max(2, sh // 4)), int(x + sh), int(base + max(2, sh // 4))))
        if block:
            blockers.append(("ellipse", int(x), int(base - 1), block, max(2, block // 2)))
        props.append(q)
        return q
    # the trees along the top, in two rows, and down the sides
    for i in range(3):
        sprites[f"ci_big{i}"] = F.round_tree(300 + i, JLEAF if i != 1 else JLEAF2, JOUT, r=17 + i, trunk_h=14)
        sprites[f"ci_palm{i}"] = H_.palm(20 + i, 52 + i * 5)
        sprites[f"ci_fern{i}"] = F.big_fern(700 + i)
    big = lambda x, base, i: prop(f"ci_big{i % 3}", None, x, base, fade=base > 150, sh=12 if base > 110 else None, block=6 if base > 110 else None, wind=(30, .5, 4.2))
    palm = lambda x, base, i, **kw: prop(f"ci_palm{i % 3}", None, x, base, fade=True, sh=11, block=4, wind=(34, 1.4, 3.6), **kw)
    for i in range(12):
        big(4 + i * 35 + (i % 3) * 4, 44 + (i * 17) % 10, i)
    for i, x in enumerate((10, 46, 82, 118, 156, 252, 290, 326, 362, 396)):
        big(x, 78 + (i * 13) % 11, i + 1)
    for i, x in enumerate((-4, 30, 66, 98, 136, 172, 242, 272, 308, 346, 382)):
        prop(f"ci_fern{i % 3}", None, x, 88 + (i * 7) % 8)
    for i, (x, base) in enumerate(((12, 236), (378, 196), (372, 276), (142, 178), (268, 168), (364, 340), (22, 340))):
        big(x, base, i)
    for i, (x, base) in enumerate(((116, 356), (240, 312), (334, 316), (152, 262), (30, 432), (356, 402), (206, 424), (112, 452), (322, 432), (76, 470), (186, 474), (268, 252), (296, 476), (364, 470))):
        palm(x, base, i)
    for i in range(3):
        sprites[f"ci_hib{i}"] = H_.hibiscus(i + 1)
        sprites[f"ci_leaf{i}"] = bigleaf(i)
    for i, (x, base) in enumerate(((112, 206), (286, 200), (352, 236), (146, 340), (222, 352), (318, 392), (64, 414), (246, 404), (38, 268), (176, 296), (346, 268), (128, 420), (280, 292))):
        prop(f"ci_hib{i % 3}", None, x, base, sh=9, block=7)
    for i, (x, base) in enumerate(((20, 210), (100, 172), (92, 226), (300, 176), (346, 186), (160, 316), (228, 300), (262, 330), (330, 356), (42, 318), (140, 392), (216, 392), (290, 418), (356, 360), (106, 400), (174, 254), (246, 246), (20, 392))):
        prop(f"ci_fern{i % 3}", None, x, base, wind=(10, .7, 2.4))
    for i, (x, base) in enumerate(((132, 232), (288, 232), (26, 296), (366, 312), (160, 372), (240, 372), (92, 432), (344, 446), (124, 290), (308, 296))):
        prop(f"ci_leaf{i % 3}", None, x, base, wind=(20, .9, 3), sh=7, block=4)
    for i, (x, base) in enumerate(((172, 418), (300, 316), (62, 336))):
        prop(f"ci_nana{i % 2}", banana(i), x, base, sh=8, block=5, wind=(28, .8, 3.4))
        sprites[f"ci_bare{i % 2}"] = banana(i, picked=True)                     # once she's had the bananas
    # the gorge: a great leaning tree, and its vines
    v = vines(); sprites["ci_vines"] = v
    props.append({"sprite": "ci_vines", "x": VINES[0] - v.width // 2, "y": VINES[1] - 6 - v.height, "base": VINES[1] - 8, "wind": [v.height - 6, -1.2, 3.8]})
    blockers.append(("rect", VINES[0] - 34, VINES[1] - 34, VINES[0] + 34, VINES[1] - 10))
    # the flat stone, with torches
    st = stage(); shade(g, (STAGE[0] - 26, STAGE[1] - 4, STAGE[0] + 28, STAGE[1] + 5))
    prop("ci_stage", st, STAGE[0], STAGE[1]); blockers.append(("ellipse", STAGE[0], STAGE[1] - 9, 25, 8))
    t = torch()
    for x, y in ((STAGE[0] - 34, STAGE[1] + 6), (STAGE[0] + 34, STAGE[1] + 6), (100, 548), (138, 548), (270, 346), (334, 352)):
        prop("ci_torch", t, x, y, block=2, glow=[[x, y - 24, 26, .5]])
    prop("ci_hammock", H_.hammock(), HAMMOCK[0] + 16, HAMMOCK[1] + 16, sh=18); blockers.append(("rect", HAMMOCK[0] - 4, HAMMOCK[1] + 8, HAMMOCK[0] + 36, HAMMOCK[1] + 16))
    f = face(); shade(g, (FACE[0] - 17, FACE[1] - 4, FACE[0] + 20, FACE[1] + 4))
    prop("ci_face", f, *FACE); blockers.append(("ellipse", FACE[0], FACE[1] - 5, 16, 6))
    w = wreck(); shade(g, (WRECK[0] - 24, WRECK[1] - 4, WRECK[0] + 28, WRECK[1] + 4))
    prop("ci_wreck", w, *WRECK); blockers.append(("ellipse", WRECK[0], WRECK[1] - 5, 25, 7))
    n = nest(); prop("ci_nest", n, *NEST); props[-1]["base"] = NEST[1] - 8
    for i, (x, y, bw, bh) in enumerate(((150, 176, 20, 14), (262, 186, 22, 15), (136, 212, 15, 11), (276, 206, 16, 11), (36, 380, 15, 10), (78, 384, 14, 9), (250, 166, 18, 14), (164, 168, 18, 13), (352, 548, 18, 12), (24, 524, 16, 11))):
        b = F.boulder(900 + i, bw, bh, moss=i < 6)
        prop(f"ci_rock{i}", b, x, y); blockers.append(("ellipse", x, y - 3, bw // 2 - 1, 3))
    s = F.sign("up"); prop("sign", s, 152, 540, block=3)
    gull = SH.gull(); prop("ci_gull", gull, 222, 566); prop("ci_gull", gull, 340, 560)
    for i, (x, base) in enumerate(((58, 540), (330, 560), (246, 486), (366, 510), (140, 484), (20, 470))):
        t_ = SH.beach_grass(600 + i); prop(f"ci_bgrass{i % 3}", t_, x, base, wind=(t_.height - 1, 1.2, 2))
    return g, sprites, props, blockers, dict(sea=sea, pool=pool, warm=warm, foot=foot, top=top)


# ------------------------------------------------------------------ the pieces
def bigleaf(seed):
    """Leaves as big as umbrellas, on stalks."""
    s = Sprite(30, 28)
    rnd = random.Random(seed)
    for a, L in sorted(((-2.5, 12), (-.65, 12), (-1.95, 15), (-1.2, 15), (-1.57, 11)), key=lambda q: q[1], reverse=True):
        a += rnd.uniform(-.1, .1)
        ex, ey = 15 + math.cos(a) * L, 26 + math.sin(a) * L * 1.15
        for i in range(20):
            s.put(int(15 + (ex - 15) * i / 20), int(26 + (ey - 26) * i / 20), JLEAF[3])
        ca, sa = math.cos(a * .6 - .6), math.sin(a * .6 - .6)

        def leaf(x, y, ex=ex, ey=ey, ca=ca, sa=sa):
            u, v = (x + .5 - ex) * ca + (y + .5 - ey) * sa, -(x + .5 - ex) * sa + (y + .5 - ey) * ca
            return (u / 6.6) ** 2 + (v / 4.3) ** 2 <= 1

        def col(x, y, ex=ex, ey=ey, ca=ca, sa=sa):
            v = -(x + .5 - ex) * sa + (y + .5 - ey) * ca
            u = (x + .5 - ex) * ca + (y + .5 - ey) * sa
            return JLEAF2[0] if abs(v) < .55 else (JLEAF[0] if v < 0 else JLEAF[1]) if int(u + 20) % 4 else JLEAF[2]
        s.part(leaf, col, JOUT)
    return s.img


def banana(seed, picked=False):
    s = Sprite(40, 50)
    s.part(lambda x, y: 18 <= y <= 48 and abs(x + .5 - 20) < 2.6 + (y - 18) * .03, lambda x, y: (178, 196, 108) if x < 20 else (134, 160, 86) if y % 6 else (106, 130, 74), (60, 84, 52))
    for a, L in ((math.pi + .1, 17), (-.1, 17), (-2.4, 17), (-.74, 17), (-1.57, 14)):
        pts = [(20 + math.cos(a) * L * t / 14, 18 + math.sin(a) * L * t / 14 * .85 + 11 * (t / 14) ** 2, t / 14) for t in range(15)]
        near = lambda x, y, pts=pts: min((((x + .5 - a_) ** 2 + (y + .5 - b_) ** 2) ** .5 - 3.9 * math.sin(math.pi * min(1, .16 + t * .86)), b_) for a_, b_, t in pts)
        s.part(lambda x, y, near=near: near(x, y)[0] <= 0, lambda x, y, near=near: JLEAF2[0] if abs(y + .5 - near(x, y)[1]) < .6 else JLEAF[0] if y + .5 < near(x, y)[1] else JLEAF[1] if (x + y) % 4 else JLEAF[2], JOUT)
    for i, (x, y) in enumerate(() if picked else ((16, 25), (19, 26), (22, 26), (17, 29), (21, 30))):
        s.part(lambda a, b, x=x, y=y: abs(a - x) <= 1 and 0 <= b - y <= 4, lambda a, b, x=x: (255, 232, 110) if a <= x else (240, 190, 70), (122, 84, 40))
    return s.img


def vines():
    """A big branch across the gorge, and everything that hangs off it."""
    s = Sprite(96, 92)
    s.part(lambda x, y: abs(y + .5 - (13 + 5 * math.sin(x / 30))) < 4.2 - abs(x - 40) * .02, lambda x, y: (150, 104, 76) if (y - int(5 * math.sin(x / 30))) < 12 else (112, 74, 60) if (x + y) % 6 else (86, 56, 52), (48, 30, 40))
    for i, (x0, L) in enumerate(((8, 40), (20, 62), (33, 48), (48, 72), (62, 52), (76, 66), (88, 38))):
        y0 = 15 + int(5 * math.sin(x0 / 30))
        for y in range(y0, y0 + L):
            x = x0 + round(1.6 * math.sin(y / 9 + i))
            s.put(x, y, JLEAF[1]); s.put(x + 1, y, JLEAF[3])
            if (y + i * 3) % 7 == 0:
                d = 1 if (y // 7 + i) % 2 else -1
                for k, c in ((1, JLEAF[0]), (2, JLEAF[1]), (3, JLEAF[2])):
                    s.put(x + d * k + (1 if d > 0 else 0), y - (k == 1), c); s.put(x + d * k + (1 if d > 0 else 0), y + 1, JLEAF[2])
        if i % 2:
            for dx, dy, c in ((0, 0, (255, 150, 186)), (1, 0, (255, 196, 214)), (0, 1, (232, 92, 140)), (1, 1, (255, 226, 110)), (2, 1, (255, 150, 186)), (-1, 1, (255, 150, 186)), (0, 2, (232, 92, 140)), (1, 2, (232, 92, 140))):
                s.put(x0 + dx, y0 + L + dy - 1, c)
    img = s.img
    for i, x in enumerate((0, 30, 62)):
        t, _ = puffs([(12, 9, 8), (22, 8, 7), (17, 5, 6), (6, 11, 5)], JLEAF, JOUT, seed=40 + i)
        img.alpha_composite(t.crop((0, 0, min(t.width, 96 - x), t.height)), (x, 0))
    return img


def stage():
    """A flat round stone, just the size for a cockatoo and one other."""
    s = Sprite(56, 26)
    s.part(lambda x, y: ((x + .5 - 28) / 27) ** 2 + ((y + .5 - 16) / 9.4) ** 2 <= 1, lambda x, y: ROCK[2] if y < 20 else ROCK[3], ROCK[4])
    s.part(lambda x, y: ((x + .5 - 28) / 27) ** 2 + ((y + .5 - 10) / 8.6) ** 2 <= 1, lambda x, y: (206, 190, 188) if ((x + .5 - 24) / 18) ** 2 + ((y + .5 - 8) / 5) ** 2 < 1 else (178, 158, 162) if (x * 3 + y * 5) % 13 else ROCK[1], ROCK[4])
    for a in range(0, 360, 30):                              # a ring of little marks somebody cut, a long time ago
        x, y = 28 + 19 * math.cos(math.radians(a)), 10 + 5.4 * math.sin(math.radians(a))
        s.put(int(x), int(y), ROCK[1]); s.put(int(x) + 1, int(y), ROCK[1])
    return s.img


def torch():
    s = Sprite(9, 30)
    s.box(3, 9, 5, 29, lambda x, y: (206, 160, 104) if x == 4 and y % 5 else (150, 104, 70), (86, 56, 46))
    s.part(lambda x, y: 8 <= y <= 12 and abs(x - 4) <= 3 - (y - 8) * .4, lambda x, y: (176, 126, 84), (86, 56, 46))
    s.part(lambda x, y: ((x + .5 - 4.5) / (3 - max(0, 5 - y) * .4)) ** 2 + ((y + .5 - 5) / 4.4) ** 2 <= 1 if y > 0 else False, lambda x, y: (255, 244, 170) if y > 4 and abs(x - 4) < 2 else (255, 190, 80), (232, 104, 60))
    return s.img


def face():
    """A great stone head, up to its chin in the sand. It's got Felix's nose."""
    s = Sprite(38, 46)
    s.part(lambda x, y: y >= 2 and abs(x + .5 - 19) < 13.5 + (2.4 if 12 < y < 20 else 0) + (1.4 if y > 34 else 0) - max(0, 7 - y) * 1.2, lambda x, y: ROCK[0] if x < 14 else (142, 118, 128) if x < 25 else ROCK[1], ROCK[4])
    s.part(lambda x, y: 13 <= y <= 17 and 7 <= x <= 31, lambda x, y: ROCK[0] if y < 15 else ROCK[2], ROCK[3])
    for x0 in (9, 23):
        s.part(lambda x, y, x0=x0: 19 <= y <= 22 and x0 <= x <= x0 + 5, lambda x, y: ROCK[3], ROCK[4])
    s.part(lambda x, y: 17 <= y <= 31 and abs(x + .5 - 19) < 2 + (y - 17) * .2, lambda x, y: (176, 154, 158) if x < 19 else ROCK[1], ROCK[3])
    s.part(lambda x, y: 35 <= y <= 37 and 11 <= x <= 27, lambda x, y: ROCK[3], ROCK[4])
    for x in range(5, 33):                                   # moss on its hair, and sand round its chin
        for y in range(1, 4 + (x * 7) % 4):
            if s.img.getpixel((x, y))[3]:
                s.put(x, y, JG[1] if y < 3 else JG[2])
    for x in range(2, 37):
        for y in range(43 + (x * 5) % 3 - 1, 46):
            s.put(x, y, SH.SAND[1] if (x + y) % 4 else SH.SAND[2])
    for x, y in ((30, 8), (31, 9), (30, 10), (29, 11)):
        s.put(x, y, ROCK[3])
    return s.img


def wreck():
    """The front end of somebody's boat."""
    s = Sprite(60, 40)
    hull = lambda x, y: y >= 12 + max(0, 34 - x) * .28 and y <= 38 and x >= 6 + (y - 12) * .32 and x <= 52 - (38 - y) * .2
    s.part(hull, lambda x, y: (190, 132, 92) if (y - int(x * .16)) % 6 < 2 else (156, 102, 76) if (y - int(x * .16)) % 6 < 5 else (110, 70, 60), (62, 40, 46))
    for x0, y0, rx, ry in ((24, 30, 5, 4), (41, 26, 4, 5)):
        s.part(lambda x, y, x0=x0, y0=y0, rx=rx, ry=ry: ((x + .5 - x0) / rx) ** 2 + ((y + .5 - y0) / ry) ** 2 <= 1, lambda x, y: (54, 38, 52), (62, 40, 46))
    s.box(33, 0, 36, 22, lambda x, y: (206, 156, 106) if x == 34 else (156, 102, 76), (62, 40, 46))
    s.part(lambda x, y: 2 <= y <= 12 and 36 <= x <= 52 - abs(y - 7) * .9 + (y % 3), lambda x, y: (250, 240, 222) if (y // 3) % 2 else (236, 112, 112), (120, 60, 72))
    for x in range(4, 56):
        for y in range(36 + (x * 3) % 3, 40):
            s.put(x, y, SH.SAND[1] if (x + y) % 4 else SH.SAND[2])
    return s.img


def nest():
    """Warm sand, turned over by somebody's flippers, with a ring of shells round it so nobody treads there."""
    s = Sprite(46, 22)
    s.part(lambda x, y: ((x + .5 - 23) / 17) ** 2 + ((y + .5 - 12) / 7.4) ** 2 <= 1, lambda x, y: SH.SAND[0] if ((x + .5 - 20) / 11) ** 2 + ((y + .5 - 9) / 4) ** 2 < 1 else SH.SAND[1] if (x * 3 + y) % 7 else SH.SAND[2], SH.SAND[3])
    for i in range(14):
        a = i / 14 * 2 * math.pi
        x, y = int(23 + 20.6 * math.cos(a)), int(12 + 8.6 * math.sin(a))
        c = ((255, 186, 206), (255, 252, 246), (255, 226, 150))[i % 3]
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
            s.put(x + dx, y + dy, c if dy == 0 else mix(c, (120, 80, 100), .3))
    return s.img


def compose():
    g, sprites, props, _, _ = build()
    im = g.copy()
    for q in sorted(props, key=lambda q: q["base"]):
        i, x, y = sprites[q["sprite"]], q["x"], q["y"]
        a, b = max(0, -x), max(0, -y)
        if x + i.width <= 0 or y + i.height <= 0 or x >= W or y >= H:
            continue
        im.alpha_composite(i.crop((a, b, min(i.width, W - x), min(i.height, H - y))), (max(0, x), max(0, y)))
    return im


# ------------------------------------------------------------------ out to the game
def surf(sea):
    """The edge of the sea, a dot at a time, and which way the beach is: [x, y, dx, dy, ...], dx and dy in tenths."""
    out = []
    edge = sorted(((math.atan2(y - 380, x - 195), x, y) for x, y in sea if y > 300 and 0 < x < W - 1 and any((x + a, y + b) not in sea for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))))
    for i, (_, x, y) in enumerate(edge):
        if i % 2 or PIER[0] - 3 < x < PIER[1] + 3 and y > PIER[2] - 4:
            continue
        nx = sum(a for a in range(-5, 6) for b in range(-5, 6) if (x + a, y + b) not in sea)
        ny = sum(b for a in range(-5, 6) for b in range(-5, 6) if (x + a, y + b) not in sea)
        d = math.hypot(nx, ny)
        if d > 20:
            out += [x, y, round(nx / d * 10), round(ny / d * 10)]
    return out


def export(out):
    from world import zone_export as Z
    g, sprites, props, blockers, extra = build()
    sea, pool, warm, foot = extra["sea"], extra["pool"], extra["warm"], extra["foot"]
    x0, x1, y0, y1 = PIER
    wet = sea | pool | warm
    b0 = brook_y(sum(BRIDGE) / 2)

    def solid(x, y):
        xi, yi = int(x), int(y)
        if x < 6 or x > W - 6 or y > H - 6:
            return True
        if x0 + 3 <= x <= x1 - 3 and y0 <= y <= y1 - 2:
            return False
        if BRIDGE[0] + 2 <= x <= BRIDGE[1] - 2 and b0 - 15 <= y <= b0 + 15:
            return False
        if y < foot[min(W - 1, max(0, xi))] + 7:
            return True
        return any((xi + dx, yi + dy) in wet for dx in (-3, 0, 3) for dy in (-2, 0, 2))
    grid = Z.walk_grid(W, H, blockers, solid)
    sx, sy = STAGE
    nx, ny = NEST
    pier = [(x0 + x1) // 2, 596]
    zone = {
        "id": "island", "name": "Coconut Island", "title": "a waterfall, a lot of palm trees<br>and nobody else at all",
        "size": [W, H], "screen": [195, 422], "areas": [["The Waterfall", "The Waterfall"], ["Shipwreck Beach", "Shipwreck Beach"]], "cell": Z.CELL,
        "grid": grid, "props": props,
        "pond": {"glints": Z.glints(g, {q for q in sea if q[1] > 330}, 130, 21, (SH.SEA[3], SH.SEA[4], SH.SEA[5])) + Z.glints(g, pool, 50, 5, ((70, 180, 176), (46, 146, 158), (34, 118, 140))), "centre": [LAGOON[0], LAGOON[1]]},
        "water": Z.water_grid(W, H, [("s", sea), ("g", pool)]),
        "falls": [FALL[0], FALL[1], extra["top"][206], int(LAGOON[1] - LAGOON[3]) + 9],
        "who": {"monkey": [VINES[0], VINES[1] - 34], "piglet": [252, 606], "cockatoo": [sx, sy - 14], "turtle": [nx, ny - 9]},
        "spots": [
            {"id": "dumpling", "at": [BOAT[0] + 17, BOAT[1] + 7], "r": 18, "stand": pier, "face": "right", "text": "The Dumpling, having a rest."},
            {"id": "ci_monkey", "at": [VINES[0], VINES[1] - 40], "r": 26, "stand": [VINES[0] + 18, VINES[1] + 16], "face": "up", "text": "Vines, all the way across. Somebody’s been swinging on them."},
            {"id": "ci_cockatoo", "at": [sx, sy - 12], "r": 24, "stand": [sx, sy + 14], "face": "up", "text": "A big flat stone, worn smooth in the middle. It’d make a good dance floor."},
            {"id": "ci_piglet", "at": [252, 606], "r": 24, "stand": [236, 566], "face": "down", "text": "The sea, and a lot of rocks sticking out of it."},
            {"id": "ci_turtle", "at": [nx, ny - 10], "r": 22, "stand": [nx - 28, ny - 2], "face": "right", "text": "Warm sand, turned over, with a ring of shells round it. Best not to tread there."},
            {"id": "ci_face", "at": [FACE[0], FACE[1] - 24], "r": 20, "stand": [FACE[0], FACE[1] + 12], "face": "up", "text": "A very big stone face. It looks like it’s remembered something embarrassing."},
            {"id": "ci_wreck", "at": [WRECK[0], WRECK[1] - 14], "r": 22, "stand": [WRECK[0] + 10, WRECK[1] + 14], "face": "up", "text": "The front half of a boat. The name’s still on it: Unsinkable II."},
            {"id": "ci_hammock", "at": [HAMMOCK[0] + 16, HAMMOCK[1] + 6], "r": 18, "stand": [HAMMOCK[0] + 16, HAMMOCK[1] + 26], "face": "up", "text": "A hammock between two posts, exactly in the shade."},
            {"id": "ci_spring", "at": [SPRING[0], SPRING[1]], "r": 16, "stand": [SPRING[0] + 6, SPRING[1] + 20], "face": "up", "text": "A little warm spring. Toes in. Oh, that’s nice."},
            {"id": "ci_fall", "at": [206, 130], "r": 26, "stand": [206, 238], "face": "up", "text": "It comes all the way down from the top, and never once stops to think about it."},
            {"id": "sign", "at": [152, 528], "r": 11, "stand": [166, 544], "face": "left", "text": "It says: Welcome to Coconut Island. Population: 0. Somebody’s crossed out the 0 and put: Lots."},
        ],
        "butterflies": [[150, 300, 40, 16, .42, 0, "#8fd8ff", "#3a78d8"], [280, 360, 44, 14, .4, 1.4, "#fff3b0", "#f2c94c"], [80, 400, 30, 18, .46, 2.6, "#ffd6e8", "#e57aa6"], [230, 460, 40, 12, .5, 4, "#8fd8ff", "#3a78d8"]],
        "glimmer": [[20, 180, W - 20, 480, ["#fff8d0", "#c8f0a0"], 14]],
        "exits": [], "shore": surf(sea),
        "entries": {"boat": {"witch": pier, "pup": [pier[0], pier[1] - 16], "dir": "up"}, "start": {"witch": pier, "pup": [pier[0], pier[1] - 16], "dir": "up"}},
    }
    Z.write(out, "island", g, sprites, zone)
    seen, todo = set(), [(pier[0] // Z.CELL, pier[1] // Z.CELL)]
    while todo:
        c = todo.pop()
        if c in seen or not (0 <= c[0] < len(grid[0]) and 0 <= c[1] < len(grid)) or grid[c[1]][c[0]] == "1":
            continue
        seen.add(c)
        todo += [(c[0] + a, c[1] + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    for s in zone["spots"]:
        assert (s["stand"][0] // Z.CELL, s["stand"][1] // Z.CELL) in seen, f"island: {s['id']} can't be reached"
    print("reachable cells", len(seen), "of", sum(r.count("0") for r in grid))


if __name__ == "__main__":
    if "--look" not in sys.argv:
        export(os.path.join(os.path.dirname(__file__), "..", "..", "..", "game", "zone"))
    if "--look" in sys.argv:
        im = compose()
        im.resize((im.width * 3, im.height * 3), 0).save(sys.argv[sys.argv.index("--look") + 1])
