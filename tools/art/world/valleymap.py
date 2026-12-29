"""The valley map: the whole of the valley on a sheet of parchment, north up.

    Lakeside ---- Mistpine Ridge
       |
    Whisperwood
       |
    Everbloom Ranch
       |
    Bramblebrook ~~ boat ~~ Gull Cove
       |
    Clover Meadow

Drawn small (160 x 240 art pixels) and shown at a whole multiple of that in
the game, with the place names laid over it as buttons (game/zone/map.js).
Writes game/zone/map/valley.png and the little "you are here" pin, pin.png.

    python3 -m world.valleymap OUT_DIR [PREVIEW.png]
"""
import math
import os
import random
import sys

from PIL import Image

from pixel import zoom
from world.paint import puffs

W, H = 160, 240
INK = (59, 29, 58)
PAPER = [(255, 244, 222), (246, 230, 200), (226, 202, 164), (190, 156, 118)]
GRASS = [(178, 216, 128), (156, 202, 112), (136, 186, 102), (112, 162, 92)]
MEADOW = [(204, 232, 150), (188, 222, 136), (166, 206, 120)]
WATER = [(196, 230, 246), (138, 192, 232), (112, 168, 220), (84, 134, 196)]
SAND = [(250, 232, 184), (236, 210, 156), (212, 182, 128)]
ROAD = [(236, 210, 160), (214, 180, 128)]
FOREST = [(132, 190, 104), (92, 158, 92), (62, 124, 82), (44, 96, 74)]
FOREST_OUT = (36, 74, 62)
PINE = {"o": (34, 70, 62), "L": (98, 156, 104), "B": (62, 122, 92), "D": (44, 96, 78), "t": (122, 84, 66)}
ROCK = [(226, 218, 232), (186, 172, 202), (150, 134, 172), (112, 96, 134)]
SNOW = [(255, 255, 255), (220, 230, 246)]
BLOOM = [(255, 214, 232), (246, 160, 198), (222, 116, 166), (184, 84, 140)]
BLOOM_OUT = (140, 58, 112)

rnd = random.Random(7)


def ell(x, y, cx, cy, rx, ry):
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2


def wob(x, y, k=1.0):
    return k * (0.06 * math.sin(x * 0.45 + y * 0.2) + 0.05 * math.sin(y * 0.7 - x * 0.3))


# ------------------------------------------------------------------ the ground
def ground():
    t = [["g"] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            if y > 199 + 2 * math.sin(x * 0.18) + 1.5 * math.sin(x * 0.41):
                t[y][x] = "m"
            if ell(x, y, 182, 206, 66, 92) + 0.035 * math.sin(y * 0.21) + 0.02 * math.sin(y * 0.53 + 1) < 1:   # the sea, in from the east
                t[y][x] = "s"
            if ell(x, y, 140, 214, 15, 9) + wob(x, y) < 1:                # Gull Cove's little headland
                t[y][x] = "n" if ell(x, y, 141, 212, 9, 5) > 1 else "g"
            if ell(x, y, 44, 33, 25, 15) + wob(x, y, 1.2) < 1:            # the lake
                t[y][x] = "w"
    # the brook, from the hills in the west, through town, out to the sea
    pts = [(4, 168), (22, 172), (40, 175), (58, 177), (74, 178), (92, 179), (108, 178), (126, 177)]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for k in range(40):
            f = k / 40
            x, y = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + 1.5 * math.sin((x0 + (x1 - x0) * f) * 0.3)
            for dx in (0, 1):
                for dy in (0, 1):
                    xi, yi = int(x + dx), int(y + dy)
                    if 0 <= xi < W and 0 <= yi < H and t[yi][xi] != "s":
                        t[yi][xi] = "b"
    # sand where the land meets the sea
    for y in range(H):
        for x in range(W):
            if t[y][x] in "gm" and any(0 <= x + dx < W and 0 <= y + dy < H and t[y + dy][x + dx] == "s"
                                       for dx in range(-2, 3) for dy in range(-2, 3) if abs(dx) + abs(dy) <= 2):
                t[y][x] = "n"
    return t


def paint_ground(px, t):
    for y in range(H):
        for x in range(W):
            k = t[y][x]
            n = rnd.random()
            if k == "g":
                c = GRASS[1] if n > 0.08 else GRASS[0] if n < 0.04 else GRASS[2]
            elif k == "m":
                c = MEADOW[1] if n > 0.08 else MEADOW[0] if n < 0.04 else MEADOW[2]
            elif k == "n":
                c = SAND[0] if n > 0.1 else SAND[1]
            else:
                c = WATER[2]
            px[x, y] = c
    # water: a dark rim against the land, lighter towards the open water
    for y in range(H):
        for x in range(W):
            if t[y][x] not in "wsb":
                continue
            near = any(0 <= x + dx < W and 0 <= y + dy < H and t[y + dy][x + dx] not in "wsb"
                       for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            if near:
                px[x, y] = WATER[3]
            elif t[y][x] == "b":
                px[x, y] = WATER[1]
    # ripples
    for (cx, cy, n) in ((36, 28, 3), (54, 36, 4), (40, 40, 3), (130, 150, 4), (146, 176, 5), (122, 200, 4),
                        (150, 236, 4), (128, 232, 3), (150, 136, 3), (152, 196, 3)):
        if t[cy][cx] in "ws":
            for k in range(n):
                if t[cy][cx + k] in "ws":
                    px[cx + k, cy] = WATER[1]
            if t[cy - 1][cx + 1] in "ws":
                px[cx + 1, cy - 1] = WATER[0]
    # sand gets a wet edge
    for y in range(H):
        for x in range(W):
            if t[y][x] == "n" and any(t[y + dy][x + dx] == "s" for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                                      if 0 <= x + dx < W and 0 <= y + dy < H):
                px[x, y] = SAND[2]


# ------------------------------------------------------------------ roads
ROAD_MAIN = [(52, 49), (56, 58), (60, 70), (63, 84), (62, 98), (64, 112), (66, 124), (68, 138), (70, 152),
             (71, 166), (72, 180), (71, 194), (70, 206), (68, 218)]
ROAD_RIDGE = [(60, 50), (72, 52), (86, 52), (98, 54), (110, 56)]
ROAD_TOWN = [(71, 194), (84, 195), (96, 196), (104, 196)]


def road(px, t, pts, w=1.6):
    cells = set()
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        steps = int(max(abs(x1 - x0), abs(y1 - y0)) * 3) + 1
        for k in range(steps + 1):
            f = k / steps
            x, y = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f
            for yy in range(int(y - w - 1), int(y + w + 2)):
                for xx in range(int(x - w - 1), int(x + w + 2)):
                    if (xx + 0.5 - x) ** 2 + (yy + 0.5 - y) ** 2 <= w * w and 0 <= xx < W and 0 <= yy < H:
                        cells.add((xx, yy))
    for (x, y) in cells:
        if t[y][x] in "b":
            px[x, y] = (176, 122, 86) if (x + y) % 2 else (150, 100, 72)     # a little bridge
        elif t[y][x] not in "ws":
            px[x, y] = ROAD[0]
            t[y][x] = "r"
    for (x, y) in cells:                            # a soft shade along the lower edge
        if (x, y + 1) not in cells and 0 <= y + 1 < H and t[y][x] == "r":
            px[x, y] = ROAD[1]
    return cells


# ------------------------------------------------------------------ little sprites
def stamp(px, rows, pal, x0, y0):
    for dy, row in enumerate(rows):
        for dx, ch in enumerate(row):
            if ch != "." and 0 <= x0 + dx < W and 0 <= y0 + dy < H:
                px[x0 + dx, y0 + dy] = pal[ch]


PINE_ROWS = [
    "..o..",
    ".oLo.",
    ".oLBo",
    "oLBDo",
    ".oBDo.",
    "oLBBDo",
    "ooooooo",
    "...t...",
]
PINE_ROWS = [r.ljust(7, ".") for r in [
    "...o...",
    "..oLo..",
    "..oLBo.",
    ".oLBDo.",
    ".oLBBo.",
    "oLLBBDo",
    "ooooooo",
    "...t...",
]]


def pine(px, x, y):                                    # x, y: the foot of the trunk
    stamp(px, PINE_ROWS, PINE, x - 3, y - 7)


HOUSE = [
    "...oooo...",
    "..oRRRRo..",
    ".oRRRRRRo.",
    "oRRRRRRRRo",
    "oooooooooo",
    ".oWWWWWWo.",
    ".oWdWWwWo.",
    ".oWdWWWWo.",
    ".oooooooo.",
]
FARMHOUSE = [
    "........cc.....",
    "....ooooccoo...",
    "...oRRRRRRRRo..",
    "..oRRRRRRRRRRo.",
    ".oRRRRRRRRRRRRo",
    "ooooooooooooooo",
    ".oWWWWWWWWWWWo.",
    ".oWwWWWddWWwWo.",
    ".oWWWWWddWWWWo.",
    ".ooooooooooooo.",
]
BARN = [
    "....oooo....",
    "..ooRRRRoo..",
    ".oRRRRRRRRo.",
    "oRRRRRRRRRRo",
    "oRRoooooRRRo",
    "oRRoXRXoRRRo",
    "oRRoRXRoRRRo",
    "oRRoXRXoRRRo",
    "oooooooooooo",
]
ROOFS = [((226, 100, 104), (178, 68, 84)), ((120, 146, 214), (86, 104, 176)), ((242, 150, 178), (206, 104, 144)),
         ((236, 176, 96), (200, 132, 70)), ((150, 120, 196), (112, 86, 160))]
WALLS = {"o": INK, "W": (255, 242, 220), "w": (150, 200, 236), "d": (140, 94, 76), "c": (150, 120, 120),
         "X": (255, 242, 220)}


def house(px, rows, x, y, roof):
    pal = dict(WALLS)
    pal["R"] = roof[0]
    stamp(px, rows, pal, x, y)
    # the roof's far side in shade
    for dy, row in enumerate(rows):
        for dx, ch in enumerate(row):
            if ch == "R" and dx >= len(row) // 2 + (1 if dy < 3 else 0):
                px[x + dx, y + dy] = roof[1]


BOAT = ["o......o", "oWWWWWWo", ".oBBBBo.", "..oooo.."]
GULL = ["o.o", ".o."]


# ------------------------------------------------------------------ the whole map
def draw():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = img.load()
    t = ground()
    paint_ground(px, t)
    road(px, t, ROAD_MAIN)
    road(px, t, ROAD_RIDGE, 1.2)
    road(px, t, ROAD_TOWN, 1.2)

    # Mistpine Ridge: three peaks with snow on top, pines at their feet
    for (cx, base, hw, ht) in ((122, 46, 20, 34), (100, 50, 15, 24), (143, 50, 15, 26)):
        for y in range(base - ht, base + 1):
            f = (y - (base - ht)) / ht
            half = int(hw * f + 0.5)
            for x in range(cx - half, cx + half + 1):
                if not (0 <= x < W):
                    continue
                edge = x in (cx - half, cx + half) or y == base
                snow = f < 0.32 + 0.06 * math.sin(x * 1.3)
                if edge:
                    c = ROCK[3]
                elif snow:
                    c = SNOW[0] if x <= cx else SNOW[1]
                else:
                    c = ROCK[1] if x < cx - 1 else ROCK[2] if x > cx + 1 else ROCK[1]
                    if x < cx and (x + y) % 7 == 0:
                        c = ROCK[0]
                px[x, y] = c
    # Wanderfield: long bright grass full of flowers, and a pond (its oak goes on after the woods)
    for y in range(74, 116):
        for x in range(108, 158):
            d = ell(x, y, 137, 95, 19, 17.5) + .13 * math.sin(x * .5) + .1 * math.sin(y * .7 + 1)
            if d < 1:
                px[x, y] = MEADOW[0] if d < .86 else MEADOW[1]
                h = (x * 73 + y * 151 + x * y * 7) % 97
                if h < 7 and d < .9:
                    px[x, y] = ((236, 98, 108), (255, 250, 236), (176, 140, 226), (255, 214, 104), (246, 150, 190), (120, 160, 232), (255, 250, 236))[h]
                elif h < 20:
                    px[x, y] = MEADOW[2]
            elif d < 1.16 and (x + y) % 2:
                px[x, y] = MEADOW[1]
    for y in range(98, 112):
        for x in range(134, 156):
            d = ell(x, y, 146.5, 105, 6, 3.4)
            if d < 1:
                px[x, y] = WATER[0] if (x, y) in ((144, 104), (145, 104), (148, 106)) else WATER[1] if d < .6 else WATER[2]
            elif d < 1.5:
                px[x, y] = WATER[3]
    for x, y in ((90, 60), (98, 62), (106, 59), (116, 61), (126, 58), (134, 62), (144, 60), (152, 63),
                 (84, 64), (112, 66), (140, 67), (150, 70)):
        pine(px, x, y)

    # pines round the lake
    for x, y in ((12, 22), (18, 14), (26, 9), (70, 18), (76, 26), (14, 50), (22, 56), (8, 38),
                 (34, 58), (76, 40), (82, 32), (66, 9), (40, 7), (54, 6)):
        pine(px, x, y)
    # the lake's little dock
    for y in range(44, 51):
        for x in (49, 50, 51):
            if t[y][x] == "w" or y >= 47:
                px[x, y] = (196, 146, 100) if (y % 2) else (162, 114, 80)

    # Whisperwood: one big soft canopy, with the road through the middle
    circles = []
    for row, y in enumerate(range(67, 118, 6)):
        for x in range(2 + (row % 2) * 5, 130, 9):
            jx, jy = x + rnd.uniform(-2, 2), y + rnd.uniform(-2, 2)
            if ell(jx, jy, 62, 91, 66, 24) + 0.12 * math.sin(jx * 0.31) + 0.1 * math.sin(jx * 0.13 + 2) > 1:
                continue
            if abs(jx - (59 + (jy - 70) * 0.06)) < 7.5:
                continue
            if ell(jx, jy, 182, 206, 66, 92) < 1.3:
                continue
            circles.append((jx, jy, rnd.uniform(5.6, 7.4)))
    circles.sort(key=lambda c: c[1])
    wood, (ox, oy) = puffs(circles, FOREST, FOREST_OUT, seed=3, ticks=0.03)
    img.alpha_composite(wood, (ox, oy)) if ox >= 0 and oy >= 0 else None
    if ox < 0 or oy < 0:
        img.alpha_composite(wood.crop((-min(ox, 0), -min(oy, 0), wood.width, wood.height)), (max(ox, 0), max(oy, 0)))
    px = img.load()

    # the ranch: fields, a paddock, the barn, the farmhouse, and the Everbloom
    for fx, fy in ((34, 140), (34, 148)):
        for y in range(fy, fy + 6):
            for x in range(fx, fx + 22):
                px[x, y] = (176, 122, 88) if (y - fy) % 2 == 0 else (146, 96, 72)
        for x in range(fx + 1, fx + 22, 3):
            px[x, fy + 1] = (122, 186, 96)
            px[x, fy + 3] = (122, 186, 96)
        for x in range(fx - 1, fx + 23):
            px[x, fy - 1] = INK if x in (fx - 1, fx + 22) else (124, 84, 64)
            px[x, fy + 6] = (124, 84, 64)
        for y in range(fy - 1, fy + 7):
            px[fx - 1, y] = (124, 84, 64)
            px[fx + 22, y] = (124, 84, 64)
    for x in range(80, 104):                                  # the paddock fence
        if x % 3:
            px[x, 152] = (206, 160, 112)
        px[x, 151 if x % 3 == 0 else 152] = (164, 116, 82) if x % 3 == 0 else px[x, 152]
    for y in range(140, 153):
        px[80, y] = (164, 116, 82) if y % 3 == 0 else (206, 160, 112)
        px[103, y] = (164, 116, 82) if y % 3 == 0 else (206, 160, 112)
    house(px, BARN, 86, 130, ((214, 92, 92), (170, 62, 76)))
    house(px, FARMHOUSE, 40, 118, ((236, 128, 150), (198, 88, 120)))
    tree, (tx, ty) = puffs([(76, 120, 5.5), (82, 118, 5), (79, 114, 5)], BLOOM, BLOOM_OUT, seed=5, ticks=0.08)
    for y in range(124, 129):
        px[78, y] = (122, 84, 66)
        px[79, y] = (150, 104, 78)
    img.alpha_composite(tree, (tx, ty))
    px = img.load()
    for (x, y) in ((74, 112), (84, 116), (80, 122), (72, 119)):     # blossom glints
        px[x, y] = (255, 246, 250)

    # Bramblebrook: houses round the square, a dock and Bram's boat
    for (x, y, r) in ((46, 163, 0), (57, 159, 1), (78, 160, 2), (89, 164, 3), (42, 183, 4), (80, 182, 0),
                      (54, 186, 2), (90, 184, 1)):
        house(px, HOUSE, x, y, ROOFS[r])
    for y in range(183, 192):                                  # the square's well, a dot of stone
        pass
    for x in range(103, 112):                                  # the dock
        for y in (195, 196, 197):
            if t[y][x] in "snr" or x > 106:
                px[x, y] = (196, 146, 100) if x % 2 else (162, 114, 80)
    stamp(px, BOAT, {"o": INK, "W": (255, 242, 220), "B": (236, 110, 120)}, 112, 198)
    # the boat's way to the cove, in dashes
    for k, (x, y) in enumerate([(122, 203), (125, 205), (128, 207)]):
        px[x, y] = WATER[0]
        px[x + 1, y] = WATER[0]

    # Gull Cove: rocks, a beach hut, gulls
    stamp(px, ["..oo..", ".oRRo.", "oRRRRo", "oWWdWo", "oooooo"], {"o": INK, "R": (120, 146, 214), "W": (255, 242, 220),
                                                                    "d": (140, 94, 76)}, 137, 206)
    for x, y in ((130, 214), (150, 216), (146, 208)):
        for dx, dy in ((0, 0), (1, 0), (0, -1), (1, -1), (2, 0)):
            px[x + dx, y + dy] = ROCK[2] if dy == 0 else ROCK[1]
    for x, y in ((128, 196), (150, 202), (134, 224)):
        stamp(px, GULL, {"o": (255, 255, 255)}, x, y)

    # Coconut Island, a long way out: sand, jungle, a hill with a waterfall down it, a palm at each end
    for y in range(150, 176):
        for x in range(122, W - 5):
            d = ell(x, y, 140.5, 164, 13.6, 7.4) + 1.3 * wob(x, y)
            if d < 1.34:
                px[x, y] = WATER[1] if d > 1 else SAND[2] if y > 164 and d > .86 else SAND[0] if (x * 7 + y * 3) % 9 else SAND[1]
    jungle, (qx, qy) = puffs([(133, 161, 3.8), (147.5, 161.5, 3.8), (137, 158, 4.4), (144, 157.5, 4.6), (140.5, 154.5, 4.2), (140, 162, 3.4)], FOREST, FOREST_OUT, seed=31, ticks=0.05)
    img.alpha_composite(jungle, (qx, qy))
    px = img.load()
    for y in range(155, 167):
        for x in (140, 141):
            px[x, y] = (236, 250, 250) if (x + y) % 3 else WATER[0]
    for x in range(137, 145):
        px[x, 167] = WATER[1] if x in (137, 144) else WATER[0]
        px[x, 168] = WATER[1] if 137 < x < 144 else px[x, 168]
    for x0, lean in ((131, -1), (150, 1)):
        for k in range(6):
            px[x0 + (lean if k > 2 else 0), 170 - k] = (150, 104, 78) if k % 2 else (120, 80, 64)
        for dx, dy in ((0, -6), (-1, -6), (1, -6), (-2, -5), (2, -5), (-3, -4), (3, -4), (0, -7), (-1, -5), (1, -5), (-2, -4), (2, -4)):
            px[x0 + lean + dx, 170 + dy] = FOREST[0] if dy < -5 else FOREST[1] if abs(dx) < 3 else FOREST[2]
    for k, (x, y) in enumerate([(124, 199), (128, 195), (132, 190), (135, 185), (137, 180)]):
        px[x, y] = px[x + 1, y] = WATER[0]

    # Clover Meadow: clover, flowers, and the bramble corner
    for k in range(180):
        x, y = rnd.randrange(6, 120), rnd.randrange(203, 234)
        if t[y][x] != "m":
            continue
        c = rnd.choice([(255, 250, 236), (246, 150, 190), (255, 222, 120), (246, 150, 190), (120, 178, 96)])
        px[x, y] = c
        if c != (120, 178, 96) and rnd.random() < 0.5:
            px[x, y + 1] = (136, 186, 102)
    for x, y in ((44, 226), (50, 229), (40, 230), (56, 231)):         # brambles
        for dx, dy in ((0, 0), (1, 0), (2, 0), (1, -1), (0, -1), (3, 0)):
            px[x + dx, y + dy] = (96, 120, 78) if (dx + dy) % 2 else (120, 70, 96)
    bushes, (bx, by) = puffs([(100, 214, 4), (106, 216, 3.5), (34, 208, 3.5)], FOREST, FOREST_OUT, seed=9)
    img.alpha_composite(bushes, (bx, by))
    px = img.load()

    # Wanderfield's great oak
    for x in (129, 130, 131):
        for y in range(104, 109):
            px[x, y] = (122, 84, 66) if x != 129 else (150, 106, 80)
    oak, (qx, qy) = puffs([(126, 102, 3.8), (134, 102, 3.8), (130, 98.5, 4.6), (130, 103, 3.6)], FOREST, FOREST_OUT, seed=77, ticks=0.03)
    img.alpha_composite(oak, (qx, qy))
    px = img.load()

    # a few lone trees on the open grass
    for x, y in ((24, 128), (108, 118), (16, 156), (110, 160), (22, 196), (100, 198)):
        tr, (qx, qy) = puffs([(x, y, 4.5)], FOREST, FOREST_OUT, seed=x + y)
        for yy in range(y + 3, y + 6):
            px[x, yy] = (122, 84, 66)
        img.alpha_composite(tr, (qx, qy))
        px = img.load()

    frame(img)
    return img


def frame(img):
    """A parchment border with rounded corners round the map."""
    px = img.load()
    B = 5
    for y in range(H):
        for x in range(W):
            d = min(x, y, W - 1 - x, H - 1 - y)
            corner = min(x, W - 1 - x) + min(y, H - 1 - y)
            if corner < 3:
                px[x, y] = (0, 0, 0, 0)
                continue
            if d == 0 or corner == 3:
                px[x, y] = INK
            elif d < B - 1:
                px[x, y] = PAPER[0] if d == 1 else PAPER[1] if (x * 3 + y * 5) % 11 else PAPER[2]
            elif d == B - 1:
                px[x, y] = PAPER[3]
    # a little compass rose, bottom left
    N = [
        "....o....",
        "...oNo...",
        "...oNo...",
        ".o.oNo.o.",
        "oSooNooSo",
        ".o.oSo.o.",
        "...oSo...",
        "...oSo...",
        "....o....",
    ]
    for dy, row in enumerate(N):
        for dx, ch in enumerate(row):
            if ch != ".":
                px[9 + dx, H - 22 + dy] = {"o": INK, "N": (222, 96, 132), "S": (255, 244, 222)}[ch]
    for dy, row in enumerate(["o..o", "oo.o", "o.oo", "o..o"]):        # and an N over it
        for dx, ch in enumerate(row):
            if ch == "o":
                px[12 + dx, H - 28 + dy] = INK


PIN = [
    "..ooooo..",
    ".oPPPPPo.",
    "oPPHHPPPo",
    "oPHHPPPPo",
    "oPPPPPPpo",
    ".oPPPPpo.",
    "..oPPpo..",
    "...oPo...",
    "....o....",
]


def pin():
    from pixel import render
    return render(PIN, {"o": INK, "P": (240, 104, 150), "p": (196, 70, 120), "H": (255, 214, 230)})


MAPICON = [
    "oooooo....oooooo",
    "oLLLLoooooooLLLo",
    "oLGGLoDDDDoWWLLo",
    "oGGGLowwwDoWWWLo",
    "oGGLLowwDDoLWLLo",
    "oLGpLoDwDDoLLLLo",
    "oLLpLoDDDDoLhLho",
    "oLLLpqDDDDoLLhLo",
    "oLGGLoqDDDoLhLho",
    "oGGGLoDqDDoqLLLo",
    "oLGLLoDDqqqLLLLo",
    "oooooogDDgoooooo",
    ".....oooooo.....",
]


def mapicon():
    from pixel import render
    pal = {"o": INK, "L": (255, 244, 222), "G": (156, 202, 112), "D": (226, 202, 164), "W": (138, 192, 232),
           "w": (112, 168, 220), "g": (128, 176, 96), "p": (236, 96, 140), "q": (206, 72, 118), "h": (222, 60, 110)}
    rows = [r[:5] + ("f" if 2 <= y <= 10 and r[5] == "o" else r[5]) + r[6:10] + ("f" if 2 <= y <= 10 and r[10] == "o" else r[10]) + r[11:]
            for y, r in enumerate(MAPICON)]                  # the folds are creases, not edges
    pal["f"] = (176, 138, 110)
    return render(rows, pal)


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    m = draw()
    m.save(os.path.join(out, "valley.png"))
    pin().save(os.path.join(out, "pin.png"))
    zoom(mapicon(), 4).save(os.path.join(out, "mapicon.png"))
    if len(sys.argv) > 2:
        zoom(m, 4, (40, 30, 40)).save(sys.argv[2])


if __name__ == "__main__":
    main()
