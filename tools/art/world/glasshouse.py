"""The butterfly house: a little round-shouldered glasshouse by the ranch's garden, and inside it.
Everything she's caught and kept lives in there (game/zone/bughouse.js).

    python3 -m world.glasshouse              writes zones/butterflies/ and the outside (wild/glass.png, .json)
    python3 -m world.glasshouse --look OUT   only a picture of it, with everything stood in its place
then python3 ink.py
"""
import json
import math
import os
import random
import sys

from PIL import Image

from world import decor as DC
from world.hearth import ZONE, new, outline, rgba
from world.paint import mix
from world.town import GLOW, Sprite

W, H = 195, 330
IRON = [(255, 255, 250), (236, 242, 240), (204, 218, 220), (164, 184, 192)]
IRON_OUT = (84, 104, 120)
PANE = [(232, 248, 250), (196, 232, 238), (166, 212, 224), (138, 190, 208)]
SKY = [(196, 230, 248), (212, 238, 250), (232, 246, 250)]
STONE = [(238, 230, 220), (214, 204, 198), (184, 172, 174), (150, 138, 148)]
STONE_OUT = (98, 86, 104)
SOIL = [(150, 106, 78), (128, 88, 66), (106, 72, 58), (84, 56, 50)]
MOSS = [(178, 216, 120), (146, 194, 100), (112, 164, 86), (82, 132, 76)]
FLAG = [(240, 226, 200), (226, 208, 180), (204, 184, 158), (176, 154, 134)]
WATER = [(214, 244, 252), (132, 206, 232), (92, 172, 214), (66, 138, 190)]
WATER_OUT = (52, 92, 130)
WOOD = [(226, 178, 126), (206, 156, 106), (180, 130, 88), (146, 102, 72)]
WOOD_OUT = (88, 56, 44)
VOID = (36, 62, 50)
FERN = [(158, 220, 132), (104, 184, 108), (66, 142, 92), (42, 102, 78)]
FERN_OUT = (28, 66, 58)
TEAL = [(150, 226, 200), (92, 188, 168), (58, 146, 140), (40, 108, 114)]
PINKS = [(255, 214, 230), (248, 162, 196), (224, 112, 156)]
YELS = [(255, 246, 190), (255, 220, 110), (238, 172, 70)]
BLUES = [(222, 232, 255), (164, 190, 248), (110, 140, 220)]
WHITES = [(255, 255, 255), (246, 238, 246), (214, 200, 220)]
REDS = [(255, 190, 170), (246, 120, 104), (206, 74, 82)]
TOP, FACE = 8, 86                                     # the back wall: its top, and where its foot meets the floor
FRONT = 306                                           # where the front wall starts
DOOR = (84, 111)
POND = (143, 196, 30, 18)


# ------------------------------------------------------------------ the outside
RUST = [(214, 200, 184), (190, 168, 152), (150, 122, 110)]
GRIME = [(176, 198, 176), (150, 178, 160), (126, 156, 144)]
DARK = [(58, 84, 78), (46, 70, 68)]


def outside(glow=False, mended=3):
    """Two rounded wings and a dome in the middle, all glass and white iron, with a butterfly on top.
    mended: 3 as good as new; 0, 1 and 2 as she finds it and on the way back: holes, boards, muck and ivy."""
    w, h = 92, 60
    s = Sprite(w, h)
    gy, cx = h - 3, 45.5
    rnd = random.Random(12)
    wing = lambda x, y: 2 <= x <= w - 3 and y <= gy and (y >= 32 or ((x - cx) / 44) ** 2 + ((y - 32) / 13) ** 2 <= 1)
    dome = lambda x, y: abs(x - cx) <= 19.5 and y <= gy and (y >= 26 or ((x - cx) / 20) ** 2 + ((y - 26) / 19) ** 2 <= 1)
    leaves = {}
    for i in range(16):
        bx, r = 5 + i * 5.5 + rnd.uniform(-1, 1), rnd.uniform(4, 8 if 5 < i < 11 else 6.5)
        by = gy - 5 - rnd.uniform(0, 9)
        for y in range(int(by - r), gy + 1):
            for x in range(int(bx - r), int(bx + r) + 1):
                if (x + .5 - bx) ** 2 + (y + .5 - by) ** 2 <= r * r or (y > by and abs(x - bx) < r * .8):
                    leaves[(x, y)] = 0 if (x - bx) + (y - by) < -r * .4 else 1 if (x * 3 + y * 5) % 7 else 2
    for p in rnd.sample(sorted(leaves), 34):
        leaves[p] = 3 + rnd.randrange(3)

    # every pane has a turn: when it's put right (1 to 3), and what's the matter with it till then
    todo = {}
    for i, (when, how) in enumerate(((2, "hole"), (3, "muck"), (1, "board"), (3, "board"), (1, "hole"), (2, "muck"), (3, "hole"), (1, "muck"), (2, "hole"), (3, "muck"), (1, "hole"), (2, "board"), (3, "hole"), (1, "board"), (2, "hole"))):
        todo[i] = (when, how)

    def pane(x, y, in_dome):
        if in_dome:
            return (0 if x < 35 else 1 if x < 56 else 2) + (0 if y < 14 else 3 if y < 26 else 6)
        return 9 + (0 if x < 11 else 1 if x < 20 else 2 if x < 46 else 3 if x < 71 else 4 if x < 80 else 5) % 6

    def broken(x, y, bars):                                                 # what's there instead of glass, if anything's the matter
        when, how = todo[pane(x, y, bars[0] > 30)]
        if mended >= when:
            return None
        n = (x * 7 + y * 13) % 11
        if how == "muck":
            return GRIME[0] if (x - y * .6) % 17 < 2 else GRIME[2] if n < 3 else GRIME[1]
        if how == "board":                                                    # two planks nailed over it, and the dark behind
            k = (y + (x // 3) * (1 if pane(x, y, bars[0] > 30) % 2 else -1)) % 13
            return WOOD[1] if k in (1, 2) else WOOD[2] if k == 3 else WOOD_OUT if k in (0, 4) else DARK[0] if n else GRIME[2]
        near = min(abs(x - b) for b in bars + (2, 89, 26, 65))                # a hole, with teeth of glass left round the edge
        return PANE[1] if near <= 1 + (y * 5 + x) % 4 // 2 else DARK[0] if (x + y) % 5 else DARK[1]

    def glass(x, y, bars, rib):
        if x in bars or rib:
            if mended < 3 and (x * 5 + y * 3) % 7 < 3 - mended:
                return RUST[(x + y) % 3]
            return IRON[0] if x < cx + 10 else IRON[1]
        if mended < 3:
            c = broken(x, y, bars)
            if c:
                k = leaves.get((x, y))
                return mix(FERN[min(k, 2)], DARK[0], .45) if k is not None and c in DARK else c
        k = leaves.get((x, y))
        if k is not None:
            c = ((255, 176, 204), (255, 232, 130), (214, 190, 255))[k - 3] if k > 2 else FERN[k]
            return mix(c, GLOW[1], .3) if glow else mix(c, (206, 238, 240), .2)
        if glow:
            return GLOW[0] if (x + y) % 9 == 0 else GLOW[1]
        d = (x - y * .6) % 17
        return PANE[0] if d < 2.4 else PANE[1] if x < cx + 6 else PANE[2]
    s.part(wing, lambda x, y: glass(x, y, (11, 20, 71, 80), y == 32), IRON_OUT)
    s.part(dome, lambda x, y: glass(x, y, (35, 56), y in (26, 14)), IRON_OUT)
    # ribs over the dome, curving in to the top
    for y in range(8, 26):
        half = 20 * math.sqrt(max(0, 1 - ((y - 26) / 19) ** 2))
        for k in (-.52, .52):
            s.put(round(cx + half * k), y, IRON[0] if k < 0 else IRON[1])
    # a low stone wall, and the door
    for a, b in ((2, 36), (55, w - 3)):
        s.box(a, gy - 6, b, gy, lambda x, y: STONE[0] if y == gy - 5 else STONE[3] if (x + (y // 3) * 4) % 9 == 0 or y == gy - 3 else STONE[1], STONE_OUT)
    s.box(37, 29, 54, gy, lambda x, y: IRON[0] if x in (38, 45, 46, 53) or y in (30, 44) else (GLOW[0] if glow else PANE[0] if (x - y) % 11 < 2 else PANE[1]), IRON_OUT)
    s.put(44, 46, (238, 186, 84)); s.put(47, 46, (238, 186, 84))
    # its weathervane: a butterfly
    for x, y in ((45, 6), (45, 5), (46, 6), (46, 5)):
        s.put(x, y, IRON_OUT)
    s.stamp(["kk.....kk", "kpPk.kPpk", "kpPPkPPpk", ".kPPkPPk.", ".kpk.kpk.", "..k...k.."], {"k": (120, 60, 100), "p": (255, 206, 226), "P": (244, 142, 184), ".": (0, 0, 0, 0)}, 41, 0)
    for a in ((1, -1), (1,), (-1,), ())[mended]:                            # planks nailed over the door
        for i in range(-10, 11):
            y = 43 + round(i * .55) * a
            for j, c in enumerate((WOOD_OUT, WOOD[0], WOOD[1], WOOD_OUT)):
                s.put(45 + i, y + j, c if abs(i) < 10 else WOOD_OUT)
            if abs(i) == 8:
                s.put(45 + i, y + 1, WOOD_OUT)
    # ivy, up from the ground: less of it each time she's been at it
    rnd = random.Random(5)
    for bx, tall in ((4, 34), (15, 20), (87, 38), (74, 24), (29, 26), (63, 18))[:(6, 4, 2, 0)[mended]]:
        x = bx
        for i in range(tall - mended * 7):
            y = gy - i
            x += rnd.choice((-1, 0, 0, 1)) if i % 2 else 0
            x = max(2, min(w - 3, x))
            if s.img.getpixel((x, y))[3] == 0:
                break
            s.put(x, y, FERN[3])
            if i % 3 == 0:
                for a, b, c in ((-2, 0, 1), (-1, -1, 0), (-1, 0, 1), (1, 1, 2), (2, 0, 1), (1, 0, 0)):
                    if 1 <= x + a < w - 1 and 0 <= y + b < h and s.img.getpixel((x + a, y + b))[3]:
                        s.put(x + a, y + b, FERN[c] if (a, b) != (2, 0) else FERN_OUT)
    return s.img


# ------------------------------------------------------------------ the inside: what's painted on the ground
def ell_in(x, y, cx, cy, rx, ry):
    return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2


def path_mid(y):
    return 97.5 + 9 * math.sin((y - 96) / 34)


def ground():
    im = Image.new("RGBA", (W, H), rgba(VOID))
    p = im.load()
    r = random.Random(4)
    patches = [(r.uniform(10, W - 10), r.uniform(FACE + 14, FRONT - 4), r.uniform(9, 21), r.uniform(4, 7.5)) for _ in range(20)]
    for y in range(FACE, FRONT):                      # beds of moss and soil, and a winding path of flagstones
        for x in range(6, W - 6):
            c = MOSS[1]
            for i, (ex, ey, ea, eb) in enumerate(patches):       # patches of sun and shade, soft at the edges
                d = ell_in(x, y, ex, ey, ea, eb)
                if d < .8 or d < 1.12 and (x + y) % 2:
                    c = MOSS[0] if i % 2 else mix(MOSS[1], MOSS[2], .65)
                    break
            if (x * 7 + y * 13) % 41 == 0:
                c = MOSS[2]
            elif (x * 11 + y * 5) % 67 == 0:
                c = MOSS[0]
            p[x, y] = rgba(c)
    for y in range(FACE, FACE + 12):                  # soil along the back, under the big plants
        for x in range(6, W - 6):
            if y < FACE + 7 + 3 * math.sin(x * .3):
                p[x, y] = rgba(SOIL[1] if (x * 5 + y * 3) % 11 else SOIL[0])
    for side in (0, 1):                               # and down both sides
        for y in range(FACE, FRONT):
            wd = 9 + 4 * math.sin(y * .09 + side * 2)
            for i in range(int(wd)):
                x = 6 + i if side == 0 else W - 7 - i
                p[x, y] = rgba(SOIL[1] if (x * 5 + y * 3) % 11 else SOIL[2] if (x + y) % 3 else SOIL[0])
    half = lambda y: 15 + 1.5 * math.sin(y * .23)
    for y in range(FACE + 14, FRONT):
        for x in range(6, W - 6):
            d = abs(x + .5 - path_mid(y))
            if y > FRONT - 26:
                d = min(d, abs(x + .5 - 97.5))
            if d < half(y) or ell_in(x, y, 97.5, 118, 34, 15) < 1:
                p[x, y] = rgba(FLAG[2])
    # the flagstones themselves, each a rounded slab with a lit edge
    stones = []
    for y0 in range(FACE + 12, FRONT, 9):
        for k in range(-5, 6):
            sx, sy = 97.5 + k * 13 + (6 if ((y0 - FACE) // 9) % 2 else 0) + r.uniform(-1.5, 1.5), y0 + 4 + r.uniform(-1, 1)
            stones.append((sx, sy, r.uniform(5.2, 6.2), r.uniform(3.3, 4.0), r.randrange(3)))
    on = [[p[x, y][:3] == FLAG[2] for y in range(H)] for x in range(W)]
    for sx, sy, rx, ry, t in stones:
        if not on[max(0, min(W - 1, int(sx)))][min(H - 1, int(sy))]:
            continue
        for y in range(int(sy - ry) - 1, int(sy + ry) + 2):
            for x in range(int(sx - rx) - 1, int(sx + rx) + 2):
                if 0 <= x < W and 0 <= y < FRONT and on[x][y]:
                    d = (abs((x + .5 - sx) / rx) ** 3 + abs((y + .5 - sy) / ry) ** 3)
                    if d < 1:
                        p[x, y] = rgba(FLAG[0] if (y - sy) < -ry * .45 else FLAG[1] if t else mix(FLAG[1], STONE[1], .5))
                        if (y - sy) > ry * .55:
                            p[x, y] = rgba(mix(FLAG[1], FLAG[2], .6))
    for x in range(6, W - 6):                         # where the path meets the moss, a darker lip, and tufts over it
        for y in range(FACE + 13, FRONT):
            if on[x][y] and not all(0 <= x + a < W and y + b < H and on[x + a][y + b] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                p[x, y] = rgba(FLAG[3] if (x + y) % 3 else MOSS[2])
    pond(im)
    for _ in range(46):                               # little flowers in the moss
        x, y = r.randrange(14, W - 14), r.randrange(FACE + 16, FRONT - 6)
        if on[x][y] or ell_in(x, y, POND[0], POND[1], POND[2] + 6, POND[3] + 6) < 1:
            continue
        C = r.choice((PINKS, YELS, BLUES, WHITES))
        if r.random() < .5:
            for a, b in ((0, -1), (-1, 0), (1, 0), (0, 1)):
                if not on[x + a][y + b]:
                    p[x + a, y + b] = rgba(C[0] if b < 0 or a < 0 else C[1])
            p[x, y] = rgba((255, 214, 110) if C is not YELS else (240, 150, 70))
        else:
            p[x, y] = rgba(C[1]); p[x, y + 1] = rgba(MOSS[3])
    # the glass sides, end on: a white rail with a post now and then
    for y in range(TOP, H - 18):
        for x0, lit in ((0, 1), (W - 6, 0)):
            for i in range(6):
                c = IRON_OUT if i in (0, 5) else IRON[0 if lit else 1] if i in (1, 2) else IRON[2]
                if (y - TOP) % 24 < 3 and 0 < i < 5:
                    c = IRON[3] if (y - TOP) % 24 == 2 else IRON[0]
                p[x0 + i, y] = rgba(c)
    # the front, with the way out in the middle of it
    for y in range(FRONT, FRONT + 7):
        for x in range(0, W):
            if DOOR[0] <= x < DOOR[1]:
                p[x, y] = rgba(FLAG[1] if y < FRONT + 5 else FLAG[3])
            else:
                p[x, y] = rgba(IRON_OUT if y in (FRONT, FRONT + 6) else IRON[0] if y == FRONT + 1 else IRON[1] if y < FRONT + 4 else IRON[2])
    for y in range(FRONT + 7, H):
        for x in range(W):
            p[x, y] = rgba(VOID)
    for y in range(FRONT + 7, FRONT + 14):
        for x in range(DOOR[0] + 2, DOOR[1] - 2):
            if abs(x - 97) < 13 - (y - FRONT - 7) * 1.4:
                p[x, y] = rgba(mix(FLAG[1], VOID, (y - FRONT - 6) / 8))
    for x in (DOOR[0] - 1, DOOR[1]):
        for y in range(FRONT, FRONT + 7):
            p[x, y] = rgba(IRON_OUT)
    # soft shade where the walls stand
    for x in range(6, W - 6):
        for i, k in enumerate((.72, .82, .92)):
            c = p[x, FACE + i][:3]
            p[x, FACE + i] = rgba(tuple(int(v * k) for v in c))
    for y in range(FACE, FRONT):
        for i, k in enumerate((.8, .9)):
            c = p[6 + i, y][:3]
            p[6 + i, y] = rgba(tuple(int(v * k) for v in c))
    return im


def pond(im):
    p = im.load()
    cx, cy, rx, ry = POND
    r = random.Random(9)
    for y in range(int(cy - ry) - 6, int(cy + ry) + 8):
        for x in range(int(cx - rx) - 6, int(cx + rx) + 7):
            if not 6 <= x < W - 6:
                continue
            d = ell_in(x, y, cx, cy, rx, ry)
            o = ell_in(x, y, cx, cy + 1, rx + 5, ry + 5)
            if d < 1:
                k = ell_in(x, y, cx + 3, cy + 3, rx * .66, ry * .62)
                c = WATER[2] if k < 1 else WATER[1]
                if ell_in(x, y, cx, cy - 1.6, rx, ry) > 1:
                    c = WATER[3]
                p[x, y] = rgba(c)
            elif o < 1:
                a = math.atan2(y - cy, (x - cx) * ry / rx)
                seg = int((a + math.pi) / (2 * math.pi) * 17) % 17
                f = (a + math.pi) / (2 * math.pi) * 17 % 1
                t = (STONE[0], STONE[1], mix(STONE[1], STONE[2], .5))[(seg * 7) % 3]
                c = STONE_OUT if f < .1 or o > .93 or ell_in(x, y, cx, cy, rx + .9, ry + .9) < 1 else mix(t, STONE[0], .4) if y < cy - ry * .4 or f < .3 else t
                if o > .93 and y < cy:
                    c = STONE[3]
                p[x, y] = rgba(c)
    for lx, ly, rr in ((cx - 12, cy - 5, 5), (cx - 4, cy + 7, 4.4), (cx + 15, cy + 6, 4)):     # lily pads
        for y in range(int(ly - rr), int(ly + rr) + 1):
            for x in range(int(lx - rr) - 1, int(lx + rr) + 2):
                d = ((x + .5 - lx) / rr) ** 2 + ((y + .5 - ly) / (rr * .62)) ** 2
                if d < 1 and not (abs(math.atan2(y - ly, x - lx) - .5) < .3):
                    p[x, y] = rgba(FERN[3] if d > .72 and y > ly else FERN[0] if (x - lx) + (y - ly) < -rr * .5 else FERN[1])
    for dx, dy in ((0, -2), (-2, -1), (2, -1), (-1, 0), (1, 0), (0, 0), (0, -1), (-1, -1), (1, -1)):
        p[int(cx - 11 + dx), int(cy - 6 + dy)] = rgba(PINKS[0] if dy < -1 or abs(dx) == 2 else (255, 226, 130) if (dx, dy) == (0, -1) else PINKS[1])
    for gx, gy, n in ((cx + 6, cy - 8, 5), (cx + 16, cy - 4, 4), (cx - 20, cy + 3, 4), (cx + 4, cy + 1, 6)):
        for i in range(n):
            p[int(gx + i), int(gy)] = rgba(WATER[0])


# ------------------------------------------------------------------ what stands in it
def backwall(night=False):
    """Three glass arches on a low stone wall, and the tops of the trees outside."""
    s = Sprite(W, FACE - TOP + 2)
    h = FACE - TOP + 1
    sky = [(52, 58, 112), (66, 74, 128), (88, 98, 146)] if night else SKY
    tree = [(46, 84, 92), (38, 70, 84), (32, 58, 76)] if night else [(150, 206, 142), (120, 184, 126), (96, 160, 114)]
    r = random.Random(5)
    hills = [(x, 50 + 7 * math.sin(x * .07) + 5 * math.sin(x * .19 + 1)) for x in range(W)]
    stars = {(r.randrange(8, W - 8), r.randrange(4, 40)) for _ in range(26)}

    def top_of(x):                                     # the arches' tops: a big one in the middle, one each side
        for cx, rx, top in ((97.5, 36, 2), (32, 27, 16), (163, 27, 16)):
            if abs(x + .5 - cx) <= rx:
                return top + (1 - math.sqrt(1 - ((x + .5 - cx) / rx) ** 2)) * 26
        return 30

    def paint(x, y):
        t = top_of(x)
        bars = (6, 32, 58, 61, 79, 97, 115, 133, 136, 163, 188)
        if y < t + 2.2 or x in bars or x - 1 in (58, 133) or y in (44,):
            return IRON[0] if x < 120 else IRON[1]
        if y >= h - 9:
            return STONE[0] if y == h - 8 else STONE[3] if (x + (y // 4) * 6) % 15 == 0 or y == h - 5 else STONE[1] if (x // 15) % 2 else mix(STONE[0], STONE[1], .5)
        c = sky[0] if y < 24 else sky[1] if y < 40 else sky[2]
        if night and (x, y) in stars:
            return (250, 246, 220)
        if y > hills[x][1]:
            k = (x * 7 + int(y) * 3) % 13
            c = tree[0] if y < hills[x][1] + 2 else tree[1] if k > 2 else tree[2]
        if (x - y * .7) % 38 < 3.4 or 6 < (x - y * .7) % 38 < 7.6:
            c = mix(c, (255, 255, 255), .16 if night else .5)
        return c
    s.part(lambda x, y: y >= top_of(x) and y < h, paint, IRON_OUT)
    return s.img


def palm(seed=1, flip=False):
    """A big soft fern: fronds arching out of the middle."""
    im = new(50, 50)
    r = random.Random(seed)
    for i, (a, L) in enumerate([(-2.95, 21), (-.2, 21), (-2.6, 25), (-.55, 25), (-2.2, 27), (-.95, 27), (-1.85, 27), (-1.3, 27), (-1.57, 23)]):
        q = new(50, 50)
        x, y, d = 25., 43., a
        for k in range(int(L)):
            x += math.cos(d); y += math.sin(d)
            d += (.055 if math.cos(a) > 0 else -.055)
            w = 4.2 * math.sin(math.pi * min(1, (k + 3) / (L + 2))) ** .8
            nx, ny = -math.sin(d), math.cos(d)
            for j in range(-int(w), int(w) + 1):
                X, Y = round(x + nx * j), round(y + ny * j + abs(j) * .45)
                if 0 <= X < 50 and 0 <= Y < 50 and not (abs(j) > 1 and k % 3 == 2):
                    q.putpixel((X, Y), rgba(FERN[0] if j * (1 if nx < 0 else -1) < 0 and k > 4 else FERN[1] if abs(j) < 2 or i % 2 else FERN[2]))
        im.alpha_composite(outline(q, FERN_OUT))
    return im.transpose(0) if flip else im


def lemon():
    """A little lemon tree in a pot."""
    im = new(38, 50)
    s = Sprite(38, 50)
    DC.pot(s, 11, 37, 16, 12, [(250, 190, 140), (224, 146, 98), (186, 108, 74)], (110, 60, 50))
    im.alpha_composite(s.img)
    DC.line(im, 18, 38, 18, 26, WOOD[3]); DC.line(im, 19, 38, 19, 26, WOOD[1])
    im.alpha_composite(DC.leafy(38, 34, [(18, 17, 11), (10, 20, 7), (27, 20, 7), (18, 9, 7)], seed=6))
    for x, y in ((9, 21), (15, 13), (24, 17), (28, 24), (19, 24), (12, 27)):
        for dx, dy, c in ((0, 0, YELS[1]), (1, 0, YELS[1]), (0, 1, YELS[1]), (1, 1, YELS[2]), (0, 2, YELS[2]), (0, -1, YELS[0]), (1, -1, FERN[3])):
            im.putpixel((x + dx, y + dy), rgba(c))
    return im


def blooms(seed, cols, w=26, h=22):
    im = DC.leafy(w, h, [(w * .5, h * .64, h * .34), (w * .24, h * .72, h * .25), (w * .77, h * .72, h * .25)], seed=seed)
    r = random.Random(seed)
    spots = []
    for _ in range(200):
        x, y = r.randrange(3, w - 3), r.randrange(3, h - 5)
        if im.getpixel((x, y))[3] and all(abs(x - a) + abs(y - b) > 5 for a, b in spots):
            spots.append((x, y)); DC.bloom(im, x, y, r.choice(cols))
        if len(spots) > 6:
            break
    return im


def spires(seed, C, n=3):
    """Foxgloves: tall stems of bells."""
    im = new(20, 36)
    r = random.Random(seed)
    im.alpha_composite(DC.leafy(20, 36, [(10, 30, 4.6), (5, 32, 3.2), (15, 32, 3.2)], seed=seed))
    for i in range(n):
        x, top = 4 + i * 6 - (n == 2) * -3, r.randrange(3, 10) + (3 if i % 2 else 0)
        q = new(20, 36)
        DC.line(q, x, top, x, 29, FERN[2])
        for y in range(top, 26):
            w = 1 if y < top + 4 else 2
            for dx in range(-w, w + 1):
                if y % 3 or abs(dx) < w:
                    q.putpixel((x + dx, y), rgba(C[2] if y % 3 == 2 else C[0] if dx < 0 else C[1]))
        im.alpha_composite(outline(q, mix(C[2], (60, 30, 60), .6)))
    return im


def basket(cols, seed=1):
    """A hanging basket, on its chains."""
    im = new(24, 40)
    for x in (4, 19):
        DC.line(im, 12, 0, x, 18, (150, 164, 172))
    s = Sprite(24, 40)
    DC.pot(s, 3, 17, 18, 9, [(240, 196, 140), (214, 160, 108), (176, 122, 80)], (106, 70, 52))
    im.alpha_composite(s.img)
    top = blooms(seed, cols, 24, 18)
    im.alpha_composite(top, (0, 4))
    r = random.Random(seed)
    for x in (3, 6, 10, 15, 19, 21):
        for k in range(r.randrange(4, 12)):
            X, Y = x + (1 if k % 4 > 1 else 0), 22 + k
            if X < 24 and Y < 40:
                im.putpixel((X, Y), rgba(FERN[1] if k % 2 else FERN[2]))
    return im


def log():
    """A mossy log, for anybody who'd sooner crawl."""
    s = Sprite(44, 20)
    s.part(lambda x, y: 3 <= x <= 40 and 6 <= y <= 17, lambda x, y: WOOD[1] if y < 9 else WOOD[3] if y > 14 or (x * 3 + y * 7) % 11 == 0 else WOOD[2], WOOD_OUT)
    DC.ell(s, 39, 11.5, 4, 6, [(250, 218, 170), (232, 190, 138), (206, 156, 106)], WOOD_OUT)
    for x, y in ((39, 11), (38, 11), (39, 9), (37, 13), (41, 13)):
        s.put(x, y, WOOD[2])
    for x in range(4, 35):
        d = 7 + int(2 * math.sin(x * .5) + 1.6 * math.sin(x * .23))
        for y in range(4, d + 2):
            if y >= 5 + (1 if (x % 7) < 2 else 0):
                s.put(x, y, MOSS[0] if y < 6 else MOSS[1] if y < d else MOSS[2])
    for x, y, c in ((11, 2, REDS), (15, 4, REDS), (26, 3, YELS)):       # toadstools
        for dx in range(-2, 3):
            s.put(x + dx, y + 1, c[1])
        for dx in range(-1, 2):
            s.put(x + dx, y, c[0])
        s.put(x, y + 2, WHITES[0]); s.put(x, y + 3, WHITES[2])
    return s.img


def bench():
    s = Sprite(34, 20)
    for y0 in (2, 6):
        s.box(1, y0, 32, y0 + 3, lambda x, y: IRON[0] if y == y0 + 1 else IRON[1], IRON_OUT)
    s.box(0, 11, 33, 14, lambda x, y: IRON[0] if y == 12 else IRON[2], IRON_OUT)
    for x in (2, 29):
        s.box(x, 14, x + 2, 19, lambda a, b: IRON[1], IRON_OUT)
    return s.img


def book():
    """The book by the door, open on its stand: who lives in here."""
    s = Sprite(22, 28)
    s.box(9, 13, 12, 26, lambda x, y: WOOD[1] if x < 11 else WOOD[2], WOOD_OUT)
    s.box(4, 24, 17, 27, lambda x, y: WOOD[1], WOOD_OUT)
    s.part(lambda x, y: 1 <= x <= 20 and 8 <= y <= 15, lambda x, y: WOOD[1] if y < 12 else WOOD[2], WOOD_OUT)
    for side in (0, 1):
        x0 = 2 if side == 0 else 11
        s.box(x0, 3, x0 + 8, 12, lambda x, y: (255, 252, 240) if side == 0 else (248, 240, 224), (120, 90, 80))
    for y in (5, 7, 9):
        for x in range(13, 18):
            s.put(x, y, (190, 170, 160))
    for x, y, c in ((4, 6, 1), (5, 5, 0), (5, 7, 1), (6, 6, 2), (7, 5, 0), (7, 7, 1), (8, 6, 1)):
        s.put(x, y, PINKS[c] if c != 2 else (90, 50, 70))
    return s.img


def feeder():
    """A dish of orange slices on a stem: butterflies' tea."""
    s = Sprite(20, 26)
    s.box(9, 10, 11, 24, lambda x, y: IRON[1], IRON_OUT)
    s.box(6, 23, 14, 25, lambda x, y: IRON[2], IRON_OUT)
    DC.ell(s, 9.5, 8, 9.5, 4, IRON, IRON_OUT)
    for x0, c in ((3, 0), (10, 0), (7, 1)):
        for dx in range(5):
            s.put(x0 + dx, 6 + c, (255, 200, 110)); s.put(x0 + dx, 7 + c, (250, 160, 64))
        s.put(x0 + 2, 6 + c, (255, 240, 200))
    return s.img


# everything in its place: (sprite, x, y, base, what's under it that can't be walked on)
def build():
    cols = dict(a=(PINKS, WHITES), b=(YELS, REDS), c=(BLUES, WHITES), d=(PINKS, BLUES, YELS))
    sp = {"bh_wall": backwall(), "bh_wall_n": backwall(True), "bh_palm": palm(), "bh_palm2": palm(5, True), "bh_lemon": lemon(), "bh_buddleia": DC.butterfly_bush(), "bh_log": log(), "bh_bench": bench(),
          "bh_book": book(), "bh_feeder": feeder(), "bh_bask1": basket(cols["a"], 3), "bh_bask2": basket(cols["b"], 8)}
    for k in cols:
        sp["bh_bush" + k] = blooms({"a": 3, "b": 9, "c": 14, "d": 21}[k], cols[k])
    sp.update({"bh_fox1": spires(2, PINKS), "bh_fox2": spires(5, BLUES), "bh_fox3": spires(7, [(238, 220, 255), (200, 164, 244), (150, 110, 210)]), "bh_daisies": blooms(33, (WHITES, YELS), 20, 17)})
    P, B = [], []

    def put(name, cx, base, foot=None, **kw):
        w, h = sp[name].size
        P.append(dict({"sprite": name, "x": int(cx - w // 2), "y": base - h + 1, "base": base}, **kw))
        if foot:
            B.append(("box", cx - foot, base - 5, cx + foot, base))
    P.append({"sprite": "bh_wall", "x": 0, "y": TOP, "base": FACE - 1, "night": "bh_wall_n"})
    put("bh_palm", 26, 108, 10); put("bh_palm2", 170, 106, 10); put("bh_buddleia", 62, 101, 12); put("bh_lemon", 133, 104, 8)
    put("bh_busha", 20, 146, 9); put("bh_bushc", 176, 146, 9); put("bh_bushb", 22, 208, 9); put("bh_bushd", 24, 286, 10); put("bh_busha", 172, 252, 9); put("bh_bushc", 174, 292, 10)
    put("bh_fox1", 17, 172); put("bh_fox3", 180, 172); put("bh_fox2", 16, 236); put("bh_fox1", 180, 226); put("bh_fox3", 15, 266); put("bh_daisies", 180, 270); put("bh_daisies", 17, 122); put("bh_fox2", 178, 124)
    put("bh_log", 42, 176, 18); put("bh_bench", 36, 246, 15); put("bh_feeder", 138, 150, 4); put("bh_book", 131, 292, 8)
    P.append({"sprite": "bh_bask1", "x": 50, "y": 26, "base": 86}); P.append({"sprite": "bh_bask2", "x": 121, "y": 26, "base": 86})
    cx, cy, rx, ry = POND
    B.append(("ellipse", cx, cy, rx + 4, ry + 4))
    return ground(), sp, P, B


def look(out):
    g, sp, P, _ = build()
    for p in sorted(P, key=lambda p: p["base"]):
        g.alpha_composite(sp[p["sprite"]], (max(0, p["x"]), p["y"]))
    k = 4
    S = Image.new("RGBA", (W * k + 92 * k * 2 + 60, H * k), (146, 206, 92, 255))
    S.alpha_composite(g.resize((W * k, H * k), 0))
    for i, n in enumerate((False, True)):
        o = outside(n)
        S.alpha_composite(o.resize((o.width * k, o.height * k), 0), (W * k + 20 + i * (o.width * k + 20), 60))
    b = backwall(True)
    S.alpha_composite(b.resize((b.width * 3, b.height * 3), 0), (W * k + 20, 400))
    S.convert("RGB").save(out)


def main():
    if "--look" in sys.argv:
        look(sys.argv[sys.argv.index("--look") + 1]); return
    from world import zone_export as ZE
    g, sp, P, B = build()

    def solid(x, y):
        if x < 10 or x > W - 10 or y < FACE + 5:
            return True
        return y > FRONT - 3 and (not (DOOR[0] + 5 <= x <= DOOR[1] - 5) or y > FRONT + 5)
    grid = ZE.walk_grid(W, H, B, solid)
    spot = lambda i, at, r, stand, text, **kw: dict({"id": i, "at": at, "r": r, "stand": stand, "text": text}, **kw)
    zone = {"id": "glasshouse", "name": "The Butterfly House", "title": "warm glass,<br>and somebody on every flower", "indoor": True, "edge": "#24402f",
            "size": [W, H], "screen": [W, H], "areas": [["The Butterfly House"]], "areaBoxes": [[0, 0, W, H, "The Butterfly House"]], "cell": ZE.CELL, "grid": grid, "props": P, "water": ZE.water_grid(W, H, []),
            "spots": [spot("bh_book", [131, 278], 13, [112, 290], "Who lives in here."), spot("bh_feeder", [138, 134], 10, [121, 152], "Orange slices. It’s teatime all day in here."),
                      spot("bh_bench", [36, 238], 15, [60, 250], "A good place to sit. Somebody always lands on you.")],
            "exits": [{"box": [DOOR[0] + 3, FRONT + 1, DOOR[1] - 3, FRONT + 8], "to": "home", "entry": "bughouse", "name": "Outside"}],
            "entries": {k: {"witch": [97, FRONT - 9], "pup": [113, FRONT - 13], "dir": "up"} for k in ("door", "start")}}
    out = os.path.join(ZONE)
    ZE.write(out, "glasshouse", g, sp, zone)
    S, rects = DC.pack({"bh_out": outside(), "bh_out_n": outside(True), "bh_old0": outside(mended=0), "bh_old1": outside(mended=1), "bh_old2": outside(mended=2)}, 200)
    S.save(os.path.join(ZONE, "wild", "glass.png"), optimize=True)
    json.dump(rects, open(os.path.join(ZONE, "wild", "glass.json"), "w"), separators=(",", ":"))


if __name__ == "__main__":
    main()
